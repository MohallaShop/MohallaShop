-- ============================================================================
-- QUICK FIX: ADD legacy_user_id AND legacy_users TABLE TO EXISTING DATABASE
-- Run this in Supabase SQL Editor if tables already exist from previous runs.
-- ============================================================================

-- 1. Create legacy_users table if not exists
CREATE TABLE IF NOT EXISTS public.legacy_users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_legacy_users_email ON public.legacy_users(email);
CREATE INDEX IF NOT EXISTS idx_legacy_users_mobile ON public.legacy_users(mobile);

-- 2. Add or rename legacy_user_id on profiles
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'legacy_sqlite_id'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'legacy_user_id'
  ) THEN
    ALTER TABLE public.profiles RENAME COLUMN legacy_sqlite_id TO legacy_user_id;
  ELSE
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS legacy_user_id INTEGER REFERENCES public.legacy_users(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_legacy_user_id_fkey'
  ) THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_legacy_user_id_fkey 
      FOREIGN KEY (legacy_user_id) REFERENCES public.legacy_users(id) ON DELETE SET NULL;
  END IF;
END $$;

-- 3. Add legacy_user_id to addresses, cart_items, orders
ALTER TABLE public.addresses ADD COLUMN IF NOT EXISTS legacy_user_id INTEGER REFERENCES public.legacy_users(id) ON DELETE SET NULL;
ALTER TABLE public.cart_items ADD COLUMN IF NOT EXISTS legacy_user_id INTEGER REFERENCES public.legacy_users(id) ON DELETE SET NULL;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS legacy_user_id INTEGER REFERENCES public.legacy_users(id) ON DELETE SET NULL;

-- 4. Create indexes
CREATE INDEX IF NOT EXISTS idx_profiles_legacy_id ON public.profiles(legacy_user_id);
CREATE INDEX IF NOT EXISTS idx_addresses_legacy_user_id ON public.addresses(legacy_user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_legacy_user_id ON public.cart_items(legacy_user_id);
CREATE INDEX IF NOT EXISTS idx_orders_legacy_user_id ON public.orders(legacy_user_id);

-- 5. Enable RLS on legacy_users
ALTER TABLE public.legacy_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access legacy_users" ON public.legacy_users;
CREATE POLICY "Service role full access legacy_users" ON public.legacy_users 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view own legacy profile" ON public.legacy_users;
CREATE POLICY "Users can view own legacy profile" ON public.legacy_users 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.legacy_user_id = legacy_users.id
    )
  );
