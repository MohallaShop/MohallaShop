import { apiFetch as fetch } from "@shared/lib/http";
import { supabase } from "@shared/lib/supabase";
import type {
  Rider,
  RiderDocument,
  RiderDocType,
  DeliveryOffer,
  ActiveDelivery,
  RiderEarningsData,
  RiderSupportTicket,
} from "@rider/types/rider";

export const API_BASE =
  (import.meta.env.VITE_API_BASE_URL || "/api");

const RIDER_STORAGE_KEY = "MohallShop_rider_session";
const RIDER_TOKEN_KEY = "MohallShop_rider_token";

export function getStoredRider(): Rider | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = sessionStorage.getItem(RIDER_STORAGE_KEY) || localStorage.getItem(RIDER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredRider(rider: Rider | null) {
  try {
    if (typeof window === "undefined") return;
    if (rider) {
      sessionStorage.setItem(RIDER_STORAGE_KEY, JSON.stringify(rider));
      localStorage.setItem(RIDER_STORAGE_KEY, JSON.stringify(rider));
    } else {
      sessionStorage.removeItem(RIDER_STORAGE_KEY);
      localStorage.removeItem(RIDER_STORAGE_KEY);
    }
  } catch {}
}

export function getRiderToken(): string | null {
  try {
    if (typeof window === "undefined") return null;
    return sessionStorage.getItem(RIDER_TOKEN_KEY) || localStorage.getItem(RIDER_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setRiderToken(token: string | null) {
  try {
    if (typeof window === "undefined") return;
    if (token) {
      sessionStorage.setItem(RIDER_TOKEN_KEY, token);
      localStorage.setItem(RIDER_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(RIDER_TOKEN_KEY);
      localStorage.removeItem(RIDER_TOKEN_KEY);
    }
  } catch {}
}

export function clearRiderSession() {
  setStoredRider(null);
  setRiderToken(null);
}

export async function signInRiderPassword(identifier: string, password: string): Promise<{ success: boolean; rider?: Rider; error?: string }> {
  try {
    const response = await fetch(`${API_BASE}/rider/auth/password`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const data = await response.json();
    if (response.ok && data.success && data.rider && data.token) {
      setRiderToken(data.token);
      setStoredRider(data.rider);
    }
    return data;
  } catch { return { success: false, error: "Could not connect. Please retry." }; }
}

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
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

// ─── STATUS GATING ───────────────────────────────────────────────────────────

export type RiderPortalRoute = "dashboard" | "onboarding" | "under_review" | "rejected" | "suspended";

// delivery_partners.status / kyc_status come from the backend on every /rider/me call;
// the frontend never decides approval on its own.
export function getRiderPortalRoute(rider: Rider): RiderPortalRoute {
  const status = (rider.status || "").toLowerCase();
  if (status === "suspended" || status === "blocked" || status === "inactive") return "suspended";
  const kyc = (rider.kyc_status || "pending").toLowerCase();
  if (kyc === "approved") return "dashboard";
  if (kyc === "rejected") return "rejected";
  if (kyc === "under_review") return "under_review";
  return "onboarding";
}

// ─── AUTHENTICATION ──────────────────────────────────────────────────────────

export async function sendRiderOtp(
  identifier: string,
  email?: string
): Promise<{ success: boolean; message: string; devOtp?: string; error?: string; email?: string; phone?: string }> {
  try {
    const isEmail = identifier.includes("@");
    const payload: Record<string, string> = {
      identifier: identifier.trim(),
    };
    if (isEmail) {
      payload.email = identifier.trim().toLowerCase();
    } else {
      payload.phone = identifier.replace(/[^0-9]/g, "").slice(-10);

    }

    const res = await fetch(`${API_BASE}/rider/auth/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return await res.json();
  } catch (err: any) {
    const msg = err.message || "Network error. Please try again.";
    return { success: false, message: msg, error: msg };
  }
}

export async function verifyRiderOtp(
  identifier: string,
  otp: string,
  name?: string,
  email?: string
): Promise<{ success: boolean; token?: string; rider?: Rider; message?: string; error?: string; isNewRider?: boolean }> {
  try {
    const isEmail = identifier.includes("@");
    const payload: Record<string, string> = {
      identifier: identifier.trim(),
      otp: otp.trim(),
    };
    if (isEmail) {
      payload.email = identifier.trim().toLowerCase();
    } else {
      payload.phone = identifier.replace(/[^0-9]/g, "").slice(-10);

    }
    if (name) payload.name = name.trim();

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
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to verify OTP." };
  }
}

export async function fetchRiderProfile(): Promise<{ success: boolean; rider?: Rider; activeDelivery?: ActiveDelivery | null; documents?: RiderDocument[]; error?: string }> {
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
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function logoutRider(): Promise<void> {
  try {
    await fetch(`${API_BASE}/rider/auth/logout`, {
      method: "POST",
      headers: getHeaders(),
    });
  } catch {}
  clearRiderSession();
}

// ─── KYC & ONBOARDING ───────────────────────────────────────────────────────

export async function saveRiderKycDraft(draftData: Partial<Rider>): Promise<{ success: boolean; rider?: Rider; error?: string }> {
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
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function uploadRiderDocument(
  doc_type: RiderDocType,
  file_name: string,
  file_url: string,
  expiry_date?: string
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/documents/upload`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ doc_type, file_name, file_url, expiry_date }),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function uploadRiderFile(docType: RiderDocType, file: File) {
  const response = await fetch(`${API_BASE}/rider/documents/upload-url`, {
    method: "POST", headers: getHeaders(),
    body: JSON.stringify({ fileName: file.name, contentType: file.type, size: file.size }),
  });
  const signed = await response.json();
  if (!response.ok || !signed.success) return { success: false, error: signed.error || "Could not start upload." };
  const { error } = await supabase.storage.from("rider-documents").uploadToSignedUrl(signed.path, signed.token, file, { contentType: file.type });
  if (error) return { success: false, error: "Upload failed. Please retry." };
  return uploadRiderDocument(docType, file.name, `storage://rider-documents/${signed.path}`);
}

export async function submitRiderKyc(formData: Record<string, any>): Promise<{ success: boolean; message?: string; rider?: Rider; error?: string }> {
  try {
    const draft = await saveRiderKycDraft(formData);
    if (!draft.success) return draft;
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
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// ─── AVAILABILITY & LOCATION ────────────────────────────────────────────────

export async function toggleRiderOnline(is_online?: boolean): Promise<{ success: boolean; is_online?: boolean; message?: string; error?: string }> {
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
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function updateRiderLocation(coords: {
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
  heading?: number;
  order_id?: number;
}): Promise<{ success: boolean; h3Cell?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/location/update`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(coords),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// ─── DELIVERY OFFERS & ACTIVE DELIVERY ──────────────────────────────────────

export async function fetchDeliveryOffers(): Promise<{ success: boolean; offers?: DeliveryOffer[]; isOnline?: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/offers`, {
      method: "GET",
      headers: getHeaders(),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function acceptDeliveryOffer(orderId: number): Promise<{ success: boolean; message?: string; orderId?: number; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/offers/${orderId}/accept`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({}),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function declineDeliveryOffer(orderId: number): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/offers/${orderId}/decline`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({}),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function fetchActiveDelivery(): Promise<{ success: boolean; activeDelivery?: ActiveDelivery | null; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/active-delivery`, {
      method: "GET",
      headers: getHeaders(),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function updateDeliveryStatus(
  orderId: number,
  status: string,
  delivery_otp?: string,
  proof_photo_url?: string
): Promise<{ success: boolean; status?: string; earningCredited?: number; message?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/deliveries/${orderId}/status`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ status, delivery_otp, proof_photo_url }),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function reportDeliveryFailure(orderId: number, reason: string): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/deliveries/${orderId}/failed`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ reason }),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// ─── EARNINGS & PAYOUTS ─────────────────────────────────────────────────────

export async function fetchRiderEarnings(): Promise<{ success: boolean; data?: RiderEarningsData; error?: string }> {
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
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function requestRiderPayout(amount: number): Promise<{ success: boolean; message?: string; payoutNumber?: string; remainingBalance?: number; error?: string }> {
  try {
    const key = `rider-payout:${getStoredRider()?.id}:${amount}`;
    const requestKey = sessionStorage.getItem(key) || crypto.randomUUID();
    sessionStorage.setItem(key, requestKey);
    const res = await fetch(`${API_BASE}/rider/payouts/request`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ amount, requestKey }),
    });
    const data = await res.json();
    if (data.success) sessionStorage.removeItem(key);
    return data;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// ─── SUPPORT TICKETS & EMERGENCY SOS ───────────────────────────────────────

export async function createRiderSupportTicket(data: {
  category: string;
  subject: string;
  description: string;
  order_id?: number;
}): Promise<{ success: boolean; ticketNumber?: string; message?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/support/ticket`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function fetchRiderSupportTickets(): Promise<{ success: boolean; tickets?: RiderSupportTicket[]; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/support/tickets`, {
      method: "GET",
      headers: getHeaders(),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function triggerRiderSos(coords?: { latitude: number; longitude: number }): Promise<{ success: boolean; message?: string; emergencyContact?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/rider/support/sos`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(coords || {}),
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
