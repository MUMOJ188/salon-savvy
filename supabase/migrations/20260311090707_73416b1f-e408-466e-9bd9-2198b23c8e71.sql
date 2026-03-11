CREATE POLICY "Clients can view admin profiles"
ON public.users
FOR SELECT
TO authenticated
USING (role = 'admin');