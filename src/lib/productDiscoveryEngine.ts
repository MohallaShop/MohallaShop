/**
 * MohallaShop Automatic Product Classification, Ranking & Discovery Engine
 * 
 * Deterministic, server-compatible business rules to automatically classify,
 * rank, and place products into customer-facing homepage discovery sections.
 * 
 * Zero manual section checkboxes required for shop owners:
 * Shop owners maintain products, price, stock, and descriptions.
 * The engine handles eligibility, explainable ranking, cold-start fallbacks,
 * and out-of-stock protections.
 */

export type ProductEligibility = {
  isBestseller: boolean;
  isDeal99: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  isCombo: boolean;
  isEverydayEssential: boolean;
  isFreshProduce: boolean;
  isDairyBreakfast: boolean;
  isSnackMunchie: boolean;
  isHealthPharma: boolean;
  isHouseholdCare: boolean;
};

export type ProductScoreBreakdown = {
  salesScore: number;
  velocityScore: number;
  discountScore: number;
  recencyScore: number;
  stockHealthScore: number;
  totalScore: number;
  reason: string;
};

export type HomepageSectionType =
  | "bestsellers"
  | "deals99"
  | "trending"
  | "new_arrivals"
  | "combos"
  | "everyday_essentials"
  | "fresh_produce"
  | "dairy_breakfast"
  | "snacks_munchies"
  | "health_wellness"
  | "household";

export type RawProductInput = {
  id?: number | string;
  name: string;
  price: number;
  old_price?: number | string | null;
  old?: string;
  mrp?: number | string | null;
  off?: string;
  stock?: number;
  category?: string;
  subcategory?: string;
  shop?: string;
  shop_name?: string;
  shop_id?: number;
  dist?: string;
  img?: string;
  image_url?: string;
  emoji?: string;
  unit?: string;
  status?: string;
  created_at?: string;
  description?: string;
  is_combo?: boolean | number;
};

export type VerifiedSalesMetric = {
  productId: number | string;
  completedUnitsSold: number;
  recent14dUnitsSold: number;
  verifiedOrdersCount: number;
  lastOrderDate?: string;
};

export type ClassifiedProduct = RawProductInput & {
  eligibility: ProductEligibility;
  scores: ProductScoreBreakdown;
  discountPercent: number;
  hasGenuineDiscount: boolean;
  cleanPrice: number;
  cleanMrp: number;
  isInStock: boolean;
  homepageGroup: "grocery-kitchen" | "snacks-drinks" | "beauty-personal-care" | "household-essentials";
};

// ============================================================================
// 1. DETERMINISTIC ATTRIBUTE PARSING & CLEANING
// ============================================================================

export function sanitizePrice(val: any): number {
  if (typeof val === "number" && !isNaN(val)) return Math.max(0, Math.round(val));
  if (typeof val === "string") {
    const cleaned = val.replace(/[^0-9.]/g, "");
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : Math.max(0, Math.round(parsed));
  }
  return 0;
}

export function isProductInStock(product: RawProductInput): boolean {
  if (product.status === "out_of_stock" || product.status === "inactive" || product.status === "archived") {
    return false;
  }
  const stockVal = product.stock !== undefined ? Number(product.stock) : 50;
  return stockVal > 0;
}

export function calculateGenuineDiscount(
  sellingPrice: number,
  mrpInput?: any,
  oldPriceInput?: any
): { hasDiscount: boolean; discountPercent: number; referencePrice: number; badgeText?: string } {
  const mrp = sanitizePrice(mrpInput);
  const oldPrice = sanitizePrice(oldPriceInput);
  const baseline = Math.max(mrp, oldPrice);

  if (baseline > sellingPrice && sellingPrice > 0) {
    const diff = baseline - sellingPrice;
    const percent = Math.round((diff / baseline) * 100);
    if (percent >= 3 && percent <= 90) {
      return {
        hasDiscount: true,
        discountPercent: percent,
        referencePrice: baseline,
        badgeText: `${percent}% OFF`,
      };
    }
  }

  return {
    hasDiscount: false,
    discountPercent: 0,
    referencePrice: sellingPrice,
  };
}

