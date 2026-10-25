-- ==============================================================================
-- MOHALLASHOP PRODUCTION MIGRATION
-- File: 20261021_explicit_data_api_grants.sql
-- Description: Explicit PostgREST Data API grants for all public tables,
--              sequences, and functions in accordance with Supabase October 2026
--              Data API privilege policy. Enforces least-privilege role boundaries
--              without altering existing Row Level Security (RLS) policies.
-- ==============================================================================

-- 1. Ensure Schema Usage
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Core Public Catalog Tables (Public read-only for store visitors)
DO $$
BEGIN
  -- SHOPS: Anon & Authenticated can view shops; service_role manages
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'shops') THEN
    GRANT SELECT ON TABLE public.shops TO anon, authenticated;
    GRANT ALL ON TABLE public.shops TO service_role;
  END IF;

  -- PRODUCTS: Anon & Authenticated can view products; service_role manages
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'products') THEN
    GRANT SELECT ON TABLE public.products TO anon, authenticated;
    GRANT ALL ON TABLE public.products TO service_role;
  END IF;

  -- SITE_ACCESS_CREDENTIALS: For beta gate check
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'site_access_credentials') THEN
    GRANT SELECT ON TABLE public.site_access_credentials TO anon, authenticated;
    GRANT ALL ON TABLE public.site_access_credentials TO service_role;
  END IF;
END $$;

-- 3. Customer & Profile Tables (Protected by RLS)
DO $$
BEGIN
  -- PROFILES: Authenticated users manage own profile; service_role has full access
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
    GRANT ALL ON TABLE public.profiles TO service_role;
  END IF;

  -- LEGACY_USERS: Authenticated users read linked legacy row; service_role full access
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'legacy_users') THEN
    GRANT SELECT ON TABLE public.legacy_users TO authenticated;
    GRANT ALL ON TABLE public.legacy_users TO service_role;
  END IF;

  -- ADDRESSES: Authenticated users manage own addresses; service_role full access
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'addresses') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.addresses TO authenticated;
    GRANT ALL ON TABLE public.addresses TO service_role;
  END IF;

  -- CART_ITEMS: Anon & Authenticated manage cart (RLS distinguishes session_id vs user_id)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'cart_items') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cart_items TO anon, authenticated;
    GRANT ALL ON TABLE public.cart_items TO service_role;
  END IF;

  -- ORDERS: Authenticated users create and view own orders; service_role manages
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'orders') THEN
    GRANT SELECT, INSERT, UPDATE ON TABLE public.orders TO authenticated;
    GRANT ALL ON TABLE public.orders TO service_role;
  END IF;

  -- ORDER_ITEMS: Authenticated users insert/view order items (RLS guarded); service_role manages
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'order_items') THEN
    GRANT SELECT, INSERT ON TABLE public.order_items TO authenticated;
    GRANT ALL ON TABLE public.order_items TO service_role;
  END IF;

  -- PAYMENTS: Authenticated users view/insert payment records for own orders; service_role manages
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'payments') THEN
    GRANT SELECT, INSERT ON TABLE public.payments TO authenticated;
    GRANT ALL ON TABLE public.payments TO service_role;
  END IF;

  -- DELIVERIES: Authenticated users view delivery status; service_role manages
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'deliveries') THEN
    GRANT SELECT, INSERT ON TABLE public.deliveries TO authenticated;
    GRANT ALL ON TABLE public.deliveries TO service_role;
  END IF;

  -- ORDER_TRACKING: Anon & Authenticated view tracking; authenticated insert; service_role full
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'order_tracking') THEN
    GRANT SELECT ON TABLE public.order_tracking TO anon, authenticated;
    GRANT INSERT ON TABLE public.order_tracking TO authenticated;
    GRANT ALL ON TABLE public.order_tracking TO service_role;
  END IF;
END $$;

-- 4. Authentication Challenges & Security Tables (Restricted to service_role)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'email_otps') THEN
    REVOKE ALL ON TABLE public.email_otps FROM anon, authenticated;
    GRANT ALL ON TABLE public.email_otps TO service_role;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'seller_otps') THEN
    REVOKE ALL ON TABLE public.seller_otps FROM anon, authenticated;
    GRANT ALL ON TABLE public.seller_otps TO service_role;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'rider_otps') THEN
    REVOKE ALL ON TABLE public.rider_otps FROM anon, authenticated;
    GRANT ALL ON TABLE public.rider_otps TO service_role;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'admin_sessions') THEN
    REVOKE ALL ON TABLE public.admin_sessions FROM anon, authenticated;
    GRANT ALL ON TABLE public.admin_sessions TO service_role;
  END IF;
END $$;

-- 5. Admin & Governance Tables (Strictly internal / service_role)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'admin_roles') THEN
    REVOKE ALL ON TABLE public.admin_roles FROM anon;
    GRANT SELECT ON TABLE public.admin_roles TO authenticated;
    GRANT ALL ON TABLE public.admin_roles TO service_role;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'admin_users') THEN
    REVOKE ALL ON TABLE public.admin_users FROM anon, authenticated;
    GRANT ALL ON TABLE public.admin_users TO service_role;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'admin_audit_logs') THEN
    REVOKE ALL ON TABLE public.admin_audit_logs FROM anon;
    GRANT SELECT ON TABLE public.admin_audit_logs TO authenticated;
    GRANT ALL ON TABLE public.admin_audit_logs TO service_role;
  END IF;
