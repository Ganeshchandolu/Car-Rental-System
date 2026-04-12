'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Car, Mail, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const { forgotPassword, sendLoginOtp, verifyLoginOtp } = useAuth();
  const router = useRouter();
  
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [useOtp, setUseOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await forgotPassword(email);
      setIsSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset link');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await sendLoginOtp(email);
      setOtpSent(true);
      setTimeLeft(60);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await verifyLoginOtp(email, otpCode);
      // If successful, the user is logged in, now let them set a new password
      router.push('/reset-password');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg">
          <Car className="text-primary-foreground h-7 w-7" />
        </div>
        <span className="text-2xl font-black text-slate-900 tracking-tight">DriveHub</span>
      </Link>

      <Card className="w-full max-w-md shadow-2xl border-slate-200">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl font-bold tracking-tight">Reset Password</CardTitle>
          <CardDescription>
            Enter your email to receive a secure reset link
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isSubmitted && !otpSent ? (
            <div className="space-y-6">
              <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
                <Button 
                  variant={!useOtp ? "default" : "ghost"} 
                  className="flex-1 text-sm h-9" 
                  onClick={() => setUseOtp(false)}
                >
                  Email Link
                </Button>
                <Button 
                  variant={useOtp ? "default" : "ghost"} 
                  className="flex-1 text-sm h-9" 
                  onClick={() => setUseOtp(true)}
                >
                  OTP Login
                </Button>
              </div>

              <form onSubmit={useOtp ? handleSendOtp : handleForgotPassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="m@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 h-11"
                      required
                    />
                  </div>
                </div>
                {error && <p className="text-sm text-destructive font-medium">{error}</p>}
                <Button className="w-full h-11 font-semibold" type="submit" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (useOtp ? 'Send OTP Code' : 'Send Reset Link')}
                </Button>
              </form>
            </div>
          ) : otpSent ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center space-y-2 mb-4">
                <h3 className="text-xl font-bold">Verify OTP</h3>
                <p className="text-sm text-slate-600">
                  We've sent a 6-digit code to <span className="font-semibold">{email}</span>. Please check your inbox.
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="otp">One-Time Password</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="123456"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="text-center text-2xl tracking-[0.5em] font-bold h-14"
                  required
                />
              </div>

              {error && <p className="text-sm text-destructive font-medium text-center">{error}</p>}
              
              <div className="flex flex-col gap-2 w-full mt-2">
                <Button className="w-full h-11 font-semibold" type="submit" disabled={isLoading || otpCode.length !== 6}>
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
                  onClick={() => { setOtpSent(false); setTimeLeft(0); }}
                >
                  Change Email
                </Button>
              </div>
            </form>
          ) : (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-10 w-10 text-green-600" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Check your email</h3>
                <p className="text-slate-600">
                  We've sent a password reset link to <span className="font-semibold">{email}</span>. 
                  Please check your inbox and follow the instructions.
                </p>
              </div>
              <Button variant="outline" className="w-full h-11" onClick={() => setIsSubmitted(false)}>
                Resend email
              </Button>
            </div>
          )}
        </CardContent>
        <CardFooter className="text-center">
          <Link href="/login" className="text-sm text-slate-600 hover:text-primary flex items-center justify-center w-full gap-2 font-medium">
            <ArrowLeft className="h-4 w-4" />
            Back to Sign In
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
