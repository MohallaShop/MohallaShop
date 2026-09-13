-- ============================================================================
-- MOHALLAMART: IDEMPOTENT LEGACY USER MAPPING MIGRATION
-- File: supabase/migrations/20260913_fix_legacy_user_mapping.sql
-- Description: Safely updates the live database to support dual-identity:
--   1. Real Supabase Auth users: auth.users.id -> profiles.supabase_user_id (UUID)
--   2. Historical SQLite users: public.legacy_users (Integer PK) -> legacy_user_id
-- ============================================================================

-- 1. Create public.legacy_users table if not exists
CREATE TABLE IF NOT EXISTS public.legacy_users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_legacy_users_email ON public.legacy_users(email);
CREATE INDEX IF NOT EXISTS idx_legacy_users_mobile ON public.legacy_users(mobile);

-- 2. Ensure legacy-user mapping columns exist on existing tables (Idempotent)
DO $$
BEGIN
  -- PROFILES: ensure legacy_user_id and supabase_user_id exist
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'legacy_sqlite_id'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'legacy_user_id'
  ) THEN
    ALTER TABLE public.profiles RENAME COLUMN legacy_sqlite_id TO legacy_user_id;
  ELSE
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS legacy_user_id INTEGER;
  END IF;

  ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS supabase_user_id UUID;

  -- ADDRESSES: ensure legacy_user_id exists
  ALTER TABLE public.addresses ADD COLUMN IF NOT EXISTS legacy_user_id INTEGER;

  -- CART_ITEMS: ensure legacy_user_id exists
  ALTER TABLE public.cart_items ADD COLUMN IF NOT EXISTS legacy_user_id INTEGER;

  -- ORDERS: ensure legacy_user_id exists
  ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS legacy_user_id INTEGER;
END $$;

-- 3. Ensure foreign key constraints to legacy_users exist (Idempotent)
DO $$
BEGIN
  -- profiles -> legacy_users
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_legacy_user_id_fkey'
  ) THEN
    ALTER TABLE public.profiles ADD CONSTRAINT profiles_legacy_user_id_fkey 
      FOREIGN KEY (legacy_user_id) REFERENCES public.legacy_users(id) ON DELETE SET NULL;
  END IF;

  -- addresses -> legacy_users
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'addresses_legacy_user_id_fkey'
  ) THEN
    ALTER TABLE public.addresses ADD CONSTRAINT addresses_legacy_user_id_fkey 
      FOREIGN KEY (legacy_user_id) REFERENCES public.legacy_users(id) ON DELETE SET NULL;
  END IF;

  -- cart_items -> legacy_users
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'cart_items_legacy_user_id_fkey'
  ) THEN
    ALTER TABLE public.cart_items ADD CONSTRAINT cart_items_legacy_user_id_fkey 
      FOREIGN KEY (legacy_user_id) REFERENCES public.legacy_users(id) ON DELETE SET NULL;
  END IF;

  -- orders -> legacy_users
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'orders_legacy_user_id_fkey'
  ) THEN
    ALTER TABLE public.orders ADD CONSTRAINT orders_legacy_user_id_fkey 
      FOREIGN KEY (legacy_user_id) REFERENCES public.legacy_users(id) ON DELETE SET NULL;
  END IF;
END $$;

-- 4. Create indexes on legacy mapping columns
CREATE INDEX IF NOT EXISTS idx_profiles_legacy_id ON public.profiles(legacy_user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_supabase_user_id ON public.profiles(supabase_user_id);
CREATE INDEX IF NOT EXISTS idx_addresses_legacy_user_id ON public.addresses(legacy_user_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_legacy_user_id ON public.cart_items(legacy_user_id);
CREATE INDEX IF NOT EXISTS idx_orders_legacy_user_id ON public.orders(legacy_user_id);

-- 5. Strict User Identity Trigger: auth.users -> public.profiles
-- Real Supabase Auth users receive their own distinct profile.
-- Historical SQLite users are NOT attached to new Supabase accounts.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    supabase_user_id,
    legacy_user_id,
    name,
    email,
    mobile
  )
  VALUES (
    NEW.id,
    NEW.id,
    NULL,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1), 'Customer'),
    NEW.email,
    NEW.raw_user_meta_data->>'mobile'
  )
  ON CONFLICT (id) DO UPDATE SET
    supabase_user_id = EXCLUDED.supabase_user_id,
    email = EXCLUDED.email,
    name = COALESCE(NULLIF(EXCLUDED.name, ''), public.profiles.name),
    mobile = COALESCE(NULLIF(EXCLUDED.mobile, ''), public.profiles.mobile),
    updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 6. Ensure Row Level Security (RLS) remains enabled on all tables
ALTER TABLE public.legacy_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_otps ENABLE ROW LEVEL SECURITY;

-- 7. Grant Service Role full access for backend and privileged migration
DROP POLICY IF EXISTS "Service role full access legacy_users" ON public.legacy_users;
CREATE POLICY "Service role full access legacy_users" ON public.legacy_users 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access profiles" ON public.profiles;
CREATE POLICY "Service role full access profiles" ON public.profiles 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access shops" ON public.shops;
CREATE POLICY "Service role full access shops" ON public.shops 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access products" ON public.products;
CREATE POLICY "Service role full access products" ON public.products 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access addresses" ON public.addresses;
CREATE POLICY "Service role full access addresses" ON public.addresses 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access cart_items" ON public.cart_items;
CREATE POLICY "Service role full access cart_items" ON public.cart_items 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access orders" ON public.orders;
CREATE POLICY "Service role full access orders" ON public.orders 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access order_items" ON public.order_items;
CREATE POLICY "Service role full access order_items" ON public.order_items 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access payments" ON public.payments;
CREATE POLICY "Service role full access payments" ON public.payments 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access deliveries" ON public.deliveries;
CREATE POLICY "Service role full access deliveries" ON public.deliveries 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access order_tracking" ON public.order_tracking;
CREATE POLICY "Service role full access order_tracking" ON public.order_tracking 
  TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access email_otps" ON public.email_otps;
CREATE POLICY "Service role full access email_otps" ON public.email_otps 
  TO service_role USING (true) WITH CHECK (true);
