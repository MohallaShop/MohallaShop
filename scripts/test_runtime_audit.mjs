if (process.env.ALLOW_DISPOSABLE_DB_TESTS !== "true") { console.error("This legacy suite mutates records. Use a disposable test project and explicitly set ALLOW_DISPOSABLE_DB_TESTS=true."); process.exit(1); }
import assert from "node:assert";
import { supabaseAdmin, supabase } from "../server/supabase.mjs";

const client = supabaseAdmin || supabase;

const API = "http://localhost:8787/api";

async function runRuntimeAudit() {
  console.log("==================================================");
  console.log("MohallShop RUNTIME DATABASE AUDIT TEST");
  console.log("Primary Database: Supabase PostgreSQL");
  console.log("==================================================");

  // 1. Health Check
  const healthRes = await fetch(`${API}/health`);
  assert.strictEqual(healthRes.status, 200);
  const health = await healthRes.json();
  console.log("✓ 1. Backend Health Check:", health);
  assert.strictEqual(health.primaryDatabase, "supabase-postgresql");

  // 2. Catalog Reads (Shops & Products directly from Supabase)
  const shopsRes = await fetch(`${API}/shops`);
  assert.strictEqual(shopsRes.status, 200);
  const shopsData = await shopsRes.json();
  assert(Array.isArray(shopsData.shops) && shopsData.shops.length >= 4, "Shops must be loaded from Supabase");
  console.log(`✓ 2. Shops read from Supabase: ${shopsData.shops.length} shops loaded`);

  const prodsRes = await fetch(`${API}/products`);
  assert.strictEqual(prodsRes.status, 200);
  const prodsData = await prodsRes.json();
  assert(Array.isArray(prodsData.products) && prodsData.products.length >= 34, "Products must be loaded from Supabase");
  console.log(`✓ 3. Products read from Supabase: ${prodsData.products.length} products loaded`);

  // 3. User Identity Isolation & Wrong Mobile Bug Prevention Test
  // Real registered Supabase auth.users UUIDs to ensure foreign key validity
  const user1Uuid = "c7156181-07e1-4818-9df6-bb7039778a00";
  const user2Uuid = "5dd4620d-69f5-4077-82f8-326b706bf608";

  // Ensure clean state before testing
  await client.from("addresses").delete().eq("user_id", user1Uuid);
  await client.from("cart_items").delete().eq("user_id", user1Uuid);
  await client.from("orders").delete().eq("user_id", user1Uuid);

  console.log("\n--- Testing User 1 (UUID: " + user1Uuid + ") ---");
  // User 1 starts with no addresses
  const u1EmptyAddrs = await fetch(`${API}/addresses?userId=${user1Uuid}`).then((r) => r.json());
  assert.strictEqual(u1EmptyAddrs.addresses.length, 0, "New UUID must NOT receive user 1 fallback addresses!");
  console.log("✓ 4. Zero cross-talk: New UUID receives 0 addresses (NOT fallback to user 1)");

  // User 1 creates an address
  const u1AddrRes = await fetch(`${API}/addresses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: user1Uuid,
      name: "Rohit Verma",
      phone: "9123456780",
      house: "House 101",
      street: "MG Road",
      area: "Civil Lines",
      city: "Morena",
      state: "Madhya Pradesh",
      pincode: "476001",
      tag: "Home",
      is_default: true,
    }),
  });
  assert.strictEqual(u1AddrRes.status, 201);
  const u1AddrData = await u1AddrRes.json();
  console.log("✓ 5. Address created for User 1 in Supabase:", u1AddrData.address.name, u1AddrData.address.phone);

  // Verify in Supabase directly
  const { data: sbAddr } = await client.from("addresses").select("*").eq("user_id", user1Uuid).single();
  assert(sbAddr, "Address must exist in Supabase addresses table with UUID user_id");
  assert.strictEqual(sbAddr.name, "Rohit Verma");
  assert.strictEqual(sbAddr.phone, "9123456780");
  console.log("✓ 6. Verified directly in Supabase PostgreSQL addresses table: user_id =", sbAddr.user_id);

  console.log("\n--- Testing User 2 (UUID: " + user2Uuid + ") ---");
  // User 2 must see zero addresses (cannot see User 1's address or legacy address)
  const u2Addrs = await fetch(`${API}/addresses?userId=${user2Uuid}`).then((r) => r.json());
  assert.strictEqual(u2Addrs.addresses.length, 0, "User 2 must NOT see User 1's address!");
  console.log("✓ 7. Isolation verified: User 2 sees 0 addresses (complete isolation from User 1)");

  // 4. Cart Write & Read for User 1
  console.log("\n--- Testing Cart & Checkout with Supabase ---");
  const cartAddRes = await fetch(`${API}/cart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: user1Uuid,
      name: "Amul Taaza Milk 500ml",
      price: 27,
      mrp: 30,
      shop: "Ramesh Kirana Store",
      qty: 2,
    }),
  });
  assert.strictEqual(cartAddRes.status, 200);
  console.log("✓ 8. Item added to Cart in Supabase for User 1");

  // Verify directly in Supabase cart_items
  const { data: sbCart } = await client.from("cart_items").select("*").eq("user_id", user1Uuid);
  assert(sbCart.length > 0, "Cart item must exist in Supabase cart_items table");
  console.log("✓ 9. Verified directly in Supabase PostgreSQL cart_items table: rows =", sbCart.length);

  // 5. Order Creation for User 1
  const orderPayload = {
    userId: user1Uuid,
    idempotencyKey: `idem-audit-${Date.now()}`,
    shopName: "Ramesh Kirana Store",
    shopAddress: "Civil Lines, Morena",
    shopPhone: "+91 98260 12345",
    items: sbCart,
    itemsTotal: 54,
    deliveryFee: 40,
    packagingFee: 7,
    platformFee: 6,
    discount: 0,
    taxes: 0,
    total: 107,
    paymentMethod: "cod",
    deliveryAddress: sbAddr,
  };

  const orderRes = await fetch(`${API}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(orderPayload),
  });
  assert.strictEqual(orderRes.status, 201);
  const orderData = await orderRes.json();
  console.log(`✓ 10. Order Placed in Supabase: ID=${orderData.orderId}, Number=${orderData.orderNumber}, Total=₹${orderData.total}`);

  // Verify order in Supabase directly
  const { data: sbOrder } = await client.from("orders").select("*, items:order_items(*), payment:payments(*), delivery:deliveries(*)").eq("id", orderData.orderId).single();
  assert(sbOrder, "Order must exist in Supabase orders table");
  assert.strictEqual(sbOrder.user_id, user1Uuid);
  assert(sbOrder.items.length > 0, "Order items must exist in Supabase order_items");
  assert(sbOrder.payment, "Payment record must exist in Supabase payments");
  console.log(`✓ 11. Verified in Supabase: Order ${sbOrder.order_number}, Items=${sbOrder.items.length}, Payment=${sbOrder.payment[0]?.payment_method}, Delivery=${sbOrder.delivery[0]?.status}`);

  // Verify User 2 sees 0 orders
  const u2Orders = await fetch(`${API}/orders?userId=${user2Uuid}`).then((r) => r.json());
  assert.strictEqual(u2Orders.orders.length, 0, "User 2 must see 0 orders");
  console.log("✓ 12. Order Isolation Verified: User 2 sees 0 orders");

  // Verify User 1 sees their order
  const u1Orders = await fetch(`${API}/orders?userId=${user1Uuid}`).then((r) => r.json());
  assert(u1Orders.orders.some((o) => o.id === orderData.orderId), "User 1 sees their order from Supabase");
  assert.strictEqual(u1Orders.orders[0].id, orderData.orderId, "Newest order must be first in history");
  console.log(`✓ 13. Order History Verified: User 1 sees their order #${u1Orders.orders[0].order_number} from Supabase`);

  // Verify Order Tracking from Supabase
  const trackRes = await fetch(`${API}/tracking/${orderData.orderNumber}`);
  assert.strictEqual(trackRes.status, 200);
  const trackData = await trackRes.json();
  assert.strictEqual(trackData.orderNumber, orderData.orderNumber);
  assert(trackData.timeline.length > 0, "Tracking timeline must contain events from Supabase order_tracking");
  console.log(`✓ 14. Tracking Verified from Supabase: Order ${trackData.orderNumber}, Status: ${trackData.status}, Timeline: ${trackData.timeline.length} events`);

  // Clean up audit test data
  await client.from("orders").delete().eq("id", orderData.orderId);
  await client.from("addresses").delete().eq("user_id", user1Uuid);
  await client.from("cart_items").delete().eq("user_id", user1Uuid);
  console.log("✓ 14. Audit test records cleaned up from Supabase");

  console.log("\n==================================================");
  console.log("ALL RUNTIME DATABASE AUDIT CHECKS PASSED (100% OK)!");
  console.log("==================================================");
}

runRuntimeAudit().catch((err) => {
  console.error("Runtime Audit Failed:", err);
  process.exit(1);
});
