// ─── MohallaMart Wallet Service ──────────────────────────────────────────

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
  return `mohallamart.wallet_${sanitizedId}`;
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
 * Add money to wallet.
 */
export function addWalletFunds(
  userId: string | number | null | undefined,
  amount: number,
  method = "UPI",
): WalletData {
  const current = getWalletData(userId);
  const cleanAmt = Math.round(amount * 100) / 100;
  if (cleanAmt <= 0) return current;

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const newTx: WalletTransaction = {
    id: `tx-topup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: "credit",
    amount: cleanAmt,
    title: `Added via ${method}`,
    description: "Online Wallet Top-up",
    date: dateStr,
    status: "success",
  };

  const updated: WalletData = {
    balance: Math.round((current.balance + cleanAmt) * 100) / 100,
    transactions: [newTx, ...current.transactions],
  };

  try {
    const key = getWalletStorageKey(userId);
    localStorage.setItem(key, JSON.stringify(updated));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("mohallamart:wallet_updated"));
    }
  } catch {}

  return updated;
}

/**
 * Deduct funds from wallet (e.g. for order payment).
 */
export function deductWalletFunds(
  userId: string | number | null | undefined,
  amount: number,
  orderNumber: string,
): boolean {
  const current = getWalletData(userId);
  const cleanAmt = Math.round(amount * 100) / 100;
  if (cleanAmt <= 0 || current.balance < cleanAmt) {
    return false;
  }

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const newTx: WalletTransaction = {
    id: `tx-pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: "debit",
    amount: cleanAmt,
    title: `Payment for Order #${orderNumber}`,
    description: "MohallaMart Checkout",
    date: dateStr,
    status: "success",
  };

  const updated: WalletData = {
    balance: Math.round((current.balance - cleanAmt) * 100) / 100,
    transactions: [newTx, ...current.transactions],
  };

  try {
    const key = getWalletStorageKey(userId);
    localStorage.setItem(key, JSON.stringify(updated));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("mohallamart:wallet_updated"));
    }
  } catch {}

  return true;
}
