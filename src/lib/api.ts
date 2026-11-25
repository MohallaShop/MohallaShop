import { apiFetch as fetch } from "./http";
import type { Address, CartItem, OrderRecord } from "../types";
import { supabase } from "./supabase";

export type DeliveryServiceabilityInput = {
  latitude: number;
  longitude: number;
  area: string;
  street?: string;
  locality?: string;
  subLocality?: string;
  district?: string;
  city: string;
  state: string;
  pincode: string;
  fullAddress?: string;
};

export type DeliveryServiceabilityResult = {
  serviceable: boolean;
  message: string;
  area?: string;
  estimatedTime?: string;
  deliveryFee?: number;
  minimumOrder?: number;
};

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL || "/api");

function getSessionId(): string {
  try {
    let sid = localStorage.getItem("MohallShop.session_id");
    if (!sid || !/^[a-zA-Z0-9-]{32,80}$/.test(sid)) {
      sid = crypto.randomUUID();
      localStorage.setItem("MohallShop.session_id", sid);
    }
    return sid;
  } catch {
    return crypto.randomUUID();
  }
}

async function getAuthHeaders(userId?: string | number | null): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const sid = getSessionId();
  headers["X-Session-Id"] = sid;

  if (userId && String(userId).trim()) {
    headers["X-User-Id"] = String(userId).trim();
  }

  try {
    const { data } = await supabase.auth.getSession();
    if (data?.session?.access_token) {
      headers["Authorization"] = `Bearer ${data.session.access_token}`;
    }
  } catch {}

  return headers;
}

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

import { mergeCartItems } from "./cartUtils";

// ─── CART API ──────────────────────────────────────────────────────────────────
export async function apiFetchCart(userId?: string | number | null): Promise<CartItem[]> {
  try {
    const sid = getSessionId();
    const headers = await getAuthHeaders(userId);
    const uParam = userId ? `&userId=${encodeURIComponent(String(userId))}` : "";
    const res = await fetchWithTimeout(`${API_BASE}/cart?sessionId=${sid}${uParam}`, { headers });
    if (!res.ok) throw new Error("Failed to fetch cart");
    const data = await res.json();
    const rawItems: CartItem[] = (data.cart || []).map((item: any) => ({
      name: item.name,
      price: Number(item.price) || 0,
      qty: Math.max(1, Number(item.qty) || 1),
      shop: item.shop || "Mohalla Store",
      emoji: item.emoji || "🛍️",
      img: item.img || "",
      mrp: item.mrp ? Number(item.mrp) : Math.round((Number(item.price) || 0) * 1.15),
      unit: item.unit || item.weight || undefined,
      weight: item.weight || item.unit || undefined,
    }));
    return mergeCartItems(rawItems);
  } catch (err) {
    console.warn("apiFetchCart offline or error:", err);
    try {
      const stored = localStorage.getItem("MohallShop.cart");
      return stored ? mergeCartItems(JSON.parse(stored)) : [];
    } catch {
      return [];
    }
  }
}

export async function apiAddToCart(
  item: Omit<CartItem, "qty">,
  userId?: string | number | null,
  qty = 1
): Promise<CartItem[]> {
  try {
    const sid = getSessionId();
    const headers = await getAuthHeaders(userId);
    const res = await fetchWithTimeout(`${API_BASE}/cart`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        userId: userId || undefined,
        sessionId: sid,
        name: item.name,
        price: item.price,
        mrp: item.mrp || Math.round(item.price * 1.15),
        shop: item.shop,
        img: item.img,
        emoji: item.emoji,
        unit: item.unit || item.weight,
        qty: Math.max(1, Math.min(99, qty)),
      }),
    });
    if (!res.ok) throw new Error("Failed to add to cart");
    const data = await res.json();
    const rawItems: CartItem[] = (data.cart || []).map((i: any) => ({
      name: i.name,
      price: Number(i.price) || 0,
      qty: Math.max(1, Number(i.qty) || 1),
      shop: i.shop || "Mohalla Store",
      emoji: i.emoji || "🛍️",
      img: i.img || "",
      mrp: i.mrp ? Number(i.mrp) : Math.round((Number(i.price) || 0) * 1.15),
      unit: i.unit || i.weight || item.unit || item.weight || undefined,
      weight: i.weight || i.unit || item.weight || item.unit || undefined,
    }));
    return mergeCartItems(rawItems);
  } catch (err) {
    console.warn("apiAddToCart fallback:", err);
    return [];
  }
}

