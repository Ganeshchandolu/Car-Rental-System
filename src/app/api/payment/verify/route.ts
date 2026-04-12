import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/models';
import { generateId, getAuthUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { bookingId, razorpayPaymentId, razorpayOrderId } = await request.json();

    if (!bookingId || !razorpayPaymentId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const booking = mockDb.bookings.find(b => b.id === bookingId && b.userId === authUser.userId);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (booking.paymentStatus === 'completed') {
      return NextResponse.json({ success: true, message: 'Payment already verified' }, { status: 200 });
    }

    // Update booking status
    booking.paymentStatus = 'completed';
    booking.status = 'confirmed';
    booking.updatedAt = new Date();

    // Create mock payment record
    mockDb.payments.push({
      id: generateId(),
      bookingId: booking.id,
      userId: authUser.userId,
      amount: booking.totalPrice,
      status: 'completed',
      method: 'card',
      transactionId: razorpayPaymentId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json({ success: true, message: 'Payment verified successfully' }, { status: 200 });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
