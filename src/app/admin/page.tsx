'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdminStats from '@/components/admin/AdminStats';
import AdminBookings from '@/components/admin/AdminBookings';
import AdminCars from '@/components/admin/AdminCars';
import AdminUsers from '@/components/admin/AdminUsers';
import { Button } from '@/components/ui/button';

type AdminTab = 'dashboard' | 'bookings' | 'cars' | 'users';

export default function AdminPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'admin')) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, user, router]);

  if (isLoading || !isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage cars, bookings, and users</p>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
            <Button
              variant={activeTab === 'dashboard' ? 'default' : 'outline'}
              onClick={() => setActiveTab('dashboard')}
              className={activeTab === 'dashboard' ? 'bg-primary hover:bg-primary/90' : ''}
            >
              Dashboard
            </Button>
            <Button
              variant={activeTab === 'bookings' ? 'default' : 'outline'}
              onClick={() => setActiveTab('bookings')}
              className={activeTab === 'bookings' ? 'bg-primary hover:bg-primary/90' : ''}
            >
              Bookings
            </Button>
            <Button
              variant={activeTab === 'cars' ? 'default' : 'outline'}
              onClick={() => setActiveTab('cars')}
              className={activeTab === 'cars' ? 'bg-primary hover:bg-primary/90' : ''}
            >
              Cars
            </Button>
            <Button
              variant={activeTab === 'users' ? 'default' : 'outline'}
              onClick={() => setActiveTab('users')}
              className={activeTab === 'users' ? 'bg-primary hover:bg-primary/90' : ''}
            >
              Users
            </Button>
          </div>

          {/* Tab Content */}
          <div>
            {activeTab === 'dashboard' && <AdminStats />}
            {activeTab === 'bookings' && <AdminBookings />}
            {activeTab === 'cars' && <AdminCars />}
            {activeTab === 'users' && <AdminUsers />}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
