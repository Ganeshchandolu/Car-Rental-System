'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/app/context/AuthContext';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CarCard from '@/components/CarCard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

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
}

export default function CarsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [cars, setCars] = useState<Car[]>([]);
  const [filteredCars, setFilteredCars] = useState<Car[]>([]);
  const [carsLoading, setCarsLoading] = useState(true);
  const [sortBy, setSortBy] = useState('rating');
  const [filters, setFilters] = useState({
    make: '',
    fuelType: '',
    minPrice: '',
    maxPrice: '',
    seats: '',
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const params = new URLSearchParams();
        if (filters.make) params.append('make', filters.make);
        if (filters.fuelType) params.append('fuelType', filters.fuelType);
        if (filters.minPrice) params.append('minPrice', filters.minPrice);
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
        if (filters.seats) params.append('seats', filters.seats);
        params.append('sortBy', sortBy);

        const response = await fetch(`/api/cars?${params}`);
        const data = await response.json();
        setCars(data.cars);
        setFilteredCars(data.cars);
      } catch (error) {
        console.error('Error fetching cars:', error);
      } finally {
        setCarsLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchCars();
    }
  }, [filters, sortBy, isAuthenticated]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({
      make: '',
      fuelType: '',
      minPrice: '',
      maxPrice: '',
      seats: '',
    });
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
      <main className="min-h-screen bg-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Available Cars</h1>
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground text-lg">Browse and book from our premium fleet</p>
              {user && (
                <div className={`px-4 py-2 rounded-2xl border flex items-center gap-2 shadow-sm transition-all hover:scale-105 cursor-pointer select-none active:scale-95 ${
                  user.membershipType === 'premium' 
                    ? 'bg-amber-50 border-amber-200 text-amber-700' 
                    : 'bg-slate-50 border-slate-200 text-slate-700 opacity-80 hover:opacity-100 hover:border-primary/50'
                }`}
                onClick={() => {
                  if (user.membershipType !== 'premium') {
                    router.push('/customer/verification');
                  }
                }}>
                  <span className="text-xl">{user.membershipType === 'premium' ? '👑' : '🚗'}</span>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest leading-none">Your Status</span>
                    <span className="font-bold text-sm tracking-tight">
                      {user.membershipType === 'premium' ? 'PREMIUM MEMBER' : 'REGULAR (VERIFY TO UPGRADE)'}
                    </span>
                  </div>
                  {user.isVerified && <CheckCircle2 className="h-4 w-4 text-emerald-500 ml-1" />}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Filters Sidebar */}
            <div className="lg:col-span-1">
              <Card className="p-6 h-fit sticky top-20">
                <h2 className="text-lg font-semibold mb-6">Filters</h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Make</label>
                    <select
                      value={filters.make}
                      onChange={(e) => handleFilterChange('make', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-input text-foreground text-sm"
                    >
                      <option value="">All Makes</option>
                      <option value="Toyota">Toyota</option>
                      <option value="Honda">Honda</option>
                      <option value="BMW">BMW</option>
                      <option value="Audi">Audi</option>
                      <option value="Tesla">Tesla</option>
                      <option value="Mercedes">Mercedes</option>
                      <option value="Chevrolet">Chevrolet</option>
                      <option value="Mazda">Mazda</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Fuel Type</label>
                    <select
                      value={filters.fuelType}
                      onChange={(e) => handleFilterChange('fuelType', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-input text-foreground text-sm"
                    >
                      <option value="">All Types</option>
                      <option value="petrol">Petrol</option>
                      <option value="diesel">Diesel</option>
                      <option value="electric">Electric</option>
                      <option value="hybrid">Hybrid</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Daily Rate</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={filters.minPrice}
                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-input text-foreground text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={filters.maxPrice}
                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-input text-foreground text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Seats</label>
                    <select
                      value={filters.seats}
                      onChange={(e) => handleFilterChange('seats', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-input text-foreground text-sm"
                    >
                      <option value="">Any</option>
                      <option value="2">2+ Seats</option>
                      <option value="5">5+ Seats</option>
                      <option value="7">7+ Seats</option>
                    </select>
                  </div>

                  <Button
                    variant="outline"
                    onClick={resetFilters}
                    className="w-full text-sm"
                  >
                    Reset Filters
                  </Button>
                </div>
              </Card>
            </div>

            {/* Cars Grid */}
            <div className="lg:col-span-3">
              <div className="mb-6 flex justify-between items-center">
                <div className="text-sm text-muted-foreground">
                  Showing {filteredCars.length} car{filteredCars.length !== 1 ? 's' : ''}
                </div>
                <div>
                  <label className="text-sm font-medium mr-2">Sort by:</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-border bg-input text-foreground text-sm"
                  >
                    <option value="rating">Highest Rating</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="newest">Newest</option>
                  </select>
                </div>
              </div>

              {carsLoading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
              ) : filteredCars.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredCars.map(car => (
                    <CarCard key={car.id} car={car} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-lg">No cars match your filters</p>
                  <Button
                    variant="outline"
                    onClick={resetFilters}
                    className="mt-4"
                  >
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
