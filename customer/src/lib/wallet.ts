import { apiFetch as fetch } from "@shared/lib/http";
// ─── MohallShop Wallet Service ──────────────────────────────────────────

export type WalletTransaction = {
  id: string;
  type: "credit" | "debit";
  amount: number;
  title: string;
  description: string;
  date: string;
  status: "success" | "failed";
};

export type WalletData = {
  balance: number;
  transactions: WalletTransaction[];
};

export function getWalletStorageKey(userId?: string | number | null): string {
  const sanitizedId = userId ? String(userId).trim() : "guest";
  return `MohallShop.wallet_${sanitizedId}`;
}

/**
 * Retrieve current wallet state for user.
 * Defaults strictly to 0.00 balance and empty transaction list.
 */
export function getWalletData(userId?: string | number | null): WalletData {
  try {
    const key = getWalletStorageKey(userId);
    const raw = localStorage.getItem(key);
    if (!raw) {
      return { balance: 0, transactions: [] };
    }
    const parsed = JSON.parse(raw);
    return {
      balance: typeof parsed.balance === "number" && !isNaN(parsed.balance) ? parsed.balance : 0,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
    };
  } catch {
    return { balance: 0, transactions: [] };
  }
}

/**
 * Sync wallet balance and transaction ledger with the backend server.
 */
export async function syncWalletWithServer(userId?: string | number | null): Promise<WalletData> {
  if (!userId) return getWalletData(userId);
  try {
    const res = await fetch(`/api/wallet?userId=${encodeURIComponent(String(userId))}`, {
      headers: { "x-user-id": String(userId) },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        const serverTransactions: WalletTransaction[] = (data.transactions || []).map((t: any) => ({
          id: `tx-${t.id}`,
          type: t.type,
          amount: Number(t.amount) || 0,
          title: t.type === "credit" ? "Added via Online Top-up" : t.type === "refund" ? "Order Refund Credited" : "Order Payment",
          description: t.description || "MohallShop Wallet",
          date: t.created_at ? new Date(t.created_at).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }) : "Recent",
          status: "success",
        }));
        const synced: WalletData = {
          balance: Number(data.balance) || 0,
          transactions: serverTransactions,
        };
        const key = getWalletStorageKey(userId);
        localStorage.setItem(key, JSON.stringify(synced));
        return synced;
      }
    }
  } catch (err) {
    console.warn("Wallet sync failed:", err);
  }
  return { balance: 0, transactions: [] };
}

// Credits and refunds must be issued by a verified payment or support transaction.
export function addWalletFunds(_userId: string | number | null | undefined, _amount: number, _method = "UPI"): WalletData {
  throw new Error("Wallet top-up is unavailable until verified online payments are configured.");
}

export function deductWalletFunds(_userId: string | number | null | undefined, _amount: number, _orderNumber: string): boolean {
  return false;
}

export function refundToWallet(_userId: string | number | null | undefined, _amount: number, _orderNumber: string): WalletData {
  throw new Error("Request a refund through order support. Refunds require server approval.");
}