// ============================================================================
// 2. CATEGORY GROUP MAPPING (Strict & Deterministic)
// ============================================================================

export function mapCategoryToHomepageGroup(
  categoryName?: string,
  productName?: string
): "grocery-kitchen" | "snacks-drinks" | "beauty-personal-care" | "household-essentials" {
  const cat = (categoryName || "").toLowerCase().trim();
  const name = (productName || "").toLowerCase().trim();
  const combined = `${cat} ${name}`;

  // Beauty, Personal Care & Pharmacy
  if (
    cat.includes("beauty") ||
    cat.includes("personal") ||
    cat.includes("cosmetic") ||
    cat.includes("hair") ||
    cat.includes("skin") ||
    cat.includes("pharma") ||
    cat.includes("medicine") ||
    cat.includes("baby") ||
    cat.includes("wellness") ||
    combined.includes("soap") ||
    combined.includes("shampoo") ||
    combined.includes("toothpaste") ||
    combined.includes("cream") ||
    combined.includes("lotion") ||
    combined.includes("dettol")
  ) {
    return "beauty-personal-care";
  }

  // Household & Cleaning
  if (
    cat.includes("household") ||
    cat.includes("clean") ||
    cat.includes("laundry") ||
    cat.includes("detergent") ||
    cat.includes("utensil") ||
    cat.includes("kitchenware") ||
    cat.includes("stationery") ||
    combined.includes("surf") ||
    combined.includes("vim") ||
    combined.includes("harpic") ||
    combined.includes("floor cleaner") ||
    combined.includes("garbage bag")
  ) {
    return "household-essentials";
  }

  // Snacks, Beverages & Drinks
  if (
    cat.includes("snack") ||
    cat.includes("beverage") ||
    cat.includes("drink") ||
    cat.includes("juice") ||
    cat.includes("biscuit") ||
    cat.includes("namkeen") ||
    cat.includes("chip") ||
    cat.includes("chocolate") ||
    cat.includes("sweet") ||
    combined.includes("chips") ||
    combined.includes("maggi") ||
    combined.includes("kurkure") ||
    combined.includes("lay's") ||
    combined.includes("lays") ||
    combined.includes("coke") ||
    combined.includes("pepsi") ||
    combined.includes("frooti") ||
    combined.includes("biscuit") ||
    combined.includes("oreo") ||
    combined.includes("tea") ||
    combined.includes("chai") ||
    combined.includes("coffee")
  ) {
    return "snacks-drinks";
  }

  // Default: Grocery & Kitchen (Atta, Rice, Dal, Vegetables, Fruits, Dairy, Oil)
  return "grocery-kitchen";
}

// ============================================================================
// 3. SECTION ELIGIBILITY RULES
// ============================================================================

