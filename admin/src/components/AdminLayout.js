import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { MobileSidebar } from "./MobileSidebar";
import { Header } from "./Header";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { adminApi } from "../lib/adminApi";
export const AdminLayout = ({ currentRoute, onNavigate, pageTitle, isPageLoading = false, children, }) => {
    const [collapsed, setCollapsed] = useState(() => {
        return localStorage.getItem("admin_sidebar_collapsed") === "true";
    });
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [pendingBadges, setPendingBadges] = useState({});
    const toggleCollapsed = () => {
        const next = !collapsed;
        setCollapsed(next);
        localStorage.setItem("admin_sidebar_collapsed", String(next));
    };
    // Keyboard shortcut listener for Cmd+K / Ctrl+K
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                setSearchOpen((prev) => !prev);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);
    // Fetch notifications and pending counts
    const loadNotifications = async () => {
        try {
            const res = await adminApi.getNotifications();
            if (res && res.notifications) {
                setNotifications(res.notifications);
                setUnreadCount(res.unreadCount || 0);
                setPendingBadges((prev) => ({ ...prev, notifications: res.unreadCount }));
            }
        }
        catch { }
    };
    useEffect(() => {
        loadNotifications();
        const interval = setInterval(loadNotifications, 30000); // 30s poll
        return () => clearInterval(interval);
    }, []);
    return (_jsxs("div", { className: "admin-admin-layout__layout-f10151f", children: [_jsx(Sidebar, { currentRoute: currentRoute, onNavigate: onNavigate, collapsed: collapsed, onToggleCollapsed: toggleCollapsed, pendingBadges: pendingBadges }), _jsx(MobileSidebar, { isOpen: mobileOpen, onClose: () => setMobileOpen(false), currentRoute: currentRoute, onNavigate: onNavigate, pendingBadges: pendingBadges }), _jsxs("div", { className: "admin-admin-layout__layout-2f0f54f", children: [isPageLoading && (_jsx("div", { className: "admin-admin-layout__section-e9a9ecd", children: _jsx("div", { className: "admin-admin-layout__section-1f7b77b animate-page-loading" }) })), _jsx(Header, { pageTitle: pageTitle, onOpenMobileMenu: () => setMobileOpen(true), onOpenGlobalSearch: () => setSearchOpen(true), notifications: notifications, unreadNotificationCount: unreadCount, onNotificationClick: (notif) => {
                            if (notif.link)
                                onNavigate(notif.link);
                            adminApi.markNotificationsRead(notif.id);
                            setUnreadCount((c) => Math.max(0, c - 1));
                        }, onNavigate: onNavigate }), _jsx("main", { className: "admin-admin-layout__main-0aec082", children: _jsx("div", { className: "admin-admin-layout__section-21ba759 animate-page-fade", children: children }, currentRoute) })] }), _jsx(GlobalSearchModal, { isOpen: searchOpen, onClose: () => setSearchOpen(false), onNavigate: onNavigate })] }));
};
