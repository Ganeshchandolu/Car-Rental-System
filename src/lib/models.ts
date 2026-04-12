// Mock Database Models for Car Rental System
import fs from 'fs';
import path from 'path';

export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone: string;
  licenseNumber: string;
  licenseExpiry: string;
  address: string;
  role: UserRole;
  membershipType: 'regular' | 'premium';
  isVerified: boolean;
  age?: number;
  verificationDocuments: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  color: string;
  seats: number;
  transmission: 'manual' | 'automatic';
  fuelType: 'petrol' | 'diesel' | 'electric' | 'hybrid';
  mileage: number;
  dailyRate: number; // in currency units
  kmRate?: number; // per km rate
  features: string[]; // e.g., ['GPS', 'Backup Camera', 'Bluetooth', 'Climate Control']
  imageUrl: string;
  status: 'available' | 'rented' | 'maintenance';
  isPremiumOnly: boolean;
  demandLevel: 'low' | 'medium' | 'high';
  rating: number; // 1-5
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface Booking {
  id: string;
  userId: string;
  carId: string;
  pickupDate: Date;
  returnDate: Date;
  pickupLocation: string;
  returnLocation: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  totalDays: number;
  dailyRate: number;
  subtotal: number;
  insuranceCost: number;
  taxAmount: number;
  totalPrice: number;
  distance?: number;
  fareType: 'day' | 'km';
  fareValue: number;
  isPriority: boolean;
  membershipDiscount: number;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  bookingId: string;
  userId: string;
  amount: number;
  status: PaymentStatus;
  method: 'card' | 'bank_transfer' | 'wallet';
  transactionId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Otp {
  email: string;
  code: string;
  expiresAt: Date;
}

// Mock Data Storage
export interface MockDatabase {
  users: User[];
  cars: Car[];
  bookings: Booking[];
  payments: Payment[];
  otps: Otp[];
}

// Initialize mock database
const initialMockDb: MockDatabase = {
  users: [
    {
      id: 'demo-user-1',
      email: 'demo@example.com',
      passwordHash: 'mock_hash_password123',
      firstName: 'Demo',
      lastName: 'User',
      phone: '+1 (555) 123-4567',
      licenseNumber: 'DL123456789',
      licenseExpiry: '2026-12-31',
      address: '123 Main St, San Francisco, CA 94103',
      role: 'customer',
      membershipType: 'regular',
      isVerified: true,
      verificationDocuments: [],
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: 'admin-user-1',
      email: 'admin@example.com',
      passwordHash: 'mock_hash_admin123',
      firstName: 'Admin',
      lastName: 'User',
      phone: '+1 (555) 987-6543',
      licenseNumber: 'DL987654321',
      licenseExpiry: '2026-12-31',
      address: '456 Oak Ave, San Francisco, CA 94105',
      role: 'admin',
      membershipType: 'premium',
      isVerified: true,
      age: 28,
      verificationDocuments: ['driving_license.pdf', 'passport.pdf'],
      createdAt: new Date('2023-01-01'),
      updatedAt: new Date('2023-01-01'),
    },
    {
      id: 'ganesh-user-1',
      email: 'ganeshchandolu9@gmail.com',
      passwordHash: 'mock_hash_password123',
      firstName: 'Ganesh',
      lastName: 'Chandolu',
      phone: '+91 99999 99999',
      licenseNumber: 'DL123456789',
      licenseExpiry: '2026-12-31',
      address: 'Hyderabad, India',
      role: 'customer',
      membershipType: 'premium',
      isVerified: true,
      verificationDocuments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  ],
  cars: [
    {
      id: 'car-001',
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
      kmRate: 8,
      features: ['GPS', 'Backup Camera', 'Bluetooth', 'Air Conditioning'],
      imageUrl: '/cars/camry.jpg',
      status: 'available',
      isPremiumOnly: false,
      demandLevel: 'low',
      rating: 4.5,
      reviewCount: 128,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: 'car-002',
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
      imageUrl: '/cars/accord-v2.png',
      status: 'available',
      isPremiumOnly: false,
      demandLevel: 'medium',
      rating: 4.7,
      reviewCount: 156,
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    },
    {
      id: 'car-003',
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
      isPremiumOnly: true,
      demandLevel: 'high',
      rating: 4.8,
      reviewCount: 98,
      createdAt: new Date('2024-01-03'),
      updatedAt: new Date('2024-01-03'),
    },
    {
      id: 'car-004',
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
      kmRate: 10,
      features: ['Premium Sound', 'Leather Seats', 'All-Wheel Drive', 'GPS'],
      imageUrl: '/cars/audi.jpg',
      status: 'available',
      isPremiumOnly: true,
      demandLevel: 'high',
      rating: 4.6,
      reviewCount: 112,
      createdAt: new Date('2024-01-04'),
      updatedAt: new Date('2024-01-04'),
    },
    {
      id: 'car-005',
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
      isPremiumOnly: true,
      demandLevel: 'medium',
      rating: 4.9,
      reviewCount: 234,
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-01-05'),
    },
    {
      id: 'car-006',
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
      isPremiumOnly: true,
      demandLevel: 'low',
      rating: 4.7,
      reviewCount: 145,
      createdAt: new Date('2024-01-06'),
      updatedAt: new Date('2024-01-06'),
    },
    {
      id: 'car-007',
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
      isPremiumOnly: false,
      demandLevel: 'low',
      rating: 4.4,
      reviewCount: 89,
      createdAt: new Date('2024-01-07'),
      updatedAt: new Date('2024-01-07'),
    },
    {
      id: 'car-008',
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
      isPremiumOnly: false,
      demandLevel: 'low',
      rating: 4.5,
      reviewCount: 103,
      createdAt: new Date('2024-01-08'),
      updatedAt: new Date('2024-01-08'),
    },
    {
      id: 'car-009',
      make: 'Mercedes-Benz',
      model: 'E-Class',
      year: 2024,
      licensePlate: 'CA-009',
      color: 'Silver',
      seats: 5,
      transmission: 'automatic',
      fuelType: 'diesel',
      mileage: 5000,
      dailyRate: 150,
      kmRate: 11,
      features: ['Premium Sound', 'Leather Seats', 'Massage Seats'],
      imageUrl: '/cars/mercedes-e.png',
      status: 'available',
      isPremiumOnly: true,
      demandLevel: 'medium',
      rating: 4.8,
      reviewCount: 45,
      createdAt: new Date('2024-01-09'),
      updatedAt: new Date('2024-01-09'),
    },
    {
      id: 'car-010',
      make: 'Toyota',
      model: 'Fortuner',
      year: 2024,
      licensePlate: 'CA-010',
      color: 'White',
      seats: 7,
      transmission: 'automatic',
      fuelType: 'diesel',
      mileage: 18000,
      dailyRate: 120,
      features: ['Off-Road Package', '7 Seats', 'Roof Rack'],
      imageUrl: '/cars/fortuner-v2.png',
      status: 'available',
      isPremiumOnly: false,
      demandLevel: 'high',
      rating: 4.6,
      reviewCount: 92,
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-10'),
    },
  ],
  bookings: [
    {
      id: 'booking-screenshot-1',
      userId: 'demo-user-1',
      carId: 'car-009',
      pickupDate: new Date('2018-07-01T10:00:00'),
      returnDate: new Date('2018-07-02T10:00:00'),
      pickupLocation: 'Hyderabad',
      returnLocation: 'Guntur',
      status: 'completed',
      paymentStatus: 'completed',
      totalDays: 1,
      dailyRate: 150,
      subtotal: 5884,
      insuranceCost: 0,
      taxAmount: 0,
      totalPrice: 5884,
      distance: 244,
      fareType: 'km',
      fareValue: 11,
      isPriority: false,
      membershipDiscount: 0,
      notes: 'Demo booking from screenshot',
      createdAt: new Date('2018-06-25'),
      updatedAt: new Date('2018-07-02'),
    },
    {
      id: 'booking-screenshot-2',
      userId: 'demo-user-1',
      carId: 'car-004', // Audi A4
      pickupDate: new Date('2018-07-28T10:00:00'),
      returnDate: new Date('2018-07-29T10:00:00'),
      pickupLocation: 'Hyderabad',
      returnLocation: 'Vijayawada',
      status: 'completed',
      paymentStatus: 'completed',
      totalDays: 1,
      dailyRate: 90,
      subtotal: 690,
      insuranceCost: 0,
      taxAmount: 0,
      totalPrice: 690,
      distance: 69,
      fareType: 'km',
      fareValue: 10,
      isPriority: false,
      membershipDiscount: 0,
      notes: 'Demo booking from screenshot',
      createdAt: new Date('2018-07-20'),
      updatedAt: new Date('2018-07-29'),
    },
    {
      id: 'booking-screenshot-3',
      userId: 'demo-user-1',
      carId: 'car-010', // Fortuner
      pickupDate: new Date('2018-07-23T10:00:00'),
      returnDate: new Date('2018-07-26T10:00:00'),
      pickupLocation: 'Hyderabad',
      returnLocation: 'Bangalore',
      status: 'completed',
      paymentStatus: 'completed',
      totalDays: 3,
      dailyRate: 3200,
      subtotal: 9600,
      insuranceCost: 0,
      taxAmount: 0,
      totalPrice: 9600,
      distance: 0,
      fareType: 'day',
      fareValue: 3200,
      isPriority: true,
      membershipDiscount: 1440,
      notes: 'Demo booking from screenshot',
      createdAt: new Date('2018-07-15'),
      updatedAt: new Date('2018-07-26'),
    }
  ],
  payments: [],
  otps: [],
};

// Singleton pattern for mock database to persist state in development
const globalForMockDb = globalThis as unknown as {
  mockDb: MockDatabase | undefined;
};

export const mockDb = globalForMockDb.mockDb ?? initialMockDb;

// Forcefully update the in-memory database to fix the broken images during hot-reloads
if (globalForMockDb.mockDb) {
  const accord = globalForMockDb.mockDb.cars.find(c => c.id === 'car-002');
  if (accord) accord.imageUrl = '/cars/accord-v2.png';

  const eClass = globalForMockDb.mockDb.cars.find(c => c.id === 'car-009');
  if (eClass) eClass.imageUrl = '/cars/mercedes-e.png';

  const fortuner = globalForMockDb.mockDb.cars.find(c => c.id === 'car-010');
  if (fortuner) fortuner.imageUrl = '/cars/fortuner-v2.png';
}

if (process.env.NODE_ENV !== 'production') {
  globalForMockDb.mockDb = mockDb;
}

// ── Persistence Logic ──
const DB_FILE = path.join(process.cwd(), 'src', 'lib', 'db.json');

export function persistDb() {
  try {
    const data = JSON.stringify(mockDb, null, 2);
    fs.writeFileSync(DB_FILE, data, 'utf-8');
    console.log('Database persisted to file:', DB_FILE);
  } catch (error) {
    console.error('Failed to persist database:', error);
  }
}

// Load initial data from file if it exists
if (fs.existsSync(DB_FILE)) {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    
    // Revive dates for OTPs
    if (parsed.otps) {
      mockDb.otps = parsed.otps.map((o: any) => ({
        ...o,
        expiresAt: new Date(o.expiresAt)
      }));
    }
    
    // Revive dates for Bookings
    if (parsed.bookings) {
      mockDb.bookings = parsed.bookings.map((b: any) => ({
        ...b,
        pickupDate: new Date(b.pickupDate),
        returnDate: new Date(b.returnDate),
        createdAt: new Date(b.createdAt),
        updatedAt: new Date(b.updatedAt)
      }));
    }

    // Copy other fields
    mockDb.users = parsed.users || mockDb.users;
    mockDb.cars = parsed.cars || mockDb.cars;
    mockDb.payments = parsed.payments || mockDb.payments;
    
    // Fallback for missing membership fields in existing DB
    mockDb.users.forEach(u => {
      if (!u.membershipType) u.membershipType = 'regular';
      if (u.isVerified === undefined) u.isVerified = true;
      if (!u.verificationDocuments) u.verificationDocuments = [];
    });

    mockDb.cars.forEach(c => {
      if (c.isPremiumOnly === undefined) c.isPremiumOnly = false;
      if (!c.demandLevel) c.demandLevel = 'low';
    });

    mockDb.bookings.forEach(b => {
      if (b.isPriority === undefined) b.isPriority = false;
      if (b.membershipDiscount === undefined) b.membershipDiscount = 0;
    });

    console.log('Database loaded from file:', DB_FILE);
  } catch (error) {
    console.error('Failed to load database from file, using initial state:', error);
  }
}
