import { createClient } from '@supabase/supabase-js';

// Requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
// Fallbacks provided for seamless local UI development
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mock-url.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'mock-key';

export const supabase = createClient(supabaseUrl, supabaseKey);
