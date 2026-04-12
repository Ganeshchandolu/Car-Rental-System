'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const SAMPLE_CARS = [
  { id: '1', make: 'Toyota', model: 'Camry', year: 2024, seats: 5, transmission: 'automatic', dailyRate: 45 },
  { id: '2', make: 'Honda', model: 'Accord', year: 2024, seats: 5, transmission: 'automatic', dailyRate: 50 },
  { id: '3', make: 'BMW', model: '3 Series', year: 2024, seats: 5, transmission: 'automatic', dailyRate: 85 },
  { id: '4', make: 'Audi', model: 'A4', year: 2024, seats: 5, transmission: 'automatic', dailyRate: 90 },
  { id: '5', make: 'Tesla', model: 'Model 3', year: 2024, seats: 5, transmission: 'automatic', dailyRate: 75 },
  { id: '6', make: 'Mercedes', model: 'C-Class', year: 2024, seats: 5, transmission: 'automatic', dailyRate: 100 },
];

export default function CarsShowcase() {
  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Our Fleet</h2>
          <p className="text-lg text-muted-foreground text-balance">
            Handpicked vehicles from trusted manufacturers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SAMPLE_CARS.map((car) => (
            <Card key={car.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="h-48 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-5xl mb-2">🚗</div>
                  <p className="text-sm text-muted-foreground">{car.year} {car.make} {car.model}</p>
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">{car.make} {car.model}</h3>
                
                <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                  <div>
                    <p className="text-muted-foreground">Seats</p>
                    <p className="font-semibold">{car.seats}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Transmission</p>
                    <p className="font-semibold capitalize">{car.transmission}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Year</p>
                    <p className="font-semibold">{car.year}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Daily Rate</p>
                    <p className="font-semibold text-primary">${car.dailyRate}</p>
                  </div>
                </div>

                <Link href="/login" className="w-full">
                  <Button className="w-full bg-primary hover:bg-primary/90">
                    Book Now
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link href="/login">
            <Button size="lg" variant="outline">
              View All Cars
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
