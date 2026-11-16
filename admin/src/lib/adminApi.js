const TOKEN_KEY = "mohallashop_admin_token";
export function getAdminToken() {
    return localStorage.getItem(TOKEN_KEY);
}
export function setAdminToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}
export function clearAdminToken() {
    localStorage.removeItem(TOKEN_KEY);
}
async function request(endpoint, options = {}) {
    const token = getAdminToken();
    const headers = new Headers(options.headers || {});
    if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
    }
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
        headers.set("x-admin-token", token);
    }
    let response;
    try {
        response = await fetch(endpoint, {
            ...options,
            headers,
        });
    }
    catch (netErr) {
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
    let data = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        try {
            data = await response.json();
        }
        catch {
            data = null;
        }
    }
    else {
        try {
            const text = await response.text();
            try {
                data = JSON.parse(text);
            }
            catch {
                data = { error: text || `HTTP ${response.status}` };
            }
        }
        catch {
            data = null;
        }
    }
    if (!response.ok) {
        throw new Error(data?.error || `Request failed with status ${response.status}`);
    }
    return data;
}
export const adminApi = {
    // Auth
    login: (identifier, password) => request("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: identifier, password }),
    }),
    getMe: () => request("/api/admin/auth/me"),
    logout: () => {
        clearAdminToken();
        return request("/api/admin/auth/logout", { method: "POST" });
    },
    // Dashboard
    getDashboard: (range = "7d") => request(`/api/admin/dashboard?range=${range}`),
    // Sellers
    getSellers: (params) => {
        const q = new URLSearchParams();
        if (params.search)
            q.set("search", params.search);
        if (params.status)
            q.set("status", params.status);
        if (params.category)
            q.set("category", params.category);
        if (params.page)
            q.set("page", String(params.page));
        if (params.limit)
            q.set("limit", String(params.limit));
        return request(`/api/admin/sellers?${q.toString()}`);
    },
    getSeller: (id) => request(`/api/admin/sellers/${id}`),
    updateSellerStatus: (id, status, reason) => request(`/api/admin/sellers/${id}/status`, {
        method: "POST",
        body: JSON.stringify({ status, reason }),
    }),
    updateSellerDocStatus: (sellerId, docId, status, reason) => request(`/api/admin/sellers/${sellerId}/documents/${docId}/status`, {
        method: "POST",
        body: JSON.stringify({ status, reason }),
    }),
    // Products
    getProducts: (params) => {
        const q = new URLSearchParams();
        if (params.search)
            q.set("search", params.search);
        if (params.category)
            q.set("category", params.category);
        if (params.status)
            q.set("status", params.status);
        if (params.shop_id)
            q.set("shop_id", params.shop_id);
        if (params.stock)
            q.set("stock", params.stock);
        if (params.page)
            q.set("page", String(params.page));
        if (params.limit)
            q.set("limit", String(params.limit));
        return request(`/api/admin/products?${q.toString()}`);
    },
    getProduct: (id) => request(`/api/admin/products/${id}`),
    updateProductStatus: (id, status, reason) => request(`/api/admin/products/${id}/status`, {
        method: "POST",
        body: JSON.stringify({ status, reason }),
    }),
    updateProduct: (id, data) => request(`/api/admin/products/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),
    // Categories
    getCategories: () => request("/api/admin/categories"),
    createCategory: (data) => request("/api/admin/categories", {
        method: "POST",
        body: JSON.stringify(data),
    }),
    updateCategory: (id, data) => request(`/api/admin/categories/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),
    deleteCategory: (id) => request(`/api/admin/categories/${id}`, { method: "DELETE" }),
    // Inventory
    getInventory: (params) => {
        const q = new URLSearchParams();
        if (params.search)
            q.set("search", params.search);
        if (params.stock)
            q.set("stock", params.stock);
        if (params.shop_id)
            q.set("shop_id", params.shop_id);
        if (params.category)
            q.set("category", params.category);
        return request(`/api/admin/inventory?${q.toString()}`);
    },
    adjustInventory: (id, adjustment, reason) => request(`/api/admin/inventory/${id}/adjust`, {
        method: "POST",
        body: JSON.stringify({ adjustment, reason }),
    }),
    // Orders
    getOrders: (params) => {
        const q = new URLSearchParams();
        if (params.search)
            q.set("search", params.search);
        if (params.status)
            q.set("status", params.status);
        if (params.payment_status)
            q.set("payment_status", params.payment_status);
        if (params.date_from)
            q.set("date_from", params.date_from);
        if (params.date_to)
            q.set("date_to", params.date_to);
        if (params.page)
            q.set("page", String(params.page));
        if (params.limit)
            q.set("limit", String(params.limit));
        return request(`/api/admin/orders?${q.toString()}`);
    },
    getOrder: (id) => request(`/api/admin/orders/${id}`),
    updateOrderStatus: (id, status, reason) => request(`/api/admin/orders/${id}/status`, {
        method: "POST",
        body: JSON.stringify({ status, reason }),
    }),
    // Customers
    getCustomers: (params) => {
        const q = new URLSearchParams();
        if (params.search)
            q.set("search", params.search);
        if (params.status)
            q.set("status", params.status);
        if (params.page)
            q.set("page", String(params.page));
        if (params.limit)
            q.set("limit", String(params.limit));
        return request(`/api/admin/customers?${q.toString()}`);
    },
    getCustomer: (id) => request(`/api/admin/customers/${id}`),
    updateCustomerStatus: (id, status, reason) => request(`/api/admin/customers/${id}/status`, {
        method: "POST",
        body: JSON.stringify({ status, reason }),
    }),
    updateCustomerNotes: (id, notes) => request(`/api/admin/customers/${id}/notes`, {
        method: "POST",
        body: JSON.stringify({ notes }),
    }),
    customerPrivacyRequest: (id, action, reason) => request(`/api/admin/customers/${id}/privacy-request`, {
        method: "POST",
        body: JSON.stringify({ action, reason }),
    }),
    // Delivery & Logistics
    getDeliveryZones: () => request("/api/admin/delivery/zones"),
    createDeliveryZone: (data) => request("/api/admin/delivery/zones", {
        method: "POST",
        body: JSON.stringify(data),
    }),
    updateDeliveryZone: (id, data) => request(`/api/admin/delivery/zones/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),
    deleteDeliveryZone: (id) => request(`/api/admin/delivery/zones/${id}`, { method: "DELETE" }),
    getDeliveryPartners: () => request("/api/admin/delivery/partners"),
    createDeliveryPartner: (data) => request("/api/admin/delivery/partners", {
        method: "POST",
        body: JSON.stringify(data),
    }),
    updateDeliveryPartner: (id, data) => request(`/api/admin/delivery/partners/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),
    getDeliveryAssignments: () => request("/api/admin/delivery/assignments"),
    // Enhanced Rider Fleet Administration
    getRiders: (params) => {
        const qs = params ? "?" + new URLSearchParams(params).toString() : "";
        return request(`/api/admin/riders${qs}`);
    },
    getRiderDetails: (id) => request(`/api/admin/riders/${id}`),
    updateRiderKyc: (id, action, reason) => request(`/api/admin/riders/${id}/kyc`, {
        method: "POST",
        body: JSON.stringify({ action, reason }),
    }),
    updateRiderStatus: (id, status, reason) => request(`/api/admin/riders/${id}/status`, {
        method: "POST",
        body: JSON.stringify({ status, reason }),
    }),
    getAvailableRidersForOrder: (orderId) => request(`/api/admin/riders/available-for-order/${orderId}`),
    assignOrderToRider: (orderId, riderId, reason) => request(`/api/admin/orders/${orderId}/assign-rider`, {
        method: "POST",
        body: JSON.stringify({ rider_id: riderId, reason }),
    }),
    getRiderPayouts: (status) => request(`/api/admin/riders/payouts${status ? "?status=" + status : ""}`),
    processRiderPayout: (id, action, ref, reason) => request(`/api/admin/riders/payouts/${id}/process`, {
        method: "POST",
        body: JSON.stringify({ action, transaction_reference: ref, reason }),
    }),
    getDeliveryOverview: () => request("/api/admin/delivery-overview"),
    // Offers
    getOffers: () => request("/api/admin/offers"),
    createOffer: (data) => request("/api/admin/offers", {
        method: "POST",
        body: JSON.stringify(data),
    }),
    updateOffer: (id, data) => request(`/api/admin/offers/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),
    deleteOffer: (id) => request(`/api/admin/offers/${id}`, { method: "DELETE" }),
    // Reviews
    getReviews: () => request("/api/admin/reviews"),
    moderateReview: (id, status, reason) => request(`/api/admin/reviews/${id}/moderate`, {
        method: "POST",
        body: JSON.stringify({ status, reason }),
    }),
    // Finance
    getPayments: (params) => {
        const q = new URLSearchParams();
        if (params?.search)
            q.set("search", params.search);
        if (params?.status)
            q.set("status", params.status);
        if (params?.page)
            q.set("page", String(params.page));
        if (params?.limit)
            q.set("limit", String(params.limit));
        const qs = q.toString();
        return request(`/api/admin/payments${qs ? `?${qs}` : ""}`);
    },
    refundPayment: (paymentId, reason) => request(`/api/admin/payments/${paymentId}/refund`, {
        method: "POST",
        body: JSON.stringify({ reason }),
    }),
    getPayouts: () => request("/api/admin/payouts"),
    processPayout: (sellerId, amount, transaction_ref, reason) => request(`/api/admin/payouts/${sellerId}/process`, {
        method: "POST",
        body: JSON.stringify({ amount, transaction_ref, reason }),
    }),
    // Analytics & Reports
    getAnalytics: (range = "30d") => request(`/api/admin/analytics?range=${range}`),
    getReportRows: (type) => request(`/api/admin/reports?type=${type}&format=json`),
    downloadReportCsvUrl: (type) => `/api/admin/reports?type=${type}&format=csv`,
    // Support
    getSupportTickets: () => request("/api/admin/support"),
    updateSupportTicket: (id, data) => request(`/api/admin/support/${id}/status`, {
        method: "POST",
        body: JSON.stringify(data),
    }),
    // Notifications
    getNotifications: () => request("/api/admin/notifications"),
    markNotificationsRead: (id) => request("/api/admin/notifications/mark-read", {
        method: "POST",
        body: JSON.stringify({ id }),
    }),
    broadcastNotification: (data) => request("/api/admin/notifications/broadcast", {
        method: "POST",
        body: JSON.stringify(data),
    }),
    // Admin Users
    getAdminUsers: () => request("/api/admin/users"),
    createAdminUser: (data) => request("/api/admin/users", {
        method: "POST",
        body: JSON.stringify(data),
    }),
    updateAdminUser: (id, data) => request(`/api/admin/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),
    // Roles
    getRoles: () => request("/api/admin/roles"),
    createRole: (data) => request("/api/admin/roles", {
        method: "POST",
        body: JSON.stringify(data),
    }),
    updateRole: (slug, data) => request(`/api/admin/roles/${slug}`, {
        method: "PUT",
        body: JSON.stringify(data),
    }),
    deleteRole: (slug) => request(`/api/admin/roles/${slug}`, {
        method: "DELETE",
    }),
    // Audit Logs
    getAuditLogs: (params) => {
        const q = new URLSearchParams();
        if (params.action)
            q.set("action", params.action);
        if (params.target_type)
            q.set("target_type", params.target_type);
        if (params.page)
            q.set("page", String(params.page));
        if (params.limit)
            q.set("limit", String(params.limit));
        return request(`/api/admin/audit-logs?${q.toString()}`);
    },
    // Settings
    getSettings: () => request("/api/admin/settings"),
    saveSetting: (key, value) => request("/api/admin/settings", {
        method: "POST",
        body: JSON.stringify({ key, value }),
    }),
    // Google Search Console & Technical SEO
    getSeoStatus: () => request("/api/admin/seo/status"),
    testGscConnection: () => request("/api/admin/seo/test-connection", { method: "POST" }),
    verifyGscProperty: (siteUrl) => request("/api/admin/seo/verify-property", {
        method: "POST",
        body: JSON.stringify({ siteUrl }),
    }),
    getGscSitemaps: (siteUrl) => {
        const q = siteUrl ? `?siteUrl=${encodeURIComponent(siteUrl)}` : "";
        return request(`/api/admin/seo/sitemaps${q}`);
    },
    submitGscSitemap: (feedpath, siteUrl) => request("/api/admin/seo/sitemaps/submit", {
        method: "POST",
        body: JSON.stringify({ feedpath, siteUrl }),
    }),
    querySearchAnalytics: (params) => request("/api/admin/seo/search-analytics", {
        method: "POST",
        body: JSON.stringify(params),
    }),
    inspectUrl: (inspectionUrl, siteUrl) => request("/api/admin/seo/inspect-url", {
        method: "POST",
        body: JSON.stringify({ inspectionUrl, siteUrl }),
    }),
    rebuildSitemap: () => request("/api/admin/seo/rebuild-sitemap", { method: "POST" }),
    // Global Search
    globalSearch: (q) => request(`/api/admin/search?q=${encodeURIComponent(q)}`),
};
