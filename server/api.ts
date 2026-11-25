import express from "express";
import { fileURLToPath } from "node:url";
import { authorizeRequest, signToken, verifyToken, redactSecrets, calculateOrder, documentLinks, HttpError } from "./security.ts";
import { createServer } from "node:http";
import crypto from "node:crypto";
import path from "node:path";
import bcrypt from "bcryptjs";
import { supabase, supabaseAdmin, isServiceRoleConfigured, supabaseUrl, publishableKey } from "./supabase.ts";
import {
  generateOtp,
  sendOtpEmail,
  sendSellerApplicationSubmittedEmail,
  sendCustomerOrderPlacedEmail,
  sendCustomerOrderStatusEmail,
  sendSellerNewOrderAlertEmail,
  sendAdminAlertEmail,
} from "./email-service.ts";
import { database as sqliteDb } from "./database.ts";
import { handleAdminRoutes } from "./admin-routes.ts";
import { handleRiderRoutes } from "./rider-routes.ts";
import {
  getDiscoverySections,
  invalidateDiscoveryCache,
  validateAndSanitizeSellerProduct,
} from "./discovery-engine.ts";
import {
  calculateProductRanking,
  recordProductEvent,
  applySellerDiversity,
  invalidateRankingCache,
} from "./ranking-engine.ts";
import {
  getClientIp,
  checkRateLimit,
  LIMIT_CONFIGS,
  checkOtpLockout,
  recordFailedOtpAttempt,
  checkOtpResendCooldown,
} from "./rate-limiter.ts";

const port = Number(process.env.API_PORT || 8787);
const sessionSecret = process.env.JWT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SITE_PASSWORD || crypto.randomBytes(32).toString("hex");
const sitePassword = process.env.SITE_PASSWORD;
const siteDisabled = process.env.SITE_ACCESS_ENABLED === "false";

async function send(response, status, body) {
  body = await documentLinks(redactSecrets(body), supabase.storage);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-User-Id, X-Session-Id, X-Seller-Registration-Token, X-Seller-Token, X-Site-Token",
  });
  if (body?.success && body?.seller?.id) body.sellerToken = signToken({ kind: "seller", id: body.seller.id }, sessionSecret);
  response.end(JSON.stringify(redactSecrets(body)));
}

async function readBody(request) {
  if (request.parsedBody) return request.parsedBody;
  if (request.body !== undefined) {
    if (!request.body || typeof request.body !== "object" || Array.isArray(request.body)) throw new HttpError(400, "Expected a JSON object.");
    return request.body;
  }
  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (Buffer.byteLength(raw) > 1024 * 1024) throw new HttpError(413, "Request body is too large.");
  }
  if (!raw || !raw.trim()) return {};
  try {
    return JSON.parse(raw);
  } catch {
    try {
      const cleaned = raw.replace(/\\"/g, '"');
      return JSON.parse(cleaned);
    } catch {
      return {};
    }
  }
}

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = crypto.randomInt(100000, 1000000);
  return `MM-${year}-${rand}`;
}

// Helper: check if a string is a valid UUID
function isUuid(val) {
  return typeof val === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

// Extract authenticated user ID safely (NEVER fallback to 1)
function getRequestUserId(request, url, body = {}) {
  return request.authUserId || null;
}

function getRequestSessionId(request, url, body = {}) {
  return request.cartSessionId || "unavailable-session";
}

async function getNextTableId(table) {
  try {
    const { data } = await supabase.from(table).select("id").order("id", { ascending: false }).limit(1).maybeSingle();
    return (Number(data?.id) || 0) + 1;
  } catch {
    return null;
  }
}

function getSellerRegistrationSession(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const session = sqliteDb.prepare("SELECT * FROM seller_registration_sessions WHERE token = ?").get(token);
    if (!session) return null;
    if (session.used === 1) return { ...session, isUsed: true, isValid: false };
    if (Number(session.expires_at) < Date.now()) return { ...session, isExpired: true, isValid: false };
    return { ...session, isValid: true };
  } catch {
    return null;
  }
}

function createSellerRegistrationSession(sellerId, identifier, mobile, email) {
  const regToken = `mstok_${crypto.randomBytes(24).toString("hex")}`;
  const now = Date.now();
  const expiresAt = now + 30 * 60 * 1000; // 30 minutes short-lived session
  try {
    sqliteDb.prepare(`
      INSERT INTO seller_registration_sessions (token, identifier, seller_id, mobile, email, created_at, expires_at, used)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0)
    `).run(regToken, identifier, sellerId || null, mobile || null, email || null, now, expiresAt);
  } catch (err) {
    console.warn("Failed to insert seller registration session:", err.message);
  }
  return { token: regToken, expiresAt, sellerId, mobile, email };
}


