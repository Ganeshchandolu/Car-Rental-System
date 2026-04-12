import { NextRequest, NextResponse } from 'next/server';
import { mockDb, Car } from '@/lib/models';
import { hashPassword, generateId } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // Create demo user if not exists
    const demoUserExists = mockDb.users.find(u => u.email === 'demo@example.com');
    if (!demoUserExists) {
      mockDb.users.push({
        id: generateId(),
        email: 'demo@example.com',
        passwordHash: hashPassword('password123'),
        firstName: 'Demo',
        lastName: 'User',
        phone: '+1 (555) 123-4567',
        licenseNumber: 'DL123456789',
        licenseExpiry: '2026-12-31',
        address: '123 Main St, San Francisco, CA 94103',
        role: 'customer',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // Create demo admin if not exists
    const demoAdminExists = mockDb.users.find(u => u.email === 'admin@example.com');
    if (!demoAdminExists) {
      mockDb.users.push({
        id: generateId(),
        email: 'admin@example.com',
        passwordHash: hashPassword('admin123'),
        firstName: 'Admin',
        lastName: 'User',
        phone: '+1 (555) 987-6543',
        licenseNumber: 'DL987654321',
        licenseExpiry: '2026-12-31',
        address: '456 Oak Ave, San Francisco, CA 94105',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // Create demo cars if not exists
    if (mockDb.cars.length === 0) {
      const demoCars: Car[] = [
        {
          id: generateId(),
          make: 'Toyota',
          model: 'Camry',
          year: 2024,
          licensePlate: 'CA-001',
          color: 'Silver',
          seats: 5,
          transmission: 'automatic',
          fuelType: 'petrol',
          mileage: 15000,
          dailyRate: 45,
          features: ['GPS', 'Backup Camera', 'Bluetooth', 'Air Conditioning'],
          imageUrl: '/cars/camry.jpg',
          status: 'available',
          rating: 4.5,
          reviewCount: 128,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: generateId(),
          make: 'Honda',
          model: 'Accord',
          year: 2024,
          licensePlate: 'CA-002',
          color: 'Black',
          seats: 5,
          transmission: 'automatic',
          fuelType: 'petrol',
          mileage: 12000,
          dailyRate: 50,
          features: ['GPS', 'Sunroof', 'Bluetooth', 'Climate Control'],
          imageUrl: '/cars/accord.jpg',
          status: 'available',
          rating: 4.7,
          reviewCount: 156,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: generateId(),
          make: 'BMW',
          model: '3 Series',
          year: 2024,
          licensePlate: 'CA-003',
          color: 'White',
          seats: 5,
          transmission: 'automatic',
          fuelType: 'petrol',
          mileage: 8000,
          dailyRate: 85,
          features: ['Premium Sound', 'Leather Seats', 'GPS', 'Panoramic Sunroof'],
          imageUrl: '/cars/bmw.jpg',
          status: 'available',
          rating: 4.8,
          reviewCount: 98,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: generateId(),
          make: 'Audi',
          model: 'A4',
          year: 2024,
          licensePlate: 'CA-004',
          color: 'Gray',
          seats: 5,
          transmission: 'automatic',
          fuelType: 'petrol',
          mileage: 10000,
          dailyRate: 90,
          features: ['Premium Sound', 'Leather Seats', 'All-Wheel Drive', 'GPS'],
          imageUrl: '/cars/audi.jpg',
          status: 'available',
          rating: 4.6,
          reviewCount: 112,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: generateId(),
          make: 'Tesla',
          model: 'Model 3',
          year: 2024,
          licensePlate: 'CA-005',
          color: 'Red',
          seats: 5,
          transmission: 'automatic',
          fuelType: 'electric',
          mileage: 5000,
          dailyRate: 75,
          features: ['Autopilot', 'Fast Charging', 'Premium Sound', 'Glass Roof'],
          imageUrl: '/cars/tesla.jpg',
          status: 'available',
          rating: 4.9,
          reviewCount: 234,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: generateId(),
          make: 'Mercedes',
          model: 'C-Class',
          year: 2024,
          licensePlate: 'CA-006',
          color: 'Blue',
          seats: 5,
          transmission: 'automatic',
          fuelType: 'petrol',
          mileage: 7000,
          dailyRate: 100,
          features: ['Premium Sound', 'Leather Seats', 'Panoramic Sunroof', 'Air Suspension'],
          imageUrl: '/cars/mercedes.jpg',
          status: 'available',
          rating: 4.7,
          reviewCount: 145,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: generateId(),
          make: 'Chevrolet',
          model: 'Silverado',
          year: 2024,
          licensePlate: 'CA-007',
          color: 'Black',
          seats: 5,
          transmission: 'automatic',
          fuelType: 'petrol',
          mileage: 20000,
          dailyRate: 65,
          features: ['Tow Hitch', 'Backup Camera', 'Bluetooth', 'Cruise Control'],
          imageUrl: '/cars/silverado.jpg',
          status: 'available',
          rating: 4.4,
          reviewCount: 89,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: generateId(),
          make: 'Mazda',
          model: 'CX-5',
          year: 2024,
          licensePlate: 'CA-008',
          color: 'Orange',
          seats: 5,
          transmission: 'automatic',
          fuelType: 'petrol',
          mileage: 11000,
          dailyRate: 55,
          features: ['All-Wheel Drive', 'Backup Camera', 'Bluetooth', 'Power Liftgate'],
          imageUrl: '/cars/mazda.jpg',
          status: 'available',
          rating: 4.5,
          reviewCount: 103,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockDb.cars.push(...demoCars);
    }

    return NextResponse.json(
      {
        message: 'Demo data initialized successfully',
        users: mockDb.users.length,
        cars: mockDb.cars.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Init error:', error);
    return NextResponse.json(
      { error: 'Initialization failed' },
      { status: 500 }
    );
  }
}
