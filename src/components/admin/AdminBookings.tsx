'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';

interface Booking {
  id: string;
  userId: string;
  carId: string;
  pickupDate: string;
  returnDate: string;
  status: string;
  paymentStatus: string;
  totalPrice: number;
  totalDays: number;
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        // In a real app, this would fetch all bookings
        // For now, we'll display mock data
        setLoading(false);
      } catch (error) {
        console.error('Error fetching bookings:', error);
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold mb-6">All Bookings</h2>
      
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr>
                <th className="text-left py-3 px-4 font-semibold">Booking ID</th>
                <th className="text-left py-3 px-4 font-semibold">User ID</th>
                <th className="text-left py-3 px-4 font-semibold">Dates</th>
                <th className="text-left py-3 px-4 font-semibold">Status</th>
                <th className="text-left py-3 px-4 font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length > 0 ? (
                bookings.map(booking => (
                  <tr key={booking.id} className="border-b border-border hover:bg-card/50">
                    <td className="py-3 px-4 font-mono text-xs">{booking.id.substring(0, 8)}...</td>
                    <td className="py-3 px-4 text-muted-foreground">{booking.userId.substring(0, 8)}...</td>
                    <td className="py-3 px-4 text-sm">
                      <div>{booking.totalDays} days</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        booking.status === 'confirmed' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold">${booking.totalPrice.toFixed(2)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    No bookings found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
