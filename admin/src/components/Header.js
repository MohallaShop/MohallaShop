import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useRef, useEffect } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useTheme } from "../context/ThemeContext";
import { ROLE_LABELS } from "../lib/permissions";
export const Header = ({ pageTitle, onOpenMobileMenu, onOpenGlobalSearch, notifications = [], unreadNotificationCount = 0, onNotificationClick, onNavigate, }) => {
    const { user, logout } = useAdminAuth();
    const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
    const [showThemeMenu, setShowThemeMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const themeRef = useRef(null);
    const notifRef = useRef(null);
    const userRef = useRef(null);
    // Close dropdowns on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (themeRef.current && !themeRef.current.contains(e.target)) {
                setShowThemeMenu(false);
            }
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setShowNotifications(false);
            }
            if (userRef.current && !userRef.current.contains(e.target)) {
                setShowUserMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    const adminInitial = user?.name ? user.name.charAt(0).toUpperCase() : "B";
    const adminDisplayName = user?.name || "Bhanu";
    const adminRoleLabel = user?.role ? ROLE_LABELS[user.role] || user.role : "Super Admin";
    return (_jsxs("header", { className: "admin-header__header-295da57 admin-header-shadow", children: [_jsxs("div", { className: "admin-header__layout-f8bc4d8", children: [_jsx("button", { onClick: onOpenMobileMenu, className: "admin-header__action-36e4a2a", "aria-label": "Open mobile menu", children: _jsx("svg", { className: "admin-header__icon-2a38f50", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M4 6h16M4 12h16M4 18h16" }) }) }), _jsxs("div", { onClick: onOpenGlobalSearch, className: "admin-header__layout-ee90628", title: "Search sellers, orders, products, customers... (Ctrl+K / \u2318K)", children: [_jsx("svg", { className: "admin-header__icon-ce08796", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" }) }), _jsx("span", { className: "admin-header__text-c3092ce", children: "Search sellers, orders, products, customers..." }), _jsx("kbd", { className: "admin-header__kbd-4047082", children: "\u2318K" })] })] }), _jsxs("div", { className: "admin-header__layout-ff9845b", children: [_jsxs("div", { className: "admin-header__section-8aba0c4", ref: themeRef, children: [_jsx("button", { onClick: () => toggleTheme(), onContextMenu: (e) => {
                                    e.preventDefault();
                                    setShowThemeMenu(!showThemeMenu);
                                }, className: "admin-header__action-95d752b", title: resolvedTheme === "dark" ? "Dark Mode is ON (Click to switch to Light)" : "Dark Mode is OFF (Click to switch to Dark)", "aria-label": "Toggle dark mode", children: resolvedTheme === "dark" ? (_jsx("svg", { className: "admin-header__icon-a50b7b1", fill: "currentColor", viewBox: "0 0 20 20", children: _jsx("path", { d: "M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" }) })) : (_jsx("svg", { className: "admin-header__icon-2b7c3e7", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" }) })) }), showThemeMenu && (_jsxs("div", { className: "admin-header__panel-e33b379", children: [_jsx("div", { className: "admin-header__section-96aa939", children: "Theme Preference" }), _jsxs("button", { onClick: () => {
                                            setTheme("light");
                                            setShowThemeMenu(false);
                                        }, className: `admin-header__action-15ec9c1 ${theme === "light"
                                            ? "admin-header__action-c875a95"
                                            : "admin-header__action-b8fde7a"}`, children: [_jsxs("div", { className: "admin-header__layout-28aa624", children: [_jsx("span", { className: "admin-header__text-83c77c5", children: "\u2600\uFE0F" }), _jsx("span", { children: "Light" })] }), theme === "light" && _jsx("span", { className: "admin-header__text-c261b2e", children: "\u2713" })] }), _jsxs("button", { onClick: () => {
                                            setTheme("dark");
                                            setShowThemeMenu(false);
                                        }, className: `admin-header__action-15ec9c1 ${theme === "dark"
                                            ? "admin-header__action-c875a95"
                                            : "admin-header__action-b8fde7a"}`, children: [_jsxs("div", { className: "admin-header__layout-28aa624", children: [_jsx("span", { className: "admin-header__text-3d00123", children: "\uD83C\uDF19" }), _jsx("span", { children: "Dark" })] }), theme === "dark" && _jsx("span", { className: "admin-header__text-c261b2e", children: "\u2713" })] }), _jsxs("button", { onClick: () => {
                                            setTheme("system");
                                            setShowThemeMenu(false);
                                        }, className: `admin-header__action-15ec9c1 ${theme === "system"
                                            ? "admin-header__action-c875a95"
                                            : "admin-header__action-b8fde7a"}`, children: [_jsxs("div", { className: "admin-header__layout-28aa624", children: [_jsx("span", { className: "admin-header__text-b10ea13", children: "\uD83D\uDCBB" }), _jsx("span", { children: "System (Default)" })] }), theme === "system" && _jsx("span", { className: "admin-header__text-c261b2e", children: "\u2713" })] })] }))] }), _jsxs("div", { className: "admin-header__section-8aba0c4", ref: notifRef, children: [_jsxs("button", { onClick: () => {
                                    setShowNotifications(!showNotifications);
                                    setShowThemeMenu(false);
                                    setShowUserMenu(false);
                                }, className: "admin-header__action-e67313c", "aria-label": "Notifications", children: [_jsx("svg", { className: "admin-header__icon-b1dbf7d", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" }) }), unreadNotificationCount > 0 && (_jsx("span", { className: "admin-header__badge-85c4bf7", children: unreadNotificationCount > 9 ? "9+" : unreadNotificationCount }))] }), showNotifications && (_jsxs("div", { className: "admin-header__panel-05e2906", children: [_jsxs("div", { className: "admin-header__layout-5192cdf", children: [_jsx("span", { className: "admin-header__text-60a7314", children: "Notifications" }), onNavigate && (_jsx("button", { onClick: () => {
                                                    setShowNotifications(false);
                                                    onNavigate("/notifications");
                                                }, className: "admin-header__action-5f752b4", children: "View all" }))] }), _jsx("div", { className: "admin-header__section-2180817", children: notifications.length === 0 ? (_jsx("div", { className: "admin-header__section-b650ee1", children: "No recent notifications" })) : (notifications.slice(0, 5).map((n) => (_jsxs("div", { onClick: () => {
                                                if (onNotificationClick)
                                                    onNotificationClick(n);
                                                setShowNotifications(false);
                                            }, className: `admin-header__section-81ef7c0 ${!n.is_read ? "admin-header__section-4e9ccfe" : ""}`, children: [_jsx("div", { className: "admin-header__section-45fb0c2", children: n.title }), _jsx("div", { className: "admin-header__section-208cc6f", children: n.message }), _jsx("div", { className: "admin-header__section-cd0f37a", children: new Date(n.created_at).toLocaleTimeString([], {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    }) })] }, n.id)))) })] }))] }), _jsx("div", { className: "admin-header__section-1edac97" }), _jsxs("div", { className: "admin-header__section-8aba0c4", ref: userRef, children: [_jsxs("button", { onClick: () => {
                                    setShowUserMenu(!showUserMenu);
                                    setShowThemeMenu(false);
                                    setShowNotifications(false);
                                }, className: "admin-header__action-a5cc8c5", children: [_jsx("div", { className: "admin-header__badge-dd71382", children: adminInitial }), _jsxs("div", { className: "admin-header__section-df8c275", children: [_jsx("div", { className: "admin-header__section-68a39b1", children: adminDisplayName }), _jsx("div", { className: "admin-header__section-6ecc01a", children: adminRoleLabel })] }), _jsx("svg", { className: "admin-header__icon-851b5a3", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 9l-7 7-7-7" }) })] }), showUserMenu && (_jsxs("div", { className: "admin-header__panel-b73207b", children: [_jsxs("div", { className: "admin-header__section-b63f72e", children: [_jsx("div", { className: "admin-header__section-b783282", children: adminDisplayName }), _jsx("div", { className: "admin-header__section-3e84bff", children: user?.email }), _jsx("div", { className: "admin-header__badge-4fd4057", children: adminRoleLabel.toUpperCase() })] }), _jsxs("div", { className: "admin-header__section-6ea04aa", children: [onNavigate && (_jsxs(_Fragment, { children: [_jsxs("button", { onClick: () => {
                                                            setShowUserMenu(false);
                                                            onNavigate("/settings");
                                                        }, className: "admin-header__action-dd1258e", children: [_jsx("span", { children: "\u2699\uFE0F" }), " Platform Settings"] }), _jsxs("button", { onClick: () => {
                                                            setShowUserMenu(false);
                                                            onNavigate("/audit");
                                                        }, className: "admin-header__action-dd1258e", children: [_jsx("span", { children: "\uD83D\uDCDC" }), " System Audit Logs"] })] })), _jsxs("button", { onClick: () => {
                                                    setShowUserMenu(false);
                                                    logout();
                                                }, className: "admin-header__action-f0e9bc4", children: [_jsx("span", { children: "\uD83D\uDEAA" }), " Sign Out"] })] })] }))] })] })] }));
};
