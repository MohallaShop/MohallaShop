/**
 * MOHALLASHOP – DEMAND-FIRST INTELLIGENT PRODUCT RANKING ENGINE
 * 
 * Production-ready, backend-driven intelligent product ranking engine.
 * Prioritizes customer purchase demand (rolling 7-day verified sales)
 * while optimizing product visibility using platform contribution profit.
 * 
 * Formula:
 * RANKING_SCORE = (0.50 * DEMAND_SCORE) + (0.15 * CONVERSION_SCORE) +
 *                 (0.20 * CONTRIBUTION_PROFIT_SCORE) + (0.10 * MOMENTUM_SCORE) +
 *                 (0.05 * AVAILABILITY_SCORE)
 */

let rankingCache = null;
let rankingCacheTimestamp = 0;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

export function invalidateRankingCache() {
  rankingCache = null;
  rankingCacheTimestamp = 0;
}

// ─── 1. CONFIGURATION RETRIEVAL & UPDATES ────────────────────────────────────

export function getRankingConfig(sqliteDb) {
  try {
    const row = sqliteDb.prepare("SELECT * FROM ranking_config ORDER BY id DESC LIMIT 1").get();
    if (!row) {
      return {
        ranking_strategy: "demand_first",
        scoring_weights: { demand: 0.50, conversion: 0.15, profit: 0.20, momentum: 0.10, availability: 0.05 },
        minimum_data_thresholds: { min_sessions_for_conversion: 5, min_units_for_star: 5 },
        seller_diversity_settings: { max_consecutive_same_seller: 2, diversity_enabled: true },
        profit_metric: "platform_contribution",
        auto_ranking_enabled: 1,
      };
    }
    return {
      id: row.id,
      ranking_strategy: row.ranking_strategy || "demand_first",
      scoring_weights: typeof row.scoring_weights === "string" ? JSON.parse(row.scoring_weights) : row.scoring_weights,
      minimum_data_thresholds: typeof row.minimum_data_thresholds === "string" ? JSON.parse(row.minimum_data_thresholds) : row.minimum_data_thresholds,
      seller_diversity_settings: typeof row.seller_diversity_settings === "string" ? JSON.parse(row.seller_diversity_settings) : row.seller_diversity_settings,
      profit_metric: row.profit_metric || "platform_contribution",
      auto_ranking_enabled: Number(row.auto_ranking_enabled) === 1 ? 1 : 0,
      updated_at: row.updated_at,
      updated_by: row.updated_by,
    };
  } catch (err) {
    console.error("Error reading ranking_config:", err.message);
    return {
      ranking_strategy: "demand_first",
      scoring_weights: { demand: 0.50, conversion: 0.15, profit: 0.20, momentum: 0.10, availability: 0.05 },
      minimum_data_thresholds: { min_sessions_for_conversion: 5, min_units_for_star: 5 },
      seller_diversity_settings: { max_consecutive_same_seller: 2, diversity_enabled: true },
      profit_metric: "platform_contribution",
      auto_ranking_enabled: 1,
    };
  }
}

