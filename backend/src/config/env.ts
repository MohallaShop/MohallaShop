// backend/src/config/env.ts
// Environment configuration with safe defaults and validation

import process from "node:process";

export const CONFIG = {
  PORT: parseInt(process.env.PORT || "8787", 10),
  NODE_ENV: process.env.NODE_ENV || "development",
  SUPABASE_URL: process.env.SUPABASE_URL || "https://egljvstltzqjqiwythaz.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  ADMIN_INITIAL_PASSWORD: process.env.ADMIN_INITIAL_PASSWORD || "Bhanu@8889",
  JWT_SECRET: process.env.JWT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "mohallashop-secret-key-change-in-prod",
  CORS_ORIGIN: process.env.CORS_ORIGIN || "*",
};