END $$;

-- 6. Merchant / Seller Tables
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'sellers') THEN
    REVOKE ALL ON TABLE public.sellers FROM anon;
    GRANT SELECT ON TABLE public.sellers TO authenticated;
    GRANT ALL ON TABLE public.sellers TO service_role;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'seller_documents') THEN
    REVOKE ALL ON TABLE public.seller_documents FROM anon;
    GRANT SELECT, INSERT ON TABLE public.seller_documents TO authenticated;
    GRANT ALL ON TABLE public.seller_documents TO service_role;
  END IF;
END $$;

-- 7. Delivery, Fleet & Logistics Tables
DO $$
BEGIN
  -- DELIVERY_ZONES: Public can view active delivery zones; admin/merchant manage
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'delivery_zones') THEN
    GRANT SELECT ON TABLE public.delivery_zones TO anon, authenticated;
    GRANT ALL ON TABLE public.delivery_zones TO authenticated, service_role;
  END IF;

  -- DELIVERY_PARTNERS: Riders read/update own record via RLS; admin manage
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'delivery_partners') THEN
    REVOKE ALL ON TABLE public.delivery_partners FROM anon;
    GRANT SELECT, UPDATE ON TABLE public.delivery_partners TO authenticated;
    GRANT ALL ON TABLE public.delivery_partners TO service_role;
  END IF;

  -- RIDER_DOCUMENTS: Riders upload/view own KYC docs
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'rider_documents') THEN
    REVOKE ALL ON TABLE public.rider_documents FROM anon;
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.rider_documents TO authenticated;
    GRANT ALL ON TABLE public.rider_documents TO service_role;
  END IF;

  -- DELIVERY_OFFERS: Riders view assigned offers
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'delivery_offers') THEN
    REVOKE ALL ON TABLE public.delivery_offers FROM anon;
    GRANT SELECT ON TABLE public.delivery_offers TO authenticated;
    GRANT ALL ON TABLE public.delivery_offers TO service_role;
  END IF;

  -- DELIVERY_ASSIGNMENTS: Riders view & update assigned delivery orders
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'delivery_assignments') THEN
    REVOKE ALL ON TABLE public.delivery_assignments FROM anon;
    GRANT SELECT, UPDATE ON TABLE public.delivery_assignments TO authenticated;
    GRANT ALL ON TABLE public.delivery_assignments TO service_role;
  END IF;

  -- RIDER_LOCATION_HISTORY: Riders insert live GPS breadcrumbs
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'rider_location_history') THEN
    REVOKE ALL ON TABLE public.rider_location_history FROM anon;
    GRANT SELECT, INSERT ON TABLE public.rider_location_history TO authenticated;
    GRANT ALL ON TABLE public.rider_location_history TO service_role;
  END IF;

  -- RIDER_EARNINGS_LEDGER: Riders view earnings records
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'rider_earnings_ledger') THEN
    REVOKE ALL ON TABLE public.rider_earnings_ledger FROM anon;
    GRANT SELECT ON TABLE public.rider_earnings_ledger TO authenticated;
    GRANT ALL ON TABLE public.rider_earnings_ledger TO service_role;
  END IF;

  -- RIDER_PAYOUTS: Riders view payouts
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'rider_payouts') THEN
    REVOKE ALL ON TABLE public.rider_payouts FROM anon;
    GRANT SELECT ON TABLE public.rider_payouts TO authenticated;
    GRANT ALL ON TABLE public.rider_payouts TO service_role;
  END IF;

  -- RIDER_SUPPORT_TICKETS: Riders manage support requests
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'rider_support_tickets') THEN
    REVOKE ALL ON TABLE public.rider_support_tickets FROM anon;
    GRANT SELECT, INSERT, UPDATE ON TABLE public.rider_support_tickets TO authenticated;
    GRANT ALL ON TABLE public.rider_support_tickets TO service_role;
  END IF;

  -- RIDER_AUDIT_LOGS: Admins view audit log
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'rider_audit_logs') THEN
    REVOKE ALL ON TABLE public.rider_audit_logs FROM anon;
    GRANT SELECT ON TABLE public.rider_audit_logs TO authenticated;
    GRANT ALL ON TABLE public.rider_audit_logs TO service_role;
  END IF;
END $$;

-- 8. Sequences (Permit ID generation on INSERT for authenticated & service_role)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_class WHERE relkind = 'S' AND relname = 'cart_items_id_seq') THEN
    EXECUTE 'GRANT USAGE, SELECT ON SEQUENCE public.cart_items_id_seq TO anon;';
  END IF;
END $$;

-- 9. Stored Functions
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'assign_delivery_order') THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.assign_delivery_order(BIGINT, BIGINT, TEXT, TEXT) TO authenticated, service_role;';
  END IF;

  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'is_admin_user') THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.is_admin_user() TO authenticated, service_role;';
  END IF;

  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'get_auth_rider_id') THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.get_auth_rider_id() TO authenticated, service_role;';
  END IF;
END $$;
