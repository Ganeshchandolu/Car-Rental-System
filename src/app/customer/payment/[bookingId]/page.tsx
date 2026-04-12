'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Script from 'next/script';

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
  car?: {
    make: string;
    model: string;
    year: number;
    imageUrl: string;
  };
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PaymentPage() {
  const { token, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const bookingId = params.bookingId as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [fetchingBooking, setFetchingBooking] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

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
          if (found) {
            setBooking(found);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingBooking(false);
      }
    };

    if (isAuthenticated) fetchBooking();
  }, [bookingId, token, isAuthenticated]);

  const [selectedMethod, setSelectedMethod] = useState<string>('card');

  // Clear errors when switching payment methods
  useEffect(() => {
    setError('');
  }, [selectedMethod]);

  const openRazorpay = async (method: string) => {
    if (!booking || !token) return;
    setError('');
    if (!window.Razorpay) {
      setError('Payment gateway not loaded yet. Please wait a moment and try again.');
      return;
    }
    setPaying(true);

    try {
      const orderRes = await fetch('/api/payment/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ bookingId }),
      });
      if (!orderRes.ok) {
        const errorData = await orderRes.json();
        throw new Error(errorData.error || 'Failed to create payment order');
      }
      const order = await orderRes.json();

      // Map method to Razorpay method key
      const rzpMethodMap: Record<string, string> = {
        card: 'card',
        upi: 'upi',
        netbanking: 'netbanking',
      };

      const options: any = {
        key: 'rzp_test_YourTestKeyHere',
        amount: order.amount,
        currency: order.currency,
        name: 'DriveHub Car Rental',
        description: `Booking: ${booking.car?.make} ${booking.car?.model}`,
        order_id: order.orderId,
        method: { [rzpMethodMap[method]]: 1 },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                bookingId,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
              }),
            });
            if (!verifyRes.ok) throw new Error('Payment verification failed');
            router.push(`/customer/receipt/${bookingId}`);
          } catch {
            setError('Payment verified but confirmation failed. Contact support.');
            setPaying(false);
          }
        },
        prefill: { name: 'Demo User', email: 'demo@example.com', contact: '9999999999' },
        theme: { color: '#10b981' },
        modal: { ondismiss: () => setPaying(false) },
      };

      // Check if we're using a placeholder key
      if (options.key === 'rzp_test_YourTestKeyHere') {
        // Simulate a slight delay for the demo
        setTimeout(async () => {
          try {
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                bookingId,
                razorpayPaymentId: `SIMULATED_${Date.now()}`,
                razorpayOrderId: order.orderId,
              }),
            });
            if (!verifyRes.ok) throw new Error('Payment verification failed');
            router.push(`/customer/receipt/${bookingId}`);
          } catch (err) {
            setError('Demo simulation failed but you can still use Cash on Delivery.');
            setPaying(false);
          }
        }, 1500);
        return;
      }

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response: any) => {
        setError(`Payment failed: ${response.error.description}`);
        setPaying(false);
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
      setPaying(false);
    }
  };

  const handleCashOnDelivery = async () => {
    if (!booking || !token) return;
    setError('');
    setPaying(true);
    try {
      const verifyRes = await fetch('/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ bookingId, razorpayPaymentId: `COD_${Date.now()}`, razorpayOrderId: 'COD' }),
      });
      if (!verifyRes.ok) throw new Error('COD confirmation failed');
      router.push(`/customer/receipt/${bookingId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cash on Delivery confirmation failed');
      setPaying(false);
    }
  };

  const handlePayNow = () => {
    if (selectedMethod === 'cod') {
      handleCashOnDelivery();
    } else {
      openRazorpay(selectedMethod);
    }
  };

  if (isLoading || fetchingBooking) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
            <p className="mt-4 text-muted-foreground">Loading payment details...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!isAuthenticated || !booking) return null;

  const amountInINR = (booking.totalPrice * 83).toFixed(2);

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />
      <Header />
      <main className="min-h-screen bg-background py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <span className="text-3xl">💳</span>
            </div>
            <h1 className="text-3xl font-bold">Complete Payment</h1>
            <p className="text-muted-foreground mt-2">
              Secure payment powered by Razorpay
            </p>
          </div>

          <div className="space-y-6">
            {/* Booking Summary */}
            <Card className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-14 rounded-lg overflow-hidden bg-muted/30 flex-shrink-0">
                  <img 
                    src={booking.car?.imageUrl} 
                    alt={`${booking.car?.make} ${booking.car?.model}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h2 className="text-lg font-semibold">Booking Summary</h2>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Car</span>
                  <span className="font-semibold">
                    {booking.car?.year} {booking.car?.make} {booking.car?.model}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pickup</span>
                  <span className="font-semibold">
                    {new Date(booking.pickupDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} — {booking.pickupLocation}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Return</span>
                  <span className="font-semibold">
                    {new Date(booking.returnDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} — {booking.returnLocation}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-semibold">{booking.totalDays} days</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-border space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${booking.subtotal.toFixed(2)}</span>
                </div>
                {booking.insuranceCost > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Insurance (15%)</span>
                    <span>${booking.insuranceCost.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax (8%)</span>
                  <span>${booking.taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-border text-base font-bold">
                  <span>Total (USD)</span>
                  <span className="text-primary">${booking.totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Equivalent (INR)</span>
                  <span>₹{amountInINR}</span>
                </div>
              </div>
            </Card>

            {/* Payment Method Selection */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                🔒 Choose Payment Method
              </h2>

              {/* Method tiles */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  { id: 'card', icon: '💳', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, Rupay' },
                  { id: 'upi',  icon: '📲', label: 'UPI',                 sub: 'GPay, PhonePe, Paytm' },
                  { id: 'netbanking', icon: '🏦', label: 'Net Banking',   sub: 'All major banks' },
                  { id: 'cod',  icon: '💵', label: 'Cash on Delivery',    sub: 'Pay at pickup' },
                ].map(({ id, icon, label, sub }) => (
                  <button
                    key={id}
                    onClick={() => setSelectedMethod(id)}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                      selectedMethod === id
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-border hover:border-primary/40 hover:bg-muted/30'
                    }`}
                  >
                    <span className="text-2xl flex-shrink-0">{icon}</span>
                    <div>
                      <p className="font-semibold text-sm leading-tight">{label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
                    </div>
                    {selectedMethod === id && (
                      <span className="ml-auto text-primary text-lg">✓</span>
                    )}
                  </button>
                ))}
              </div>

              {/* Context hint */}
              {selectedMethod !== 'cod' && (
                <div className="mb-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-200">
                  <span className="font-semibold">Test Mode — </span>
                  {selectedMethod === 'card' && <>Use card <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">4111 1111 1111 1111</code>, CVV <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">123</code>, any future expiry</>}
                  {selectedMethod === 'upi'  && <>Enter any UPI ID, e.g. <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">success@razorpay</code></>}
                  {selectedMethod === 'netbanking' && <>Select any bank from the list in test mode</>}
                </div>
              )}
              {selectedMethod === 'cod' && (
                <div className="mb-4 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-xs text-yellow-800 dark:text-yellow-200">
                  💵 <span className="font-semibold">Cash on Delivery — </span>Pay ₹{amountInINR} in cash when you pick up your car.
                </div>
              )}

              {error && (
                <div className="mb-4 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                  {error}
                </div>
              )}

              <Button
                onClick={handlePayNow}
                disabled={paying}
                className="w-full text-base py-6 font-bold bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {paying ? (
                  <span className="flex items-center gap-2">
                    <span className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                    Processing...
                  </span>
                ) : (
                  <span>
                    {selectedMethod === 'cod'
                      ? '✅ Confirm Cash on Delivery'
                      : `🔒 Pay ₹${amountInINR} via ${
                          selectedMethod === 'card' ? 'Card' :
                          selectedMethod === 'upi'  ? 'UPI'  : 'Net Banking'
                        }`}
                  </span>
                )}
              </Button>

              <p className="text-center text-xs text-muted-foreground mt-4">
                🔒 Payments secured by Razorpay with 256-bit SSL encryption
              </p>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
