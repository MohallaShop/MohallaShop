import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
const INITIAL_NOTIFICATIONS = [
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
export const SellerNotifications = ({ onNavigateTab, onNavigate }) => {
    const navigate = onNavigateTab || onNavigate || (() => { });
    const [notifications, setNotifications] = useState(() => {
        try {
            const stored = localStorage.getItem("MohallShop_seller_notifications");
            return stored ? JSON.parse(stored) : INITIAL_NOTIFICATIONS;
        }
        catch {
            return INITIAL_NOTIFICATIONS;
        }
    });
    const [activeFilter, setActiveFilter] = useState("all");
    const saveNotifications = (updated) => {
        setNotifications(updated);
        try {
            localStorage.setItem("MohallShop_seller_notifications", JSON.stringify(updated));
        }
        catch { }
    };
    const handleMarkRead = (id) => {
        const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
        saveNotifications(updated);
    };
    const handleMarkAllRead = () => {
        const updated = notifications.map((n) => ({ ...n, read: true }));
        saveNotifications(updated);
    };
    const unreadCount = notifications.filter((n) => !n.read).length;
    const filtered = notifications.filter((n) => {
        if (activeFilter === "unread")
            return !n.read;
        return true;
    });
    return (_jsxs("div", { className: "sellersellernotifications__container-001", children: [_jsxs("div", { className: "sellersellernotifications__layout-001", children: [_jsxs("div", { children: [_jsxs("div", { className: "sellersellernotifications__layout-002", children: [_jsx("h2", { className: "sellersellernotifications__heading-001", children: "Notification Center" }), unreadCount > 0 && (_jsxs("span", { className: "sellersellernotifications__status-badge-001", children: [unreadCount, " Unread"] }))] }), _jsx("p", { className: "sellersellernotifications__copy-001", children: "Real-time updates on orders, low stock, payments and account status." })] }), unreadCount > 0 && (_jsx("button", { type: "button", onClick: handleMarkAllRead, className: "sellersellernotifications__action-button-001", children: "\u2713 Mark all as read" }))] }), _jsxs("div", { className: "sellersellernotifications__layout-002", children: [_jsxs("button", { type: "button", onClick: () => setActiveFilter("all"), className: `sellersellernotifications__action-button-002 ${activeFilter === "all"
                            ? "sellersellernotifications__action-button-003"
                            : "sellersellernotifications__action-button-004"}`, children: ["All Notifications (", notifications.length, ")"] }), _jsxs("button", { type: "button", onClick: () => setActiveFilter("unread"), className: `sellersellernotifications__action-button-002 ${activeFilter === "unread"
                            ? "sellersellernotifications__action-button-003"
                            : "sellersellernotifications__action-button-004"}`, children: ["Unread Only (", unreadCount, ")"] })] }), filtered.length === 0 ? (_jsxs("div", { className: "sellersellernotifications__card-001", children: [_jsx("div", { className: "sellersellernotifications__container-002", children: "\uD83D\uDD14" }), _jsx("h3", { className: "sellersellernotifications__heading-002", children: "No notifications right now" }), _jsx("p", { className: "sellersellernotifications__copy-002", children: "You're completely up to date. New notifications will appear here." })] })) : (_jsx("div", { className: "sellersellernotifications__container-003", children: filtered.map((n) => {
                    const iconMap = {
                        order: "🛍️",
                        stock: "⚠️",
                        payment: "💰",
                        verification: "📑",
                        system: "🌱",
                    };
                    return (_jsxs("div", { className: `sellersellernotifications__layout-003 ${n.read
                            ? "sellersellernotifications__container-004"
                            : "sellersellernotifications__container-005"}`, children: [_jsxs("div", { className: "sellersellernotifications__layout-004", children: [_jsx("div", { className: "sellersellernotifications__card-002", children: iconMap[n.type] || "🔔" }), _jsxs("div", { className: "sellersellernotifications__container-006", children: [_jsxs("div", { className: "sellersellernotifications__layout-002", children: [_jsx("h4", { className: "sellersellernotifications__heading-003", children: n.title }), !n.read && (_jsx("span", { className: "sellersellernotifications__status-badge-002" }))] }), _jsx("p", { className: "sellersellernotifications__copy-003", children: n.message }), _jsx("span", { className: "sellersellernotifications__text-001", children: n.timestamp })] })] }), _jsxs("div", { className: "sellersellernotifications__layout-005", children: [n.link_tab && (_jsx("button", { type: "button", onClick: () => {
                                            handleMarkRead(n.id);
                                            navigate(n.link_tab);
                                        }, className: "sellersellernotifications__action-button-005", children: "View \u2192" })), !n.read && (_jsx("button", { type: "button", onClick: () => handleMarkRead(n.id), className: "sellersellernotifications__action-button-006", title: "Mark as read", children: "\u2713" }))] })] }, n.id));
                }) }))] }));
};
