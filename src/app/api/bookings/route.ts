import { NextRequest, NextResponse } from 'next/server';
import { mockDb, Booking } from '@/lib/models';
import { generateId, getAuthUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = mockDb.users.find(u => u.id === authUser.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const {
      carId,
      pickupDate,
      returnDate,
      pickupLocation,
      returnLocation,
      notes,
      insuranceIncluded,
    } = body;

    // Validation
    if (!carId || !pickupDate || !returnDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (pickupLocation === returnLocation) {
      return NextResponse.json(
        { error: 'Pickup and return locations must be different' },
        { status: 400 }
      );
    }

    // Find car
    const car = mockDb.cars.find(c => c.id === carId);
    if (!car) {
      return NextResponse.json(
        { error: 'Car not found' },
        { status: 404 }
      );
    }

    // Calculate costs
    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);
    const totalDays = Math.ceil((returnD.getTime() - pickup.getTime()) / (1000 * 60 * 60 * 24)) || 1;
    
    // Determine fare type and calculate subtotal
    // In a real app, this might come from the car features or user selection
    const fareType = car.kmRate && totalDays <= 1 ? 'km' : 'day';
    // Generate a simulated distance driven for the rental
    const distanceVal = body.distance || Math.floor(Math.random() * 400) + 50; 
    const fareValue = fareType === 'km' ? (car.kmRate || 10) : (car.dailyRate || 3200);
    
    let subtotal = 0;
    if (fareType === 'km') {
      subtotal = fareValue * distanceVal;
    } else {
      subtotal = fareValue * totalDays;
    }

    const insuranceCost = insuranceIncluded ? subtotal * 0.15 : 0;
    const membershipDiscount = user.membershipType === 'premium' ? (subtotal + insuranceCost) * 0.15 : 0;
    const taxAmount = (subtotal + insuranceCost - membershipDiscount) * 0.08;
    const totalPrice = subtotal + insuranceCost - membershipDiscount + taxAmount;
 
    // Create booking
    const newBooking: Booking = {
      id: generateId(),
      userId: authUser.userId,
      carId,
      pickupDate: pickup,
      returnDate: returnD,
      pickupLocation: pickupLocation || 'Hyderabad',
      returnLocation: returnLocation || 'Guntur',
      status: 'pending',
      paymentStatus: 'pending',
      totalDays,
      dailyRate: car.dailyRate,
      subtotal,
      insuranceCost,
      taxAmount,
      totalPrice,
      distance: distanceVal,
      fareType,
      fareValue,
      isPriority: user.membershipType === 'premium',
      membershipDiscount,
      notes: notes || '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockDb.bookings.push(newBooking);

    return NextResponse.json(
      {
        message: 'Booking created successfully',
        booking: newBooking,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Booking error:', error);
    return NextResponse.json(
      { error: 'Booking creation failed' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userBookings = mockDb.bookings.filter(b => b.userId === authUser.userId);

    // Enrich with car details
    const bookingsWithCars = userBookings.map(booking => {
      const car = mockDb.cars.find(c => c.id === booking.carId);
      return {
        ...booking,
        car: car ? {
          id: car.id,
          make: car.make,
          model: car.model,
          year: car.year,
          color: car.color,
          licensePlate: car.licensePlate,
          imageUrl: car.imageUrl,
        } : null,
      };
    });

    return NextResponse.json(
      {
        bookings: bookingsWithCars,
        total: bookingsWithCars.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}
