// ─── MohallShop Wallet Service ──────────────────────────────────────────
export function getWalletStorageKey(userId) {
    const sanitizedId = userId ? String(userId).trim() : "guest";
    return `MohallShop.wallet_${sanitizedId}`;
}
/**
 * Retrieve current wallet state for user.
 * Defaults strictly to 0.00 balance and empty transaction list.
 */
export function getWalletData(userId) {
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
    }
    catch {
        return { balance: 0, transactions: [] };
    }
}
/**
 * Sync wallet balance and transaction ledger with the backend server.
 */
export async function syncWalletWithServer(userId) {
    if (!userId)
        return getWalletData(userId);
    try {
        const res = await fetch(`/api/wallet?userId=${encodeURIComponent(String(userId))}`, {
            headers: { "x-user-id": String(userId) },
        });
        if (res.ok) {
            const data = await res.json();
            if (data.success) {
                const serverTransactions = (data.transactions || []).map((t) => ({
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
                const synced = {
                    balance: Number(data.balance) || 0,
                    transactions: serverTransactions,
                };
                const key = getWalletStorageKey(userId);
                localStorage.setItem(key, JSON.stringify(synced));
                if (typeof window !== "undefined") {
                    window.dispatchEvent(new Event("MohallShop:wallet_updated"));
                }
                return synced;
            }
        }
    }
    catch (err) {
        console.warn("Wallet sync failed:", err);
    }
    return getWalletData(userId);
}
/**
 * Add money to wallet.
 */
export function addWalletFunds(userId, amount, method = "UPI") {
    const current = getWalletData(userId);
    const cleanAmt = Math.round(amount * 100) / 100;
    if (cleanAmt <= 0)
        return current;
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
    const newTx = {
        id: `tx-topup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: "credit",
        amount: cleanAmt,
        title: `Added via ${method}`,
        description: "Online Wallet Top-up",
        date: dateStr,
        status: "success",
    };
    const updated = {
        balance: Math.round((current.balance + cleanAmt) * 100) / 100,
        transactions: [newTx, ...current.transactions],
    };
    try {
        const key = getWalletStorageKey(userId);
        localStorage.setItem(key, JSON.stringify(updated));
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("MohallShop:wallet_updated"));
        }
    }
    catch { }
    // Authoritative server-side wallet topup
    if (userId) {
        fetch("/api/wallet/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-user-id": String(userId),
            },
            body: JSON.stringify({
                userId: String(userId),
                amount: cleanAmt,
                description: `Top-up via ${method}`,
            }),
        })
            .then((res) => res.json())
            .then((data) => {
            if (data.success && typeof data.balance === "number") {
                const synced = {
                    ...updated,
                    balance: data.balance,
                };
                const key = getWalletStorageKey(userId);
                localStorage.setItem(key, JSON.stringify(synced));
                if (typeof window !== "undefined") {
                    window.dispatchEvent(new Event("MohallShop:wallet_updated"));
                }
            }
        })
            .catch(() => { });
    }
    return updated;
}
/**
 * Deduct funds from wallet (e.g. for order payment).
 */
export function deductWalletFunds(userId, amount, orderNumber) {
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
    const newTx = {
        id: `tx-pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: "debit",
        amount: cleanAmt,
        title: `Payment for Order #${orderNumber}`,
        description: "MohallShop Checkout",
        date: dateStr,
        status: "success",
    };
    const updated = {
        balance: Math.round((current.balance - cleanAmt) * 100) / 100,
        transactions: [newTx, ...current.transactions],
    };
    try {
        const key = getWalletStorageKey(userId);
        localStorage.setItem(key, JSON.stringify(updated));
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("MohallShop:wallet_updated"));
        }
    }
    catch { }
    return true;
}
/**
 * Refund funds into customer wallet (e.g. from Order Details support refund).
 */
export function refundToWallet(userId, amount, orderNumber) {
    const current = getWalletData(userId);
    const cleanAmt = Math.round(amount * 100) / 100;
    if (cleanAmt <= 0)
        return current;
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
    const newTx = {
        id: `tx-refund-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: "credit",
        amount: cleanAmt,
        title: `Refund for Order #${orderNumber}`,
        description: "MohallaShop Customer Support Refund",
        date: dateStr,
        status: "success",
    };
    const updated = {
        balance: Math.round((current.balance + cleanAmt) * 100) / 100,
        transactions: [newTx, ...current.transactions],
    };
    try {
        const key = getWalletStorageKey(userId);
        localStorage.setItem(key, JSON.stringify(updated));
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("MohallShop:wallet_updated"));
        }
    }
    catch { }
    // Also sync to server if userId is present
    if (userId) {
        fetch("/api/wallet/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-user-id": String(userId),
            },
            body: JSON.stringify({
                userId: String(userId),
                amount: cleanAmt,
                description: `Refund for Order #${orderNumber}`,
            }),
        }).catch(() => { });
    }
    return updated;
}
