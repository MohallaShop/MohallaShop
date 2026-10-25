-- ==============================================================================
-- Migration: 20261016_rider_delivery_system.sql
-- Description: Production-ready Rider / Delivery Partner module schema for MohallaShop
-- Includes: Enhanced delivery_partners, rider_documents, delivery_offers,
--           delivery_assignments, rider_location_history, rider_earnings_ledger,
--           rider_payouts, rider_support_tickets, rider_audit_logs,
--           atomic assignment functions, and strict RLS policies.
-- ==============================================================================

-- 1. ENHANCE DELIVERY_PARTNERS TABLE
ALTER TABLE public.delivery_partners
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS profile_photo TEXT,
  ADD COLUMN IF NOT EXISTS city TEXT NOT NULL DEFAULT 'Morena',
  ADD COLUMN IF NOT EXISTS service_pincode TEXT NOT NULL DEFAULT '476001',
  ADD COLUMN IF NOT EXISTS is_online BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS last_location_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS h3_index TEXT,
  ADD COLUMN IF NOT EXISTS location_accuracy NUMERIC,
  ADD COLUMN IF NOT EXISTS kyc_status TEXT NOT NULL DEFAULT 'pending' CHECK (kyc_status IN ('pending', 'under_review', 'approved', 'rejected', 'resubmission')),
  ADD COLUMN IF NOT EXISTS kyc_rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS id_card_type TEXT DEFAULT 'aadhaar',
  ADD COLUMN IF NOT EXISTS id_card_number TEXT,
  ADD COLUMN IF NOT EXISTS id_card_front_url TEXT,
  ADD COLUMN IF NOT EXISTS id_card_back_url TEXT,
  ADD COLUMN IF NOT EXISTS driving_license_number TEXT,
  ADD COLUMN IF NOT EXISTS driving_license_url TEXT,
  ADD COLUMN IF NOT EXISTS driving_license_expiry DATE,
  ADD COLUMN IF NOT EXISTS rc_number TEXT,
  ADD COLUMN IF NOT EXISTS rc_document_url TEXT,
  ADD COLUMN IF NOT EXISTS insurance_policy_number TEXT,
  ADD COLUMN IF NOT EXISTS insurance_expiry DATE,
  ADD COLUMN IF NOT EXISTS bank_name TEXT,
  ADD COLUMN IF NOT EXISTS bank_account_number TEXT,
  ADD COLUMN IF NOT EXISTS bank_ifsc_code TEXT,
  ADD COLUMN IF NOT EXISTS bank_account_holder TEXT,
  ADD COLUMN IF NOT EXISTS upi_id TEXT,
  ADD COLUMN IF NOT EXISTS wallet_balance INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_earned INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS today_earned INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS completed_orders_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rating NUMERIC(3, 2) NOT NULL DEFAULT 4.90,
  ADD COLUMN IF NOT EXISTS onboarding_step INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS device_info JSONB,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_delivery_partners_user_id ON public.delivery_partners(user_id);
CREATE INDEX IF NOT EXISTS idx_delivery_partners_kyc_status ON public.delivery_partners(kyc_status);
CREATE INDEX IF NOT EXISTS idx_delivery_partners_online ON public.delivery_partners(is_online);
CREATE INDEX IF NOT EXISTS idx_delivery_partners_h3 ON public.delivery_partners(h3_index);

