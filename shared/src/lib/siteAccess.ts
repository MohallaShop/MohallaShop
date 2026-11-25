import { API_BASE } from "./http";

export async function apiVerifySitePassword(
  password: string,
): Promise<{ success: boolean; error?: string; token?: string }> {
  try {
    const res = await fetch(`${API_BASE}/site-access/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        error: data.error || "Incorrect password. Please try again.",
      };
    }
    if (data.success) return { success: true, token: data.token };
    return {
      success: false,
      error: data.error || "Incorrect password. Please try again.",
    };
  } catch {
    return {
      success: false,
      error: "Unable to verify password. Please check your network connection and try again.",
    };
  }
}
