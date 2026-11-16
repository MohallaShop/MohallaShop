export const API_BASE = import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.PROD
        ? "https://egljvstltzqjqiwythaz.supabase.co/functions/v1/api"
        : "/api");
const RIDER_STORAGE_KEY = "MohallShop_rider_session";
const RIDER_TOKEN_KEY = "MohallShop_rider_token";
export function getStoredRider() {
    try {
        if (typeof window === "undefined")
            return null;
        const raw = sessionStorage.getItem(RIDER_STORAGE_KEY) || localStorage.getItem(RIDER_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    }
    catch {
        return null;
    }
}
export function setStoredRider(rider) {
    try {
        if (typeof window === "undefined")
            return;
        if (rider) {
            sessionStorage.setItem(RIDER_STORAGE_KEY, JSON.stringify(rider));
            localStorage.setItem(RIDER_STORAGE_KEY, JSON.stringify(rider));
        }
        else {
            sessionStorage.removeItem(RIDER_STORAGE_KEY);
            localStorage.removeItem(RIDER_STORAGE_KEY);
        }
    }
    catch { }
}
export function getRiderToken() {
    try {
        if (typeof window === "undefined")
            return null;
        return sessionStorage.getItem(RIDER_TOKEN_KEY) || localStorage.getItem(RIDER_TOKEN_KEY);
    }
    catch {
        return null;
    }
}
export function setRiderToken(token) {
    try {
        if (typeof window === "undefined")
            return;
        if (token) {
            sessionStorage.setItem(RIDER_TOKEN_KEY, token);
            localStorage.setItem(RIDER_TOKEN_KEY, token);
        }
        else {
            sessionStorage.removeItem(RIDER_TOKEN_KEY);
            localStorage.removeItem(RIDER_TOKEN_KEY);
        }
    }
    catch { }
}
export function clearRiderSession() {
    setStoredRider(null);
    setRiderToken(null);
}
function getHeaders() {
    const headers = {
        "Content-Type": "application/json",
    };
    const token = getRiderToken();
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    const rider = getStoredRider();
    if (rider?.id) {
        headers["x-rider-id"] = String(rider.id);
    }
    return headers;
}
// delivery_partners.status / kyc_status come from the backend on every /rider/me call;
// the frontend never decides approval on its own.
export function getRiderPortalRoute(rider) {
    const status = (rider.status || "").toLowerCase();
    if (status === "suspended" || status === "blocked" || status === "inactive")
        return "suspended";
    const kyc = (rider.kyc_status || "pending").toLowerCase();
    if (kyc === "approved")
        return "dashboard";
    if (kyc === "rejected")
        return "rejected";
    if (kyc === "under_review")
        return "under_review";
    return "onboarding";
}
// ─── AUTHENTICATION ──────────────────────────────────────────────────────────
export async function sendRiderOtp(identifier, email) {
    try {
        const isEmail = identifier.includes("@");
        const payload = {
            identifier: identifier.trim(),
        };
        if (isEmail) {
            payload.email = identifier.trim().toLowerCase();
        }
        else {
            payload.phone = identifier.replace(/[^0-9]/g, "").slice(-10);
            if (email)
                payload.email = email.trim().toLowerCase();
        }
        const res = await fetch(`${API_BASE}/rider/auth/send-otp`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        return await res.json();
    }
    catch (err) {
        const msg = err.message || "Network error. Please try again.";
        return { success: false, message: msg, error: msg };
    }
}
export async function verifyRiderOtp(identifier, otp, name, email) {
    try {
        const isEmail = identifier.includes("@");
        const payload = {
            identifier: identifier.trim(),
            otp: otp.trim(),
        };
        if (isEmail) {
            payload.email = identifier.trim().toLowerCase();
        }
        else {
            payload.phone = identifier.replace(/[^0-9]/g, "").slice(-10);
            if (email)
                payload.email = email.trim().toLowerCase();
        }
        if (name)
            payload.name = name.trim();
        const res = await fetch(`${API_BASE}/rider/auth/verify-otp`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success && data.rider) {
            setRiderToken(data.token);
            setStoredRider(data.rider);
        }
        return data;
    }
    catch (err) {
        return { success: false, error: err.message || "Failed to verify OTP." };
    }
}
export async function fetchRiderProfile() {
    try {
        const res = await fetch(`${API_BASE}/rider/me`, {
            method: "GET",
            headers: getHeaders(),
        });
        const data = await res.json();
        if (data.success && data.rider) {
            setStoredRider(data.rider);
        }
        return data;
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function logoutRider() {
    try {
        await fetch(`${API_BASE}/rider/auth/logout`, {
            method: "POST",
            headers: getHeaders(),
        });
    }
    catch { }
    clearRiderSession();
}
// ─── KYC & ONBOARDING ───────────────────────────────────────────────────────
export async function saveRiderKycDraft(draftData) {
    try {
        const res = await fetch(`${API_BASE}/rider/kyc/save-draft`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(draftData),
        });
        const data = await res.json();
        if (data.success && data.rider) {
            setStoredRider(data.rider);
        }
        return data;
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function uploadRiderDocument(doc_type, file_name, file_url, expiry_date) {
    try {
        const res = await fetch(`${API_BASE}/rider/documents/upload`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ doc_type, file_name, file_url, expiry_date }),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function submitRiderKyc(formData) {
    try {
        const res = await fetch(`${API_BASE}/rider/kyc/submit`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (data.success && data.rider) {
            setStoredRider(data.rider);
        }
        return data;
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
// ─── AVAILABILITY & LOCATION ────────────────────────────────────────────────
export async function toggleRiderOnline(is_online) {
    try {
        const res = await fetch(`${API_BASE}/rider/status/toggle`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ is_online }),
        });
        const data = await res.json();
        if (data.success && data.is_online !== undefined) {
            const current = getStoredRider();
            if (current) {
                current.is_online = data.is_online;
                setStoredRider(current);
            }
        }
        return data;
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function updateRiderLocation(coords) {
    try {
        const res = await fetch(`${API_BASE}/rider/location/update`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(coords),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
// ─── DELIVERY OFFERS & ACTIVE DELIVERY ──────────────────────────────────────
export async function fetchDeliveryOffers() {
    try {
        const res = await fetch(`${API_BASE}/rider/offers`, {
            method: "GET",
            headers: getHeaders(),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function acceptDeliveryOffer(orderId) {
    try {
        const res = await fetch(`${API_BASE}/rider/offers/${orderId}/accept`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({}),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function declineDeliveryOffer(orderId) {
    try {
        const res = await fetch(`${API_BASE}/rider/offers/${orderId}/decline`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({}),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function fetchActiveDelivery() {
    try {
        const res = await fetch(`${API_BASE}/rider/active-delivery`, {
            method: "GET",
            headers: getHeaders(),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function updateDeliveryStatus(orderId, status, delivery_otp, proof_photo_url) {
    try {
        const res = await fetch(`${API_BASE}/rider/deliveries/${orderId}/status`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ status, delivery_otp, proof_photo_url }),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function reportDeliveryFailure(orderId, reason) {
    try {
        const res = await fetch(`${API_BASE}/rider/deliveries/${orderId}/failed`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ reason }),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
// ─── EARNINGS & PAYOUTS ─────────────────────────────────────────────────────
export async function fetchRiderEarnings() {
    try {
        const res = await fetch(`${API_BASE}/rider/earnings`, {
            method: "GET",
            headers: getHeaders(),
        });
        const json = await res.json();
        if (json.success) {
            return { success: true, data: json };
        }
        return { success: false, error: json.error };
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function requestRiderPayout(amount) {
    try {
        const res = await fetch(`${API_BASE}/rider/payouts/request`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ amount }),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
// ─── SUPPORT TICKETS & EMERGENCY SOS ───────────────────────────────────────
export async function createRiderSupportTicket(data) {
    try {
        const res = await fetch(`${API_BASE}/rider/support/ticket`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(data),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function fetchRiderSupportTickets() {
    try {
        const res = await fetch(`${API_BASE}/rider/support/tickets`, {
            method: "GET",
            headers: getHeaders(),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
export async function triggerRiderSos(coords) {
    try {
        const res = await fetch(`${API_BASE}/rider/support/sos`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(coords || {}),
        });
        return await res.json();
    }
    catch (err) {
        return { success: false, error: err.message };
    }
}
