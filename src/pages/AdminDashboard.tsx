import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import ReportModal from '@/components/admin/ReportModal';
import { Calendar, Users, Clock, TrendingUp, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Booking {
  id: string;
  booking_date: string;
  booking_time: string;
  status: string;
  users: { name: string; phone: string } | null;
  services: { service_name: string } | null;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [todayBookings, setTodayBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState({ total: 0, today: 0, clients: 0 });
  const [loading, setLoading] = useState(true);
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly' | null>(null);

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

  const statCards = [
    { label: "Today's Appointments", value: stats.today, icon: Calendar, bgClass: 'bg-primary/10', iconClass: 'text-primary', link: '/admin/appointments' },
    { label: 'Total Bookings', value: stats.total, icon: TrendingUp, bgClass: 'bg-accent/10', iconClass: 'text-accent', link: '/admin/appointments' },
    { label: 'Registered Clients', value: stats.clients, icon: Users, bgClass: 'bg-primary/10', iconClass: 'text-primary', link: '/admin/clients' },
  ];

  return (
    <DashboardLayout>
      {/* Full-page video background */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        >
          <source src="/videos/admin-bg.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-background/30" />
      </div>
      <div className="animate-fade-in relative z-10">
        <h1 className="text-2xl font-display font-bold text-burgundy-foreground mb-6">Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {statCards.map((s) => (
            <div
              key={s.label}
              onClick={() => navigate(s.link)}
              className="flex items-center gap-4 cursor-pointer hover:shadow-xl transition-all duration-300 rounded-2xl p-5 bg-burgundy/80 backdrop-blur-md border border-burgundy-foreground/20 shadow-lg"
            >
              <div className={`w-14 h-14 rounded-xl ${s.bgClass} flex items-center justify-center`}>
                <s.icon className={`w-7 h-7 ${s.iconClass}`} />
              </div>
              <div>
                <p className="text-3xl font-bold text-burgundy-foreground">{loading ? '...' : s.value}</p>
                <p className="text-sm text-burgundy-foreground/70 font-medium">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Generate Reports */}
        <div className="rounded-2xl p-5 mb-8 bg-burgundy/80 backdrop-blur-md border border-burgundy-foreground/20 shadow-lg">
          <h2 className="text-lg font-display font-semibold text-burgundy-foreground mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Generate Reports
          </h2>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setReportPeriod('daily')} className="gap-2 bg-primary/20 text-burgundy-foreground border border-primary/40 hover:bg-primary/40 font-semibold">
              <FileText className="w-4 h-4 text-primary" />
              Daily Report
            </Button>
            <Button onClick={() => setReportPeriod('weekly')} className="gap-2 bg-primary/20 text-burgundy-foreground border border-primary/40 hover:bg-primary/40 font-semibold">
              <FileText className="w-4 h-4 text-primary" />
              Weekly Report
            </Button>
            <Button onClick={() => setReportPeriod('monthly')} className="gap-2 bg-primary/20 text-burgundy-foreground border border-primary/40 hover:bg-primary/40 font-semibold">
              <FileText className="w-4 h-4 text-primary" />
              Monthly Report
            </Button>
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="rounded-2xl p-5 bg-burgundy/80 backdrop-blur-md border border-burgundy-foreground/20 shadow-lg">
          <h2 className="text-lg font-display font-semibold text-burgundy-foreground mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Today's Schedule
          </h2>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : todayBookings.length === 0 ? (
            <p className="text-burgundy-foreground/70 text-sm py-8 text-center font-medium">No appointments today.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-burgundy-foreground/20">
                    <th className="pb-3 text-left text-burgundy-foreground/70 font-semibold text-xs uppercase tracking-wider">Time</th>
                    <th className="pb-3 text-left text-burgundy-foreground/70 font-semibold text-xs uppercase tracking-wider">Client</th>
                    <th className="pb-3 text-left text-burgundy-foreground/70 font-semibold text-xs uppercase tracking-wider">Phone</th>
                    <th className="pb-3 text-left text-burgundy-foreground/70 font-semibold text-xs uppercase tracking-wider">Service</th>
                    <th className="pb-3 text-left text-burgundy-foreground/70 font-semibold text-xs uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {todayBookings.map((b) => (
                    <tr key={b.id} className="border-b border-burgundy-foreground/10 last:border-0 hover:bg-burgundy-foreground/5 transition-colors">
                      <td className="py-4 font-semibold text-burgundy-foreground">{b.booking_time}</td>
                      <td className="py-4 text-burgundy-foreground">{b.users?.name || 'N/A'}</td>
                      <td className="py-4 text-burgundy-foreground/70">{b.users?.phone || 'N/A'}</td>
                      <td className="py-4 text-burgundy-foreground font-medium">{b.services?.service_name || 'N/A'}</td>
                      <td className="py-4">
                        <span className="salon-badge-confirmed">{b.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Report Modal */}
        <ReportModal
          open={reportPeriod !== null}
          onClose={() => setReportPeriod(null)}
          period={reportPeriod || 'daily'}
        />
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
