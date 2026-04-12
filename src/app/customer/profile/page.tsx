'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Phone, MapPin, CreditCard, ShieldCheck, Crown, Briefcase, Calendar, Save, Loader2, AlertCircle } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateProfile, isLoading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    age: '',
    address: '',
    licenseNumber: '',
    membershipType: 'regular' as 'regular' | 'premium',
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || user.name?.split(' ')[0] || '',
        lastName: user.lastName || user.name?.split(' ').slice(1).join(' ') || '',
        phone: user.phone || '',
        age: user.age?.toString() || '',
        address: user.address || '',
        licenseNumber: user.licenseNumber || '',
        membershipType: user.membershipType || 'regular',
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage({ type: '', text: '' });

    try {
      await updateProfile({
        ...formData,
        age: formData.age ? parseInt(formData.age) : undefined,
      } as any);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Failed to update profile' });
    } finally {
      setIsSaving(false);
      // Clear message after 3 seconds
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const stats = [
    { label: 'Total Bookings', value: '12', icon: Briefcase, color: 'text-blue-600' },
    { label: 'Loyalty Points', value: '2,450', icon: Crown, color: 'text-amber-600' },
    { label: 'Member Since', value: 'Jan 2024', icon: Calendar, color: 'text-emerald-600' },
  ];

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <main className="flex-grow py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Hero Section */}
          <div className="relative rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-primary p-8 text-white overflow-hidden shadow-2xl shadow-indigo-200">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/20 rounded-full -ml-32 -mb-32 blur-3xl"></div>
            
            <div className="relative flex flex-col md:flex-row items-center gap-6">
              <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30 shadow-inner">
                <User className="h-12 w-12 text-white" />
              </div>
              <div className="text-center md:text-left space-y-2">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <h1 className="text-3xl font-black">{user.name}</h1>
                  {user.isVerified && (
                    <span className="bg-emerald-500/20 backdrop-blur-md text-emerald-100 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full flex items-center gap-1 border border-emerald-400/30">
                      <ShieldCheck className="h-3 w-3" /> VERIFIED
                    </span>
                  )}
                  <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full border ${
                    user.membershipType === 'premium' 
                      ? 'bg-amber-500/20 text-amber-100 border-amber-400/30' 
                      : 'bg-slate-500/20 text-slate-100 border-slate-400/30'
                  }`}>
                    {user.membershipType} MEMBER
                  </span>
                </div>
                <p className="text-indigo-100/80 font-medium">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Sidebar: Stats & Features */}
            <div className="lg:col-span-1 space-y-8">
              <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
                <CardHeader className="bg-white pb-4">
                  <CardTitle className="text-lg font-black text-slate-900">Your Highlights</CardTitle>
                </CardHeader>
                <CardContent className="bg-white space-y-6 pt-2">
                  {stats.map((stat, i) => (
                    <div key={i} className="flex items-center gap-4 group cursor-default">
                      <div className={`w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center ${stat.color} group-hover:scale-110 transition-transform`}>
                        <stat.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                        <p className="text-lg font-bold text-slate-900">{stat.value}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-none bg-indigo-900 text-white shadow-xl shadow-indigo-200/50">
                <CardHeader>
                  <CardTitle className="text-lg font-black">Membership Perks</CardTitle>
                  <CardDescription className="text-indigo-200 uppercase text-[10px] font-black tracking-widest">
                    Available for {user.membershipType}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-5 h-5 bg-indigo-500/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <div className="w-1.5 h-1.5 bg-indigo-300 rounded-full"></div>
                    </div>
                    <p className="text-sm text-indigo-100">15% Discount on all Premium Fleet</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-5 h-5 bg-indigo-500/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <div className="w-1.5 h-1.5 bg-indigo-300 rounded-full"></div>
                    </div>
                    <p className="text-sm text-indigo-100">Priority support & booking status</p>
                  </div>
                  {user.membershipType === 'regular' && (
                    <Button 
                      className="w-full mt-4 bg-white text-indigo-900 hover:bg-indigo-50 font-black tracking-tight"
                      onClick={() => setFormData(prev => ({ ...prev, membershipType: 'premium' }))}
                    >
                      Upgrade to Premium
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Main Form Section */}
            <div className="lg:col-span-2">
              <Card className="border-none shadow-xl shadow-slate-200/50">
                <CardHeader className="border-b border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-2xl font-black text-slate-900">Edit Profile</CardTitle>
                      <CardDescription>Manage your personal information and preferences.</CardDescription>
                    </div>
                    <Save className="h-6 w-6 text-slate-200" />
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  <form onSubmit={handleSubmit} className="space-y-8">
                    {message.text && (
                      <div className={`p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
                        message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                      }`}>
                        {message.type === 'success' ? <ShieldCheck className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                        <p className="text-sm font-bold">{message.text}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Name Section */}
                      <div className="space-y-4">
                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">First Name</label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                              type="text"
                              name="firstName"
                              value={formData.firstName}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none font-medium text-slate-900"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Last Name</label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                              type="text"
                              name="lastName"
                              value={formData.lastName}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none font-medium text-slate-900"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Contact Section */}
                      <div className="space-y-4">
                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Phone Number</label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                              type="tel"
                              name="phone"
                              value={formData.phone}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none font-medium text-slate-900"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Age</label>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                              type="number"
                              name="age"
                              value={formData.age}
                              onChange={handleChange}
                              min="18"
                              max="100"
                              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none font-medium text-slate-900"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Home Address</label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                          <input
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder="Street, City, State, ZIP"
                            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none font-medium text-slate-900"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">License Number</label>
                          <div className="relative">
                            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                              type="text"
                              name="licenseNumber"
                              value={formData.licenseNumber}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all outline-none font-medium text-slate-900"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Membership Tier</label>
                          <div className={`px-4 py-3 rounded-2xl border flex items-center justify-between font-bold ${
                            user.membershipType === 'premium' ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-slate-100 border-slate-200 text-slate-500'
                          }`}>
                            <span className="uppercase tracking-tight font-black">{user.membershipType || 'regular'}</span>
                            {user.membershipType !== 'premium' && (
                              <Button 
                                type="button" 
                                size="sm" 
                                className="bg-primary hover:bg-primary/90 text-[10px] h-7 px-3 font-black uppercase tracking-widest animate-pulse hover:animate-none"
                                onClick={() => router.push('/customer/verification')}
                              >
                                Upgrade & Verify
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4">
                      <Button
                        type="submit"
                        disabled={isSaving}
                        className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black text-lg rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
                      >
                        {isSaving ? (
                          <div className="flex items-center gap-2">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            UPDATING PROFILE...
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Save className="h-5 w-5" />
                            SAVE CHANGES
                          </div>
                        )}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
