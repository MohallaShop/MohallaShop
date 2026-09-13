import { DatabaseSync } from "node:sqlite";
import { resolve } from "node:path";
import { copyFileSync, existsSync } from "node:fs";
import { supabaseAdmin, isServiceRoleConfigured } from "./supabase.mjs";

const dbPath = resolve("data/mohallamart.sqlite");
const backupPath = resolve("data/mohallamart.sqlite.backup");

// 1. Ensure SQLite Safety Backup Exists
if (!existsSync(backupPath)) {
  copyFileSync(dbPath, backupPath);
  console.log("✓ Safety backup created: data/mohallamart.sqlite.backup");
} else {
  console.log("✓ Existing safety backup verified: data/mohallamart.sqlite.backup");
}

console.log("\n========================================================");
console.log("MOHALLAMART: SQLITE TO SUPABASE POSTGRESQL MIGRATION");
console.log("========================================================\n");

// 2. Enforce Privileged Service-Role Key for Migration
if (!isServiceRoleConfigured || !supabaseAdmin) {
  console.error("❌ MIGRATION BLOCKED: SUPABASE_SERVICE_ROLE_KEY is required for administrative migration!\n");
  console.error("EXPLANATION:");
  console.error("  The migration runner cannot use VITE_SUPABASE_PUBLISHABLE_KEY because");
  console.error("  anonymous clients are restricted by PostgreSQL Row Level Security (RLS).");
  console.error("  A privileged server-side client using SUPABASE_SERVICE_ROLE_KEY is required\n");
  console.log("========================================================");
  console.log("WHERE TO GET YOUR SUPABASE SERVICE ROLE KEY:");
  console.log("========================================================");
  console.log("1. Open your browser to your Supabase Project API Settings:");
  console.log("   👉 https://supabase.com/dashboard/project/egljvstltzqjqiwythaz/settings/api");
  console.log("2. Under 'Project API keys', find the key labeled 'service_role' (secret).");
  console.log("3. Click 'Reveal' and copy the secret key.");
  console.log("4. Open your .env.local file: .env.local");
  console.log("5. Add the following lines:\n");
  console.log("   SUPABASE_URL=https://egljvstltzqjqiwythaz.supabase.co");
  console.log("   SUPABASE_SERVICE_ROLE_KEY=<PASTE_YOUR_SERVICE_ROLE_KEY_HERE>\n");
  console.log("6. Then run this script again:");
  console.log("   node server/migrate_sqlite_to_supabase.mjs\n");
  process.exit(1);
}

const db = new DatabaseSync(dbPath);

