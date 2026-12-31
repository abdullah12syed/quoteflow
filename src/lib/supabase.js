import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const looksValidUrl =
  Boolean(supabaseUrl) &&
  supabaseUrl.startsWith('http') &&
  !supabaseUrl.includes('your-project-ref');

const looksValidKey =
  Boolean(supabaseAnonKey) && !supabaseAnonKey.includes('your-supabase-anon-key');

export const isSupabaseConfigured = looksValidUrl && looksValidKey;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
