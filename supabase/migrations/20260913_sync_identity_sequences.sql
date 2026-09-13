-- ============================================================================
-- MOHALLAMART: SYNC IDENTITY SEQUENCES
-- File: supabase/migrations/20260913_sync_identity_sequences.sql
-- Description: Synchronizes PostgreSQL sequence counters to exceed highest
--              existing migrated IDs from SQLite.
-- ============================================================================

SELECT setval(pg_get_serial_sequence('public.shops', 'id'), COALESCE((SELECT MAX(id) FROM public.shops), 1));
SELECT setval(pg_get_serial_sequence('public.products', 'id'), COALESCE((SELECT MAX(id) FROM public.products), 1));
SELECT setval(pg_get_serial_sequence('public.addresses', 'id'), COALESCE((SELECT MAX(id) FROM public.addresses), 1));
SELECT setval(pg_get_serial_sequence('public.cart_items', 'id'), COALESCE((SELECT MAX(id) FROM public.cart_items), 1));
SELECT setval(pg_get_serial_sequence('public.orders', 'id'), COALESCE((SELECT MAX(id) FROM public.orders), 1));
SELECT setval(pg_get_serial_sequence('public.order_items', 'id'), COALESCE((SELECT MAX(id) FROM public.order_items), 1));
SELECT setval(pg_get_serial_sequence('public.payments', 'id'), COALESCE((SELECT MAX(id) FROM public.payments), 1));
SELECT setval(pg_get_serial_sequence('public.deliveries', 'id'), COALESCE((SELECT MAX(id) FROM public.deliveries), 1));
SELECT setval(pg_get_serial_sequence('public.order_tracking', 'id'), COALESCE((SELECT MAX(id) FROM public.order_tracking), 1));
