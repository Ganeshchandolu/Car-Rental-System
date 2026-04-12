import { NextRequest, NextResponse } from 'next/server';
import { mockDb, User } from '@/lib/models';
import { hashPassword, generateId, createToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, firstName, lastName, phone, licenseNumber, licenseExpiry, address, membershipType } = body;

    // Validation
    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = mockDb.users.find(u => u.email === email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 409 }
      );
    }

    // Create new user
    const newUser: User = {
      id: generateId(),
      email,
      passwordHash: hashPassword(password),
      firstName,
      lastName,
      phone: phone || '',
      licenseNumber: licenseNumber || '',
      licenseExpiry: licenseExpiry || '',
       address: address || '',
      role: 'customer',
      membershipType: membershipType || 'regular',
      isVerified: false, // Must verify documents
      verificationDocuments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockDb.users.push(newUser);

    // Create token
    const token = createToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    // Return user data without password
    const { passwordHash, ...userWithoutPassword } = newUser;

    return NextResponse.json(
      {
        message: 'User registered successfully',
        user: userWithoutPassword,
        token,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Registration failed' },
      { status: 500 }
    );
  }
}
