import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
export const PaymentsPage = ({ initialStatus }) => {
    const { toast } = useToast();
    const [payments, setPayments] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
    const [page, setPage] = useState(1);
    const limit = 15;
    // Selected Payment for Detail Drawer
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    // Refund Confirmation Dialog
    const [refundDialog, setRefundDialog] = useState({
        isOpen: false,
    });
    const fetchPayments = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getPayments({
                search,
                status: statusFilter,
                page,
                limit,
            });
            if (res) {
                setPayments(res.payments || []);
                setTotal(res.total || res.payments?.length || 0);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load payments");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchPayments();
    }, [search, statusFilter, page]);
    const handleOpenDetail = (payment) => {
        setSelectedPayment(payment);
        setDrawerOpen(true);
    };
    const promptRefund = (paymentId, amount) => {
        setRefundDialog({
            isOpen: true,
            paymentId,
            amount,
        });
    };
    const handleConfirmRefund = async (reason) => {
        if (!refundDialog.paymentId)
            return;
        try {
            const res = await adminApi.refundPayment(refundDialog.paymentId, reason || "Admin operational refund");
            toast.success(res.message || "Refund issued successfully");
            setRefundDialog({ isOpen: false });
            setDrawerOpen(false);
            fetchPayments();
        }
        catch (err) {
            toast.error(err.message || "Failed to issue refund");
        }
    };
    const totalVolume = payments.reduce((acc, p) => acc + (p.amount || 0), 0);
    const successCount = payments.filter((p) => p.status === "success").length;
    const refundedCount = payments.filter((p) => p.status === "refunded").length;
    const columns = [
        {
            key: "transaction_id",
            header: "Transaction ID",
            render: (p) => (_jsx("span", { className: "admin-payments-page__text-8b03bef", children: p.transaction_id || `TXN-${p.id * 8921}` })),
        },
        {
            key: "order_number",
            header: "Order Reference",
            render: (p) => (_jsx("span", { className: "admin-payments-page__text-3cc23a3", children: p.order_number || `#${p.order_id}` })),
        },
        {
            key: "shop_name",
            header: "Merchant Store",
            render: (p) => (_jsx("span", { className: "admin-payments-page__text-2e72f5a", children: p.shop_name || "Merchant" })),
        },
        {
            key: "amount",
            header: "Amount",
            render: (p) => (_jsxs("span", { className: "admin-payments-page__text-a8f11d6", children: ["\u20B9", (p.amount || 0).toLocaleString("en-IN")] })),
        },
        {
            key: "payment_method",
            header: "Method",
            render: (p) => (_jsx("span", { className: "admin-payments-page__text-ad6eb83", children: p.payment_method || "UPI" })),
        },
        {
            key: "status",
            header: "Status",
            render: (p) => _jsx(StatusBadge, { status: p.status, size: "sm" }),
        },
        {
            key: "created_at",
            header: "Timestamp",
            align: "right",
            render: (p) => (_jsx("span", { className: "admin-payments-page__text-5e93612", children: new Date(p.created_at).toLocaleString("en-IN", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                }) })),
        },
        {
            key: "actions",
            header: "Action",
            align: "right",
            render: (p) => (_jsx("button", { onClick: (e) => {
                    e.stopPropagation();
                    handleOpenDetail(p);
                }, className: "admin-payments-page__action-764441f", children: "Inspect" })),
        },
    ];
    const mobileCardRender = (p) => (_jsxs("div", { className: "admin-payments-page__section-02450ae", children: [_jsxs("div", { className: "admin-payments-page__layout-c3d48ad", children: [_jsxs("div", { className: "admin-payments-page__section-7389dd1", children: [_jsx("div", { className: "admin-payments-page__section-836cf64", children: p.order_number || `#${p.order_id}` }), _jsxs("div", { className: "admin-payments-page__section-39559d1", children: [p.shop_name || "Merchant", " \u00B7 ", _jsx("span", { className: "admin-payments-page__text-fce39b8", children: p.transaction_id || `TXN-${p.id * 8921}` })] })] }), _jsx(StatusBadge, { status: p.status, size: "sm" })] }), _jsxs("div", { className: "admin-payments-page__layout-785370d", children: [_jsxs("div", { className: "admin-payments-page__section-a092f3c", children: ["Amount: ", _jsxs("strong", { className: "admin-payments-page__strong-1bc4457", children: ["\u20B9", p.amount] }), _jsx("span", { className: "admin-payments-page__text-b6a208a", children: "\u00B7" }), _jsx("span", { className: "admin-payments-page__text-bf502f3", children: p.payment_method })] }), _jsx("span", { className: "admin-payments-page__text-5594735", children: new Date(p.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) })] })] }));
    return (_jsxs("div", { className: "admin-payments-page__section-12797a8", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Payment Transactions Audit" }), _jsx("p", { className: "admin-payments-page__body-text-ce75699 admin-desc", children: "Central settlement log, gateway transactions, platform fee withholdings, and real-time refunds." })] }), _jsxs("div", { className: "admin-payments-page__layout-6fd7f7a", children: [_jsxs("div", { className: "admin-payments-page__section-62966fa admin-card", children: [_jsx("span", { className: "admin-payments-page__text-0fa9611", children: "Settled Volume" }), _jsxs("div", { className: "admin-payments-page__section-789c224", children: ["\u20B9", totalVolume.toLocaleString("en-IN")] })] }), _jsxs("div", { className: "admin-payments-page__section-62966fa admin-card", children: [_jsx("span", { className: "admin-payments-page__text-0fa9611", children: "Total Transactions" }), _jsx("div", { className: "admin-payments-page__section-789c224", children: total })] }), _jsxs("div", { className: "admin-payments-page__section-62966fa admin-card", children: [_jsx("span", { className: "admin-payments-page__text-0fa9611", children: "Successful" }), _jsx("div", { className: "admin-payments-page__section-ff5e57c", children: successCount })] }), _jsxs("div", { className: "admin-payments-page__section-62966fa admin-card", children: [_jsx("span", { className: "admin-payments-page__text-0fa9611", children: "Refunded" }), _jsx("div", { className: "admin-payments-page__section-8f0a222", children: refundedCount })] })] }), _jsx(FilterBar, { searchQuery: search, onSearchChange: (val) => {
                    setSearch(val);
                    setPage(1);
                }, searchPlaceholder: "Search by transaction ID, order number, or merchant store...", filters: [
                    {
                        key: "status",
                        label: "Payment Status",
                        value: statusFilter,
                        onChange: (val) => {
                            setStatusFilter(val);
                            setPage(1);
                        },
                        options: [
                            { label: "All Statuses", value: "all" },
                            { label: "Success / Paid", value: "success" },
                            { label: "Pending", value: "pending" },
                            { label: "Failed", value: "failed" },
                            { label: "Refunded", value: "refunded" },
                        ],
                    },
                ] }), _jsx(DataTable, { columns: columns, data: payments, keyExtractor: (p) => p.id, loading: loading, currentPage: page, totalPages: Math.ceil(total / limit) || 1, totalItems: total, onPageChange: setPage, onRowClick: handleOpenDetail, mobileCardRender: mobileCardRender, emptyTitle: "No payment transactions found", emptyDescription: "No transaction records match the specified search or filter criteria." }), _jsx(Drawer, { isOpen: drawerOpen, onClose: () => setDrawerOpen(false), title: selectedPayment?.transaction_id || `Transaction #${selectedPayment?.id || ""}`, subtitle: `Recorded at ${selectedPayment ? new Date(selectedPayment.created_at).toLocaleString() : ""}`, badge: selectedPayment ? _jsx(StatusBadge, { status: selectedPayment.status, size: "sm" }) : undefined, widthClass: "admin-payments-page__drawer-width-67a3b59", footer: _jsxs("div", { className: "admin-payments-page__layout-d466213", children: [_jsxs("span", { className: "admin-payments-page__text-5f20c63", children: ["Ref: ", _jsx("span", { className: "admin-payments-page__text-fce39b8", children: selectedPayment?.order_number || `#${selectedPayment?.order_id}` })] }), selectedPayment && selectedPayment.status === "success" && (_jsx("button", { onClick: () => promptRefund(selectedPayment.id, selectedPayment.amount), className: "admin-payments-page__action-f804b1a", children: "Issue Full Refund" }))] }), children: selectedPayment && (_jsxs("div", { className: "admin-payments-page__section-7674170", children: [_jsxs("div", { className: "admin-payments-page__panel-5ea4125", children: [_jsx("h4", { className: "admin-payments-page__heading-a93b113", children: "Transaction Breakdown" }), _jsxs("div", { className: "admin-payments-page__layout-ec3d996", children: [_jsx("span", { children: "Transaction Reference:" }), _jsx("span", { className: "admin-payments-page__text-3cc23a3", children: selectedPayment.transaction_id || `TXN-${selectedPayment.id * 8921}` })] }), _jsxs("div", { className: "admin-payments-page__layout-ec3d996", children: [_jsx("span", { children: "Associated Order:" }), _jsx("span", { className: "admin-payments-page__text-3cc23a3", children: selectedPayment.order_number || `#${selectedPayment.order_id}` })] }), _jsxs("div", { className: "admin-payments-page__layout-ec3d996", children: [_jsx("span", { children: "Merchant / Store:" }), _jsx("span", { className: "admin-payments-page__text-a3c3518", children: selectedPayment.shop_name || "Merchant" })] }), _jsxs("div", { className: "admin-payments-page__layout-ec3d996", children: [_jsx("span", { children: "Payment Method:" }), _jsx("span", { className: "admin-payments-page__text-57ae789", children: selectedPayment.payment_method })] }), _jsxs("div", { className: "admin-payments-page__layout-ec3d996", children: [_jsx("span", { children: "Transaction Status:" }), _jsx(StatusBadge, { status: selectedPayment.status, size: "sm" })] }), _jsxs("div", { className: "admin-payments-page__layout-aaf16db", children: [_jsx("span", { children: "Amount Paid:" }), _jsxs("span", { children: ["\u20B9", selectedPayment.amount] })] })] }), _jsxs("div", { className: "admin-payments-page__panel-73a1c1d", children: [_jsx("div", { className: "admin-payments-page__section-3216e5c", children: "Settlement & Audit Note" }), _jsx("div", { className: "admin-payments-page__section-d891e18", children: "Transactions are recorded with idempotency keys. Any refund issued here will automatically update the linked order status and adjust the merchant's gross settlement calculation." })] })] })) }), _jsx(ConfirmDialog, { isOpen: refundDialog.isOpen, title: "Confirm Operational Refund", message: `Are you sure you want to issue a full refund of ₹${refundDialog.amount || 0}? This will reverse the charge and update both payment and order ledger states.`, isDangerous: true, requireReason: true, onConfirm: handleConfirmRefund, onCancel: () => setRefundDialog({ isOpen: false }) })] }));
};