export function evaluateSectionEligibility(
  product: RawProductInput,
  salesMetric?: VerifiedSalesMetric,
  nowMs = Date.now()
): ProductEligibility {
  const inStock = isProductInStock(product);
  const price = sanitizePrice(product.price);
  const name = (product.name || "").toLowerCase();
  const cat = (product.category || "").toLowerCase();
  const desc = (product.description || "").toLowerCase();

  if (!inStock || price <= 0) {
    return {
      isBestseller: false,
      isDeal99: false,
      isTrending: false,
      isNewArrival: false,
      isCombo: false,
      isEverydayEssential: false,
      isFreshProduce: false,
      isDairyBreakfast: false,
      isSnackMunchie: false,
      isHealthPharma: false,
      isHouseholdCare: false,
    };
  }

  // 1. ₹99 Deals: Price <= ₹99 and in stock
  const isDeal99 = price <= 99;

  // 2. Best Sellers: Verified completed units >= 2 or verified orders >= 2
  // Cold-start protection: Single accidental purchase does NOT confer bestseller status
  const unitsSold = salesMetric?.completedUnitsSold || 0;
  const orderCount = salesMetric?.verifiedOrdersCount || 0;
  const isBestseller = unitsSold >= 2 || orderCount >= 2;

  // 3. Trending: Recent sales velocity in last 14 days >= 2 units
  const recentUnits = salesMetric?.recent14dUnitsSold || 0;
  const isTrending = recentUnits >= 2;

  // 4. New Arrivals: Created or published within 30 days
  let isNewArrival = false;
  if (product.created_at) {
    const createdMs = new Date(product.created_at).getTime();
    if (!isNaN(createdMs)) {
      const ageDays = (nowMs - createdMs) / (1000 * 60 * 60 * 24);
      isNewArrival = ageDays >= 0 && ageDays <= 30;
    }
  }

  // 5. Combos: Explicit merchant bundles or verified combo naming
  const isExplicitCombo = Boolean(
    product.is_combo === true ||
    product.is_combo === 1 ||
    name.includes("combo") ||
    name.includes("pack of") ||
    name.includes("value pack") ||
    name.includes("family pack") ||
    cat.includes("combo") ||
    desc.includes("combo pack")
  );

  // 6. Everyday Essentials: High-frequency household staples
  const isEverydayEssential =
    cat.includes("grocery") ||
    cat.includes("staple") ||
    cat.includes("atta") ||
    cat.includes("flour") ||
    cat.includes("rice") ||
    cat.includes("dal") ||
    cat.includes("oil") ||
    cat.includes("ghee") ||
    cat.includes("salt") ||
    cat.includes("sugar") ||
    name.includes("atta") ||
    name.includes("rice") ||
    name.includes("dal") ||
    name.includes("sugar") ||
    name.includes("salt") ||
    name.includes("oil") ||
    name.includes("milk") ||
    name.includes("bread") ||
    name.includes("ghee");

  // Sub-categories for specific showcases
  const isFreshProduce =
    cat.includes("fruit") ||
    cat.includes("veg") ||
    name.includes("potato") ||
    name.includes("tomato") ||
    name.includes("onion") ||
    name.includes("carrot") ||
    name.includes("apple") ||
    name.includes("banana") ||
    name.includes("spinach") ||
    name.includes("cauliflower") ||
    name.includes("papaya");

  const isDairyBreakfast =
    cat.includes("dairy") ||
    cat.includes("milk") ||
    cat.includes("bread") ||
    cat.includes("egg") ||
    name.includes("milk") ||
    name.includes("paneer") ||
    name.includes("butter") ||
    name.includes("curd") ||
    name.includes("dahi") ||
    name.includes("egg") ||
    name.includes("bread");

  const isSnackMunchie =
    cat.includes("snack") ||
    cat.includes("biscuit") ||
    cat.includes("namkeen") ||
    cat.includes("noodle") ||
    name.includes("chips") ||
    name.includes("biscuit") ||
    name.includes("maggi") ||
    name.includes("kurkure") ||
    name.includes("mixture") ||
    name.includes("bhujia");

  const isHealthPharma =
    cat.includes("pharma") ||
    cat.includes("medicine") ||
    cat.includes("wellness") ||
    cat.includes("personal") ||
    name.includes("paracetamol") ||
    name.includes("dettol") ||
    name.includes("bandage") ||
    name.includes("chawanprash") ||
    name.includes("pain");

  const isHouseholdCare =
    cat.includes("household") ||
    cat.includes("clean") ||
    cat.includes("laundry") ||
    name.includes("detergent") ||
    name.includes("soap") ||
    name.includes("harpic") ||
    name.includes("vim") ||
    name.includes("scrub");

  return {
    isBestseller,
    isDeal99,
    isTrending,
    isNewArrival,
    isCombo: isExplicitCombo,
    isEverydayEssential,
    isFreshProduce,
    isDairyBreakfast,
    isSnackMunchie,
    isHealthPharma,
    isHouseholdCare,
  };
}

