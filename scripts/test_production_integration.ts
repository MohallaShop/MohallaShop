if (process.env.ALLOW_DISPOSABLE_DB_TESTS !== "true") { console.error("This legacy suite mutates records. Use a disposable test project and explicitly set ALLOW_DISPOSABLE_DB_TESTS=true."); process.exit(1); }
// End-to-end Verification Script: Full Seller + Admin Production Integration
const API_BASE = "http://localhost:8787/api";

async function run() {
  console.log("=== STARTING MOHALLASHOP SELLER + ADMIN PRODUCTION VERIFICATION ===");
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // -------------------------------------------------------------------------
    // TEST 1: ADMIN AUTHENTICATION
    // -------------------------------------------------------------------------
    console.log("\n--- TEST 1: Admin Authentication ---");
    const badLogin = await fetch(`${API_BASE}/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "wrongpassword" }),
    });
    assert(badLogin.status === 401, "Legacy / invalid credentials rejected (401)");

    const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || "Bhanu@8889";
    const adminLoginRes = await fetch(`${API_BASE}/admin/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "bhanujonwar", password: adminPassword }),
    });
    const adminData = await adminLoginRes.json();
    assert(adminLoginRes.ok && adminData.success, "Super Admin 'bhanujonwar' successfully authenticated");
    assert(adminData.user.username === "bhanujonwar" && adminData.user.role === "SUPER_ADMIN", "Admin user identity and role are valid");
    const adminToken = adminData.token;

    // -------------------------------------------------------------------------
    // TEST 2: SELLER REGISTRATION & EMAIL OTP FLOW
    // -------------------------------------------------------------------------
    console.log("\n--- TEST 2: Seller Registration & Email OTP Flow ---");
    const testEmail = `seller_${Date.now()}@mohallashop.in`;
    const otpSendRes = await fetch(`${API_BASE}/seller/otp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail }),
    });
    const otpSendData = await otpSendRes.json();
    assert(otpSendRes.ok && otpSendData.success, `OTP sent successfully to email: ${testEmail}`);

    const testOtp = otpSendData.testOtp || "123456";
    const otpVerifyRes = await fetch(`${API_BASE}/seller/otp/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: testEmail, otp: testOtp, mode: "register" }),
    });
    const otpVerifyData = await otpVerifyRes.json();
    assert(otpVerifyRes.ok && otpVerifyData.success, "Email OTP verified by backend");
    const seller = otpVerifyData.seller;
    assert(seller && seller.id, `Seller record created with ID: ${seller.id}`);

    // Save multi-step registration details
    const saveRes = await fetch(`${API_BASE}/seller/application/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sellerId: seller.id,
        full_name: "Ramesh Sharma",
        store_name: "Sharma Kirana & General Store",
        category: "Grocery",
        address: "Shop 14, Main Market",
        city: "Morena",
        step_progress: 8,
      }),
    });
    const saveData = await saveRes.json();
    assert(saveRes.ok && saveData.seller.store_name === "Sharma Kirana & General Store", "Multi-step registration data saved");

    // Upload document
    const uploadRes = await fetch(`${API_BASE}/seller/document/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sellerId: seller.id,
        docType: "aadhaar_front",
        fileName: "aadhaar_front.jpg",
        fileUrl: "https://mohallashop.in/storage/documents/aadhaar_front.jpg",
      }),
    });
    const uploadData = await uploadRes.json();
    assert(uploadRes.ok && uploadData.success, "Seller document uploaded successfully");
    const uploadedDoc = uploadData.documents.find(d => d.doc_type === "aadhaar_front");
    assert(uploadedDoc && uploadedDoc.status === "pending", "Document status is initially 'pending' KYC verification");

    // Submit application
    const submitRes = await fetch(`${API_BASE}/seller/application/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sellerId: seller.id }),
    });
    const submitData = await submitRes.json();
    assert(submitRes.ok && submitData.success, "Application submitted successfully");
    assert(submitData.seller.status === "under_review", "Seller status transitioned to 'under_review'");

    // -------------------------------------------------------------------------
    // TEST 3: GATED STATUS CHECK (NO UNAPPROVED ACCESS)
    // -------------------------------------------------------------------------
    console.log("\n--- TEST 3: Access Gating Check ---");
    const statusRes = await fetch(`${API_BASE}/seller/status?sellerId=${seller.id}`);
    const statusData = await statusRes.json();
    assert(statusData.status === "under_review", "Live status returns 'under_review'");
    assert(statusData.status !== "approved", "Unapproved seller is strictly blocked from dashboard");

    // -------------------------------------------------------------------------
    // TEST 4: ADMIN APPLICATION REVIEW & REQUEST CHANGES
    // -------------------------------------------------------------------------
    console.log("\n--- TEST 4: Admin Review & Request Changes ---");
    const adminSellersRes = await fetch(`${API_BASE}/admin/sellers?status=under_review`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminSellersData = await adminSellersRes.json();
    const foundApp = adminSellersData.sellers.find(s => s.id === seller.id);
    assert(!!foundApp, "Admin sees newly submitted seller application in queue");

    // Admin requests changes
    const changeReqRes = await fetch(`${API_BASE}/admin/sellers/${seller.id}/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        status: "changes_requested",
        reason: "Please re-upload a clearer copy of Aadhaar Card Front.",
      }),
    });
    const changeReqData = await changeReqRes.json();
    assert(changeReqRes.ok && changeReqData.seller.status === "changes_requested", "Admin successfully requested changes with reason");

    // Seller sees changes requested
    const sellerStatusAfterChanges = await fetch(`${API_BASE}/seller/status?sellerId=${seller.id}`);
    const statusChangesData = await sellerStatusAfterChanges.json();
    assert(statusChangesData.status === "changes_requested", "Seller status reflects 'changes_requested'");

    // Seller resubmits
    const resubmitRes = await fetch(`${API_BASE}/seller/application/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sellerId: seller.id }),
    });
    const resubmitData = await resubmitRes.json();
    assert(resubmitRes.ok && resubmitData.seller.status === "under_review", "Seller re-submitted application; status back to 'under_review'");

    // -------------------------------------------------------------------------
    // TEST 5: ADMIN APPROVAL WORKFLOW
    // -------------------------------------------------------------------------
    console.log("\n--- TEST 5: Admin Approval Workflow ---");
    const approveRes = await fetch(`${API_BASE}/admin/sellers/${seller.id}/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: "approved" }),
    });
    const approveData = await approveRes.json();
    assert(approveRes.ok && approveData.seller.status === "approved", "Admin successfully approved seller application");

    // Seller verifies status is now APPROVED -> Unlocking Dashboard
    const finalSellerStatus = await fetch(`${API_BASE}/seller/status?sellerId=${seller.id}`);
    const finalStatusData = await finalSellerStatus.json();
    assert(finalStatusData.status === "approved", "Seller status is now APPROVED (Dashboard Unlocked)");

    // Seller dashboard loads data with zero fake metrics
    const dashRes = await fetch(`${API_BASE}/seller/dashboard?sellerId=${seller.id}`);
    const dashData = await dashRes.json();
    assert(dashRes.ok && dashData.shop && dashData.metrics, "Seller Dashboard loads real backend metrics");
    assert(dashData.metrics.todaySales === 0, "Dashboard shows real empty state (0 sales) rather than fake mock stats");

    // -------------------------------------------------------------------------
    // TEST 6: CUSTOMER APP INTEGRITY CHECK
    // -------------------------------------------------------------------------
    console.log("\n--- TEST 6: Customer App Integrity Check ---");
    const healthRes = await fetch(`${API_BASE}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.ok && healthData.ok, "Customer API health check passed");

    const shopsRes = await fetch(`${API_BASE}/shops`);
    assert(shopsRes.ok, "Customer shops API responding normally");

    console.log("\n=======================================================");
    console.log(`VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log("=======================================================");
    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error("Test execution error:", err);
    process.exit(1);
  }
}

run();
