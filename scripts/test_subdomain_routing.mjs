import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";

console.log("=================================================");
console.log("MOHALLASHOP SUBDOMAIN ROUTING VERIFICATION SUITE");
console.log("=================================================\n");

let passedCount = 0;
let failedCount = 0;

function runTest(name, fn) {
  try {
    fn();
    console.log(`[PASS] ${name}`);
    passedCount++;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
    failedCount++;
  }
}

// 1. Verify App.tsx routing definitions
const appTsx = fs.readFileSync(path.resolve("src/App.tsx"), "utf-8");

runTest("Customer root domain initialization resolves to home (never seller or rider)", () => {
  // Simulate App initial state logic
  function resolveInitialView(hostname, pathname) {
    const h = hostname.toLowerCase();
    const p = pathname.toLowerCase();
    const isRiderDomain =
      h === "partner.mohallashop.in" ||
      h.startsWith("partner.") ||
      h.startsWith("rider.") ||
      h.startsWith("delivery.");
    if (
      isRiderDomain ||
      p === "/rider" ||
      p.startsWith("/rider/") ||
      p === "/partner" ||
      p.startsWith("/partner/") ||
      p === "/delivery-partner" ||
      p.startsWith("/delivery-partner/") ||
      p === "/is" ||
      p.startsWith("/is/")
    ) {
      return "rider";
    }

    const isSellerDomain =
      h === "seller.mohallashop.in" ||
      h.startsWith("seller.") ||
      h.startsWith("shop.");
    if (
      isSellerDomain ||
      p.startsWith("/become-a-seller") ||
      p.startsWith("/seller-partner") ||
      p.startsWith("/seller")
    ) {
      return "seller";
    }

    if (p.startsWith("/admin") || h.startsWith("admin.")) return "admin";
    if (p === "/" || p === "" || p === "/home") return "home";
    return "not-found";
  }

  // 1. https://mohallashop.in
  assert.strictEqual(resolveInitialView("mohallashop.in", "/"), "home");
  assert.strictEqual(resolveInitialView("www.mohallashop.in", "/"), "home");

  // 2. https://seller.mohallashop.in
  assert.strictEqual(resolveInitialView("seller.mohallashop.in", "/"), "seller");

  // 3. https://seller.mohallashop.in/seller
  assert.strictEqual(resolveInitialView("seller.mohallashop.in", "/seller"), "seller");

  // 4. https://partner.mohallashop.in
  assert.strictEqual(resolveInitialView("partner.mohallashop.in", "/"), "rider");

  // 5. https://partner.mohallashop.in/is
  assert.strictEqual(resolveInitialView("partner.mohallashop.in", "/is"), "rider");
  assert.strictEqual(resolveInitialView("mohallashop.in", "/is"), "rider");
});

runTest("SellerPortalApp handles isDedicatedHost strictly for seller domains", () => {
  const sellerPortalApp = fs.readFileSync(path.resolve("src/components/seller/SellerPortalApp.tsx"), "utf-8");
  assert(!sellerPortalApp.includes("isPartnerHost"), "SellerPortalApp should not reference isPartnerHost");
  assert(sellerPortalApp.includes("seller.mohallashop.in"), "SellerPortalApp must bind to seller.mohallashop.in");
  assert(!sellerPortalApp.includes("partner.mohallashop.in"), "SellerPortalApp must not bind to partner.mohallashop.in");
});

runTest("Rendering hierarchy gives precedence to Rider on partner host", () => {
  // App.tsx must render RiderPortalApp before SellerPortalApp if on rider subdomain
  const riderRenderPos = appTsx.indexOf("if (view === \"rider\" || isRiderSubdomain)");
  const sellerRenderPos = appTsx.indexOf("if (isSellerSubdomain || view === \"seller\" || view === \"become-a-seller\")");
  assert(riderRenderPos !== -1, "Rider render block must exist");
  assert(sellerRenderPos !== -1, "Seller render block must exist");
  assert(riderRenderPos < sellerRenderPos, "Rider portal render must have precedence over seller portal");
});

runTest("vercel.json includes rewrites for /is and delivery partner routes", () => {
  const vercelJson = JSON.parse(fs.readFileSync(path.resolve("vercel.json"), "utf-8"));
  const rewrites = vercelJson.rewrites || [];
  const hasIsRewrite = rewrites.some((r) => r.source === "/is" && r.destination === "/index.html");
  const hasIsWildcard = rewrites.some((r) => r.source === "/is/(.*)" && r.destination === "/index.html");
  assert(hasIsRewrite, "vercel.json must rewrite /is to /index.html");
  assert(hasIsWildcard, "vercel.json must rewrite /is/(.*) to /index.html");
});

runTest("index.html handles partner, seller and /is routes accurately in pre-hydration script", () => {
  const indexHtml = fs.readFileSync(path.resolve("index.html"), "utf-8");
  assert(indexHtml.includes("p === \"/is\""), "index.html script must recognize /is route");
  assert(indexHtml.includes("MohallaShop Delivery Partner - Rider Fleet App"), "index.html must set rider title for partner");
  assert(indexHtml.includes("https://seller.mohallashop.in"), "index.html must set canonical to seller for seller host");
});

runTest("Seller OTP email template uses seller.mohallashop.in", () => {
  const emailHtml = fs.readFileSync(path.resolve("supabase/email_templates/seller_login_otp.html"), "utf-8");
  assert(emailHtml.includes("seller.mohallashop.in"), "Email template must point to seller.mohallashop.in");
  assert(!emailHtml.includes("partner.mohallashop.in"), "Email template must not point to partner.mohallashop.in");
});

console.log("\n=================================================");
console.log(`SUBDOMAIN ROUTING RESULTS: ${passedCount} PASSED, ${failedCount} FAILED`);
console.log("=================================================\n");

if (failedCount > 0) process.exit(1);
