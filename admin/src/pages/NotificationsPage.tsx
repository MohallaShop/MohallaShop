import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";
import { AdminNotification } from "../types/admin";

export interface NotificationsPageProps {
  onNavigate: (route: string) => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ onNavigate }) => {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");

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

  const filtered = notifications.filter((n) => typeFilter === "all" || n.type === typeFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Notification Center</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational alerts, seller submissions, system events, and priority action reminders.
          </p>
        </div>
        <button
          onClick={handleMarkAllRead}
          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded border border-slate-200 cursor-pointer self-start sm:self-auto"
        >
          ✓ Mark All as Read
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs">
        {[
          { id: "all", label: "All Alerts" },
          { id: "seller_application", label: "Seller Applications" },
          { id: "product_approval", label: "Products" },
          { id: "system_alert", label: "System Events" },
          { id: "support_issue", label: "Support" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTypeFilter(t.id)}
            className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer whitespace-nowrap ${
              typeFilter === t.id
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="admin-card overflow-hidden divide-y divide-slate-100">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading notification stream...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No notifications found in this category.</div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => handleNotificationClick(n)}
              className={`p-4 flex items-start justify-between gap-3 hover:bg-slate-50/80 cursor-pointer transition-colors ${
                !n.is_read ? "bg-emerald-50/30" : "bg-white"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-sm shrink-0">
                  {n.type === "seller_application" ? "🏪" : n.type === "support_issue" ? "🎧" : "🔔"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-xs">{n.title}</span>
                    {!n.is_read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
              {n.link && (
                <span className="text-xs text-emerald-700 font-semibold shrink-0">
                  Inspect →
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
