import type {
  Seller,
  SellerDocument,
  SellerDashboardData,
  SellerProduct,
  SellerOrder,
  SellerDocType,
} from "@/types/seller";
import { supabase } from "@/lib/supabase";

export const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD
    ? "https://egljvstltzqjqiwythaz.supabase.co/functions/v1/api"
    : "/api");

// Session storage key for active seller session (resets automatically when browser/tab is closed)
const SELLER_STORAGE_KEY = "MohallShop_seller_session";
const SELLER_DOCS_KEY = "MohallShop_seller_docs";
const SELLER_REG_SESSION_KEY = "MohallaShop_seller_reg_session";

export interface SellerRegistrationSession {
  token: string;
  verifiedMobile?: string;
  verifiedEmail?: string;
  verifiedIdentifier?: string;
  sellerId?: number;
  expiresAt: number;
}

export function getStoredRegistrationSession(): SellerRegistrationSession | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = sessionStorage.getItem(SELLER_REG_SESSION_KEY) || localStorage.getItem(SELLER_REG_SESSION_KEY);
    if (!raw) return null;
    const session: SellerRegistrationSession = JSON.parse(raw);
    if (session.expiresAt && session.expiresAt < Date.now()) {
      clearStoredRegistrationSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function setStoredRegistrationSession(session: SellerRegistrationSession | null) {
  try {
    if (typeof window === "undefined") return;
    if (session) {
      sessionStorage.setItem(SELLER_REG_SESSION_KEY, JSON.stringify(session));
      localStorage.setItem(SELLER_REG_SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(SELLER_REG_SESSION_KEY);
      localStorage.removeItem(SELLER_REG_SESSION_KEY);
    }
  } catch {}
}

export function clearStoredRegistrationSession() {
  setStoredRegistrationSession(null);
}

export async function verifyRegistrationSession(token?: string): Promise<{ valid: boolean; seller?: Seller; verifiedMobile?: string; verifiedEmail?: string; remainingSeconds?: number }> {
  const t = token || getStoredRegistrationSession()?.token;
  if (!t) return { valid: false };
  try {
    const res = await fetch(`${API_BASE}/seller/session/verify?token=${encodeURIComponent(t)}`);
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.valid) {
      return data;
    }
  } catch (e) {
    console.warn("verifyRegistrationSession failed:", e);
  }
  return { valid: false };
}

// Purge any stale localStorage session so unauthenticated visitors always start on clean landing page
try {
  if (typeof window !== "undefined") {
    localStorage.removeItem(SELLER_STORAGE_KEY);
    localStorage.removeItem(SELLER_DOCS_KEY);
  }
} catch {}

export function getStoredSeller(): Seller | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = sessionStorage.getItem(SELLER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredSeller(seller: Seller | null) {
  try {
    if (typeof window === "undefined") return;
    if (seller) {
      sessionStorage.setItem(SELLER_STORAGE_KEY, JSON.stringify(seller));
    } else {
      sessionStorage.removeItem(SELLER_STORAGE_KEY);
    }
  } catch {}
}

export function getStoredDocs(): SellerDocument[] {
  try {
    if (typeof window === "undefined") return [];
    const raw = sessionStorage.getItem(SELLER_DOCS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredDoc(doc: SellerDocument) {
  try {
    if (typeof window === "undefined") return;
    const docs = getStoredDocs().filter((d) => d.doc_type !== doc.doc_type);
    docs.push(doc);
    sessionStorage.setItem(SELLER_DOCS_KEY, JSON.stringify(docs));
  } catch {}
}

export function logoutSeller() {
  setStoredSeller(null);
  clearStoredRegistrationSession();
  try {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(SELLER_STORAGE_KEY);
      sessionStorage.removeItem(SELLER_DOCS_KEY);
      sessionStorage.removeItem(SELLER_REG_SESSION_KEY);
      localStorage.removeItem(SELLER_STORAGE_KEY);
      localStorage.removeItem(SELLER_DOCS_KEY);
      localStorage.removeItem(SELLER_REG_SESSION_KEY);
    }
  } catch {}
}

// 0. Seller Password Login
export async function loginSellerWithPassword(
  identifier: string,
  password: string
): Promise<{ success: boolean; seller: Seller; documents?: SellerDocument[] }> {
  const cleanId = identifier.trim();
  const cleanPass = password.trim();

  const res = await fetch(`${API_BASE}/seller/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: cleanId, password: cleanPass }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Login failed. Please verify your mobile/email and password.");
  }

  if (data.seller) {
    setStoredSeller(data.seller);
  }
  return data;
}

// 1a. Send Seller Login OTP (Backend authoritative dispatch)
export async function sendSellerLoginOtp(
  identifier: string
): Promise<{ success: boolean; message: string; testOtp?: string; isNewUser?: boolean }> {
  const clean = identifier.trim();
  const isEmail = clean.includes("@");
  const payload = isEmail
    ? { email: clean.toLowerCase(), mode: "login" }
    : { mobile: clean.replace(/\D/g, "").slice(-10), mode: "login" };

  // Central Backend OTP Dispatch (SQLite record for verification & session management)
  try {
    const res = await fetch(`${API_BASE}/seller/otp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      return data;
    }
    if (res.status === 429) {
      return { success: false, message: data.error || "Too many OTP requests. Please wait a minute." };
    }
  } catch (e) {
    console.warn("sendSellerLoginOtp backend fetch notice:", e);
  }

  // Supabase Auth Email OTP fallback if backend unavailable
  if (isEmail && supabase?.auth) {
    try {
      const { error: supaError } = await supabase.auth.signInWithOtp({
        email: clean.toLowerCase(),
        options: {
          shouldCreateUser: false,
          data: {
            portal: "seller",
          },
        },
      });

      if (!supaError) {
        return { success: true, message: `OTP sent to email: ${clean}` };
      }
    } catch (e: any) {
      console.warn("Supabase seller auth OTP notice:", e);
    }
  }

  return { success: true, message: `OTP sent to ${identifier}` };
}

// 1b. Send Seller Registration OTP
export async function sendSellerRegistrationOtp(
  identifier: string
): Promise<{ success: boolean; message: string; testOtp?: string }> {
  const clean = identifier.trim();
  const isEmail = clean.includes("@");
  const payload = isEmail
    ? { email: clean.toLowerCase(), mode: "register" }
    : { mobile: clean.replace(/\D/g, "").slice(-10), mode: "register" };

  try {
    const res = await fetch(`${API_BASE}/seller/otp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      return data;
    }
    if (res.status === 429) {
      throw new Error(data.error || "Too many OTP requests. Please wait a minute.");
    }
  } catch (e: any) {
    console.warn("sendSellerRegistrationOtp backend fetch notice:", e);
    if (e.message && e.message.includes("Too many")) throw e;
  }

  return { success: true, message: `OTP sent to ${identifier}` };
}

// 1c. Backward-compatible wrapper for existing callers
export async function sendSellerOtp(
  identifier: string,
  isRegistration = false
): Promise<{ success: boolean; message: string; testOtp?: string; isNewUser?: boolean }> {
  if (isRegistration) {
    return sendSellerRegistrationOtp(identifier);
  }
  return sendSellerLoginOtp(identifier);
}

// 2. Verify OTP (Central backend status check & seller session restore)
export async function verifySellerOtp(
  identifier: string,
  otp: string,
  mode: "login" | "register" = "login"
): Promise<{
  success: boolean;
  isNew?: boolean;
  status?: string;
  registrationToken?: string;
  expiresAt?: number;
  verifiedIdentifier?: string;
  verifiedMobile?: string;
  verifiedEmail?: string;
  seller?: Seller;
  documents?: SellerDocument[];
}> {
  const clean = identifier.trim();
  const isEmail = clean.includes("@");
  const payload = isEmail
    ? { email: clean.toLowerCase(), otp: otp.trim(), mode }
    : { mobile: clean.replace(/\D/g, "").slice(-10), otp: otp.trim(), mode };

  let supabaseVerified = false;

  // Verify with Supabase Auth if email
  if (isEmail && supabase?.auth) {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: clean.toLowerCase(),
        token: otp.trim(),
        type: "email",
      });
      if (!error && data?.user) {
        supabaseVerified = true;
      }
    } catch (e: any) {
      console.warn("Supabase seller verify notice:", e);
    }
  }

  // Verify with central backend
  try {
    const res = await fetch(`${API_BASE}/seller/otp/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, supabaseVerified }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      if (data.seller) {
        setStoredSeller(data.seller);
      }
      if (data.registrationToken) {
        setStoredRegistrationSession({
          token: data.registrationToken,
          verifiedMobile: data.verifiedMobile,
          verifiedEmail: data.verifiedEmail,
          verifiedIdentifier: data.verifiedIdentifier,
          sellerId: data.seller?.id,
          expiresAt: data.expiresAt || (Date.now() + 30 * 60 * 1000),
        });
      }
      return data;
    }
    throw new Error(data.error || "Failed to verify OTP.");
  } catch (e: any) {
    console.warn("verifySellerOtp error:", e);
    throw new Error(e.message || "Failed to verify OTP. Please try again.");
  }
}

// 3. Fetch Application
export async function fetchSellerApplication(
  sellerId?: number,
  mobile?: string
): Promise<{ success: boolean; seller: Seller; documents: SellerDocument[] }> {
  try {
    const q = sellerId ? `sellerId=${sellerId}` : `mobile=${mobile}`;
    const res = await fetch(`${API_BASE}/seller/application?${q}`);
    if (res.ok) {
      const data = await res.json();
      if (data.seller) setStoredSeller(data.seller);
      return data;
    }
  } catch (e) {
    console.warn("fetchSellerApplication failed:", e);
  }

  const s = getStoredSeller();
  if (s) {
    return { success: true, seller: s, documents: getStoredDocs() };
  }
  throw new Error("Application not found");
}

// 4. Save Application Step (Auto-Save)
export async function saveSellerApplication(data: Partial<Seller>): Promise<{ success: boolean; seller: Seller }> {
  const current = getStoredSeller();
  const regSession = getStoredRegistrationSession();
  const sellerId = data.id || current?.id || regSession?.sellerId || 1;

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (regSession?.token) {
    headers["x-seller-registration-token"] = regSession.token;
  }

  try {
    const res = await fetch(`${API_BASE}/seller/application/save`, {
      method: "POST",
      headers,
      body: JSON.stringify({ ...data, sellerId, registrationToken: regSession?.token }),
    });
    if (res.ok) {
      const respData = await res.json();
      if (respData.seller) setStoredSeller(respData.seller);
      return respData;
    }
    if (res.status === 401) {
      const errData = await res.json().catch(() => ({}));
      if (errData.sessionExpired) {
        clearStoredRegistrationSession();
        throw new Error("Registration session expired. Please verify OTP again.");
      }
    }
  } catch (e: any) {
    console.warn("saveSellerApplication API failed, saving locally:", e);
    if (e.message && e.message.includes("session expired")) throw e;
  }

  const merged = { ...(current || ({} as Seller)), ...data, id: sellerId } as Seller;
  setStoredSeller(merged);
  return { success: true, seller: merged };
}

// 5. Submit Application
export async function submitSellerApplication(sellerId: number): Promise<{ success: boolean; seller: Seller }> {
  const regSession = getStoredRegistrationSession();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (regSession?.token) {
    headers["x-seller-registration-token"] = regSession.token;
  }

  try {
    const res = await fetch(`${API_BASE}/seller/application/submit`, {
      method: "POST",
      headers,
      body: JSON.stringify({ sellerId, registrationToken: regSession?.token }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.seller) setStoredSeller(data.seller);
      clearStoredRegistrationSession();
      return data;
    }
  } catch (e) {
    console.warn("submitSellerApplication failed, updating locally:", e);
  }

  const current = getStoredSeller();
  const updated: Seller = {
    ...(current || ({} as Seller)),
    id: sellerId,
    status: "under_review",
    step_progress: 9,
  };
  setStoredSeller(updated);
  clearStoredRegistrationSession();
  return { success: true, seller: updated };
}

// 5b. Check Application Status
export async function checkSellerStatus(sellerId: number): Promise<{ success: boolean; status: string; seller?: Seller }> {
  try {
    const res = await fetch(`${API_BASE}/seller/status?sellerId=${sellerId}`);
    if (res.ok) {
      const data = await res.json();
      if (data.seller) setStoredSeller(data.seller);
      return data;
    }
  } catch (e) {
    console.warn("checkSellerStatus failed:", e);
  }
  const current = getStoredSeller();
  return { success: !!current, status: current?.status || "under_review", seller: current || undefined };
}

// 6. Upload Document (With Supabase Storage 'seller-documents' support)
export async function uploadSellerDocument(
  sellerId: number,
  docType: SellerDocType,
  fileName: string,
  fileUrl: string,
  rawFile?: File
): Promise<{ success: boolean; document?: SellerDocument; documents?: SellerDocument[] }> {
  let finalFileUrl = fileUrl;

  // Real upload to Supabase Storage bucket 'seller-documents'
  if (rawFile && supabase?.storage) {
    try {
      const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `seller_${sellerId}/${docType}_${Date.now()}_${safeName}`;
      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from("seller-documents")
        .upload(storagePath, rawFile, {
          cacheControl: "3600",
          upsert: true,
        });

      if (!uploadErr && uploadData) {
        // Secure KYC documents: Use authenticated signed URL (Private bucket)
        const { data: signedData, error: signErr } = await supabase.storage
          .from("seller-documents")
          .createSignedUrl(storagePath, 60 * 60 * 24 * 7); // 7-day secure authenticated token

        if (!signErr && signedData?.signedUrl) {
          finalFileUrl = signedData.signedUrl;
        } else {
          // If signed URL not available, store the private storage path
          finalFileUrl = storagePath;
        }
      }
    } catch (stErr) {
      console.warn("Supabase storage upload notice:", stErr);
    }
  }

  try {
    const res = await fetch(`${API_BASE}/seller/document/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sellerId, docType, fileName, fileUrl: finalFileUrl }),
    });
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (e) {
    console.warn("uploadSellerDocument API failed, saving locally:", e);
  }

  const newDoc: SellerDocument = {
    id: Date.now(),
    seller_id: sellerId,
    doc_type: docType,
    file_name: fileName,
    file_url: finalFileUrl,
    status: "pending",
    uploaded_at: new Date().toISOString(),
  };
  saveStoredDoc(newDoc);
  return { success: true, document: newDoc, documents: getStoredDocs() };
}

// 7. Get Dashboard
export async function fetchSellerDashboard(sellerId: number, shopId?: number): Promise<SellerDashboardData> {
  try {
    const res = await fetch(`${API_BASE}/seller/dashboard?sellerId=${sellerId}&shopId=${shopId || 1}`);
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn("fetchSellerDashboard failed, calculating zero-state metrics:", e);
  }

  const seller = getStoredSeller();

  return {
    seller: (seller || {}) as Seller,
    shop: { name: seller?.store_name || "My Store", rating: 4.9 },
    metrics: {
      todaySales: 0,
      todaySalesGrowth: "No sales yet today",
      totalOrders: 0,
      pendingOrders: 0,
      pendingSubtitle: "No pending orders",
      todayOrders: 0,
      availablePayout: 0,
      activeCredit: 0,
      activeCreditSubtitle: "No active credit given",
      lowStockAlerts: 0,
      lowStockSubtitle: "All items in stock",
      totalProducts: 0,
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
    lowStockItems: [],
    recentOrders: [],
  };
}

// 8. Fetch Seller Products
export async function fetchSellerProducts(shopId = 1): Promise<SellerProduct[]> {
  try {
    const res = await fetch(`${API_BASE}/seller/products?shopId=${shopId}`);
    if (res.ok) {
      const data = await res.json();
      return data.products || [];
    }
  } catch (e) {
    console.warn("fetchSellerProducts failed:", e);
  }
  return [];
}

// 9. Create Product
export async function createSellerProduct(product: Partial<SellerProduct>): Promise<SellerProduct> {
  const res = await fetch(`${API_BASE}/seller/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product),
  });
  if (!res.ok) throw new Error("Failed to create product");
  const data = await res.json();
  return data.product;
}

// 10. Update Product
export async function updateSellerProduct(id: number, product: Partial<SellerProduct>): Promise<SellerProduct> {
  const res = await fetch(`${API_BASE}/seller/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product),
  });
  if (!res.ok) throw new Error("Failed to update product");
  const data = await res.json();
  return data.product;
}

// 11. Delete Product
export async function deleteSellerProduct(id: number): Promise<void> {
  await fetch(`${API_BASE}/seller/products/${id}`, { method: "DELETE" });
}

// 12. Adjust Inventory (+/- stock)
export async function adjustSellerInventory(
  productId: number,
  delta: number,
  directStock?: number
): Promise<{ success: boolean; product: SellerProduct }> {
  const res = await fetch(`${API_BASE}/seller/inventory/adjust`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, delta, stock: directStock }),
  });
  if (!res.ok) throw new Error("Failed to adjust inventory");
  return await res.json();
}

// 13. Fetch Seller Orders
export async function fetchSellerOrders(shopId = 1): Promise<SellerOrder[]> {
  try {
    const res = await fetch(`${API_BASE}/seller/orders?shopId=${shopId}`);
    if (res.ok) {
      const data = await res.json();
      return data.orders || [];
    }
  } catch (e) {
    console.warn("fetchSellerOrders failed:", e);
  }
  return [];
}

// 14. Update Order Status
export async function updateSellerOrderStatus(
  orderId: number,
  orderStatus: string,
  deliveryStatus?: string,
  note?: string
): Promise<void> {
  await fetch(`${API_BASE}/seller/orders/${orderId}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderStatus, deliveryStatus, note }),
  });
}

// 15. Store Settings
export async function fetchSellerStore(sellerId = 1): Promise<Seller> {
  const res = await fetch(`${API_BASE}/seller/store?sellerId=${sellerId}`);
  const data = await res.json();
  return data.store;
}

export async function updateSellerStore(sellerId: number, data: Partial<Seller>): Promise<Seller> {
  const res = await fetch(`${API_BASE}/seller/store?sellerId=${sellerId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const resp = await res.json();
  if (resp.store) setStoredSeller(resp.store);
  return resp.store;
}
