/**
 * MohallaShop Server-Side Automatic Product Classification, Ranking & Discovery Engine
 * 
 * Evaluates product eligibility, sales velocity from verified orders,
 * category placement, and cold-start discovery.
 */

import { calculateProductRanking, applySellerDiversity, invalidateRankingCache } from "./ranking-engine.mjs";

let cachedDiscoverySections = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 30 * 1000; // 30 seconds

export function invalidateDiscoveryCache() {
  cachedDiscoverySections = null;
  cacheTimestamp = 0;
  invalidateRankingCache();
}

export function mapCategoryToHomepageGroup(categoryName, productName) {
  const cat = (categoryName || "").toLowerCase().trim();
  const name = (productName || "").toLowerCase().trim();
  const combined = `${cat} ${name}`;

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
    combined.includes("coke") ||
    combined.includes("pepsi") ||
    combined.includes("frooti") ||
    combined.includes("tea") ||
    combined.includes("chai") ||
    combined.includes("coffee")
  ) {
    return "snacks-drinks";
  }

  return "grocery-kitchen";
}

export function validateAndSanitizeSellerProduct(body, seller, existing = null) {
  const errors = [];

  // Tenant Isolation Check
  if (seller && seller.shop_id) {
    if (existing && existing.shop_id && Number(existing.shop_id) !== Number(seller.shop_id)) {
      return { valid: false, error: "Unauthorized. Product does not belong to your shop." };
    }
  }

  const rawName = body.name || (existing ? existing.name : "");
  if (!rawName || !rawName.trim()) {
    errors.push("Product name is required.");
  }
  const name = String(rawName).trim().slice(0, 150);

  const rawPrice = body.price !== undefined ? body.price : (existing ? existing.price : null);
  const price = rawPrice !== null ? Math.max(0, Math.round(Number(rawPrice))) : 0;
  if (isNaN(price) || price < 0) {
    errors.push("Price must be a valid non-negative number.");
  }

  const rawOldPrice = body.oldPrice !== undefined ? body.oldPrice : (body.old_price !== undefined ? body.old_price : (existing ? existing.old_price : null));
  let oldPrice = rawOldPrice !== null && rawOldPrice !== "" ? Math.max(0, Math.round(Number(rawOldPrice))) : null;
  // Prevent deceptive discount: original price cannot be lower than selling price
  if (oldPrice !== null && oldPrice <= price) {
    oldPrice = null;
  }

  const rawStock = body.stock !== undefined ? body.stock : (existing ? existing.stock : 50);
  const stock = Math.max(0, Math.min(100000, Math.round(Number(rawStock) || 0)));

  const category = body.category ? String(body.category).trim().slice(0, 80) : (existing?.category || "Grocery");
  const subcategory = body.subcategory ? String(body.subcategory).trim().slice(0, 80) : (existing?.subcategory || null);
  const description = body.description ? String(body.description).trim().slice(0, 1000) : (existing?.description || null);
  const unit = body.unit ? String(body.unit).trim().slice(0, 20) : (existing?.unit || "1 unit");
  const imageUrl = body.imageUrl || body.image_url || (existing ? existing.image_url : "/images/1542838132-92c53300491e.jpg");

  // Deterministic automatic classification
  const isDeal99 = (price > 0 && price <= 99 && stock > 0) ? 1 : 0;
  const isCombo = (name.toLowerCase().includes("combo") || name.toLowerCase().includes("pack of") || name.toLowerCase().includes("value pack")) ? 1 : 0;
  const homepageGroup = mapCategoryToHomepageGroup(category, name);
  const status = stock <= 0 ? "out_of_stock" : (body.status || existing?.status || "published");

  if (errors.length > 0) {
    return { valid: false, error: errors.join(" ") };
  }

  return {
    valid: true,
    data: {
      name,
      price,
      oldPrice,
      stock,
      category,
      subcategory,
      description,
      unit,
      imageUrl,
      isDeal99,
      isCombo,
      homepageGroup,
      status,
    },
  };
}

