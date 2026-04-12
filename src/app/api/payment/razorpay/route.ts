import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/models';
import { getAuthUser } from '@/lib/auth';

// Creates a Razorpay order (amount in paise = INR * 100)
export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { bookingId } = await request.json();

    const booking = mockDb.bookings.find(b => b.id === bookingId && b.userId === authUser.userId);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Amount in paise (INR). We treat 1 USD = 83 INR for demo purposes.
    const amountInPaise = Math.round(booking.totalPrice * 83 * 100);

    // In production you would call Razorpay API here to create a real order.
    // For test/demo we return a mock order that works with Razorpay test keys.
    const mockOrderId = `order_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

    return NextResponse.json({
      orderId: mockOrderId,
      amount: amountInPaise,
      currency: 'INR',
      bookingId: booking.id,
      totalPrice: booking.totalPrice,
    });
  } catch (error) {
    console.error('Razorpay order error:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
