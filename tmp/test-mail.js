const nodemailer = require('nodemailer');
// Manual env for testing
const user = 'ganeshchandolu9@gmail.com';
const pass = 'bqdg vlql nrmj kehl';

async function testMail() {
  console.log('Testing with User:', user);

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // Use TLS
    auth: {
      user: user,
      pass: pass,
    },
  });

  try {
    console.log('Attempting to send test email...');
    const info = await transporter.sendMail({
      from: `"Test Support" <${user}>`,
      to: user,
      subject: 'Test Email',
      text: 'If you see this, email is working!',
    });
    console.log('Email sent successfully:', info.messageId);
  } catch (error) {
    console.error('Detailed Error:', error);
  }
}

testMail();
