'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, Upload, FileText, ShieldCheck, Loader2 } from 'lucide-react';

export default function VerificationPage() {
  const { user, isAuthenticated, isLoading: authLoading, updateUser } = useAuth();
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const [isVerified, setIsVerified] = useState(user?.isVerified || false);
  const [files, setFiles] = useState<{license?: File, id?: File}>({});

  const licenseRef = useRef<HTMLInputElement>(null);
  const idRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'license' | 'id') => {
    const file = e.target.files?.[0];
    if (file) {
      setFiles(prev => ({ ...prev, [type]: file }));
    }
  };

  const handleVerify = async () => {
    if (!user) return;
    console.log('VERIFY: Clicked for user', user.id);
    setIsUploading(true);
    
    const effectiveUserId = user.id || (user as any).userId;
    if (!effectiveUserId) {
      alert('Error: Your session is missing a User ID. Please log out and log back in.');
      setIsUploading(false);
      return;
    }

    try {
      const response = await fetch('/api/user/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: effectiveUserId,
          documents: [files.license?.name || 'license.png', files.id?.name || 'id.png'] 
        }),
      });

      console.log('VERIFY: API response', response.status);

      if (response.ok) {
        const data = await response.json();
        setIsVerified(true);
        
        // Force update the global state with Premium status and Verification
        if (updateUser) {
          await updateUser({ 
            isVerified: true, 
            membershipType: 'premium',
            // If the API returned a fresh user object, merge it
            ...(data.user || {})
          });
        }
        
        console.log('VERIFY: Success! Your account is now Premium.');
        
        setTimeout(() => {
          router.push('/customer/cars');
        }, 2000);
      } else {
        const errorData = await response.json();
        alert('Verification failed: ' + (errorData.error || 'Server error'));
      }
    } catch (error: any) {
      console.error('Verification failed:', error);
      alert('Network error: Could not reach the server. Please ensure the dev server is running.');
    } finally {
      setIsUploading(false);
    }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!isAuthenticated) {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <main className="flex-grow flex items-center justify-center p-4 py-12">
        <div className="max-w-2xl w-full">
          <Card className="border-none shadow-2xl overflow-hidden transition-all">
            <div className="h-2 bg-gradient-to-r from-primary via-indigo-500 to-primary"></div>
            <CardHeader className="space-y-1 text-center bg-white/50 backdrop-blur-sm pb-8">
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                <ShieldCheck className="text-primary h-8 w-8" />
              </div>
              <CardTitle className="text-3xl font-black tracking-tight text-slate-900">Verify Your Identity</CardTitle>
              <CardDescription className="text-slate-500 text-lg">
                To access premium cars and exclusive benefits, please complete your profile verification.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-8 p-8">
              {isVerified ? (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-8 text-center animate-in zoom-in duration-300">
                  <div className="mx-auto w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="text-emerald-600 h-10 w-10" />
                  </div>
                  <h3 className="text-2xl font-bold text-emerald-900 mb-2">You're All Set!</h3>
                  <p className="text-emerald-700">Your documents have been verified. You now have full access to the elite fleet.</p>
                  <Button className="mt-8 bg-emerald-600 hover:bg-emerald-700 h-12 px-8 font-bold text-lg" onClick={() => router.push('/customer/cars')}>
                    Explore Elite Cars
                  </Button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-2xl bg-white border border-slate-200 hover:shadow-lg transition-all group">
                      <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <FileText className="text-indigo-600 h-6 w-6" />
                      </div>
                      <h4 className="font-bold text-slate-900 mb-1">Driving License</h4>
                      <p className="text-sm text-slate-500 mb-4">Front and back images required for verification.</p>
                      
                      <input 
                        type="file" 
                        ref={licenseRef} 
                        className="hidden" 
                        onChange={(e) => handleFileChange(e, 'license')}
                        accept="image/*,.pdf"
                      />
                      
                      <button 
                        onClick={() => licenseRef.current?.click()}
                        className={`flex items-center gap-2 text-xs font-bold transition-colors ${files.license ? 'text-emerald-600' : 'text-indigo-600 hover:text-indigo-700'}`}
                      >
                        {files.license ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            {files.license.name.length > 20 ? files.license.name.substring(0, 20) + '...' : files.license.name}
                          </>
                        ) : (
                          <>
                            <Upload className="h-3 w-3" />
                            UPLOAD FRONT
                          </>
                        )}
                      </button>
                    </div>
                    <div className="p-6 rounded-2xl bg-white border border-slate-200 hover:shadow-lg transition-all group">
                      <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <FileText className="text-indigo-600 h-6 w-6" />
                      </div>
                      <h4 className="font-bold text-slate-900 mb-1">Identity Proof</h4>
                      <p className="text-sm text-slate-500 mb-4">Passport or National ID for security purposes.</p>
                      
                      <input 
                        type="file" 
                        ref={idRef} 
                        className="hidden" 
                        onChange={(e) => handleFileChange(e, 'id')}
                        accept="image/*,.pdf"
                      />

                      <button 
                        onClick={() => idRef.current?.click()}
                        className={`flex items-center gap-2 text-xs font-bold transition-colors ${files.id ? 'text-emerald-600' : 'text-indigo-600 hover:text-indigo-700'}`}
                      >
                        {files.id ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            {files.id.name.length > 20 ? files.id.name.substring(0, 20) + '...' : files.id.name}
                          </>
                        ) : (
                          <>
                            <Upload className="h-3 w-3" />
                            UPLOAD DOCUMENT
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100/50">
                    <h5 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                       <CheckCircle2 className="h-4 w-4" /> Why do we need this?
                    </h5>
                    <p className="text-sm text-indigo-700 leading-relaxed">
                      Verification ensures a safe and secure community for all DriveHub members. It also protects our premium fleet of vehicles.
                    </p>
                  </div>
                </>
              )}
            </CardContent>

            {!isVerified && (
              <CardFooter className="bg-slate-50 p-8 border-t border-slate-100 flex flex-col gap-4">
                <Button 
                  className="w-full h-14 font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all" 
                  disabled={isUploading}
                  onClick={handleVerify}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      VERIFYING DOCUMENTS...
                    </>
                  ) : (
                    files.license && files.id ? 'SUBMIT & VERIFY' : 'PLEASE UPLOAD DOCUMENTS'
                  )}
                </Button>
                <button 
                  className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
                  onClick={() => router.push('/customer/cars')}
                >
                  Skip for now (Limited access)
                </button>
              </CardFooter>
            )}
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
