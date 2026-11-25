-- Existing grants and RLS were inspected with scripts/security-preflight.sql.
-- This migration changes access rules and adds atomic checkout; it deletes no business records.
BEGIN;

REVOKE ALL ON public.site_access_credentials FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.site_access_credentials TO service_role;
REVOKE ALL ON public.email_otps, public.seller_otps, public.rider_otps,
  public.sellers, public.seller_documents, public.admin_users, public.admin_roles,
  public.admin_sessions, public.admin_audit_logs FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_otps, public.seller_otps, public.rider_otps,
  public.sellers, public.seller_documents, public.admin_users, public.admin_roles,
  public.admin_sessions, public.admin_audit_logs TO service_role;

REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, name, email, mobile, role, avatar_url, created_at, updated_at) ON public.profiles TO authenticated;
GRANT UPDATE (name, mobile, avatar_url, updated_at) ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id) WITH CHECK ((SELECT auth.uid()) = id);
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

REVOKE ALL ON public.cart_items FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cart_items TO authenticated, service_role;
DROP POLICY IF EXISTS "Users can view own cart" ON public.cart_items;
DROP POLICY IF EXISTS "Users can insert into own cart" ON public.cart_items;
DROP POLICY IF EXISTS "Users can update own cart" ON public.cart_items;
DROP POLICY IF EXISTS "Users can delete from own cart" ON public.cart_items;
CREATE POLICY "Users can view own cart" ON public.cart_items FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can insert into own cart" ON public.cart_items FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can update own cart" ON public.cart_items FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete from own cart" ON public.cart_items FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);

REVOKE ALL ON public.orders, public.order_items, public.payments, public.deliveries, public.order_tracking FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.orders, public.order_items, public.payments, public.deliveries, public.order_tracking TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders, public.order_items, public.payments, public.deliveries, public.order_tracking TO service_role;
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
DROP POLICY IF EXISTS "Users can create own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can update own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can view order tracking" ON public.order_tracking;
DROP POLICY IF EXISTS "Insert order tracking" ON public.order_tracking;
CREATE POLICY "Users can view order tracking" ON public.order_tracking FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = (SELECT auth.uid())));

-- Guests use the API's unguessable cart session, never unrestricted anonymous REST writes.
REVOKE ALL ON public.addresses, public.legacy_users FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.addresses TO authenticated, service_role;
DROP POLICY IF EXISTS "Users can view own addresses" ON public.addresses;
DROP POLICY IF EXISTS "Users can insert own addresses" ON public.addresses;
DROP POLICY IF EXISTS "Users can update own addresses" ON public.addresses;
DROP POLICY IF EXISTS "Users can delete own addresses" ON public.addresses;
CREATE POLICY "Users can view own addresses" ON public.addresses FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can insert own addresses" ON public.addresses FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can update own addresses" ON public.addresses FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users can delete own addresses" ON public.addresses FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);

-- Public catalog access is read-only. Inventory, role, payout and KYC writes belong to verified APIs.
REVOKE ALL ON public.shops, public.products, public.delivery_zones FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.shops, public.products, public.delivery_zones TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shops, public.products, public.delivery_zones TO service_role;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.delivery_partners,
  public.rider_documents, public.delivery_offers, public.delivery_assignments,
  public.rider_earnings_ledger, public.rider_payouts, public.rider_support_tickets,
  public.rider_location_history, public.rider_audit_logs FROM anon, authenticated;

DO $security$
DECLARE f record;
BEGIN
  FOR f IN SELECT p.oid::regprocedure AS signature FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.proname IN ('assign_delivery_order','handle_new_user','rls_auto_enable',
      'sync_addresses_sequence','sync_orders_sequence','auto_sync_sequence_after_insert','get_auth_rider_id','is_admin_user')
  LOOP
    EXECUTE format('ALTER FUNCTION %s SET search_path = public, pg_temp', f.signature);
    IF f.signature::text NOT LIKE '%is_admin_user(%' AND f.signature::text NOT LIKE '%get_auth_rider_id(%' THEN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', f.signature);
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', f.signature);
    END IF;
  END LOOP;