export function updateRankingConfig(sqliteDb, newConfig, adminUser) {
  const current = getRankingConfig(sqliteDb);
  const weights = newConfig.scoring_weights || current.scoring_weights;

  // Validate weights sum up to approximately 1.0 (allow minor floating point rounding)
  const sum = (Number(weights.demand) || 0) +
              (Number(weights.conversion) || 0) +
              (Number(weights.profit) || 0) +
              (Number(weights.momentum) || 0) +
              (Number(weights.availability) || 0);

  if (Math.abs(sum - 1.0) > 0.02) {
    throw new Error(`Scoring weights must sum to 100% (current sum: ${Math.round(sum * 100)}%).`);
  }

  const autoEnabled = newConfig.auto_ranking_enabled !== undefined ? (newConfig.auto_ranking_enabled ? 1 : 0) : current.auto_ranking_enabled;
  const strategy = newConfig.ranking_strategy || current.ranking_strategy;
  const profitMetric = newConfig.profit_metric || current.profit_metric;
  const thresholds = newConfig.minimum_data_thresholds || current.minimum_data_thresholds;
  const diversity = newConfig.seller_diversity_settings || current.seller_diversity_settings;
  const adminName = adminUser?.name || adminUser?.username || "Admin";

  const existing = sqliteDb.prepare("SELECT id FROM ranking_config ORDER BY id DESC LIMIT 1").get();
  if (existing) {
    sqliteDb.prepare(`
      UPDATE ranking_config
      SET ranking_strategy = ?,
          scoring_weights = ?,
          minimum_data_thresholds = ?,
          seller_diversity_settings = ?,
          profit_metric = ?,
          auto_ranking_enabled = ?,
          updated_at = CURRENT_TIMESTAMP,
          updated_by = ?
      WHERE id = ?
    `).run(
      strategy,
      JSON.stringify(weights),
      JSON.stringify(thresholds),
      JSON.stringify(diversity),
      profitMetric,
      autoEnabled,
      adminName,
      existing.id
    );
  } else {
    sqliteDb.prepare(`
      INSERT INTO ranking_config (
        ranking_strategy, scoring_weights, minimum_data_thresholds,
        seller_diversity_settings, profit_metric, auto_ranking_enabled, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      strategy,
      JSON.stringify(weights),
      JSON.stringify(thresholds),
      JSON.stringify(diversity),
      profitMetric,
      autoEnabled,
      adminName
    );
  }

  invalidateRankingCache();
  return getRankingConfig(sqliteDb);
}

// ─── 2. EVENT RECORDING (PAGE VIEWS, ADD TO CART, SESSIONS) ───────────────────

export function recordProductEvent(sqliteDb, { customerId, productId, sellerId, sessionId, eventType, deliveryZoneId }) {
  if (!productId || !sessionId || !eventType) return false;
  try {
    // Deduplicate event within the last 15 minutes for the same session + product + event_type
    const recent = sqliteDb.prepare(`
      SELECT id FROM product_events
      WHERE product_id = ? AND session_id = ? AND event_type = ?
        AND event_timestamp >= datetime('now', '-15 minutes')
      LIMIT 1
    `).get(Number(productId), sessionId, eventType);

    if (recent) return false;

    sqliteDb.prepare(`
      INSERT INTO product_events (customer_id, product_id, seller_id, session_id, event_type, delivery_zone_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      customerId ? Number(customerId) : null,
      Number(productId),
      sellerId ? Number(sellerId) : null,
      sessionId,
      eventType,
      deliveryZoneId ? Number(deliveryZoneId) : null
    );
    return true;
  } catch (err) {
    console.warn("Failed to record product event:", err.message);
    return false;
  }
}

// ─── 3. MANUAL OVERRIDES (PIN / EXCLUDE) ──────────────────────────────────────

export function setProductRankingOverride(sqliteDb, { productId, overrideType, pinPosition, reason }, adminUser) {
  if (!productId || !["pin", "exclude"].includes(overrideType)) {
    throw new Error("Invalid override parameters.");
  }

  // Stock check: Cannot pin an out-of-stock product
  if (overrideType === "pin") {
    const prod = sqliteDb.prepare("SELECT stock, status FROM products WHERE id = ?").get(Number(productId));
    if (!prod || prod.stock <= 0) {
      throw new Error("Cannot pin an out-of-stock or nonexistent product.");
    }
  }

  sqliteDb.prepare(`
    INSERT INTO product_ranking_overrides (product_id, override_type, pin_position, reason, admin_id, admin_name)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(product_id) DO UPDATE SET
      override_type = excluded.override_type,
      pin_position = excluded.pin_position,
      reason = excluded.reason,
      admin_id = excluded.admin_id,
      admin_name = excluded.admin_name,
      created_at = CURRENT_TIMESTAMP
  `).run(
    Number(productId),
    overrideType,
    overrideType === "pin" ? Number(pinPosition || 1) : null,
    reason || null,
    adminUser?.id || null,
    adminUser?.name || "Admin"
  );

  invalidateRankingCache();
  return { success: true, message: `Product ${productId} override set to ${overrideType}.` };
}

export function removeProductRankingOverride(sqliteDb, productId) {
  sqliteDb.prepare("DELETE FROM product_ranking_overrides WHERE product_id = ?").run(Number(productId));
  invalidateRankingCache();
  return { success: true, message: `Override removed for product ${productId}.` };
}

// ─── 4. CORE RANKING COMPUTATION ─────────────────────────────────────────────

export function calculateProductRanking(sqliteDb, { forceRefresh = false, deliveryZoneId = null } = {}) {
  const now = Date.now();
  if (!forceRefresh && rankingCache && now - rankingCacheTimestamp < CACHE_TTL_MS) {
    return rankingCache;
  }

  const config = getRankingConfig(sqliteDb);
  const weights = config.scoring_weights;

  // Read platform fee and seller commission
  let sellerCommissionPct = 5.0;
  let platformFeeInr = 5.0;
  try {
    const sRows = sqliteDb.prepare("SELECT key, value FROM platform_settings WHERE key IN ('seller_commission_pct', 'platform_fee_inr')").all();
    for (const r of sRows) {
      if (r.key === "seller_commission_pct") sellerCommissionPct = Number(r.value) || 5.0;
      if (r.key === "platform_fee_inr") platformFeeInr = Number(r.value) || 5.0;
    }
  } catch {}

  // 1. Fetch all products joined with shops & sellers
  const allProducts = sqliteDb.prepare(`
    SELECT p.*,
           s.name as shop_name,
           s.category as shop_category,
           s.distance,
           s.is_open,
           s.delivery_time,
           sel.id as seller_id,
           sel.status as seller_status,
           o.override_type,
           o.pin_position,
           o.reason as override_reason
    FROM products p
    JOIN shops s ON p.shop_id = s.id
    LEFT JOIN sellers sel ON (s.seller_id = sel.id OR sel.shop_id = s.id)
    LEFT JOIN product_ranking_overrides o ON p.id = o.product_id
  `).all();

  // 2. Rolling 7-day verified sales metrics
  // Exclude cancelled, returned, refunded orders
  const sales7dMap = new Map();
  try {
    const salesRows = sqliteDb.prepare(`
      SELECT oi.product_id,
             SUM(oi.quantity) as units_sold_7d,
             COUNT(DISTINCT oi.order_id) as orders_count_7d,
             COUNT(DISTINCT o.user_id) as distinct_customers_7d,
             COUNT(DISTINCT date(o.created_at)) as active_days_7d,
             SUM(oi.total) as total_revenue_7d
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      WHERE o.created_at >= datetime('now', '-7 days')
        AND o.order_status NOT IN ('cancelled', 'returned')
        AND (o.payment_status IS NULL OR o.payment_status != 'refunded')
        AND oi.product_id IS NOT NULL
      GROUP BY oi.product_id
    `).all();

    for (const r of salesRows) {
      sales7dMap.set(Number(r.product_id), {
        unitsSold: Number(r.units_sold_7d) || 0,
        ordersCount: Number(r.orders_count_7d) || 0,
        distinctCustomers: Number(r.distinct_customers_7d) || 0,
        activeDays: Number(r.active_days_7d) || 0,
        revenue: Number(r.total_revenue_7d) || 0,
      });
    }
  } catch (e) {
    console.warn("RankingEngine: failed to aggregate 7d sales:", e.message);
  }

  // 3. Sales momentum: Recent 3 days vs previous 4 days
  const momentumMap = new Map();
  try {
    const recent3d = sqliteDb.prepare(`
      SELECT oi.product_id, SUM(oi.quantity) as units
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      WHERE o.created_at >= datetime('now', '-3 days')
        AND o.order_status NOT IN ('cancelled', 'returned')
        AND (o.payment_status IS NULL OR o.payment_status != 'refunded')
      GROUP BY oi.product_id
    `).all();

    const prior4d = sqliteDb.prepare(`
      SELECT oi.product_id, SUM(oi.quantity) as units
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      WHERE o.created_at >= datetime('now', '-7 days')
        AND o.created_at < datetime('now', '-3 days')
        AND o.order_status NOT IN ('cancelled', 'returned')
        AND (o.payment_status IS NULL OR o.payment_status != 'refunded')
      GROUP BY oi.product_id
    `).all();

    const recentUnitsMap = new Map(recent3d.map((r) => [Number(r.product_id), Number(r.units) || 0]));
    const priorUnitsMap = new Map(prior4d.map((r) => [Number(r.product_id), Number(r.units) || 0]));

    for (const p of allProducts) {
      const pId = Number(p.id);
      const uRecent = recentUnitsMap.get(pId) || 0;
      const uPrior = priorUnitsMap.get(pId) || 0;
      const vRecent = uRecent / 3.0;
      const vPrior = uPrior / 4.0;
      momentumMap.set(pId, { vRecent, vPrior, uRecent, uPrior });
    }
  } catch (e) {
    console.warn("RankingEngine: failed to compute momentum:", e.message);
  }

  // 4. Session-level events for Conversion Rate
  const sessionStatsMap = new Map();
  try {
    const eventStats = sqliteDb.prepare(`
      SELECT product_id,
             COUNT(DISTINCT CASE WHEN event_type = 'view' THEN session_id END) as view_sessions,
             COUNT(DISTINCT CASE WHEN event_type = 'purchase' THEN session_id END) as purchase_sessions,
             COUNT(DISTINCT CASE WHEN event_type = 'add_to_cart' THEN session_id END) as cart_sessions
      FROM product_events
      WHERE event_timestamp >= datetime('now', '-7 days')
      GROUP BY product_id
    `).all();

    for (const s of eventStats) {
      sessionStatsMap.set(Number(s.product_id), {
        viewSessions: Number(s.view_sessions) || 0,
        purchaseSessions: Number(s.purchase_sessions) || 0,
        cartSessions: Number(s.cart_sessions) || 0,
      });
    }
  } catch (e) {
    console.warn("RankingEngine: failed to fetch product_events:", e.message);
  }

  // 5. Existing Profit Metrics overrides / custom COGS
  const cogsMap = new Map();
  try {
    const profitRows = sqliteDb.prepare("SELECT product_id, unit_cogs, data_completeness FROM product_profit_metrics").all();
    for (const r of profitRows) {
      cogsMap.set(Number(r.product_id), {
        unitCogs: r.unit_cogs !== null ? Number(r.unit_cogs) : null,
        dataCompleteness: r.data_completeness || "complete",
      });
    }
  } catch {}

  // Find max demand across catalog for logarithmic scaling
  let maxRawDemand = 1;
  for (const p of allProducts) {
    const s = sales7dMap.get(Number(p.id)) || { unitsSold: 0, ordersCount: 0, distinctCustomers: 0, activeDays: 0 };
    const raw = (s.unitsSold * 0.45) + (s.ordersCount * 0.30) + (s.distinctCustomers * 0.15) + (s.activeDays * 0.10);
    if (raw > maxRawDemand) maxRawDemand = raw;
  }
  // Target cap for normalization
  const demandNormalizationBase = Math.max(10, maxRawDemand);

  // 6. Score each product across 5 dimensions
  const scoredProducts = allProducts.map((p) => {
    const pId = Number(p.id);
    const price = Math.max(0, Number(p.price) || 0);
    const oldPrice = Number(p.old_price) || 0;
    const stock = Math.max(0, Number(p.stock) || 0);
    const isOpen = Number(p.is_open) === 1;
    const isApproved = !p.seller_status || p.seller_status === "approved";
    const isPublished = !p.status || p.status === "published";

    const sales = sales7dMap.get(pId) || { unitsSold: 0, ordersCount: 0, distinctCustomers: 0, activeDays: 0, revenue: 0 };
    const momentum = momentumMap.get(pId) || { vRecent: 0, vPrior: 0, uRecent: 0, uPrior: 0 };
    const sessions = sessionStatsMap.get(pId) || { viewSessions: 0, purchaseSessions: 0, cartSessions: 0 };
    const cogsInfo = cogsMap.get(pId) || { unitCogs: null, dataCompleteness: "complete" };

    // A. Purchase Demand Score (0 - 100)
    // Uses logarithmic normalization to avoid viral monopoly
    const rawDemand = (sales.unitsSold * 0.45) + (sales.ordersCount * 0.30) + (sales.distinctCustomers * 0.15) + (sales.activeDays * 0.10);
    const demandScore = Math.min(100, Math.max(0, Math.round(
      (Math.log1p(rawDemand) / Math.log1p(demandNormalizationBase)) * 100
    )));

    // B. Purchase Conversion Score (0 - 100) with Bayesian smoothing
    // Prior parameters: alpha = 1 purchase, beta = 25 views (typical ~4% e-commerce baseline)
    const totalViews = Math.max(sessions.viewSessions, sales.ordersCount); // lower bound views by orders
    const totalPurchases = Math.max(sessions.purchaseSessions, sales.ordersCount);
    const alpha = 1.0;
    const beta = 25.0;
    const smoothedConversion = (totalPurchases + alpha) / (totalViews + beta);
    // Benchmark: 10% conversion = 100 score
    const conversionScore = Math.min(100, Math.max(0, Math.round((smoothedConversion / 0.10) * 100)));

    // C. Contribution Profit Score (0 - 100)
    // Platform Contribution = Commission + Attributable Platform Fees - Payment Gateway Cost (1.8%) - Attributable Discounts
    const productRevenue = sales.revenue || (sales.unitsSold * price);
    const commissionRevenue = productRevenue * (sellerCommissionPct / 100.0);
    const platformFeeRevenue = sales.ordersCount * platformFeeInr;
    const gatewayCost = productRevenue * 0.018;
    const platformContribution = Math.max(0, commissionRevenue + platformFeeRevenue - gatewayCost);
    const contributionMarginPct = productRevenue > 0 ? (platformContribution / productRevenue) * 100 : sellerCommissionPct;

    // Seller Contribution = Revenue - COGS - Commission
    const unitCogs = cogsInfo.unitCogs !== null ? cogsInfo.unitCogs : (price * 0.70); // conservative fallback if missing
    const sellerContribution = Math.max(0, productRevenue - (sales.unitsSold * unitCogs) - commissionRevenue);

    let profitScore = 50; // default neutral if zero sales
    if (sales.unitsSold > 0) {
      // Products earning healthy commission margin and positive contribution get higher score
      const marginComponent = Math.min(60, (contributionMarginPct / 15.0) * 60);
      const volumeComponent = Math.min(40, Math.log1p(platformContribution) * 8);
      profitScore = Math.min(100, Math.max(10, Math.round(marginComponent + volumeComponent)));
    } else {
      // Discovery potential based on catalog margin
      profitScore = Math.min(75, Math.max(30, Math.round((sellerCommissionPct / 10.0) * 50 + 20)));
    }

    // D. Sales Momentum Score (0 - 100)
    let momentumScore = 50; // neutral
    if (momentum.vRecent === 0 && momentum.vPrior === 0) {
      momentumScore = 40; // stable baseline
    } else if (momentum.vRecent > momentum.vPrior) {
      // Accelerating demand
      const growthRatio = momentum.vPrior > 0 ? (momentum.vRecent - momentum.vPrior) / momentum.vPrior : 1.0;
      momentumScore = Math.min(100, Math.round(50 + Math.min(50, growthRatio * 35)));
    } else if (momentum.vRecent < momentum.vPrior) {
      // Decelerating demand
      const dropRatio = momentum.vPrior > 0 ? (momentum.vPrior - momentum.vRecent) / momentum.vPrior : 0.5;
      momentumScore = Math.max(10, Math.round(50 - Math.min(40, dropRatio * 35)));
    }

    // E. Product Availability Score (0 - 100)
    let availabilityScore = 0;
    const isEligible = isOpen && isApproved && isPublished && stock > 0;
    if (stock >= 15) {
      availabilityScore = 100;
    } else if (stock >= 5) {
      availabilityScore = 75;
    } else if (stock > 0) {
      availabilityScore = 40;
    } else {
      availabilityScore = 0;
    }

    // Weighted Final Score
    let finalScore = (
      (weights.demand * demandScore) +
      (weights.conversion * conversionScore) +
      (weights.profit * profitScore) +
      (weights.momentum * momentumScore) +
      (weights.availability * availabilityScore)
    );

    // If out-of-stock or shop closed, gate out of purchasable top positions
    if (!isEligible) {
      finalScore = Math.min(15, finalScore * 0.2);
    }

    finalScore = Number(finalScore.toFixed(2));

    // Classification
    let rankingClass = "new_product";
    if (sales.unitsSold === 0 || sales.ordersCount < 2) {
      rankingClass = "new_product";
    } else if (sales.unitsSold >= 4 && profitScore >= 55 && demandScore >= 50) {
      rankingClass = "star_product";
    } else if (sales.unitsSold >= 4 && demandScore >= 50) {
      rankingClass = "customer_favorite";
    } else if (profitScore >= 55 && demandScore < 50) {
      rankingClass = "profit_opportunity";
    } else if (sales.unitsSold > 0 && demandScore < 35 && profitScore < 45) {
      rankingClass = "low_performer";
    } else {
      rankingClass = "new_product";
    }

    // Reasons string
    const reasons = [];
    if (p.override_type === "pin") reasons.push(`Pinned at #${p.pin_position}`);
    if (p.override_type === "exclude") reasons.push("Excluded by Admin");
    if (rankingClass === "star_product") reasons.push("High Demand & Strong Margin");
    if (rankingClass === "customer_favorite") reasons.push("High Customer Purchase Volume");
    if (rankingClass === "profit_opportunity") reasons.push("High Platform Contribution");
    if (momentumScore >= 70) reasons.push("Rising Momentum");
    if (stock <= 5 && stock > 0) reasons.push("Low Stock Warning");
    if (stock === 0) reasons.push("Out of Stock");

    return {
      id: pId,
      shop_id: p.shop_id,
      seller_id: p.seller_id,
      name: p.name,
      price,
      old_price: oldPrice > price ? oldPrice : null,
      stock,
      category: p.category || "Grocery",
      image_url: p.image_url,
      img: p.image_url,
      shop_name: p.shop_name,
      distance: p.distance || "0.8 km",
      delivery_time: p.delivery_time || "15–25 min",
      is_open: isOpen,
      is_eligible: isEligible,
      override_type: p.override_type,
      pin_position: p.pin_position,
      override_reason: p.override_reason,
      metrics: {
        unitsSold7d: sales.unitsSold,
        ordersCount7d: sales.ordersCount,
        distinctCustomers7d: sales.distinctCustomers,
        revenue7d: productRevenue,
        platformContribution7d: Number(platformContribution.toFixed(2)),
        sellerContribution7d: Number(sellerContribution.toFixed(2)),
        contributionMarginPct: Number(contributionMarginPct.toFixed(1)),
        views7d: totalViews,
        conversionRatePct: Number((smoothedConversion * 100).toFixed(1)),
      },
      scores: {
        demand: demandScore,
        conversion: conversionScore,
        profit: profitScore,
        momentum: momentumScore,
        availability: availabilityScore,
        final: finalScore,
      },
      ranking_class: rankingClass,
      reason: reasons.join(", ") || "Standard catalog demand",
    };
  });

  // 7. Sort: Pinned first (ordered by pin_position), then non-excluded by finalScore DESC, then excluded at end
  const pinned = scoredProducts
    .filter((p) => p.override_type === "pin" && p.stock > 0)
    .sort((a, b) => (Number(a.pin_position) || 1) - (Number(b.pin_position) || 1));

  const regular = scoredProducts
    .filter((p) => p.override_type !== "pin" && p.override_type !== "exclude")
    .sort((a, b) => b.scores.final - a.scores.final);

  const excluded = scoredProducts
    .filter((p) => p.override_type === "exclude")
    .sort((a, b) => b.scores.final - a.scores.final);

  // Combine
  const rankedList = [...pinned, ...regular, ...excluded];

  // Assign ranking positions
  rankedList.forEach((item, idx) => {
    item.rank = idx + 1;
  });

  // 8. Persist scores to product_ranking_scores & product_profit_metrics
  try {
    const upsertScore = sqliteDb.prepare(`
      INSERT INTO product_ranking_scores (
        product_id, category_id, demand_score, conversion_score,
        profit_score, momentum_score, availability_score, final_score,
        ranking_class, reason, calculated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(product_id) DO UPDATE SET
        demand_score = excluded.demand_score,
        conversion_score = excluded.conversion_score,
        profit_score = excluded.profit_score,
        momentum_score = excluded.momentum_score,
        availability_score = excluded.availability_score,
        final_score = excluded.final_score,
        ranking_class = excluded.ranking_class,
        reason = excluded.reason,
        calculated_at = CURRENT_TIMESTAMP
    `);

    const upsertProfit = sqliteDb.prepare(`
      INSERT INTO product_profit_metrics (
        product_id, seller_id, platform_contribution, seller_contribution,
        contribution_margin, data_completeness, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'complete', CURRENT_TIMESTAMP)
      ON CONFLICT(product_id) DO UPDATE SET
        platform_contribution = excluded.platform_contribution,
        seller_contribution = excluded.seller_contribution,
        contribution_margin = excluded.contribution_margin,
        updated_at = CURRENT_TIMESTAMP
    `);

    for (const item of rankedList) {
      upsertScore.run(
        item.id,
        item.category,
        item.scores.demand,
        item.scores.conversion,
        item.scores.profit,
        item.scores.momentum,
        item.scores.availability,
        item.scores.final,
        item.ranking_class,
        item.reason
      );

      upsertProfit.run(
        item.id,
        item.seller_id,
        item.metrics.platformContribution7d,
        item.metrics.sellerContribution7d,
        item.metrics.contributionMarginPct
      );
    }

    // Daily snapshot (once per day)
    const today = new Date().toISOString().split("T")[0];
    const snapshotExists = sqliteDb.prepare("SELECT id FROM product_ranking_daily WHERE snapshot_date = ? LIMIT 1").get(today);
    if (!snapshotExists) {
      const insertDaily = sqliteDb.prepare(`
        INSERT INTO product_ranking_daily (product_id, snapshot_date, final_score, ranking_position, demand_metrics, contribution_metrics)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      for (const item of rankedList) {
        insertDaily.run(
          item.id,
          today,
          item.scores.final,
          item.rank,
          JSON.stringify({ unitsSold: item.metrics.unitsSold7d, orders: item.metrics.ordersCount7d }),
          JSON.stringify({ platformContribution: item.metrics.platformContribution7d, margin: item.metrics.contributionMarginPct })
        );
      }
    }
  } catch (err) {
    console.warn("RankingEngine: failed to persist scores to SQLite:", err.message);
  }

  const result = {
    success: true,
    timestamp: now,
    config,
    weights,
    totalProducts: rankedList.length,
    counts: {
      starProducts: rankedList.filter((p) => p.ranking_class === "star_product").length,
      customerFavorites: rankedList.filter((p) => p.ranking_class === "customer_favorite").length,
      profitOpportunities: rankedList.filter((p) => p.ranking_class === "profit_opportunity").length,
      lowPerformers: rankedList.filter((p) => p.ranking_class === "low_performer").length,
      newProducts: rankedList.filter((p) => p.ranking_class === "new_product").length,
      inStock: rankedList.filter((p) => p.stock > 0).length,
      outOfStock: rankedList.filter((p) => p.stock <= 0).length,
    },
    products: rankedList,
  };

  rankingCache = result;
  rankingCacheTimestamp = now;
  return result;
}

// ─── 5. SELLER DIVERSITY ENFORCER ───────────────────────────────────────────

export function applySellerDiversity(products, maxConsecutive = 2) {
  if (!Array.isArray(products) || products.length <= 2) return products;
  const result = [];
  const deferred = [];
  let lastSellerId = null;
  let consecutiveCount = 0;

  for (const item of products) {
    const currentSeller = item.seller_id || item.shop_id || 0;
    if (currentSeller === lastSellerId) {
      consecutiveCount++;
      if (consecutiveCount > maxConsecutive) {
        deferred.push(item);
        continue;
      }
    } else {
      lastSellerId = currentSeller;
      consecutiveCount = 1;
    }
    result.push(item);

    // If deferred items exist and seller changes, try to re-inject deferred
    if (deferred.length > 0 && deferred[0].seller_id !== currentSeller) {
      const candidate = deferred.shift();
      result.push(candidate);
      lastSellerId = candidate.seller_id || candidate.shop_id || 0;
      consecutiveCount = 1;
    }
  }

  // Append any remaining deferred items
  if (deferred.length > 0) {
    result.push(...deferred);
  }

  return result;
}

// ─── 6. ADMIN QUERY & FILTERING HELPER ───────────────────────────────────────

export function getAdminRankingList(sqliteDb, queryParams = {}) {
  const ranking = calculateProductRanking(sqliteDb, { forceRefresh: queryParams.refresh === "true" });
  let list = [...ranking.products];

  // Filters
  if (queryParams.search) {
    const s = queryParams.search.toLowerCase().trim();
    list = list.filter((p) => (p.name || "").toLowerCase().includes(s) || (p.shop_name || "").toLowerCase().includes(s));
  }

  if (queryParams.category && queryParams.category !== "all") {
    list = list.filter((p) => (p.category || "").toLowerCase() === queryParams.category.toLowerCase());
  }

  if (queryParams.classification && queryParams.classification !== "all") {
    list = list.filter((p) => p.ranking_class === queryParams.classification);
  }

  if (queryParams.stock && queryParams.stock !== "all") {
    if (queryParams.stock === "in_stock") list = list.filter((p) => p.stock > 0);
    if (queryParams.stock === "low_stock") list = list.filter((p) => p.stock > 0 && p.stock <= 5);
    if (queryParams.stock === "out_of_stock") list = list.filter((p) => p.stock <= 0);
  }

  const total = list.length;
  const page = Math.max(1, Number(queryParams.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(queryParams.limit) || 20));
  const offset = (page - 1) * limit;

  return {
    success: true,
    timestamp: ranking.timestamp,
    config: ranking.config,
    counts: ranking.counts,
    total,
    page,
    limit,
    products: list.slice(offset, offset + limit),
  };
}