// ============================================================================
// 4. TRANSPARENT & EXPLAINABLE RANKING SYSTEM
// ============================================================================

export function calculateProductRankingScores(
  product: RawProductInput,
  eligibility: ProductEligibility,
  discountInfo: { hasDiscount: boolean; discountPercent: number },
  salesMetric?: VerifiedSalesMetric,
  nowMs = Date.now()
): ProductScoreBreakdown {
  const unitsSold = salesMetric?.completedUnitsSold || 0;
  const recentUnits = salesMetric?.recent14dUnitsSold || 0;
  const stock = product.stock !== undefined ? Number(product.stock) : 50;

  // 1. Sales Score: 10 points per verified unit (capped at 100)
  const salesScore = Math.min(100, unitsSold * 10);

  // 2. Velocity Score: 20 points per unit sold in last 14 days (capped at 100)
  const velocityScore = Math.min(100, recentUnits * 20);

  // 3. Discount Score: proportional to verified discount (capped at 50)
  const discountScore = discountInfo.hasDiscount ? Math.min(50, discountInfo.discountPercent) : 0;

  // 4. Recency Score: higher for products added in the last 30 days
  let recencyScore = 10;
  if (product.created_at) {
    const createdMs = new Date(product.created_at).getTime();
    if (!isNaN(createdMs)) {
      const ageDays = Math.max(0, (nowMs - createdMs) / (1000 * 60 * 60 * 24));
      recencyScore = Math.max(0, Math.round(50 * Math.max(0, (30 - ageDays) / 30)));
    }
  }

  // 5. Stock Health Score: Healthy stock (>= 10) gets full 20 pts, low stock (1-9) gets 10 pts
  const stockHealthScore = stock >= 10 ? 20 : stock > 0 ? 10 : 0;

  // Total weighted score
  const totalScore = salesScore * 1.5 + velocityScore * 1.8 + discountScore * 0.8 + recencyScore * 0.6 + stockHealthScore;

  // Explainability summary
  const reasonParts: string[] = [];
  if (unitsSold > 0) reasonParts.push(`${unitsSold} verified completed units`);
  if (recentUnits > 0) reasonParts.push(`${recentUnits} recent units in last 14d`);
  if (discountInfo.hasDiscount) reasonParts.push(`${discountInfo.discountPercent}% verified savings`);
  if (eligibility.isNewArrival) reasonParts.push("Recently launched store item");
  if (reasonParts.length === 0) reasonParts.push("Standard catalogue item");

  return {
    salesScore,
    velocityScore,
    discountScore,
    recencyScore,
    stockHealthScore,
    totalScore: Math.round(totalScore),
    reason: reasonParts.join(" • "),
  };
}

// ============================================================================
// 5. CLASSIFY A SINGLE PRODUCT (Universal Entry Point)
// ============================================================================

export function classifyProduct(
  product: RawProductInput,
  salesMetric?: VerifiedSalesMetric,
  nowMs = Date.now()
): ClassifiedProduct {
  const cleanPrice = sanitizePrice(product.price);
  const discount = calculateGenuineDiscount(cleanPrice, product.mrp, product.old_price || product.old);
  const inStock = isProductInStock(product);
  const eligibility = evaluateSectionEligibility(product, salesMetric, nowMs);
  const scores = calculateProductRankingScores(product, eligibility, discount, salesMetric, nowMs);
  const homepageGroup = mapCategoryToHomepageGroup(product.category, product.name);

  return {
    ...product,
    price: cleanPrice,
    cleanPrice,
    cleanMrp: discount.referencePrice,
    discountPercent: discount.discountPercent,
    hasGenuineDiscount: discount.hasDiscount,
    off: discount.badgeText || product.off,
    isInStock: inStock,
    eligibility,
    scores,
    homepageGroup,
  };
}

