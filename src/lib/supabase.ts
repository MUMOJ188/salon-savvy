import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wahqpluhplvutkqhuszf.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndhaHFwbHVocGx2dXRrcWh1c3pmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI5NjQ1NTQsImV4cCI6MjA4ODU0MDU1NH0.Ep8UyqOKKzDeGvVdDI2nWqyKfONE942fAwLld7CoKEo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
