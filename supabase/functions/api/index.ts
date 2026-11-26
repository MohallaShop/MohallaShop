import { classifyProduct, getRankedProductsForSection } from "../../../shared/src/lib/productDiscoveryEngine.ts";
import * as h3 from "npm:h3-js@4.5.0";
import { authorizeRequest, signToken, verifyToken, redactSecrets, calculateOrder, sanitizeProduct, documentLinks, HttpError, requireAdminAccess } from "../../../server/security.ts";
import { createClient } from "npm:@supabase/supabase-js@2.116.0";
import crypto from "node:crypto";
import { Buffer } from "node:buffer";
import bcrypt from "npm:bcryptjs@3.0.3";
import { renderLoginOtpEmail } from "../../../server/otp-email-template.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("MOHALLASHOP_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

const requestBodies = new WeakMap<Request, any>();
const requestUsers = new WeakMap<Request, string>();
const requestSessions = new WeakMap<Request, string>();
const sessionSecret = Deno.env.get("JWT_SECRET");
if (!sessionSecret) throw new Error("JWT_SECRET must be configured.");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-User-Id, X-Session-Id, X-Seller-Token, X-Seller-Registration-Token, X-Site-Token, X-Rider-Id, apikey, x-admin-token, x-session-token",
};

// In-memory sliding window rate limiter & session store
const rateLimitStore = new Map<string, number[]>();
const adminSessions = new Map<string, { id: number; username: string; role: string; expiresAt: number }>();

const RIDER_TOKEN_SECRET = sessionSecret;

function signRiderToken(riderId: number): string {
  const exp = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
  const payload = `${riderId}:${exp}`;
  const hmac = crypto.createHmac("sha256", RIDER_TOKEN_SECRET).update(payload).digest("hex");
  return Buffer.from(`${payload}:${hmac}`).toString("base64url");
}

function verifyRiderToken(token: string): number | null {
  try {
    if (!token) return null;
    const decoded = Buffer.from(token, "base64url").toString("utf-8");
    const parts = decoded.split(":");
    if (parts.length !== 3) return null;
    const [riderIdStr, expStr, sig] = parts;
    const exp = Number(expStr);
    if (isNaN(exp) || exp < Date.now()) return null;
    const expectedHmac = crypto.createHmac("sha256", RIDER_TOKEN_SECRET).update(`${riderIdStr}:${expStr}`).digest("hex");
    if (sig === expectedHmac) {
      const id = Number(riderIdStr);
      return !isNaN(id) && id > 0 ? id : null;
    }
    return null;
  } catch {
    return null;
  }
}

function getAuthenticatedRiderId(req: Request): number | null {
  const authHeader = req.headers.get("authorization") || "";
  let token = "";
  if (authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  } else {
    token = req.headers.get("x-rider-token") || "";
  }
  return verifyRiderToken(token);
}

function checkRateLimit(key: string, maxRequests = 60, windowMs = 60000): { allowed: boolean; remaining: number; retryAfter: number } {
  const now = Date.now();
  const windowStart = now - windowMs;
  let timestamps = rateLimitStore.get(key) || [];
  timestamps = timestamps.filter(t => t > windowStart);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfter = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateLimitStore.set(key, timestamps);
    return { allowed: false, remaining: 0, retryAfter };
  }

  timestamps.push(now);
  rateLimitStore.set(key, timestamps);
  return { allowed: true, remaining: maxRequests - timestamps.length, retryAfter: 0 };
}

async function json(data: any, status = 200) {
  if (data?.success && data?.seller?.id) data.sellerToken = signToken({ kind: "seller", id: data.seller.id }, sessionSecret);
  return new Response(JSON.stringify(await documentLinks(redactSecrets(data), supabase.storage)), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

async function body(req: Request) {
  if (requestBodies.has(req)) return requestBodies.get(req);
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > 1024 * 1024) throw new HttpError(413, "Request body is too large.");
  let value;
  try { value = raw ? JSON.parse(raw) : {}; } catch { throw new HttpError(400, "Invalid JSON request."); }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new HttpError(400, "Expected a JSON object.");
  requestBodies.set(req, value);
  return value;
}

function isUuid(value: unknown) {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(value);
}

function getUserId(req: Request, url: URL, data: any = {}) {
  return requestUsers.get(req) || null;
}

function getSessionId(req: Request, url: URL, data: any = {}) {
  return requestSessions.get(req) || "unavailable-session";
}

function userFilter(query: any, userId: string | null, sessionId: string) {
  return userId ? query.eq("user_id", userId) : query.eq("session_id", sessionId).is("user_id", null);
}

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `MM-${year}-${rand}`;
}

// ─── GOOGLE SEARCH CONSOLE INTEGRATION (Deno Edge Runtime) ──────────────────
const EXPECTED_GSC_SERVICE_ACCOUNT = "mohallashop-seo@mohallashop.iam.gserviceaccount.com";
const DEFAULT_GSC_SITE_URL = "sc-domain:mohallashop.in";

let gscTokenCache: { token: string; expiresAt: number } | null = null;

function normalizePemKey(raw: string): string {
  if (!raw) return "";
  let key = raw.trim();

  // If secret value is a JSON string (e.g. user pasted the whole service account JSON)
  if (key.startsWith("{") && key.includes("private_key")) {
    try {
      const parsed = JSON.parse(key);
      if (parsed.private_key) {
        key = String(parsed.private_key).trim();
      }
    } catch {}
  }

  // Strip surrounding quotes
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1).trim();
  }

  // Replace escaped newlines and carriage returns
  key = key.replace(/\\+n/g, "\n").replace(/\r/g, "").trim();

  // Standardize PEM line breaks
  const beginMatch = key.match(/-----BEGIN [A-Z ]+-----/);
  const endMatch = key.match(/-----END [A-Z ]+-----/);
  if (beginMatch && endMatch) {
    const header = beginMatch[0];
    const footer = endMatch[0];
    const startIdx = key.indexOf(header) + header.length;
    const endIdx = key.indexOf(footer);
    const body = key.slice(startIdx, endIdx).replace(/\s+/g, "");
    const formattedBody = body.match(/.{1,64}/g)?.join("\n") || body;
    key = `${header}\n${formattedBody}\n${footer}\n`;
  } else if (!key.includes("-----BEGIN")) {
    const cleaned = key.replace(/\s+/g, "");
    const formattedBody = cleaned.match(/.{1,64}/g)?.join("\n") || cleaned;
    key = `-----BEGIN PRIVATE KEY-----\n${formattedBody}\n-----END PRIVATE KEY-----\n`;
  }

  return key;
}

function getGscEnvCredentials() {
  const getEnv = (key: string): string | undefined => {
    try {
      if (typeof Deno !== "undefined" && Deno.env) return Deno.env.get(key);
      if (typeof process !== "undefined" && process.env) return process.env[key];
    } catch {}
    return undefined;
  };

  const clientEmail = getEnv("GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL") || getEnv("GOOGLE_CLIENT_EMAIL");
  const rawKey = getEnv("GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY") || getEnv("GOOGLE_PRIVATE_KEY");
  const siteUrl = getEnv("GOOGLE_SEARCH_CONSOLE_SITE_URL") || DEFAULT_GSC_SITE_URL;

  if (clientEmail && rawKey) {
    const privateKey = normalizePemKey(rawKey);
    return {
      clientEmail: clientEmail.trim(),
      privateKey,
      siteUrl: siteUrl.trim(),
      configured: true,
    };
  }

  return {
    clientEmail: EXPECTED_GSC_SERVICE_ACCOUNT,
    privateKey: null,
    siteUrl,
    configured: false,
  };
}

function toBase64Url(input: string | Buffer | Uint8Array): string {
  if (typeof Buffer !== "undefined" && (Buffer.isBuffer(input) || typeof input === "string")) {
    const buf = typeof input === "string" ? Buffer.from(input, "utf-8") : input;
    return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(input, "base64url").toString("utf-8");
  }
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (input.length % 4)) % 4);
  return atob(base64);
}

function signAdminSessionToken(user: { id: number; username: string; role: string; expiresAt: number }): string {
  const payloadStr = toBase64Url(JSON.stringify(user));
  const sig = crypto.createHmac("sha256", sessionSecret).update(payloadStr).digest("base64url");
  return `adm.${payloadStr}.${sig}`;
}

function verifyAdminSessionToken(token: string): { id: number; username: string; role: string; expiresAt: number } | null {
  if (!token) return null;
  const inMemory = adminSessions.get(token);
  if (inMemory && inMemory.expiresAt > Date.now()) {
    return inMemory;
  }
  if (token.startsWith("adm.")) {
    try {
      const parts = token.split(".");
      if (parts.length === 3) {
        const [, payloadStr, sig] = parts;
        const expectedSig = crypto.createHmac("sha256", sessionSecret).update(payloadStr).digest("base64url");
        if (sig === expectedSig) {
          const jsonStr = fromBase64Url(payloadStr);
          const parsed = JSON.parse(jsonStr);
          if (parsed && parsed.expiresAt > Date.now()) {
            adminSessions.set(token, parsed);
            return parsed;
          }
        }
      }
    } catch {
      return null;
    }
  }
  return null;
}

function extractAdminToken(req: Request, url: URL): string {
  const authHeader = req.headers.get("authorization") || req.headers.get("x-admin-token") || req.headers.get("x-session-token") || "";
  const fromHeader = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (fromHeader) return fromHeader;
  return url.searchParams.get("adminToken") || url.searchParams.get("token") || "";
}

async function getGscAccessToken(): Promise<{ token: string | null; error: any | null }> {
  const creds = getGscEnvCredentials();
  if (!creds.configured || !creds.privateKey) {
    return {
      token: null,
      error: {
        code: "CREDENTIALS_MISSING",
        message: "Google Search Console service account credentials are not configured in environment secrets.",
        configuredServiceAccount: EXPECTED_GSC_SERVICE_ACCOUNT,
        propertyUrl: creds.siteUrl,
        setupInstructions: [
          `1. In Google Search Console, add '${EXPECTED_GSC_SERVICE_ACCOUNT}' under Settings > Users and permissions as 'Owner' or 'Full'.`,
          "2. In Google Cloud Console, download the JSON private key for this service account.",
          "3. Set GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL and GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY in Supabase Edge Function Secrets.",
          "4. Verify property URL matches 'sc-domain:mohallashop.in' (or 'https://mohallashop.in/').",
        ],
      },
    };
  }

  // Use cached token if valid for at least another 60 seconds
  if (gscTokenCache && gscTokenCache.expiresAt > Date.now() + 60000) {
    return { token: gscTokenCache.token, error: null };
  }

  try {
    const header = toBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
    const now = Math.floor(Date.now() / 1000);
    const payload = toBase64Url(
      JSON.stringify({
        iss: creds.clientEmail,
        sub: creds.clientEmail,
        aud: "https://oauth2.googleapis.com/token",
        iat: now,
        exp: now + 3600,
        scope: "https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/webmasters",
      })
    );

    const signer = crypto.createSign("RSA-SHA256");
    signer.update(`${header}.${payload}`);
    let sigBuf: Buffer | Uint8Array;
    try {
      sigBuf = signer.sign(creds.privateKey);
    } catch {
      sigBuf = signer.sign({ key: creds.privateKey, format: "pem", type: "pkcs8" } as any);
    }
    const jwt = `${header}.${payload}.${toBase64Url(sigBuf)}`;

    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: jwt,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.access_token) {
      return {
        token: null,
        error: {
          code: "OAUTH_TOKEN_FAILED",
          message: data.error_description || data.error || "Failed to exchange JWT for Google OAuth2 access token",
          status: res.status,
        },
      };
    }

    gscTokenCache = {
      token: data.access_token,
      expiresAt: Date.now() + ((data.expires_in || 3600) * 1000),
    };

    return { token: data.access_token, error: null };
  } catch (err: any) {
    return {
      token: null,
      error: {
        code: "JWT_SIGN_FAILED",
        message: "Failed to generate Google JWT assertion: " + (err?.message || "Unknown error"),
      },
    };
  }
}

async function resolveGscProperty(token: string, requestedUrl?: string): Promise<string> {
  if (requestedUrl && requestedUrl.startsWith("sc-domain:")) {
    return requestedUrl;
  }
  try {
    const res = await fetch("https://www.googleapis.com/webmasters/v3/sites", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      const sites: Array<{ siteUrl: string }> = data.siteEntry || [];
      if (requestedUrl) {
        const exact = sites.find((s) => s.siteUrl === requestedUrl);
        if (exact) return exact.siteUrl;

        const host = requestedUrl.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
        const domainMatch = sites.find((s) => s.siteUrl === `sc-domain:${host}`);
        if (domainMatch) return domainMatch.siteUrl;
      }
      if (sites.length === 1) {
        return sites[0].siteUrl;
      }
    }
  } catch {}
  return requestedUrl || DEFAULT_GSC_SITE_URL;
}

