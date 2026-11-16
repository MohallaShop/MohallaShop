import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";
export const AnalyticsPage = ({ initialRange }) => {
    const { toast } = useToast();
    const [range, setRange] = useState(initialRange || "30d");
    const [loading, setLoading] = useState(true);
    const [dailyMetrics, setDailyMetrics] = useState([]);
    const [categoryDistribution, setCategoryDistribution] = useState([]);
    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getAnalytics(range);
            if (res) {
                setDailyMetrics(res.dailyMetrics || []);
                setCategoryDistribution(res.categoryDistribution || []);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load analytics");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchAnalytics();
    }, [range]);
    const totalSales = dailyMetrics.reduce((acc, m) => acc + (Number(m?.sales_total) || 0), 0);
    const totalOrders = dailyMetrics.reduce((acc, m) => acc + (Number(m?.orders_count) || 0), 0);
    const avgAov = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0;
    const maxSales = Math.max(...dailyMetrics.map((m) => Number(m?.sales_total) || 0), 100);
    return (_jsxs("div", { className: "admin-analytics-page__section-deb0e27", children: [_jsxs("div", { className: "admin-analytics-page__layout-560ce82", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Marketplace Analytics" }), _jsx("p", { className: "admin-analytics-page__body-text-c26b798 admin-desc", children: "Operational metrics, sales trends, average basket size, and taxonomy performance." })] }), _jsx("div", { className: "admin-analytics-page__layout-56f0ecb", children: ["7d", "30d", "90d"].map((r) => (_jsx("button", { onClick: () => setRange(r), className: `admin-analytics-page__action-7cd0a51 ${range === r
                                ? "admin-analytics-page__action-20f1ae8"
                                : "admin-analytics-page__action-1bfbde3"}`, children: r.toUpperCase() }, r))) })] }), _jsxs("div", { className: "admin-analytics-page__layout-3c4d311", children: [_jsxs("div", { className: "admin-analytics-page__section-1a71ad4 admin-card", children: [_jsxs("span", { className: "admin-analytics-page__text-08029e5", children: ["Gross Volume (", range.toUpperCase(), ")"] }), _jsxs("div", { className: "admin-analytics-page__section-481f272", children: ["\u20B9", totalSales.toLocaleString("en-IN")] }), _jsx("span", { className: "admin-analytics-page__text-20ac0d8", children: "Delivered marketplace sales" })] }), _jsxs("div", { className: "admin-analytics-page__section-1a71ad4 admin-card", children: [_jsx("span", { className: "admin-analytics-page__text-08029e5", children: "Orders Processed" }), _jsx("div", { className: "admin-analytics-page__section-481f272", children: totalOrders }), _jsx("span", { className: "admin-analytics-page__text-b81ff91", children: "Completed checkouts" })] }), _jsxs("div", { className: "admin-analytics-page__section-1a71ad4 admin-card", children: [_jsx("span", { className: "admin-analytics-page__text-08029e5", children: "Average Order Value (AOV)" }), _jsxs("div", { className: "admin-analytics-page__section-481f272", children: ["\u20B9", avgAov] }), _jsx("span", { className: "admin-analytics-page__text-9dea74a", children: "Per customer transaction" })] })] }), _jsxs("div", { className: "admin-analytics-page__section-0975dfa admin-card", children: [_jsx("h3", { className: "admin-analytics-page__heading-7f4c782", children: "Daily Gross Sales Curve" }), _jsx("p", { className: "admin-analytics-page__body-text-def9009", children: "Aggregated sales per calendar day." }), loading ? (_jsx("div", { className: "admin-analytics-page__section-391f609", children: "Loading metrics..." })) : dailyMetrics.length === 0 ? (_jsx("div", { className: "admin-analytics-page__section-391f609", children: "No data points for this date range." })) : (_jsx("div", { className: "admin-analytics-page__layout-4683ff9", children: dailyMetrics.map((m, idx) => {
                            const sTotal = Number(m?.sales_total) || 0;
                            const oCount = Number(m?.orders_count) || 0;
                            const h = maxSales > 0 ? (sTotal / maxSales) * 100 : 0;
                            return (_jsxs("div", { className: "admin-analytics-page__layout-72a197d", children: [_jsxs("div", { className: "admin-analytics-page__panel-82f9dca", children: ["\u20B9", sTotal, " (", oCount, " orders)"] }), _jsx("div", { style: { height: `${Math.max(h, 4)}%` }, className: "admin-analytics-page__panel-220d3d3" }), _jsx("span", { className: "admin-analytics-page__text-c9e18dd", children: m?.date_str ? String(m.date_str).slice(5) : `D${idx + 1}` })] }, idx));
                        }) }))] }), _jsxs("div", { className: "admin-analytics-page__section-3857a34 admin-card", children: [_jsx("h3", { className: "admin-analytics-page__heading-e09579b", children: "Product Inventory Distribution by Category" }), _jsx("p", { className: "admin-analytics-page__body-text-443b5c9", children: "Stock density across merchandise categories." }), _jsx("div", { className: "admin-analytics-page__layout-778b9a1", children: categoryDistribution.map((c) => (_jsxs("div", { className: "admin-analytics-page__layout-8e28695", children: [_jsxs("div", { children: [_jsx("div", { className: "admin-analytics-page__section-0aa2b92", children: c.category || "General" }), _jsxs("div", { className: "admin-analytics-page__section-e3ccf39", children: [c.product_count, " unique listings"] })] }), _jsxs("div", { className: "admin-analytics-page__section-d15f779", children: [c.total_stock, " in stock"] })] }, c.category))) })] })] }));
};
