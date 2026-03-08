
-- Fix permissive INSERT policy on booking_reminders
-- Edge functions use service_role key which bypasses RLS, so we can restrict this
DROP POLICY "System can insert reminders" ON public.booking_reminders;
CREATE POLICY "Admins can insert reminders" ON public.booking_reminders FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
