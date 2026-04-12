import { NextRequest, NextResponse } from 'next/server';
import { mockDb, persistDb } from '@/lib/models';
import { generateOtp } from '@/lib/auth';
import { sendOtpEmail } from '@/lib/mail';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = body.email?.toLowerCase().trim();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Check if user exists (in a real app, you might want to send anyway to prevent enumeration, 
    // but for this demo let's be helpful)
    const user = mockDb.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    // For demo purposes, we'll allow any email that matches our demo users, 
    // or just pretend it sent if it doesn't exist.
    // However, Supabase users aren't in mockDb.users easily without fetching them.
    // For this demo, let's assume we can generate OTP for any email.

    const code = generateOtp();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now

    // Store in mockDb (remove previous OTPs for same email)
    mockDb.otps = mockDb.otps.filter(o => o.email.toLowerCase() !== email.toLowerCase());
    mockDb.otps.push({ email, code, expiresAt });

    // Persist to file
    persistDb();

    console.log(`Stored OTP for ${email}: ${code}. Expires at: ${expiresAt}. Total OTPs in DB: ${mockDb.otps.length}`);

    // Send actual email
    await sendOtpEmail(email, code);

    return NextResponse.json({
      message: 'OTP sent successfully',
      // In a real app, DON'T return the code. 
    }, { status: 200 });
  } catch (error) {
    console.error('OTP Send Error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: `Failed to send OTP: ${message}` }, { status: 500 });
  }
}
