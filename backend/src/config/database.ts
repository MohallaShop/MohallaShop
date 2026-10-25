// backend/src/config/database.ts
// Dual database configuration preserving Supabase PostgreSQL + SQLite edge cache

import { createClient, SupabaseClient } from "@supabase/supabase-js";
import path from "node:path";
import fs from "node:fs";
import { CONFIG } from "./env";

export let supabase: SupabaseClient | null = null;

if (CONFIG.SUPABASE_URL && CONFIG.SUPABASE_SERVICE_ROLE_KEY) {
  supabase = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

// SQLite path resolving
const rootDir = process.cwd();
export const SQLITE_DB_PATH = path.resolve(rootDir, "database/sqlite/MohallShop.sqlite");

export function getDatabaseType(): "supabase" | "sqlite" {
  return supabase ? "supabase" : "sqlite";
}
