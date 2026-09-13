import assert from "node:assert";

const API = "http://localhost:8787/api";

async function testEmailOtpFlow() {
  console.log("==========================================");
  console.log("TESTING EMAIL OTP AUTHENTICATION FLOW");
  console.log("==========================================");

  const testEmail = `test_${Date.now()}@example.com`;

  // 1. Invalid email validation
  const invalidRes = await fetch(`${API}/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "invalid-email" }),
  });
  assert.strictEqual(invalidRes.status, 400, "Should reject invalid email format");
  console.log("✓ 1. Rejects invalid email address properly");

  // 2. Send OTP to valid email
  const sendRes = await fetch(`${API}/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, name: "Bhanu Test", type: "register" }),
  });
  assert.strictEqual(sendRes.status, 200, "Should succeed sending OTP");
  const sendData = await sendRes.json();
  assert.strictEqual(sendData.success, true);
  assert.strictEqual(sendData.email, testEmail);
  console.log("✓ 2. Successfully generated & sent OTP for:", testEmail);

  // 3. Test wrong OTP rejection
  const wrongOtpRes = await fetch(`${API}/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail, otp: "000000" }),
  });
  assert.strictEqual(wrongOtpRes.status, 400, "Should reject incorrect OTP");
  const wrongOtpData = await wrongOtpRes.json();
  assert.ok(wrongOtpData.error.includes("Invalid OTP"), "Error message should mention invalid OTP");
  console.log("✓ 3. Properly rejected wrong OTP code");

  // 4. Test missing OTP
  const missingOtpRes = await fetch(`${API}/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: testEmail }),
  });
  assert.strictEqual(missingOtpRes.status, 400);
  console.log("✓ 4. Properly rejected empty OTP request");

  console.log("\n==========================================");
  console.log("ALL EMAIL OTP BACKEND TESTS PASSED (100% OK)");
  console.log("==========================================");
}

testEmailOtpFlow().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
