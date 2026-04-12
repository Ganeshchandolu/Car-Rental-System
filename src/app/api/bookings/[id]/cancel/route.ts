import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/models';
import { getAuthUser } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Await params if it's a promise (Next.js 15 compatibility)
    const resolvedParams = await (params as any);
    const id = resolvedParams.id;
    
    console.log('CANCELLATION REQUEST: Received ID:', id, 'from params:', resolvedParams);
    console.log('CURRENT BOOKINGS DB SIZE:', mockDb.bookings.length);
    
    const bookingIndex = mockDb.bookings.findIndex(b => b.id === id);

    if (bookingIndex === -1) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const booking = mockDb.bookings[bookingIndex];

    // Ensure the booking belongs to the user
    if (booking.userId !== authUser.userId) {
      return NextResponse.json({ error: 'Unauthorized to cancel this booking' }, { status: 403 });
    }

    // Only allow cancellation for pending or confirmed bookings
    if (booking.status !== 'pending' && booking.status !== 'confirmed') {
      return NextResponse.json(
        { error: `Cannot cancel a booking with status: ${booking.status}` },
        { status: 400 }
      );
    }

    // Update status to cancelled
    mockDb.bookings[bookingIndex] = {
      ...booking,
      status: 'cancelled',
      updatedAt: new Date()
    };

    // If car status management is needed, we could find the car and make it 'available'
    // but the current booking logic doesn't strictly lock cars yet.
    // However, it's good practice:
    const car = mockDb.cars.find(c => c.id === booking.carId);
    if (car && car.status === 'rented') {
        car.status = 'available';
        car.updatedAt = new Date();
    }

    return NextResponse.json({ 
      message: 'Booking cancelled successfully',
      booking: mockDb.bookings[bookingIndex]
    }, { status: 200 });

  } catch (error) {
    console.error('Cancellation error:', error);
    return NextResponse.json({ error: 'Failed to cancel booking' }, { status: 500 });
  }
}