export async function apiUpdateCartQty(
  name: string,
  qty: number,
  userId?: string | number | null
): Promise<CartItem[]> {
  try {
    const sid = getSessionId();
    const headers = await getAuthHeaders(userId);
    const res = await fetchWithTimeout(`${API_BASE}/cart/item`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ userId: userId || undefined, sessionId: sid, name, qty }),
    });
    if (!res.ok) throw new Error("Failed to update cart qty");
    const data = await res.json();
    return (data.cart || []).map((i: any) => ({
      name: i.name,
      price: Number(i.price) || 0,
      qty: Math.max(1, Number(i.qty) || 1),
      shop: i.shop || "Mohalla Store",
      emoji: i.emoji || "🛍️",
      img: i.img || "",
      mrp: i.mrp ? Number(i.mrp) : Math.round((Number(i.price) || 0) * 1.15),
      unit: i.unit || i.weight || undefined,
      weight: i.weight || i.unit || undefined,
    }));
  } catch (err) {
    console.warn("apiUpdateCartQty error:", err);
    return [];
  }
}

export async function apiRemoveFromCart(
  name: string,
  userId?: string | number | null
): Promise<CartItem[]> {
  try {
    const sid = getSessionId();
    const headers = await getAuthHeaders(userId);
    const uParam = userId ? `&userId=${encodeURIComponent(String(userId))}` : "";
    const res = await fetchWithTimeout(
      `${API_BASE}/cart/item?sessionId=${sid}&name=${encodeURIComponent(name)}${uParam}`,
      { method: "DELETE", headers }
    );
    if (!res.ok) throw new Error("Failed to remove item from cart");
    const data = await res.json();
    return (data.cart || []).map((i: any) => ({
      name: i.name,
      price: Number(i.price) || 0,
      qty: Math.max(1, Number(i.qty) || 1),
      shop: i.shop || "Mohalla Store",
      emoji: i.emoji || "🛍️",
      img: i.img || "",
      mrp: i.mrp ? Number(i.mrp) : Math.round((Number(i.price) || 0) * 1.15),
      unit: i.unit || i.weight || undefined,
      weight: i.weight || i.unit || undefined,
    }));
  } catch (err) {
    console.warn("apiRemoveFromCart error:", err);
    return [];
  }
}

export async function apiClearCart(userId?: string | number | null): Promise<boolean> {
  try {
    const sid = getSessionId();
    const headers = await getAuthHeaders(userId);
    const uParam = userId ? `&userId=${encodeURIComponent(String(userId))}` : "";
    await fetch(`${API_BASE}/cart?sessionId=${sid}${uParam}`, {
      method: "DELETE",
      headers,
    });
    return true;
  } catch (err) {
    console.warn("apiClearCart error:", err);
    return false;
  }
}

// ─── ADDRESSES API ────────────────────────────────────────────────────────────
export async function apiFetchAddresses(userId?: string | number | null): Promise<Address[]> {
  if (!userId) return [];
  try {
    const headers = await getAuthHeaders(userId);
    const res = await fetch(`${API_BASE}/addresses?userId=${encodeURIComponent(String(userId))}`, { headers });
    if (!res.ok) throw new Error("Failed to fetch addresses");
    const data = await res.json();
    return data.addresses || [];
  } catch (err) {
    console.warn("apiFetchAddresses error:", err);
    return [];
  }
}

