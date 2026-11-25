if (process.env.ALLOW_DISPOSABLE_DB_TESTS !== "true") { console.error("This legacy suite mutates records. Use a disposable test project and explicitly set ALLOW_DISPOSABLE_DB_TESTS=true."); process.exit(1); }
import assert from "node:assert";

const API = "http://localhost:8787/api";

async function testEmailOtpFlow() {
  console.log("==========================================");
  console.log("TESTING EMAIL OTP AUTHENTICATION FLOW");
  console.log("==========================================");

  const testEmail = `test_${Date.now()}@example.com`;

  // 1. Verify deprecated endpoint is blocked with 410 Gone (no legacy bypass)
  const legacyRes = await fetch(`${API}/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail }),
  });
  assert.strictEqual(legacyRes.status, 410, "Legacy endpoint must be safely deprecated with 410");
  const legacyData = await legacyRes.json();
  assert.ok(legacyData.error.includes("Supabase Auth"), "Error message points to Supabase Auth");
  console.log("✓ 1. Deprecated legacy endpoint safely returns 410 Gone");

  // 2. Test resolve-account validation
  const emptyResolve = await fetch(`${API}/auth/resolve-account`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.strictEqual(emptyResolve.status, 400, "Empty identifier must return 400");
  console.log("✓ 2. Account resolution rejects empty identifier");

  // 3. Test resolve-account with valid format
  const validResolve = await fetch(`${API}/auth/resolve-account`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: testEmail }),
  });
  assert.strictEqual(validResolve.status, 200, "Valid resolution check returns 200");
  const resolveData = await validResolve.json();
  assert.strictEqual(resolveData.existsInProfile, false);
  console.log("✓ 3. Account resolution safely returns existsInProfile=false for new user");

  // 4. Test OTP guard
  const guardRes = await fetch(`${API}/auth/otp/guard`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, action: "check" }),
  });
  assert.strictEqual(guardRes.status, 200, "OTP guard check returns 200");
  const guardData = await guardRes.json();
  assert.strictEqual(guardData.locked, false);
  console.log("✓ 4. OTP security guard operational for customer verification");

  console.log("\n==========================================");
  console.log("ALL EMAIL OTP BACKEND TESTS PASSED (100% OK)");
  console.log("==========================================");
}

testEmailOtpFlow().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
