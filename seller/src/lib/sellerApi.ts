import { SELLER_TOKEN_KEY } from "@shared/lib/http";
import { apiFetch as fetch } from "@shared/lib/http";
import type {
  Seller,
  SellerDocument,
  SellerDashboardData,
  SellerProduct,
  SellerOrder,
  SellerDocType,
} from "@seller/types/seller";
import { supabase } from "@shared/lib/supabase";

export const API_BASE =
  (import.meta.env.VITE_API_BASE_URL || "/api");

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
  sessionStorage.removeItem(SELLER_TOKEN_KEY);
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

  if (data.sellerToken) sessionStorage.setItem(SELLER_TOKEN_KEY, data.sellerToken);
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

  // The backend owns both OTP delivery and verification.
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
    return { success: false, message: data.error || "Failed to send OTP. Please try again." };
  } catch (e) {
    console.warn("sendSellerLoginOtp backend fetch notice:", e);
  }

  return { success: false, message: "Could not reach the OTP service. Please try again." };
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
    throw new Error(data.error || "Failed to send OTP. Please try again.");
  } catch (e: any) {
    console.warn("sendSellerRegistrationOtp backend fetch notice:", e);
    throw new Error(e.message || "Could not reach the OTP service. Please try again.");
  }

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

  // Verify with central backend
  try {
    const res = await fetch(`${API_BASE}/seller/otp/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) {
      if (data.sellerToken) sessionStorage.setItem(SELLER_TOKEN_KEY, data.sellerToken);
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

async function sellerRequest(path: string, options: RequestInit = {}): Promise<any> {
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers: { "Content-Type": "application/json", ...options.headers } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) throw new Error(data.error || "Seller request failed. Please try again.");
  if (data.seller) setStoredSeller(data.seller);
  return data;
}

export async function fetchSellerApplication(sellerId?: number, mobile?: string): Promise<{ success: boolean; seller: Seller; documents: SellerDocument[] }> {
  return sellerRequest(`/seller/application?${sellerId ? `sellerId=${sellerId}` : `mobile=${encodeURIComponent(mobile || "")}`}`);
}
export async function saveSellerApplication(data: Partial<Seller>): Promise<{ success: boolean; seller: Seller }> {
  const sellerId = data.id || getStoredSeller()?.id || getStoredRegistrationSession()?.sellerId;
  if (!sellerId) throw new Error("Verify your seller account first.");
  const registrationToken = getStoredRegistrationSession()?.token;
  return sellerRequest("/seller/application/save", { method: "POST", headers: registrationToken ? { "x-seller-registration-token": registrationToken } : {}, body: JSON.stringify({ ...data, sellerId }) });
}
export async function submitSellerApplication(sellerId: number): Promise<{ success: boolean; seller: Seller }> {
  const registrationToken = getStoredRegistrationSession()?.token;
  const data = await sellerRequest("/seller/application/submit", { method: "POST", headers: registrationToken ? { "x-seller-registration-token": registrationToken } : {}, body: JSON.stringify({ sellerId }) });
  clearStoredRegistrationSession();
  return data;
}
export async function checkSellerStatus(sellerId: number): Promise<{ success: boolean; status: string; seller?: Seller }> {
  return sellerRequest(`/seller/status?sellerId=${sellerId}`);
}
export async function uploadSellerDocument(sellerId: number, docType: SellerDocType, fileName: string, _fileUrl: string, rawFile?: File): Promise<{ success: boolean; document?: SellerDocument; documents?: SellerDocument[] }> {
  if (!rawFile || rawFile.size > 10485760 || !["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(rawFile.type)) throw new Error("Choose a JPEG, PNG, WebP or PDF file up to 10 MB.");
  const signed = await sellerRequest("/seller/document/upload-url", { method: "POST", body: JSON.stringify({ sellerId, docType, fileName }) });
  const { error } = await supabase.storage.from("seller-documents").uploadToSignedUrl(signed.path, signed.token, rawFile, { contentType: rawFile.type });
  if (error) throw new Error("Document upload failed. Please try again.");
  return sellerRequest("/seller/document/upload", { method: "POST", body: JSON.stringify({ sellerId, docType, fileName, fileUrl: `storage://seller-documents/${signed.path}` }) });
}
export async function fetchSellerDashboard(sellerId: number, _shopId?: number): Promise<SellerDashboardData> {
  return sellerRequest(`/seller/dashboard?sellerId=${sellerId}`);
}
export async function fetchSellerProducts(shopId = 1): Promise<SellerProduct[]> {
  return (await sellerRequest(`/seller/products?shopId=${shopId}`)).products || [];
}
export async function createSellerProduct(product: Partial<SellerProduct>): Promise<SellerProduct> {
  return (await sellerRequest("/seller/products", { method: "POST", body: JSON.stringify(product) })).product;
}
export async function updateSellerProduct(id: number, product: Partial<SellerProduct>): Promise<SellerProduct> {
  return (await sellerRequest(`/seller/products/${id}`, { method: "PUT", body: JSON.stringify(product) })).product;
}
export async function deleteSellerProduct(id: number): Promise<void> {
  await sellerRequest(`/seller/products/${id}`, { method: "DELETE" });
}
export async function adjustSellerInventory(productId: number, delta: number, stock?: number): Promise<{ success: boolean; product: SellerProduct }> {
  return sellerRequest("/seller/inventory/adjust", { method: "POST", body: JSON.stringify({ productId, delta, stock }) });
}
export async function fetchSellerOrders(shopId = 1): Promise<SellerOrder[]> {
  return (await sellerRequest(`/seller/orders?shopId=${shopId}`)).orders || [];
}
export async function updateSellerOrderStatus(orderId: number, orderStatus: string, deliveryStatus?: string, note?: string): Promise<void> {
  await sellerRequest(`/seller/orders/${orderId}/status`, { method: "PUT", body: JSON.stringify({ orderStatus, deliveryStatus, note }) });
}
export async function fetchSellerStore(sellerId = 1): Promise<Seller> {
  return (await sellerRequest(`/seller/store?sellerId=${sellerId}`)).store;
}
export async function updateSellerStore(sellerId: number, data: Partial<Seller>): Promise<Seller> {
  return (await sellerRequest(`/seller/store?sellerId=${sellerId}`, { method: "PUT", body: JSON.stringify(data) })).store;
}
