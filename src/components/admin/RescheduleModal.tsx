import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { supabase } from '@/lib/supabase';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Booking {
  id: string;
  booking_date: string;
  booking_time: string;
  status: string;
  client_id: string;
  service_id: string;
  users: { name: string; phone: string; email?: string } | null;
  services: { service_name: string } | null;
}

interface RescheduleModalProps {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRescheduled: () => void;
}

const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00',
];

const RescheduleModal: React.FC<RescheduleModalProps> = ({ booking, open, onOpenChange, onRescheduled }) => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState('');
  const [bookedDates, setBookedDates] = useState<string[]>([]);
  const [bookedTimesForDate, setBookedTimesForDate] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Fetch all booked dates to highlight them red
  useEffect(() => {
    if (!open) return;
    const fetchBookedDates = async () => {
      const today = new Date().toISOString().split('T')[0];
      const { data } = await supabase
        .from('bookings')
        .select('booking_date, booking_time')
        .neq('status', 'cancelled')
        .gte('booking_date', today);

      if (data) {
        // Count bookings per date — if all time slots taken, mark as fully booked
        const dateCount: Record<string, number> = {};
        data.forEach((b) => {
          dateCount[b.booking_date] = (dateCount[b.booking_date] || 0) + 1;
        });
        const fullyBooked = Object.entries(dateCount)
          .filter(([, count]) => count >= TIME_SLOTS.length)
          .map(([date]) => date);
        setBookedDates(fullyBooked);
      }
    };
    fetchBookedDates();
  }, [open]);

  // Fetch booked times for selected date
  useEffect(() => {
    if (!selectedDate) {
      setBookedTimesForDate([]);
      return;
    }
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const fetchTimes = async () => {
      const { data } = await supabase
        .from('bookings')
        .select('booking_time')
        .eq('booking_date', dateStr)
        .neq('status', 'cancelled');
      setBookedTimesForDate(data?.map((b) => b.booking_time) || []);
    };
    fetchTimes();
  }, [selectedDate]);

  const handleConfirm = async () => {
    if (!booking || !selectedDate || !selectedTime) return;
    setSubmitting(true);

    const newDate = format(selectedDate, 'yyyy-MM-dd');
    const newTime = selectedTime;
    const oldDate = booking.booking_date;
    const oldTime = booking.booking_time;

    // Double-check availability
    const { data: existing } = await supabase
      .from('bookings')
      .select('id')
      .eq('booking_date', newDate)
      .eq('booking_time', newTime)
      .neq('status', 'cancelled')
      .maybeSingle();

    if (existing) {
      toast.error('This time slot is already booked. Please choose another.');
      setSubmitting(false);
      return;
    }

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

    // Send email notification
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
    setSubmitting(false);
    setSelectedDate(undefined);
    setSelectedTime('');
    onOpenChange(false);
    onRescheduled();
  };

  const fullyBookedDays = bookedDates.map((d) => new Date(d + 'T00:00:00'));
  const availableTimes = TIME_SLOTS.filter((t) => !bookedTimesForDate.includes(t));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reschedule Appointment</DialogTitle>
          <DialogDescription>
            {booking?.users?.name} — {booking?.services?.service_name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current appointment info */}
          <div className="rounded-lg bg-secondary p-3 text-sm">
            <span className="text-muted-foreground">Current: </span>
            <span className="font-semibold text-foreground">
              {booking && new Date(booking.booking_date).toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' })} at {booking?.booking_time}
            </span>
          </div>

          {/* Calendar */}
          <div>
            <Label className="mb-2 block">Select New Date</Label>
            <div className="flex justify-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  setSelectedDate(date);
                  setSelectedTime('');
                }}
                disabled={(date) => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  return date < today;
                }}
                modifiers={{
                  fullyBooked: fullyBookedDays,
                }}
                modifiersClassNames={{
                  fullyBooked: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 cursor-not-allowed opacity-70',
                }}
                className={cn("p-3 pointer-events-auto")}
              />
            </div>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground justify-center">
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded bg-destructive" /> Fully booked
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block w-3 h-3 rounded bg-primary" /> Selected
              </span>
            </div>
          </div>

          {/* Time picker */}
          {selectedDate && (
            <div>
              <Label className="mb-2 block">Select New Time</Label>
              {availableTimes.length === 0 ? (
                <p className="text-sm text-destructive">No available time slots for this date.</p>
              ) : (
                <Select value={selectedTime} onValueChange={setSelectedTime}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pick a time" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTimes.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            onClick={handleConfirm}
            disabled={!selectedDate || !selectedTime || submitting}
          >
            {submitting ? 'Rescheduling...' : 'Confirm Reschedule'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RescheduleModal;
