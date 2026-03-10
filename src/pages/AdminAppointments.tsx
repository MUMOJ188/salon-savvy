import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { Calendar, Search } from 'lucide-react';
import { toast } from 'sonner';
import RescheduleModal from '@/components/admin/RescheduleModal';

interface Booking {
  id: string;
  booking_date: string;
  booking_time: string;
  status: string;
  created_at: string;
  client_id: string;
  service_id: string;
  users: { name: string; phone: string; email?: string } | null;
  services: { service_name: string } | null;
}

const AdminAppointments = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');
  const [view, setView] = useState<'all' | 'daily' | 'weekly'>('all');
  const [rescheduleBooking, setRescheduleBooking] = useState<Booking | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    let query = supabase
      .from('bookings')
      .select('*, users:client_id(name, phone, email), services(service_name)')
      .order('booking_date', { ascending: false })
      .order('booking_time', { ascending: true });

    if (view === 'daily' && dateFilter) {
      query = query.eq('booking_date', dateFilter);
    } else if (view === 'weekly' && dateFilter) {
      const start = new Date(dateFilter);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      query = query.gte('booking_date', dateFilter).lt('booking_date', end.toISOString().split('T')[0]);
    }

    const { data } = await query;
    setBookings((data as Booking[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, [view, dateFilter]);

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this booking?')) return;
    await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', id);
    fetchBookings();
  };

  const handleReschedule = async (booking: Booking) => {
    const newDate = prompt('Enter new date (YYYY-MM-DD):');
    if (!newDate) return;
    const newTime = prompt('Enter new time (HH:MM):');
    if (!newTime) return;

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

    const oldDate = booking.booking_date;
    const oldTime = booking.booking_time;

    // Update the booking
    await supabase.from('bookings').update({ booking_date: newDate, booking_time: newTime }).eq('id', booking.id);

    // Create notification for the client
    const clientName = booking.users?.name || 'Client';
    const serviceName = booking.services?.service_name || 'Service';
    const formattedOldDate = new Date(oldDate).toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' });
    const formattedNewDate = new Date(newDate).toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' });

    await supabase.from('notifications').insert({
      user_id: booking.client_id,
      type: 'reschedule',
      title: 'Appointment Rescheduled',
      message: `Your ${serviceName} appointment has been moved from ${formattedOldDate} at ${oldTime} to ${formattedNewDate} at ${newTime}.`,
      metadata: {
        booking_id: booking.id,
        service_name: serviceName,
        old_date: oldDate,
        old_time: oldTime,
        new_date: newDate,
        new_time: newTime,
      },
    });

    // Send email notification via edge function
    try {
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      if (projectId && booking.users?.email) {
        await supabase.functions.invoke('send-reschedule-email', {
          body: {
            clientEmail: booking.users.email,
            clientName,
            serviceName,
            oldDate: formattedOldDate,
            oldTime,
            newDate: formattedNewDate,
            newTime,
          },
        });
      }
    } catch (err) {
      console.error('Email notification failed:', err);
    }

    toast.success('Appointment rescheduled and client notified');
    fetchBookings();
  };

  const handleStatusToggle = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'confirmed' ? 'pending' : 'confirmed';
    await supabase.from('bookings').update({ status: newStatus }).eq('id', id);
    fetchBookings();
  };

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-display font-bold text-foreground">Appointments</h1>
          <div className="flex items-center gap-1 bg-secondary rounded-xl p-1">
            {(['all', 'daily', 'weekly'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition-all duration-200 ${
                  view === v ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {(view === 'daily' || view === 'weekly') && (
          <div className="mb-4">
            <input
              type="date"
              className="salon-input max-w-xs"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        )}

        <div className="salon-card overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : bookings.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8 text-center font-medium">No bookings found.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Date</th>
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Time</th>
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Client</th>
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Phone</th>
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Service</th>
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Status</th>
                  <th className="pb-3 text-left text-muted-foreground font-semibold text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-b last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="py-4 text-foreground">{new Date(b.booking_date).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' })}</td>
                    <td className="py-4 font-semibold text-foreground">{b.booking_time}</td>
                    <td className="py-4 text-foreground">{b.users?.name || 'N/A'}</td>
                    <td className="py-4 text-muted-foreground">{b.users?.phone || 'N/A'}</td>
                    <td className="py-4 text-foreground font-medium">{b.services?.service_name || 'N/A'}</td>
                    <td className="py-4">
                      <button onClick={() => handleStatusToggle(b.id, b.status)}>
                        <span className={
                          b.status === 'confirmed' ? 'salon-badge-confirmed' :
                          b.status === 'cancelled' ? 'salon-badge-cancelled' : 'salon-badge-pending'
                        }>
                          {b.status}
                        </span>
                      </button>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-1">
                        {b.status !== 'cancelled' && (
                          <>
                            <button onClick={() => handleReschedule(b)} className="salon-btn-ghost text-xs">Reschedule</button>
                            <button onClick={() => handleCancel(b.id)} className="salon-btn-ghost text-xs text-destructive">Cancel</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminAppointments;
