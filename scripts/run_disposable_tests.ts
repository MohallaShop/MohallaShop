import { spawnSync } from "node:child_process";

// Destructive E2E runner. It only runs when CI supplies a verified disposable
// Supabase project. Production is rejected even if the flag is accidentally set.
const PRODUCTION_PROJECT_REF = "egljvstltzqjqiwythaz";
const ref = process.env.DISPOSABLE_PROJECT_REF || "";
const url = process.env.DISPOSABLE_SUPABASE_URL || "";

if (!ref || !url) {
  console.error("Disposable tests require DISPOSABLE_PROJECT_REF and DISPOSABLE_SUPABASE_URL.");
  process.exit(1);
}
if (ref === PRODUCTION_PROJECT_REF || url.includes(PRODUCTION_PROJECT_REF)) {
  console.error("Refusing to run destructive tests against the production project.");
  process.exit(1);
}
if (!url.startsWith("https://") || !url.includes(ref)) {
  console.error("DISPOSABLE_SUPABASE_URL must be an HTTPS URL for DISPOSABLE_PROJECT_REF.");
  process.exit(1);
}
if (process.env.SUPABASE_PROJECT_REF === PRODUCTION_PROJECT_REF) {
  console.error("Refusing to run destructive tests while SUPABASE_PROJECT_REF points to production.");
  process.exit(1);
}

const result = spawnSync(process.execPath, ["scripts/test_runtime_audit.ts"], {
  stdio: "inherit",
  env: {
    ...process.env,
    SUPABASE_URL: url,
    SUPABASE_PROJECT_REF: ref,
    ALLOW_DISPOSABLE_DB_TESTS: "true",
  },
});
process.exit(result.status ?? 1);
