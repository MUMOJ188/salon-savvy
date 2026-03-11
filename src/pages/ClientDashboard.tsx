import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Plus, Sparkles } from 'lucide-react';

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
        {/* Welcome banner with video background */}
        <div className="relative rounded-2xl overflow-hidden mb-8 shadow-lg">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src="/videos/salon-bg.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-burgundy/60" />
          <div className="relative z-10 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-display font-bold text-burgundy-foreground flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-primary" />
                  Welcome, {profile?.name?.split(' ')[0]}!
                </h1>
                <p className="text-burgundy-foreground/70 text-sm mt-1">Manage your salon appointments</p>
              </div>
              <Link to="/client/book" className="salon-btn-primary shadow-lg">
                <Plus className="w-4 h-4" />
                Book Now
              </Link>
            </div>
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="salon-card">
          <h2 className="text-lg font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Upcoming Appointments
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : upcomingBookings.length === 0 ? (
            <div className="text-center py-10">
              <Clock className="w-14 h-14 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-muted-foreground font-medium">No upcoming appointments</p>
              <Link to="/client/book" className="salon-btn-primary mt-5 inline-flex">Book an Appointment</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-4 rounded-xl bg-secondary/50 border border-border/50 transition-all duration-200 hover:shadow-md">
                  <div>
                    <p className="font-semibold text-foreground">{b.services?.service_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(b.booking_date).toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' })} at {b.booking_time}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={b.status === 'confirmed' ? 'salon-badge-confirmed' : 'salon-badge-pending'}>
                      {b.status}
                    </span>
                    <span className="text-sm font-bold text-foreground">KSh {b.services?.price}</span>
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