END;
$security$;

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shop_id bigint REFERENCES public.shops(id);
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS seller_id bigint REFERENCES public.sellers(id);
UPDATE public.orders o SET shop_id=s.id FROM public.shops s
WHERE o.shop_id IS NULL AND o.shop_name=s.name AND (SELECT count(*) FROM public.shops same_name WHERE same_name.name=s.name)=1;
UPDATE public.orders o SET seller_id=s.id FROM public.sellers s
WHERE o.seller_id IS NULL AND o.shop_id=s.shop_id AND (SELECT count(*) FROM public.sellers same_shop WHERE same_shop.shop_id=s.shop_id)=1;
CREATE INDEX IF NOT EXISTS orders_shop_id_idx ON public.orders(shop_id);

CREATE OR REPLACE FUNCTION public.place_customer_order(p_user_id uuid, p_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $checkout$
DECLARE
  v_order public.orders%ROWTYPE;
  v_product public.products%ROWTYPE;
  v_shop public.shops%ROWTYPE;
  v_item jsonb;
  v_items jsonb := '[]'::jsonb;
  v_address jsonb := p_payload->'deliveryAddress';
  v_qty integer;
  v_requested integer := 0;
  v_found integer := 0;
  v_shop_id bigint;
  v_subtotal integer := 0;
  v_fee integer;
  v_key text := p_payload->>'idempotencyKey';
  v_number text := 'MM-' || to_char(now(),'YYYY') || '-' || replace(gen_random_uuid()::text,'-','');
BEGIN
  IF p_user_id IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=p_user_id) THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF coalesce(p_payload->>'paymentMethod','cod') <> 'cod' THEN RAISE EXCEPTION 'Online payments are unavailable'; END IF;
  IF jsonb_typeof(p_payload->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(p_payload->'items') NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Invalid order items'; END IF;
  IF v_key IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::text || ':' || v_key,0));
    SELECT * INTO v_order FROM public.orders WHERE user_id=p_user_id AND idempotency_key=v_key;
    IF FOUND THEN
      SELECT coalesce(jsonb_agg(to_jsonb(i)),'[]'::jsonb) INTO v_items FROM public.order_items i WHERE i.order_id=v_order.id;
      RETURN jsonb_build_object('order',to_jsonb(v_order)||jsonb_build_object('items',v_items,'deliveryAddress',v_order.delivery_address_snapshot),'orderId',v_order.id,'orderNumber',v_order.order_number,'total',v_order.total,'replayed',true);
    END IF;
  END IF;
  IF jsonb_typeof(v_address) IS DISTINCT FROM 'object' OR coalesce(v_address->>'house','')='' OR coalesce(v_address->>'phone',v_address->>'receiver_phone','')='' THEN RAISE EXCEPTION 'A complete delivery address is required'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.delivery_zones z WHERE z.is_active AND z.pincode=v_address->>'pincode'
      AND lower(z.city)=lower(v_address->>'city') AND lower(z.state)=lower(v_address->>'state')) THEN RAISE EXCEPTION 'Delivery is unavailable at this address'; END IF;
  FOR v_item IN SELECT value FROM jsonb_array_elements(p_payload->'items') LOOP
    IF coalesce(v_item->>'productId',v_item->>'product_id','') !~ '^[0-9]+$' OR coalesce(v_item->>'qty',v_item->>'quantity','') !~ '^[0-9]+$' THEN RAISE EXCEPTION 'Invalid product or quantity'; END IF;
    v_qty := coalesce(v_item->>'qty',v_item->>'quantity')::integer;
    IF v_qty NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
  END LOOP;
  SELECT count(DISTINCT coalesce(value->>'productId',value->>'product_id')::bigint) INTO v_requested FROM jsonb_array_elements(p_payload->'items');
  -- Stable lock order and grouped quantities prevent overselling, including duplicate lines.
  FOR v_product IN SELECT * FROM public.products WHERE id IN
    (SELECT coalesce(value->>'productId',value->>'product_id')::bigint FROM jsonb_array_elements(p_payload->'items')) ORDER BY id FOR UPDATE LOOP
    v_found := v_found+1;
    SELECT sum(coalesce(value->>'qty',value->>'quantity')::integer) INTO v_qty FROM jsonb_array_elements(p_payload->'items') WHERE coalesce(value->>'productId',value->>'product_id')::bigint=v_product.id;
    IF v_qty > v_product.stock OR v_product.price < 0 THEN RAISE EXCEPTION 'Insufficient stock or invalid product price'; END IF;
    IF v_shop_id IS NOT NULL AND v_shop_id <> v_product.shop_id THEN RAISE EXCEPTION 'Place separate orders for each store'; END IF;
    v_shop_id := v_product.shop_id;
    v_subtotal := v_subtotal + v_product.price*v_qty;
    v_items := v_items || jsonb_build_array(jsonb_build_object('product_id',v_product.id,'product_name',v_product.name,'price',v_product.price,'mrp',coalesce(v_product.old_price,v_product.price),'quantity',v_qty,'total',v_product.price*v_qty,'img',v_product.image_url));
    UPDATE public.products SET stock=stock-v_qty WHERE id=v_product.id;
  END LOOP;
  IF v_found <> v_requested THEN RAISE EXCEPTION 'Product no longer exists'; END IF;
  SELECT * INTO STRICT v_shop FROM public.shops WHERE id=v_shop_id;
  IF NOT v_shop.is_open THEN RAISE EXCEPTION 'Store is closed'; END IF;
  v_fee := CASE WHEN v_subtotal >= 199 THEN 0 ELSE 40 END;
  INSERT INTO public.orders(order_number,user_id,shop_id,seller_id,shop_name,shop_address,shop_phone,shop_image,items_total,delivery_fee,packaging_fee,platform_fee,discount,taxes,total,payment_method,payment_status,order_status,delivery_status,delivery_address_snapshot,idempotency_key,delivery_option,scheduled_slot)
  VALUES(v_number,p_user_id,v_shop.id,(SELECT id FROM public.sellers WHERE shop_id=v_shop.id AND status='approved' ORDER BY id LIMIT 1),v_shop.name,v_shop.address,v_shop.phone,v_shop.image_url,v_subtotal,v_fee,0,6,0,0,v_subtotal+v_fee+6,'cod','pending','placed','pending',v_address,v_key,coalesce(p_payload->>'deliveryOption','instant'),p_payload->>'scheduledSlot') RETURNING * INTO v_order;
  FOR v_item IN SELECT value FROM jsonb_array_elements(v_items) LOOP
    INSERT INTO public.order_items(order_id,order_number,product_id,product_name,price,mrp,quantity,total,shop_name,img)
    VALUES(v_order.id,v_number,(v_item->>'product_id')::bigint,v_item->>'product_name',(v_item->>'price')::integer,(v_item->>'mrp')::integer,(v_item->>'quantity')::integer,(v_item->>'total')::integer,v_shop.name,v_item->>'img');
  END LOOP;
  INSERT INTO public.payments(order_id,order_number,payment_method,amount,status) VALUES(v_order.id,v_number,'cod',v_order.total,'pending');
  INSERT INTO public.deliveries(order_id,order_number,status) VALUES(v_order.id,v_number,'pending');
  INSERT INTO public.order_tracking(order_id,order_number,status,title,description) VALUES(v_order.id,v_number,'placed','Order Placed','Your order has been received by the store');
  DELETE FROM public.cart_items WHERE user_id=p_user_id;
  RETURN jsonb_build_object('order',to_jsonb(v_order)||jsonb_build_object('items',v_items,'deliveryAddress',v_address),'orderId',v_order.id,'orderNumber',v_number,'status','placed','total',v_order.total);
