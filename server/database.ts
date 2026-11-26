import crypto from "node:crypto";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";

const databasePath = resolve(process.env.SQLITE_PATH || "data/MohallShop.sqlite");
await mkdir(dirname(databasePath), { recursive: true });

const database = new DatabaseSync(databasePath);
const seedDemo = process.env.SEED_DEMO_DATA === "true" && process.env.NODE_ENV !== "production";

database.transaction = function (fn) {
  return function (...args) {
    database.exec("BEGIN");
    try {
      const result = fn(...args);
      database.exec("COMMIT");
      return result;
    } catch (error) {
      try {
        database.exec("ROLLBACK");
      } catch { }
      throw error;
    }
  };
};

database.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL UNIQUE,
    email TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS email_otps (
    email TEXT PRIMARY KEY,
    otp TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT,
    phone TEXT,
    house TEXT NOT NULL,
    street TEXT NOT NULL,
    area TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'Madhya Pradesh',
    pincode TEXT DEFAULT '476001',
    landmark TEXT,
    tag TEXT DEFAULT 'Home',
    is_default INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS shops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    tag TEXT NOT NULL,
    distance TEXT NOT NULL,
    delivery_time TEXT NOT NULL,
    minimum_order TEXT NOT NULL,
    rating REAL NOT NULL,
    image_url TEXT NOT NULL,
    address TEXT DEFAULT 'Main Market, Civil Lines, Morena',
    phone TEXT DEFAULT '+91 98260 12345',
    lat REAL DEFAULT 26.4947,
    lng REAL DEFAULT 77.9940,
    is_open INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    old_price INTEGER,
    image_url TEXT NOT NULL,
    stock INTEGER NOT NULL DEFAULT 50,
    category TEXT DEFAULT 'General'
  );

  CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    session_id TEXT,
    product_id INTEGER,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    mrp INTEGER,
    qty INTEGER NOT NULL DEFAULT 1,
    shop TEXT NOT NULL,
    img TEXT,
    emoji TEXT,
    unit TEXT,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    shop_name TEXT NOT NULL,
    shop_address TEXT,
    shop_phone TEXT,
    shop_image TEXT,
    items_total INTEGER NOT NULL,
    delivery_fee INTEGER NOT NULL DEFAULT 0,
    packaging_fee INTEGER NOT NULL DEFAULT 0,
    platform_fee INTEGER NOT NULL DEFAULT 5,
    discount INTEGER NOT NULL DEFAULT 0,
    taxes INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    order_status TEXT NOT NULL DEFAULT 'placed',
    delivery_status TEXT NOT NULL DEFAULT 'pending',
    delivery_address_snapshot TEXT NOT NULL,
    idempotency_key TEXT UNIQUE,
    estimated_delivery TEXT DEFAULT '10–15 mins',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    order_number TEXT NOT NULL,
    product_id INTEGER,
    product_name TEXT NOT NULL,
    price INTEGER NOT NULL,
    mrp INTEGER,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    total INTEGER NOT NULL,
    shop_name TEXT,
    img TEXT,
    emoji TEXT
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    order_number TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL,
    transaction_id TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS deliveries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    order_number TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    rider_name TEXT,
    rider_phone TEXT,
    rider_vehicle TEXT,
    rider_vehicle_no TEXT,
    rider_lat REAL,
    rider_lng REAL,
    shop_lat REAL NOT NULL DEFAULT 26.4947,
    shop_lng REAL NOT NULL DEFAULT 77.9940,
    customer_lat REAL NOT NULL DEFAULT 26.4990,
    customer_lng REAL NOT NULL DEFAULT 77.9985,
    estimated_time TEXT DEFAULT '12 mins',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS order_tracking (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    order_number TEXT NOT NULL,
    status TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sellers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mobile TEXT NOT NULL UNIQUE,
    email TEXT,
    password_hash TEXT,
    full_name TEXT,
    store_name TEXT,
    category TEXT DEFAULT 'Grocery',
    description TEXT,
    address TEXT,
    city TEXT DEFAULT 'Morena',
    state TEXT DEFAULT 'Madhya Pradesh',
    pincode TEXT DEFAULT '476001',
    lat REAL DEFAULT 26.4952,
    lng REAL DEFAULT 77.9935,
    status TEXT DEFAULT 'draft',
    step_progress INTEGER DEFAULT 1,
    rejection_reason TEXT,
    bank_name TEXT,
    account_number TEXT,
    ifsc_code TEXT,
    account_holder TEXT,
    upi_id TEXT,
    gstin TEXT,
    pan_number TEXT,
    fssai_number TEXT,
    open_time TEXT DEFAULT '08:00 AM',
    close_time TEXT DEFAULT '10:00 PM',
    is_open INTEGER DEFAULT 1,
    auto_accept INTEGER DEFAULT 1,
    delivery_radius_km REAL DEFAULT 5.0,
    min_order_amount INTEGER DEFAULT 99,
    shop_id INTEGER REFERENCES shops(id),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS seller_documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    seller_id INTEGER NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    doc_type TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    uploaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS seller_otps (
    mobile TEXT PRIMARY KEY,
    otp TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS seller_registration_sessions (
    token TEXT PRIMARY KEY,
    identifier TEXT NOT NULL,
    seller_id INTEGER,
    mobile TEXT,
    email TEXT,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    used INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS email_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipient TEXT NOT NULL,
    template_type TEXT NOT NULL,
    subject TEXT NOT NULL,
    message_id TEXT,
    status TEXT NOT NULL, -- 'sent', 'simulated', 'failed'
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'SUPER_ADMIN',
    status TEXT NOT NULL DEFAULT 'active',
    last_login_at TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    permissions_json TEXT NOT NULL,
    is_system INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id INTEGER,
    admin_name TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT,
    before_state TEXT,
    after_state TEXT,
    reason TEXT,
    ip_address TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_support_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_number TEXT UNIQUE NOT NULL,
    requester_type TEXT NOT NULL DEFAULT 'seller',
    requester_id INTEGER,
    requester_name TEXT NOT NULL,
    requester_contact TEXT,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'normal',
    status TEXT NOT NULL DEFAULT 'open',
    assigned_to TEXT,
    internal_notes TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    link TEXT,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS platform_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    group_name TEXT NOT NULL DEFAULT 'general',
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by TEXT
  );

  CREATE TABLE IF NOT EXISTS offers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    discount_type TEXT NOT NULL DEFAULT 'percentage',
    discount_value REAL NOT NULL,
    min_order INTEGER DEFAULT 0,
    max_discount INTEGER,
    applicable_type TEXT DEFAULT 'all',
    applicable_target TEXT,
    start_date TEXT,
    end_date TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    usage_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_id INTEGER,
    shop_id INTEGER,
    customer_id INTEGER,
    customer_name TEXT NOT NULL,
    product_name TEXT,
    shop_name TEXT,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    status TEXT NOT NULL DEFAULT 'approved',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    icon TEXT,
    image_url TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    sort_order INTEGER NOT NULL DEFAULT 0,
    parent_id INTEGER REFERENCES admin_categories(id),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS wallet_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL,
    type TEXT NOT NULL, -- 'credit', 'debit', 'refund'
    description TEXT NOT NULL,
    order_id INTEGER,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS delivery_zones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    pincode TEXT NOT NULL,
    area TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Morena',
    state TEXT NOT NULL DEFAULT 'Madhya Pradesh',
    delivery_fee INTEGER NOT NULL DEFAULT 20,
    min_order INTEGER NOT NULL DEFAULT 99,
    estimated_time TEXT NOT NULL DEFAULT '15-30 mins',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS delivery_partners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    email TEXT,
    profile_photo TEXT,
    vehicle_type TEXT NOT NULL DEFAULT 'bike',
    vehicle_number TEXT,
    city TEXT NOT NULL DEFAULT 'Morena',
    service_pincode TEXT NOT NULL DEFAULT '476001',
    status TEXT NOT NULL DEFAULT 'active',
    is_online INTEGER NOT NULL DEFAULT 0,
    current_lat REAL,
    current_lng REAL,
    last_location_at TEXT,
    h3_index TEXT,
    location_accuracy REAL,
    kyc_status TEXT NOT NULL DEFAULT 'pending',
    kyc_rejection_reason TEXT,
    id_card_type TEXT DEFAULT 'aadhaar',
    id_card_number TEXT,
    id_card_front_url TEXT,
    id_card_back_url TEXT,
    driving_license_number TEXT,
    driving_license_url TEXT,
    driving_license_expiry TEXT,
    rc_number TEXT,
    rc_document_url TEXT,
    insurance_policy_number TEXT,
    insurance_expiry TEXT,
    bank_name TEXT,
    bank_account_number TEXT,
    bank_ifsc_code TEXT,
    bank_account_holder TEXT,
    upi_id TEXT,
    wallet_balance INTEGER NOT NULL DEFAULT 0,
    total_earned INTEGER NOT NULL DEFAULT 0,
    today_earned INTEGER NOT NULL DEFAULT 0,
    completed_orders_count INTEGER NOT NULL DEFAULT 0,
    rating REAL NOT NULL DEFAULT 4.90,
    onboarding_step INTEGER NOT NULL DEFAULT 1,
    terms_accepted_at TEXT,
    device_info TEXT,
    active_orders_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rider_documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rider_id INTEGER NOT NULL REFERENCES delivery_partners(id) ON DELETE CASCADE,
    doc_type TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    rejection_reason TEXT,
    expiry_date TEXT,
    verified_by TEXT,
    verified_at TEXT,
    uploaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS delivery_offers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    rider_id INTEGER REFERENCES delivery_partners(id) ON DELETE CASCADE,
    h3_cell TEXT,
    pickup_distance_km REAL NOT NULL DEFAULT 0.5,
    est_travel_time_mins INTEGER NOT NULL DEFAULT 15,
    payout_amount INTEGER NOT NULL DEFAULT 40,
    status TEXT NOT NULL DEFAULT 'offered',
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS delivery_assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    rider_id INTEGER NOT NULL REFERENCES delivery_partners(id) ON DELETE CASCADE,
    assigned_by TEXT NOT NULL DEFAULT 'system',
    assigned_by_user_id TEXT,
    status TEXT NOT NULL DEFAULT 'ASSIGNED',
    delivery_otp TEXT NOT NULL,
    proof_of_delivery_photo_url TEXT,
    proof_signature_url TEXT,
    failed_reason TEXT,
    cancellation_reason TEXT,
    pickup_lat REAL,
    pickup_lng REAL,
    delivery_lat REAL,
    delivery_lng REAL,
    accepted_at TEXT,
    arrived_at_pickup_at TEXT,
    picked_up_at TEXT,
    out_for_delivery_at TEXT,
    delivered_at TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rider_location_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rider_id INTEGER NOT NULL REFERENCES delivery_partners(id) ON DELETE CASCADE,
    order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    h3_index TEXT,
    accuracy REAL,
    speed REAL,
    heading REAL,
    battery_level INTEGER,
    recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rider_earnings_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rider_id INTEGER NOT NULL REFERENCES delivery_partners(id) ON DELETE CASCADE,
    order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
    type TEXT NOT NULL,
    amount INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    description TEXT NOT NULL,
    reference_id TEXT,
    created_by TEXT NOT NULL DEFAULT 'system',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rider_payouts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payout_number TEXT NOT NULL UNIQUE,
    rider_id INTEGER NOT NULL REFERENCES delivery_partners(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL,
    method TEXT NOT NULL DEFAULT 'upi',
    status TEXT NOT NULL DEFAULT 'pending',
    transaction_reference TEXT,
    account_details_snapshot TEXT,
    processed_by TEXT,
    processed_at TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rider_support_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_number TEXT NOT NULL UNIQUE,
    rider_id INTEGER NOT NULL REFERENCES delivery_partners(id) ON DELETE CASCADE,
    order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
    category TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    priority TEXT NOT NULL DEFAULT 'normal',
    admin_notes TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rider_audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    rider_id INTEGER NOT NULL REFERENCES delivery_partners(id) ON DELETE CASCADE,
    actor_id TEXT NOT NULL,
    actor_role TEXT NOT NULL DEFAULT 'admin',
    details TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  -- ─── PRODUCT RANKING & INTELLIGENCE TABLES ─────────────────────────────────
  CREATE TABLE IF NOT EXISTS product_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    seller_id INTEGER,
    session_id TEXT NOT NULL,
    event_type TEXT NOT NULL, -- 'view', 'add_to_cart', 'purchase'
    event_timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    delivery_zone_id INTEGER
  );

  CREATE TABLE IF NOT EXISTS product_profit_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL UNIQUE REFERENCES products(id) ON DELETE CASCADE,
    seller_id INTEGER,
    calculation_period TEXT NOT NULL DEFAULT '7d',
    platform_contribution REAL NOT NULL DEFAULT 0.0,
    seller_contribution REAL NOT NULL DEFAULT 0.0,
    contribution_margin REAL NOT NULL DEFAULT 0.0,
    unit_cogs REAL DEFAULT NULL,
    data_completeness TEXT NOT NULL DEFAULT 'complete', -- 'complete', 'estimated', 'incomplete'
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS product_ranking_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL UNIQUE REFERENCES products(id) ON DELETE CASCADE,
    category_id TEXT,
    delivery_zone_id INTEGER,
    demand_score REAL NOT NULL DEFAULT 0.0,
    conversion_score REAL NOT NULL DEFAULT 0.0,
    profit_score REAL NOT NULL DEFAULT 0.0,
    momentum_score REAL NOT NULL DEFAULT 0.0,
    availability_score REAL NOT NULL DEFAULT 0.0,
    final_score REAL NOT NULL DEFAULT 0.0,
    ranking_class TEXT NOT NULL DEFAULT 'new_product',
    reason TEXT,
    calculated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS ranking_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ranking_strategy TEXT NOT NULL DEFAULT 'demand_first',
    scoring_weights TEXT NOT NULL DEFAULT '{"demand":0.50,"conversion":0.15,"profit":0.20,"momentum":0.10,"availability":0.05}',
    minimum_data_thresholds TEXT NOT NULL DEFAULT '{"min_sessions_for_conversion":5,"min_units_for_star":5}',
    seller_diversity_settings TEXT NOT NULL DEFAULT '{"max_consecutive_same_seller":2,"diversity_enabled":true}',
    profit_metric TEXT NOT NULL DEFAULT 'platform_contribution',
    auto_ranking_enabled INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by TEXT DEFAULT 'system'
  );

  CREATE TABLE IF NOT EXISTS product_ranking_daily (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    snapshot_date TEXT NOT NULL,
    final_score REAL NOT NULL,
    ranking_position INTEGER NOT NULL,
    demand_metrics TEXT,
    contribution_metrics TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS product_ranking_overrides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL UNIQUE REFERENCES products(id) ON DELETE CASCADE,
    override_type TEXT NOT NULL, -- 'pin', 'exclude'
    pin_position INTEGER DEFAULT NULL,
    reason TEXT,
    admin_id INTEGER,
    admin_name TEXT,
    expires_at TEXT DEFAULT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_product_events_pid ON product_events(product_id);
  CREATE INDEX IF NOT EXISTS idx_product_events_sess ON product_events(session_id);
  CREATE INDEX IF NOT EXISTS idx_product_events_ts ON product_events(event_timestamp);
  CREATE INDEX IF NOT EXISTS idx_ranking_scores_final ON product_ranking_scores(final_score DESC);
  CREATE INDEX IF NOT EXISTS idx_ranking_scores_class ON product_ranking_scores(ranking_class);
  CREATE INDEX IF NOT EXISTS idx_ranking_daily_date ON product_ranking_daily(snapshot_date);
`);

// Ensure default ranking configuration exists
try {
  const existingConfig = database.prepare("SELECT id FROM ranking_config LIMIT 1").get();
  if (!existingConfig) {
    database.prepare(`
      INSERT INTO ranking_config (
        ranking_strategy, scoring_weights, minimum_data_thresholds,
        seller_diversity_settings, profit_metric, auto_ranking_enabled
      ) VALUES (
        'demand_first',
        '{"demand":0.50,"conversion":0.15,"profit":0.20,"momentum":0.10,"availability":0.05}',
        '{"min_sessions_for_conversion":5,"min_units_for_star":5}',
        '{"max_consecutive_same_seller":2,"diversity_enabled":true}',
        'platform_contribution',
        1
      )
    `).run();
  }
} catch (e) {
  console.warn("Could not seed default ranking_config:", e.message);
}

// Safe migrations to add missing columns to existing tables if needed
function addColumnIfNotExists(table, columnDef) {
  if (!table || typeof table !== "string" || !/^[a-zA-Z0-9_]+$/.test(table)) return;
  const colName = (columnDef || "").trim().split(/\s+/)[0];
  if (!colName || !/^[a-zA-Z0-9_]+$/.test(colName)) return;
  try {
    database.exec(`ALTER TABLE ${table} ADD COLUMN ${columnDef};`);
  } catch {
    if (columnDef.includes("CURRENT_TIMESTAMP")) {
      try {
        database.exec(`ALTER TABLE ${table} ADD COLUMN ${colName} TEXT DEFAULT '';`);
      } catch { }
    }
  }
}

addColumnIfNotExists("users", "role TEXT DEFAULT 'customer'");
addColumnIfNotExists("users", "wallet_balance INTEGER DEFAULT 0");
addColumnIfNotExists("users", "status TEXT DEFAULT 'active'");
addColumnIfNotExists("users", "internal_notes TEXT");

addColumnIfNotExists("sellers", "user_id INTEGER");
addColumnIfNotExists("sellers", "business_entity_type TEXT DEFAULT 'sole_proprietorship'");
addColumnIfNotExists("sellers", "business_legal_name TEXT");
addColumnIfNotExists("sellers", "drug_license_number TEXT");
addColumnIfNotExists("sellers", "local_license_number TEXT");
addColumnIfNotExists("shops", "seller_id INTEGER");

addColumnIfNotExists("products", "seller_id INTEGER");
addColumnIfNotExists("products", "description TEXT");
addColumnIfNotExists("products", "mrp INTEGER");
addColumnIfNotExists("products", "unit TEXT");
addColumnIfNotExists("products", "subcategory TEXT");
addColumnIfNotExists("products", "status TEXT DEFAULT 'published'");
addColumnIfNotExists("products", "rejection_reason TEXT");
addColumnIfNotExists("products", "created_at TEXT DEFAULT CURRENT_TIMESTAMP");
addColumnIfNotExists("products", "updated_at TEXT DEFAULT CURRENT_TIMESTAMP");
addColumnIfNotExists("products", "is_bestseller INTEGER DEFAULT 0");
addColumnIfNotExists("products", "is_trending INTEGER DEFAULT 0");
addColumnIfNotExists("products", "is_deal_99 INTEGER DEFAULT 0");
addColumnIfNotExists("products", "is_combo INTEGER DEFAULT 0");
addColumnIfNotExists("products", "sales_count INTEGER DEFAULT 0");
addColumnIfNotExists("products", "homepage_group TEXT DEFAULT 'grocery-kitchen'");

try {
  database.exec("CREATE INDEX IF NOT EXISTS idx_products_stock_status ON products(stock, status);");
  database.exec("CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);");
  database.exec("CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);");
} catch { }

addColumnIfNotExists("orders", "seller_id INTEGER");
addColumnIfNotExists("orders", "shop_id INTEGER");
addColumnIfNotExists("orders", "address_id INTEGER");
addColumnIfNotExists("orders", "status TEXT DEFAULT 'pending_seller_confirmation'");
addColumnIfNotExists("orders", "wallet_amount INTEGER DEFAULT 0");
addColumnIfNotExists("orders", "cancellation_reason TEXT");
addColumnIfNotExists("order_tracking", "actor_role TEXT DEFAULT 'system'");

try {
  for (const index of [
    "CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id)",
    "CREATE INDEX IF NOT EXISTS idx_orders_shop_id ON orders(shop_id)",
    "CREATE INDEX IF NOT EXISTS idx_orders_seller_id ON orders(seller_id)",
    "CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at)",
    "CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)",
    "CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id)",
    "CREATE INDEX IF NOT EXISTS idx_order_tracking_order_id ON order_tracking(order_id)",
    "CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id)",
    "CREATE INDEX IF NOT EXISTS idx_cart_items_session_id ON cart_items(session_id)",
    "CREATE INDEX IF NOT EXISTS idx_products_shop_id ON products(shop_id)",
    "CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON addresses(user_id)",
  ]) database.exec(index);
} catch { }

addColumnIfNotExists("admin_support_tickets", "order_id INTEGER");
addColumnIfNotExists("admin_support_tickets", "category TEXT");
addColumnIfNotExists("admin_support_tickets", "sub_issue TEXT");
addColumnIfNotExists("admin_support_tickets", "resolution TEXT");
addColumnIfNotExists("admin_users", "is_available INTEGER DEFAULT 1");
addColumnIfNotExists("admin_users", "phone TEXT");

addColumnIfNotExists("addresses", "name TEXT");
addColumnIfNotExists("addresses", "phone TEXT");
addColumnIfNotExists("addresses", "receiver_name TEXT");
addColumnIfNotExists("addresses", "receiver_phone TEXT");
addColumnIfNotExists("addresses", "state TEXT NOT NULL DEFAULT 'Madhya Pradesh'");
addColumnIfNotExists("addresses", "pincode TEXT DEFAULT '476001'");
addColumnIfNotExists("addresses", "landmark TEXT");
addColumnIfNotExists("addresses", "map_link TEXT");
addColumnIfNotExists("addresses", "tag TEXT DEFAULT 'Home'");
addColumnIfNotExists("addresses", "latitude REAL");
addColumnIfNotExists("addresses", "longitude REAL");
addColumnIfNotExists("addresses", "complete_address TEXT");
addColumnIfNotExists("addresses", "formatted_address TEXT");
addColumnIfNotExists("addresses", "locality TEXT");
addColumnIfNotExists("addresses", "district TEXT");
addColumnIfNotExists("addresses", "apartment TEXT");
addColumnIfNotExists("addresses", "floor TEXT");
addColumnIfNotExists("addresses", "delivery_instructions TEXT");
addColumnIfNotExists("addresses", "created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP");

addColumnIfNotExists("shops", "address TEXT DEFAULT 'Main Market, Civil Lines, Morena'");
addColumnIfNotExists("shops", "phone TEXT DEFAULT '+91 98260 12345'");
addColumnIfNotExists("shops", "lat REAL DEFAULT 26.4947");
addColumnIfNotExists("shops", "lng REAL DEFAULT 77.9940");

addColumnIfNotExists("orders", "order_number TEXT");
addColumnIfNotExists("orders", "shop_name TEXT");
addColumnIfNotExists("orders", "shop_address TEXT");
addColumnIfNotExists("orders", "shop_phone TEXT");
addColumnIfNotExists("orders", "shop_image TEXT");
addColumnIfNotExists("orders", "items_total INTEGER DEFAULT 0");
addColumnIfNotExists("orders", "delivery_fee INTEGER DEFAULT 0");
addColumnIfNotExists("orders", "packaging_fee INTEGER DEFAULT 0");
addColumnIfNotExists("orders", "platform_fee INTEGER DEFAULT 5");
addColumnIfNotExists("orders", "discount INTEGER DEFAULT 0");
addColumnIfNotExists("orders", "taxes INTEGER DEFAULT 0");
addColumnIfNotExists("orders", "payment_method TEXT DEFAULT 'cod'");
addColumnIfNotExists("orders", "payment_status TEXT DEFAULT 'pending'");
addColumnIfNotExists("orders", "order_status TEXT DEFAULT 'placed'");
addColumnIfNotExists("orders", "delivery_status TEXT DEFAULT 'pending'");
addColumnIfNotExists("orders", "delivery_address_snapshot TEXT");
addColumnIfNotExists("orders", "idempotency_key TEXT");
addColumnIfNotExists("orders", "estimated_delivery TEXT DEFAULT '10–15 mins'");
addColumnIfNotExists("orders", "delivery_option TEXT DEFAULT 'instant'");
addColumnIfNotExists("orders", "scheduled_slot TEXT");
addColumnIfNotExists("orders", "delivery_partner_id INTEGER");
addColumnIfNotExists("orders", "delivery_otp TEXT");
addColumnIfNotExists("orders", "delivered_at TEXT");
addColumnIfNotExists("orders", "pickup_lat REAL");
addColumnIfNotExists("orders", "pickup_lng REAL");
addColumnIfNotExists("orders", "delivery_lat REAL");
addColumnIfNotExists("orders", "delivery_lng REAL");
addColumnIfNotExists("orders", "updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP");

addColumnIfNotExists("order_items", "order_number TEXT");
addColumnIfNotExists("order_items", "product_name TEXT");
addColumnIfNotExists("order_items", "mrp INTEGER");
addColumnIfNotExists("order_items", "total INTEGER DEFAULT 0");
addColumnIfNotExists("order_items", "shop_name TEXT");
addColumnIfNotExists("order_items", "img TEXT");
addColumnIfNotExists("cart_items", "unit TEXT");

addColumnIfNotExists("delivery_partners", "user_id TEXT");
addColumnIfNotExists("delivery_partners", "email TEXT");
addColumnIfNotExists("delivery_partners", "profile_photo TEXT");
addColumnIfNotExists("delivery_partners", "city TEXT DEFAULT 'Morena'");
addColumnIfNotExists("delivery_partners", "service_pincode TEXT DEFAULT '476001'");
addColumnIfNotExists("delivery_partners", "is_online INTEGER DEFAULT 0");
addColumnIfNotExists("delivery_partners", "last_location_at TEXT");
addColumnIfNotExists("delivery_partners", "h3_index TEXT");
addColumnIfNotExists("delivery_partners", "location_accuracy REAL");
addColumnIfNotExists("delivery_partners", "kyc_status TEXT DEFAULT 'pending'");
addColumnIfNotExists("delivery_partners", "kyc_rejection_reason TEXT");
addColumnIfNotExists("delivery_partners", "id_card_type TEXT DEFAULT 'aadhaar'");
addColumnIfNotExists("delivery_partners", "id_card_number TEXT");
addColumnIfNotExists("delivery_partners", "id_card_front_url TEXT");
addColumnIfNotExists("delivery_partners", "id_card_back_url TEXT");
addColumnIfNotExists("delivery_partners", "driving_license_number TEXT");
addColumnIfNotExists("delivery_partners", "driving_license_url TEXT");
addColumnIfNotExists("delivery_partners", "driving_license_expiry TEXT");
addColumnIfNotExists("delivery_partners", "rc_number TEXT");
addColumnIfNotExists("delivery_partners", "rc_document_url TEXT");
addColumnIfNotExists("delivery_partners", "insurance_policy_number TEXT");
addColumnIfNotExists("delivery_partners", "insurance_expiry TEXT");
addColumnIfNotExists("delivery_partners", "bank_name TEXT");
addColumnIfNotExists("delivery_partners", "bank_account_number TEXT");
addColumnIfNotExists("delivery_partners", "bank_ifsc_code TEXT");
addColumnIfNotExists("delivery_partners", "bank_account_holder TEXT");
addColumnIfNotExists("delivery_partners", "upi_id TEXT");
addColumnIfNotExists("delivery_partners", "wallet_balance INTEGER DEFAULT 0");
addColumnIfNotExists("delivery_partners", "total_earned INTEGER DEFAULT 0");
addColumnIfNotExists("delivery_partners", "today_earned INTEGER DEFAULT 0");
addColumnIfNotExists("delivery_partners", "completed_orders_count INTEGER DEFAULT 0");
addColumnIfNotExists("delivery_partners", "rating REAL DEFAULT 4.90");
addColumnIfNotExists("delivery_partners", "onboarding_step INTEGER DEFAULT 1");
addColumnIfNotExists("delivery_partners", "terms_accepted_at TEXT");
addColumnIfNotExists("delivery_partners", "device_info TEXT");
addColumnIfNotExists("delivery_partners", "password_hash TEXT");
addColumnIfNotExists("seller_otps", "locked_until INTEGER DEFAULT 0");
addColumnIfNotExists("seller_otps", "last_requested_at TEXT DEFAULT CURRENT_TIMESTAMP");
addColumnIfNotExists("email_otps", "locked_until INTEGER DEFAULT 0");
addColumnIfNotExists("email_otps", "last_requested_at TEXT DEFAULT CURRENT_TIMESTAMP");

try {
  database.exec(`
    CREATE TABLE IF NOT EXISTS rider_otps (
      phone TEXT PRIMARY KEY,
      otp TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      locked_until INTEGER NOT NULL DEFAULT 0,
      last_requested_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      admin_id INTEGER,
      username TEXT,
      role TEXT,
      expires_at INTEGER,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
} catch { }

if (seedDemo) {
// Ensure default user exists
try {
  database.prepare(`
    INSERT OR IGNORE INTO users (id, name, mobile, email) 
    VALUES (1, 'Bhanu Pratap', '9876543210', 'bhanu@MohallShop.com')
  `).run();
} catch (err) {
  console.warn("User init:", err.message);
}

// Ensure default address exists for default user
const addrCount = database.prepare("SELECT COUNT(*) AS count FROM addresses WHERE user_id = 1").get().count;
if (addrCount === 0) {
  try {
    database.prepare(`
      INSERT INTO addresses (user_id, name, phone, house, street, area, city, state, pincode, landmark, tag, is_default)
      VALUES (1, 'Bhanu Pratap', '9876543210', 'Flat 402, Shivam Enclave', 'Station Road', 'Mahavirpura', 'Morena', 'Madhya Pradesh', '476001', 'Opposite Jain Temple', 'Home', 1)
    `).run();
  } catch (err) {
    console.warn("Address init:", err.message);
  }
}

// Seed shops if empty
const shopCount = database.prepare("SELECT COUNT(*) AS count FROM shops").get().count;
if (shopCount === 0) {
  const insertShop = database.prepare(`
    INSERT INTO shops (name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertShop.run(
    "Ramesh Kirana Store",
    "Grocery",
    "Grocery",
    "0.3 km · Civil Lines",
    "15–25 min",
    "₹99",
    4.8,
    "/images/1604719312566-8912e9227c6a.jpg",
    "Shop 4, Civil Lines Main Road, Morena",
    "+91 98260 11223",
    26.4952,
    77.9935
  );
  insertShop.run(
    "Daily Needs Store",
    "Grocery",
    "Grocery",
    "0.5 km · Civil Lines",
    "20–30 min",
    "₹149",
    4.9,
    "/images/1578916171728-46686eac8d58.jpg",
    "Gali No 2, Station Road, Morena",
    "+91 98260 44556",
    26.4965,
    77.9950
  );
  insertShop.run(
    "MedPlus Pharmacy",
    "Pharmacy",
    "Pharmacy",
    "0.7 km · Civil Lines",
    "15–20 min",
    "₹199",
    4.9,
    "/images/1585435557343-3b092031a831.jpg",
    "Opposite District Hospital, Morena",
    "+91 98260 77889",
    26.4930,
    77.9915
  );
  insertShop.run(
    "Gadget Hub",
    "Electronics",
    "Electronics",
    "1.0 km · Civil Lines",
    "25–35 min",
    "₹299",
    4.6,
    "https://images.unsplash.com/photo-1601598851547-4302969d5cfc?w=400&h=250&fit=crop",
    "Shop 12, Nehru Market, Morena",
    "+91 98260 99001",
    26.4980,
    77.9990
  );

  const shops = database.prepare("SELECT id, name FROM shops").all();
  const insertProduct = database.prepare(`
    INSERT INTO products (shop_id, name, price, old_price, image_url, stock)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const shop of shops) {
    insertProduct.run(
      shop.id,
      `${shop.name} Essentials`,
      99,
      129,
      "/images/1542838132-92c53300491e.jpg",
      50,
    );
  }
}

// Ensure full set of 10 standard neighborhood shops exist in database
const defaultDemoShops = [
  { name: "Daily Needs Store", category: "Grocery", tag: "Grocery", distance: "0.5 km · Civil Lines", delivery_time: "20–30 min", minimum_order: "₹149", rating: 4.9, image_url: "/images/1578916171728-46686eac8d58.jpg", address: "Gali No 2, Station Road, Morena", phone: "+91 98260 44556", lat: 26.4965, lng: 77.9950 },
  { name: "MedPlus Pharmacy", category: "Pharmacy", tag: "Pharmacy", distance: "0.7 km · Civil Lines", delivery_time: "15–20 min", minimum_order: "₹199", rating: 4.9, image_url: "/images/1642055514517-7b52288890ec.jpg", address: "Opposite District Hospital, Morena", phone: "+91 98260 77889", lat: 26.4930, lng: 77.9915 },
  { name: "Ramesh Kirana Store", category: "Grocery", tag: "Grocery", distance: "0.3 km · Civil Lines", delivery_time: "15–25 min", minimum_order: "₹99", rating: 4.8, image_url: "/images/1655522060985-6769176edff7.jpg", address: "Shop 4, Civil Lines Main Road, Morena", phone: "+91 98260 11223", lat: 26.4952, lng: 77.9935 },
  { name: "Gadget Hub – Mobile & Electronics Store", category: "Electronics", tag: "Electronics", distance: "1.0 km · Civil Lines", delivery_time: "25–35 min", minimum_order: "₹299", rating: 4.6, image_url: "/images/1606824722920-4c652a70f348.jpg", address: "Shop 12, Nehru Market, Morena", phone: "+91 98260 99001", lat: 26.4980, lng: 77.9990 },
  { name: "Apna Sabzi Bhandar Fresh & Vegetables", category: "Fruits & Veg", tag: "Fruits & Veg", distance: "0.6 km · Civil Lines", delivery_time: "15–20 min", minimum_order: "₹99", rating: 4.7, image_url: "/images/1542838132-92c53300491e.jpg", address: "Sabzi Mandi, Station Road, Morena", phone: "+91 98260 33445", lat: 26.4940, lng: 77.9920 },
  { name: "Krishna Dairy & Sweets", category: "Dairy & Milk", tag: "Dairy & Milk", distance: "0.4 km · Civil Lines", delivery_time: "10–20 min", minimum_order: "₹79", rating: 4.9, image_url: "/images/1634141510639-d691d86f47be.jpg", address: "Near Hanuman Mandir, Station Road, Morena", phone: "+91 98260 55667", lat: 26.4950, lng: 77.9940 },
  { name: "Bake Fresh Bakery & Confectionery", category: "Bakery", tag: "Bakery", distance: "0.8 km · Civil Lines", delivery_time: "15–25 min", minimum_order: "₹120", rating: 4.8, image_url: "/images/1509440159596-0249088772ff.jpg", address: "Nehru Park Road, Morena", phone: "+91 98260 66778", lat: 26.4970, lng: 77.9960 },
  { name: "Agarwal Sweets & Namkeen Hub", category: "Snacks", tag: "Snacks", distance: "0.5 km · Civil Lines", delivery_time: "15–20 min", minimum_order: "₹99", rating: 4.8, image_url: "/images/1598170845058-32b9d6a5da37.jpg", address: "Bada Bazaar, Morena", phone: "+91 98260 77880", lat: 26.4960, lng: 77.9930 },
  { name: "Kisan Atta Chakkhi & Foodgrains", category: "Atta, Rice & Dal", tag: "Atta, Rice & Dal", distance: "0.9 km · Civil Lines", delivery_time: "20–30 min", minimum_order: "₹149", rating: 4.7, image_url: "/images/1610725664285-7c57e6eeac3f.jpg", address: "Galla Mandi Road, Morena", phone: "+91 98260 88991", lat: 26.4990, lng: 77.9970 },
  { name: "Patanjali Arogya Kendra", category: "Personal Care", tag: "Personal Care", distance: "0.7 km · Civil Lines", delivery_time: "15–25 min", minimum_order: "₹99", rating: 4.6, image_url: "/images/1544787219-7f47ccb76574.jpg", address: "Station Road, Morena", phone: "+91 98260 99112", lat: 26.4962, lng: 77.9945 },
];

for (const s of defaultDemoShops) {
  const exists = database.prepare("SELECT id FROM shops WHERE name = ?").get(s.name);
  if (!exists) {
    const res = database.prepare(`
      INSERT INTO shops (name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng, is_open)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(s.name, s.category, s.tag, s.distance, s.delivery_time, s.minimum_order, s.rating, s.image_url, s.address, s.phone, s.lat, s.lng);

    database.prepare(`
      INSERT INTO products (shop_id, name, price, old_price, image_url, stock, category)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(res.lastInsertRowid, `${s.name} Essentials`, 99, 129, "/images/1542838132-92c53300491e.jpg", 50, s.category);
  }
}

// Ensure default seller exists (Ramesh Kirana Store)
try {
  database.prepare(`
    INSERT OR IGNORE INTO sellers (
      id, mobile, email, full_name, store_name, category, description,
      address, city, state, pincode, lat, lng, status, step_progress,
      bank_name, account_number, ifsc_code, account_holder, upi_id,
      gstin, pan_number, fssai_number, open_time, close_time, is_open,
      delivery_radius_km, min_order_amount, shop_id
    ) VALUES (
      1, '9826011223', 'ramesh.kirana@MohallShop.com', 'Ramesh Sharma', 'Ramesh Kirana Store', 'Grocery',
      'Fresh grocery and daily essentials with instant 15-minute doorstep delivery in Civil Lines, Morena.',
      'Shop 4, Civil Lines Main Road', 'Morena', 'Madhya Pradesh', '476001', 26.4952, 77.9935, 'approved', 9,
      'State Bank of India', '38920192847', 'SBIN0001234', 'Ramesh Sharma', 'rameshkirana@sbi',
      '23AAAPL1234M1Z2', 'ABCDE1234F', '10019022001234', '07:30 AM', '10:30 PM', 1,
      5.0, 99, 1
    )
  `).run();
} catch (err) {
  console.warn("Seller init:", err.message);
}

addColumnIfNotExists("products", "category TEXT DEFAULT 'General'");
addColumnIfNotExists("products", "status TEXT DEFAULT 'published'");
addColumnIfNotExists("products", "rejection_reason TEXT");
addColumnIfNotExists("products", "created_at TEXT DEFAULT CURRENT_TIMESTAMP");
addColumnIfNotExists("products", "updated_at TEXT DEFAULT CURRENT_TIMESTAMP");
addColumnIfNotExists("seller_documents", "rejection_reason TEXT");

}

addColumnIfNotExists("users", "supabase_uid TEXT");
database.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_supabase_uid ON users(supabase_uid)");

// Seed Admin Roles
const roleCount = database.prepare("SELECT COUNT(*) AS count FROM admin_roles").get().count;
if (roleCount === 0) {
  const insertRole = database.prepare(`
    INSERT INTO admin_roles (name, slug, description, permissions_json, is_system)
    VALUES (?, ?, ?, ?, 1)
  `);

  const allPerms = [
    "dashboard.view",
    "sellers.view", "sellers.create", "sellers.edit", "sellers.approve", "sellers.reject", "sellers.suspend",
    "products.view", "products.create", "products.edit", "products.publish", "products.unpublish", "products.archive", "products.delete",
    "categories.view", "categories.create", "categories.edit", "categories.delete",
    "inventory.view", "inventory.edit", "inventory.adjust",
    "orders.view", "orders.edit", "orders.cancel", "orders.refund",
    "customers.view", "customers.edit", "customers.suspend",
    "offers.view", "offers.create", "offers.edit", "offers.delete",
    "reviews.view", "reviews.moderate",
    "payments.view",
    "payouts.view", "payouts.process",
    "reports.view", "reports.export",
    "admins.view", "admins.create", "admins.edit", "admins.suspend",
    "roles.view", "roles.create", "roles.edit", "roles.delete",
    "audit.view",
    "settings.view", "settings.edit",
    "support.view", "support.edit", "support.respond",
    "notifications.view"
  ];

  insertRole.run("Super Admin", "SUPER_ADMIN", "Full platform access with all permissions", JSON.stringify(allPerms));
  insertRole.run("Operations Admin", "OPERATIONS_ADMIN", "Day-to-day operations, seller review, product review, order and inventory management", JSON.stringify([
    "dashboard.view", "sellers.view", "sellers.edit", "sellers.approve", "sellers.reject",
    "products.view", "products.edit", "products.publish", "products.unpublish",
    "categories.view", "inventory.view", "inventory.edit", "inventory.adjust",
    "orders.view", "orders.edit", "orders.cancel", "customers.view", "reports.view", "support.view", "support.edit", "notifications.view"
  ]));
  insertRole.run("Seller Admin", "SELLER_ADMIN", "Seller onboarding, document verification, approvals, and seller performance", JSON.stringify([
    "dashboard.view", "sellers.view", "sellers.create", "sellers.edit", "sellers.approve", "sellers.reject", "sellers.suspend",
    "inventory.view", "reports.view", "notifications.view"
  ]));
  insertRole.run("Catalog Admin", "CATALOG_ADMIN", "Global categories, product taxonomy, product moderation and offers", JSON.stringify([
    "dashboard.view", "products.view", "products.create", "products.edit", "products.publish", "products.unpublish", "products.archive",
    "categories.view", "categories.create", "categories.edit", "categories.delete", "inventory.view", "offers.view", "offers.create", "offers.edit", "notifications.view"
  ]));
  insertRole.run("Order Admin", "ORDER_ADMIN", "Order processing, dispute handling, cancellations and inventory tracking", JSON.stringify([
    "dashboard.view", "orders.view", "orders.edit", "orders.cancel", "orders.refund", "customers.view", "inventory.view", "notifications.view"
  ]));
  insertRole.run("Customer Support", "CUSTOMER_SUPPORT", "Customer inquiry resolution, support ticketing and review moderation", JSON.stringify([
    "dashboard.view", "customers.view", "customers.edit", "orders.view", "reviews.view", "reviews.moderate", "support.view", "support.edit", "support.respond", "notifications.view"
  ]));
  insertRole.run("Finance Admin", "FINANCE_ADMIN", "Payments auditing, seller payouts processing and financial reporting", JSON.stringify([
    "dashboard.view", "payments.view", "payouts.view", "payouts.process", "orders.view", "reports.view", "reports.export", "notifications.view"
  ]));
  insertRole.run("Analytics Admin", "ANALYTICS_ADMIN", "Business intelligence, performance analytics and report exports", JSON.stringify([
    "dashboard.view", "reports.view", "reports.export", "sellers.view", "orders.view", "products.view"
  ]));
  insertRole.run("Content Admin", "CONTENT_ADMIN", "Promotions, banners, categories and review moderation", JSON.stringify([
    "dashboard.view", "categories.view", "offers.view", "offers.create", "offers.edit", "reviews.view", "reviews.moderate", "notifications.view"
  ]));
}

// Bootstrap only a missing account; password rotation and disabled status survive restart.
if (process.env.ADMIN_INITIAL_PASSWORD && !database.prepare("SELECT id FROM admin_users WHERE username = ?").get("bhanujonwar")) {
  const hash = bcrypt.hashSync(process.env.ADMIN_INITIAL_PASSWORD, 12);
  database.prepare("INSERT INTO admin_users (username, email, password_hash, name, role, status) VALUES (?, ?, ?, ?, ?, ?)").run("bhanujonwar", process.env.ADMIN_EMAIL || "admin@mohallashop.in", hash, "Administrator", "SUPER_ADMIN", "active");
}

// Seed Admin Categories if empty
const catCount = database.prepare("SELECT COUNT(*) AS count FROM admin_categories").get().count;
if (catCount === 0) {
  const insertCat = database.prepare(`
    INSERT INTO admin_categories (name, slug, icon, sort_order, status)
    VALUES (?, ?, ?, ?, 'active')
  `);
  const categories = [
    { name: "Grocery & Staples", slug: "grocery-staples", icon: "ShoppingBag", order: 1 },
    { name: "Fresh Fruits & Vegetables", slug: "fruits-vegetables", icon: "Apple", order: 2 },
    { name: "Dairy, Bread & Eggs", slug: "dairy-bread-eggs", icon: "Milk", order: 3 },
    { name: "Snacks & Packaged Food", slug: "snacks-packaged-food", icon: "Cookie", order: 4 },
    { name: "Beverages & Juices", slug: "beverages-juices", icon: "CupSoda", order: 5 },
    { name: "Personal Care", slug: "personal-care", icon: "Sparkles", order: 6 },
    { name: "Household Essentials", slug: "household-essentials", icon: "Home", order: 7 },
    { name: "Pharmacy & Wellness", slug: "pharmacy-wellness", icon: "Pill", order: 8 },
    { name: "Electronics & Accessories", slug: "electronics-accessories", icon: "Smartphone", order: 9 }
  ];
  for (const c of categories) {
    insertCat.run(c.name, c.slug, c.icon, c.order);
  }
}

// Seed Platform Settings if empty
const settingsCount = database.prepare("SELECT COUNT(*) AS count FROM platform_settings").get().count;
if (settingsCount === 0) {
  const insertSetting = database.prepare(`
    INSERT INTO platform_settings (key, value, group_name, updated_by)
    VALUES (?, ?, ?, 'System')
  `);
  const settings = [
    { key: "platform_name", value: "MohallaShop", group: "general" },
    { key: "platform_tagline", value: "Aapki Apni Dukaan, Instant Delivery", group: "general" },
    { key: "support_email", value: "support@mohallashop.in", group: "general" },
    { key: "support_phone", value: "+91 98260 12345", group: "general" },
    { key: "platform_fee_inr", value: "5", group: "marketplace" },
    { key: "min_order_amount_default", value: "99", group: "marketplace" },
    { key: "seller_commission_pct", value: "5.0", group: "marketplace" },
    { key: "auto_approve_sellers", value: "false", group: "marketplace" },
    { key: "require_gstin", value: "true", group: "marketplace" },
    { key: "two_factor_auth", value: "optional", group: "security" },
    { key: "session_timeout_minutes", value: "120", group: "security" }
  ];
  for (const s of settings) {
    insertSetting.run(s.key, s.value, s.group);
  }
}

// Seed Delivery Zones if empty
const deliveryZonesCount = database.prepare("SELECT COUNT(*) AS count FROM delivery_zones").get().count;
if (deliveryZonesCount === 0) {
  const insertZone = database.prepare(`
    INSERT INTO delivery_zones (name, pincode, area, city, state, delivery_fee, min_order, estimated_time, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  const zones = [
    { name: "Civil Lines & Collectorate", pincode: "476001", area: "Civil Lines", city: "Morena", state: "Madhya Pradesh", fee: 15, min: 99, time: "15-25 mins" },
    { name: "Jiwaji Ganj Commercial Hub", pincode: "476001", area: "Jiwaji Ganj", city: "Morena", state: "Madhya Pradesh", fee: 20, min: 99, time: "20-30 mins" },
    { name: "Gopal Pura Residential", pincode: "476001", area: "Gopal Pura", city: "Morena", state: "Madhya Pradesh", fee: 20, min: 99, time: "20-35 mins" },
    { name: "Porsa Road Sector", pincode: "476001", area: "Porsa Road", city: "Morena", state: "Madhya Pradesh", fee: 25, min: 149, time: "25-40 mins" },
    { name: "Ambah Road Outskirts", pincode: "476001", area: "Ambah Road", city: "Morena", state: "Madhya Pradesh", fee: 25, min: 149, time: "25-40 mins" },
    { name: "Industrial Area & Transport Nagar", pincode: "476001", area: "Industrial Area", city: "Morena", state: "Madhya Pradesh", fee: 30, min: 199, time: "30-45 mins" },
  ];
  for (const z of zones) {
    insertZone.run(z.name, z.pincode, z.area, z.city, z.state, z.fee, z.min, z.time);
  }
}

// Seed Delivery Fleet Partners if empty
const partnersCount = database.prepare("SELECT COUNT(*) AS count FROM delivery_partners").get().count;
if (seedDemo && partnersCount === 0) {
  const insertPartner = database.prepare(`
    INSERT INTO delivery_partners (name, phone, vehicle_type, vehicle_number, status, current_lat, current_lng, active_orders_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const partners = [
    { name: "Rajesh Kushwah", phone: "+91 98260 11122", vehicle: "Bike", number: "MP-06-EA-1234", status: "active", lat: 26.4950, lng: 77.9945, active: 1 },
    { name: "Amit Sharma", phone: "+91 98260 22233", vehicle: "Bike", number: "MP-06-EB-5678", status: "active", lat: 26.4930, lng: 77.9920, active: 0 },
    { name: "Sonu Gurjar", phone: "+91 98260 33344", vehicle: "Scooter", number: "MP-06-EC-9012", status: "active", lat: 26.4980, lng: 77.9960, active: 2 },
  ];
  for (const p of partners) {
    insertPartner.run(p.name, p.phone, p.vehicle, p.number, p.status, p.lat, p.lng, p.active);
  }
}

// Ensure Bhanu delivery partner account exists with password Bhanu@8889
try {
  const existingBhanu = database.prepare("SELECT id FROM delivery_partners WHERE email = 'bhanupratapjonwar@gmail.com' OR phone LIKE '%6263266817%'").get();
  const bcrypt = await import("bcryptjs").then(m => m.default || m);
  const bhanuHash = bcrypt.hashSync("Bhanu@8889", 10);
  if (existingBhanu) {
    database.prepare(`
      UPDATE delivery_partners
      SET name = 'Bhanu Pratap Jonwar',
          email = 'bhanupratapjonwar@gmail.com',
          phone = '6263266817',
          password_hash = ?,
          status = 'active',
          kyc_status = 'approved',
          is_online = 1
      WHERE id = ?
    `).run(bhanuHash, existingBhanu.id);
  } else {
    database.prepare(`
      INSERT INTO delivery_partners (name, phone, email, password_hash, vehicle_type, vehicle_number, city, service_pincode, status, is_online, kyc_status, onboarding_step, rating)
      VALUES ('Bhanu Pratap Jonwar', '6263266817', 'bhanupratapjonwar@gmail.com', ?, 'EV Two Wheeler', 'MP 06 AB 1234', 'Morena', '476001', 'active', 1, 'approved', 4, 4.95)
    `).run(bhanuHash);
  }
} catch (bhanuRiderErr) {
  console.warn("Bhanu rider account initialization notice:", bhanuRiderErr?.message);
}

// Seed sample pending seller application for review testing if only 1 seller exists
const sellersCount = database.prepare("SELECT COUNT(*) AS count FROM sellers").get().count;
if (seedDemo && sellersCount === 1) {
  try {
    const insertPendingSeller = database.prepare(`
      INSERT INTO sellers (
        mobile, email, full_name, store_name, category, description,
        address, city, state, pincode, lat, lng, status, step_progress,
        bank_name, account_number, ifsc_code, account_holder, upi_id,
        gstin, pan_number, fssai_number, open_time, close_time, is_open,
        min_order_amount
      ) VALUES (
        '9826044999', 'verma.sweets@gmail.com', 'Rajesh Verma', 'Verma Sweets & Namkeen', 'Snacks & Packaged Food',
        'Traditional fresh sweets, namkeen, and snacks in Morena.',
        'Shop 15, Station Road Market', 'Morena', 'Madhya Pradesh', '476001', 26.4960, 77.9945, 'under_review', 9,
        'Punjab National Bank', '40920001002345', 'PUNB0123400', 'Rajesh Verma', 'vermasweets@pnb',
        '23ABCPV1234Q1Z1', 'ABCDE5678G', '10019022005678', '08:00 AM', '10:00 PM', 1, 149
      )
    `);
    const result = insertPendingSeller.run();
    const newSellerId = Number(result.lastInsertRowid);

    // Add sample documents
    database.prepare(`
      INSERT INTO seller_documents (seller_id, doc_type, file_name, file_url, status)
      VALUES 
        (?, 'gstin', 'gstin_certificate.pdf', '/documents/verma_gstin.pdf', 'pending'),
        (?, 'pan', 'pan_card.jpg', '/documents/verma_pan.jpg', 'pending'),
        (?, 'fssai', 'fssai_license.pdf', '/documents/verma_fssai.pdf', 'pending'),
        (?, 'bank_proof', 'cancelled_cheque.jpg', '/documents/verma_cheque.jpg', 'pending')
    `).run(newSellerId, newSellerId, newSellerId, newSellerId);
  } catch (err) {
    console.warn("Sample pending seller init:", err.message);
  }
}

// Seed sample notifications and support tickets
const notifCount = database.prepare("SELECT COUNT(*) AS count FROM admin_notifications").get().count;
if (seedDemo && notifCount === 0) {
  database.prepare(`
    INSERT INTO admin_notifications (type, title, message, link, is_read)
    VALUES 
      ('seller_application', 'New Seller Application', 'Verma Sweets & Namkeen submitted documents for verification.', '/sellers', 0),
      ('system_alert', 'System Check', 'All central database services operational.', '/dashboard', 1)
  `).run();
}

const ticketCount = database.prepare("SELECT COUNT(*) AS count FROM admin_support_tickets").get().count;
if (seedDemo && ticketCount === 0) {
  database.prepare(`
    INSERT INTO admin_support_tickets (ticket_number, requester_type, requester_id, requester_name, requester_contact, subject, message, priority, status)
    VALUES 
      ('TKT-1001', 'seller', 1, 'Ramesh Sharma', '+91 98260 11223', 'Bank Account Verification Query', 'Need assistance verifying IFSC update for weekly payout.', 'normal', 'open')
  `).run();
}

// ─── IDEMPOTENT DEVELOPMENT / DEMO SEED MECHANISM ─────────────────────────
export function seedDemoData() {
  try {
    // 1. Ensure Bhanu's Seller Account (bhanupratapjonwar@gmail.com)
    let bhanuSeller = database.prepare("SELECT * FROM sellers WHERE LOWER(email) = ?").get("bhanupratapjonwar@gmail.com");
    if (!bhanuSeller) {
      const defaultPasswordHash = bcrypt.hashSync(crypto.randomBytes(32).toString("hex"), 12);
      const res = database.prepare(`
        INSERT INTO sellers (
          mobile, email, password_hash, full_name, store_name, category, description,
          address, city, state, pincode, lat, lng, status, step_progress,
          open_time, close_time, is_open, auto_accept, delivery_radius_km, min_order_amount
        ) VALUES (
          '6263266817', 'bhanupratapjonwar@gmail.com', ?, 'Bhanu Pratap Jonwar', 'Bhanu Kirana & Daily Needs', 'Grocery',
          'Fresh daily essentials, dairy, pulses, and household items with instant delivery in Morena.',
          'Shop 1, Station Road, Main Market', 'Morena', 'Madhya Pradesh', '476001', 26.4952, 77.9935, 'approved', 9,
          '08:00 AM', '10:00 PM', 1, 1, 5.0, 99
        )
      `).run(defaultPasswordHash);
      bhanuSeller = database.prepare("SELECT * FROM sellers WHERE id = ?").get(res.lastInsertRowid);
    } else {
      database.prepare(`
        UPDATE sellers
        SET store_name = 'Bhanu Kirana & Daily Needs',
            status = 'approved',
            is_open = 1,
            step_progress = 9,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(bhanuSeller.id);
    }

    // 2. Ensure Shop for Bhanu's Seller Account
    let bhanuShop = database.prepare("SELECT * FROM shops WHERE name = ? OR id = ?").get('Bhanu Kirana & Daily Needs', bhanuSeller.shop_id || 6);
    if (!bhanuShop) {
      const shopRes = database.prepare(`
        INSERT INTO shops (name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng, is_open, seller_id)
        VALUES ('Bhanu Kirana & Daily Needs', 'Grocery', 'Grocery', '0.4 km · Morena', '15–25 min', '₹99', 4.9, '/images/1698466632366-09fa1d925de6.jpg', 'Station Road, Civil Lines, Morena', '+91 62632 66817', 26.4952, 77.9935, 1, ?)
      `).run(bhanuSeller.id);
      bhanuShop = database.prepare("SELECT * FROM shops WHERE id = ?").get(shopRes.lastInsertRowid);
    } else {
      database.prepare(`
        UPDATE shops
        SET name = 'Bhanu Kirana & Daily Needs',
            category = 'Grocery',
            tag = 'Grocery',
            is_open = 1,
            seller_id = ?
        WHERE id = ?
      `).run(bhanuSeller.id, bhanuShop.id);
    }

    // Link shop_id in seller record
    database.prepare("UPDATE sellers SET shop_id = ? WHERE id = ?").run(bhanuShop.id, bhanuSeller.id);

    // 3. Ensure Products for Bhanu's Shop
    const prodCount = database.prepare("SELECT COUNT(*) AS count FROM products WHERE shop_id = ?").get(bhanuShop.id).count;
    if (prodCount < 8) {
      const demoProducts = [
        { name: "Aashirvaad Shudh Chakki Atta 5kg", price: 245, oldPrice: 275, mrp: 275, stock: 45, unit: "5 kg", category: "Grocery & Staples", img: "/images/1610725664285-7c57e6eeac3f.jpg" },
        { name: "Amul Taaza Homogenised Toned Milk 1L", price: 72, oldPrice: 75, mrp: 75, stock: 60, unit: "1 L", category: "Dairy, Bread & Eggs", img: "/images/1634141510639-d691d86f47be.jpg" },
        { name: "Fortune Sunlite Refined Sunflower Oil 1L", price: 145, oldPrice: 165, mrp: 165, stock: 35, unit: "1 L", category: "Grocery & Staples", img: "/images/1558618666-fcd25c85cd64.jpg" },
        { name: "Tata Salt Vacuum Evaporated 1kg", price: 28, oldPrice: 30, mrp: 30, stock: 100, unit: "1 kg", category: "Grocery & Staples", img: "/images/1518110925495-5fe2fda0442c.jpg" },
        { name: "Maggi 2-Minute Masala Noodles 4-Pack", price: 56, oldPrice: 60, mrp: 60, stock: 80, unit: "280 g", category: "Snacks & Packaged Food", img: "/images/maggi.jpg" },
        { name: "Parle-G Gold Biscuits 1kg", price: 115, oldPrice: 130, mrp: 130, stock: 50, unit: "1 kg", category: "Snacks & Packaged Food", img: "/images/1558961363-fa8fdf82db35.jpg" },
        { name: "Surf Excel Easy Wash Detergent Powder 1kg", price: 135, oldPrice: 150, mrp: 150, stock: 25, unit: "1 kg", category: "Household Essentials", img: "/categories/household.jpg" },
        { name: "Dettol Original Bathing Soap Bar (3x125g)", price: 148, oldPrice: 165, mrp: 165, stock: 30, unit: "375 g", category: "Personal Care", img: "/images/1584464491033-06628f3a6b7b.jpg" },
        { name: "Taj Mahal Tea 500g", price: 310, oldPrice: 350, mrp: 350, stock: 20, unit: "500 g", category: "Beverages & Juices", img: "/images/1544787219-7f47ccb76574.jpg" },
        { name: "MDH Garam Masala 100g", price: 92, oldPrice: 102, mrp: 102, stock: 40, unit: "100 g", category: "Grocery & Staples", img: "/categories/oil-masala.jpg" },
      ];

      const insProd = database.prepare(`
        INSERT INTO products (shop_id, seller_id, name, price, old_price, mrp, stock, unit, category, image_url, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')
      `);

      for (const p of demoProducts) {
        const existing = database.prepare("SELECT id FROM products WHERE shop_id = ? AND name = ?").get(bhanuShop.id, p.name);
        if (!existing) {
          insProd.run(bhanuShop.id, bhanuSeller.id, p.name, p.price, p.oldPrice, p.mrp, p.stock, p.unit, p.category, p.img);
        }
      }
    }

    // 4. Ensure Realistic Demo Customers
    const demoCustomers = [
      { id: 1, name: "Rahul Sharma", mobile: "9999999999", email: "rahul.sharma@example.com", wallet: 650 },
      { id: 2, name: "Bhanu Pratap", mobile: "9071714268", email: "bhanu@MohallShop.com", wallet: 1250 },
      { id: 3, name: "Priya Patel", mobile: "9815768915", email: "priya.patel@example.com", wallet: 420 },
    ];

    for (const c of demoCustomers) {
      database.prepare(`
        INSERT INTO users (id, name, mobile, email, role, wallet_balance, status)
        VALUES (?, ?, ?, ?, 'customer', ?, 'active')
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          email = COALESCE(users.email, excluded.email),
          role = 'customer',
          wallet_balance = CASE WHEN users.wallet_balance > 0 THEN users.wallet_balance ELSE excluded.wallet_balance END,
          status = 'active'
      `).run(c.id, c.name, c.mobile, c.email, c.wallet);

      // Ensure address for each customer
      const addrExists = database.prepare("SELECT COUNT(*) AS count FROM addresses WHERE user_id = ?").get(c.id).count;
      if (addrExists === 0) {
        database.prepare(`
          INSERT INTO addresses (user_id, name, phone, receiver_name, receiver_phone, house, street, area, city, state, pincode, landmark, tag, is_default)
          VALUES (?, ?, ?, ?, ?, 'House 24, Street 3', 'Civil Lines', 'Mahavirpura', 'Morena', 'Madhya Pradesh', '476001', 'Near City Tower', 'Home', 1)
        `).run(c.id, c.name, c.mobile, c.name, c.mobile);
      }

      // Ensure wallet transaction history
      const txCount = database.prepare("SELECT COUNT(*) AS count FROM wallet_transactions WHERE user_id = ?").get(c.id).count;
      if (txCount === 0) {
        database.prepare(`
          INSERT INTO wallet_transactions (user_id, amount, type, description)
          VALUES 
            (?, 500, 'credit', 'Welcome Cashback Added to Wallet'),
            (?, ?, 'credit', 'Online Wallet Top-up via UPI')
        `).run(c.id, c.id, Math.max(0, c.wallet - 500));
      }
    }

    // 5. Ensure Demo Orders for Bhanu's Store across ALL Lifecycle States
    const shopOrdersCount = database.prepare("SELECT COUNT(*) AS count FROM orders WHERE shop_name = ?").get(bhanuShop.name).count;
    if (shopOrdersCount < 6) {
      const demoOrders = [
        {
          num: "MM-2026-1001",
          userId: 1,
          status: "pending_seller_confirmation",
          total: 317,
          method: "cod",
          payStatus: "pending",
          items: [
            { name: "Aashirvaad Shudh Chakki Atta 5kg", price: 245, qty: 1 },
            { name: "Amul Taaza Homogenised Toned Milk 1L", price: 72, qty: 1 },
          ],
          timeline: [
            { status: "pending_seller_confirmation", title: "Order Placed", desc: "Customer placed order. Waiting for shopkeeper confirmation.", role: "customer" },
          ],
        },
        {
          num: "MM-2026-1002",
          userId: 3,
          status: "seller_accepted",
          total: 173,
          method: "upi",
          payStatus: "completed",
          items: [
            { name: "Fortune Sunlite Refined Sunflower Oil 1L", price: 145, qty: 1 },
            { name: "Tata Salt Vacuum Evaporated 1kg", price: 28, qty: 1 },
          ],
          timeline: [
            { status: "pending_seller_confirmation", title: "Order Placed", desc: "Customer placed order via UPI.", role: "customer" },
            { status: "seller_accepted", title: "Order Accepted", desc: "Shopkeeper confirmed the order.", role: "seller" },
          ],
        },
        {
          num: "MM-2026-1003",
          userId: 2,
          status: "preparing",
          total: 482,
          method: "cod",
          payStatus: "pending",
          items: [
            { name: "Maggi 2-Minute Masala Noodles 4-Pack", price: 56, qty: 1 },
            { name: "Taj Mahal Tea 500g", price: 310, qty: 1 },
            { name: "Parle-G Gold Biscuits 1kg", price: 115, qty: 1 },
          ],
          timeline: [
            { status: "pending_seller_confirmation", title: "Order Placed", desc: "Customer placed order.", role: "customer" },
            { status: "seller_accepted", title: "Order Accepted", desc: "Shopkeeper confirmed the order.", role: "seller" },
            { status: "preparing", title: "Preparing Order", desc: "Items are being packed safely.", role: "seller" },
          ],
        },
        {
          num: "MM-2026-1004",
          userId: 1,
          status: "ready_for_pickup",
          total: 135,
          method: "upi",
          payStatus: "completed",
          items: [
            { name: "Surf Excel Easy Wash Detergent Powder 1kg", price: 135, qty: 1 },
          ],
          timeline: [
            { status: "pending_seller_confirmation", title: "Order Placed", desc: "Customer placed order.", role: "customer" },
            { status: "seller_accepted", title: "Order Accepted", desc: "Shopkeeper confirmed the order.", role: "seller" },
            { status: "preparing", title: "Preparing Order", desc: "Packing complete.", role: "seller" },
            { status: "ready_for_pickup", title: "Order Ready", desc: "Package ready for doorstep pickup.", role: "seller" },
          ],
        },
        {
          num: "MM-2026-1005",
          userId: 3,
          status: "out_for_delivery",
          total: 393,
          method: "cod",
          payStatus: "pending",
          items: [
            { name: "Dettol Original Bathing Soap Bar (3x125g)", price: 148, qty: 1 },
            { name: "Aashirvaad Shudh Chakki Atta 5kg", price: 245, qty: 1 },
          ],
          timeline: [
            { status: "pending_seller_confirmation", title: "Order Placed", desc: "Customer placed order.", role: "customer" },
            { status: "seller_accepted", title: "Order Accepted", desc: "Shopkeeper confirmed.", role: "seller" },
            { status: "preparing", title: "Preparing Order", desc: "Packed.", role: "seller" },
            { status: "out_for_delivery", title: "Out for Delivery", desc: "Delivery partner is on the way.", role: "seller" },
          ],
        },
        {
          num: "MM-2026-1006",
          userId: 1,
          status: "delivered",
          total: 338,
          method: "upi",
          payStatus: "completed",
          items: [
            { name: "Taj Mahal Tea 500g", price: 310, qty: 1 },
            { name: "Tata Salt Vacuum Evaporated 1kg", price: 28, qty: 1 },
          ],
          timeline: [
            { status: "pending_seller_confirmation", title: "Order Placed", desc: "Order placed.", role: "customer" },
            { status: "seller_accepted", title: "Order Accepted", desc: "Accepted.", role: "seller" },
            { status: "out_for_delivery", title: "Out for Delivery", desc: "On the way.", role: "seller" },
            { status: "delivered", title: "Delivered", desc: "Order successfully delivered to customer.", role: "seller" },
          ],
        },
        {
          num: "MM-2026-1007",
          userId: 2,
          status: "cancelled",
          total: 245,
          method: "cod",
          payStatus: "cancelled",
          items: [
            { name: "Aashirvaad Shudh Chakki Atta 5kg", price: 245, qty: 1 },
          ],
          timeline: [
            { status: "pending_seller_confirmation", title: "Order Placed", desc: "Order placed.", role: "customer" },
            { status: "cancelled", title: "Order Cancelled", desc: "Customer cancelled before preparation.", role: "customer" },
          ],
        },
        {
          num: "MM-2026-1008",
          userId: 3,
          status: "seller_rejected",
          total: 72,
          method: "upi",
          payStatus: "refunded",
          items: [
            { name: "Amul Taaza Homogenised Toned Milk 1L", price: 72, qty: 1 },
          ],
          timeline: [
            { status: "pending_seller_confirmation", title: "Order Placed", desc: "Order placed.", role: "customer" },
            { status: "seller_rejected", title: "Order Declined", desc: "Store temporarily out of fresh batch. Refund issued to wallet.", role: "seller" },
          ],
        },
      ];

      const insOrder = database.prepare(`
        INSERT INTO orders (
          order_number, user_id, address_id, seller_id, shop_id, shop_name, shop_address, shop_phone, shop_image,
          items_total, delivery_fee, platform_fee, total, payment_method, payment_status,
          order_status, delivery_status, delivery_address_snapshot
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 5, ?, ?, ?, ?, ?, ?)
      `);

      const insItem = database.prepare(`
        INSERT INTO order_items (order_id, product_id, quantity, price, order_number, product_name, mrp, total, shop_name)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const insTracking = database.prepare(`
        INSERT INTO order_tracking (order_id, order_number, status, title, description, actor_role)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      for (const ord of demoOrders) {
        const existing = database.prepare("SELECT id FROM orders WHERE order_number = ?").get(ord.num);
        if (!existing) {
          const addrSnapshot = JSON.stringify({
            name: ord.userId === 1 ? "Rahul Sharma" : ord.userId === 2 ? "Bhanu Pratap" : "Priya Patel",
            phone: ord.userId === 1 ? "9999999999" : ord.userId === 2 ? "9071714268" : "9815768915",
            house: "Flat 202, Civil Lines",
            street: "Station Road",
            area: "Mahavirpura",
            city: "Morena",
            state: "Madhya Pradesh",
            pincode: "476001",
          });

          const itemsSum = ord.items.reduce((s, i) => s + i.price * i.qty, 0);

          const userAddr = database.prepare("SELECT id FROM addresses WHERE user_id = ? LIMIT 1").get(ord.userId);
          const validAddrId = userAddr ? userAddr.id : (database.prepare("SELECT id FROM addresses LIMIT 1").get()?.id || 8);

          const res = insOrder.run(
            ord.num, ord.userId, validAddrId, bhanuSeller.id, bhanuShop.id, bhanuShop.name,
            bhanuShop.address, bhanuShop.phone, bhanuShop.image_url,
            itemsSum, ord.total, ord.method, ord.payStatus,
            ord.status, ord.status === "delivered" ? "delivered" : ord.status === "out_for_delivery" ? "out_for_delivery" : "pending",
            addrSnapshot
          );
          const orderId = Number(res.lastInsertRowid);

          for (const item of ord.items) {
            const prod = database.prepare("SELECT id FROM products WHERE shop_id = ? AND name = ?").get(bhanuShop.id, item.name);
            const pId = prod ? prod.id : (database.prepare("SELECT id FROM products WHERE shop_id = ? LIMIT 1").get(bhanuShop.id)?.id || 1);
            insItem.run(orderId, pId, item.qty, item.price, ord.num, item.name, Math.round(item.price * 1.15), item.price * item.qty, bhanuShop.name);
          }

          for (const t of ord.timeline) {
            insTracking.run(orderId, ord.num, t.status, t.title, t.desc, t.role);
          }
        }
      }
    }

    // 6. Idempotent image association repair for existing test products and shops
    try {
      database.prepare(`
        UPDATE products SET image_url = '/images/1634141510639-d691d86f47be.jpg' 
        WHERE (LOWER(name) LIKE '%milk%' OR LOWER(name) LIKE '%dairy%') 
          AND (image_url LIKE '%1542838132%' OR image_url LIKE '%1604719312566%')
      `).run();

      database.prepare(`
        UPDATE products SET image_url = '/categories/bakery-bread.jpg' 
        WHERE LOWER(name) LIKE '%bread%' 
          AND (image_url LIKE '%1542838132%' OR image_url LIKE '%1604719312566%')
      `).run();

      database.prepare(`
        UPDATE products SET image_url = '/images/1558961363-fa8fdf82db35.jpg' 
        WHERE (LOWER(name) LIKE '%biscuit%' OR LOWER(name) LIKE '%parle%') 
          AND (image_url LIKE '%1542838132%' OR image_url LIKE '%1604719312566%')
      `).run();

      database.prepare(`
        UPDATE products SET image_url = '/images/1610725664285-7c57e6eeac3f.jpg' 
        WHERE LOWER(name) LIKE '%atta%' 
          AND (image_url LIKE '%1604719312566%' OR image_url LIKE '%1542838132%')
      `).run();

      database.prepare(`
        UPDATE products SET image_url = '/images/1558618666-fcd25c85cd64.jpg' 
        WHERE (LOWER(name) LIKE '%oil%' OR LOWER(name) LIKE '%sunflower%') 
          AND (image_url LIKE '%1604719312566%' OR image_url LIKE '%1542838132%')
      `).run();

      database.prepare(`
        UPDATE products SET image_url = '/images/1518110925495-5fe2fda0442c.jpg' 
        WHERE LOWER(name) LIKE '%salt%' 
          AND (image_url LIKE '%1604719312566%' OR image_url LIKE '%1542838132%')
      `).run();

      database.prepare(`
        UPDATE products SET image_url = '/images/maggi.jpg' 
        WHERE (LOWER(name) LIKE '%maggi%' OR LOWER(name) LIKE '%noodles%') 
          AND (image_url LIKE '%1542838132%' OR image_url LIKE '%1604719312566%')
      `).run();

      database.prepare(`
        UPDATE products SET image_url = '/categories/household.jpg' 
        WHERE (LOWER(name) LIKE '%detergent%' OR LOWER(name) LIKE '%surf%') 
          AND (image_url LIKE '%1604719312566%' OR image_url LIKE '%1542838132%')
      `).run();

      database.prepare(`
        UPDATE products SET image_url = '/images/1584464491033-06628f3a6b7b.jpg' 
        WHERE (LOWER(name) LIKE '%soap%' OR LOWER(name) LIKE '%dettol%') 
          AND (image_url LIKE '%1542838132%' OR image_url LIKE '%1604719312566%')
      `).run();

      database.prepare(`
        UPDATE products SET image_url = '/images/1544787219-7f47ccb76574.jpg' 
        WHERE LOWER(name) LIKE '%tea%' 
          AND (image_url LIKE '%1604719312566%' OR image_url LIKE '%1542838132%')
      `).run();

      database.prepare(`
        UPDATE products SET image_url = '/categories/oil-masala.jpg' 
        WHERE LOWER(name) LIKE '%masala%' 
          AND (image_url LIKE '%1604719312566%' OR image_url LIKE '%photo-1542838132%')
      `).run();

      // Repair shop images
      database.prepare(`
        UPDATE shops SET image_url = '/images/1698466632366-09fa1d925de6.jpg' 
        WHERE LOWER(name) LIKE '%bhanu kirana%'
      `).run();
      database.prepare(`
        UPDATE shops SET image_url = '/images/1655522060985-6769176edff7.jpg' 
        WHERE LOWER(name) LIKE '%ramesh kirana%' AND (image_url LIKE '%1604719312566%' OR image_url IS NULL)
      `).run();
      database.prepare(`
        UPDATE shops SET image_url = '/images/1654245201134-49f7e8115817.jpg' 
        WHERE LOWER(name) LIKE '%sharma kirana%' AND (image_url LIKE '%1604719312566%' OR image_url IS NULL)
      `).run();
    } catch (err) {
      console.warn("Product & shop image repair query error:", err.message);
    }

    console.log("Demo seed successfully verified for Seller:", bhanuSeller.email, "Shop:", bhanuShop.name);
  } catch (err) {
    console.warn("Demo seed error:", err.message);
  }
}

// Execute demo seed on startup
if (process.env.SEED_DEMO_DATA === "true" && process.env.NODE_ENV !== "production") seedDemoData();

const summary = database
  .prepare(
    `
  SELECT (SELECT COUNT(*) FROM users) AS users,
         (SELECT COUNT(*) FROM addresses) AS addresses,
         (SELECT COUNT(*) FROM shops) AS shops,
         (SELECT COUNT(*) FROM products) AS products,
         (SELECT COUNT(*) FROM cart_items) AS cart_items,
         (SELECT COUNT(*) FROM orders) AS orders,
         (SELECT COUNT(*) FROM sellers) AS sellers,
         (SELECT COUNT(*) FROM admin_users) AS admin_users,
         (SELECT COUNT(*) FROM admin_roles) AS admin_roles
`,
  )
  .get();

console.log(`MohallShop database initialized: ${databasePath}`);
console.log(summary);

export { database };
