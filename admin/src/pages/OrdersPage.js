import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
const ORDER_STEPS = ["placed", "accepted", "preparing", "ready", "dispatched", "delivered"];
export const OrdersPage = ({ initialStatus, initialOrderId, }) => {
    const { toast } = useToast();
    const [orders, setOrders] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [page, setPage] = useState(1);
    const limit = 15;
    // Selected Order for Detail Drawer
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [orderDetail, setOrderDetail] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);
    // Status Action Confirmation Modal
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        title: "",
        message: "",
        actionType: "cancelled",
        requireReason: true,
        isDangerous: false,
    });
    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await adminApi.getOrders({
                search,
                status: statusFilter,
                payment_status: paymentFilter,
                page,
                limit,
            });
            if (res) {
                setOrders(res.orders || []);
                setTotal(res.total || 0);
            }
        }
        catch (err) {
            toast.error(err.message || "Failed to load orders");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchOrders();
    }, [search, statusFilter, paymentFilter, page]);
    const openOrderDetail = async (id) => {
        setSelectedOrderId(id);
        setDrawerOpen(true);
        setDetailLoading(true);
        try {
            const data = await adminApi.getOrder(id);
            setOrderDetail(data);
        }
        catch (err) {
            toast.error(err.message || "Failed to load order details");
        }
        finally {
            setDetailLoading(false);
        }
    };
    useEffect(() => {
        if (initialOrderId) {
            openOrderDetail(initialOrderId);
        }
    }, [initialOrderId]);
    const promptStatusChange = (orderId, status) => {
        const isDangerous = ["cancelled", "refunded"].includes(status);
        const requireReason = ["cancelled", "refunded"].includes(status);
        let title = `Update Order #${orderId} Status`;
        let message = `Are you sure you want to transition this order to '${status}'?`;
        if (status === "cancelled") {
            title = `Cancel Order #${orderId}`;
            message = "This will immediately halt order fulfillment. A clear operational reason is required.";
        }
        else if (status === "refunded") {
            title = `Issue Refund for Order #${orderId}`;
            message = "This will mark the order as refunded and update accounting and payment records. Reason required.";
        }
        else if (status === "delivered") {
            title = `Mark Order #${orderId} Delivered`;
            message = "Confirm that the customer has received all ordered items successfully.";
        }
        setConfirmDialog({
            isOpen: true,
            title,
            message,
            actionType: status,
            orderId,
            requireReason,
            isDangerous,
        });
    };
    const handleConfirmStatus = async (reason) => {
        if (!confirmDialog.orderId)
            return;
        try {
            const res = await adminApi.updateOrderStatus(confirmDialog.orderId, confirmDialog.actionType, reason);
            toast.success(res.message || "Order updated");
            setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
            if (selectedOrderId === confirmDialog.orderId) {
                openOrderDetail(confirmDialog.orderId);
            }
            fetchOrders();
        }
        catch (err) {
            toast.error(err.message || "Action failed");
        }
    };
    const currentOrder = orderDetail?.order;
    const currentStatusIndex = currentOrder ? ORDER_STEPS.indexOf(currentOrder.order_status) : -1;
    const isTerminated = currentOrder && ["cancelled", "refunded"].includes(currentOrder.order_status);
    const columns = [
        {
            key: "order_number",
            header: "Order Number",
            render: (o) => (_jsxs("div", { children: [_jsx("span", { className: "admin-orders-page__text-8dcb1b0", children: o.order_number }), _jsxs("div", { className: "admin-orders-page__section-daea196", children: [new Date(o.created_at).toLocaleDateString([], { month: "short", day: "numeric" }), " \u00B7", " ", new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })] })] })),
        },
        {
            key: "shop_name",
            header: "Store",
            render: (o) => _jsx("span", { className: "admin-orders-page__text-1d497c2", children: o.shop_name }),
        },
        {
            key: "items_count",
            header: "Items",
            render: (o) => _jsxs("span", { className: "admin-orders-page__text-569cd65", children: [o.items_count ?? 1, " items"] }),
        },
        {
            key: "total",
            header: "Total",
            render: (o) => _jsxs("span", { className: "admin-orders-page__text-b750815", children: ["\u20B9", o.total] }),
        },
        {
            key: "payment",
            header: "Payment",
            render: (o) => (_jsxs("div", { children: [_jsx("span", { className: "admin-orders-page__text-4c2c201", children: o.payment_method }), _jsxs("span", { className: "admin-orders-page__text-e511c6c", children: ["(", o.payment_status, ")"] })] })),
        },
        {
            key: "order_status",
            header: "Status",
            render: (o) => _jsx(StatusBadge, { status: o.order_status, size: "sm" }),
        },
        {
            key: "actions",
            header: "Action",
            align: "right",
            render: (o) => (_jsx("button", { onClick: (e) => {
                    e.stopPropagation();
                    openOrderDetail(o.id);
                }, className: "admin-orders-page__action-a1faac6", children: "View Details" })),
        },
    ];
    const mobileCardRender = (o) => (_jsxs("div", { className: "admin-orders-page__section-467f9c7", children: [_jsxs("div", { className: "admin-orders-page__layout-76781fc", children: [_jsxs("div", { className: "admin-orders-page__section-00d30e2", children: [_jsx("div", { className: "admin-orders-page__section-3825372", children: o.order_number }), _jsxs("div", { className: "admin-orders-page__section-38480c8", children: [o.shop_name, " \u00B7 ", new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })] })] }), _jsx(StatusBadge, { status: o.order_status, size: "sm" })] }), _jsxs("div", { className: "admin-orders-page__layout-56f395b", children: [_jsxs("div", { className: "admin-orders-page__section-c52b076", children: ["Total: ", _jsxs("strong", { className: "admin-orders-page__strong-57dab8d", children: ["\u20B9", o.total] }), _jsx("span", { className: "admin-orders-page__text-57a6b83", children: "\u00B7" }), _jsx("span", { className: "admin-orders-page__text-984da6f", children: o.payment_method })] }), _jsxs("span", { className: "admin-orders-page__text-7dcd68b", children: [o.items_count ?? 1, " items"] })] })] }));
    return (_jsxs("div", { className: "admin-orders-page__section-93aaef5", children: [_jsxs("div", { children: [_jsx("h2", { className: "admin-heading", children: "Orders & Fulfillment Control" }), _jsx("p", { className: "admin-orders-page__body-text-b2cf5c7 admin-desc", children: "Live marketplace orders, fulfillment workflows, status overrides, and cancellation audits." })] }), _jsx(FilterBar, { searchQuery: search, onSearchChange: (val) => {
                    setSearch(val);
                    setPage(1);
                }, searchPlaceholder: "Search by order # or store name...", filters: [
                    {
                        key: "status",
                        label: "Order Status",
                        value: statusFilter,
                        onChange: (val) => {
                            setStatusFilter(val);
                            setPage(1);
                        },
                        options: [
                            { label: "All Statuses", value: "all" },
                            { label: "Placed", value: "placed" },
                            { label: "Accepted", value: "accepted" },
                            { label: "Preparing", value: "preparing" },
                            { label: "Ready", value: "ready" },
                            { label: "Dispatched", value: "dispatched" },
                            { label: "Delivered", value: "delivered" },
                            { label: "Cancelled", value: "cancelled" },
                            { label: "Refunded", value: "refunded" },
                        ],
                    },
                    {
                        key: "payment",
                        label: "Payment Status",
                        value: paymentFilter,
                        onChange: (val) => {
                            setPaymentFilter(val);
                            setPage(1);
                        },
                        options: [
                            { label: "All Payments", value: "all" },
                            { label: "Success / Paid", value: "success" },
                            { label: "Pending", value: "pending" },
                            { label: "Failed", value: "failed" },
                            { label: "Refunded", value: "refunded" },
                        ],
                    },
                ] }), _jsx(DataTable, { columns: columns, data: orders, keyExtractor: (o) => o.id, loading: loading, currentPage: page, totalPages: Math.ceil(total / limit) || 1, totalItems: total, onPageChange: setPage, onRowClick: (o) => openOrderDetail(o.id), mobileCardRender: mobileCardRender, emptyTitle: "No orders found", emptyDescription: "No customer orders match the applied search or filter parameters." }), _jsx(Drawer, { isOpen: drawerOpen, onClose: () => setDrawerOpen(false), title: orderDetail?.order?.order_number || "Order Inspection", subtitle: `Placed at ${new Date(orderDetail?.order?.created_at || Date.now()).toLocaleString()}`, badge: _jsx(StatusBadge, { status: orderDetail?.order?.order_status || "placed" }), widthClass: "admin-orders-page__drawer-width-038a884", footer: _jsxs("div", { className: "admin-orders-page__layout-c7344c9", children: [_jsxs("div", { className: "admin-orders-page__layout-fd42bdf", children: [currentOrder?.order_status === "placed" && (_jsx("button", { onClick: () => promptStatusChange(currentOrder.id, "accepted"), className: "admin-orders-page__action-5ceb75a", children: "Accept Order" })), currentOrder?.order_status === "accepted" && (_jsx("button", { onClick: () => promptStatusChange(currentOrder.id, "preparing"), className: "admin-orders-page__action-6a77aa0", children: "Mark Preparing" })), currentOrder?.order_status === "preparing" && (_jsx("button", { onClick: () => promptStatusChange(currentOrder.id, "ready"), className: "admin-orders-page__action-11ac904", children: "Mark Ready" })), currentOrder?.order_status === "ready" && (_jsx("button", { onClick: () => promptStatusChange(currentOrder.id, "dispatched"), className: "admin-orders-page__action-36165ae", children: "Dispatch Order" })), currentOrder?.order_status === "dispatched" && (_jsx("button", { onClick: () => promptStatusChange(currentOrder.id, "delivered"), className: "admin-orders-page__action-5ceb75a", children: "Mark Delivered" }))] }), _jsxs("div", { className: "admin-orders-page__layout-fd42bdf", children: [orderDetail?.order?.order_status !== "cancelled" && orderDetail?.order?.order_status !== "delivered" && (_jsx("button", { onClick: () => promptStatusChange(orderDetail.order.id, "cancelled"), className: "admin-orders-page__action-da854b8", children: "Cancel Order" })), orderDetail?.order?.order_status !== "refunded" && (_jsx("button", { onClick: () => promptStatusChange(orderDetail.order.id, "refunded"), className: "admin-orders-page__action-409cb30", children: "Issue Refund" }))] })] }), children: detailLoading ? (_jsx("div", { className: "admin-orders-page__section-2ec4560", children: "Loading order breakdown..." })) : orderDetail?.order ? (_jsxs("div", { className: "admin-orders-page__section-628cf0b", children: [_jsxs("div", { className: "admin-orders-page__panel-0e6880c", children: [_jsx("h4", { className: "admin-orders-page__heading-636ef0a", children: "Fulfillment Timeline" }), isTerminated ? (_jsxs("div", { className: "admin-orders-page__layout-0e0ccd2", children: [_jsxs("span", { className: "admin-orders-page__text-da24775", children: ["Order ", currentOrder.order_status] }), _jsxs("span", { className: "admin-orders-page__text-7086552", children: ["Updated: ", new Date(currentOrder.updated_at || currentOrder.created_at).toLocaleTimeString()] })] })) : (_jsx("div", { className: "admin-orders-page__layout-859c025", children: ORDER_STEPS.map((step, idx) => {
                                        const isPassed = idx <= currentStatusIndex;
                                        const isCurrent = idx === currentStatusIndex;
                                        return (_jsxs("div", { className: "admin-orders-page__layout-3c0e11e", children: [_jsx("div", { className: `admin-orders-page__badge-9bddb0d ${isCurrent
                                                        ? "admin-orders-page__section-edd3256"
                                                        : isPassed
                                                            ? "admin-orders-page__section-166cb3a"
                                                            : "admin-orders-page__section-5aa28c8"}`, children: idx + 1 }), _jsx("span", { className: `admin-orders-page__text-66a8f32 ${isCurrent
                                                        ? "admin-orders-page__text-5e82931"
                                                        : isPassed
                                                            ? "admin-orders-page__text-771d114"
                                                            : "admin-orders-page__text-e774351"}`, children: step.replace(/_/g, " ") })] }, step));
                                    }) }))] }), orderDetail.delivery && (_jsxs("div", { className: "admin-orders-page__panel-9616b73", children: [_jsx("h4", { className: "admin-orders-page__heading-4282ac4", children: "Delivery Fleet Dispatch" }), _jsxs("div", { className: "admin-orders-page__layout-e18fc42", children: [_jsxs("div", { children: [_jsx("span", { className: "admin-orders-page__text-850b99b", children: "Assigned Rider" }), _jsx("span", { className: "admin-orders-page__text-b750815", children: orderDetail.delivery.rider_name || "Unassigned" })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-orders-page__text-850b99b", children: "Rider Contact" }), _jsx("span", { className: "admin-orders-page__text-8f501d4", children: orderDetail.delivery.rider_phone || "—" })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-orders-page__text-850b99b", children: "Dispatch Status" }), _jsx(StatusBadge, { status: orderDetail.delivery.status || "pending", size: "sm" })] }), _jsxs("div", { children: [_jsx("span", { className: "admin-orders-page__text-850b99b", children: "Estimated Delivery" }), _jsx("span", { className: "admin-orders-page__text-8f1a9d7", children: "15-25 minutes" })] })] })] })), _jsxs("div", { className: "admin-orders-page__panel-9616b73", children: [_jsx("h4", { className: "admin-orders-page__heading-4282ac4", children: "Order Financial Breakdown" }), _jsxs("div", { className: "admin-orders-page__layout-c1a00f9", children: [_jsx("span", { children: "Fulfillment Store:" }), _jsx("span", { className: "admin-orders-page__text-7ca16b2", children: orderDetail.order.shop_name })] }), _jsxs("div", { className: "admin-orders-page__layout-c1a00f9", children: [_jsx("span", { children: "Payment Method:" }), _jsxs("span", { className: "admin-orders-page__text-c01dd12", children: [orderDetail.order.payment_method, " (", orderDetail.order.payment_status, ")"] })] }), _jsxs("div", { className: "admin-orders-page__layout-c1a00f9", children: [_jsx("span", { children: "Items Subtotal:" }), _jsxs("span", { className: "admin-orders-page__text-1d497c2", children: ["\u20B9", orderDetail.order.items_total] })] }), _jsxs("div", { className: "admin-orders-page__layout-c1a00f9", children: [_jsx("span", { children: "Platform Governance Fee:" }), _jsxs("span", { className: "admin-orders-page__text-1d497c2", children: ["\u20B9", orderDetail.order.platform_fee || 5] })] }), _jsxs("div", { className: "admin-orders-page__layout-c1a00f9", children: [_jsx("span", { children: "Packaging & Handling:" }), _jsxs("span", { className: "admin-orders-page__text-1d497c2", children: ["\u20B9", orderDetail.order.packaging_fee || 0] })] }), _jsxs("div", { className: "admin-orders-page__layout-c1a00f9", children: [_jsx("span", { children: "Discount / Promo:" }), _jsxs("span", { className: "admin-orders-page__text-9f3244f", children: ["-\u20B9", orderDetail.order.discount || 0] })] }), _jsxs("div", { className: "admin-orders-page__layout-ab478a5", children: [_jsx("span", { children: "Total Amount Charged:" }), _jsxs("span", { children: ["\u20B9", orderDetail.order.total] })] })] }), orderDetail.items && orderDetail.items.length > 0 && (_jsxs("div", { className: "admin-orders-page__panel-0e6880c", children: [_jsxs("h4", { className: "admin-orders-page__heading-ed9d964", children: ["Line Items (", orderDetail.items.length, ")"] }), _jsx("div", { className: "admin-orders-page__section-90bc185", children: orderDetail.items.map((it) => (_jsxs("div", { className: "admin-orders-page__layout-14a7573", children: [_jsxs("div", { children: [_jsx("div", { className: "admin-orders-page__section-24c5650", children: it.product_name }), _jsxs("div", { className: "admin-orders-page__section-daea196", children: ["Quantity: ", it.quantity, " \u00D7 \u20B9", it.price] })] }), _jsxs("span", { className: "admin-orders-page__text-b750815", children: ["\u20B9", it.total] })] }, it.id))) })] })), orderDetail.customerAddress && (_jsxs("div", { className: "admin-orders-page__panel-0e6880c", children: [_jsx("h4", { className: "admin-orders-page__heading-ed9d964", children: "Customer & Delivery Location Snapshot" }), _jsxs("div", { className: "admin-orders-page__section-92e4c7f", children: [_jsxs("div", { children: [_jsx("strong", { children: "Receiver:" }), " ", orderDetail.customerAddress.name || orderDetail.customerAddress.receiver_name] }), _jsxs("div", { children: [_jsx("strong", { children: "Contact Phone:" }), " ", orderDetail.customerAddress.phone || orderDetail.customerAddress.receiver_phone] }), _jsxs("div", { children: [_jsx("strong", { children: "Address:" }), " ", orderDetail.customerAddress.house, ", ", orderDetail.customerAddress.street, ", ", orderDetail.customerAddress.area] }), _jsxs("div", { children: [_jsx("strong", { children: "City:" }), " ", orderDetail.customerAddress.city, ", ", orderDetail.customerAddress.state, " - ", orderDetail.customerAddress.pincode] }), orderDetail.customerAddress.landmark && (_jsxs("div", { children: [_jsx("strong", { children: "Landmark:" }), " ", orderDetail.customerAddress.landmark] }))] })] })), orderDetail.auditLogs && orderDetail.auditLogs.length > 0 && (_jsxs("div", { className: "admin-orders-page__panel-9616b73", children: [_jsx("h4", { className: "admin-orders-page__heading-4282ac4", children: "Admin Action History" }), _jsx("div", { className: "admin-orders-page__section-90bc185", children: orderDetail.auditLogs.map((log) => (_jsxs("div", { className: "admin-orders-page__section-83204d5", children: [_jsxs("div", { className: "admin-orders-page__section-4860a1d", children: [log.admin_name, " \u2014 ", log.action] }), log.reason && _jsxs("div", { className: "admin-orders-page__section-a481019", children: ["\u201C", log.reason, "\u201D"] }), _jsx("div", { className: "admin-orders-page__section-2247741", children: new Date(log.created_at).toLocaleString() })] }, log.id))) })] }))] })) : null }), _jsx(ConfirmDialog, { isOpen: confirmDialog.isOpen, title: confirmDialog.title, message: confirmDialog.message, isDangerous: confirmDialog.isDangerous, requireReason: confirmDialog.requireReason, onConfirm: handleConfirmStatus, onCancel: () => setConfirmDialog((prev) => ({ ...prev, isOpen: false })) })] }));
};
