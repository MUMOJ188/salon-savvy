
-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- Allow inserts from authenticated users (for triggers/functions)
CREATE POLICY "Authenticated users can insert notifications"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow service role / triggers to insert (via security definer function)
CREATE OR REPLACE FUNCTION public.create_booking_notification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  client_name TEXT;
  service_name TEXT;
  admin_id UUID;
BEGIN
  -- Get client name
  SELECT name INTO client_name FROM users WHERE id = NEW.client_id;
  -- Get service name
  SELECT s.service_name INTO service_name FROM services s WHERE s.id = NEW.service_id;

  -- Notify all admins
  FOR admin_id IN SELECT id FROM users WHERE role = 'admin'
  LOOP
    INSERT INTO notifications (user_id, type, title, message, metadata)
    VALUES (
      admin_id,
      'new_booking',
      'New Appointment Booked',
      client_name || ' booked ' || service_name || ' on ' || NEW.booking_date || ' at ' || NEW.booking_time,
      jsonb_build_object(
        'booking_id', NEW.id,
        'client_name', client_name,
        'service_name', service_name,
        'booking_date', NEW.booking_date,
        'booking_time', NEW.booking_time
      )
    );
  END LOOP;

  RETURN NEW;
END;
$$;

-- Create trigger on bookings insert
CREATE TRIGGER on_new_booking_notify
  AFTER INSERT ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.create_booking_notification();
