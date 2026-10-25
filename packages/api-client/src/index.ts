// packages/api-client/src/index.ts
// Unified type-safe API client for all MohallaShop frontends

import type {
  Address,
  CartItem,
  OrderRecord,
  Shop,
  ProductItem,
  User,
  ApiResponse,
} from "@mohallashop/shared-types";
import { mergeCartItems } from "./cartUtils";

export * from "./cartUtils";

export interface ApiClientConfig {
  baseUrl?: string;
  getAuthToken?: () => string | null | Promise<string | null>;
  getSessionId?: () => string;
}

const DEFAULT_API_BASE =
  typeof window !== "undefined" && (window as any).__MOHALLASHOP_API_BASE__
    ? (window as any).__MOHALLASHOP_API_BASE__
    : "/api/v1";

let clientConfig: ApiClientConfig = {
  baseUrl: DEFAULT_API_BASE,
};

export function configureApiClient(config: Partial<ApiClientConfig>) {
  clientConfig = { ...clientConfig, ...config };
}

function getSessionId(): string {
  if (clientConfig.getSessionId) {
    return clientConfig.getSessionId();
  }
  try {
    let sid = localStorage.getItem("MohallShop.session_id");
    if (!sid) {
      sid = "sess-" + Math.random().toString(36).substring(2, 12);
      localStorage.setItem("MohallShop.session_id", sid);
    }
    return sid;
  } catch {
    return "default-session";
  }
}

async function getHeaders(userId?: string | number | null, extraHeaders: Record<string, string> = {}): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Session-Id": getSessionId(),
    ...extraHeaders,
  };

  if (userId) {
    headers["X-User-Id"] = String(userId);
  }

  if (clientConfig.getAuthToken) {
    const token = await clientConfig.getAuthToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  return headers;
}

async function request<T = any>(
  endpoint: string,
  options: RequestInit = {},
  userId?: string | number | null
): Promise<T> {
  const baseUrl = clientConfig.baseUrl || DEFAULT_API_BASE;
  const url = endpoint.startsWith("http") ? endpoint : `${baseUrl}${endpoint}`;
  const headers = await getHeaders(userId, (options.headers as Record<string, string>) || {});

  const res = await fetch(url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errMsg = `API error ${res.status}: ${res.statusText}`;
    try {
      const errJson = await res.json();
      errMsg = errJson.error || errJson.message || errMsg;
    } catch {}
    throw new Error(errMsg);
  }

  return (await res.json()) as T;
}

// ─── SHOPS & PRODUCTS API ──────────────────────────────────────────────────
export async function apiFetchShops(): Promise<Shop[]> {
  const res = await request<{ shops: Shop[] }>("/shops");
  return res.shops || [];
}

export async function apiFetchProducts(shopId?: string | number): Promise<ProductItem[]> {
  const q = shopId ? `?shopId=${encodeURIComponent(String(shopId))}` : "";
  const res = await request<{ products: ProductItem[] }>(`/products${q}`);
  return res.products || [];
}

// ─── CART API ──────────────────────────────────────────────────────────────
export async function apiFetchCart(userId?: string | number | null): Promise<CartItem[]> {
  try {
    const sid = getSessionId();
    const uParam = userId ? `&userId=${encodeURIComponent(String(userId))}` : "";
    const res = await request<{ cart: CartItem[] }>(`/cart?sessionId=${sid}${uParam}`, {}, userId);
    return mergeCartItems(res.cart || []);
  } catch (err) {
    console.warn("apiFetchCart fallback to localStorage:", err);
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
  const sid = getSessionId();
  const res = await request<{ cart: CartItem[] }>(
    "/cart",
    {
      method: "POST",
      body: JSON.stringify({ item, userId, sessionId: sid, qty }),
    },
    userId
  );
  return mergeCartItems(res.cart || []);
}

// ─── ORDERS API ────────────────────────────────────────────────────────────
export async function apiCreateOrder(
  orderData: Partial<OrderRecord>,
  userId?: string | number | null
): Promise<OrderRecord> {
  const res = await request<{ order: OrderRecord }>(
    "/orders",
    {
      method: "POST",
      body: JSON.stringify(orderData),
    },
    userId
  );
  return res.order;
}

export async function apiTrackOrder(orderNumber: string): Promise<OrderRecord> {
  const res = await request<{ order: OrderRecord }>(`/orders/${encodeURIComponent(orderNumber)}/track`);
  return res.order;
}

// ─── ADDRESSES API ─────────────────────────────────────────────────────────
export async function apiFetchAddresses(userId?: string | number | null): Promise<Address[]> {
  const res = await request<{ addresses: Address[] }>("/addresses", {}, userId);
  return res.addresses || [];
}

// ─── AUTH & OTP API ────────────────────────────────────────────────────────
export async function apiSendOtp(identifier: string, type: "customer" | "seller" | "rider" = "customer"): Promise<ApiResponse> {
  return request<ApiResponse>(`/auth/otp/send`, {
    method: "POST",
    body: JSON.stringify({ identifier, type }),
  });
}

export async function apiVerifyOtp(identifier: string, otp: string, type: "customer" | "seller" | "rider" = "customer"): Promise<ApiResponse> {
  return request<ApiResponse>(`/auth/otp/verify`, {
    method: "POST",
    body: JSON.stringify({ identifier, otp, type }),
  });
}
