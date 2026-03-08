import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, CheckCircle, Phone, Mail, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';

interface Service {
  id: string;
  service_name: string;
  price: number;
}

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00',
];

const BookAppointment = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [serviceAvailability, setServiceAvailability] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Load services
  useEffect(() => {
    const fetchServices = async () => {
      const { data } = await supabase.from('services').select('*').order('service_name');
      setServices((data as Service[]) || []);
    };
    fetchServices();
  }, []);

  // Check availability per service for selected date
  useEffect(() => {
    if (!selectedDate || services.length === 0) {
      setServiceAvailability({});
      return;
    }
    const checkAvailability = async () => {
      const { data } = await supabase
        .from('bookings')
        .select('service_id, booking_time')
        .eq('booking_date', selectedDate)
        .neq('status', 'cancelled');
      const booked = data || [];
      const availability: Record<string, boolean> = {};
      services.forEach((s) => {
        const bookedCount = booked.filter((b: any) => b.service_id === s.id).length;
        availability[s.id] = bookedCount < TIME_SLOTS.length;
      });
      setServiceAvailability(availability);
    };
    checkAvailability();
  }, [selectedDate, services]);

  // Load booked slots when date or service changes
  useEffect(() => {
    if (!selectedDate || !selectedService) {
      setBookedSlots([]);
      return;
    }
    const fetchBooked = async () => {
      const { data } = await supabase
        .from('bookings')
        .select('booking_time')
        .eq('booking_date', selectedDate)
        .eq('service_id', selectedService)
        .neq('status', 'cancelled');
      setBookedSlots((data || []).map((b: any) => b.booking_time));
    };
    fetchBooked();
    setSelectedTime('');
  }, [selectedDate, selectedService]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError('');
    setLoading(true);

    // Double-check the slot isn't taken
    const { data: existing } = await supabase
      .from('bookings')
      .select('id')
      .eq('booking_date', selectedDate)
      .eq('booking_time', selectedTime)
      .neq('status', 'cancelled')
      .maybeSingle();

    if (existing) {
      setError('This time slot is already booked. Please choose another time.');
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase.from('bookings').insert({
      client_id: profile.id,
      service_id: selectedService,
      booking_date: selectedDate,
      booking_time: selectedTime,
      status: 'confirmed',
    });

    if (insertError) {
      setError(insertError.message);
    } else {
      setSuccess(true);
    }
    setLoading(false);
  };

  if (success) {
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto text-center animate-fade-in py-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/15 mb-6">
            <CheckCircle className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-display font-bold text-foreground">Booking Confirmed!</h2>
          <p className="text-muted-foreground mt-2">
            Your appointment on {new Date(selectedDate).toLocaleDateString('en-KE', { weekday: 'long', month: 'long', day: 'numeric' })} at {selectedTime} has been booked.
          </p>
          <button onClick={() => navigate('/client')} className="salon-btn-primary mt-6">
            Back to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="text-center mb-8 rounded-2xl px-6 py-8" style={{ background: 'linear-gradient(180deg, #3B0A0A 0%, #7A2E00 50%, #C05A00 100%)' }}>
          <h1 className="text-3xl font-display font-bold text-white">Contact & Booking</h1>
          <p className="text-white/70 mt-2">Book your beauty experience with us</p>
        </div>

        {/* Booking Availability Status */}
        <div className="rounded-2xl mb-6 p-6 text-white" style={{ background: 'linear-gradient(180deg, #C05A00 0%, #7A2E00 100%)' }}>
          <h3 className="font-semibold mb-3">Booking Availability Status:</h3>
          <div className="flex flex-col gap-2 text-sm">
            {services.map((s) => {
              const isAvailable = !selectedDate || serviceAvailability[s.id] !== false;
              return (
                <div key={s.id} className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full inline-block ${isAvailable ? 'bg-green-500' : 'bg-destructive'}`} />
                  <span className="text-foreground">
                    {s.service_name} - {isAvailable ? 'Available' : 'Fully booked'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleBook} className="space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-destructive/10 text-destructive text-sm font-medium">{error}</div>
          )}

          {/* Service Selection */}
          <div className="salon-card">
            <h2 className="text-lg font-display font-semibold text-foreground mb-4">1. Choose a Service</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {services.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => setSelectedService(s.id)}
                  className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                    selectedService === s.id
                      ? 'border-primary bg-primary/10 shadow-md'
                      : 'border-border hover:border-primary/40 hover:shadow-sm'
                  }`}
                >
                  <p className="font-semibold text-foreground">{s.service_name}</p>
                  <p className="text-sm text-primary font-bold mt-1">KSh {s.price}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Date Selection */}
          <div className="salon-card">
            <h2 className="text-lg font-display font-semibold text-foreground mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              2. Choose a Date
            </h2>
            <input
              type="date"
              className="salon-input"
              min={today}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              required
            />
          </div>

          {/* Time Selection */}
          {selectedDate && selectedService && (
            <div className="salon-card">
              <h2 className="text-lg font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                3. Choose a Time
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const isBooked = bookedSlots.includes(slot);
                  return (
                    <button
                      type="button"
                      key={slot}
                      disabled={isBooked}
                      onClick={() => setSelectedTime(slot)}
                      className={`py-2.5 px-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                        isBooked
                          ? 'bg-destructive/10 text-destructive/60 cursor-not-allowed line-through'
                          : selectedTime === slot
                          ? 'salon-gradient text-primary-foreground shadow-md'
                          : 'border-2 border-border text-foreground hover:border-primary/40'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
              {bookedSlots.length > 0 && (
                <p className="text-xs text-muted-foreground mt-3">
                  <span className="text-destructive">●</span> Crossed-out slots are already booked.
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            className="salon-btn-primary w-full text-base"
            disabled={loading || !selectedService || !selectedDate || !selectedTime}
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>

        {/* Footer Section */}
        <div className="mt-10 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(180deg, #3B0A0A 0%, #7A2E00 50%, #C05A00 100%)' }}>
          <div className="px-8 pt-8 pb-4">
            <div className="flex flex-wrap justify-between text-sm text-white/80 border-b border-white/20 pb-4 mb-4">
              <div className="flex gap-6">
                <span className="hover:text-white cursor-pointer">Services</span>
                <span className="hover:text-white cursor-pointer">About Us</span>
                <span className="hover:text-white cursor-pointer">Contact</span>
              </div>
              <div className="flex gap-6">
                <span className="hover:text-white cursor-pointer">Hours</span>
                <span className="hover:text-white cursor-pointer">Location</span>
                <span className="hover:text-white cursor-pointer">Policy</span>
              </div>
            </div>
            <div className="flex justify-center gap-6 py-4">
              <a href="#" className="text-white/80 hover:text-white transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="text-white/80 hover:text-white transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="text-white/80 hover:text-white transition-colors"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="text-white/80 hover:text-white transition-colors"><Phone className="w-5 h-5" /></a>
              <a href="#" className="text-white/80 hover:text-white transition-colors"><Mail className="w-5 h-5" /></a>
              <a href="#" className="text-white/80 hover:text-white transition-colors"><MapPin className="w-5 h-5" /></a>
            </div>
            <p className="text-center text-white/50 text-xs pt-2 pb-4">© 2026 Smart Salon. All rights reserved.</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BookAppointment;