export function getDiscoverySections(sqliteDb, forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedDiscoverySections && now - cacheTimestamp < CACHE_TTL_MS) {
    return cachedDiscoverySections;
  }

  try {
    // 1. Get complete intelligent ranked catalog from Demand-First Ranking Engine
    const rankingData = calculateProductRanking(sqliteDb, { forceRefresh });
    const eligibleProducts = (rankingData.products || []).filter((p) => p.is_eligible && p.stock > 0);

    // 2. Classify and map products for homepage display compatibility
    const classified = eligibleProducts.map((p) => {
      const sellingPrice = Number(p.price) || 0;
      const oldPrice = Number(p.old_price) || 0;
      const hasDiscount = oldPrice > sellingPrice && sellingPrice > 0;
      const discountPercent = hasDiscount ? Math.round(((oldPrice - sellingPrice) / oldPrice) * 100) : 0;
      const badgeText = hasDiscount ? `${discountPercent}% OFF` : undefined;

      // Section flags
      const isBestseller = (p.metrics?.unitsSold7d >= 2) || (p.metrics?.ordersCount7d >= 2) || (p.ranking_class === "star_product");
      const isDeal99 = sellingPrice > 0 && sellingPrice <= 99;
      const isTrending = (p.scores?.momentum >= 55) || (p.metrics?.unitsSold7d >= 2);
      
      let isNewArrival = p.ranking_class === "new_product";
      if (p.created_at) {
        const createdMs = new Date(p.created_at).getTime();
        if (!isNaN(createdMs)) {
          const ageDays = (now - createdMs) / (1000 * 60 * 60 * 24);
          isNewArrival = isNewArrival || (ageDays >= 0 && ageDays <= 30);
        }
      }

      const pName = (p.name || "").toLowerCase();
      const isCombo = Boolean(
        p.is_combo === 1 ||
        pName.includes("combo") ||
        pName.includes("pack of") ||
        pName.includes("value pack")
      );

      const homepageGroup = mapCategoryToHomepageGroup(p.category, p.name);

      return {
        id: p.id,
        shop_id: p.shop_id,
        seller_id: p.seller_id,
        name: p.name,
        price: sellingPrice,
        old_price: hasDiscount ? oldPrice : null,
        old: hasDiscount ? `₹${oldPrice}` : undefined,
        off: badgeText,
        discountPercent,
        stock: p.stock,
        category: p.category,
        image_url: p.image_url,
        img: p.image_url,
        shop: p.shop_name,
        shop_name: p.shop_name,
        dist: p.distance || "0.5 km",
        time: p.delivery_time || "15–25 min",
        homepageGroup,
        isBestseller,
        isDeal99,
        isTrending,
        isNewArrival,
        isCombo,
        totalScore: p.scores?.final || 0,
        demandScore: p.scores?.demand || 0,
        profitScore: p.scores?.profit || 0,
        rankingClass: p.ranking_class,
        rank: p.rank,
        metric: {
          totalUnits: p.metrics?.unitsSold7d || 0,
          orderCount: p.metrics?.ordersCount7d || 0,
          recentUnits: p.metrics?.unitsSold7d || 0,
        },
      };
    });

    // 3. Build Sections with Seller Diversity Protection
    const diversityEnabled = rankingData.config?.seller_diversity_settings?.diversity_enabled !== false;
    const maxConsecutive = rankingData.config?.seller_diversity_settings?.max_consecutive_same_seller || 2;
    const applyDiversity = (list) => diversityEnabled ? applySellerDiversity(list, maxConsecutive) : list;

    // A. Bestsellers (Prioritizes genuine verified demand + contribution profit)
    let bestsellers = applyDiversity(
      [...classified].sort((a, b) => (b.metric.totalUnits - a.metric.totalUnits) || (b.totalScore - a.totalScore))
    );
    if (bestsellers.length < 9) {
      const remaining = classified
        .filter((p) => !bestsellers.some((b) => b.id === p.id))
        .sort((a, b) => b.totalScore - a.totalScore)
        .slice(0, 9 - bestsellers.length);
      bestsellers = [...bestsellers, ...remaining];
    }

    // B. ₹99 Deals (Ranked by discount & ranking score)
    const deals99 = applyDiversity(
      classified
        .filter((p) => p.isDeal99)
        .sort((a, b) => b.totalScore - a.totalScore || b.discountPercent - a.discountPercent)
    ).slice(0, 12);

    // C. Trending (Accelerating sales momentum)
    let trending = applyDiversity(
      classified
        .filter((p) => p.isTrending)
        .sort((a, b) => b.totalScore - a.totalScore)
    );
    if (trending.length < 4) {
      const fallbacks = classified
        .filter((p) => p.discountPercent >= 10 || p.isNewArrival)
        .slice(0, 8 - trending.length);
      trending = [...trending, ...fallbacks];
    }

    // D. New Arrivals
    const newArrivals = applyDiversity(
      classified
        .filter((p) => p.isNewArrival)
        .sort((a, b) => b.totalScore - a.totalScore)
    ).slice(0, 12);

    // E. Combos
    const combos = applyDiversity(
      classified
        .filter((p) => p.isCombo)
        .sort((a, b) => b.totalScore - a.totalScore)
    ).slice(0, 8);

    // Group-based showcases with seller diversity
    const groceryShowcase = applyDiversity(
      classified
        .filter((p) => p.homepageGroup === "grocery-kitchen")
        .sort((a, b) => b.totalScore - a.totalScore)
    ).slice(0, 18);

    const snacksShowcase = applyDiversity(
      classified
        .filter((p) => p.homepageGroup === "snacks-drinks")
        .sort((a, b) => b.totalScore - a.totalScore)
    ).slice(0, 18);

    const beautyShowcase = applyDiversity(
      classified
        .filter((p) => p.homepageGroup === "beauty-personal-care")
        .sort((a, b) => b.totalScore - a.totalScore)
    ).slice(0, 18);

    const householdShowcase = applyDiversity(
      classified
        .filter((p) => p.homepageGroup === "household-essentials")
        .sort((a, b) => b.totalScore - a.totalScore)
    ).slice(0, 18);

    const result = {
      success: true,
      timestamp: now,
      sections: {
        bestsellers: bestsellers.slice(0, 18),
        deals99,
        trending: trending.slice(0, 12),
        newArrivals,
        combos,
        groceryShowcase,
        snacksShowcase,
        beautyShowcase,
        householdShowcase,
      },
      counts: {
        totalActiveProducts: classified.length,
        bestsellers: bestsellers.length,
        deals99: deals99.length,
        trending: trending.length,
        newArrivals: newArrivals.length,
        combos: combos.length,
      },
      rankingStats: rankingData.counts,
    };

    cachedDiscoverySections = result;
    cacheTimestamp = now;
    return result;
  } catch (error) {
    console.error("Discovery engine computation error:", error);
    return {
      success: false,
      error: error.message,
      sections: {
        bestsellers: [],
        deals99: [],
        trending: [],
        newArrivals: [],
        combos: [],
        groceryShowcase: [],
        snacksShowcase: [],
        beautyShowcase: [],
        householdShowcase: [],
      },
    };
  }
}
