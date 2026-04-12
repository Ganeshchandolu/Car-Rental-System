import { NextRequest, NextResponse } from 'next/server';
import { mockDb } from '@/lib/models';
import { getAuthUser, hashPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();
    
    if (!password || password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    // Get the authenticated user from the request (manages legacy token)
    const authUser = await getAuthUser(request);
    
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized. Please log in with OTP again.' }, { status: 401 });
    }

    // Find user in mockDb
    let userIndex = mockDb.users.findIndex(u => u.email.toLowerCase() === authUser.email.toLowerCase());
    
    if (userIndex === -1) {
      // Create a user in mockDb so they can log in via legacy fallback later
      const newUser = {
        id: authUser.userId || `cust-${Math.random().toString(36).substring(7)}`,
        email: authUser.email,
        passwordHash: hashPassword(password),
        firstName: authUser.email.split('@')[0],
        lastName: 'User',
        phone: '',
        licenseNumber: '',
        licenseExpiry: '',
        address: '',
        role: (authUser.role as any) || 'customer',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockDb.users.push(newUser);
      console.log(`Created new mock user for legacy login: ${authUser.email}`);
    } else {
      // Update existing password
      mockDb.users[userIndex].passwordHash = hashPassword(password);
      mockDb.users[userIndex].updatedAt = new Date();
      console.log(`Updated legacy password for: ${authUser.email}`);
    }

    return NextResponse.json({ message: 'Password updated successfully' }, { status: 200 });
  } catch (error) {
    console.error('Password Update Error:', error);
    return NextResponse.json({ error: 'Failed to update password' }, { status: 500 });
  }
}