// ============================================================================
// 6. RANK AND SELECT FOR SPECIFIC HOMEPAGE SECTIONS
// ============================================================================

export function getRankedProductsForSection(
  products: ClassifiedProduct[],
  section: HomepageSectionType,
  limit = 12
): ClassifiedProduct[] {
  // Only include in-stock items with valid pricing
  const candidates = products.filter((p) => p.isInStock && p.cleanPrice > 0);

  let eligible: ClassifiedProduct[] = [];

  switch (section) {
    case "bestsellers":
      eligible = candidates.filter((p) => p.eligibility.isBestseller);
      // Cold-start fallback: if genuine verified sales are still low, supplement with highest stock essentials
      if (eligible.length < 4) {
        const fallbacks = candidates
          .filter((p) => !eligible.some((e) => e.name === p.name))
          .sort((a, b) => b.scores.totalScore - a.scores.totalScore)
          .slice(0, 8 - eligible.length);
        eligible = [...eligible, ...fallbacks];
      }
      eligible.sort((a, b) => b.scores.salesScore - a.scores.salesScore || b.scores.totalScore - a.scores.totalScore);
      break;

    case "deals99":
      eligible = candidates
        .filter((p) => p.cleanPrice <= 99)
        .sort((a, b) => b.discountPercent - a.discountPercent || a.cleanPrice - b.cleanPrice);
      break;

    case "trending":
      eligible = candidates
        .filter((p) => p.eligibility.isTrending)
        .sort((a, b) => b.scores.velocityScore - a.scores.velocityScore);
      // Fallback: fast-growing/recent items
      if (eligible.length < 4) {
        const fallbacks = candidates
          .filter((p) => p.discountPercent >= 10 || p.eligibility.isNewArrival)
          .slice(0, 6 - eligible.length);
        eligible = [...eligible, ...fallbacks];
      }
      break;

    case "new_arrivals":
      eligible = candidates
        .filter((p) => p.eligibility.isNewArrival)
        .sort((a, b) => b.scores.recencyScore - a.scores.recencyScore);
      break;

    case "combos":
      eligible = candidates
        .filter((p) => p.eligibility.isCombo)
        .sort((a, b) => b.discountPercent - a.discountPercent);
      break;

    case "fresh_produce":
      eligible = candidates
        .filter((p) => p.eligibility.isFreshProduce)
        .sort((a, b) => b.scores.totalScore - a.scores.totalScore);
      break;

    case "dairy_breakfast":
      eligible = candidates
        .filter((p) => p.eligibility.isDairyBreakfast)
        .sort((a, b) => b.scores.totalScore - a.scores.totalScore);
      break;

    case "snacks_munchies":
      eligible = candidates
        .filter((p) => p.eligibility.isSnackMunchie)
        .sort((a, b) => b.scores.totalScore - a.scores.totalScore);
      break;

    case "health_wellness":
      eligible = candidates
        .filter((p) => p.eligibility.isHealthPharma)
        .sort((a, b) => b.scores.totalScore - a.scores.totalScore);
      break;

    case "household":
      eligible = candidates
        .filter((p) => p.eligibility.isHouseholdCare)
        .sort((a, b) => b.scores.totalScore - a.scores.totalScore);
      break;

    case "everyday_essentials":
    default:
      eligible = candidates
        .filter((p) => p.eligibility.isEverydayEssential)
        .sort((a, b) => b.scores.totalScore - a.scores.totalScore);
      break;
  }

  // Deduplicate by name to prevent same item from repeating within the section
  const seen = new Set<string>();
  const deduplicated: ClassifiedProduct[] = [];
  for (const item of eligible) {
    const key = item.name.toLowerCase().trim();
    if (!seen.has(key)) {
      seen.add(key);
      deduplicated.push(item);
    }
  }

  return deduplicated.slice(0, limit);
}
