
-- Create storage policies for chat-attachments bucket
CREATE POLICY "Allow public uploads to chat-attachments"
ON storage.objects FOR INSERT TO public
WITH CHECK (bucket_id = 'chat-attachments');

CREATE POLICY "Allow public reads from chat-attachments"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'chat-attachments');
