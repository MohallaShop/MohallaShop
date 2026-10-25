-- ============================================================================
-- MohallShop SEED DATA EXPORTED FROM SQLITE
-- Version: 20260913_seed_data
-- ============================================================================

-- Insert Legacy Users (3 rows)
INSERT INTO public.legacy_users (id, name, mobile, email)
VALUES
  (1, 'Bhanu Pratap Jonwar', '6263266817', 'bhanupratapjonwar@gmail.com'),
  (2, 'Amit Sharma', '9876543211', 'amit@example.com'),
  (3, 'Priya Verma', '9876543212', 'priya@example.com')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  mobile = EXCLUDED.mobile,
  email = EXCLUDED.email;

-- Insert Shops (4 rows)
INSERT INTO public.shops (id, name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng, is_open)
VALUES (1, 'Ramesh Kirana Store', 'Grocery', 'Grocery', '0.3 km · Civil Lines', '15–25 min', '₹99', 4.8, 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=250&fit=crop', 'Main Market, Civil Lines, Morena', '+91 98260 12345', 26.4947, 77.994, true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  image_url = EXCLUDED.image_url,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone;
INSERT INTO public.shops (id, name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng, is_open)
VALUES (2, 'Daily Needs Store', 'Grocery', 'Grocery', '0.5 km · Civil Lines', '20–30 min', '₹149', 4.9, 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=400&h=250&fit=crop', 'Main Market, Civil Lines, Morena', '+91 98260 12345', 26.4947, 77.994, true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  image_url = EXCLUDED.image_url,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone;
INSERT INTO public.shops (id, name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng, is_open)
VALUES (3, 'MedPlus Pharmacy', 'Pharmacy', 'Pharmacy', '0.7 km · Civil Lines', '15–20 min', '₹199', 4.9, 'https://images.unsplash.com/photo-1585435557343-3b092031a831?w=400&h=250&fit=crop', 'Main Market, Civil Lines, Morena', '+91 98260 12345', 26.4947, 77.994, true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  image_url = EXCLUDED.image_url,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone;
INSERT INTO public.shops (id, name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng, is_open)
VALUES (4, 'Gadget Hub', 'Electronics', 'Electronics', '1.0 km · Civil Lines', '25–35 min', '₹299', 4.6, 'https://images.unsplash.com/photo-1601598851547-4302969d5cfc?w=400&h=250&fit=crop', 'Main Market, Civil Lines, Morena', '+91 98260 12345', 26.4947, 77.994, true)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  image_url = EXCLUDED.image_url,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone;
SELECT setval('public.shops_id_seq', (SELECT MAX(id) FROM public.shops));

-- Insert Products (34 rows)
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (1, 1, 'Ramesh Kirana Store Essentials', 99, 129, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=400&fit=crop', 50, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (2, 2, 'Daily Needs Store Essentials', 99, 129, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=400&fit=crop', 50, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (3, 3, 'MedPlus Pharmacy Essentials', 99, 129, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=400&fit=crop', 50, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (4, 4, 'Gadget Hub Essentials', 99, 129, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=400&fit=crop', 50, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (11, 1, 'Amul Taaza Milk 500ml', 27, 30, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (12, 1, 'Harvest Gold Bread', 45, 50, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (13, 1, 'Parle-G Gold Biscuits', 20, 20, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (15, 1, 'Amul Taaza Milk 500ml', 27, 30, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (16, 1, 'Harvest Gold Bread', 45, 50, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (17, 1, 'Parle-G Gold Biscuits', 20, 20, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (18, 1, 'Amul Taaza Milk 500ml', 27, 30, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (19, 1, 'Harvest Gold Bread', 45, 50, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (20, 1, 'Parle-G Gold Biscuits', 20, 20, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (22, 1, 'Amul Taaza Milk 500ml', 27, 30, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (23, 1, 'Harvest Gold Bread', 45, 50, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (24, 1, 'Parle-G Gold Biscuits', 20, 20, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (25, 1, 'Amul Taaza Milk 500ml', 27, 30, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (26, 1, 'Harvest Gold Bread', 45, 50, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (27, 1, 'Parle-G Gold Biscuits', 20, 20, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (28, 1, 'Amul Taaza Milk 500ml', 27, 30, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (29, 1, 'Harvest Gold Bread', 45, 50, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (30, 1, 'Parle-G Gold Biscuits', 20, 20, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (32, 1, 'Amul Taaza Milk 500ml', 27, 30, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (33, 1, 'Harvest Gold Bread', 45, 50, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (34, 1, 'Parle-G Gold Biscuits', 20, 20, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (35, 1, 'Amul Taaza Milk 500ml', 27, 30, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (36, 1, 'Harvest Gold Bread', 45, 50, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (37, 1, 'Parle-G Gold Biscuits', 20, 20, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (38, 1, 'Amul Taaza Milk 500ml', 27, 30, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (39, 1, 'Harvest Gold Bread', 45, 50, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (40, 1, 'Parle-G Gold Biscuits', 20, 20, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (41, 1, 'Amul Taaza Milk 500ml', 27, 30, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (42, 1, 'Harvest Gold Bread', 45, 50, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (43, 1, 'Parle-G Gold Biscuits', 20, 20, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200', 999, 'General')
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;
SELECT setval('public.products_id_seq', (SELECT MAX(id) FROM public.products));

-- Insert Addresses (1 rows)
INSERT INTO public.addresses (id, legacy_user_id, name, phone, house, street, area, city, state, pincode, landmark, tag, is_default)
VALUES (8, 1, 'Bhanu Pratap Jonwar', '9876543210', 'Flat 402, Shivam Enclave', 'Station Road', 'Mahavirpura', 'Morena', 'Madhya Pradesh', '476001', 'Near Jain Temple', 'Home', true)
ON CONFLICT (id) DO NOTHING;
SELECT setval('public.addresses_id_seq', (SELECT MAX(id) FROM public.addresses));

-- Insert Orders (12 rows)
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  1, 'MM-2026-251098', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Civil Lines, Morena', '+91 98260 11223', '/images/1604719312566-8912e9227c6a.jpg',
  159, 40, 7, 6, 0, 0, 212,
  'cod', 'cod', 'cancelled', 'cancelled',
  '{"id":6,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:13:10"}'::jsonb, 'test-idem-1789225990288', '10–15 mins', 'instant', NULL,
  '2026-09-12 15:13:10'::timestamptz, '2026-09-12 15:13:10'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  2, 'MM-2026-643456', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Main Bazaar, Civil Lines, Morena', '+91 98260 12345', '/images/1587132137056-bfbf0166836e.jpg',
  64, 40, 7, 6, 0, 0, 117,
  'cod', 'cod', 'placed', 'pending',
  '{"id":6,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:13:10"}'::jsonb, 'idem-1789226229915-sqro7z1', '10–15 mins', 'instant', NULL,
  '2026-09-12 15:17:13'::timestamptz, '2026-09-12 15:17:13'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  3, 'MM-2026-338384', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Civil Lines, Morena', '+91 98260 11223', '/images/1604719312566-8912e9227c6a.jpg',
  159, 40, 7, 6, 0, 0, 212,
  'cod', 'cod', 'cancelled', 'cancelled',
  '{"id":7,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:20:44"}'::jsonb, 'test-idem-1789226444825', '10–15 mins', 'instant', NULL,
  '2026-09-12 15:20:44'::timestamptz, '2026-09-12 15:20:44'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  4, 'MM-2026-919785', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Civil Lines, Morena', '+91 98260 11223', '/images/1604719312566-8912e9227c6a.jpg',
  159, 40, 7, 6, 0, 0, 212,
  'cod', 'cod', 'cancelled', 'cancelled',
  '{"id":8,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:24:43"}'::jsonb, 'test-idem-1789226683730', '10–15 mins', 'instant', '',
  '2026-09-12 15:24:43'::timestamptz, '2026-09-12 15:24:43'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  5, 'MM-2026-564902', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Civil Lines, Morena', '+91 98260 11223', '/images/1604719312566-8912e9227c6a.jpg',
  159, 40, 7, 6, 0, 0, 212,
  'cod', 'cod', 'cancelled', 'cancelled',
  '{"id":8,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:24:43"}'::jsonb, 'test-idem-1789227677432', '10–15 mins', 'instant', '',
  '2026-09-12 15:41:17'::timestamptz, '2026-09-12 15:41:17'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  6, 'MM-2026-385591', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Main Bazaar, Civil Lines, Morena', '+91 98260 12345', '/images/1630563451961-ac2ff27616ab.jpg',
  120, 40, 7, 6, 0, 0, 173,
  'cod', 'cod', 'placed', 'pending',
  '{"id":8,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:24:43"}'::jsonb, 'idem-1789228001293-6c4iwee', 'Scheduled: Tomorrow (13 Sept) • 10:00 AM – 12:00 PM', 'schedule', 'Tomorrow (13 Sept) • 10:00 AM – 12:00 PM',
  '2026-09-12 15:46:43'::timestamptz, '2026-09-12 15:46:43'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  7, 'MM-2026-335726', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Civil Lines, Morena', '+91 98260 11223', '/images/1604719312566-8912e9227c6a.jpg',
  159, 40, 7, 6, 0, 0, 212,
  'cod', 'cod', 'cancelled', 'cancelled',
  '{"id":8,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:24:43"}'::jsonb, 'test-idem-1789228065006', '10–15 mins', 'instant', '',
  '2026-09-12 15:47:45'::timestamptz, '2026-09-12 15:47:45'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  8, 'MM-2026-825405', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Civil Lines, Morena', '+91 98260 11223', '/images/1604719312566-8912e9227c6a.jpg',
  159, 40, 7, 6, 0, 0, 212,
  'cod', 'cod', 'cancelled', 'cancelled',
  '{"id":8,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:24:43"}'::jsonb, 'test-idem-1789228337148', '10–15 mins', 'instant', '',
  '2026-09-12 15:52:17'::timestamptz, '2026-09-12 15:52:17'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  9, 'MM-2026-678966', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Civil Lines, Morena', '+91 98260 11223', '/images/1604719312566-8912e9227c6a.jpg',
  159, 40, 7, 6, 0, 0, 212,
  'cod', 'cod', 'cancelled', 'cancelled',
  '{"id":8,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:24:43"}'::jsonb, 'test-idem-1789229312006', '10–15 mins', 'instant', '',
  '2026-09-12 16:08:32'::timestamptz, '2026-09-12 16:08:32'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  10, 'MM-2026-868496', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Civil Lines, Morena', '+91 98260 11223', '/images/1604719312566-8912e9227c6a.jpg',
  159, 40, 7, 6, 0, 0, 212,
  'cod', 'cod', 'cancelled', 'cancelled',
  '{"id":8,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:24:43"}'::jsonb, 'test-idem-1789229593949', '10–15 mins', 'instant', '',
  '2026-09-12 16:13:13'::timestamptz, '2026-09-12 16:13:13'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  11, 'MM-2026-856217', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Civil Lines, Morena', '+91 98260 11223', '/images/1604719312566-8912e9227c6a.jpg',
  159, 40, 7, 6, 0, 0, 212,
  'cod', 'cod', 'cancelled', 'cancelled',
  '{"id":8,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:24:43"}'::jsonb, 'test-idem-1789229621035', '10–15 mins', 'instant', '',
  '2026-09-12 16:13:41'::timestamptz, '2026-09-12 16:13:41'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  12, 'MM-2026-755762', 1, 8, 'placed',
  'Ramesh Kirana Store', 'Civil Lines, Morena', '+91 98260 11223', '/images/1604719312566-8912e9227c6a.jpg',
  159, 40, 7, 6, 0, 0, 212,
  'cod', 'cod', 'cancelled', 'cancelled',
  '{"id":8,"user_id":1,"house":"Flat 402, Shivam Enclave","street":"Station Road","area":"Mahavirpura","city":"Morena","is_default":1,"name":"Bhanu Pratap Jonwar","phone":"9876543210","state":"Madhya Pradesh","pincode":"476001","landmark":"Near Jain Temple","tag":"Home","created_at":"2026-09-12 15:24:43"}'::jsonb, 'test-idem-1789230210056', '10–15 mins', 'instant', '',
  '2026-09-12 16:23:30'::timestamptz, '2026-09-12 16:23:30'::timestamptz
) ON CONFLICT (order_number) DO NOTHING;
SELECT setval('public.orders_id_seq', (SELECT MAX(id) FROM public.orders));

-- Insert Order Items (32 rows)
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (1, 1, 'MM-2026-251098', 11, 'Amul Taaza Milk 500ml', 27, 30, 3, 81, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (2, 1, 'MM-2026-251098', 12, 'Harvest Gold Bread', 45, 50, 1, 45, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (3, 1, 'MM-2026-251098', 13, 'Parle-G Gold Biscuits', 20, 20, 3, 60, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (4, 2, 'MM-2026-643456', 1, 'Banana (1 Dozen)', 64, 74, 1, 64, 'Ramesh Kirana Store', '/images/1587132137056-bfbf0166836e.jpg', '🍌')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (5, 3, 'MM-2026-338384', 15, 'Amul Taaza Milk 500ml', 27, 30, 3, 81, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (6, 3, 'MM-2026-338384', 16, 'Harvest Gold Bread', 45, 50, 1, 45, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (7, 3, 'MM-2026-338384', 17, 'Parle-G Gold Biscuits', 20, 20, 3, 60, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (8, 4, 'MM-2026-919785', 18, 'Amul Taaza Milk 500ml', 27, 30, 3, 81, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (9, 4, 'MM-2026-919785', 19, 'Harvest Gold Bread', 45, 50, 1, 45, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (10, 4, 'MM-2026-919785', 20, 'Parle-G Gold Biscuits', 20, 20, 3, 60, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (11, 5, 'MM-2026-564902', 22, 'Amul Taaza Milk 500ml', 27, 30, 3, 81, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (12, 5, 'MM-2026-564902', 23, 'Harvest Gold Bread', 45, 50, 1, 45, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (13, 5, 'MM-2026-564902', 24, 'Parle-G Gold Biscuits', 20, 20, 3, 60, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (14, 6, 'MM-2026-385591', 1, 'Red Apple 1kg', 120, 138, 1, 120, 'Ramesh Kirana Store', '/images/1630563451961-ac2ff27616ab.jpg', '🍎')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (15, 7, 'MM-2026-335726', 25, 'Amul Taaza Milk 500ml', 27, 30, 3, 81, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (16, 7, 'MM-2026-335726', 26, 'Harvest Gold Bread', 45, 50, 1, 45, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (17, 7, 'MM-2026-335726', 27, 'Parle-G Gold Biscuits', 20, 20, 3, 60, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (18, 8, 'MM-2026-825405', 28, 'Amul Taaza Milk 500ml', 27, 30, 3, 81, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (19, 8, 'MM-2026-825405', 29, 'Harvest Gold Bread', 45, 50, 1, 45, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (20, 8, 'MM-2026-825405', 30, 'Parle-G Gold Biscuits', 20, 20, 3, 60, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (21, 9, 'MM-2026-678966', 32, 'Amul Taaza Milk 500ml', 27, 30, 3, 81, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (22, 9, 'MM-2026-678966', 33, 'Harvest Gold Bread', 45, 50, 1, 45, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (23, 9, 'MM-2026-678966', 34, 'Parle-G Gold Biscuits', 20, 20, 3, 60, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (24, 10, 'MM-2026-868496', 35, 'Amul Taaza Milk 500ml', 27, 30, 3, 81, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (25, 10, 'MM-2026-868496', 36, 'Harvest Gold Bread', 45, 50, 1, 45, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (26, 10, 'MM-2026-868496', 37, 'Parle-G Gold Biscuits', 20, 20, 3, 60, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (27, 11, 'MM-2026-856217', 38, 'Amul Taaza Milk 500ml', 27, 30, 3, 81, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (28, 11, 'MM-2026-856217', 39, 'Harvest Gold Bread', 45, 50, 1, 45, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (29, 11, 'MM-2026-856217', 40, 'Parle-G Gold Biscuits', 20, 20, 3, 60, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (30, 12, 'MM-2026-755762', 41, 'Amul Taaza Milk 500ml', 27, 30, 3, 81, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (31, 12, 'MM-2026-755762', 42, 'Harvest Gold Bread', 45, 50, 1, 45, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (32, 12, 'MM-2026-755762', 43, 'Parle-G Gold Biscuits', 20, 20, 3, 60, 'Ramesh Kirana Store', '', '🛍️')
ON CONFLICT (id) DO NOTHING;
SELECT setval('public.order_items_id_seq', (SELECT MAX(id) FROM public.order_items));

-- Insert Payments (12 rows)
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (1, 1, 'MM-2026-251098', 'cod', 212, 'cod', NULL, '2026-09-12 15:13:10'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (2, 2, 'MM-2026-643456', 'cod', 117, 'cod', NULL, '2026-09-12 15:17:13'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (3, 3, 'MM-2026-338384', 'cod', 212, 'cod', NULL, '2026-09-12 15:20:44'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (4, 4, 'MM-2026-919785', 'cod', 212, 'cod', NULL, '2026-09-12 15:24:43'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (5, 5, 'MM-2026-564902', 'cod', 212, 'cod', NULL, '2026-09-12 15:41:17'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (6, 6, 'MM-2026-385591', 'cod', 173, 'cod', NULL, '2026-09-12 15:46:43'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (7, 7, 'MM-2026-335726', 'cod', 212, 'cod', NULL, '2026-09-12 15:47:45'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (8, 8, 'MM-2026-825405', 'cod', 212, 'cod', NULL, '2026-09-12 15:52:17'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (9, 9, 'MM-2026-678966', 'cod', 212, 'cod', NULL, '2026-09-12 16:08:32'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (10, 10, 'MM-2026-868496', 'cod', 212, 'cod', NULL, '2026-09-12 16:13:13'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (11, 11, 'MM-2026-856217', 'cod', 212, 'cod', NULL, '2026-09-12 16:13:41'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (12, 12, 'MM-2026-755762', 'cod', 212, 'cod', NULL, '2026-09-12 16:23:30'::timestamptz)
ON CONFLICT (id) DO NOTHING;
SELECT setval('public.payments_id_seq', (SELECT MAX(id) FROM public.payments));

-- Insert Deliveries (12 rows)
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (1, 1, 'MM-2026-251098', 'cancelled', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 15:13:10'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (2, 2, 'MM-2026-643456', 'pending', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 15:17:13'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (3, 3, 'MM-2026-338384', 'cancelled', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 15:20:44'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (4, 4, 'MM-2026-919785', 'cancelled', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 15:24:43'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (5, 5, 'MM-2026-564902', 'cancelled', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 15:41:17'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (6, 6, 'MM-2026-385591', 'pending', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 15:46:43'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (7, 7, 'MM-2026-335726', 'cancelled', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 15:47:45'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (8, 8, 'MM-2026-825405', 'cancelled', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 15:52:17'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (9, 9, 'MM-2026-678966', 'cancelled', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 16:08:32'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (10, 10, 'MM-2026-868496', 'cancelled', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 16:13:13'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (11, 11, 'MM-2026-856217', 'cancelled', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 16:13:41'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (12, 12, 'MM-2026-755762', 'cancelled', NULL, NULL, NULL, NULL, NULL, NULL, 26.4952, 77.9935, 26.499, 77.9985, '10–15 mins', '2026-09-12 16:23:30'::timestamptz)
ON CONFLICT (id) DO NOTHING;
SELECT setval('public.deliveries_id_seq', (SELECT MAX(id) FROM public.deliveries));

-- Insert Order Tracking (22 rows)
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (1, 1, 'MM-2026-251098', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 15:13:10'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (2, 1, 'MM-2026-251098', 'cancelled', 'Order Cancelled', 'Testing customer order cancellation', '2026-09-12 15:13:10'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (3, 2, 'MM-2026-643456', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 15:17:13'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (4, 3, 'MM-2026-338384', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 15:20:44'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (5, 3, 'MM-2026-338384', 'cancelled', 'Order Cancelled', 'Testing customer order cancellation', '2026-09-12 15:20:44'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (6, 4, 'MM-2026-919785', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 15:24:43'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (7, 4, 'MM-2026-919785', 'cancelled', 'Order Cancelled', 'Testing customer order cancellation', '2026-09-12 15:24:43'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (8, 5, 'MM-2026-564902', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 15:41:17'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (9, 5, 'MM-2026-564902', 'cancelled', 'Order Cancelled', 'Testing customer order cancellation', '2026-09-12 15:41:17'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (10, 6, 'MM-2026-385591', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 15:46:43'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (11, 7, 'MM-2026-335726', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 15:47:45'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (12, 7, 'MM-2026-335726', 'cancelled', 'Order Cancelled', 'Testing customer order cancellation', '2026-09-12 15:47:45'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (13, 8, 'MM-2026-825405', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 15:52:17'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (14, 8, 'MM-2026-825405', 'cancelled', 'Order Cancelled', 'Testing customer order cancellation', '2026-09-12 15:52:17'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (15, 9, 'MM-2026-678966', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 16:08:32'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (16, 9, 'MM-2026-678966', 'cancelled', 'Order Cancelled', 'Testing customer order cancellation', '2026-09-12 16:08:32'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (17, 10, 'MM-2026-868496', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 16:13:13'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (18, 10, 'MM-2026-868496', 'cancelled', 'Order Cancelled', 'Testing customer order cancellation', '2026-09-12 16:13:13'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (19, 11, 'MM-2026-856217', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 16:13:41'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (20, 11, 'MM-2026-856217', 'cancelled', 'Order Cancelled', 'Testing customer order cancellation', '2026-09-12 16:13:41'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (21, 12, 'MM-2026-755762', 'placed', 'Order Placed', 'Your order has been placed and received by the store', '2026-09-12 16:23:30'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (22, 12, 'MM-2026-755762', 'cancelled', 'Order Cancelled', 'Testing customer order cancellation', '2026-09-12 16:23:30'::timestamptz)
ON CONFLICT (id) DO NOTHING;
SELECT setval('public.order_tracking_id_seq', (SELECT MAX(id) FROM public.order_tracking));

-- Insert Cart Items (2 rows)
INSERT INTO public.cart_items (id, legacy_user_id, session_id, product_id, name, price, mrp, qty, shop, img, emoji, updated_at)
VALUES (44, 3, 'sess-21p3z9bbye', NULL, 'Mango 1kg', 110, 126, 1, 'Fresh Bazaar', '/images/1553279768-865429fa0078.jpg', '🥭', '2026-09-12 18:05:03'::timestamptz)
ON CONFLICT (id) DO NOTHING;
INSERT INTO public.cart_items (id, legacy_user_id, session_id, product_id, name, price, mrp, qty, shop, img, emoji, updated_at)
VALUES (45, 3, 'sess-21p3z9bbye', NULL, 'Aashirvaad Atta 5kg', 285, 328, 1, 'Daily Needs Store', '/images/1610725664285-7c57e6eeac3f.jpg', '🌾', '2026-09-12 18:05:23'::timestamptz)
ON CONFLICT (id) DO NOTHING;
SELECT setval('public.cart_items_id_seq', (SELECT MAX(id) FROM public.cart_items));

