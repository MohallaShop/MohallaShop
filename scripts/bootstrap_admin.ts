import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";

// Explicit opt-in: this script writes one admin row and is never run by CI.
const PRODUCTION_PROJECT_REF = "egljvstltzqjqiwythaz";
const projectRef = process.env.SUPABASE_PROJECT_REF || "";
const url = process.env.SUPABASE_URL || "";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const password = process.env.ADMIN_INITIAL_PASSWORD || "";

if (process.env.ALLOW_ADMIN_BOOTSTRAP !== "true") {
  console.error("Set ALLOW_ADMIN_BOOTSTRAP=true to run admin bootstrap explicitly.");
  process.exit(1);
}
if (!url || !serviceKey || !password || !projectRef) {
  console.error("SUPABASE_URL, SUPABASE_PROJECT_REF, SUPABASE_SERVICE_ROLE_KEY and ADMIN_INITIAL_PASSWORD are required.");
  process.exit(1);
}
if (projectRef === PRODUCTION_PROJECT_REF && process.env.ALLOW_PRODUCTION_ADMIN_BOOTSTRAP !== "true") {
  console.error("Refusing production bootstrap without ALLOW_PRODUCTION_ADMIN_BOOTSTRAP=true.");
  process.exit(1);
}
if (!url.includes(projectRef)) {
  console.error("SUPABASE_URL must belong to SUPABASE_PROJECT_REF.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const { data: existing, error: lookupError } = await supabase
  .from("admin_users")
  .select("id")
  .eq("username", "bhanujonwar")
  .maybeSingle();
if (lookupError) {
  console.error("Admin lookup failed:", lookupError.message);
  process.exit(1);
}
if (existing) {
  console.log("Admin account already exists; no changes made.");
  process.exit(0);
}

const { error } = await supabase.from("admin_users").insert({
  username: "bhanujonwar",
  email: process.env.ADMIN_EMAIL || "admin@mohallashop.in",
  password_hash: await bcrypt.hash(password, 12),
  name: "Administrator",
  role: "SUPER_ADMIN",
  status: "active",
});
if (error) {
  console.error("Admin bootstrap failed:", error.message);
  process.exit(1);
}
console.log("Admin account created.");
