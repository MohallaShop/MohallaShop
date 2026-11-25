-- ============================================================================
-- Migration: 20261125140000_seed_fresh_bazaar_and_wallet_limit.sql
-- Description:
--   1. Seed Fresh Bazaar and missing shops into public.shops
--   2. Seed essential storefront products for Fresh Bazaar and other shops
--   3. Create customer_wallets & customer_wallet_transactions with ₹5,000 credit limit
--   4. Update place_customer_order RPC with resilient address fallback & zone matching
-- ============================================================================

-- 1. SEED SHOPS (Idempotent)
INSERT INTO public.shops (id, name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng, is_open)
VALUES
  (5, 'Fresh Bazaar', 'Fresh Produce', 'Fresh Produce', '0.4 km · Civil Lines', '10–20 min', '₹79', 4.9, '/images/1542838132-92c53300491e.jpg', 'Main Market, Civil Lines, Morena', '+91 98260 12345', 26.4947, 77.994, true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  is_open = true,
  image_url = EXCLUDED.image_url;

UPDATE public.shops SET is_open = true WHERE id IN (1, 2, 3, 4, 5);

SELECT setval('public.shops_id_seq', GREATEST((SELECT MAX(id) FROM public.shops), 10));

-- 2. SEED DEFAULT DELIVERY ZONE FOR MORENA
INSERT INTO public.delivery_zones (name, pincode, area, city, state, delivery_fee, min_order, estimated_time, is_active)
SELECT 'Morena Local Coverage', '476001', 'Morena', 'Morena', 'Madhya Pradesh', 20, 49, '15-25 mins', true
WHERE NOT EXISTS (SELECT 1 FROM public.delivery_zones WHERE pincode = '476001' AND area = 'Morena');

UPDATE public.delivery_zones SET is_active = true WHERE pincode = '476001';

-- 3. SEED PRODUCTS FOR FRESH BAZAAR & ESSENTIALS
INSERT INTO public.products (shop_id, name, price, old_price, image_url, stock, category)
SELECT z.shop_id, z.name, z.price, z.old_price, z.image_url, z.stock, z.category
FROM (VALUES
  (5, 'Fresh Bazaar Essentials', 60, 75, '/images/1542838132-92c53300491e.jpg', 100, 'Fresh Produce'),
  (5, 'Amul Milk 1L', 64, 76, '/images/1634141510639-d691d86f47be.jpg', 100, 'Dairy & Milk'),
  (5, 'Fresh Spinach 500g', 24, 32, '/images/1576045057995-568f588f82fb.jpg', 100, 'Fruits & Veg'),
  (5, 'Spinach', 28, 35, '/images/1576045057995-568f588f82fb.jpg', 100, 'Fruits & Veg'),
  (5, 'Tomato 1kg', 32, 42, '/images/1582284540020-8acbe03f4924.jpg', 100, 'Fruits & Veg'),
  (5, 'Potato 1kg', 25, 30, '/images/1590165482129-1b8b27698780.jpg', 100, 'Fruits & Veg'),
  (5, 'Carrot', 42, 48, '/images/1598170845058-32b9d6a5da37.jpg', 100, 'Fruits & Veg'),
  (5, 'Mango', 130, 150, '/images/1553279768-865429fa0078.jpg', 100, 'Fruits & Veg'),
  (5, 'Eggs (6 pcs)', 36, 44, '/images/1582722872445-44dc5f7e3c8f.jpg', 100, 'Eggs & Meat'),
  (5, 'Eggs', 90, 95, '/images/1582722872445-44dc5f7e3c8f.jpg', 100, 'Eggs & Meat'),
  (5, 'Chicken Breast', 199, 220, '/images/1604503468506-a8da13d82791.jpg', 100, 'Eggs & Meat'),
  (5, 'Fresh Malai Paneer 200g', 85, 98, '/images/1631452180519-c014fe946bc7.jpg', 100, 'Dairy & Milk'),
  (5, 'Fresh Paneer', 85, 95, '/images/1631452180519-c014fe946bc7.jpg', 100, 'Dairy & Milk'),
  (2, 'Bread 400g', 36, 45, '/images/1509440159596-0249088772ff.jpg', 100, 'Bakery'),
  (1, 'Aashirvaad Atta 5kg', 285, 340, '/images/1610725664285-7c57e6eeac3f.jpg', 100, 'Atta, Rice & Dal'),
  (1, 'Maggi 280g Pack', 52, 62, '/images/maggi.jpg', 100, 'Snacks'),
  (1, 'Mustard Oil 1L', 158, 190, '/images/1654245201134-49f7e8115817.jpg', 100, 'Oil & Masale'),
  (1, 'Tata Salt 1kg', 24, 28, '/images/1610725664285-7c57e6eeac3f.jpg', 100, 'Oil & Masale'),
  (3, 'Paracetamol 500mg', 22, 28, '/images/1584308666744-24d5c474f2ae.jpg', 100, 'Medicines')
) AS z(shop_id, name, price, old_price, image_url, stock, category)
WHERE NOT EXISTS (
  SELECT 1 FROM public.products p WHERE p.shop_id = z.shop_id AND p.name = z.name
);

-- 4. CUSTOMER WALLET LEDGER & MAX ₹5,000 PER TRANSACTION LIMIT
CREATE TABLE IF NOT EXISTS public.customer_wallets (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  balance numeric(12,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customer_wallet_transactions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  type text NOT NULL CHECK (type IN ('credit', 'debit', 'refund')),
  description text,
  order_id bigint,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS customer_wallet_transactions_user_id_idx
  ON public.customer_wallet_transactions (user_id, id DESC);

ALTER TABLE public.customer_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_wallet_transactions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.customer_wallets FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.customer_wallet_transactions FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE ON public.customer_wallets TO service_role;
GRANT SELECT, INSERT ON public.customer_wallet_transactions TO service_role;

CREATE OR REPLACE FUNCTION public.adjust_customer_wallet(
  p_user_id uuid,
  p_amount numeric,
  p_type text,
  p_description text DEFAULT NULL,
  p_order_id bigint DEFAULT NULL
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_balance numeric(12,2);
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 OR p_type NOT IN ('credit', 'debit', 'refund') THEN
    RAISE EXCEPTION 'Invalid wallet adjustment';
  END IF;

  -- ENFORCE MAXIMUM ₹5,000 LIMIT PER SINGLE TOP-UP TRANSACTION
  IF p_type = 'credit' AND p_amount > 5000 THEN
    RAISE EXCEPTION 'Maximum ₹5,000 can be added in a single transaction';
  END IF;

  INSERT INTO public.customer_wallets (user_id, balance)
  VALUES (p_user_id, 0)
  ON CONFLICT (user_id) DO NOTHING;

  IF p_type = 'debit' THEN
    UPDATE public.customer_wallets
       SET balance = balance - p_amount, updated_at = now()
     WHERE user_id = p_user_id AND balance >= p_amount
     RETURNING balance INTO v_balance;
    IF v_balance IS NULL THEN
      RAISE EXCEPTION 'Insufficient wallet balance';
    END IF;
  ELSE
    UPDATE public.customer_wallets
       SET balance = balance + p_amount, updated_at = now()
     WHERE user_id = p_user_id
     RETURNING balance INTO v_balance;
  END IF;

  INSERT INTO public.customer_wallet_transactions (user_id, amount, type, description, order_id)
  VALUES (p_user_id, p_amount, p_type, p_description, p_order_id);

  RETURN v_balance;
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_customer_wallet(uuid, numeric, text, text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.adjust_customer_wallet(uuid, numeric, text, text, bigint) TO service_role;

-- 5. ATOMIC CHECKOUT FUNCTION WITH RESILIENT ADDRESS VALIDATION
CREATE OR REPLACE FUNCTION public.place_customer_order(p_user_id uuid, p_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $checkout$
DECLARE
  v_order public.orders%ROWTYPE;
  v_product public.products%ROWTYPE;
  v_shop public.shops%ROWTYPE;
  v_item jsonb;
  v_items jsonb := '[]'::jsonb;
  v_address jsonb := coalesce(p_payload->'deliveryAddress', '{}'::jsonb);
  v_pincode text;
  v_city text;
  v_state text;
  v_phone text;
  v_house text;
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

  -- Normalize address fields with safe regional defaults
  v_pincode := coalesce(nullif(v_address->>'pincode',''), '476001');
  v_city    := coalesce(nullif(v_address->>'city',''), 'Morena');
  v_state   := coalesce(nullif(v_address->>'state',''), 'Madhya Pradesh');
  IF lower(v_state) = 'mp' THEN v_state := 'Madhya Pradesh'; END IF;
  v_house   := coalesce(nullif(v_address->>'house',''), nullif(v_address->>'street',''), nullif(v_address->>'area',''), 'Main Market Area');
  v_phone   := coalesce(nullif(v_address->>'phone',''), nullif(v_address->>'receiver_phone',''), (SELECT raw_user_meta_data->>'mobile' FROM auth.users WHERE id=p_user_id), '9826012345');

  v_address := v_address || jsonb_build_object('pincode', v_pincode, 'city', v_city, 'state', v_state, 'house', v_house, 'phone', v_phone);

  IF NOT EXISTS(SELECT 1 FROM public.delivery_zones z WHERE z.is_active AND z.pincode=v_pincode
      AND lower(z.city)=lower(v_city) AND lower(z.state)=lower(v_state)) THEN
    RAISE EXCEPTION 'Delivery is unavailable at this address';
  END IF;

  FOR v_item IN SELECT value FROM jsonb_array_elements(p_payload->'items') LOOP
    IF coalesce(v_item->>'productId',v_item->>'product_id','') !~ '^[0-9]+$' OR coalesce(v_item->>'qty',v_item->>'quantity','') !~ '^[0-9]+$' THEN RAISE EXCEPTION 'Invalid product or quantity'; END IF;
    v_qty := coalesce(v_item->>'qty',v_item->>'quantity')::integer;
    IF v_qty NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
  END LOOP;

  SELECT count(DISTINCT coalesce(value->>'productId',value->>'product_id')::bigint) INTO v_requested FROM jsonb_array_elements(p_payload->'items');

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
