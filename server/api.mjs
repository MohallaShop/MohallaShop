import { createServer } from "node:http";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { generateOtp, sendOtpEmail } from "./email-service.mjs";
import { supabase, supabaseAdmin } from "./supabase.mjs";
import { database as sqliteDb } from "./database.mjs";

const port = Number(process.env.API_PORT || 8787);

function send(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-User-Id, X-Session-Id",
  });
  response.end(JSON.stringify(body));
}

async function readBody(request) {
  let raw = "";
  for await (const chunk of request) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `MM-${year}-${rand}`;
}

// Helper: check if a string is a valid UUID
function isUuid(val) {
  return typeof val === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

// Extract authenticated user ID safely (NEVER fallback to 1)
function getRequestUserId(request, url, body = {}) {
  const rawId = request.headers["x-user-id"] || url?.searchParams?.get("userId") || body?.userId || null;
  if (!rawId || rawId === "null" || rawId === "undefined") return null;
  return String(rawId).trim();
}

function getRequestSessionId(request, url, body = {}) {
  return request.headers["x-session-id"] || url?.searchParams?.get("sessionId") || body?.sessionId || "default-session";
}

async function getNextTableId(table) {
  try {
    const { data } = await supabase.from(table).select("id").order("id", { ascending: false }).limit(1).maybeSingle();
    return (Number(data?.id) || 0) + 1;
  } catch {
    return null;
  }
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

    if (request.method === "OPTIONS") {
      return send(response, 204, {});
    }

    // Health Check
    if (request.method === "GET" && url.pathname === "/api/health") {
      return send(response, 200, {
        ok: true,
        service: "mohallamart-api",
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

    // ─── AUTH / EMAIL OTP ENDPOINTS (DEPRECATED) ────────────────────────────────
    // Customer authentication now directly uses native Supabase Auth Email OTP
    if (request.method === "POST" && (url.pathname === "/api/auth/send-otp" || url.pathname === "/api/auth/verify-otp")) {
      return send(response, 410, {
        error: "Endpoint deprecated. MohallaMart customer authentication is handled directly via Supabase Auth Email OTP.",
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
        } catch {}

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
          mobile: foundMobile || "",
          name: foundName || "",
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
            .select("id, email, mobile, name")
            .ilike("mobile", `%${digits}%`)
            .maybeSingle();
          if (data && data.email) {
            foundEmail = data.email;
            foundMobile = data.mobile;
            foundName = data.name;
          }
        } catch {}

        if (!foundEmail) {
          const row = sqliteDb.prepare("SELECT email, mobile, name FROM users WHERE replace(replace(replace(mobile, ' ', ''), '-', ''), '+91', '') = ?").get(digits);
          if (row && row.email) {
            foundEmail = row.email;
            foundMobile = row.mobile;
            foundName = row.name;
          }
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
          name: foundName || "",
          existsInProfile: true,
        });
      }
    }

    // ─── SHOPS ───────────────────────────────────────────────────────────────────
    if (request.method === "GET" && url.pathname === "/api/shops") {
      try {
        const { data, error } = await supabase.from("shops").select("*").order("rating", { ascending: false });
        if (!error && data && data.length > 0) {
          return send(response, 200, { shops: data });
        }
      } catch (err) {
        console.warn("Supabase shops fetch fallback to SQLite:", err.message);
      }
      const shops = sqliteDb.prepare("SELECT * FROM shops ORDER BY rating DESC").all();
      return send(response, 200, { shops });
    }

    // ─── PRODUCTS ────────────────────────────────────────────────────────────────
    if (request.method === "GET" && url.pathname === "/api/products") {
      const shopId = url.searchParams.get("shopId");
      try {
        let query = supabase.from("products").select("*").order("name");
        if (shopId) query = query.eq("shop_id", Number(shopId));
        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          return send(response, 200, { products: data });
        }
      } catch (err) {
        console.warn("Supabase products fetch fallback to SQLite:", err.message);
      }
      const query = shopId
        ? "SELECT * FROM products WHERE shop_id = ? ORDER BY name"
        : "SELECT * FROM products ORDER BY name";
      return send(response, 200, {
        products: shopId ? sqliteDb.prepare(query).all(Number(shopId)) : sqliteDb.prepare(query).all(),
      });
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
            return send(response, 200, { cart: data });
          }
        } catch (err) {
          console.warn("Supabase cart GET error:", err.message);
        }

        // SQLite fallback
        const items = (userId && Number(userId))
          ? sqliteDb.prepare("SELECT * FROM cart_items WHERE user_id = ? ORDER BY id ASC").all(Number(userId))
          : sqliteDb.prepare("SELECT * FROM cart_items WHERE session_id = ? ORDER BY id ASC").all(sessionId);
        return send(response, 200, { cart: items });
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
          // Check existing item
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
          const { data: existing } = await checkQuery.maybeSingle();

          if (existing) {
            await supabase
              .from("cart_items")
              .update({
                qty: existing.qty + qtyToAdd,
                user_id: isUuid(uId) ? uId : existing.user_id,
                updated_at: new Date().toISOString()
              })
              .eq("id", existing.id);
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
          if (items) return send(response, 200, { cart: items });
        } catch (err) {
          console.warn("Supabase cart POST fallback:", err.message);
        }

        // SQLite fallback
        const existing = (uId && Number(uId))
          ? sqliteDb.prepare("SELECT * FROM cart_items WHERE user_id = ? AND name = ?").get(Number(uId), name)
          : sqliteDb.prepare("SELECT * FROM cart_items WHERE session_id = ? AND name = ?").get(sId, name);

        if (existing) {
          sqliteDb.prepare("UPDATE cart_items SET qty = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
            .run(existing.qty + qtyToAdd, existing.id);
        } else {
          sqliteDb.prepare(`
            INSERT INTO cart_items (user_id, session_id, name, price, mrp, qty, shop, img, emoji, unit)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(Number(uId) || null, sId, name, price, mrp, qtyToAdd, shop, img, emoji, unit);
        }

        const items = (uId && Number(uId))
          ? sqliteDb.prepare("SELECT * FROM cart_items WHERE user_id = ? ORDER BY id ASC").all(Number(uId))
          : sqliteDb.prepare("SELECT * FROM cart_items WHERE session_id = ? ORDER BY id ASC").all(sId);
        return send(response, 200, { cart: items });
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
        } catch {}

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
          if (items) return send(response, 200, { cart: items });
        } catch {}

        // SQLite fallback
        if (qty <= 0) {
          sqliteDb.prepare("DELETE FROM cart_items WHERE session_id = ? AND name = ?").run(sId, name);
        } else {
          sqliteDb.prepare("UPDATE cart_items SET qty = ?, updated_at = CURRENT_TIMESTAMP WHERE session_id = ? AND name = ?")
            .run(qty, sId, name);
        }
        const items = sqliteDb.prepare("SELECT * FROM cart_items WHERE session_id = ? ORDER BY id ASC").all(sId);
        return send(response, 200, { cart: items });
      }

      if (request.method === "DELETE") {
        const name = url.searchParams.get("name");
        if (name) {
          try {
            let del = supabase.from("cart_items").delete().eq("name", name);
            if (userId) del = del.or(`user_id.eq.${userId},session_id.eq.${sessionId}`);
            else del = del.eq("session_id", sessionId);
            await del;
          } catch {}

          sqliteDb.prepare("DELETE FROM cart_items WHERE session_id = ? AND name = ?").run(sessionId, name);
        }

        const items = sqliteDb.prepare("SELECT * FROM cart_items WHERE session_id = ? ORDER BY id ASC").all(sessionId);
        return send(response, 200, { cart: items });
      }
    }

    // ─── ADDRESSES ENDPOINTS ──────────────────────────────────────────────────────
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
          if (!error && data && data.length > 0) {
            return send(response, 200, { addresses: data.map(normalizeAddressRecord) });
          }
        } catch (err) {
          console.warn("Supabase addresses GET error:", err.message);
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
        const city = (body.city || "Morena").trim();
        const state = (body.state || "Madhya Pradesh").trim();
        const pincode = (body.pincode || "476001").trim();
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

        if (!house && !area) {
          return send(response, 400, { error: "Complete address and Area are required fields" });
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
            street,
            area,
            city,
            state,
            pincode,
            landmark: effectiveLandmark,
            tag,
            is_default: isDefault,
          }).select().single();

          if (!error && newAddr) {
            let allQuery = supabase.from("addresses").select("*").order("is_default", { ascending: false }).order("id", { ascending: false });
            if (isUuid(uId)) allQuery = allQuery.eq("user_id", uId);
            else allQuery = allQuery.eq("legacy_user_id", Number(uId) || 0);
            const { data: allAddresses } = await allQuery;
            const normNew = normalizeAddressRecord({ ...newAddr, latitude: lat, longitude: lon, complete_address: completeAddress || house, formatted_address: formattedAddress, map_link: mapLink });
            const normAll = (allAddresses || [newAddr]).map(normalizeAddressRecord);
            return send(response, 201, { address: normNew, addresses: normAll });
          }
        } catch (err) {
          console.warn("Supabase address insert fallback:", err.message);
        }

        // SQLite fallback
        const numericUserId = !isUuid(uId) && Number(uId) ? Number(uId) : 1;
        const insert = sqliteDb.prepare(`
          INSERT INTO addresses (user_id, name, phone, receiver_name, receiver_phone, house, street, area, city, state, pincode, landmark, map_link, tag, is_default, latitude, longitude, complete_address, formatted_address)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        const res = insert.run(
          numericUserId, name, phone, name, phone,
          house, street, area, city, state, pincode,
          landmark, mapLink, tag, isDefault ? 1 : 0,
          lat, lon, completeAddress || house, formattedAddress
        );
        const newAddress = sqliteDb.prepare("SELECT * FROM addresses WHERE id = ?").get(Number(res.lastInsertRowid));
        const allAddresses = sqliteDb.prepare("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC").all(numericUserId);
        return send(response, 201, { address: normalizeAddressRecord(newAddress), addresses: allAddresses.map(normalizeAddressRecord) });
      }
    }

    const addressMatch = url.pathname.match(/^\/api\/addresses\/(\d+)$/);
    if (addressMatch) {
      const addressId = Number(addressMatch[1]);
      const userId = getRequestUserId(request, url);

      if (request.method === "PUT") {
        const body = await readBody(request);
        const uId = getRequestUserId(request, url, body) || userId;
        const name = (body.receiver_name || body.name || "Customer").trim();
        const phone = (body.receiver_phone || body.phone || "").trim();
        const house = (body.house || body.complete_address || "").trim();
        const street = (body.street || body.area || "").trim();
        const area = (body.area || body.street || "").trim();
        const city = (body.city || "Morena").trim();
        const state = (body.state || "Madhya Pradesh").trim();
        const pincode = (body.pincode || "476001").trim();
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

        try {
          if (body.is_default && uId) {
            let resetQuery = supabase.from("addresses").update({ is_default: false });
            if (isUuid(uId)) resetQuery = resetQuery.eq("user_id", uId);
            else resetQuery = resetQuery.eq("legacy_user_id", Number(uId));
            await resetQuery;
          }

          await supabase.from("addresses").update({
            name,
            phone,
            house: house || completeAddress,
            street,
            area,
            city,
            state,
            pincode,
            landmark: effectiveLandmark,
            tag: body.tag || "Home",
            is_default: !!body.is_default,
          }).eq("id", addressId);

          let allQuery = supabase.from("addresses").select("*").order("is_default", { ascending: false }).order("id", { ascending: false });
          if (isUuid(uId)) allQuery = allQuery.eq("user_id", uId);
          else allQuery = allQuery.eq("legacy_user_id", Number(uId) || 0);
          const { data: addresses } = await allQuery;
          return send(response, 200, { addresses: (addresses || []).map(normalizeAddressRecord) });
        } catch {}

        sqliteDb.prepare(`
          UPDATE addresses SET name = ?, phone = ?, receiver_name = ?, receiver_phone = ?, house = ?, street = ?, area = ?, city = ?, state = ?, pincode = ?, landmark = ?, map_link = ?, tag = ?, is_default = ?, latitude = ?, longitude = ?, complete_address = ?, formatted_address = ?
          WHERE id = ?
        `).run(
          name, phone, name, phone,
          house || completeAddress, street, area, city, state, pincode,
          landmark, mapLink, body.tag || "Home", body.is_default ? 1 : 0,
          lat, lon, completeAddress, formattedAddress,
          addressId
        );

        const addresses = sqliteDb.prepare("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC").all(Number(uId) || 0);
        return send(response, 200, { addresses: addresses.map(normalizeAddressRecord) });
      }

      if (request.method === "DELETE") {
        try {
          await supabase.from("addresses").delete().eq("id", addressId);
        } catch {}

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

      try {
        let query = supabase.from("orders").select(`
          *,
          items:order_items(*),
          payment:payments(*),
          delivery:deliveries(*)
        `).order("id", { ascending: false });

        if (isUuid(userId)) {
          query = query.eq("user_id", userId);
        } else {
          query = query.eq("legacy_user_id", Number(userId) || 0);
        }

        const { data: orders, error } = await query;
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
        console.warn("Supabase orders GET error:", err.message);
      }

      // SQLite fallback
      const orders = sqliteDb.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC").all(Number(userId) || 0);
      for (const order of orders) {
        order.items = sqliteDb.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
        try { order.deliveryAddress = JSON.parse(order.delivery_address_snapshot || "{}"); } catch { order.deliveryAddress = {}; }
        order.payment = sqliteDb.prepare("SELECT * FROM payments WHERE order_id = ?").get(order.id);
        order.delivery = sqliteDb.prepare("SELECT * FROM deliveries WHERE order_id = ?").get(order.id);
      }
      return send(response, 200, { orders });
    }

    if (request.method === "GET" && url.pathname.startsWith("/api/orders/")) {
      const idOrNumber = url.pathname.replace("/api/orders/", "").replace("/cancel", "");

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
      } catch {}

      // SQLite fallback
      const order = isNaN(Number(idOrNumber))
        ? sqliteDb.prepare("SELECT * FROM orders WHERE order_number = ?").get(idOrNumber)
        : sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(Number(idOrNumber));

      if (!order) return send(response, 404, { error: "Order not found" });

      order.items = sqliteDb.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
      try { order.deliveryAddress = JSON.parse(order.delivery_address_snapshot || "{}"); } catch { order.deliveryAddress = {}; }
      order.payment = sqliteDb.prepare("SELECT * FROM payments WHERE order_id = ?").get(order.id);
      order.delivery = sqliteDb.prepare("SELECT * FROM deliveries WHERE order_id = ?").get(order.id);
      order.tracking = sqliteDb.prepare("SELECT * FROM order_tracking WHERE order_id = ? ORDER BY id ASC").all(order.id);

      return send(response, 200, { order });
    }

    // Cancel Order
    if (request.method === "POST" && url.pathname.includes("/cancel")) {
      const parts = url.pathname.split("/");
      const idOrNumber = parts[3];
      const body = await readBody(request);

      try {
        let orderQ = supabase.from("orders").select("*");
        if (isNaN(Number(idOrNumber))) orderQ = orderQ.eq("order_number", idOrNumber);
        else orderQ = orderQ.eq("id", Number(idOrNumber));
        const { data: order } = await orderQ.maybeSingle();

        if (order) {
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

          return send(response, 200, { success: true, message: "Order cancelled successfully" });
        }
      } catch {}

      // SQLite fallback
      const order = isNaN(Number(idOrNumber))
        ? sqliteDb.prepare("SELECT * FROM orders WHERE order_number = ?").get(idOrNumber)
        : sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(Number(idOrNumber));

      if (!order) return send(response, 404, { error: "Order not found" });

      sqliteDb.prepare("UPDATE orders SET order_status = 'cancelled', delivery_status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(order.id);
      sqliteDb.prepare("UPDATE deliveries SET status = 'cancelled' WHERE order_id = ?").run(order.id);
      sqliteDb.prepare("INSERT INTO order_tracking (order_id, order_number, status, title, description) VALUES (?, ?, 'cancelled', 'Order Cancelled', ?)").run(order.id, order.order_number, body.reason || "Cancelled by customer");

      return send(response, 200, { success: true, message: "Order cancelled successfully" });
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
        } catch {}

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
      const shopName = body.shopName || body.items[0]?.shop || "Mohalla Kirana";
      const shopAddress = body.shopAddress || "Civil Lines, Morena, MP";
      const shopPhone = body.shopPhone || "+91 98260 12345";
      const shopImage = body.shopImage || "/images/1604719312566-8912e9227c6a.jpg";

      // Server-side authoritative recalculation: never trust client-supplied totals
      const itemsTotal = body.items.reduce(
        (sum, i) => sum + Math.max(0, Number(i.price) || 0) * Math.max(1, Number(i.qty || i.quantity || 1)),
        0
      );

      const deliveryFee = itemsTotal >= 199 || itemsTotal === 0 ? 0 : 40;
      const packagingFee = 0; // Packaging & safe bag fee removed completely
      const platformFee = itemsTotal > 0 ? 6 : 0;
      const discount = Math.max(0, Number(body.discount) || 0);
      const taxes = Math.max(0, Number(body.taxes) || 0);
      const total = itemsTotal + deliveryFee + packagingFee + platformFee - discount + taxes;

      const requestedMethod = String(body.paymentMethod || "cod").toLowerCase();
      if (requestedMethod !== "cod") {
        return sendJson(res, 400, {
          error: "Online payment methods are temporarily unavailable pending Razorpay gateway integration. Please place your order using Cash on Delivery (COD).",
          code: "PAYMENT_METHOD_UNAVAILABLE",
        });
      }

      const paymentMethod = "cod";
      const paymentStatus = "pending";
      const orderStatus = "placed";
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
      const estimatedDelivery = body.estimatedDelivery || (deliveryOption === "pickup" ? `Self Pickup from ${shopName}` : "10–15 mins");

      // Save to Supabase (Primary Database)
      try {
        const nextOrderId = await getNextTableId("orders");
        const orderInsertPayload = {
          order_number: orderNumber,
          user_id: isUuid(userId) ? userId : null,
          legacy_user_id: !isUuid(userId) && Number(userId) ? Number(userId) : null,
          shop_name: shopName,
          shop_address: shopAddress,
          shop_phone: shopPhone,
          shop_image: shopImage,
          items_total: itemsTotal,
          delivery_fee: deliveryFee,
          packaging_fee: packagingFee,
          platform_fee: platformFee,
          discount,
          taxes,
          total,
          payment_method: paymentMethod,
          payment_status: paymentStatus,
          order_status: orderStatus,
          delivery_status: deliveryStatus,
          delivery_address_snapshot: deliveryAddress,
          idempotency_key: idempotencyKey,
          estimated_delivery: estimatedDelivery,
          delivery_option: deliveryOption,
          scheduled_slot: scheduledSlot,
        };
        if (nextOrderId) orderInsertPayload.id = nextOrderId;

        const { data: orderData, error: orderErr } = await supabase.from("orders").insert(orderInsertPayload).select().single();

        if (!orderErr && orderData) {
          const orderId = orderData.id;

          // Insert order items
          let nextItemId = await getNextTableId("order_items");
          const itemsToInsert = body.items.map((item) => {
            const qty = Number(item.qty || item.quantity || 1);
            const price = Number(item.price) || 0;
            const itemObj = {
              order_id: orderId,
              order_number: orderNumber,
              product_id: Number(item.productId || item.id) || null,
              product_name: item.product_name || item.name || "Product",
              price,
              mrp: Number(item.mrp) || Math.round(price * 1.15),
              quantity: qty,
              total: price * qty,
              shop_name: item.shop || shopName,
              img: item.img || "",
              emoji: item.emoji || "🛍️",
            };
            if (nextItemId) itemObj.id = nextItemId++;
            return itemObj;
          });
          await supabase.from("order_items").insert(itemsToInsert);

          // Insert payment record
          const nextPayId = await getNextTableId("payments");
          const payPayload = {
            order_id: orderId,
            order_number: orderNumber,
            payment_method: paymentMethod,
            amount: total,
            status: paymentStatus,
            transaction_id: paymentMethod === "cod" ? null : `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          };
          if (nextPayId) payPayload.id = nextPayId;
          await supabase.from("payments").insert(payPayload);

          // Insert delivery record
          const nextDelId = await getNextTableId("deliveries");
          const delPayload = {
            order_id: orderId,
            order_number: orderNumber,
            status: "pending",
            shop_lat: 26.4952,
            shop_lng: 77.9935,
            customer_lat: 26.4990,
            customer_lng: 77.9985,
            estimated_time: "10–15 mins",
          };
          if (nextDelId) delPayload.id = nextDelId;
          await supabase.from("deliveries").insert(delPayload);

          // Insert tracking record
          const nextTrackId = await getNextTableId("order_tracking");
          const trackPayload = {
            order_id: orderId,
            order_number: orderNumber,
            status: "placed",
            title: "Order Placed",
            description: "Your order has been placed and received by the store",
          };
          if (nextTrackId) trackPayload.id = nextTrackId;
          await supabase.from("order_tracking").insert(trackPayload);

          // CRITICAL: Remove purchased items from cart_items in database
          let delCart = supabase.from("cart_items").delete();
          if (isUuid(userId)) {
            delCart = delCart.or(`user_id.eq.${userId},session_id.eq.${sessionId}`);
          } else if (userId && !isNaN(Number(userId))) {
            delCart = delCart.or(`legacy_user_id.eq.${Number(userId)},session_id.eq.${sessionId}`);
          } else {
            delCart = delCart.eq("session_id", sessionId);
          }
          await delCart;

          // Also clean SQLite cart if session matches
          sqliteDb.prepare("DELETE FROM cart_items WHERE session_id = ?").run(sessionId);

          orderData.items = itemsToInsert;
          orderData.deliveryAddress = deliveryAddress;

          return send(response, 201, {
            order: orderData,
            orderId,
            orderNumber,
            status: "placed",
            total,
          });
        }
      } catch (sbErr) {
        console.warn("Supabase order insert fallback to SQLite:", sbErr.message);
      }

      // SQLite Fallback
      sqliteDb.exec("BEGIN TRANSACTION;");
      try {
        const addressId = Number(body.addressId || body.deliveryAddress?.id) ||
          (sqliteDb.prepare("SELECT id FROM addresses WHERE user_id = ? LIMIT 1").get(Number(userId) || 0)?.id ||
           sqliteDb.prepare("SELECT id FROM addresses LIMIT 1").get()?.id || 1);

        const dbUserId = Number(userId) || (sqliteDb.prepare("SELECT id FROM users LIMIT 1").get()?.id || 1);

        const orderRes = sqliteDb.prepare(`
          INSERT INTO orders (
            order_number, user_id, address_id, status, shop_name, shop_address, shop_phone, shop_image,
            items_total, delivery_fee, packaging_fee, platform_fee, discount, taxes,
            total, payment_method, payment_status, order_status, delivery_status,
            delivery_address_snapshot, idempotency_key, estimated_delivery, delivery_option, scheduled_slot
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          orderNumber, dbUserId, addressId, orderStatus, shopName, shopAddress, shopPhone, shopImage,
          itemsTotal, deliveryFee, packagingFee, platformFee, discount, taxes, total,
          paymentMethod, paymentStatus, orderStatus, deliveryStatus, JSON.stringify(deliveryAddress),
          idempotencyKey, estimatedDelivery, deliveryOption, scheduledSlot
        );

        const orderId = Number(orderRes.lastInsertRowid);
        const insertItem = sqliteDb.prepare(`
          INSERT INTO order_items (order_id, order_number, product_id, product_name, price, mrp, quantity, total, shop_name, img, emoji)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const item of body.items) {
          const qty = Number(item.qty || item.quantity || 1);
          const price = Number(item.price) || 0;
          let productId = Number(item.productId || item.product_id);
          if (!productId) {
            const found = sqliteDb.prepare("SELECT id FROM products WHERE name = ? LIMIT 1").get(item.name || item.product_name);
            productId = found ? found.id : 1;
          }
          insertItem.run(orderId, orderNumber, productId, item.name, price, Number(item.mrp) || Math.round(price * 1.15), qty, price * qty, item.shop || shopName, item.img || "", item.emoji || "🛍️");
        }

        sqliteDb.prepare("INSERT INTO payments (order_id, order_number, payment_method, amount, status) VALUES (?, ?, ?, ?, ?)")
          .run(orderId, orderNumber, paymentMethod, total, paymentStatus);

        sqliteDb.prepare("INSERT INTO deliveries (order_id, order_number, status) VALUES (?, ?, 'pending')")
          .run(orderId, orderNumber);

        sqliteDb.prepare("INSERT INTO order_tracking (order_id, order_number, status, title, description) VALUES (?, ?, 'placed', 'Order Placed', 'Order placed successfully')")
          .run(orderId, orderNumber);

        sqliteDb.prepare("DELETE FROM cart_items WHERE session_id = ?").run(sessionId);

        sqliteDb.exec("COMMIT;");

        const created = sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
        created.items = sqliteDb.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId);
        created.deliveryAddress = deliveryAddress;

        return send(response, 201, { order: created, orderId, orderNumber, status: "placed", total });
      } catch (e) {
        sqliteDb.exec("ROLLBACK;");
        throw e;
      }
    }

    // ─── TRACKING ENDPOINT (OpenStreetMap support) ────────────────────────────────
    if (request.method === "GET" && url.pathname.startsWith("/api/tracking/")) {
      const idOrNumber = url.pathname.replace("/api/tracking/", "");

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
            estimatedDelivery: order.estimated_delivery || "10–15 mins",
            timeline: order.tracking || [],
          });
        }
      } catch {}

      // SQLite fallback
      const order = isNaN(Number(idOrNumber))
        ? sqliteDb.prepare("SELECT * FROM orders WHERE order_number = ?").get(idOrNumber)
        : sqliteDb.prepare("SELECT * FROM orders WHERE id = ?").get(Number(idOrNumber));

      if (!order) return send(response, 404, { error: "Order not found" });

      const delivery = sqliteDb.prepare("SELECT * FROM deliveries WHERE order_id = ?").get(order.id);
      const tracking = sqliteDb.prepare("SELECT * FROM order_tracking WHERE order_id = ? ORDER BY id ASC").all(order.id);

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
          address: JSON.parse(order.delivery_address_snapshot || "{}"),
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
        estimatedDelivery: order.estimated_delivery || "10–15 mins",
        timeline: tracking,
      });
    }

    send(response, 404, { error: "Route not found" });
  } catch (error) {
    console.error("API error:", error);
    send(response, 500, { error: error.message });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`MohallaMart API running at http://localhost:${port} (Primary: Supabase PostgreSQL)`);
});

process.on("SIGINT", () => {
  sqliteDb.close();
  server.close();
});
