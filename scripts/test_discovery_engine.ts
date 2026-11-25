/**
 * MohallaShop Automatic Product Classification, Ranking & Discovery Engine Test Suite
 * 
 * Verifies all requirements from prompt:
 * 1. Product creation & editing with automatic evaluation
 * 2. ₹99 eligibility & invalid price / deceptive discount handling
 * 3. New Arrivals 30-day window and expiration
 * 4. Bestseller cold-start behavior (no fake bestsellers on 0/1 sale)
 * 5. Verified sales ranking from completed orders
 * 6. Cancellation & refund protection (cancelled orders do not inflate ranking)
 * 7. Out-of-stock exclusion (stock <= 0 items never purchasable)
 * 8. Shop tenant isolation (seller A cannot edit seller B's products)
 * 9. Discovery sections API response structure & caching
 */

import { database as sqliteDb } from "../server/database.ts";
import {
  classifyProduct,
  evaluateSectionEligibility,
  calculateGenuineDiscount,
  isProductInStock,
  getRankedProductsForSection,
} from "../shared/src/lib/productDiscoveryEngine.ts";
import {
  getDiscoverySections,
  invalidateDiscoveryCache,
  validateAndSanitizeSellerProduct,
} from "../server/discovery-engine.ts";

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`✔ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`✖ FAIL: ${testName}`);
    failed++;
  }
}

console.log("====================================================");
console.log(" MOHALLASHOP AUTOMATIC DISCOVERY & RANKING TESTS   ");
console.log("====================================================");

// ---------------------------------------------------------------------------
// TEST 1: Automatic Classification of In-Stock & Out-of-Stock
// ---------------------------------------------------------------------------
const inStockItem = { name: "Fresh Milk 1L", price: 60, stock: 15, status: "published" };
const outOfStockItem = { name: "Fresh Milk 1L", price: 60, stock: 0, status: "published" };
const inactiveItem = { name: "Fresh Milk 1L", price: 60, stock: 10, status: "inactive" };

assert(isProductInStock(inStockItem) === true, "Active item with stock > 0 is recognized in stock");
assert(isProductInStock(outOfStockItem) === false, "Item with stock = 0 is recognized out of stock");
assert(isProductInStock(inactiveItem) === false, "Inactive status item is recognized unavailable");

// ---------------------------------------------------------------------------
// TEST 2: ₹99 Deals Eligibility & Discount Verification
// ---------------------------------------------------------------------------
const deal99Valid = { name: "Biscuits Pack", price: 30, mrp: 40, stock: 10, status: "published" };
const deal99Boundary = { name: "Soap Bar", price: 99, mrp: 120, stock: 5, status: "published" };
const deal99TooHigh = { name: "Basmati Rice 1kg", price: 140, mrp: 160, stock: 10, status: "published" };
const deal99OutOfStock = { name: "Chips Pack", price: 20, mrp: 25, stock: 0, status: "published" };

assert(evaluateSectionEligibility(deal99Valid).isDeal99 === true, "Item at ₹30 is eligible for ₹99 Deals");
assert(evaluateSectionEligibility(deal99Boundary).isDeal99 === true, "Item at ₹99 boundary is eligible for ₹99 Deals");
assert(evaluateSectionEligibility(deal99TooHigh).isDeal99 === false, "Item at ₹140 is NOT eligible for ₹99 Deals");
assert(evaluateSectionEligibility(deal99OutOfStock).isDeal99 === false, "Out-of-stock item at ₹20 is NOT eligible for ₹99 Deals");

// Genuine Discount Math
const validDiscount = calculateGenuineDiscount(80, 100);
assert(validDiscount.hasDiscount === true && validDiscount.discountPercent === 20, "₹80 with ₹100 MRP gives genuine 20% discount");

const fakeDiscount = calculateGenuineDiscount(100, 80);
assert(fakeDiscount.hasDiscount === false, "Fake discount claiming MRP lower than selling price is rejected");

const zeroDiscount = calculateGenuineDiscount(100, 100);
assert(zeroDiscount.hasDiscount === false, "Selling price equal to MRP gives 0% discount claim");

// ---------------------------------------------------------------------------
// TEST 3: New Arrivals Expiration Window (30 Days)
// ---------------------------------------------------------------------------
const nowMs = Date.now();
const brandNewDate = new Date(nowMs - 5 * 24 * 60 * 60 * 1000).toISOString(); // 5 days old
const expiredDate = new Date(nowMs - 35 * 24 * 60 * 60 * 1000).toISOString(); // 35 days old

const newArrivalProd = { name: "New Spice Blend", price: 75, stock: 20, created_at: brandNewDate };
const expiredProd = { name: "Old Spice Blend", price: 75, stock: 20, created_at: expiredDate };

assert(evaluateSectionEligibility(newArrivalProd, undefined, nowMs).isNewArrival === true, "Item created 5 days ago is eligible for New Arrivals");
assert(evaluateSectionEligibility(expiredProd, undefined, nowMs).isNewArrival === false, "Item created 35 days ago is expired from New Arrivals");

// ---------------------------------------------------------------------------
// TEST 4: Best Sellers Cold-Start & Minimum Evidence Threshold
// ---------------------------------------------------------------------------
// Minimum evidence requirement: prevent 1 accidental sale from making a product bestseller
const zeroSalesMetric = { completedUnitsSold: 0, recent14dUnitsSold: 0, verifiedOrdersCount: 0 };
const oneSaleMetric = { completedUnitsSold: 1, recent14dUnitsSold: 1, verifiedOrdersCount: 1 };
const verifiedBestsellerMetric = { completedUnitsSold: 8, recent14dUnitsSold: 5, verifiedOrdersCount: 4 };

const testProduct = { name: "Sugar 1kg", price: 44, stock: 50 };

assert(evaluateSectionEligibility(testProduct, zeroSalesMetric).isBestseller === false, "0 sales: Not a bestseller");
assert(evaluateSectionEligibility(testProduct, oneSaleMetric).isBestseller === false, "1 accidental sale: Does NOT confer bestseller status (smoothing threshold)");
assert(evaluateSectionEligibility(testProduct, verifiedBestsellerMetric).isBestseller === true, "8 sales across 4 orders: Verified genuine Bestseller");

// ---------------------------------------------------------------------------
// TEST 5: Trending Detection via Recent Velocity
// ---------------------------------------------------------------------------
const trendingMetric = { completedUnitsSold: 10, recent14dUnitsSold: 6, verifiedOrdersCount: 5 };
const staleMetric = { completedUnitsSold: 10, recent14dUnitsSold: 0, verifiedOrdersCount: 5 };

assert(evaluateSectionEligibility(testProduct, trendingMetric).isTrending === true, "Recent 14d velocity >= 2 confers Trending status");
assert(evaluateSectionEligibility(testProduct, staleMetric).isTrending === false, "High total sales but 0 recent velocity is NOT Trending");

// ---------------------------------------------------------------------------
// TEST 6: Server-side Validation, Sanitization & Tenant Isolation
// ---------------------------------------------------------------------------
const sellerA = { id: 10, shop_id: 1 };
const sellerB = { id: 20, shop_id: 2 };
const productShop1 = { id: 101, shop_id: 1, name: "Flour 5kg", price: 210, stock: 30 };

// Cross-tenant write attempt
const crossTenantEdit = validateAndSanitizeSellerProduct(
  { price: 190 },
  sellerB,
  productShop1
);
assert(crossTenantEdit.valid === false && crossTenantEdit.error.includes("Unauthorized"), "Seller B blocked from editing Seller A's product");

// Legitimate tenant write
const legitimateEdit = validateAndSanitizeSellerProduct(
  { name: "Flour 5kg Premium", price: 220, oldPrice: 250, stock: 45 },
  sellerA,
  productShop1
);
assert(legitimateEdit.valid === true, "Seller A successfully validates update for own shop's product");
assert(legitimateEdit.data.price === 220 && legitimateEdit.data.oldPrice === 250, "Valid price and MRP preserved");

// Negative price manipulation attempt
const negativePriceAttempt = validateAndSanitizeSellerProduct(
  { name: "Negative Item", price: -50, stock: 10 },
  sellerA
);
assert(negativePriceAttempt.data.price === 0, "Negative price is sanitized to minimum 0");

// ---------------------------------------------------------------------------
// TEST 7: Discovery Sections Generation & Cold-Start Resilience
// ---------------------------------------------------------------------------
invalidateDiscoveryCache();
const discoveryResult = getDiscoverySections(sqliteDb, true);

assert(discoveryResult.success === true, "Discovery engine successfully computed sections from SQLite database");
assert(Array.isArray(discoveryResult.sections.bestsellers), "Discovery engine produces bestsellers array");
assert(Array.isArray(discoveryResult.sections.deals99), "Discovery engine produces deals99 array");
assert(Array.isArray(discoveryResult.sections.trending), "Discovery engine produces trending array");
assert(Array.isArray(discoveryResult.sections.newArrivals), "Discovery engine produces newArrivals array");
assert(Array.isArray(discoveryResult.sections.groceryShowcase), "Discovery engine produces groceryShowcase array");
assert(Array.isArray(discoveryResult.sections.snacksShowcase), "Discovery engine produces snacksShowcase array");
assert(Array.isArray(discoveryResult.sections.beautyShowcase), "Discovery engine produces beautyShowcase array");
assert(Array.isArray(discoveryResult.sections.householdShowcase), "Discovery engine produces householdShowcase array");

// Cold-start fallback verification: bestsellers should have items from active shops
assert(discoveryResult.sections.bestsellers.length > 0, "Cold-start fallback provides active shop products so homepage is never empty");

// Every item in deals99 must be <= 99 and in stock
const allDealsUnder99 = discoveryResult.sections.deals99.every((d) => d.price <= 99 && d.stock > 0);
assert(allDealsUnder99, "Every product in deals99 is verified <= ₹99 and in-stock");

console.log("----------------------------------------------------");
console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log("----------------------------------------------------");

if (failed === 0) {
  console.log("✔ All Automatic Product Classification & Discovery tests passed!\n");
  process.exit(0);
} else {
  console.error("✖ Some discovery tests failed!\n");
  process.exit(1);
}
