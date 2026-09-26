-- ============================================================================
-- MOHALLAMART: AUTO-SYNC IDENTITY SEQUENCES ON INSERT
-- Description: Ensures PostgreSQL sequences are always synchronized with MAX(id)
--              whenever rows are inserted, preventing duplicate key violations
--              on "addresses_pkey", "orders_pkey", etc.
-- ============================================================================

-- 1. Ensure all current sequences are synchronized to current max IDs
SELECT setval(pg_get_serial_sequence('public.shops', 'id'), COALESCE((SELECT MAX(id) FROM public.shops), 1));
SELECT setval(pg_get_serial_sequence('public.products', 'id'), COALESCE((SELECT MAX(id) FROM public.products), 1));
SELECT setval(pg_get_serial_sequence('public.addresses', 'id'), COALESCE((SELECT MAX(id) FROM public.addresses), 1));
SELECT setval(pg_get_serial_sequence('public.cart_items', 'id'), COALESCE((SELECT MAX(id) FROM public.cart_items), 1));
SELECT setval(pg_get_serial_sequence('public.orders', 'id'), COALESCE((SELECT MAX(id) FROM public.orders), 1));
SELECT setval(pg_get_serial_sequence('public.order_items', 'id'), COALESCE((SELECT MAX(id) FROM public.order_items), 1));
SELECT setval(pg_get_serial_sequence('public.payments', 'id'), COALESCE((SELECT MAX(id) FROM public.payments), 1));
SELECT setval(pg_get_serial_sequence('public.deliveries', 'id'), COALESCE((SELECT MAX(id) FROM public.deliveries), 1));
SELECT setval(pg_get_serial_sequence('public.order_tracking', 'id'), COALESCE((SELECT MAX(id) FROM public.order_tracking), 1));

-- 2. Trigger function to auto-update sequence if an explicit ID was inserted
CREATE OR REPLACE FUNCTION public.auto_sync_sequence_after_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_seq text;
BEGIN
  v_seq := pg_get_serial_sequence(TG_RELID::regclass::text, 'id');
  IF v_seq IS NOT NULL AND NEW.id IS NOT NULL THEN
    PERFORM setval(v_seq, GREATEST(NEW.id, (SELECT COALESCE(MAX(id), 1) FROM public.addresses)));
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Dedicated address sequence sync trigger
CREATE OR REPLACE FUNCTION public.sync_addresses_sequence()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.id IS NOT NULL THEN
    PERFORM setval('public.addresses_id_seq', GREATEST(NEW.id, (SELECT COALESCE(MAX(id), 1) FROM public.addresses)));
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_addresses_seq ON public.addresses;
CREATE TRIGGER trg_sync_addresses_seq
  AFTER INSERT ON public.addresses
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_addresses_sequence();

-- 4. Dedicated orders sequence sync trigger
CREATE OR REPLACE FUNCTION public.sync_orders_sequence()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.id IS NOT NULL THEN
    PERFORM setval('public.orders_id_seq', GREATEST(NEW.id, (SELECT COALESCE(MAX(id), 1) FROM public.orders)));
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_orders_seq ON public.orders;
CREATE TRIGGER trg_sync_orders_seq
  AFTER INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_orders_sequence();
