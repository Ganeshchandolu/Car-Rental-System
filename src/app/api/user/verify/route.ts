import { NextRequest, NextResponse } from 'next/server';
import { mockDb, persistDb, User } from '@/lib/models';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, documents } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    let user = mockDb.users.find(u => u.id === userId);
    
    // If user is from Supabase (not in mockDb), create a placeholder
    if (!user) {
      console.log('API: Creating mock entry for Supabase user', userId);
      const newUser: User = {
        id: userId,
        email: 'user@example.com',
        passwordHash: '',
        firstName: 'Supabase',
        lastName: 'User',
        phone: '',
        licenseNumber: '',
        licenseExpiry: '',
        address: '',
        role: 'customer',
        membershipType: 'premium',
        isVerified: false,
        verificationDocuments: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockDb.users.push(newUser);
      user = newUser;
    }

    // Simulate verification process
    if (user) {
      user.isVerified = true;
      user.membershipType = 'premium'; // Identity verification grants Premium status
      user.verificationDocuments = documents || ['license_front.jpg', 'license_back.jpg'];
      user.updatedAt = new Date();
    }

    persistDb();

    return NextResponse.json({ 
      success: true, 
      message: 'Identity verification successful',
      user: {
        id: user.id,
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
        membershipType: user.membershipType,
        isVerified: user.isVerified,
        role: user.role
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
