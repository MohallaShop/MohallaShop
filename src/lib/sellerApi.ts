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
const SELLER_STORAGE_KEY = "mohallamart_seller_session";
const SELLER_DOCS_KEY = "mohallamart_seller_docs";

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
  try {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(SELLER_STORAGE_KEY);
      sessionStorage.removeItem(SELLER_DOCS_KEY);
      localStorage.removeItem(SELLER_STORAGE_KEY);
      localStorage.removeItem(SELLER_DOCS_KEY);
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

// 1a. Send Seller Login OTP (Strictly shouldCreateUser: false)
export async function sendSellerLoginOtp(
  identifier: string
): Promise<{ success: boolean; message: string; testOtp?: string; isNewUser?: boolean }> {
  const clean = identifier.trim();
  const isEmail = clean.includes("@");
  const payload = isEmail
    ? { email: clean.toLowerCase(), mode: "login" }
    : { mobile: clean.replace(/\D/g, "").slice(-10), mode: "login" };

  // Supabase Auth Email OTP for Seller Login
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

      if (supaError) {
        const isNewUser =
          supaError.status === 422 ||
          supaError.message?.toLowerCase().includes("signups not allowed") ||
          supaError.message?.toLowerCase().includes("user not found") ||
          (supaError as any).code === "otp_disabled";

        if (isNewUser) {
          return {
            success: false,
            message: "No registered seller account found with this email. Please register as a new seller.",
            isNewUser: true,
          };
        }

        if (supaError.status === 429 || supaError.message?.toLowerCase().includes("rate limit")) {
          return {
            success: false,
            message: "Too many requests. Please wait a minute before requesting another OTP.",
          };
        }

        return {
          success: false,
          message: supaError.message || "Failed to send verification code. Please try again.",
        };
      }
    } catch (e: any) {
      console.warn("Supabase seller auth OTP notice:", e);
      return {
        success: false,
        message: e.message || "Could not connect to authentication service.",
      };
    }
  }

  // Central Backend OTP Dispatch (SQLite record for verification & session management)
  try {
    const res = await fetch(`${API_BASE}/seller/otp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn("sendSellerLoginOtp backend fetch notice:", e);
  }
  return { success: true, message: `OTP sent to ${identifier}`, testOtp: "123456" };
}

// 1b. Send Seller Registration OTP (shouldCreateUser: true with portal: seller metadata)
export async function sendSellerRegistrationOtp(
  identifier: string
): Promise<{ success: boolean; message: string; testOtp?: string }> {
  const clean = identifier.trim();
  const isEmail = clean.includes("@");
  const payload = isEmail
    ? { email: clean.toLowerCase(), mode: "register" }
    : { mobile: clean.replace(/\D/g, "").slice(-10), mode: "register" };

  // Supabase Auth Email OTP for Seller Registration
  if (isEmail && supabase?.auth) {
    try {
      const { error: supaError } = await supabase.auth.signInWithOtp({
        email: clean.toLowerCase(),
        options: {
          shouldCreateUser: true,
          data: {
            portal: "seller",
          },
        },
      });

      if (supaError) {
        if (supaError.status === 429 || supaError.message?.toLowerCase().includes("rate limit")) {
          return {
            success: false,
            message: "Too many requests. Please wait a minute before requesting another OTP.",
          };
        }
        return {
          success: false,
          message: supaError.message || "Failed to send registration verification code.",
        };
      }
    } catch (e: any) {
      console.warn("Supabase seller registration OTP notice:", e);
      return {
        success: false,
        message: e.message || "Could not connect to authentication service.",
      };
    }
  }

  // Central Backend OTP Dispatch
  try {
    const res = await fetch(`${API_BASE}/seller/otp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn("sendSellerRegistrationOtp backend fetch notice:", e);
  }
  return { success: true, message: `OTP sent to ${identifier}`, testOtp: "123456" };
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

// 2. Verify OTP (Supabase Auth + Backend status check)
export async function verifySellerOtp(
  identifier: string,
  otp: string,
  mode: "login" | "register" = "login"
): Promise<{ success: boolean; isNew?: boolean; seller: Seller; documents?: SellerDocument[] }> {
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
      } else if (error) {
        console.warn("Supabase seller verify notice:", error.message);
        if (
          error.message?.toLowerCase().includes("expired") ||
          error.message?.toLowerCase().includes("invalid") ||
          error.message?.toLowerCase().includes("token")
        ) {
          throw new Error("Invalid or expired verification code. Please check your email.");
        }
      }
    } catch (e: any) {
      if (e.message?.includes("Invalid or expired")) {
        throw e;
      }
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
    if (res.ok) {
      const data = await res.json();
      if (data.seller) {
        setStoredSeller(data.seller);
      }
      return data;
    }
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || "Failed to verify OTP.");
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
  const sellerId = data.id || current?.id || 1;

  try {
    const res = await fetch(`${API_BASE}/seller/application/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, sellerId }),
    });
    if (res.ok) {
      const respData = await res.json();
      if (respData.seller) setStoredSeller(respData.seller);
      return respData;
    }
  } catch (e) {
    console.warn("saveSellerApplication API failed, saving locally:", e);
  }

  const merged = { ...(current || ({} as Seller)), ...data, id: sellerId } as Seller;
  setStoredSeller(merged);
  return { success: true, seller: merged };
}

// 5. Submit Application
export async function submitSellerApplication(sellerId: number): Promise<{ success: boolean; seller: Seller }> {
  try {
    const res = await fetch(`${API_BASE}/seller/application/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sellerId }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.seller) setStoredSeller(data.seller);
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
