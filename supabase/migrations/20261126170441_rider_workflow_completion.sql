BEGIN;
-- These fields already exist in the rider application; retain submitted KYC instead of discarding it.
ALTER TABLE public.delivery_partners
  ADD COLUMN IF NOT EXISTS father_name text,
  ADD COLUMN IF NOT EXISTS dob date,
  ADD COLUMN IF NOT EXISTS gender text,
  ADD COLUMN IF NOT EXISTS blood_group text,
  ADD COLUMN IF NOT EXISTS emergency_contact_name text,
  ADD COLUMN IF NOT EXISTS emergency_contact_relation text,
  ADD COLUMN IF NOT EXISTS emergency_contact_phone text,
  ADD COLUMN IF NOT EXISTS current_address text,
  ADD COLUMN IF NOT EXISTS pan_number text,
  ADD COLUMN IF NOT EXISTS pan_card_url text,
  ADD COLUMN IF NOT EXISTS tshirt_size text,
  ADD COLUMN IF NOT EXISTS bag_type text;

CREATE OR REPLACE FUNCTION public.request_rider_payout(p_rider_id bigint, p_amount integer, p_key text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $$
DECLARE r public.delivery_partners%ROWTYPE; p public.rider_payouts%ROWTYPE; v_number text;
BEGIN
  IF p_amount IS NULL OR p_amount < 10 OR p_key IS NULL OR length(p_key) NOT BETWEEN 16 AND 100 THEN
    RETURN jsonb_build_object('success',false,'error','Invalid payout amount or request key');
  END IF;
  SELECT * INTO r FROM public.delivery_partners WHERE id=p_rider_id FOR UPDATE;
  IF NOT FOUND OR r.status <> 'active' OR r.kyc_status <> 'approved' THEN
    RETURN jsonb_build_object('success',false,'error','Approved rider account required');
  END IF;
  v_number := 'PAY-' || p_rider_id || '-' || md5(p_key);
  SELECT * INTO p FROM public.rider_payouts WHERE payout_number=v_number;
  IF FOUND THEN
    IF p.amount <> p_amount THEN RETURN jsonb_build_object('success',false,'error','Request key already used'); END IF;
    RETURN jsonb_build_object('success',true,'payoutNumber',v_number,'remainingBalance',r.wallet_balance);
  END IF;
  IF p_amount > coalesce(r.wallet_balance,0) THEN RETURN jsonb_build_object('success',false,'error','Insufficient wallet balance'); END IF;
  IF nullif(r.upi_id,'') IS NULL AND (nullif(r.bank_account_number,'') IS NULL OR nullif(r.bank_ifsc_code,'') IS NULL) THEN
    RETURN jsonb_build_object('success',false,'error','Add verified payout details first');
  END IF;
  INSERT INTO public.rider_payouts(payout_number,rider_id,amount,method,status,account_details_snapshot)
    VALUES(v_number,p_rider_id,p_amount,CASE WHEN nullif(r.upi_id,'') IS NOT NULL THEN 'upi' ELSE 'bank_transfer' END,'pending',
      jsonb_build_object('upi_id',r.upi_id,'bank_account_number',r.bank_account_number,'bank_ifsc_code',r.bank_ifsc_code)::text);
  UPDATE public.delivery_partners SET wallet_balance=wallet_balance-p_amount,updated_at=now() WHERE id=p_rider_id RETURNING * INTO r;
  INSERT INTO public.rider_earnings_ledger(rider_id,type,amount,balance_after,description,reference_id)
    VALUES(p_rider_id,'payout',-p_amount,r.wallet_balance,'Payout requested; awaiting processing',v_number);
  RETURN jsonb_build_object('success',true,'payoutNumber',v_number,'remainingBalance',r.wallet_balance,'message','Payout request saved for review');
END;
$$;
REVOKE ALL ON FUNCTION public.request_rider_payout(bigint,integer,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.request_rider_payout(bigint,integer,text) TO service_role;

CREATE OR REPLACE FUNCTION public.fail_rider_delivery(p_rider_id bigint,p_order_id bigint,p_reason text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $$
DECLARE a public.delivery_assignments%ROWTYPE;
BEGIN
  IF length(trim(coalesce(p_reason,''))) NOT BETWEEN 5 AND 1000 THEN RETURN jsonb_build_object('success',false,'error','Describe the delivery issue'); END IF;
  SELECT * INTO a FROM public.delivery_assignments WHERE order_id=p_order_id AND rider_id=p_rider_id FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('success',false,'error','Delivery is not assigned to you'); END IF;
  IF a.status='FAILED' THEN RETURN jsonb_build_object('success',true); END IF;
  IF a.status NOT IN ('ASSIGNED','ACCEPTED','ARRIVED_AT_PICKUP','PICKED_UP','OUT_FOR_DELIVERY') THEN
    RETURN jsonb_build_object('success',false,'error','Delivery is already closed');
  END IF;
  UPDATE public.delivery_assignments SET status='FAILED',failed_reason=trim(p_reason),updated_at=now() WHERE id=a.id;
  UPDATE public.delivery_partners SET active_orders_count=greatest(0,active_orders_count-1) WHERE id=p_rider_id;
  UPDATE public.orders SET delivery_status='failed',updated_at=now() WHERE id=p_order_id;
  INSERT INTO public.order_tracking(order_id,order_number,status,title)
    SELECT id,order_number,'failed','Delivery issue reported; support review required' FROM public.orders WHERE id=p_order_id;
  INSERT INTO public.rider_support_tickets(ticket_number,rider_id,order_id,category,subject,description,status,priority)
    VALUES('FAIL-'||a.id,p_rider_id,p_order_id,'order_issue','Delivery failed',trim(p_reason),'open','high');
  RETURN jsonb_build_object('success',true,'message','Delivery issue saved for support review');
END;
$$;
REVOKE ALL ON FUNCTION public.fail_rider_delivery(bigint,bigint,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.fail_rider_delivery(bigint,bigint,text) TO service_role;
COMMIT;
