import { apiFetch as fetch } from "../../../../src/lib/http";
const TOKEN_KEY = "mohallashop_admin_token";

export function getAdminToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  const headers = new Headers(options.headers || {});
  
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
    headers.set("x-admin-token", token);
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      ...options,
      headers,
    });
  } catch (netErr: any) {
    throw new Error(netErr?.message || "Network error. Please verify backend connectivity.");
  }

  if (response.status === 401) {
    clearAdminToken();
    const isUnderAdmin = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
    const targetLogin = isUnderAdmin ? "/admin/login" : "/login";
    if (typeof window !== "undefined" && !window.location.pathname.endsWith(targetLogin)) {
      window.location.href = targetLogin;
    }
  }

  let data: any = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    try {
      const text = await response.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = { error: text || `HTTP ${response.status}` };
      }
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }

  return data as T;
}

export const adminApi = {
  // Auth
  login: (identifier: string, password: string) =>
    request<{ success: boolean; token: string; user: any }>("/api/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: identifier, password }),
    }),

  getMe: () => request<{ success: boolean; user: any }>("/api/admin/auth/me"),

  logout: () => {
    clearAdminToken();
    return request<{ success: boolean }>("/api/admin/auth/logout", { method: "POST" });
  },

  // Dashboard
  getDashboard: (range: "today" | "7d" | "30d" | "90d" = "7d") =>
    request<any>(`/api/admin/dashboard?range=${range}`),

  // Sellers
  getSellers: (params: { search?: string; status?: string; category?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params.search) q.set("search", params.search);
    if (params.status) q.set("status", params.status);
    if (params.category) q.set("category", params.category);
    if (params.page) q.set("page", String(params.page));
    if (params.limit) q.set("limit", String(params.limit));
    return request<any>(`/api/admin/sellers?${q.toString()}`);
  },

  getSeller: (id: number) => request<any>(`/api/admin/sellers/${id}`),

  updateSeller: (id: number, data: any) =>
    request<any>(`/api/admin/sellers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  updateSellerStatus: (id: number, status: string, reason?: string) =>
    request<any>(`/api/admin/sellers/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status, reason }),
    }),

  updateSellerDocStatus: (sellerId: number, docId: number, status: string, reason?: string) =>
    request<any>(`/api/admin/sellers/${sellerId}/documents/${docId}/status`, {
      method: "POST",
      body: JSON.stringify({ status, reason }),
    }),

  // Products
  getProducts: (params: { search?: string; category?: string; status?: string; shop_id?: string; stock?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params.search) q.set("search", params.search);
    if (params.category) q.set("category", params.category);
    if (params.status) q.set("status", params.status);
    if (params.shop_id) q.set("shop_id", params.shop_id);
    if (params.stock) q.set("stock", params.stock);
    if (params.page) q.set("page", String(params.page));
    if (params.limit) q.set("limit", String(params.limit));
    return request<any>(`/api/admin/products?${q.toString()}`);
  },

  getProduct: (id: number) => request<any>(`/api/admin/products/${id}`),

  updateProductStatus: (id: number, status: string, reason?: string) =>
    request<any>(`/api/admin/products/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status, reason }),
    }),

  updateProduct: (id: number, data: any) =>
    request<any>(`/api/admin/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // Categories
  getCategories: () => request<{ categories: any[] }>("/api/admin/categories"),

  createCategory: (data: { name: string; slug?: string; icon?: string; sort_order?: number; parent_id?: number }) =>
    request<any>("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateCategory: (id: number, data: any) =>
    request<any>(`/api/admin/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteCategory: (id: number) =>
    request<any>(`/api/admin/categories/${id}`, { method: "DELETE" }),

  // Inventory
  getInventory: (params: { search?: string; stock?: string; shop_id?: string; category?: string }) => {
    const q = new URLSearchParams();
    if (params.search) q.set("search", params.search);
    if (params.stock) q.set("stock", params.stock);
    if (params.shop_id) q.set("shop_id", params.shop_id);
    if (params.category) q.set("category", params.category);
    return request<{ inventory: any[] }>(`/api/admin/inventory?${q.toString()}`);
  },

  adjustInventory: (id: number, adjustment: number, reason?: string) =>
    request<any>(`/api/admin/inventory/${id}/adjust`, {
      method: "POST",
      body: JSON.stringify({ adjustment, reason }),
    }),

  // Orders
  getOrders: (params: { search?: string; status?: string; payment_status?: string; date_from?: string; date_to?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params.search) q.set("search", params.search);
    if (params.status) q.set("status", params.status);
    if (params.payment_status) q.set("payment_status", params.payment_status);
    if (params.date_from) q.set("date_from", params.date_from);
    if (params.date_to) q.set("date_to", params.date_to);
    if (params.page) q.set("page", String(params.page));
    if (params.limit) q.set("limit", String(params.limit));
    return request<any>(`/api/admin/orders?${q.toString()}`);
  },

  getOrder: (id: number) => request<any>(`/api/admin/orders/${id}`),

  updateOrderStatus: (id: number, status: string, reason?: string) =>
    request<any>(`/api/admin/orders/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status, reason }),
    }),

  // Customers
  getCustomers: (params: { search?: string; status?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params.search) q.set("search", params.search);
    if (params.status) q.set("status", params.status);
    if (params.page) q.set("page", String(params.page));
    if (params.limit) q.set("limit", String(params.limit));
    return request<any>(`/api/admin/customers?${q.toString()}`);
  },

  getCustomer: (id: number) => request<any>(`/api/admin/customers/${id}`),

  updateCustomer: (id: number, data: any) =>
    request<any>(`/api/admin/customers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  updateCustomerStatus: (id: number, status: string, reason?: string) =>
    request<any>(`/api/admin/customers/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status, reason }),
    }),

  updateCustomerNotes: (id: number, notes: string) =>
    request<any>(`/api/admin/customers/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ notes }),
    }),

  customerPrivacyRequest: (id: number, action: string, reason?: string) =>
    request<any>(`/api/admin/customers/${id}/privacy-request`, {
      method: "POST",
      body: JSON.stringify({ action, reason }),
    }),

  // Delivery & Logistics
  getDeliveryZones: () => request<{ zones: any[] }>("/api/admin/delivery/zones"),

  createDeliveryZone: (data: any) =>
    request<any>("/api/admin/delivery/zones", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateDeliveryZone: (id: number, data: any) =>
    request<any>(`/api/admin/delivery/zones/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteDeliveryZone: (id: number) =>
    request<any>(`/api/admin/delivery/zones/${id}`, { method: "DELETE" }),

  getDeliveryPartners: () => request<{ partners: any[]; riders: any[] }>("/api/admin/delivery/partners"),

  createDeliveryPartner: (data: any) =>
    request<any>("/api/admin/delivery/partners", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateDeliveryPartner: (id: number, data: any) =>
    request<any>(`/api/admin/delivery/partners/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  getDeliveryAssignments: () => request<{ activeDeliveries: any[] }>("/api/admin/delivery/assignments"),

  // Enhanced Rider Fleet Administration
  getRiders: (params?: Record<string, any>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request<{ riders: any[] }>(`/api/admin/riders${qs}`);
  },

  getRiderDetails: (id: number) =>
    request<{ rider: any; documents: any[]; recentDeliveries: any[]; auditLogs: any[] }>(`/api/admin/riders/${id}`),

  updateRider: (id: number, data: any) =>
    request<any>(`/api/admin/riders/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  updateRiderKyc: (id: number, action: "approve" | "reject", reason?: string) =>
    request<any>(`/api/admin/riders/${id}/kyc`, {
      method: "POST",
      body: JSON.stringify({ action, reason }),
    }),

  updateRiderStatus: (id: number, status: string, reason?: string) =>
    request<any>(`/api/admin/riders/${id}/status`, {
      method: "POST",
      body: JSON.stringify({ status, reason }),
    }),

  getAvailableRidersForOrder: (orderId: number) =>
    request<{ order: any; availableRiders: any[] }>(`/api/admin/riders/available-for-order/${orderId}`),

  assignOrderToRider: (orderId: number, riderId: number, reason?: string) =>
    request<any>(`/api/admin/orders/${orderId}/assign-rider`, {
      method: "POST",
      body: JSON.stringify({ rider_id: riderId, reason }),
    }),

  getRiderPayouts: (status?: string) =>
    request<{ payouts: any[] }>(`/api/admin/riders/payouts${status ? "?status=" + status : ""}`),

  processRiderPayout: (id: number, action: "complete" | "reject", ref?: string, reason?: string) =>
    request<any>(`/api/admin/riders/payouts/${id}/process`, {
      method: "POST",
      body: JSON.stringify({ action, transaction_reference: ref, reason }),
    }),

  getDeliveryOverview: () => request<{ metrics: any }>("/api/admin/delivery-overview"),

  // Offers
  getOffers: () => request<{ offers: any[] }>("/api/admin/offers"),
  createOffer: (data: any) =>
    request<any>("/api/admin/offers", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateOffer: (id: number, data: any) =>
    request<any>(`/api/admin/offers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteOffer: (id: number) =>
    request<any>(`/api/admin/offers/${id}`, { method: "DELETE" }),

  // Reviews
  getReviews: () => request<{ reviews: any[] }>("/api/admin/reviews"),
  moderateReview: (id: number, status: string, reason?: string) =>
    request<any>(`/api/admin/reviews/${id}/moderate`, {
      method: "POST",
      body: JSON.stringify({ status, reason }),
    }),

  // Finance
  getPayments: (params?: { search?: string; status?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set("search", params.search);
    if (params?.status) q.set("status", params.status);
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const qs = q.toString();
    return request<{ payments: any[]; total?: number; page?: number; limit?: number }>(`/api/admin/payments${qs ? `?${qs}` : ""}`);
  },
  refundPayment: (paymentId: number, reason: string) =>
    request<any>(`/api/admin/payments/${paymentId}/refund`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  getPayouts: () => request<{ payouts: any[] }>("/api/admin/payouts"),
  processPayout: (sellerId: number, amount: number, transaction_ref: string, reason?: string) =>
    request<any>(`/api/admin/payouts/${sellerId}/process`, {
      method: "POST",
      body: JSON.stringify({ amount, transaction_ref, reason }),
    }),

  // Analytics & Reports
  getAnalytics: (range: string = "30d") =>
    request<any>(`/api/admin/analytics?range=${range}`),

  getReportRows: (type: string) =>
    request<{ rows: any[]; count: number }>(`/api/admin/reports?type=${type}&format=json`),

  downloadReportCsvUrl: (type: string) => `/api/admin/reports?type=${type}&format=csv`,

  // Support
  getSupportTickets: () => request<{ tickets: any[] }>("/api/admin/support"),
  updateSupportTicket: (id: number, data: { status?: string; assigned_to?: string; internal_notes?: string }) =>
    request<any>(`/api/admin/support/${id}/status`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Notifications
  getNotifications: () => request<{ notifications: any[]; unreadCount: number }>("/api/admin/notifications"),
  markNotificationsRead: (id?: number) =>
    request<any>("/api/admin/notifications/mark-read", {
      method: "POST",
      body: JSON.stringify({ id }),
    }),
  broadcastNotification: (data: { title: string; message: string; type?: string; target_audience?: string; link?: string }) =>
    request<any>("/api/admin/notifications/broadcast", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Admin Users
  getAdminUsers: () => request<{ users: any[] }>("/api/admin/users"),
  createAdminUser: (data: any) =>
    request<any>("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateAdminUser: (id: number, data: any) =>
    request<any>(`/api/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // Roles
  getRoles: () => request<{ roles: any[] }>("/api/admin/roles"),
  createRole: (data: { name: string; slug: string; description?: string; permissions?: string[] }) =>
    request<any>("/api/admin/roles", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateRole: (slug: string, data: { name?: string; permissions?: string[]; description?: string }) =>
    request<any>(`/api/admin/roles/${slug}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteRole: (slug: string) =>
    request<any>(`/api/admin/roles/${slug}`, {
      method: "DELETE",
    }),

  // Audit Logs
  getAuditLogs: (params: { action?: string; target_type?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params.action) q.set("action", params.action);
    if (params.target_type) q.set("target_type", params.target_type);
    if (params.page) q.set("page", String(params.page));
    if (params.limit) q.set("limit", String(params.limit));
    return request<any>(`/api/admin/audit-logs?${q.toString()}`);
  },

  // Settings
  getSettings: () => request<{ settings: any[] }>("/api/admin/settings"),
  saveSetting: (key: string, value: string) =>
    request<any>("/api/admin/settings", {
      method: "POST",
      body: JSON.stringify({ key, value }),
    }),
  saveSettingsBatch: (settings: Record<string, string>) =>
    request<any>("/api/admin/settings", {
      method: "POST",
      body: JSON.stringify({ settings }),
    }),

  // Google Search Console & Technical SEO
  getSeoStatus: () => request<any>("/api/admin/seo/status"),
  testGscConnection: () =>
    request<any>("/api/admin/seo/test-connection", { method: "POST" }),
  verifyGscProperty: (siteUrl?: string) =>
    request<any>("/api/admin/seo/verify-property", {
      method: "POST",
      body: JSON.stringify({ siteUrl }),
    }),
  getGscSitemaps: (siteUrl?: string) => {
    const q = siteUrl ? `?siteUrl=${encodeURIComponent(siteUrl)}` : "";
    return request<any>(`/api/admin/seo/sitemaps${q}`);
  },
  submitGscSitemap: (feedpath: string, siteUrl?: string) =>
    request<any>("/api/admin/seo/sitemaps/submit", {
      method: "POST",
      body: JSON.stringify({ feedpath, siteUrl }),
    }),
  querySearchAnalytics: (params: { siteUrl?: string; startDate?: string; endDate?: string; dimensions?: string[]; rowLimit?: number }) =>
    request<any>("/api/admin/seo/search-analytics", {
      method: "POST",
      body: JSON.stringify(params),
    }),
  inspectUrl: (inspectionUrl: string, siteUrl?: string) =>
    request<any>("/api/admin/seo/inspect-url", {
      method: "POST",
      body: JSON.stringify({ inspectionUrl, siteUrl }),
    }),
  rebuildSitemap: () =>
    request<any>("/api/admin/seo/rebuild-sitemap", { method: "POST" }),

  // Global Search
  globalSearch: (q: string) => request<any>(`/api/admin/search?q=${encodeURIComponent(q)}`),

  // Demand-First Product Ranking Engine
  getProductRankings: (params: { search?: string; category?: string; classification?: string; stock?: string; page?: number; limit?: number; refresh?: boolean } = {}) => {
    const q = new URLSearchParams();
    if (params.search) q.set("search", params.search);
    if (params.category) q.set("category", params.category);
    if (params.classification) q.set("classification", params.classification);
    if (params.stock) q.set("stock", params.stock);
    if (params.page) q.set("page", String(params.page));
    if (params.limit) q.set("limit", String(params.limit));
    if (params.refresh) q.set("refresh", "true");
    return request<any>(`/api/admin/product-ranking?${q.toString()}`);
  },
  getRankingConfig: () => request<any>("/api/admin/product-ranking/config"),
  updateRankingConfig: (config: any) =>
    request<any>("/api/admin/product-ranking/config", {
      method: "POST",
      body: JSON.stringify(config),
    }),
  overrideProductRanking: (data: { productId: number; overrideType?: "pin" | "exclude"; pinPosition?: number; reason?: string; action?: "set" | "remove" }) =>
    request<any>("/api/admin/product-ranking/override", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  recalculateRankings: () =>
    request<any>("/api/admin/product-ranking/recalculate", { method: "POST" }),
};