export async function apiSaveAddress(
  address: Address,
  userId?: string | number | null
): Promise<{ address: Address; addresses: Address[] }> {
  const headers = await getAuthHeaders(userId);
  const res = await fetch(`${API_BASE}/addresses`, {
    method: "POST",
    headers,
    body: JSON.stringify({ ...address, userId: userId || undefined }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to save address");
  }
  return res.json();
}

export async function apiUpdateAddress(
  id: number | string,
  address: Partial<Address>,
  userId?: string | number | null
): Promise<Address[]> {
  const headers = await getAuthHeaders(userId);
  const uParam = userId ? `?userId=${encodeURIComponent(String(userId))}` : "";
  const res = await fetch(`${API_BASE}/addresses/${id}${uParam}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ ...address, userId: userId || undefined }),
  });
  if (!res.ok) throw new Error("Failed to update address");
  const data = await res.json();
  return data.addresses || [];
}

export async function apiDeleteAddress(
  id: number | string,
  userId?: string | number | null
): Promise<Address[]> {
  const headers = await getAuthHeaders(userId);
  const uParam = userId ? `?userId=${encodeURIComponent(String(userId))}` : "";
  const res = await fetch(`${API_BASE}/addresses/${id}${uParam}`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) throw new Error("Failed to delete address");
  const data = await res.json();
  return data.addresses || [];
}

export async function apiCheckDeliveryServiceability(
  location: DeliveryServiceabilityInput,
): Promise<DeliveryServiceabilityResult> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/delivery/serviceability`, {
    method: "POST",
    headers,
    body: JSON.stringify(location),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Could not verify delivery availability.");
  }
  return data as DeliveryServiceabilityResult;
}

// ─── ORDERS API ───────────────────────────────────────────────────────────────
export type CreateOrderPayload = {
  userId?: string | number | null;
  sessionId?: string;
  idempotencyKey: string;
  shopName: string;
  shopAddress?: string;
  shopPhone?: string;
  shopImage?: string;
  items: CartItem[];
  itemsTotal: number;
  deliveryFee: number;
  packagingFee: number;
  platformFee: number;
  discount: number;
  taxes: number;
  total: number;
  paymentMethod: "cod" | "upi" | "card" | "wallet";
  paymentStatus?: string;
  deliveryAddress: Address;
  deliveryOption?: string;
  scheduledSlot?: string;
  estimatedDelivery?: string;
};

export async function apiCreateOrder(
  payload: CreateOrderPayload
): Promise<{ order: OrderRecord; orderId: number; orderNumber: string }> {
  payload.sessionId = getSessionId();
  const headers = await getAuthHeaders(payload.userId);
  const res = await fetch(`${API_BASE}/orders`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to create order");
  }

  return res.json();
}

export async function apiFetchOrders(userId?: string | number | null): Promise<OrderRecord[]> {
  if (!userId) return [];
  try {
    const headers = await getAuthHeaders(userId);
    const res = await fetch(`${API_BASE}/orders?userId=${encodeURIComponent(String(userId))}`, { headers });
    if (!res.ok) throw new Error("Failed to fetch orders");
    const data = await res.json();
    return data.orders || [];
  } catch (err) {
    console.warn("apiFetchOrders error:", err);
    return [];
  }
}

export async function apiFetchOrderDetails(idOrNumber: string | number): Promise<OrderRecord> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/orders/${idOrNumber}`, { headers });
  if (!res.ok) throw new Error("Order not found");
  const data = await res.json();
  return data.order;
}

export async function apiCancelOrder(idOrNumber: string | number, reason: string): Promise<boolean> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/orders/${idOrNumber}/cancel`, {
    method: "POST",
    headers,
    body: JSON.stringify({ reason }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to cancel order");
  }
  return true;
}

export async function apiFetchTracking(idOrNumber: string | number): Promise<any> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/tracking/${idOrNumber}`, { headers });
  if (!res.ok) throw new Error("Tracking not found");
  return res.json();
}

export async function apiRequestOrderSupport(
  idOrNumber: string | number,
  payload: {
    action?: "cancel_order" | "inquiry";
    category: string;
    subIssue: string;
    reason?: string;
    message?: string;
    cancellationReason?: string;
  }
): Promise<{
  success: boolean;
  isCancelled: boolean;
  ticket: {
    id: number;
    ticketNumber: string;
    status: string;
    category: string;
    subIssue: string;
    subject?: string;
  };
  agent: {
    id: number;
    name: string;
    role: string;
    email: string;
    phone: string;
  };
  message: string;
}> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/orders/${idOrNumber}/support`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to process support request");
  }
  return res.json();
}

export async function apiPayOrderOnline(
  idOrNumber: string | number,
  payload: {
    paymentMethod?: string;
    transactionId?: string;
    amount?: number;
  } = {}
): Promise<{
  success: boolean;
  message: string;
  paymentStatus: string;
  paymentMethod: string;
}> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/orders/${idOrNumber}/pay-online`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to process online payment");
  }
  return res.json();
}

// ─── SITE ACCESS PASSWORD VERIFICATION ──────────────────────────────────────
export async function apiVerifySitePassword(password: string): Promise<{ success: boolean; error?: string; token?: string }> {
  try {
    const res = await fetch(`${API_BASE}/site-access/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return {
        success: false,
        error: data.error || "Incorrect password. Please try again.",
      };
    }
    const data = await res.json().catch(() => ({}));
    if (data.success) {
      return { success: true, token: data.token };
    }
    return {
      success: false,
      error: data.error || "Incorrect password. Please try again.",
    };
  } catch (_err) {
    return {
      success: false,
      error: "Unable to verify password. Please check your network connection and try again.",
    };
  }
}

