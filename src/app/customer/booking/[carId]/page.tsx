'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  dailyRate: number;
  rating: number;
  features: string[];
  imageUrl: string;
  isPremiumOnly?: boolean;
}

export default function BookingPage() {
  const { user, token, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const carId = params.carId as string;

  const [car, setCar] = useState<Car | null>(null);
  const [carLoading, setCarLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    pickupDate: '',
    pickupTime: '10:00',
    returnDate: '',
    returnTime: '10:00',
    pickupLocation: 'Hyderabad',
    returnLocation: 'Guntur',
    insuranceIncluded: true,
    notes: '',
  });

  const [pricing, setPricing] = useState({
    totalDays: 0,
    subtotal: 0,
    insuranceCost: 0,
    taxAmount: 0,
    membershipDiscount: 0,
    totalPrice: 0,
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const response = await fetch(`/api/cars?id=${carId}`);
        const data = await response.json();
        const foundCar = data.cars.find((c: Car) => c.id === carId);
        setCar(foundCar || null);
      } catch (error) {
        console.error('Error fetching car:', error);
      } finally {
        setCarLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchCar();
    }
  }, [carId, isAuthenticated]);

  useEffect(() => {
    if (formData.pickupDate && formData.returnDate && car) {
      const pickup = new Date(`${formData.pickupDate}T${formData.pickupTime}`);
      const returnDate = new Date(`${formData.returnDate}T${formData.returnTime}`);
      
      if (returnDate > pickup) {
        const totalDays = Math.ceil((returnDate.getTime() - pickup.getTime()) / (1000 * 60 * 60 * 24));
        const subtotal = car.dailyRate * totalDays;
        const insuranceCost = formData.insuranceIncluded ? subtotal * 0.15 : 0;
        const membershipDiscount = user?.membershipType === 'premium' ? (subtotal + insuranceCost) * 0.15 : 0;
        const taxAmount = (subtotal + insuranceCost - membershipDiscount) * 0.08;
        const totalPrice = subtotal + insuranceCost - membershipDiscount + taxAmount;

        setPricing({
          totalDays,
          subtotal,
          insuranceCost,
          taxAmount,
          membershipDiscount,
          totalPrice,
        });
      }
    }
  }, [formData.pickupDate, formData.returnDate, formData.insuranceIncluded, car]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!formData.pickupDate || !formData.returnDate) {
      setError('Please select both pickup and return dates');
      return;
    }

    if (new Date(`${formData.returnDate}T${formData.returnTime}`) <= new Date(`${formData.pickupDate}T${formData.pickupTime}`)) {
      setError('Return date and time must be after pickup date and time');
      return;
    }

    if (formData.pickupLocation === formData.returnLocation) {
      setError('Pickup and return locations must be different for long-distance travel');
      return;
    }

    setBookingLoading(true);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          carId,
          pickupDate: new Date(`${formData.pickupDate}T${formData.pickupTime}`).toISOString(),
          returnDate: new Date(`${formData.returnDate}T${formData.returnTime}`).toISOString(),
          pickupLocation: formData.pickupLocation,
          returnLocation: formData.returnLocation,
          insuranceIncluded: formData.insuranceIncluded,
          membershipDiscount: pricing.membershipDiscount,
          isPriority: user?.membershipType === 'premium',
          notes: formData.notes,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Booking failed');
      }

      const bookingData = await response.json();
      router.push(`/customer/payment/${bookingData.booking.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  if (isLoading || carLoading) {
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

  if (!isAuthenticated || !car) {
    return null;
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="mb-4"
            >
              ← Back
            </Button>
            <h1 className="text-4xl font-bold">Book {car.make} {car.model}</h1>
            <p className="text-muted-foreground mt-2">Complete your booking in a few simple steps</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Booking Form */}
            <div className="lg:col-span-2">
              <Card className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold mb-4">Rental Dates</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <label htmlFor="pickupDate" className="block text-sm font-medium mb-2">
                            Pickup Date
                          </label>
                          <input
                            type="date"
                            id="pickupDate"
                            name="pickupDate"
                            value={formData.pickupDate}
                            onChange={handleChange}
                            min={new Date().toISOString().split('T')[0]}
                            required
                            className="w-full px-4 py-2 rounded-lg border border-border bg-input text-foreground"
                          />
                        </div>
                        <div>
                          <label htmlFor="pickupTime" className="block text-sm font-medium mb-2">
                            Pickup Time
                          </label>
                          <input
                            type="time"
                            id="pickupTime"
                            name="pickupTime"
                            value={formData.pickupTime}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 rounded-lg border border-border bg-input text-foreground"
                          />
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label htmlFor="returnDate" className="block text-sm font-medium mb-2">
                            Return Date
                          </label>
                          <input
                            type="date"
                            id="returnDate"
                            name="returnDate"
                            value={formData.returnDate}
                            onChange={handleChange}
                            min={formData.pickupDate || new Date().toISOString().split('T')[0]}
                            required
                            className="w-full px-4 py-2 rounded-lg border border-border bg-input text-foreground"
                          />
                        </div>
                        <div>
                          <label htmlFor="returnTime" className="block text-sm font-medium mb-2">
                            Return Time
                          </label>
                          <input
                            type="time"
                            id="returnTime"
                            name="returnTime"
                            value={formData.returnTime}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 rounded-lg border border-border bg-input text-foreground"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold mb-4">Pickup & Return</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="pickupLocation" className="block text-sm font-medium mb-2">
                          Pickup Location
                        </label>
                        <select
                          id="pickupLocation"
                          name="pickupLocation"
                          value={formData.pickupLocation}
                          onChange={handleChange}
                          className="w-full px-4 py-2 rounded-lg border border-border bg-input text-foreground"
                        >
                          <option value="Hyderabad">Hyderabad</option>
                          <option value="Guntur">Guntur</option>
                          <option value="Vijayawada">Vijayawada</option>
                          <option value="Bangalore">Bangalore</option>
                          <option value="Chennai">Chennai</option>
                          <option value="Tamil Nadu">Tamil Nadu</option>
                          <option value="Vizag">Vizag</option>
                          <option value="Tirupati">Tirupati</option>
                          <option value="Amaravati">Amaravati</option>
                          <option value="Nellore">Nellore</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="returnLocation" className="block text-sm font-medium mb-2">
                          Return Location
                        </label>
                        <select
                          id="returnLocation"
                          name="returnLocation"
                          value={formData.returnLocation}
                          onChange={handleChange}
                          className="w-full px-4 py-2 rounded-lg border border-border bg-input text-foreground"
                        >
                          <option value="Hyderabad">Hyderabad</option>
                          <option value="Guntur">Guntur</option>
                          <option value="Vijayawada">Vijayawada</option>
                          <option value="Bangalore">Bangalore</option>
                          <option value="Chennai">Chennai</option>
                          <option value="Tamil Nadu">Tamil Nadu</option>
                          <option value="Vizag">Vizag</option>
                          <option value="Tirupati">Tirupati</option>
                          <option value="Amaravati">Amaravati</option>
                          <option value="Nellore">Nellore</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold mb-4">Additional Options</h2>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="insuranceIncluded"
                        checked={formData.insuranceIncluded}
                        onChange={handleChange}
                        className="w-5 h-5 rounded border-border"
                      />
                      <div>
                        <p className="font-medium">Damage Waiver Insurance</p>
                        <p className="text-sm text-muted-foreground">15% of rental cost - Covers damage up to car value</p>
                      </div>
                    </label>
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold mb-4">Additional Notes</h2>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Any special requests or comments..."
                      rows={4}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-input text-foreground"
                    />
                  </div>

                  {error && (
                    <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                      {error}
                    </div>
                  )}

                  {car.isPremiumOnly && user?.membershipType !== 'premium' && (
                    <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm flex flex-col gap-2 mb-4">
                      <p className="font-bold flex items-center gap-2">
                        <span>👑</span> Premium Only
                      </p>
                      <p>This vehicle is reserved for Premium members. Upgrade your plan to gain access to our elite fleet.</p>
                      <Button 
                        type="button" 
                        variant="link" 
                        className="text-red-700 p-0 h-auto font-black text-left w-fit uppercase text-[10px] tracking-widest"
                        onClick={() => router.push('/customer/profile')}
                      >
                        UPGRADE NOW →
                      </Button>
                    </div>
                  )}

                  {car.isPremiumOnly && user?.membershipType === 'premium' && !user?.isVerified && (
                    <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm flex flex-col gap-2 mb-4">
                      <p className="font-bold flex items-center gap-2">
                        <span>⚠️</span> Verification Required
                      </p>
                      <p>This is a Premium Only car. You must verify your documents before you can complete this booking.</p>
                      <Button 
                        type="button" 
                        variant="link" 
                        className="text-amber-700 p-0 h-auto font-black text-left w-fit uppercase text-[10px] tracking-widest"
                        onClick={() => router.push('/customer/verification')}
                      >
                        GO TO VERIFICATION PAGE →
                      </Button>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={bookingLoading || pricing.totalDays === 0 || (car.isPremiumOnly && (user?.membershipType !== 'premium' || !user?.isVerified))}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3"
                  >
                    {bookingLoading ? 'Processing...' : 'Confirm Booking'}
                  </Button>
                </form>
              </Card>
            </div>

            {/* Pricing Summary */}
            <div className="lg:col-span-1">
              <Card className="p-6 h-fit sticky top-20">
                <h2 className="text-lg font-semibold mb-6">Booking Summary</h2>

                <div className="space-y-4 mb-6 pb-6 border-b border-border">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-14 rounded-lg overflow-hidden bg-muted/30 flex-shrink-0">
                      <img 
                        src={car.imageUrl} 
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold">{car.make} {car.model}</h3>
                      <p className="text-sm text-muted-foreground">{car.year}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  {pricing.totalDays > 0 && (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Rental Days</span>
                        <span className="font-semibold">{pricing.totalDays}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Daily Rate</span>
                        <span className="font-semibold">${car.dailyRate}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="font-semibold">${pricing.subtotal.toFixed(2)}</span>
                      </div>
                      {pricing.insuranceCost > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Insurance</span>
                          <span className="font-semibold">${pricing.insuranceCost.toFixed(2)}</span>
                        </div>
                      )}
                      {pricing.membershipDiscount > 0 && (
                        <div className="flex justify-between text-sm text-emerald-600 font-bold">
                          <span>Membership Discount (15%)</span>
                          <span>-${pricing.membershipDiscount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Tax (8%)</span>
                        <span className="font-semibold">${pricing.taxAmount.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>

                {pricing.totalDays > 0 && (
                  <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Total</span>
                      <span className="text-2xl font-bold text-primary">
                        ${pricing.totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
