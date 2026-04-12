'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  dailyRate: number;
  status: string;
  mileage: number;
  rating: number;
}

export default function AdminCars() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const response = await fetch('/api/cars');
        const data = await response.json();
        setCars(data.cars);
      } catch (error) {
        console.error('Error fetching cars:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
      case 'rented':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100';
      case 'maintenance':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Fleet Management</h2>
        <Button className="bg-primary hover:bg-primary/90">
          Add Car
        </Button>
      </div>
      
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr>
                <th className="text-left py-3 px-4 font-semibold">Car</th>
                <th className="text-left py-3 px-4 font-semibold">Year</th>
                <th className="text-left py-3 px-4 font-semibold">Daily Rate</th>
                <th className="text-left py-3 px-4 font-semibold">Mileage</th>
                <th className="text-left py-3 px-4 font-semibold">Status</th>
                <th className="text-left py-3 px-4 font-semibold">Rating</th>
                <th className="text-left py-3 px-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cars.map(car => (
                <tr key={car.id} className="border-b border-border hover:bg-card/50">
                  <td className="py-3 px-4 font-semibold">{car.make} {car.model}</td>
                  <td className="py-3 px-4 text-muted-foreground">{car.year}</td>
                  <td className="py-3 px-4">${car.dailyRate}</td>
                  <td className="py-3 px-4 text-muted-foreground">{car.mileage.toLocaleString()} mi</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(car.status)}`}>
                      {car.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">⭐ {car.rating}</td>
                  <td className="py-3 px-4">
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
