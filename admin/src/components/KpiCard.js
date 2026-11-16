import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const KpiCard = ({ title, value, subtitle, trend, icon, iconBgColor, badge, onClick, className = "", }) => {
    return (_jsxs("div", { onClick: onClick, className: `admin-kpi-card__section-893cdc9 admin-card ${onClick ? "admin-kpi-card__section-dba8882" : ""} ${className}`, children: [_jsxs("div", { className: "admin-kpi-card__layout-61fad3e", children: [_jsxs("div", { className: "admin-kpi-card__section-3a45119", children: [_jsx("span", { className: "admin-kpi-card__text-7162cce", children: title }), _jsxs("div", { className: "admin-kpi-card__layout-adb84a0", children: [_jsx("span", { className: "admin-kpi-card__text-493cc33", children: value }), badge && (_jsx("span", { className: `admin-kpi-card__badge-a0e69bf ${badge.variant === "danger"
                                            ? "admin-kpi-card__text-eac5ec3"
                                            : badge.variant === "warning"
                                                ? "admin-kpi-card__text-4c5f799"
                                                : badge.variant === "success"
                                                    ? "admin-kpi-card__text-c65ebbf"
                                                    : badge.variant === "purple"
                                                        ? "admin-kpi-card__text-875838a"
                                                        : "admin-kpi-card__text-252710a"}`, children: badge.text }))] })] }), icon && (_jsx("div", { className: `admin-kpi-card__layout-69c9f4c ${iconBgColor || "admin-kpi-card__section-a762f3a"}`, children: icon }))] }), (subtitle || trend) && (_jsxs("div", { className: "admin-kpi-card__layout-1411d79", children: [trend && (_jsx("span", { className: `admin-kpi-card__text-475a5fa ${trend.isNeutral
                            ? "admin-kpi-card__text-a26c8e3"
                            : trend.isPositive
                                ? "admin-kpi-card__text-eece0bd"
                                : "admin-kpi-card__text-2c11d07"}`, children: trend.value })), subtitle && _jsx("span", { className: "admin-kpi-card__text-a80f316", children: subtitle })] }))] }));
};
