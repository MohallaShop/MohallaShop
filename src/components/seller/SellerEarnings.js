import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { AnimatedCounter } from "./AnimatedCounter";
export const SellerEarnings = ({ orders = [], seller, onNavigateTab, }) => {
    const safeOrders = Array.isArray(orders) ? orders : [];
    const [dateRange, setDateRange] = useState("month");
    const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
    const [overviewPeriod, setOverviewPeriod] = useState("week");
    const [hoveredDay, setHoveredDay] = useState(null);
    const [activeTab, setActiveTab] = useState("recent");
    const [showLearnMoreModal, setShowLearnMoreModal] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;
    const jumpToTab = (tab) => {
        setActiveTab(tab);
        document
            .getElementById("earnings-transactions")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    // Real or realistic baseline calculations
    const deliveredOrders = safeOrders.filter((o) => o.order_status === "delivered" || o.order_status === "completed");
    const realTotalSales = deliveredOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalSalesVal = realTotalSales > 0 ? realTotalSales : 32450;
    const todaySalesVal = Math.round(totalSalesVal * 0.126) || 4099;
    const todayOrdersVal = safeOrders.length > 0 ? Math.min(safeOrders.length, 14) : 8;
    const pendingSettlementVal = Math.round(totalSalesVal * 0.088) || 2850;
    const totalPayoutsVal = Math.round(totalSalesVal * 0.88) || 28600;
    const nextPayoutVal = 8450;
    // Masked bank details
    const rawAccount = seller?.account_number || "382948294321";
    const maskedAccount = `•••• ${rawAccount.slice(-4)}`;
    const bankName = seller?.bank_name || "State Bank of India (SBI)";
    // Dual Bar Chart data (Mon - Sun)
    const chartData = [
        { day: "Mon", sales: 4200, earnings: 3800 },
        { day: "Tue", sales: 6500, earnings: 5600 },
        { day: "Wed", sales: 5800, earnings: 5100 },
        { day: "Thu", sales: 8200, earnings: 7100 },
        { day: "Fri", sales: 12500, earnings: 10200, highlight: true },
        { day: "Sat", sales: 9400, earnings: 8100 },
        { day: "Sun", sales: 11800, earnings: 9800 },
    ];
    // Mock / Real transactions
    const transactions = [
        {
            id: "TX-101",
            date: "22 Apr 2024, 10:24 AM",
            type: "Order Earnings",
            description: "Order payment received",
            orderId: "#MS00124",
            amount: 240,
            status: "Pending Settlement",
        },
        {
            id: "TX-102",
            date: "22 Apr 2024, 09:18 AM",
            type: "Order Earnings",
            description: "Order payment received",
            orderId: "#MS00123",
            amount: 450,
            status: "Pending Settlement",
        },
        {
            id: "TX-103",
            date: "21 Apr 2024, 08:45 AM",
            type: "Order Earnings",
            description: "Order payment received",
            orderId: "#MS00122",
            amount: 280,
            status: "Pending Settlement",
        },
        {
            id: "TX-104",
            date: "20 Apr 2024, 07:32 PM",
            type: "Order Earnings",
            description: "Order payment received",
            orderId: "#MS00121",
            amount: 98,
            status: "Transferred",
        },
        {
            id: "TX-105",
            date: "20 Apr 2024, 05:12 PM",
            type: "Refund Adjustment",
            description: "Refund for Order #MS00120",
            orderId: "#MS00120",
            amount: -50,
            status: "Completed",
        },
        {
            id: "TX-106",
            date: "19 Apr 2024, 02:40 PM",
            type: "Order Earnings",
            description: "Order payment received",
            orderId: "#MS00119",
            amount: 620,
            status: "Transferred",
        },
        {
            id: "TX-107",
            date: "18 Apr 2024, 11:15 AM",
            type: "Order Earnings",
            description: "Order payment received",
            orderId: "#MS00118",
            amount: 340,
            status: "Transferred",
        },
    ];
    // Payout history data
    const payoutHistory = [
        {
            ref: "PO-20240415-098",
            date: "15 Apr 2024",
            amount: 12450,
            account: `SBI ${maskedAccount}`,
            status: "Completed",
            utr: "SBIN0029384920",
        },
        {
            ref: "PO-20240408-087",
            date: "08 Apr 2024",
            amount: 9850,
            account: `SBI ${maskedAccount}`,
            status: "Completed",
            utr: "SBIN0019284729",
        },
        {
            ref: "PO-20240401-076",
            date: "01 Apr 2024",
            amount: 6300,
            account: `SBI ${maskedAccount}`,
            status: "Completed",
            utr: "SBIN0009283746",
        },
    ];
    // Settlement details breakdown
    const settlementDetails = [
        { period: "15 Apr - 21 Apr 2024", gross: 8450, commission: 0, deliveryFees: 0, tax: 84.5, net: 8365.5, expectedDate: "29 Apr 2024", status: "In Process" },
        { period: "08 Apr - 14 Apr 2024", gross: 12575, commission: 0, deliveryFees: 0, tax: 125, net: 12450, expectedDate: "15 Apr 2024", status: "Settled" },
        { period: "01 Apr - 07 Apr 2024", gross: 9950, commission: 0, deliveryFees: 0, tax: 100, net: 9850, expectedDate: "08 Apr 2024", status: "Settled" },
    ];
    const totalPages = Math.ceil(transactions.length / pageSize) || 1;
    const paginatedTransactions = transactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const dateLabel = useMemo(() => {
        if (dateRange === "week")
            return "15 Apr 2024 - 21 Apr 2024";
        if (dateRange === "month")
            return "01 Apr 2024 - 30 Apr 2024";
        if (dateRange === "year")
            return "01 Jan 2024 - 31 Dec 2024";
        return "Custom Date Range";
    }, [dateRange]);
    return (_jsxs("div", { className: "sellersellerearnings__container-001", children: [_jsxs("div", { className: "sellersellerearnings__layout-001", children: [_jsxs("div", { children: [_jsx("h1", { className: "sellersellerearnings__heading-001", children: "Earnings & Payouts" }), _jsx("p", { className: "sellersellerearnings__copy-001", children: "Track your sales, earnings and settlement payments." })] }), _jsxs("div", { className: "sellersellerearnings__container-002", children: [_jsxs("button", { type: "button", onClick: () => setIsDateDropdownOpen(!isDateDropdownOpen), className: "sellersellerearnings__primary-button-001", children: [_jsx("svg", { className: "sellersellerearnings__icon-001", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" }) }), _jsx("span", { children: dateLabel }), _jsx("svg", { className: "sellersellerearnings__icon-002", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M19 9l-7 7-7-7" }) })] }), isDateDropdownOpen && (_jsx("div", { className: "sellersellerearnings__card-001 animate-fadeIn", children: [
                                    { id: "week", label: "This Week" },
                                    { id: "month", label: "This Month (01 - 30 Apr)" },
                                    { id: "year", label: "This Year (2024)" },
                                    { id: "custom", label: "Custom Range..." },
                                ].map((opt) => (_jsxs("button", { type: "button", onClick: () => {
                                        setDateRange(opt.id);
                                        setIsDateDropdownOpen(false);
                                    }, className: `sellersellerearnings__primary-button-002 ${dateRange === opt.id ? "sellersellerearnings__primary-button-003" : "sellersellerearnings__action-button-001"}`, children: [_jsx("span", { children: opt.label }), dateRange === opt.id && _jsx("span", { className: "sellersellerearnings__text-001", children: "\u2713" })] }, opt.id))) }))] })] }), _jsxs("div", { className: "sellersellerearnings__grid-001", children: [_jsxs("button", { type: "button", onClick: () => jumpToTab("recent"), className: "sellersellerearnings__primary-button-004", children: [_jsx("div", { className: "sellersellerearnings__layout-002", children: _jsx("svg", { className: "sellersellerearnings__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" }) }) }), _jsxs("div", { className: "sellersellerearnings__container-003", children: [_jsx("div", { className: "sellersellerearnings__container-004", children: "Today's Sales" }), _jsx("div", { className: "sellersellerearnings__container-005", children: _jsx(AnimatedCounter, { value: todaySalesVal, prefix: "\u20B9" }) }), _jsxs("div", { className: "sellersellerearnings__layout-003", children: [_jsx("span", { className: "sellersellerearnings__text-002", children: "\u2191 18% vs yesterday" }), _jsxs("svg", { viewBox: "0 0 60 20", className: "sellersellerearnings__icon-004", preserveAspectRatio: "none", children: [_jsx("path", { d: "M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z", fill: "currentColor", opacity: "0.15" }), _jsx("path", { d: "M0 18 Q15 19, 30 11 T60 3", stroke: "currentColor", strokeWidth: "1.8", fill: "none", strokeLinecap: "round" })] })] })] })] }), _jsxs("button", { type: "button", onClick: () => onNavigateTab?.("orders"), className: "sellersellerearnings__success-button-001", children: [_jsx("div", { className: "sellersellerearnings__layout-004", children: _jsx("svg", { className: "sellersellerearnings__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" }) }) }), _jsxs("div", { className: "sellersellerearnings__container-003", children: [_jsx("div", { className: "sellersellerearnings__container-004", children: "Today's Orders" }), _jsx("div", { className: "sellersellerearnings__container-005", children: _jsx(AnimatedCounter, { value: todayOrdersVal }) }), _jsxs("div", { className: "sellersellerearnings__layout-003", children: [_jsx("span", { className: "sellersellerearnings__text-002", children: "\u2191 2 new" }), _jsxs("svg", { viewBox: "0 0 60 20", className: "sellersellerearnings__icon-005", preserveAspectRatio: "none", children: [_jsx("path", { d: "M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z", fill: "currentColor", opacity: "0.15" }), _jsx("path", { d: "M0 18 Q15 19, 30 11 T60 3", stroke: "currentColor", strokeWidth: "1.8", fill: "none", strokeLinecap: "round" })] })] })] })] }), _jsxs("button", { type: "button", onClick: () => jumpToTab("recent"), className: "sellersellerearnings__action-button-002", children: [_jsx("div", { className: "sellersellerearnings__layout-005", children: _jsx("svg", { className: "sellersellerearnings__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" }) }) }), _jsxs("div", { className: "sellersellerearnings__container-003", children: [_jsx("div", { className: "sellersellerearnings__container-004", children: "Total Sales" }), _jsx("div", { className: "sellersellerearnings__container-005", children: _jsx(AnimatedCounter, { value: totalSalesVal, prefix: "\u20B9" }) }), _jsxs("div", { className: "sellersellerearnings__layout-003", children: [_jsx("span", { className: "sellersellerearnings__text-002", children: "\u2191 12% this month" }), _jsxs("svg", { viewBox: "0 0 60 20", className: "sellersellerearnings__icon-006", preserveAspectRatio: "none", children: [_jsx("path", { d: "M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z", fill: "currentColor", opacity: "0.15" }), _jsx("path", { d: "M0 18 Q15 19, 30 11 T60 3", stroke: "currentColor", strokeWidth: "1.8", fill: "none", strokeLinecap: "round" })] })] })] })] }), _jsxs("button", { type: "button", onClick: () => jumpToTab("settlement"), className: "sellersellerearnings__action-button-003", children: [_jsx("div", { className: "sellersellerearnings__layout-006", children: _jsx("svg", { className: "sellersellerearnings__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("div", { className: "sellersellerearnings__container-003", children: [_jsx("div", { className: "sellersellerearnings__container-004", children: "Pending Settlement" }), _jsx("div", { className: "sellersellerearnings__container-005", children: _jsx(AnimatedCounter, { value: pendingSettlementVal, prefix: "\u20B9" }) }), _jsxs("div", { className: "sellersellerearnings__layout-003", children: [_jsx("span", { className: "sellersellerearnings__text-003", children: "Will transfer in 7 days" }), _jsxs("svg", { viewBox: "0 0 60 20", className: "sellersellerearnings__icon-007", preserveAspectRatio: "none", children: [_jsx("path", { d: "M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z", fill: "currentColor", opacity: "0.15" }), _jsx("path", { d: "M0 18 Q15 19, 30 11 T60 3", stroke: "currentColor", strokeWidth: "1.8", fill: "none", strokeLinecap: "round" })] })] })] })] }), _jsxs("button", { type: "button", onClick: () => jumpToTab("payouts"), className: "sellersellerearnings__danger-button-001", children: [_jsx("div", { className: "sellersellerearnings__layout-007", children: _jsx("svg", { className: "sellersellerearnings__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" }) }) }), _jsxs("div", { className: "sellersellerearnings__container-003", children: [_jsx("div", { className: "sellersellerearnings__container-004", children: "Total Payouts" }), _jsx("div", { className: "sellersellerearnings__container-005", children: _jsx(AnimatedCounter, { value: totalPayoutsVal, prefix: "\u20B9" }) }), _jsxs("div", { className: "sellersellerearnings__layout-003", children: [_jsx("span", { className: "sellersellerearnings__text-004", children: "12 transfers completed" }), _jsxs("svg", { viewBox: "0 0 60 20", className: "sellersellerearnings__icon-008", preserveAspectRatio: "none", children: [_jsx("path", { d: "M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z", fill: "currentColor", opacity: "0.15" }), _jsx("path", { d: "M0 18 Q15 19, 30 11 T60 3", stroke: "currentColor", strokeWidth: "1.8", fill: "none", strokeLinecap: "round" })] })] })] })] })] }), _jsxs("div", { className: "sellersellerearnings__grid-002", children: [_jsxs("div", { className: "sellersellerearnings__card-002", children: [_jsxs("div", { className: "sellersellerearnings__layout-008", children: [_jsxs("div", { children: [_jsx("h3", { className: "sellersellerearnings__heading-002", children: "Sales & Earnings Overview" }), _jsxs("div", { className: "sellersellerearnings__layout-009", children: [_jsxs("span", { className: "sellersellerearnings__text-005", children: [_jsx("span", { className: "sellersellerearnings__status-badge-001" }), _jsx("span", { children: "Sales" })] }), _jsxs("span", { className: "sellersellerearnings__text-005", children: [_jsx("span", { className: "sellersellerearnings__status-badge-002" }), _jsx("span", { children: "Earnings" })] })] })] }), _jsx("div", { className: "sellersellerearnings__layout-010", children: ["week", "month", "year"].map((period) => (_jsx("button", { type: "button", onClick: () => setOverviewPeriod(period), className: `sellersellerearnings__action-button-004 ${overviewPeriod === period
                                                ? "sellersellerearnings__action-button-005"
                                                : "sellersellerearnings__action-button-006"}`, children: period === "week" ? "This Week" : period === "month" ? "This Month" : "This Year" }, period))) })] }), _jsxs("div", { className: "sellersellerearnings__container-006", children: [_jsxs("div", { className: "sellersellerearnings__layout-011", children: [_jsxs("div", { className: "sellersellerearnings__layout-012", children: [_jsx("span", { children: "12k" }), _jsx("span", { children: "9k" }), _jsx("span", { children: "6k" }), _jsx("span", { children: "3k" }), _jsx("span", { children: "0" })] }), _jsxs("div", { className: "sellersellerearnings__layout-013", children: [_jsxs("div", { className: "sellersellerearnings__positioned-layer-001", children: [[0, 1, 2, 3].map((i) => (_jsx("div", { className: "sellersellerearnings__container-007" }, i))), _jsx("div", {})] }), chartData.map((d) => {
                                                        const barPx = Math.max(6, Math.round((d.sales / 12000) * 190));
                                                        const isActive = hoveredDay ? hoveredDay === d.day : !!d.highlight;
                                                        return (_jsxs("div", { onMouseEnter: () => setHoveredDay(d.day), onMouseLeave: () => setHoveredDay(null), onFocus: () => setHoveredDay(d.day), className: "sellersellerearnings__layout-014", style: { width: "100%" }, tabIndex: 0, children: [isActive && (_jsxs("div", { className: "sellersellerearnings__container-008 animate-fadeIn", style: { bottom: barPx + 8 }, children: [_jsxs("div", { className: "sellersellerearnings__container-009", children: ["\u20B9", d.sales.toLocaleString("en-IN")] }), _jsx("div", { className: "sellersellerearnings__container-010", children: d.day }), _jsx("div", { className: "sellersellerearnings__container-011" })] })), _jsx("div", { className: `sellersellerearnings__container-012 ${isActive
                                                                        ? "sellersellerearnings__container-013"
                                                                        : "sellersellerearnings__container-014"}`, style: { height: `${barPx}px` } })] }, d.day));
                                                    })] })] }), _jsxs("div", { className: "sellersellerearnings__layout-015", children: [_jsx("div", { className: "sellersellerearnings__container-015" }), _jsx("div", { className: "sellersellerearnings__layout-016", children: chartData.map((d) => (_jsx("span", { className: `sellersellerearnings__text-006 ${(hoveredDay ? hoveredDay === d.day : d.highlight)
                                                        ? "sellersellerearnings__text-007"
                                                        : "sellersellerearnings__text-008"}`, children: d.day }, d.day))) })] })] })] }), _jsxs("div", { className: "sellersellerearnings__card-003", children: [_jsx("div", { className: "sellersellerearnings__layout-017", children: _jsx("h3", { className: "sellersellerearnings__heading-002", children: "Payout Timeline" }) }), _jsx("div", { className: "sellersellerearnings__container-016", children: _jsxs("div", { className: "sellersellerearnings__layout-018", children: [_jsx("div", { className: "sellersellerearnings__container-017" }), _jsxs("div", { className: "sellersellerearnings__layout-019", children: [_jsx("div", { className: "sellersellerearnings__pill-001", children: "\u2713" }), _jsx("div", { className: "sellersellerearnings__container-018", children: "Order Delivered" }), _jsx("div", { className: "sellersellerearnings__container-019", children: "20 Apr" }), _jsx("div", { className: "sellersellerearnings__container-020", children: "\u20B98,450" })] }), _jsxs("div", { className: "sellersellerearnings__layout-019", children: [_jsx("div", { className: "sellersellerearnings__pill-001", children: "\u2713" }), _jsx("div", { className: "sellersellerearnings__container-018", children: "Settlement Eligible" }), _jsx("div", { className: "sellersellerearnings__container-019", children: "22 Apr" }), _jsx("div", { className: "sellersellerearnings__container-020", children: "\u20B98,450" })] }), _jsxs("div", { className: "sellersellerearnings__layout-019", children: [_jsx("div", { className: "sellersellerearnings__pill-002", children: _jsx("svg", { className: "sellersellerearnings__icon-009", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" }) }) }), _jsx("div", { className: "sellersellerearnings__container-021", children: "Transfer to Bank" }), _jsx("div", { className: "sellersellerearnings__container-019", children: "29 Apr" }), _jsx("div", { className: "sellersellerearnings__container-022", children: "\u20B98,450" }), _jsx("span", { className: "sellersellerearnings__text-009", children: "In 7 days" })] }), _jsxs("div", { className: "sellersellerearnings__layout-020", children: [_jsx("div", { className: "sellersellerearnings__pill-003", children: "\u2605" }), _jsx("div", { className: "sellersellerearnings__container-023", children: "Completed" }), _jsx("div", { className: "sellersellerearnings__container-024", children: "-" })] })] }) }), _jsxs("div", { className: "sellersellerearnings__layout-021", children: [_jsxs("div", { className: "sellersellerearnings__layout-022", children: [_jsx("div", { className: "sellersellerearnings__layout-023", children: _jsx("svg", { className: "sellersellerearnings__icon-009", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("p", { className: "sellersellerearnings__copy-002", children: ["Your earnings are transferred to your bank account ", _jsx("strong", { children: "7 days" }), " after order delivery."] })] }), _jsx("button", { type: "button", onClick: () => setShowLearnMoreModal(true), className: "sellersellerearnings__primary-button-005", children: "Learn More" })] })] })] }), _jsx("div", { className: "sellersellerearnings__card-004", children: _jsxs("div", { className: "sellersellerearnings__grid-003", children: [_jsxs("div", { className: "sellersellerearnings__layout-024", children: [_jsx("div", { className: "sellersellerearnings__layout-025", children: _jsx("svg", { className: "sellersellerearnings__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" }) }) }), _jsxs("div", { children: [_jsx("span", { className: "sellersellerearnings__text-010", children: "Available for Next Payout" }), _jsxs("div", { className: "sellersellerearnings__container-025", children: ["\u20B9", nextPayoutVal.toLocaleString()] }), _jsxs("span", { className: "sellersellerearnings__text-011", children: [_jsx("span", { children: "From 15 delivered orders" }), _jsx("span", { className: "sellersellerearnings__text-012", title: "Delivered and settlement matured", children: "\u24D8" })] })] })] }), _jsxs("div", { className: "sellersellerearnings__layout-026", children: [_jsx("div", { className: "sellersellerearnings__layout-027", children: _jsx("svg", { className: "sellersellerearnings__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" }) }) }), _jsxs("div", { children: [_jsx("span", { className: "sellersellerearnings__text-010", children: "Next Payout Date" }), _jsx("div", { className: "sellersellerearnings__container-026", children: "29 Apr 2024" }), _jsx("span", { className: "sellersellerearnings__text-013", children: "In 7 days" })] })] }), _jsxs("div", { className: "sellersellerearnings__layout-026", children: [_jsx("div", { className: "sellersellerearnings__layout-028", children: _jsx("svg", { className: "sellersellerearnings__icon-003", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" }) }) }), _jsxs("div", { children: [_jsx("span", { className: "sellersellerearnings__text-010", children: "Bank Account" }), _jsx("div", { className: "sellersellerearnings__container-027", children: maskedAccount }), _jsx("span", { className: "sellersellerearnings__text-014", children: bankName })] })] }), _jsx("div", { className: "sellersellerearnings__layout-029", children: _jsxs("button", { type: "button", onClick: () => onNavigateTab && onNavigateTab("settings"), className: "sellersellerearnings__primary-button-006", children: [_jsxs("svg", { className: "sellersellerearnings__icon-009", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" })] }), _jsx("span", { children: "Manage Bank Details" })] }) })] }) }), _jsxs("div", { id: "earnings-transactions", className: "sellersellerearnings__card-005", children: [_jsx("div", { className: "sellersellerearnings__layout-030", children: [
                            { id: "recent", label: "Recent Transactions" },
                            { id: "payouts", label: "Payout History" },
                            { id: "settlement", label: "Settlement Details" },
                            { id: "order_wise", label: "Order Wise Earnings" },
                        ].map((tab) => {
                            const isActive = activeTab === tab.id;
                            return (_jsx("button", { type: "button", onClick: () => {
                                    setActiveTab(tab.id);
                                    setCurrentPage(1);
                                }, className: `sellersellerearnings__action-button-007 ${isActive
                                    ? "sellersellerearnings__action-button-005"
                                    : "sellersellerearnings__action-button-008"}`, children: tab.label }, tab.id));
                        }) }), activeTab === "recent" && (_jsx("div", { className: "sellersellerearnings__container-028", children: _jsxs("table", { className: "sellersellerearnings__table-001", children: [_jsx("thead", { className: "sellersellerearnings__thead-001", children: _jsxs("tr", { children: [_jsx("th", { className: "sellersellerearnings__th-001", children: "Date" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Type" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Description" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Order ID" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Amount" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Status" }), _jsx("th", { className: "sellersellerearnings__th-002", children: "Actions" })] }) }), _jsx("tbody", { className: "sellersellerearnings__tbody-001", children: paginatedTransactions.map((tx) => (_jsxs("tr", { className: "sellersellerearnings__tr-001", children: [_jsx("td", { className: "sellersellerearnings__td-001", children: tx.date }), _jsx("td", { className: "sellersellerearnings__td-002", children: _jsxs("span", { className: `sellersellerearnings__text-015 ${tx.amount >= 0 ? "sellersellerearnings__text-016" : "sellersellerearnings__text-017"}`, children: [_jsx("span", { children: tx.amount >= 0 ? "↑" : "⊖" }), _jsx("span", { children: tx.type })] }) }), _jsx("td", { className: "sellersellerearnings__td-003", children: tx.description }), _jsx("td", { className: "sellersellerearnings__td-004", children: _jsx("span", { className: "sellersellerearnings__text-018", children: tx.orderId }) }), _jsx("td", { className: "sellersellerearnings__td-005", children: _jsx("span", { className: tx.amount >= 0 ? "sellersellerearnings__text-007" : "sellersellerearnings__text-017", children: tx.amount >= 0 ? `₹${tx.amount}` : `-₹${Math.abs(tx.amount)}` }) }), _jsx("td", { className: "sellersellerearnings__td-004", children: _jsx("span", { className: `sellersellerearnings__status-badge-003 ${tx.status === "Pending Settlement"
                                                        ? "sellersellerearnings__text-019"
                                                        : tx.status === "Transferred"
                                                            ? "sellersellerearnings__text-020"
                                                            : "sellersellerearnings__text-021"}`, children: tx.status }) }), _jsx("td", { className: "sellersellerearnings__td-006", children: _jsx("button", { type: "button", className: "sellersellerearnings__action-button-009", title: "View transaction details", children: "\u22EE" }) })] }, tx.id))) })] }) })), activeTab === "payouts" && (_jsx("div", { className: "sellersellerearnings__container-028", children: _jsxs("table", { className: "sellersellerearnings__table-001", children: [_jsx("thead", { className: "sellersellerearnings__thead-001", children: _jsxs("tr", { children: [_jsx("th", { className: "sellersellerearnings__th-001", children: "Payout Ref" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Date" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Amount" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Bank Destination" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "UTR Reference" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Status" })] }) }), _jsx("tbody", { className: "sellersellerearnings__tbody-001", children: payoutHistory.map((po) => (_jsxs("tr", { className: "sellersellerearnings__tr-001", children: [_jsx("td", { className: "sellersellerearnings__td-007", children: po.ref }), _jsx("td", { className: "sellersellerearnings__td-008", children: po.date }), _jsxs("td", { className: "sellersellerearnings__td-009", children: ["\u20B9", po.amount.toLocaleString()] }), _jsx("td", { className: "sellersellerearnings__td-010", children: po.account }), _jsx("td", { className: "sellersellerearnings__td-011", children: po.utr }), _jsx("td", { className: "sellersellerearnings__td-004", children: _jsxs("span", { className: "sellersellerearnings__status-badge-004", children: ["\u2713 ", po.status] }) })] }, po.ref))) })] }) })), activeTab === "settlement" && (_jsx("div", { className: "sellersellerearnings__container-028", children: _jsxs("table", { className: "sellersellerearnings__table-001", children: [_jsx("thead", { className: "sellersellerearnings__thead-001", children: _jsxs("tr", { children: [_jsx("th", { className: "sellersellerearnings__th-001", children: "Cycle Period" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Gross Sales" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Platform Fee (0%)" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "TDS/TCS (1%)" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Net Settlement" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Payout Date" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Status" })] }) }), _jsx("tbody", { className: "sellersellerearnings__tbody-001", children: settlementDetails.map((st, i) => (_jsxs("tr", { className: "sellersellerearnings__tr-001", children: [_jsx("td", { className: "sellersellerearnings__td-012", children: st.period }), _jsxs("td", { className: "sellersellerearnings__td-013", children: ["\u20B9", st.gross.toLocaleString()] }), _jsx("td", { className: "sellersellerearnings__td-014", children: "\u20B90 (0% Promo)" }), _jsxs("td", { className: "sellersellerearnings__td-015", children: ["\u20B9", st.tax] }), _jsxs("td", { className: "sellersellerearnings__td-009", children: ["\u20B9", st.net.toLocaleString()] }), _jsx("td", { className: "sellersellerearnings__td-008", children: st.expectedDate }), _jsx("td", { className: "sellersellerearnings__td-004", children: _jsx("span", { className: `sellersellerearnings__status-badge-003 ${st.status === "Settled" ? "sellersellerearnings__text-020" : "sellersellerearnings__text-019"}`, children: st.status }) })] }, i))) })] }) })), activeTab === "order_wise" && (_jsx("div", { className: "sellersellerearnings__container-028", children: _jsxs("table", { className: "sellersellerearnings__table-001", children: [_jsx("thead", { className: "sellersellerearnings__thead-001", children: _jsxs("tr", { children: [_jsx("th", { className: "sellersellerearnings__th-001", children: "Order ID" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Items Total" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Commission" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Payment Method" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Seller Earning" }), _jsx("th", { className: "sellersellerearnings__th-001", children: "Settlement Status" })] }) }), _jsx("tbody", { className: "sellersellerearnings__tbody-001", children: [
                                        { id: "#MS00124", total: 240, method: "UPI Online", earning: 240, status: "Eligible for next cycle" },
                                        { id: "#MS00123", total: 450, method: "UPI Online", earning: 450, status: "Eligible for next cycle" },
                                        { id: "#MS00122", total: 280, method: "Cash on Delivery", earning: 280, status: "Eligible for next cycle" },
                                        { id: "#MS00121", total: 98, method: "UPI Online", earning: 98, status: "Settled in Bank" },
                                    ].map((row) => (_jsxs("tr", { className: "sellersellerearnings__tr-001", children: [_jsx("td", { className: "sellersellerearnings__td-016", children: row.id }), _jsxs("td", { className: "sellersellerearnings__td-010", children: ["\u20B9", row.total] }), _jsx("td", { className: "sellersellerearnings__td-014", children: "\u20B90 (0% Fee)" }), _jsx("td", { className: "sellersellerearnings__td-008", children: row.method }), _jsxs("td", { className: "sellersellerearnings__td-009", children: ["\u20B9", row.earning] }), _jsx("td", { className: "sellersellerearnings__td-004", children: _jsx("span", { className: "sellersellerearnings__status-badge-005", children: row.status }) })] }, row.id))) })] }) })), _jsxs("div", { className: "sellersellerearnings__layout-031", children: [_jsxs("span", { children: ["Showing page ", currentPage, " of ", totalPages] }), _jsxs("div", { className: "sellersellerearnings__layout-032", children: [_jsx("button", { type: "button", disabled: currentPage <= 1, onClick: () => setCurrentPage((p) => Math.max(1, p - 1)), className: "sellersellerearnings__action-button-010", children: "Previous" }), _jsx("button", { type: "button", disabled: currentPage >= totalPages, onClick: () => setCurrentPage((p) => Math.min(totalPages, p + 1)), className: "sellersellerearnings__action-button-010", children: "Next" })] })] })] }), showLearnMoreModal && (_jsx("div", { className: "sellersellerearnings__overlay-001 animate-fadeIn", children: _jsxs("div", { className: "sellersellerearnings__card-006", children: [_jsxs("div", { className: "sellersellerearnings__layout-033", children: [_jsxs("div", { className: "sellersellerearnings__layout-034", children: [_jsx("span", { className: "sellersellerearnings__text-022", children: "\uD83C\uDFE6" }), _jsx("h3", { className: "sellersellerearnings__heading-003", children: "MohallaShop Settlement Policy" })] }), _jsx("button", { type: "button", onClick: () => setShowLearnMoreModal(false), className: "sellersellerearnings__action-button-011", children: "\u2715" })] }), _jsxs("div", { className: "sellersellerearnings__container-029", children: [_jsxs("p", { children: [_jsx("strong", { children: "1. 7-Day Order Matured Cycle:" }), " Every order delivered to a customer undergoes a 7-day customer satisfaction and return resolution window."] }), _jsxs("p", { children: [_jsx("strong", { children: "2. 0% Introductory Commission:" }), " MohallaShop charges 0% platform fee on all eligible orders for verified local neighborhood merchants."] }), _jsxs("p", { children: [_jsx("strong", { children: "3. Automated NEFT/IMPS Payout:" }), " Once an order passes the 7-day threshold, its earnings are grouped into the weekly batch and transferred directly to your verified bank account."] }), _jsxs("p", { children: [_jsx("strong", { children: "4. Bank Verification:" }), " Ensure your IFSC and bank account numbers are verified in Store Settings to avoid any settlement delays."] })] }), _jsx("div", { className: "sellersellerearnings__layout-035", children: _jsx("button", { type: "button", onClick: () => setShowLearnMoreModal(false), className: "sellersellerearnings__action-button-012", children: "Got It" }) })] }) }))] }));
};
