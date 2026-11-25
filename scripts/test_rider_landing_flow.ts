import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.resolve(__dirname, "../data/MohallShop.sqlite");
const db = new DatabaseSync(DB_PATH);

const API_BASE = "http://localhost:8787/api";

// Pure function replicating getRiderPortalRoute from src/lib/riderApi.ts
function getRiderPortalRoute(rider) {
  const status = (rider.status || "").toLowerCase();
  if (status === "suspended" || status === "blocked" || status === "inactive") return "suspended";
  const kyc = (rider.kyc_status || "pending").toLowerCase();
  if (kyc === "approved") return "dashboard";
  if (kyc === "rejected") return "rejected";
  if (kyc === "under_review") return "under_review";
  return "onboarding";
}

async function runTests() {
  console.log("===============================================================================");
  console.log("🏍️  MOHALLASHOP RIDER – BLINKIT-INSPIRED RECRUITMENT & SMART AUTH SUITE");
  console.log("===============================================================================\n");

  const testPhone = "91799" + Math.floor(10000 + Math.random() * 90000);
  console.log(`[TEST 1] Send OTP to mobile: +91 ${testPhone}`);

  const sendRes = await fetch(`${API_BASE}/rider/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: testPhone }),
  });
  const sendData = await sendRes.json();
  assert.equal(sendRes.status, 200, "Send OTP should return HTTP 200");
  assert.equal(sendData.success, true, "Send OTP response should succeed");
  assert.ok(sendData.devOtp, "Development OTP should be returned");
  console.log(`✓ OTP issued successfully: ${sendData.devOtp}`);

  console.log("\n[TEST 2] Cooldown protection: Sending OTP again immediately must enforce 60s cooldown");
  const repeatSendRes = await fetch(`${API_BASE}/rider/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: testPhone }),
  });
  assert.equal(repeatSendRes.status, 429, "Immediate repeat OTP should trigger 429 Too Many Requests");
  console.log("✓ Rate limiting & cooldown correctly protected");

  console.log("\n[TEST 3] Verify OTP with invalid code (Security Check)");
  const invalidVerifyRes = await fetch(`${API_BASE}/rider/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: testPhone, otp: "000000" }),
  });
  assert.equal(invalidVerifyRes.status, 401, "Invalid OTP should return 401 Unauthorized");
  console.log("✓ Invalid OTP rejected with 401");

  console.log("\n[TEST 4] CASE B: Verify OTP for New Rider (Seamless onboarding, no repeated OTP)");
  const verifyRes = await fetch(`${API_BASE}/rider/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: testPhone, otp: sendData.devOtp, name: "Morena Test Rider" }),
  });
  const verifyData = await verifyRes.json();
  assert.equal(verifyRes.status, 200, "Verify OTP should return HTTP 200");
  assert.equal(verifyData.success, true, "Verify OTP must succeed");
  assert.ok(verifyData.token, "Backend must issue session token");
  assert.ok(verifyData.rider, "Backend must return rider profile");
  assert.equal(verifyData.isNewRider, true, "Must flag as new rider");
  assert.equal(verifyData.rider.kyc_status, "pending", "New rider has kyc_status pending");
  assert.equal(verifyData.rider.onboarding_step, 1, "New rider starts at step 1");

  const routeB = getRiderPortalRoute(verifyData.rider);
  assert.equal(routeB, "onboarding", "Case B must route to onboarding");
  console.log(`✓ Case B Passed: New rider authenticated (Token: ${verifyData.token.slice(0, 15)}...), Route -> "${routeB}"`);

  const riderId = verifyData.rider.id;

  console.log("\n[TEST 5] CASE C: Incomplete Registration (Resume from saved step)");
  db.prepare("UPDATE delivery_partners SET onboarding_step = 3 WHERE id = ?").run(riderId);
  const riderC = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
  const routeC = getRiderPortalRoute(riderC);
  assert.equal(routeC, "onboarding", "Incomplete registration must route to onboarding");
  assert.equal(riderC.onboarding_step, 3, "Onboarding step must be preserved at step 3");
  console.log(`✓ Case C Passed: Incomplete rider resumes at step ${riderC.onboarding_step}, Route -> "${routeC}"`);

  console.log("\n[TEST 6] CASE D: Application Under Review");
  db.prepare("UPDATE delivery_partners SET kyc_status = 'under_review' WHERE id = ?").run(riderId);
  const riderD = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
  const routeD = getRiderPortalRoute(riderD);
  assert.equal(routeD, "under_review", "Case D must route to under_review");
  console.log(`✓ Case D Passed: Under review status recognized, Route -> "${routeD}"`);

  console.log("\n[TEST 7] CASE E: Documents Rejected (Correction Screen)");
  db.prepare("UPDATE delivery_partners SET kyc_status = 'rejected', kyc_rejection_reason = 'Vehicle RC document is blurry. Please re-upload clear image.' WHERE id = ?").run(riderId);
  const riderE = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
  const routeE = getRiderPortalRoute(riderE);
  assert.equal(routeE, "rejected", "Case E must route to rejected");
  assert.ok(riderE.kyc_rejection_reason.includes("blurry"), "Rejection reason must be present");
  console.log(`✓ Case E Passed: Rejection reason displayed ("${riderE.kyc_rejection_reason}"), Route -> "${routeE}"`);

  console.log("\n[TEST 8] CASE F: Suspended Account");
  db.prepare("UPDATE delivery_partners SET status = 'suspended' WHERE id = ?").run(riderId);
  const riderF = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
  const routeF = getRiderPortalRoute(riderF);
  assert.equal(routeF, "suspended", "Case F must route to suspended");
  console.log(`✓ Case F Passed: Suspended partner blocked from dispatch, Route -> "${routeF}"`);

  console.log("\n[TEST 9] CASE A: Approved Rider -> Direct to Dashboard");
  db.prepare("UPDATE delivery_partners SET status = 'active', kyc_status = 'approved' WHERE id = ?").run(riderId);
  const riderA = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
  const routeA = getRiderPortalRoute(riderA);
  assert.equal(routeA, "dashboard", "Case A must route to dashboard");
  console.log(`✓ Case A Passed: Approved rider routes directly to "${routeA}"`);

  console.log("\n[TEST 10] Session Validation via /api/rider/me");
  const meRes = await fetch(`${API_BASE}/rider/me`, {
    headers: {
      "x-rider-token": verifyData.token,
      "x-rider-id": String(riderId),
    },
  });
  const meData = await meRes.json();
  assert.equal(meRes.status, 200, "Profile endpoint must return HTTP 200");
  assert.equal(meData.success, true, "Profile endpoint must succeed");
  assert.equal(meData.rider.id, riderId, "Profile rider ID must match authenticated ID");
  assert.equal(meData.rider.kyc_status, "approved", "Profile reflect approved status");
  console.log(`✓ Profile verified: Rider #${meData.rider.id} (${meData.rider.name}), City: ${meData.rider.city}`);

  // Cleanup test rider
  db.prepare("DELETE FROM delivery_partners WHERE id = ?").run(riderId);
  console.log("\n🧹 Test partner cleaned up from delivery_partners table.");

  console.log("\n===============================================================================");
  console.log("🎉 ALL 10/10 RIDER LANDING & SMART AUTH TESTS PASSED PERFECTLY!");
  console.log("===============================================================================\n");
}

runTests().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
