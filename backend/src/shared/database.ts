// backend/src/shared/database.ts
// Central database access layer: Supabase PostgreSQL + SQLite local fallback

import { createClient, SupabaseClient } from "@supabase/supabase-js";
import path from "node:path";
import process from "node:process";

const SUPABASE_URL = process.env.SUPABASE_URL || "https://egljvstltzqjqiwythaz.supabase.co";
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export let supabase: SupabaseClient | null = null;
if (SUPABASE_URL && SUPABASE_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export const SQLITE_PATH = path.resolve(process.cwd(), "database/sqlite/MohallShop.sqlite");

export function isPostgresActive(): boolean {
  return Boolean(supabase);
}
