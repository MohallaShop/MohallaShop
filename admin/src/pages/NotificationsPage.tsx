import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { Drawer } from "../components/Drawer";
import { useToast } from "../context/ToastContext";
import { AdminNotification } from "../types/admin";

export interface NotificationsPageProps {
  onNavigate: (route: string) => void;
  initialTab?: string;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ onNavigate, initialTab }) => {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");

  // Broadcast Drawer State
  const [broadcastOpen, setBroadcastOpen] = useState(initialTab === "broadcast");
  const [broadcastData, setBroadcastData] = useState({
    title: "",
    message: "",
    type: "announcement",
    target_audience: "all",
    link: "/",
  });
  const [sendingBroadcast, setSendingBroadcast] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getNotifications();
      if (res && res.notifications) {
        setNotifications(res.notifications);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await adminApi.markNotificationsRead();
      toast.success("All notifications marked as read");
      fetchNotifications();
    } catch (err: any) {
      toast.error(err.message || "Failed to update notifications");
    }
  };

  const handleNotificationClick = async (n: AdminNotification) => {
    if (!n.is_read) {
      await adminApi.markNotificationsRead(n.id);
    }
    if (n.link) {
      onNavigate(n.link);
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastData.title.trim() || !broadcastData.message.trim()) {
      toast.error("Title and message are required.");
      return;
    }
    setSendingBroadcast(true);
    try {
      const res = await adminApi.broadcastNotification(broadcastData);
      toast.success(res.message || "Broadcast successfully dispatched");
      setBroadcastOpen(false);
      setBroadcastData({
        title: "",
        message: "",
        type: "announcement",
        target_audience: "all",
        link: "/",
      });
      fetchNotifications();
    } catch (err: any) {
      toast.error(err.message || "Failed to dispatch broadcast");
    } finally {
      setSendingBroadcast(false);
    }
  };

  const filtered = notifications.filter((n) => typeFilter === "all" || n.type === typeFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="admin-heading">Notification & Communications Center</h2>
          <p className="admin-desc mt-0.5">
            Operational alerts, partner submissions, broadcast announcements, and real-time reminders.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setBroadcastOpen(true)}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer transition-colors"
          >
            📢 Broadcast Announcement
          </button>
          <button
            onClick={handleMarkAllRead}
            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
          >
            ✓ Mark All Read
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {[
          { id: "all", label: "All Alerts" },
          { id: "announcement", label: "Broadcasts" },
          { id: "seller_application", label: "Seller Applications" },
          { id: "product_approval", label: "Products" },
          { id: "system_alert", label: "System Events" },
          { id: "support_issue", label: "Support" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTypeFilter(t.id)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              typeFilter === t.id
                ? "bg-slate-900 dark:bg-purple-600 text-white font-bold"
                : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="admin-card overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading notification stream...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">No notifications found in this category.</div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => handleNotificationClick(n)}
              className={`p-3 sm:p-3.5 flex items-start justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer transition-colors ${
                !n.is_read ? "bg-emerald-50/30 dark:bg-emerald-950/20" : "bg-white dark:bg-[#131B2E]"
              }`}
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-sm shrink-0">
                  {n.type === "seller_application" ? "🏪" : n.type === "support_issue" ? "🎧" : n.type === "announcement" ? "📢" : "🔔"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-xs truncate">{n.title}</span>
                    {!n.is_read && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11.5px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
              {n.link && (
                <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold shrink-0 self-center">
                  Inspect →
                </span>
              )}
            </div>
          ))
        )}
      </div>

      {/* Broadcast Announcement Drawer */}
      <Drawer
        isOpen={broadcastOpen}
        onClose={() => setBroadcastOpen(false)}
        title="Broadcast Announcement"
        subtitle="Dispatch in-app notices and operational push updates across MohallaShop."
        widthClass="max-w-xl sm:max-w-2xl"
      >
        <form onSubmit={handleSendBroadcast} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-1">
              Target Audience
            </label>
            <select
              value={broadcastData.target_audience}
              onChange={(e) => setBroadcastData({ ...broadcastData, target_audience: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="all">Entire MohallaShop Community (All Users)</option>
              <option value="customers">Customers / Shoppers Only</option>
              <option value="sellers">Verified Merchants & Sellers Only</option>
              <option value="delivery">Delivery Partners & Fleet Only</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-1">
              Announcement Category
            </label>
            <select
              value={broadcastData.type}
              onChange={(e) => setBroadcastData({ ...broadcastData, type: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="announcement">📢 General Announcement</option>
              <option value="system_alert">⚠️ System Alert / Maintenance</option>
              <option value="promotion">🎉 Seasonal Campaign / Offers</option>
              <option value="operational">📦 Logistics & Operational Update</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-1">
              Headline Title *
            </label>
            <input
              type="text"
              required
              value={broadcastData.title}
              onChange={(e) => setBroadcastData({ ...broadcastData, title: e.target.value })}
              placeholder="e.g. Diwal Express Deliveries Now Live in Morena!"
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-1">
              Announcement Content / Body *
            </label>
            <textarea
              required
              rows={4}
              value={broadcastData.message}
              onChange={(e) => setBroadcastData({ ...broadcastData, message: e.target.value })}
              placeholder="Detail the operational notice, discount policy, or system schedule..."
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white leading-relaxed"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-1">
              Action Deep Link
            </label>
            <input
              type="text"
              value={broadcastData.link}
              onChange={(e) => setBroadcastData({ ...broadcastData, link: e.target.value })}
              placeholder="e.g. /offers or /sellers"
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setBroadcastOpen(false)}
              className="px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendingBroadcast}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg cursor-pointer disabled:opacity-50 transition-colors shadow-xs"
            >
              {sendingBroadcast ? "Dispatching..." : "Send Announcement"}
            </button>
          </div>
        </form>
      </Drawer>
    </div>
  );
};