-- 2. RIDER DOCUMENTS (SECURE KYC ATTACHMENTS)
CREATE TABLE IF NOT EXISTS public.rider_documents (
  id BIGSERIAL PRIMARY KEY,
  rider_id BIGINT NOT NULL REFERENCES public.delivery_partners(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL CHECK (doc_type IN ('aadhaar_front', 'aadhaar_back', 'pan_card', 'driving_license', 'vehicle_rc', 'vehicle_insurance', 'bank_passbook', 'profile_photo')),
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  expiry_date DATE,
  verified_by TEXT,
  verified_at TIMESTAMPTZ,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rider_docs_rider ON public.rider_documents(rider_id);
CREATE INDEX IF NOT EXISTS idx_rider_docs_status ON public.rider_documents(status);

-- 3. DELIVERY OFFERS (MARKETPLACE CANDIDATES)
CREATE TABLE IF NOT EXISTS public.delivery_offers (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  rider_id BIGINT REFERENCES public.delivery_partners(id) ON DELETE CASCADE,
  h3_cell TEXT,
  pickup_distance_km NUMERIC(5, 2) NOT NULL DEFAULT 0.5,
  est_travel_time_mins INTEGER NOT NULL DEFAULT 15,
  payout_amount INTEGER NOT NULL DEFAULT 40,
  status TEXT NOT NULL DEFAULT 'offered' CHECK (status IN ('offered', 'accepted', 'declined', 'expired', 'cancelled')),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_delivery_offers_order ON public.delivery_offers(order_id);
CREATE INDEX IF NOT EXISTS idx_delivery_offers_rider ON public.delivery_offers(rider_id);
CREATE INDEX IF NOT EXISTS idx_delivery_offers_status ON public.delivery_offers(status);

-- 4. DELIVERY ASSIGNMENTS (LIFECYCLE STATE MACHINE)
CREATE TABLE IF NOT EXISTS public.delivery_assignments (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  rider_id BIGINT NOT NULL REFERENCES public.delivery_partners(id) ON DELETE CASCADE,
  assigned_by TEXT NOT NULL DEFAULT 'system' CHECK (assigned_by IN ('self_accepted', 'admin_assigned', 'system')),
  assigned_by_user_id TEXT,
  status TEXT NOT NULL DEFAULT 'ASSIGNED' CHECK (status IN ('ASSIGNED', 'ACCEPTED', 'ARRIVED_AT_PICKUP', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'CANCELLED', 'REASSIGNED')),
  delivery_otp TEXT NOT NULL,
  proof_of_delivery_photo_url TEXT,
  proof_signature_url TEXT,
  failed_reason TEXT,
  cancellation_reason TEXT,
  pickup_lat NUMERIC(10, 6),
  pickup_lng NUMERIC(10, 6),
  delivery_lat NUMERIC(10, 6),
  delivery_lng NUMERIC(10, 6),
  accepted_at TIMESTAMPTZ,
  arrived_at_pickup_at TIMESTAMPTZ,
  picked_up_at TIMESTAMPTZ,
  out_for_delivery_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_delivery_assignments_rider ON public.delivery_assignments(rider_id);
CREATE INDEX IF NOT EXISTS idx_delivery_assignments_status ON public.delivery_assignments(status);
CREATE INDEX IF NOT EXISTS idx_delivery_assignments_order ON public.delivery_assignments(order_id);

-- 5. RIDER LOCATION HISTORY
CREATE TABLE IF NOT EXISTS public.rider_location_history (
  id BIGSERIAL PRIMARY KEY,
  rider_id BIGINT NOT NULL REFERENCES public.delivery_partners(id) ON DELETE CASCADE,
  order_id BIGINT REFERENCES public.orders(id) ON DELETE SET NULL,
  latitude NUMERIC(10, 6) NOT NULL,
  longitude NUMERIC(10, 6) NOT NULL,
  h3_index TEXT,
  accuracy NUMERIC,
  speed NUMERIC,
  heading NUMERIC,
  battery_level INTEGER,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rider_loc_rider ON public.rider_location_history(rider_id);
CREATE INDEX IF NOT EXISTS idx_rider_loc_time ON public.rider_location_history(recorded_at DESC);

-- 6. RIDER EARNINGS LEDGER
CREATE TABLE IF NOT EXISTS public.rider_earnings_ledger (
  id BIGSERIAL PRIMARY KEY,
  rider_id BIGINT NOT NULL REFERENCES public.delivery_partners(id) ON DELETE CASCADE,
  order_id BIGINT REFERENCES public.orders(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('delivery_fee', 'tip', 'bonus', 'surge', 'adjustment', 'deduction', 'payout')),
  amount INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  description TEXT NOT NULL,
  reference_id TEXT,
  created_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rider_ledger_rider ON public.rider_earnings_ledger(rider_id);
CREATE INDEX IF NOT EXISTS idx_rider_ledger_time ON public.rider_earnings_ledger(created_at DESC);

-- 7. RIDER PAYOUTS
CREATE TABLE IF NOT EXISTS public.rider_payouts (
  id BIGSERIAL PRIMARY KEY,
  payout_number TEXT NOT NULL UNIQUE,
  rider_id BIGINT NOT NULL REFERENCES public.delivery_partners(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  method TEXT NOT NULL DEFAULT 'upi' CHECK (method IN ('upi', 'bank_transfer', 'cash')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'rejected')),
  transaction_reference TEXT,
  account_details_snapshot TEXT,
  processed_by TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rider_payouts_rider ON public.rider_payouts(rider_id);
CREATE INDEX IF NOT EXISTS idx_rider_payouts_status ON public.rider_payouts(status);

-- 8. RIDER SUPPORT TICKETS
CREATE TABLE IF NOT EXISTS public.rider_support_tickets (
  id BIGSERIAL PRIMARY KEY,
  ticket_number TEXT NOT NULL UNIQUE,
  rider_id BIGINT NOT NULL REFERENCES public.delivery_partners(id) ON DELETE CASCADE,
  order_id BIGINT REFERENCES public.orders(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('order_issue', 'payment_issue', 'app_issue', 'emergency', 'other')),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rider_tickets_rider ON public.rider_support_tickets(rider_id);
CREATE INDEX IF NOT EXISTS idx_rider_tickets_status ON public.rider_support_tickets(status);

-- 9. RIDER AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.rider_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  action TEXT NOT NULL,
  rider_id BIGINT NOT NULL REFERENCES public.delivery_partners(id) ON DELETE CASCADE,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL DEFAULT 'admin',
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rider_audit_rider ON public.rider_audit_logs(rider_id);

-- ==============================================================================
-- 10. ATOMIC ASSIGNMENT FUNCTION (WITH ROW-LEVEL LOCKING)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.assign_delivery_order(
  p_order_id BIGINT,
  p_rider_id BIGINT,
  p_assigned_by TEXT DEFAULT 'self_accepted',
  p_assigned_by_user_id TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order RECORD;
  v_rider RECORD;
  v_existing_assignment RECORD;
  v_otp TEXT;
  v_assignment_id BIGINT;
BEGIN
  -- 1. Lock and verify order
  SELECT id, order_number, order_status, delivery_status
  INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Order not found');
  END IF;

  IF v_order.order_status IN ('cancelled', 'delivered') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Order is no longer available for delivery');
  END IF;

  -- 2. Lock and verify rider
  SELECT id, name, status, is_online, kyc_status, active_orders_count
  INTO v_rider
  FROM public.delivery_partners
  WHERE id = p_rider_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Rider not found');
  END IF;

  IF v_rider.kyc_status != 'approved' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Rider KYC is not approved');
  END IF;

  IF NOT v_rider.is_online THEN
    RETURN jsonb_build_object('success', false, 'error', 'Rider is currently offline');
  END IF;

  -- Maximum 2 active orders concurrently
  IF v_rider.active_orders_count >= 2 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Rider has reached maximum active delivery limit (2 orders)');
  END IF;

  -- 3. Check existing active assignment
  SELECT id, rider_id, status
  INTO v_existing_assignment
  FROM public.delivery_assignments
  WHERE order_id = p_order_id
  FOR UPDATE;

  IF FOUND AND v_existing_assignment.status NOT IN ('CANCELLED', 'FAILED', 'REASSIGNED') THEN
    IF v_existing_assignment.rider_id = p_rider_id THEN
      RETURN jsonb_build_object('success', true, 'message', 'Already assigned to this rider', 'assignment_id', v_existing_assignment.id);
    ELSE
      -- If reassigning via admin, mark old one as REASSIGNED
      IF p_assigned_by = 'admin_assigned' THEN
        UPDATE public.delivery_assignments
        SET status = 'REASSIGNED', updated_at = NOW()
        WHERE id = v_existing_assignment.id;

        -- Decrement old rider's active count
        UPDATE public.delivery_partners
        SET active_orders_count = GREATEST(0, active_orders_count - 1)
        WHERE id = v_existing_assignment.rider_id;
      ELSE
        RETURN jsonb_build_object('success', false, 'error', 'Order has already been accepted by another delivery partner');
      END IF;
    END IF;
  END IF;

  -- 4. Generate 4-digit Delivery Verification OTP
  v_otp := LPAD(FLOOR(1000 + RANDOM() * 9000)::TEXT, 4, '0');

  -- 5. Upsert Assignment
  INSERT INTO public.delivery_assignments (
    order_id, rider_id, assigned_by, assigned_by_user_id, status, delivery_otp, accepted_at, updated_at
  )
  VALUES (
    p_order_id, p_rider_id, p_assigned_by, p_assigned_by_user_id, 'ACCEPTED', v_otp, NOW(), NOW()
  )
  ON CONFLICT (order_id) DO UPDATE SET
    rider_id = EXCLUDED.rider_id,
    assigned_by = EXCLUDED.assigned_by,
    assigned_by_user_id = EXCLUDED.assigned_by_user_id,
    status = 'ACCEPTED',
    delivery_otp = v_otp,
    accepted_at = NOW(),
    updated_at = NOW()
  RETURNING id INTO v_assignment_id;

  -- 6. Update order delivery_status
  UPDATE public.orders
  SET delivery_status = 'assigned', updated_at = NOW()
  WHERE id = p_order_id;

  -- 7. Update rider active_orders_count
  UPDATE public.delivery_partners
  SET active_orders_count = active_orders_count + 1
  WHERE id = p_rider_id;

  -- 8. Mark other offers for this order as expired or accepted
  UPDATE public.delivery_offers
  SET status = CASE WHEN rider_id = p_rider_id THEN 'accepted' ELSE 'expired' END
  WHERE order_id = p_order_id AND status = 'offered';

  -- 9. Audit log
  INSERT INTO public.rider_audit_logs (
    action, rider_id, actor_id, actor_role, details
  )
  VALUES (
    'ORDER_ASSIGNED',
    p_rider_id,
    COALESCE(p_assigned_by_user_id, p_rider_id::TEXT),
    CASE WHEN p_assigned_by = 'admin_assigned' THEN 'admin' ELSE 'rider' END,
    jsonb_build_object('order_id', p_order_id, 'order_number', v_order.order_number, 'assigned_by', p_assigned_by)
  );

  RETURN jsonb_build_object(
    'success', true,
    'assignment_id', v_assignment_id,
    'order_id', p_order_id,
    'rider_id', p_rider_id,
    'status', 'ACCEPTED'
  );
END;
$$;

-- ==============================================================================
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.rider_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rider_location_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rider_earnings_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rider_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rider_support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rider_audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'super_admin')
  );
$$;

-- Helper to get rider id for current authenticated user
CREATE OR REPLACE FUNCTION public.get_auth_rider_id()
RETURNS BIGINT
LANGUAGE sql
STABLE
AS $$
  SELECT id FROM public.delivery_partners
  WHERE user_id = auth.uid()
  LIMIT 1;
$$;

-- RLS: rider_documents
DROP POLICY IF EXISTS "Riders manage own documents" ON public.rider_documents;
CREATE POLICY "Riders manage own documents" ON public.rider_documents
  FOR ALL USING (rider_id = public.get_auth_rider_id() OR public.is_admin_user());

-- RLS: delivery_offers
DROP POLICY IF EXISTS "Riders view assigned offers" ON public.delivery_offers;
CREATE POLICY "Riders view assigned offers" ON public.delivery_offers
  FOR SELECT USING (
    (rider_id IS NULL OR rider_id = public.get_auth_rider_id()) OR public.is_admin_user()
  );

-- RLS: delivery_assignments
DROP POLICY IF EXISTS "Riders view own assignments" ON public.delivery_assignments;
CREATE POLICY "Riders view own assignments" ON public.delivery_assignments
  FOR SELECT USING (rider_id = public.get_auth_rider_id() OR public.is_admin_user());

DROP POLICY IF EXISTS "Riders update own assignments" ON public.delivery_assignments;
CREATE POLICY "Riders update own assignments" ON public.delivery_assignments
  FOR UPDATE USING (rider_id = public.get_auth_rider_id() OR public.is_admin_user());

-- RLS: rider_earnings_ledger
DROP POLICY IF EXISTS "Riders view own earnings" ON public.rider_earnings_ledger;
CREATE POLICY "Riders view own earnings" ON public.rider_earnings_ledger
  FOR SELECT USING (rider_id = public.get_auth_rider_id() OR public.is_admin_user());

-- RLS: rider_payouts
DROP POLICY IF EXISTS "Riders view own payouts" ON public.rider_payouts;
CREATE POLICY "Riders view own payouts" ON public.rider_payouts
  FOR SELECT USING (rider_id = public.get_auth_rider_id() OR public.is_admin_user());

-- RLS: rider_support_tickets
DROP POLICY IF EXISTS "Riders manage own tickets" ON public.rider_support_tickets;
CREATE POLICY "Riders manage own tickets" ON public.rider_support_tickets
  FOR ALL USING (rider_id = public.get_auth_rider_id() OR public.is_admin_user());

-- RLS: rider_audit_logs
DROP POLICY IF EXISTS "Admins view audit logs" ON public.rider_audit_logs;
CREATE POLICY "Admins view audit logs" ON public.rider_audit_logs
  FOR SELECT USING (public.is_admin_user());

-- Explicit PostgREST Data API grants for Rider system
REVOKE ALL ON TABLE public.rider_documents FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.rider_documents TO authenticated;
GRANT ALL ON TABLE public.rider_documents TO service_role;

REVOKE ALL ON TABLE public.delivery_offers FROM anon;
GRANT SELECT ON TABLE public.delivery_offers TO authenticated;
GRANT ALL ON TABLE public.delivery_offers TO service_role;

REVOKE ALL ON TABLE public.delivery_assignments FROM anon;
GRANT SELECT, UPDATE ON TABLE public.delivery_assignments TO authenticated;
GRANT ALL ON TABLE public.delivery_assignments TO service_role;

REVOKE ALL ON TABLE public.rider_location_history FROM anon;
GRANT SELECT, INSERT ON TABLE public.rider_location_history TO authenticated;
GRANT ALL ON TABLE public.rider_location_history TO service_role;

REVOKE ALL ON TABLE public.rider_earnings_ledger FROM anon;
GRANT SELECT ON TABLE public.rider_earnings_ledger TO authenticated;
GRANT ALL ON TABLE public.rider_earnings_ledger TO service_role;

REVOKE ALL ON TABLE public.rider_payouts FROM anon;
GRANT SELECT ON TABLE public.rider_payouts TO authenticated;
GRANT ALL ON TABLE public.rider_payouts TO service_role;

REVOKE ALL ON TABLE public.rider_support_tickets FROM anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.rider_support_tickets TO authenticated;
GRANT ALL ON TABLE public.rider_support_tickets TO service_role;

REVOKE ALL ON TABLE public.rider_audit_logs FROM anon;
GRANT SELECT ON TABLE public.rider_audit_logs TO authenticated;
GRANT ALL ON TABLE public.rider_audit_logs TO service_role;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.assign_delivery_order(BIGINT, BIGINT, TEXT, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin_user() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_auth_rider_id() TO authenticated, service_role;


-- 12. STORAGE BUCKET CREATION FOR RIDER KYC (PRIVATE)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'rider-documents',
  'rider-documents',
  false,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760;

-- Storage RLS
DROP POLICY IF EXISTS "Riders can upload own KYC documents" ON storage.objects;
CREATE POLICY "Riders can upload own KYC documents" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'rider-documents' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Riders can view own KYC documents" ON storage.objects;
CREATE POLICY "Riders can view own KYC documents" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'rider-documents' AND
    ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin_user())
  );
