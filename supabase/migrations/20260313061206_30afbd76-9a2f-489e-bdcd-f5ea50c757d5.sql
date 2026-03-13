CREATE POLICY "Admins can delete users"
ON public.users
FOR DELETE
TO public
USING (EXISTS (
  SELECT 1 FROM users u
  WHERE u.id = auth.uid() AND u.role = 'admin'
));