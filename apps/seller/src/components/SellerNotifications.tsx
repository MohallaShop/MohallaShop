import React, { useState } from "react";
import type { SellerNotification } from "@/types/seller";

interface SellerNotificationsProps {
  onNavigateTab?: (tab: string) => void;
  onNavigate?: (tab: string) => void;
}

const INITIAL_NOTIFICATIONS: SellerNotification[] = [
  {
    id: "NOTIF-1",
    type: "order",
    title: "New Incoming Order #MM-2026-104",
    message: "A customer placed an order of 3 items (₹450). Please prepare the order.",
    timestamp: "10 mins ago",
    read: false,
    link_tab: "orders",
  },
  {
    id: "NOTIF-2",
    type: "stock",
    title: "Low Stock Alert: Aashirvaad Shudh Chakki Atta",
    message: "Stock has fallen below 5 units. Please restock to avoid missed orders.",
    timestamp: "1 hour ago",
    read: false,
    link_tab: "inventory",
  },
  {
    id: "NOTIF-3",
    type: "payment",
    title: "Daily Payout Settled Successfully",
    message: "₹4,250 has been deposited to your State Bank of India account ending in 1234.",
    timestamp: "Today, 06:00 AM",
    read: true,
    link_tab: "earnings",
  },
  {
    id: "NOTIF-4",
    type: "verification",
    title: "Aadhaar Card Verification Approved",
    message: "Your identity documents have been verified by the MohallaShop compliance team.",
    timestamp: "Yesterday",
    read: true,
    link_tab: "documents",
  },
  {
    id: "NOTIF-5",
    type: "system",
    title: "Store Online & Active in Morena",
    message: "Your shop is active and open for neighborhood customer orders.",
    timestamp: "2 days ago",
    read: true,
    link_tab: "store",
  },
];

export const SellerNotifications: React.FC<SellerNotificationsProps> = ({ onNavigateTab, onNavigate }) => {
  const navigate = onNavigateTab || onNavigate || (() => { });
  const [notifications, setNotifications] = useState<SellerNotification[]>(() => {
    try {
      const stored = localStorage.getItem("MohallShop_seller_notifications");
      return stored ? JSON.parse(stored) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [activeFilter, setActiveFilter] = useState<"all" | "unread">("all");

  const saveNotifications = (updated: SellerNotification[]) => {
    setNotifications(updated);
    try {
      localStorage.setItem("MohallShop_seller_notifications", JSON.stringify(updated));
    } catch { }
  };

  const handleMarkRead = (id: string) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    saveNotifications(updated);
  };

  const handleMarkAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    saveNotifications(updated);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    if (activeFilter === "unread") return !n.read;
    return true;
  });

  return (
    <div className="seller-spacing-space-y-5 seller-sizing-w-full seller-sizing-max-w-1560px">
      {/* Header */}
      <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-3">
        <div>
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
            <h2 className="seller-color-text-xl seller-type-font-bold seller-type-font-display seller-color-text-1e1b4b">Notification Center</h2>
            {unreadCount > 0 && (
              <span className="seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-type-bg-red-500 seller-color-text-white seller-color-text-10px seller-type-font-bold">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5">
            Real-time updates on orders, low stock, payments and account status.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="seller-type-text-xs seller-type-font-bold seller-color-text-5b21f5 seller-hover-utility-underline seller-interaction-cursor-pointer seller-layout-self-start seller-sm-layout-self-auto"
          >
            ✓ Mark all as read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
        <button
          type="button"
          onClick={() => setActiveFilter("all")}
          className={`seller-spacing-px-3-5 seller-spacing-py-1-5 seller-surface-rounded-xl seller-type-text-xs seller-type-font-semibold seller-interaction-transition-all seller-interaction-cursor-pointer ${activeFilter === "all"
              ? "seller-type-bg-5b21f5 seller-color-text-white seller-surface-shadow-2xs seller-type-font-bold"
              : "seller-type-bg-white seller-color-text-475569 seller-surface-border seller-color-border-e2e8f0 seller-hover-type-bg-f8fafc"
            }`}
        >
          All Notifications ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("unread")}
          className={`seller-spacing-px-3-5 seller-spacing-py-1-5 seller-surface-rounded-xl seller-type-text-xs seller-type-font-semibold seller-interaction-transition-all seller-interaction-cursor-pointer ${activeFilter === "unread"
              ? "seller-type-bg-5b21f5 seller-color-text-white seller-surface-shadow-2xs seller-type-font-bold"
              : "seller-type-bg-white seller-color-text-475569 seller-surface-border seller-color-border-e2e8f0 seller-hover-type-bg-f8fafc"
            }`}
        >
          Unread Only ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="seller-spacing-p-12 seller-color-text-center seller-type-bg-white seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs">
          <div className="seller-type-text-3xl seller-spacing-mb-2">🔔</div>
          <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b">No notifications right now</h3>
          <p className="seller-type-text-xs seller-color-text-64748b seller-sizing-max-w-sm seller-spacing-mx-auto seller-spacing-mt-1">
            You&apos;re completely up to date. New notifications will appear here.
          </p>
        </div>
      ) : (
        <div className="seller-spacing-space-y-2-5">
          {filtered.map((n) => {
            const iconMap = {
              order: "🛍️",
              stock: "⚠️",
              payment: "💰",
              verification: "📑",
              system: "🌱",
            };

            return (
              <div
                key={n.id}
                className={`seller-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-interaction-transition-all seller-layout-flex seller-layout-items-start seller-layout-justify-between seller-spacing-gap-3 ${n.read
                    ? "seller-type-bg-white seller-color-border-e2e8f0"
                    : "seller-type-bg-f5f3ff seller-color-border-bbf7d0 seller-surface-shadow-2xs"
                  }`}
              >
                <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-3 seller-sizing-min-w-0">
                  <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-white seller-surface-border seller-color-border-e2e8f0 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-lg seller-layout-shrink-0 seller-surface-shadow-2xs">
                    {iconMap[n.type] || "🔔"}
                  </div>
                  <div className="seller-sizing-min-w-0">
                    <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                      <h4 className="seller-type-font-bold seller-type-text-xs seller-sm-type-text-sm seller-color-text-1e1b4b seller-type-truncate">{n.title}</h4>
                      {!n.read && (
                        <span className="seller-sizing-w-2 seller-sizing-h-2 seller-surface-rounded-full seller-type-bg-5b21f5 seller-layout-shrink-0" />
                      )}
                    </div>
                    <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5 seller-type-leading-relaxed">{n.message}</p>
                    <span className="seller-color-text-10px seller-color-text-94a3b8 seller-spacing-mt-1 seller-layout-block">{n.timestamp}</span>
                  </div>
                </div>

                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-layout-shrink-0">
                  {n.link_tab && (
                    <button
                      type="button"
                      onClick={() => {
                        handleMarkRead(n.id);
                        navigate(n.link_tab!);
                      }}
                      className="seller-spacing-px-3 seller-spacing-py-1 seller-surface-rounded-lg seller-type-bg-white seller-surface-border seller-color-border-e2e8f0 seller-hover-color-border-5b21f5 seller-type-text-xs seller-type-font-bold seller-color-text-5b21f5 seller-interaction-transition-colors seller-interaction-cursor-pointer"
                    >
                      View →
                    </button>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      className="seller-spacing-p-1 seller-type-text-xs seller-color-text-94a3b8 seller-hover-color-text-1e1b4b seller-interaction-cursor-pointer"
                      title="Mark as read"
                    >
                      ✓
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
