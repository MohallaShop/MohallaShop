import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState, useRef } from "react";
import { apiFetchTracking } from "@/lib/api";
const ACTIVE_STATUSES = new Set([
    "placed",
    "pending_seller_confirmation",
    "accepted",
    "confirmed",
    "preparing",
    "processing",
    "ready",
    "ready_for_pickup",
    "rider_assigned",
    "picked_up",
    "out_for_delivery",
    "delivered",
]);
export default function ActiveOrderFloatingBar({ currentView, onTrackOrder, userId, completedOrderId, isNavVisible = true, hasCartItems = false, onActiveOrderChange, }) {
    const [activeOrder, setActiveOrder] = useState(null);
    const [dismissed, setDismissed] = useState(false);
    const [isDesktop, setIsDesktop] = useState(() => {
        if (typeof window === "undefined")
            return false;
        return window.matchMedia("(min-width: 640px)").matches;
    });
    useEffect(() => {
        if (typeof window === "undefined")
            return;
        const mql = window.matchMedia("(min-width: 640px)");
        setIsDesktop(mql.matches);
        const handler = (e) => setIsDesktop(e.matches);
        mql.addEventListener("change", handler);
        return () => mql.removeEventListener("change", handler);
    }, []);
    const pollingTimerRef = useRef(null);
    // User Requirement: Live tracking status pill ONLY shows on the index/home page ("home")
    const isVisible = currentView === "home" && !!activeOrder && !dismissed;
    useEffect(() => {
        onActiveOrderChange?.(isVisible);
    }, [isVisible, onActiveOrderChange]);
    useEffect(() => {
        let isMounted = true;
        async function checkActiveOrder() {
            if (dismissed)
                return;
            // 1. Check completedOrderId or localStorage last order
            let candidateId = completedOrderId;
            if (!candidateId) {
                try {
                    const stored = localStorage.getItem("MohallShop.active_order_id");
                    if (stored)
                        candidateId = stored;
                }
                catch { }
            }
            // If we don't have a known candidate ID, check user orders endpoint
            if (!candidateId && userId) {
                try {
                    const res = await fetch(`/api/orders?userId=${encodeURIComponent(String(userId))}`, {
                        headers: { "X-User-Id": String(userId) },
                    });
                    if (res.ok) {
                        const data = await res.json();
                        const orders = data.orders || [];
                        const active = orders.find((o) => ACTIVE_STATUSES.has((o.order_status || o.status || "").toLowerCase()));
                        if (active) {
                            candidateId = active.id || active.order_number;
                        }
                    }
                }
                catch { }
            }
            if (!candidateId) {
                if (isMounted)
                    setActiveOrder(null);
                return;
            }
            // 2. Fetch tracking details for the candidate order
            try {
                const tracking = await apiFetchTracking(candidateId);
                if (!isMounted)
                    return;
                const rawStatus = (tracking.status || tracking.order_status || "").toLowerCase();
                if (ACTIVE_STATUSES.has(rawStatus)) {
                    // Extract product names if available
                    let productSummary = "";
                    if (Array.isArray(tracking.items) && tracking.items.length > 0) {
                        const firstItem = tracking.items[0];
                        const firstName = firstItem.product_name || firstItem.name || "";
                        if (tracking.items.length > 1) {
                            productSummary = `${firstName} + ${tracking.items.length - 1} more`;
                        }
                        else {
                            productSummary = firstName;
                        }
                    }
                    setActiveOrder({
                        orderId: tracking.orderId || candidateId,
                        orderNumber: tracking.orderNumber || String(candidateId),
                        status: rawStatus,
                        shopName: tracking.shop?.name || tracking.shopName || "Mohalla Store",
                        productName: productSummary,
                    });
                    try {
                        localStorage.setItem("MohallShop.active_order_id", String(candidateId));
                    }
                    catch { }
                }
                else {
                    setActiveOrder(null);
                    try {
                        localStorage.removeItem("MohallShop.active_order_id");
                    }
                    catch { }
                }
            }
            catch {
                if (isMounted)
                    setActiveOrder(null);
            }
        }
        checkActiveOrder();
        pollingTimerRef.current = setInterval(checkActiveOrder, 7000);
        return () => {
            isMounted = false;
            if (pollingTimerRef.current)
                clearInterval(pollingTimerRef.current);
        };
    }, [completedOrderId, userId, dismissed]);
    // Auto-dismiss 8 seconds after order is delivered
    useEffect(() => {
        if (activeOrder?.status === "delivered") {
            const timer = setTimeout(() => {
                setDismissed(true);
                setActiveOrder(null);
                try {
                    localStorage.removeItem("MohallShop.active_order_id");
                }
                catch { }
            }, 8000);
            return () => clearTimeout(timer);
        }
    }, [activeOrder?.status]);
    if (!isVisible || !activeOrder) {
        return null;
    }
    // Animation & icon configuration for statuses
    const getStatusDisplay = (status) => {
        switch (status) {
            case "delivered":
                return {
                    icon: "🎉",
                    title: "Order Delivered",
                    pulseColor: "bg-emerald-400",
                    iconAnim: "animate-bounce",
                    statusColor: "text-emerald-400",
                };
            case "out_for_delivery":
            case "picked_up":
                return {
                    icon: "🛵",
                    title: "Out for Delivery",
                    pulseColor: "bg-emerald-400",
                    iconAnim: "animate-pulse",
                    statusColor: "text-emerald-300",
                };
            case "ready":
            case "ready_for_pickup":
                return {
                    icon: "🥡",
                    title: "Order Prepared",
                    pulseColor: "bg-blue-400",
                    iconAnim: "animate-pulse",
                    statusColor: "text-blue-300",
                };
            case "preparing":
            case "processing":
            case "accepted":
            case "confirmed":
                return {
                    icon: "🍲",
                    title: "Order Prepared",
                    pulseColor: "bg-amber-400",
                    iconAnim: "animate-bounce",
                    statusColor: "text-amber-300",
                };
            default:
                return {
                    icon: "⏳",
                    title: "Order Placed",
                    pulseColor: "bg-purple-400",
                    iconAnim: "animate-pulse",
                    statusColor: "text-purple-300",
                };
        }
    };
    const statusConfig = getStatusDisplay(activeOrder.status);
    return (_jsx("div", { className: "fixed left-3 right-3 sm:left-auto sm:right-6 sm:w-[390px] z-40 transition-all duration-300", style: {
            bottom: isDesktop
                ? "1.5rem"
                : isNavVisible === false
                    ? "calc(env(safe-area-inset-bottom, 0px) + 10px)"
                    : "calc(64px + env(safe-area-inset-bottom, 0px) + 10px)",
            transition: "bottom 0.42s cubic-bezier(0.33, 1, 0.68, 1), transform 0.42s cubic-bezier(0.33, 1, 0.68, 1), opacity 0.3s ease",
        }, children: _jsxs("div", { onClick: () => onTrackOrder(activeOrder.orderId), className: "group relative flex items-center justify-between gap-2.5 py-2 px-3 sm:py-2.5 sm:px-3.5 bg-gradient-to-r from-[#170E38] via-[#23124E] to-[#170E38] border border-purple-400/35 rounded-2xl cursor-pointer hover:border-purple-300/60 transition-all duration-200 overflow-hidden", children: [_jsx("div", { className: "absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-purple-300/50 to-transparent" }), _jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsxs("div", { className: "relative flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-900/70 border border-purple-400/40 flex items-center justify-center text-base sm:text-lg shadow-inner", children: [_jsx("span", { className: `inline-block ${statusConfig.iconAnim}`, children: statusConfig.icon }), _jsx("span", { className: `absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${statusConfig.pulseColor} animate-ping` }), _jsx("span", { className: `absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${statusConfig.pulseColor}` })] }), _jsxs("div", { className: "min-w-0 flex flex-col justify-center", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: "font-extrabold text-white text-xs sm:text-[13px] leading-tight", children: statusConfig.title }), _jsx("span", { className: "text-[10px] text-purple-300/80 font-bold", children: "\u203A" })] }), _jsxs("p", { className: "text-[10.5px] sm:text-[11px] text-purple-200/90 truncate font-medium leading-tight mt-0.5", children: [activeOrder.productName ? `${activeOrder.productName} • ` : "", _jsx("span", { className: "text-white/80", children: activeOrder.shopName })] })] })] }), _jsx("button", { type: "button", onClick: (e) => {
                        e.stopPropagation();
                        setDismissed(true);
                    }, className: "w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 text-white/80 hover:text-white flex items-center justify-center text-xs font-bold transition-all border border-white/15 cursor-pointer flex-shrink-0", title: "Dismiss tracker", "aria-label": "Dismiss tracker", children: "\u2715" })] }) }));
}