// ─── PRODUCTS API ─────────────────────────────────────────────────────────────
export async function apiFetchProducts(params?: {
  shopId?: number | string;
  category?: string;
  limit?: number;
}): Promise<any[]> {
  try {
    const q = new URLSearchParams();
    if (params?.shopId) q.append("shopId", String(params.shopId));
    if (params?.category) q.append("category", params.category);
    const u = `${API_BASE}/products${q.toString() ? `?${q.toString()}` : ""}`;
    const res = await fetchWithTimeout(u, {}, 10000);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.products) && data.products.length > 0) {
        return data.products;
      }
    }
  } catch (err) {
    console.warn("apiFetchProducts fetch fallback:", err);
  }

  // Direct Supabase fallback if local API is unreachable
  try {
    let query = supabase.from("products").select("*").limit(params?.limit || 50);
    if (params?.shopId) query = query.eq("shop_id", Number(params.shopId));
    if (params?.category) query = query.ilike("category", `%${params.category}%`);
    const { data, error } = await query;
    if (!error && Array.isArray(data)) {
      return data;
    }
  } catch (err) {
    console.warn("apiFetchProducts Supabase fallback:", err);
  }

  return [];
}

// ─── HOMEPAGE DISCOVERY SECTIONS API ──────────────────────────────────────────
let discoveryRequest: { promise: Promise<any>; expires: number } | null = null;
export function apiFetchDiscoverySections(refresh = false): Promise<any> {
  if (!refresh && discoveryRequest && discoveryRequest.expires > Date.now()) return discoveryRequest.promise;
  const promise = fetchWithTimeout(`${API_BASE}/discovery/sections`, {}, 10000)
    .then(async res => { if (!res.ok) throw new Error("Live product discovery is unavailable."); const data = await res.json(); return data.success ? data.sections : null; })
    .catch(error => { console.warn(error.message); return null; });
  discoveryRequest = { promise, expires: Date.now() + 30000 };
  return promise;
}
