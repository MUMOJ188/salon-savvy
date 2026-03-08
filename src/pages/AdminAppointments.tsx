import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { Calendar, Search } from 'lucide-react';

interface Booking {
  id: string;
  booking_date: string;
  booking_time: string;
  status: string;
  created_at: string;
  users: { name: string; phone: string } | null;
  services: { service_name: string } | null;
}

const AdminAppointments = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');
  const [view, setView] = useState<'all' | 'daily' | 'weekly'>('all');

  const fetchBookings = async () => {
    setLoading(true);
    let query = supabase
      .from('bookings')
      .select('*, users:client_id(name, phone), services(service_name)')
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

  const handleReschedule = async (id: string) => {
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

    await supabase.from('bookings').update({ booking_date: newDate, booking_time: newTime }).eq('id', id);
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
          <div className="flex items-center gap-2">
            {(['all', 'daily', 'weekly'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`salon-btn-ghost capitalize ${view === v ? 'bg-secondary text-foreground' : ''}`}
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
            <p className="text-muted-foreground text-sm py-6 text-center">Loading...</p>
          ) : bookings.length === 0 ? (
            <p className="text-muted-foreground text-sm py-6 text-center">No bookings found.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 text-muted-foreground font-medium">Date</th>
                  <th className="pb-3 text-muted-foreground font-medium">Time</th>
                  <th className="pb-3 text-muted-foreground font-medium">Client</th>
                  <th className="pb-3 text-muted-foreground font-medium">Phone</th>
                  <th className="pb-3 text-muted-foreground font-medium">Service</th>
                  <th className="pb-3 text-muted-foreground font-medium">Status</th>
                  <th className="pb-3 text-muted-foreground font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-b last:border-0">
                    <td className="py-3 text-foreground">{new Date(b.booking_date).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' })}</td>
                    <td className="py-3 font-medium text-foreground">{b.booking_time}</td>
                    <td className="py-3 text-foreground">{b.users?.name || 'N/A'}</td>
                    <td className="py-3 text-muted-foreground">{b.users?.phone || 'N/A'}</td>
                    <td className="py-3 text-foreground">{b.services?.service_name || 'N/A'}</td>
                    <td className="py-3">
                      <button onClick={() => handleStatusToggle(b.id, b.status)}>
                        <span className={
                          b.status === 'confirmed' ? 'salon-badge-confirmed' :
                          b.status === 'cancelled' ? 'salon-badge-cancelled' : 'salon-badge-pending'
                        }>
                          {b.status}
                        </span>
                      </button>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        {b.status !== 'cancelled' && (
                          <>
                            <button onClick={() => handleReschedule(b.id)} className="salon-btn-ghost text-xs">Reschedule</button>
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
