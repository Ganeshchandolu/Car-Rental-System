import { NextRequest } from 'next/server';

/**
 * Mock Authentication Utilities for Demo Mode
 * Used by API routes to manage sessions without Supabase when needed.
 */

export function generateId() {
  return Math.random().toString(36).substring(2, 11);
}

export function generateOtp() {
  // Generate a 6-digit number string
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function hashPassword(password: string) {
  // Simple mock hash for demo purposes
  return `mock_hash_${password}`;
}

export function verifyPassword(password: string, hash: string) {
  return `mock_hash_${password}` === hash;
}

export function createToken(payload: { userId: string; email: string; role: string }) {
  // Simple base64 "token" for demo purposes
  try {
    return Buffer.from(JSON.stringify(payload)).toString('base64');
  } catch (e) {
    return 'invalid-token';
  }
}

export async function getAuthUser(request: NextRequest) {
  // Try to get token from Authorization header or cookie
  const authHeader = request.headers.get('Authorization');
  let token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
  
  if (!token) {
    token = request.cookies.get('legacy-auth-token')?.value || null;
  }

  if (!token) return null;

  try {
    // 1. Try our simple mock base64 token format first
    try {
      const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));
      if (decoded && (decoded.userId || decoded.sub)) {
        return {
          userId: decoded.userId || decoded.sub,
          email: decoded.email,
          role: decoded.role || 'customer'
        };
      }
    } catch (e) {
      // Not our simple format, try JWT parsing
    }

    // 2. Try parsing as a standard JWT (like Supabase tokens)
    const parts = token.split('.');
    if (parts.length === 3) {
      const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'));
      if (payload && payload.sub) {
        return {
          userId: payload.sub,
          email: payload.email,
          role: payload.role || 'customer'
        };
      }
    }
    
    return null;
  } catch (e) {
    console.error('Failed to decode auth token:', e);
    return null;
  }
}
