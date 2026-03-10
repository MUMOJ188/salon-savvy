
-- Drop the overly permissive insert policy
DROP POLICY "Authenticated users can insert notifications" ON public.notifications;

-- Replace with a more restrictive policy: users can only insert notifications for themselves
CREATE POLICY "Users can insert own notifications"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
