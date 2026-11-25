if (process.env.ALLOW_DISPOSABLE_DB_TESTS !== "true") { console.error("This legacy suite mutates records. Use a disposable test project and explicitly set ALLOW_DISPOSABLE_DB_TESTS=true."); process.exit(1); }
// scripts/audit-test-suite.mjs
// Comprehensive automated test suite for MohallaShop pre-testing release readiness audit

import assert from "node:assert";
import http from "node:http";

const API_BASE = "http://localhost:8787";

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_BASE);
    const req = http.request(
      url,
      {
        method: options.method || "GET",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": `192.168.1.${Math.floor(Math.random() * 200 + 10)}`,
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

const results = [];

async function runTest(name, fn) {
  process.stdout.write(`[TEST] ${name} ... `);
  try {
    await fn();
    console.log("PASSED");
    results.push({ name, status: "PASSED" });
  } catch (err) {
    console.log(`FAILED: ${err.message}`);
    results.push({ name, status: "FAILED", error: err.message });
  }
}

async function main() {
  console.log("=================================================");
  console.log("MOHALLASHOP AUTOMATED PRE-TESTING AUDIT TEST SUITE");
  console.log("=================================================\n");

  // TEST 1: Customer OTP Guard - Send & Cooldown
  await runTest("Customer OTP - 60s Resend Cooldown Enforcement", async () => {
    const testEmail = `audit_cooldown_${Date.now()}@example.com`;
    // 1st Send
    const res1 = await request("/api/auth/otp/guard", {
      method: "POST",
      body: { email: testEmail, action: "send" },
    });
    assert.strictEqual(res1.status, 200, "First send must return 200 OK");
    assert.strictEqual(res1.body.allowed, true);

    // 2nd Send immediately within 60s
    const res2 = await request("/api/auth/otp/guard", {
      method: "POST",
      body: { email: testEmail, action: "send" },
    });
    assert.strictEqual(res2.status, 429, "Immediate second send must return 429 Too Many Requests");
    assert.strictEqual(res2.body.allowed, false);
    assert.ok(res2.headers["retry-after"], "Response must include Retry-After header");
  });

  // TEST 2: Customer OTP Guard - Strict 3-Attempt Lockout
  await runTest("Customer OTP - Strict 3-Attempt Lockout Enforcement", async () => {
    const testEmail = `audit_lockout_${Date.now()}@example.com`;
    // Initial send
    await request("/api/auth/otp/guard", {
      method: "POST",
      body: { email: testEmail, action: "send" },
    });

    // Attempt 1: Fail
    const fail1 = await request("/api/auth/otp/guard", {
      method: "POST",
      body: { email: testEmail, action: "fail" },
    });
    assert.strictEqual(fail1.status, 200);
    assert.strictEqual(fail1.body.locked, false);
    assert.strictEqual(fail1.body.remaining, 2);

    // Attempt 2: Fail
    const fail2 = await request("/api/auth/otp/guard", {
      method: "POST",
      body: { email: testEmail, action: "fail" },
    });
    assert.strictEqual(fail2.status, 200);
    assert.strictEqual(fail2.body.locked, false);
    assert.strictEqual(fail2.body.remaining, 1);

    // Attempt 3: Fail -> Must lock challenge!
    const fail3 = await request("/api/auth/otp/guard", {
      method: "POST",
      body: { email: testEmail, action: "fail" },
    });
    assert.strictEqual(fail3.status, 429, "Third failed attempt must return 429");
    assert.strictEqual(fail3.body.locked, true);
    assert.ok(fail3.body.error.includes("locked"), "Error message must state challenge is locked");

    // Attempt 4: Subsequent check must be rejected with 429
    const checkAfterLock = await request("/api/auth/otp/guard", {
      method: "POST",
      body: { email: testEmail, action: "check" },
    });
    assert.strictEqual(checkAfterLock.status, 429, "Check on locked challenge must return 429");
    assert.strictEqual(checkAfterLock.body.locked, true);
  });

  // TEST 3: Seller OTP 3-Attempt Lockout
  await runTest("Seller OTP - Strict 3-Attempt Lockout Enforcement", async () => {
    const testPhone = `9199990000${Math.floor(Math.random() * 90 + 10)}`;
    // Send OTP
    const sendRes = await request("/api/seller/otp/send", {
      method: "POST",
      body: { phone: testPhone },
    });
    assert.strictEqual(sendRes.status, 200, "Seller send OTP must succeed");

    // 3 Invalid verification attempts
    for (let i = 1; i <= 3; i++) {
      const verifyRes = await request("/api/seller/otp/verify", {
        method: "POST",
        body: { phone: testPhone, otp: "000000" },
      });
      if (i < 3) {
        assert.ok(verifyRes.status === 400 || verifyRes.status === 401, `Attempt ${i} should return 400 or 401`);
      } else {
        assert.strictEqual(verifyRes.status, 429, "Attempt 3 must trigger 429 lockout");
        assert.ok(verifyRes.body.error.includes("locked") || verifyRes.body.error.includes("exceeded"));
      }
    }

    // 4th attempt must be rejected immediately
    const verifyAfterLock = await request("/api/seller/otp/verify", {
      method: "POST",
      body: { phone: testPhone, otp: "000000" },
    });
    assert.strictEqual(verifyAfterLock.status, 429, "Post-lockout attempt must return 429");
  });

  // TEST 4: Rider OTP 3-Attempt Lockout
  await runTest("Rider OTP - Strict 3-Attempt Lockout Enforcement", async () => {
    const testPhone = `9888${Math.floor(Math.random() * 900000 + 100000)}`;
    // Send OTP first to issue challenge
    const sendRes = await request("/api/rider/auth/send-otp", {
      method: "POST",
      body: { phone: testPhone },
    });
    assert.strictEqual(sendRes.status, 200, "Rider send-otp must return 200 OK");

    // 3 Invalid verification attempts
    for (let i = 1; i <= 3; i++) {
      const verifyRes = await request("/api/rider/auth/verify-otp", {
        method: "POST",
        body: { phone: testPhone, otp: "000000" },
      });
      if (i < 3) {
        assert.ok(verifyRes.status === 400 || verifyRes.status === 401, `Rider attempt ${i} should return 400 or 401, got ${verifyRes.status}`);
      } else {
        assert.strictEqual(verifyRes.status, 429, "Rider attempt 3 must trigger 429 lockout");
      }
    }

    // 4th attempt must return 429
    const verifyAfterLock = await request("/api/rider/auth/verify-otp", {
      method: "POST",
      body: { phone: testPhone, otp: "000000" },
    });
    assert.strictEqual(verifyAfterLock.status, 429, "Rider post-lockout attempt must return 429");
  });

  // TEST 5: Cross-Shop Isolation (IDOR Protection)
  await runTest("Cross-Shop Isolation - IDOR Prevention on Products", async () => {
    // Fetch products to find product
    const productsRes = await request("/api/products");
    assert.strictEqual(productsRes.status, 200);
    const products = productsRes.body.products || productsRes.body || [];
    assert.ok(products.length >= 2, "Must have at least 2 products");

    const p1 = products[0];
    const p1ShopId = p1.shop_id || p1.shopId;
    assert.ok(p1 && p1.id && p1ShopId, "Product 1 must have an ID and shop_id");

    // Attempt to update Product 1 with a different unauthorized shop_id
    const fakeShopId = 999999;
    const updateRes = await request(`/api/seller/products/${p1.id}?shop_id=${fakeShopId}`, {
      method: "PUT",
      body: {
        shop_id: fakeShopId,
        name: "Hacked Product Name",
        price: 1,
      },
    });
    assert.strictEqual(updateRes.status, 403, "Cross-shop product update must return 403 Forbidden");

    // Attempt to delete Product 1 with a different unauthorized shop_id
    const deleteRes = await request(`/api/seller/products/${p1.id}?shop_id=${fakeShopId}`, {
      method: "DELETE",
    });
    assert.strictEqual(deleteRes.status, 403, "Cross-shop product delete must return 403 Forbidden");
  });

  // TEST 6: Admin Route Protection (Unauthenticated calls rejected)
  await runTest("Admin Route Protection - Unauthenticated Access Rejected", async () => {
    const adminRes = await request("/api/admin/dashboard");
    assert.ok(
      adminRes.status === 401 || adminRes.status === 403,
      `Unauthenticated /api/admin/dashboard call must return 401 or 403, got ${adminRes.status}`
    );
  });

  // TEST 7: Preserved Test Data Integrity
  await runTest("Data Integrity - Verify Dummy Shops and Products Intact", async () => {
    const allShopsRes = await request("/api/shops?all=true");
    assert.strictEqual(allShopsRes.status, 200);
    const allShops = allShopsRes.body.shops || allShopsRes.body || [];
    assert.ok(allShops.length >= 10, `Expected at least 10 dummy/test shops, found ${allShops.length}`);

    const activeShopsRes = await request("/api/shops");
    assert.strictEqual(activeShopsRes.status, 200);
    const activeShops = activeShopsRes.body.shops || activeShopsRes.body || [];
    assert.ok(activeShops.length >= 5, `Expected active shops, found ${activeShops.length}`);

    const productsRes = await request("/api/products");
    assert.strictEqual(productsRes.status, 200);
    const products = productsRes.body.products || productsRes.body || [];
    assert.ok(products.length >= 40, `Expected at least 40 test products, found ${products.length}`);
  });

  // Summary
  console.log("\n=================================================");
  console.log("TEST RESULTS SUMMARY");
  console.log("=================================================");
  const passed = results.filter((r) => r.status === "PASSED").length;
  const failed = results.filter((r) => r.status === "FAILED").length;
  console.log(`Total: ${results.length} | Passed: ${passed} | Failed: ${failed}`);
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
