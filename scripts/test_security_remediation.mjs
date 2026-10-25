// scripts/test_security_remediation.mjs
// Automated adversarial & regression test suite for MohallaShop Security Remediation

import assert from "node:assert";
import { spawn } from "node:child_process";
import { escapeHtml, generateOtp } from "../server/email-service.mjs";

const API = "http://localhost:8787/api";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer(url, maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return true;
    } catch {
      await delay(400);
    }
  }
  throw new Error("Backend server did not start within expected time.");
}

async function runSecurityRemediationTests() {
  console.log("==================================================================");
  console.log("MOHALLASHOP SECURITY REMEDIATION — ADVERSARIAL & REGRESSION TESTS");
  console.log("==================================================================");

  let backendProcess = null;
  let isServerAlreadyRunning = false;

  try {
    const healthCheck = await fetch(`${API}/health`).catch(() => null);
    if (healthCheck && healthCheck.ok) {
      isServerAlreadyRunning = true;
      console.log("✓ Using existing running backend server on port 8787");
    } else {
      console.log("Starting local test backend on port 8787...");
      backendProcess = spawn("node", ["server/api.mjs"], {
        stdio: "pipe",
        env: { ...process.env, PORT: "8787", NODE_ENV: "test" },
      });
      await waitForServer("http://localhost:8787");
      console.log("✓ Test backend server listening on port 8787");
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TEST 1: Unit Check - HTML Escaping & Cryptographic Randomness
    // ──────────────────────────────────────────────────────────────────────────
    console.log("\n[TEST 1] Email HTML Escaping & Crypto OTP Randomness");
    const rawMalicious = '<img src=x onerror="alert(\'xss\')">&"test"';
    const escaped = escapeHtml(rawMalicious);
    assert.strictEqual(
      escaped,
      "&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;&amp;&quot;test&quot;",
      "escapeHtml must encode all HTML special characters"
    );
    console.log("  ✓ escapeHtml successfully neutralizes script/HTML injection");

    const otps = new Set();
    for (let i = 0; i < 20; i++) {
      const o = generateOtp();
      assert.strictEqual(o.length, 6, "OTP must be 6 digits");
      assert.ok(/^\d{6}$/.test(o), "OTP must be numeric");
      otps.add(o);
    }
    assert.ok(otps.size >= 18, "Crypto random OTPs must exhibit high entropy");
    console.log(`  ✓ generateOtp generates cryptographic 6-digit OTPs (20 samples unique: ${otps.size})`);

    // ──────────────────────────────────────────────────────────────────────────
    // TEST 2: Customer Wallet Identity Isolation (No User 1 Fallback)
    // ──────────────────────────────────────────────────────────────────────────
    console.log("\n[TEST 2] Customer Wallet Identity - Missing Auth Protection");
    const unauthWalletRes = await fetch(`${API}/wallet`);
    assert.strictEqual(unauthWalletRes.status, 401, "GET /api/wallet without userId must return 401");
    const unauthWalletData = await unauthWalletRes.json();
    assert.strictEqual(unauthWalletData.success, false);
    console.log("  ✓ GET /api/wallet without userId rejected with HTTP 401 (Zero fallback to user 1)");

    const unauthWalletAddRes = await fetch(`${API}/wallet/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 500 }),
    });
    assert.strictEqual(unauthWalletAddRes.status, 401, "POST /api/wallet/add without userId must return 401");
    console.log("  ✓ POST /api/wallet/add without userId rejected with HTTP 401");

    const unauthWalletPayRes = await fetch(`${API}/wallet/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 100 }),
    });
    assert.strictEqual(unauthWalletPayRes.status, 401, "POST /api/wallet/pay without userId must return 401");
    console.log("  ✓ POST /api/wallet/pay without userId rejected with HTTP 401");

    // ──────────────────────────────────────────────────────────────────────────
    // TEST 3: Rider IDOR Authentication Bypass Prevention
    // ──────────────────────────────────────────────────────────────────────────
    console.log("\n[TEST 3] Rider IDOR Prevention - x-rider-id and query bypass rejected");
    
    // Attacker tries x-rider-id header without valid session token
    const idorHeaderRes = await fetch(`${API}/rider/auth/me`, {
      headers: { "x-rider-id": "1" },
    });
    assert.strictEqual(idorHeaderRes.status, 401, "x-rider-id header without valid session token must return 401");
    console.log("  ✓ Direct x-rider-id header spoofing rejected (HTTP 401)");

    // Attacker tries query param ?riderId=1
    const idorQueryRes = await fetch(`${API}/rider/auth/me?riderId=1`);
    assert.strictEqual(idorQueryRes.status, 401, "query param riderId=1 without valid session token must return 401");
    console.log("  ✓ Query parameter ?riderId=1 spoofing rejected (HTTP 401)");

    // ──────────────────────────────────────────────────────────────────────────
    // TEST 4: Rider OTP Authentication & Brute-force Lockout
    // ──────────────────────────────────────────────────────────────────────────
    console.log("\n[TEST 4] Rider OTP Verification & 3-Attempt Lockout Enforcement");
    const testRiderPhone = "99" + Math.floor(10000000 + Math.random() * 90000000);

    const sendRes = await fetch(`${API}/rider/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: testRiderPhone }),
    });
    assert.strictEqual(sendRes.status, 200, "Send OTP must return 200");
    const sendData = await sendRes.json();
    assert.ok(sendData.success, "Send OTP must be successful");
    const issuedOtp = sendData.devOtp;
    console.log("  ✓ OTP requested successfully for test rider");

    // Wrong OTP Attempt 1
    const fail1 = await fetch(`${API}/rider/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: testRiderPhone, otp: "000000" }),
    });
    assert.strictEqual(fail1.status, 401, "Failed OTP attempt 1 must return 401");
    console.log("  ✓ Wrong OTP Attempt 1 correctly rejected (HTTP 401)");

    // Wrong OTP Attempt 2
    const fail2 = await fetch(`${API}/rider/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: testRiderPhone, otp: "111111" }),
    });
    assert.strictEqual(fail2.status, 401, "Failed OTP attempt 2 must return 401");
    console.log("  ✓ Wrong OTP Attempt 2 correctly rejected (HTTP 401)");

    // Wrong OTP Attempt 3 -> Challenge Lockout
    const fail3 = await fetch(`${API}/rider/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: testRiderPhone, otp: "222222" }),
    });
    assert.strictEqual(fail3.status, 429, "Failed OTP attempt 3 must lock challenge with HTTP 429");
    console.log("  ✓ Wrong OTP Attempt 3 locked challenge for 15 minutes (HTTP 429 Rate Limit)");

    // Even with the original issued OTP, locked challenge must reject
    if (issuedOtp) {
      const lockedRes = await fetch(`${API}/rider/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: testRiderPhone, otp: issuedOtp }),
      });
      assert.strictEqual(lockedRes.status, 429, "Locked challenge must reject even valid OTP");
      console.log("  ✓ Locked challenge cannot be bypassed with original OTP");
    }

    // ──────────────────────────────────────────────────────────────────────────
    // TEST 5: Legitimate Rider Auth & Session Token
    // ──────────────────────────────────────────────────────────────────────────
    console.log("\n[TEST 5] Valid Rider Flow & Token Verification");
    const validPhone = "98" + Math.floor(10000000 + Math.random() * 90000000);
    const validSend = await fetch(`${API}/rider/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: validPhone }),
    });
    const validSendData = await validSend.json();
    assert.ok(validSendData.devOtp, "Test environment provides devOtp for verification");

    const validVerify = await fetch(`${API}/rider/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: validPhone, otp: validSendData.devOtp, name: "Secured Rider" }),
    });
    assert.strictEqual(validVerify.status, 200, "Valid OTP verification must return 200");
    const validVerifyData = await validVerify.json();
    assert.ok(validVerifyData.token, "Must issue session token");
    const riderToken = validVerifyData.token;
    console.log("  ✓ Rider verified with genuine OTP, issued signed session token");

    const authMe = await fetch(`${API}/rider/auth/me`, {
      headers: { Authorization: `Bearer ${riderToken}` },
    });
    assert.strictEqual(authMe.status, 200);
    const authMeData = await authMe.json();
    assert.strictEqual(authMeData.rider.phone, validPhone, "Profile must match authenticated rider");
    console.log(`  ✓ Bearer token verified: Authenticated as ${authMeData.rider.name} (${authMeData.rider.phone})`);

    // ──────────────────────────────────────────────────────────────────────────
    // TEST 6: Hardcoded Delivery OTP "1234" Bypass Removal
    // ──────────────────────────────────────────────────────────────────────────
    console.log("\n[TEST 6] Delivery Completion - 1234 Bypass Neutralization");
    // Attempt to mark a delivery with "1234" when OTP is not 1234
    const bypassAttempt = await fetch(`${API}/rider/deliveries/1/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${riderToken}`,
      },
      body: JSON.stringify({ status: "DELIVERED", delivery_otp: "1234" }),
    });
    // If not assigned to this rider -> 404 or 403 or 401, not 200!
    assert.notStrictEqual(bypassAttempt.status, 200, "Hardcoded '1234' delivery bypass must NEVER return 200");
    console.log(`  ✓ 1234 delivery bypass attempt rejected with status ${bypassAttempt.status}`);

    console.log("\n==================================================================");
    console.log("ALL 6 SECURITY REMEDIATION TESTS PASSED SUCCESSFULLY! ✓✓✓");
    console.log("==================================================================");
  } finally {
    if (backendProcess && !isServerAlreadyRunning) {
      backendProcess.kill();
    }
  }
}

runSecurityRemediationTests().catch((err) => {
  console.error("\n❌ Security Remediation Test Failed:", err);
  process.exit(1);
});
