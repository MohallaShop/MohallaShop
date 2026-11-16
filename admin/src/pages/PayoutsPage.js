import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
export const PayoutsPage = ({ initialStatus }) => {
    const { toast } = useToast();
    const [payouts, setPayouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
    // Settlement Processing Modal
    const [selectedPayout, setSelectedPayout] = useState(null);
    const [refNumber, setRefNumber] = useState("");
    const [notes, setNotes] = useState("");
    const fetchPayouts = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getPayouts();
            if (res && res.payouts) {
                setPayouts(res.payouts);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load seller payouts");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchPayouts();
    }, []);
    const handleOpenProcess = (p) => {
        setSelectedPayout(p);
        setRefNumber(`NEFT-${Date.now().toString().slice(-8)}`);
        setNotes("Weekly seller net payout settlement");
    };
    const handleConfirmProcess = async (e) => {
        e.preventDefault();
        if (!selectedPayout || !refNumber.trim())
            return;
        try {
            await adminApi.processPayout(selectedPayout.sellerId, selectedPayout.netPayout, refNumber.trim(), notes.trim());
            toast.success(`Settlement of ₹${selectedPayout.netPayout} processed for ${selectedPayout.storeName}`);
            setSelectedPayout(null);
            fetchPayouts();
        }
        catch (err) {
            toast.error(err.message || "Failed to process settlement");
        }
    };
    const totalGross = payouts.reduce((acc, p) => acc + p.grossSales, 0);
    const totalCommission = payouts.reduce((acc, p) => acc + p.commission, 0);
    const totalNetDue = payouts.reduce((acc, p) => acc + p.netPayout, 0);
    const displayedPayouts = statusFilter === "all"
        ? payouts
        : payouts.filter((p) => {
            if (statusFilter === "pending")
                return p.status === "pending";
            if (statusFilter === "approved")
                return p.status === "processing";
            if (statusFilter === "completed")
                return p.status === "paid" || p.status === "settled";
            return p.status === statusFilter;
        });
    return (_jsxs("div", { className: "admin-payouts-page__section-d97718c", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Merchant Payouts & Settlement" }), _jsx("p", { className: "admin-payouts-page__body-text-e5af03f admin-desc", children: "Weekly merchant gross sales, automated 5% platform commission deductions, and net disbursements." })] }), _jsxs("div", { className: "admin-payouts-page__layout-1184fa5", children: [_jsxs("div", { className: "admin-payouts-page__section-1d4147a admin-card", children: [_jsx("span", { className: "admin-payouts-page__text-c363327", children: "Gross Merchant Sales" }), _jsxs("div", { className: "admin-payouts-page__section-6ef0cfc", children: ["\u20B9", totalGross.toLocaleString("en-IN")] })] }), _jsxs("div", { className: "admin-payouts-page__section-1d4147a admin-card", children: [_jsx("span", { className: "admin-payouts-page__text-c363327", children: "Platform Commission (5%)" }), _jsxs("div", { className: "admin-payouts-page__section-841382a", children: ["\u20B9", totalCommission.toLocaleString("en-IN")] })] }), _jsxs("div", { className: "admin-payouts-page__section-1d4147a admin-card", children: [_jsx("span", { className: "admin-payouts-page__text-c363327", children: "Net Disbursable Balance" }), _jsxs("div", { className: "admin-payouts-page__section-eebeacd", children: ["\u20B9", totalNetDue.toLocaleString("en-IN")] })] })] }), _jsx("div", { className: "admin-payouts-page__layout-1d7ca28", children: [
                    { id: "all", label: "All Settlements" },
                    { id: "pending", label: "Pending Requests" },
                    { id: "approved", label: "Approved" },
                    { id: "completed", label: "Completed Payouts" },
                ].map((tab) => (_jsx("button", { type: "button", onClick: () => setStatusFilter(tab.id), className: `admin-payouts-page__action-a474a00 ${statusFilter === tab.id
                        ? "admin-payouts-page__action-8b102b1"
                        : "admin-payouts-page__action-2533923"}`, children: tab.label }, tab.id))) }), _jsx("div", { className: "admin-payouts-page__section-c1a3b47 admin-card", children: loading ? (_jsx("div", { className: "admin-payouts-page__section-8d57b9b", children: "Loading payout balances..." })) : displayedPayouts.length === 0 ? (_jsx("div", { className: "admin-payouts-page__section-5e5cd6d", children: "No payout records matching this filter." })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "admin-payouts-page__section-4a5ea7e", children: displayedPayouts.map((p) => (_jsxs("div", { className: "admin-payouts-page__section-888107d", children: [_jsxs("div", { className: "admin-payouts-page__layout-a5e75b2", children: [_jsxs("div", { className: "admin-payouts-page__section-d76f5d7", children: [_jsx("div", { className: "admin-payouts-page__section-381196b", children: p.storeName }), _jsxs("div", { className: "admin-payouts-page__section-2b3f8c0", children: [p.sellerName, " \u00B7 ", p.ordersCount, " orders"] })] }), _jsx(StatusBadge, { status: p.status, size: "sm" })] }), _jsxs("div", { className: "admin-payouts-page__layout-f0b7645", children: [_jsxs("div", { children: [_jsx("span", { className: "admin-payouts-page__text-967b974", children: "Gross" }), _jsxs("span", { className: "admin-payouts-page__text-fdeaacc", children: ["\u20B9", p.grossSales] })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-payouts-page__text-967b974", children: "Fee (5%)" }), _jsxs("span", { className: "admin-payouts-page__text-eec959c", children: ["-\u20B9", p.commission] })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-payouts-page__text-967b974", children: "Net Due" }), _jsxs("span", { className: "admin-payouts-page__text-a16d8ce", children: ["\u20B9", p.netPayout] })] })] }), _jsxs("div", { className: "admin-payouts-page__layout-1fef160", children: [_jsxs("div", { className: "admin-payouts-page__section-39e261d", children: [p.bankName, " \u00B7 ", p.accountNumber] }), _jsx("button", { onClick: () => handleOpenProcess(p), disabled: p.netPayout === 0, className: "admin-payouts-page__action-b5973cc", children: "Disburse Payout" })] })] }, p.sellerId))) }), _jsx("div", { className: "admin-payouts-page__section-d2f4d95", children: _jsxs("table", { className: "admin-payouts-page__table-cd6c829", children: [_jsx("thead", { children: _jsxs("tr", { className: "admin-payouts-page__row-90730bb", children: [_jsx("th", { className: "admin-payouts-page__column-heading-49374d2", children: "Store & Merchant" }), _jsx("th", { className: "admin-payouts-page__column-heading-49374d2", children: "Gross Sales" }), _jsx("th", { className: "admin-payouts-page__column-heading-49374d2", children: "Commission (5%)" }), _jsx("th", { className: "admin-payouts-page__column-heading-49374d2", children: "Net Due" }), _jsx("th", { className: "admin-payouts-page__column-heading-49374d2", children: "Bank / UPI Destination" }), _jsx("th", { className: "admin-payouts-page__column-heading-49374d2", children: "Status" }), _jsx("th", { className: "admin-payouts-page__column-heading-aa4e923", children: "Action" })] }) }), _jsx("tbody", { className: "admin-payouts-page__tbody-3a64428", children: displayedPayouts.map((p) => (_jsxs("tr", { className: "admin-payouts-page__row-95f52e7", children: [_jsxs("td", { className: "admin-payouts-page__cell-d4a7072", children: [_jsx("div", { className: "admin-payouts-page__section-6d8d5ab", children: p.storeName }), _jsxs("div", { className: "admin-payouts-page__section-13ffca4", children: [p.sellerName, " \u00B7 ", p.ordersCount, " orders"] })] }), _jsxs("td", { className: "admin-payouts-page__cell-81ac98e", children: ["\u20B9", p.grossSales.toLocaleString("en-IN")] }), _jsxs("td", { className: "admin-payouts-page__cell-bad39ef", children: ["-\u20B9", p.commission.toLocaleString("en-IN")] }), _jsxs("td", { className: "admin-payouts-page__cell-56b1ef2", children: ["\u20B9", p.netPayout.toLocaleString("en-IN")] }), _jsxs("td", { className: "admin-payouts-page__cell-d4a7072", children: [_jsx("div", { className: "admin-payouts-page__section-2938aae", children: p.bankName }), _jsxs("div", { className: "admin-payouts-page__section-900c6f2", children: [p.accountNumber, " (", p.ifscCode, ")"] })] }), _jsx("td", { className: "admin-payouts-page__cell-d4a7072", children: _jsx(StatusBadge, { status: p.status, size: "sm" }) }), _jsx("td", { className: "admin-payouts-page__cell-2b3ce0b", children: _jsx("button", { onClick: () => handleOpenProcess(p), disabled: p.netPayout === 0, className: "admin-payouts-page__action-09485c7", children: "Disburse Payout" }) })] }, p.sellerId))) })] }) })] })) }), selectedPayout && (_jsx("div", { className: "admin-payouts-page__layout-c802f8f", children: _jsxs("div", { className: "admin-payouts-page__panel-5565e11", children: [_jsxs("div", { className: "admin-payouts-page__layout-fbb082e", children: [_jsxs("div", { children: [_jsx("h3", { className: "admin-payouts-page__heading-50213b9", children: "Disburse Merchant Payout" }), _jsxs("p", { className: "admin-payouts-page__body-text-4047219", children: [selectedPayout.storeName, " (", selectedPayout.sellerName, ")"] })] }), _jsx("button", { onClick: () => setSelectedPayout(null), className: "admin-payouts-page__action-1126627", children: "\u2715" })] }), _jsxs("form", { onSubmit: handleConfirmProcess, className: "admin-payouts-page__form-2ee86e7", children: [_jsxs("div", { className: "admin-payouts-page__layout-9df925f", children: [_jsx("span", { className: "admin-payouts-page__text-5a08bd2", children: "Net Disbursable Amount:" }), _jsxs("span", { className: "admin-payouts-page__text-9919a5d", children: ["\u20B9", selectedPayout.netPayout] })] }), _jsxs("div", { className: "admin-payouts-page__panel-847bddf", children: [_jsxs("div", { children: ["Bank: ", _jsx("strong", { className: "admin-payouts-page__strong-fe684ad", children: selectedPayout.bankName })] }), _jsxs("div", { children: ["Account: ", _jsx("strong", { className: "admin-payouts-page__strong-38162f8", children: selectedPayout.accountNumber })] }), _jsxs("div", { children: ["IFSC: ", _jsx("strong", { className: "admin-payouts-page__strong-38162f8", children: selectedPayout.ifscCode })] }), selectedPayout.upiId && _jsxs("div", { children: ["UPI: ", _jsx("strong", { className: "admin-payouts-page__strong-38162f8", children: selectedPayout.upiId })] })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-payouts-page__field-label-1a926ab", children: "Bank Reference / UTR Number *" }), _jsx("input", { type: "text", value: refNumber, onChange: (e) => setRefNumber(e.target.value), required: true, className: "admin-payouts-page__field-58d39bc" })] }), _jsxs("div", { children: [_jsx("label", { className: "admin-payouts-page__field-label-1a926ab", children: "Audit Settlement Note" }), _jsx("input", { type: "text", value: notes, onChange: (e) => setNotes(e.target.value), className: "admin-payouts-page__field-6815599" })] }), _jsxs("div", { className: "admin-payouts-page__layout-2c3bdc5", children: [_jsx("button", { type: "button", onClick: () => setSelectedPayout(null), className: "admin-payouts-page__action-93183ed", children: "Cancel" }), _jsx("button", { type: "submit", className: "admin-payouts-page__action-7d84a20", children: "Confirm Payout Sent" })] })] })] }) }))] }));
};
