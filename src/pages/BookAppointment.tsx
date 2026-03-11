import React, { useEffect, useState } from 'react';
import salonInterior from '@/assets/salon-interior.jpg';
import salonInterior2 from '@/assets/salon-interior-2.jpg';
import { useAuth } from '@/contexts/AuthContext';
import { useCart, CartItem } from '@/contexts/CartContext';
import { supabase } from '@/lib/supabase';
import DashboardLayout from '@/components/DashboardLayout';
import CartSection from '@/components/booking/CartSection';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, CheckCircle, ShoppingCart, Plus, Check } from 'lucide-react';

interface Service {
  id: string;
  service_name: string;
  price: number;
}

// Default estimated duration per service (minutes)
const DEFAULT_DURATION = 30;

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00',
];

const BookAppointment = () => {
  const { profile } = useAuth();
  const { cart, addToCart: addToCartCtx, removeFromCart: removeFromCartCtx, clearCart: clearCartCtx, isInCart } = useCart();
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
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

  // Load booked slots for all cart services when date changes
  useEffect(() => {
    if (!selectedDate || cart.length === 0) {
      setBookedSlots([]);
      return;
    }
    const fetchBooked = async () => {
      const cartServiceIds = cart.map((item) => item.id);
      const { data } = await supabase
        .from('bookings')
        .select('booking_time, service_id')
        .eq('booking_date', selectedDate)
        .in('service_id', cartServiceIds)
        .neq('status', 'cancelled');
      // A time slot is "booked" if ANY cart service already has that slot taken
      const slotConflicts = new Set<string>();
      (data || []).forEach((b: any) => {
        slotConflicts.add(b.booking_time);
      });
      setBookedSlots(Array.from(slotConflicts));
    };
    fetchBooked();
    setSelectedTime('');
  }, [selectedDate, cart]);

  const addToCart = (service: Service) => {
    addToCartCtx({
      id: service.id,
      service_name: service.service_name,
      price: service.price,
      estimated_duration: DEFAULT_DURATION,
    });
  };

  const removeFromCart = (serviceId: string) => {
    removeFromCartCtx(serviceId);
  };

  const clearCart = () => {
    clearCartCtx();
    setSelectedTime('');
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || cart.length === 0) return;
    setError('');
    setLoading(true);

    // Double-check slots aren't taken for any cart service
    const cartServiceIds = cart.map((item) => item.id);
    const { data: existing } = await supabase
      .from('bookings')
      .select('id, service_id')
      .eq('booking_date', selectedDate)
      .eq('booking_time', selectedTime)
      .in('service_id', cartServiceIds)
      .neq('status', 'cancelled');

    if (existing && existing.length > 0) {
      setError('One or more time slots are already booked. Please choose another time.');
      setLoading(false);
      return;
    }

    // Insert one booking per cart service
    const bookings = cart.map((item) => ({
      client_id: profile.id,
      service_id: item.id,
      booking_date: selectedDate,
      booking_time: selectedTime,
      status: 'confirmed',
    }));

    const { error: insertError } = await supabase.from('bookings').insert(bookings);

    if (insertError) {
      console.error('Booking insert error:', insertError);
      console.error('Booking payload:', bookings);
      setError(insertError.message);
    } else {
      setSuccess(true);
      clearCartCtx();
    }
    setLoading(false);
  };

  if (success) {
    const totalPrice = cart.reduce((sum, item) => sum + item.price, 0);
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto text-center animate-fade-in py-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/15 mb-6">
            <CheckCircle className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-display font-bold text-foreground">Booking Confirmed!</h2>
          <p className="text-muted-foreground mt-2">
            {cart.length} service{cart.length > 1 ? 's' : ''} booked on{' '}
            {new Date(selectedDate).toLocaleDateString('en-KE', { weekday: 'long', month: 'long', day: 'numeric' })}{' '}
            at {selectedTime}
          </p>
          <div className="mt-4 text-sm text-muted-foreground space-y-1">
            {cart.map((item) => (
              <p key={item.id}>{item.service_name} — KSh {item.price}</p>
            ))}
            <p className="font-bold text-foreground mt-2">Total: KSh {totalPrice}</p>
          </div>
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
      {/* Full-page video background */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        >
          <source src="/videos/booking-bg.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-background/40" />
      </div>
      <div className="relative z-10 max-w-2xl mx-auto animate-fade-in">
        <div className="text-center mb-8 rounded-2xl px-6 py-8 relative overflow-hidden">
          <img src={salonInterior} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(59,10,10,0.75) 0%, rgba(122,46,0,0.75) 50%, rgba(192,90,0,0.75) 100%)' }} />
          <h1 className="text-3xl font-display font-bold text-white relative z-10">Contact & Booking</h1>
          <p className="text-white/70 mt-2 relative z-10">Book your beauty experience with us</p>
        </div>

        {/* Booking Availability Status */}
        <div className="rounded-2xl mb-6 p-6 text-white relative overflow-hidden">
          <img src={salonInterior2} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(192,90,0,0.75) 0%, rgba(122,46,0,0.75) 100%)' }} />
          <h3 className="font-semibold mb-3 relative z-10">Booking Availability Status:</h3>
          <div className="flex flex-col gap-2 text-sm relative z-10">
            {services.map((s) => {
              const isAvailable = !selectedDate || serviceAvailability[s.id] !== false;
              return (
                <div key={s.id} className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full inline-block ${isAvailable ? 'bg-green-500' : 'bg-destructive'}`} />
                  <span className="text-white">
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

          {/* Service Selection - Add to Cart */}
          <div className="salon-card">
            <h2 className="text-lg font-display font-semibold text-foreground mb-4 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              1. Select Services
            </h2>
            <p className="text-sm text-muted-foreground mb-3">Tap services to add them to your cart</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {services.map((s) => {
                const inCart = isInCart(s.id);
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => (inCart ? removeFromCart(s.id) : addToCart(s))}
                    className={`p-4 rounded-xl border-2 text-left transition-all duration-200 relative ${
                      inCart
                        ? 'border-primary bg-primary/10 shadow-md'
                        : 'border-border hover:border-primary/40 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-foreground">{s.service_name}</p>
                        <p className="text-sm text-primary font-bold mt-1">KSh {s.price}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          ~{DEFAULT_DURATION} min
                        </p>
                      </div>
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                          inCart
                            ? 'bg-primary text-primary-foreground'
                            : 'border-2 border-border text-muted-foreground'
                        }`}
                      >
                        {inCart ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cart Section */}
          <CartSection items={cart} onRemove={removeFromCart} onClear={clearCart} />

          {/* Date Selection */}
          {cart.length > 0 && (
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
          )}

          {/* Time Selection */}
          {selectedDate && cart.length > 0 && (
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
            disabled={loading || cart.length === 0 || !selectedDate || !selectedTime}
          >
            {loading
              ? 'Booking...'
              : `Confirm Booking (${cart.length} service${cart.length !== 1 ? 's' : ''})`}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default BookAppointment;
