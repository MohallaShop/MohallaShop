import React, { useEffect, useState, useRef } from "react";
import { apiFetchTracking } from "@/lib/api";

type ActiveOrderData = {
  orderId: number | string;
  orderNumber: string;
  status: string;
  shopName: string;
  estimatedDelivery?: string;
  itemCount?: number;
};

type ActiveOrderFloatingBarProps = {
  currentView: string;
  onTrackOrder: (orderId: number | string) => void;
  userId?: number | string | null;
  completedOrderId?: number | string | null;
};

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
]);

export default function ActiveOrderFloatingBar({
  currentView,
  onTrackOrder,
  userId,
  completedOrderId,
}: ActiveOrderFloatingBarProps) {
  const [activeOrder, setActiveOrder] = useState<ActiveOrderData | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const pollingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Don't show inside checkout/payment, tracking page itself, or login/seller portals
  const isHiddenView =
    currentView === "track-order" ||
    currentView === "payment" ||
    currentView === "order-confirmation" ||
    currentView === "login" ||
    currentView === "register" ||
    currentView === "seller" ||
    currentView === "admin";

  useEffect(() => {
    let isMounted = true;

    async function checkActiveOrder() {
      if (dismissed) return;

      // 1. Check completedOrderId or localStorage last order
      let candidateId = completedOrderId;
      if (!candidateId) {
        try {
          const stored = localStorage.getItem("mohallamart.active_order_id");
          if (stored) candidateId = stored;
        } catch {}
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
            const active = orders.find((o: any) =>
              ACTIVE_STATUSES.has((o.order_status || o.status || "").toLowerCase())
            );
            if (active) {
              candidateId = active.id || active.order_number;
            }
          }
        } catch {}
      }

      if (!candidateId) {
        if (isMounted) setActiveOrder(null);
        return;
      }

      // 2. Fetch tracking details for the candidate order
      try {
        const tracking = await apiFetchTracking(candidateId);
        if (!isMounted) return;

        const rawStatus = (tracking.status || tracking.order_status || "").toLowerCase();
        if (ACTIVE_STATUSES.has(rawStatus)) {
          setActiveOrder({
            orderId: tracking.orderId || candidateId,
            orderNumber: tracking.orderNumber || String(candidateId),
            status: rawStatus,
            shopName: tracking.shop?.name || tracking.shopName || "Mohalla Store",
            estimatedDelivery: tracking.estimatedDelivery || "10–15 mins",
          });
          try {
            localStorage.setItem("mohallamart.active_order_id", String(candidateId));
          } catch {}
        } else {
          // Order is delivered or cancelled
          setActiveOrder(null);
          try {
            localStorage.removeItem("mohallamart.active_order_id");
          } catch {}
        }
      } catch {
        if (isMounted) setActiveOrder(null);
      }
    }

    checkActiveOrder();

    // Poll status every 8 seconds like Swiggy live updates
    pollingTimerRef.current = setInterval(checkActiveOrder, 8000);

    return () => {
      isMounted = false;
      if (pollingTimerRef.current) clearInterval(pollingTimerRef.current);
    };
  }, [completedOrderId, userId, dismissed]);

  if (isHiddenView || !activeOrder || dismissed) {
    return null;
  }

  // Format Swiggy-like status badge & icon
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "out_for_delivery":
      case "picked_up":
        return {
          icon: "🛵",
          title: "Out for Delivery",
          sub: "Delivery partner is on the way to you",
          pulseColor: "bg-emerald-400",
          badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
        };
      case "ready":
      case "ready_for_pickup":
        return {
          icon: "🥡",
          title: "Order Ready",
          sub: "Packed & waiting for rider pickup",
          pulseColor: "bg-blue-400",
          badgeColor: "bg-blue-500/20 text-blue-300 border-blue-400/40",
        };
      case "preparing":
      case "processing":
        return {
          icon: "👨‍🍳",
          title: "Preparing Order",
          sub: "Store is hygienically packing items",
          pulseColor: "bg-amber-400",
          badgeColor: "bg-amber-500/20 text-amber-300 border-amber-400/40",
        };
      case "accepted":
      case "confirmed":
        return {
          icon: "✅",
          title: "Order Accepted",
          sub: "Store confirmed • Preparing soon",
          pulseColor: "bg-purple-400",
          badgeColor: "bg-purple-500/20 text-purple-300 border-purple-400/40",
        };
      default:
        return {
          icon: "⏳",
          title: "Order Placed",
          sub: "Waiting for store confirmation",
          pulseColor: "bg-indigo-400",
          badgeColor: "bg-indigo-500/20 text-indigo-300 border-indigo-400/40",
        };
    }
  };

  const statusConfig = getStatusDisplay(activeOrder.status);

  return (
    <div
      className="fixed bottom-[64px] sm:bottom-[70px] md:bottom-5 left-3 right-3 sm:left-auto sm:right-6 sm:w-[410px] z-40 transition-all duration-300 transform translate-y-0"
      style={{
        boxShadow: "0 10px 30px -5px rgba(27, 10, 66, 0.45), 0 0 15px rgba(108, 43, 217, 0.25)",
      }}
    >
      <div
        onClick={() => onTrackOrder(activeOrder.orderId)}
        className="group relative flex items-center justify-between gap-3 p-3.5 bg-gradient-to-r from-[#170E38]/95 via-[#23124E]/95 to-[#170E38]/95 backdrop-blur-md border border-purple-400/35 rounded-2xl cursor-pointer hover:border-purple-300/60 transition-all duration-200 overflow-hidden"
      >
        {/* Subtle animated light gleam across top */}
        <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-purple-300/50 to-transparent" />

        {/* Left: Animated Status Icon with Pulsing Halo */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex-shrink-0 w-10 h-10 rounded-xl bg-purple-900/60 border border-purple-400/40 flex items-center justify-center text-xl shadow-inner">
            <span>{statusConfig.icon}</span>
            <span
              className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${statusConfig.pulseColor} animate-ping`}
            />
            <span
              className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${statusConfig.pulseColor}`}
            />
          </div>

          {/* Middle: Order info */}
          <div className="min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-white text-[13px] sm:text-[14px] leading-tight">
                {statusConfig.title}
              </span>
              <span
                className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-md border ${statusConfig.badgeColor}`}
              >
                {activeOrder.estimatedDelivery || "10–15m"}
              </span>
            </div>
            <p className="text-[11px] text-purple-200/90 truncate mt-0.5 font-medium leading-tight">
              {activeOrder.shopName} • {statusConfig.sub}
            </p>
          </div>
        </div>

        {/* Right: Swiggy-style Track Order CTA + Dismiss */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            className="flex items-center gap-1 px-3 py-1.5 bg-[#6C2BD9] hover:bg-[#5B21B6] active:scale-95 text-white font-bold text-xs rounded-xl shadow-md transition-all whitespace-nowrap cursor-pointer"
          >
            <span>Track</span>
            <span className="text-[14px] leading-none transition-transform group-hover:translate-x-0.5">›</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDismissed(true);
            }}
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white flex items-center justify-center text-[10px] cursor-pointer transition-colors"
            title="Dismiss tracker"
            aria-label="Dismiss tracker"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
