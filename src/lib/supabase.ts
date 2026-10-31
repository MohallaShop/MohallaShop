import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// A missing env file must not blank the whole app (createClient throws on empty URL).
const safeUrl = supabaseUrl || "https://unconfigured.supabase.co";
const safeKey = supabasePublishableKey || "unconfigured-key";

export const supabase = createClient(
  safeUrl,
  safeKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);