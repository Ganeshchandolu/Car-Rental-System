import { NextRequest, NextResponse } from 'next/server';
import { mockDb, persistDb } from '@/lib/models';
import { createToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = body.email?.toLowerCase().trim();
    const code = body.code?.trim();

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and OTP code are required' }, { status: 400 });
    }

    console.log(`Verifying OTP for ${email}. Entered code: [${code}]`);
    console.log(`Current OTPs in DB:`, mockDb.otps.map(o => `${o.email}: ${o.code}`));

    // Find and validate OTP
    const otpIndex = mockDb.otps.findIndex(
      o => o.email.toLowerCase() === email.toLowerCase() && o.code === code
    );

    if (otpIndex === -1) {
      return NextResponse.json({ error: 'Invalid OTP code' }, { status: 400 });
    }

    const otp = mockDb.otps[otpIndex];

    if (new Date() > otp.expiresAt) {
      mockDb.otps.splice(otpIndex, 1);
      persistDb();
      return NextResponse.json({ error: 'OTP code has expired' }, { status: 400 });
    }

    // OTP is valid! Remove it so it can't be used again
    mockDb.otps.splice(otpIndex, 1);
    persistDb();

    // Find user to generate token
    // First check mockDb
    let user = mockDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    // If not in mockDb, for demo purposes, let's create a temporary session 
    // or assume they exist in Supabase.
    // If they are a Supabase user, we might not have them in mockDb.
    // For this demo, let's return a token if WE found the OTP.

    const userData = user ? {
      id: user.id,
      email: user.email,
      name: `${user.firstName} ${user.lastName}`,
      role: user.role
    } : {
      id: 'temp-user-' + Math.random().toString(36).substring(7),
      email: email,
      name: email.split('@')[0],
      role: 'customer'
    };

    const token = createToken({
      userId: userData.id,
      email: userData.email,
      role: userData.role
    });

    return NextResponse.json({
      message: 'OTP verified successfully',
      token,
      user: userData
    }, { status: 200 });
  } catch (error) {
    console.error('OTP Verify Error:', error);
    return NextResponse.json({ error: 'Failed to verify OTP' }, { status: 500 });
  }
}
