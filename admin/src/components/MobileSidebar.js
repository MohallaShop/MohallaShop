import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { ADMIN_NAV_GROUPS } from "./Sidebar";
import { useAdminAuth } from "../context/AdminAuthContext";
export const MobileSidebar = ({ isOpen, onClose, currentRoute, onNavigate, pendingBadges = {}, }) => {
    const { can, user, logout } = useAdminAuth();
    const [expandedParents, setExpandedParents] = useState({});
    if (!isOpen)
        return null;
    const handleSelect = (route) => {
        onNavigate(route);
        onClose();
    };
    const toggleParent = (id, e) => {
        e.stopPropagation();
        setExpandedParents((prev) => ({ ...prev, [id]: !prev[id] }));
    };
    const getBadge = (key) => {
        if (!key)
            return 0;
        return pendingBadges[key] || 0;
    };
    const isRouteActive = (targetRoute) => {
        if (currentRoute === targetRoute)
            return true;
        const [currPath, currQuery] = currentRoute.split("?");
        const [targetPath, targetQuery] = targetRoute.split("?");
        if (currPath !== targetPath)
            return false;
        if (!targetQuery && !currQuery)
            return true;
        if (targetQuery && currQuery)
            return targetQuery === currQuery;
        return false;
    };
    const isParentActive = (item) => {
        if (item.route && isRouteActive(item.route))
            return true;
        if (item.children) {
            return item.children.some((c) => isRouteActive(c.route));
        }
        return false;
    };
    return (_jsxs("div", { className: "admin-mobile-sidebar__section-d630de9", role: "dialog", "aria-modal": "true", children: [_jsx("div", { onClick: onClose, className: "admin-mobile-sidebar__section-5291cb4", "aria-hidden": "true" }), _jsxs("div", { className: "admin-mobile-sidebar__layout-ede8a52", children: [_jsxs("div", { className: "admin-mobile-sidebar__layout-642ba92", children: [_jsxs("div", { className: "admin-mobile-sidebar__layout-42a53f9", children: [_jsx("div", { className: "admin-mobile-sidebar__layout-88d340f", children: "M" }), _jsxs("div", { children: [_jsx("div", { className: "admin-mobile-sidebar__section-6e7b576", children: "MohallaShop" }), _jsx("div", { className: "admin-mobile-sidebar__section-2d46f46", children: "Admin Control Center" })] })] }), _jsx("button", { onClick: onClose, className: "admin-mobile-sidebar__action-d4d2dc8", "aria-label": "Close navigation", children: "\u2715" })] }), _jsx("div", { className: "admin-mobile-sidebar__section-4c99717 sidebar-scroll", children: ADMIN_NAV_GROUPS.map((group) => {
                            const visibleItems = group.items.filter((it) => !it.permission || can(it.permission));
                            if (visibleItems.length === 0)
                                return null;
                            return (_jsxs("div", { className: "admin-mobile-sidebar__section-160eed7", children: [_jsx("div", { className: "admin-mobile-sidebar__section-07cdd24", children: group.group }), _jsx("div", { className: "admin-mobile-sidebar__section-97905b6", children: visibleItems.map((item) => {
                                            const hasChildren = Boolean(item.children && item.children.length > 0);
                                            const isExpanded = Boolean(expandedParents[item.id]);
                                            const parentActive = isParentActive(item);
                                            const badge = getBadge(item.badgeKey);
                                            if (hasChildren) {
                                                return (_jsxs("div", { className: "admin-mobile-sidebar__section-97905b6", children: [_jsxs("button", { type: "button", onClick: (e) => toggleParent(item.id, e), className: `admin-mobile-sidebar__action-a7d74e2 ${parentActive
                                                                ? "admin-mobile-sidebar__action-ef73cc8"
                                                                : "admin-mobile-sidebar__action-b9bcba7"}`, children: [_jsx("span", { className: "admin-mobile-sidebar__text-86e335b", children: item.icon }), _jsx("span", { className: "admin-mobile-sidebar__text-7734579", children: item.name }), badge > 0 && (_jsx("span", { className: "admin-mobile-sidebar__badge-c768b3e", children: badge })), _jsx("svg", { className: `admin-mobile-sidebar__icon-071f027 ${isExpanded ? "admin-mobile-sidebar__icon-fb47cc9" : ""}`, fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 9l-7 7-7-7" }) })] }), isExpanded && item.children && (_jsx("div", { className: "admin-mobile-sidebar__section-5e36f84", children: item.children.map((child) => {
                                                                if (child.permission && !can(child.permission))
                                                                    return null;
                                                                const active = isRouteActive(child.route);
                                                                const childBadge = getBadge(child.badgeKey);
                                                                return (_jsxs("button", { type: "button", onClick: () => handleSelect(child.route), className: `admin-mobile-sidebar__action-ac1f1ba ${active
                                                                        ? "admin-mobile-sidebar__action-99faa7c"
                                                                        : "admin-mobile-sidebar__action-0b1392f"}`, children: [_jsx("span", { className: "admin-mobile-sidebar__text-10d265e", children: child.name }), childBadge > 0 && (_jsx("span", { className: "admin-mobile-sidebar__badge-a7a1ea1", children: childBadge }))] }, child.id));
                                                            }) }))] }, item.id));
                                            }
                                            const isActive = isRouteActive(item.route || "");
                                            return (_jsxs("button", { type: "button", onClick: () => item.route && handleSelect(item.route), className: `admin-mobile-sidebar__action-a7d74e2 ${isActive
                                                    ? "admin-mobile-sidebar__action-d681e6b"
                                                    : "admin-mobile-sidebar__action-b9bcba7"}`, children: [_jsx("span", { className: "admin-mobile-sidebar__text-86e335b", children: item.icon }), _jsx("span", { className: "admin-mobile-sidebar__text-7734579", children: item.name }), badge > 0 && (_jsx("span", { className: "admin-mobile-sidebar__badge-fc32238", children: badge }))] }, item.id));
                                        }) })] }, group.group));
                        }) }), _jsx("div", { className: "admin-mobile-sidebar__section-c60d4ab", children: _jsxs("div", { className: "admin-mobile-sidebar__layout-bb4f152", children: [_jsxs("div", { className: "admin-mobile-sidebar__section-eca4e23", children: [_jsx("div", { className: "admin-mobile-sidebar__section-f76b9eb", children: user?.name || "Admin" }), _jsx("div", { className: "admin-mobile-sidebar__section-25c3802", children: user?.email })] }), _jsx("button", { onClick: () => {
                                        onClose();
                                        logout();
                                    }, className: "admin-mobile-sidebar__action-b21d3d0", children: "Sign Out" })] }) })] })] }));
};
