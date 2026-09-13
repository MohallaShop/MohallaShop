import { DatabaseSync } from "node:sqlite";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const db = new DatabaseSync(resolve("data/mohallamart.sqlite"));

function escapeSql(val) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number") return val;
  if (typeof val === "boolean") return val ? "true" : "false";
  return `'${String(val).replace(/'/g, "''")}'`;
}

let sql = `-- ============================================================================
-- MOHALLAMART SEED DATA EXPORTED FROM SQLITE
-- Version: 20260913_seed_data
-- ============================================================================

`;

// 1. SHOPS
const shops = db.prepare("SELECT * FROM shops ORDER BY id ASC").all();
if (shops.length > 0) {
  sql += `-- Insert Shops (${shops.length} rows)\n`;
  for (const s of shops) {
    sql += `INSERT INTO public.shops (id, name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng, is_open)
VALUES (${s.id}, ${escapeSql(s.name)}, ${escapeSql(s.category)}, ${escapeSql(s.tag)}, ${escapeSql(s.distance)}, ${escapeSql(s.delivery_time)}, ${escapeSql(s.minimum_order)}, ${s.rating}, ${escapeSql(s.image_url)}, ${escapeSql(s.address)}, ${escapeSql(s.phone)}, ${s.lat}, ${s.lng}, ${s.is_open ? "true" : "false"})
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  image_url = EXCLUDED.image_url,
  address = EXCLUDED.address,
  phone = EXCLUDED.phone;\n`;
  }
  sql += `SELECT setval('public.shops_id_seq', (SELECT MAX(id) FROM public.shops));\n\n`;
}

// 2. PRODUCTS
const products = db.prepare("SELECT * FROM products ORDER BY id ASC").all();
if (products.length > 0) {
  sql += `-- Insert Products (${products.length} rows)\n`;
  for (const p of products) {
    sql += `INSERT INTO public.products (id, shop_id, name, price, old_price, image_url, stock, category)
VALUES (${p.id}, ${p.shop_id}, ${escapeSql(p.name)}, ${p.price}, ${escapeSql(p.old_price)}, ${escapeSql(p.image_url)}, ${p.stock || 50}, ${escapeSql(p.category || "General")})
ON CONFLICT (id) DO UPDATE SET
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  stock = EXCLUDED.stock;\n`;
  }
  sql += `SELECT setval('public.products_id_seq', (SELECT MAX(id) FROM public.products));\n\n`;
}

// 3. ADDRESSES
const addresses = db.prepare("SELECT * FROM addresses ORDER BY id ASC").all();
if (addresses.length > 0) {
  sql += `-- Insert Addresses (${addresses.length} rows)\n`;
  for (const a of addresses) {
    sql += `INSERT INTO public.addresses (id, legacy_user_id, name, phone, house, street, area, city, state, pincode, landmark, tag, is_default)
VALUES (${a.id}, ${a.user_id}, ${escapeSql(a.name)}, ${escapeSql(a.phone)}, ${escapeSql(a.house)}, ${escapeSql(a.street)}, ${escapeSql(a.area)}, ${escapeSql(a.city)}, ${escapeSql(a.state)}, ${escapeSql(a.pincode)}, ${escapeSql(a.landmark)}, ${escapeSql(a.tag)}, ${a.is_default ? "true" : "false"})
ON CONFLICT (id) DO NOTHING;\n`;
  }
  sql += `SELECT setval('public.addresses_id_seq', (SELECT MAX(id) FROM public.addresses));\n\n`;
}

// 4. ORDERS
const orders = db.prepare("SELECT * FROM orders ORDER BY id ASC").all();
if (orders.length > 0) {
  sql += `-- Insert Orders (${orders.length} rows)\n`;
  for (const o of orders) {
    let snap = o.delivery_address_snapshot || "{}";
    try {
      JSON.parse(snap);
    } catch {
      snap = "{}";
    }
    sql += `INSERT INTO public.orders (
  id, order_number, legacy_user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
  items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes, total,
  payment_method, payment_status, order_status, delivery_status, delivery_address_snapshot,
  idempotency_key, estimated_delivery, delivery_option, scheduled_slot, created_at, updated_at
) VALUES (
  ${o.id}, ${escapeSql(o.order_number)}, ${o.user_id}, ${o.address_id || "NULL"}, ${escapeSql(o.status || "placed")},
  ${escapeSql(o.shop_name)}, ${escapeSql(o.shop_address)}, ${escapeSql(o.shop_phone)}, ${escapeSql(o.shop_image)},
  ${o.items_total || 0}, ${o.delivery_fee || 0}, ${o.packaging_fee || 0}, ${o.platform_fee || 5}, ${o.discount || 0}, ${o.taxes || 0}, ${o.total || 0},
  ${escapeSql(o.payment_method || "cod")}, ${escapeSql(o.payment_status || "pending")}, ${escapeSql(o.order_status || "placed")}, ${escapeSql(o.delivery_status || "pending")},
  ${escapeSql(snap)}::jsonb, ${escapeSql(o.idempotency_key)}, ${escapeSql(o.estimated_delivery)}, ${escapeSql(o.delivery_option || "instant")}, ${escapeSql(o.scheduled_slot)},
  ${escapeSql(o.created_at || new Date().toISOString())}::timestamptz, ${escapeSql(o.updated_at || new Date().toISOString())}::timestamptz
) ON CONFLICT (order_number) DO NOTHING;\n`;
  }
  sql += `SELECT setval('public.orders_id_seq', (SELECT MAX(id) FROM public.orders));\n\n`;
}

