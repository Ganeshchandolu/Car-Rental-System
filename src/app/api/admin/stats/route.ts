import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/models';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser || authUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const totalUsers = mockDb.users.length;
    const totalCars = mockDb.cars.length;
    const totalBookings = mockDb.bookings.length;
    const activeBookings = mockDb.bookings.filter(b => b.status === 'active' || b.status === 'confirmed').length;
    const availableCars = mockDb.cars.filter(c => c.status === 'available').length;
    const totalRevenue = mockDb.bookings.reduce((sum, booking) => sum + booking.totalPrice, 0);

    return NextResponse.json(
      {
        stats: {
          totalUsers,
          totalCars,
          totalBookings,
          totalRevenue,
          activeBookings,
          availableCars,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
