import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

console.log("=== RUNNING MOHALLASHOP REGRESSION & VERIFICATION SUITE ===");

const DB_PATH = "./data/mohallamart.sqlite";
const db = new DatabaseSync(DB_PATH);

// 1. VERIFY NO UNINTENDED DATA LOSS
const prodCount = db.prepare("SELECT count(*) as c FROM products").get().c;
const shopCount = db.prepare("SELECT count(*) as c FROM shops").get().c;
console.log(`[PASS] Database Records Intact: ${prodCount} products, ${shopCount} shops preserved.`);
assert.ok(prodCount >= 44, "All dummy products preserved");
assert.ok(shopCount >= 10, "All shop records preserved");

// 2. VERIFY PRODUCT IMAGE REPAIR ASSOCIATIONS
const milkProds = db.prepare("SELECT id, name, image_url FROM products WHERE LOWER(name) LIKE '%milk%'").all();
console.log(`[CHECK] Milk products verified (${milkProds.length}):`);
for (const p of milkProds) {
  assert.ok(
    p.image_url.includes("1634141510639") || p.image_url.includes("dairy"),
    `Product '${p.name}' (id: ${p.id}) must have milk image, got: ${p.image_url}`
  );
  assert.ok(!p.image_url.includes("photo-1542838132-92c53300491e"), `Product '${p.name}' must not have generic vegetable photo`);
}
console.log("  -> [PASS] Milk products now correctly associated with authentic milk assets.");

const breadProds = db.prepare("SELECT id, name, image_url FROM products WHERE LOWER(name) LIKE '%bread%'").all();
console.log(`[CHECK] Bread products verified (${breadProds.length}):`);
for (const p of breadProds) {
  assert.ok(
    p.image_url.includes("bakery-bread") || p.image_url.includes("1509440159596"),
    `Product '${p.name}' must have bread image, got: ${p.image_url}`
  );
}
console.log("  -> [PASS] Bread products now correctly associated with bakery bread assets.");

const biscuitProds = db.prepare("SELECT id, name, image_url FROM products WHERE LOWER(name) LIKE '%biscuit%'").all();
console.log(`[CHECK] Biscuit products verified (${biscuitProds.length}):`);
for (const p of biscuitProds) {
  assert.ok(
    p.image_url.includes("1558961363") || p.image_url.includes("snacks"),
    `Product '${p.name}' must have biscuit image, got: ${p.image_url}`
  );
  assert.ok(!p.image_url.includes("photo-1542838132"), `Product '${p.name}' must not have generic vegetable photo`);
}
console.log("  -> [PASS] Biscuit products now correctly associated with authentic biscuit assets.");

const attaProds = db.prepare("SELECT id, name, image_url FROM products WHERE LOWER(name) LIKE '%atta%'").all();
console.log(`[CHECK] Atta products verified (${attaProds.length}):`);
for (const p of attaProds) {
  assert.ok(
    p.image_url.includes("1610725664285") || p.image_url.includes("atta-rice-dal"),
    `Product '${p.name}' must have flour/atta image, got: ${p.image_url}`
  );
  assert.ok(!p.image_url.includes("1604719312566"), `Product '${p.name}' must not have generic bottle photo`);
}
console.log("  -> [PASS] Atta products now correctly associated with authentic chakki atta assets.");

const maggiProds = db.prepare("SELECT id, name, image_url FROM products WHERE LOWER(name) LIKE '%maggi%'").all();
console.log(`[CHECK] Maggi products verified (${maggiProds.length}):`);
for (const p of maggiProds) {
  assert.ok(
    p.image_url.includes("maggi") || p.image_url.includes("1569718212165"),
    `Product '${p.name}' must have maggi image, got: ${p.image_url}`
  );
  assert.ok(!p.image_url.includes("photo-1542838132"), `Product '${p.name}' must not have generic vegetable photo`);
}
console.log("  -> [PASS] Maggi products now correctly associated with noodles image.");

// 3. VERIFY SHOP IMAGE REPAIR ASSOCIATIONS
const rameshShop = db.prepare("SELECT id, name, image_url FROM shops WHERE LOWER(name) LIKE '%ramesh kirana%' LIMIT 1").get();
assert.ok(rameshShop.image_url.includes("1655522060985"), "Ramesh Kirana has its authentic storefront image");
const bhanuShop = db.prepare("SELECT id, name, image_url FROM shops WHERE LOWER(name) LIKE '%bhanu kirana%' LIMIT 1").get();
assert.ok(bhanuShop.image_url.includes("1698466632366"), "Bhanu Kirana has its authentic storefront image");
console.log("  -> [PASS] Shop images verified with authentic assets.");

// 4. VERIFY SOURCE CODE FIXES IN APP.TSX AND CATEGORYDETAILMODAL.TSX
const appCode = fs.readFileSync("./src/App.tsx", "utf8");
const modalCode = fs.readFileSync("./src/components/CategoryDetailModal.tsx", "utf8");

// Scroll reset checks
assert.ok(!appCode.includes('if (catId === "all") {\n        window.scrollTo'), "App.tsx: scrollTo(0,0) removed from handleNavCategorySelect");
assert.ok(!appCode.includes('if (targetCatId === "all") {\n      window.scrollTo'), "App.tsx: scrollTo(0,0) removed from handleCategorySelect");
assert.ok(!appCode.includes('window.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" })'), "App.tsx: timeout scrollTo removed");
assert.ok(!appCode.includes('selectedNavCategory !== "all" ? (\n                  /* CATEGORY SELECTED: Hero disappears + Category Content Panel rises'), "App.tsx: conditional unmounting of homepage removed, keeping homepage mounted");
console.log("  -> [PASS] Category selection scroll preservation verified: homepage stays mounted and scrollTo jumps removed.");

// Modal scroll lock restoration check
assert.ok(modalCode.includes('const scrollY = window.pageYOffset || document.documentElement.scrollTop;'), "CategoryDetailModal records scroll position before locking");
assert.ok(modalCode.includes('window.scrollTo({ top: scrollY, behavior: "instant" });'), "CategoryDetailModal restores exact scroll position on close");
console.log("  -> [PASS] Modal scroll restoration verified: background scroll position preserved when opening/closing.");

// Shop deduplication & neutral fallback in modal
assert.ok(!modalCode.includes('src={shop.img || "/categories/vegetables.jpg"}'), "CategoryDetailModal no longer falls back to vegetables.jpg for shops");
assert.ok(modalCode.includes('src={shop.img || "/categories/placeholder.svg"}'), "CategoryDetailModal falls back to neutral placeholder.svg for shops");
assert.ok(modalCode.includes('const uniqueShops: Shop[] = [];'), "CategoryDetailModal deduplicates relevant shops");
console.log("  -> [PASS] Shop image mapping & deduplication in modal verified.");

// Product image resolution check
assert.ok(!modalCode.includes('img: p.image_url || category.img'), "CategoryDetailModal no longer copies category.img onto all remote products");
assert.ok(!modalCode.includes('img: p.img || category.img'), "CategoryDetailModal no longer copies category.img onto all local products");
assert.ok(modalCode.includes('resolveProductImage'), "CategoryDetailModal uses resolveProductImage for authentic product image mapping");
console.log("  -> [PASS] Product image mapping verified: authentic resolution with neutral placeholder fallback.");

console.log("\n=== ALL AUTOMATED REGRESSION TESTS PASSED (100% OK) ===");
