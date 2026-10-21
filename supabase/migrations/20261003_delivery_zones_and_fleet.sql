-- ==============================================================================
-- Migration: 20261003_delivery_zones_and_fleet.sql
-- Description: Adds delivery_zones, delivery_partners, internal_notes column,
--              and corresponding Row Level Security (RLS) policies.
-- ==============================================================================

-- 1. PROFILES & USERS: Add internal_notes column if missing
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS internal_notes TEXT;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'legacy_users') THEN
    ALTER TABLE public.legacy_users ADD COLUMN IF NOT EXISTS internal_notes TEXT;
  END IF;
END $$;

-- 2. DELIVERY ZONES
CREATE TABLE IF NOT EXISTS public.delivery_zones (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  pincode TEXT NOT NULL,
  area TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Morena',
  state TEXT NOT NULL DEFAULT 'Madhya Pradesh',
  delivery_fee INTEGER NOT NULL DEFAULT 20,
  min_order INTEGER NOT NULL DEFAULT 99,
  estimated_time TEXT NOT NULL DEFAULT '15-30 mins',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_delivery_zones_pincode ON public.delivery_zones(pincode);
CREATE INDEX IF NOT EXISTS idx_delivery_zones_active ON public.delivery_zones(is_active);

-- Enable RLS for delivery_zones
ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active delivery zones" ON public.delivery_zones;
CREATE POLICY "Public can view active delivery zones" ON public.delivery_zones
  FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admins full access to delivery zones" ON public.delivery_zones;
CREATE POLICY "Admins full access to delivery zones" ON public.delivery_zones
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'merchant')
    )
  );

-- 3. DELIVERY PARTNERS (FLEET)
CREATE TABLE IF NOT EXISTS public.delivery_partners (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  vehicle_type TEXT NOT NULL DEFAULT 'bike',
  vehicle_number TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'busy', 'offline', 'inactive')),
  current_lat NUMERIC(10, 6),
  current_lng NUMERIC(10, 6),
  active_orders_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_delivery_partners_status ON public.delivery_partners(status);

-- Enable RLS for delivery_partners
ALTER TABLE public.delivery_partners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins and riders can view delivery partners" ON public.delivery_partners;
CREATE POLICY "Admins and riders can view delivery partners" ON public.delivery_partners
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'delivery')
    )
  );

DROP POLICY IF EXISTS "Admins manage delivery partners" ON public.delivery_partners;
CREATE POLICY "Admins manage delivery partners" ON public.delivery_partners
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Explicit PostgREST Data API grants
GRANT SELECT ON TABLE public.delivery_zones TO anon, authenticated;
GRANT ALL ON TABLE public.delivery_zones TO authenticated, service_role;

REVOKE ALL ON TABLE public.delivery_partners FROM anon;
GRANT SELECT, UPDATE ON TABLE public.delivery_partners TO authenticated;
GRANT ALL ON TABLE public.delivery_partners TO service_role;

GRANT USAGE, SELECT ON SEQUENCE public.delivery_zones_id_seq TO authenticated, service_role;
GRANT USAGE, SELECT ON SEQUENCE public.delivery_partners_id_seq TO authenticated, service_role;


-- 4. SEED INITIAL DELIVERY ZONES (Idempotent)
INSERT INTO public.delivery_zones (name, pincode, area, city, state, delivery_fee, min_order, estimated_time, is_active)
SELECT z.name, z.pincode, z.area, z.city, z.state, z.delivery_fee, z.min_order, z.estimated_time, true
FROM (VALUES
  ('Civil Lines & Collectorate', '476001', 'Civil Lines', 'Morena', 'Madhya Pradesh', 15, 99, '15-25 mins'),
  ('Jiwaji Ganj Commercial Hub', '476001', 'Jiwaji Ganj', 'Morena', 'Madhya Pradesh', 20, 99, '20-30 mins'),
  ('Gopal Pura Residential', '476001', 'Gopal Pura', 'Morena', 'Madhya Pradesh', 20, 99, '20-35 mins'),
  ('Porsa Road Sector', '476001', 'Porsa Road', 'Morena', 'Madhya Pradesh', 25, 149, '25-40 mins'),
  ('Ambah Road Outskirts', '476001', 'Ambah Road', 'Morena', 'Madhya Pradesh', 25, 149, '25-40 mins'),
  ('Industrial Area & Transport Nagar', '476001', 'Industrial Area', 'Morena', 'Madhya Pradesh', 30, 199, '30-45 mins')
) AS z(name, pincode, area, city, state, delivery_fee, min_order, estimated_time)
WHERE NOT EXISTS (SELECT 1 FROM public.delivery_zones WHERE name = z.name);

-- 5. SEED INITIAL DELIVERY PARTNERS (Idempotent)
INSERT INTO public.delivery_partners (name, phone, vehicle_type, vehicle_number, status, current_lat, current_lng, active_orders_count)
SELECT p.name, p.phone, p.vehicle_type, p.vehicle_number, p.status, p.current_lat, p.current_lng, p.active_orders_count
FROM (VALUES
  ('Rajesh Kushwah', '+91 98260 11122', 'Bike', 'MP-06-EA-1234', 'active', 26.4950, 77.9945, 1),
  ('Amit Sharma', '+91 98260 22233', 'Bike', 'MP-06-EB-5678', 'active', 26.4930, 77.9920, 0),
  ('Sonu Gurjar', '+91 98260 33344', 'Scooter', 'MP-06-EC-9012', 'active', 26.4980, 77.9960, 2)
) AS p(name, phone, vehicle_type, vehicle_number, status, current_lat, current_lng, active_orders_count)
WHERE NOT EXISTS (SELECT 1 FROM public.delivery_partners WHERE phone = p.phone);
