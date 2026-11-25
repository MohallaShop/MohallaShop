import { apiFetch as fetch } from "@shared/lib/http";
import React, { useEffect, useState, useRef } from "react";
import { apiFetchTracking } from "@/lib/api";

type ActiveOrderData = {
  orderId: number | string;
  orderNumber: string;
  status: string;
  shopName: string;
  productName?: string;
};

type ActiveOrderFloatingBarProps = {
  currentView: string;
  onTrackOrder: (orderId: number | string) => void;
  userId?: number | string | null;
  completedOrderId?: number | string | null;
  isNavVisible?: boolean;
  hasCartItems?: boolean;
  onActiveOrderChange?: (hasActiveOrder: boolean) => void;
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
  "delivered",
]);

export default function ActiveOrderFloatingBar({
  currentView,
  onTrackOrder,
  userId,
  completedOrderId,
  isNavVisible = true,
  hasCartItems = false,
  onActiveOrderChange,
}: ActiveOrderFloatingBarProps) {
  const [activeOrder, setActiveOrder] = useState<ActiveOrderData | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(min-width: 640px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(min-width: 640px)");
    setIsDesktop(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);
  const pollingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // User Requirement: Live tracking status pill ONLY shows on the index/home page ("home")
  const isVisible = currentView === "home" && !!activeOrder && !dismissed;

  useEffect(() => {
    onActiveOrderChange?.(isVisible);
  }, [isVisible, onActiveOrderChange]);

  useEffect(() => {
    let isMounted = true;
    let busy = false;
    if (!userId || currentView !== "home" || dismissed) { setActiveOrder(null); return; }

    async function checkActiveOrder() {
      if (busy || !isMounted || document.hidden) return;
      busy = true;
      try {

      // 1. Check completedOrderId or localStorage last order
      let candidateId = completedOrderId;
      if (!candidateId) {
        try {
          const stored = localStorage.getItem("MohallShop.active_order_id");
          if (stored) candidateId = stored;
        } catch { }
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
          } else if ([401, 403].includes(res.status)) {
            if (pollingTimerRef.current) clearInterval(pollingTimerRef.current);
            return;
          }
        } catch { }
      }

      if (!candidateId) {
        if (isMounted) setActiveOrder(null);
        if (pollingTimerRef.current) clearInterval(pollingTimerRef.current);
        return;
      }

      // 2. Fetch tracking details for the candidate order
      try {
        const tracking = await apiFetchTracking(candidateId);
        if (!isMounted) return;

        const rawStatus = (tracking.status || tracking.order_status || "").toLowerCase();
        if (ACTIVE_STATUSES.has(rawStatus)) {
          // Extract product names if available
          let productSummary = "";
          if (Array.isArray(tracking.items) && tracking.items.length > 0) {
            const firstItem = tracking.items[0];
            const firstName = firstItem.product_name || firstItem.name || "";
            if (tracking.items.length > 1) {
              productSummary = `${firstName} + ${tracking.items.length - 1} more`;
            } else {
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
          } catch { }
        } else {
          setActiveOrder(null);
          try {
            localStorage.removeItem("MohallShop.active_order_id");
          } catch { }
        }
      } catch (error: any) {
        if (isMounted) setActiveOrder(null);
        if ([401, 403, 404].includes(error?.status) && pollingTimerRef.current) clearInterval(pollingTimerRef.current);
      }
      } finally { busy = false; }
    }

    checkActiveOrder();
    pollingTimerRef.current = setInterval(checkActiveOrder, 7000);

    return () => {
      isMounted = false;
      if (pollingTimerRef.current) clearInterval(pollingTimerRef.current);
    };
  }, [completedOrderId, userId, dismissed, currentView]);

  // Auto-dismiss 8 seconds after order is delivered
  useEffect(() => {
    if (activeOrder?.status === "delivered") {
      const timer = setTimeout(() => {
        setDismissed(true);
        setActiveOrder(null);
        try {
          localStorage.removeItem("MohallShop.active_order_id");
        } catch { }
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [activeOrder?.status]);

  if (!isVisible || !activeOrder) {
    return null;
  }

  // Animation & icon configuration for statuses
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case "delivered":
        return {
          icon: "🎉",
          title: "Order Delivered",
          pulseColor: "activeorderfloatingbar__text-002",
          iconAnim: "activeorderfloatingbar__text-003",
          statusColor: "activeorderfloatingbar__text-004",
        };
      case "out_for_delivery":
      case "picked_up":
        return {
          icon: "🛵",
          title: "Out for Delivery",
          pulseColor: "activeorderfloatingbar__text-002",
          iconAnim: "activeorderfloatingbar__text-005",
          statusColor: "activeorderfloatingbar__text-006",
        };
      case "ready":
      case "ready_for_pickup":
        return {
          icon: "🥡",
          title: "Order Prepared",
          pulseColor: "activeorderfloatingbar__text-007",
          iconAnim: "activeorderfloatingbar__text-005",
          statusColor: "activeorderfloatingbar__text-008",
        };
      case "preparing":
      case "processing":
      case "accepted":
      case "confirmed":
        return {
          icon: "🍲",
          title: "Order Prepared",
          pulseColor: "activeorderfloatingbar__text-009",
          iconAnim: "activeorderfloatingbar__text-003",
          statusColor: "activeorderfloatingbar__text-010",
        };
      default:
        return {
          icon: "⏳",
          title: "Order Placed",
          pulseColor: "activeorderfloatingbar__text-011",
          iconAnim: "activeorderfloatingbar__text-005",
          statusColor: "activeorderfloatingbar__text-012",
        };
    }
  };

  const statusConfig = getStatusDisplay(activeOrder.status);

  return (
    <div
      className="activeorderfloatingbar__container-001"
      style={{
        bottom: isDesktop
          ? "1.5rem"
          : isNavVisible === false
            ? "calc(env(safe-area-inset-bottom, 0px) + 10px)"
            : "calc(64px + env(safe-area-inset-bottom, 0px) + 10px)",
        transition:
          "bottom 0.42s cubic-bezier(0.33, 1, 0.68, 1), transform 0.42s cubic-bezier(0.33, 1, 0.68, 1), opacity 0.3s ease",
      }}
    >
      <div
        onClick={() => onTrackOrder(activeOrder.orderId)}
        className="activeorderfloatingbar__layout-001"
      >
        {/* Subtle animated light gleam across top */}
        <div className="activeorderfloatingbar__container-002" />

        {/* Left: Animated Status Icon */}
        <div className="activeorderfloatingbar__layout-002">
          <div className="activeorderfloatingbar__layout-003">
            <span className={`activeorderfloatingbar__text-001 ${statusConfig.iconAnim}`}>
              {statusConfig.icon}
            </span>
            <span
              className={`activeorderfloatingbar__status-badge-001 ${statusConfig.pulseColor} activeorderfloatingbar__text-013`}
            />
            <span
              className={`activeorderfloatingbar__status-badge-001 ${statusConfig.pulseColor}`}
            />
          </div>

          {/* Middle: Order Status & Product + Shop Name (No Self Pickup, compact 2 lines) */}
          <div className="activeorderfloatingbar__layout-004">
            <div className="activeorderfloatingbar__layout-005">
              <span className="activeorderfloatingbar__text-014">
                {statusConfig.title}
              </span>
              <span className="activeorderfloatingbar__text-015">›</span>
            </div>
            <p className="activeorderfloatingbar__copy-001">
              {activeOrder.productName ? `${activeOrder.productName} • ` : ""}
              <span className="activeorderfloatingbar__text-016">{activeOrder.shopName}</span>
            </p>
          </div>
        </div>

        {/* Right: Square Close Button (Larger, Square) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setDismissed(true);
          }}
          className="activeorderfloatingbar__action-button-001"
          title="Dismiss tracker"
          aria-label="Dismiss tracker"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
