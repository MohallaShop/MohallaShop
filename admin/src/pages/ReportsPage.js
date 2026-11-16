import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";
export const ReportsPage = ({ initialType }) => {
    const { toast } = useToast();
    const [selectedType, setSelectedType] = useState(initialType || "sales");
    const [previewRows, setPreviewRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const reportTypes = [
        { id: "sales", name: "Marketplace Sales Report", desc: "Detailed breakdown of orders, GMV, fees, and taxes." },
        { id: "orders", name: "Order History Report", desc: "Full transaction log with store, items, and status." },
        { id: "sellers", name: "Registered Merchants Report", desc: "Merchant profiles, GSTINs, addresses, and statuses." },
        { id: "inventory", name: "Inventory & Stock Levels", desc: "Stock quantities, pricing, and stock status across all shops." },
    ];
    const handleGeneratePreview = async (type) => {
        setSelectedType(type);
        setLoading(true);
        try {
            const res = await adminApi.getReportRows(type);
            if (res && res.rows) {
                setPreviewRows(res.rows);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to generate report preview");
        }
        finally {
            setLoading(false);
        }
    };
    const handleDownloadCsv = (type) => {
        const url = adminApi.downloadReportCsvUrl(type);
        window.open(url, "_blank");
        toast.success(`Exporting ${type} CSV report...`);
    };
    return (_jsxs("div", { className: "admin-reports-page__section-67a8173", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Report & Export Center" }), _jsx("p", { className: "admin-reports-page__body-text-716f512 admin-desc", children: "Generate structured operational summaries and download verified CSV files for audits and accounting." })] }), _jsx("div", { className: "admin-reports-page__layout-eee9ace", children: reportTypes.map((r) => (_jsxs("div", { className: "admin-reports-page__layout-22a10bd admin-card", children: [_jsxs("div", { children: [_jsxs("div", { className: "admin-reports-page__layout-3cd521c", children: [_jsx("span", { className: "admin-reports-page__text-c3172b2", children: "\uD83D\uDCCA" }), _jsx("h3", { className: "admin-reports-page__heading-21ca2e6", children: r.name })] }), _jsx("p", { className: "admin-reports-page__body-text-e3ff870", children: r.desc })] }), _jsxs("div", { className: "admin-reports-page__layout-cbbd319", children: [_jsx("button", { onClick: () => handleGeneratePreview(r.id), className: "admin-reports-page__action-9c60857", children: "Preview Data" }), _jsxs("button", { onClick: () => handleDownloadCsv(r.id), className: "admin-reports-page__action-a7b5e25", children: [_jsx("span", { children: "\uD83D\uDCE5" }), " Export CSV"] })] })] }, r.id))) }), _jsxs("div", { className: "admin-reports-page__section-eb31c73 admin-card", children: [_jsxs("div", { className: "admin-reports-page__layout-ad8aff5", children: [_jsxs("div", { children: [_jsxs("h3", { className: "admin-reports-page__heading-da5a288", children: ["Report Preview: ", selectedType] }), _jsx("p", { className: "admin-reports-page__body-text-e57254c", children: previewRows.length > 0 ? `Showing latest ${Math.min(previewRows.length, 10)} records` : "Click 'Preview Data' above to inspect." })] }), previewRows.length > 0 && (_jsxs("button", { onClick: () => handleDownloadCsv(selectedType), className: "admin-reports-page__action-c1c69b1", children: ["Download Full CSV (", previewRows.length, " rows)"] }))] }), loading ? (_jsx("div", { className: "admin-reports-page__section-8a9f90c", children: "Generating report preview..." })) : previewRows.length === 0 ? (_jsx("div", { className: "admin-reports-page__section-8a9f90c", children: "Select a report above to generate and inspect real records." })) : (_jsx("div", { className: "admin-reports-page__section-e2c2585", children: _jsxs("table", { className: "admin-reports-page__table-74a29a4", children: [_jsx("thead", { children: _jsx("tr", { className: "admin-reports-page__row-486efb4", children: Object.keys(previewRows[0]).map((k) => (_jsx("th", { className: "admin-reports-page__column-heading-9a74d9f", children: k.replace(/_/g, " ") }, k))) }) }), _jsx("tbody", { className: "admin-reports-page__tbody-5d79162", children: previewRows.slice(0, 10).map((row, idx) => (_jsx("tr", { className: "admin-reports-page__row-b711fc3", children: Object.values(row).map((v, vIdx) => (_jsx("td", { className: "admin-reports-page__cell-c5e433f", children: String(v ?? "—") }, vIdx))) }, idx))) })] }) }))] })] }));
};
