-- ==============================================================================
-- Migration: 20261016_security_hardening_and_rate_limits.sql
-- Description: Security hardening, OTP 3-attempt lockout schema, rider_otps table,
--              and RLS protection policies for pre-testing release readiness.
-- ==============================================================================

-- 1. HARDEN SELLER OTPS TABLE
-- Ensure otp column can store 64-character SHA-256 hashes and track lockouts
ALTER TABLE IF EXISTS public.seller_otps
  ALTER COLUMN otp TYPE TEXT;

ALTER TABLE IF EXISTS public.seller_otps
  ADD COLUMN IF NOT EXISTS locked_until BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS ip_address TEXT;

CREATE INDEX IF NOT EXISTS idx_seller_otps_locked ON public.seller_otps(locked_until);

-- 2. CREATE RIDER OTPS TABLE
CREATE TABLE IF NOT EXISTS public.rider_otps (
  phone VARCHAR(20) PRIMARY KEY,
  otp TEXT NOT NULL,
  expires_at BIGINT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  locked_until BIGINT NOT NULL DEFAULT 0,
  last_requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.rider_otps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role access on rider_otps" ON public.rider_otps;
CREATE POLICY "Service role access on rider_otps" ON public.rider_otps
  FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access denied on rider_otps" ON public.rider_otps;
CREATE POLICY "Public access denied on rider_otps" ON public.rider_otps
  FOR ALL TO anon USING (false);

-- 3. HARDEN CUSTOMER EMAIL OTPS TABLE
ALTER TABLE IF EXISTS public.email_otps
  ADD COLUMN IF NOT EXISTS locked_until BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS ip_address TEXT;

CREATE INDEX IF NOT EXISTS idx_email_otps_locked ON public.email_otps(locked_until);

-- 4. HARDEN ADMIN SESSIONS TABLE (OPTIONAL AUDIT RECORD FOR JWT / SESSIONS)
CREATE TABLE IF NOT EXISTS public.admin_sessions (
  token TEXT PRIMARY KEY,
  admin_id BIGINT REFERENCES public.admin_users(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  role TEXT NOT NULL,
  expires_at BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role access on admin_sessions" ON public.admin_sessions;
CREATE POLICY "Service role access on admin_sessions" ON public.admin_sessions
  FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public access denied on admin_sessions" ON public.admin_sessions;
CREATE POLICY "Public access denied on admin_sessions" ON public.admin_sessions
  FOR ALL TO anon USING (false);

-- 5. EXPLICIT POSTGREST DATA API PRIVILEGES
REVOKE ALL ON TABLE public.rider_otps FROM anon, authenticated;
GRANT ALL ON TABLE public.rider_otps TO service_role;

REVOKE ALL ON TABLE public.admin_sessions FROM anon, authenticated;
GRANT ALL ON TABLE public.admin_sessions TO service_role;

