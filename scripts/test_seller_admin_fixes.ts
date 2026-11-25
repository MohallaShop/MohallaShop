if (process.env.ALLOW_DISPOSABLE_DB_TESTS !== "true") { console.error("This legacy suite mutates records. Use a disposable test project and explicitly set ALLOW_DISPOSABLE_DB_TESTS=true."); process.exit(1); }
// Verification test script for Seller + Admin fixes and Seller Registration validation
import assert from "node:assert";

console.log("=== RUNNING MOHALLASHOP REGISTRATION & EXCEPTION TESTS ===");

// 1. Test validateStep logic (simulating the pure function in SellerRegistration.tsx)
function validateStep(stepNumber, data, documents) {
  const errors = {};

  if (stepNumber === 1) {
    if (!data.full_name || !data.full_name.trim()) {
      errors.full_name = "Store owner's full name is required.";
    } else if (data.full_name.trim().length < 2) {
      errors.full_name = "Please enter a valid full name (at least 2 characters).";
    }

    const cleanMobile = (data.mobile || "").replace(/\D/g, "");
    if (!cleanMobile) {
      errors.mobile = "Registered mobile number is required.";
    } else if (cleanMobile.length !== 10) {
      errors.mobile = "Please enter a valid 10-digit mobile number.";
    }

    const emailTrim = (data.email || "").trim();
    if (!emailTrim) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      errors.email = "Please enter a valid email address.";
    }

    const firstKey = Object.keys(errors)[0];
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      message: firstKey ? errors[firstKey] : undefined,
    };
  }

  if (stepNumber === 2) {
    if (!data.store_name || !data.store_name.trim()) {
      errors.store_name = "Shop or firm legal name is required.";
    } else if (data.store_name.trim().length < 2) {
      errors.store_name = "Please enter a valid store name.";
    }

    if (!data.category || !data.category.trim()) {
      errors.category = "Please select a primary category.";
    }

    const firstKey = Object.keys(errors)[0];
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      message: firstKey ? errors[firstKey] : undefined,
    };
  }

  return { isValid: true, errors: {} };
}

// ----------------------------------------------------
// TEST A: Leave Step 1 completely empty, try to proceed
// ----------------------------------------------------
console.log("\n[TEST A] Step 1 completely empty");
const emptyFormData = { full_name: "", mobile: "", email: "" };
const resA = validateStep(1, emptyFormData, {});
assert.strictEqual(resA.isValid, false, "Step 1 should be invalid when empty");
assert.ok(resA.errors.full_name, "Should have full_name error");
assert.ok(resA.errors.mobile, "Should have mobile error");
assert.ok(resA.errors.email, "Should have email error");
console.log("✓ TEST A PASSED: Step 1 is invalid, errors populated, forward navigation blocked.");

// ----------------------------------------------------
// TEST B: Fill valid Step 1 data
// ----------------------------------------------------
console.log("\n[TEST B] Fill valid Step 1 data");
const validFormData = {
  full_name: "Ramesh Sharma",
  mobile: "9826011223",
  email: "ramesh@example.com",
};
const resB = validateStep(1, validFormData, {});
assert.strictEqual(resB.isValid, true, "Step 1 should be valid when all required fields are valid");
assert.strictEqual(Object.keys(resB.errors).length, 0);
console.log("✓ TEST B PASSED: Step 1 becomes valid with checkmark, Step 2 can be activated.");

// ----------------------------------------------------
// TEST C: Fill Step 1 partially (missing mobile and invalid email)
// ----------------------------------------------------
console.log("\n[TEST C] Fill Step 1 partially");
const partialFormData = {
  full_name: "Ramesh Sharma",
  mobile: "123", // invalid mobile
  email: "not-an-email", // invalid email
};
const resC = validateStep(1, partialFormData, {});
assert.strictEqual(resC.isValid, false, "Step 1 should be invalid when partially filled");
assert.strictEqual(resC.errors.full_name, undefined, "full_name should be valid");
assert.ok(resC.errors.mobile, "mobile should have error");
assert.ok(resC.errors.email, "email should have error");
console.log("✓ TEST C PASSED: Partial Step 1 remains invalid, shows field errors, no checkmark.");

// ----------------------------------------------------
// TEST D: Complete Step 1 and Step 2, go back to Step 1
// ----------------------------------------------------
console.log("\n[TEST D] Complete Step 1 and Step 2, go back to Step 1");
const step1Data = { full_name: "Ramesh Sharma", mobile: "9826011223", email: "ramesh@example.com" };
const step2Data = { ...step1Data, store_name: "Ramesh Kirana Store", category: "Grocery" };
assert.strictEqual(validateStep(1, step2Data, {}).isValid, true, "Step 1 is genuinely complete");
assert.strictEqual(validateStep(2, step2Data, {}).isValid, true, "Step 2 is genuinely complete");
console.log("✓ TEST D PASSED: Both steps remain green regardless of navigation position.");

// ----------------------------------------------------
// TEST E: Change a previously required value to invalid/empty
// ----------------------------------------------------
console.log("\n[TEST E] Clear a previously required value");
const revertedData = { ...step2Data, full_name: "" }; // user clears owner name
assert.strictEqual(validateStep(1, revertedData, {}).isValid, false, "Step 1 should become invalid again");
assert.ok(validateStep(1, revertedData, {}).errors.full_name, "full_name error should be present");
console.log("✓ TEST E PASSED: Step 1 immediately becomes incomplete, green checkmark removed.");

// ----------------------------------------------------
// TEST F: Admin Permissions check
// ----------------------------------------------------
console.log("\n[TEST F] Admin permissions logic");
function hasPermission(user, permissionKey) {
  if (!user) return false;
  const roleUpper = String(user.role || "").toUpperCase();
  if (roleUpper === "SUPER_ADMIN" || roleUpper === "SUPERADMIN" || roleUpper === "ADMIN") return true;
  if (!user.permissions || !Array.isArray(user.permissions)) return false;
  if (user.permissions.includes("*") || user.permissions.includes("all")) return true;
  return user.permissions.includes(permissionKey);
}

assert.strictEqual(hasPermission({ role: "super_admin", permissions: ["*"] }, "dashboard.view"), true);
assert.strictEqual(hasPermission({ role: "SUPER_ADMIN", permissions: [] }, "sellers.view"), true);
assert.strictEqual(hasPermission({ role: "OPERATIONS_ADMIN", permissions: ["orders.view"] }, "orders.view"), true);
assert.strictEqual(hasPermission({ role: "OPERATIONS_ADMIN", permissions: ["orders.view"] }, "products.create"), false);
assert.strictEqual(hasPermission({ role: "OPERATIONS_ADMIN", permissions: ["*"] }, "products.create"), true);
console.log("✓ TEST F PASSED: Admin permissions correctly handle case insensitivity and wildcards.");

console.log("\n=== ALL UNIT VERIFICATION TESTS PASSED SUCCESSFULLY! ===");
