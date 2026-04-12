'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

interface Booking {
  id: string;
  carId: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  returnLocation: string;
  totalDays: number;
  dailyRate: number;
  subtotal: number;
  insuranceCost: number;
  taxAmount: number;
  totalPrice: number;
  status: string;
  paymentStatus: string;
  notes: string;
  createdAt: string;
  car?: {
    make: string;
    model: string;
    year: number;
    color: string;
    licensePlate: string;
    imageUrl: string;
  };
}

export default function ReceiptPage() {
  const { token, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const bookingId = params.bookingId as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [fetchingBooking, setFetchingBooking] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!token) return;
      try {
        const res = await fetch('/api/bookings', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          const found = data.bookings.find((b: Booking) => b.id === bookingId);
          if (found) setBooking(found);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingBooking(false);
      }
    };

    if (isAuthenticated) fetchBooking();
  }, [bookingId, token, isAuthenticated]);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      try {
        window.focus();
        window.print();
      } catch (err) {
        console.error('Print error:', err);
        alert('Could not open print dialog. Please try using the browser Menu > Print.');
      }
    }
  };

  if (isLoading || fetchingBooking) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
            <p className="mt-4 text-muted-foreground">Loading receipt...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!isAuthenticated || !booking) return null;

  const receiptNumber = `RCP-${booking.id.slice(0, 8).toUpperCase()}`;
  const paidDate = new Date(booking.createdAt).toLocaleString();
  const amountInINR = (booking.totalPrice * 83).toFixed(2);

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .receipt-card { box-shadow: none !important; border: 1px solid #e5e7eb !important; }
        }
      `}</style>

      <div className="no-print">
        <Header />
      </div>

      <main className="min-h-screen bg-background py-12 px-4">
        <div className="max-w-2xl mx-auto">

          {/* Success/Cancelled Banner */}
          <div className="no-print mb-8 text-center">
            <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
              booking.status === 'cancelled' 
                ? 'bg-red-100 dark:bg-red-900' 
                : 'bg-green-100 dark:bg-green-900'
            }`}>
              <span className="text-4xl">{booking.status === 'cancelled' ? '❌' : '✅'}</span>
            </div>
            <h1 className={`text-3xl font-bold ${
              booking.status === 'cancelled' 
                ? 'text-red-600 dark:text-red-400' 
                : 'text-green-600 dark:text-green-400'
            }`}>
              {booking.status === 'cancelled' ? 'Ride Cancelled Successfully' : 'Payment Successful!'}
            </h1>
            <p className="text-muted-foreground mt-2">
              {booking.status === 'cancelled' 
                ? 'Your booking has been cancelled and refunded.' 
                : "Your booking has been confirmed. Here's your receipt."}
            </p>
          </div>

          {/* Receipt Card */}
          <Card className="receipt-card p-8 space-y-6">

            {/* Receipt Header */}
            <div className="flex items-start justify-between border-b border-border pb-6">
              <div>
                <h2 className="text-2xl font-black tracking-tight">DriveHub</h2>
                <p className="text-sm text-muted-foreground">Premium Car Rental</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Receipt No.</p>
                <p className="font-mono font-bold text-lg">{receiptNumber}</p>
                <p className="text-xs text-muted-foreground mt-1">{paidDate}</p>
              </div>
            </div>

            {/* Status Badge */}
            {booking.status === 'cancelled' ? (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <span className="text-2xl">❌</span>
                <div>
                  <p className="font-semibold text-red-700 dark:text-red-300">Booking Cancelled</p>
                  <p className="text-sm text-red-600 dark:text-red-400">Ride Cancelled Successfully · Booking #{booking.id.slice(0, 12)}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <span className="text-2xl">✅</span>
                <div>
                  <p className="font-semibold text-green-700 dark:text-green-300">Payment Confirmed</p>
                  <p className="text-sm text-green-600 dark:text-green-400">Paid via Razorpay · Booking #{booking.id.slice(0, 12)}</p>
                </div>
              </div>
            )}

            {/* Car Details */}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Vehicle</h3>
              <div className="flex items-center gap-4 p-4 rounded-xl bg-muted/30">
                <div className="w-20 h-14 rounded-lg overflow-hidden bg-muted/30 flex-shrink-0">
                  <img 
                    src={booking.car?.imageUrl} 
                    alt={`${booking.car?.make} ${booking.car?.model}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-bold text-lg">
                    {booking.car?.year} {booking.car?.make} {booking.car?.model}
                  </p>
                  {booking.car?.color && (
                    <p className="text-sm text-muted-foreground">
                      Color: {booking.car.color}
                      {booking.car.licensePlate && ` · Plate: ${booking.car.licensePlate}`}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Rental Details */}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Rental Details</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-muted-foreground text-xs mb-1">📅 Pickup Date</p>
                  <p className="font-semibold">{new Date(booking.pickupDate).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  <p className="text-xs text-muted-foreground mt-1">📍 {booking.pickupLocation}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-muted-foreground text-xs mb-1">📅 Return Date</p>
                  <p className="font-semibold">{new Date(booking.returnDate).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  <p className="text-xs text-muted-foreground mt-1">📍 {booking.returnLocation}</p>
                </div>
              </div>
              <div className="mt-2 p-3 rounded-lg bg-muted/30 text-sm">
                <span className="text-muted-foreground">Duration: </span>
                <span className="font-semibold">{booking.totalDays} day{booking.totalDays !== 1 ? 's' : ''}</span>
                <span className="mx-2 text-muted-foreground">·</span>
                <span className="text-muted-foreground">Daily Rate: </span>
                <span className="font-semibold">${booking.dailyRate}/day</span>
              </div>
            </div>

            {/* Price Breakdown */}
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Price Breakdown</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rental ({booking.totalDays} days × ${booking.dailyRate})</span>
                  <span>${booking.subtotal.toFixed(2)}</span>
                </div>
                {booking.insuranceCost > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Damage Waiver Insurance (15%)</span>
                    <span>${booking.insuranceCost.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax (8%)</span>
                  <span>${booking.taxAmount.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center pt-3 mt-3 border-t-2 border-border font-bold text-lg">
                  <span>{booking.status === 'cancelled' ? 'Total (Refunded)' : 'Total Paid (USD)'}</span>
                  <span className={`${booking.status === 'cancelled' ? 'text-red-500 line-through' : 'text-primary'} text-2xl`}>
                    ${booking.totalPrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Equivalent in INR</span>
                  <span>₹{amountInINR}</span>
                </div>
              </div>
            </div>

            {/* Footer Note */}
            <div className="pt-4 border-t border-dashed border-border text-xs text-muted-foreground text-center space-y-1">
              <p>Thank you for choosing DriveHub! 🚗</p>
              <p>For support, contact us at support@drivehub.com</p>
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="no-print mt-6 flex gap-4">
            <Button
              type="button"
              onClick={handlePrint}
              className="flex-1 bg-primary hover:bg-primary/90 font-semibold py-6"
            >
              🖨️ Print / Download Receipt
            </Button>
            <Link href="/customer/bookings" className="flex-1">
              <Button variant="outline" className="w-full py-6">
                📋 My Bookings
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <div className="no-print">
        <Footer />
      </div>
    </>
  );
}
