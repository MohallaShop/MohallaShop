import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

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

const summary = database
  .prepare(
    `
  SELECT (SELECT COUNT(*) FROM users) AS users,
         (SELECT COUNT(*) FROM addresses) AS addresses,
         (SELECT COUNT(*) FROM shops) AS shops,
         (SELECT COUNT(*) FROM products) AS products,
         (SELECT COUNT(*) FROM cart_items) AS cart_items,
         (SELECT COUNT(*) FROM orders) AS orders,
         (SELECT COUNT(*) FROM sellers) AS sellers
`,
  )
  .get();

console.log(`MohallaMart database initialized: ${databasePath}`);
console.log(summary);

export { database };
