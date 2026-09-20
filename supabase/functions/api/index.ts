import { createClient } from "npm:@supabase/supabase-js@2";
import crypto from "node:crypto";
import bcrypt from "npm:bcryptjs@2.4.3";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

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

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-User-Id, X-Session-Id, apikey",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

async function body(req: Request) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

function isUuid(value: unknown) {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(value);
}

function getUserId(req: Request, url: URL, data: any = {}) {
  const value =
    req.headers.get("x-user-id") ||
    url.searchParams.get("userId") ||
    data?.userId ||
    null;

  if (!value || value === "null" || value === "undefined") return null;

  return String(value).trim();
}

function getSessionId(req: Request, url: URL, data: any = {}) {
  return (
    req.headers.get("x-session-id") ||
    url.searchParams.get("sessionId") ||
    data?.sessionId ||
    "default-session"
  );
}

function userFilter(query: any, userId: string | null, sessionId: string) {
  if (isUuid(userId)) {
    return query.or(`user_id.eq.${userId},session_id.eq.${sessionId}`);
  }

  if (userId && !Number.isNaN(Number(userId))) {
    return query.or(
      `legacy_user_id.eq.${Number(userId)},session_id.eq.${sessionId}`,
    );
  }

  return query.eq("session_id", sessionId);
}

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `MM-${year}-${rand}`;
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

    // ---------------------------------------------------------
    // HEALTH
    // ---------------------------------------------------------

    if (req.method === "GET" && (path === "/api/health" || path === "/health")) {
      return json({
        ok: true,
        service: "mohallamart-api",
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
        return json({ success: true, authorized: true });
      } else {
        return json({ success: false, error: "Incorrect password. Please try again." }, 401);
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

      return json({ products: data || [] });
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
        const city = data.city?.trim() || "Morena";
        const state = data.state?.trim() || "Madhya Pradesh";
        const pincode = data.pincode?.trim() || "476001";
        const landmark = data.landmark?.trim() || "";
        const tag = data.tag || "Home";
        const isDefault = Boolean(data.is_default);

        if (!house || !street || !area) {
          return json(
            {
              error:
                "House, street, and area are required fields",
            },
            400,
          );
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
            street,
            area,
            city,
            state,
            pincode,
            landmark,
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

        const { error } = await supabase
          .from("addresses")
          .update({
            name: data.name,
            phone: data.phone,
            house: data.house,
            street: data.street,
            area: data.area,
            city: data.city,
            state: data.state,
            pincode: data.pincode,
            landmark: data.landmark,
            tag: data.tag,
            is_default: data.is_default,
          })
          .eq("id", addressId);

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
        const { error } = await supabase
          .from("addresses")
          .delete()
          .eq("id", addressId);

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

      const userId = getUserId(req, url, data);
      const sessionId = getSessionId(
        req,
        url,
        data,
      );

      const idempotencyKey =
        data.idempotencyKey || null;

      if (
        !Array.isArray(data.items) ||
        data.items.length === 0
      ) {
        return json(
          {
            error:
              "Order must have at least one product",
          },
          400,
        );
      }

      // Prevent duplicate order
      if (idempotencyKey) {
        const { data: existing } =
          await supabase
            .from("orders")
            .select(`
              *,
              items:order_items(*)
            `)
            .eq(
              "idempotency_key",
              idempotencyKey,
            )
            .maybeSingle();

        if (existing) {
          return json({
            order: {
              ...existing,
              deliveryAddress:
                existing.delivery_address_snapshot ||
                {},
            },
            orderId: existing.id,
            orderNumber:
              existing.order_number,
            replayed: true,
          });
        }
      }

      const orderNumber =
        generateOrderNumber();

      const shopName =
        data.shopName ||
        data.items[0]?.shop ||
        "Mohalla Kirana";

      const shopAddress =
        data.shopAddress ||
        "Civil Lines, Morena, MP";

      const shopPhone =
        data.shopPhone ||
        "+91 98260 12345";

      const shopImage =
        data.shopImage ||
        "/images/1604719312566-8912e9227c6a.jpg";

      const itemsTotal =
        data.itemsTotal !== undefined
          ? Number(data.itemsTotal)
          : data.items.reduce(
              (sum: number, item: any) =>
                sum +
                Number(item.price || 0) *
                  Number(
                    item.qty ||
                      item.quantity ||
                      1,
                  ),
              0,
            );

      const deliveryFee =
        Number(data.deliveryFee) ||
        (itemsTotal >= 199 ? 0 : 40);

      const packagingFee =
        Number(data.packagingFee) || 0;

      const platformFee =
        Number(data.platformFee) || 6;

      const discount =
        Number(data.discount) || 0;

      const taxes =
        Number(data.taxes) || 0;

      const total =
        data.total !== undefined
          ? Number(data.total)
          : itemsTotal +
            deliveryFee +
            packagingFee +
            platformFee -
            discount +
            taxes;

      const requestedMethod = String(data.paymentMethod || "cod").toLowerCase();
      if (requestedMethod !== "cod") {
        return new Response(
          JSON.stringify({
            error: "Online payment methods are temporarily unavailable pending Razorpay gateway integration. Please place your order using Cash on Delivery (COD).",
            code: "PAYMENT_METHOD_UNAVAILABLE",
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const paymentMethod = "cod";
      const paymentStatus = "pending";

      const deliveryAddress =
        data.deliveryAddress || {
          name: "Customer",
          phone: "",
          house: "Main Road",
          street: "Civil Lines",
          area: "Morena",
          city: "Morena",
          state: "Madhya Pradesh",
          pincode: "476001",
        };

      const deliveryOption =
        data.deliveryOption || "instant";

      const scheduledSlot =
        data.scheduledSlot || "";

      const estimatedDelivery =
        data.estimatedDelivery ||
        (
          deliveryOption === "pickup"
            ? `Self Pickup from ${shopName}`
            : "10–15 mins"
        );

      // Create order
      const { data: order, error: orderError } =
        await supabase
          .from("orders")
          .insert({
            order_number: orderNumber,
            user_id: isUuid(userId)
              ? userId
              : null,
            legacy_user_id:
              !isUuid(userId) &&
              userId &&
              Number(userId)
                ? Number(userId)
                : null,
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
            payment_method:
              paymentMethod,
            payment_status:
              paymentStatus,
            order_status: "placed",
            delivery_status: "pending",
            delivery_address_snapshot:
              deliveryAddress,
            idempotency_key:
              idempotencyKey,
            estimated_delivery:
              estimatedDelivery,
            delivery_option:
              deliveryOption,
            scheduled_slot:
              scheduledSlot,
          })
          .select()
          .single();

      if (orderError || !order) {
        console.error(
          "Order creation:",
          orderError,
        );

        return json(
          {
            error:
              orderError?.message ||
              "Unable to create order",
          },
          500,
        );
      }

      const orderId = order.id;

      // Order items
      const itemsToInsert =
        data.items.map((item: any) => {
          const qty = Number(
            item.qty ||
              item.quantity ||
              1,
          );

          const price =
            Number(item.price) || 0;

          return {
            order_id: orderId,
            order_number:
              orderNumber,
            product_id:
              Number(
                item.productId ||
                  item.id,
              ) || null,
            product_name:
              item.product_name ||
              item.name ||
              "Product",
            price,
            mrp:
              Number(item.mrp) ||
              Math.round(
                price * 1.15,
              ),
            quantity: qty,
            total: price * qty,
            shop_name:
              item.shop ||
              shopName,
            img:
              item.img || "",
            emoji:
              item.emoji ||
              "🛍️",
          };
        });

      const { error: itemError } =
        await supabase
          .from("order_items")
          .insert(itemsToInsert);

      if (itemError) {
        console.error(
          "Order items:",
          itemError,
        );
      }

      // Payment
      await supabase
        .from("payments")
        .insert({
          order_id: orderId,
          order_number:
            orderNumber,
          payment_method:
            paymentMethod,
          amount: total,
          status: paymentStatus,
          transaction_id:
            paymentMethod === "cod"
              ? null
              : `TXN-${Date.now()}-${Math.floor(
                  Math.random() * 10000,
                )}`,
        });

      // Delivery
      await supabase
        .from("deliveries")
        .insert({
          order_id: orderId,
          order_number:
            orderNumber,
          status: "pending",
          shop_lat: 26.4952,
          shop_lng: 77.9935,
          customer_lat: 26.4990,
          customer_lng: 77.9985,
          estimated_time:
            "10–15 mins",
        });

      // Tracking
      await supabase
        .from("order_tracking")
        .insert({
          order_id: orderId,
          order_number:
            orderNumber,
          status: "placed",
          title: "Order Placed",
          description:
            "Your order has been placed and received by the store",
        });

      // Clear cart
      let deleteCart =
        supabase
          .from("cart_items")
          .delete();

      deleteCart = userFilter(
        deleteCart,
        userId,
        sessionId,
      );

      await deleteCart;

      return json(
        {
          order: {
            ...order,
            items:
              itemsToInsert,
            deliveryAddress,
          },
          orderId,
          orderNumber,
          status: "placed",
          total,
        },
        201,
      );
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

        rider:
          delivery?.rider_name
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
            : null,

        estimatedDelivery:
          order.estimated_delivery ||
          "10–15 mins",

        timeline:
          order.tracking ||
          [],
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
      "MohallaMart Edge Function error:",
      error,
    );

    return json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Internal server error",
      },
      500,
    );
  }
});