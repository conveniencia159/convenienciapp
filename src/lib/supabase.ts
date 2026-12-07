import { createClient } from '@supabase/supabase-js';

// Projeto Supabase do ConveniênciaApp (ref dibuyoiytfvljdufhyar)
// A anon key é pública por desenho do Supabase — ela só permite o que o RLS libera.
export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://dibuyoiytfvljdufhyar.supabase.co';
export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpYnV5b2l5dGZ2bGpkdWZoeWFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NzI5NTksImV4cCI6MjExMjI0ODk1OX0.IZuOYNxK7faJcqTYntRD0YACu6p4afL2JEjL17_0u8g';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
