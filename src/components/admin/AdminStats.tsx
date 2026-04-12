'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';

interface Stats {
  totalUsers: number;
  totalCars: number;
  totalBookings: number;
  totalRevenue: number;
  activeBookings: number;
  availableCars: number;
}

export default function AdminStats() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalCars: 0,
    totalBookings: 0,
    totalRevenue: 0,
    activeBookings: 0,
    availableCars: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/admin/stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data.stats);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: 'from-blue-500 to-blue-600' },
    { label: 'Total Cars', value: stats.totalCars, icon: '🚗', color: 'from-green-500 to-green-600' },
    { label: 'Total Bookings', value: stats.totalBookings, icon: '📅', color: 'from-purple-500 to-purple-600' },
    { label: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: '💰', color: 'from-yellow-500 to-yellow-600' },
    { label: 'Active Bookings', value: stats.activeBookings, icon: '✓', color: 'from-red-500 to-red-600' },
    { label: 'Available Cars', value: stats.availableCars, icon: '⭐', color: 'from-indigo-500 to-indigo-600' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {statCards.map((stat, idx) => (
        <Card key={idx} className="p-6 overflow-hidden relative">
          <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${stat.color} opacity-10 -mr-8 -mt-8 rounded-full`}></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-muted-foreground">{stat.label}</h3>
              <span className="text-3xl">{stat.icon}</span>
            </div>
            <p className="text-3xl font-bold">{stat.value}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
