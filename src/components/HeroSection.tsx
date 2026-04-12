'use client';

import Link from 'next/link';
import { useAuth } from '@/app/context/AuthContext';
import { Button } from '@/components/ui/button';

export default function HeroSection() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="relative bg-gradient-to-br from-primary/5 to-accent/5 min-h-[600px] flex items-center py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Content */}
          <div className="flex flex-col gap-8">
            <div>
              <h1 className="text-5xl sm:text-6xl font-bold text-balance mb-4">
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Premium Car Rental
                </span>
                <br />
                Made Simple
              </h1>
              <p className="text-lg text-muted-foreground text-balance leading-relaxed">
                Experience luxury and convenience with our premium fleet of vehicles. From economy to luxury cars, we have the perfect ride for every occasion.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              {isAuthenticated ? (
                <Link href="/customer/cars">
                  <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90">
                    Browse Cars
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/register">
                    <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90">
                      Get Started
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto">
                      Sign In
                    </Button>
                  </Link>
                </>
              )}
            </div>

            <div className="flex gap-6 pt-4">
              <div>
                <div className="text-3xl font-bold text-primary">2,500+</div>
                <p className="text-sm text-muted-foreground">Happy Customers</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">500+</div>
                <p className="text-sm text-muted-foreground">Premium Cars</p>
              </div>
              <div>
                <div className="text-3xl font-bold text-primary">24/7</div>
                <p className="text-sm text-muted-foreground">Support</p>
              </div>
            </div>
          </div>

          {/* Right side - Image */}
          <div className="relative h-[400px] lg:h-[500px] rounded-2xl overflow-hidden shadow-2xl">
            <img
              src="/images/hero.jpg"
              alt="Premium luxury car on scenic mountain road"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
