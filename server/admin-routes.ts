import crypto from "node:crypto";
import { requireAdminAccess } from "./security.ts";
import bcrypt from "bcryptjs";
import * as h3 from "h3-js";
import { database as db } from "./database.ts";
import { broadcastRealtimeEvent } from "./api.ts";
import {
  sendSellerApprovedEmail,
  sendSellerChangesRequestedEmail,
  sendSellerRejectedEmail,
  sendRiderApprovedEmail,
} from "./email-service.ts";
import {
  testGSCConnection,
  verifyPropertyAccess,
  listGscSitemaps,
  submitGscSitemap,
  querySearchAnalytics,
  inspectUrlWithGsc,
  getGSCCredentials,
} from "./google-search-console.ts";
import { generateAllSitemapsAndRobots } from "../scripts/generate-sitemap.ts";
import {
  getRankingConfig,
  updateRankingConfig,
  setProductRankingOverride,
  removeProductRankingOverride,
  getAdminRankingList,
  calculateProductRanking,
} from "./ranking-engine.ts";

// Active in-memory session tokens (token -> admin user object)
const activeSessions = new Map();

// Helper to log administrative actions to admin_audit_logs
export function logAuditAction(admin, action, targetType, targetId, beforeState = null, afterState = null, reason = null, ipAddress = "127.0.0.1") {
  try {
    const stmt = db.prepare(`
      INSERT INTO admin_audit_logs (
        admin_id, admin_name, action, target_type, target_id,
        before_state, after_state, reason, ip_address
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      admin?.id || null,
      admin?.name || "System Admin",
      action,
      targetType,
      targetId ? String(targetId) : null,
      beforeState ? (typeof beforeState === "string" ? beforeState : JSON.stringify(beforeState)) : null,
      afterState ? (typeof afterState === "string" ? afterState : JSON.stringify(afterState)) : null,
      reason || null,
      ipAddress
    );
  } catch (err) {
    console.error("Failed to write audit log:", err.message);
  }
}

// Authentication middleware helper
function getAdminFromRequest(request) {
  const authHeader = request.headers["authorization"] || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7).trim() : null;
  if (!token) return null;

  // Check active in-memory sessions
  if (activeSessions.has(token)) {
    const session = activeSessions.get(token);
    if (session.expiresAt > Date.now()) {
      const current = db.prepare("SELECT status, role FROM admin_users WHERE id = ?").get(session.user.id);
      if (!current || current.status !== "active" || current.role !== session.user.role) {
        activeSessions.delete(token);
        return null;
      }
      const role = db.prepare("SELECT permissions_json FROM admin_roles WHERE slug = ?").get(current.role);
      try { session.user.permissions = JSON.parse(role?.permissions_json || "[]"); } catch { session.user.permissions = []; }
      return session.user;
    }
    activeSessions.delete(token);
  }

  return null;
}

// Strict Pagination validation helper (bounds checking & integer sanitation)
function parsePagination(url, defaultLimit = 15, maxLimit = 100) {
  const rawPage = parseInt(url.searchParams.get("page") || "1", 10);
  const rawLimit = parseInt(url.searchParams.get("limit") || String(defaultLimit), 10);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 100000) : 1;
  const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, maxLimit) : defaultLimit;
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

export async function handleAdminRoutes(request, response, url, readBody, send) {
  const path = url.pathname;
  const method = request.method;
  const ipAddress = request.headers["x-forwarded-for"] || request.socket?.remoteAddress || "127.0.0.1";

  // 1. ADMIN AUTHENTICATION
  if (path === "/api/admin/auth/login" && method === "POST") {
    const body = await readBody(request);
    const identifier = (body.identifier || body.email || body.username || "").trim();
    const password = body.password || "";

    if (!identifier || !password) {
      return send(response, 400, { success: false, error: "Username/Email and Password are required." });
    }

    const user = db.prepare(`
      SELECT * FROM admin_users 
      WHERE (LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?)) 
      LIMIT 1
    `).get(identifier, identifier);

    if (!user) {
      return send(response, 401, { success: false, error: "Invalid admin credentials." });
    }

    if (user.status !== "active") {
      return send(response, 403, { success: false, error: `Account is ${user.status}. Please contact an administrator.` });
    }

    const passwordValid = bcrypt.compareSync(password, user.password_hash);

    if (!passwordValid) {
      return send(response, 401, { success: false, error: "Invalid admin credentials." });
    }

    // Update last login
    db.prepare("UPDATE admin_users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?").run(user.id);

    // Fetch permissions for user's role
    const roleRecord = db.prepare("SELECT permissions_json FROM admin_roles WHERE slug = ?").get(user.role);
    let permissions = [];
    if (roleRecord && roleRecord.permissions_json) {
      try {
        permissions = JSON.parse(roleRecord.permissions_json);
      } catch {}
    }

    // Generate session token
    const token = crypto.randomBytes(32).toString("hex");
    const sessionUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      role: user.role,
      permissions,
    };

    activeSessions.set(token, {
      user: sessionUser,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    });

    logAuditAction(sessionUser, "ADMIN_LOGIN", "ADMIN_USER", user.id, null, { last_login: new Date().toISOString() }, "Admin user signed in", ipAddress);

    return send(response, 200, {
      success: true,
      token,
      user: sessionUser,
    });
  }

  if (path === "/api/admin/auth/me" && method === "GET") {
    const admin = getAdminFromRequest(request);
    if (!admin) {
      return send(response, 401, { success: false, error: "Unauthorized. Please sign in." });
    }
    const roleRecord = db.prepare("SELECT permissions_json FROM admin_roles WHERE slug = ?").get(admin.role);
    let permissions = [];
    if (roleRecord && roleRecord.permissions_json) {
      try {
        permissions = JSON.parse(roleRecord.permissions_json);
      } catch {}
    }
    return send(response, 200, {
      success: true,
      user: {
        ...admin,
        permissions,
      },
    });
  }

  if (path === "/api/admin/auth/logout" && method === "POST") {
    const authHeader = request.headers["authorization"] || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7).trim() : null;
    if (token) activeSessions.delete(token);
    return send(response, 200, { success: true, message: "Logged out successfully" });
  }

  // Admin route protection: for all other /api/admin/* endpoints, verify admin
  const currentAdmin = getAdminFromRequest(request);
  if (!currentAdmin) {
    return send(response, 401, { success: false, error: "Unauthorized. Please sign in to access Admin Control Center." });
  }
  requireAdminAccess(path, method, currentAdmin.role, currentAdmin.permissions);

  // 2. DASHBOARD OVERVIEW
  if (path === "/api/admin/dashboard" && method === "GET") {
    const range = url.searchParams.get("range") || "7d";

    const activeSellersCount = db.prepare("SELECT COUNT(*) AS count FROM sellers WHERE status = 'approved'").get().count;
    const totalSellersCount = db.prepare("SELECT COUNT(*) AS count FROM sellers").get().count;
    const todayOrdersCount = db.prepare("SELECT COUNT(*) AS count FROM orders WHERE date(created_at) = date('now')").get().count;
    const todaySales = db.prepare("SELECT COALESCE(SUM(total), 0) AS total FROM orders WHERE date(created_at) = date('now') AND order_status != 'cancelled'").get().total;
    
    const pendingSellersCount = db.prepare("SELECT COUNT(*) AS count FROM sellers WHERE status IN ('pending', 'under_review')").get().count;
    const pendingProductsCount = db.prepare("SELECT COUNT(*) AS count FROM products WHERE status = 'pending_review'").get().count;
    const pendingDocsCount = db.prepare("SELECT COUNT(*) AS count FROM seller_documents WHERE status = 'pending'").get().count;
    const openTicketsCount = db.prepare("SELECT COUNT(*) AS count FROM admin_support_tickets WHERE status = 'open'").get().count;

    const totalProducts = db.prepare("SELECT COUNT(*) AS count FROM products").get().count;
    const lowStockCount = db.prepare("SELECT COUNT(*) AS count FROM products WHERE stock <= 10").get().count;
    const totalCustomers = db.prepare("SELECT COUNT(*) AS count FROM users").get().count;
    const totalOrdersCount = db.prepare("SELECT COUNT(*) AS count FROM orders").get().count;
    const totalRevenue = db.prepare("SELECT COALESCE(SUM(total), 0) AS total FROM orders WHERE order_status != 'cancelled'").get().total;

    // Operational Attention Items
    const pendingSellersList = db.prepare(`
      SELECT id, store_name, full_name, category, created_at, status 
      FROM sellers 
      WHERE status IN ('pending', 'under_review')
      ORDER BY id DESC LIMIT 5
    `).all();

    const pendingDocsList = db.prepare(`
      SELECT d.id, d.seller_id, d.doc_type, d.file_name, d.uploaded_at, s.store_name, s.full_name
      FROM seller_documents d
      JOIN sellers s ON d.seller_id = s.id
      WHERE d.status = 'pending'
      ORDER BY d.id DESC LIMIT 5
    `).all();

    const openTicketsList = db.prepare(`
      SELECT id, ticket_number, requester_type, requester_name, subject, priority, created_at
      FROM admin_support_tickets
      WHERE status = 'open'
      ORDER BY id DESC LIMIT 5
    `).all();

    // Marketplace Performance Trend (Orders and Sales grouped by day)
    let daysCount = 7;
    if (range === "today") daysCount = 1;
    else if (range === "30d") daysCount = 30;
    else if (range === "90d") daysCount = 90;

    const salesTrend = db.prepare(`
      SELECT 
        date(created_at) AS date_label,
        COUNT(id) AS orders_count,
        COALESCE(SUM(total), 0) AS sales_amount
      FROM orders
      WHERE created_at >= datetime('now', '-' || ? || ' days')
      GROUP BY date(created_at)
      ORDER BY date(created_at) ASC
    `).all(daysCount);

    // If salesTrend has few rows, generate continuous days
    const performancePoints = [];
    const now = new Date();
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const match = salesTrend.find((s) => s.date_label === dateStr);
      performancePoints.push({
        date: dateStr,
        orders: match ? match.orders_count : 0,
        sales: match ? match.sales_amount : 0,
      });
    }

    // Top Sellers
    const topSellers = db.prepare(`
      SELECT s.id, s.store_name, s.category,
             COALESCE((SELECT sh.rating FROM shops sh WHERE sh.id = s.shop_id), 4.8) AS rating,
             (SELECT COUNT(*) FROM products p WHERE p.shop_id = s.shop_id) AS products_count,
             (SELECT COUNT(*) FROM orders o WHERE o.shop_name = s.store_name) AS orders_count,
             COALESCE((SELECT SUM(o.total) FROM orders o WHERE o.shop_name = s.store_name AND o.order_status != 'cancelled'), 0) AS total_revenue
      FROM sellers s
      WHERE s.status = 'approved'
      ORDER BY total_revenue DESC
      LIMIT 5
    `).all();

    // Top Products
    const topProducts = db.prepare(`
      SELECT p.id, p.name, p.price, p.stock, p.category, s.name AS shop_name,
             COALESCE(SUM(oi.quantity), 0) AS units_sold,
             COALESCE(SUM(oi.total), 0) AS total_revenue
      FROM products p
      LEFT JOIN shops s ON p.shop_id = s.id
      LEFT JOIN order_items oi ON oi.product_id = p.id
      GROUP BY p.id
      ORDER BY units_sold DESC
      LIMIT 5
    `).all();

    // Top Categories
    const topCategories = db.prepare(`
      SELECT c.name, c.slug, c.icon,
             COUNT(p.id) AS products_count,
             COALESCE(SUM(p.stock), 0) AS total_stock
      FROM admin_categories c
      LEFT JOIN products p ON p.category = c.name
      GROUP BY c.id
      ORDER BY products_count DESC
      LIMIT 6
    `).all();

    // Recent Orders
    const recentOrders = db.prepare(`
      SELECT id, order_number, shop_name, items_total, delivery_fee, total, payment_method, payment_status, order_status, created_at
      FROM orders
      ORDER BY id DESC
      LIMIT 8
    `).all();

    // Recent Admin Activity
    const recentActivity = db.prepare(`
      SELECT id, admin_name, action, target_type, target_id, reason, created_at
      FROM admin_audit_logs
      ORDER BY id DESC
      LIMIT 10
    `).all();

    return send(response, 200, {
      kpis: {
        totalSellers: totalSellersCount,
        activeSellers: activeSellersCount,
        todayOrders: todayOrdersCount,
        todaySales,
        pendingActions: pendingSellersCount + pendingProductsCount + pendingDocsCount + openTicketsCount,
        totalProducts,
        lowStockProducts: lowStockCount,
        totalCustomers,
        totalOrders: totalOrdersCount,
        totalRevenue,
      },
      operationalAttention: {
        pendingSellers: pendingSellersList,
        pendingDocuments: pendingDocsList,
        openTickets: openTicketsList,
      },
      performance: performancePoints,
      topSellers,
      topProducts,
      topCategories,
      recentOrders,
      recentActivity,
    });
  }

  // 3. SELLER MANAGEMENT
  if (path === "/api/admin/sellers" && method === "GET") {
    const search = (url.searchParams.get("search") || "").trim();
    const status = url.searchParams.get("status") || "all";
    const category = url.searchParams.get("category") || "all";
    const { page, limit, offset } = parsePagination(url, 15, 100);

    let whereClauses = [];
    let params = [];

    if (search) {
      whereClauses.push("(store_name LIKE ? OR full_name LIKE ? OR mobile LIKE ? OR email LIKE ?)");
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }
    if (status !== "all") {
      whereClauses.push("status = ?");
      params.push(status);
    }
    if (category !== "all") {
      whereClauses.push("category = ?");
      params.push(category);
    }

    const whereSql = whereClauses.length > 0 ? "WHERE " + whereClauses.join(" AND ") : "";

    const total = db.prepare(`SELECT COUNT(*) AS count FROM sellers ${whereSql}`).get(...params).count;

    const sellers = db.prepare(`
      SELECT s.*,
             (SELECT COUNT(*) FROM products p WHERE p.shop_id = s.shop_id) AS products_count,
             (SELECT COUNT(*) FROM orders o WHERE o.shop_name = s.store_name) AS orders_count,
             COALESCE((SELECT SUM(o.total) FROM orders o WHERE o.shop_name = s.store_name AND o.order_status != 'cancelled'), 0) AS total_sales,
             (SELECT COUNT(*) FROM seller_documents d WHERE d.seller_id = s.id AND d.status = 'approved') AS approved_docs,
             (SELECT COUNT(*) FROM seller_documents d WHERE d.seller_id = s.id) AS total_docs
      FROM sellers s
      ${whereSql}
      ORDER BY s.id DESC
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    return send(response, 200, {
      sellers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  }

  // Seller Detail
  const sellerDetailMatch = path.match(/^\/api\/admin\/sellers\/(\d+)$/);
  if (sellerDetailMatch && method === "GET") {
    const sellerId = parseInt(sellerDetailMatch[1], 10);
    const seller = db.prepare("SELECT * FROM sellers WHERE id = ?").get(sellerId);
    if (!seller) return send(response, 404, { error: "Seller not found" });

    const documents = db.prepare("SELECT * FROM seller_documents WHERE seller_id = ? ORDER BY id ASC").all(sellerId);
    const products = db.prepare("SELECT * FROM products WHERE shop_id = ? ORDER BY id DESC LIMIT 10").all(seller.shop_id || -1);
    const recentOrders = db.prepare("SELECT * FROM orders WHERE shop_name = ? ORDER BY id DESC LIMIT 10").all(seller.store_name);
    const auditLogs = db.prepare("SELECT * FROM admin_audit_logs WHERE target_type = 'SELLER' AND target_id = ? ORDER BY id DESC").all(String(sellerId));

    return send(response, 200, {
      seller,
      documents,
      products,
      recentOrders,
      auditLogs,
    });
  }

  // Edit Seller Details (Admin)
  const sellerEditMatch = path.match(/^\/api\/admin\/sellers\/(\d+)(?:\/edit)?$/);
  if (sellerEditMatch && (method === "PUT" || method === "POST") && !path.endsWith("/status")) {
    const sellerId = parseInt(sellerEditMatch[1], 10);
    const body = await readBody(request);
    const existingSeller = db.prepare("SELECT * FROM sellers WHERE id = ?").get(sellerId);
    if (!existingSeller) return send(response, 404, { success: false, error: "Seller not found" });

    const updated = {
      full_name: (body.full_name !== undefined ? body.full_name : existingSeller.full_name || "").trim(),
      store_name: (body.store_name !== undefined ? body.store_name : existingSeller.store_name || "").trim(),
      mobile: (body.mobile !== undefined ? body.mobile : existingSeller.mobile || "").trim(),
      email: (body.email !== undefined ? body.email : existingSeller.email || "").trim(),
      category: body.category || existingSeller.category || "Grocery & Staples",
      description: body.description !== undefined ? body.description : existingSeller.description || "",
      address: body.address !== undefined ? body.address : existingSeller.address || "",
      city: body.city !== undefined ? body.city : existingSeller.city || "Morena",
      state: body.state !== undefined ? body.state : existingSeller.state || "Madhya Pradesh",
      pincode: body.pincode !== undefined ? body.pincode : existingSeller.pincode || "476001",
      status: body.status || existingSeller.status || "pending",
      min_order_amount: body.min_order_amount !== undefined ? Number(body.min_order_amount) : existingSeller.min_order_amount,
      gstin: body.gstin !== undefined ? body.gstin : existingSeller.gstin || "",
      pan_number: body.pan_number !== undefined ? body.pan_number : existingSeller.pan_number || "",
      fssai_number: body.fssai_number !== undefined ? body.fssai_number : existingSeller.fssai_number || "",
      bank_name: body.bank_name !== undefined ? body.bank_name : existingSeller.bank_name || "",
      account_number: body.account_number !== undefined ? body.account_number : existingSeller.account_number || "",
      ifsc_code: body.ifsc_code !== undefined ? body.ifsc_code : existingSeller.ifsc_code || "",
      account_holder: body.account_holder !== undefined ? body.account_holder : existingSeller.account_holder || "",
      upi_id: body.upi_id !== undefined ? body.upi_id : existingSeller.upi_id || "",
      open_time: body.open_time !== undefined ? body.open_time : existingSeller.open_time || "08:00",
      close_time: body.close_time !== undefined ? body.close_time : existingSeller.close_time || "22:00",
    };

    db.prepare(`
      UPDATE sellers SET
        full_name = ?,
        store_name = ?,
        mobile = ?,
        email = ?,
        category = ?,
        description = ?,
        address = ?,
        city = ?,
        state = ?,
        pincode = ?,
        status = ?,
        min_order_amount = ?,
        gstin = ?,
        pan_number = ?,
        fssai_number = ?,
        bank_name = ?,
        account_number = ?,
        ifsc_code = ?,
        account_holder = ?,
        upi_id = ?,
        open_time = ?,
        close_time = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      updated.full_name,
      updated.store_name,
      updated.mobile,
      updated.email,
      updated.category,
      updated.description,
      updated.address,
      updated.city,
      updated.state,
      updated.pincode,
      updated.status,
      updated.min_order_amount,
      updated.gstin,
      updated.pan_number,
      updated.fssai_number,
      updated.bank_name,
      updated.account_number,
      updated.ifsc_code,
      updated.account_holder,
      updated.upi_id,
      updated.open_time,
      updated.close_time,
      sellerId
    );

    // If store_name or address changed, keep shops table in sync if linked
    if (existingSeller.shop_id) {
      try {
        db.prepare("UPDATE shops SET name = ?, address = ?, city = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(
          updated.store_name,
          updated.address,
          updated.city,
          existingSeller.shop_id
        );
      } catch (shopSyncErr) {
        console.warn("Could not sync shop record:", shopSyncErr?.message);
      }
    }

    logAuditAction(
      currentAdmin,
      "SELLER_DETAILS_UPDATED",
      "SELLER",
      sellerId,
      existingSeller,
      updated,
      body.audit_reason || "Admin edited seller details",
      ipAddress
    );

    const savedSeller = db.prepare("SELECT * FROM sellers WHERE id = ?").get(sellerId);
    return send(response, 200, {
      success: true,
      message: `Seller '${updated.store_name}' updated successfully`,
      seller: savedSeller,
    });
  }

  // Update Seller Status (Approve, Reject, Suspend, Request Changes)
  const sellerStatusMatch = path.match(/^\/api\/admin\/sellers\/(\d+)\/status$/);
  if (sellerStatusMatch && method === "POST") {
    const sellerId = parseInt(sellerStatusMatch[1], 10);
    const body = await readBody(request);
    let { status, reason } = body;
    if (status === "active") status = "approved";

    const validStatuses = ["pending", "under_review", "approved", "changes_requested", "rejected", "suspended", "inactive"];
    if (!validStatuses.includes(status)) {
      return send(response, 400, { error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
    }

    if (["rejected", "suspended", "changes_requested"].includes(status) && (!reason || !reason.trim())) {
      return send(response, 400, { error: "A clear operational reason is required for rejection, changes requested, or suspension." });
    }

    const existingSeller = db.prepare("SELECT * FROM sellers WHERE id = ?").get(sellerId);
    if (!existingSeller) return send(response, 404, { error: "Seller not found" });

    // Explicit Policy Check on Suspension: Retain orders, financial records & payout ledgers intact
    let suspensionImpact = null;
    if (status === "suspended") {
      const openOrders = db.prepare(`
        SELECT COUNT(*) as count, COALESCE(SUM(total), 0) as totalValue 
        FROM orders 
        WHERE (seller_id = ? OR shop_id = ?) AND status NOT IN ('delivered', 'cancelled', 'refunded')
      `).get(sellerId, existingSeller.shop_id || 0);

      suspensionImpact = {
        activeOrdersCount: openOrders?.count || 0,
        activeOrdersValue: openOrders?.totalValue || 0,
        policy: "Orders and financial records preserved. Active orders continue fulfillment or dispute review."
      };
    }

    // If approving and shop_id is missing, create or link shop in central shops table
    let shopId = existingSeller.shop_id;
    if (status === "approved" && !shopId) {
      const existingShop = db.prepare("SELECT id FROM shops WHERE name = ?").get(existingSeller.store_name);
      if (existingShop) {
        shopId = existingShop.id;
      } else {
        const insertShop = db.prepare(`
          INSERT INTO shops (name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng, is_open)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        `);
        const res = insertShop.run(
          existingSeller.store_name,
          existingSeller.category || "Grocery",
          existingSeller.category || "Grocery",
          "0.5 km · Main Market",
          "15–25 min",
          `₹${existingSeller.min_order_amount || 99}`,
          4.8,
          "/images/1604719312566-8912e9227c6a.jpg",
          existingSeller.address || "Civil Lines, Morena",
          existingSeller.mobile,
          existingSeller.lat || 26.4952,
          existingSeller.lng || 77.9935
        );
        shopId = Number(res.lastInsertRowid);
      }
    }

    db.prepare(`
      UPDATE sellers 
      SET status = ?, 
          rejection_reason = ?, 
          shop_id = COALESCE(?, shop_id),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, reason || null, shopId, sellerId);

    // Sync shop active status with seller status
    if (shopId) {
      if (status === "approved") {
        db.prepare("UPDATE shops SET is_open = 1 WHERE id = ?").run(shopId);
      } else if (["suspended", "rejected", "inactive"].includes(status)) {
        db.prepare("UPDATE shops SET is_open = 0 WHERE id = ?").run(shopId);
      }
    }

    // Audit log
    logAuditAction(
      currentAdmin,
      `SELLER_${status.toUpperCase()}`,
      "SELLER",
      sellerId,
      { status: existingSeller.status },
      { status, reason, suspensionImpact },
      reason,
      ipAddress
    );

    // Notification
    db.prepare(`
      INSERT INTO admin_notifications (type, title, message, link)
      VALUES (?, ?, ?, ?)
    `).run(
      "seller_application",
      `Seller Status Updated: ${existingSeller.store_name}`,
      `Status changed to ${status}. Reason: ${reason || "Verified by admin"}`,
      `/sellers`
    );

    // Dispatch status change emails
    const sellerEmail = existingSeller.email || (existingSeller.mobile ? `${existingSeller.mobile}@mohallashop.in` : null);
    if (sellerEmail) {
      const sellerDisplayName = existingSeller.full_name || existingSeller.owner_name || "Partner";
      const shopDisplayName = existingSeller.store_name || "your shop";
      if (status === "approved") {
        sendSellerApprovedEmail(sellerEmail, sellerDisplayName, shopDisplayName).catch((err) =>
          console.warn("Seller approval email error:", err.message)
        );
      } else if (status === "changes_requested") {
        sendSellerChangesRequestedEmail(sellerEmail, sellerDisplayName, shopDisplayName, reason).catch((err) =>
          console.warn("Seller changes requested email error:", err.message)
        );
      } else if (status === "rejected") {
        sendSellerRejectedEmail(sellerEmail, sellerDisplayName, shopDisplayName, reason).catch((err) =>
          console.warn("Seller rejection email error:", err.message)
        );
      }
    }

    return send(response, 200, {
      success: true,
      message: `Seller status successfully updated to ${status}.`,
      seller: { ...existingSeller, status, rejection_reason: reason, shop_id: shopId },
    });
  }

  // Update Seller Document Status
  const docStatusMatch = path.match(/^\/api\/admin\/sellers\/(\d+)\/documents\/(\d+)\/status$/);
  if (docStatusMatch && method === "POST") {
    const sellerId = parseInt(docStatusMatch[1], 10);
    const docId = parseInt(docStatusMatch[2], 10);
    const body = await readBody(request);
    const { status, reason } = body;

    const validStatuses = ["approved", "rejected", "replacement_requested", "pending"];
    if (!validStatuses.includes(status)) {
      return send(response, 400, { error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
    }

    if (["rejected", "replacement_requested"].includes(status) && (!reason || !reason.trim())) {
      return send(response, 400, { error: "A clear reason is required when rejecting or requesting document replacement." });
    }

    const existingDoc = db.prepare("SELECT * FROM seller_documents WHERE id = ? AND seller_id = ?").get(docId, sellerId);
    if (!existingDoc) return send(response, 404, { error: "Document not found" });

    db.prepare(`
      UPDATE seller_documents 
      SET status = ?, rejection_reason = ? 
      WHERE id = ?
    `).run(status, reason || null, docId);

    logAuditAction(
      currentAdmin,
      `DOCUMENT_${status.toUpperCase()}`,
      "SELLER_DOCUMENT",
      docId,
      { status: existingDoc.status },
      { status, reason },
      reason,
      ipAddress
    );

    return send(response, 200, {
      success: true,
      message: `Document status updated to ${status}.`,
    });
  }

  // 4. PRODUCT MANAGEMENT
  if (path === "/api/admin/products" && method === "GET") {
    const search = (url.searchParams.get("search") || "").trim();
    const category = url.searchParams.get("category") || "all";
    const status = url.searchParams.get("status") || "all";
    const shopId = url.searchParams.get("shop_id") || "all";
    const stockStatus = url.searchParams.get("stock") || "all";
    const { page, limit, offset } = parsePagination(url, 15, 100);

    let whereClauses = [];
    let params = [];

    if (search) {
      whereClauses.push("(p.name LIKE ? OR s.name LIKE ?)");
      const term = `%${search}%`;
      params.push(term, term);
    }
    if (category !== "all") {
      whereClauses.push("p.category = ?");
      params.push(category);
    }
    if (status !== "all") {
      whereClauses.push("p.status = ?");
      params.push(status);
    }
    if (shopId !== "all") {
      whereClauses.push("p.shop_id = ?");
      params.push(parseInt(shopId, 10));
    }
    if (stockStatus === "low") {
      whereClauses.push("p.stock <= 10 AND p.stock > 0");
    } else if (stockStatus === "out_of_stock") {
      whereClauses.push("p.stock = 0");
    }

    const whereSql = whereClauses.length > 0 ? "WHERE " + whereClauses.join(" AND ") : "";

    const total = db.prepare(`
      SELECT COUNT(*) AS count 
      FROM products p
      LEFT JOIN shops s ON p.shop_id = s.id
      ${whereSql}
    `).get(...params).count;

    const products = db.prepare(`
      SELECT p.*, s.name AS shop_name, s.category AS shop_category,
             COALESCE((SELECT SUM(oi.quantity) FROM order_items oi WHERE oi.product_id = p.id), 0) AS total_sold
      FROM products p
      LEFT JOIN shops s ON p.shop_id = s.id
      ${whereSql}
      ORDER BY p.id DESC
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    return send(response, 200, {
      products,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  }

  // Product Status Moderation
  const productStatusMatch = path.match(/^\/api\/admin\/products\/(\d+)\/status$/);
  if (productStatusMatch && method === "POST") {
    const productId = parseInt(productStatusMatch[1], 10);
    const body = await readBody(request);
    const { status, reason } = body;

    const validStatuses = ["published", "unpublished", "pending_review", "rejected", "archived"];
    if (!validStatuses.includes(status)) {
      return send(response, 400, { error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
    }

    if (["unpublished", "rejected", "archived"].includes(status) && (!reason || !reason.trim())) {
      return send(response, 400, { error: "A reason is mandatory for unpublishing, rejecting or archiving products." });
    }

    const existingProduct = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
    if (!existingProduct) return send(response, 404, { error: "Product not found" });

    db.prepare(`
      UPDATE products 
      SET status = ?, rejection_reason = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).run(status, reason || null, productId);

    logAuditAction(
      currentAdmin,
      `PRODUCT_${status.toUpperCase()}`,
      "PRODUCT",
      productId,
      { status: existingProduct.status },
      { status, reason },
      reason,
      ipAddress
    );

    return send(response, 200, {
      success: true,
      message: `Product status updated to ${status}.`,
    });
  }

  // Edit Product Details
  const productDetailMatch = path.match(/^\/api\/admin\/products\/(\d+)$/);
  if (productDetailMatch && method === "PUT") {
    const productId = parseInt(productDetailMatch[1], 10);
    const body = await readBody(request);
    const { name, price, old_price, stock, category, status } = body;

    const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
    if (!existing) return send(response, 404, { error: "Product not found" });

    db.prepare(`
      UPDATE products
      SET name = COALESCE(?, name),
          price = COALESCE(?, price),
          old_price = COALESCE(?, old_price),
          stock = COALESCE(?, stock),
          category = COALESCE(?, category),
          status = COALESCE(?, status),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name, price, old_price, stock, category, status, productId);

    logAuditAction(
      currentAdmin,
      "PRODUCT_UPDATE",
      "PRODUCT",
      productId,
      existing,
      body,
      "Product details updated by admin",
      ipAddress
    );

    return send(response, 200, { success: true, message: "Product updated successfully." });
  }

  // 4B. DEMAND-FIRST PRODUCT RANKING INTELLIGENCE & CONFIGURATION
  if (path === "/api/admin/product-ranking" && method === "GET") {
    const currentAdmin = getAdminFromRequest(request);
    if (!currentAdmin) return send(response, 401, { success: false, error: "Unauthorized. Admin session required." });

    const search = url.searchParams.get("search") || "";
    const category = url.searchParams.get("category") || "all";
    const classification = url.searchParams.get("classification") || "all";
    const stock = url.searchParams.get("stock") || "all";
    const page = url.searchParams.get("page") || 1;
    const limit = url.searchParams.get("limit") || 20;
    const refresh = url.searchParams.get("refresh") === "true";

    const result = getAdminRankingList(db, { search, category, classification, stock, page, limit, refresh });
    return send(response, 200, result);
  }

  if (path === "/api/admin/product-ranking/config" && method === "GET") {
    const currentAdmin = getAdminFromRequest(request);
    if (!currentAdmin) return send(response, 401, { success: false, error: "Unauthorized. Admin session required." });

    const config = getRankingConfig(db);
    return send(response, 200, { success: true, config });
  }

  if (path === "/api/admin/product-ranking/config" && method === "POST") {
    const currentAdmin = getAdminFromRequest(request);
    if (!currentAdmin) return send(response, 401, { success: false, error: "Unauthorized. Admin session required." });

    const body = await readBody(request);
    const beforeConfig = getRankingConfig(db);
    try {
      const updated = updateRankingConfig(db, body, currentAdmin);
      logAuditAction(currentAdmin, "RANKING_CONFIG_UPDATE", "RANKING_CONFIG", "global", beforeConfig, updated, "Updated ranking engine scoring weights", ipAddress);
      return send(response, 200, { success: true, message: "Ranking configuration updated.", config: updated });
    } catch (err) {
      return send(response, 400, { success: false, error: err.message });
    }
  }

  if (path === "/api/admin/product-ranking/override" && method === "POST") {
    const currentAdmin = getAdminFromRequest(request);
    if (!currentAdmin) return send(response, 401, { success: false, error: "Unauthorized. Admin session required." });

    const body = await readBody(request);
    const productId = Number(body.productId || body.product_id);
    const action = body.action || "set"; // 'set' or 'remove'

    if (!productId) {
      return send(response, 400, { success: false, error: "Valid product ID is required." });
    }

    try {
      if (action === "remove") {
        const res = removeProductRankingOverride(db, productId);
        logAuditAction(currentAdmin, "RANKING_OVERRIDE_REMOVE", "PRODUCT", productId, null, null, "Removed ranking override", ipAddress);
        return send(response, 200, res);
      } else {
        const overrideType = body.overrideType || body.override_type; // 'pin', 'exclude'
        const pinPosition = body.pinPosition || body.pin_position;
        const reason = body.reason || "";
        const res = setProductRankingOverride(db, { productId, overrideType, pinPosition, reason }, currentAdmin);
        logAuditAction(currentAdmin, "RANKING_OVERRIDE_SET", "PRODUCT", productId, null, { overrideType, pinPosition, reason }, reason, ipAddress);
        return send(response, 200, res);
      }
    } catch (err) {
      return send(response, 400, { success: false, error: err.message });
    }
  }

  if (path === "/api/admin/product-ranking/recalculate" && method === "POST") {
    const currentAdmin = getAdminFromRequest(request);
    if (!currentAdmin) return send(response, 401, { success: false, error: "Unauthorized. Admin session required." });

    const fresh = calculateProductRanking(db, { forceRefresh: true });
    logAuditAction(currentAdmin, "RANKING_RECALCULATE", "RANKING_ENGINE", "catalog", null, null, "Triggered manual ranking recalculation", ipAddress);
    return send(response, 200, {
      success: true,
      message: "Product rankings recalculated successfully.",
      counts: fresh.counts,
      totalProducts: fresh.totalProducts,
    });
  }

  // 5. GLOBAL CATEGORY MANAGEMENT
  if (path === "/api/admin/categories" && method === "GET") {
    const categories = db.prepare(`
      SELECT c.*,
             (SELECT COUNT(*) FROM products p WHERE p.category = c.name) AS product_count,
             (SELECT COUNT(DISTINCT s.id) FROM shops s WHERE s.category = c.name) AS seller_count
      FROM admin_categories c
      ORDER BY c.sort_order ASC, c.id ASC
    `).all();
    return send(response, 200, { categories });
  }

  if (path === "/api/admin/categories" && method === "POST") {
    const body = await readBody(request);
    const { name, slug, icon, sort_order, parent_id } = body;
    if (!name || !name.trim()) return send(response, 400, { error: "Category name is required" });

    const finalSlug = (slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-")).trim();

    try {
      const res = db.prepare(`
        INSERT INTO admin_categories (name, slug, icon, sort_order, parent_id, status)
        VALUES (?, ?, ?, ?, ?, 'active')
      `).run(name.trim(), finalSlug, icon || "ShoppingBag", sort_order || 0, parent_id || null);

      logAuditAction(currentAdmin, "CATEGORY_CREATE", "CATEGORY", res.lastInsertRowid, null, body, "New global category added", ipAddress);

      return send(response, 201, { success: true, message: "Category created successfully", id: Number(res.lastInsertRowid) });
    } catch (err) {
      return send(response, 400, { error: `Failed to create category: ${err.message}` });
    }
  }

  const categoryItemMatch = path.match(/^\/api\/admin\/categories\/(\d+)$/);
  if (categoryItemMatch && method === "PUT") {
    const catId = parseInt(categoryItemMatch[1], 10);
    const body = await readBody(request);
    const { name, slug, icon, sort_order, status } = body;

    const existing = db.prepare("SELECT * FROM admin_categories WHERE id = ?").get(catId);
    if (!existing) return send(response, 404, { error: "Category not found" });

    db.prepare(`
      UPDATE admin_categories
      SET name = COALESCE(?, name),
          slug = COALESCE(?, slug),
          icon = COALESCE(?, icon),
          sort_order = COALESCE(?, sort_order),
          status = COALESCE(?, status),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name, slug, icon, sort_order, status, catId);

    logAuditAction(currentAdmin, "CATEGORY_UPDATE", "CATEGORY", catId, existing, body, "Category updated", ipAddress);
    return send(response, 200, { success: true, message: "Category updated" });
  }

  if (categoryItemMatch && method === "DELETE") {
    const catId = parseInt(categoryItemMatch[1], 10);
    const existing = db.prepare("SELECT * FROM admin_categories WHERE id = ?").get(catId);
    if (!existing) return send(response, 404, { error: "Category not found" });

    // Check if products exist in category
    const prodCount = db.prepare("SELECT COUNT(*) AS count FROM products WHERE category = ?").get(existing.name).count;
    if (prodCount > 0) {
      // Soft disable
      db.prepare("UPDATE admin_categories SET status = 'disabled' WHERE id = ?").run(catId);
      logAuditAction(currentAdmin, "CATEGORY_DISABLE", "CATEGORY", catId, { status: "active" }, { status: "disabled" }, "Disabled due to existing products", ipAddress);
      return send(response, 200, { success: true, message: `Category disabled because it contains ${prodCount} products.` });
    }

    db.prepare("DELETE FROM admin_categories WHERE id = ?").run(catId);
    logAuditAction(currentAdmin, "CATEGORY_DELETE", "CATEGORY", catId, existing, null, "Category deleted", ipAddress);
    return send(response, 200, { success: true, message: "Category deleted" });
  }

  // 6. INVENTORY MONITOR
  if (path === "/api/admin/inventory" && method === "GET") {
    const search = (url.searchParams.get("search") || "").trim();
    const stockFilter = url.searchParams.get("stock") || "all";
    const shopId = url.searchParams.get("shop_id") || "all";
    const category = url.searchParams.get("category") || "all";

    let whereClauses = [];
    let params = [];

    if (search) {
      whereClauses.push("(p.name LIKE ? OR s.name LIKE ?)");
      const term = `%${search}%`;
      params.push(term, term);
    }
    if (stockFilter === "low") {
      whereClauses.push("p.stock <= 10 AND p.stock > 0");
    } else if (stockFilter === "out_of_stock") {
      whereClauses.push("p.stock = 0");
    }
    if (shopId !== "all") {
      whereClauses.push("p.shop_id = ?");
      params.push(parseInt(shopId, 10));
    }
    if (category !== "all") {
      whereClauses.push("p.category = ?");
      params.push(category);
    }

    const whereSql = whereClauses.length > 0 ? "WHERE " + whereClauses.join(" AND ") : "";

    const inventory = db.prepare(`
      SELECT p.id, p.name, p.price, p.stock, p.category, p.status, p.image_url,
             s.name AS shop_name, s.id AS shop_id,
             (SELECT COUNT(*) FROM order_items oi WHERE oi.product_id = p.id) AS sales_velocity
      FROM products p
      LEFT JOIN shops s ON p.shop_id = s.id
      ${whereSql}
      ORDER BY p.stock ASC, p.id DESC
      LIMIT 100
    `).all(...params);

    return send(response, 200, { inventory });
  }

  // Adjust Inventory Stock
  const inventoryAdjustMatch = path.match(/^\/api\/admin\/inventory\/(\d+)\/adjust$/);
  if (inventoryAdjustMatch && method === "POST") {
    const productId = parseInt(inventoryAdjustMatch[1], 10);
    const body = await readBody(request);
    const { adjustment, reason } = body;

    if (typeof adjustment !== "number") {
      return send(response, 400, { error: "Stock adjustment amount is required" });
    }

    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
    if (!product) return send(response, 404, { error: "Product not found" });

    const newStock = Math.max(0, product.stock + adjustment);
    db.prepare("UPDATE products SET stock = ? WHERE id = ?").run(newStock, productId);

    logAuditAction(
      currentAdmin,
      "INVENTORY_ADJUST",
      "PRODUCT",
      productId,
      { stock: product.stock },
      { stock: newStock, adjustment },
      reason || "Stock manual adjustment by admin",
      ipAddress
    );

    return send(response, 200, {
      success: true,
      message: `Stock updated from ${product.stock} to ${newStock}.`,
      stock: newStock,
    });
  }

  // 7. ORDER MANAGEMENT
  if (path === "/api/admin/orders" && method === "GET") {
    const search = (url.searchParams.get("search") || "").trim();
    const status = url.searchParams.get("status") || "all";
    const paymentStatus = url.searchParams.get("payment_status") || "all";
    const dateFrom = url.searchParams.get("date_from") || "";
    const dateTo = url.searchParams.get("date_to") || "";
    const { page, limit, offset } = parsePagination(url, 20, 100);

    let whereClauses = [];
    let params = [];

    if (search) {
      whereClauses.push("(order_number LIKE ? OR shop_name LIKE ?)");
      const term = `%${search}%`;
      params.push(term, term);
    }
    if (status !== "all") {
      whereClauses.push("order_status = ?");
      params.push(status);
    }
    if (paymentStatus !== "all") {
      whereClauses.push("payment_status = ?");
      params.push(paymentStatus);
    }
    if (dateFrom) {
      whereClauses.push("date(created_at) >= ?");
      params.push(dateFrom);
    }
    if (dateTo) {
      whereClauses.push("date(created_at) <= ?");
      params.push(dateTo);
    }

    const whereSql = whereClauses.length > 0 ? "WHERE " + whereClauses.join(" AND ") : "";

    const total = db.prepare(`SELECT COUNT(*) AS count FROM orders ${whereSql}`).get(...params).count;

    const orders = db.prepare(`
      SELECT o.*,
             (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS items_count
      FROM orders o
      ${whereSql}
      ORDER BY o.id DESC
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    return send(response, 200, {
      orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  }

  // Order Detail
  const orderDetailMatch = path.match(/^\/api\/admin\/orders\/(\d+)$/);
  if (orderDetailMatch && method === "GET") {
    const orderId = parseInt(orderDetailMatch[1], 10);
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
    if (!order) return send(response, 404, { error: "Order not found" });

    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId);
    const payments = db.prepare("SELECT * FROM payments WHERE order_id = ?").all(orderId);
    const delivery = db.prepare("SELECT * FROM deliveries WHERE order_id = ? LIMIT 1").get(orderId) || null;
    const auditLogs = db.prepare("SELECT * FROM admin_audit_logs WHERE target_type = 'ORDER' AND target_id = ?").all(String(orderId));

    let address = null;
    try {
      address = JSON.parse(order.delivery_address_snapshot || "{}");
    } catch {}

    return send(response, 200, {
      order,
      items,
      payments,
      delivery,
      customerAddress: address,
      auditLogs,
    });
  }

  // Order Status Update (Cancel, Refund, Status change)
  const orderStatusMatch = path.match(/^\/api\/admin\/orders\/(\d+)\/status$/);
  if (orderStatusMatch && method === "POST") {
    const orderId = parseInt(orderStatusMatch[1], 10);
    const body = await readBody(request);
    const { status, reason } = body;

    if (!status) return send(response, 400, { error: "Status is required" });
    if (["cancelled", "refunded"].includes(status) && (!reason || !reason.trim())) {
      return send(response, 400, { error: "A reason is required to cancel or refund an order." });
    }

    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
    if (!order) return send(response, 404, { error: "Order not found" });

    db.prepare(`
      UPDATE orders 
      SET order_status = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).run(status, orderId);

    // Sync financial payment status if refunding or completing delivery
    if (status === "refunded") {
      db.prepare("UPDATE orders SET payment_status = 'refunded' WHERE id = ?").run(orderId);
      db.prepare("UPDATE payments SET status = 'refunded' WHERE order_id = ?").run(orderId);
    } else if (status === "delivered") {
      db.prepare("UPDATE orders SET payment_status = 'paid' WHERE id = ? AND payment_status = 'pending'").run(orderId);
    }

    logAuditAction(
      currentAdmin,
      `ORDER_${status.toUpperCase()}`,
      "ORDER",
      orderId,
      { status: order.order_status, payment_status: order.payment_status },
      { status, reason },
      reason,
      ipAddress
    );

    return send(response, 200, {
      success: true,
      message: `Order status updated to ${status}.`,
    });
  }

  // 8. CUSTOMER MANAGEMENT
  if (path === "/api/admin/customers" && method === "GET") {
    const search = (url.searchParams.get("search") || "").trim();
    const statusFilter = (url.searchParams.get("status") || "all").trim();
    const { page, limit, offset } = parsePagination(url, 20, 100);

    const conditions = [];
    const params = [];
    if (search) {
      conditions.push("(name LIKE ? OR mobile LIKE ? OR email LIKE ?)");
      const term = `%${search}%`;
      params.push(term, term, term);
    }
    if (statusFilter && statusFilter !== "all") {
      conditions.push("COALESCE(status, 'active') = ?");
      params.push(statusFilter);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const total = db.prepare(`SELECT COUNT(*) AS count FROM users ${whereClause}`).get(...params).count;

    const customers = db.prepare(`
      SELECT u.id, u.name, u.mobile, u.email, COALESCE(u.status, 'active') AS status, 
             u.wallet_balance, u.internal_notes, u.created_at,
             (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS total_orders,
             COALESCE((SELECT SUM(o.total) FROM orders o WHERE o.user_id = u.id AND o.order_status != 'cancelled'), 0) AS total_spend,
             (SELECT MAX(o.created_at) FROM orders o WHERE o.user_id = u.id) AS last_order_date
      FROM users u
      ${whereClause}
      ORDER BY u.id DESC
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    return send(response, 200, {
      customers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  }

  const customerDetailMatch = path.match(/^\/api\/admin\/customers\/(\d+)$/);
  if (customerDetailMatch && method === "GET") {
    const customerId = parseInt(customerDetailMatch[1], 10);
    const customer = db.prepare(`
      SELECT u.id, u.name, u.mobile, u.email, COALESCE(u.status, 'active') AS status,
             u.wallet_balance, u.internal_notes, u.created_at,
             (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS total_orders,
             COALESCE((SELECT SUM(o.total) FROM orders o WHERE o.user_id = u.id AND o.order_status != 'cancelled'), 0) AS total_spend,
             (SELECT MAX(o.created_at) FROM orders o WHERE o.user_id = u.id) AS last_order_date
      FROM users u
      WHERE u.id = ?
    `).get(customerId);
    if (!customer) return send(response, 404, { error: "Customer not found" });

    customer.avg_order_value = customer.total_orders > 0 ? Math.round(customer.total_spend / customer.total_orders) : 0;

    const addresses = db.prepare("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC").all(customerId);
    const orders = db.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC").all(customerId);

    // Populate order items and payment details for each order
    for (const ord of orders) {
      ord.items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(ord.id);
      ord.payment = db.prepare("SELECT * FROM payments WHERE order_id = ? LIMIT 1").get(ord.id) || null;
    }

    const transactions = db.prepare(`
      SELECT p.*, o.order_number, o.shop_name, o.payment_method AS order_payment_method
      FROM payments p
      JOIN orders o ON p.order_id = o.id
      WHERE o.user_id = ?
      ORDER BY p.id DESC
    `).all(customerId);

    const walletTransactions = db.prepare("SELECT * FROM wallet_transactions WHERE user_id = ? ORDER BY id DESC").all(customerId);

    const supportTickets = db.prepare(`
      SELECT * FROM admin_support_tickets 
      WHERE requester_type = 'customer' AND (requester_id = ? OR requester_contact = ?)
      ORDER BY id DESC
    `).all(customerId, customer.mobile || "");

    const auditLogs = db.prepare(`
      SELECT * FROM admin_audit_logs 
      WHERE target_type = 'CUSTOMER' AND target_id = ? 
      ORDER BY id DESC
    `).all(String(customerId));

    return send(response, 200, {
      customer,
      addresses,
      orders,
      transactions,
      walletTransactions,
      supportTickets,
      auditLogs,
      last_order: orders.length > 0 ? orders[0] : null,
    });
  }

  // Edit Customer Details (Admin)
  const customerEditMatch = path.match(/^\/api\/admin\/customers\/(\d+)(?:\/edit)?$/);
  if (customerEditMatch && (method === "PUT" || method === "POST") && !path.endsWith("/status") && !path.endsWith("/notes") && !path.endsWith("/privacy-request")) {
    const customerId = parseInt(customerEditMatch[1], 10);
    const body = await readBody(request);
    const existingCustomer = db.prepare("SELECT * FROM users WHERE id = ?").get(customerId);
    if (!existingCustomer) return send(response, 404, { success: false, error: "Customer not found" });

    const updated = {
      name: (body.name !== undefined ? body.name : existingCustomer.name || "").trim(),
      mobile: (body.mobile !== undefined ? body.mobile : existingCustomer.mobile || "").trim(),
      email: (body.email !== undefined ? body.email : existingCustomer.email || "").trim(),
      status: body.status || existingCustomer.status || "active",
      wallet_balance: body.wallet_balance !== undefined ? Number(body.wallet_balance) : existingCustomer.wallet_balance,
      internal_notes: body.internal_notes !== undefined ? body.internal_notes : existingCustomer.internal_notes || "",
    };

    db.prepare(`
      UPDATE users SET
        name = ?,
        mobile = ?,
        email = ?,
        status = ?,
        wallet_balance = ?,
        internal_notes = ?
      WHERE id = ?
    `).run(
      updated.name,
      updated.mobile,
      updated.email,
      updated.status,
      updated.wallet_balance,
      updated.internal_notes,
      customerId
    );

    logAuditAction(
      currentAdmin,
      "CUSTOMER_DETAILS_UPDATED",
      "CUSTOMER",
      customerId,
      existingCustomer,
      updated,
      body.audit_reason || "Admin edited customer details",
      ipAddress
    );

    const savedCustomer = db.prepare("SELECT * FROM users WHERE id = ?").get(customerId);
    return send(response, 200, {
      success: true,
      message: `Customer account '${updated.name || `#${customerId}`}' updated successfully`,
      customer: savedCustomer,
    });
  }

  // Customer Status Update (Suspend, Restore, Flag)
  const customerStatusMatch = path.match(/^\/api\/admin\/customers\/(\d+)\/status$/);
  if (customerStatusMatch && method === "POST") {
    const customerId = parseInt(customerStatusMatch[1], 10);
    const body = await readBody(request);
    const { status, reason } = body;

    const validStatuses = ["active", "suspended", "flagged"];
    if (!validStatuses.includes(status)) {
      return send(response, 400, { error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
    }

    if (["suspended", "flagged"].includes(status) && (!reason || !reason.trim())) {
      return send(response, 400, { error: "A clear operational reason is required for suspension or flagging." });
    }

    const existingCustomer = db.prepare("SELECT id, name, mobile, status FROM users WHERE id = ?").get(customerId);
    if (!existingCustomer) return send(response, 404, { error: "Customer not found" });

    db.prepare("UPDATE users SET status = ? WHERE id = ?").run(status, customerId);

    logAuditAction(
      currentAdmin,
      `CUSTOMER_${status.toUpperCase()}`,
      "CUSTOMER",
      customerId,
      { status: existingCustomer.status || "active" },
      { status, reason },
      reason || `Customer status changed to ${status}`,
      ipAddress
    );

    return send(response, 200, {
      success: true,
      message: `Customer account ${existingCustomer.name || `#${customerId}`} status updated to ${status}.`,
      status,
    });
  }

  // Customer Internal Notes Update
  const customerNotesMatch = path.match(/^\/api\/admin\/customers\/(\d+)\/notes$/);
  if (customerNotesMatch && method === "POST") {
    const customerId = parseInt(customerNotesMatch[1], 10);
    const body = await readBody(request);
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";

    const existingCustomer = db.prepare("SELECT id, name, internal_notes FROM users WHERE id = ?").get(customerId);
    if (!existingCustomer) return send(response, 404, { error: "Customer not found" });

    db.prepare("UPDATE users SET internal_notes = ? WHERE id = ?").run(notes, customerId);

    logAuditAction(
      currentAdmin,
      "CUSTOMER_NOTES_UPDATED",
      "CUSTOMER",
      customerId,
      { notes: existingCustomer.internal_notes },
      { notes },
      "Internal administrative note updated",
      ipAddress
    );

    return send(response, 200, {
      success: true,
      message: "Customer internal notes updated.",
      notes,
    });
  }

  // Customer Privacy / Deletion Request
  const customerPrivacyMatch = path.match(/^\/api\/admin\/customers\/(\d+)\/privacy-request$/);
  if (customerPrivacyMatch && method === "POST") {
    const customerId = parseInt(customerPrivacyMatch[1], 10);
    const body = await readBody(request);
    const { action, reason } = body;

    const existingCustomer = db.prepare("SELECT id, name, mobile, email FROM users WHERE id = ?").get(customerId);
    if (!existingCustomer) return send(response, 404, { error: "Customer not found" });

    if (action === "anonymize") {
      const anonPhone = `+9199999${String(customerId).padStart(5, "0")}`;
      db.prepare("UPDATE users SET name = 'Anonymized User', email = NULL, mobile = ?, status = 'suspended' WHERE id = ?")
        .run(anonPhone, customerId);

      logAuditAction(
        currentAdmin,
        "CUSTOMER_ANONYMIZED",
        "CUSTOMER",
        customerId,
        { name: existingCustomer.name, mobile: existingCustomer.mobile },
        { name: "Anonymized User", mobile: anonPhone },
        reason || "Privacy request: data anonymization processed",
        ipAddress
      );

      return send(response, 200, { success: true, message: "Customer identity has been successfully anonymized." });
    }

    return send(response, 400, { error: "Invalid action. Supported: 'anonymize'" });
  }

  // 9. OFFERS & PROMOTIONS
  if (path === "/api/admin/offers" && method === "GET") {
    const offers = db.prepare("SELECT * FROM offers ORDER BY id DESC").all();
    return send(response, 200, { offers });
  }

  if (path === "/api/admin/offers" && method === "POST") {
    const body = await readBody(request);
    const { code, title, description, discount_type, discount_value, min_order, max_discount, start_date, end_date } = body;
    if (!code || !title || discount_value === undefined) {
      return send(response, 400, { error: "Offer code, title, and discount value are required" });
    }

    try {
      const res = db.prepare(`
        INSERT INTO offers (
          code, title, description, discount_type, discount_value,
          min_order, max_discount, start_date, end_date, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `).run(
        code.trim().toUpperCase(),
        title.trim(),
        description || null,
        discount_type || "percentage",
        Number(discount_value),
        Number(min_order || 0),
        max_discount ? Number(max_discount) : null,
        start_date || null,
        end_date || null
      );

      logAuditAction(currentAdmin, "OFFER_CREATE", "OFFER", res.lastInsertRowid, null, body, "New promotion created", ipAddress);

      return send(response, 201, { success: true, message: "Offer created successfully", id: Number(res.lastInsertRowid) });
    } catch (err) {
      return send(response, 400, { error: `Failed to create offer: ${err.message}` });
    }
  }

  const offerItemMatch = path.match(/^\/api\/admin\/offers\/(\d+)$/);
  if (offerItemMatch && method === "PUT") {
    const offerId = parseInt(offerItemMatch[1], 10);
    const body = await readBody(request);
    const existing = db.prepare("SELECT * FROM offers WHERE id = ?").get(offerId);
    if (!existing) return send(response, 404, { error: "Offer not found" });

    db.prepare(`
      UPDATE offers
      SET code = COALESCE(?, code),
          title = COALESCE(?, title),
          description = COALESCE(?, description),
          discount_type = COALESCE(?, discount_type),
          discount_value = COALESCE(?, discount_value),
          min_order = COALESCE(?, min_order),
          max_discount = COALESCE(?, max_discount),
          is_active = COALESCE(?, is_active)
      WHERE id = ?
    `).run(
      body.code?.toUpperCase(),
      body.title,
      body.description,
      body.discount_type,
      body.discount_value,
      body.min_order,
      body.max_discount,
      body.is_active,
      offerId
    );

    logAuditAction(currentAdmin, "OFFER_UPDATE", "OFFER", offerId, existing, body, "Offer details updated", ipAddress);
    return send(response, 200, { success: true, message: "Offer updated" });
  }

  if (offerItemMatch && method === "DELETE") {
    const offerId = parseInt(offerItemMatch[1], 10);
    db.prepare("DELETE FROM offers WHERE id = ?").run(offerId);
    logAuditAction(currentAdmin, "OFFER_DELETE", "OFFER", offerId, null, null, "Offer deleted", ipAddress);
    return send(response, 200, { success: true, message: "Offer deleted" });
  }

  // 10. REVIEWS & RATINGS
  if (path === "/api/admin/reviews" && method === "GET") {
    const reviews = db.prepare(`
      SELECT r.*, s.name AS store_name, p.name AS product_name
      FROM reviews r
      LEFT JOIN shops s ON r.shop_id = s.id
      LEFT JOIN products p ON r.product_id = p.id
      ORDER BY r.id DESC
    `).all();
    return send(response, 200, { reviews });
  }

  const reviewModerateMatch = path.match(/^\/api\/admin\/reviews\/(\d+)\/moderate$/);
  if (reviewModerateMatch && method === "POST") {
    const reviewId = parseInt(reviewModerateMatch[1], 10);
    const body = await readBody(request);
    const { status, reason } = body;

    const validStatuses = ["approved", "flagged", "hidden"];
    if (!validStatuses.includes(status)) {
      return send(response, 400, { error: `Invalid status: ${validStatuses.join(", ")}` });
    }

    const review = db.prepare("SELECT * FROM reviews WHERE id = ?").get(reviewId);
    if (!review) return send(response, 404, { error: "Review not found" });

    db.prepare("UPDATE reviews SET status = ? WHERE id = ?").run(status, reviewId);
    logAuditAction(currentAdmin, `REVIEW_${status.toUpperCase()}`, "REVIEW", reviewId, { status: review.status }, { status }, reason, ipAddress);

    return send(response, 200, { success: true, message: `Review status updated to ${status}.` });
  }

  // 11. FINANCE: PAYMENTS & PAYOUTS
  if (path === "/api/admin/payments" && method === "GET") {
    const search = (url.searchParams.get("search") || "").trim();
    const status = (url.searchParams.get("status") || "all").trim();
    const { page, limit, offset } = parsePagination(url, 20, 100);

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push("(p.transaction_id LIKE ? OR o.order_number LIKE ? OR o.shop_name LIKE ?)");
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (status !== "all") {
      conditions.push("p.status = ?");
      params.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const total = db.prepare(`
      SELECT COUNT(p.id) as count
      FROM payments p
      LEFT JOIN orders o ON p.order_id = o.id
      ${whereClause}
    `).get(...params)?.count || 0;

    const payments = db.prepare(`
      SELECT p.*, o.order_number, o.shop_name, o.payment_method, o.order_status,
             o.items_total, o.platform_fee, o.total AS order_total
      FROM payments p
      LEFT JOIN orders o ON p.order_id = o.id
      ${whereClause}
      ORDER BY p.id DESC
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    return send(response, 200, { payments, total, page, limit });
  }

  // Payment Refund Endpoint
  const paymentRefundMatch = path.match(/^\/api\/admin\/payments\/(\d+)\/refund$/);
  if (paymentRefundMatch && method === "POST") {
    const paymentId = parseInt(paymentRefundMatch[1], 10);
    const body = await readBody(request);
    const { reason } = body;

    if (!reason || !reason.trim()) {
      return send(response, 400, { error: "A clear operational reason is required to process a refund." });
    }

    const payment = db.prepare("SELECT * FROM payments WHERE id = ?").get(paymentId);
    if (!payment) return send(response, 404, { error: "Payment record not found." });

    if (payment.status === "refunded") {
      return send(response, 400, { error: "Payment has already been refunded." });
    }

    // Mark payment and order as refunded
    db.prepare("UPDATE payments SET status = 'refunded' WHERE id = ?").run(paymentId);
    if (payment.order_id) {
      db.prepare("UPDATE orders SET order_status = 'refunded', payment_status = 'refunded', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(payment.order_id);
    }

    logAuditAction(
      currentAdmin,
      "PAYMENT_REFUNDED",
      "PAYMENT",
      paymentId,
      { status: payment.status, amount: payment.amount, order_id: payment.order_id },
      { status: "refunded", reason },
      reason,
      ipAddress
    );

    return send(response, 200, {
      success: true,
      message: `Payment of ₹${payment.amount} refunded successfully. Order and accounting records updated.`,
    });
  }

  if (path === "/api/admin/payouts" && method === "GET") {
    // Generate calculated payouts for each active seller
    const sellers = db.prepare("SELECT * FROM sellers WHERE status = 'approved'").all();
    const payouts = sellers.map((seller) => {
      const stats = db.prepare(`
        SELECT COUNT(id) AS orders_count,
               COALESCE(SUM(total), 0) AS gross_sales,
               COALESCE(SUM(platform_fee), 0) AS platform_fees
        FROM orders
        WHERE shop_name = ? AND order_status != 'cancelled'
      `).get(seller.store_name);

      const gross = stats.gross_sales;
      const commission = Math.round(gross * 0.05); // 5% platform commission
      const net = Math.max(0, gross - commission);

      return {
        sellerId: seller.id,
        storeName: seller.store_name,
        sellerName: seller.full_name,
        bankName: seller.bank_name || "State Bank of India",
        accountNumber: seller.account_number || "••••••••" + (seller.id * 1234).toString().slice(-4),
        ifscCode: seller.ifsc_code || "SBIN0001234",
        upiId: seller.upi_id || `${seller.store_name.toLowerCase().replace(/\s+/g, "")}@upi`,
        grossSales: gross,
        commission,
        netPayout: net,
        ordersCount: stats.orders_count,
        status: gross > 0 ? "pending" : "settled",
        lastSettlementDate: seller.updated_at,
      };
    });

    return send(response, 200, { payouts });
  }

  const payoutProcessMatch = path.match(/^\/api\/admin\/payouts\/(\d+)\/process$/);
  if (payoutProcessMatch && method === "POST") {
    const sellerId = parseInt(payoutProcessMatch[1], 10);
    const body = await readBody(request);
    const { amount, transaction_ref, reason } = body;

    const seller = db.prepare("SELECT * FROM sellers WHERE id = ?").get(sellerId);
    if (!seller) return send(response, 404, { error: "Seller not found" });

    logAuditAction(
      currentAdmin,
      "PAYOUT_PROCESSED",
      "PAYOUT",
      sellerId,
      null,
      { amount, transaction_ref },
      reason || "Seller payout processed",
      ipAddress
    );

    return send(response, 200, {
      success: true,
      message: `Payout of ₹${amount} for ${seller.store_name} marked as processed.`,
    });
  }

  // 12. ANALYTICS & REPORTS
  if (path === "/api/admin/analytics" && method === "GET") {
    const range = url.searchParams.get("range") || "30d";
    let days = 30;
    if (range === "7d") days = 7;
    if (range === "90d") days = 90;

    const dailyMetrics = db.prepare(`
      SELECT 
        date(created_at) AS date_str,
        COUNT(id) AS orders_count,
        COALESCE(SUM(total), 0) AS sales_total,
        COALESCE(AVG(total), 0) AS avg_order_value
      FROM orders
      WHERE created_at >= datetime('now', '-' || ? || ' days')
      GROUP BY date(created_at)
      ORDER BY date(created_at) ASC
    `).all(days);

    const categoryDistribution = db.prepare(`
      SELECT p.category, COUNT(p.id) AS product_count, COALESCE(SUM(p.stock), 0) AS total_stock
      FROM products p
      GROUP BY p.category
      ORDER BY product_count DESC
    `).all();

    return send(response, 200, {
      dailyMetrics,
      categoryDistribution,
    });
  }

  if (path === "/api/admin/reports" && method === "GET") {
    const type = url.searchParams.get("type") || "sales";
    const format = url.searchParams.get("format") || "json";

    let rows = [];
    if (type === "sales" || type === "orders") {
      rows = db.prepare(`
        SELECT order_number, shop_name, items_total, delivery_fee, platform_fee, total, payment_method, payment_status, order_status, created_at
        FROM orders
        ORDER BY id DESC
      `).all();
    } else if (type === "sellers") {
      rows = db.prepare(`
        SELECT store_name, full_name, mobile, email, category, status, address, city, state, created_at
        FROM sellers
        ORDER BY id DESC
      `).all();
    } else if (type === "inventory" || type === "products") {
      rows = db.prepare(`
        SELECT p.name AS product_name, s.name AS shop_name, p.category, p.price, p.stock, p.status
        FROM products p
        LEFT JOIN shops s ON p.shop_id = s.id
        ORDER BY p.id DESC
      `).all();
    }

    if (format === "csv") {
      if (rows.length === 0) {
        response.writeHead(200, {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="report_${type}.csv"`,
          "Access-Control-Allow-Origin": "*",
        });
        return response.end("No data found");
      }
      const headers = Object.keys(rows[0]).join(",");
      const lines = rows.map((r) => Object.values(r).map((v) => `"${String(v || "").replace(/"/g, '""')}"`).join(","));
      const csv = [headers, ...lines].join("\n");

      response.writeHead(200, {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="report_${type}.csv"`,
        "Access-Control-Allow-Origin": "*",
      });
      return response.end(csv);
    }

    return send(response, 200, { rows, count: rows.length });
  }

  // 13. SUPPORT TICKETS
  if (path === "/api/admin/support" && method === "GET") {
    const tickets = db.prepare("SELECT * FROM admin_support_tickets ORDER BY id DESC").all();
    return send(response, 200, { tickets });
  }

  const supportTicketMatch = path.match(/^\/api\/admin\/support\/(\d+)\/status$/);
  if (supportTicketMatch && method === "POST") {
    const ticketId = parseInt(supportTicketMatch[1], 10);
    const body = await readBody(request);
    const { status, assigned_to, internal_notes } = body;

    const ticket = db.prepare("SELECT * FROM admin_support_tickets WHERE id = ?").get(ticketId);
    if (!ticket) return send(response, 404, { error: "Ticket not found" });

    db.prepare(`
      UPDATE admin_support_tickets 
      SET status = COALESCE(?, status),
          assigned_to = COALESCE(?, assigned_to),
          internal_notes = COALESCE(?, internal_notes),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, assigned_to, internal_notes, ticketId);

    logAuditAction(currentAdmin, "TICKET_UPDATE", "SUPPORT_TICKET", ticketId, ticket, body, "Ticket updated", ipAddress);

    return send(response, 200, { success: true, message: "Support ticket updated" });
  }

  // 14. NOTIFICATIONS
  if (path === "/api/admin/notifications" && method === "GET") {
    const notifications = db.prepare("SELECT * FROM admin_notifications ORDER BY id DESC LIMIT 50").all();
    const unreadCount = db.prepare("SELECT COUNT(*) AS count FROM admin_notifications WHERE is_read = 0").get().count;
    return send(response, 200, { notifications, unreadCount });
  }

  if (path === "/api/admin/notifications/mark-read" && method === "POST") {
    const body = await readBody(request);
    if (body.id) {
      db.prepare("UPDATE admin_notifications SET is_read = 1 WHERE id = ?").run(body.id);
    } else {
      db.prepare("UPDATE admin_notifications SET is_read = 1").run();
    }
    return send(response, 200, { success: true });
  }

  if (path === "/api/admin/notifications/broadcast" && method === "POST") {
    const body = await readBody(request);
    const { title, message, type = "announcement", target_audience = "all", link = "/" } = body;

    if (!title || !message) {
      return send(response, 400, { error: "Title and message are required." });
    }

    db.prepare(`
      INSERT INTO admin_notifications (type, title, message, link)
      VALUES (?, ?, ?, ?)
    `).run(type, `[Broadcast - ${target_audience.toUpperCase()}]: ${title}`, message, link);

    logAuditAction(
      currentAdmin,
      "NOTIFICATION_BROADCAST",
      "NOTIFICATION",
      null,
      null,
      { title, message, type, target_audience, link },
      `Broadcast dispatched to ${target_audience}`,
      ipAddress
    );

    return send(response, 200, {
      success: true,
      message: `Announcement broadcast successfully queued for audience: ${target_audience}.`,
    });
  }

  // 15. ADMIN USER MANAGEMENT & RBAC
  if (path === "/api/admin/users" && method === "GET") {
    const users = db.prepare("SELECT id, username, email, name, role, status, last_login_at, created_at FROM admin_users ORDER BY id ASC").all();
    return send(response, 200, { users });
  }

  if (path === "/api/admin/users" && method === "POST") {
    const isSuperAdmin = (currentAdmin.role || "").toUpperCase() === "SUPER_ADMIN" || (currentAdmin.role || "").toLowerCase() === "superadmin";
    if (!isSuperAdmin) {
      return send(response, 403, { success: false, error: "Access denied. Only Super Administrators can create administrative accounts." });
    }

    const body = await readBody(request);
    const { username, email, password, name, role } = body;

    if (!username || !email || !password || !name) {
      return send(response, 400, { error: "All fields are required to create an admin user." });
    }

    const roleCheck = role ? db.prepare("SELECT slug FROM admin_roles WHERE slug = ?").get(role) : null;
    const assignedRole = roleCheck ? roleCheck.slug : "OPERATIONS_ADMIN";

    try {
      const passwordHash = bcrypt.hashSync(password, 10);
      const res = db.prepare(`
        INSERT INTO admin_users (username, email, password_hash, name, role, status)
        VALUES (?, ?, ?, ?, ?, 'active')
      `).run(username.trim(), email.trim().toLowerCase(), passwordHash, name.trim(), assignedRole);

      logAuditAction(currentAdmin, "ADMIN_USER_CREATE", "ADMIN_USER", res.lastInsertRowid, null, { username, email, role: assignedRole }, "Internal admin user created", ipAddress);

      return send(response, 201, { success: true, message: "Admin user created successfully", id: Number(res.lastInsertRowid) });
    } catch (err) {
      return send(response, 400, { error: `Failed to create admin user: ${err.message}` });
    }
  }

  const adminUserItemMatch = path.match(/^\/api\/admin\/users\/(\d+)$/);
  if (adminUserItemMatch && method === "PUT") {
    const isSuperAdmin = (currentAdmin.role || "").toUpperCase() === "SUPER_ADMIN" || (currentAdmin.role || "").toLowerCase() === "superadmin";
    if (!isSuperAdmin) {
      return send(response, 403, { success: false, error: "Access denied. Only Super Administrators can modify admin accounts or roles." });
    }

    const userId = parseInt(adminUserItemMatch[1], 10);
    const body = await readBody(request);
    const { name, role, status } = body;

    const existing = db.prepare("SELECT * FROM admin_users WHERE id = ?").get(userId);
    if (!existing) return send(response, 404, { error: "Admin user not found" });

    // Protect Super Admin from accidental lockout if they are the only super admin
    if (existing.username === "admin" && status && status !== "active") {
      return send(response, 400, { error: "The primary Super Admin account cannot be disabled." });
    }

    const roleCheck = role ? db.prepare("SELECT slug FROM admin_roles WHERE slug = ?").get(role) : null;
    const safeRole = roleCheck ? roleCheck.slug : null;
    const ALLOWED_STATUSES = new Set(["active", "inactive", "suspended"]);
    const safeStatus = status && ALLOWED_STATUSES.has(status) ? status : null;

    db.prepare(`
      UPDATE admin_users
      SET name = COALESCE(?, name),
          role = COALESCE(?, role),
          status = COALESCE(?, status),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name || null, safeRole, safeStatus, userId);

    logAuditAction(currentAdmin, "ADMIN_USER_UPDATE", "ADMIN_USER", userId, existing, body, "Admin profile or role updated", ipAddress);
    return send(response, 200, { success: true, message: "Admin user updated" });
  }

  // 16. ROLES & PERMISSIONS
  if (path === "/api/admin/roles" && method === "GET") {
    const roles = db.prepare("SELECT * FROM admin_roles ORDER BY id ASC").all().map((r) => ({
      ...r,
      permissions: JSON.parse(r.permissions_json || "[]"),
    }));
    return send(response, 200, { roles });
  }

  if (path === "/api/admin/roles" && method === "POST") {
    const body = await readBody(request);
    const { name, slug, description, permissions } = body;
    if (!name || !slug) return send(response, 400, { error: "Name and slug are required" });

    const normalizedSlug = slug.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_");
    const existing = db.prepare("SELECT * FROM admin_roles WHERE slug = ?").get(normalizedSlug);
    if (existing) return send(response, 400, { error: "A role with this slug already exists" });

    const info = db.prepare(`
      INSERT INTO admin_roles (name, slug, description, permissions_json, is_system)
      VALUES (?, ?, ?, ?, 0)
    `).run(name.trim(), normalizedSlug, description || "", JSON.stringify(permissions || []));

    logAuditAction(currentAdmin, "ROLE_CREATED", "ROLE", normalizedSlug, null, body, `Custom role ${name} created`, ipAddress);
    return send(response, 201, {
      success: true,
      role: {
        id: Number(info.lastInsertRowid),
        name: name.trim(),
        slug: normalizedSlug,
        description: description || "",
        permissions: permissions || [],
        is_system: 0,
      },
    });
  }

  const roleItemMatch = path.match(/^\/api\/admin\/roles\/([a-zA-Z0-9_]+)$/);
  if (roleItemMatch && method === "PUT") {
    const slug = roleItemMatch[1];
    const body = await readBody(request);
    const { name, permissions, description } = body;

    const existing = db.prepare("SELECT * FROM admin_roles WHERE slug = ?").get(slug);
    if (!existing) return send(response, 404, { error: "Role not found" });

    db.prepare(`
      UPDATE admin_roles
      SET name = COALESCE(?, name),
          permissions_json = COALESCE(?, permissions_json),
          description = COALESCE(?, description)
      WHERE slug = ?
    `).run(name ? name.trim() : null, permissions ? JSON.stringify(permissions) : null, description, slug);

    logAuditAction(currentAdmin, "ROLE_PERMISSIONS_UPDATE", "ROLE", slug, existing, body, "Role permissions matrix updated", ipAddress);
    return send(response, 200, { success: true, message: "Role updated" });
  }

  if (roleItemMatch && method === "DELETE") {
    const slug = roleItemMatch[1];
    const existing = db.prepare("SELECT * FROM admin_roles WHERE slug = ?").get(slug);
    if (!existing) return send(response, 404, { error: "Role not found" });
    if (existing.is_system) return send(response, 400, { error: "System roles cannot be deleted." });

    db.prepare("DELETE FROM admin_roles WHERE slug = ?").run(slug);
    logAuditAction(currentAdmin, "ROLE_DELETED", "ROLE", slug, existing, null, `Custom role ${slug} deleted`, ipAddress);
    return send(response, 200, { success: true, message: "Role deleted" });
  }

  // 17. AUDIT LOGS
  if (path === "/api/admin/audit-logs" && method === "GET") {
    const action = url.searchParams.get("action") || "";
    const targetType = url.searchParams.get("target_type") || "";
    const { page, limit, offset } = parsePagination(url, 20, 100);

    let whereClauses = [];
    let params = [];

    if (action) {
      whereClauses.push("action LIKE ?");
      params.push(`%${action}%`);
    }
    if (targetType) {
      whereClauses.push("target_type = ?");
      params.push(targetType);
    }

    const whereSql = whereClauses.length > 0 ? "WHERE " + whereClauses.join(" AND ") : "";

    const total = db.prepare(`SELECT COUNT(*) AS count FROM admin_audit_logs ${whereSql}`).get(...params).count;
    const logs = db.prepare(`SELECT * FROM admin_audit_logs ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);

    return send(response, 200, {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  }

  // 18. PLATFORM SETTINGS
  if (path === "/api/admin/settings" && method === "GET") {
    const settings = db.prepare("SELECT * FROM platform_settings ORDER BY group_name ASC, key ASC").all();
    return send(response, 200, { settings });
  }

  if (path === "/api/admin/settings" && method === "POST") {
    const body = await readBody(request);

    // Support batch update: { settings: { support_phone: "...", support_email: "..." } }
    if (body.settings && typeof body.settings === "object") {
      const upsertStmt = db.prepare(`
        INSERT INTO platform_settings (key, value, group_name, updated_at, updated_by)
        VALUES (?, ?, COALESCE((SELECT group_name FROM platform_settings WHERE key = ?), 'general'), CURRENT_TIMESTAMP, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP, updated_by = excluded.updated_by
      `);

      for (const [k, v] of Object.entries(body.settings)) {
        if (k && v !== undefined && v !== null) {
          upsertStmt.run(k, String(v), k, currentAdmin.name);
        }
      }

      logAuditAction(currentAdmin, "BATCH_SETTINGS_UPDATE", "SETTING", "ALL", null, body.settings, "Platform settings batch updated", ipAddress);
      const allSettings = db.prepare("SELECT * FROM platform_settings ORDER BY group_name ASC, key ASC").all();
      return send(response, 200, { success: true, message: "All platform settings saved successfully", settings: allSettings });
    }

    const { key, value, group_name } = body;
    if (!key) return send(response, 400, { error: "Setting key is required" });

    db.prepare(`
      INSERT INTO platform_settings (key, value, group_name, updated_at, updated_by)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, group_name = COALESCE(excluded.group_name, platform_settings.group_name), updated_at = CURRENT_TIMESTAMP, updated_by = excluded.updated_by
    `).run(key, String(value), group_name || "general", currentAdmin.name);

    logAuditAction(currentAdmin, "SETTING_UPDATE", "SETTING", key, null, { value }, "Platform setting modified", ipAddress);
    return send(response, 200, { success: true, message: `Setting '${key}' saved successfully` });
  }

  // 18C. GOOGLE SEARCH CONSOLE & TECHNICAL SEO ROUTES
  if (path.startsWith("/api/admin/seo")) {
    if (currentAdmin.role !== "SUPER_ADMIN" && !currentAdmin.permissions?.includes("settings.edit")) {
      return send(response, 403, {
        success: false,
        error: "Forbidden. Access to Google Search Console and SEO management requires SUPER_ADMIN role.",
      });
    }
  }

  if (path === "/api/admin/seo/status" && method === "GET") {
    const creds = getGSCCredentials();
    const siteUrl = process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL || "https://mohallashop.in/";
    const serviceAccount = "mohallashop-seo@mohallashop.iam.gserviceaccount.com";
    return send(response, 200, {
      configured: Boolean(creds && creds.clientEmail && creds.privateKey),
      serviceAccount: creds?.clientEmail || serviceAccount,
      credentialSource: creds?.source || "unconfigured",
      propertyUrl: siteUrl,
      expectedServiceAccount: serviceAccount,
      supportedOperations: [
        "connection_test",
        "property_verification",
        "sitemaps_list",
        "sitemap_submit",
        "search_analytics",
        "url_inspection",
        "sitemap_rebuild",
      ],
      setupInstructions: creds ? null : [
        "1. In Google Search Console (https://search.google.com/search-console), open property 'https://mohallashop.in/'.",
        `2. Go to Settings > Users and permissions > Add user: '${serviceAccount}' with Permission 'Owner' or 'Full'.`,
        "3. In Google Cloud Console, download the JSON key for this service account.",
        "4. Set GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL and GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY in your server environment variables.",
      ],
    });
  }

  if (path === "/api/admin/seo/test-connection" && method === "POST") {
    const result = await testGSCConnection();
    logAuditAction(currentAdmin, "GSC_CONNECTION_TEST", "SEO", "gsc_auth", null, null, `Result: ${result.success ? "SUCCESS" : "FAILED"}`, ipAddress);
    return send(response, result.success ? 200 : (result.code === "CREDENTIALS_MISSING" ? 200 : 502), result);
  }

  if (path === "/api/admin/seo/verify-property" && method === "POST") {
    const body = await readBody(request);
    const siteUrl = body.siteUrl || process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL || "https://mohallashop.in/";
    const result = await verifyPropertyAccess(siteUrl);
    return send(response, result.success ? 200 : 400, result);
  }

  if (path === "/api/admin/seo/sitemaps" && method === "GET") {
    const siteUrl = url.searchParams.get("siteUrl") || process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL || "https://mohallashop.in/";
    const result = await listGscSitemaps(siteUrl);
    return send(response, result.success ? 200 : 400, result);
  }

  if (path === "/api/admin/seo/sitemaps/submit" && method === "POST") {
    const body = await readBody(request);
    const feedpath = body.feedpath || "https://mohallashop.in/sitemap.xml";
    const siteUrl = body.siteUrl || process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL || "https://mohallashop.in/";
    const result = await submitGscSitemap(feedpath, siteUrl);
    logAuditAction(currentAdmin, "GSC_SITEMAP_SUBMIT", "SEO", feedpath, null, { siteUrl }, `Submitted sitemap ${feedpath}`, ipAddress);
    return send(response, result.success ? 200 : 400, result);
  }

  if (path === "/api/admin/seo/search-analytics" && method === "POST") {
    const body = await readBody(request);
    const result = await querySearchAnalytics({
      targetSiteUrl: body.siteUrl,
      startDate: body.startDate,
      endDate: body.endDate,
      dimensions: body.dimensions || ["query"],
      rowLimit: Number(body.rowLimit) || 25,
    });
    return send(response, result.success ? 200 : 400, result);
  }

  if (path === "/api/admin/seo/inspect-url" && method === "POST") {
    const body = await readBody(request);
    const { inspectionUrl, siteUrl } = body;
    if (!inspectionUrl) return send(response, 400, { error: "inspectionUrl is required" });
    const result = await inspectUrlWithGsc(inspectionUrl, siteUrl);
    logAuditAction(currentAdmin, "GSC_URL_INSPECT", "SEO", inspectionUrl, null, null, `Inspected URL ${inspectionUrl}`, ipAddress);
    return send(response, result.success ? 200 : 400, result);
  }

  if (path === "/api/admin/seo/rebuild-sitemap" && method === "POST") {
    try {
      const result = await generateAllSitemapsAndRobots();
      logAuditAction(currentAdmin, "SITEMAP_REGENERATED", "SEO", "sitemap.xml", null, { count: result.sitemapData.count }, "Regenerated sitemaps and robots.txt", ipAddress);
      return send(response, 200, {
        success: true,
        message: "Sitemaps and robots.txt successfully regenerated.",
        stats: {
          totalUrls: result.sitemapData.count,
          coreRoutes: result.sitemapData.coreRoutesCount,
          categoryRoutes: result.sitemapData.categoriesCount,
          realShops: result.sitemapData.realShopsCount,
        },
      });
    } catch (err) {
      return send(response, 500, {
        success: false,
        error: "Failed to regenerate sitemaps: " + (err.message || "Unknown error"),
      });
    }
  }

  // 18B. DELIVERY, SERVICE AREAS & LOGISTICS
  if (path === "/api/admin/delivery/zones" && method === "GET") {
    const zones = db.prepare("SELECT * FROM delivery_zones ORDER BY pincode ASC, name ASC").all();
    return send(response, 200, { zones });
  }

  if (path === "/api/admin/delivery/zones" && method === "POST") {
    const body = await readBody(request);
    const { name, pincode, area, city, state, delivery_fee, min_order, estimated_time, is_active } = body;

    if (!name || !pincode || !area) {
      return send(response, 400, { error: "Name, pincode, and area are required." });
    }

    const res = db.prepare(`
      INSERT INTO delivery_zones (name, pincode, area, city, state, delivery_fee, min_order, estimated_time, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      name.trim(),
      pincode.trim(),
      area.trim(),
      (city || "Morena").trim(),
      (state || "Madhya Pradesh").trim(),
      Number(delivery_fee) || 20,
      Number(min_order) || 99,
      (estimated_time || "15-30 mins").trim(),
      is_active !== undefined ? (is_active ? 1 : 0) : 1
    );

    logAuditAction(
      currentAdmin,
      "DELIVERY_ZONE_CREATED",
      "DELIVERY_ZONE",
      res.lastInsertRowid,
      null,
      body,
      `Delivery zone ${name} created`,
      ipAddress
    );

    return send(response, 201, { success: true, id: Number(res.lastInsertRowid), message: "Delivery zone created" });
  }

  const zoneItemMatch = path.match(/^\/api\/admin\/delivery\/zones\/(\d+)$/);
  if (zoneItemMatch && method === "PUT") {
    const zoneId = parseInt(zoneItemMatch[1], 10);
    const body = await readBody(request);
    const { name, pincode, area, city, state, delivery_fee, min_order, estimated_time, is_active } = body;

    const existing = db.prepare("SELECT * FROM delivery_zones WHERE id = ?").get(zoneId);
    if (!existing) return send(response, 404, { error: "Delivery zone not found" });

    db.prepare(`
      UPDATE delivery_zones
      SET name = COALESCE(?, name),
          pincode = COALESCE(?, pincode),
          area = COALESCE(?, area),
          city = COALESCE(?, city),
          state = COALESCE(?, state),
          delivery_fee = COALESCE(?, delivery_fee),
          min_order = COALESCE(?, min_order),
          estimated_time = COALESCE(?, estimated_time),
          is_active = COALESCE(?, is_active),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name?.trim() || null,
      pincode?.trim() || null,
      area?.trim() || null,
      city?.trim() || null,
      state?.trim() || null,
      delivery_fee !== undefined ? Number(delivery_fee) : null,
      min_order !== undefined ? Number(min_order) : null,
      estimated_time?.trim() || null,
      is_active !== undefined ? (is_active ? 1 : 0) : null,
      zoneId
    );

    logAuditAction(currentAdmin, "DELIVERY_ZONE_UPDATED", "DELIVERY_ZONE", zoneId, existing, body, "Zone updated", ipAddress);
    return send(response, 200, { success: true, message: "Delivery zone updated" });
  }

  if (zoneItemMatch && method === "DELETE") {
    const zoneId = parseInt(zoneItemMatch[1], 10);
    const existing = db.prepare("SELECT * FROM delivery_zones WHERE id = ?").get(zoneId);
    if (!existing) return send(response, 404, { error: "Delivery zone not found" });

    db.prepare("DELETE FROM delivery_zones WHERE id = ?").run(zoneId);
    logAuditAction(currentAdmin, "DELIVERY_ZONE_DELETED", "DELIVERY_ZONE", zoneId, existing, null, "Zone deleted", ipAddress);
    return send(response, 200, { success: true, message: "Delivery zone removed" });
  }

  // ─── DELIVERY PARTNERS / RIDERS FLEET ──────────────────────────────────
  if ((path === "/api/admin/riders" || path === "/api/admin/delivery/partners") && method === "GET") {
    const kycFilter = url.searchParams.get("kyc_status");
    const statusFilter = url.searchParams.get("status");
    const onlineFilter = url.searchParams.get("online");
    const search = (url.searchParams.get("search") || "").trim();

    let query = "SELECT * FROM delivery_partners WHERE 1=1";
    const params = [];

    if (kycFilter) {
      query += " AND kyc_status = ?";
      params.push(kycFilter);
    }
    if (statusFilter) {
      query += " AND status = ?";
      params.push(statusFilter);
    }
    if (onlineFilter !== null && onlineFilter !== undefined && onlineFilter !== "") {
      query += " AND is_online = ?";
      params.push(onlineFilter === "true" || onlineFilter === "1" ? 1 : 0);
    }
    if (search) {
      query += " AND (name LIKE ? OR phone LIKE ? OR vehicle_number LIKE ?)";
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += " ORDER BY id DESC";
    const partners = db.prepare(query).all(...params);

    // Attach document counts
    const enriched = partners.map((p) => {
      const docCount = db.prepare("SELECT COUNT(*) as c FROM rider_documents WHERE rider_id = ?").get(p.id)?.c || 0;
      return {
        ...p,
        is_online: Boolean(p.is_online),
        document_count: docCount,
      };
    });

    return send(response, 200, { success: true, riders: enriched, partners: enriched });
  }

  // Delivery Partner Single Profile & KYC Review Details
  const riderDetailMatch = path.match(/^\/api\/admin\/riders\/(\d+)$/);
  if (riderDetailMatch && method === "GET") {
    const riderId = parseInt(riderDetailMatch[1], 10);
    const rider = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
    if (!rider) return send(response, 404, { success: false, error: "Rider not found." });

    const documents = db.prepare("SELECT * FROM rider_documents WHERE rider_id = ? ORDER BY id DESC").all(riderId);
    const recentDeliveries = db.prepare(`
      SELECT da.*, o.order_number, o.total, o.shop_name, o.delivery_address_snapshot AS delivery_address
      FROM delivery_assignments da
      JOIN orders o ON o.id = da.order_id
      WHERE da.rider_id = ?
      ORDER BY da.id DESC LIMIT 10
    `).all(riderId);

    const auditLogs = db.prepare("SELECT * FROM rider_audit_logs WHERE rider_id = ? ORDER BY id DESC LIMIT 20").all(riderId);

    return send(response, 200, {
      success: true,
      rider: {
        ...rider,
        is_online: Boolean(rider.is_online),
      },
      documents,
      recentDeliveries,
      auditLogs,
    });
  }

  // Edit Delivery Partner / Rider Details (Admin)
  const riderEditMatch = path.match(/^\/api\/admin\/(?:riders|delivery\/partners)\/(\d+)(?:\/edit)?$/);
  if (riderEditMatch && (method === "PUT" || method === "POST") && !path.endsWith("/kyc") && !path.endsWith("/status")) {
    const riderId = parseInt(riderEditMatch[1], 10);
    const body = await readBody(request);
    const existing = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
    if (!existing) return send(response, 404, { success: false, error: "Rider / Delivery partner not found" });

    const updated = {
      name: (body.name !== undefined ? body.name : existing.name || "").trim(),
      phone: (body.phone !== undefined ? body.phone : existing.phone || "").trim(),
      email: (body.email !== undefined ? body.email : existing.email || "").trim(),
      vehicle_type: (body.vehicle_type || existing.vehicle_type || "bike").toLowerCase(),
      vehicle_number: (body.vehicle_number !== undefined ? body.vehicle_number : existing.vehicle_number || "").trim().toUpperCase(),
      city: (body.city !== undefined ? body.city : existing.city || "Morena").trim(),
      service_pincode: (body.service_pincode !== undefined ? body.service_pincode : existing.service_pincode || "476001").trim(),
      status: body.status || existing.status || "active",
      kyc_status: body.kyc_status || existing.kyc_status || "pending",
      is_online: body.is_online !== undefined ? (body.is_online ? 1 : 0) : existing.is_online,
      wallet_balance: body.wallet_balance !== undefined ? Number(body.wallet_balance) : existing.wallet_balance,
    };

    db.prepare(`
      UPDATE delivery_partners SET
        name = ?,
        phone = ?,
        email = ?,
        vehicle_type = ?,
        vehicle_number = ?,
        city = ?,
        service_pincode = ?,
        status = ?,
        kyc_status = ?,
        is_online = ?,
        wallet_balance = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      updated.name,
      updated.phone,
      updated.email,
      updated.vehicle_type,
      updated.vehicle_number,
      updated.city,
      updated.service_pincode,
      updated.status,
      updated.kyc_status,
      updated.is_online,
      updated.wallet_balance,
      riderId
    );

    logAuditAction(
      currentAdmin,
      "RIDER_DETAILS_UPDATED",
      "RIDER",
      riderId,
      existing,
      updated,
      body.audit_reason || "Admin edited delivery partner details",
      ipAddress
    );

    const savedRider = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
    return send(response, 200, {
      success: true,
      message: `Delivery partner '${updated.name}' updated successfully`,
      rider: savedRider,
      partner: savedRider,
    });
  }

  // Admin Approve / Reject KYC
  const riderKycMatch = path.match(/^\/api\/admin\/riders\/(\d+)\/kyc$/);
  if (riderKycMatch && method === "POST") {
    const riderId = parseInt(riderKycMatch[1], 10);
    const body = await readBody(request);
    const action = (body.action || "").toLowerCase();
    const reason = body.reason || body.rejection_reason || null;

    const rider = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
    if (!rider) return send(response, 404, { success: false, error: "Rider not found." });

    if (action === "approve") {
      db.prepare(`
        UPDATE delivery_partners
        SET kyc_status = 'approved',
            status = 'active',
            kyc_rejection_reason = NULL,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(riderId);

      db.prepare("UPDATE rider_documents SET status = 'verified', verified_by = ?, verified_at = CURRENT_TIMESTAMP WHERE rider_id = ?").run(currentAdmin?.name || "Admin", riderId);

      logAuditAction(currentAdmin, "RIDER_KYC_APPROVED", "RIDER", riderId, rider, { kyc_status: "approved" }, "KYC verified and approved", ipAddress);
      broadcastRealtimeEvent("rider_kyc_approved", { riderId });

      if (rider.email && rider.email.includes("@")) {
        sendRiderApprovedEmail(rider.email, rider.name).catch((e) => console.warn("[RIDER APPROVAL EMAIL ERROR]", e?.message));
      }

      return send(response, 200, {
        success: true,
        message: `Rider ${rider.name}'s KYC has been successfully approved! They can now go online and accept delivery orders.`,
      });
    }

    if (action === "reject") {
      if (!reason) {
        return send(response, 400, { success: false, error: "A mandatory rejection reason must be provided to the rider." });
      }

      db.prepare(`
        UPDATE delivery_partners
        SET kyc_status = 'rejected',
            is_online = 0,
            kyc_rejection_reason = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(reason, riderId);

      logAuditAction(currentAdmin, "RIDER_KYC_REJECTED", "RIDER", riderId, rider, { kyc_status: "rejected", reason }, reason, ipAddress);
      broadcastRealtimeEvent("rider_kyc_rejected", { riderId, reason });

      return send(response, 200, {
        success: true,
        message: `Rider KYC has been rejected with reason: "${reason}". The rider will be asked to re-upload invalid documents.`,
      });
    }

    return send(response, 400, { success: false, error: "Action must be 'approve' or 'reject'." });
  }

  // Admin Suspend / Reactivate Rider
  const riderStatusMatch = path.match(/^\/api\/admin\/riders\/(\d+)\/status$/);
  if (riderStatusMatch && method === "POST") {
    const riderId = parseInt(riderStatusMatch[1], 10);
    const body = await readBody(request);
    const status = (body.status || "active").toLowerCase();
    const reason = body.reason || null;

    const rider = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
    if (!rider) return send(response, 404, { success: false, error: "Rider not found." });

    const isOnline = status === "active" ? rider.is_online : 0;
    db.prepare("UPDATE delivery_partners SET status = ?, is_online = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(status, isOnline, riderId);

    logAuditAction(currentAdmin, `RIDER_${status.toUpperCase()}`, "RIDER", riderId, rider, { status }, reason, ipAddress);
    return send(response, 200, { success: true, message: `Rider status updated to ${status}.` });
  }

  // Proximity Search: Find online riders for an order using H3 and Haversine
  const availableRidersMatch = path.match(/^\/api\/admin\/riders\/available-for-order\/(\d+)$/);
  if (availableRidersMatch && method === "GET") {
    const orderId = parseInt(availableRidersMatch[1], 10);
    const order = db.prepare(`
      SELECT o.*, COALESCE(s.lat, 26.4947) as pickup_lat,
             COALESCE(s.lng, 77.9940) as pickup_lng
      FROM orders o
      LEFT JOIN shops s ON s.name = o.shop_name
      WHERE o.id = ?
    `).get(orderId);

    if (!order) return send(response, 404, { success: false, error: "Order not found." });

    // Compute H3 cell for shop pickup location
    let shopH3 = null;
    let neighboringCells = [];
    try {
      shopH3 = h3.latLngToCell(order.pickup_lat, order.pickup_lng, 8);
      neighboringCells = h3.gridDisk(shopH3, 2); // 2 rings (~19 hexagonal cells)
    } catch {}

    // Find online, KYC-approved riders
    const onlineRiders = db.prepare(`
      SELECT id, name, phone, vehicle_type, vehicle_number, rating,
             current_lat, current_lng, h3_index, location_accuracy,
             last_location_at, active_orders_count, completed_orders_count
      FROM delivery_partners
      WHERE status = 'active' AND kyc_status = 'approved' AND is_online = 1
      ORDER BY active_orders_count ASC
    `).all();

    // Rank candidates by distance to pickup shop
    const rankedRiders = onlineRiders.map((r) => {
      const lat = r.current_lat || 26.4952;
      const lng = r.current_lng || 77.9935;
      const dLat = ((order.pickup_lat - lat) * Math.PI) / 180;
      const dLon = ((order.pickup_lng - lng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat * Math.PI) / 180) * Math.cos((order.pickup_lat * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const distKm = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;

      const inH3Disk = r.h3_index && neighboringCells.includes(r.h3_index);

      return {
        ...r,
        distanceToPickupKm: distKm,
        inHexagonalCluster: inH3Disk,
        h3Cell: r.h3_index,
      };
    }).sort((a, b) => a.distanceToPickupKm - b.distanceToPickupKm);

    return send(response, 200, {
      success: true,
      order: {
        id: order.id,
        order_number: order.order_number,
        shop_name: order.shop_name,
        pickup_lat: order.pickup_lat,
        pickup_lng: order.pickup_lng,
        shopH3,
      },
      availableRiders: rankedRiders,
    });
  }

  // Admin Manual Order Assignment or Reassignment
  const assignRiderMatch = path.match(/^\/api\/admin\/orders\/(\d+)\/assign-rider$/);
  if (assignRiderMatch && method === "POST") {
    const orderId = parseInt(assignRiderMatch[1], 10);
    const body = await readBody(request);
    const riderId = Number(body.rider_id);
    const reason = body.reason || "Admin manual dispatch";

    if (!riderId) {
      return send(response, 400, { success: false, error: "Valid rider_id is required." });
    }

    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
    if (!order) return send(response, 404, { success: false, error: "Order not found." });

    const rider = db.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(riderId);
    if (!rider) return send(response, 404, { success: false, error: "Rider not found." });

    if (rider.status !== "active" || rider.kyc_status !== "approved") {
      return send(response, 400, { success: false, error: `Cannot assign order to rider with status '${rider.status}' and KYC '${rider.kyc_status}'.` });
    }

    const prevRiderId = order.delivery_partner_id;
    const deliveryOtp = order.delivery_otp || crypto.randomInt(1000, 10000).toString();

    const assignTx = db.transaction(() => {
      // If reassigning, decrement previous rider's count
      if (prevRiderId && prevRiderId !== riderId) {
        db.prepare("UPDATE delivery_partners SET active_orders_count = MAX(0, active_orders_count - 1) WHERE id = ?").run(prevRiderId);
      }

      // Update order
      db.prepare(`
        UPDATE orders
        SET delivery_partner_id = ?,
            delivery_status = 'assigned',
            delivery_otp = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(riderId, deliveryOtp, orderId);

      // Upsert delivery_assignments
      const existing = db.prepare("SELECT id FROM delivery_assignments WHERE order_id = ?").get(orderId);
      if (existing) {
        db.prepare(`
          UPDATE delivery_assignments
          SET rider_id = ?,
              assigned_by = 'admin',
              assigned_by_user_id = ?,
              status = 'ASSIGNED',
              delivery_otp = ?,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(riderId, String(currentAdmin?.id || "admin"), deliveryOtp, existing.id);
      } else {
        db.prepare(`
          INSERT INTO delivery_assignments (
            order_id, rider_id, assigned_by, assigned_by_user_id, status, delivery_otp
          ) VALUES (?, ?, 'admin', ?, 'ASSIGNED', ?)
        `).run(orderId, riderId, String(currentAdmin?.id || "admin"), deliveryOtp);
      }

      // Increment new rider active orders
      db.prepare("UPDATE delivery_partners SET active_orders_count = active_orders_count + 1 WHERE id = ?").run(riderId);
    });

    assignTx();
    logAuditAction(currentAdmin, prevRiderId ? "ORDER_REASSIGNED" : "ORDER_ASSIGNED", "ORDER", orderId, { prevRiderId }, { newRiderId: riderId }, reason, ipAddress);
    broadcastRealtimeEvent("order_assigned", { orderId, riderId, riderName: rider.name });

    return send(response, 200, {
      success: true,
      message: `Order #${order.order_number || orderId} successfully assigned to ${rider.name}.`,
      delivery_otp: deliveryOtp,
      deliveryOtp,
    });
  }

  // Admin Rider Payouts Administration
  if ((path === "/api/admin/riders/payouts" || path === "/api/admin/rider-payouts") && method === "GET") {
    const statusFilter = url.searchParams.get("status");
    let query = `
      SELECT rp.*, dp.name AS rider_name, dp.phone AS rider_phone, dp.wallet_balance
      FROM rider_payouts rp
      JOIN delivery_partners dp ON dp.id = rp.rider_id
      WHERE 1=1
    `;
    const params = [];
    if (statusFilter) {
      query += " AND rp.status = ?";
      params.push(statusFilter);
    }
    query += " ORDER BY rp.id DESC";

    const payouts = db.prepare(query).all(...params);
    return send(response, 200, { success: true, payouts });
  }

  // Admin Process Rider Payout (Complete or Reject)
  const riderPayoutProcessMatch = path.match(/^\/api\/admin\/(?:riders\/payouts|rider-payouts)\/(\d+)\/process$/);
  if (riderPayoutProcessMatch && method === "POST") {
    const payoutId = parseInt(riderPayoutProcessMatch[1], 10);
    const body = await readBody(request);
    const action = (body.action || "").toLowerCase(); // 'complete' or 'reject'
    const ref = body.transaction_reference || `BANK-${Date.now()}`;
    const reason = body.reason || null;

    const payout = db.prepare("SELECT * FROM rider_payouts WHERE id = ?").get(payoutId);
    if (!payout) return send(response, 404, { success: false, error: "Payout request not found." });

    if (payout.status !== "pending") {
      return send(response, 400, { success: false, error: `Payout already has status '${payout.status}'.` });
    }

    if (action === "complete") {
      db.prepare(`
        UPDATE rider_payouts
        SET status = 'completed',
            transaction_reference = ?,
            processed_by = ?,
            processed_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(ref, currentAdmin?.name || "Admin", payoutId);

      logAuditAction(currentAdmin, "PAYOUT_COMPLETED", "PAYOUT", payoutId, payout, { status: "completed", ref }, "Payout transferred", ipAddress);
      return send(response, 200, {
        success: true,
        message: `Payout of ₹${payout.amount} marked as completed.`,
        payout: {
          ...payout,
          status: "completed",
          transaction_reference: ref,
        },
      });
    }

    if (action === "reject") {
      // Revert funds back to rider's wallet
      const refundTx = db.transaction(() => {
        db.prepare(`
          UPDATE rider_payouts
          SET status = 'rejected',
              processed_by = ?,
              processed_at = CURRENT_TIMESTAMP
        WHERE id = ?
        `).run(currentAdmin?.name || "Admin", payoutId);

        const currentRider = db.prepare("SELECT wallet_balance FROM delivery_partners WHERE id = ?").get(payout.rider_id);
        const newBalance = (currentRider.wallet_balance || 0) + payout.amount;

        db.prepare("UPDATE delivery_partners SET wallet_balance = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(newBalance, payout.rider_id);

        db.prepare(`
          INSERT INTO rider_earnings_ledger (
            rider_id, type, amount, balance_after, description, reference_id, created_by
          ) VALUES (?, 'payout_refund', ?, ?, ?, ?, 'admin')
        `).run(
          payout.rider_id,
          payout.amount,
          newBalance,
          `Refund for rejected payout #${payout.payout_number}: ${reason || "Admin rejected"}`,
          payout.payout_number
        );
      });

      refundTx();
      logAuditAction(currentAdmin, "PAYOUT_REJECTED", "PAYOUT", payoutId, payout, { status: "rejected", reason }, reason, ipAddress);
      return send(response, 200, { success: true, message: `Payout rejected and ₹${payout.amount} refunded back to rider's wallet.` });
    }

    return send(response, 400, { success: false, error: "Action must be 'complete' or 'reject'." });
  }

  // Delivery Overview & Fleet Health Metrics
  if (path === "/api/admin/delivery-overview" && method === "GET") {
    const totalRiders = db.prepare("SELECT COUNT(*) as c FROM delivery_partners").get().c;
    const onlineRiders = db.prepare("SELECT COUNT(*) as c FROM delivery_partners WHERE is_online = 1 AND status = 'active'").get().c;
    const pendingKyc = db.prepare("SELECT COUNT(*) as c FROM delivery_partners WHERE kyc_status IN ('pending', 'under_review')").get().c;
    const pendingPayouts = db.prepare("SELECT COUNT(*) as c FROM rider_payouts WHERE status = 'pending'").get().c;
    const activeDeliveries = db.prepare("SELECT COUNT(*) as c FROM delivery_assignments WHERE status NOT IN ('DELIVERED', 'CANCELLED', 'FAILED')").get().c;
    const unassignedOrders = db.prepare("SELECT COUNT(*) as c FROM orders WHERE (delivery_partner_id IS NULL OR delivery_partner_id = 0) AND order_status IN ('confirmed', 'processing', 'preparing')").get().c;

    return send(response, 200, {
      success: true,
      metrics: {
        totalRiders,
        onlineRiders,
        pendingKyc,
        pendingPayouts,
        activeDeliveries,
        unassignedOrders,
      },
    });
  }

  // Active Live Order Deliveries
  if (path === "/api/admin/delivery/assignments" && method === "GET") {
    const activeDeliveries = db.prepare(`
      SELECT o.id, o.order_number, o.shop_name, o.order_status, o.delivery_status, o.total,
             o.delivery_fee, o.created_at, o.updated_at, o.delivery_otp,
             u.name AS customer_name, u.mobile AS customer_phone,
             dp.id AS rider_id, dp.name AS rider_name, dp.phone AS rider_phone,
             da.status AS assignment_status, da.accepted_at, da.picked_up_at
      FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN delivery_partners dp ON dp.id = o.delivery_partner_id
      LEFT JOIN delivery_assignments da ON da.order_id = o.id
      WHERE o.order_status IN ('placed', 'confirmed', 'accepted', 'preparing', 'ready', 'dispatched', 'processing')
      ORDER BY o.id DESC
      LIMIT 50
    `).all();

    return send(response, 200, { activeDeliveries });
  }

  // 19. GLOBAL SEARCH
  if (path === "/api/admin/search" && method === "GET") {
    const query = (url.searchParams.get("q") || "").trim();
    if (!query) {
      return send(response, 200, { sellers: [], products: [], orders: [], customers: [], categories: [] });
    }

    const term = `%${query}%`;

    const sellers = db.prepare(`
      SELECT id, store_name AS title, full_name AS subtitle, category, status, '/sellers' AS link
      FROM sellers
      WHERE store_name LIKE ? OR full_name LIKE ? OR mobile LIKE ?
      LIMIT 5
    `).all(term, term, term);

    const products = db.prepare(`
      SELECT p.id, p.name AS title, ('₹' || p.price || ' · ' || p.category) AS subtitle, p.status, '/products' AS link
      FROM products p
      WHERE p.name LIKE ? OR p.category LIKE ?
      LIMIT 5
    `).all(term, term);

    const orders = db.prepare(`
      SELECT id, order_number AS title, (shop_name || ' · ₹' || total) AS subtitle, order_status AS status, '/orders' AS link
      FROM orders
      WHERE order_number LIKE ? OR shop_name LIKE ?
      LIMIT 5
    `).all(term, term);

    const customers = db.prepare(`
      SELECT id, name AS title, (mobile || ' · ' || COALESCE(email, '')) AS subtitle, 'active' AS status, '/customers' AS link
      FROM users
      WHERE name LIKE ? OR mobile LIKE ? OR email LIKE ?
      LIMIT 5
    `).all(term, term, term);

    const categories = db.prepare(`
      SELECT id, name AS title, slug AS subtitle, status, '/categories' AS link
      FROM admin_categories
      WHERE name LIKE ? OR slug LIKE ?
      LIMIT 5
    `).all(term, term);

    return send(response, 200, {
      query,
      results: {
        sellers,
        products,
        orders,
        customers,
        categories,
      },
    });
  }

  // Not handled by admin routes
  return false;
}
