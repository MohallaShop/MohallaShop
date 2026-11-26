import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

// Load environment variables from .env.local if not already in process.env
function loadEnv() {
  const envPath = resolve(".env.local");
  if (!existsSync(envPath)) return;
  try {
    const raw = readFileSync(envPath, "utf-8");
    for (const line of raw.split("\n")) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        let val = match[2] || "";
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        if (!process.env[match[1]]) {
          process.env[match[1]] = val.trim();
        }
      }
    }
  } catch (err) {
    console.warn("Could not load .env.local:", err.message);
  }
}

loadEnv();

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "https://egljvstltzqjqiwythaz.supabase.co";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";

export const isServiceRoleConfigured = Boolean(serviceRoleKey && serviceRoleKey.trim().length > 10);
export const isPublishableConfigured = Boolean(publishableKey && publishableKey.trim().length > 10);

// Privileged server client: uses SUPABASE_SERVICE_ROLE_KEY to bypass RLS for administrative actions & migration
export const supabaseAdmin = isServiceRoleConfigured
  ? createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  : null;

// General backend client: defaults to supabaseAdmin when service role is available
export const supabase = isServiceRoleConfigured
  ? supabaseAdmin
  : createClient(
      supabaseUrl,
      isPublishableConfigured ? publishableKey : "placeholder-anon-key-for-test-isolation",
      {
        auth: { persistSession: false, autoRefreshToken: false },
      }
    );

export { supabaseUrl, serviceRoleKey, publishableKey };

