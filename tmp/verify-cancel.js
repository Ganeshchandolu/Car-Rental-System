async function verifyCancellation() {
  const baseUrl = 'http://localhost:3000';
  
  try {
    // 1. Login to get token
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'demo@example.com', password: 'mock_hash_password123' })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;
    console.log('Logged in, token received');

    // 2. Create a booking
    const bookRes = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        carId: 'car-001',
        pickupDate: '2024-04-01',
        returnDate: '2024-04-05',
        pickupLocation: 'Main Office',
        returnLocation: 'Main Office'
      })
    });
    const bookData = await bookRes.json();
    const bookingId = bookData.booking.id;
    console.log('Booking created:', bookingId);

    // 3. Cancel the booking
    const cancelRes = await fetch(`${baseUrl}/api/bookings/${bookingId}/cancel`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`
      }
    });
    const cancelData = await cancelRes.json();
    console.log('Cancellation result:', cancelData);

    if (cancelData.booking.status === 'cancelled') {
      console.log('VERIFICATION SUCCESS: Booking status is cancelled');
    } else {
      console.error('VERIFICATION FAILED: Booking status is', cancelData.booking.status);
    }
  } catch (err) {
    console.error('Verification error:', err);
  }
}

verifyCancellation();
