import assert from "node:assert";
import { DatabaseSync } from "node:sqlite";
import {
  calculateProductRanking,
  getRankingConfig,
  updateRankingConfig,
  recordProductEvent,
  setProductRankingOverride,
  removeProductRankingOverride,
  applySellerDiversity,
  invalidateRankingCache,
} from "../server/ranking-engine.mjs";

console.log("==================================================");
console.log("RUNNING DEMAND-FIRST PRODUCT RANKING ENGINE SUITE");
console.log("==================================================");

// In-memory test database for clean isolated verification
const db = new DatabaseSync(":memory:");

// Initialize database schema
db.exec(`
  CREATE TABLE shops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    seller_id INTEGER,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    distance TEXT DEFAULT '0.5 km',
    delivery_time TEXT DEFAULT '15 mins',
    is_open INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE sellers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER,
    name TEXT,
    status TEXT DEFAULT 'approved'
  );

  CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shop_id INTEGER NOT NULL REFERENCES shops(id),
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    old_price INTEGER,
    stock INTEGER NOT NULL DEFAULT 50,
    category TEXT DEFAULT 'Grocery',
    status TEXT DEFAULT 'published'
  );

  CREATE TABLE orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    order_status TEXT NOT NULL DEFAULT 'delivered',
    payment_status TEXT NOT NULL DEFAULT 'completed',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    total INTEGER NOT NULL
  );

  CREATE TABLE platform_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE product_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    product_id INTEGER NOT NULL,
    seller_id INTEGER,
    session_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    event_timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    delivery_zone_id INTEGER
  );

  CREATE TABLE product_profit_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL UNIQUE,
    seller_id INTEGER,
    calculation_period TEXT NOT NULL DEFAULT '7d',
    platform_contribution REAL NOT NULL DEFAULT 0.0,
    seller_contribution REAL NOT NULL DEFAULT 0.0,
    contribution_margin REAL NOT NULL DEFAULT 0.0,
    unit_cogs REAL DEFAULT NULL,
    data_completeness TEXT NOT NULL DEFAULT 'complete',
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE product_ranking_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL UNIQUE,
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

  CREATE TABLE ranking_config (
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

  CREATE TABLE product_ranking_daily (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    snapshot_date TEXT NOT NULL,
    final_score REAL NOT NULL,
    ranking_position INTEGER NOT NULL,
    demand_metrics TEXT,
    contribution_metrics TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE product_ranking_overrides (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL UNIQUE,
    override_type TEXT NOT NULL,
    pin_position INTEGER DEFAULT NULL,
    reason TEXT,
    admin_id INTEGER,
    admin_name TEXT,
    expires_at TEXT DEFAULT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// Platform settings
db.prepare("INSERT INTO platform_settings (key, value) VALUES ('seller_commission_pct', '10.0')").run();
db.prepare("INSERT INTO platform_settings (key, value) VALUES ('platform_fee_inr', '5')").run();

// Seed test shops & sellers
db.prepare("INSERT INTO shops (id, seller_id, name, category, is_open) VALUES (1, 1, 'Shop Alpha', 'Grocery', 1)").run();
db.prepare("INSERT INTO shops (id, seller_id, name, category, is_open) VALUES (2, 2, 'Shop Beta', 'Grocery', 1)").run();
db.prepare("INSERT INTO sellers (id, shop_id, name, status) VALUES (1, 1, 'Seller 1', 'approved')").run();
db.prepare("INSERT INTO sellers (id, shop_id, name, status) VALUES (2, 2, 'Seller 2', 'approved')").run();

// Seed 6 products representing key business classes
// P1: High Demand + High Profit (Star Candidate)
db.prepare("INSERT INTO products (id, shop_id, name, price, stock, category) VALUES (1, 1, 'Star Flour 5kg', 250, 40, 'Grocery')").run();
// P2: High Demand + Low Profit (Customer Favorite)
db.prepare("INSERT INTO products (id, shop_id, name, price, stock, category) VALUES (2, 1, 'Sugar 1kg', 40, 50, 'Grocery')").run();
// P3: Low Demand + High Profit (Profit Opportunity)
db.prepare("INSERT INTO products (id, shop_id, name, price, stock, category) VALUES (3, 2, 'Organic Saffron 1g', 450, 20, 'Grocery')").run();
// P4: Low Demand + Low Profit (Low Performer)
db.prepare("INSERT INTO products (id, shop_id, name, price, stock, category) VALUES (4, 2, 'Matches Pack', 10, 15, 'Grocery')").run();
// P5: Out-of-Stock Product
db.prepare("INSERT INTO products (id, shop_id, name, price, stock, category) VALUES (5, 1, 'Basmati Rice 5kg', 500, 0, 'Grocery')").run();
// P6: New Product (Zero sales)
db.prepare("INSERT INTO products (id, shop_id, name, price, stock, category) VALUES (6, 2, 'New Exotic Tea', 180, 25, 'Grocery')").run();

// Verified orders
// Order 1 (P1 & P2, 2 days ago)
db.prepare("INSERT INTO orders (id, order_number, user_id, order_status, payment_status, created_at) VALUES (1, 'ORD-01', 101, 'delivered', 'completed', datetime('now', '-2 days'))").run();
db.prepare("INSERT INTO order_items (order_id, product_id, quantity, total) VALUES (1, 1, 6, 1500)").run();
db.prepare("INSERT INTO order_items (order_id, product_id, quantity, total) VALUES (1, 2, 5, 200)").run();

// Order 2 (P1 & P2, 1 day ago)
db.prepare("INSERT INTO orders (id, order_number, user_id, order_status, payment_status, created_at) VALUES (2, 'ORD-02', 102, 'delivered', 'completed', datetime('now', '-1 day'))").run();
db.prepare("INSERT INTO order_items (order_id, product_id, quantity, total) VALUES (2, 1, 4, 1000)").run();
db.prepare("INSERT INTO order_items (order_id, product_id, quantity, total) VALUES (2, 2, 4, 160)").run();

// Order 3 (P4, 5 days ago)
db.prepare("INSERT INTO orders (id, order_number, user_id, order_status, payment_status, created_at) VALUES (3, 'ORD-03', 103, 'delivered', 'completed', datetime('now', '-5 days'))").run();
db.prepare("INSERT INTO order_items (order_id, product_id, quantity, total) VALUES (3, 4, 1, 10)").run();

// Cancelled Order (should NOT be counted)
db.prepare("INSERT INTO orders (id, order_number, user_id, order_status, payment_status, created_at) VALUES (4, 'ORD-CANCELLED', 104, 'cancelled', 'completed', datetime('now', '-1 day'))").run();
db.prepare("INSERT INTO order_items (order_id, product_id, quantity, total) VALUES (4, 4, 50, 500)").run();

// Fully Refunded Order (should NOT be counted)
db.prepare("INSERT INTO orders (id, order_number, user_id, order_status, payment_status, created_at) VALUES (5, 'ORD-REFUNDED', 105, 'delivered', 'refunded', datetime('now', '-1 day'))").run();
db.prepare("INSERT INTO order_items (order_id, product_id, quantity, total) VALUES (5, 4, 30, 300)").run();

// Product events for Bayesian conversion testing
recordProductEvent(db, { customerId: 101, productId: 1, sellerId: 1, sessionId: "sess-1", eventType: "view" });
recordProductEvent(db, { customerId: 101, productId: 1, sellerId: 1, sessionId: "sess-1", eventType: "purchase" });

console.log("\n[TEST 1] Calculate Product Ranking & Verify Formula Execution");
const ranking = calculateProductRanking(db, { forceRefresh: true });
assert.strictEqual(ranking.success, true, "Ranking calculation must succeed");
assert.strictEqual(ranking.totalProducts, 6, "Must evaluate all 6 products");
console.log("✓ Calculated 6 products successfully");

console.log("\n[TEST 2] High Demand + High Profit (Star Product)");
const p1 = ranking.products.find((p) => p.id === 1);
assert.ok(p1.scores.demand >= 60, `P1 demand score must be >= 60, got ${p1.scores.demand}`);
assert.ok(p1.scores.profit >= 55, `P1 profit score must be >= 55, got ${p1.scores.profit}`);
assert.strictEqual(p1.ranking_class, "star_product", "P1 must be classified as star_product");
console.log("✓ P1 correctly identified as Star Product with high demand & profit");

console.log("\n[TEST 3] Out-of-Stock Gating");
const p5 = ranking.products.find((p) => p.id === 5);
assert.strictEqual(p5.scores.availability, 0, "Out-of-stock product availability score must be 0");
assert.ok(p5.scores.final <= 20, "Out-of-stock product final score must be gated down");
console.log("✓ Out-of-stock product gated down with availability score 0");

console.log("\n[TEST 4] Excluded Cancelled and Refunded Orders");
const p4 = ranking.products.find((p) => p.id === 4);
assert.strictEqual(p4.metrics.unitsSold7d, 1, `Cancelled and refunded orders must not be counted. Expected 1 unit, got ${p4.metrics.unitsSold7d}`);
console.log("✓ Cancelled and refunded orders strictly excluded from 7-day demand");

console.log("\n[TEST 5] New Product with Zero Sales");
const p6 = ranking.products.find((p) => p.id === 6);
assert.strictEqual(p6.ranking_class, "new_product", "P6 with 0 sales must be classified as new_product");
assert.strictEqual(p6.metrics.unitsSold7d, 0, "P6 units sold must be 0");
console.log("✓ New product baseline handled gracefully without division by zero");

console.log("\n[TEST 6] Bayesian Conversion Smoothing");
assert.ok(p1.scores.conversion > 0 && p1.scores.conversion <= 100, "Conversion score must be normalized 0-100");
console.log(`✓ Bayesian conversion smoothing normalized P1 score to ${p1.scores.conversion}`);

console.log("\n[TEST 7] Sales Momentum Calculation (Recent 3d vs Prior 4d)");
assert.ok(p1.scores.momentum >= 50, `P1 recent sales should yield positive momentum (>= 50), got ${p1.scores.momentum}`);
console.log(`✓ Momentum score for P1: ${p1.scores.momentum}`);

console.log("\n[TEST 8] Manual Admin Pin Override");
setProductRankingOverride(db, { productId: 3, overrideType: "pin", pinPosition: 1, reason: "Promoted Campaign" }, { name: "Admin" });
const pinRanking = calculateProductRanking(db, { forceRefresh: true });
assert.strictEqual(pinRanking.products[0].id, 3, "Pinned product 3 must appear at Rank #1");
assert.strictEqual(pinRanking.products[0].override_type, "pin", "Override type must be pin");
console.log("✓ Admin pin override placed Product 3 at Rank #1");

console.log("\n[TEST 9] Manual Admin Override Removal");
removeProductRankingOverride(db, 3);
const unpinRanking = calculateProductRanking(db, { forceRefresh: true });
assert.strictEqual(unpinRanking.products[0].id, 1, "After removing pin, natural top Star product 1 must be Rank #1");
console.log("✓ Admin override cleared, natural demand ranking restored");

console.log("\n[TEST 10] Seller Diversity Protection");
const sameSellerList = [
  { id: 101, seller_id: 1, name: "A1" },
  { id: 102, seller_id: 1, name: "A2" },
  { id: 103, seller_id: 1, name: "A3" },
  { id: 104, seller_id: 2, name: "B1" },
  { id: 105, seller_id: 1, name: "A4" },
];
const diversified = applySellerDiversity(sameSellerList, 2);
// After A1 and A2, A3 is deferred until B1
assert.strictEqual(diversified[0].id, 101);
assert.strictEqual(diversified[1].id, 102);
assert.strictEqual(diversified[2].id, 104, "Seller B1 should be interleaved to break 3 consecutive seller A items");
console.log("✓ Seller diversity interleave prevented single seller dominance");

console.log("\n[TEST 11] Configurable Weights Update Validation");
assert.throws(() => {
  updateRankingConfig(db, {
    scoring_weights: { demand: 0.80, conversion: 0.10, profit: 0.10, momentum: 0.10, availability: 0.10 }, // sums to 1.20
  });
}, /must sum to 100%/, "Must reject invalid weight sums");

const updatedConfig = updateRankingConfig(db, {
  scoring_weights: { demand: 0.60, conversion: 0.10, profit: 0.15, momentum: 0.10, availability: 0.05 }, // sums to 1.00
});
assert.strictEqual(updatedConfig.scoring_weights.demand, 0.60, "Config demand weight must be updated to 0.60");
console.log("✓ Config validation strictly enforces 100% sum and saves updates");

console.log("\n[TEST 12] Cache Invalidation Test");
invalidateRankingCache();
const recached = calculateProductRanking(db);
assert.ok(recached.timestamp > 0, "Recached ranking must produce valid timestamp");
console.log("✓ Ranking cache invalidation works as expected");

console.log("\n==================================================");
console.log("ALL 12 CORE DEMAND-FIRST ENGINE TEST SUITES PASSED!");
console.log("==================================================");
