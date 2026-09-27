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
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="admin-heading">Notification Center</h2>
          <p className="admin-desc mt-0.5">
            Operational alerts, seller submissions, system events, and priority action reminders.
          </p>
        </div>
        <button
          onClick={handleMarkAllRead}
          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer self-start sm:self-auto transition-colors"
        >
          ✓ Mark All as Read
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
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
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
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
              className={`p-2.5 sm:p-3 flex items-start justify-between gap-2.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer transition-colors ${
                !n.is_read ? "bg-emerald-50/30 dark:bg-emerald-950/20" : "bg-white dark:bg-[#131B2E]"
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs shrink-0">
                  {n.type === "seller_application" ? "🏪" : n.type === "support_issue" ? "🎧" : "🔔"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-900 dark:text-white text-[12px] truncate">{n.title}</span>
                    {!n.is_read && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                  <span className="text-[9.5px] text-slate-400 mt-0.5 block">
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
              {n.link && (
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold shrink-0 self-center">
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
