'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Car, Mail, Lock, Chrome, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');
  const [timeLeft, setTimeLeft] = useState(0);

  const { login, signInWithGoogle, sendLoginOtp, verifyLoginOtp } = useAuth();

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await login(email, password);
      router.push('/customer/cars');
    } catch (err: any) {
      setError(err.message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email first');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await sendLoginOtp(email);
      setIsOtpSent(true);
      setTimeLeft(60);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await verifyLoginOtp(email, otpCode);
      router.push('/customer/cars');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err.message || 'Google login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <Link href="/" className="mb-8 flex items-center gap-2 group">
        <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
          <Car className="text-primary-foreground h-7 w-7" />
        </div>
        <span className="text-2xl font-black text-slate-900 tracking-tight">DriveHub</span>
      </Link>

      <Card className="w-full max-w-md shadow-2xl border-slate-200 overflow-hidden">
        <CardHeader className="space-y-1 text-center bg-white border-b border-slate-100 pb-8">
          <CardTitle className="text-3xl font-bold tracking-tight">Welcome back</CardTitle>
          <CardDescription>
            Sign in to your account
          </CardDescription>
        </CardHeader>
        
        <Tabs defaultValue="password" className="w-full" onValueChange={(v) => setLoginMethod(v as any)}>
          <TabsList className="grid w-full grid-cols-2 rounded-none h-12 bg-slate-50/50">
            <TabsTrigger value="password" title="Login with password">Password</TabsTrigger>
            <TabsTrigger value="otp" title="Login with email code">OTP Login</TabsTrigger>
          </TabsList>
          
          <CardContent className="pt-6 grid gap-4">
            {error && (
              <div className="mb-2">
                <p className="text-sm text-destructive font-medium bg-destructive/10 p-3 rounded-md border border-destructive/20 text-center">{error}</p>
              </div>
            )}

            <TabsContent value="password" title="password-content" className="mt-0">
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-pass">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email-pass"
                      type="email"
                      placeholder="m@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 h-11"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 h-11"
                      required
                    />
                  </div>
                </div>
                <Button className="w-full h-11 font-semibold shadow-md" type="submit" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Sign In'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="otp" title="otp-content" className="mt-0">
              {!isOtpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email-otp">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email-otp"
                        type="email"
                        placeholder="m@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 h-11"
                        required
                      />
                    </div>
                    <p className="text-xs text-muted-foreground pt-1">
                      We'll send a 6-digit verification code to your email.
                    </p>
                  </div>
                  <Button className="w-full h-11 font-semibold shadow-md" type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Send OTP Code'}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleOtpLogin} className="space-y-4">
                  <div className="space-y-4">
                    <div className="bg-primary/5 p-4 rounded-lg border border-primary/10 mb-2">
                      <p className="text-sm text-slate-700 text-center">
                        Code sent to <span className="font-semibold">{email}</span>
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="otp-code">Verification Code</Label>
                      <Input
                        id="otp-code"
                        type="text"
                        placeholder="Enter 6-digit code"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="h-11 text-center text-2xl tracking-[0.5em] font-bold"
                        maxLength={6}
                        required
                        autoFocus
                      />
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2 w-full mt-2">
                    <Button className="w-full h-11 font-semibold shadow-md" type="submit" disabled={isLoading || otpCode.length !== 6}>
                      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Verify & Login'}
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="w-full h-11" 
                      type="button"
                      disabled={timeLeft > 0 || isLoading}
                      onClick={handleSendOtp}
                    >
                      {timeLeft > 0 ? `Resend OTP in ${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}` : 'Resend OTP'}
                    </Button>
                    
                    <Button 
                      variant="ghost" 
                      className="w-full h-11" 
                      type="button"
                      onClick={() => { setIsOtpSent(false); setTimeLeft(0); }}
                    >
                      Change Email
                    </Button>
                  </div>
                </form>
              )}
            </TabsContent>
          </CardContent>
        </Tabs>

        <div className="px-6 pb-6 pt-2 border-t border-slate-50">
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-muted-foreground font-medium italic">Or continue with</span>
            </div>
          </div>

          <Button variant="outline" className="w-full h-11 font-semibold border-slate-200 hover:bg-slate-50 transition-colors" onClick={handleGoogleLogin} disabled={isLoading}>
            <Chrome className="mr-2 h-4 w-4" />
            Sign in with Google
          </Button>
        </div>

        <CardFooter className="flex flex-col space-y-4 text-center bg-slate-50 border-t border-slate-100 py-6">
          <div className="text-sm text-slate-600">
            Don't have an account?{' '}
            <Link href="/register" className="text-primary font-bold hover:underline">
              Create one now
            </Link>
          </div>
        </CardFooter>
      </Card>
      
      <p className="mt-8 text-center text-xs text-slate-500 max-w-[280px]">
        By continuing, you agree to DriveHub's Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}
