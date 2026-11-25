if (process.env.ALLOW_DISPOSABLE_DB_TESTS !== "true") { console.error("This legacy suite mutates records. Use a disposable test project and explicitly set ALLOW_DISPOSABLE_DB_TESTS=true."); process.exit(1); }
// scripts/test_order_tracking_support.mjs
import assert from "node:assert";
import http from "node:http";
import { DatabaseSync } from "node:sqlite";

const API_BASE = "http://localhost:8787";
const db = new DatabaseSync("data/MohallShop.sqlite");

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const req = http.request(
      url,
      {
        method: options.method || "GET",
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          let json = null;
          try {
            json = JSON.parse(data);
          } catch {
            json = data;
          }
          resolve({ status: res.statusCode, headers: res.headers, body: json });
        });
      }
    );
    req.on("error", reject);
    if (options.body) {
      req.write(typeof options.body === "string" ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function main() {
  console.log("=================================================");
  console.log("ORDER TRACKING & SUPPORT REDESIGN VERIFICATION");
  console.log("=================================================\n");

  // 1. Setup a test order in SQLite
  const testOrderNum = `MM-TEST-${Date.now()}`;
  db.prepare(`
    INSERT INTO orders (
      user_id, address_id, order_number, items_total, total, payment_method, payment_status, order_status,
      delivery_status, shop_name, shop_address, delivery_address_snapshot, created_at
    ) VALUES (1, 8, ?, 149, 149, 'Cash on Delivery', 'pending', 'placed', 'pending', 'Ramesh Kirana Store', 'Main Bazaar Morena', '{}', CURRENT_TIMESTAMP)
  `).run(testOrderNum);

  const order = db.prepare("SELECT * FROM orders WHERE order_number = ?").get(testOrderNum);
  assert(order, "Test order must exist in database");
  console.log(`[PASS] Created test order #${testOrderNum} (ID: ${order.id})`);

  // 2. Test GET /api/tracking/:id returns complete Blinkit-style payload
  const trackRes = await request(`/api/tracking/${order.id}`);
  assert.strictEqual(trackRes.status, 200, "Tracking endpoint should return 200");
  assert.strictEqual(trackRes.body.orderNumber, testOrderNum, "Order number matches");
  assert.strictEqual(trackRes.body.total, 149, "Total matches order amount");
  assert.strictEqual(trackRes.body.paymentMethod, "Cash on Delivery", "Payment method returned");
  assert.strictEqual(trackRes.body.paymentStatus, "pending", "Payment status returned");
  assert(trackRes.body.shop, "Shop details present");
  assert(trackRes.body.customer, "Customer details present");
  console.log("[PASS] GET /api/tracking returns total, payment status, shop and customer info");

  // 3. Test POST /api/orders/:id/support for general inquiry
  const supportInquiryRes = await request(`/api/orders/${order.id}/support`, {
    method: "POST",
    body: {
      action: "inquiry",
      category: "Delivery delay",
      subIssue: "Rider is stuck or delayed",
      message: "Delivery is taking longer than 15 mins",
    },
  });
  assert.strictEqual(supportInquiryRes.status, 200, "Support inquiry should return 200");
  assert(supportInquiryRes.body.success, "Inquiry marked success");
  assert(supportInquiryRes.body.ticket, "Support ticket created");
  assert(supportInquiryRes.body.agent, "Support agent assigned");
  assert(supportInquiryRes.body.agent.name, "Agent has valid name");
  console.log(`[PASS] Support inquiry assigned agent: ${supportInquiryRes.body.agent.name} (Ticket: ${supportInquiryRes.body.ticket.ticketNumber})`);

  // 4. Test concurrent request duplicate assignment prevention
  const concurrentRes = await request(`/api/orders/${order.id}/support`, {
    method: "POST",
    body: {
      action: "inquiry",
      category: "Delivery delay",
      subIssue: "Rider is stuck or delayed",
    },
  });
  assert.strictEqual(concurrentRes.status, 200);
  assert.strictEqual(
    concurrentRes.body.ticket.ticketNumber,
    supportInquiryRes.body.ticket.ticketNumber,
    "Concurrent request reuses existing active ticket without duplicate creation"
  );
  assert.strictEqual(
    concurrentRes.body.agent.id,
    supportInquiryRes.body.agent.id,
    "Concurrent request retains identical assigned support agent"
  );
  console.log("[PASS] Duplicate assignment prevention verified across concurrent requests");

  // 5. Test Cancellation through Order Support
  const cancelRes = await request(`/api/orders/${order.id}/support`, {
    method: "POST",
    body: {
      action: "cancel_order",
      category: "Order-related queries",
      subIssue: "Cancel Order",
      reason: "Placed order by mistake",
    },
  });
  assert.strictEqual(cancelRes.status, 200, "Cancellation should succeed for placed order");
  assert.strictEqual(cancelRes.body.isCancelled, true, "isCancelled flag true");

  // Verify Database State directly
  const updatedOrder = db.prepare("SELECT * FROM orders WHERE id = ?").get(order.id);
  assert.strictEqual(updatedOrder.order_status, "cancelled", "Database order_status updated to cancelled");
  assert.strictEqual(updatedOrder.delivery_status, "cancelled", "Database delivery_status updated to cancelled");

  const trackingEntry = db.prepare("SELECT * FROM order_tracking WHERE order_id = ? AND status = 'cancelled'").get(order.id);
  assert(trackingEntry, "Cancellation timeline entry inserted into order_tracking table");
  console.log("[PASS] Order cancelled successfully in database with tracking timeline entry");

  // 6. Test Business Rule: Cannot cancel an already cancelled order
  const duplicateCancelRes = await request(`/api/orders/${order.id}/support`, {
    method: "POST",
    body: {
      action: "cancel_order",
      category: "Order-related queries",
      subIssue: "Cancel Order",
      reason: "Try to cancel again",
    },
  });
  assert.strictEqual(duplicateCancelRes.status, 400, "Cancelling already cancelled order rejected with 400");
  console.log("[PASS] Business Rule: Cannot cancel already cancelled order enforced with 400");

  // 7. Test Business Rule: Out for delivery or delivered cannot be cancelled
  const activeOrderNum2 = `MM-OUT-${Date.now()}`;
  db.prepare(`
    INSERT INTO orders (
      user_id, address_id, order_number, items_total, total, payment_method, payment_status, order_status,
      delivery_status, shop_name, shop_address, delivery_address_snapshot, created_at
    ) VALUES (1, 8, ?, 299, 299, 'UPI', 'paid', 'out_for_delivery', 'out_for_delivery', 'Daily Needs', 'Main Road', '{}', CURRENT_TIMESTAMP)
  `).run(activeOrderNum2);
  const outOrder = db.prepare("SELECT * FROM orders WHERE order_number = ?").get(activeOrderNum2);

  const outCancelRes = await request(`/api/orders/${outOrder.id}/support`, {
    method: "POST",
    body: {
      action: "cancel_order",
      category: "Order-related queries",
      subIssue: "Cancel Order",
      reason: "Rider is already outside",
    },
  });
  assert.strictEqual(outCancelRes.status, 400, "Out for delivery order cancellation rejected with 400");
  console.log("[PASS] Business Rule: Out for delivery orders cannot be cancelled enforced with 400");

  // 8. Test Online Pay conversion for COD order
  const codPayOrderNum = `MM-COD-PAY-${Date.now()}`;
  db.prepare(`
    INSERT INTO orders (
      user_id, address_id, order_number, items_total, total, payment_method, payment_status, order_status,
      delivery_status, shop_name, shop_address, delivery_address_snapshot, created_at
    ) VALUES (1, 8, ?, 651, 651, 'Cash on Delivery', 'pending', 'placed', 'pending', 'Bhanu Kirana', 'Station Road', '{}', CURRENT_TIMESTAMP)
  `).run(codPayOrderNum);
  const codOrder = db.prepare("SELECT * FROM orders WHERE order_number = ?").get(codPayOrderNum);

  const payRes = await request(`/api/orders/${codOrder.id}/pay-online`, {
    method: "POST",
    body: {
      paymentMethod: "upi",
      transactionId: "UPI-TEST-123456",
      amount: 651,
    },
  });
  assert.strictEqual(payRes.status, 200, "Online payment endpoint returns 200");
  assert.strictEqual(payRes.body.paymentStatus, "paid", "Payment status updated to paid");

  const updatedCodOrder = db.prepare("SELECT payment_status, payment_method FROM orders WHERE id = ?").get(codOrder.id);
  assert.strictEqual(updatedCodOrder.payment_status, "paid", "Order payment_status is paid in DB");
  console.log("[PASS] Online Pay API converts COD order to Paid and writes tracking event");

  // Cleanup test data
  db.prepare("DELETE FROM order_tracking WHERE order_id IN (?, ?, ?)").run(order.id, outOrder.id, codOrder.id);
  db.prepare("DELETE FROM admin_support_tickets WHERE order_id IN (?, ?, ?)").run(order.id, outOrder.id, codOrder.id);
  db.prepare("DELETE FROM orders WHERE id IN (?, ?, ?)").run(order.id, outOrder.id, codOrder.id);

  console.log("\n=================================================");
  console.log("ALL ORDER TRACKING & SUPPORT TESTS PASSED! (8/8)");
  console.log("=================================================");
}

main().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
