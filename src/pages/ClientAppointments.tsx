import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { Clock } from 'lucide-react';

interface Booking {
  id: string;
  booking_date: string;
  booking_time: string;
  status: string;
  created_at: string;
  services: { service_name: string; price: number } | null;
}

const ClientAppointments = () => {
  const { profile } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from('bookings')
      .select('*, services(service_name, price)')
      .eq('client_id', profile.id)
      .order('booking_date', { ascending: false })
      .order('booking_time', { ascending: false });
    setBookings((data as Booking[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, [profile]);

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;
    await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', id);
    fetchBookings();
  };

  const handleReschedule = async (id: string) => {
    const newDate = prompt('Enter new date (YYYY-MM-DD):');
    if (!newDate) return;
    const newTime = prompt('Enter new time (HH:MM, e.g. 10:00):');
    if (!newTime) return;

    // Check if new slot is available
    const { data: existing } = await supabase
      .from('bookings')
      .select('id')
      .eq('booking_date', newDate)
      .eq('booking_time', newTime)
      .neq('status', 'cancelled')
      .maybeSingle();

    if (existing) {
      alert('This time slot is already booked. Please choose another time.');
      return;
    }

    await supabase.from('bookings').update({
      booking_date: newDate,
      booking_time: newTime,
    }).eq('id', id);
    fetchBookings();
  };

  const today = new Date().toISOString().split('T')[0];

  const upcoming = bookings.filter(b => b.booking_date >= today && b.status !== 'cancelled');
  const past = bookings.filter(b => b.booking_date < today || b.status === 'cancelled');

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 className="text-2xl font-display font-bold text-foreground mb-6">My Appointments</h1>

        {/* Upcoming */}
        <div className="salon-card mb-6">
          <h2 className="text-lg font-display font-semibold text-foreground mb-4">Upcoming</h2>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : upcoming.length === 0 ? (
            <p className="text-muted-foreground text-sm py-6 font-medium text-center">No upcoming appointments.</p>
          ) : (
            <div className="space-y-3">
              {upcoming.map((b) => (
                <div key={b.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-secondary/50 border border-border/50 gap-3 transition-all duration-200 hover:shadow-md">
                  <div>
                    <p className="font-semibold text-foreground">{b.services?.service_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(b.booking_date).toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' })} at {b.booking_time}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="salon-badge-confirmed">{b.status}</span>
                    <button onClick={() => handleReschedule(b.id)} className="salon-btn-ghost text-xs">Reschedule</button>
                    <button onClick={() => handleCancel(b.id)} className="salon-btn-ghost text-xs text-destructive">Cancel</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* History */}
        <div className="salon-card">
          <h2 className="text-lg font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-muted-foreground" />
            History
          </h2>
          {past.length === 0 ? (
            <p className="text-muted-foreground text-sm py-6 font-medium text-center">No past appointments.</p>
          ) : (
            <div className="space-y-3">
              {past.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border/30 transition-all duration-200">
                  <div>
                    <p className="font-semibold text-foreground">{b.services?.service_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(b.booking_date).toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' })} at {b.booking_time}
                    </p>
                  </div>
                  <span className={b.status === 'cancelled' ? 'salon-badge-cancelled' : 'salon-badge-confirmed'}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ClientAppointments;
