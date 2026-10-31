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
    <div className="admin-vertical-space-4-3e7ce">
      <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-3-1004c">
        <div>
          <h2 className="admin-heading">Notification & Communications Center</h2>
          <p className="admin-desc admin-margin-top-0-5-15e1b">
            Operational alerts, partner submissions, broadcast announcements, and real-time reminders.
          </p>
        </div>
        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-self-start-5aae0 admin-sm-self-auto-ad5c9">
          <button
            onClick={() => setBroadcastOpen(true)}
            className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-font-size-xs-35909 admin-font-bold-69450 admin-border-radius-lg-5f22e admin-box-shadow-xs-cef5b admin-cursor-pointer-34516 admin-transition-colors-ceb69"
          >
            📢 Broadcast Announcement
          </button>
          <button
            onClick={handleMarkAllRead}
            className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-cursor-pointer-34516 admin-transition-colors-ceb69"
          >
            ✓ Mark All Read
          </button>
        </div>
      </div>

      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-overflow-x-auto-1384f admin-padding-bottom-1-569eb admin-font-size-xs-35909">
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
            className={`admin-padding-inline-3-0e17f admin-padding-block-1-660d2 admin-border-radius-full-ac204 admin-font-size-xs-35909 admin-font-medium-2689f admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-whitespace-nowrap-e82ae ${
              typeFilter === t.id
                ? "admin-background-slate-900-15821 admin-dark-bg-purple-600-8262c admin-text-color-white-72a4c admin-font-bold-69450"
                : "admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-hover-bg-slate-50-ec704 admin-dark-hover-bg-slate-700-dff06"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="admin-card admin-overflow-hidden-2cd02 admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
        {loading ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading notification stream...</div>
        ) : filtered.length === 0 ? (
          <div className="admin-padding-10-a4d0f admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">No notifications found in this category.</div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => handleNotificationClick(n)}
              className={`admin-padding-3-eb6e8 admin-sm-p-3-5-1dde3 admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-3-1004c admin-hover-bg-slate-50-80-e13e6 admin-dark-hover-bg-slate-800-40-b1c92 admin-cursor-pointer-34516 admin-transition-colors-ceb69 ${
                !n.is_read ? "admin-background-emerald-50-30-bd5ba admin-dark-bg-emerald-950-20-30f1f" : "admin-background-white-5e10c admin-dark-bg-131b2e-90728"
              }`}
            >
              <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-gap-3-1004c admin-min-width-0-7e0b7 admin-flex-1-36e57">
                <div className="admin-width-8-2bbcf admin-height-8-ed8a5 admin-border-radius-lg-5f22e admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-size-sm-fc747 admin-shrink-0-012fb">
                  {n.type === "seller_application" ? "🏪" : n.type === "support_issue" ? "🎧" : n.type === "announcement" ? "📢" : "🔔"}
                </div>
                <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                    <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-xs-35909 admin-truncate-f283e">{n.title}</span>
                    {!n.is_read && (
                      <span className="admin-width-1-5-c696a admin-height-1-5-095ac admin-border-radius-full-ac204 admin-background-emerald-500-1d40a admin-shrink-0-012fb" />
                    )}
                  </div>
                  <p className="admin-font-size-11-5px-4563c admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-margin-top-0-5-15e1b admin-line-clamp-2-054cb admin-leading-relaxed-6b189">{n.message}</p>
                  <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-margin-top-1-b6b02 admin-display-block-0214b">
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
              {n.link && (
                <span className="admin-font-size-xs-35909 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-400-1c641 admin-font-semibold-e83a7 admin-shrink-0-012fb admin-self-center-dc60f">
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
        panelSize="compact"
      >
        <form onSubmit={handleSendBroadcast} className="admin-vertical-space-4-3e7ce admin-font-size-xs-35909">
          <div>
            <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-margin-bottom-1-65281">
              Target Audience
            </label>
            <select
              value={broadcastData.target_audience}
              onChange={(e) => setBroadcastData({ ...broadcastData, target_audience: e.target.value })}
              className="admin-width-full-6da6a admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4"
            >
              <option value="all">Entire MohallaShop Community (All Users)</option>
              <option value="customers">Customers / Shoppers Only</option>
              <option value="sellers">Verified Merchants & Sellers Only</option>
              <option value="delivery">Delivery Partners & Fleet Only</option>
            </select>
          </div>

          <div>
            <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-margin-bottom-1-65281">
              Announcement Category
            </label>
            <select
              value={broadcastData.type}
              onChange={(e) => setBroadcastData({ ...broadcastData, type: e.target.value })}
              className="admin-width-full-6da6a admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4"
            >
              <option value="announcement">📢 General Announcement</option>
              <option value="system_alert">⚠️ System Alert / Maintenance</option>
              <option value="promotion">🎉 Seasonal Campaign / Offers</option>
              <option value="operational">📦 Logistics & Operational Update</option>
            </select>
          </div>

          <div>
            <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-margin-bottom-1-65281">
              Headline Title *
            </label>
            <input
              type="text"
              required
              value={broadcastData.title}
              onChange={(e) => setBroadcastData({ ...broadcastData, title: e.target.value })}
              placeholder="e.g. Diwal Express Deliveries Now Live in Morena!"
              className="admin-width-full-6da6a admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-medium-2689f"
            />
          </div>

          <div>
            <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-margin-bottom-1-65281">
              Announcement Content / Body *
            </label>
            <textarea
              required
              rows={4}
              value={broadcastData.message}
              onChange={(e) => setBroadcastData({ ...broadcastData, message: e.target.value })}
              placeholder="Detail the operational notice, discount policy, or system schedule..."
              className="admin-width-full-6da6a admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-leading-relaxed-6b189"
            />
          </div>

          <div>
            <label className="admin-display-block-0214b admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-margin-bottom-1-65281">
              Action Deep Link
            </label>
            <input
              type="text"
              value={broadcastData.link}
              onChange={(e) => setBroadcastData({ ...broadcastData, link: e.target.value })}
              placeholder="e.g. /offers or /sellers"
              className="admin-width-full-6da6a admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-mono-0e657"
            />
          </div>

          <div className="admin-padding-top-3-ce335 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-700-30fb7 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-2-77a2a">
            <button
              type="button"
              onClick={() => setBroadcastOpen(false)}
              className="admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-700-dff06 admin-border-radius-lg-5f22e admin-cursor-pointer-34516"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendingBroadcast}
              className="admin-padding-inline-4-f0fae admin-padding-block-2-03b4d admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-font-bold-69450 admin-border-radius-lg-5f22e admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8 admin-transition-colors-ceb69 admin-box-shadow-xs-cef5b"
            >
              {sendingBroadcast ? "Dispatching..." : "Send Announcement"}
            </button>
          </div>
        </form>
      </Drawer>
    </div>
  );
};
