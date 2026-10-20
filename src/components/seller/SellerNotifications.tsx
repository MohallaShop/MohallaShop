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
  const navigate = onNavigateTab || onNavigate || (() => {});
  const [notifications, setNotifications] = useState<SellerNotification[]>(() => {
    try {
      const stored = localStorage.getItem("mohallamart_seller_notifications");
      return stored ? JSON.parse(stored) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [activeFilter, setActiveFilter] = useState<"all" | "unread">("all");

  const saveNotifications = (updated: SellerNotification[]) => {
    setNotifications(updated);
    try {
      localStorage.setItem("mohallamart_seller_notifications", JSON.stringify(updated));
    } catch {}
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
    <div className="space-y-5 w-full max-w-[1560px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold font-display text-[#1E1B4B]">Notification Center</h2>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Real-time updates on orders, low stock, payments and account status.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer self-start sm:self-auto"
          >
            ✓ Mark all as read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveFilter("all")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeFilter === "all"
              ? "bg-[#5B21F5] text-white shadow-2xs font-bold"
              : "bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
          }`}
        >
          All Notifications ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("unread")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeFilter === "unread"
              ? "bg-[#5B21F5] text-white shadow-2xs font-bold"
              : "bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
          }`}
        >
          Unread Only ({unreadCount})
        </button>
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#E2E8F0] shadow-xs">
          <div className="text-3xl mb-2">🔔</div>
          <h3 className="font-bold text-sm text-[#1E1B4B]">No notifications right now</h3>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto mt-1">
            You&apos;re completely up to date. New notifications will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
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
                className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                  n.read
                    ? "bg-white border-[#E2E8F0]"
                    : "bg-[#F5F3FF] border-[#BBF7D0] shadow-2xs"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center text-lg shrink-0 shadow-2xs">
                    {iconMap[n.type] || "🔔"}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-xs sm:text-sm text-[#1E1B4B] truncate">{n.title}</h4>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-[#5B21F5] shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">{n.message}</p>
                    <span className="text-[10px] text-[#94A3B8] mt-1 block">{n.timestamp}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {n.link_tab && (
                    <button
                      type="button"
                      onClick={() => {
                        handleMarkRead(n.id);
                        navigate(n.link_tab!);
                      }}
                      className="px-3 py-1 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#5B21F5] text-xs font-bold text-[#5B21F5] transition-colors cursor-pointer"
                    >
                      View →
                    </button>
                  )}
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      className="p-1 text-xs text-[#94A3B8] hover:text-[#1E1B4B] cursor-pointer"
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
