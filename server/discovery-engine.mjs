/**
 * MohallaShop Server-Side Automatic Product Classification, Ranking & Discovery Engine
 * 
 * Evaluates product eligibility, sales velocity from verified orders,
 * category placement, and cold-start discovery.
 */

let cachedDiscoverySections = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 30 * 1000; // 30 seconds

export function invalidateDiscoveryCache() {
  cachedDiscoverySections = null;
  cacheTimestamp = 0;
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
    // 1. Fetch all active, in-stock products joined with open shops
    const activeProducts = sqliteDb.prepare(`
      SELECT p.*,
             s.name as shop_name,
             s.category as shop_category,
             s.distance,
             s.is_open,
             s.delivery_time
      FROM products p
      JOIN shops s ON p.shop_id = s.id
      WHERE s.is_open = 1
        AND (p.status IS NULL OR p.status = 'published')
        AND p.stock > 0
      ORDER BY p.id DESC
    `).all();

    // 2. Aggregate verified sales (excluding cancelled/returned orders)
    let salesMetricsMap = new Map();
    try {
      const salesRows = sqliteDb.prepare(`
        SELECT oi.product_id,
               SUM(oi.quantity) as total_units,
               COUNT(DISTINCT oi.order_id) as order_count,
               SUM(CASE WHEN o.created_at >= datetime('now', '-14 days') THEN oi.quantity ELSE 0 END) as recent_units
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.id
        WHERE o.order_status NOT IN ('cancelled', 'returned')
          AND (o.payment_status IS NULL OR o.payment_status != 'refunded')
          AND oi.product_id IS NOT NULL
        GROUP BY oi.product_id
      `).all();

      for (const row of salesRows) {
        salesMetricsMap.set(Number(row.product_id), {
          totalUnits: Number(row.total_units) || 0,
          orderCount: Number(row.order_count) || 0,
          recentUnits: Number(row.recent_units) || 0,
        });
      }
    } catch (e) {
      console.warn("Could not aggregate order_items sales metrics:", e.message);
    }

    // 3. Classify and score each product
    const classified = activeProducts.map((p) => {
      const metric = salesMetricsMap.get(Number(p.id)) || { totalUnits: 0, orderCount: 0, recentUnits: 0 };
      const sellingPrice = Number(p.price) || 0;
      const oldPrice = Number(p.old_price) || 0;
      const hasDiscount = oldPrice > sellingPrice && sellingPrice > 0;
      const discountPercent = hasDiscount ? Math.round(((oldPrice - sellingPrice) / oldPrice) * 100) : 0;
      const badgeText = hasDiscount ? `${discountPercent}% OFF` : undefined;

      // Section flags
      const isBestseller = metric.totalUnits >= 2 || metric.orderCount >= 2;
      const isDeal99 = sellingPrice > 0 && sellingPrice <= 99;
      const isTrending = metric.recentUnits >= 2;
      
      let isNewArrival = false;
      if (p.created_at) {
        const createdMs = new Date(p.created_at).getTime();
        if (!isNaN(createdMs)) {
          const ageDays = (now - createdMs) / (1000 * 60 * 60 * 24);
          isNewArrival = ageDays >= 0 && ageDays <= 30;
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

      // Explainable score
      const salesScore = Math.min(100, metric.totalUnits * 10);
      const velocityScore = Math.min(100, metric.recentUnits * 20);
      const discountScore = hasDiscount ? Math.min(50, discountPercent) : 0;
      const totalScore = salesScore * 1.5 + velocityScore * 1.8 + discountScore * 0.8 + (p.stock >= 10 ? 20 : 10);

      return {
        id: p.id,
        shop_id: p.shop_id,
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
        totalScore,
        metric,
      };
    });

    // 4. Build Sections
    // A. Bestsellers (Genuine verified sales with smooth cold-start fallback)
    let bestsellers = classified
      .filter((p) => p.isBestseller)
      .sort((a, b) => b.metric.totalUnits - a.metric.totalUnits || b.totalScore - a.totalScore);
    if (bestsellers.length < 9) {
      const remaining = classified
        .filter((p) => {
          const pLower = (p.name || "").toLowerCase();
          return !bestsellers.some(
            (b) =>
              b.id === p.id ||
              (b.name && p.name && b.name.toLowerCase() === pLower) ||
              (pLower.includes("parle") && (b.name || "").toLowerCase().includes("parle")) ||
              (pLower.includes("milk") && (b.name || "").toLowerCase().includes("milk"))
          );
        })
        .sort((a, b) => b.totalScore - a.totalScore)
        .slice(0, 9 - bestsellers.length);
      bestsellers = [...bestsellers, ...remaining];
    }

    // B. ₹99 Deals
    const deals99 = classified
      .filter((p) => p.isDeal99)
      .sort((a, b) => b.discountPercent - a.discountPercent || a.price - b.price)
      .slice(0, 12);

    // C. Trending
    let trending = classified
      .filter((p) => p.isTrending)
      .sort((a, b) => b.metric.recentUnits - a.metric.recentUnits);
    if (trending.length < 4) {
      const fallbacks = classified
        .filter((p) => p.discountPercent >= 10 || p.isNewArrival)
        .slice(0, 8 - trending.length);
      trending = [...trending, ...fallbacks];
    }

    // D. New Arrivals
    const newArrivals = classified
      .filter((p) => p.isNewArrival)
      .slice(0, 12);

    // E. Combos
    const combos = classified
      .filter((p) => p.isCombo)
      .slice(0, 8);

    // Group-based showcases
    const groceryShowcase = classified
      .filter((p) => p.homepageGroup === "grocery-kitchen")
      .slice(0, 18);

    const snacksShowcase = classified
      .filter((p) => p.homepageGroup === "snacks-drinks")
      .slice(0, 18);

    const beautyShowcase = classified
      .filter((p) => p.homepageGroup === "beauty-personal-care")
      .slice(0, 18);

    const householdShowcase = classified
      .filter((p) => p.homepageGroup === "household-essentials")
      .slice(0, 18);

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
