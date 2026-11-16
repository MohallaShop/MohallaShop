import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { FilterBar } from "../components/FilterBar";
import { useToast } from "../context/ToastContext";
export const AuditLogsPage = ({ initialAction }) => {
    const { toast } = useToast();
    const [logs, setLogs] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [actionFilter, setActionFilter] = useState(initialAction || "");
    const [targetTypeFilter, setTargetTypeFilter] = useState("");
    const [page, setPage] = useState(1);
    const limit = 20;
    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getAuditLogs({
                action: actionFilter,
                target_type: targetTypeFilter,
                page,
                limit,
            });
            if (res) {
                setLogs(res.logs || []);
                setTotal(res.total || 0);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load audit logs");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchLogs();
    }, [actionFilter, targetTypeFilter, page]);
    return (_jsxs("div", { className: "admin-audit-logs-page__section-6a39c3a", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "System Audit Log Trail" }), _jsx("p", { className: "admin-audit-logs-page__body-text-e2f4302 admin-desc", children: "Immutable forensic ledger recording every administrative decision, moderation action, and status mutation." })] }), _jsx(FilterBar, { searchQuery: actionFilter, onSearchChange: setActionFilter, searchPlaceholder: "Filter by action (e.g. SELLER_APPROVED, PRODUCT_UNPUBLISHED)...", totalCount: total, itemLabel: "audit records", hasActiveFilters: actionFilter !== "" || targetTypeFilter !== "", onClearFilters: () => {
                    setActionFilter("");
                    setTargetTypeFilter("");
                    setPage(1);
                }, filters: [
                    {
                        key: "target",
                        label: "Target Entity",
                        value: targetTypeFilter,
                        onChange: (v) => {
                            setTargetTypeFilter(v);
                            setPage(1);
                        },
                        options: [
                            { label: "All Target Entities", value: "" },
                            { label: "Sellers", value: "SELLER" },
                            { label: "Documents", value: "SELLER_DOCUMENT" },
                            { label: "Products", value: "PRODUCT" },
                            { label: "Orders", value: "ORDER" },
                            { label: "Settings", value: "SETTING" },
                            { label: "Payouts", value: "PAYOUT" },
                            { label: "Admins", value: "ADMIN_USER" },
                        ],
                    },
                ] }), _jsx("div", { className: "admin-audit-logs-page__section-dcb8292 admin-card", children: loading ? (_jsx("div", { className: "admin-audit-logs-page__section-c0461eb", children: "Querying immutable audit ledger..." })) : logs.length === 0 ? (_jsx("div", { className: "admin-audit-logs-page__section-2b0bc10", children: "No audit log records match your filter." })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "admin-audit-logs-page__section-d18d42a", children: logs.map((log) => (_jsxs("div", { className: "admin-audit-logs-page__section-a938724", children: [_jsxs("div", { className: "admin-audit-logs-page__layout-992e1a8", children: [_jsx("span", { className: "admin-audit-logs-page__text-5878b63", children: log.action }), _jsx("span", { className: "admin-audit-logs-page__text-88ff146", children: new Date(log.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) })] }), _jsxs("div", { className: "admin-audit-logs-page__layout-80ad75b", children: [_jsx("span", { className: "admin-audit-logs-page__text-33b919f", children: log.admin_name }), _jsx("span", { children: "\u00B7" }), _jsxs("span", { className: "admin-audit-logs-page__text-86b5918", children: [log.target_type, " #", log.target_id] })] }), log.reason && (_jsxs("p", { className: "admin-audit-logs-page__body-text-eae5605", children: ["\"", log.reason, "\""] }))] }, log.id))) }), _jsx("div", { className: "admin-audit-logs-page__section-bbfef9f", children: _jsxs("table", { className: "admin-audit-logs-page__table-bf5d722", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-audit-logs-page__row-6a0657c", children: [_jsx("th", { className: "admin-audit-logs-page__column-heading-47e783e", children: "Timestamp" }), _jsx("th", { className: "admin-audit-logs-page__column-heading-47e783e", children: "Actor" }), _jsx("th", { className: "admin-audit-logs-page__column-heading-47e783e", children: "Action" }), _jsx("th", { className: "admin-audit-logs-page__column-heading-47e783e", children: "Target Entity" }), _jsx("th", { className: "admin-audit-logs-page__column-heading-47e783e", children: "Operational Reason" }), _jsx("th", { className: "admin-audit-logs-page__column-heading-47e783e", children: "IP Address" })] }) }), _jsx("tbody", { className: "admin-audit-logs-page__tbody-0104d22", children: logs.map((log) => (_jsxs("tr", { className: "admin-audit-logs-page__row-2751a52", children: [_jsx("td", { className: "admin-audit-logs-page__cell-1d68610", children: new Date(log.created_at).toLocaleString() }), _jsx("td", { className: "admin-audit-logs-page__cell-f63914c", children: log.admin_name }), _jsx("td", { className: "admin-audit-logs-page__cell-3f39c73", children: _jsx("code", { className: "admin-audit-logs-page__code-7ac88ef", children: log.action }) }), _jsxs("td", { className: "admin-audit-logs-page__cell-db53f5b", children: [_jsx("span", { className: "admin-audit-logs-page__text-5126cda", children: log.target_type }), " ", log.target_id && _jsxs("span", { className: "admin-audit-logs-page__text-333a1f5", children: ["#", log.target_id] })] }), _jsx("td", { className: "admin-audit-logs-page__cell-0397333", children: log.reason ? (_jsxs("span", { className: "admin-audit-logs-page__text-a94d6e4", children: ["\u201C", log.reason, "\u201D"] })) : (_jsx("span", { className: "admin-audit-logs-page__text-f8e58fb", children: "\u2014" })) }), _jsx("td", { className: "admin-audit-logs-page__cell-d135794", children: log.ip_address || "127.0.0.1" })] }, log.id))) })] }) })] })) })] }));
};
