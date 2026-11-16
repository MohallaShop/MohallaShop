import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from "react";
export const Drawer = ({ isOpen, onClose, title, subtitle, children, footer, badge, widthClass = "admin-drawer__drawer-width-ab162e7", }) => {
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && isOpen) {
                onClose();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);
    if (!isOpen)
        return null;
    return (_jsxs("div", { className: "admin-drawer__section-cf4125e", role: "dialog", "aria-modal": "true", children: [_jsx("div", { onClick: onClose, className: "admin-drawer__section-5738414", "aria-hidden": "true" }), _jsx("div", { className: "admin-drawer__layout-3300b63", children: _jsxs("div", { className: `admin-drawer__section-2b37e8b ${widthClass} admin-drawer__layout-906668c`, children: [_jsxs("div", { className: "admin-drawer__layout-c2c0ed6", children: [_jsxs("div", { className: "admin-drawer__section-845af76", children: [_jsxs("div", { className: "admin-drawer__layout-8ff9141", children: [_jsx("h3", { className: "admin-drawer__heading-0cbce75", children: title }), badge && _jsx("div", { children: badge })] }), subtitle && _jsx("p", { className: "admin-drawer__body-text-3c69eea", children: subtitle })] }), _jsx("button", { onClick: onClose, className: "admin-drawer__action-0dae546", "aria-label": "Close panel", children: "\u2715" })] }), _jsx("div", { className: "admin-drawer__section-e67d50c", children: children }), footer && (_jsx("div", { className: "admin-drawer__layout-d0a6f55", children: footer }))] }) })] }));
};
