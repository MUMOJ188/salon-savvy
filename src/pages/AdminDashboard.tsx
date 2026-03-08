import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { Calendar, Users, Clock, TrendingUp } from 'lucide-react';

interface Booking {
  id: string;
  booking_date: string;
  booking_time: string;
  status: string;
  users: { name: string; phone: string } | null;
  services: { service_name: string } | null;
}

const AdminDashboard = () => {
  const [todayBookings, setTodayBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState({ total: 0, today: 0, clients: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const today = new Date().toISOString().split('T')[0];

      // Today's bookings
      const { data: todayData } = await supabase
        .from('bookings')
        .select('*, users:client_id(name, phone), services(service_name)')
        .eq('booking_date', today)
        .neq('status', 'cancelled')
        .order('booking_time', { ascending: true });

      setTodayBookings((todayData as Booking[]) || []);

      // Stats
      const { count: totalCount } = await supabase.from('bookings').select('*', { count: 'exact', head: true });
      const { count: clientCount } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'client');

      setStats({
        total: totalCount || 0,
        today: todayData?.length || 0,
        clients: clientCount || 0,
      });
      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <DashboardLayout>
      <div className="animate-fade-in">
        <h1 className="text-2xl font-display font-bold text-foreground mb-6">Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: "Today's Appointments", value: stats.today, icon: Calendar, color: 'text-primary' },
            { label: 'Total Bookings', value: stats.total, icon: TrendingUp, color: 'text-emerald-600' },
            { label: 'Registered Clients', value: stats.clients, icon: Users, color: 'text-blue-600' },
          ].map((s) => (
            <div key={s.label} className="salon-card flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg bg-secondary flex items-center justify-center ${s.color}`}>
                <s.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{loading ? '...' : s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Today's Schedule */}
        <div className="salon-card">
          <h2 className="text-lg font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Today's Schedule
          </h2>
          {loading ? (
            <p className="text-muted-foreground text-sm">Loading...</p>
          ) : todayBookings.length === 0 ? (
            <p className="text-muted-foreground text-sm py-6 text-center">No appointments today.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 text-muted-foreground font-medium">Time</th>
                    <th className="pb-3 text-muted-foreground font-medium">Client</th>
                    <th className="pb-3 text-muted-foreground font-medium">Phone</th>
                    <th className="pb-3 text-muted-foreground font-medium">Service</th>
                    <th className="pb-3 text-muted-foreground font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {todayBookings.map((b) => (
                    <tr key={b.id} className="border-b last:border-0">
                      <td className="py-3 font-medium text-foreground">{b.booking_time}</td>
                      <td className="py-3 text-foreground">{b.users?.name || 'N/A'}</td>
                      <td className="py-3 text-muted-foreground">{b.users?.phone || 'N/A'}</td>
                      <td className="py-3 text-foreground">{b.services?.service_name || 'N/A'}</td>
                      <td className="py-3">
                        <span className="salon-badge-confirmed">{b.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
