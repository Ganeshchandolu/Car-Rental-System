import { NextRequest, NextResponse } from 'next/server';
import { mockDb, persistDb } from '@/lib/models';
import { getAuthUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { 
      firstName, 
      lastName, 
      phone, 
      age, 
      address, 
      licenseNumber, 
      membershipType 
    } = body;

    // Find user in mockDb
    let user = mockDb.users.find(u => u.id === authUser.userId);
    
    // If not found (Supabase user), handled by ensureUserInMockDb logic or just create here
    if (!user) {
      // In a real app, we'd fetch from Supabase and sync. 
      // For this mock, we'll create the entry if missing.
      const newUser = {
        id: authUser.userId,
        email: authUser.email || 'user@example.com',
        passwordHash: '',
        firstName: firstName || 'User',
        lastName: lastName || '',
        phone: phone || '',
        licenseNumber: licenseNumber || '',
        licenseExpiry: '',
        address: address || '',
        role: 'customer' as const,
        membershipType: membershipType || 'regular',
        isVerified: false,
        verificationDocuments: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        age: age || undefined,
      };
      mockDb.users.push(newUser);
      user = newUser;
    } else {
      // Update existing user
      if (firstName !== undefined) user.firstName = firstName;
      if (lastName !== undefined) user.lastName = lastName;
      if (phone !== undefined) user.phone = phone;
      if (age !== undefined) user.age = Number(age);
      if (address !== undefined) user.address = address;
      if (licenseNumber !== undefined) user.licenseNumber = licenseNumber;
      // membershipType is no longer editable via profile (must verify identity)
      user.updatedAt = new Date();
    }

    persistDb();

    return NextResponse.json({ 
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        name: `${user.firstName} ${user.lastName}`.trim(),
        phone: user.phone,
        age: user.age,
        address: user.address,
        licenseNumber: user.licenseNumber,
        membershipType: user.membershipType,
        isVerified: user.isVerified
      }
    });

  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
