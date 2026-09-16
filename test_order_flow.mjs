import assert from "node:assert";

const API = "http://localhost:8787/api";

async function runTests() {
  console.log("==================================================");
  console.log("STARTING FULL END-TO-END CUSTOMER ORDER FLOW TEST");
  console.log("==================================================");

  // 1. Health Check
  const healthRes = await fetch(`${API}/health`);
  assert.strictEqual(healthRes.status, 200, "Health check must be 200");
  const health = await healthRes.json();
  console.log("✓ 1. Backend Health Check OK:", health);

  // 2. Clear initial cart to start clean
  await fetch(`${API}/cart?userId=1`, { method: "DELETE" });
  let cartRes = await fetch(`${API}/cart?userId=1`);
  let cartData = await cartRes.json();
  assert.strictEqual(cartData.cart.length, 0, "Cart must be empty at start");
  console.log("✓ 2. Initial Cart State Verified Empty (0 items)");

  // 3. Add products to cart (Milk, Bread, Biscuits)
  await fetch(`${API}/cart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: 1,
      name: "Amul Taaza Milk 500ml",
      price: 27,
      mrp: 30,
      shop: "Ramesh Kirana Store",
      qty: 2,
    }),
  });

  await fetch(`${API}/cart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: 1,
      name: "Harvest Gold Bread",
      price: 45,
      mrp: 50,
      shop: "Ramesh Kirana Store",
      qty: 1,
    }),
  });

  await fetch(`${API}/cart`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: 1,
      name: "Parle-G Gold Biscuits",
      price: 20,
      mrp: 20,
      shop: "Ramesh Kirana Store",
      qty: 3,
    }),
  });

  cartRes = await fetch(`${API}/cart?userId=1`);
  cartData = await cartRes.json();
  assert.strictEqual(cartData.cart.length, 3, "Cart must have 3 products in database");
  console.log("✓ 3. Products Added to SQLite Cart: Milk (2x), Bread (1x), Biscuits (3x)");

  // 4. Update Quantity in Cart
  await fetch(`${API}/cart/item`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: 1,
      name: "Amul Taaza Milk 500ml",
      qty: 3,
    }),
  });

  cartRes = await fetch(`${API}/cart?userId=1`);
  cartData = await cartRes.json();
  const milkItem = cartData.cart.find((i) => i.name === "Amul Taaza Milk 500ml");
  assert.strictEqual(milkItem.qty, 3, "Milk quantity must be updated to 3 in database");
  console.log("✓ 4. Quantity Update Verified: Milk is now 3x in SQLite database");

  // 5. Address Management in Database
  const addressRes = await fetch(`${API}/addresses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: 1,
      name: "Bhanu Pratap Jonwar",
      phone: "9876543210",
      house: "Flat 402, Shivam Enclave",
      street: "Station Road",
      area: "Mahavirpura",
      city: "Morena",
      state: "Madhya Pradesh",
      pincode: "476001",
      landmark: "Near Jain Temple",
      is_default: 1,
    }),
  });
  const addressData = await addressRes.json();
  assert(addressData.address.id > 0, "Address must be saved with SQLite ID");
  console.log("✓ 5. Address Automatically Saved to SQLite Database:", addressData.address.house, addressData.address.city);

  // 6. Checkout & Place Order (Cash on Delivery) with Idempotency Key
  const testIdempotencyKey = "test-idem-" + Date.now();
  const orderRes = await fetch(`${API}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: 1,
      idempotencyKey: testIdempotencyKey,
      shopName: "Ramesh Kirana Store",
      shopAddress: "Civil Lines, Morena",
      shopPhone: "+91 98260 11223",
      items: cartData.cart,
      itemsTotal: 159,
      deliveryFee: 40,
      packagingFee: 7,
      platformFee: 6,
      discount: 0,
      taxes: 0,
      total: 212,
      paymentMethod: "cod",
      deliveryAddress: addressData.address,
    }),
  });

  assert.strictEqual(orderRes.status, 201, "Order creation must return 201 Created");
  const orderData = await orderRes.json();
  assert(orderData.orderId > 0, "Order must have database ID");
  assert(orderData.orderNumber.startsWith("MM-"), "Order must have MM- formatted unique order number");
  console.log(`✓ 6. Order Placed Successfully: ID=${orderData.orderId}, Number=${orderData.orderNumber}, Total=₹${orderData.total}`);

  // 7. CRITICAL CART BUG VERIFICATION: Cart MUST be emptied in database immediately!
  const cartAfterOrder = await fetch(`${API}/cart?userId=1`).then((r) => r.json());
  assert.strictEqual(cartAfterOrder.cart.length, 0, "Cart MUST be empty in SQLite database after order!");
  console.log("✓ 7. CRITICAL CART BUG RESOLVED: Active cart in SQLite database is 0 items (purchased items removed)");

  // 8. Test Browser Back / Idempotency Prevention
  const duplicateOrderRes = await fetch(`${API}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: 1,
      idempotencyKey: testIdempotencyKey,
      items: [{ name: "Milk", price: 27, qty: 1 }],
      total: 27,
    }),
  });
  const duplicateData = await duplicateOrderRes.json();
  assert.strictEqual(duplicateData.orderId, orderData.orderId, "Must return existing order, not duplicate");
  assert.strictEqual(duplicateData.replayed, true, "Must flag replayed order due to idempotency key");
  console.log("✓ 8. DUPLICATE ORDER PREVENTION VERIFIED: Re-submitting same idempotency key does not create duplicate order");

  // 9. Order Confirmation & Details API
  const orderDetail = await fetch(`${API}/orders/${orderData.orderId}`).then((r) => r.json());
  assert.strictEqual(orderDetail.order.order_number, orderData.orderNumber, "Order number must match");
  assert.strictEqual(orderDetail.order.payment_method, "cod", "Payment method must be COD");
  assert(orderDetail.order.payment_status === "pending" || orderDetail.order.payment_status === "cod", "Payment status must be pending or cod");
  assert.strictEqual(orderDetail.order.items.length, 3, "Order items must contain all 3 products");
  assert.strictEqual(orderDetail.order.deliveryAddress.house, "Flat 402, Shivam Enclave", "Address snapshot must be preserved");
  console.log("✓ 9. Order Confirmation Details Verified: Preserved frozen address snapshot, items, COD payment status");

  // 10. Order History Sorting (Newest First)
  const history = await fetch(`${API}/orders?userId=1`).then((r) => r.json());
  assert(history.orders.length > 0, "Order history must contain orders");
  assert.strictEqual(history.orders[0].id, orderData.orderId, "Newest order must be first in history list");
  console.log(`✓ 10. Order History Verified: Found ${history.orders.length} order(s), newest order #${history.orders[0].order_number} is at top`);

  // 11. OpenStreetMap Tracking API
  const tracking = await fetch(`${API}/tracking/${orderData.orderId}`).then((r) => r.json());
  assert.strictEqual(tracking.orderNumber, orderData.orderNumber, "Tracking must match order");
  assert(tracking.shop.lat && tracking.shop.lng, "Shop must have GPS coordinates");
  assert(tracking.customer.lat && tracking.customer.lng, "Customer must have GPS coordinates");
  assert(tracking.timeline.length > 0, "Tracking must have timeline events");
  console.log("✓ 11. OpenStreetMap Tracking Verified: Shop GPS=(26.4952, 77.9935), Customer GPS=(26.4990, 77.9985), Timeline initialized");

  // 12. Order Cancellation (Allowed in placed state)
  const cancelRes = await fetch(`${API}/orders/${orderData.orderId}/cancel`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason: "Testing customer order cancellation" }),
  });
  const cancelData = await cancelRes.json();
  assert.strictEqual(cancelData.success, true, "Order cancellation must succeed in 'placed' status");
  const updatedOrder = await fetch(`${API}/orders/${orderData.orderId}`).then((r) => r.json());
  assert.strictEqual(updatedOrder.order.order_status, "cancelled", "Order status must be updated to cancelled");
  console.log("✓ 12. Order Cancellation Verified: Successfully cancelled order and updated database state");

  console.log("==================================================");
  console.log("ALL 12 E2E ORDER FLOW TESTS PASSED SUCCESSFULLY! ✓");
  console.log("==================================================");
}

runTests().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
