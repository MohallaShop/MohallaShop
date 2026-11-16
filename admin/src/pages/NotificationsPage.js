import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { Drawer } from "../components/Drawer";
import { useToast } from "../context/ToastContext";
export const NotificationsPage = ({ onNavigate, initialTab }) => {
    const { toast } = useToast();
    const [notifications, setNotifications] = useState([]);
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
        }
        catch (err) {
            toast.error(err.message || "Failed to load notifications");
        }
        finally {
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
        }
        catch (err) {
            toast.error(err.message || "Failed to update notifications");
        }
    };
    const handleNotificationClick = async (n) => {
        if (!n.is_read) {
            await adminApi.markNotificationsRead(n.id);
        }
        if (n.link) {
            onNavigate(n.link);
        }
    };
    const handleSendBroadcast = async (e) => {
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
        }
        catch (err) {
            toast.error(err.message || "Failed to dispatch broadcast");
        }
        finally {
            setSendingBroadcast(false);
        }
    };
    const filtered = notifications.filter((n) => typeFilter === "all" || n.type === typeFilter);
    return (_jsxs("div", { className: "admin-notifications-page__section-90b59ee", children: [_jsxs("div", { className: "admin-notifications-page__layout-46dcb42", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Notification & Communications Center" }), _jsx("p", { className: "admin-notifications-page__body-text-824c428 admin-desc", children: "Operational alerts, partner submissions, broadcast announcements, and real-time reminders." })] }), _jsxs("div", { className: "admin-notifications-page__layout-3db792d", children: [_jsx("button", { onClick: () => setBroadcastOpen(true), className: "admin-notifications-page__action-f9afbdc", children: "\uD83D\uDCE2 Broadcast Announcement" }), _jsx("button", { onClick: handleMarkAllRead, className: "admin-notifications-page__action-e0276f6", children: "\u2713 Mark All Read" })] })] }), _jsx("div", { className: "admin-notifications-page__layout-4491bfa", children: [
                    { id: "all", label: "All Alerts" },
                    { id: "announcement", label: "Broadcasts" },
                    { id: "seller_application", label: "Seller Applications" },
                    { id: "product_approval", label: "Products" },
                    { id: "system_alert", label: "System Events" },
                    { id: "support_issue", label: "Support" },
                ].map((t) => (_jsx("button", { onClick: () => setTypeFilter(t.id), className: `admin-notifications-page__action-6acd87b ${typeFilter === t.id
                        ? "admin-notifications-page__action-0336669"
                        : "admin-notifications-page__action-da862ac"}`, children: t.label }, t.id))) }), _jsx("div", { className: "admin-notifications-page__section-f9f95af admin-card", children: loading ? (_jsx("div", { className: "admin-notifications-page__section-679226c", children: "Loading notification stream..." })) : filtered.length === 0 ? (_jsx("div", { className: "admin-notifications-page__section-6768629", children: "No notifications found in this category." })) : (filtered.map((n) => (_jsxs("div", { onClick: () => handleNotificationClick(n), className: `admin-notifications-page__layout-dd735d4 ${!n.is_read ? "admin-notifications-page__section-cda8e03" : "admin-notifications-page__section-e307e3b"}`, children: [_jsxs("div", { className: "admin-notifications-page__layout-ce38a56", children: [_jsx("div", { className: "admin-notifications-page__layout-617aec6", children: n.type === "seller_application" ? "🏪" : n.type === "support_issue" ? "🎧" : n.type === "announcement" ? "📢" : "🔔" }), _jsxs("div", { className: "admin-notifications-page__section-e7df64b", children: [_jsxs("div", { className: "admin-notifications-page__layout-02f8e65", children: [_jsx("span", { className: "admin-notifications-page__text-1952bd5", children: n.title }), !n.is_read && (_jsx("span", { className: "admin-notifications-page__badge-f2928ac" }))] }), _jsx("p", { className: "admin-notifications-page__body-text-3d0b630", children: n.message }), _jsx("span", { className: "admin-notifications-page__text-fbb3cf7", children: new Date(n.created_at).toLocaleString() })] })] }), n.link && (_jsx("span", { className: "admin-notifications-page__text-850e0f0", children: "Inspect \u2192" }))] }, n.id)))) }), _jsx(Drawer, { isOpen: broadcastOpen, onClose: () => setBroadcastOpen(false), title: "Broadcast Announcement", subtitle: "Dispatch in-app notices and operational push updates across MohallaShop.", widthClass: "admin-notifications-page__drawer-width-295fc99", children: _jsxs("form", { onSubmit: handleSendBroadcast, className: "admin-notifications-page__form-28ec205", children: [_jsxs("div", { children: [_jsx("label", { className: "admin-notifications-page__field-label-b48bab7", children: "Target Audience" }), _jsxs("select", { value: broadcastData.target_audience, onChange: (e) => setBroadcastData({ ...broadcastData, target_audience: e.target.value }), className: "admin-notifications-page__field-34bdc6c", children: [_jsx("option", { value: "all", children: "Entire MohallaShop Community (All Users)" }), _jsx("option", { value: "customers", children: "Customers / Shoppers Only" }), _jsx("option", { value: "sellers", children: "Verified Merchants & Sellers Only" }), _jsx("option", { value: "delivery", children: "Delivery Partners & Fleet Only" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-notifications-page__field-label-b48bab7", children: "Announcement Category" }), _jsxs("select", { value: broadcastData.type, onChange: (e) => setBroadcastData({ ...broadcastData, type: e.target.value }), className: "admin-notifications-page__field-34bdc6c", children: [_jsx("option", { value: "announcement", children: "\uD83D\uDCE2 General Announcement" }), _jsx("option", { value: "system_alert", children: "\u26A0\uFE0F System Alert / Maintenance" }), _jsx("option", { value: "promotion", children: "\uD83C\uDF89 Seasonal Campaign / Offers" }), _jsx("option", { value: "operational", children: "\uD83D\uDCE6 Logistics & Operational Update" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-notifications-page__field-label-b48bab7", children: "Headline Title *" }), _jsx("input", { type: "text", required: true, value: broadcastData.title, onChange: (e) => setBroadcastData({ ...broadcastData, title: e.target.value }), placeholder: "e.g. Diwal Express Deliveries Now Live in Morena!", className: "admin-notifications-page__field-db674b8" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-notifications-page__field-label-b48bab7", children: "Announcement Content / Body *" }), _jsx("textarea", { required: true, rows: 4, value: broadcastData.message, onChange: (e) => setBroadcastData({ ...broadcastData, message: e.target.value }), placeholder: "Detail the operational notice, discount policy, or system schedule...", className: "admin-notifications-page__field-157217b" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-notifications-page__field-label-b48bab7", children: "Action Deep Link" }), _jsx("input", { type: "text", value: broadcastData.link, onChange: (e) => setBroadcastData({ ...broadcastData, link: e.target.value }), placeholder: "e.g. /offers or /sellers", className: "admin-notifications-page__field-ea28682" })] }), _jsxs("div", { className: "admin-notifications-page__layout-3108c55", children: [_jsx("button", { type: "button", onClick: () => setBroadcastOpen(false), className: "admin-notifications-page__action-54f8103", children: "Cancel" }), _jsx("button", { type: "submit", disabled: sendingBroadcast, className: "admin-notifications-page__action-17a3fb2", children: sendingBroadcast ? "Dispatching..." : "Send Announcement" })] })] }) })] }));
};