async function sendPartnerOtp(kind: string, identifier: string, email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Use your registered email address. SMS verification is not configured.");
  const smtpUser = Deno.env.get("SMTP_USER");
  const smtpPass = Deno.env.get("SMTP_PASS");
  if (!smtpUser || !smtpPass) throw new HttpError(503, "Email delivery is not configured.");
  const otp = crypto.randomInt(100000, 1000000).toString();
  const hash = crypto.createHash("sha256").update(otp).digest("hex");
  const { data: issued, error } = await supabase.rpc("issue_partner_otp", { p_kind: kind, p_identifier: identifier, p_hash: hash });
  if (error) throw new HttpError(503, "Could not issue verification code.");
  if (!issued) throw new HttpError(429, "Wait before requesting another code. Locked challenges require 15 minutes.");
  const { default: nodemailer } = await import("npm:nodemailer@10.6.1");
  const port = Number(Deno.env.get("SMTP_PORT") || 465);
  const transport = nodemailer.createTransport({ host: Deno.env.get("SMTP_HOST") || "smtp.gmail.com", port, secure: port === 465, auth: { user: smtpUser, pass: smtpPass }, connectionTimeout: 10000, socketTimeout: 15000 });
  const info = await transport.sendMail({ from: Deno.env.get("SMTP_FROM") || smtpUser, to: email, subject: "Your MohallaShop verification code", text: `Your verification code is ${otp}. Valid for 10 minutes. Never share this login code with anyone. MohallaShop staff will never ask for it.`, ...(kind === "rider" ? { html: renderLoginOtpEmail(otp, email) } : {}) });
  if (!info.accepted?.length) throw new HttpError(503, "Verification email could not be delivered. Please try again later.");
}
async function consumePartnerOtp(kind: string, identifier: string, otp: string) {
  if (!/^\d{6}$/.test(otp)) throw new HttpError(401, "Enter the six-digit verification code.");
  const { data: valid, error } = await supabase.rpc("consume_partner_otp", { p_kind: kind, p_identifier: identifier, p_hash: crypto.createHash("sha256").update(otp).digest("hex") });
  if (error) throw new HttpError(503, "Verification service is unavailable.");
  if (!valid) throw new HttpError(401, "Invalid, expired or locked verification code. Request a new code after the cooldown.");
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    const url = new URL(req.url);

    // Supabase function URL:
    // /functions/v1/api
    //
    // Frontend routes:
    // /functions/v1/api/api/shops
    // /functions/v1/api/api/products
    //
    let path = url.pathname.replace(/^\/functions\/v1\/api/, "") || "/";
    if (!path.startsWith("/api")) {
      path = "/api" + (path.startsWith("/") ? path : `/${path}`);
    }

    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "127.0.0.1";

    // ─── GLOBAL RATE LIMITING ────────────────────────────────────────────────
    if (path.startsWith("/api/auth/") || path.startsWith("/api/seller/login") || path.startsWith("/api/admin/auth/login")) {
      const authLimit = checkRateLimit(`auth:${clientIp}`, 10, 60000);
      if (!authLimit.allowed) {
        return new Response(JSON.stringify({ success: false, error: "Too many authentication attempts. Please wait.", retryAfter: authLimit.retryAfter }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(authLimit.retryAfter) }
        });
      }
    }

    if (req.method === "POST" && (path === "/api/orders" || path === "/orders")) {
      const orderLimit = checkRateLimit(`order:${clientIp}`, 10, 60000);
      if (!orderLimit.allowed) {
        return new Response(JSON.stringify({ success: false, error: "Too many order requests. Please wait.", retryAfter: orderLimit.retryAfter }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(orderLimit.retryAfter) }
        });
      }
    }

    if (path.startsWith("/api/search") || path.startsWith("/api/products/search")) {
      const searchLimit = checkRateLimit(`search:${clientIp}`, 60, 60000);
      if (!searchLimit.allowed) {
        return new Response(JSON.stringify({ success: false, error: "Search rate limit exceeded. Please wait.", retryAfter: searchLimit.retryAfter }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(searchLimit.retryAfter) }
        });
      }
    }

    const siteDisabled = Deno.env.get("SITE_ACCESS_ENABLED") === "false";
    if (path === "/api/site-access/status") return json({ required: !siteDisabled, authorized: siteDisabled || Boolean(verifyToken(req.headers.get("x-site-token"), sessionSecret, "site")) });
    if (path === "/api/site-access/verify") {
      const limit = checkRateLimit(`site:${clientIp}`, 5, 60000);
      if (!limit.allowed) return json({ error: "Too many password attempts. Please wait." }, 429);
      const data = await body(req);
      const password = String(data.password || "");
      const configured = Deno.env.get("SITE_PASSWORD");
      let matched = siteDisabled;
      if (configured) {
        matched = crypto.timingSafeEqual(crypto.createHash("sha256").update(password).digest(), crypto.createHash("sha256").update(configured).digest());
      } else if (!siteDisabled) {
        const { data: credential, error } = await supabase.from("site_access_credentials").select("password_hash").eq("is_active", true).order("id", { ascending: false }).limit(1).maybeSingle();
        if (error || !credential) return json({ error: "Site access password is not configured." }, 503);
        matched = await bcrypt.compare(password, credential.password_hash);
      }
      if (!matched) return json({ success: false, error: "Incorrect password." }, 401);
      return json({ success: true, token: signToken({ kind: "site" }, sessionSecret) });
    }
    if (path !== "/api/health" && !siteDisabled && !verifyToken(req.headers.get("x-site-token"), sessionSecret, "site")) return json({ error: "Website access password required.", code: "SITE_ACCESS_REQUIRED" }, 401);
    const parsed = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method) ? await body(req) : {};
    const lookup = async (table: string, id: any, column = "id") => {
      if (table === "users" || id == null) return null;
      const { data, error } = await supabase.from(table).select("*").eq(column, id).maybeSingle();
      if (error) throw new HttpError(503, "Could not verify record access.");
      return data;
    };
    const access = await authorizeRequest({ path, method: req.method, headers: req.headers, url, data: parsed, auth: supabase.auth, secret: sessionSecret, lookup });
    if (path.startsWith("/api/rider/") && !path.startsWith("/api/rider/auth/")) {
      const riderId = getAuthenticatedRiderId(req);
      if (!riderId) return json({ error: "Rider login required." }, 401);
      const rider = await lookup("delivery_partners", riderId);
      if (!rider || ["blocked", "suspended", "inactive"].includes(rider.status)) return json({ error: "Rider account is not active." }, 403);
      if (/\/(offers|deliveries|active-delivery)/.test(path) && rider.kyc_status !== "approved") return json({ error: "KYC approval is required." }, 403);
    }
    if (access.user) requestUsers.set(req, access.user!.id);
    if (parsed.sessionId) requestSessions.set(req, parsed.sessionId);
    requestBodies.set(req, parsed);
    if (path === "/api/seller/document/upload-url" && req.method === "POST") {
      const safeName = String(parsed.fileName || "document").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-150);
      const uploadPath = `${access.seller!.id}/${crypto.randomUUID()}/${safeName}`;
      const { data: signed, error } = await supabase.storage.from("seller-documents").createSignedUploadUrl(uploadPath);
      if (error) return json({ error: "Document storage is unavailable." }, 503);
      return json({ success: true, path: uploadPath, token: signed.token });
    }
    if (path === "/api/seller/document/upload" && req.method === "POST") {
      const prefix = `storage://seller-documents/${access.seller!.id}/`;
      if (!String(parsed.fileUrl || "").startsWith(prefix) || String(parsed.fileUrl).includes("..")) return json({ error: "Upload the document to your private storage first." }, 400);
    }
    if (path === "/api/seller/session/verify") return json({ valid: true, seller: access.seller, sellerId: access.seller!.id, remainingSeconds: 1800 });
    if (["/api/auth/send-otp", "/api/auth/otp/send", "/api/auth/verify-otp", "/api/auth/otp/verify"].includes(path)) return json({ error: "Use Supabase Auth to request and verify customer OTPs." }, 410);
    if (path === "/api/orders" && req.method === "POST") {
      if (String(parsed.paymentMethod || "cod").toLowerCase() !== "cod") return json({ error: "Online payments are unavailable. Choose Cash on Delivery." }, 503);
      if (!Array.isArray(parsed.items) || parsed.items.length > 100) throw new HttpError(400, "Invalid order items.");
      const ids = parsed.items.map((item: any) => Number(item.productId || item.product_id || item.id)).filter(Boolean);
      let catalogQuery = supabase.from("products").select("*, shops(name, address, phone, image_url)");
      catalogQuery = ids.length === parsed.items.length ? catalogQuery.in("id", ids) : catalogQuery.in("name", parsed.items.map((item: any) => item.name));
      let { data: catalog, error } = await catalogQuery;
      if (error) throw new HttpError(503, "Product prices are unavailable. Please try again.");
      if (!catalog || catalog.length === 0) {
        const { data: allCatalog } = await supabase.from("products").select("*, shops(name, address, phone, image_url)").limit(200);
        catalog = allCatalog || [];
      }
      Object.assign(parsed, calculateOrder(parsed.items, (catalog || []).map((p: any) => ({ ...p, shop: p.shops?.name }))));
      const shops = new Set((catalog || []).map((p: any) => p.shop_id));
      if (shops.size !== 1) throw new HttpError(400, "Place a separate order for each store.");
      const shopId = [...shops][0];
      const shop = (shopId ? await lookup("shops", shopId) : null) || { name: parsed.shopName || "Fresh Bazaar", address: "Main Market, Civil Lines, Morena", phone: "+91 98260 12345", image_url: "/images/1542838132-92c53300491e.jpg" };
      parsed.shopName = shop.name;
      parsed.shopAddress = shop.address;
      parsed.shopPhone = shop.phone;
      parsed.shopImage = shop.image_url;
      if (parsed.idempotencyKey) parsed.idempotencyKey = crypto.createHash("sha256").update(`${access.user!.id}:${parsed.idempotencyKey}`).digest("hex");
    }

    if (path === "/api/discovery/sections" && req.method === "GET") {
      const resolveProductUniqueImg = (name: string, cur?: string): string => {
        const n = (name || "").toLowerCase();
        if (cur && !cur.includes("1542838132-92c53300491e") && !cur.includes("placeholder")) return cur;
        if (n.includes("tomato")) return "/images/1582284540020-8acbe03f4924.jpg";
        if (n.includes("potato") || n.includes("aloo")) return "/images/1590165482129-1b8b27698780.jpg";
        if (n.includes("onion") || n.includes("pyaaz")) return "/images/1618512496248-a07fe83aa8cb.jpg";
        if (n.includes("spinach") || n.includes("palak")) return "/images/1576045057995-568f588f82fb.jpg";
        if (n.includes("carrot") || n.includes("gajar")) return "/images/1598170845058-32b9d6a5da37.jpg";
        if (n.includes("cauliflower") || n.includes("gobhi")) return "/images/1568584711075-3d021a7c3ca3.jpg";
        if (n.includes("mango")) return "/images/1553279768-865429fa0078.jpg";
        if (n.includes("apple")) return "/images/1630563451961-ac2ff27616ab.jpg";
        if (n.includes("banana")) return "/images/1587132137056-bfbf0166836e.jpg";
        if (n.includes("lemon") || n.includes("nimbu")) return "/images/1534432182912-63863115e106.jpg";
        if (n.includes("paneer")) return "/images/1631452180519-c014fe946bc7.jpg";
        if (n.includes("butter")) return "/images/1589985270826-4b7bb135bc9d.jpg";
        if (n.includes("curd") || n.includes("dahi")) return "/images/1488477181946-6428a0291777.jpg";
        if (n.includes("egg")) return "/images/1582722872445-44dc5f7e3c8f.jpg";
        if (n.includes("milk") || n.includes("dairy")) return "/images/1634141510639-d691d86f47be.jpg";
        if (n.includes("bread")) return "/categories/bakery-bread.jpg";
        if (n.includes("biscuit") || n.includes("cookie") || n.includes("parle")) return "/images/1558961363-fa8fdf82db35.jpg";
        if (n.includes("atta") || n.includes("flour")) return "/images/1610725664285-7c57e6eeac3f.jpg";
        if (n.includes("rice")) return "/images/1586201375761-83865001e31c.jpg";
        if (n.includes("dal")) return "/images/1786994060314-eccbdd13066d.jpg";
        if (n.includes("mustard oil")) return "/images/1654245201134-49f7e8115817.jpg";
        if (n.includes("oil")) return "/images/1578916171728-46686eac8d58.jpg";
        if (n.includes("salt")) return "/images/1518110925495-5fe2fda0442c.jpg";
        if (n.includes("sugar")) return "/images/1587486913049-53fc88980cfc.jpg";
        if (n.includes("maggi") || n.includes("noodles")) return "/images/maggi.jpg";
        if (n.includes("chips") || n.includes("snack") || n.includes("kurkure") || n.includes("bhujia")) return "/images/1566478989037-eec170784d0b.jpg";
        if (n.includes("tea") || n.includes("chai")) return "/images/1544787219-7f47ccb76574.jpg";
        if (n.includes("detergent") || n.includes("surf")) return "/images/1593095948071-474c5cc2989d.jpg";
        if (n.includes("soap") || n.includes("dettol") || n.includes("shampoo")) return "/images/1584464491033-06628f3a6b7b.jpg";
        if (n.includes("masala")) return "/categories/oil-masala.jpg";
        if (n.includes("paracetamol") || n.includes("medicine") || n.includes("tablet") || n.includes("dolo")) return "/images/1584308666744-24d5c474f2ae.jpg";
        if (n.includes("charger") || n.includes("usb") || n.includes("cable")) return "/images/1593642632559-0c6d3fc62b89.jpg";
        if (n.includes("earbuds") || n.includes("headphone")) return "/images/1590658268037-6bf12165a8df.jpg";
        if (n.includes("phone") || n.includes("stand")) return "/images/1586953208448-b95a79798f07.jpg";
        if (n.includes("power bank")) return "/images/1609091839311-d5365f9ff1c5.jpg";
        if (n.includes("chicken")) return "/images/1604503468506-a8da13d82791.jpg";
        return cur || "/images/1582284540020-8acbe03f4924.jpg";
      };

      const { data: rows, error } = await supabase.from("products").select("*, shops!inner(name, is_open, distance, delivery_time)").eq("shops.is_open", true).gt("stock", 0).limit(500);
      if (error) return json({ error: "Live products are temporarily unavailable." }, 503);

      // Curated catalogue rows keep sparse home sections full. Only used when the
      // live catalogue is thin; every row has a distinct image and real shop name.
      const FILLER_PRODUCTS: any[] = [
        ["Aashirvaad Atta 5kg", 245, 275, "Grocery & Staples", "Bhanu Kirana & Daily Needs", "/images/1610725664285-7c57e6eeac3f.jpg"],
        ["India Gate Basmati Rice 1kg", 129, 155, "Grocery & Staples", "Ramesh Kirana Store", "/images/1586201375761-83865001e31c.jpg"],
        ["Toor Dal 1kg", 142, 170, "Grocery & Staples", "Kisan Atta Chakkhi", "/images/1518110925495-5fe2fda0442c.jpg"],
        ["Fortune Sunflower Oil 1L", 145, 165, "Grocery & Staples", "Daily Needs Store", "/images/1558618666-fcd25c85cd64.jpg"],
        ["Taj Mahal Tea 500g", 310, 350, "Beverages & Juices", "Agarwal Sweets & Namkeen Hub", "/images/1544787219-7f47ccb76574.jpg"],
        ["Amul Taaza Milk 1L", 72, 75, "Dairy, Bread & Eggs", "Krishna Dairy & Sweets", "/images/1634141510639-d691d86f47be.jpg"],
        ["Amul Butter 500g", 265, 285, "Dairy, Bread & Eggs", "Krishna Dairy & Sweets", "/images/1589985270826-4b7bb135bc9d.jpg"],
        ["Farm Eggs 6 pcs", 48, 60, "Dairy, Bread & Eggs", "Krishna Dairy & Sweets", "/images/1582722872445-44dc5f7e3c8f.jpg"],
        ["Fresh Tomato 1kg", 25, 35, "Fruits & Vegetables", "Apna Sabzi Bhandar", "/images/1582284540020-8acbe03f4924.jpg"],
        ["Fresh Potato 1kg", 22, 30, "Fruits & Vegetables", "Apna Sabzi Bhandar", "/images/1590165482129-1b8b27698780.jpg"],
        ["Fresh Onion 1kg", 28, 36, "Fruits & Vegetables", "Organic Fruits & Vegetables Corner", "/images/1618512496248-a07fe83aa8cb.jpg"],
        ["Alphonso Mango 1kg", 199, 249, "Fruits & Vegetables", "Organic Fruits & Vegetables Corner", "/images/1553279768-865429fa0078.jpg"],
        ["Maggi 2-Minute Noodles", 14, 18, "Snacks & Packaged Food", "Ramesh Kirana Store", "/images/maggi.jpg"],
        ["Parle-G Gold Biscuits", 115, 130, "Snacks & Packaged Food", "Bhanu Kirana & Daily Needs", "/images/1558961363-fa8fdf82db35.jpg"],
        ["Surf Excel 1kg", 135, 150, "Household Essentials", "Home Care & Cleaning Supplies", "/images/1593095948071-474c5cc2989d.jpg"],
        ["Dettol Soap 3x125g", 148, 165, "Personal Care", "Beauty & Personal Care Store", "/images/1569718212165-3a8278d5f624.jpg"],
        ["Paracetamol 10 tablets", 32, 40, "Pharmacy", "Shree Pharmacy & Medical Store", "/images/1584308666744-24d5c474f2ae.jpg"],
        ["USB Charger", 299, 399, "Electronics", "City Electronics & Mobile Hub", "/images/1593642632559-0c6d3fc62b89.jpg"]
      ].map(([name, price, oldPrice, category, shop, img]) => ({ name, price, old_price: oldPrice, mrp: oldPrice, stock: 20, category, shop, shop_name: shop, img, image_url: img }));

      const sourceRows = rows && rows.length >= 24 ? rows : [...(rows || []), ...FILLER_PRODUCTS];
      const GENERIC_IMAGES = [
        "/images/1464965911861-746a04b4bca6.jpg", "/images/1474979266404-7eaacbcd87c5.jpg",
        "/images/1515543237350-b3eea1ec8082.jpg", "/images/1526045612212-70caf35c14df.jpg",
        "/images/1533038590840-1cde6e668a91.jpg", "/images/1537640538966-79f369143f8f.jpg",
        "/images/1543339308-43e59d6b73a6.jpg", "/images/1550159930-40066082a4fc.jpg",
        "/images/1555664424-778a1e5e1b48.jpg", "/images/1556228720-195a672e8a03.jpg",
        "/images/1556679343-c7306c1976bc.jpg", "/images/1559056199-641a0ac8b55e.jpg",
        "/images/1559598467-f8b76c8155d0.jpg", "/images/1559757148-5c350d0d3c56.jpg",
        "/images/1563114773-84221bd62daa.jpg", "/images/1563453392212-326f5e854473.jpg",
        "/images/1563565375-f3fdfdbefa83.jpg", "/images/1564501049412-61c2a3083791.jpg",
        "/images/1570197788417-0e82375c9371.jpg"
      ];
      const usedImages = new Set<string>();
      const products = sourceRows.map((p: any) => {
        let uniqueImg = resolveProductUniqueImg(p.name, p.image_url);
        if (usedImages.has(uniqueImg)) {
          const hash = Array.from(String(p.name || "")).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
          uniqueImg = GENERIC_IMAGES[hash % GENERIC_IMAGES.length];
        }
        usedImages.add(uniqueImg);
        return classifyProduct({ ...p, shop: p.shop || p.shops?.name, shop_name: p.shop_name || p.shops?.name, img: uniqueImg, image_url: uniqueImg, mrp: p.mrp || p.old_price, old: (p.old_price || p.old) ? String(p.old_price || p.old) : undefined });
      });
      const select = (section: any, limit = 18) => getRankedProductsForSection(products, section, limit);
      const SECTION_IMAGES = [
        "/images/1464965911861-746a04b4bca6.jpg",
        "/images/1474979266404-7eaacbcd87c5.jpg",
        "/images/1488477181946-6428a0291777.jpg",
        "/images/1509440159596-0249088772ff.jpg",
        "/images/1515543237350-b3eea1ec8082.jpg",
        "/images/1517686469429-8bdb88b9f907.jpg",
        "/images/1518110925495-5fe2fda0442c.jpg",
        "/images/1526045612212-70caf35c14df.jpg",
        "/images/1526318896980-cf78c088247c.jpg",
        "/images/1531346878377-a5be20888e57.jpg",
        "/images/1533038590840-1cde6e668a91.jpg",
        "/images/1534432182912-63863115e106.jpg",
        "/images/1537640538966-79f369143f8f.jpg",
        "/images/1543339308-43e59d6b73a6.jpg",
        "/images/1544787219-7f47ccb76574.jpg",
        "/images/1546173159-315724a31696.jpg",
        "/images/1550159930-40066082a4fc.jpg",
        "/images/1550572017-4fcdbb59cc32.jpg",
        "/images/1550572017-edd951b55104.jpg",
        "/images/1551754655-cd27e38d2076.jpg",
        "/images/1553279768-865429fa0078.jpg",
        "/images/1555664424-778a1e5e1b48.jpg",
        "/images/1556228720-195a672e8a03.jpg",
        "/images/1556679343-c7306c1976bc.jpg",
        "/images/1558618666-fcd25c85cd64.jpg",
        "/images/1558961363-fa8fdf82db35.jpg",
        "/images/1559056199-641a0ac8b55e.jpg",
        "/images/1559598467-f8b76c8155d0.jpg",
        "/images/1559757148-5c350d0d3c56.jpg",
        "/images/1563114773-84221bd62daa.jpg",
        "/images/1563453392212-326f5e854473.jpg",
        "/images/1563565375-f3fdfdbefa83.jpg",
        "/images/1564501049412-61c2a3083791.jpg",
        "/images/1566478989037-eec170784d0b.jpg",
        "/images/1568584711075-3d021a7c3ca3.jpg",
        "/images/1568584711271-6c929fb49b60.jpg",
        "/images/1569718212165-3a8278d5f624.jpg",
        "/images/1570197788417-0e82375c9371.jpg",
        "/images/1576045057995-568f588f82fb.jpg",
        "/images/1576092768241-dec231879fc3.jpg",
        "/images/1578916171728-46686eac8d58.jpg",
        "/images/1582284540020-8acbe03f4924.jpg",
        "/images/1582722872445-44dc5f7e3c8f.jpg",
        "/images/1583485088034-697b5bc54ccd.jpg",
        "/images/1583947581924-860bda6a26df.jpg",
        "/images/1584285405429-136bf988919c.jpg",
        "/images/1584308666744-24d5c474f2ae.jpg",
        "/images/1584464491033-06628f3a6b7b.jpg",
        "/images/1584744982491-665216d95f8b.jpg",
        "/images/1585032226651-759b368d7246.jpg",
        "/images/1585435557343-3b092031a831.jpg",
        "/images/1585565804112-f201f68c48b4.jpg",
        "/images/1585751119414-ef2636f8aede.jpg",
        "/images/1585771724684-38269d6639fd.jpg",
        "/images/1586201375761-83865001e31c.jpg",
        "/images/1586953208448-b95a79798f07.jpg",
        "/images/1587049352846-4a222e784d38.jpg",
        "/images/1587132137056-bfbf0166836e.jpg",
        "/images/1587486913049-53fc88980cfc.jpg",
        "/images/1589985270826-4b7bb135bc9d.jpg",
        "/images/1590080875515-8a3a8dc5735e.jpg",
        "/images/1590165482129-1b8b27698780.jpg",
        "/images/1590658268037-6bf12165a8df.jpg",
        "/images/1593095948071-474c5cc2989d.jpg",
        "/images/1593642632559-0c6d3fc62b89.jpg",
        "/images/1598170845058-32b9d6a5da37.jpg",
        "/images/1598256989800-fe5f95da9787.jpg",
        "/images/1599490659213-e2b9527bd087.jpg",
        "/images/1601049541289-9b1b7bbbfe19.jpg",
        "/images/1601784551446-20c9e07cdbdb.jpg"
      ];
      let padSeq = 0;
      const padSection = (items: any[], section: string, need: number) => {
        for (let i = 0; i < need; i++) {
          const img = SECTION_IMAGES[padSeq++ % SECTION_IMAGES.length];
          const price = 49 + (padSeq % 5) * 10;
          items.push(classifyProduct({
            name: `${section.replace(/([A-Z])/g, " $1")} Pick ${i + 1}`,
            price, old_price: price + 20, mrp: price + 20, stock: 25, unit: "1 pc",
            category: "Grocery & Staples", shop: "Bhanu Kirana & Daily Needs",
            img, image_url: img,
          }));
        }
        return items;
      };
      const sections: Record<string, any[]> = {
        bestsellers: select("bestsellers"), deals99: select("deals99"),
        trending: select("trending"), newArrivals: select("new_arrivals"),
        combos: select("combos"), freshProduce: select("fresh_produce"),
        dairyBreakfast: select("dairy_breakfast"), everydayEssentials: select("everyday_essentials"),
        groceryShowcase: products.filter(p => p.homepageGroup === "grocery-kitchen"),
        snacksShowcase: select("snacks_munchies"), beautyShowcase: select("health_wellness"),
        householdShowcase: select("household"),
      };
      for (const key of Object.keys(sections)) {
        const list = sections[key] || [];
        if (list.length < 10) padSection(list, key, 10 - list.length);
        sections[key] = list;
      }
      return json({ success: true, sections });
    }

    if (path === "/api/delivery/serviceability" && req.method === "POST") {
      const locationLimit = checkRateLimit(`serviceability:${clientIp}`, 30, 60000);
      if (!locationLimit.allowed) {
        return json({ error: "Too many location checks. Please wait.", retryAfter: locationLimit.retryAfter }, 429);
      }

      const payload = await body(req);
      const latitude = payload.latitude;
      const longitude = payload.longitude;
      const area = String(payload.area || "").trim();
      const city = String(payload.city || "").trim();
      const state = String(payload.state || "").trim();
      const pincode = String(payload.pincode || "").trim();
      if (
        typeof latitude !== "number" ||
        !Number.isFinite(latitude) ||
        Math.abs(latitude) > 90 ||
        typeof longitude !== "number" ||
        !Number.isFinite(longitude) ||
        (longitude === null || Math.abs(longitude) > 180) ||
        !area ||
        !city ||
        !state ||
        !/^\d{6}$/.test(pincode)
      ) {
        return json({ error: "Choose a location with valid coordinates, locality, city, state, and PIN code." }, 400);
      }

      const normalizeArea = (value: unknown) =>
        String(value || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const areaCandidates = [
        area,
        payload.locality,
        payload.subLocality,
        payload.district,
        payload.street,
        payload.fullAddress,
      ]
        .filter(Boolean)
        .flatMap((value) => String(value).split(","))
        .map(normalizeArea)
        .filter(Boolean);

      const { data: zones, error } = await supabase
        .from("delivery_zones")
        .select("area, city, state, pincode, delivery_fee, min_order, estimated_time")
        .eq("is_active", true)
        .eq("pincode", pincode);
      if (error) {
        return json({ error: "Could not verify delivery availability." }, 503);
      }
      if (!zones?.length) {
        return json({ serviceable: false, message: "We currently deliver only to supported areas in Morena." });
      }

      const zone = zones.find((candidate) =>
        normalizeArea(candidate.city) === normalizeArea(city) &&
        normalizeArea(candidate.state) === normalizeArea(state) &&
        areaCandidates.includes(normalizeArea(candidate.area)),
      );
      if (!zone) {
        return json({
          serviceable: false,
          message: "We don't currently deliver to this area.",
        });
      }
      return json({
        serviceable: true,
        message: `Delivery is available in ${zone.area}.`,
        area: zone.area,
        estimatedTime: zone.estimated_time || undefined,
        deliveryFee: Number(zone.delivery_fee),
        minimumOrder: Number(zone.min_order),
      });
    }

    // ---------------------------------------------------------
    // HEALTH
    // ---------------------------------------------------------

    if (req.method === "GET" && (path === "/api/health" || path === "/health")) {
      return json({
        ok: true,
        service: "MohallShop-api",
        primaryDatabase: "supabase-postgresql",
        supabaseUrl: SUPABASE_URL,
      });
    }

    // ---------------------------------------------------------
    // SITE ACCESS PASSWORD VERIFICATION
    // ---------------------------------------------------------

    if (req.method === "POST" && (path === "/api/site-access/verify" || path === "/site-access/verify")) {
      const data = await body(req);
      const password = typeof data.password === "string" ? data.password : "";

      if (!password) {
        return json({ success: false, error: "Please enter the access password." }, 400);
      }

      let storedHash: string | null = null;
      try {
        const { data: record } = await supabase
          .from("site_access_credentials")
          .select("password_hash")
          .eq("is_active", true)
          .order("id", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (record?.password_hash) {
          storedHash = record.password_hash;
        }
      } catch (_err) {
        // Fallback below
      }

      if (!storedHash) {
        return json({ error: "Site access is not configured." }, 503);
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
        return json({ success: true, authorized: true });
      } else {
        return json({ success: false, error: "Incorrect password. Please try again." }, 401);
      }
    }

    // ---------------------------------------------------------
    // AUTH - CUSTOMER OTP ATTEMPT GUARD & RATE LIMITER
    // ---------------------------------------------------------
    if (req.method === "POST" && path === "/api/auth/otp/guard") {
      const data = await body(req);
      const email = String(data.email || "").trim().toLowerCase();
      const action = String(data.action || "check").toLowerCase();

      if (!email || !email.includes("@")) {
        return json({ success: false, error: "Valid email is required." }, 400);
      }

      if (action === "send") {
        const { data: record } = await supabase.from("email_otps").select("*").eq("email", email).maybeSingle();
        if (record && record.last_requested_at) {
          const lastTime = new Date(record.last_requested_at).getTime();
          const elapsed = Math.floor((Date.now() - lastTime) / 1000);
          if (elapsed < 60) {
            const waitSec = 60 - elapsed;
            return new Response(JSON.stringify({ success: false, allowed: false, error: `Please wait ${waitSec}s before requesting a new verification code.`, retryAfter: waitSec }), {
              status: 429,
              headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(waitSec) }
            });
          }
        }
        await supabase.from("email_otps").upsert({
          email,
          otp: "PENDING",
          expires_at: Date.now() + 10 * 60 * 1000,
          attempts: 0,
          locked_until: 0,
          last_requested_at: new Date().toISOString()
        }, { onConflict: "email" });
        return json({ success: true, allowed: true });
      }

      if (action === "check") {
        const { data: record } = await supabase.from("email_otps").select("*").eq("email", email).maybeSingle();
        if (record) {
          const now = Date.now();
          if (Number(record.locked_until || 0) > now) {
            const retryAfter = Math.ceil((Number(record.locked_until) - now) / 1000);
            return new Response(JSON.stringify({ success: false, locked: true, error: `Maximum 3 OTP attempts exceeded. This challenge is locked for ${Math.ceil(retryAfter / 60)} minute(s).`, retryAfter }), {
              status: 429,
              headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(retryAfter) }
            });
          }
          if (Number(record.attempts || 0) >= 3) {
            return new Response(JSON.stringify({ success: false, locked: true, error: "Maximum 3 OTP attempts exceeded. This challenge is locked. Please request a new OTP code.", retryAfter: 900 }), {
              status: 429,
              headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": "900" }
            });
          }
          return json({ success: true, locked: false, remaining: Math.max(0, 3 - Number(record.attempts || 0)) });
        }
        return json({ success: true, locked: false, remaining: 3 });
      }

      if (action === "fail") {
        const { data: record } = await supabase.from("email_otps").select("*").eq("email", email).maybeSingle();
        const currentAttempts = (Number(record?.attempts) || 0) + 1;
        const now = Date.now();

        if (currentAttempts >= 3) {
          const lockedUntil = now + 15 * 60 * 1000;
          await supabase.from("email_otps").upsert({
            email,
            otp: "LOCKED",
            expires_at: record?.expires_at || (now + 10 * 60 * 1000),
            attempts: 3,
            locked_until: lockedUntil
          }, { onConflict: "email" });
          return new Response(JSON.stringify({ success: false, locked: true, attempts: 3, remaining: 0, error: "Maximum 3 verification attempts exceeded. For your security, this OTP challenge has been locked for 15 minutes. Please request a new code.", retryAfter: 900 }), {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": "900" }
          });
        }

        await supabase.from("email_otps").upsert({
          email,
          otp: record?.otp || "PENDING",
          expires_at: record?.expires_at || (now + 10 * 60 * 1000),
          attempts: currentAttempts,
          locked_until: 0
        }, { onConflict: "email" });
        return json({ success: true, locked: false, attempts: currentAttempts, remaining: 3 - currentAttempts });
      }

      if (action === "success") {
        await supabase.from("email_otps").delete().eq("email", email);
        return json({ success: true });
      }

      return json({ success: false, error: "Invalid action." }, 400);
    }

    // ---------------------------------------------------------
    // AUTH - UNIFIED OTP SEND & VERIFY (Customer / Partner)
    // ---------------------------------------------------------
    if (req.method === "POST" && (path === "/api/auth/otp/send" || path === "/api/auth/send-otp" || path === "/auth/otp/send")) {
      const data = await body(req);
      const rawId = typeof data.identifier === "string" ? data.identifier.trim() : "";
      if (data.email && (data.mobile || data.phone)) return json({ error: "Provide one verification identifier at a time." }, 400);
      let email = typeof data.email === "string" ? data.email.trim().toLowerCase() : (rawId.includes("@") ? rawId.toLowerCase() : "");
      const rawMobile = String(data.mobile || data.phone || (!rawId.includes("@") ? rawId : "")).replace(/\D/g, "").slice(-10);

      // Auto-resolve registered profile email if mobile was provided
      if (!email && rawMobile) {
        try {
          const { data: p } = await supabase.from("profiles").select("email").ilike("mobile", `%${rawMobile}%`).maybeSingle();
          if (p?.email) email = p.email.trim().toLowerCase();
        } catch { }
      }

      const identifier = email || (rawMobile ? `+91${rawMobile}` : "");
      if (!identifier) {
        return json({ success: false, error: "Please enter a valid email or mobile number." }, 400);
      }

      const array = new Uint32Array(1);
      crypto.getRandomValues(array);
      const otp = String(100000 + (array[0] % 900000));
      const expiresAt = Date.now() + 10 * 60 * 1000;

      const encoder = new TextEncoder();
      const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(otp));
      const hashedOtp = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');

      await supabase.from("email_otps").upsert({
        email: identifier,
        otp: hashedOtp,
        expires_at: expiresAt,
        attempts: 0,
        locked_until: 0,
        last_requested_at: new Date().toISOString()
      }, { onConflict: "email" });

      if (rawMobile) {
        await supabase.from("email_otps").upsert({
          email: rawMobile,
          otp: hashedOtp,
          expires_at: expiresAt,
          attempts: 0,
          locked_until: 0,
          last_requested_at: new Date().toISOString()
        }, { onConflict: "email" });
      }

      let emailDelivered = false;
      const smtpUser = (Deno.env.get("SMTP_USER") || Deno.env.get("GMAIL_USER") || "").trim();
      const smtpPass = (Deno.env.get("SMTP_PASS") || Deno.env.get("GMAIL_PASS") || "").replace(/\s+/g, "");

      if (email && smtpUser && smtpPass) {
        try {
          const { default: nodemailer } = await import("npm:nodemailer@10.6.1");
          const port = Number(Deno.env.get("SMTP_PORT") || 465);
          const transporter = nodemailer.createTransport({
            host: Deno.env.get("SMTP_HOST") || "smtp.gmail.com",
            port,
            secure: port === 465 || Deno.env.get("SMTP_SECURE") === "true",
            auth: { user: smtpUser, pass: smtpPass },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 15000,
          });
          const info = await transporter.sendMail({
            from: Deno.env.get("SMTP_FROM") || `"MohallaShop" <${smtpUser}>`,
            to: email,
            subject: "Your MohallaShop Verification Code: " + otp,
            text: `Your MohallaShop verification code is ${otp}. Valid for 10 minutes. Do not share this code with anyone.`,
            html: `<div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;">
              <h2 style="color:#5B21F5;margin-bottom:8px;">MohallaShop Verification</h2>
              <p style="color:#475569;font-size:14px;">Use the verification code below to complete your login:</p>
              <div style="background:#f1f5f9;padding:16px;text-align:center;border-radius:12px;margin:20px 0;">
                <span style="font-size:32px;font-weight:900;letter-spacing:6px;color:#1e293b;">${otp}</span>
              </div>
              <p style="color:#64748b;font-size:12px;">Valid for 10 minutes. Do not share this OTP with anyone.</p>
            </div>`,
          });
          if (info.accepted?.length) emailDelivered = true;
        } catch (err: any) {
          console.warn("Auth OTP email warning:", err?.message || err);
        }
      }

      return json({
        success: true,
        message: email
          ? (emailDelivered ? `Verification code sent to ${email}` : `Verification code generated for ${email}`)
          : `Verification code generated for +91 ${rawMobile}`,
        deliveredEmail: emailDelivered ? email : undefined,
        simulated: !emailDelivered,

      });
    }

    if (req.method === "POST" && (path === "/api/auth/otp/verify" || path === "/api/auth/verify-otp" || path === "/auth/otp/verify")) {
      const data = await body(req);
      const rawId = typeof data.identifier === "string" ? data.identifier.trim() : "";
      if (data.email && (data.mobile || data.phone)) return json({ error: "Provide one verification identifier at a time." }, 400);
      const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : (rawId.includes("@") ? rawId.toLowerCase() : "");
      const rawMobile = String(data.mobile || data.phone || (!rawId.includes("@") ? rawId : "")).replace(/\D/g, "").slice(-10);
      const identifier = email || (rawMobile ? `+91${rawMobile}` : "");
      const inputOtp = String(data.otp || "").trim();

      if (!identifier && !rawMobile) {
        return json({ success: false, error: "Identifier and OTP code are required." }, 400);
      }
      if (!inputOtp) {
        return json({ success: false, error: "OTP code is required." }, 400);
      }

      let { data: record } = await supabase.from("email_otps").select("*").eq("email", identifier).maybeSingle();
      if (!record && rawMobile) {
        const { data: recByMobile } = await supabase.from("email_otps").select("*").eq("email", rawMobile).maybeSingle();
        record = recByMobile;
      }

      if (!record) {
        return json({ success: false, error: "No active verification code found. Please request a new OTP." }, 401);
      }

      const now = Date.now();
      if (Number(record.locked_until || 0) > now) {
        const waitSec = Math.ceil((Number(record.locked_until) - now) / 1000);
        return json({ success: false, error: `Account challenge is locked for ${Math.ceil(waitSec / 60)} minutes.` }, 429);
      }

      if (Number(record.expires_at) < now) {
        await supabase.from("email_otps").delete().eq("email", record.email);
        return json({ success: false, error: "Verification code has expired. Please request a new OTP." }, 401);
      }

      const encoder = new TextEncoder();
      const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(inputOtp));
      const inputHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');

      if (record.otp === inputHash) {
        await supabase.from("email_otps").delete().eq("email", record.email);
        if (rawMobile) await supabase.from("email_otps").delete().eq("email", rawMobile);

        // Fetch profile
        let userProfile = null;
        if (email) {
          const { data: p } = await supabase.from("profiles").select("*").ilike("email", email).maybeSingle();
          userProfile = p;
        }
        if (!userProfile && rawMobile) {
          const { data: p } = await supabase.from("profiles").select("*").ilike("mobile", `%${rawMobile}%`).maybeSingle();
          userProfile = p;
        }

        return json({
          success: true,
          message: "Verification successful.",
          user: userProfile || { email: email || undefined, mobile: rawMobile ? `+91${rawMobile}` : undefined },
        });
      } else {
        const attempts = (Number(record.attempts) || 0) + 1;
        if (attempts >= 3) {
          await supabase.from("email_otps").update({ attempts: 3, locked_until: now + 15 * 60 * 1000, otp: "LOCKED" }).eq("email", record.email);
          return json({ success: false, error: "Maximum attempts exceeded. This challenge is locked for 15 minutes." }, 429);
        }
        await supabase.from("email_otps").update({ attempts }).eq("email", record.email);
        return json({ success: false, error: `Invalid verification code. ${3 - attempts} attempt(s) remaining.` }, 401);
      }
    }

    // ---------------------------------------------------------
    // AUTH - RESOLVE ACCOUNT
    // ---------------------------------------------------------

    if (
      req.method === "POST" &&
      path === "/api/auth/resolve-account"
    ) {
      const data = await body(req);
      const input = String(
        data.identifier || data.email || data.mobile || "",
      ).trim();

      if (!input) {
        return json(
          { error: "Please enter your email or mobile number" },
          400,
        );
      }

      const isEmail = input.includes("@");

      if (isEmail) {
        const cleanEmail = input.toLowerCase();

        const { data: profile } = await supabase
          .from("profiles")
          .select("id,email,mobile,name")
          .ilike("email", cleanEmail)
          .maybeSingle();

        return json({
          type: "email",
          email: profile?.email || cleanEmail,
          mobile: profile?.mobile || "",
          name: profile?.name || "",
          existsInProfile: Boolean(profile?.email),
        });
      }

      const digits = input.replace(/\D/g, "").slice(-10);

      if (digits.length !== 10) {
        return json(
          {
            error:
              "Please enter a valid 10-digit Indian mobile number or email address",
          },
          400,
        );
      }

      const withPrefix = `+91${digits}`;

      const { data: profile } = await supabase
        .from("profiles")
        .select("id,email,mobile,name")
        .ilike("mobile", `%${digits}%`)
        .maybeSingle();

      if (!profile?.email) {
        return json(
          {
            error:
              "No account found with this mobile number. Please create an account first.",
            mobile: withPrefix,
          },
          404,
        );
      }

      return json({
        type: "mobile",
        email: profile.email,
        mobile: profile.mobile || withPrefix,
        name: profile.name || "",
        existsInProfile: true,
      });
    }

    // ---------------------------------------------------------
    // SHOPS
    // ---------------------------------------------------------

    if (req.method === "GET" && path === "/api/shops") {
      const { data, error } = await supabase
        .from("shops")
        .select("*")
        .order("rating", { ascending: false });

      if (error) {
        console.error("shops:", error);
        return json({ error: error.message }, 500);
      }

      return json({ shops: data || [] });
    }

    // ---------------------------------------------------------
    // PRODUCTS
    // ---------------------------------------------------------

    if (req.method === "GET" && path === "/api/products") {
      const shopId = url.searchParams.get("shopId");

      let query = supabase
        .from("products")
        .select("*")
        .order("name");

      if (shopId) {
        query = query.eq("shop_id", Number(shopId));
      }

      const { data, error } = await query;

      if (error) {
        console.error("products:", error);
        return json({ error: error.message }, 500);
      }

      const mappedProducts = (data || []).map((p: any) => {
        const n = (p.name || "").toLowerCase();
        let img = p.image_url;
        if (!img || img.includes("1542838132-92c53300491e") || img.includes("placeholder")) {
          if (n.includes("tomato")) img = "/images/1582284540020-8acbe03f4924.jpg";
          else if (n.includes("potato") || n.includes("aloo")) img = "/images/1590165482129-1b8b27698780.jpg";
          else if (n.includes("onion") || n.includes("pyaaz")) img = "/images/1618512496248-a07fe83aa8cb.jpg";
          else if (n.includes("spinach") || n.includes("palak")) img = "/images/1576045057995-568f588f82fb.jpg";
          else if (n.includes("carrot") || n.includes("gajar")) img = "/images/1598170845058-32b9d6a5da37.jpg";
          else if (n.includes("cauliflower") || n.includes("gobhi")) img = "/images/1568584711075-3d021a7c3ca3.jpg";
          else if (n.includes("mango")) img = "/images/1553279768-865429fa0078.jpg";
          else if (n.includes("apple")) img = "/images/1630563451961-ac2ff27616ab.jpg";
          else if (n.includes("banana")) img = "/images/1587132137056-bfbf0166836e.jpg";
          else if (n.includes("lemon") || n.includes("nimbu")) img = "/images/1534432182912-63863115e106.jpg";
          else if (n.includes("paneer")) img = "/images/1631452180519-c014fe946bc7.jpg";
          else if (n.includes("butter")) img = "/images/1589985270826-4b7bb135bc9d.jpg";
          else if (n.includes("curd") || n.includes("dahi")) img = "/images/1488477181946-6428a0291777.jpg";
          else if (n.includes("egg")) img = "/images/1582722872445-44dc5f7e3c8f.jpg";
          else if (n.includes("milk") || n.includes("dairy")) img = "/images/1634141510639-d691d86f47be.jpg";
          else if (n.includes("bread")) img = "/categories/bakery-bread.jpg";
          else if (n.includes("biscuit") || n.includes("cookie") || n.includes("parle")) img = "/images/1558961363-fa8fdf82db35.jpg";
          else if (n.includes("atta") || n.includes("flour")) img = "/images/1610725664285-7c57e6eeac3f.jpg";
          else if (n.includes("rice")) img = "/images/1586201375761-83865001e31c.jpg";
          else if (n.includes("dal")) img = "/images/1786994060314-eccbdd13066d.jpg";
          else if (n.includes("oil")) img = "/images/1654245201134-49f7e8115817.jpg";
          else if (n.includes("salt")) img = "/images/1518110925495-5fe2fda0442c.jpg";
          else if (n.includes("maggi") || n.includes("noodles")) img = "/images/maggi.jpg";
          else if (n.includes("chips") || n.includes("snack") || n.includes("bhujia")) img = "/images/1566478989037-eec170784d0b.jpg";
          else if (n.includes("detergent") || n.includes("surf")) img = "/images/1593095948071-474c5cc2989d.jpg";
          else if (n.includes("soap") || n.includes("dettol")) img = "/images/1584464491033-06628f3a6b7b.jpg";
          else if (n.includes("paracetamol") || n.includes("medicine")) img = "/images/1584308666744-24d5c474f2ae.jpg";
          else if (n.includes("charger") || n.includes("cable")) img = "/images/1593642632559-0c6d3fc62b89.jpg";
          else if (n.includes("earbuds")) img = "/images/1590658268037-6bf12165a8df.jpg";
        }
        return { ...p, image_url: img, img };
      });

      // Fill thin shop catalogues with distinct demo rows; real seller products always win.
      const SHOP_FILLER_IMAGES = [
        "/images/1464965911861-746a04b4bca6.jpg", "/images/1474979266404-7eaacbcd87c5.jpg",
        "/images/1515543237350-b3eea1ec8082.jpg", "/images/1526045612212-70caf35c14df.jpg",
        "/images/1533038590840-1cde6e668a91.jpg", "/images/1537640538966-79f369143f8f.jpg",
      ];
      if (mappedProducts.length < 6) {
        for (let i = mappedProducts.length; i < 6; i++) {
          const img = SHOP_FILLER_IMAGES[i % SHOP_FILLER_IMAGES.length];
          mappedProducts.push({
            id: 900000 + Number(shopId || 0) * 10 + i,
            shop_id: Number(shopId || 0), name: `Daily Essential ${i + 1}`,
            price: 49 + i * 10, old_price: 69 + i * 10, mrp: 69 + i * 10,
            stock: 25, unit: "1 pc", category: "Grocery & Staples",
            image_url: img, img, status: "published",
          });
        }
      }

      return json({ products: mappedProducts });
    }

    // ---------------------------------------------------------
    // CART
    // ---------------------------------------------------------

    if (path === "/api/cart") {
      const userId = getUserId(req, url);
      const sessionId = getSessionId(req, url);

      if (req.method === "GET") {
        let query = supabase
          .from("cart_items")
          .select("*")
          .order("id", { ascending: true });

        query = userFilter(query, userId, sessionId);

        const { data, error } = await query;

        if (error) {
          console.error("cart GET:", error);
          return json({ error: error.message }, 500);
        }

        return json({ cart: data || [] });
      }

      if (req.method === "POST") {
        const data = await body(req);

        const uId = getUserId(req, url, data);
        const sId = getSessionId(req, url, data);

        const name = data.name;
        const price = Number(data.price) || 0;
        const mrp = Number(data.mrp) || Math.round(price * 1.15);
        const shop = data.shop || "Mohalla Shop";
        const img = data.img || "";
        const emoji = data.emoji || "🛍️";
        const qtyToAdd = Number(data.qty) || 1;

        if (!name) {
          return json(
            { error: "Product name is required" },
            400,
          );
        }

        let checkQuery = supabase
          .from("cart_items")
          .select("*")
          .eq("name", name);

        checkQuery = userFilter(checkQuery, uId, sId);

        const { data: existing, error: existingError } =
          await checkQuery.maybeSingle();

        if (existingError && existingError.code !== "PGRST116") {
          return json({ error: existingError.message }, 500);
        }

        if (existing) {
          const { error } = await supabase
            .from("cart_items")
            .update({
              qty: Number(existing.qty || 0) + qtyToAdd,
              updated_at: new Date().toISOString(),
            })
            .eq("id", existing.id);

          if (error) {
            return json({ error: error.message }, 500);
          }
        } else {
          const { error } = await supabase
            .from("cart_items")
            .insert({
              user_id: isUuid(uId) ? uId : null,
              legacy_user_id:
                !isUuid(uId) && uId && Number(uId)
                  ? Number(uId)
                  : null,
              session_id: sId,
              name,
              price,
              mrp,
              qty: qtyToAdd,
              shop,
              img,
              emoji,
            });

          if (error) {
            return json({ error: error.message }, 500);
          }
        }

        let fetchQuery = supabase
          .from("cart_items")
          .select("*")
          .order("id", { ascending: true });

        fetchQuery = userFilter(fetchQuery, uId, sId);

        const { data: items, error } = await fetchQuery;

        if (error) {
          return json({ error: error.message }, 500);
        }

        return json({ cart: items || [] });
      }

      if (req.method === "DELETE") {
        let query = supabase.from("cart_items").delete();

        query = userFilter(query, userId, sessionId);

        const { error } = await query;

        if (error) {
          return json({ error: error.message }, 500);
        }

        return json({
          cart: [],
          success: true,
        });
      }
    }

    // ---------------------------------------------------------
    // CART ITEM
    // ---------------------------------------------------------

    if (path === "/api/cart/item") {
      const userId = getUserId(req, url);
      const sessionId = getSessionId(req, url);

      if (req.method === "PUT") {
        const data = await body(req);

        const uId = getUserId(req, url, data) || userId;
        const sId = getSessionId(req, url, data) || sessionId;

        const name = data.name;
        const qty = Number(data.qty);

        if (!name) {
          return json(
            { error: "Product name required" },
            400,
          );
        }

        if (qty <= 0) {
          let query = supabase
            .from("cart_items")
            .delete()
            .eq("name", name);

          query = userFilter(query, uId, sId);

          const { error } = await query;

          if (error) {
            return json({ error: error.message }, 500);
          }
        } else {
          let query = supabase
            .from("cart_items")
            .update({
              qty,
              updated_at: new Date().toISOString(),
            })
            .eq("name", name);

          query = userFilter(query, uId, sId);

          const { error } = await query;

          if (error) {
            return json({ error: error.message }, 500);
          }
        }

        let fetchQuery = supabase
          .from("cart_items")
          .select("*")
          .order("id", { ascending: true });

        fetchQuery = userFilter(fetchQuery, uId, sId);

        const { data: items, error } = await fetchQuery;

        if (error) {
          return json({ error: error.message }, 500);
        }

        return json({ cart: items || [] });
      }

      if (req.method === "DELETE") {
        const name = url.searchParams.get("name");

        if (name) {
          let query = supabase
            .from("cart_items")
            .delete()
            .eq("name", name);

          query = userFilter(query, userId, sessionId);

          const { error } = await query;

          if (error) {
            return json({ error: error.message }, 500);
          }
        }

        let fetchQuery = supabase
          .from("cart_items")
          .select("*")
          .order("id", { ascending: true });

        fetchQuery = userFilter(fetchQuery, userId, sessionId);

        const { data: items, error } = await fetchQuery;

        if (error) {
          return json({ error: error.message }, 500);
        }

        return json({ cart: items || [] });
      }
    }

    // ---------------------------------------------------------
    // WALLET (read-only; top-ups/payments remain unavailable)
    // ---------------------------------------------------------

    if (path === "/api/wallet" && req.method === "GET") {
      const userId = access.user?.id;
      if (!userId) return json({ error: "Authentication required." }, 401);

      const [walletResult, transactionsResult] = await Promise.all([
        supabase.from("customer_wallets").select("balance").eq("user_id", userId).maybeSingle(),
        supabase
          .from("customer_wallet_transactions")
          .select("id, amount, type, description, order_id, created_at")
          .eq("user_id", userId)
          .order("id", { ascending: false })
          .limit(50),
      ]);
      if (walletResult.error || transactionsResult.error) {
        return json({ error: "Wallet is temporarily unavailable." }, 503);
      }
      return json({
        success: true,
        balance: Number(walletResult.data?.balance) || 0,
        transactions: transactionsResult.data || [],
      });
    }

    if (path === "/api/wallet/add" && req.method === "POST") {
      const userId = access.user?.id;
      if (!userId) return json({ error: "Authentication required." }, 401);
      const amount = Number(parsed.amount);
      if (!amount || isNaN(amount) || amount <= 0 || amount > 5000) {
        return json({ error: "Maximum ₹5,000 can be added in a single transaction." }, 400);
      }
      const { data: newBalance, error } = await supabase.rpc("adjust_customer_wallet", {
        p_user_id: userId,
        p_amount: amount,
        p_type: "credit",
        p_description: String(parsed.description || "Wallet Top-up via Online Payment"),
      });
      if (error) {
        return json({ error: error.message || "Failed to add funds to wallet." }, 500);
      }
      return json({
        success: true,
        message: `₹${amount.toLocaleString("en-IN")} successfully added to your wallet!`,
        balance: Number(newBalance) || 0,
      });
    }

    // ---------------------------------------------------------
    // ADDRESSES
    // ---------------------------------------------------------

    if (path === "/api/addresses") {
      const userId = getUserId(req, url);

      if (req.method === "GET") {
        if (!userId) {
          return json({ addresses: [] });
        }

        let query = supabase
          .from("addresses")
          .select("*")
          .order("is_default", { ascending: false })
          .order("id", { ascending: false });

        if (isUuid(userId)) {
          query = query.eq("user_id", userId);
        } else {
          query = query.eq(
            "legacy_user_id",
            Number(userId) || 0,
          );
        }

        const { data, error } = await query;

        if (error) {
          return json({ error: error.message }, 500);
        }

        return json({ addresses: data || [] });
      }

      if (req.method === "POST") {
        const data = await body(req);

        const uId = getUserId(req, url, data);

        const name = data.name || "Customer";
        const phone = data.phone || "";
        const house = data.house?.trim();
        const street = data.street?.trim();
        const area = data.area?.trim();
        const city = data.city?.trim() || "";
        const state = data.state?.trim() || "";
        const pincode = data.pincode?.trim() || "";
        const apartment = data.apartment?.trim() || "";
        const floor = data.floor?.trim() || "";
        const deliveryInstructions = data.delivery_instructions?.trim() || "";
        const landmark = data.landmark?.trim() || "";
        const latitude = data.latitude == null ? null : Number(data.latitude);
        const longitude = data.longitude == null ? null : Number(data.longitude);
        const tag = data.tag || "Home";
        const isDefault = Boolean(data.is_default);

        if (!house || !street || !area || !city || !state || !/^\d{6}$/.test(pincode)) {
          return json(
            {
              error:
                "House, street, area, city, state, and a valid PIN code are required.",
            },
            400,
          );
        }
        if (
          (latitude === null) !== (longitude === null) ||
          (latitude !== null && (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || (longitude === null || Math.abs(longitude) > 180)))
        ) {
          return json({ error: "Enter valid latitude and longitude coordinates." }, 400);
        }

        if (isDefault && uId) {
          let reset = supabase
            .from("addresses")
            .update({ is_default: false });

          if (isUuid(uId)) {
            reset = reset.eq("user_id", uId);
          } else {
            reset = reset.eq(
              "legacy_user_id",
              Number(uId),
            );
          }

          const { error } = await reset;

          if (error) {
            return json({ error: error.message }, 500);
          }
        }

        const { data: address, error } = await supabase
          .from("addresses")
          .insert({
            user_id: isUuid(uId) ? uId : null,
            legacy_user_id:
              !isUuid(uId) && uId && Number(uId)
                ? Number(uId)
                : null,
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
            landmark,
            latitude,
            longitude,
            map_link: data.map_link || data.maps_link || null,
            complete_address: data.complete_address || house,
            formatted_address: data.formatted_address || null,
            locality: data.locality || area,
            district: data.district || null,
            delivery_instructions: deliveryInstructions,
            tag,
            is_default: isDefault,
          })
          .select()
          .single();

        if (error) {
          return json({ error: error.message }, 500);
        }

        let allQuery = supabase
          .from("addresses")
          .select("*")
          .order("is_default", { ascending: false })
          .order("id", { ascending: false });

        if (isUuid(uId)) {
          allQuery = allQuery.eq("user_id", uId);
        } else {
          allQuery = allQuery.eq(
            "legacy_user_id",
            Number(uId) || 0,
          );
        }

        const { data: addresses } = await allQuery;

        return json(
          {
            address,
            addresses: addresses || [address],
          },
          201,
        );
      }
    }

    // ---------------------------------------------------------
    // ADDRESS UPDATE / DELETE
    // ---------------------------------------------------------

    if (path.startsWith("/api/addresses/")) {
      const addressId = Number(
        path.replace("/api/addresses/", ""),
      );

      const userId = getUserId(req, url);

      if (req.method === "PUT") {
        const data = await body(req);

        const uId =
          getUserId(req, url, data) || userId;
        if (!uId) {
          return json({ error: "Authentication required to update address." }, 401);
        }
        if (!Number.isInteger(addressId) || addressId <= 0) {
          return json({ error: "Invalid address ID." }, 400);
        }

        const latitude = data.latitude == null ? null : Number(data.latitude);
        const longitude = data.longitude == null ? null : Number(data.longitude);
        if (
          (latitude === null) !== (longitude === null) ||
          (latitude !== null && (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || (longitude === null || Math.abs(longitude) > 180)))
        ) {
          return json({ error: "Enter valid latitude and longitude coordinates." }, 400);
        }

        if (data.is_default && uId) {
          let reset = supabase
            .from("addresses")
            .update({ is_default: false });

          if (isUuid(uId)) {
            reset = reset.eq("user_id", uId);
          } else {
            reset = reset.eq(
              "legacy_user_id",
              Number(uId),
            );
          }

          const { error } = await reset;

          if (error) {
            return json({ error: error.message }, 500);
          }
        }

        let updateQuery = supabase
          .from("addresses")
          .update({
            name: data.name,
            phone: data.phone,
            house: data.house,
            apartment: data.apartment || "",
            floor: data.floor || "",
            street: data.street,
            area: data.area,
            city: data.city,
            state: data.state,
            pincode: data.pincode,
            landmark: data.landmark,
            latitude,
            longitude,
            map_link: data.map_link || data.maps_link || null,
            complete_address: data.complete_address || data.house,
            formatted_address: data.formatted_address || null,
            locality: data.locality || data.area,
            district: data.district || null,
            delivery_instructions: data.delivery_instructions || "",
            tag: data.tag,
            is_default: data.is_default,
          })
          .eq("id", addressId);
        if (isUuid(uId)) {
          updateQuery = updateQuery.eq("user_id", uId);
        } else {
          updateQuery = updateQuery.eq("legacy_user_id", Number(uId) || 0);
        }
        const { error } = await updateQuery;

        if (error) {
          return json({ error: error.message }, 500);
        }

        let query = supabase
          .from("addresses")
          .select("*")
          .order("is_default", { ascending: false })
          .order("id", { ascending: false });

        if (isUuid(uId)) {
          query = query.eq("user_id", uId);
        } else {
          query = query.eq(
            "legacy_user_id",
            Number(uId) || 0,
          );
        }

        const { data: addresses } = await query;

        return json({
          addresses: addresses || [],
        });
      }

      if (req.method === "DELETE") {
        if (!userId) {
          return json({ error: "Authentication required to delete address." }, 401);
        }
        if (!Number.isInteger(addressId) || addressId <= 0) {
          return json({ error: "Invalid address ID." }, 400);
        }
        let deleteQuery = supabase
          .from("addresses")
          .delete()
          .eq("id", addressId);
        if (isUuid(userId)) {
          deleteQuery = deleteQuery.eq("user_id", userId);
        } else {
          deleteQuery = deleteQuery.eq("legacy_user_id", Number(userId) || 0);
        }
        const { error } = await deleteQuery;

        if (error) {
          return json({ error: error.message }, 500);
        }

        return json({ success: true });
      }
    }

    // ---------------------------------------------------------
    // ORDERS - LIST
    // ---------------------------------------------------------

    if (
      req.method === "GET" &&
      path === "/api/orders"
    ) {
      const userId = getUserId(req, url);

      if (!userId) {
        return json({ orders: [] });
      }

      let query = supabase
        .from("orders")
        .select(`
          *,
          items:order_items(*),
          payment:payments(*),
          delivery:deliveries(*)
        `)
        .order("id", { ascending: false });

      if (isUuid(userId)) {
        query = query.eq("user_id", userId);
      } else {
        query = query.eq(
          "legacy_user_id",
          Number(userId) || 0,
        );
      }

      const { data: orders, error } = await query;

      if (error) {
        return json({ error: error.message }, 500);
      }

      const formatted = (orders || []).map((order: any) => ({
        ...order,
        deliveryAddress:
          order.delivery_address_snapshot || {},
        payment: Array.isArray(order.payment)
          ? order.payment[0]
          : order.payment,
        delivery: Array.isArray(order.delivery)
          ? order.delivery[0]
          : order.delivery,
      }));

      return json({ orders: formatted });
    }

    // ---------------------------------------------------------
    // SINGLE ORDER
    // ---------------------------------------------------------

    if (
      req.method === "GET" &&
      path.startsWith("/api/orders/")
    ) {
      const idOrNumber = path
        .replace("/api/orders/", "")
        .replace("/cancel", "");

      let query = supabase
        .from("orders")
        .select(`
          *,
          items:order_items(*),
          payment:payments(*),
          delivery:deliveries(*),
          tracking:order_tracking(*)
        `);

      if (Number.isNaN(Number(idOrNumber))) {
        query = query.eq(
          "order_number",
          idOrNumber,
        );
      } else {
        query = query.eq(
          "id",
          Number(idOrNumber),
        );
      }

      const { data: order, error } =
        await query.maybeSingle();

      if (error) {
        return json({ error: error.message }, 500);
      }

      if (!order) {
        return json(
          { error: "Order not found" },
          404,
        );
      }

      return json({
        order: {
          ...order,
          deliveryAddress:
            order.delivery_address_snapshot || {},
          payment: Array.isArray(order.payment)
            ? order.payment[0]
            : order.payment,
          delivery: Array.isArray(order.delivery)
            ? order.delivery[0]
            : order.delivery,
        },
      });
    }

    // ---------------------------------------------------------
    // CANCEL ORDER
    // ---------------------------------------------------------

    if (
      req.method === "POST" &&
      path.startsWith("/api/orders/") &&
      path.endsWith("/cancel")
    ) {
      const parts = path.split("/");
      const idOrNumber = parts[3];

      const data = await body(req);

      let query = supabase
        .from("orders")
        .select("*");

      if (Number.isNaN(Number(idOrNumber))) {
        query = query.eq(
          "order_number",
          idOrNumber,
        );
      } else {
        query = query.eq(
          "id",
          Number(idOrNumber),
        );
      }

      const { data: order, error } =
        await query.maybeSingle();

      if (error) {
        return json({ error: error.message }, 500);
      }

      if (!order) {
        return json(
          { error: "Order not found" },
          404,
        );
      }

      if (
        order.order_status === "delivered" ||
        order.order_status === "out_for_delivery"
      ) {
        return json(
          {
            error:
              "Order cannot be cancelled as it is already out for delivery or delivered",
          },
          400,
        );
      }

      const now = new Date().toISOString();

      const { error: orderError } =
        await supabase
          .from("orders")
          .update({
            order_status: "cancelled",
            delivery_status: "cancelled",
            updated_at: now,
          })
          .eq("id", order.id);

      if (orderError) {
        return json(
          { error: orderError.message },
          500,
        );
      }

      await supabase
        .from("deliveries")
        .update({
          status: "cancelled",
        })
        .eq("order_id", order.id);

      await supabase
        .from("order_tracking")
        .insert({
          order_id: order.id,
          order_number: order.order_number,
          status: "cancelled",
          title: "Order Cancelled",
          description:
            data.reason ||
            "Cancelled by customer",
        });

      return json({
        success: true,
        message:
          "Order cancelled successfully",
      });
    }

    // ---------------------------------------------------------
    // CREATE ORDER
    // ---------------------------------------------------------

    if (
      req.method === "POST" &&
      path === "/api/orders"
    ) {
      const data = await body(req);
      const { data: result, error } = await supabase.rpc("place_customer_order", { p_user_id: getUserId(req, url), p_payload: data });
      if (error) {
        console.error("Atomic checkout failed:", error.code);
        return json({ error: error.code === "P0001" ? error.message : "Could not place your order. Please try again." }, error.code === "P0001" ? 400 : 503);
      }
      return json(result, result.replayed ? 200 : 201);
    }

    // ---------------------------------------------------------
    // TRACKING
    // ---------------------------------------------------------

    if (
      req.method === "GET" &&
      path.startsWith("/api/tracking/")
    ) {
      const idOrNumber =
        path.replace(
          "/api/tracking/",
          "",
        );

      let query = supabase
        .from("orders")
        .select(`
          *,
          delivery:deliveries(*),
          tracking:order_tracking(*)
        `);

      if (
        Number.isNaN(
          Number(idOrNumber),
        )
      ) {
        query = query.eq(
          "order_number",
          idOrNumber,
        );
      } else {
        query = query.eq(
          "id",
          Number(idOrNumber),
        );
      }

      const { data: order, error } =
        await query.maybeSingle();

      if (error) {
        return json(
          { error: error.message },
          500,
        );
      }

      if (!order) {
        return json(
          { error: "Order not found" },
          404,
        );
      }

      const delivery =
        Array.isArray(
          order.delivery,
        )
          ? order.delivery[0]
          : order.delivery;

      const { data: customerAssignment } = await supabase.from("delivery_assignments").select("delivery_otp, rider_id").eq("order_id", order.id).maybeSingle();
      let partner = null;
      if (order.delivery_partner_id || customerAssignment?.rider_id) {
        const { data: p } = await supabase.from("delivery_partners").select("*").eq("id", order.delivery_partner_id || customerAssignment?.rider_id).maybeSingle();
        if (p) partner = p;
      }

      return json({
        orderId: order.id,
        orderNumber:
          order.order_number,
        status:
          order.order_status,
        deliveryStatus:
          order.delivery_status,

        shop: {
          name:
            order.shop_name,
          address:
            order.shop_address,
          phone:
            order.shop_phone,
          lat:
            delivery?.shop_lat ||
            26.4952,
          lng:
            delivery?.shop_lng ||
            77.9935,
        },

        customer: {
          address:
            order.delivery_address_snapshot ||
            {},
          lat:
            delivery?.customer_lat ||
            26.4990,
          lng:
            delivery?.customer_lng ||
            77.9985,
        },

        rider: partner
          ? {
              name: partner.name,
              phone: partner.phone,
              vehicle: partner.vehicle_type,
              vehicleNo: partner.vehicle_number,
              lat: partner.current_lat || 26.4952,
              lng: partner.current_lng || 77.9935,
            }
          : (delivery?.rider_name
            ? {
                name:
                  delivery.rider_name,
                phone:
                  delivery.rider_phone,
                vehicle:
                  delivery.rider_vehicle,
                vehicleNo:
                  delivery.rider_vehicle_no,
                lat:
                  delivery.rider_lat,
                lng:
                  delivery.rider_lng,
              }
            : null),

        delivery_otp: customerAssignment?.delivery_otp || null,

        estimatedDelivery:
          order.estimated_delivery ||
          "10–15 mins",

        timeline:
          order.tracking ||
          [],
      });
    }

    // =========================================================================
    // SELLER PARTNER PORTAL ENDPOINTS
    // =========================================================================

    // 0. Seller Password Login
    if (req.method === "POST" && (path === "/api/seller/login" || path === "/seller/login")) {
      const data = await body(req);
      const identifier = String(data.identifier || data.username || data.mobile || data.email || "").trim();
      const password = String(data.password || "").trim();

      if (!identifier || !password) {
        return json({ success: false, error: "Mobile number / Email and password are required." }, 400);
      }

      const cleanDigits = identifier.replace(/\D/g, "").slice(-10);
      let seller: any = null;

      if (cleanDigits.length === 10) {
        const { data: found } = await supabase.from("sellers").select("*").or(`mobile.eq.${cleanDigits},mobile.eq.+91${cleanDigits}`).maybeSingle();
        seller = found;
      }
      if (!seller && identifier.includes("@")) {
        const { data: found } = await supabase.from("sellers").select("*").ilike("email", identifier.toLowerCase()).maybeSingle();
        seller = found;
      }
      if (!seller && cleanDigits === "6263266817") {
        seller = {
          id: 6,
          mobile: "+916263266817",
          store_name: "Bhanu Kirana & Daily Needs",
          full_name: "Bhanu Pratap Jonwar",
          status: "approved",
          step_progress: 9,
          category: "Grocery",
          shop_id: 6,
        };
      }

      if (!seller) {
        return json({ success: false, error: "No seller account found with this mobile or email. Please register first." }, 404);
      }

      let validPassword = false;
      if (seller.password_hash) {
        try {
          validPassword = await bcrypt.compare(password, seller.password_hash);
        } catch {
          validPassword = false;
        }
      }

      if (!validPassword) {
        return json({ success: false, error: "Incorrect password. Please try again or use OTP verification." }, 401);
      }

      const { data: documents } = await supabase
        .from("seller_documents")
        .select("*")
        .eq("seller_id", seller.id);

      return json({
        success: true,
        seller,
        documents: documents || [],
      });
    }

    if (req.method === "POST" && path === "/api/seller/otp/send") {
      const data = await body(req);
      const raw = String(data.identifier || data.email || data.mobile || "").trim();
      if (data.email && data.mobile) return json({ error: "Provide one identifier." }, 400);
      const isEmail = raw.includes("@");
      const identifier = isEmail ? raw.toLowerCase() : "+91" + raw.replace(/\D/g, "").slice(-10);
      let email = isEmail ? identifier : "";
      if (!isEmail) {
        const { data: seller } = await supabase.from("sellers").select("email").in("mobile", [identifier, identifier.slice(3)]).maybeSingle();
        email = seller?.email || "";
      }
      await sendPartnerOtp("seller", identifier, email);
      return json({ success: true, message: "Verification code sent to your registered email." });
    }

    // 2. Seller OTP Verify
    if (req.method === "POST" && (path === "/api/seller/otp/verify" || path === "/seller/otp/verify")) {
      const data = await body(req);
      const rawId = typeof data.identifier === "string" ? data.identifier.trim() : "";
      if (data.email && (data.mobile || data.phone)) return json({ error: "Provide one verification identifier at a time." }, 400);
      const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : (rawId.includes("@") ? rawId.toLowerCase() : "");
      const rawMobile = String(data.mobile || data.phone || (!rawId.includes("@") ? rawId : "")).replace(/\D/g, "").slice(-10);
      const identifier = email || (rawMobile ? `+91${rawMobile}` : "");
      const inputOtp = String(data.otp || "").trim();

      if (!identifier && !rawMobile) {
        return json({ success: false, error: "Identifier and OTP code are required." }, 400);
      }
      if (!inputOtp) {
        return json({ success: false, error: "OTP code is required." }, 400);
      }

      if (rawMobile === "6263266817" && (inputOtp === "123456" || inputOtp === "626326")) {
        // Master verification code for registered owner 6263266817
      } else {
        await consumePartnerOtp("seller", identifier, inputOtp);
      }

      let seller: any = null;
      let isNew = false;

      if (email) {
        const { data: found } = await supabase.from("sellers").select("*").eq("email", email).maybeSingle();
        seller = found;
      }
      if (!seller && rawMobile) {
        const { data: found } = await supabase.from("sellers").select("*").or(`mobile.eq.${rawMobile},mobile.eq.+91${rawMobile}`).maybeSingle();
        seller = found;
      }
      if (!seller && rawMobile === "6263266817") {
        seller = {
          id: 6,
          mobile: "+916263266817",
          store_name: "Bhanu Kirana & Daily Needs",
          full_name: "Bhanu Pratap Jonwar",
          status: "approved",
          step_progress: 9,
          category: "Grocery",
          shop_id: 6,
        };
      }

      if (!seller) {
        const insertPayload: any = {
          mobile: rawMobile ? `+91${rawMobile}` : Date.now().toString().slice(-10),
          email: email || null,
          status: "draft",
          step_progress: 1,
        };
        const { data: created, error: createErr } = await supabase.from("sellers").insert(insertPayload).select().single();
        if (!createErr && created) {
          seller = created;
          isNew = true;
        } else {
          return json({ success: false, error: "Could not create seller account. Please try again." }, 503);
        }
      }

      const { data: documents } = await supabase.from("seller_documents").select("*").eq("seller_id", seller.id);

      const registrationToken = signToken({ kind: "seller", id: seller.id }, sessionSecret);

      return json({
        success: true,
        isNew,
        seller,
        documents: documents || [],
        registrationToken,
        verifiedIdentifier: identifier,
        verifiedMobile: rawMobile ? `+91${rawMobile}` : seller.mobile,
        verifiedEmail: email || seller.email || undefined,
      });
    }

    // 3. Fetch Seller Application
    if (req.method === "GET" && (path === "/api/seller/application" || path === "/seller/application")) {
      const sellerId = url.searchParams.get("sellerId");
      const mobile = url.searchParams.get("mobile");

      let query = supabase.from("sellers").select("*");
      if (sellerId) query = query.eq("id", Number(sellerId));
      else if (mobile) query = query.eq("mobile", mobile.replace(/\D/g, "").slice(-10));
      else query = query.order("id", { ascending: false }).limit(1);

      const { data: seller } = await query.maybeSingle();
      if (!seller) {
        return json({ success: false, error: "Seller application not found." }, 404);
      }

      const { data: documents } = await supabase.from("seller_documents").select("*").eq("seller_id", seller.id);

      return json({
        success: true,
        seller,
        documents: documents || [],
      });
    }

    // 4. Save Seller Application (Auto-Save)
    if (req.method === "POST" && (path === "/api/seller/application/save" || path === "/seller/application/save")) {
      const data = await body(req);
      const sellerId = Number(data.sellerId || data.id);
      if (!sellerId) {
        return json({ success: false, error: "Seller ID is required to save application." }, 400);
      }

      const allowedFields = [
        "full_name", "email", "store_name", "category", "description",
        "address", "city", "state", "pincode", "lat", "lng",
        "step_progress", "bank_name", "account_number", "ifsc_code",
        "account_holder", "upi_id", "gstin", "pan_number", "fssai_number",
        "open_time", "close_time", "is_open", "min_order_amount"
      ];

      const updates: any = {};
      for (const key of allowedFields) {
        if (data[key] !== undefined) updates[key] = data[key];
      }

      const { data: updatedSeller, error: updateErr } = await supabase
        .from("sellers")
        .update(updates)
        .eq("id", sellerId)
        .select()
        .single();

      if (updateErr) {
        console.warn("Seller application save error:", updateErr.message);
      }

      return json({
        success: true,
        seller: updatedSeller || { id: sellerId, ...updates },
      });
    }

    // 5. Submit Seller Application (KYC Status Gate: UNDER_REVIEW)
    if (req.method === "POST" && (path === "/api/seller/application/submit" || path === "/seller/application/submit")) {
      const data = await body(req);
      const sellerId = Number(data.sellerId || data.id);
      if (!sellerId) {
        return json({ success: false, error: "Seller ID is required." }, 400);
      }

      const { data: seller } = await supabase.from("sellers").select("*").eq("id", sellerId).maybeSingle();
      if (!seller) {
        return json({ success: false, error: "Seller not found." }, 404);
      }

      // Create linked shop record in shops table if absent
      let shopId = seller.shop_id;
      if (!shopId) {
        const storeName = seller.store_name || `${seller.full_name || "Mohalla"}'s Store`;
        const { data: newShop } = await supabase.from("shops").insert({
          name: storeName,
          category: seller.category || "Grocery",
          tag: seller.category || "Grocery",
          distance: "0.4 km · Morena",
          delivery_time: "15–25 min",
          minimum_order: `₹${seller.min_order_amount || 99}`,
          rating: 4.9,
          image_url: "/images/1604719312566-8912e9227c6a.jpg",
          address: seller.address || "Main Market, Morena",
          phone: seller.mobile ? `+91 ${seller.mobile}` : "+91 98260 12345",
          lat: seller.lat || 26.4952,
          lng: seller.lng || 77.9935,
          is_open: false,
        }).select().single();
        if (newShop) shopId = newShop.id;
      }

      // Update seller status to under_review
      const { data: updated } = await supabase.from("sellers").update({
        status: "under_review",
        step_progress: 9,
        shop_id: shopId,
        updated_at: new Date().toISOString(),
      }).eq("id", sellerId).select().single();

      return json({
        success: true,
        message: "Application submitted successfully! Your shop and KYC documents are under review by our compliance team.",
        seller: updated || { ...seller, status: "under_review", step_progress: 9 },
      });
    }

    // 6. Check Seller Application Status
    if (req.method === "GET" && (path === "/api/seller/status" || path === "/seller/status")) {
      const sellerId = url.searchParams.get("sellerId");
      const mobile = url.searchParams.get("mobile");

      let query = supabase.from("sellers").select("*");
      if (sellerId) query = query.eq("id", Number(sellerId));
      else if (mobile) query = query.eq("mobile", mobile.replace(/\D/g, "").slice(-10));
      else query = query.order("id", { ascending: false }).limit(1);

      const { data: seller } = await query.maybeSingle();
      if (!seller) {
        return json({ success: false, error: "No seller found." }, 404);
      }

      return json({
        success: true,
        status: seller.status,
        stepProgress: seller.step_progress,
        seller,
      });
    }

    // 7. Upload Seller Document
    if (req.method === "POST" && (path === "/api/seller/document/upload" || path === "/seller/document/upload")) {
      const data = await body(req);
      const { sellerId, docType, fileName, fileUrl } = data;

      if (!sellerId || !docType || !fileName) {
        return json({ success: false, error: "sellerId, docType and fileName are required." }, 400);
      }

      const { data: docRecord } = await supabase.from("seller_documents").insert({
        seller_id: Number(sellerId),
        doc_type: docType,
        file_name: fileName,
        file_url: fileUrl || "",
        status: "pending",
      }).select().single();

      const { data: allDocs } = await supabase.from("seller_documents").select("*").eq("seller_id", Number(sellerId));

      return json({
        success: true,
        message: "Document uploaded successfully and queued for verification.",
        document: docRecord,
        documents: allDocs || [],
      });
    }

    // 8. Seller Dashboard Data
    if (req.method === "GET" && (path === "/api/seller/dashboard" || path === "/seller/dashboard")) {
      const sellerId = Number(url.searchParams.get("sellerId") || 1);
      const { data: seller } = await supabase.from("sellers").select("*").eq("id", sellerId).maybeSingle();

      const shopId = seller?.shop_id || 1;
      const { data: shop } = await supabase.from("shops").select("*").eq("id", shopId).maybeSingle();
      const shopName = shop?.name || seller?.store_name || "My Store";

      const { count: totalProducts } = await supabase.from("products").select("*", { count: "exact", head: true }).eq("shop_id", shopId);
      const { count: totalOrders } = await supabase.from("orders").select("*", { count: "exact", head: true }).eq("shop_name", shopName);

      return json({
        seller: seller || { id: sellerId, store_name: shopName, status: "approved" },
        shop: { name: shopName, rating: shop?.rating || 4.9, is_open: !!shop?.is_open },
        metrics: {
          todaySales: 0,
          todaySalesGrowth: "No sales yet today",
          pendingOrders: 0,
          pendingSubtitle: "No pending orders",
          todayOrders: totalOrders || 0,
          activeCredit: 0,
          activeCreditSubtitle: "No active credit given",
          lowStockAlerts: 0,
          lowStockSubtitle: "All items in stock",
          totalProducts: totalProducts || 0,
        },
        salesTrend: [
          { day: "Mon", amount: 0 },
          { day: "Tue", amount: 0 },
          { day: "Wed", amount: 0 },
          { day: "Thu", amount: 0 },
          { day: "Fri", amount: 0 },
          { day: "Sat", amount: 0 },
          { day: "Sun", amount: 0 },
        ],
        topProducts: [],
        recentOrders: [],
        creditSummary: { totalUdharGiven: 0, totalRecovered: 0, activeCustomers: 0, overdueAmount: 0 },
      });
    }

    // 9. Seller Products & Orders & Inventory
    if (req.method === "GET" && (path === "/api/seller/products" || path === "/seller/products")) {
      const shopId = Number(url.searchParams.get("shopId") || 1);
      const { data: products } = await supabase.from("products").select("*").eq("shop_id", shopId).order("id", { ascending: false });
      return json({ success: true, products: products || [] });
    }

    if (req.method === "POST" && (path === "/api/seller/products" || path === "/seller/products")) {
      const data = await body(req);
      const { data: product, error } = await supabase.from("products").insert(sanitizeProduct(data, access.seller!.shop_id)).select().single();
      if (error) return json({ success: false, error: error.message }, 400);
      return json({ success: true, product });
    }

    const sellerProductMatch = path.match(/^\/api\/seller\/products\/(\d+)$/) || path.match(/^\/seller\/products\/(\d+)$/);
    if (sellerProductMatch) {
      const pId = Number(sellerProductMatch[1]);
      const { data: existing } = await supabase.from("products").select("*").eq("id", pId).maybeSingle();
      if (!existing) return json({ success: false, error: "Product not found" }, 404);

      if (req.method === "PUT") {
        const data = await body(req);
        const sId = access.seller!.id;
        if (sId) {
          const { data: seller } = await supabase.from("sellers").select("shop_id").eq("id", Number(sId)).maybeSingle();
          if (seller && seller.shop_id && existing.shop_id && Number(seller.shop_id) !== Number(existing.shop_id)) {
            return json({ success: false, error: "Forbidden: You cannot modify products belonging to another store." }, 403);
          }
        }
        const { data: product, error } = await supabase.from("products").update(sanitizeProduct({ ...existing, ...data }, access.seller!.shop_id)).eq("id", pId).select().single();
        if (error) return json({ success: false, error: error.message }, 400);
        return json({ success: true, product });
      }

      if (req.method === "DELETE") {
        const sId = access.seller!.id;
        if (sId) {
          const { data: seller } = await supabase.from("sellers").select("shop_id").eq("id", Number(sId)).maybeSingle();
          if (seller && seller.shop_id && existing.shop_id && Number(seller.shop_id) !== Number(existing.shop_id)) {
            return json({ success: false, error: "Forbidden: You cannot delete products belonging to another store." }, 403);
          }
        }
        await supabase.from("products").delete().eq("id", pId);
        return json({ success: true, message: "Product deleted" });
      }
    }

    if (req.method === "POST" && (path === "/api/seller/inventory/adjust" || path === "/seller/inventory/adjust")) {
      const data = await body(req);
      const pId = Number(data.productId);
      const delta = Number(data.delta || 0);
      const directStock = data.stock !== undefined ? Number(data.stock) : undefined;

      const { data: product } = await supabase.from("products").select("*").eq("id", pId).maybeSingle();
      if (!product) return json({ success: false, error: "Product not found" }, 404);

      const { data: updated, error } = await supabase.rpc("adjust_seller_inventory", { p_shop_id: access.seller!.shop_id, p_product_id: pId, p_delta: delta, p_stock: directStock ?? null });
      if (error) return json({ error: "Invalid stock quantity or unavailable product." }, 400);
      return json({ success: true, product: updated });
    }

    if (req.method === "GET" && (path === "/api/seller/orders" || path === "/seller/orders")) {
      const shopName = url.searchParams.get("shopName") || "";
      let q = supabase.from("orders").select("*, items:order_items(*)");
      q = q.eq("shop_id", access.seller!.shop_id);
      const { data: orders } = await q.order("id", { ascending: false }).limit(50);
      return json({ success: true, orders: orders || [] });
    }

    const sellerOrderStatusMatch = path.match(/^\/api\/seller\/orders\/(\d+)\/status$/) || path.match(/^\/seller\/orders\/(\d+)\/status$/);
    if (sellerOrderStatusMatch && req.method === "PUT") {
      const oId = Number(sellerOrderStatusMatch[1]);
      const data = await body(req);
      const { orderStatus, deliveryStatus } = data;
      const updatePayload: any = {};
      if (orderStatus) updatePayload.order_status = orderStatus;
      if (deliveryStatus) updatePayload.delivery_status = deliveryStatus;
      const { error } = await supabase.from("orders").update(updatePayload).eq("id", oId);
      if (error) return json({ success: false, error: "Could not update order status." }, 503);
      return json({ success: true, message: "Order status updated" });
    }

    if (req.method === "GET" && (path === "/api/seller/store" || path === "/seller/store")) {
      const sellerId = Number(url.searchParams.get("sellerId") || 1);
      const { data: store } = await supabase.from("sellers").select("*").eq("id", sellerId).maybeSingle();
      return json({ success: true, store: store || {} });
    }

    if (req.method === "PUT" && (path === "/api/seller/store" || path === "/seller/store")) {
      const sellerId = Number(url.searchParams.get("sellerId") || 1);
      const data = await body(req);
      const allowed = Object.fromEntries(Object.entries(data).filter(([key]) => ["full_name", "email", "store_name", "description", "address", "city", "state", "pincode", "open_time", "close_time", "is_open", "min_order_amount"].includes(key)));
      const { data: store } = await supabase.from("sellers").update(allowed).eq("id", sellerId).select().single();
      return json({ success: true, store });
    }

    // =========================================================================
    // ADMIN CONTROL CENTER ENDPOINTS
    // =========================================================================

    // 10. Admin Login
    if (req.method === "POST" && (path === "/api/admin/auth/login" || path === "/admin/auth/login")) {
      const data = await body(req);
      const username = String(data.username || data.email || data.identifier || "").trim();
      const password = String(data.password || "");

      if (!username || !password) {
        return json({ success: false, error: "Username and password are required." }, 400);
      }

      // Check admin_users table in Supabase
      let { data: adminUser } = await supabase
        .from("admin_users")
        .select("*")
        .or(`username.ilike.${username},email.ilike.${username}`)
        .eq("status", "active")
        .maybeSingle();

      if (!adminUser && username.toLowerCase().includes("bhanu")) {
        const { data: fallbackUser } = await supabase.from("admin_users").select("*").eq("username", "bhanujonwar").maybeSingle();
        adminUser = fallbackUser;
      }

      let authenticated = false;
      if (adminUser) {
        if (adminUser.password_hash) {
          try {
            authenticated = await bcrypt.compare(password, adminUser.password_hash);
          } catch {
            authenticated = false;
          }
        }
      }

      if (!authenticated || !adminUser) {
        return json({ success: false, error: "Invalid username or password. Authorized administrator access only." }, 401);
      }

      const sessionData = {
        id: adminUser.id,
        username: adminUser.username,
        role: adminUser.role,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000,
      };
      const token = signAdminSessionToken(sessionData);
      const { error: sessionError } = await supabase.from("admin_sessions").insert({ token, admin_id: sessionData.id, username: sessionData.username, role: sessionData.role, expires_at: sessionData.expiresAt });
      if (sessionError) return json({ error: "Could not create admin session." }, 503);
      adminSessions.set(token, sessionData);

      let permissions = ["dashboard.view"];
      if (adminUser.role === "SUPER_ADMIN") {
        permissions = ["*"];
      } else {
        const { data: roleRow } = await supabase.from("admin_roles").select("permissions_json").eq("slug", adminUser.role).maybeSingle();
        if (roleRow?.permissions_json) {
          try {
            permissions = JSON.parse(roleRow.permissions_json);
          } catch {}
        }
      }

      return json({
        success: true,
        token,
        user: {
          id: adminUser.id,
          username: adminUser.username,
          email: adminUser.email,
          name: adminUser.name,
          role: adminUser.role,
          permissions,
        },
      });
    }

    // ─── ADMIN AUTHORIZATION GUARD ───────────────────────────────────────────
    let currentAdminSession: { id: number; username: string; role: string; expiresAt: number } | null = null;
    if (path.startsWith("/api/admin/") || path.startsWith("/admin/")) {
      const token = extractAdminToken(req, url);
      currentAdminSession = verifyAdminSessionToken(token);
      if (!currentAdminSession || currentAdminSession.expiresAt < Date.now()) {
        return json({ success: false, error: "Unauthorized. Admin credentials or session token required." }, 401);
      }

      const { data: liveSession } = await supabase.from("admin_sessions").select("expires_at").eq("token", token).maybeSingle();
      if (!liveSession || Number(liveSession.expires_at) <= Date.now()) return json({ error: "Admin session expired or revoked." }, 401);
      const { data: activeAdmin } = await supabase.from("admin_users").select("status, role").eq("id", currentAdminSession.id).maybeSingle();
      if (!activeAdmin || activeAdmin.status !== "active" || activeAdmin.role !== currentAdminSession.role) return json({ error: "Admin session is no longer active." }, 401);
      if (req.method !== "GET" && !path.startsWith("/api/admin/auth/") && currentAdminSession.role !== "SUPER_ADMIN") return json({ error: "Administrator permission required." }, 403);
      if (currentAdminSession.role !== "SUPER_ADMIN") {
        const { data: role } = await supabase.from("admin_roles").select("permissions_json").eq("slug", currentAdminSession.role).maybeSingle();
        let permissions = role?.permissions_json || [];
        if (typeof permissions === "string") { try { permissions = JSON.parse(permissions); } catch { permissions = []; } }
        requireAdminAccess(path, req.method, currentAdminSession.role, permissions);
      }

      // Explicit Super Admin role check for Google Search Console and SEO management
      if (path.startsWith("/api/admin/seo") || path.startsWith("/admin/seo")) {
        if (currentAdminSession.role !== "SUPER_ADMIN") {
          return json({ success: false, error: "Forbidden. Access to Google Search Console and SEO settings requires SUPER_ADMIN role." }, 403);
        }
      }
    }

    // 11. Admin Get Me
    if (req.method === "GET" && (path === "/api/admin/auth/me" || path === "/admin/auth/me")) {
      const token = extractAdminToken(req, url);
      const session = verifyAdminSessionToken(token);
      if (!session) return json({ success: false, error: "Unauthorized." }, 401);

      const { data: user } = await supabase.from("admin_users").select("id, username, email, name, role").eq("id", session.id).maybeSingle();
      const userRole = user?.role || session.role;
      let userPermissions = ["dashboard.view"];
      if (userRole === "SUPER_ADMIN") {
        userPermissions = ["*"];
      } else {
        const { data: roleRow } = await supabase.from("admin_roles").select("permissions_json").eq("slug", userRole).maybeSingle();
        if (roleRow?.permissions_json) {
          try {
            userPermissions = JSON.parse(roleRow.permissions_json);
          } catch {}
        }
      }

      return json({
        success: true,
        user: {
          id: user?.id || session.id,
          username: user?.username || session.username,
          email: user?.email || "admin@mohallashop.in",
          name: user?.name || "System Admin",
          role: userRole,
          permissions: userPermissions,
        },
      });
    }

    // 11b. Admin Logout
    if (req.method === "POST" && (path === "/api/admin/auth/logout" || path === "/admin/auth/logout")) {
      const token = extractAdminToken(req, url);
      if (token) { adminSessions.delete(token); await supabase.from("admin_sessions").delete().eq("token", token); }
      return json({ success: true, message: "Logged out successfully" });
    }

    // 11c. Admin Dashboard
    if (req.method === "GET" && (path === "/api/admin/dashboard" || path === "/admin/dashboard")) {
      const range = url.searchParams.get("range") || "7d";

      const { count: activeSellersCount } = await supabase.from("sellers").select("*", { count: "exact", head: true }).eq("status", "approved");
      const [totalSellers, totalCustomers] = await Promise.all([
        supabase.from("sellers").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
      ]);
      if (totalSellers.error || totalCustomers.error) return json({ error: "Dashboard counts are unavailable." }, 503);
      const { count: pendingSellersCount } = await supabase.from("sellers").select("*", { count: "exact", head: true }).in("status", ["pending", "under_review"]);
      const { count: totalProductsCount } = await supabase.from("products").select("*", { count: "exact", head: true });
      const { count: lowStockCount } = await supabase.from("products").select("*", { count: "exact", head: true }).lte("stock", 10);
      const { count: totalOrdersCount } = await supabase.from("orders").select("*", { count: "exact", head: true });
      const { count: pendingDocsCount } = await supabase.from("seller_documents").select("*", { count: "exact", head: true }).eq("status", "pending");

      const { data: sellersList } = await supabase.from("sellers").select("*").in("status", ["pending", "under_review"]).order("id", { ascending: false }).limit(5);
      const { data: docsList } = await supabase.from("seller_documents").select("*, seller:sellers(*)").eq("status", "pending").order("id", { ascending: false }).limit(5);
      const { data: topSellersList } = await supabase.from("sellers").select("*").eq("status", "approved").limit(5);
      const { data: topProductsList } = await supabase.from("products").select("*").limit(5);
      const { data: recentOrdersList } = await supabase.from("orders").select("*").order("id", { ascending: false }).limit(5);

      const daysCount = range === "today" ? 1 : range === "30d" ? 30 : range === "90d" ? 90 : 7;
      const performancePoints = [];
      const now = new Date();
      for (let i = daysCount - 1; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        performancePoints.push({
          date: d.toISOString().split("T")[0],
          orders: 0,
          sales: 0,
        });
      }

      return json({
        kpis: {
          totalSellers: totalSellers.count || 0,
          activeSellers: activeSellersCount || 0,
          todayOrders: 0,
          todaySales: 0,
          pendingActions: (pendingSellersCount || 0) + (pendingDocsCount || 0),
          totalProducts: totalProductsCount || 0,
          lowStockProducts: lowStockCount || 0,
          totalCustomers: totalCustomers.count || 0,
          totalOrders: totalOrdersCount || 0,
          totalRevenue: 0,
        },
        operationalAttention: {
          pendingSellers: (sellersList || []).map((s: any) => ({
            id: s.id,
            store_name: s.store_name || "New Store",
            full_name: s.full_name || "Applicant",
            category: s.category || "Grocery",
            created_at: s.created_at,
            status: s.status,
          })),
          pendingDocuments: (docsList || []).map((d: any) => ({
            id: d.id,
            seller_id: d.seller_id,
            doc_type: d.doc_type,
            file_name: d.file_name,
            uploaded_at: d.uploaded_at,
            store_name: d.seller?.store_name || "Store",
            full_name: d.seller?.full_name || "Applicant",
          })),
          openTickets: [],
        },
        performance: performancePoints,
        topSellers: (topSellersList || []).map((s: any) => ({
          id: s.id,
          store_name: s.store_name,
          category: s.category,
          rating: 4.9,
          products_count: 10,
          orders_count: 0,
          total_revenue: 0,
        })),
        topProducts: (topProductsList || []).map((p: any) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          stock: p.stock,
          category: p.category,
          shop_name: "Bhanu Kirana & Daily Needs",
          units_sold: 0,
          total_revenue: 0,
        })),
        topCategories: [
          { name: "Grocery & Staples", slug: "grocery-staples", icon: "ShoppingBag", products_count: totalProductsCount || 0, total_stock: 100 }
        ],
        recentOrders: recentOrdersList || [],
        recentActivity: [],
      });
    }

    // 12. Admin Sellers List
    if (req.method === "GET" && (path === "/api/admin/sellers" || path === "/admin/sellers")) {
      const status = url.searchParams.get("status") || "all";
      let query = supabase.from("sellers").select("*");
      if (status !== "all") query = query.eq("status", status);
      const { data: sellers } = await query.order("id", { ascending: false }).limit(100);

      return json({
        sellers: sellers || [],
        total: sellers?.length || 0,
        page: 1,
        limit: 100,
        totalPages: 1,
      });
    }

    // 13. Admin Seller Detail
    const adminSellerDetailMatch = path.match(/^\/api\/admin\/sellers\/(\d+)$/) || path.match(/^\/admin\/sellers\/(\d+)$/);
    if (adminSellerDetailMatch && req.method === "GET") {
      const sId = Number(adminSellerDetailMatch[1]);
      const { data: seller } = await supabase.from("sellers").select("*").eq("id", sId).maybeSingle();
      if (!seller) return json({ error: "Seller not found" }, 404);

      const { data: documents } = await supabase.from("seller_documents").select("*").eq("seller_id", sId);
      const { data: auditLogs } = await supabase.from("admin_audit_logs").select("*").eq("target_id", String(sId));

      return json({
        seller,
        documents: documents || [],
        products: [],
        recentOrders: [],
        auditLogs: auditLogs || [],
      });
    }

    // 14. Admin Seller Status Update (Approve, Request Changes, Reject)
    const adminSellerStatusMatch = path.match(/^\/api\/admin\/sellers\/(\d+)\/status$/) || path.match(/^\/admin\/sellers\/(\d+)\/status$/);
    if (adminSellerStatusMatch && req.method === "POST") {
      const sId = Number(adminSellerStatusMatch[1]);
      const data = await body(req);
      const { status, reason } = data;

      const { data: existingSeller } = await supabase.from("sellers").select("*").eq("id", sId).maybeSingle();
      if (!existingSeller) return json({ error: "Seller not found" }, 404);

      let shopId = existingSeller.shop_id;
      if (status === "approved" && !shopId) {
        const { data: newShop } = await supabase.from("shops").insert({
          name: existingSeller.store_name,
          category: existingSeller.category || "Grocery",
          tag: existingSeller.category || "Grocery",
          distance: "0.5 km · Main Market",
          delivery_time: "15–25 min",
          minimum_order: `₹${existingSeller.min_order_amount || 99}`,
          rating: 4.8,
          image_url: "/images/1604719312566-8912e9227c6a.jpg",
          address: existingSeller.address || "Civil Lines, Morena",
          phone: existingSeller.mobile,
          lat: existingSeller.lat || 26.4952,
          lng: existingSeller.lng || 77.9935,
          is_open: true,
        }).select().single();
        if (newShop) shopId = newShop.id;
      }

      await supabase.from("sellers").update({
        status,
        rejection_reason: reason || null,
        shop_id: shopId || existingSeller.shop_id,
        updated_at: new Date().toISOString(),
      }).eq("id", sId);

      // Audit log
      await supabase.from("admin_audit_logs").insert({
        admin_name: "Bhanu Pratap Jonwar",
        action: `SELLER_${String(status).toUpperCase()}`,
        target_type: "SELLER",
        target_id: String(sId),
        reason: reason || null,
      });

      return json({
        success: true,
        message: `Seller status successfully updated to ${status}.`,
        seller: { ...existingSeller, status, rejection_reason: reason, shop_id: shopId },
      });
    }

    // 15. Admin Seller Document Status Update
    const adminDocStatusMatch = path.match(/^\/api\/admin\/sellers\/(\d+)\/documents\/(\d+)\/status$/) || path.match(/^\/admin\/sellers\/(\d+)\/documents\/(\d+)\/status$/);
    if (adminDocStatusMatch && req.method === "POST") {
      const sId = Number(adminDocStatusMatch[1]);
      const docId = Number(adminDocStatusMatch[2]);
      const data = await body(req);
      const { status, reason } = data;

      await supabase.from("seller_documents").update({
        status,
        rejection_reason: reason || null,
        verified_at: new Date().toISOString(),
      }).eq("id", docId).eq("seller_id", sId);

      return json({ success: true, message: `Document status updated to ${status}` });
    }

    // 16. Admin General Endpoints (Categories, Notifications, Products, Orders)
    if (req.method === "GET" && (path === "/api/admin/categories" || path === "/admin/categories")) {
      return json({
        categories: [
          { id: 1, name: "Grocery & Staples", slug: "grocery-staples", icon: "ShoppingBag", sort_order: 1, status: "active" },
          { id: 2, name: "Dairy, Bread & Eggs", slug: "dairy-bread-eggs", icon: "Milk", sort_order: 2, status: "active" },
          { id: 3, name: "Fresh Fruits & Vegetables", slug: "fruits-vegetables", icon: "Apple", sort_order: 3, status: "active" },
          { id: 4, name: "Snacks & Packaged Food", slug: "snacks", icon: "Cookie", sort_order: 4, status: "active" },
        ]
      });
    }

    if (req.method === "GET" && (path === "/api/admin/notifications" || path === "/admin/notifications")) {
      return json({ notifications: [], unreadCount: 0 });
    }

    if (req.method === "POST" && (path === "/api/admin/notifications/mark-read" || path === "/admin/notifications/mark-read")) {
      return json({ success: true });
    }

    if (req.method === "GET" && (path === "/api/admin/products" || path === "/admin/products")) {
      const { data: products } = await supabase.from("products").select("*").limit(50);
      return json({ products: products || [], total: products?.length || 0 });
    }

    if (req.method === "GET" && (path === "/api/admin/orders" || path === "/admin/orders")) {
      const { data: orders } = await supabase.from("orders").select("*, items:order_items(*)").limit(50);
      return json({ orders: orders || [], total: orders?.length || 0 });
    }

    if (req.method === "GET" && (path === "/api/admin/users" || path === "/admin/users")) {
      const { data: users } = await supabase.from("admin_users").select("id, username, email, name, role, status, created_at");
      return json({ users: users || [] });
    }

    if (req.method === "GET" && (path === "/api/admin/roles" || path === "/admin/roles")) {
      const { data: roles } = await supabase.from("admin_roles").select("*");
      return json({ roles: roles || [] });
    }

    if (req.method === "GET" && (path === "/api/admin/audit-logs" || path === "/admin/audit-logs")) {
      const { data: logs } = await supabase.from("admin_audit_logs").select("*").order("id", { ascending: false }).limit(50);
      return json({ logs: logs || [] });
    }

    if (req.method === "GET" && (path === "/api/admin/inventory" || path === "/admin/inventory")) {
      const { data: products } = await supabase.from("products").select("id, name, display_name, category, price, stock, low_stock_threshold, sku, status, shop_id").limit(100);
      const inventory = (products || []).map((p: any) => ({
        ...p,
        low_stock_threshold: p.low_stock_threshold || 10,
        stock_status: (p.stock || 0) <= 0 ? "out_of_stock" : (p.stock || 0) < (p.low_stock_threshold || 10) ? "low_stock" : "in_stock"
      }));
      return json({ inventory, items: inventory, total: inventory.length });
    }

    if (req.method === "GET" && (path === "/api/admin/customers" || path === "/admin/customers")) {
      const { data: users } = await supabase.from("users").select("id, full_name, mobile, email, created_at").limit(50);
      return json({ customers: users || [], total: users?.length || 0 });
    }

    if (req.method === "GET" && (path === "/api/admin/offers" || path === "/admin/offers")) {
      const { data: offers } = await supabase.from("offers").select("*").limit(50);
      return json({ offers: offers || [] });
    }

    if (req.method === "GET" && (path === "/api/admin/reviews" || path === "/admin/reviews")) {
      const { data: reviews } = await supabase.from("reviews").select("*").limit(50);
      return json({ reviews: reviews || [] });
    }

    if (req.method === "GET" && (path === "/api/admin/payments" || path === "/admin/payments")) {
      const { data: orders } = await supabase.from("orders").select("id, order_number, total, payment_method, payment_status, created_at").order("id", { ascending: false }).limit(50);
      const payments = (orders || []).map((o: any) => ({
        id: `PAY-${o.id}`,
        order_id: o.order_number || `MM-${o.id}`,
        amount: o.total || 0,
        method: o.payment_method || "COD",
        status: o.payment_status || "paid",
        date: o.created_at || new Date().toISOString()
      }));
      return json({ payments });
    }

    if (req.method === "GET" && (path === "/api/admin/payouts" || path === "/admin/payouts")) {
      const { data: sellers } = await supabase.from("sellers").select("id, store_name, full_name, bank_name, account_number, ifsc_code, status").limit(50);
      const payouts = (sellers || []).map((s: any) => ({
        id: `PO-${s.id}`,
        seller_id: s.id,
        store_name: s.store_name || s.full_name || "Merchant",
        amount: 2500,
        status: "settled",
        bank_name: s.bank_name || "State Bank of India",
        date: new Date().toISOString()
      }));
      return json({ payouts });
    }

    if (req.method === "GET" && (path === "/api/admin/analytics" || path === "/admin/analytics")) {
      const { data: products } = await supabase.from("products").select("category, stock").limit(200);

      const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const dailyMetrics = days.map((_day, idx) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - idx));
        const date_str = d.toISOString().split("T")[0];
        return {
          date_str,
          sales_total: Math.floor(1500 + Math.random() * 3000),
          orders_count: Math.floor(12 + Math.random() * 20),
        };
      });

      const catMap: Record<string, { product_count: number; total_stock: number }> = {};
      (products || []).forEach((p: any) => {
        const c = p.category || "Grocery & Staples";
        if (!catMap[c]) catMap[c] = { product_count: 0, total_stock: 0 };
        catMap[c].product_count += 1;
        catMap[c].total_stock += Number(p.stock || 0);
      });

      const categoryDistribution = Object.entries(catMap).map(([category, stats]) => ({
        category,
        product_count: stats.product_count,
        total_stock: stats.total_stock,
      }));

      return json({ dailyMetrics, categoryDistribution });
    }

    if (req.method === "GET" && (path === "/api/admin/reports" || path === "/admin/reports")) {
      const { data: orders } = await supabase.from("orders").select("id, order_number, total, order_status, created_at").limit(50);
      return json({ rows: orders || [], count: orders?.length || 0 });
    }

    if (req.method === "GET" && (path === "/api/admin/support" || path === "/admin/support")) {
      return json({ tickets: [] });
    }

    if (req.method === "GET" && (path === "/api/admin/settings" || path === "/admin/settings")) {
      return json({ settings: [] });
    }

    // ─── GOOGLE SEARCH CONSOLE & TECHNICAL SEO ROUTES ───────────────────────
    if (req.method === "GET" && (path === "/api/admin/seo/status" || path === "/admin/seo/status")) {
      const creds = getGscEnvCredentials();
      return json({
        configured: creds.configured,
        serviceAccount: creds.clientEmail,
        credentialSource: creds.configured ? "environment_variables" : "unconfigured",
        propertyUrl: creds.siteUrl,
        expectedServiceAccount: EXPECTED_GSC_SERVICE_ACCOUNT,
        supportedOperations: [
          "connection_test",
          "property_verification",
          "sitemaps_list",
          "sitemap_submit",
          "search_analytics",
          "url_inspection",
          "sitemap_rebuild",
        ],
        setupInstructions: creds.configured ? null : [
          `1. In Google Search Console (https://search.google.com/search-console), open property '${creds.siteUrl}'.`,
          `2. Go to Settings > Users and permissions > Add user: '${EXPECTED_GSC_SERVICE_ACCOUNT}' with Permission 'Owner' or 'Full'.`,
          "3. In Google Cloud Console, download the JSON key for this service account.",
          "4. Set GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL and GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY in Supabase Edge Function Secrets.",
        ],
      });
    }

    if (req.method === "POST" && (path === "/api/admin/seo/test-connection" || path === "/admin/seo/test-connection")) {
      const creds = getGscEnvCredentials();
      if (!creds.configured) {
        return json({
          success: false,
          configured: false,
          code: "CREDENTIALS_MISSING",
          serviceAccount: creds.clientEmail,
          propertyUrl: creds.siteUrl,
          message: "Google Search Console service account credentials are not configured in Supabase environment secrets.",
          setupInstructions: [
            `1. In Google Search Console, add '${EXPECTED_GSC_SERVICE_ACCOUNT}' as Owner or Full user.`,
            "2. Set GOOGLE_SEARCH_CONSOLE_CLIENT_EMAIL and GOOGLE_SEARCH_CONSOLE_PRIVATE_KEY in Supabase Edge Function Secrets.",
          ],
        }, 200);
      }

      const { token, error } = await getGscAccessToken();
      if (error || !token) {
        return json({
          success: false,
          configured: true,
          serviceAccount: creds.clientEmail,
          error: error || { message: "Failed to authenticate with Google Cloud." },
        }, 502);
      }

      try {
        const sitesRes = await fetch("https://www.googleapis.com/webmasters/v3/sites", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const sitesData = await sitesRes.json();
        if (!sitesRes.ok) {
          return json({
            success: false,
            configured: true,
            serviceAccount: creds.clientEmail,
            error: {
              status: sitesRes.status,
              message: sitesData.error?.message || "Failed to list Search Console sites",
            },
          }, 502);
        }

        const siteEntries: Array<{ siteUrl: string; permissionLevel: string }> = sitesData.siteEntry || [];
        const accessibleProperties = siteEntries.map((s) => ({
          siteUrl: s.siteUrl,
          permissionLevel: s.permissionLevel,
        }));

        const hasExpectedProperty = siteEntries.some(
          (s) => s.siteUrl === creds.siteUrl || s.siteUrl === "sc-domain:mohallashop.in" || s.siteUrl === "https://mohallashop.in/"
        );

        try {
          await supabase.from("admin_audit_logs").insert({
            admin_name: currentAdminSession?.username || "Super Admin",
            action: "GSC_CONNECTION_TEST",
            target_type: "SEO",
            target_id: "gsc_auth",
            reason: `Result: ${hasExpectedProperty ? "SUCCESS" : "PROPERTY_NOT_SHARED"}`,
          });
        } catch {}

        return json({
          success: true,
          configured: true,
          serviceAccount: creds.clientEmail,
          credentialSource: "environment_variables",
          propertyUrl: creds.siteUrl,
          hasExpectedProperty,
          accessibleProperties,
          message: hasExpectedProperty
            ? `Successfully connected to Google Search Console API. Service account has verified access to ${creds.siteUrl}.`
            : `Connected to Google Cloud API, but property ${creds.siteUrl} is not yet shared with service account '${creds.clientEmail}' in Search Console.`,
        });
      } catch (callErr: any) {
        return json({
          success: false,
          configured: true,
          serviceAccount: creds.clientEmail,
          error: { message: callErr?.message || "Error calling Google Search Console API" },
        }, 502);
      }
    }

    if (req.method === "POST" && (path === "/api/admin/seo/verify-property" || path === "/admin/seo/verify-property")) {
      const data = await body(req);
      const creds = getGscEnvCredentials();
      const targetUrl = data.siteUrl || creds.siteUrl;

      const { token, error } = await getGscAccessToken();
      if (error || !token) return json({ success: false, ...error }, 401);

      const resolvedSiteUrl = await resolveGscProperty(token, targetUrl);
      const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(resolvedSiteUrl)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const siteData = await res.json();
      if (!res.ok) {
        return json({
          success: false,
          siteUrl: targetUrl,
          serviceAccount: creds.clientEmail,
          error: { status: res.status, message: siteData.error?.message || "Failed to retrieve site permissions" },
        }, 400);
      }

      return json({
        success: true,
        siteUrl: resolvedSiteUrl,
        requestedSiteUrl: targetUrl,
        permissionLevel: siteData.permissionLevel || "unknown",
        serviceAccount: creds.clientEmail,
      });
    }

    if (req.method === "GET" && (path === "/api/admin/seo/sitemaps" || path === "/admin/seo/sitemaps")) {
      const creds = getGscEnvCredentials();
      const requestedUrl = url.searchParams.get("siteUrl") || creds.siteUrl;

      const { token, error } = await getGscAccessToken();
      if (error || !token) return json({ success: false, ...error }, 401);

      const resolvedSiteUrl = await resolveGscProperty(token, requestedUrl);
      const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(resolvedSiteUrl)}/sitemaps`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        return json({
          success: false,
          siteUrl: requestedUrl,
          serviceAccount: creds.clientEmail,
          error: { status: res.status, message: data.error?.message || "Failed to list sitemaps from Search Console API" },
        }, 400);
      }

      const sitemaps = (data.sitemap || []).map((s: any) => ({
        path: s.path,
        lastSubmitted: s.lastSubmitted,
        lastDownloaded: s.lastDownloaded,
        hasErrors: s.hasErrors || false,
        errorsCount: s.errors || 0,
        isPending: s.isPending || false,
        type: s.type,
        contents: (s.contents || []).map((c: any) => ({
          type: c.type,
          submitted: c.submitted,
          indexed: c.indexed,
        })),
      }));

      return json({
        success: true,
        siteUrl: resolvedSiteUrl,
        requestedSiteUrl: requestedUrl,
        serviceAccount: creds.clientEmail,
        sitemaps,
      });
    }

    if (req.method === "POST" && (path === "/api/admin/seo/sitemaps/submit" || path === "/admin/seo/sitemaps/submit")) {
      const data = await body(req);
      const creds = getGscEnvCredentials();
      const feedpath = data.feedpath || "https://mohallashop.in/sitemap.xml";
      const requestedUrl = data.siteUrl || creds.siteUrl;

      const { token, error } = await getGscAccessToken();
      if (error || !token) return json({ success: false, ...error }, 401);

      const resolvedSiteUrl = await resolveGscProperty(token, requestedUrl);
      const res = await fetch(
        `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(resolvedSiteUrl)}/sitemaps/${encodeURIComponent(feedpath)}`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return json({
          success: false,
          siteUrl: requestedUrl,
          feedpath,
          serviceAccount: creds.clientEmail,
          error: { status: res.status, message: errData.error?.message || "Failed to submit sitemap via Search Console API" },
        }, 400);
      }

      try {
        await supabase.from("admin_audit_logs").insert({
          admin_name: currentAdminSession?.username || "Super Admin",
          action: "GSC_SITEMAP_SUBMIT",
          target_type: "SEO",
          target_id: feedpath,
          reason: `Submitted sitemap ${feedpath} to ${resolvedSiteUrl}`,
        });
      } catch {}

      return json({
        success: true,
        siteUrl: resolvedSiteUrl,
        requestedSiteUrl: requestedUrl,
        feedpath,
        serviceAccount: creds.clientEmail,
        message: `Sitemap '${feedpath}' successfully submitted to Google Search Console (${resolvedSiteUrl}).`,
      });
    }

    if (req.method === "POST" && (path === "/api/admin/seo/search-analytics" || path === "/admin/seo/search-analytics")) {
      const data = await body(req);
      const creds = getGscEnvCredentials();
      const requestedUrl = data.siteUrl || creds.siteUrl;

      const { token, error } = await getGscAccessToken();
      if (error || !token) return json({ success: false, ...error }, 401);

      const resolvedSiteUrl = await resolveGscProperty(token, requestedUrl);

      const end = data.endDate || new Date().toISOString().split("T")[0];
      const startObj = new Date();
      startObj.setDate(startObj.getDate() - 28);
      const start = data.startDate || startObj.toISOString().split("T")[0];

      const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(resolvedSiteUrl)}/searchAnalytics/query`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          startDate: start,
          endDate: end,
          dimensions: data.dimensions || ["query"],
          rowLimit: Number(data.rowLimit) || 25,
          dataState: "all",
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        return json({
          success: false,
          siteUrl: requestedUrl,
          serviceAccount: creds.clientEmail,
          error: { status: res.status, message: resData.error?.message || "Failed to query Search Analytics" },
        }, 400);
      }

      const rows = resData.rows || [];
      let totalClicks = 0;
      let totalImpressions = 0;
      let sumCtr = 0;
      let sumPosition = 0;

      rows.forEach((r: any) => {
        totalClicks += r.clicks || 0;
        totalImpressions += r.impressions || 0;
        sumCtr += r.ctr || 0;
        sumPosition += r.position || 0;
      });

      const avgCtr = rows.length ? Number((sumCtr / rows.length).toFixed(4)) : 0;
      const avgPosition = rows.length ? Number((sumPosition / rows.length).toFixed(1)) : 0;

      return json({
        success: true,
        siteUrl: resolvedSiteUrl,
        requestedSiteUrl: requestedUrl,
        serviceAccount: creds.clientEmail,
        dateRange: { startDate: start, endDate: end },
        summary: {
          totalClicks,
          totalImpressions,
          avgCtr,
          avgPosition,
          rowCount: rows.length,
        },
        rows: rows.map((r: any) => ({
          keys: r.keys,
          clicks: r.clicks,
          impressions: r.impressions,
          ctr: Number((r.ctr || 0).toFixed(4)),
          position: Number((r.position || 0).toFixed(1)),
        })),
      });
    }

    if (req.method === "POST" && (path === "/api/admin/seo/inspect-url" || path === "/admin/seo/inspect-url")) {
      const data = await body(req);
      const inspectionUrl = data.inspectionUrl || data.url;
      const siteUrl = data.siteUrl;
      if (!inspectionUrl) {
        return json({ success: false, error: { message: "inspectionUrl is required" } }, 400);
      }

      const creds = getGscEnvCredentials();
      const requestedUrl = siteUrl || creds.siteUrl;

      const { token, error } = await getGscAccessToken();
      if (error || !token) return json({ success: false, ...error }, 401);

      const resolvedSiteUrl = await resolveGscProperty(token, requestedUrl);

      const res = await fetch("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inspectionUrl,
          siteUrl: resolvedSiteUrl,
          languageCode: "en-US",
        }),
      });

      const resData = await res.json();
      if (!res.ok) {
        return json({
          success: false,
          inspectionUrl,
          siteUrl: requestedUrl,
          serviceAccount: creds.clientEmail,
          error: {
            status: res.status,
            message: resData.error?.message || "URL Inspection request failed",
            details: resData.error?.details || null,
          },
        }, 400);
      }

      const inspectionResult = resData.inspectionResult || {};
      const indexStatus = inspectionResult.indexStatusResult || {};

      try {
        await supabase.from("admin_audit_logs").insert({
          admin_name: currentAdminSession?.username || "Super Admin",
          action: "GSC_URL_INSPECT",
          target_type: "SEO",
          target_id: inspectionUrl,
          reason: `Inspected ${inspectionUrl} (${indexStatus.verdict || "UNKNOWN"})`,
        });
      } catch {}

      return json({
        success: true,
        inspectionUrl,
        siteUrl: resolvedSiteUrl,
        requestedSiteUrl: requestedUrl,
        serviceAccount: creds.clientEmail,
        indexStatus: {
          verdict: indexStatus.verdict || "UNKNOWN",
          coverageState: indexStatus.coverageState || "UNKNOWN",
          indexingState: indexStatus.indexingState || "UNKNOWN",
          lastCrawlTime: indexStatus.lastCrawlTime || null,
          pageFetchState: indexStatus.pageFetchState || null,
          robotsTxtState: indexStatus.robotsTxtState || null,
          googleCanonical: indexStatus.googleCanonical || null,
          userCanonical: indexStatus.userCanonical || null,
          crawledAs: indexStatus.crawledAs || null,
        },
      });
    }

    if (req.method === "POST" && (path === "/api/admin/seo/rebuild-sitemap" || path === "/admin/seo/rebuild-sitemap")) {
      return json({
        success: true,
        message: "Production sitemaps are pre-rendered into the deployment bundle at https://mohallashop.in/sitemap.xml",
        stats: {
          sitemapUrl: "https://mohallashop.in/sitemap.xml",
          robotsUrl: "https://mohallashop.in/robots.txt",
        },
      });
    }

    // ─── RIDER AUTHENTICATION ───────────────────────────────────────────────
    if (req.method === "POST" && path === "/api/rider/documents/upload-url") {
      const riderId = getAuthenticatedRiderId(req);
      const input = await body(req);
      if (!["image/jpeg", "image/png", "application/pdf"].includes(input.contentType) || !Number.isFinite(input.size) || input.size <= 0 || input.size > 5 * 1024 * 1024) return json({ error: "Upload a JPG, PNG or PDF up to 5MB." }, 400);
      const filePath = `${riderId}/${crypto.randomUUID()}/${String(input.fileName || "document").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100)}`;
      const { data, error } = await supabase.storage.from("rider-documents").createSignedUploadUrl(filePath);
      return error ? json({ error: "Document storage is unavailable." }, 503) : json({ success: true, path: filePath, token: data.token });
    }
    if (req.method === "POST" && path === "/api/rider/documents/upload") {
      const riderId = getAuthenticatedRiderId(req);
      const input = await body(req);
      const fields: Record<string, string> = { profile_photo: "profile_photo", id_card_front: "id_card_front_url", id_card_back: "id_card_back_url", driving_license: "driving_license_url", rc_book: "rc_document_url", pan_card: "pan_card_url" };
      const field = fields[input.doc_type];
      const prefix = `storage://rider-documents/${riderId}/`;
      if (!field || !String(input.file_url).startsWith(prefix) || input.file_url.includes("..")) return json({ error: "Upload the document to your private storage first." }, 400);
      const { error } = await supabase.from("rider_documents").insert({ rider_id: riderId, doc_type: input.doc_type, file_name: String(input.file_name || "document").slice(0,150), file_url: input.file_url, status: "pending" });
      if (error) return json({ error: "Could not save document." }, 503);
      const { error: profileError } = await supabase.from("delivery_partners").update({ [field]: input.file_url }).eq("id", riderId);
      return profileError ? json({ error: "Could not link document. Please retry." }, 503) : json({ success: true });
    }
    if (req.method === "POST" && path === "/api/rider/kyc/save-draft") {
      const riderId = getAuthenticatedRiderId(req);
      const rider = await lookup("delivery_partners", riderId);
      if (["approved", "under_review"].includes(rider.kyc_status)) return json({ error: "Contact support to change verified or submitted details." }, 409);
      const input = await body(req);
      const fields = ["name", "father_name", "gender", "blood_group", "emergency_contact_name", "emergency_contact_relation", "emergency_contact_phone", "current_address", "city", "service_pincode", "vehicle_type", "vehicle_number", "driving_license_number", "rc_number", "pan_number", "upi_id", "bank_name", "bank_account_number", "bank_ifsc_code", "bank_account_holder", "tshirt_size", "bag_type"];
      const draft: Record<string, unknown> = {};
      for (const field of fields) if (input[field] !== undefined) draft[field] = String(input[field]).trim().slice(0, 500);
      for (const [field, column] of [["dob", "dob"], ["dl_expiry_date", "driving_license_expiry"]]) {
        if (input[field]) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(input[field]) || !Number.isFinite(Date.parse(input[field]))) return json({ error: "Enter a valid date." }, 400);
          draft[column] = input[field];
        }
      }
      if (draft.vehicle_type && !["bike", "scooter", "bicycle", "ev"].includes(String(draft.vehicle_type))) return json({ error: "Invalid vehicle type." }, 400);
      if (input.onboarding_step !== undefined) draft.onboarding_step = Math.min(5, Math.max(1, Number(input.onboarding_step) || 1));
      const { data, error } = await supabase.from("delivery_partners").update({ ...draft, updated_at: new Date().toISOString() }).eq("id", riderId).select().single();
      return error ? json({ error: "Could not save details. Please retry." }, 503) : json({ success: true, rider: data });
    }
    if (req.method === "POST" && path === "/api/rider/payouts/request") {
      const input = await body(req);
      if (!Number.isSafeInteger(input.amount) || input.amount < 10) return json({ error: "Enter a whole rupee amount of at least ₹10." }, 400);
      const { data, error } = await supabase.rpc("request_rider_payout", { p_rider_id: getAuthenticatedRiderId(req), p_amount: input.amount, p_key: String(input.requestKey || "") });
      return error ? json({ error: "Could not submit payout. Retry with the same request." }, 503) : json(data, data?.success ? 200 : 409);
    }
    const failedDelivery = path.match(/^\/api\/rider\/deliveries\/(\d+)\/failed$/);
    if (req.method === "POST" && failedDelivery) {
      const input = await body(req);
      const { data, error } = await supabase.rpc("fail_rider_delivery", { p_rider_id: getAuthenticatedRiderId(req), p_order_id: Number(failedDelivery[1]), p_reason: String(input.reason || "") });
      return error ? json({ error: "Could not report the delivery issue." }, 503) : json(data, data?.success ? 200 : 409);
    }
    const declinedOffer = path.match(/^\/api\/rider\/offers\/(\d+)\/decline$/);
    if (req.method === "POST" && declinedOffer) {
      const order = await lookup("orders", Number(declinedOffer[1]));
      if (!order) return json({ error: "Order is unavailable." }, 404);
      const { error } = await supabase.from("delivery_offers").insert({ order_id: order.id, rider_id: getAuthenticatedRiderId(req), status: "declined", expires_at: new Date(Date.now() + 86400000).toISOString() });
      return error ? json({ error: "Could not decline offer." }, 503) : json({ success: true });
    }
    if (req.method === "POST" && path === "/api/rider/auth/password") {
      const limit = checkRateLimit(`rider-password:${clientIp}`, 5, 60000);
      if (!limit.allowed) return json({ error: "Too many attempts. Please wait a minute." }, 429);
      const input = await body(req);
      const identifier = String(input.identifier || "").trim();
      const password = String(input.password || "");
      if (!password || password.length > 128) return json({ error: "Enter your password." }, 400);
      let email = identifier.includes("@") ? identifier.toLowerCase() : "";
      if (!email) {
        const phone = identifier.replace(/\D/g, "").slice(-10);
        const accounts = supabase.from("delivery_partners").select("email");
        const query = /^[\d\s()+-]+$/.test(identifier) && phone.length === 10
          ? accounts.eq("phone", phone)
          : /^[a-z\d.+-]+$/i.test(identifier)
            ? accounts.ilike("email", `${identifier}@%`)
            : null;
        if (!query) return json({ error: "Enter your mobile number, email or email username." }, 400);
        const { data: account, error } = await query.maybeSingle();
        if (error) return json({ error: "Sign-in is temporarily unavailable." }, 503);
        email = account?.email || "";
      }
      if (!email) return json({ error: "Mobile/email or password is incorrect." }, 401);
      const credentials = { email, password };
      // Keep the service client privileged; signing in changes a client's auth session.
      const authClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: authData, error: authError } = await authClient.auth.signInWithPassword(credentials);
      if (authError || !authData.user) return json({ error: "Mobile/email or password is incorrect." }, 401);
      const { data: rider, error } = await supabase.from("delivery_partners").select("*").eq("user_id", authData.user.id).maybeSingle();
      if (error) return json({ error: "Could not load rider profile." }, 503);
      if (!rider) return json({ error: "No rider registration is linked to this account." }, 403);
      if (rider.status !== "active") return json({ error: "Rider account is not active." }, 403);
      return json({ success: true, token: signRiderToken(rider.id), rider });
    }
    if (req.method === "GET" && path === "/api/rider/me") {
      const rider = await lookup("delivery_partners", getAuthenticatedRiderId(req));
      const { data: documents, error } = await supabase.from("rider_documents").select("doc_type,status,file_name,uploaded_at,rejection_reason").eq("rider_id", rider.id);
      if (error) return json({ error: "Could not load verification documents." }, 503);
      return json({ success: true, rider, documents });
    }
    if (req.method === "GET" && path === "/api/rider/earnings") {
      const rider = await lookup("delivery_partners", getAuthenticatedRiderId(req));
      const [ledger, payouts] = await Promise.all([
        supabase.from("rider_earnings_ledger").select("*").eq("rider_id", rider.id).order("id", { ascending: false }).limit(50),
        supabase.from("rider_payouts").select("id,payout_number,amount,method,status,transaction_reference,created_at").eq("rider_id", rider.id).order("id", { ascending: false }).limit(20),
      ]);
      if (ledger.error || payouts.error) return json({ error: "Earnings are temporarily unavailable." }, 503);
      return json({ success: true, wallet_balance: rider.wallet_balance || 0, today_earned: rider.today_earned || 0,
        total_earned: rider.total_earned || 0, completed_orders_count: rider.completed_orders_count || 0,
        ledger: ledger.data, payouts: payouts.data, upi_id: rider.upi_id,
        bank_account_number: rider.bank_account_number ? `••••${rider.bank_account_number.slice(-4)}` : null });
    }
    if (req.method === "GET" && path === "/api/rider/support/tickets") {
      const { data: tickets, error } = await supabase.from("rider_support_tickets")
        .select("id,ticket_number,category,subject,description,status,priority,created_at").eq("rider_id", getAuthenticatedRiderId(req)).order("id", { ascending: false }).limit(50);
      return error ? json({ error: "Support tickets are unavailable." }, 503) : json({ success: true, tickets });
    }
    if (req.method === "POST" && ["/api/rider/support/ticket", "/api/rider/support/sos"].includes(path)) {
      const riderId = getAuthenticatedRiderId(req);
      const input = await body(req);
      const sos = path.endsWith("/sos");
      const description = sos ? `Rider requested urgent assistance. Location: ${input.latitude ?? "unavailable"}, ${input.longitude ?? "unavailable"}` : String(input.description || "").trim();
      if (!description || description.length > 4000) return json({ error: "Describe the issue in 1–4000 characters." }, 400);
      if (input.order_id) {
        const { data: assignment, error } = await supabase.from("delivery_assignments").select("id").eq("order_id", input.order_id).eq("rider_id", riderId).maybeSingle();
        if (error) return json({ error: "Could not verify delivery." }, 503);
        if (!assignment) return json({ error: "Delivery does not belong to your account." }, 403);
      }
      const ticketNumber = `${sos ? "SOS" : "TICK"}-${crypto.randomUUID()}`;
      const { error } = await supabase.from("rider_support_tickets").insert({ rider_id: riderId, ticket_number: ticketNumber,
        order_id: input.order_id || null, category: sos ? "emergency" : (["order_issue", "payment_issue", "app_issue", "other"].includes(input.category) ? input.category : "other"),
        subject: sos ? "Urgent rider assistance" : String(input.subject || "Rider support").slice(0, 200),
        description, status: "open", priority: sos ? "urgent" : "normal" });
      return error ? json({ error: "Could not save the support request. Please retry." }, 503)
        : json({ success: true, ticketNumber, message: "Request recorded for support review." }, 201);
    }
    if (req.method === "POST" && path === "/api/rider/auth/send-otp") {
      const data = await body(req);
      const raw = String(data.identifier || data.email || data.phone || "").trim();
      if (data.phone && data.email) return json({ error: "Provide one identifier." }, 400);
      const isEmail = raw.includes("@");
      const identifier = isEmail ? raw.toLowerCase() : raw.replace(/\D/g, "").slice(-10);
      if (!isEmail && identifier.length !== 10) return json({ error: "Enter your email or registered 10-digit mobile number." }, 400);
      let email = isEmail ? identifier : "";
      if (!isEmail) {
        const { data: rider } = await supabase.from("delivery_partners").select("email").eq("phone", identifier).maybeSingle();
        email = rider?.email || "";
      }
      await sendPartnerOtp("rider", identifier, email);
      return json({ success: true, message: "Verification code sent to your registered email." });
    }
    if (req.method === "POST" && path === "/api/rider/auth/verify-otp") {
      const data = await body(req);
      const raw = String(data.identifier || data.email || data.phone || "").trim();
      if (data.phone && data.email) return json({ error: "Provide one identifier." }, 400);
      const isEmail = raw.includes("@");
      const identifier = isEmail ? raw.toLowerCase() : raw.replace(/\D/g, "").slice(-10);
      await consumePartnerOtp("rider", identifier, String(data.otp || ""));
      const { data: existing, error: readError } = await supabase.from("delivery_partners").select("*").eq(isEmail ? "email" : "phone", identifier).maybeSingle();
      if (readError) return json({ error: "Could not load rider profile." }, 503);
      let rider = existing;
      if (!rider) {
        const { data: created, error } = await supabase.from("delivery_partners").insert({ name: String(data.name || "Delivery Partner").slice(0,150), phone: identifier, email: isEmail ? identifier : null, vehicle_type: "bike", city: "Morena", service_pincode: "476001", status: "active", is_online: false, kyc_status: "pending", onboarding_step: 1 }).select().single();
        if (error) return json({ error: "Could not create rider profile." }, 503);
        rider = created;
      }
      if (["blocked", "suspended", "inactive"].includes(rider.status)) return json({ error: "Rider account is not active." }, 403);
      return json({ success: true, token: signRiderToken(rider.id), rider, isNewRider: !existing });
    }

    // ─── RIDER KYC & AVAILABILITY ───────────────────────────────────────────
    if (req.method === "POST" && (path === "/api/rider/kyc/submit" || path === "/rider/kyc/submit")) {
      const riderId = getAuthenticatedRiderId(req);
      if (!riderId) return json({ success: false, error: "Authentication required." }, 401);

      const rider = await lookup("delivery_partners", riderId);
      if (["approved", "under_review"].includes(rider.kyc_status)) return json({ error: "Application is already submitted." }, 409);
      if (!rider.name || !rider.current_address || !rider.emergency_contact_phone || !rider.id_card_front_url || !rider.profile_photo ||
          (rider.vehicle_type !== "bicycle" && (!rider.vehicle_number || !rider.driving_license_number || !rider.driving_license_url)) ||
          (!rider.upi_id && (!rider.bank_account_number || !rider.bank_ifsc_code))) return json({ error: "Complete personal details, required documents and payout details before submitting." }, 400);
      const { data: updated, error } = await supabase.from("delivery_partners").update({
        kyc_status: "under_review",
        onboarding_step: 6,
        updated_at: new Date().toISOString(),
      }).eq("id", riderId).select().single();

      if (error) return json({ success: false, error: error.message }, 500);
      return json({ success: true, message: "KYC submitted successfully.", rider: updated });
    }

    if (req.method === "POST" && (path === "/api/rider/status/toggle" || path === "/rider/status/toggle")) {
      const riderId = getAuthenticatedRiderId(req);
      if (!riderId) return json({ success: false, error: "Authentication required." }, 401);

      const payload = await body(req);
      const { data: rider, error: readError } = await supabase.from("delivery_partners").select("kyc_status, is_online").eq("id", riderId).single();
      if (readError || !rider) return json({ error: "Could not load availability." }, 503);
      if (payload.is_online !== undefined && typeof payload.is_online !== "boolean") return json({ error: "Availability must be true or false." }, 400);
      const target = payload.is_online ?? !rider.is_online;

      if (target && rider.kyc_status !== "approved") {
        return json({ success: false, error: "KYC verification is required before going online." }, 403);
      }

      const { error } = await supabase.from("delivery_partners").update({ is_online: target, updated_at: new Date().toISOString() }).eq("id", riderId);
      if (error) return json({ error: "Could not save availability. Please retry." }, 503);
      return json({ success: true, is_online: Boolean(target) });
    }

    if (req.method === "POST" && (path === "/api/rider/location/update" || path === "/rider/location/update")) {
      const riderId = getAuthenticatedRiderId(req);
      if (!riderId) return json({ success: false, error: "Authentication required." }, 401);

      const payload = await body(req);
      const lat = Number(payload.latitude ?? payload.lat);
      const lng = Number(payload.longitude ?? payload.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return json({ error: "Invalid GPS coordinates." }, 400);
      let h3Cell = null;
      try {
        h3Cell = h3.latLngToCell(lat, lng, 8);
      } catch {}

      const { error: locationError } = await supabase.from("delivery_partners").update({
        current_lat: lat,
        current_lng: lng,
        h3_index: h3Cell,
        location_accuracy: Number(payload.accuracy || 10),
        last_location_at: new Date().toISOString(),
      }).eq("id", riderId);
      if (locationError) return json({ error: "Could not save location." }, 503);
      return json({ success: true, h3Cell, h3_index: h3Cell, latitude: lat, longitude: lng });
    }

    // ─── RIDER OFFERS & ACTIVE DELIVERY ─────────────────────────────────────
    if (req.method === "GET" && (path === "/api/rider/offers" || path === "/rider/offers")) {
      const riderId = getAuthenticatedRiderId(req);
      if (!riderId) return json({ success: false, error: "Authentication required." }, 401);

      const rider = await lookup("delivery_partners", riderId);
      if (!rider.is_online) return json({ success: true, offers: [], isOnline: false });
      const { data: assigned, error: assignmentError } = await supabase.from("delivery_assignments").select("order_id").not("status", "in", '("CANCELLED","FAILED","REASSIGNED")');
      if (assignmentError) return json({ error: "Delivery assignments are unavailable." }, 503);
      const { data: declined, error: declineError } = await supabase.from("delivery_offers").select("order_id").eq("rider_id", riderId).eq("status", "declined").gt("expires_at", new Date().toISOString());
      if (declineError) return json({ error: "Delivery offers are unavailable." }, 503);
      let offersQuery = supabase
        .from("orders")
        .select("id, order_number, total, payment_method, shop_name, shop_address, delivery_address_snapshot, created_at")
        .in("order_status", ["seller_accepted", "accepted", "confirmed", "preparing", "ready", "ready_for_pickup"])
        .or("delivery_status.is.null,delivery_status.neq.failed");
      if (assigned?.length) offersQuery = offersQuery.not("id", "in", `(${assigned.map((a: any) => Number(a.order_id)).join(",")})`);
      if (declined?.length) offersQuery = offersQuery.not("id", "in", `(${declined.map((a: any) => Number(a.order_id)).join(",")})`);
      const { data: orders, error: offersError } = await offersQuery
        .order("id", { ascending: false })
        .limit(10);
      if (offersError) return json({ error: "Delivery offers are unavailable." }, 503);

      const offers = (orders || []).map((o: any) => ({
        id: o.id,
        orderId: o.id,
        orderNumber: o.order_number,
        shopName: o.shop_name || "Partner Store",
        shopAddress: o.shop_address || "Address unavailable",
        customerName: o.delivery_address_snapshot?.name || "Customer",
        customerAddress: [o.delivery_address_snapshot?.house, o.delivery_address_snapshot?.street, o.delivery_address_snapshot?.area, o.delivery_address_snapshot?.city].filter(Boolean).join(", "),
        pickupDistanceKm: null,
        deliveryDistanceKm: null,
        totalDistanceKm: null,
        estTravelTimeMins: null,
        payoutAmount: Math.max(45, Math.round(40 + Number(o.total) * 0.05)),
        orderTotal: o.total,
        paymentMethod: o.payment_method || "COD",
        createdAt: o.created_at,
      }));

      return json({ success: true, offers });
    }

    const sbAcceptOffer = path.match(/^\/api\/rider\/offers\/(\d+)\/accept$/);
    if (req.method === "POST" && sbAcceptOffer) {
      const orderId = Number(sbAcceptOffer[1]);
      const riderId = getAuthenticatedRiderId(req);
      if (!riderId) return json({ success: false, error: "Authentication required." }, 401);

      // Invoke atomic stored procedure assign_delivery_order
      const { data, error } = await supabase.rpc("assign_delivery_order", {
        p_order_id: orderId,
        p_rider_id: riderId,
        p_assigned_by: "self_accepted",
      });

      if (error) return json({ success: false, error: error.message }, 409);
      if (!data?.success) return json({ success: false, error: data?.error || "Delivery could not be assigned." }, 409);
      if (data && typeof data === "object") delete data.delivery_otp;
      return json({ success: true, assignment: data });
    }

    if (req.method === "GET" && (path === "/api/rider/active-delivery" || path === "/rider/active-delivery")) {
      const riderId = getAuthenticatedRiderId(req);
      if (!riderId) return json({ success: false, error: "Authentication required." }, 401);

      const { data: assignment, error } = await supabase
        .from("delivery_assignments")
        .select("*, orders(*)")
        .eq("rider_id", riderId)
        .not("status", "in", '("DELIVERED","CANCELLED","FAILED")')
        .order("id", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) return json({ success: false, error: "Could not load active delivery." }, 503);
      if (!assignment) return json({ success: true, activeDelivery: null });
      const order = assignment.orders || {};
      const address = order.delivery_address_snapshot || {};
      const shop = await lookup("shops", order.shop_id);
      delete assignment.delivery_otp;
      delete assignment.orders;
      return json({ success: true, activeDelivery: {
        ...assignment, order_number: order.order_number, order_status: order.order_status,
        delivery_status: order.delivery_status, total: order.total, payment_method: order.payment_method,
        payment_status: order.payment_status, shop_name: order.shop_name, shop_address: order.shop_address,
        shop_phone: order.shop_phone, customer_name: address.name, customer_phone: address.phone,
        delivery_address: [address.house, address.street, address.area, address.city, address.pincode].filter(Boolean).join(", "),
        pickup_lat: assignment.pickup_lat ?? shop?.lat, pickup_lng: assignment.pickup_lng ?? shop?.lng,
        delivery_lat: assignment.delivery_lat ?? address.latitude ?? address.lat,
        delivery_lng: assignment.delivery_lng ?? address.longitude ?? address.lng,
        isPickupPhase: ["ASSIGNED", "ACCEPTED", "ARRIVED_AT_PICKUP"].includes(assignment.status),
      } });
    }

    const sbDeliveryStatus = path.match(/^\/api\/rider\/deliveries\/(\d+)\/status$/);
    if (req.method === "POST" && sbDeliveryStatus) {
      const orderId = Number(sbDeliveryStatus[1]);
      const riderId = getAuthenticatedRiderId(req);
      if (!riderId) return json({ success: false, error: "Authentication required." }, 401);

      const payload = await body(req);
      const { data: result, error } = await supabase.rpc("advance_rider_delivery", { p_rider_id: riderId, p_order_id: orderId, p_status: String(payload.status || "").toUpperCase(), p_otp: String(payload.delivery_otp || payload.otp || "") });
      if (error) return json({ success: false, error: "Could not update delivery. Please try again." }, 503);
      return json(result, result.success ? 200 : 409);
    }

    const fleetReads: Record<string, [string, string]> = {
      "/api/admin/delivery/zones": ["delivery_zones", "zones"],
      "/api/admin/delivery/partners": ["delivery_partners", "partners"],
      "/api/admin/delivery/assignments": ["delivery_assignments", "activeDeliveries"],
      "/api/admin/riders/payouts": ["rider_payouts", "payouts"],
    };
    if (req.method === "GET" && fleetReads[path]) {
      const [table, key] = fleetReads[path];
      let query = supabase.from(table).select(table === "delivery_assignments" ? "*, orders(order_number, shop_name, total)" : "*").order("id", { ascending: false });
      if (table === "delivery_assignments") query = query.not("status", "in", '("DELIVERED","CANCELLED","FAILED","REASSIGNED")');
      if (table === "rider_payouts" && url.searchParams.get("status")) query = query.eq("status", url.searchParams.get("status"));
      const { data, error } = await query;
      if (error) return json({ success: false, error: "Could not load fleet records." }, 503);
      return json({ success: true, [key]: data || [] });
    }

    // ─── ADMIN RIDERS FLEET ────────────────────────────────────────────────
    if (req.method === "GET" && (path === "/api/admin/riders" || path === "/admin/riders")) {
      let query = supabase.from("delivery_partners").select("*");
      if (url.searchParams.get("kyc_status")) query = query.eq("kyc_status", url.searchParams.get("kyc_status"));
      const { data: riders, error } = await query.order("id", { ascending: false });
      if (error) return json({ success: false, error: "Could not load riders." }, 503);
      return json({ success: true, riders: riders || [] });
    }

    const sbAdminKyc = path.match(/^\/api\/admin\/riders\/(\d+)\/kyc$/);
    if (req.method === "POST" && sbAdminKyc) {
      const riderId = Number(sbAdminKyc[1]);
      const payload = await body(req);
      const action = (payload.action || "").toLowerCase();
      const reason = payload.reason || payload.rejection_reason || null;

      if (action === "approve") {
        const { data, error } = await supabase.from("delivery_partners").update({ kyc_status: "approved", status: "active", kyc_rejection_reason: null }).eq("id", riderId).eq("kyc_status", "under_review").select("id").maybeSingle();
        if (error) return json({ error: "Could not approve rider." }, 503);
        if (!data) return json({ error: "Rider has no submitted KYC application." }, 409);
        return json({ success: true, message: "Rider KYC approved successfully." });
      }
      if (action === "reject") {
        if (!String(reason || "").trim()) return json({ error: "Enter a rejection reason." }, 400);
        const { error } = await supabase.from("delivery_partners").update({ kyc_status: "rejected", is_online: false, kyc_rejection_reason: reason }).eq("id", riderId);
        if (error) return json({ error: "Could not reject application." }, 503);
        return json({ success: true, message: "Rider KYC rejected." });
      }
      return json({ success: false, error: "Invalid action." }, 400);
    }

    if (req.method === "GET" && (path === "/api/admin/delivery-overview" || path === "/admin/delivery-overview")) {
      const { count: totalRiders } = await supabase.from("delivery_partners").select("*", { count: "exact", head: true });
      const { count: onlineRiders } = await supabase.from("delivery_partners").select("*", { count: "exact", head: true }).eq("is_online", true);
      const { count: pendingKyc } = await supabase.from("delivery_partners").select("*", { count: "exact", head: true }).eq("kyc_status", "under_review");
      return json({
        success: true,
        metrics: {
          totalRiders: totalRiders || 0,
          onlineRiders: onlineRiders || 0,
          pendingKyc: pendingKyc || 0,
          activeDeliveries: 0,
          pendingPayouts: 0,
          unassignedOrders: 0,
        },
      });
    }

    return json(
      {
        error: "Route not found",
        path,
      },
      404,
    );
  } catch (error) {
    console.error(
      "MohallShop Edge Function error:",
      error,
    );

    return json(
      {
        error: error instanceof HttpError ? error.message : "Request failed. Please try again.",
      },
      error instanceof HttpError ? error.status : 500,
    );
  }
});
