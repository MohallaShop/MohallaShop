import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useAdminAuth } from "../context/AdminAuthContext";
export const PermissionGate = ({ permission, children, fallback = null, }) => {
    const { can } = useAdminAuth();
    if (can(permission)) {
        return _jsx(_Fragment, { children: children });
    }
    return _jsx(_Fragment, { children: fallback });
};
export const PermissionDeniedScreen = ({ requiredPermission, }) => {
    return (_jsxs("div", { className: "admin-permission-gate__section-d88cac1 admin-card", children: [_jsx("div", { className: "admin-permission-gate__badge-c604a40", children: "\uD83D\uDD12" }), _jsx("h3", { className: "admin-permission-gate__heading-2fedcd7", children: "Access Restricted" }), _jsxs("p", { className: "admin-permission-gate__body-text-36b093e", children: ["You do not have the required administrative permission", " ", requiredPermission && (_jsx("code", { className: "admin-permission-gate__code-4396036", children: requiredPermission })), " ", "to view or modify this resource. Please contact your Super Administrator for access."] })] }));
};
