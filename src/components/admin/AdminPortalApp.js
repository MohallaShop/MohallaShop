import { jsx as _jsx } from "react/jsx-runtime";
import { App as AdminInnerApp } from "@admin/App";
import { AdminAuthProvider } from "@admin/context/AdminAuthContext";
import { ToastProvider } from "@admin/context/ToastContext";
import { ThemeProvider, useTheme } from "@admin/context/ThemeContext";
import "@admin/index.css";
const AdminPortalContainer = () => {
    const { resolvedTheme } = useTheme();
    return (_jsx("div", { "data-theme": resolvedTheme, className: `mohallashop-admin-portal adminadminportalapp__container-001 ${resolvedTheme === "dark" ? "adminadminportalapp__container-002" : "adminadminportalapp__container-003"}`, children: _jsx(AdminAuthProvider, { children: _jsx(ToastProvider, { children: _jsx(AdminInnerApp, {}) }) }) }));
};
export const AdminPortalApp = () => {
    return (_jsx(ThemeProvider, { children: _jsx(AdminPortalContainer, {}) }));
};
export default AdminPortalApp;