async function runMigration() {
  // Test connection to Supabase
  const testCheck = await supabaseAdmin.from("shops").select("id").limit(1);
  if (testCheck.error && testCheck.error.code === "PGRST205") {
    console.error("❌ Supabase tables are not yet created in your PostgreSQL database!");
    console.log("\nPLEASE RUN THIS ONE-TIME STEP IN YOUR SUPABASE DASHBOARD:");
    console.log("1. Go to: https://supabase.com/dashboard/project/egljvstltzqjqiwythaz/sql");
    console.log("2. Open the SQL Editor");
    console.log("3. Paste and run the file: supabase/migrations/20260913_initial_mohallamart_schema.sql");
    console.log("4. Then run: node server/migrate_sqlite_to_supabase.mjs\n");
    return false;
  }

  const results = {};

  // Helper for batch upsert (Idempotent & Restartable)
  async function migrateTable(tableName, query, transform = (row) => row, conflictCol = "id") {
    const sqliteRows = db.prepare(query).all();
    const count = sqliteRows.length;
    let migratedCount = 0;
    let errorMsg = null;

    if (count > 0) {
      const payload = sqliteRows.map(transform);
      // Batch in chunks of 50
      for (let i = 0; i < payload.length; i += 50) {
        const chunk = payload.slice(i, i + 50);
        const { error } = await supabaseAdmin.from(tableName).upsert(chunk, { onConflict: conflictCol });
        if (error) {
          errorMsg = error.message;
          console.error(`❌ Error migrating ${tableName}:`, error.message);
          break;
        } else {
          migratedCount += chunk.length;
        }
      }
    }

    // Verify row count in Supabase
    const { count: sbCount } = await supabaseAdmin
      .from(tableName)
      .select("*", { count: "exact", head: true });

    results[tableName] = {
      sqlite: count,
      supabase: sbCount ?? migratedCount,
      status: errorMsg ? `FAIL (${errorMsg})` : "PASS",
    };
  }

  // 0. Migrate LEGACY_USERS (Historical SQLite Users)
  console.log("Migrating legacy_users (historical SQLite users)...");
  await migrateTable("legacy_users", "SELECT * FROM users ORDER BY id ASC", (u) => ({
    id: u.id,
    name: u.name,
    mobile: u.mobile,
    email: u.email,
    created_at: u.created_at || new Date().toISOString(),
  }));

  // 1. Migrate SHOPS
  console.log("Migrating shops...");
  await migrateTable("shops", "SELECT * FROM shops ORDER BY id ASC", (s) => ({
    id: s.id,
    name: s.name,
    category: s.category,
    tag: s.tag,
    distance: s.distance,
    delivery_time: s.delivery_time,
    minimum_order: s.minimum_order,
    rating: s.rating,
    image_url: s.image_url,
    address: s.address,
    phone: s.phone,
    lat: s.lat,
    lng: s.lng,
    is_open: !!s.is_open,
  }));

  // 2. Migrate PRODUCTS (Depends on SHOPS)
  console.log("Migrating products...");
  await migrateTable("products", "SELECT * FROM products ORDER BY id ASC", (p) => ({
    id: p.id,
    shop_id: p.shop_id,
    name: p.name,
    price: p.price,
    old_price: p.old_price,
    image_url: p.image_url,
    stock: p.stock ?? 50,
    category: p.category || "General",
  }));

  // 3. Migrate ADDRESSES (Depends on LEGACY_USERS)
  console.log("Migrating addresses...");
  await migrateTable("addresses", "SELECT * FROM addresses ORDER BY id ASC", (a) => ({
    id: a.id,
    legacy_user_id: a.user_id,
    user_id: null,
    name: a.name,
    phone: a.phone,
    house: a.house,
    street: a.street,
    area: a.area,
    city: a.city,
    state: a.state || "Madhya Pradesh",
    pincode: a.pincode || "476001",
    landmark: a.landmark,
    tag: a.tag || "Home",
    is_default: !!a.is_default,
    created_at: a.created_at || new Date().toISOString(),
  }));

  // 4. Migrate ORDERS (Depends on LEGACY_USERS & ADDRESSES)
  // Deterministic Idempotency Key Handling: prevents "orders_idempotency_key_key" duplicates
  console.log("Migrating orders...");
  const seenIdempotencyKeys = new Set();

  await migrateTable("orders", "SELECT * FROM orders ORDER BY id ASC", (o) => {
    let snap = {};
    try {
      snap = JSON.parse(o.delivery_address_snapshot || "{}");
    } catch {}

    let rawKey = o.idempotency_key ? String(o.idempotency_key).trim() : null;
    let safeKey = rawKey;
    if (rawKey) {
      if (seenIdempotencyKeys.has(rawKey)) {
        safeKey = `${rawKey}_order_${o.id}`;
      } else {
        seenIdempotencyKeys.add(rawKey);
      }
    }

    return {
      id: o.id,
      order_number: o.order_number,
      legacy_user_id: o.user_id,
      user_id: null,
      address_id: o.address_id,
      status: o.status || "placed",
      shop_name: o.shop_name,
      shop_address: o.shop_address,
      shop_phone: o.shop_phone,
      shop_image: o.shop_image,
      items_total: o.items_total || 0,
      delivery_fee: o.delivery_fee || 0,
      packaging_fee: o.packaging_fee || 0,
      platform_fee: o.platform_fee || 5,
      discount: o.discount || 0,
      taxes: o.taxes || 0,
      total: o.total,
      payment_method: o.payment_method || "cod",
      payment_status: o.payment_status || "pending",
      order_status: o.order_status || "placed",
      delivery_status: o.delivery_status || "pending",
      delivery_address_snapshot: snap,
      idempotency_key: safeKey,
      estimated_delivery: o.estimated_delivery || "10–15 mins",
      delivery_option: o.delivery_option || "instant",
      scheduled_slot: o.scheduled_slot,
      created_at: o.created_at || new Date().toISOString(),
      updated_at: o.updated_at || new Date().toISOString(),
    };
  }, "id");

  // 5. Migrate ORDER_ITEMS (Depends on ORDERS)
  console.log("Migrating order_items...");
  await migrateTable("order_items", "SELECT * FROM order_items ORDER BY id ASC", (oi) => ({
    id: oi.id,
    order_id: oi.order_id,
    order_number: oi.order_number,
    product_id: oi.product_id,
    product_name: oi.product_name,
    price: oi.price,
    mrp: oi.mrp,
    quantity: oi.quantity,
    total: oi.total,
    shop_name: oi.shop_name,
    img: oi.img,
    emoji: oi.emoji || "🛍️",
  }));

  // 6. Migrate PAYMENTS (Depends on ORDERS)
  console.log("Migrating payments...");
  await migrateTable("payments", "SELECT * FROM payments ORDER BY id ASC", (p) => ({
    id: p.id,
    order_id: p.order_id,
    order_number: p.order_number,
    payment_method: p.payment_method,
    amount: p.amount,
    status: p.status,
    transaction_id: p.transaction_id,
    created_at: p.created_at || new Date().toISOString(),
  }));

  // 7. Migrate DELIVERIES (Depends on ORDERS)
  console.log("Migrating deliveries...");
  await migrateTable("deliveries", "SELECT * FROM deliveries ORDER BY id ASC", (d) => ({
    id: d.id,
    order_id: d.order_id,
    order_number: d.order_number,
    status: d.status,
    rider_name: d.rider_name,
    rider_phone: d.rider_phone,
    rider_vehicle: d.rider_vehicle,
    rider_vehicle_no: d.rider_vehicle_no,
    rider_lat: d.rider_lat,
    rider_lng: d.rider_lng,
    shop_lat: d.shop_lat || 26.4952,
    shop_lng: d.shop_lng || 77.9940,
    customer_lat: d.customer_lat || 26.4990,
    customer_lng: d.customer_lng || 77.9985,
    estimated_time: d.estimated_time || "10–15 mins",
    created_at: d.created_at || new Date().toISOString(),
  }));

  // 8. Migrate ORDER_TRACKING (Depends on ORDERS)
  console.log("Migrating order_tracking...");
  await migrateTable("order_tracking", "SELECT * FROM order_tracking ORDER BY id ASC", (t) => ({
    id: t.id,
    order_id: t.order_id,
    order_number: t.order_number,
    status: t.status,
    title: t.title,
    description: t.description,
    timestamp: t.timestamp || new Date().toISOString(),
  }));

  // 9. Migrate CART_ITEMS (Depends on LEGACY_USERS & PRODUCTS)
  console.log("Migrating cart_items...");
  await migrateTable("cart_items", "SELECT * FROM cart_items ORDER BY id ASC", (c) => ({
    id: c.id,
    legacy_user_id: c.user_id,
    user_id: null,
    session_id: c.session_id,
    product_id: c.product_id,
    name: c.name,
    price: c.price,
    mrp: c.mrp,
    qty: c.qty,
    shop: c.shop,
    img: c.img,
    emoji: c.emoji || "🛍️",
    updated_at: c.updated_at || new Date().toISOString(),
  }));

  // Print Verification Table
  console.log("\n========================================================");
  console.log("MIGRATION VERIFICATION TABLE");
  console.log("========================================================");
  console.table(results);
  return true;
}

runMigration().catch(console.error);
