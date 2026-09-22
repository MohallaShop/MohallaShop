import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";

const databasePath = resolve("data/mohallamart.sqlite");
await mkdir(dirname(databasePath), { recursive: true });

const database = new DatabaseSync(databasePath);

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
`);

// Safe migrations to add missing columns to existing tables if needed
function addColumnIfNotExists(table, columnDef) {
  try {
    database.exec(`ALTER TABLE ${table} ADD COLUMN ${columnDef};`);
  } catch {
    // Column already exists or table doesn't support alter
  }
}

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
addColumnIfNotExists("orders", "updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP");

addColumnIfNotExists("order_items", "order_number TEXT");
addColumnIfNotExists("order_items", "product_name TEXT");
addColumnIfNotExists("order_items", "mrp INTEGER");
addColumnIfNotExists("order_items", "total INTEGER DEFAULT 0");
addColumnIfNotExists("order_items", "shop_name TEXT");
addColumnIfNotExists("order_items", "img TEXT");
addColumnIfNotExists("order_items", "emoji TEXT");
addColumnIfNotExists("cart_items", "unit TEXT");

// Ensure default user exists
try {
  database.prepare(`
    INSERT OR IGNORE INTO users (id, name, mobile, email) 
    VALUES (1, 'Bhanu Pratap', '9876543210', 'bhanu@mohallamart.com')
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
      1, '9826011223', 'ramesh.kirana@mohallamart.com', 'Ramesh Sharma', 'Ramesh Kirana Store', 'Grocery',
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

// Seed Single Authorized Super Admin User (bhanujonwar)
const adminInitialPassword = process.env.ADMIN_INITIAL_PASSWORD || "Bhanu@8889";
const bhanuAdmin = database.prepare("SELECT * FROM admin_users WHERE username = ?").get("bhanujonwar");
const adminHash = bcrypt.hashSync(adminInitialPassword, 10);

if (!bhanuAdmin) {
  database.prepare("DELETE FROM admin_users").run();
  database.prepare(`
    INSERT INTO admin_users (username, email, password_hash, name, role, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run("bhanujonwar", "bhanupratapjonwar@gmail.com", adminHash, "Bhanu Pratap Jonwar", "SUPER_ADMIN", "active");
} else {
  database.prepare("UPDATE admin_users SET email = 'bhanupratapjonwar@gmail.com', password_hash = ?, role = 'SUPER_ADMIN', status = 'active' WHERE username = ?").run(adminHash, "bhanujonwar");
  database.prepare("DELETE FROM admin_users WHERE username != 'bhanujonwar'").run();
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

// Seed sample pending seller application for review testing if only 1 seller exists
const sellersCount = database.prepare("SELECT COUNT(*) AS count FROM sellers").get().count;
if (sellersCount === 1) {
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
if (notifCount === 0) {
  database.prepare(`
    INSERT INTO admin_notifications (type, title, message, link, is_read)
    VALUES 
      ('seller_application', 'New Seller Application', 'Verma Sweets & Namkeen submitted documents for verification.', '/sellers', 0),
      ('system_alert', 'System Check', 'All central database services operational.', '/dashboard', 1)
  `).run();
}

const ticketCount = database.prepare("SELECT COUNT(*) AS count FROM admin_support_tickets").get().count;
if (ticketCount === 0) {
  database.prepare(`
    INSERT INTO admin_support_tickets (ticket_number, requester_type, requester_id, requester_name, requester_contact, subject, message, priority, status)
    VALUES 
      ('TKT-1001', 'seller', 1, 'Ramesh Sharma', '+91 98260 11223', 'Bank Account Verification Query', 'Need assistance verifying IFSC update for weekly payout.', 'normal', 'open')
  `).run();
}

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

console.log(`MohallaMart database initialized: ${databasePath}`);
console.log(summary);

export { database };

