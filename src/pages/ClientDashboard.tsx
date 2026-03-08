import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Plus } from 'lucide-react';

interface Booking {
  id: string;
  booking_date: string;
  booking_time: string;
  status: string;
  services: { service_name: string; price: number } | null;
}

const ClientDashboard = () => {
  const { profile } = useAuth();
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    const fetchBookings = async () => {
      const today = new Date().toISOString().split('T')[0];
      const { data } = await supabase
        .from('bookings')
        .select('*, services(service_name, price)')
        .eq('client_id', profile.id)
        .gte('booking_date', today)
        .neq('status', 'cancelled')
        .order('booking_date', { ascending: true })
        .order('booking_time', { ascending: true })
        .limit(5);
      setUpcomingBookings((data as Booking[]) || []);
      setLoading(false);
    };
    fetchBookings();
  }, [profile]);

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Welcome, {profile?.name?.split(' ')[0]}!
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Manage your salon appointments</p>
          </div>
          <Link to="/client/book" className="salon-btn-primary">
            <Plus className="w-4 h-4" />
            Book Now
          </Link>
        </div>

        {/* Upcoming Appointments */}
        <div className="salon-card">
          <h2 className="text-lg font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Upcoming Appointments
          </h2>

          {loading ? (
            <p className="text-muted-foreground text-sm">Loading...</p>
          ) : upcomingBookings.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No upcoming appointments</p>
              <Link to="/client/book" className="salon-btn-primary mt-4 inline-flex">Book an Appointment</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                  <div>
                    <p className="font-medium text-foreground">{b.services?.service_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(b.booking_date).toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' })} at {b.booking_time}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={b.status === 'confirmed' ? 'salon-badge-confirmed' : 'salon-badge-pending'}>
                      {b.status}
                    </span>
                    <span className="text-sm font-medium text-foreground">KSh {b.services?.price}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ClientDashboard;
