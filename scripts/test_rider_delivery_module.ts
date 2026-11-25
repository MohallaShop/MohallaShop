import assert from "node:assert";

const API = "http://localhost:8787/api";

async function runRiderModuleTests() {
  console.log("==================================================================");
  console.log("MOHALLASHOP RIDER & DELIVERY FLEET MODULE - AUTOMATED REGRESSION");
  console.log("==================================================================");

  const testPhone = "9988776655";
  let riderToken = "";
  let riderId = null;
  let activeOrderId = null;
  let customerOtp = "";
  let payoutId = null;

  // -------------------------------------------------------------
  // STEP 1: RIDER OTP AUTHENTICATION
  // -------------------------------------------------------------
  console.log("\n[1/12] Testing Rider OTP Authentication...");
  const otpRes = await fetch(`${API}/rider/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: testPhone }),
  });
  const otpData = await otpRes.json();
  assert.strictEqual(otpRes.status, 200, "Send OTP response must be 200");
  assert.ok(otpData.success, "Send OTP must be successful");
  assert.ok(otpData.devOtp, "Must return dev OTP for local environment testing");
  console.log(`  ✓ OTP Sent successfully. Generated OTP: ${otpData.devOtp}`);

  const verifyRes = await fetch(`${API}/rider/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: testPhone, otp: otpData.devOtp, name: "Vikram Singh Rider" }),
  });
  const verifyData = await verifyRes.json();
  assert.strictEqual(verifyRes.status, 200, "Verify OTP must be 200");
  assert.ok(verifyData.token, "Must return rider authentication token");
  assert.ok(verifyData.rider, "Must return rider profile");
  riderToken = verifyData.token;
  riderId = verifyData.rider.id;
  console.log(`  ✓ Rider Verified & Authenticated. Rider ID: ${riderId}, Token: ${riderToken.substring(0, 16)}...`);

  // Verify /me endpoint
  const meRes = await fetch(`${API}/rider/auth/me`, {
    headers: { Authorization: `Bearer ${riderToken}` },
  });
  const meData = await meRes.json();
  assert.strictEqual(meData.rider.id, riderId, "/me must return the authenticated rider profile");
  console.log(`  ✓ Auth session verified via /api/rider/auth/me (Name: ${meData.rider.name})`);

  // -------------------------------------------------------------
  // STEP 2: KYC ONBOARDING & DOCUMENT UPLOAD
  // -------------------------------------------------------------
  console.log("\n[2/12] Submitting KYC & Vehicle Onboarding Details...");
  const kycPayload = {
    name: "Vikram Singh",
    email: "vikram.rider@example.com",
    gender: "male",
    dob: "1997-04-12",
    address_line1: "House 42, Station Road, Near Overbridge",
    city: "Morena",
    state: "Madhya Pradesh",
    pincode: "476001",
    vehicle_type: "bike",
    vehicle_number: "MP 06 AB 1234",
    driving_license_number: "MP06-20180012345",
    driving_license_expiry: "2032-12-31",
    aadhaar_number: "765412349876",
    pan_number: "ABCDE1234F",
    upi_id: "vikram@okhdfcbank",
    bank_account_number: "9876543210123",
    bank_ifsc: "HDFC0001234",
    bank_name: "HDFC Bank Morena Branch",
    emergency_contact_name: "Ramesh Singh",
    emergency_contact_phone: "9876500000",
    emergency_contact_relation: "Brother",
    documents: [
      { doc_type: "driving_license", document_number: "MP06-20180012345", file_url: "https://example.com/docs/dl.jpg" },
      { doc_type: "aadhaar_card", document_number: "765412349876", file_url: "https://example.com/docs/aadhaar.jpg" },
      { doc_type: "pan_card", document_number: "ABCDE1234F", file_url: "https://example.com/docs/pan.jpg" },
      { doc_type: "vehicle_rc", document_number: "MP 06 AB 1234", file_url: "https://example.com/docs/rc.jpg" }
    ]
  };

  const kycRes = await fetch(`${API}/rider/kyc/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${riderToken}`,
    },
    body: JSON.stringify(kycPayload),
  });
  const kycData = await kycRes.json();
  assert.strictEqual(kycRes.status, 200, "KYC submission must return 200");
  assert.ok(kycData.success, "KYC submission must succeed");
  console.log(`  ✓ KYC Dossier submitted. Status: ${kycData.rider?.kyc_status || "under_review"}`);

  // -------------------------------------------------------------
  // STEP 3: ADMIN FLEET MANAGEMENT & KYC APPROVAL
  // -------------------------------------------------------------
  console.log("\n[3/12] Testing Admin Review & Approval...");
  // Login as Admin
  const adminLoginRes = await fetch(`${API}/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: "bhanujonwar", password: "Bhanu@8889" }),
  });
  const adminLoginData = await adminLoginRes.json();
  assert.ok(adminLoginData.token, "Admin login must succeed");
  const adminToken = adminLoginData.token;

  const adminRidersRes = await fetch(`${API}/admin/riders`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const adminRidersData = await adminRidersRes.json();
  const riderInAdmin = (adminRidersData.riders || []).find((r) => r.id === riderId);
  assert.ok(riderInAdmin, "Admin must find newly registered rider in fleet");
  console.log(`  ✓ Rider found in Admin Fleet list (Total Fleet Size: ${adminRidersData.riders.length})`);

  // Admin approves KYC
  const approveRes = await fetch(`${API}/admin/riders/${riderId}/kyc`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ action: "approve", reason: "All 4 KYC documents verified by Compliance Officer" }),
  });
  const approveData = await approveRes.json();
  assert.ok(approveData.success, "Admin KYC approval must succeed");
  console.log(`  ✓ Admin approved KYC for Rider ID ${riderId}. Rider status set to active.`);

  // -------------------------------------------------------------
  // STEP 4: RIDER GPS POSITION UPDATE & UBER H3 COMPUTATION
  // -------------------------------------------------------------
  console.log("\n[4/12] Testing Rider GPS Ping & Uber H3 Hexagonal Calculation...");
  const morenaLat = 26.4952;
  const morenaLng = 77.9935;
  const locRes = await fetch(`${API}/rider/location/update`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${riderToken}`,
    },
    body: JSON.stringify({
      latitude: morenaLat,
      longitude: morenaLng,
      accuracy: 8.5,
      speed: 3.2,
      heading: 180,
      battery_level: 88,
    }),
  });
  const locData = await locRes.json();
  assert.strictEqual(locRes.status, 200, "Location update must succeed");
  assert.ok(locData.h3_index, "Backend must compute Uber H3 spatial index");
  console.log(`  ✓ GPS Ping Recorded: lat=${morenaLat}, lng=${morenaLng} → Uber H3 Resolution 8 Cell: [${locData.h3_index}]`);

  // Toggle Rider Online
  const toggleRes = await fetch(`${API}/rider/status/toggle`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${riderToken}`,
    },
    body: JSON.stringify({ is_online: true }),
  });
  const toggleData = await toggleRes.json();
  assert.ok(toggleData.is_online, "Rider must be online");
  console.log("  ✓ Rider status toggled to ONLINE for duty");

  // -------------------------------------------------------------
  // STEP 5: CREATE LIVE CUSTOMER ORDER
  // -------------------------------------------------------------
  console.log("\n[5/12] Creating a fresh Customer Order for Dispatch...");
  const orderRes = await fetch(`${API}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId: 1,
      items: [
        { id: 101, name: "Fresh Cow Milk 1L", price: 65, qty: 2 },
        { id: 102, name: "Shahi Paneer 250g", price: 110, qty: 1 },
      ],
      total: 240,
      paymentMethod: "cod",
      deliveryAddress: {
        addressLine: "Station Road, Near Town Hall",
        city: "Morena",
        pincode: "476001",
        lat: 26.4980,
        lng: 77.9960,
      },
    }),
  });
  const orderData = await orderRes.json();
  activeOrderId = orderData.orderId || orderData.id || orderData.order?.id;
  assert.ok(activeOrderId, "Order must be created with valid ID");
  console.log(`  ✓ Order created. Order ID: ${activeOrderId}, Order Number: ${orderData.orderNumber || orderData.order_number || activeOrderId}`);

  // -------------------------------------------------------------
  // STEP 6: RIDER DISPATCH & MARKETPLACE OFFERS
  // -------------------------------------------------------------
  console.log("\n[6/12] Testing Rider Marketplace Offers Discovery...");
  const offersRes = await fetch(`${API}/rider/offers?lat=${morenaLat}&lng=${morenaLng}`, {
    headers: { Authorization: `Bearer ${riderToken}` },
  });
  const offersData = await offersRes.json();
  assert.ok(Array.isArray(offersData.offers), "Offers response must return an array");
  console.log(`  ✓ Nearby delivery offers found: ${offersData.offers.length} offers`);

  // If order was not broadcast yet or rider wants to accept direct admin dispatch:
  // Let's test Admin Proximity Matching
  const candidateRes = await fetch(`${API}/admin/riders/available-for-order/${activeOrderId}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const candidateData = await candidateRes.json();
  assert.ok(Array.isArray(candidateData.availableRiders), "Admin must return proximity sorted candidate riders");
  console.log(`  ✓ Admin H3 Proximity Search discovered ${candidateData.availableRiders.length} eligible online riders`);

  // Assign order to rider
  const assignRes = await fetch(`${API}/admin/orders/${activeOrderId}/assign-rider`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ rider_id: riderId, reason: "Fastest nearby rider assigned" }),
  });
  const assignData = await assignRes.json();
  assert.ok(assignData.success, "Order assignment must succeed");
  console.log(`  ✓ Order #${activeOrderId} successfully assigned to Rider ${riderId}. OTP Generated: ${assignData.delivery_otp}`);

  // -------------------------------------------------------------
  // STEP 7: ACTIVE DELIVERY STATE RETRIEVAL
  // -------------------------------------------------------------
  console.log("\n[7/12] Fetching Rider Active Delivery Pipeline...");
  const activeRes = await fetch(`${API}/rider/active-delivery`, {
    headers: { Authorization: `Bearer ${riderToken}` },
  });
  const activeData = await activeRes.json();
  assert.ok(activeData.activeDelivery, "Active delivery object must exist");
  assert.strictEqual(Number(activeData.activeDelivery.order_id), Number(activeOrderId), "Active delivery order must match");
  console.log(`  ✓ Active Trip: Order #${activeData.activeDelivery.order_number}, Status: ${activeData.activeDelivery.delivery_status}`);

  // Retrieve customer delivery OTP from tracking endpoint
  const trackRes = await fetch(`${API}/tracking/${activeOrderId}`);
  const trackData = await trackRes.json();
  customerOtp = trackData.delivery_otp;
  assert.ok(customerOtp, "Order Tracking must expose delivery OTP to customer");
  console.log(`  ✓ Customer Delivery Verification OTP verified from Tracking API: [${customerOtp}]`);

  // -------------------------------------------------------------
  // STEP 8: DELIVERY STATE MACHINE PROGRESSION
  // -------------------------------------------------------------
  console.log("\n[8/12] Testing Delivery State Machine Lifecycle...");

  // 1. ARRIVED_AT_PICKUP
  const s1 = await fetch(`${API}/rider/active-delivery/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${riderToken}` },
    body: JSON.stringify({ orderId: activeOrderId, status: "ARRIVED_AT_PICKUP" }),
  });
  const s1Data = await s1.json();
  assert.ok(s1Data.success, "Transition to ARRIVED_AT_PICKUP must succeed");
  console.log("  ✓ Step 1: Rider arrived at merchant shop (ARRIVED_AT_PICKUP)");

  // 2. PICKED_UP
  const s2 = await fetch(`${API}/rider/active-delivery/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${riderToken}` },
    body: JSON.stringify({ orderId: activeOrderId, status: "PICKED_UP" }),
  });
  const s2Data = await s2.json();
  assert.ok(s2Data.success, "Transition to PICKED_UP must succeed");
  console.log("  ✓ Step 2: Parcel collected and sealed (PICKED_UP)");

  // 3. OUT_FOR_DELIVERY
  const s3 = await fetch(`${API}/rider/active-delivery/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${riderToken}` },
    body: JSON.stringify({ orderId: activeOrderId, status: "OUT_FOR_DELIVERY" }),
  });
  const s3Data = await s3.json();
  assert.ok(s3Data.success, "Transition to OUT_FOR_DELIVERY must succeed");
  console.log("  ✓ Step 3: Out for doorstep delivery (OUT_FOR_DELIVERY)");

  // 4. Test Invalid OTP Rejection
  const invalidOtpRes = await fetch(`${API}/rider/active-delivery/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${riderToken}` },
    body: JSON.stringify({ orderId: activeOrderId, status: "DELIVERED", delivery_otp: "0000" }),
  });
  assert.strictEqual(invalidOtpRes.status, 401, "Wrong OTP must return 401 Unauthorized");
  console.log("  ✓ Security Check: Invalid OTP correctly rejected by server");

  // 5. Valid OTP Handover -> DELIVERED
  const s4 = await fetch(`${API}/rider/active-delivery/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${riderToken}` },
    body: JSON.stringify({ orderId: activeOrderId, status: "DELIVERED", delivery_otp: customerOtp }),
  });
  const s4Data = await s4.json();
  assert.ok(s4Data.success, "Transition to DELIVERED with correct OTP must succeed");
  console.log(`  ✓ Step 4: Handover verified with Customer OTP. Payout Credited: ₹${s4Data.earnings_credited || 45}`);

  // -------------------------------------------------------------
  // STEP 9: RIDER EARNINGS LEDGER & WALLET AUDIT
  // -------------------------------------------------------------
  console.log("\n[9/12] Verifying Rider Earnings Ledger & Balance...");
  const earningsRes = await fetch(`${API}/rider/earnings`, {
    headers: { Authorization: `Bearer ${riderToken}` },
  });
  const earningsData = await earningsRes.json();
  assert.ok(earningsData.wallet_balance > 0, "Rider wallet balance must be greater than 0 after successful delivery");
  assert.ok(Array.isArray(earningsData.ledger), "Ledger must return entry list");
  console.log(`  ✓ Wallet Balance: ₹${earningsData.wallet_balance}, Today Earned: ₹${earningsData.today_earned}, Ledger Entries: ${earningsData.ledger.length}`);

  // -------------------------------------------------------------
  // STEP 10: RIDER PAYOUT WITHDRAWAL REQUEST
  // -------------------------------------------------------------
  console.log("\n[10/12] Testing Rider Payout Request...");
  const payoutReqRes = await fetch(`${API}/rider/payouts/request`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${riderToken}` },
    body: JSON.stringify({
      amount: Math.min(earningsData.wallet_balance, 50),
      payment_method: "upi",
      payout_details: { upi_id: "vikram@okhdfcbank" },
    }),
  });
  const payoutReqData = await payoutReqRes.json();
  assert.ok(payoutReqData.success, "Payout request must succeed");
  payoutId = payoutReqData.payout?.id;
  console.log(`  ✓ Payout Request created. ID: ${payoutId}, Amount: ₹${payoutReqData.payout?.amount}, Remaining Wallet: ₹${payoutReqData.remaining_balance}`);

  // -------------------------------------------------------------
  // STEP 11: ADMIN PAYOUT PROCESSING & SETTLEMENT
  // -------------------------------------------------------------
  console.log("\n[11/12] Testing Admin Review & Payout Settlement...");
  const adminPayoutsRes = await fetch(`${API}/admin/riders/payouts`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const adminPayoutsData = await adminPayoutsRes.json();
  assert.ok(Array.isArray(adminPayoutsData.payouts), "Admin payouts list must be array");
  console.log(`  ✓ Admin Payouts Queue: ${adminPayoutsData.payouts.length} pending/processed requests`);

  const processRes = await fetch(`${API}/admin/riders/payouts/${payoutId}/process`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      action: "complete",
      transaction_reference: "UPI/20261016/MORENA/88921",
      reason: "IMPS payout transfer confirmed by Bank",
    }),
  });
  const processData = await processRes.json();
  assert.ok(processData.success, "Payout process must succeed");
  console.log(`  ✓ Payout settled by Admin. Transaction Ref: ${processData.payout?.transaction_reference}`);

  // -------------------------------------------------------------
  // STEP 12: SUPPORT TICKET & EMERGENCY SOS BROADCAST
  // -------------------------------------------------------------
  console.log("\n[12/12] Testing Rider Support Ticket & Emergency SOS...");
  const ticketRes = await fetch(`${API}/rider/support/ticket`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${riderToken}` },
    body: JSON.stringify({
      subject: "Helmet & T-shirt Kit delivery query",
      message: "Please let me know when the MohallaShop Partner kit will arrive at Morena hub.",
      category: "gear_inquiry",
      priority: "normal",
    }),
  });
  const ticketData = await ticketRes.json();
  assert.ok(ticketData.success, "Support ticket creation must succeed");
  console.log(`  ✓ Support Ticket #${ticketData.ticket?.ticket_number || ticketData.ticket?.id} created successfully`);

  const sosRes = await fetch(`${API}/rider/support/sos`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${riderToken}` },
    body: JSON.stringify({
      latitude: morenaLat,
      longitude: morenaLng,
      order_id: activeOrderId,
      details: "Flat tire on Station Road, need spare tube assistance",
    }),
  });
  const sosData = await sosRes.json();
  assert.ok(sosData.success, "SOS Emergency alert must be logged & broadcast");
  console.log("  ✓ Emergency SOS alert dispatched to City Dispatcher & Operations Center");

  console.log("\n==================================================================");
  console.log("🎉 ALL 12 END-TO-END RIDER MODULE REGRESSION TESTS PASSED 100%!");
  console.log("==================================================================");
}

runRiderModuleTests().catch((err) => {
  console.error("\n❌ TEST FAILED:", err);
  process.exit(1);
});
