import nodemailer from 'nodemailer';

/**
 * Sends an OTP email using Gmail SMTP.
 * Requires EMAIL_USER and EMAIL_PASS environment variables.
 */
export async function sendOtpEmail(to: string, otp: string) {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    console.error('Email configuration missing. Please set EMAIL_USER and EMAIL_PASS in .env.local');
    // Fallback for demo purposes if not configured
    console.log(`[MOCK EMAIL] To: ${to} | Subject: Your DriveHub OTP | Body: Your OTP code is ${otp}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // TLS
    auth: {
      user: user,
      pass: pass,
    },
  });

  const mailOptions = {
    from: `"DriveHub Support" <${user}>`,
    to: to,
    subject: 'Your DriveHub Verification Code',
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded-lg">
        <h2 style="color: #0f172a; font-size: 24px; font-weight: bold; margin-bottom: 16px;">DriveHub Verification</h2>
        <div style="background-color: #f1f5f9; padding: 24px; border-radius: 8px; text-align: center; margin-bottom: 24px;">
          <span style="font-size: 32px; font-weight: 8 font-bold; letter-spacing: 0.5em; color: #3b82f6;">${otp}</span>
        </div>
        <p style="color: #475569; font-size: 14px; margin-bottom: 8px;">This code will expire in 10 minutes.</p>
        <p style="color: #475569; font-size: 14px;">Happy Driving,<br>The DriveHub Team</p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send OTP email. Please check your credentials.');
  }
}
