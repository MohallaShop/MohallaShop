import React, { useState } from "react";
import type { SellerNotification } from "@seller/types/seller";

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
    <div className="sellersellernotifications__container-001">
      {/* Header */}
      <div className="sellersellernotifications__layout-001">
        <div>
          <div className="sellersellernotifications__layout-002">
            <h2 className="sellersellernotifications__heading-001">Notification Center</h2>
            {unreadCount > 0 && (
              <span className="sellersellernotifications__status-badge-001">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="sellersellernotifications__copy-001">
            Real-time updates on orders, low stock, payments and account status.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="sellersellernotifications__action-button-001"
          >
            ✓ Mark all as read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="sellersellernotifications__layout-002">
        <button
          type="button"
          onClick={() => setActiveFilter("all")}
          className={`sellersellernotifications__action-button-002 ${activeFilter === "all"
              ? "sellersellernotifications__action-button-003"
              : "sellersellernotifications__action-button-004"
            }`}
        >
          All Notifications ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("unread")}
          className={`sellersellernotifications__action-button-002 ${activeFilter === "unread"
              ? "sellersellernotifications__action-button-003"
              : "sellersellernotifications__action-button-004"
            }`}
        >
          Unread Only ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="sellersellernotifications__card-001">
          <div className="sellersellernotifications__container-002">🔔</div>
          <h3 className="sellersellernotifications__heading-002">No notifications right now</h3>
          <p className="sellersellernotifications__copy-002">
            You&apos;re completely up to date. New notifications will appear here.
          </p>
        </div>
      ) : (
        <div className="sellersellernotifications__container-003">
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
                className={`sellersellernotifications__layout-003 ${n.read
                    ? "sellersellernotifications__container-004"
                    : "sellersellernotifications__container-005"
                  }`}
              >
                <div className="sellersellernotifications__layout-004">
                  <div className="sellersellernotifications__card-002">
                    {iconMap[n.type] || "🔔"}
                  </div>
                  <div className="sellersellernotifications__container-006">
                    <div className="sellersellernotifications__layout-002">
                      <h4 className="sellersellernotifications__heading-003">{n.title}</h4>
                      {!n.read && (
                        <span className="sellersellernotifications__status-badge-002" />
                      )}
                    </div>
                    <p className="sellersellernotifications__copy-003">{n.message}</p>
                    <span className="sellersellernotifications__text-001">{n.timestamp}</span>
                  </div>
                </div>

                <div className="sellersellernotifications__layout-005">
                  {n.link_tab && (
                    <button
                      type="button"
                      onClick={() => {
                        handleMarkRead(n.id);
                        navigate(n.link_tab!);
                      }}
                      className="sellersellernotifications__action-button-005"
                    >
                      View →
                    </button>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      className="sellersellernotifications__action-button-006"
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
