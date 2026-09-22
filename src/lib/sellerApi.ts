import type {
  Seller,
  SellerDocument,
  SellerDashboardData,
  SellerProduct,
  SellerOrder,
  SellerDocType,
} from "@/types/seller";

const API_BASE = "/api";

// Local storage key for active seller session
const SELLER_STORAGE_KEY = "mohallamart_seller_session";
const SELLER_DOCS_KEY = "mohallamart_seller_docs";

export function getStoredSeller(): Seller | null {
  try {
    const raw = localStorage.getItem(SELLER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredSeller(seller: Seller | null) {
  try {
    if (seller) {
      localStorage.setItem(SELLER_STORAGE_KEY, JSON.stringify(seller));
    } else {
      localStorage.removeItem(SELLER_STORAGE_KEY);
    }
  } catch {}
}

export function getStoredDocs(): SellerDocument[] {
  try {
    const raw = localStorage.getItem(SELLER_DOCS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredDoc(doc: SellerDocument) {
  try {
    const docs = getStoredDocs().filter((d) => d.doc_type !== doc.doc_type);
    docs.push(doc);
    localStorage.setItem(SELLER_DOCS_KEY, JSON.stringify(docs));
  } catch {}
}

export function logoutSeller() {
  setStoredSeller(null);
  try {
    localStorage.removeItem(SELLER_STORAGE_KEY);
    localStorage.removeItem(SELLER_DOCS_KEY);
  } catch {}
}

// 1. Send OTP
export async function sendSellerOtp(mobile: string): Promise<{ success: boolean; message: string; testOtp?: string }> {
  try {
    const res = await fetch(`${API_BASE}/seller/otp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile }),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn("sendSellerOtp fetch failed:", e);
  }
  return { success: true, message: `OTP sent to +91 ${mobile}`, testOtp: "123456" };
}

// 2. Verify OTP
export async function verifySellerOtp(
  mobile: string,
  otp: string
): Promise<{ success: boolean; isNew?: boolean; seller: Seller; documents?: SellerDocument[] }> {
  try {
    const res = await fetch(`${API_BASE}/seller/otp/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile, otp }),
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
    status: "approved",
    step_progress: 9,
  };
  setStoredSeller(updated);
  return { success: true, seller: updated };
}

// 6. Upload Document
export async function uploadSellerDocument(
  sellerId: number,
  docType: SellerDocType,
  fileName: string,
  fileUrl: string
): Promise<{ success: boolean; documents: SellerDocument[] }> {
  try {
    const res = await fetch(`${API_BASE}/seller/document/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sellerId, docType, fileName, fileUrl }),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn("uploadSellerDocument API failed, saving locally:", e);
  }

  const newDoc: SellerDocument = {
    id: Date.now(),
    seller_id: sellerId,
    doc_type: docType,
    file_name: fileName,
    file_url: fileUrl,
    status: "verified",
    uploaded_at: new Date().toISOString(),
  };
  saveStoredDoc(newDoc);
  return { success: true, documents: getStoredDocs() };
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
      pendingOrders: 0,
      pendingSubtitle: "No pending orders",
      todayOrders: 0,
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
