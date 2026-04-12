'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';

interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  seats: number;
  transmission: string;
  fuelType: string;
  dailyRate: number;
  rating: number;
  reviewCount: number;
  features: string[];
  status: string;
  imageUrl?: string;
  isPremiumOnly?: boolean;
  demandLevel?: 'low' | 'medium' | 'high';
}

export default function CarCard({ car }: { car: Car }) {
  const { user } = useAuth();
  const router = useRouter();

  const isPremiumCar = car.isPremiumOnly;
  const isPremiumUser = user?.membershipType === 'premium';
  const isVerifiedUser = user?.isVerified;

  const canBook = !isPremiumCar || (isPremiumUser && isVerifiedUser);
  
  const getButtonText = () => {
    if (!isPremiumCar) return 'Book Now';
    if (!isPremiumUser) return '👑 Upgrade to Premium';
    if (!isVerifiedUser) return '⚠️ Verify to Book';
    return 'Book Now';
  };

  const handleBookingClick = (e: React.MouseEvent) => {
    if (!canBook) {
      e.preventDefault();
      if (!isPremiumUser) {
        router.push('/customer/profile');
      } else if (!isVerifiedUser) {
        router.push('/customer/verification');
      }
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="h-48 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center relative overflow-hidden">
        {car.imageUrl ? (
          <img
            src={car.imageUrl}
            alt={`${car.year} ${car.make} ${car.model}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-center">
            <div className="text-6xl mb-2">🚗</div>
            <p className="text-sm text-muted-foreground">{car.year} {car.make} {car.model}</p>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
          <div className="bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
            ${car.dailyRate}/day
          </div>
          {car.isPremiumOnly && (
            <div className="bg-amber-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-lg flex items-center gap-1 border border-amber-400">
              <span className="text-sm">👑</span> Premium
            </div>
          )}
        </div>
        
        {car.demandLevel === 'high' && (
          <div className="absolute bottom-4 left-4 bg-red-600 text-white px-2 py-1 rounded-md text-[10px] font-bold uppercase flex items-center gap-1 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
            High Demand
          </div>
        )}
      </div>

      <div className="p-6">
        <h3 className="text-xl font-semibold mb-2">{car.make} {car.model}</h3>

        <div className="flex items-center gap-2 mb-4">
          <div className="flex text-yellow-500">
            {Array.from({ length: Math.max(0, Math.floor(car.rating || 0)) }).map((_, i) => (
              <span key={i}>⭐</span>
            ))}
          </div>
          <span className="text-sm text-muted-foreground">
            {car.rating} ({car.reviewCount} reviews)
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">👥</span>
            <div>
              <p className="text-xs text-muted-foreground">Seats</p>
              <p className="font-semibold">{car.seats}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">⚙️</span>
            <div>
              <p className="text-xs text-muted-foreground">Transmission</p>
              <p className="font-semibold capitalize">{car.transmission}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">📅</span>
            <div>
              <p className="text-xs text-muted-foreground">Year</p>
              <p className="font-semibold">{car.year}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">⛽</span>
            <div>
              <p className="text-xs text-muted-foreground">Fuel</p>
              <p className="font-semibold capitalize">{car.fuelType}</p>
            </div>
          </div>
        </div>

        <div className="mb-4 pb-4 border-b border-border">
          <p className="text-xs text-muted-foreground mb-2">Features:</p>
          <div className="flex flex-wrap gap-2">
            {car.features.slice(0, 3).map((feature, idx) => (
              <span
                key={idx}
                className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground"
              >
                {feature}
              </span>
            ))}
            {car.features.length > 3 && (
              <span className="text-xs px-2 py-1 text-muted-foreground">
                +{car.features.length - 3} more
              </span>
            )}
          </div>
        </div>

        <Link href={`/customer/booking/${car.id}`} onClick={handleBookingClick}>
          <Button 
            className={`w-full font-bold h-11 transition-all ${
              !canBook 
                ? 'bg-slate-200 text-slate-500 hover:bg-slate-300' 
                : 'bg-primary hover:bg-primary/90'
            }`}
          >
            {getButtonText()}
          </Button>
        </Link>
      </div>
    </Card>
  );
}
