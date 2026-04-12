import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/models';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const make = searchParams.get('make');
    const fuelType = searchParams.get('fuelType');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const seats = searchParams.get('seats');
    const sortBy = searchParams.get('sortBy') || 'rating';

    let filteredCars = mockDb.cars.filter(car => car.status === 'available');
    
    // In a real app, we'd filter based on the authenticated user's membership
    // or return all and let the frontend handle the "exclusive" UI.

    if (make) {
      filteredCars = filteredCars.filter(car => car.make.toLowerCase() === make.toLowerCase());
    }

    if (fuelType) {
      filteredCars = filteredCars.filter(car => car.fuelType === fuelType);
    }

    if (minPrice) {
      filteredCars = filteredCars.filter(car => car.dailyRate >= parseInt(minPrice));
    }

    if (maxPrice) {
      filteredCars = filteredCars.filter(car => car.dailyRate <= parseInt(maxPrice));
    }

    if (seats) {
      filteredCars = filteredCars.filter(car => car.seats >= parseInt(seats));
    }

    // Sort
    if (sortBy === 'price-low') {
      filteredCars.sort((a, b) => a.dailyRate - b.dailyRate);
    } else if (sortBy === 'price-high') {
      filteredCars.sort((a, b) => b.dailyRate - a.dailyRate);
    } else if (sortBy === 'rating') {
      filteredCars.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'newest') {
      filteredCars.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return NextResponse.json(
      {
        cars: filteredCars,
        total: filteredCars.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching cars:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cars' },
      { status: 500 }
    );
  }
}
