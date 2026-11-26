-- Review separately before production deployment. No rows or tables are removed.
BEGIN;

-- RLS does not protect TRUNCATE. Browser roles need only the existing row privileges.
DO $privileges$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['addresses','legacy_users','product_events','product_profit_metrics','product_ranking_scores','ranking_config','product_ranking_daily','product_ranking_overrides'] LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('REVOKE TRUNCATE ON TABLE public.%I FROM anon, authenticated', t);
    END IF;
  END LOOP;
END;
$privileges$;

-- Retain the existing assignment transaction and capacity policy; enforce eligibility.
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

  IF coalesce(v_order.order_status, '') NOT IN ('seller_accepted', 'accepted', 'confirmed', 'processing', 'preparing', 'ready', 'ready_for_pickup') THEN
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

  IF v_rider.status IS DISTINCT FROM 'active' OR v_rider.kyc_status IS DISTINCT FROM 'approved' THEN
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
REVOKE ALL ON FUNCTION public.assign_delivery_order(bigint,bigint,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.assign_delivery_order(bigint,bigint,text,text) TO service_role;
COMMIT;
