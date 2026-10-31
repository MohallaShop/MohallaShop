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
    <div className="admin-notifications-page__section-90b59ee">
      <div className="admin-notifications-page__layout-46dcb42">
        <div>
          <h2 className="admin-heading">Notification & Communications Center</h2>
          <p className="admin-notifications-page__body-text-824c428 admin-desc">
            Operational alerts, partner submissions, broadcast announcements, and real-time reminders.
          </p>
        </div>
        <div className="admin-notifications-page__layout-3db792d">
          <button
            onClick={() => setBroadcastOpen(true)}
            className="admin-notifications-page__action-f9afbdc"
          >
            📢 Broadcast Announcement
          </button>
          <button
            onClick={handleMarkAllRead}
            className="admin-notifications-page__action-e0276f6"
          >
            ✓ Mark All Read
          </button>
        </div>
      </div>

      <div className="admin-notifications-page__layout-4491bfa">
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
            className={`admin-notifications-page__action-6acd87b ${
              typeFilter === t.id
                ? "admin-notifications-page__action-0336669"
                : "admin-notifications-page__action-da862ac"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="admin-notifications-page__section-f9f95af admin-card">
        {loading ? (
          <div className="admin-notifications-page__section-679226c">Loading notification stream...</div>
        ) : filtered.length === 0 ? (
          <div className="admin-notifications-page__section-6768629">No notifications found in this category.</div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => handleNotificationClick(n)}
              className={`admin-notifications-page__layout-dd735d4 ${
                !n.is_read ? "admin-notifications-page__section-cda8e03" : "admin-notifications-page__section-e307e3b"
              }`}
            >
              <div className="admin-notifications-page__layout-ce38a56">
                <div className="admin-notifications-page__layout-617aec6">
                  {n.type === "seller_application" ? "🏪" : n.type === "support_issue" ? "🎧" : n.type === "announcement" ? "📢" : "🔔"}
                </div>
                <div className="admin-notifications-page__section-e7df64b">
                  <div className="admin-notifications-page__layout-02f8e65">
                    <span className="admin-notifications-page__text-1952bd5">{n.title}</span>
                    {!n.is_read && (
                      <span className="admin-notifications-page__badge-f2928ac" />
                    )}
                  </div>
                  <p className="admin-notifications-page__body-text-3d0b630">{n.message}</p>
                  <span className="admin-notifications-page__text-fbb3cf7">
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
              {n.link && (
                <span className="admin-notifications-page__text-850e0f0">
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
        widthClass="admin-notifications-page__drawer-width-295fc99"
      >
        <form onSubmit={handleSendBroadcast} className="admin-notifications-page__form-28ec205">
          <div>
            <label className="admin-notifications-page__field-label-b48bab7">
              Target Audience
            </label>
            <select
              value={broadcastData.target_audience}
              onChange={(e) => setBroadcastData({ ...broadcastData, target_audience: e.target.value })}
              className="admin-notifications-page__field-34bdc6c"
            >
              <option value="all">Entire MohallaShop Community (All Users)</option>
              <option value="customers">Customers / Shoppers Only</option>
              <option value="sellers">Verified Merchants & Sellers Only</option>
              <option value="delivery">Delivery Partners & Fleet Only</option>
            </select>
          </div>

          <div>
            <label className="admin-notifications-page__field-label-b48bab7">
              Announcement Category
            </label>
            <select
              value={broadcastData.type}
              onChange={(e) => setBroadcastData({ ...broadcastData, type: e.target.value })}
              className="admin-notifications-page__field-34bdc6c"
            >
              <option value="announcement">📢 General Announcement</option>
              <option value="system_alert">⚠️ System Alert / Maintenance</option>
              <option value="promotion">🎉 Seasonal Campaign / Offers</option>
              <option value="operational">📦 Logistics & Operational Update</option>
            </select>
          </div>

          <div>
            <label className="admin-notifications-page__field-label-b48bab7">
              Headline Title *
            </label>
            <input
              type="text"
              required
              value={broadcastData.title}
              onChange={(e) => setBroadcastData({ ...broadcastData, title: e.target.value })}
              placeholder="e.g. Diwal Express Deliveries Now Live in Morena!"
              className="admin-notifications-page__field-db674b8"
            />
          </div>

          <div>
            <label className="admin-notifications-page__field-label-b48bab7">
              Announcement Content / Body *
            </label>
            <textarea
              required
              rows={4}
              value={broadcastData.message}
              onChange={(e) => setBroadcastData({ ...broadcastData, message: e.target.value })}
              placeholder="Detail the operational notice, discount policy, or system schedule..."
              className="admin-notifications-page__field-157217b"
            />
          </div>

          <div>
            <label className="admin-notifications-page__field-label-b48bab7">
              Action Deep Link
            </label>
            <input
              type="text"
              value={broadcastData.link}
              onChange={(e) => setBroadcastData({ ...broadcastData, link: e.target.value })}
              placeholder="e.g. /offers or /sellers"
              className="admin-notifications-page__field-ea28682"
            />
          </div>

          <div className="admin-notifications-page__layout-3108c55">
            <button
              type="button"
              onClick={() => setBroadcastOpen(false)}
              className="admin-notifications-page__action-54f8103"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendingBroadcast}
              className="admin-notifications-page__action-17a3fb2"
            >
              {sendingBroadcast ? "Dispatching..." : "Send Announcement"}
            </button>
          </div>
        </form>
      </Drawer>
    </div>
  );
};
