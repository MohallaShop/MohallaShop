import assert from "node:assert/strict";

const API_BASE = process.env.API_BASE || "http://localhost:8787/api";

async function runTests() {
  console.log("🧪 Starting Seller Registration OTP Flow & Session Security Tests...\n");

  const testMobile = "98260" + Math.floor(10000 + Math.random() * 90000);
  console.log(`[TEST 1] Requesting OTP for new seller mobile: +91 ${testMobile}`);
  
  const sendRes = await fetch(`${API_BASE}/seller/otp/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile: testMobile, mode: "login" }),
  });
  const sendData = await sendRes.json();
  assert.equal(sendRes.status, 200, "OTP send should return 200");
  assert.equal(sendData.success, true, "OTP send success should be true");
  assert.ok(sendData.testOtp, "Test OTP should be provided in dev/test environment");
  console.log(`✓ OTP generated successfully: ${sendData.testOtp}`);

  console.log("\n[TEST 2] Verifying OTP on backend to obtain registration session token...");
  const verifyRes = await fetch(`${API_BASE}/seller/otp/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile: testMobile, otp: sendData.testOtp, mode: "login" }),
  });
  const verifyData = await verifyRes.json();
  assert.equal(verifyRes.status, 200, "OTP verify should return 200");
  assert.equal(verifyData.success, true, "OTP verify success should be true");
  assert.ok(verifyData.registrationToken, "Registration token must be generated for new seller");
  assert.ok(verifyData.registrationToken.startsWith("mstok_"), "Registration token should have mstok_ prefix");
  assert.equal(verifyData.isNew, true, "Should indicate new seller");
  assert.equal(verifyData.verifiedMobile, testMobile, "Verified mobile must match");
  assert.ok(verifyData.seller?.id, "Draft seller ID must be returned");
  console.log(`✓ Registration session token issued: ${verifyData.registrationToken}`);
  console.log(`✓ Bound Draft Seller ID: ${verifyData.seller.id}`);

  const regToken = verifyData.registrationToken;
  const sellerId = verifyData.seller.id;

  console.log("\n[TEST 3] Validating /api/seller/session/verify (Refresh & session persistence)...");
  const sessionCheckRes = await fetch(`${API_BASE}/seller/session/verify?token=${encodeURIComponent(regToken)}`);
  const sessionCheckData = await sessionCheckRes.json();
  assert.equal(sessionCheckRes.status, 200, "Session verify endpoint should return 200");
  assert.equal(sessionCheckData.valid, true, "Session should be valid");
  assert.equal(sessionCheckData.sellerId, sellerId, "Session sellerId should match");
  assert.equal(sessionCheckData.verifiedMobile, testMobile, "Session verified mobile should match");
  assert.ok(sessionCheckData.remainingSeconds > 0, "Remaining seconds should be positive");
  console.log(`✓ Session successfully restored across page refresh! Remaining seconds: ${sessionCheckData.remainingSeconds}s`);

  console.log("\n[TEST 4] Security check: Attempting to tamper with verified mobile without OTP...");
  const tamperRes = await fetch(`${API_BASE}/seller/application/save`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-seller-registration-token": regToken,
    },
    body: JSON.stringify({
      sellerId,
      mobile: "9999999999", // Maliciously altered mobile
      store_name: "Hacked Store",
    }),
  });
  const tamperData = await tamperRes.json();
  assert.equal(tamperRes.status, 403, "Tampering with verified mobile should return 403 Forbidden");
  assert.equal(tamperData.success, false, "Tamper attempt must fail");
  console.log(`✓ Tamper attempt blocked with 403 Forbidden: "${tamperData.error}"`);

  console.log("\n[TEST 5] Rejecting a food seller without an FSSAI number...");
  const incompleteSaveRes = await fetch(`${API_BASE}/seller/application/save`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-seller-registration-token": regToken,
    },
    body: JSON.stringify({
      sellerId,
      mobile: testMobile,
      full_name: "Bhanu Test Partner",
      store_name: "Bhanu Super Mart",
      category: "Grocery & Staples",
      address: "Station Road, Near Gandhi Chowk",
      city: "Morena",
      state: "Madhya Pradesh",
      pincode: "476001",
      pan_number: "ABCDE1234F",
    }),
  });
  assert.equal(incompleteSaveRes.status, 200, "Incomplete registration draft should still save");
  const incompleteSubmitRes = await fetch(`${API_BASE}/seller/application/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-seller-registration-token": regToken,
    },
    body: JSON.stringify({ sellerId }),
  });
  const incompleteSubmitData = await incompleteSubmitRes.json();
  assert.equal(incompleteSubmitRes.status, 400, "Food seller without FSSAI should not submit");
  assert.match(incompleteSubmitData.error, /FSSAI/i, "Submission should explain the missing FSSAI number");
  const stillValidRes = await fetch(
    `${API_BASE}/seller/session/verify?token=${encodeURIComponent(regToken)}`
  );
  assert.equal(stillValidRes.status, 200, "Rejected submission must not consume the registration token");

  console.log("\n[TEST 6] Auto-saving valid application draft with bound identity & token...");
  const saveRes = await fetch(`${API_BASE}/seller/application/save`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-seller-registration-token": regToken,
    },
    body: JSON.stringify({
      sellerId,
      mobile: testMobile,
      full_name: "Bhanu Test Partner",
      store_name: "Bhanu Super Mart",
      category: "Grocery & Staples",
      business_entity_type: "private_limited",
      business_legal_name: "Bhanu Super Mart Private Limited",
      address: "Station Road, Near Gandhi Chowk",
      city: "Morena",
      state: "Madhya Pradesh",
      pincode: "476001",
      pan_number: "ABCDE1234F",
      fssai_number: "10020051000123",
      bank_name: "State Bank of India",
      account_number: "1234567890",
      ifsc_code: "SBIN0001234",
      account_holder: "Bhanu Test Partner",
    }),
  });
  const saveData = await saveRes.json();
  assert.equal(saveRes.status, 200, "Draft save should return 200 OK");
  assert.equal(saveData.success, true, "Draft save should succeed");
  assert.equal(saveData.seller.store_name, "Bhanu Super Mart", "Store name should be updated");
  assert.equal(saveData.seller.business_entity_type, "private_limited");
  assert.equal(saveData.seller.business_legal_name, "Bhanu Super Mart Private Limited");
  assert.equal(saveData.seller.fssai_number, "10020051000123");
  console.log(`✓ Draft auto-saved successfully for seller #${saveData.seller.id}`);

  console.log("\n[TEST 7] Submitting application for approval with registration token...");
  const submitRes = await fetch(`${API_BASE}/seller/application/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-seller-registration-token": regToken,
    },
    body: JSON.stringify({ sellerId }),
  });
  const submitData = await submitRes.json();
  assert.equal(submitRes.status, 200, "Submit should return 200 OK");
  assert.equal(submitData.success, true, "Submit should succeed");
  assert.equal(submitData.seller.status, "under_review", "Seller status should transition to 'under_review'");
  console.log(`✓ Application submitted successfully! Status is now: ${submitData.seller.status}`);

  console.log("\n[TEST 8] Verifying token consumption: token should now be invalidated...");
  const consumedCheckRes = await fetch(`${API_BASE}/seller/session/verify?token=${encodeURIComponent(regToken)}`);
  assert.equal(consumedCheckRes.status, 401, "Consumed token should return 401");
  const consumedData = await consumedCheckRes.json();
  assert.equal(consumedData.used, true, "Token should be marked as used");
  console.log(`✓ Registration token consumed and invalidated: "${consumedData.error}"`);

  console.log("\n[TEST 9] Verifying existing pending seller login flow...");
  const resendRes = await fetch(`${API_BASE}/seller/otp/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile: testMobile, mode: "login" }),
  });
  const resendData = await resendRes.json();
  const reVerifyRes = await fetch(`${API_BASE}/seller/otp/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile: testMobile, otp: resendData.testOtp, mode: "login" }),
  });
  const reVerifyData = await reVerifyRes.json();
  assert.equal(reVerifyRes.status, 200, "Existing seller OTP verify should return 200");
  assert.equal(reVerifyData.isNew, false, "Should indicate existing seller");
  assert.equal(reVerifyData.status, "under_review", "Should return 'under_review' status");
  assert.equal(reVerifyData.seller.id, sellerId, "Should return existing seller record");
  console.log(`✓ Existing pending seller correctly recognized with status: "${reVerifyData.status}" -> will route to Application Status!`);

  console.log("\n🎉 ALL 9 TESTS PASSED! Seller Registration OTP Flow & Session Security are completely verified.\n");
}

runTests().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