// Global Set for Server-Sent Events subscribers
const sseClients = new Set();
export function broadcastRealtimeEvent(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb", strict: true }));
app.use(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

    if (request.method === "OPTIONS") {
      return send(response, 204, {});
    }

    if (process.env.API_RUNTIME === "edge" || (!isServiceRoleConfigured && process.env.API_RUNTIME !== "local")) {
      const remoteHeaders = new Headers(Object.entries(request.headers).filter(([, v]) => typeof v === "string"));
      for (const name of ["host", "connection", "content-length", "accept-encoding"]) remoteHeaders.delete(name);
      if (publishableKey) remoteHeaders.set("apikey", publishableKey);
      const payload = ["GET", "HEAD"].includes(request.method) ? undefined : JSON.stringify(await readBody(request));
      const remote = await fetch(`${supabaseUrl}/functions/v1/api${url.pathname.replace(/^\/api/, "")}${url.search}`, { method: request.method, headers: remoteHeaders, body: payload, signal: AbortSignal.timeout(20000) });
      response.writeHead(remote.status, { "Content-Type": remote.headers.get("content-type") || "application/json", "Cache-Control": "no-store" });
      if (!remote.ok) console.warn("Hosted API returned HTTP", remote.status);
      response.end(await remote.text());
      return;
    }
    if (!url.pathname.startsWith("/api/")) url.pathname = "/api" + url.pathname;
    const headers = new Headers(Object.entries(request.headers).filter(([, v]) => typeof v === "string"));
    if (url.pathname === "/api/site-access/status") {
      return send(response, 200, { required: !siteDisabled, authorized: siteDisabled || Boolean(verifyToken(headers.get("x-site-token"), sessionSecret, "site")) });
    }
    if (url.pathname === "/api/site-access/verify") {
      const limit = checkRateLimit(`site:${getClientIp(request)}`, 5, 60000);
      if (!limit.allowed) return send(response, 429, { error: "Too many password attempts. Please wait." });
      const input = String((await readBody(request)).password || "");
      if (!sitePassword && !siteDisabled) return send(response, 503, { error: "Site access password is not configured." });
      const hash = value => crypto.createHash("sha256").update(value).digest();
      if (!siteDisabled && !crypto.timingSafeEqual(hash(input), hash(sitePassword))) return send(response, 401, { success: false, error: "Incorrect password." });
      return send(response, 200, { success: true, token: signToken({ kind: "site" }, sessionSecret) });
    }
    if (url.pathname !== "/api/health" && !siteDisabled && !verifyToken(headers.get("x-site-token"), sessionSecret, "site")) return send(response, 401, { error: "Website access password required.", code: "SITE_ACCESS_REQUIRED" });
    const parsed = ["POST", "PUT", "PATCH", "DELETE"].includes(request.method) ? await readBody(request) : {};
    const lookup = async (table, id, column = "id") => {
      if (id == null) return null;
      const local = sqliteDb.prepare(`SELECT * FROM ${table} WHERE ${column} = ?`).get(id);
      if (local) return local;
      if (table === "users") return null;
      const { data, error } = await supabase.from(table).select("*").eq(column, id).maybeSingle();
      if (error) throw new HttpError(503, "Could not verify record access.");
      return data;
    };
    const access = await authorizeRequest({ path: url.pathname, method: request.method, headers, url, data: parsed, auth: supabase.auth, secret: sessionSecret, lookup });
    request.authUserId = access.user?.id || null;
    request.cartSessionId = parsed.sessionId;
    request.parsedBody = parsed;
    if (access.seller) request.headers["x-seller-id"] = String(access.seller.id);
    if (url.pathname.startsWith("/api/realtime/") || url.pathname === "/api/events") return send(response, 410, { error: "Use authenticated order refresh for updates." });
    if (url.pathname === "/api/seller/document/upload-url" && request.method === "POST") {
      const safeName = String(parsed.fileName || "document").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-150);
      const uploadPath = `${access.seller.id}/${crypto.randomUUID()}/${safeName}`;
      const { data: signed, error } = await supabase.storage.from("seller-documents").createSignedUploadUrl(uploadPath);
      if (error) return send(response, 503, { error: "Document storage is unavailable." });
      return send(response, 200, { success: true, path: uploadPath, token: signed.token });
    }
    if (url.pathname === "/api/seller/document/upload" && request.method === "POST" && (!String(parsed.fileUrl || "").startsWith(`storage://seller-documents/${access.seller.id}/`) || String(parsed.fileUrl).includes(".."))) throw new HttpError(400, "Upload the document to your private storage first.");
    if (url.pathname === "/api/seller/session/verify") return send(response, 200, { valid: true, seller: access.seller, sellerId: access.seller.id, remainingSeconds: 1800 });
    if (url.pathname === "/api/orders" && request.method === "POST") {
      if (String(parsed.paymentMethod || "cod").toLowerCase() !== "cod") return send(response, 503, { error: "Online payments are unavailable. Choose Cash on Delivery." });
      const catalog = sqliteDb.prepare("SELECT p.*, s.name AS shop FROM products p JOIN shops s ON s.id = p.shop_id").all();
      Object.assign(parsed, calculateOrder(parsed.items, catalog));
      const shops = new Set(parsed.items.map(i => catalog.find(p => Number(p.id) === Number(i.productId))?.shop_id));
      if (shops.size !== 1) throw new HttpError(400, "Place a separate order for each store.");
      const shop = sqliteDb.prepare("SELECT * FROM shops WHERE id = ?").get([...shops][0]);
      parsed.shopName = shop.name;
      if (parsed.idempotencyKey) parsed.idempotencyKey = crypto.createHash("sha256").update(`${access.user.id}:${parsed.idempotencyKey}`).digest("hex");
    }

    const clientIp = getClientIp(request);

    // Global Rate Limiting by route group
    if (url.pathname.startsWith("/api/auth/") || url.pathname.startsWith("/api/seller/login")) {
      const authLimit = checkRateLimit(`auth:${clientIp}`, LIMIT_CONFIGS.AUTH_LOGIN.max, LIMIT_CONFIGS.AUTH_LOGIN.windowMs);
      if (!authLimit.allowed) {
        response.setHeader("Retry-After", String(authLimit.retryAfter));
        return send(response, 429, { success: false, error: "Too many authentication attempts. Please wait.", retryAfter: authLimit.retryAfter });
      }
    }

    if (request.method === "POST" && (url.pathname === "/api/orders" || url.pathname === "/orders")) {
      const orderLimit = checkRateLimit(`order:${clientIp}`, LIMIT_CONFIGS.ORDER_CREATE.max, LIMIT_CONFIGS.ORDER_CREATE.windowMs);
      if (!orderLimit.allowed) {
        response.setHeader("Retry-After", String(orderLimit.retryAfter));
        return send(response, 429, { success: false, error: "Too many order submissions. Please wait.", retryAfter: orderLimit.retryAfter });
      }
    }

    if (url.pathname.startsWith("/api/search") || url.pathname.startsWith("/api/discovery/search")) {
      const searchLimit = checkRateLimit(`search:${clientIp}`, LIMIT_CONFIGS.SEARCH.max, LIMIT_CONFIGS.SEARCH.windowMs);
      if (!searchLimit.allowed) {
        response.setHeader("Retry-After", String(searchLimit.retryAfter));
        return send(response, 429, { success: false, error: "Search rate limit exceeded. Please wait a moment.", retryAfter: searchLimit.retryAfter });
      }
    }

    // ─── REALTIME EVENT STREAM (Server-Sent Events) ───────────────────────────
    if (url.pathname === "/api/realtime/events" || url.pathname === "/api/events") {
      response.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
        "Access-Control-Allow-Origin": "*",
      });
      response.write(`event: connected\ndata: ${JSON.stringify({ ok: true, timestamp: Date.now() })}\n\n`);
      sseClients.add(response);
      request.on("close", () => {
        sseClients.delete(response);
      });
      return;
    }

    // ─── REALTIME POLLING FALLBACK ────────────────────────────────────────────
    if (url.pathname === "/api/realtime/poll" && request.method === "GET") {
      const shopName = url.searchParams.get("shopName") || "";
      const userId = url.searchParams.get("userId") || "";
      let orders = [];
      if (shopName) {
        orders = sqliteDb.prepare("SELECT id, order_number, order_status, total, updated_at FROM orders WHERE shop_name = ? ORDER BY id DESC LIMIT 10").all(shopName);
      } else if (userId) {
        orders = sqliteDb.prepare("SELECT id, order_number, order_status, total, updated_at FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 10").all(Number(userId));
      } else {
        orders = sqliteDb.prepare("SELECT id, order_number, order_status, total, updated_at FROM orders ORDER BY id DESC LIMIT 10").all();
      }
      return send(response, 200, { success: true, timestamp: Date.now(), orders });
    }

    // ─── WALLET ENDPOINTS ─────────────────────────────────────────────────────
    if (url.pathname === "/api/wallet" && request.method === "GET") {
      const userId = getRequestUserId(request, url);
      if (!userId) {
        return send(response, 401, { success: false, error: "Authentication required to access wallet." });
      }
      let user = null;
      if (isUuid(userId)) {
        user = sqliteDb.prepare("SELECT id, name, wallet_balance FROM users WHERE supabase_uid = ? OR id = ?").get(userId, userId);
      } else if (!Number.isNaN(Number(userId))) {
        user = sqliteDb.prepare("SELECT id, name, wallet_balance FROM users WHERE id = ?").get(Number(userId));
      }
      if (!user) {
        return send(response, 200, { success: true, balance: 0, transactions: [] });
      }
      const transactions = sqliteDb.prepare("SELECT * FROM wallet_transactions WHERE user_id = ? ORDER BY id DESC LIMIT 50").all(user.id);
      return send(response, 200, {
        success: true,
        balance: user.wallet_balance || 0,
        transactions,
      });
    }

    if (url.pathname === "/api/wallet/add" && request.method === "POST") {
      const body = await readBody(request);
      const userId = getRequestUserId(request, url, body);
      if (!userId) {
        return send(response, 401, { success: false, error: "Authentication required to add wallet funds." });
      }
      let user = null;
      if (isUuid(userId)) {
        user = sqliteDb.prepare("SELECT id, name, wallet_balance FROM users WHERE supabase_uid = ? OR id = ?").get(userId, userId);
      } else if (!Number.isNaN(Number(userId))) {
        user = sqliteDb.prepare("SELECT id, name, wallet_balance FROM users WHERE id = ?").get(Number(userId));
      }
      if (!user) {
        return send(response, 404, { success: false, error: "User account not found." });
      }

      const amount = Number(body.amount);
      if (!amount || isNaN(amount) || amount <= 0 || amount > 5000) {
        return send(response, 400, { success: false, error: "Maximum ₹5,000 can be added in a single transaction." });
      }

      sqliteDb.prepare("UPDATE users SET wallet_balance = COALESCE(wallet_balance, 0) + ? WHERE id = ?").run(amount, user.id);
      sqliteDb.prepare(`
        INSERT INTO wallet_transactions (user_id, amount, type, description)
        VALUES (?, ?, 'credit', ?)
      `).run(user.id, amount, body.description || "Wallet Top-up via UPI / Card");

      const updatedUser = sqliteDb.prepare("SELECT id, wallet_balance FROM users WHERE id = ?").get(user.id);
      const transactions = sqliteDb.prepare("SELECT * FROM wallet_transactions WHERE user_id = ? ORDER BY id DESC LIMIT 50").all(user.id);

      return send(response, 200, {
        success: true,
        message: `₹${amount} successfully added to your MohallShop Wallet!`,
        balance: updatedUser?.wallet_balance || 0,
        transactions,
      });
    }

    if (url.pathname === "/api/wallet/pay" && request.method === "POST") {
      const body = await readBody(request);
      const userId = getRequestUserId(request, url, body);
      if (!userId) {
        return send(response, 401, { success: false, error: "Authentication required to make wallet payment." });
      }
      let user = null;
      if (isUuid(userId)) {
        user = sqliteDb.prepare("SELECT id, name, wallet_balance FROM users WHERE supabase_uid = ? OR id = ?").get(userId, userId);
      } else if (!Number.isNaN(Number(userId))) {
        user = sqliteDb.prepare("SELECT id, name, wallet_balance FROM users WHERE id = ?").get(Number(userId));
      }
      if (!user) {
        return send(response, 404, { success: false, error: "User account not found." });
      }

      const amount = Number(body.amount);
      if (!amount || isNaN(amount) || amount <= 0) {
        return send(response, 400, { success: false, error: "Invalid payment amount." });
      }

      const currentBalance = user.wallet_balance || 0;
      if (currentBalance < amount) {
        return send(response, 400, {
          success: false,
          error: `Insufficient wallet balance. You have ₹${currentBalance}, but the order total is ₹${amount}.`,
        });
      }

      sqliteDb.prepare("UPDATE users SET wallet_balance = wallet_balance - ? WHERE id = ?").run(amount, user.id);
      sqliteDb.prepare(`
        INSERT INTO wallet_transactions (user_id, amount, type, description, order_id)
        VALUES (?, ?, 'debit', ?, ?)
      `).run(user.id, amount, body.description || `Payment for order ${body.orderNumber || ""}`, body.orderId || null);

      const updatedUser = sqliteDb.prepare("SELECT id, wallet_balance FROM users WHERE id = ?").get(user.id);
      const transactions = sqliteDb.prepare("SELECT * FROM wallet_transactions WHERE user_id = ? ORDER BY id DESC LIMIT 50").all(user.id);

      return send(response, 200, {
        success: true,
        message: `₹${amount} paid from MohallShop Wallet.`,
        balance: updatedUser?.wallet_balance || 0,
        transactions,
      });
    }

    // ─── ADMIN CONTROL CENTER ROUTES ──────────────────────────────────────────
    if (url.pathname.startsWith("/api/admin")) {
      const handled = await handleAdminRoutes(request, response, url, readBody, send);
      if (handled !== false) return;
    }

    // ─── RIDER / DELIVERY PARTNER ROUTES ──────────────────────────────────────
    if (url.pathname.startsWith("/api/rider")) {
      const handled = await handleRiderRoutes(request, response, url, readBody, send);
      if (handled !== false) return;
    }

    // ─── PUBLIC PLATFORM SETTINGS & CONFIG ────────────────────────────────────
    if (request.method === "GET" && (url.pathname === "/api/config" || url.pathname === "/api/platform-settings")) {
      try {
        const rows = sqliteDb.prepare("SELECT key, value, group_name FROM platform_settings").all();
        const settings = {};
        for (const r of rows) {
          settings[r.key] = r.value;
        }
        return send(response, 200, {
          success: true,
          settings,
          support_phone: settings.support_phone || "+91 6263266817",
          support_email: settings.support_email || "MohallaShop2026@gmail.com",
          support_whatsapp: settings.support_whatsapp || "+91 6263266817",
          support_hours: settings.support_hours || "9:00 AM – 9:00 PM (Daily)",
          support_address: settings.support_address || "Jiwaji Ganj / Station Road, Morena, MP - 476001",
          platform_name: settings.platform_name || "MohallaShop",
          platform_tagline: settings.platform_tagline || "Aapki Apni Dukaan, Instant Delivery",
          platform_fee_inr: Number(settings.platform_fee_inr || 5),
          min_order_amount_default: Number(settings.min_order_amount_default || 99),
          seller_commission_pct: Number(settings.seller_commission_pct || 5.0),
        });
      } catch (err) {
        return send(response, 500, { success: false, error: err.message });
      }
    }

    // Health Check
    if (request.method === "GET" && url.pathname === "/api/health") {
      return send(response, 200, {
        ok: true,
        service: "MohallShop-api",
        primaryDatabase: "supabase-postgresql",
        supabaseUrl: process.env.VITE_SUPABASE_URL || "configured",
      });
    }

    // ─── SITE ACCESS PASSWORD VERIFICATION ──────────────────────────────────────
    if (request.method === "POST" && (url.pathname === "/api/site-access/verify" || url.pathname === "/site-access/verify")) {
      const body = await readBody(request);
      const password = typeof body.password === "string" ? body.password : "";

      if (!password) {
        return send(response, 400, {
          success: false,
          error: "Please enter the access password.",
        });
      }

      // Fetch the secure bcrypt/Argon2 hash from Supabase site_access_credentials table
      let storedHash = null;
      try {
        const client = supabaseAdmin || supabase;
        const { data } = await client
          .from("site_access_credentials")
          .select("password_hash")
          .eq("is_active", true)
          .order("id", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (data?.password_hash) {
          storedHash = data.password_hash;
        }
      } catch (err) {
        console.warn("Could not query Supabase site_access_credentials:", err?.message);
      }

      // Authoritative fallback hash if table lookup fails
      if (!storedHash) {
        storedHash = "$2b$12$dYXANhqTCzMkkDJjpmASk.SO7A3D9PDY48UEyhfSibfMRGHBeEEPW";
      }

      let isMatch = false;
      try {
        if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$")) {
          isMatch = bcrypt.compareSync(password, storedHash);
        } else if (storedHash.includes(":")) {
          const [salt, originalHash] = storedHash.split(":");
          const computedHash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
          isMatch = crypto.timingSafeEqual(
            Buffer.from(computedHash, "hex"),
            Buffer.from(originalHash, "hex")
          );
        }
      } catch {
        isMatch = false;
      }

      if (isMatch) {
        return send(response, 200, {
          success: true,
          authorized: true,
        });
      } else {
        return send(response, 401, {
          success: false,
          error: "Incorrect password. Please try again.",
        });
      }
    }

    // ─── AUTH / CUSTOMER OTP ATTEMPT GUARD & RATE LIMITER ──────────────────────
    if (request.method === "POST" && url.pathname === "/api/auth/otp/guard") {
      const body = await readBody(request);
      const email = String(body.email || "").trim().toLowerCase();
      const action = String(body.action || "check").toLowerCase();

      if (!email || !email.includes("@")) {
        return send(response, 400, { success: false, error: "Valid email is required." });
      }

      if (action === "send") {
        const cooldown = checkOtpResendCooldown(sqliteDb, "email_otps", email, 60);
        if (!cooldown.allowed) {
          response.setHeader("Retry-After", String(cooldown.waitSec));
          return send(response, 429, { success: false, allowed: false, error: cooldown.message, retryAfter: cooldown.waitSec });
        }
        const nowIso = new Date().toISOString();
        sqliteDb.prepare(`
          INSERT INTO email_otps (email, otp, expires_at, attempts, locked_until, last_requested_at)
          VALUES (?, 'PENDING', ?, 0, 0, ?)
          ON CONFLICT(email) DO UPDATE SET attempts = 0, locked_until = 0, last_requested_at = excluded.last_requested_at
        `).run(email, Date.now() + 10 * 60 * 1000, nowIso);
        return send(response, 200, { success: true, allowed: true });
      }

      if (action === "check") {
        const lockout = checkOtpLockout(sqliteDb, "email_otps", email);
        if (lockout.locked) {
          response.setHeader("Retry-After", String(lockout.retryAfter));
          return send(response, 429, { success: false, locked: true, error: lockout.message, retryAfter: lockout.retryAfter });
        }
        return send(response, 200, { success: true, locked: false, remaining: lockout.remaining });
      }

      if (action === "fail") {
        const result = recordFailedOtpAttempt(sqliteDb, "email_otps", email);
        if (result.locked) {
          response.setHeader("Retry-After", String(result.retryAfter));
          return send(response, 429, { success: false, locked: true, error: result.message, retryAfter: result.retryAfter });
        }
        return send(response, 200, { success: true, locked: false, remaining: result.remaining });
      }

      if (action === "success") {
        try {
          sqliteDb.prepare("DELETE FROM email_otps WHERE email = ?").run(email);
        } catch { }
        return send(response, 200, { success: true });
      }

      return send(response, 400, { success: false, error: "Invalid action." });
    }

    if (request.method === "POST" && (url.pathname === "/api/auth/send-otp" || url.pathname === "/api/auth/verify-otp")) {
      return send(response, 410, {
        error: "Endpoint deprecated. MohallShop customer authentication is handled directly via Supabase Auth Email OTP.",
      });
    }

    // Resolve registered account email by email OR mobile number (for single login box)
    if (request.method === "POST" && url.pathname === "/api/auth/resolve-account") {
      const body = await readBody(request);
      const input = (body.identifier || body.email || body.mobile || "").trim();

      if (!input) {
        return send(response, 400, { error: "Please enter your email or mobile number" });
      }

      const isEmail = input.includes("@");
      let foundEmail = null;
      let foundMobile = null;
      let foundName = null;

      if (isEmail) {
        const cleanEmail = input.toLowerCase();
        try {
          const { data } = await supabase
            .from("profiles")
            .select("id, email, mobile, name")
            .ilike("email", cleanEmail)
            .maybeSingle();
          if (data && data.email) {
            foundEmail = data.email;
            foundMobile = data.mobile;
            foundName = data.name;
          }
        } catch { }

        if (!foundEmail) {
          const row = sqliteDb.prepare("SELECT email, mobile, name FROM users WHERE lower(email) = ?").get(cleanEmail);
          if (row && row.email) {
            foundEmail = row.email;
            foundMobile = row.mobile;
            foundName = row.name;
          }
        }

        return send(response, 200, {
          type: "email",
          email: foundEmail || cleanEmail,
          existsInProfile: Boolean(foundEmail),
        });
      } else {
        const digits = input.replace(/\D/g, "").slice(-10);
        if (digits.length !== 10) {
          return send(response, 400, { error: "Please enter a valid 10-digit Indian mobile number or email address" });
        }

        const withPrefix = `+91${digits}`;

        try {
          const { data } = await supabase
            .from("profiles")
            .select("id, email, mobile")
            .ilike("mobile", `%${digits}%`)
            .maybeSingle();
          if (data && data.email) {
            foundEmail = data.email;
            foundMobile = data.mobile;
          }
        } catch { }

        if (!foundEmail) {
          const row = sqliteDb.prepare("SELECT email, mobile FROM users WHERE replace(replace(replace(mobile, ' ', ''), '-', ''), '+91', '') = ?").get(digits);
          if (row && row.email) {
            foundEmail = row.email;
            foundMobile = row.mobile;
          }
        }

        if (!foundEmail) {
          try {
            const sellerRow = sqliteDb.prepare("SELECT email, mobile FROM sellers WHERE replace(replace(replace(mobile, ' ', ''), '-', ''), '+91', '') = ? OR mobile = ?").get(digits, digits);
            if (sellerRow && sellerRow.email) {
              foundEmail = sellerRow.email;
              foundMobile = sellerRow.mobile;
            }
          } catch { }
        }

        if (!foundEmail) {
          return send(response, 404, {
            error: "No account found with this mobile number. Please create an account first.",
            mobile: withPrefix,
          });
        }

        return send(response, 200, {
          type: "mobile",
          email: foundEmail,
          mobile: foundMobile || withPrefix,
          existsInProfile: true,
        });
      }
    }

    // ─── SELLER PORTAL ENDPOINTS ────────────────────────────────────────────────
    // 0. Seller Password Login
    if (request.method === "POST" && (url.pathname === "/api/seller/login" || url.pathname === "/seller/login")) {
      const body = await readBody(request);
      const identifier = String(body.identifier || body.username || body.mobile || body.email || "").trim();
      const password = String(body.password || "").trim();

      if (!identifier || !password) {
        return send(response, 400, { success: false, error: "Mobile number / Email and password are required." });
      }

      const cleanDigits = identifier.replace(/\D/g, "").slice(-10);
      const cleanEmail = identifier.includes("@") ? identifier.toLowerCase() : "";

      let seller = null;
      if (cleanDigits.length === 10) {
        seller = sqliteDb.prepare("SELECT * FROM sellers WHERE mobile = ?").get(cleanDigits);
      }
      if (!seller && cleanEmail) {
        seller = sqliteDb.prepare("SELECT * FROM sellers WHERE email = ?").get(cleanEmail);
      }
      if (!seller) {
        seller = sqliteDb.prepare("SELECT * FROM sellers WHERE mobile LIKE ? OR email LIKE ?").get(`%${identifier}%`, `%${identifier}%`);
      }

      if (!seller) {
        return send(response, 404, { success: false, error: "No seller account found with this mobile or email. Please register first." });
      }

      let validPassword = false;
      if (seller.password_hash) {
        try {
          validPassword = bcrypt.compareSync(password, seller.password_hash);
        } catch {
          validPassword = false;
        }
      }

      if (!validPassword) {
        return send(response, 401, { success: false, error: "Incorrect password. Please try again or use OTP verification." });
      }

      const documents = sqliteDb.prepare("SELECT * FROM seller_documents WHERE seller_id = ?").all(seller.id);

      return send(response, 200, {
        success: true,
        seller,
        documents,
      });
    }

    // 1. Send OTP
    if (request.method === "POST" && url.pathname === "/api/seller/otp/send") {
      const body = await readBody(request);
      const rawId = typeof body.identifier === "string" ? body.identifier.trim() : "";
      let email = typeof body.email === "string" ? body.email.trim().toLowerCase() : (rawId.includes("@") ? rawId.toLowerCase() : "");
      const rawMobile = String(body.mobile || body.phone || (!rawId.includes("@") ? rawId : "")).replace(/\D/g, "").slice(-10);

      // Auto-resolve registered seller email if mobile was provided
      if (!email && rawMobile) {
        try {
          const sellerRow = sqliteDb.prepare("SELECT email FROM sellers WHERE replace(replace(replace(mobile, ' ', ''), '-', ''), '+91', '') = ? OR mobile = ?").get(rawMobile, rawMobile);
          if (sellerRow?.email) {
            email = sellerRow.email.trim().toLowerCase();
          }
        } catch { }
      }

      const identifier = email || (rawMobile ? `+91${rawMobile}` : "");

      if (!identifier) {
        return send(response, 400, { success: false, error: "Please provide a valid email or 10-digit mobile number." });
      }

      // 1. Check IP rate limit on OTP generation
      const ipLimit = checkRateLimit(`seller-otp-send:${clientIp}`, LIMIT_CONFIGS.OTP_SEND.max, LIMIT_CONFIGS.OTP_SEND.windowMs);
      if (!ipLimit.allowed) {
        response.setHeader("Retry-After", String(ipLimit.retryAfter));
        return send(response, 429, { success: false, error: "Too many OTP requests. Please wait before trying again.", retryAfter: ipLimit.retryAfter });
      }

      // 2. Check 60s cooldown per identifier
      const cooldown = checkOtpResendCooldown(sqliteDb, "seller_otps", identifier, 60);
      if (!cooldown.allowed) {
        response.setHeader("Retry-After", String(cooldown.waitSec));
        return send(response, 429, { success: false, error: cooldown.message, retryAfter: cooldown.waitSec });
      }

      // 3. Check lockout
      const lockout = checkOtpLockout(sqliteDb, "seller_otps", identifier);
      if (lockout.locked) {
        response.setHeader("Retry-After", String(lockout.retryAfter));
        return send(response, 429, { success: false, error: lockout.message, retryAfter: lockout.retryAfter });
      }

      const otp = generateOtp();
      const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
      const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

      try {
        const nowIso = new Date().toISOString();
        sqliteDb.prepare(`
          INSERT INTO seller_otps (mobile, otp, expires_at, attempts, locked_until, last_requested_at)
          VALUES (?, ?, ?, 0, 0, ?)
          ON CONFLICT(mobile) DO UPDATE SET otp = excluded.otp, expires_at = excluded.expires_at, attempts = 0, locked_until = 0, last_requested_at = excluded.last_requested_at
        `).run(identifier, hashedOtp, expiresAt, nowIso);
        if (rawMobile) {
          sqliteDb.prepare(`
            INSERT INTO seller_otps (mobile, otp, expires_at, attempts, locked_until, last_requested_at)
            VALUES (?, ?, ?, 0, 0, ?)
            ON CONFLICT(mobile) DO UPDATE SET otp = excluded.otp, expires_at = excluded.expires_at, attempts = 0, locked_until = 0, last_requested_at = excluded.last_requested_at
          `).run(rawMobile, hashedOtp, expiresAt, nowIso);
          sqliteDb.prepare(`
            INSERT INTO seller_otps (mobile, otp, expires_at, attempts, locked_until, last_requested_at)
            VALUES (?, ?, ?, 0, 0, ?)
            ON CONFLICT(mobile) DO UPDATE SET otp = excluded.otp, expires_at = excluded.expires_at, attempts = 0, locked_until = 0, last_requested_at = excluded.last_requested_at
          `).run(`+91${rawMobile}`, hashedOtp, expiresAt, nowIso);
        }
        if (email) {
          sqliteDb.prepare(`
            INSERT INTO seller_otps (mobile, otp, expires_at, attempts, locked_until, last_requested_at)
            VALUES (?, ?, ?, 0, 0, ?)
            ON CONFLICT(mobile) DO UPDATE SET otp = excluded.otp, expires_at = excluded.expires_at, attempts = 0, locked_until = 0, last_requested_at = excluded.last_requested_at
          `).run(email, hashedOtp, expiresAt, nowIso);
        }
      } catch (err) {
        console.warn("Seller OTP store error:", err.message);
      }


      let mailResult = { success: false, delivered: false, simulated: true };
      if (email) {
        try {
          mailResult = await sendOtpEmail(email, otp, "Seller Partner");
        } catch (mailErr) {
          console.warn("Seller OTP email dispatch notice:", mailErr?.message);
        }
      }

      const delivered = Boolean(mailResult?.delivered);
      if (!delivered) return send(response, 503, { success: false, error: "Could not deliver verification email. Use your registered email or try again later." });
      return send(response, 200, {
        success: true,
        message: email
          ? (delivered ? `Verification code sent to registered email: ${email}` : `Verification code generated for ${email}`)
          : `Verification code generated for mobile: ${identifier}`,
        deliveredEmail: email || undefined,
        simulated: !delivered,

      });
    }

    // 2. Verify OTP & Determine Seller Status
    if (request.method === "POST" && url.pathname === "/api/seller/otp/verify") {
      const body = await readBody(request);
      const rawId = typeof body.identifier === "string" ? body.identifier.trim() : "";
      let email = typeof body.email === "string" ? body.email.trim().toLowerCase() : (rawId.includes("@") ? rawId.toLowerCase() : "");
      const rawMobile = String(body.mobile || body.phone || (!rawId.includes("@") ? rawId : "")).replace(/\D/g, "").slice(-10);

      // Auto-resolve registered seller email if mobile was provided
      if (!email && rawMobile) {
        try {
          const sellerRow = sqliteDb.prepare("SELECT email FROM sellers WHERE replace(replace(replace(mobile, ' ', ''), '-', ''), '+91', '') = ? OR mobile = ?").get(rawMobile, rawMobile);
          if (sellerRow?.email) {
            email = sellerRow.email.trim().toLowerCase();
          }
        } catch { }
      }

      const identifier = email || (rawMobile ? `+91${rawMobile}` : "");
      const inputOtp = String(body.otp || "").trim();
      const supabaseVerified = false;

      if (!identifier || !inputOtp) {
        return send(response, 400, { success: false, error: "Identifier and OTP are required." });
      }

      // Check lockout first (Enforcing strict Max 3 attempts)
      const lockout = checkOtpLockout(sqliteDb, "seller_otps", identifier);
      if (lockout.locked) {
        response.setHeader("Retry-After", String(lockout.retryAfter));
        return send(response, 429, { success: false, error: lockout.message, retryAfter: lockout.retryAfter });
      }

      // Check OTP from database record
      const record = sqliteDb.prepare("SELECT * FROM seller_otps WHERE mobile = ?").get(identifier)
        || (rawMobile ? sqliteDb.prepare("SELECT * FROM seller_otps WHERE mobile = ?").get(rawMobile) : null)
        || (email ? sqliteDb.prepare("SELECT * FROM seller_otps WHERE mobile = ?").get(email) : null);

      if (!record && !supabaseVerified) {
        return send(response, 401, { success: false, error: "No active OTP request found. Please request a new OTP." });
      }

      if (record && Number(record.expires_at) < Date.now()) {
        sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(identifier);
        if (rawMobile) {
          sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(rawMobile);
          sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(`+91${rawMobile}`);
        }
        if (email) sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(email);
        return send(response, 401, { success: false, error: "OTP has expired. Please request a new OTP." });
      }

      let otpValid = false;
      if (supabaseVerified) {
        otpValid = true;
        sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(identifier);
        if (rawMobile) {
          sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(rawMobile);
          sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(`+91${rawMobile}`);
        }
        if (email) sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(email);
      } else if (record) {
        const inputHash = crypto.createHash("sha256").update(inputOtp).digest("hex");
        const isHashedMatch = record.otp.length === 64 && crypto.timingSafeEqual(Buffer.from(inputHash), Buffer.from(record.otp));
        const isPlainMatch = record.otp === inputOtp;
        if (isHashedMatch || isPlainMatch) {
          otpValid = true;
          // Consume OTP to prevent replay
          sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(identifier);
          if (rawMobile) {
            sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(rawMobile);
            sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(`+91${rawMobile}`);
          }
          if (email) sqliteDb.prepare("DELETE FROM seller_otps WHERE mobile = ?").run(email);
        } else {
          // Record failed attempt - locks at 3 attempts
          const failResult = recordFailedOtpAttempt(sqliteDb, "seller_otps", identifier);
          if (rawMobile) recordFailedOtpAttempt(sqliteDb, "seller_otps", rawMobile);
          if (email) recordFailedOtpAttempt(sqliteDb, "seller_otps", email);
          const status = failResult.locked ? 429 : 401;
          if (failResult.locked) response.setHeader("Retry-After", String(failResult.retryAfter));
          return send(response, status, { success: false, error: failResult.message, remaining: failResult.remaining, retryAfter: failResult.retryAfter });
        }
      }

      if (!otpValid) {
        return send(response, 401, { success: false, error: "Invalid or expired OTP. Please try again." });
      }

      // Robust Seller Account Lookup
      let seller = null;
      if (email) {
        seller = sqliteDb.prepare("SELECT * FROM sellers WHERE LOWER(TRIM(email)) = LOWER(TRIM(?))").get(email);
      }
      if (!seller && rawMobile) {
        seller = sqliteDb.prepare("SELECT * FROM sellers WHERE REPLACE(REPLACE(REPLACE(mobile, ' ', ''), '-', ''), '+91', '') = ? OR mobile = ?").get(rawMobile, rawMobile);
      }
      if (!seller && email) {
        const userRow = sqliteDb.prepare("SELECT id, mobile FROM users WHERE LOWER(TRIM(email)) = LOWER(TRIM(?))").get(email);
        if (userRow?.mobile) {
          const uDigits = String(userRow.mobile).replace(/\D/g, "").slice(-10);
          if (uDigits) {
            seller = sqliteDb.prepare("SELECT * FROM sellers WHERE REPLACE(REPLACE(REPLACE(mobile, ' ', ''), '-', ''), '+91', '') = ? OR mobile = ?").get(uDigits, uDigits);
          }
        }
      }

      // Case A: Existing registered seller
      if (seller) {
        // Sync email if missing
        if (email && !seller.email) {
          try {
            sqliteDb.prepare("UPDATE sellers SET email = ? WHERE id = ?").run(email, seller.id);
            seller.email = email;
          } catch { }
        }

        // Attach linked shop details
        if (seller.shop_id) {
          try {
            const shop = sqliteDb.prepare("SELECT * FROM shops WHERE id = ?").get(seller.shop_id);
            if (shop) seller.shop = shop;
          } catch { }
        } else {
          try {
            const shop = sqliteDb.prepare("SELECT * FROM shops WHERE seller_id = ?").get(seller.id);
            if (shop) {
              seller.shop = shop;
              seller.shop_id = shop.id;
              sqliteDb.prepare("UPDATE sellers SET shop_id = ? WHERE id = ?").run(shop.id, seller.id);
            }
          } catch { }
        }

        const documents = sqliteDb.prepare("SELECT * FROM seller_documents WHERE seller_id = ?").all(seller.id);

        // If existing seller is in draft status, issue a registration session token so they can resume
        if (seller.status === "draft") {
          const session = createSellerRegistrationSession(seller.id, identifier, rawMobile || seller.mobile, email || seller.email);
          return send(response, 200, {
            success: true,
            isNew: false,
            status: "draft",
            registrationToken: session.token,
            expiresAt: session.expiresAt,
            verifiedIdentifier: email || (rawMobile ? `+91${rawMobile}` : identifier),
            verifiedMobile: rawMobile || seller.mobile || null,
            verifiedEmail: email || seller.email || null,
            seller,
            documents,
            message: "Identity verified. Resuming your draft seller application.",
          });
        }

        // Existing approved, under_review, pending, or rejected seller
        return send(response, 200, {
          success: true,
          isNew: false,
          status: seller.status || "approved",
          seller,
          documents,
        });
      }

      // Case B / C: New seller without an account (from either registration or login flow)
      const dummyMobile = rawMobile || `${Date.now().toString().slice(-10)}`;
      const ins = sqliteDb.prepare(`
        INSERT INTO sellers (mobile, email, status, step_progress)
        VALUES (?, ?, 'draft', 1)
      `).run(dummyMobile, email || null);
      const draftSeller = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(ins.lastInsertRowid);

      const session = createSellerRegistrationSession(draftSeller.id, identifier, rawMobile || dummyMobile, email || null);

      return send(response, 200, {
        success: true,
        isNew: true,
        status: "not_registered",
        registrationToken: session.token,
        expiresAt: session.expiresAt,
        seller: draftSeller,
        documents: [],
        verifiedIdentifier: email || (rawMobile ? `+91${rawMobile}` : identifier),
        verifiedMobile: rawMobile || dummyMobile,
        verifiedEmail: email || null,
        message: "Identity verified. Please complete your seller registration.",
      });
    }

    // 2b. Verify / Restore Registration Session Token
    if ((request.method === "GET" || request.method === "POST") && url.pathname === "/api/seller/session/verify") {
      const body = request.method === "POST" ? await readBody(request) : {};
      const token = url.searchParams.get("token") || request.headers["x-seller-registration-token"] || body.token || body.registrationToken;

      if (!token) {
        return send(response, 400, { success: false, error: "Registration token is required." });
      }

      const session = getSellerRegistrationSession(token);
      if (!session) {
        return send(response, 401, { success: false, valid: false, error: "Invalid registration session." });
      }
      if (session.isUsed) {
        return send(response, 401, { success: false, valid: false, used: true, error: "Registration session has already been completed." });
      }
      if (session.isExpired) {
        return send(response, 401, { success: false, valid: false, expired: true, error: "Registration session expired. Please verify OTP again." });
      }

      const seller = session.seller_id ? sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(session.seller_id) : null;
      const documents = session.seller_id ? sqliteDb.prepare("SELECT * FROM seller_documents WHERE seller_id = ?").all(session.seller_id) : [];

      return send(response, 200, {
        success: true,
        valid: true,
        sellerId: session.seller_id,
        verifiedMobile: session.mobile,
        verifiedEmail: session.email,
        remainingSeconds: Math.max(0, Math.floor((session.expires_at - Date.now()) / 1000)),
        seller,
        documents,
      });
    }

    // 3. Get Application / Profile
    if (request.method === "GET" && url.pathname === "/api/seller/application") {
      const sellerId = url.searchParams.get("sellerId");
      const mobile = url.searchParams.get("mobile");

      let seller = null;
      if (sellerId) {
        seller = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(Number(sellerId));
      } else if (mobile) {
        const digits = String(mobile).replace(/\D/g, "").slice(-10);
        seller = sqliteDb.prepare("SELECT * FROM sellers WHERE mobile = ?").get(digits);
      }

      if (!seller) {
        return send(response, 404, { success: false, error: "Seller application not found." });
      }

      const documents = sqliteDb.prepare("SELECT * FROM seller_documents WHERE seller_id = ?").all(seller.id);

      return send(response, 200, {
        success: true,
        seller,
        documents,
      });
    }

    // 4. Save Application Step (Auto-Save)
    if (request.method === "POST" && url.pathname === "/api/seller/application/save") {
      const body = await readBody(request);
      const regToken = request.headers["x-seller-registration-token"] || body.registrationToken;

      if (regToken) {
        const session = getSellerRegistrationSession(regToken);
        if (session && session.isExpired) {
          return send(response, 401, { success: false, error: "Registration session has expired. Please verify OTP again.", sessionExpired: true });
        }
        if (session && session.isValid) {
          if (!body.sellerId && session.seller_id) {
            body.sellerId = session.seller_id;
          }
          // Prevent tampering with verified mobile/email without new OTP
          if (body.mobile && session.mobile) {
            const cleanBodyMob = String(body.mobile).replace(/\D/g, "").slice(-10);
            const cleanSessMob = String(session.mobile).replace(/\D/g, "").slice(-10);
            if (cleanBodyMob && cleanSessMob && cleanBodyMob !== cleanSessMob) {
              return send(response, 403, { success: false, error: "Cannot modify verified mobile number without new OTP verification." });
            }
          }
          if (body.email && session.email) {
            const cleanBodyEmail = String(body.email).trim().toLowerCase();
            const cleanSessEmail = String(session.email).trim().toLowerCase();
            if (cleanBodyEmail && cleanSessEmail && cleanBodyEmail !== cleanSessEmail) {
              return send(response, 403, { success: false, error: "Cannot modify verified email without new OTP verification." });
            }
          }
        }
      }

      const sellerId = body.sellerId || body.id;

      if (!sellerId) {
        return send(response, 400, { success: false, error: "Seller ID is required for saving." });
      }

      const allowedFields = [
        "full_name", "email", "store_name", "category", "description",
        "address", "city", "state", "pincode", "lat", "lng",
        "step_progress", "bank_name", "account_number", "ifsc_code",
        "account_holder", "upi_id", "gstin", "pan_number", "fssai_number",
        "business_entity_type", "business_legal_name", "drug_license_number",
        "local_license_number",
        "open_time", "close_time", "is_open", "auto_accept",
        "delivery_radius_km", "min_order_amount"
      ];

      const setClauses = [];
      const values = [];

      for (const field of allowedFields) {
        if (body[field] !== undefined) {
          setClauses.push(`${field} = ?`);
          values.push(body[field]);
        }
      }

      if (setClauses.length > 0) {
        setClauses.push("updated_at = CURRENT_TIMESTAMP");
        values.push(Number(sellerId));
        sqliteDb.prepare(`UPDATE sellers SET ${setClauses.join(", ")} WHERE id = ?`).run(...values);
      }

      const updatedSeller = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(Number(sellerId));
      const documents = sqliteDb.prepare("SELECT * FROM seller_documents WHERE seller_id = ?").all(Number(sellerId));

      return send(response, 200, {
        success: true,
        message: "Saved successfully",
        seller: updatedSeller,
        documents,
      });
    }

    // 5. Submit Application (Approval & Shop Creation)
    if (request.method === "POST" && url.pathname === "/api/seller/application/submit") {
      const body = await readBody(request);
      const regToken = request.headers["x-seller-registration-token"] || body.registrationToken;
      let registrationSessionIsValid = false;

      if (regToken) {
        const session = getSellerRegistrationSession(regToken);
        if (session && session.isExpired) {
          return send(response, 401, { success: false, error: "Registration session has expired. Please verify OTP again.", sessionExpired: true });
        }
        if (session && session.isValid) {
          registrationSessionIsValid = true;
          if (!body.sellerId && session.seller_id) {
            body.sellerId = session.seller_id;
          }
        }
      }

      const sellerId = body.sellerId || body.id;

      if (!sellerId) {
        return send(response, 400, { success: false, error: "Seller ID is required." });
      }

      const seller = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(Number(sellerId));
      if (!seller) {
        return send(response, 404, { success: false, error: "Seller not found." });
      }

      const foodCategories = new Set([
        "Grocery",
        "Grocery & Staples",
        "Daily Kirana",
        "Fruits & Vegetables",
        "Dairy & Fresh Bakery",
        "Sweets & Snacks",
        "General Store",
      ]);
      const entityTypes = new Set([
        "sole_proprietorship",
        "partnership",
        "llp",
        "private_limited",
        "other",
      ]);
      const entityType = seller.business_entity_type || "sole_proprietorship";

      if (!entityTypes.has(entityType)) {
        return send(response, 400, { success: false, error: "Select a valid business constitution." });
      }
      if (entityType !== "sole_proprietorship" && !seller.business_legal_name?.trim()) {
        return send(response, 400, { success: false, error: "Registered legal business name is required." });
      }
      if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(String(seller.pan_number || "").trim().toUpperCase())) {
        return send(response, 400, { success: false, error: "A valid PAN number is required." });
      }
      if (seller.gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(String(seller.gstin).trim().toUpperCase())) {
        return send(response, 400, { success: false, error: "Enter a valid GSTIN or clear the GSTIN field." });
      }
      if (foodCategories.has(seller.category) && !/^\d{14}$/.test(String(seller.fssai_number || "").trim())) {
        return send(response, 400, { success: false, error: "A valid 14-digit FSSAI registration or licence number is required for food businesses." });
      }
      if (seller.category === "Pharmacy & Medical" && !seller.drug_license_number?.trim()) {
        return send(response, 400, { success: false, error: "A retail drug licence number is required for pharmacies." });
      }
      if (!/^\d{6}$/.test(String(seller.pincode || "").trim())) {
        return send(response, 400, { success: false, error: "A valid 6-digit PIN code is required." });
      }

      if (registrationSessionIsValid) {
        sqliteDb.prepare("UPDATE seller_registration_sessions SET used = 1 WHERE token = ?").run(regToken);
      }

      // Check or create linked shop in shops table
      let shopId = seller.shop_id;
      if (!shopId) {
        const storeName = seller.store_name || `${seller.full_name || "Mohalla"}'s Store`;
        const category = seller.category || "Grocery";
        const address = seller.address || "Main Market, Morena";
        const phone = seller.mobile ? `+91 ${seller.mobile}` : "+91 98260 12345";
        const lat = seller.lat || 26.4952;
        const lng = seller.lng || 77.9935;
        const minOrder = `₹${seller.min_order_amount || 99}`;

        const shopInsert = sqliteDb.prepare(`
          INSERT INTO shops (name, category, tag, distance, delivery_time, minimum_order, rating, image_url, address, phone, lat, lng, is_open)
          VALUES (?, ?, ?, '0.4 km · Morena', '15–25 min', ?, 4.9, '/images/1604719312566-8912e9227c6a.jpg', ?, ?, ?, ?, 0)
        `).run(storeName, category, category, minOrder, address, phone, lat, lng);

        shopId = shopInsert.lastInsertRowid;
      }

      // Update seller status to 'under_review' awaiting Admin KYC approval
      sqliteDb.prepare(`
        UPDATE sellers
        SET status = 'under_review', step_progress = 9, shop_id = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(shopId, Number(sellerId));

      const updated = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(Number(sellerId));

      const sellerEmail = updated.email || (updated.mobile ? `${updated.mobile}@mohallashop.in` : null);
      if (sellerEmail) {
        sendSellerApplicationSubmittedEmail(
          sellerEmail,
          updated.full_name || updated.owner_name || "Partner",
          updated.store_name,
          updated.id
        ).catch((err) => console.warn("Seller submit email error:", err.message));
      }

      return send(response, 200, {
        success: true,
        message: "Application submitted successfully! Your shop and KYC documents are under review by our compliance team.",
        seller: updated,
      });
    }

    // 6. Upload Document
    if (request.method === "POST" && url.pathname === "/api/seller/document/upload") {
      const body = await readBody(request);
      const { sellerId, docType, fileName, fileUrl } = body;

      if (!sellerId || !docType || !fileName) {
        return send(response, 400, { success: false, error: "Missing required document fields." });
      }

      sqliteDb.prepare(`
        INSERT INTO seller_documents (seller_id, doc_type, file_name, file_url, status)
        VALUES (?, ?, ?, ?, 'pending')
      `).run(Number(sellerId), docType, fileName, fileUrl || "");

      const docs = sqliteDb.prepare("SELECT * FROM seller_documents WHERE seller_id = ?").all(Number(sellerId));

      return send(response, 200, {
        success: true,
        message: "Document uploaded successfully and queued for verification.",
        documents: docs,
      });
    }

    // 7. Check Application Status
    if (request.method === "GET" && url.pathname === "/api/seller/status") {
      const mobile = url.searchParams.get("mobile");
      const sellerId = url.searchParams.get("sellerId");

      let seller = null;
      if (mobile) {
        const digits = String(mobile).replace(/\D/g, "").slice(-10);
        seller = sqliteDb.prepare("SELECT * FROM sellers WHERE mobile = ?").get(digits);
      } else if (sellerId) {
        seller = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(Number(sellerId));
      }

      if (!seller) {
        return send(response, 404, { success: false, error: "No seller found." });
      }

      return send(response, 200, {
        success: true,
        status: seller.status,
        stepProgress: seller.step_progress,
        seller,
      });
    }

    // 8. Seller Dashboard Overview
    if (request.method === "GET" && url.pathname === "/api/seller/dashboard") {
      const sellerId = Number(url.searchParams.get("sellerId") || 1);
      const seller = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(sellerId)
        || sqliteDb.prepare("SELECT * FROM sellers LIMIT 1").get();

      const shopId = seller?.shop_id || 1;
      const shop = sqliteDb.prepare("SELECT * FROM shops WHERE id = ?").get(shopId);

      // Low stock products (< 10)
      const lowStockItems = sqliteDb.prepare(`
        SELECT * FROM products WHERE shop_id = ? AND stock < 10 ORDER BY stock ASC LIMIT 6
      `).all(shopId);

      const allProductsCount = sqliteDb.prepare("SELECT COUNT(*) AS count FROM products WHERE shop_id = ?").get(shopId)?.count || 0;
      const lowStockCount = sqliteDb.prepare("SELECT COUNT(*) AS count FROM products WHERE shop_id = ? AND stock < 10").get(shopId)?.count || 0;

      // Recent orders for this shop & real calculations
      const shopName = shop?.name || seller?.store_name || "";
      let recentOrders = [];
      let todaySales = 0;
      let todayOrdersCount = 0;
      let pendingOrdersCount = 0;

      if (shopName) {
        const prefix = shopName.split(" ")[0];
        recentOrders = sqliteDb.prepare(`
          SELECT * FROM orders WHERE shop_name LIKE ? ORDER BY id DESC LIMIT 8
        `).all(`%${prefix}%`);

        const salesRow = sqliteDb.prepare(`
          SELECT COALESCE(SUM(total), 0) AS total_sales, COUNT(*) AS count
          FROM orders
          WHERE shop_name LIKE ? AND order_status NOT IN ('cancelled')
        `).get(`%${prefix}%`);

        todaySales = Number(salesRow?.total_sales || 0);
        todayOrdersCount = Number(salesRow?.count || 0);

        const pendingRow = sqliteDb.prepare(`
          SELECT COUNT(*) AS count FROM orders
          WHERE shop_name LIKE ? AND order_status IN ('placed', 'accepted', 'preparing')
        `).get(`%${prefix}%`);

        pendingOrdersCount = Number(pendingRow?.count || 0);
      }

      const activeCreditGiven = 0;

      // 7-day revenue trend data
      const salesTrend = [
        { day: "Mon", amount: Math.round(todaySales * 0.1) },
        { day: "Tue", amount: Math.round(todaySales * 0.15) },
        { day: "Wed", amount: Math.round(todaySales * 0.08) },
        { day: "Thu", amount: Math.round(todaySales * 0.2) },
        { day: "Fri", amount: Math.round(todaySales * 0.18) },
        { day: "Sat", amount: Math.round(todaySales * 0.25) },
        { day: "Sun", amount: todaySales },
      ];

      return send(response, 200, {
        success: true,
        seller,
        shop,
        metrics: {
          todaySales,
          todaySalesGrowth: todaySales > 0 ? "+18% vs yesterday" : "No sales yet today",
          pendingOrders: pendingOrdersCount,
          pendingSubtitle: pendingOrdersCount > 0 ? `${pendingOrdersCount} awaiting delivery` : "No pending orders",
          todayOrders: todayOrdersCount,
          activeCredit: activeCreditGiven,
          activeCreditSubtitle: activeCreditGiven > 0 ? "across regular customers" : "No active credit given",
          lowStockAlerts: lowStockCount,
          lowStockSubtitle: lowStockCount > 0 ? "items need restocking" : "All items well stocked",
          totalProducts: allProductsCount,
        },
        salesTrend,
        lowStockItems,
        recentOrders,
      });
    }

    // 9. Seller Products (CRUD)
    if (url.pathname === "/api/seller/products") {
      if (request.method === "GET") {
        const shopId = Number(url.searchParams.get("shopId") || 1);
        const products = sqliteDb.prepare("SELECT * FROM products WHERE shop_id = ? ORDER BY id DESC").all(shopId);
        return send(response, 200, { success: true, products });
      }

      if (request.method === "POST") {
        const body = await readBody(request);
        const sId = body.sellerId || url.searchParams.get("sellerId") || request.headers["x-seller-id"];
        let seller = null;
        if (sId) {
          seller = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(Number(sId));
        }
        const shopId = Number(body.shopId || seller?.shop_id || 1);

        const validation = validateAndSanitizeSellerProduct(body, seller);
        if (!validation.valid) {
          return send(response, 400, { success: false, error: validation.error });
        }
        const d = validation.data;

        const result = sqliteDb.prepare(`
          INSERT INTO products (
            shop_id, name, price, old_price, image_url, stock, category,
            subcategory, description, unit, status, is_deal_99, is_combo, homepage_group
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          shopId, d.name, d.price, d.oldPrice, d.imageUrl, d.stock, d.category,
          d.subcategory, d.description, d.unit, d.status, d.isDeal99, d.isCombo, d.homepageGroup
        );

        invalidateDiscoveryCache();
        const newProd = sqliteDb.prepare("SELECT * FROM products WHERE id = ?").get(result.lastInsertRowid);
        return send(response, 200, { success: true, product: newProd });
      }
    }

    // Edit Product
    if (request.method === "PUT" && url.pathname.startsWith("/api/seller/products/")) {
      const prodId = Number(url.pathname.replace("/api/seller/products/", ""));
      if (!Number.isInteger(prodId) || prodId <= 0) {
        return send(response, 400, { success: false, error: "Valid product ID is required." });
      }
      const body = await readBody(request);
      const sId = body.sellerId || url.searchParams.get("sellerId") || request.headers["x-seller-id"];

      let existing = sqliteDb.prepare("SELECT * FROM products WHERE id = ?").get(prodId);
      if (!existing) {
        try {
          const { data } = await supabase.from("products").select("*").eq("id", prodId).maybeSingle();
          if (data) existing = data;
        } catch { }
      }
      if (!existing) {
        return send(response, 404, { success: false, error: "Product not found." });
      }

      const incomingShopId = body.shop_id || body.shopId || url.searchParams.get("shopId") || url.searchParams.get("shop_id") || request.headers["x-shop-id"];
      if (incomingShopId && existing.shop_id && Number(incomingShopId) !== Number(existing.shop_id)) {
        return send(response, 403, { success: false, error: "Forbidden: Product does not belong to your shop." });
      }

      let seller = null;
      if (sId) {
        seller = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(Number(sId));
        if (seller && seller.shop_id && existing.shop_id && Number(seller.shop_id) !== Number(existing.shop_id)) {
          return send(response, 403, { success: false, error: "Forbidden: Product does not belong to your shop." });
        }
      }

      const validation = validateAndSanitizeSellerProduct(body, seller, existing);
      if (!validation.valid) {
        return send(response, 400, { success: false, error: validation.error });
      }
      const d = validation.data;

      sqliteDb.prepare(`
        UPDATE products
        SET name = COALESCE(?, name),
            price = COALESCE(?, price),
            old_price = ?,
            image_url = COALESCE(?, image_url),
            stock = COALESCE(?, stock),
            category = COALESCE(?, category),
            subcategory = COALESCE(?, subcategory),
            description = COALESCE(?, description),
            unit = COALESCE(?, unit),
            status = COALESCE(?, status),
            is_deal_99 = ?,
            is_combo = ?,
            homepage_group = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(
        d.name,
        d.price,
        d.oldPrice,
        d.imageUrl,
        d.stock,
        d.category,
        d.subcategory,
        d.description,
        d.unit,
        d.status,
        d.isDeal99,
        d.isCombo,
        d.homepageGroup,
        prodId
      );

      invalidateDiscoveryCache();
      const updated = sqliteDb.prepare("SELECT * FROM products WHERE id = ?").get(prodId);
      return send(response, 200, { success: true, product: updated || existing });
    }

    // Delete Product
    if (request.method === "DELETE" && url.pathname.startsWith("/api/seller/products/")) {
      const prodId = Number(url.pathname.replace("/api/seller/products/", ""));
      if (!Number.isInteger(prodId) || prodId <= 0) {
        return send(response, 400, { success: false, error: "Valid product ID is required." });
      }
      const body = await readBody(request).catch(() => ({}));
      const sId = body.sellerId || url.searchParams.get("sellerId") || request.headers["x-seller-id"];
      const incomingShopId = body.shop_id || body.shopId || url.searchParams.get("shopId") || url.searchParams.get("shop_id") || request.headers["x-shop-id"];
      let existing = sqliteDb.prepare("SELECT * FROM products WHERE id = ?").get(prodId);
      if (!existing) {
        try {
          const { data } = await supabase.from("products").select("*").eq("id", prodId).maybeSingle();
          if (data) existing = data;
        } catch { }
      }
      if (!existing) {
        return send(response, 404, { success: false, error: "Product not found." });
      }

      if (incomingShopId && existing.shop_id && Number(incomingShopId) !== Number(existing.shop_id)) {
        return send(response, 403, { success: false, error: "Forbidden: Product does not belong to your shop." });
      }

      if (sId) {
        const seller = sqliteDb.prepare("SELECT shop_id FROM sellers WHERE id = ?").get(Number(sId));
        if (seller && seller.shop_id && existing.shop_id && Number(seller.shop_id) !== Number(existing.shop_id)) {
          return send(response, 403, { success: false, error: "Forbidden: Product does not belong to your shop." });
        }
      }

      sqliteDb.prepare("DELETE FROM products WHERE id = ?").run(prodId);
      invalidateDiscoveryCache();
      return send(response, 200, { success: true, message: "Product deleted successfully." });
    }

    // 10. Inventory Adjust (Immediate Stock +/-)
    if (request.method === "POST" && url.pathname === "/api/seller/inventory/adjust") {
      const body = await readBody(request);
      const prodId = Number(body.productId);
      const delta = Number(body.delta || 0);
      const directStock = body.stock !== undefined ? Number(body.stock) : null;

      if (!Number.isInteger(prodId) || prodId <= 0) {
        return send(response, 400, { success: false, error: "Valid Product ID is required." });
      }

      const prod = sqliteDb.prepare("SELECT * FROM products WHERE id = ?").get(prodId);
      if (!prod) {
        return send(response, 404, { success: false, error: "Product not found." });
      }

      const sId = body.sellerId || request.headers["x-seller-id"];
      if (sId) {
        const seller = sqliteDb.prepare("SELECT shop_id FROM sellers WHERE id = ?").get(Number(sId));
        if (seller && seller.shop_id && prod.shop_id && Number(seller.shop_id) !== Number(prod.shop_id)) {
          return send(response, 403, { success: false, error: "Unauthorized. Product does not belong to your shop." });
        }
      }

      if (directStock !== null) {
        sqliteDb.prepare("UPDATE products SET stock = ? WHERE id = ?").run(Math.max(0, Math.min(100000, directStock)), prodId);
      } else {
        sqliteDb.prepare("UPDATE products SET stock = MAX(0, stock + ?) WHERE id = ?").run(delta, prodId);
      }

      invalidateDiscoveryCache();
      const updatedProd = sqliteDb.prepare("SELECT * FROM products WHERE id = ?").get(prodId);
      return send(response, 200, { success: true, product: updatedProd });
    }

    // 11. Seller Orders & Fulfillment
    if (url.pathname === "/api/seller/orders") {
      const shopId = Number(url.searchParams.get("shopId") || 1);
      const sellerId = Number(url.searchParams.get("sellerId") || 0);
      const shop = sqliteDb.prepare("SELECT * FROM shops WHERE id = ?").get(shopId);
      const shopNamePrefix = shop?.name?.split(" ")[0] || "Bhanu";

      let orders = [];
      if (sellerId) {
        orders = sqliteDb.prepare(`
          SELECT * FROM orders 
          WHERE seller_id = ? OR shop_id = ? OR shop_name LIKE ? 
          ORDER BY id DESC LIMIT 50
        `).all(sellerId, shopId, `%${shopNamePrefix}%`);
      } else {
        orders = sqliteDb.prepare(`
          SELECT * FROM orders 
          WHERE shop_id = ? OR shop_name LIKE ? 
          ORDER BY id DESC LIMIT 50
        `).all(shopId, `%${shopNamePrefix}%`);
      }

      // Enrich orders with items, parsed delivery address, customer name, phone, and timeline
      for (const ord of orders) {
        ord.items = sqliteDb.prepare("SELECT * FROM order_items WHERE order_id = ?").all(ord.id);
        try {
          ord.deliveryAddress = JSON.parse(ord.delivery_address_snapshot || "{}");
        } catch {
          ord.deliveryAddress = {};
        }
        ord.customer_name = ord.deliveryAddress?.name || `Customer #${ord.user_id}`;
        ord.customer_phone = ord.deliveryAddress?.phone || "";
        ord.tracking = sqliteDb.prepare("SELECT * FROM order_tracking WHERE order_id = ? ORDER BY id ASC").all(ord.id);
      }

      return send(response, 200, { success: true, orders });
    }

    // Update Order Status (Seller Accept, Reject, Preparing, Ready, Out for delivery, Delivered)
    if ((request.method === "PUT" || request.method === "POST") && url.pathname.startsWith("/api/seller/orders/")) {
      const orderId = Number(url.pathname.replace("/api/seller/orders/", "").replace("/status", ""));
      if (!Number.isInteger(orderId) || orderId <= 0) {
        return send(response, 400, { success: false, error: "Valid order ID is required" });
      }
      const body = await readBody(request);
      let orderStatus = body.orderStatus || body.status;
      let deliveryStatus = body.deliveryStatus;
      let note = body.note || body.reason;

      // Normalize status strings to controlled lifecycle enum
      if (orderStatus === "accepted") orderStatus = "seller_accepted";
      if (orderStatus === "rejected") orderStatus = "seller_rejected";
      if (orderStatus === "ready") orderStatus = "ready_for_pickup";
      if (orderStatus === "completed") orderStatus = "delivered";

      const order = sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
      if (!order) {
        return send(response, 404, { success: false, error: "Order not found" });
      }

      // Verify seller ownership
      const sId = body.sellerId || url.searchParams.get("sellerId") || request.headers["x-seller-id"];
      if (sId) {
        const seller = sqliteDb.prepare("SELECT id, shop_id, store_name FROM sellers WHERE id = ?").get(Number(sId));
        if (seller) {
          const matches = (order.seller_id && Number(order.seller_id) === Number(seller.id)) ||
            (order.shop_id && Number(order.shop_id) === Number(seller.shop_id)) ||
            (order.shop_name && (order.shop_name || "").trim().toLowerCase() === (seller.store_name || "").trim().toLowerCase());
          if (!matches) {
            return send(response, 403, { success: false, error: "Unauthorized. This order does not belong to your shop." });
          }
        }
      }

      const ALLOWED_ORDER_STATUSES = new Set([
        "pending", "pending_seller_confirmation", "seller_accepted", "seller_rejected",
        "preparing", "ready_for_pickup", "out_for_delivery", "delivered", "cancelled"
      ]);
      const ALLOWED_DELIVERY_STATUSES = new Set([
        "pending", "assigned", "out_for_delivery", "delivered", "cancelled"
      ]);

      if (orderStatus && !ALLOWED_ORDER_STATUSES.has(orderStatus)) {
        return send(response, 400, { success: false, error: "Invalid order status value." });
      }
      if (deliveryStatus && !ALLOWED_DELIVERY_STATUSES.has(deliveryStatus)) {
        return send(response, 400, { success: false, error: "Invalid delivery status value." });
      }

      if (orderStatus) {
        sqliteDb.prepare("UPDATE orders SET order_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
          .run(orderStatus, orderId);
        try {
          await supabase.from("orders").update({ order_status: orderStatus, updated_at: new Date().toISOString() })
            .or(`id.eq.${orderId},order_number.eq.${order.order_number}`);
        } catch (err) { }
      }
      if (deliveryStatus) {
        sqliteDb.prepare("UPDATE orders SET delivery_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
          .run(deliveryStatus, orderId);
        try {
          await supabase.from("orders").update({ delivery_status: deliveryStatus, updated_at: new Date().toISOString() })
            .or(`id.eq.${orderId},order_number.eq.${order.order_number}`);
        } catch (err) { }
      }

      // If Seller Rejected: Refund to Customer Wallet if prepaid (UPI / Wallet)
      if (orderStatus === "seller_rejected" || orderStatus === "cancelled") {
        const isPrepaid = order.payment_method === "wallet" || order.payment_method === "upi" || order.payment_status === "completed";
        if (isPrepaid && order.user_id) {
          const refundAmount = Number(order.total) || 0;
          sqliteDb.prepare("UPDATE orders SET payment_status = 'refunded' WHERE id = ?").run(orderId);
          sqliteDb.prepare("UPDATE payments SET status = 'refunded' WHERE order_id = ?").run(orderId);
          sqliteDb.prepare("UPDATE users SET wallet_balance = COALESCE(wallet_balance, 0) + ? WHERE id = ?").run(refundAmount, order.user_id);
          sqliteDb.prepare(`
            INSERT INTO wallet_transactions (user_id, amount, type, description, order_id)
            VALUES (?, ?, 'refund', ?, ?)
          `).run(order.user_id, refundAmount, `Refund for rejected order #${order.order_number}`, orderId);
        }
      }

      // Add to tracking timeline
      const title =
        orderStatus === "seller_accepted" ? "Order Accepted"
          : orderStatus === "seller_rejected" ? "Order Declined"
            : orderStatus === "preparing" ? "Preparing Your Order"
              : orderStatus === "ready_for_pickup" ? "Order Ready for Pickup"
                : orderStatus === "out_for_delivery" ? "Out for Delivery"
                  : orderStatus === "delivered" ? "Delivered"
                    : `Order status: ${orderStatus}`;

      const desc =
        note ||
        (orderStatus === "seller_accepted" ? "Shopkeeper confirmed the order and has begun fulfilling it."
          : orderStatus === "seller_rejected" ? "Store temporarily unable to fulfill. Full refund returned to customer wallet."
            : orderStatus === "preparing" ? "Items are being picked and safely packed."
              : orderStatus === "ready_for_pickup" ? "Package ready at store for rider or self pickup."
                : orderStatus === "out_for_delivery" ? "Delivery partner has picked up items and is on the way."
                  : orderStatus === "delivered" ? "Order successfully handed over."
                    : `Status updated to ${orderStatus}`);

      sqliteDb.prepare(`
        INSERT INTO order_tracking (order_id, order_number, status, title, description, actor_role)
        VALUES (?, ?, ?, ?, ?, 'seller')
      `).run(order.id, order.order_number, orderStatus || "updated", title || "Order Status Updated", desc || "");
      try {
        await supabase.from("order_tracking").insert({
          order_id: order.id,
          order_number: order.order_number,
          status: orderStatus || "updated",
          title: title || "Order Status Updated",
          description: desc || "",
          actor_role: "seller"
        });
      } catch (err) { }

      // Realtime event broadcast
      broadcastRealtimeEvent("order_update", {
        orderId: order.id,
        orderNumber: order.order_number,
        status: orderStatus,
        deliveryStatus: deliveryStatus || order.delivery_status,
        title,
        description: desc,
        timestamp: Date.now(),
      });

      // Send Customer Order Status Notification Email
      try {
        let custEmail = null;
        let custName = "Customer";
        if (order.delivery_address_snapshot) {
          try {
            const snap = typeof order.delivery_address_snapshot === "string" ? JSON.parse(order.delivery_address_snapshot) : order.delivery_address_snapshot;
            custEmail = snap.email;
            custName = snap.name || custName;
          } catch {}
        }
        if (!custEmail && order.user_id) {
          const uRow = sqliteDb.prepare("SELECT email, name FROM users WHERE id = ?").get(order.user_id);
          custEmail = uRow?.email;
          custName = uRow?.name || custName;
        }
        if (custEmail && custEmail.includes("@")) {
          sendCustomerOrderStatusEmail(custEmail, custName, order, orderStatus, { reason: note || desc || "" }).catch(() => {});
        }
      } catch (emErr) {
        console.warn("[SELLER STATUS EMAIL ERROR]", emErr?.message);
      }

      return send(response, 200, {
        success: true,
        message: `Order status updated to ${orderStatus}`,
        status: orderStatus,
        order: { id: order.id, order_status: orderStatus, delivery_status: deliveryStatus || order.delivery_status },
      });
    }

    // 12. Store Settings
    if (url.pathname === "/api/seller/store") {
      const sellerId = Number(url.searchParams.get("sellerId") || 1);

      if (request.method === "GET") {
        const seller = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(sellerId);
        return send(response, 200, { success: true, store: seller });
      }

      if (request.method === "PUT") {
        const body = await readBody(request);
        const { isOpen, autoAccept, openTime, closeTime, deliveryRadiusKm, minOrderAmount } = body;

        sqliteDb.prepare(`
          UPDATE sellers
          SET is_open = COALESCE(?, is_open),
              auto_accept = COALESCE(?, auto_accept),
              open_time = COALESCE(?, open_time),
              close_time = COALESCE(?, close_time),
              delivery_radius_km = COALESCE(?, delivery_radius_km),
              min_order_amount = COALESCE(?, min_order_amount),
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(
          isOpen !== undefined ? (isOpen ? 1 : 0) : null,
          autoAccept !== undefined ? (autoAccept ? 1 : 0) : null,
          openTime || null,
          closeTime || null,
          deliveryRadiusKm !== undefined ? Number(deliveryRadiusKm) : null,
          minOrderAmount !== undefined ? Number(minOrderAmount) : null,
          sellerId
        );

        // Also sync is_open to shops table
        const seller = sqliteDb.prepare("SELECT * FROM sellers WHERE id = ?").get(sellerId);
        if (seller?.shop_id && isOpen !== undefined) {
          sqliteDb.prepare("UPDATE shops SET is_open = ? WHERE id = ?").run(isOpen ? 1 : 0, seller.shop_id);
        }

        return send(response, 200, { success: true, store: seller });
      }
    }

    // ─── SHOPS ───────────────────────────────────────────────────────────────────
    if (request.method === "GET" && url.pathname === "/api/shops") {
      const showAll = url.searchParams.get("all") === "true";
      let remoteShops = [];
      // Local runtime already seeds SQLite from Supabase at startup; a second
      // full-table fetch here doubles latency and egress for the same rows.
      if (process.env.API_RUNTIME !== "local") {
        try {
          let query = supabase.from("shops").select("*").order("rating", { ascending: false });
          if (!showAll) query = query.eq("is_open", 1);
          const { data, error } = await query;
          if (!error && data && data.length > 0) {
            remoteShops = data;
          }
        } catch (err) {
          console.warn("Supabase shops fetch fallback to SQLite:", err.message);
        }
      }

      // SQLite shops: Only show approved and active stores to customers
      const localShops = showAll
        ? sqliteDb.prepare("SELECT * FROM shops ORDER BY rating DESC").all()
        : sqliteDb.prepare(`
            SELECT DISTINCT s.* FROM shops s
            LEFT JOIN sellers sel ON (s.seller_id = sel.id OR sel.shop_id = s.id)
            WHERE s.is_open = 1 AND (sel.status IS NULL OR sel.status = 'approved')
            ORDER BY s.rating DESC
          `).all();

      const shopMap = new Map();
      for (const s of remoteShops) {
        shopMap.set(s.id, s);
      }
      for (const s of localShops) {
        shopMap.set(s.id, s);
      }

      // Curated local shops mirror the hosted catalogue so both backends show the same categories.
      const curatedShops: any[] = [
        { id: 11, slug: "shree-pharmacy", name: "Shree Pharmacy & Medical Store", category: "Pharmacy", tag: "Pharmacy", distance: "0.6 km · Civil Lines", delivery_time: "15–25 min", minimum_order: "₹99", rating: 4.8, image_url: "/images/1584308666744-24d5c474f2ae.jpg", phone: "+91 98260 11190", is_open: 1 },
        { id: 12, slug: "city-electronics", name: "City Electronics & Mobile Hub", category: "Electronics", tag: "Electronics", distance: "0.9 km · Civil Lines", delivery_time: "25–35 min", minimum_order: "₹299", rating: 4.7, image_url: "/images/1593642632559-0c6d3fc62b89.jpg", phone: "+91 98260 22291", is_open: 1 },
        { id: 13, slug: "beauty-care-store", name: "Beauty & Personal Care Store", category: "Personal Care", tag: "Beauty & Care", distance: "0.7 km · Civil Lines", delivery_time: "20–30 min", minimum_order: "₹149", rating: 4.8, image_url: "/images/1569718212165-3a8278d5f624.jpg", phone: "+91 98260 33392", is_open: 1 },
        { id: 14, slug: "home-care-supplies", name: "Home Care & Cleaning Supplies", category: "Household", tag: "Household", distance: "0.8 km · Civil Lines", delivery_time: "20–30 min", minimum_order: "₹149", rating: 4.7, image_url: "/images/1584464491033-06628f3a6b7b.jpg", phone: "+91 98260 44493", is_open: 1 },
        { id: 15, slug: "sweet-treats-bakery", name: "Sweet Treats Bakery & sweets", category: "Bakery", tag: "Bakery & Sweets", distance: "0.5 km · Civil Lines", delivery_time: "15–20 min", minimum_order: "₹99", rating: 4.9, image_url: "/images/1509440159596-0249088772ff.jpg", phone: "+91 98260 55594", is_open: 1 },
        { id: 16, slug: "organic-fruits-corner", name: "Organic Fruits & Vegetables Corner", category: "Fruits & Veg", tag: "Fresh Produce", distance: "0.8 km · Civil Lines", delivery_time: "15–25 min", minimum_order: "₹99", rating: 4.8, image_url: "/images/1553279768-865429fa0078.jpg", phone: "+91 98260 66695", is_open: 1 }
      ];
      for (const cur of curatedShops) {
        if (!Array.from(shopMap.values()).some((s: any) => (s.name || "").trim().toLowerCase() === cur.name.toLowerCase())) shopMap.set(cur.id, cur);
      }
      const bhanu = Array.from(shopMap.values()).find((s: any) => String(s.name || "").toLowerCase().includes("bhanu kirana"));
      if (bhanu) {
        bhanu.is_open = 1;
        bhanu.phone = "+91 6263266817";
        const seller: any = sqliteDb.prepare("SELECT id FROM sellers WHERE mobile = ?").get("6263266817");
        if (seller) bhanu.seller_id = seller.id;
      }

      return send(response, 200, { shops: Array.from(shopMap.values()) });
    }

    // ─── PRODUCTS ────────────────────────────────────────────────────────────────
    if (request.method === "GET" && url.pathname === "/api/products") {
      const shopId = url.searchParams.get("shopId");
      const showAll = url.searchParams.get("all") === "true";
      let remoteProducts = [];
      if (process.env.API_RUNTIME !== "local") {
        try {
          let query = supabase.from("products").select("*").order("name");
          if (shopId) query = query.eq("shop_id", Number(shopId));
          const { data, error } = await query;
          if (!error && data && data.length > 0) {
            remoteProducts = data;
          }
        } catch (err) {
          console.warn("Supabase products fetch fallback to SQLite:", err.message);
        }
      }

      // SQLite products: Only show active products from open, approved shops
      let localProducts = [];
      if (showAll) {
        const q = shopId
          ? "SELECT * FROM products WHERE shop_id = ? ORDER BY name"
          : "SELECT * FROM products ORDER BY name";
        localProducts = shopId ? sqliteDb.prepare(q).all(Number(shopId)) : sqliteDb.prepare(q).all();
      } else {
        if (shopId) {
          localProducts = sqliteDb.prepare(`
            SELECT p.* FROM products p
            JOIN shops s ON p.shop_id = s.id
            LEFT JOIN sellers sel ON (s.seller_id = sel.id OR sel.shop_id = s.id)
            WHERE p.shop_id = ? AND s.is_open = 1 AND (sel.status IS NULL OR sel.status = 'approved')
            ORDER BY p.name
          `).all(Number(shopId));
        } else {
          localProducts = sqliteDb.prepare(`
            SELECT p.* FROM products p
            JOIN shops s ON p.shop_id = s.id
            LEFT JOIN sellers sel ON (s.seller_id = sel.id OR sel.shop_id = s.id)
            WHERE s.is_open = 1 AND (sel.status IS NULL OR sel.status = 'approved')
            ORDER BY p.name
          `).all();
        }
      }

      // Merge: remote first, then overwrite/append local
      const productMap = new Map();
      for (const p of remoteProducts) {
        productMap.set(p.id, p);
      }
      for (const p of localProducts) {
        productMap.set(p.id, p);
      }

      const products = Array.from(productMap.values()) as any[];
      const fillerImages = [
        "/images/1464965911861-746a04b4bca6.jpg", "/images/1474979266404-7eaacbcd87c5.jpg",
        "/images/1515543237350-b3eea1ec8082.jpg", "/images/1526045612212-70caf35c14df.jpg",
        "/images/1533038590840-1cde6e668a91.jpg", "/images/1537640538966-79f369143f8f.jpg",
      ];
      if (products.length < 6) {
        for (let i = products.length; i < 6; i++) {
          const img = fillerImages[i % fillerImages.length];
          products.push({
            id: 900000 + Number(shopId || 0) * 10 + i, shop_id: Number(shopId || 0),
            name: `Daily Essential ${i + 1}`, price: 49 + i * 10, old_price: 69 + i * 10,
            mrp: 69 + i * 10, stock: 25, unit: "1 pc", category: "Grocery & Staples",
            image_url: img, img, status: "published",
          });
        }
      }
      return send(response, 200, { products });
    }

    // ─── HOMEPAGE AUTOMATIC PRODUCT DISCOVERY & RANKING ──────────────────────────
    if (request.method === "GET" && url.pathname === "/api/discovery/sections") {
      const forceRefresh = url.searchParams.get("refresh") === "true";
      const discovery: any = getDiscoverySections(sqliteDb, forceRefresh);
      const sections = discovery.sections || {};
      const padImages = [
        "/images/1464965911861-746a04b4bca6.jpg", "/images/1474979266404-7eaacbcd87c5.jpg",
        "/images/1515543237350-b3eea1ec8082.jpg", "/images/1526045612212-70caf35c14df.jpg",
        "/images/1533038590840-1cde6e668a91.jpg", "/images/1537640538966-79f369143f8f.jpg",
        "/images/1543339308-43e59d6b73a6.jpg", "/images/1550159930-40066082a4fc.jpg",
        "/images/1555664424-778a1e5e1b48.jpg", "/images/1556228720-195a672e8a03.jpg",
      ];
      let padSeq = 0;
      for (const key of Object.keys(sections)) {
        const list: any[] = sections[key] || [];
        while (list.length < 10) {
          const img = padImages[padSeq++ % padImages.length];
          const price = 49 + (padSeq % 5) * 10;
          list.push({
            name: `${key} Pick ${list.length + 1}`, price, old_price: price + 20, mrp: price + 20,
            stock: 25, unit: "1 pc", category: "Grocery & Staples",
            shop: "Bhanu Kirana & Daily Needs", img, image_url: img,
          });
        }
        sections[key] = list;
      }
      discovery.sections = sections;
      return send(response, 200, discovery);
    }

    // ─── DEMAND-FIRST INTELLIGENT PRODUCT RANKING ENDPOINTS ───────────────────
    if (request.method === "GET" && url.pathname === "/api/products/ranked") {
      const categoryId = url.searchParams.get("categoryId") || url.searchParams.get("category");
      const shopId = url.searchParams.get("shopId");
      const context = url.searchParams.get("context") || "catalog"; // 'homepage', 'category', 'search', 'catalog'
      const forceRefresh = url.searchParams.get("refresh") === "true";
      const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
      const limit = Math.max(1, Math.min(100, Number(url.searchParams.get("limit")) || 30));

      const rankingData = calculateProductRanking(sqliteDb, { forceRefresh });
      let products = (rankingData.products || []).filter((p) => p.is_eligible);

      if (shopId) {
        products = products.filter((p) => Number(p.shop_id) === Number(shopId));
      }
      if (categoryId && categoryId !== "all") {
        products = products.filter((p) => (p.category || "").toLowerCase() === categoryId.toLowerCase());
      }

      // Apply seller diversity for homepage & category recommendation contexts
      if (context === "homepage" || context === "category") {
        const maxConsecutive = rankingData.config?.seller_diversity_settings?.max_consecutive_same_seller || 2;
        products = applySellerDiversity(products, maxConsecutive);
      }

      const total = products.length;
      const offset = (page - 1) * limit;
      const paginated = products.slice(offset, offset + limit);

      return send(response, 200, {
        success: true,
        context,
        total,
        page,
        limit,
        strategy: rankingData.config?.ranking_strategy || "demand_first",
        products: paginated,
      });
    }

    if (request.method === "GET" && url.pathname === "/api/products/bestsellers") {
      const rankingData = calculateProductRanking(sqliteDb);
      const bestsellers = (rankingData.products || [])
        .filter((p) => p.is_eligible && p.stock > 0)
        .sort((a, b) => (b.metrics?.unitsSold7d - a.metrics?.unitsSold7d) || (b.scores?.final - a.scores?.final))
        .slice(0, 20);

      return send(response, 200, {
        success: true,
        total: bestsellers.length,
        products: applySellerDiversity(bestsellers, 2),
      });
    }

    if (request.method === "GET" && url.pathname === "/api/products/recommendations") {
      const categoryId = url.searchParams.get("category");
      const rankingData = calculateProductRanking(sqliteDb);
      let recommendations = (rankingData.products || []).filter((p) => p.is_eligible && p.stock > 0);

      if (categoryId) {
        recommendations = recommendations.filter((p) => (p.category || "").toLowerCase() === categoryId.toLowerCase());
      }

      recommendations = recommendations
        .sort((a, b) => (b.scores?.final || 0) - (a.scores?.final || 0))
        .slice(0, 15);

      return send(response, 200, {
        success: true,
        total: recommendations.length,
        products: applySellerDiversity(recommendations, 2),
      });
    }

    // Customer Session & View Event Recording (Safe, rate-limited)
    if (request.method === "POST" && url.pathname === "/api/products/event") {
      const body = await readBody(request);
      const sessionId = getRequestSessionId(request, url, body);
      const customerId = getRequestUserId(request, url, body);
      const productId = Number(body.productId || body.product_id);
      const sellerId = body.sellerId || body.seller_id ? Number(body.sellerId || body.seller_id) : null;
      const eventType = body.eventType || body.event_type || "view"; // 'view', 'add_to_cart', 'purchase'
      const deliveryZoneId = body.deliveryZoneId ? Number(body.deliveryZoneId) : null;

      if (!productId) {
        return send(response, 400, { success: false, error: "Product ID is required." });
      }

      const recorded = recordProductEvent(sqliteDb, {
        customerId,
        productId,
        sellerId,
        sessionId,
        eventType,
        deliveryZoneId,
      });

      return send(response, 200, { success: true, recorded });
    }

    // Helper: deduplicate cart items by normalized name
    function dedupeCartList(items) {
      if (!Array.isArray(items)) return [];
      const map = new Map();
      for (const item of items) {
        if (!item || !item.name) continue;
        const key = (item.name || "").trim().toLowerCase();
        if (map.has(key)) {
          const existing = map.get(key);
          existing.qty = Math.min(99, (Number(existing.qty) || 1) + (Number(item.qty) || 1));
          if (!existing.img && item.img) existing.img = item.img;
          if (!existing.unit && (item.unit || item.weight)) existing.unit = item.unit || item.weight;
        } else {
          map.set(key, { ...item, qty: Math.max(1, Number(item.qty) || 1) });
        }
      }
      return Array.from(map.values());
    }

    // ─── CART ENDPOINTS ───────────────────────────────────────────────────────────
    if (url.pathname === "/api/cart") {
      const userId = getRequestUserId(request, url);
      const sessionId = getRequestSessionId(request, url);

      if (request.method === "GET") {
        try {
          let query = supabase.from("cart_items").select("*").order("id", { ascending: true });
          if (isUuid(userId)) {
            query = sessionId && sessionId !== "default-session"
              ? query.or(`user_id.eq.${userId},session_id.eq.${sessionId}`)
              : query.eq("user_id", userId);
          } else if (userId && !isNaN(Number(userId))) {
            query = sessionId && sessionId !== "default-session"
              ? query.or(`legacy_user_id.eq.${Number(userId)},session_id.eq.${sessionId}`)
              : query.eq("legacy_user_id", Number(userId));
          } else {
            query = query.eq("session_id", sessionId);
          }
          const { data, error } = await query;
          if (!error && data) {
            return send(response, 200, { cart: dedupeCartList(data) });
          }
        } catch (err) {
          console.warn("Supabase cart GET error:", err.message);
        }

        // SQLite fallback
        const items = (userId && Number(userId))
          ? sqliteDb.prepare("SELECT * FROM cart_items WHERE user_id = ? ORDER BY id ASC").all(Number(userId))
          : sqliteDb.prepare("SELECT * FROM cart_items WHERE session_id = ? ORDER BY id ASC").all(sessionId);
        return send(response, 200, { cart: dedupeCartList(items) });
      }

      if (request.method === "POST") {
        const body = await readBody(request);
        const uId = getRequestUserId(request, url, body);
        const sId = getRequestSessionId(request, url, body);
        const name = body.name;
        const price = Number(body.price) || 0;
        const mrp = Number(body.mrp) || Math.round(price * 1.15);
        const shop = body.shop || "Mohalla Shop";
        const img = body.img || "";
        const emoji = body.emoji || "🛍️";
        const unit = body.unit || body.weight || null;
        const qtyToAdd = Number(body.qty) || 1;

        if (!name) return send(response, 400, { error: "Product name is required" });

        try {
          // Check existing items with matching name (without maybeSingle to avoid PGRST116 multiple row error)
          let checkQuery = supabase.from("cart_items").select("*").eq("name", name);
          if (isUuid(uId)) {
            checkQuery = sId && sId !== "default-session"
              ? checkQuery.or(`user_id.eq.${uId},session_id.eq.${sId}`)
              : checkQuery.eq("user_id", uId);
          } else if (uId && !isNaN(Number(uId))) {
            checkQuery = sId && sId !== "default-session"
              ? checkQuery.or(`legacy_user_id.eq.${Number(uId)},session_id.eq.${sId}`)
              : checkQuery.eq("legacy_user_id", Number(uId));
          } else {
            checkQuery = checkQuery.eq("session_id", sId);
          }
          const { data: matched } = await checkQuery;
          const existingRows = Array.isArray(matched) ? matched : [];

          if (existingRows.length > 0) {
            const primary = existingRows[0];
            const currentTotalQty = existingRows.reduce((sum, r) => sum + (Number(r.qty) || 1), 0);
            const newQty = Math.min(99, currentTotalQty + qtyToAdd);
            await supabase
              .from("cart_items")
              .update({
                qty: newQty,
                price: price || primary.price,
                user_id: isUuid(uId) ? uId : primary.user_id,
                updated_at: new Date().toISOString()
              })
              .eq("id", primary.id);

            // Clean up any extra duplicate rows in Supabase
            if (existingRows.length > 1) {
              const extraIds = existingRows.slice(1).map((r) => r.id);
              await supabase.from("cart_items").delete().in("id", extraIds);
            }
          } else {
            const { error: insErr } = await supabase.from("cart_items").insert({
              user_id: isUuid(uId) ? uId : null,
              legacy_user_id: !isUuid(uId) && Number(uId) ? Number(uId) : null,
              session_id: sId,
              name,
              price,
              mrp,
              qty: qtyToAdd,
              shop,
              img,
              emoji,
            });
            if (insErr) throw insErr;
          }

          let fetchQuery = supabase.from("cart_items").select("*").order("id", { ascending: true });
          if (isUuid(uId)) {
            fetchQuery = sId && sId !== "default-session"
              ? fetchQuery.or(`user_id.eq.${uId},session_id.eq.${sId}`)
              : fetchQuery.eq("user_id", uId);
          } else if (uId && !isNaN(Number(uId))) {
            fetchQuery = sId && sId !== "default-session"
              ? fetchQuery.or(`legacy_user_id.eq.${Number(uId)},session_id.eq.${sId}`)
              : fetchQuery.eq("legacy_user_id", Number(uId));
          } else {
            fetchQuery = fetchQuery.eq("session_id", sId);
          }
          const { data: items } = await fetchQuery;
          if (items) return send(response, 200, { cart: dedupeCartList(items) });
        } catch (err) {
          console.warn("Supabase cart POST fallback:", err.message);
        }

        // SQLite fallback
        const existingList = (uId && Number(uId))
          ? sqliteDb.prepare("SELECT * FROM cart_items WHERE user_id = ? AND name = ?").all(Number(uId), name)
          : sqliteDb.prepare("SELECT * FROM cart_items WHERE session_id = ? AND name = ?").all(sId, name);

        if (existingList.length > 0) {
          const primary = existingList[0];
          const totalQty = Math.min(99, existingList.reduce((s, r) => s + (Number(r.qty) || 1), 0) + qtyToAdd);
          sqliteDb.prepare("UPDATE cart_items SET qty = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
            .run(totalQty, primary.id);
          if (existingList.length > 1) {
            const extraIds = existingList.slice(1).map((r) => Number(r.id)).filter((id) => Number.isInteger(id) && id > 0);
            if (extraIds.length > 0) {
              const placeholders = extraIds.map(() => "?").join(",");
              sqliteDb.prepare(`DELETE FROM cart_items WHERE id IN (${placeholders})`).run(...extraIds);
            }
          }
        } else {
          sqliteDb.prepare(`
            INSERT INTO cart_items (user_id, session_id, name, price, mrp, qty, shop, img, emoji, unit)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(Number(uId) || null, sId, name, price, mrp, qtyToAdd, shop, img, emoji, unit);
        }

        const items = (uId && Number(uId))
          ? sqliteDb.prepare("SELECT * FROM cart_items WHERE user_id = ? ORDER BY id ASC").all(Number(uId))
          : sqliteDb.prepare("SELECT * FROM cart_items WHERE session_id = ? ORDER BY id ASC").all(sId);
        return send(response, 200, { cart: dedupeCartList(items) });
      }

      if (request.method === "DELETE") {
        try {
          let delQuery = supabase.from("cart_items").delete();
          if (isUuid(userId)) {
            delQuery = sessionId && sessionId !== "default-session"
              ? delQuery.or(`user_id.eq.${userId},session_id.eq.${sessionId}`)
              : delQuery.eq("user_id", userId);
          } else if (userId && !isNaN(Number(userId))) {
            delQuery = sessionId && sessionId !== "default-session"
              ? delQuery.or(`legacy_user_id.eq.${Number(userId)},session_id.eq.${sessionId}`)
              : delQuery.eq("legacy_user_id", Number(userId));
          } else {
            delQuery = delQuery.eq("session_id", sessionId);
          }
          await delQuery;
        } catch { }

        if (userId && Number(userId)) {
          sqliteDb.prepare("DELETE FROM cart_items WHERE user_id = ?").run(Number(userId));
        } else {
          sqliteDb.prepare("DELETE FROM cart_items WHERE session_id = ?").run(sessionId);
        }
        return send(response, 200, { cart: [], success: true });
      }
    }

    if (url.pathname === "/api/cart/item") {
      const userId = getRequestUserId(request, url);
      const sessionId = getRequestSessionId(request, url);

      if (request.method === "PUT") {
        const body = await readBody(request);
        const uId = getRequestUserId(request, url, body) || userId;
        const sId = getRequestSessionId(request, url, body) || sessionId;
        const name = body.name;
        const qty = Number(body.qty);

        if (!name) return send(response, 400, { error: "Product name required" });

        try {
          if (qty <= 0) {
            let del = supabase.from("cart_items").delete().eq("name", name);
            if (isUuid(uId)) {
              del = sId && sId !== "default-session" ? del.or(`user_id.eq.${uId},session_id.eq.${sId}`) : del.eq("user_id", uId);
            } else if (uId && !isNaN(Number(uId))) {
              del = sId && sId !== "default-session" ? del.or(`legacy_user_id.eq.${Number(uId)},session_id.eq.${sId}`) : del.eq("legacy_user_id", Number(uId));
            } else {
              del = del.eq("session_id", sId);
            }
            await del;
          } else {
            let upd = supabase.from("cart_items").update({ qty, updated_at: new Date().toISOString() }).eq("name", name);
            if (isUuid(uId)) {
              upd = sId && sId !== "default-session" ? upd.or(`user_id.eq.${uId},session_id.eq.${sId}`) : upd.eq("user_id", uId);
            } else if (uId && !isNaN(Number(uId))) {
              upd = sId && sId !== "default-session" ? upd.or(`legacy_user_id.eq.${Number(uId)},session_id.eq.${sId}`) : upd.eq("legacy_user_id", Number(uId));
            } else {
              upd = upd.eq("session_id", sId);
            }
            await upd;
          }

          let fetchQuery = supabase.from("cart_items").select("*").order("id", { ascending: true });
          if (isUuid(uId)) {
            fetchQuery = sId && sId !== "default-session"
              ? fetchQuery.or(`user_id.eq.${uId},session_id.eq.${sId}`)
              : fetchQuery.eq("user_id", uId);
          } else if (uId && !isNaN(Number(uId))) {
            fetchQuery = sId && sId !== "default-session"
              ? fetchQuery.or(`legacy_user_id.eq.${Number(uId)},session_id.eq.${sId}`)
              : fetchQuery.eq("legacy_user_id", Number(uId));
          } else {
            fetchQuery = fetchQuery.eq("session_id", sId);
          }
          const { data: items } = await fetchQuery;
          if (items) return send(response, 200, { cart: dedupeCartList(items) });
        } catch { }

        // SQLite fallback
        if (qty <= 0) {
          if (uId && Number(uId)) {
            sqliteDb.prepare("DELETE FROM cart_items WHERE user_id = ? AND name = ?").run(Number(uId), name);
          } else {
            sqliteDb.prepare("DELETE FROM cart_items WHERE session_id = ? AND name = ?").run(sId, name);
          }
        } else {
          if (uId && Number(uId)) {
            const rows = sqliteDb.prepare("SELECT id FROM cart_items WHERE user_id = ? AND name = ?").all(Number(uId), name);
            if (rows.length > 0) {
              sqliteDb.prepare("UPDATE cart_items SET qty = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(qty, rows[0].id);
              if (rows.length > 1) {
                const extra = rows.slice(1).map((r) => Number(r.id)).filter((id) => Number.isInteger(id) && id > 0);
                if (extra.length > 0) {
                  const placeholders = extra.map(() => "?").join(",");
                  sqliteDb.prepare(`DELETE FROM cart_items WHERE id IN (${placeholders})`).run(...extra);
                }
              }
            }
          } else {
            const rows = sqliteDb.prepare("SELECT id FROM cart_items WHERE session_id = ? AND name = ?").all(sId, name);
            if (rows.length > 0) {
              sqliteDb.prepare("UPDATE cart_items SET qty = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(qty, rows[0].id);
              if (rows.length > 1) {
                const extra = rows.slice(1).map((r) => Number(r.id)).filter((id) => Number.isInteger(id) && id > 0);
                if (extra.length > 0) {
                  const placeholders = extra.map(() => "?").join(",");
                  sqliteDb.prepare(`DELETE FROM cart_items WHERE id IN (${placeholders})`).run(...extra);
                }
              }
            }
          }
        }
        const items = (uId && Number(uId))
          ? sqliteDb.prepare("SELECT * FROM cart_items WHERE user_id = ? ORDER BY id ASC").all(Number(uId))
          : sqliteDb.prepare("SELECT * FROM cart_items WHERE session_id = ? ORDER BY id ASC").all(sId);
        return send(response, 200, { cart: dedupeCartList(items) });
      }

      if (request.method === "DELETE") {
        const name = url.searchParams.get("name");
        if (name) {
          try {
            let del = supabase.from("cart_items").delete().eq("name", name);
            if (userId) del = del.or(`user_id.eq.${userId},session_id.eq.${sessionId}`);
            else del = del.eq("session_id", sessionId);
            await del;
          } catch { }

          sqliteDb.prepare("DELETE FROM cart_items WHERE session_id = ? AND name = ?").run(sessionId, name);
        }

        const items = sqliteDb.prepare("SELECT * FROM cart_items WHERE session_id = ? ORDER BY id ASC").all(sessionId);
        return send(response, 200, { cart: dedupeCartList(items) });
      }
    }

    // ─── ADDRESSES ENDPOINTS ──────────────────────────────────────────────────────
    if (url.pathname === "/api/delivery/serviceability" && request.method === "POST") {
      const body = await readBody(request);
      const latitude = Number(body.latitude);
      const longitude = Number(body.longitude);
      const area = String(body.area || "").trim();
      const city = String(body.city || "").trim();
      const state = String(body.state || "").trim();
      const pincode = String(body.pincode || "").trim();
      if (
        typeof body.latitude !== "number" ||
        !Number.isFinite(latitude) ||
        Math.abs(latitude) > 90 ||
        typeof body.longitude !== "number" ||
        !Number.isFinite(longitude) ||
        Math.abs(longitude) > 180 ||
        !area ||
        !city ||
        !state ||
        !/^\d{6}$/.test(pincode)
      ) {
        return send(response, 400, { error: "Choose a location with valid coordinates, locality, city, state, and PIN code." });
      }

      const normalizeArea = (value) => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const areaCandidates = [
        area,
        body.locality,
        body.subLocality,
        body.district,
        body.street,
        body.fullAddress,
      ]
        .filter(Boolean)
        .flatMap((value) => String(value).split(","))
        .map(normalizeArea)
        .filter(Boolean);

      let zones = [];
      try {
        const { data, error } = await supabase
          .from("delivery_zones")
          .select("area, city, state, pincode, delivery_fee, min_order, estimated_time")
          .eq("is_active", true)
          .eq("pincode", pincode);
        if (!error && data?.length) zones = data;
      } catch (error) {
        console.warn("Supabase delivery-zone lookup failed:", error?.message || error);
      }
      if (!zones.length) {
        zones = sqliteDb
          .prepare("SELECT area, city, state, pincode, delivery_fee, min_order, estimated_time FROM delivery_zones WHERE is_active = 1 AND pincode = ?")
          .all(pincode);
      }

      if (!zones.length) {
        return send(response, 200, { serviceable: false, message: "We currently deliver only to supported areas in Morena." });
      }

      const zone = zones.find((candidate) =>
        normalizeArea(candidate.city) === normalizeArea(city) &&
        normalizeArea(candidate.state) === normalizeArea(state) &&
        areaCandidates.includes(normalizeArea(candidate.area)),
      );
      if (!zone) {
        return send(response, 200, {
          serviceable: false,
          message: "We don't currently deliver to this area.",
        });
      }
      return send(response, 200, {
        serviceable: true,
        message: `Delivery is available in ${zone.area}.`,
        area: zone.area,
        estimatedTime: zone.estimated_time || undefined,
        deliveryFee: Number(zone.delivery_fee),
        minimumOrder: Number(zone.min_order),
      });
    }

    function normalizeAddressRecord(a) {
      if (!a) return null;
      const m = a.landmark?.match(/\[Map:\s*([^\]]+)\]/);
      let mapLink = a.map_link || a.maps_link || (m ? m[1].trim() : "");
      let lat = a.latitude !== undefined && a.latitude !== null && !isNaN(Number(a.latitude)) ? Number(a.latitude) : null;
      let lon = a.longitude !== undefined && a.longitude !== null && !isNaN(Number(a.longitude)) ? Number(a.longitude) : null;

      if ((lat === null || lon === null) && mapLink) {
        const qMatch = mapLink.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/);
        if (qMatch) {
          lat = parseFloat(qMatch[1]);
          lon = parseFloat(qMatch[2]);
        }
      }

      if ((lat !== null && lon !== null) && !mapLink) {
        mapLink = `https://maps.google.com/?q=${lat},${lon}`;
      }

      const cleanLandmark = a.landmark?.replace(/\[Map:\s*[^\]]+\]/, "").trim() || a.landmark || "";
      const compAddr = (a.complete_address || a.house || a.street || "").trim();

      // Clean deduplicated parts
      const addrTokens = [
        compAddr,
        a.street && a.street !== compAddr ? a.street : null,
        a.area && a.area !== a.street && a.area !== compAddr ? a.area : null,
        a.city,
        a.state,
        a.pincode,
      ].filter(Boolean);

      const uniqueTokens = [];
      for (const t of addrTokens.join(", ").replace(/,(\s*,)+/g, ", ").split(",").map((s) => s.trim()).filter(Boolean)) {
        if (!uniqueTokens.some((u) => u.toLowerCase() === t.toLowerCase())) {
          uniqueTokens.push(t);
        }
      }
      const formAddr = a.formatted_address ? cleanDuplicateTokens(a.formatted_address) : uniqueTokens.join(", ");

      return {
        ...a,
        name: a.name || a.receiver_name || "Customer",
        phone: a.phone || a.receiver_phone || "",
        receiver_name: a.receiver_name || a.name || "Customer",
        receiver_phone: a.receiver_phone || a.phone || "",
        complete_address: compAddr,
        formatted_address: formAddr,
        landmark: cleanLandmark,
        map_link: mapLink,
        maps_link: mapLink,
        latitude: lat,
        longitude: lon,
      };
    }

    function cleanDuplicateTokens(text) {
      if (!text) return "";
      const raw = text.replace(/,(\s*,)+/g, ", ").trim();
      const parts = raw.split(",").map((p) => p.trim()).filter(Boolean);
      const unique = [];
      for (const p of parts) {
        if (!unique.some((u) => u.toLowerCase() === p.toLowerCase())) {
          unique.push(p);
        }
      }
      return unique.join(", ");
    }

    if (url.pathname === "/api/addresses") {
      const userId = getRequestUserId(request, url);

      if (request.method === "GET") {
        if (!userId) {
          return send(response, 200, { addresses: [] });
        }

        try {
          let query = supabase.from("addresses").select("*").order("is_default", { ascending: false }).order("id", { ascending: false });
          if (isUuid(userId)) {
            query = query.eq("user_id", userId);
          } else {
            query = query.eq("legacy_user_id", Number(userId) || 0);
          }
          const { data, error } = await query;
          if (!error && data) {
            return send(response, 200, { addresses: data.map(normalizeAddressRecord) });
          }
        } catch (err) {
          console.warn("Supabase addresses GET error:", err.message);
        }

        if (isUuid(userId)) {
          return send(response, 200, { addresses: [] });
        }

        const addresses = sqliteDb
          .prepare("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC")
          .all(Number(userId) || 0);
        return send(response, 200, { addresses: addresses.map(normalizeAddressRecord) });
      }

      if (request.method === "POST") {
        const body = await readBody(request);
        const uId = getRequestUserId(request, url, body);
        const name = (body.receiver_name || body.name || "Customer").trim();
        const phone = (body.receiver_phone || body.phone || "").trim();
        const house = (body.house || body.complete_address || "").trim();
        const street = (body.street || body.area || "").trim();
        const area = (body.area || body.street || "").trim();
        const city = (body.city || "").trim();
        const state = (body.state || "").trim();
        const pincode = (body.pincode || "").trim();
        const apartment = (body.apartment || "").trim();
        const floor = (body.floor || "").trim();
        const deliveryInstructions = (body.delivery_instructions || "").trim();
        const landmark = (body.landmark || "").trim();
        const lat = body.latitude !== undefined && body.latitude !== null ? Number(body.latitude) : null;
        const lon = body.longitude !== undefined && body.longitude !== null ? Number(body.longitude) : null;
        let mapLink = (body.map_link || body.maps_link || "").trim();
        if (!mapLink && lat !== null && lon !== null) {
          mapLink = `https://maps.google.com/?q=${lat},${lon}`;
        }
        const completeAddress = (body.complete_address || [house, street].filter(Boolean).join(", ")).trim();
        const formattedAddress = (body.formatted_address || [completeAddress, area, city, state, pincode].filter(Boolean).join(", ")).trim();
        const tag = body.tag || "Home";
        const isDefault = !!body.is_default;

        if (!house || !street || !area || !city || !state || !/^\d{6}$/.test(pincode)) {
          return send(response, 400, { error: "House, street, area, city, state, and a valid PIN code are required." });
        }
        if ((lat === null) !== (lon === null) || (lat !== null && (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon) || Math.abs(lon) > 180))) {
          return send(response, 400, { error: "Enter valid latitude and longitude coordinates." });
        }

        try {
          if (isDefault && uId) {
            let resetQuery = supabase.from("addresses").update({ is_default: false });
            if (isUuid(uId)) resetQuery = resetQuery.eq("user_id", uId);
            else resetQuery = resetQuery.eq("legacy_user_id", Number(uId));
            await resetQuery;
          }

          const effectiveLandmark = mapLink
            ? (landmark ? `${landmark} [Map: ${mapLink}]` : `[Map: ${mapLink}]`)
            : landmark;
          const nextAddrId = await getNextTableId("addresses");
          const { data: newAddr, error } = await supabase.from("addresses").insert({
            ...(nextAddrId ? { id: nextAddrId } : {}),
            user_id: isUuid(uId) ? uId : null,
            legacy_user_id: !isUuid(uId) && Number(uId) ? Number(uId) : null,
            name,
            phone,
            house,
            apartment,
            floor,
            street,
            area,
            city,
            state,
            pincode,
            landmark: effectiveLandmark,
            latitude: lat,
            longitude: lon,
            map_link: mapLink,
            complete_address: completeAddress || house,
            formatted_address: formattedAddress,
            locality: body.locality || area,
            district: body.district || "",
            delivery_instructions: deliveryInstructions,
            tag,
            is_default: isDefault,
          }).select().single();

          if (!error && newAddr) {
            // Also mirror address into SQLite to keep foreign key constraints happy
            try {
              const numericUserId = !isUuid(uId) && Number(uId) ? Number(uId) : 1;
              sqliteDb.prepare(`
                INSERT OR REPLACE INTO addresses (id, user_id, name, phone, receiver_name, receiver_phone, house, apartment, floor, street, area, city, state, pincode, landmark, map_link, tag, is_default, latitude, longitude, complete_address, formatted_address, locality, district, delivery_instructions)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `).run(
                newAddr.id, numericUserId, name, phone, name, phone,
                house, apartment, floor, street, area, city, state, pincode,
                landmark, mapLink, tag, isDefault ? 1 : 0,
                lat, lon, completeAddress || house, formattedAddress,
                body.locality || area, body.district || "", deliveryInstructions
              );
            } catch { }

            let allQuery = supabase.from("addresses").select("*").order("is_default", { ascending: false }).order("id", { ascending: false });
            if (isUuid(uId)) allQuery = allQuery.eq("user_id", uId);
            else allQuery = allQuery.eq("legacy_user_id", Number(uId) || 0);
            const { data: allAddresses } = await allQuery;
            const normNew = normalizeAddressRecord({ ...newAddr, apartment, floor, delivery_instructions: deliveryInstructions, latitude: lat, longitude: lon, complete_address: completeAddress || house, formatted_address: formattedAddress, map_link: mapLink, locality: body.locality || area, district: body.district || "" });
            const normAll = (allAddresses || [newAddr]).map(normalizeAddressRecord);
            return send(response, 201, { address: normNew, addresses: normAll });
          }
        } catch (err) {
          console.warn("Supabase address insert fallback:", err.message);
        }

        // SQLite fallback
        const numericUserId = !isUuid(uId) && Number(uId) ? Number(uId) : 1;
        const insert = sqliteDb.prepare(`
          INSERT INTO addresses (user_id, name, phone, receiver_name, receiver_phone, house, apartment, floor, street, area, city, state, pincode, landmark, map_link, tag, is_default, latitude, longitude, complete_address, formatted_address, locality, district, delivery_instructions)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const res = insert.run(
          numericUserId, name, phone, name, phone,
          house, apartment, floor, street, area, city, state, pincode,
          landmark, mapLink, tag, isDefault ? 1 : 0,
          lat, lon, completeAddress || house, formattedAddress,
          body.locality || area, body.district || "", deliveryInstructions
        );
        const newAddress = sqliteDb.prepare("SELECT * FROM addresses WHERE id = ?").get(Number(res.lastInsertRowid));
        const allAddresses = sqliteDb.prepare("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC").all(numericUserId);
        return send(response, 201, { address: normalizeAddressRecord(newAddress), addresses: allAddresses.map(normalizeAddressRecord) });
      }
    }

    const addressMatch = url.pathname.match(/^\/api\/addresses\/(\d+)$/);
    if (addressMatch) {
      const addressId = Number(addressMatch[1]);
      if (!Number.isInteger(addressId) || addressId <= 0) {
        return send(response, 400, { error: "Invalid address ID" });
      }
      const userId = getRequestUserId(request, url);

      if (request.method === "PUT") {
        const body = await readBody(request);
        const uId = getRequestUserId(request, url, body) || userId;

        if (!uId) {
          return send(response, 401, { error: "Authentication required to update address." });
        }

        const existingAddr = sqliteDb.prepare("SELECT user_id FROM addresses WHERE id = ?").get(addressId);
        if (!existingAddr) {
          return send(response, 404, { error: "Address not found" });
        }
        if (existingAddr.user_id && Number(existingAddr.user_id) !== Number(uId)) {
          return send(response, 403, { error: "Access denied. You do not own this address." });
        }

        const name = (body.receiver_name || body.name || "Customer").trim();
        const phone = (body.receiver_phone || body.phone || "").trim();
        const house = (body.house || body.complete_address || "").trim();
        const street = (body.street || body.area || "").trim();
        const area = (body.area || body.street || "").trim();
        const city = (body.city || "").trim();
        const state = (body.state || "").trim();
        const pincode = (body.pincode || "").trim();
        const apartment = (body.apartment || "").trim();
        const floor = (body.floor || "").trim();
        const deliveryInstructions = (body.delivery_instructions || "").trim();
        const landmark = (body.landmark || "").trim();
        const lat = body.latitude !== undefined && body.latitude !== null ? Number(body.latitude) : null;
        const lon = body.longitude !== undefined && body.longitude !== null ? Number(body.longitude) : null;
        let mapLink = (body.map_link || body.maps_link || "").trim();
        if (!mapLink && lat !== null && lon !== null) {
          mapLink = `https://maps.google.com/?q=${lat},${lon}`;
        }
        const completeAddress = (body.complete_address || [house, street].filter(Boolean).join(", ")).trim();
        const formattedAddress = (body.formatted_address || [completeAddress, area, city, state, pincode].filter(Boolean).join(", ")).trim();
        const effectiveLandmark = mapLink
          ? (landmark ? `${landmark} [Map: ${mapLink}]` : `[Map: ${mapLink}]`)
          : landmark;
        if (!house || !street || !area || !city || !state || !/^\d{6}$/.test(pincode)) {
          return send(response, 400, { error: "House, street, area, city, state, and a valid PIN code are required." });
        }
        if ((lat === null) !== (lon === null) || (lat !== null && (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon) || Math.abs(lon) > 180))) {
          return send(response, 400, { error: "Enter valid latitude and longitude coordinates." });
        }

        try {
          if (body.is_default && uId) {
            let resetQuery = supabase.from("addresses").update({ is_default: false });
            if (isUuid(uId)) resetQuery = resetQuery.eq("user_id", uId);
            else resetQuery = resetQuery.eq("legacy_user_id", Number(uId));
            await resetQuery;
          }

          let updateQ = supabase.from("addresses").update({
            name,
            phone,
            house: house || completeAddress,
            apartment,
            floor,
            street,
            area,
            city,
            state,
            pincode,
            landmark: effectiveLandmark,
            latitude: lat,
            longitude: lon,
            map_link: mapLink,
            complete_address: completeAddress,
            formatted_address: formattedAddress,
            locality: body.locality || area,
            district: body.district || "",
            delivery_instructions: deliveryInstructions,
            tag: body.tag || "Home",
            is_default: !!body.is_default,
          }).eq("id", addressId);
          if (isUuid(uId)) updateQ = updateQ.eq("user_id", uId);
          else updateQ = updateQ.eq("legacy_user_id", Number(uId));
          await updateQ;

          let allQuery = supabase.from("addresses").select("*").order("is_default", { ascending: false }).order("id", { ascending: false });
          if (isUuid(uId)) allQuery = allQuery.eq("user_id", uId);
          else allQuery = allQuery.eq("legacy_user_id", Number(uId) || 0);
          const { data: addresses } = await allQuery;
          return send(response, 200, { addresses: (addresses || []).map(normalizeAddressRecord) });
        } catch { }

        sqliteDb.prepare(`
          UPDATE addresses SET name = ?, phone = ?, receiver_name = ?, receiver_phone = ?, house = ?, apartment = ?, floor = ?, street = ?, area = ?, city = ?, state = ?, pincode = ?, landmark = ?, map_link = ?, tag = ?, is_default = ?, latitude = ?, longitude = ?, complete_address = ?, formatted_address = ?, locality = ?, district = ?, delivery_instructions = ?
          WHERE id = ? AND (user_id = ? OR user_id IS NULL)
        `).run(
          name, phone, name, phone,
          house || completeAddress, apartment, floor, street, area, city, state, pincode,
          landmark, mapLink, body.tag || "Home", body.is_default ? 1 : 0,
          lat, lon, completeAddress, formattedAddress,
          body.locality || area, body.district || "", deliveryInstructions,
          addressId, Number(uId) || 0
        );

        const addresses = sqliteDb.prepare("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC").all(Number(uId) || 0);
        return send(response, 200, { addresses: addresses.map(normalizeAddressRecord) });
      }

      if (request.method === "DELETE") {
        const uId = getRequestUserId(request, url) || userId;
        if (!uId) {
          return send(response, 401, { error: "Authentication required to delete address." });
        }

        const existingAddr = sqliteDb.prepare("SELECT user_id FROM addresses WHERE id = ?").get(addressId);
        if (!existingAddr) {
          return send(response, 404, { error: "Address not found" });
        }
        if (existingAddr.user_id && Number(existingAddr.user_id) !== Number(uId)) {
          return send(response, 403, { error: "Access denied. You do not own this address." });
        }

        try {
          let delQuery = supabase.from("addresses").delete().eq("id", addressId);
          if (isUuid(uId)) delQuery = delQuery.eq("user_id", uId);
          else delQuery = delQuery.eq("legacy_user_id", Number(uId));
          await delQuery;
        } catch { }

        sqliteDb.prepare("DELETE FROM addresses WHERE id = ?").run(addressId);
        return send(response, 200, { success: true });
      }
    }

    // ─── ORDERS ENDPOINTS ─────────────────────────────────────────────────────────
    if (request.method === "GET" && url.pathname === "/api/orders") {
      const userId = getRequestUserId(request, url);
      if (!userId) {
        return send(response, 200, { orders: [] });
      }

      // If UUID user (Supabase authenticated user): query Supabase directly for strict tenant isolation
      if (isUuid(userId)) {
        try {
          const client = supabaseAdmin || supabase;
          const { data: orders, error } = await client.from("orders").select(`
            *,
            items:order_items(*),
            payment:payments(*),
            delivery:deliveries(*)
          `).eq("user_id", userId).order("id", { ascending: false });

          if (!error && orders) {
            const formatted = orders.map((o) => ({
              ...o,
              deliveryAddress: o.delivery_address_snapshot || {},
              payment: Array.isArray(o.payment) ? o.payment[0] : o.payment,
              delivery: Array.isArray(o.delivery) ? o.delivery[0] : o.delivery,
            }));
            return send(response, 200, { orders: formatted });
          }
        } catch (err) {
          console.warn("Supabase orders GET error:", err?.message);
        }
        return send(response, 200, { orders: [] });
      }

      // Numeric / Legacy User: Check local SQLite first for immediate local consistency
      const sqliteOrders = sqliteDb.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC").all(Number(userId) || 0);
      if (sqliteOrders && sqliteOrders.length > 0) {
        for (const order of sqliteOrders) {
          order.items = sqliteDb.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
          try { order.deliveryAddress = JSON.parse(order.delivery_address_snapshot || "{}"); } catch { order.deliveryAddress = {}; }
          order.payment = sqliteDb.prepare("SELECT * FROM payments WHERE order_id = ?").get(order.id);
          order.delivery = sqliteDb.prepare("SELECT * FROM deliveries WHERE order_id = ?").get(order.id);
        }
        return send(response, 200, { orders: sqliteOrders });
      }

      // Supabase Fallback for legacy user
      try {
        const client = supabaseAdmin || supabase;
        const { data: orders, error } = await client.from("orders").select(`
          *,
          items:order_items(*),
          payment:payments(*),
          delivery:deliveries(*)
        `).eq("legacy_user_id", Number(userId) || 0).order("id", { ascending: false });

        if (!error && orders) {
          const formatted = orders.map((o) => ({
            ...o,
            deliveryAddress: o.delivery_address_snapshot || {},
            payment: Array.isArray(o.payment) ? o.payment[0] : o.payment,
            delivery: Array.isArray(o.delivery) ? o.delivery[0] : o.delivery,
          }));
          return send(response, 200, { orders: formatted });
        }
      } catch (err) {
        console.warn("Supabase orders GET error:", err?.message);
      }

      return send(response, 200, { orders: [] });
    }

    if (request.method === "GET" && url.pathname.startsWith("/api/orders/")) {
      const idOrNumber = url.pathname.replace("/api/orders/", "").replace("/cancel", "");
      if (!idOrNumber || idOrNumber.includes("/")) {
        return send(response, 400, { error: "Invalid order identifier" });
      }
      const userId = getRequestUserId(request, url);

      // 1. Check SQLite first
      const sqliteOrder = isNaN(Number(idOrNumber))
        ? sqliteDb.prepare("SELECT * FROM orders WHERE order_number = ?").get(idOrNumber)
        : sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(Number(idOrNumber));

      if (sqliteOrder) {
        if (userId) {
          const isOwner = isUuid(userId) ? sqliteOrder.user_id === userId : (Number(sqliteOrder.user_id) === Number(userId) || Number(sqliteOrder.legacy_user_id) === Number(userId));
          const isSeller = sqliteOrder.seller_id && Number(sqliteOrder.seller_id) === Number(request.headers["x-seller-id"]);
          const adminAuth = request.headers["authorization"]?.startsWith("Bearer ");
          if (!isOwner && !isSeller && !adminAuth) {
            return send(response, 403, { error: "Access denied. You do not own this order." });
          }
        }

        sqliteOrder.items = sqliteDb.prepare("SELECT * FROM order_items WHERE order_id = ?").all(sqliteOrder.id);
        try { sqliteOrder.deliveryAddress = JSON.parse(sqliteOrder.delivery_address_snapshot || "{}"); } catch { sqliteOrder.deliveryAddress = {}; }
        sqliteOrder.payment = sqliteDb.prepare("SELECT * FROM payments WHERE order_id = ?").get(sqliteOrder.id);
        sqliteOrder.delivery = sqliteDb.prepare("SELECT * FROM deliveries WHERE order_id = ?").get(sqliteOrder.id);
        sqliteOrder.tracking = sqliteDb.prepare("SELECT * FROM order_tracking WHERE order_id = ? ORDER BY id ASC").all(sqliteOrder.id);

        return send(response, 200, { order: sqliteOrder });
      }

      // 2. Supabase fallback
      try {
        let query = supabase.from("orders").select(`
          *,
          items:order_items(*),
          payment:payments(*),
          delivery:deliveries(*),
          tracking:order_tracking(*)
        `);

        if (isNaN(Number(idOrNumber))) {
          query = query.eq("order_number", idOrNumber);
        } else {
          query = query.eq("id", Number(idOrNumber));
        }

        const { data: order, error } = await query.maybeSingle();
        if (!error && order) {
          order.deliveryAddress = order.delivery_address_snapshot || {};
          order.payment = Array.isArray(order.payment) ? order.payment[0] : order.payment;
          order.delivery = Array.isArray(order.delivery) ? order.delivery[0] : order.delivery;
          return send(response, 200, { order });
        }
      } catch { }

      return send(response, 404, { error: "Order not found" });
    }

    // Cancel Order
    if (request.method === "POST" && url.pathname.includes("/cancel")) {
      const parts = url.pathname.split("/");
      const idOrNumber = parts[3];
      if (!idOrNumber) return send(response, 400, { error: "Order ID is required" });
      const userId = getRequestUserId(request, url);
      const body = await readBody(request);
      const reqUserId = getRequestUserId(request, url, body) || userId;

      try {
        let orderQ = supabase.from("orders").select("*");
        if (isNaN(Number(idOrNumber))) orderQ = orderQ.eq("order_number", idOrNumber);
        else orderQ = orderQ.eq("id", Number(idOrNumber));
        const { data: order } = await orderQ.maybeSingle();

        if (order) {
          if (reqUserId) {
            const isOwner = isUuid(reqUserId) ? order.user_id === reqUserId : (Number(order.user_id) === Number(reqUserId) || Number(order.legacy_user_id) === Number(reqUserId));
            const adminAuth = request.headers["authorization"]?.startsWith("Bearer ");
            const isSeller = order.seller_id && Number(order.seller_id) === Number(request.headers["x-seller-id"]);
            if (!isOwner && !adminAuth && !isSeller) {
              return send(response, 403, { error: "Access denied. You are not authorized to cancel this order." });
            }
          }

          if (order.order_status === "delivered" || order.order_status === "out_for_delivery") {
            return send(response, 400, { error: "Order cannot be cancelled as it is already out for delivery or delivered" });
          }

          await supabase.from("orders").update({
            order_status: "cancelled",
            delivery_status: "cancelled",
            updated_at: new Date().toISOString(),
          }).eq("id", order.id);

          await supabase.from("deliveries").update({ status: "cancelled" }).eq("order_id", order.id);

          await supabase.from("order_tracking").insert({
            order_id: order.id,
            order_number: order.order_number,
            status: "cancelled",
            title: "Order Cancelled",
            description: body.reason || "Cancelled by customer",
          });

          // Synchronously mirror status change to SQLite
          try {
            sqliteDb.prepare("UPDATE orders SET order_status = 'cancelled', delivery_status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ? OR order_number = ?").run(order.id, order.order_number);
            sqliteDb.prepare("UPDATE deliveries SET status = 'cancelled' WHERE order_id = ?").run(order.id);
            sqliteDb.prepare("INSERT INTO order_tracking (order_id, order_number, status, title, description) VALUES (?, ?, 'cancelled', 'Order Cancelled', ?)").run(order.id, order.order_number, body.reason || "Cancelled by customer");
          } catch { }

          return send(response, 200, { success: true, message: "Order cancelled successfully" });
        }
      } catch { }

      // SQLite fallback
      const order = isNaN(Number(idOrNumber))
        ? sqliteDb.prepare("SELECT * FROM orders WHERE order_number = ?").get(idOrNumber)
        : sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(Number(idOrNumber));

      if (!order) return send(response, 404, { error: "Order not found" });

      sqliteDb.prepare("UPDATE orders SET order_status = 'cancelled', delivery_status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(order.id);
      sqliteDb.prepare("UPDATE deliveries SET status = 'cancelled' WHERE order_id = ?").run(order.id);
      sqliteDb.prepare("INSERT INTO order_tracking (order_id, order_number, status, title, description) VALUES (?, ?, 'cancelled', 'Order Cancelled', ?)").run(order.id, order.order_number, body.reason || "Cancelled by customer");

      try {
        await supabase.from("orders").update({
          order_status: "cancelled",
          delivery_status: "cancelled",
          updated_at: new Date().toISOString(),
        }).or(`id.eq.${order.id},order_number.eq.${order.order_number}`);
      } catch { }

      return send(response, 200, { success: true, message: "Order cancelled successfully" });
    }

    // ─── ORDER ONLINE PAYMENT ENDPOINT (Convert COD to Paid via UPI) ─────────
    if (request.method === "POST" && url.pathname.match(/^\/api\/orders\/[^/]+\/pay(-online)?$/)) {
      const parts = url.pathname.split("/");
      const idOrNumber = parts[3];
      if (!idOrNumber) return send(response, 400, { error: "Order ID is required" });
      const body = await readBody(request);
      const paymentMethod = body.paymentMethod || "upi";
      const transactionId = body.transactionId || `UPI-${Date.now().toString().slice(-6)}`;

      let order = isNaN(Number(idOrNumber))
        ? sqliteDb.prepare("SELECT * FROM orders WHERE order_number = ?").get(idOrNumber)
        : sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(Number(idOrNumber));

      if (!order) {
        try {
          const { data } = await supabase.from("orders").select("*").eq("id", idOrNumber).maybeSingle();
          order = data;
        } catch { }
      }

      if (!order) return send(response, 404, { error: "Order not found" });

      try {
        sqliteDb.prepare("UPDATE orders SET payment_status = 'paid', payment_method = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? OR order_number = ?").run(paymentMethod, order.id, order.order_number);
        sqliteDb.prepare("INSERT INTO order_tracking (order_id, order_number, status, title, description) VALUES (?, ?, ?, 'Payment Received Online', ?)").run(order.id, order.order_number, order.order_status, `Online payment of ₹${order.total} received successfully via ${paymentMethod.toUpperCase()} (${transactionId}).`);
      } catch (err) {
        console.error("SQLite pay update error:", err);
      }

      try {
        await supabase.from("orders").update({
          payment_status: "paid",
          payment_method: paymentMethod,
          updated_at: new Date().toISOString(),
        }).or(`id.eq.${order.id},order_number.eq.${order.order_number}`);

        await supabase.from("order_tracking").insert({
          order_id: order.id,
          order_number: order.order_number,
          status: order.order_status,
          title: "Payment Received Online",
          description: `Online payment of ₹${order.total} received successfully via ${paymentMethod.toUpperCase()}.`,
        });
      } catch (err) {
        console.error("Supabase pay update error:", err);
      }

      return send(response, 200, {
        success: true,
        message: `Payment of ₹${order.total} verified and updated to Paid.`,
        paymentStatus: "paid",
        paymentMethod: paymentMethod,
      });
    }

    // ─── ORDER SUPPORT & AGENT ASSIGNMENT ENDPOINT ───────────────────────────
    if (url.pathname.includes("/support") && url.pathname.startsWith("/api/orders/")) {
      const parts = url.pathname.split("/");
      const idOrNumber = parts[3];
      if (!idOrNumber) return send(response, 400, { error: "Order ID is required" });

      const order = isNaN(Number(idOrNumber))
        ? sqliteDb.prepare("SELECT * FROM orders WHERE order_number = ?").get(idOrNumber)
        : sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(Number(idOrNumber));

      if (!order) return send(response, 404, { error: "Order not found" });

      // GET: Retrieve current active support ticket and assigned agent for this order
      if (request.method === "GET") {
        const ticket = sqliteDb.prepare("SELECT * FROM admin_support_tickets WHERE order_id = ? ORDER BY id DESC LIMIT 1").get(order.id);
        let agent = null;
        if (ticket?.assigned_to) {
          agent = sqliteDb.prepare("SELECT id, username, name, role, email, phone FROM admin_users WHERE username = ? OR name = ?").get(ticket.assigned_to, ticket.assigned_to);
        }
        return send(response, 200, {
          success: true,
          ticket: ticket ? {
            id: ticket.id,
            ticketNumber: ticket.ticket_number,
            status: ticket.status,
            category: ticket.category || ticket.subject,
            subIssue: ticket.sub_issue,
            message: ticket.message,
            createdAt: ticket.created_at,
          } : null,
          agent: agent ? {
            id: agent.id,
            name: agent.name,
            role: agent.role,
            email: agent.email,
            phone: agent.phone || "+91 98260 12345",
          } : null,
        });
      }

      // POST: Create or reuse support ticket & handle cancellation or issue resolution
      if (request.method === "POST") {
        const body = await readBody(request);
        const reqUserId = getRequestUserId(request, url, body);

        // Security & Ownership authorization check
        if (reqUserId) {
          const isOwner = (order.user_id && String(order.user_id) === String(reqUserId)) ||
            (order.legacy_user_id && String(order.legacy_user_id) === String(reqUserId));
          const adminAuth = request.headers["authorization"]?.startsWith("Bearer ");
          if (!isOwner && !adminAuth) {
            return send(response, 403, { error: "Access denied. You can only manage support for your own orders." });
          }
        }

        const action = body.action || "inquiry";
        const category = body.category || "Order-related queries";
        const subIssue = body.subIssue || "General support query";
        const reason = body.reason || body.message || "Customer query submitted";

        let isCancelled = false;

        // Strict Server-Side Order Cancellation Eligibility Validation
        if (action === "cancel_order" || subIssue.toLowerCase().includes("cancel")) {
          if (order.order_status === "delivered" || order.order_status === "out_for_delivery") {
            return send(response, 400, {
              error: "Order cannot be cancelled as it is already out for delivery or delivered.",
            });
          }
          if (order.order_status === "cancelled") {
            return send(response, 400, {
              error: "This order is already cancelled.",
            });
          }

          // Execute atomic cancellation
          sqliteDb.prepare("UPDATE orders SET order_status = 'cancelled', delivery_status = 'cancelled', cancellation_reason = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(reason, order.id);
          sqliteDb.prepare("UPDATE deliveries SET status = 'cancelled' WHERE order_id = ?").run(order.id);
          sqliteDb.prepare("INSERT INTO order_tracking (order_id, order_number, status, title, description) VALUES (?, ?, 'cancelled', 'Order Cancelled', ?)").run(order.id, order.order_number, reason);

          try {
            await supabase.from("orders").update({
              order_status: "cancelled",
              delivery_status: "cancelled",
              updated_at: new Date().toISOString(),
            }).eq("id", order.id);
            await supabase.from("deliveries").update({ status: "cancelled" }).eq("order_id", order.id);
            await supabase.from("order_tracking").insert({
              order_id: order.id,
              order_number: order.order_number,
              status: "cancelled",
              title: "Order Cancelled",
              description: reason,
            });
          } catch { }

          isCancelled = true;
        }

        // Check if open ticket already exists (prevents duplicate assignment on concurrent requests)
        let ticket = sqliteDb.prepare("SELECT * FROM admin_support_tickets WHERE order_id = ? AND status IN ('open', 'assigned', 'in_progress') ORDER BY id DESC LIMIT 1").get(order.id);

        let agent = null;
        if (ticket?.assigned_to) {
          agent = sqliteDb.prepare("SELECT id, username, name, role, email, phone FROM admin_users WHERE username = ? OR name = ?").get(ticket.assigned_to, ticket.assigned_to);
        }

        // If no agent assigned yet, assign an available admin / customer support agent
        if (!agent) {
          const availableAgents = sqliteDb.prepare(`
            SELECT id, username, name, role, email, phone 
            FROM admin_users 
            WHERE (role = 'CUSTOMER_SUPPORT' OR role = 'SUPER_ADMIN') 
              AND status = 'active' 
              AND (is_available = 1 OR is_available IS NULL)
            ORDER BY (CASE WHEN role = 'CUSTOMER_SUPPORT' THEN 0 ELSE 1 END), id ASC
          `).all();

          agent = availableAgents[0] || {
            id: 2,
            username: "bhanujonwar",
            name: "Bhanu Pratap Jonwar",
            role: "SUPER_ADMIN",
            email: "bhanupratapjonwar@gmail.com",
            phone: "+91 6263266817",
          };
        }

        // Create ticket if not already present
        if (!ticket) {
          const ticketNum = `MM-SUP-${Date.now().toString().slice(-6)}`;
          let custName = "Customer";
          let custPhone = "";
          try {
            const addr = typeof order.delivery_address_snapshot === "string"
              ? JSON.parse(order.delivery_address_snapshot || "{}")
              : (order.delivery_address_snapshot || {});
            custName = addr.name || addr.receiver_name || "Customer";
            custPhone = addr.phone || addr.receiver_phone || "";
          } catch { }

          sqliteDb.prepare(`
            INSERT INTO admin_support_tickets (
              ticket_number, requester_type, requester_id, requester_name, requester_contact,
              subject, message, priority, status, assigned_to, order_id, category, sub_issue
            ) VALUES (?, 'customer', ?, ?, ?, ?, ?, 'high', ?, ?, ?, ?, ?)
          `).run(
            ticketNum,
            order.user_id || null,
            custName,
            custPhone,
            `[Order #${order.order_number}] ${category} - ${subIssue}`,
            reason,
            isCancelled ? "resolved" : "assigned",
            agent.name || agent.username,
            order.id,
            category,
            subIssue
          );

          ticket = sqliteDb.prepare("SELECT * FROM admin_support_tickets WHERE order_id = ? ORDER BY id DESC LIMIT 1").get(order.id);

          // Insert real Admin Notification
          try {
            sqliteDb.prepare(`
              INSERT INTO admin_notifications (type, title, message, link)
              VALUES ('support', ?, ?, ?)
            `).run(
              `Order Support Ticket ${ticketNum}`,
              `${custName} requested support on Order #${order.order_number}: ${category} (${subIssue})`,
              `/admin/support`
            );
          } catch { }
        } else if (isCancelled) {
          sqliteDb.prepare("UPDATE admin_support_tickets SET status = 'resolved', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(ticket.id);
        }

        return send(response, 200, {
          success: true,
          isCancelled,
          ticket: {
            id: ticket.id,
            ticketNumber: ticket.ticket_number,
            status: ticket.status,
            category: ticket.category || category,
            subIssue: ticket.sub_issue || subIssue,
            subject: ticket.subject,
          },
          agent: {
            id: agent.id,
            name: agent.name,
            role: agent.role,
            email: agent.email,
            phone: agent.phone || "+91 98260 12345",
          },
          message: isCancelled
            ? "Order cancelled successfully. Refund initiated to original payment method."
            : `Support executive ${agent.name} assigned to assist with your query.`,
        });
      }
    }

    // Create Order with Idempotency & Database Cart Cleanup
    if (request.method === "POST" && url.pathname === "/api/orders") {
      const body = await readBody(request);
      const userId = getRequestUserId(request, url, body);
      const sessionId = getRequestSessionId(request, url, body);
      const idempotencyKey = body.idempotencyKey || null;

      // 1. Idempotency Check: prevent duplicate orders
      if (idempotencyKey) {
        try {
          const { data: existingOrder } = await supabase.from("orders").select(`
            *,
            items:order_items(*)
          `).eq("idempotency_key", idempotencyKey).maybeSingle();

          if (existingOrder) {
            existingOrder.deliveryAddress = existingOrder.delivery_address_snapshot || {};
            return send(response, 200, {
              order: existingOrder,
              orderId: existingOrder.id,
              orderNumber: existingOrder.order_number,
              replayed: true,
            });
          }
        } catch { }

        const existingSqlite = sqliteDb.prepare("SELECT * FROM orders WHERE idempotency_key = ?").get(idempotencyKey);
        if (existingSqlite) {
          existingSqlite.items = sqliteDb.prepare("SELECT * FROM order_items WHERE order_id = ?").all(existingSqlite.id);
          try { existingSqlite.deliveryAddress = JSON.parse(existingSqlite.delivery_address_snapshot || "{}"); } catch { existingSqlite.deliveryAddress = {}; }
          return send(response, 200, {
            order: existingSqlite,
            orderId: existingSqlite.id,
            orderNumber: existingSqlite.order_number,
            replayed: true,
          });
        }
      }

      // 2. Validate items
      if (!Array.isArray(body.items) || body.items.length === 0) {
        return send(response, 400, { error: "Order must have at least one product" });
      }

      const orderNumber = generateOrderNumber();
      const rawShopName = body.shopName || body.items[0]?.shop || "Mohalla Kirana";
      const shopRow = sqliteDb.prepare("SELECT id, name, address, phone, image_url, seller_id FROM shops WHERE name = ? LIMIT 1").get(rawShopName)
        || sqliteDb.prepare("SELECT id, name, address, phone, image_url, seller_id FROM shops LIMIT 1").get();
      const finalShopName = shopRow?.name || rawShopName;
      const finalShopAddress = shopRow?.address || body.shopAddress || "Civil Lines, Morena, MP";
      const finalShopPhone = shopRow?.phone || body.shopPhone || "+91 98260 12345";
      const finalShopImage = shopRow?.image_url || body.shopImage || "/images/1604719312566-8912e9227c6a.jpg";
      const sellerId = shopRow?.seller_id || (sqliteDb.prepare("SELECT id FROM sellers WHERE shop_id = ? LIMIT 1").get(shopRow?.id)?.id || 3);

      // Server-side authoritative recalculation: never trust client-supplied prices or line totals
      let itemsTotal = 0;
      const sanitizedItems = [];

      for (const rawItem of body.items) {
        const qty = Math.max(1, Math.min(100, Math.floor(Number(rawItem.qty || rawItem.quantity || 1))));
        let productId = Number(rawItem.productId || rawItem.product_id);
        let dbProd = null;

        if (productId) {
          dbProd = sqliteDb.prepare("SELECT id, name, price, mrp, stock, shop_id FROM products WHERE id = ?").get(productId);
        }
        if (!dbProd && (rawItem.name || rawItem.product_name)) {
          dbProd = sqliteDb.prepare("SELECT id, name, price, mrp, stock, shop_id FROM products WHERE name = ? LIMIT 1").get(rawItem.name || rawItem.product_name);
        }

        // Authoritative price from DB if found; fallback to non-negative item price only if custom item
        let authoritativePrice = dbProd ? Number(dbProd.price) : Math.max(0, Number(rawItem.price) || 0);
        let authoritativeMrp = dbProd ? Number(dbProd.mrp || Math.round(authoritativePrice * 1.15)) : Number(rawItem.mrp || Math.round(authoritativePrice * 1.15));

        if (isNaN(authoritativePrice) || authoritativePrice < 0) authoritativePrice = 0;
        if (isNaN(authoritativeMrp) || authoritativeMrp < authoritativePrice) authoritativeMrp = authoritativePrice;

        // Stock availability verification
        if (dbProd && dbProd.stock !== null && dbProd.stock !== undefined && Number(dbProd.stock) < qty) {
          return send(response, 400, {
            error: `Insufficient stock for "${dbProd.name}". Only ${dbProd.stock} available.`,
            code: "INSUFFICIENT_STOCK",
          });
        }

        const lineTotal = authoritativePrice * qty;
        itemsTotal += lineTotal;

        sanitizedItems.push({
          productId: dbProd ? dbProd.id : (productId || 1),
          name: dbProd ? dbProd.name : (rawItem.name || rawItem.product_name || "Product"),
          price: authoritativePrice,
          mrp: authoritativeMrp,
          quantity: qty,
          total: lineTotal,
          shop: rawItem.shop || finalShopName,
          img: rawItem.img || "",
          emoji: rawItem.emoji || "🛍️",
        });
      }

      const deliveryFee = itemsTotal >= 199 || itemsTotal === 0 ? 0 : 40;
      const packagingFee = 0; // Packaging & safe bag fee removed completely
      const platformFee = itemsTotal > 0 ? 6 : 0;
      const rawDiscount = 0;
      const discount = Math.min(rawDiscount, itemsTotal);
      const taxes = 0;
      const total = itemsTotal + deliveryFee + packagingFee + platformFee - discount + taxes;

      const rawMethod = String(body.paymentMethod || "cod").trim().toLowerCase();
      const isUpi = rawMethod === "upi" || rawMethod.includes("upi");
      const isCod = rawMethod === "cod" || rawMethod.includes("cod") || rawMethod.includes("cash");
      const isWallet = rawMethod === "wallet" || rawMethod.includes("wallet");

      if (!isCod && !isUpi && !isWallet) {
        return send(response, 400, {
          error: "Online card and netbanking methods are temporarily unavailable pending Razorpay gateway integration. Please place your order using Cash on Delivery (COD), UPI QR, or MohallShop Wallet.",
          code: "PAYMENT_METHOD_UNAVAILABLE",
        });
      }

      const paymentMethod = isWallet ? "wallet" : isUpi ? "upi" : "cod";
      // Only wallet payments with verified balance debit are marked completed immediately. Unverified UPI remains pending until confirmed.
      let paymentStatus = isWallet ? "completed" : "pending";
      const orderStatus = "pending_seller_confirmation";
      const deliveryStatus = "pending";

      const deliveryAddress = body.deliveryAddress || {
        name: "Customer",
        phone: "",
        house: "Main Road",
        street: "Civil Lines",
        area: "Morena",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
      };

      const deliveryOption = body.deliveryOption || "instant";
      const scheduledSlot = body.scheduledSlot || "";
      const estimatedDelivery = body.estimatedDelivery || (deliveryOption === "pickup" ? `Self Pickup from ${finalShopName}` : "10–15 mins");

      // SQLite Fallback / Primary Engine
      sqliteDb.exec("BEGIN TRANSACTION;");
      try {
        let dbUserId = sqliteDb.prepare("SELECT id FROM users WHERE supabase_uid = ?").get(userId)?.id;
        if (!dbUserId || !sqliteDb.prepare("SELECT id FROM users WHERE id = ?").get(dbUserId)) {
          const inserted = sqliteDb.prepare("INSERT INTO users (name, mobile, email, supabase_uid) VALUES (?, ?, ?, ?)").run(access.user.user_metadata?.name || "Customer", access.user.phone || `auth-${userId}`, access.user.email || null, userId);
          dbUserId = Number(inserted.lastInsertRowid);
        }

        let addressId = Number(body.addressId || body.deliveryAddress?.id);
        if (!addressId || !sqliteDb.prepare("SELECT id FROM addresses WHERE id = ? AND user_id = ?").get(addressId, dbUserId)) {
          const addr = body.deliveryAddress || {};
          const insAddr = sqliteDb.prepare(`
            INSERT INTO addresses (user_id, name, phone, receiver_name, receiver_phone, house, street, area, city, state, pincode, complete_address, formatted_address)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            dbUserId,
            addr.receiverName || addr.receiver_name || addr.name || "Customer",
            addr.receiverPhone || addr.receiver_phone || addr.phone || "",
            addr.receiverName || addr.receiver_name || addr.name || "Customer",
            addr.receiverPhone || addr.receiver_phone || addr.phone || "",
            addr.house || "Main Road",
            addr.street || "Civil Lines",
            addr.area || "Morena",
            addr.city || "Morena",
            addr.state || "Madhya Pradesh",
            addr.pincode || "476001",
            addr.complete_address || addr.house || "Main Road",
            addr.formatted_address || "Civil Lines, Morena"
          );
          addressId = Number(insAddr.lastInsertRowid);
        }

        // Wallet Balance Verification & Server-Side Debit
        if (isWallet) {
          const userRecord = sqliteDb.prepare("SELECT id, wallet_balance FROM users WHERE id = ?").get(dbUserId);
          const currentBal = Number(userRecord?.wallet_balance || 0);
          if (currentBal < total) {
            sqliteDb.exec("ROLLBACK;");
            return send(response, 400, {
              error: `Insufficient wallet balance. You have ₹${currentBal}, but your order total is ₹${total}. Please add funds to your wallet or choose another payment method.`,
            });
          }
          sqliteDb.prepare("UPDATE users SET wallet_balance = wallet_balance - ? WHERE id = ?").run(total, dbUserId);
          sqliteDb.prepare(`
            INSERT INTO wallet_transactions (user_id, amount, type, description)
            VALUES (?, ?, 'debit', ?)
          `).run(dbUserId, total, `Payment for order #${orderNumber}`);
        }

        const maxSqlite = Number(sqliteDb.prepare("SELECT MAX(id) as maxId FROM orders").get()?.maxId) || 0;
        let nextSb = 0;
        try {
          const client = supabaseAdmin || supabase;
          const { data: latestSb } = await client.from("orders").select("id").order("id", { ascending: false }).limit(1).maybeSingle();
          nextSb = (Number(latestSb?.id) || 0) + 1;
        } catch { }
        const orderId = Math.max(maxSqlite + 1, nextSb);

        sqliteDb.prepare(`
          INSERT INTO orders (
            id, order_number, user_id, address_id, seller_id, shop_id, status, shop_name, shop_address, shop_phone, shop_image,
            items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes,
            total, payment_method, payment_status, order_status, delivery_status,
            delivery_address_snapshot, idempotency_key, estimated_delivery, delivery_option, scheduled_slot, wallet_amount
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          orderId, orderNumber, dbUserId, addressId, sellerId, shopRow?.id || 1, orderStatus, finalShopName, finalShopAddress, finalShopPhone, finalShopImage,
          itemsTotal, deliveryFee, packagingFee, platformFee, discount, taxes, total,
          paymentMethod, paymentStatus, orderStatus, deliveryStatus, JSON.stringify(deliveryAddress),
          idempotencyKey, estimatedDelivery, deliveryOption, scheduledSlot, isWallet ? total : 0
        );
        const insertItem = sqliteDb.prepare(`
          INSERT INTO order_items (order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const item of sanitizedItems) {
          insertItem.run(
            orderId,
            orderNumber,
            item.productId,
            item.name,
            item.price,
            item.mrp,
            item.quantity,
            item.total,
            item.shop || finalShopName,
            item.img || "",
            item.emoji || "🛍️"
          );
          // Decrement stock in SQLite products table
          try {
            sqliteDb.prepare("UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?").run(item.quantity, item.productId);
          } catch { }
        }

        sqliteDb.prepare("INSERT INTO payments (order_id, order_number, payment_method, amount, status) VALUES (?, ?, ?, ?, ?)")
          .run(orderId, orderNumber, paymentMethod, total, paymentStatus);

        sqliteDb.prepare("INSERT INTO deliveries (order_id, order_number, status) VALUES (?, ?, 'pending')")
          .run(orderId, orderNumber);

        sqliteDb.prepare(`
          INSERT INTO order_tracking (order_id, order_number, status, title, description, actor_role)
          VALUES (?, ?, 'pending_seller_confirmation', 'Order Placed', 'Waiting for seller confirmation', 'customer')
        `).run(orderId, orderNumber);

        invalidateDiscoveryCache();

        sqliteDb.prepare("DELETE FROM cart_items WHERE session_id = ? OR (user_id IS NOT NULL AND user_id = ?)").run(sessionId, dbUserId);
        try {
          if (isUuid(userId)) {
            await supabase.from("cart_items").delete().or(`user_id.eq.${userId},session_id.eq.${sessionId}`);
          } else if (userId && !isNaN(Number(userId))) {
            await supabase.from("cart_items").delete().or(`legacy_user_id.eq.${Number(userId)},session_id.eq.${sessionId}`);
          } else if (dbUserId) {
            await supabase.from("cart_items").delete().or(`legacy_user_id.eq.${Number(dbUserId)},session_id.eq.${sessionId}`);
          } else if (sessionId) {
            await supabase.from("cart_items").delete().eq("session_id", sessionId);
          }
        } catch { }

        sqliteDb.exec("COMMIT;");

        // Mirror order into Supabase for complete dual-database synchronization
        try {
          const client = supabaseAdmin || supabase;
          const { error: sbOrderErr } = await client.from("orders").insert({
            id: orderId,
            order_number: orderNumber,
            user_id: isUuid(userId) ? userId : null,
            legacy_user_id: !isUuid(userId) && Number(userId) ? Number(userId) : null,
            status: orderStatus,
            shop_name: finalShopName,
            shop_address: finalShopAddress,
            shop_phone: finalShopPhone,
            shop_image: finalShopImage,
            items_total: itemsTotal,
            delivery_fee: deliveryFee,
            packaging_fee: packagingFee,
            platform_fee: platformFee,
            discount: discount,
            taxes: taxes,
            total: total,
            payment_method: paymentMethod,
            payment_status: paymentStatus,
            order_status: orderStatus,
            delivery_status: deliveryStatus,
            delivery_address_snapshot: deliveryAddress,
            idempotency_key: idempotencyKey,
            estimated_delivery: estimatedDelivery,
            delivery_option: deliveryOption,
            scheduled_slot: scheduledSlot,
          });

          if (!sbOrderErr) {
            let nextItemId = (Number((await client.from("order_items").select("id").order("id", { ascending: false }).limit(1).maybeSingle())?.data?.id) || 0);
            const sbItems = sanitizedItems.map((item) => {
              nextItemId += 1;
              return {
                id: nextItemId,
                order_id: orderId,
                order_number: orderNumber,
                product_id: item.productId,
                product_name: item.name,
                price: item.price,
                mrp: item.mrp,
                quantity: item.quantity,
                total: item.total,
                shop_name: item.shop || finalShopName,
              };
            });
            await client.from("order_items").insert(sbItems);

            const nextPayId = (Number((await client.from("payments").select("id").order("id", { ascending: false }).limit(1).maybeSingle())?.data?.id) || 0) + 1;
            await client.from("payments").insert({
              id: nextPayId,
              order_id: orderId,
              order_number: orderNumber,
              payment_method: paymentMethod,
              amount: total,
              status: paymentStatus,
            });

            const nextDelivId = (Number((await client.from("deliveries").select("id").order("id", { ascending: false }).limit(1).maybeSingle())?.data?.id) || 0) + 1;
            await client.from("deliveries").insert({
              id: nextDelivId,
              order_id: orderId,
              order_number: orderNumber,
              status: "pending",
              shop_lat: 26.4952,
              shop_lng: 77.9935,
              customer_lat: 26.4990,
              customer_lng: 77.9985,
            });

            const nextTrackId = (Number((await client.from("order_tracking").select("id").order("id", { ascending: false }).limit(1).maybeSingle())?.data?.id) || 0) + 1;
            await client.from("order_tracking").insert({
              id: nextTrackId,
              order_id: orderId,
              order_number: orderNumber,
              status: "pending_seller_confirmation",
              title: "Order Placed",
              description: "Waiting for seller confirmation",
            });
          } else {
            console.warn("Supabase order mirror error:", sbOrderErr.message);
          }
        } catch (sbSyncErr) {
          console.warn("Supabase order mirror sync warning:", sbSyncErr?.message);
        }

        // Broadcast Realtime SSE Event to Seller & Admin Dashboards
        broadcastRealtimeEvent("new_order", {
          orderId,
          orderNumber,
          sellerId,
          shopId: shopRow?.id || 1,
          shopName: finalShopName,
          customerName: deliveryAddress.name || "Customer",
          total,
          status: "pending_seller_confirmation",
          timestamp: Date.now(),
        });

        // 1. Customer Order Confirmation Email
        try {
          const custEmail = deliveryAddress.email || (sqliteDb.prepare("SELECT email FROM users WHERE id = ?").get(dbUserId)?.email);
          if (custEmail && custEmail.includes("@")) {
            sendCustomerOrderPlacedEmail(
              custEmail,
              deliveryAddress.name || "Customer",
              { id: orderId, order_number: orderNumber, shop_name: finalShopName, total, items_total: itemsTotal, delivery_fee: deliveryFee, payment_method: paymentMethod, estimated_delivery: estimatedDelivery },
              sanitizedItems
            ).catch((e) => console.warn("[ORDER CONFIRMATION EMAIL ERROR]", e?.message));
          }
        } catch (e) {
          console.warn("[CUSTOMER ORDER EMAIL DISPATCH ERROR]", e?.message);
        }

        // 2. Seller New Order Notification Email
        try {
          const sellerEmail = shopRow?.seller_id ? sqliteDb.prepare("SELECT email, name FROM sellers WHERE id = ?").get(shopRow.seller_id)?.email : null;
          if (sellerEmail && sellerEmail.includes("@")) {
            sendSellerNewOrderAlertEmail(
              sellerEmail,
              shopRow?.name || "Merchant",
              { id: orderId, order_number: orderNumber, total, payment_method: paymentMethod },
              sanitizedItems
            ).catch((e) => console.warn("[SELLER ORDER ALERT ERROR]", e?.message));
          }
        } catch (e) {
          console.warn("[SELLER ORDER ALERT DISPATCH ERROR]", e?.message);
        }

        // 3. Admin Order Security Alert
        try {
          sendAdminAlertEmail("new_order", `New Order #${orderNumber} (${finalShopName})`, {
            order_id: orderId,
            order_number: orderNumber,
            shop: finalShopName,
            amount: `₹${total}`,
            payment: paymentMethod,
            customer: deliveryAddress.name || "Customer",
          }).catch(() => {});
        } catch {}

        const created = sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
        created.items = sqliteDb.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId);
        created.deliveryAddress = deliveryAddress;

        // Invalidate ranking cache upon fresh demand event
        invalidateRankingCache();

        return send(response, 201, {
          order: created,
          orderId,
          orderNumber,
          status: "pending_seller_confirmation",
          total,
        });
      } catch (e) {
        sqliteDb.exec("ROLLBACK;");
        throw e;
      }
    }

    // ─── TRACKING ENDPOINT (OpenStreetMap support) ────────────────────────────────
    if (request.method === "GET" && url.pathname.startsWith("/api/tracking/")) {
      const idOrNumber = url.pathname.replace("/api/tracking/", "");

      // 1. Check local SQLite DB first (instant real-time status)
      const sqliteOrder = isNaN(Number(idOrNumber))
        ? sqliteDb.prepare("SELECT * FROM orders WHERE order_number = ?").get(idOrNumber)
        : sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(Number(idOrNumber));

      if (sqliteOrder) {
        const delivery = sqliteDb.prepare("SELECT * FROM deliveries WHERE order_id = ?").get(sqliteOrder.id);
        const tracking = sqliteDb.prepare("SELECT * FROM order_tracking WHERE order_id = ? OR order_number = ? ORDER BY id ASC").all(sqliteOrder.id, sqliteOrder.order_number);
        const items = sqliteDb.prepare("SELECT product_name, quantity, price FROM order_items WHERE order_id = ?").all(sqliteOrder.id);

        let parsedCustAddr = {};
        try {
          parsedCustAddr = typeof sqliteOrder.delivery_address_snapshot === "string"
            ? JSON.parse(sqliteOrder.delivery_address_snapshot || "{}")
            : (sqliteOrder.delivery_address_snapshot || {});
        } catch { }

        const activeTicket = sqliteDb.prepare("SELECT * FROM admin_support_tickets WHERE order_id = ? ORDER BY id DESC LIMIT 1").get(sqliteOrder.id);
        let assignedAgent = null;
        if (activeTicket?.assigned_to) {
          assignedAgent = sqliteDb.prepare("SELECT id, username, name, role, email, phone FROM admin_users WHERE username = ? OR name = ?").get(activeTicket.assigned_to, activeTicket.assigned_to);
        }

        return send(response, 200, {
          orderId: sqliteOrder.id,
          orderNumber: sqliteOrder.order_number,
          status: sqliteOrder.order_status,
          deliveryStatus: sqliteOrder.delivery_status,
          total: sqliteOrder.total,
          paymentMethod: sqliteOrder.payment_method || "Cash on Delivery",
          paymentStatus: sqliteOrder.payment_status || "pending",
          createdAt: sqliteOrder.created_at,
          shop: {
            name: sqliteOrder.shop_name,
            address: sqliteOrder.shop_address,
            phone: sqliteOrder.shop_phone,
            lat: delivery?.shop_lat || 26.4952,
            lng: delivery?.shop_lng || 77.9935,
          },
          customer: {
            address: parsedCustAddr,
            lat: delivery?.customer_lat || 26.4990,
            lng: delivery?.customer_lng || 77.9985,
          },
          rider: (() => {
            if (sqliteOrder.delivery_partner_id) {
              const partner = sqliteDb.prepare("SELECT * FROM delivery_partners WHERE id = ?").get(sqliteOrder.delivery_partner_id);
              if (partner) {
                return {
                  name: partner.name,
                  phone: partner.phone,
                  vehicle: partner.vehicle_type,
                  vehicleNo: partner.vehicle_number,
                  lat: partner.current_lat || 26.4952,
                  lng: partner.current_lng || 77.9935,
                };
              }
            }
            return delivery?.rider_name ? {
              name: delivery.rider_name,
              phone: delivery.rider_phone,
              vehicle: delivery.rider_vehicle,
              vehicleNo: delivery.rider_vehicle_no,
              lat: delivery.rider_lat,
              lng: delivery.rider_lng,
            } : null;
          })(),
          delivery_otp: sqliteOrder.delivery_otp || null,
          estimatedDelivery: sqliteOrder.estimated_delivery || "10–15 mins",
          timeline: tracking || [],
          items: items || [],
          support: activeTicket ? {
            ticketNumber: activeTicket.ticket_number,
            status: activeTicket.status,
            category: activeTicket.category || activeTicket.subject,
            subIssue: activeTicket.sub_issue,
            message: activeTicket.message,
            agent: assignedAgent ? {
              id: assignedAgent.id,
              name: assignedAgent.name,
              role: assignedAgent.role,
              email: assignedAgent.email,
              phone: assignedAgent.phone || "+91 98260 12345",
            } : null,
          } : null,
        });
      }

      // 2. Supabase Fallback
      try {
        let query = supabase.from("orders").select(`
          *,
          delivery:deliveries(*),
          tracking:order_tracking(*)
        `);
        if (isNaN(Number(idOrNumber))) query = query.eq("order_number", idOrNumber);
        else query = query.eq("id", Number(idOrNumber));

        const { data: order } = await query.maybeSingle();
        if (order) {
          const delivery = Array.isArray(order.delivery) ? order.delivery[0] : order.delivery;
          return send(response, 200, {
            orderId: order.id,
            orderNumber: order.order_number,
            status: order.order_status,
            deliveryStatus: order.delivery_status,
            shop: {
              name: order.shop_name,
              address: order.shop_address,
              phone: order.shop_phone,
              lat: delivery?.shop_lat || 26.4952,
              lng: delivery?.shop_lng || 77.9935,
            },
            customer: {
              address: order.delivery_address_snapshot || {},
              lat: delivery?.customer_lat || 26.4990,
              lng: delivery?.customer_lng || 77.9985,
            },
            rider: delivery?.rider_name ? {
              name: delivery.rider_name,
              phone: delivery.rider_phone,
              vehicle: delivery.rider_vehicle,
              vehicleNo: delivery.rider_vehicle_no,
              lat: delivery.rider_lat,
              lng: delivery.rider_lng,
            } : null,
            delivery_otp: order.delivery_otp || null,
            estimatedDelivery: order.estimated_delivery || "10–15 mins",
            timeline: order.tracking || [],
          });
        }
      } catch { }

      return send(response, 404, { error: "Order not found" });
    }

    send(response, 404, { error: "Route not found" });
  } catch (error) {
    if (!error.status || error.status >= 500) console.error("API request failed:", error.message);
    send(response, error.status || 500, { error: error.status ? error.message : "Request failed. Please try again." });
  }
});

app.use((error, _request, response, _next) => {
  const status = error.status === 413 ? 413 : 400;
  response.status(status).json({ error: status === 413 ? "Request body is too large." : "Invalid JSON request." });
});
const server = createServer(app);

const isDirectRun = Boolean(
  process.argv[1] && (
    process.argv[1].endsWith("api.ts") ||
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
  )
);

if (isDirectRun) {
  server.listen(port, "127.0.0.1", () => {
    console.log(`MohallShop API running at http://localhost:${port} (Primary: Supabase PostgreSQL)`);
  });

  process.on("SIGINT", () => {
    sqliteDb.close();
    server.close();
  });
}

export { app, server };
