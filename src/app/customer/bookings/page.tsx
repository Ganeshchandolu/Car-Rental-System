'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface Booking {
  id: string;
  carId: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  returnLocation: string;
  status: string;
  paymentStatus: string;
  totalDays: number;
  totalPrice: number;
  dailyRate: number;
  distance?: number;
  fareType: 'day' | 'km';
  fareValue: number;
  car?: {
    id: string;
    make: string;
    model: string;
    year: number;
    imageUrl: string;
  };
}

export default function BookingsPage() {
  const { token, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!token) return;

      try {
        const response = await fetch('/api/bookings', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setBookings(data.bookings);
        }
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setBookingsLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchBookings();
    }
  }, [token, isAuthenticated]);

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      const response = await fetch(`/api/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Refresh bookings
        const updatedBookings = bookings.map(b => 
          b.id === bookingId ? { ...b, status: 'cancelled' } : b
        );
        setBookings(updatedBookings);
        alert('Booking cancelled successfully');
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to cancel booking');
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert('An error occurred while cancelling the booking');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toISOString().split('T')[0];
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-background flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Loading...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      <Header />
      <main className="min-h-[80vh] bg-background">
        {/* Screenshot Style Hero Section */}
        <div className="w-full bg-muted/30 py-16 text-center border-b border-border mb-8">
          <div className="max-w-4xl mx-auto px-4">
            <h1 className="text-6xl font-normal text-foreground/80 mb-4 tracking-tight">Your Bookings</h1>
            <p className="text-xl text-muted-foreground font-light">Hope you enjoyed our service</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          {bookingsLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : bookings.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-border shadow-sm bg-card">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    <th className="px-6 py-4 text-sm font-semibold text-foreground uppercase tracking-wider">Car</th>
                    <th className="px-6 py-4 text-sm font-semibold text-foreground uppercase tracking-wider">Start Date</th>
                    <th className="px-6 py-4 text-sm font-semibold text-foreground uppercase tracking-wider">End Date</th>
                    <th className="px-6 py-4 text-sm font-semibold text-foreground uppercase tracking-wider">Fare</th>
                    <th className="px-6 py-4 text-sm font-semibold text-foreground uppercase tracking-wider">Distance (kms)</th>
                    <th className="px-6 py-4 text-sm font-semibold text-foreground uppercase tracking-wider">Number of Days</th>
                    <th className="px-6 py-4 text-sm font-semibold text-foreground uppercase tracking-wider">Total Amount</th>
                    <th className="px-6 py-4 text-sm font-semibold text-foreground uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-foreground">
                        {booking.car?.make} {booking.car?.model}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {formatDate(booking.pickupDate)}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {formatDate(booking.returnDate)}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                        Rs. {booking.fareValue || booking.dailyRate}/{booking.fareType === 'km' ? 'km' : 'day'}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {booking.distance !== undefined && booking.distance !== 0 ? booking.distance : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {booking.totalDays}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-foreground">
                        Rs. {booking.totalPrice.toFixed(0)}
                      </td>
                      <td className="px-6 py-4 text-sm text-right space-x-2">
                        <Link href={`/customer/receipt/${booking.id}`} title="View Receipt">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            🧾
                          </Button>
                        </Link>
                        {(booking.status === 'pending' || booking.status === 'confirmed') && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => handleCancel(booking.id)}
                            title="Cancel Booking"
                          >
                            ✕
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-lg text-muted-foreground mb-4">No bookings yet</p>
              <p className="text-muted-foreground mb-6">Start your journey with DriveHub today</p>
              <Link href="/customer/cars">
                <Button className="bg-primary hover:bg-primary/90">
                  Browse Cars
                </Button>
              </Link>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
