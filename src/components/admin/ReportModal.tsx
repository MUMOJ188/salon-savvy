import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { X, FileText, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import html2pdf from 'html2pdf.js';

interface ReportData {
  totalBookings: number;
  completedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  outstandingPayments: number;
  newClients: number;
  mostRequestedService: string;
}

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  period: 'daily' | 'weekly' | 'monthly';
}

const ReportModal: React.FC<ReportModalProps> = ({ open, onClose, period }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ReportData | null>(null);
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const reportRef = useRef<HTMLDivElement>(null);

  const handleDownloadPdf = () => {
    if (!reportRef.current) return;
    html2pdf().set({
      margin: [10, 10, 10, 10] as [number, number, number, number],
      filename: `Smart_Salon_${periodLabel}_Report_${new Date().toISOString().split('T')[0]}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const },
    }).from(reportRef.current).save();
  };

  useEffect(() => {
    if (!open) return;
    setLoading(true);

    const now = new Date();
    const to = now.toISOString().split('T')[0];
    let from: string;

    if (period === 'daily') {
      from = to;
    } else if (period === 'weekly') {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      from = d.toISOString().split('T')[0];
    } else {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 1);
      from = d.toISOString().split('T')[0];
    }

    setDateRange({ from, to });
    fetchReport(from, to);
  }, [open, period]);

  const fetchReport = async (from: string, to: string) => {
    try {
      // Fetch bookings in the date range
      const { data: bookings } = await supabase
        .from('bookings')
        .select('*, services(service_name, price)')
        .gte('booking_date', from)
        .lte('booking_date', to);

      const all = bookings || [];
      const completed = all.filter(b => b.status === 'completed');
      const pending = all.filter(b => b.status === 'confirmed' || b.status === 'pending');
      const cancelled = all.filter(b => b.status === 'cancelled');

      const totalRevenue = completed.reduce((sum, b) => sum + (b.services?.price || 0), 0);
      const outstandingPayments = pending.reduce((sum, b) => sum + (b.services?.price || 0), 0);

      // Count new clients in the period
      const { count: newClients } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'client')
        .gte('created_at', from)
        .lte('created_at', to + 'T23:59:59');

      // Most requested service
      const serviceCounts: Record<string, number> = {};
      all.forEach(b => {
        const name = b.services?.service_name;
        if (name) serviceCounts[name] = (serviceCounts[name] || 0) + 1;
      });
      const mostRequested = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1])[0];

      setData({
        totalBookings: all.length,
        completedBookings: completed.length,
        pendingBookings: pending.length,
        cancelledBookings: cancelled.length,
        totalRevenue,
        outstandingPayments,
        newClients: newClients || 0,
        mostRequestedService: mostRequested ? mostRequested[0] : 'N/A',
      });
    } catch (err) {
      console.error('Report fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };

  const periodLabel = period === 'daily' ? 'Daily' : period === 'weekly' ? 'Weekly' : 'Monthly';

  if (!open) return null;

  const metrics = data ? [
    { label: 'Total Bookings', value: data.totalBookings },
    { label: 'Completed Bookings', value: data.completedBookings },
    { label: 'Pending Bookings', value: data.pendingBookings },
    { label: 'Cancelled Bookings', value: data.cancelledBookings },
    { label: 'Total Revenue Collected', value: `KES ${data.totalRevenue.toLocaleString()}` },
    { label: 'Total Outstanding Payments', value: `KES ${data.outstandingPayments.toLocaleString()}` },
    { label: 'Number of New Clients', value: data.newClients },
    { label: 'Most Requested Service', value: data.mostRequestedService },
  ] : [];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-display font-bold text-foreground flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              {periodLabel} Report
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {!loading && data && (
              <Button size="sm" variant="outline" className="gap-2" onClick={handleDownloadPdf}>
                <Download className="w-4 h-4" />
                Download PDF
              </Button>
            )}
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-secondary transition-colors">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6" ref={reportRef}>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="text-center mb-6">
                <h3 className="text-2xl font-display font-bold text-foreground">Smart Salon</h3>
                <p className="text-lg font-semibold text-foreground mt-2">{periodLabel} Report</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Generated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}{' '}
                  {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="text-sm text-muted-foreground">
                  Period: {formatDate(dateRange.from)} - {formatDate(dateRange.to)}
                </p>
              </div>

              <h4 className="text-lg font-display font-bold text-foreground mb-3">Summary Highlights</h4>

              <div className="overflow-hidden rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-primary text-primary-foreground">
                      <th className="text-left py-3 px-4 font-semibold">Metric</th>
                      <th className="text-left py-3 px-4 font-semibold">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.map((m, i) => (
                      <tr key={m.label} className={i % 2 === 0 ? 'bg-card' : 'bg-secondary/30'}>
                        <td className="py-3 px-4 text-foreground">{m.label}</td>
                        <td className="py-3 px-4 text-foreground font-medium">{m.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Footer */}
              <div className="mt-8 pt-4 border-t border-border text-sm text-muted-foreground">
                <p className="font-semibold text-foreground">Smart Salon</p>
                <p>Contact: info@smartsalon.co.ke</p>
                <p>Phone: +254 XXX XXX XXX</p>
                <p className="text-center mt-6 text-xs text-muted-foreground">
                  Generated by Smart Salon System
                </p>
                <p className="text-center text-xs text-muted-foreground">
                  Date: {new Date().toLocaleString('en-GB')}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
