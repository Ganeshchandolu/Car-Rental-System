import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let user = null;

  if (supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(
      supabaseUrl,
      supabaseAnonKey,
      {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

    // This will refresh session if expired - required for Server Components
    // https://supabase.com/docs/guides/auth/server-side/nextjs
    try {
      const { data } = await supabase.auth.getUser()
      user = data.user
    } catch (e) {
      console.warn('Supabase getUser failed in middleware:', e)
      user = null
    }
  }

  // Check for legacy auth token (for admin)
  const legacyToken = request.cookies.get('legacy-auth-token')?.value

  const isAuthPage = request.nextUrl.pathname === '/login' || request.nextUrl.pathname === '/register'
  const isProtectedPath = request.nextUrl.pathname.startsWith('/customer') || request.nextUrl.pathname.startsWith('/admin')

  // 1. Redirect to login if accessing protected path without any session
  if (!user && !legacyToken && isProtectedPath) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // 2. Redirect to dashboard if logged in and trying to access login/register
  if (isAuthPage) {
    if (user) {
      const url = request.nextUrl.clone()
      url.pathname = '/customer/cars'
      return NextResponse.redirect(url)
    }
    if (legacyToken) {
      // ONLY redirect if we are NOT already on an auth page
      // Actually, if they are on an auth page, they might be trying to log in with a NEW user
      // So we should NOT redirect them away if they specifically went to /login
      // unless we are 100% sure the token is valid. We can't be, so we stay.
      console.log('Middleware: Legacy token found on auth page, but allowing page to load for re-auth.')
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