END;
$checkout$;
REVOKE ALL ON FUNCTION public.place_customer_order(uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.place_customer_order(uuid,jsonb) TO service_role;

INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
VALUES('seller-documents','seller-documents',false,10485760,ARRAY['image/jpeg','image/png','image/webp','application/pdf'])
ON CONFLICT(id) DO UPDATE SET public=false,file_size_limit=10485760,allowed_mime_types=EXCLUDED.allowed_mime_types;

ALTER TABLE public.delivery_assignments ADD COLUMN IF NOT EXISTS otp_attempts integer NOT NULL DEFAULT 0;
REVOKE SELECT ON public.delivery_assignments FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.delivery_assignments, public.delivery_partners,
  public.rider_earnings_ledger TO service_role;

CREATE OR REPLACE FUNCTION public.advance_rider_delivery(p_rider_id bigint,p_order_id bigint,p_status text,p_otp text DEFAULT '')
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $delivery$
DECLARE a public.delivery_assignments%ROWTYPE; r public.delivery_partners%ROWTYPE; o public.orders%ROWTYPE; v_amount integer;
BEGIN
  SELECT * INTO a FROM public.delivery_assignments WHERE order_id=p_order_id AND rider_id=p_rider_id FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('success',false,'error','Delivery is not assigned to you'); END IF;
  SELECT * INTO r FROM public.delivery_partners WHERE id=p_rider_id FOR UPDATE;
  IF r.status <> 'active' OR r.kyc_status <> 'approved' THEN RETURN jsonb_build_object('success',false,'error','Rider account is not approved'); END IF;
  IF a.status='DELIVERED' AND p_status='DELIVERED' THEN RETURN jsonb_build_object('success',true,'status','DELIVERED','earningCredited',0); END IF;
  IF NOT ((a.status IN ('ASSIGNED','ACCEPTED') AND p_status='ARRIVED_AT_PICKUP') OR
    (a.status='ARRIVED_AT_PICKUP' AND p_status='PICKED_UP') OR (a.status='PICKED_UP' AND p_status='OUT_FOR_DELIVERY') OR
    (a.status='OUT_FOR_DELIVERY' AND p_status='DELIVERED')) THEN RETURN jsonb_build_object('success',false,'error','Invalid delivery status transition'); END IF;
  IF p_status='DELIVERED' THEN
    IF a.otp_attempts >= 5 THEN RETURN jsonb_build_object('success',false,'error','Too many delivery OTP attempts. Contact support.'); END IF;
    IF coalesce(p_otp,'') !~ '^[0-9]{4}$' OR p_otp IS DISTINCT FROM a.delivery_otp THEN
      UPDATE public.delivery_assignments SET otp_attempts=otp_attempts+1 WHERE id=a.id;
      RETURN jsonb_build_object('success',false,'error','Incorrect customer delivery OTP');
    END IF;
    SELECT * INTO STRICT o FROM public.orders WHERE id=p_order_id FOR UPDATE;
    v_amount := greatest(45,round(40+o.total*0.05));
    UPDATE public.delivery_partners SET wallet_balance=coalesce(wallet_balance,0)+v_amount,total_earned=coalesce(total_earned,0)+v_amount,
      today_earned=coalesce(today_earned,0)+v_amount,completed_orders_count=coalesce(completed_orders_count,0)+1,
      active_orders_count=greatest(0,coalesce(active_orders_count,0)-1) WHERE id=p_rider_id RETURNING * INTO r;
    INSERT INTO public.rider_earnings_ledger(rider_id,order_id,type,amount,balance_after,description,reference_id)
      VALUES(p_rider_id,p_order_id,'delivery_fee',v_amount,r.wallet_balance,'Delivery completed',a.id::text);
    UPDATE public.orders SET order_status='delivered',delivery_status='delivered',payment_status=CASE WHEN payment_method='cod' THEN 'completed' ELSE payment_status END,updated_at=now() WHERE id=p_order_id;
  ELSE
    UPDATE public.orders SET delivery_status=lower(p_status),updated_at=now() WHERE id=p_order_id;
  END IF;
  UPDATE public.delivery_assignments SET status=p_status,updated_at=now(),delivered_at=CASE WHEN p_status='DELIVERED' THEN now() ELSE delivered_at END WHERE id=a.id;
  INSERT INTO public.order_tracking(order_id,order_number,status,title) SELECT id,order_number,lower(p_status),replace(p_status,'_',' ') FROM public.orders WHERE id=p_order_id;
  RETURN jsonb_build_object('success',true,'status',p_status,'earningCredited',coalesce(v_amount,0));
END;
$delivery$;
REVOKE ALL ON FUNCTION public.advance_rider_delivery(bigint,bigint,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.advance_rider_delivery(bigint,bigint,text,text) TO service_role;

-- Only the verified store API can adjust inventory; arithmetic happens under one row lock.
CREATE OR REPLACE FUNCTION public.adjust_seller_inventory(p_shop_id bigint,p_product_id bigint,p_delta integer DEFAULT 0,p_stock integer DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $inventory$
DECLARE p public.products%ROWTYPE; v_stock integer;
BEGIN
  SELECT * INTO p FROM public.products WHERE id=p_product_id AND shop_id=p_shop_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Product not found in your store'; END IF;
  v_stock := coalesce(p_stock,p.stock+p_delta);
  IF v_stock NOT BETWEEN 0 AND 1000000 THEN RAISE EXCEPTION 'Invalid stock quantity'; END IF;
  UPDATE public.products SET stock=v_stock WHERE id=p.id RETURNING * INTO p;
  RETURN to_jsonb(p);
END;
$inventory$;
REVOKE ALL ON FUNCTION public.adjust_seller_inventory(bigint,bigint,integer,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.adjust_seller_inventory(bigint,bigint,integer,integer) TO service_role;

DO $sequences$
DECLARE t text; seq text;
BEGIN
  FOREACH t IN ARRAY ARRAY['orders','order_items','payments','deliveries','order_tracking','sellers','seller_documents','admin_users','delivery_assignments','rider_earnings_ledger'] LOOP
    seq := pg_get_serial_sequence('public.'||t,'id');
    IF seq IS NOT NULL THEN EXECUTE format('GRANT USAGE,SELECT ON SEQUENCE %s TO service_role',seq); END IF;
  END LOOP;
  seq := pg_get_serial_sequence('public.cart_items','id');
  IF seq IS NOT NULL THEN EXECUTE format('GRANT USAGE,SELECT ON SEQUENCE %s TO authenticated,service_role',seq); END IF;
END;
$sequences$;


CREATE OR REPLACE FUNCTION public.issue_partner_otp(p_kind text,p_identifier text,p_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $issue$
DECLARE t text; c text; n integer;
BEGIN
  IF p_kind NOT IN ('seller','rider') OR p_hash !~ '^[a-f0-9]{64}$' OR length(p_identifier)>254 THEN RAISE EXCEPTION 'Invalid OTP request'; END IF;
  t := CASE p_kind WHEN 'seller' THEN 'seller_otps' ELSE 'rider_otps' END;
  c := CASE p_kind WHEN 'seller' THEN 'mobile' ELSE 'phone' END;
  EXECUTE format('INSERT INTO public.%I(%I,otp,expires_at,attempts,locked_until,last_requested_at) VALUES($1,$2,$3,0,0,now()) ON CONFLICT(%I) DO UPDATE SET otp=EXCLUDED.otp,expires_at=EXCLUDED.expires_at,attempts=0,locked_until=0,last_requested_at=now() WHERE coalesce(%I.locked_until,0)<$4 AND (%I.last_requested_at IS NULL OR %I.last_requested_at < now()-interval ''60 seconds'')',t,c,c,t,t,t)
    USING p_identifier,p_hash,(extract(epoch from now())*1000)::bigint+600000,(extract(epoch from now())*1000)::bigint;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n=1;
END;
$issue$;
CREATE OR REPLACE FUNCTION public.consume_partner_otp(p_kind text,p_identifier text,p_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $consume$
DECLARE t text; c text; r record; v_now bigint:=(extract(epoch from now())*1000)::bigint;
BEGIN
  IF p_kind NOT IN ('seller','rider') OR p_hash !~ '^[a-f0-9]{64}$' THEN RETURN false; END IF;
  t := CASE p_kind WHEN 'seller' THEN 'seller_otps' ELSE 'rider_otps' END;
  c := CASE p_kind WHEN 'seller' THEN 'mobile' ELSE 'phone' END;
  EXECUTE format('SELECT otp,expires_at,attempts,locked_until FROM public.%I WHERE %I=$1 FOR UPDATE',t,c) INTO r USING p_identifier;
  IF r.otp IS NULL OR r.expires_at < v_now OR coalesce(r.locked_until,0)>v_now OR coalesce(r.attempts,0)>=3 THEN RETURN false; END IF;
  IF r.otp IS DISTINCT FROM p_hash THEN
    EXECUTE format('UPDATE public.%I SET attempts=coalesce(attempts,0)+1,locked_until=CASE WHEN coalesce(attempts,0)+1>=3 THEN $2+900000 ELSE 0 END WHERE %I=$1',t,c) USING p_identifier,v_now;
    RETURN false;
  END IF;
  EXECUTE format('DELETE FROM public.%I WHERE %I=$1',t,c) USING p_identifier;
  RETURN true;
END;
$consume$;
REVOKE ALL ON FUNCTION public.issue_partner_otp(text,text,text),public.consume_partner_otp(text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.issue_partner_otp(text,text,text),public.consume_partner_otp(text,text,text) TO service_role;

NOTIFY pgrst, 'reload schema';
COMMIT;
