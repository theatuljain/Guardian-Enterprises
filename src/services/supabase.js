/*
  Single Supabase client for the whole app (website + admin).

  Reads its config from the build-time env (see .env, which is gitignored):
    VITE_SUPABASE_URL
    VITE_SUPABASE_ANON_KEY

  The anon key is public and safe in the browser — Row Level Security on the
  database decides who can read/write. Admin writes only pass once a user is
  signed in (see services/auth.js).
*/
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasSupabase = Boolean(url && anonKey);

export const supabase = hasSupabase
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;