// 5. ORDER_ITEMS
const orderItems = db.prepare("SELECT * FROM order_items ORDER BY id ASC").all();
if (orderItems.length > 0) {
  sql += `-- Insert Order Items (${orderItems.length} rows)\n`;
  for (const oi of orderItems) {
    sql += `INSERT INTO public.order_items (id, order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
VALUES (${oi.id}, ${oi.order_id}, ${escapeSql(oi.order_number)}, ${oi.product_id || "NULL"}, ${escapeSql(oi.product_name)}, ${oi.price}, ${escapeSql(oi.mrp)}, ${oi.quantity}, ${oi.total}, ${escapeSql(oi.shop_name)}, ${escapeSql(oi.img)}, ${escapeSql(oi.emoji)})
ON CONFLICT (id) DO NOTHING;\n`;
  }
  sql += `SELECT setval('public.order_items_id_seq', (SELECT MAX(id) FROM public.order_items));\n\n`;
}

// 6. PAYMENTS
const payments = db.prepare("SELECT * FROM payments ORDER BY id ASC").all();
if (payments.length > 0) {
  sql += `-- Insert Payments (${payments.length} rows)\n`;
  for (const py of payments) {
    sql += `INSERT INTO public.payments (id, order_id, order_number, payment_method, amount, status, transaction_id, created_at)
VALUES (${py.id}, ${py.order_id}, ${escapeSql(py.order_number)}, ${escapeSql(py.payment_method)}, ${py.amount}, ${escapeSql(py.status)}, ${escapeSql(py.transaction_id)}, ${escapeSql(py.created_at || new Date().toISOString())}::timestamptz)
ON CONFLICT (id) DO NOTHING;\n`;
  }
  sql += `SELECT setval('public.payments_id_seq', (SELECT MAX(id) FROM public.payments));\n\n`;
}

// 7. DELIVERIES
const deliveries = db.prepare("SELECT * FROM deliveries ORDER BY id ASC").all();
if (deliveries.length > 0) {
  sql += `-- Insert Deliveries (${deliveries.length} rows)\n`;
  for (const d of deliveries) {
    sql += `INSERT INTO public.deliveries (id, order_id, order_number, status, rider_name, rider_phone, rider_vehicle, rider_vehicle_no, rider_lat, rider_lng, shop_lat, shop_lng, customer_lat, customer_lng, estimated_time, created_at)
VALUES (${d.id}, ${d.order_id}, ${escapeSql(d.order_number)}, ${escapeSql(d.status)}, ${escapeSql(d.rider_name)}, ${escapeSql(d.rider_phone)}, ${escapeSql(d.rider_vehicle)}, ${escapeSql(d.rider_vehicle_no)}, ${escapeSql(d.rider_lat)}, ${escapeSql(d.rider_lng)}, ${d.shop_lat || 26.4952}, ${d.shop_lng || 77.9940}, ${d.customer_lat || 26.4990}, ${d.customer_lng || 77.9985}, ${escapeSql(d.estimated_time)}, ${escapeSql(d.created_at || new Date().toISOString())}::timestamptz)
ON CONFLICT (id) DO NOTHING;\n`;
  }
  sql += `SELECT setval('public.deliveries_id_seq', (SELECT MAX(id) FROM public.deliveries));\n\n`;
}

// 8. ORDER_TRACKING
const tracking = db.prepare("SELECT * FROM order_tracking ORDER BY id ASC").all();
if (tracking.length > 0) {
  sql += `-- Insert Order Tracking (${tracking.length} rows)\n`;
  for (const t of tracking) {
    sql += `INSERT INTO public.order_tracking (id, order_id, order_number, status, title, description, timestamp)
VALUES (${t.id}, ${t.order_id}, ${escapeSql(t.order_number)}, ${escapeSql(t.status)}, ${escapeSql(t.title)}, ${escapeSql(t.description)}, ${escapeSql(t.timestamp || new Date().toISOString())}::timestamptz)
ON CONFLICT (id) DO NOTHING;\n`;
  }
  sql += `SELECT setval('public.order_tracking_id_seq', (SELECT MAX(id) FROM public.order_tracking));\n\n`;
}

// 9. CART_ITEMS
const cartItems = db.prepare("SELECT * FROM cart_items ORDER BY id ASC").all();
if (cartItems.length > 0) {
  sql += `-- Insert Cart Items (${cartItems.length} rows)\n`;
  for (const c of cartItems) {
    sql += `INSERT INTO public.cart_items (id, legacy_user_id, session_id, product_id, name, price, mrp, qty, shop, img, emoji, updated_at)
VALUES (${c.id}, ${c.user_id}, ${escapeSql(c.session_id)}, ${c.product_id || "NULL"}, ${escapeSql(c.name)}, ${c.price}, ${escapeSql(c.mrp)}, ${c.qty}, ${escapeSql(c.shop)}, ${escapeSql(c.img)}, ${escapeSql(c.emoji)}, ${escapeSql(c.updated_at || new Date().toISOString())}::timestamptz)
ON CONFLICT (id) DO NOTHING;\n`;
  }
  sql += `SELECT setval('public.cart_items_id_seq', (SELECT MAX(id) FROM public.cart_items));\n\n`;
}

const outputPath = resolve("supabase/migrations/20260913_seed_data.sql");
writeFileSync(outputPath, sql, "utf-8");
console.log("Seed SQL file generated successfully at:", outputPath);
