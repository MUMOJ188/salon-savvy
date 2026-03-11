-- Verify the admin insert policy exists (this is idempotent - just re-add the trigger)
CREATE OR REPLACE TRIGGER on_new_booking_notify
AFTER INSERT ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.create_booking_notification();