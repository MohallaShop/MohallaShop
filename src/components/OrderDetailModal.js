import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { apiCancelOrder } from "@/lib/api";
import OrderInvoiceGenerator from "./OrderInvoiceGenerator";
export default function OrderDetailModal({ order, onClose, onTrackOrder, onOrderUpdated, }) {
    const [cancelling, setCancelling] = useState(false);
    const [cancelReason, setCancelReason] = useState("");
    const [showCancelPrompt, setShowCancelPrompt] = useState(false);
    const [cancelError, setCancelError] = useState("");
    const [reviewSubmitted, setReviewSubmitted] = useState(false);
    const [rating, setRating] = useState(5);
    const [reviewText, setReviewText] = useState("");
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);
    const items = order.items || [];
    const addr = order.deliveryAddress || {};
    const isCancellable = order.order_status === "placed" || order.order_status === "accepted";
    const handleConfirmCancel = async () => {
        if (!cancelReason.trim()) {
            setCancelError("Please provide a reason for cancellation");
            return;
        }
        setCancelling(true);
        setCancelError("");
        try {
            await apiCancelOrder(order.id, cancelReason);
            if (onOrderUpdated)
                onOrderUpdated();
            setShowCancelPrompt(false);
            onClose();
        }
        catch (err) {
            setCancelError(err.message || "Failed to cancel order");
        }
        finally {
            setCancelling(false);
        }
    };
    const handleReviewSubmit = (e) => {
        e.preventDefault();
        setReviewSubmitted(true);
    };
    return (_jsxs("div", { className: "orderdetailmodal__overlay-001 animate-fade-in", children: [_jsxs("div", { className: "orderdetailmodal__card-001", children: [_jsxs("div", { className: "orderdetailmodal__layout-001", children: [_jsxs("div", { children: [_jsxs("div", { className: "orderdetailmodal__layout-002", children: [_jsx("span", { className: "orderdetailmodal__text-001", children: "\uD83D\uDCE6" }), _jsxs("h2", { className: "orderdetailmodal__heading-001", children: ["Order #", order.order_number || order.id] })] }), _jsxs("p", { className: "orderdetailmodal__copy-001", children: ["Placed on ", new Date(order.created_at).toLocaleString()] })] }), _jsx("button", { onClick: onClose, className: "orderdetailmodal__action-button-001", children: "\u2715" })] }), _jsxs("div", { className: "orderdetailmodal__layout-003", children: [_jsxs("div", { children: [_jsx("span", { className: "orderdetailmodal__text-002", children: "Current Status" }), _jsx("div", { className: "orderdetailmodal__container-001", children: order.order_status })] }), _jsxs("div", { className: "orderdetailmodal__layout-004", children: [_jsxs("button", { type: "button", onClick: () => setShowInvoiceModal(true), className: "orderdetailmodal__action-button-002", children: [_jsx("span", { children: "\uD83D\uDDA8\uFE0F" }), _jsx("span", { children: "Invoice" })] }), _jsxs("button", { onClick: () => {
                                            onClose();
                                            onTrackOrder(order.id);
                                        }, className: "orderdetailmodal__action-button-003", children: [_jsx("span", { children: "\uD83D\uDDFA\uFE0F" }), _jsx("span", { children: "Track Live" })] }), isCancellable && (_jsx("button", { onClick: () => setShowCancelPrompt(true), className: "orderdetailmodal__danger-button-001", children: "Cancel Order" }))] })] }), showCancelPrompt && (_jsxs("div", { className: "orderdetailmodal__container-002 animate-slide-up", children: [_jsxs("div", { className: "orderdetailmodal__layout-005", children: [_jsxs("span", { children: ["Cancel Order #", order.order_number] }), _jsx("button", { onClick: () => setShowCancelPrompt(false), children: "\u2715" })] }), cancelError && _jsx("p", { className: "orderdetailmodal__copy-002", children: cancelError }), _jsx("input", { type: "text", placeholder: "Reason for cancellation (e.g. ordered by mistake)", value: cancelReason, onChange: (e) => setCancelReason(e.target.value), className: "orderdetailmodal__form-field-001" }), _jsxs("div", { className: "orderdetailmodal__layout-006", children: [_jsx("button", { onClick: () => setShowCancelPrompt(false), className: "orderdetailmodal__action-button-004", children: "Keep Order" }), _jsx("button", { disabled: cancelling, onClick: handleConfirmCancel, className: "orderdetailmodal__danger-button-002", children: cancelling ? "Cancelling..." : "Confirm Cancel" })] })] })), _jsxs("div", { className: "orderdetailmodal__card-002", children: [_jsx("span", { className: "orderdetailmodal__text-003", children: "\uD83C\uDFEA" }), _jsxs("div", { children: [_jsx("div", { className: "orderdetailmodal__container-003", children: order.shop_name }), _jsx("div", { className: "orderdetailmodal__container-004", children: order.shop_address || "Civil Lines, Morena" })] })] }), _jsxs("div", { children: [_jsxs("h3", { className: "orderdetailmodal__heading-002", children: ["Items (", items.length, ")"] }), _jsx("div", { className: "orderdetailmodal__card-003", children: items.map((it, idx) => (_jsxs("div", { className: "orderdetailmodal__layout-007", children: [_jsxs("div", { className: "orderdetailmodal__layout-002", children: [_jsx("span", { className: "orderdetailmodal__text-004", children: it.emoji || "🛍️" }), _jsxs("div", { children: [_jsx("div", { className: "orderdetailmodal__container-005", children: it.product_name || it.name }), _jsxs("div", { className: "orderdetailmodal__container-006", children: ["\u20B9", it.price, " \u00D7 ", it.quantity || it.qty || 1] })] })] }), _jsxs("div", { className: "orderdetailmodal__container-007", children: ["\u20B9", it.total || it.price * (it.quantity || 1)] })] }, idx))) })] }), _jsxs("div", { className: "orderdetailmodal__grid-001", children: [_jsxs("div", { className: "orderdetailmodal__container-008", children: [_jsx("span", { className: "orderdetailmodal__text-005", children: "\uD83D\uDCCD Delivery Address" }), _jsx("div", { className: "orderdetailmodal__container-005", children: addr.name || "Customer" }), _jsxs("p", { className: "orderdetailmodal__copy-003", children: [addr.house, ", ", addr.street, ", ", addr.area] }), _jsxs("p", { className: "orderdetailmodal__copy-004", children: [addr.city, ", ", addr.state || "Madhya Pradesh", " - ", addr.pincode || "476001"] })] }), _jsxs("div", { className: "orderdetailmodal__container-009", children: [_jsx("span", { className: "orderdetailmodal__text-005", children: "\uD83D\uDCB3 Payment & Totals" }), _jsxs("div", { className: "orderdetailmodal__layout-008", children: [_jsx("span", { className: "orderdetailmodal__text-006", children: "Method:" }), _jsx("span", { className: "orderdetailmodal__text-007", children: order.payment_method })] }), _jsxs("div", { className: "orderdetailmodal__layout-008", children: [_jsx("span", { className: "orderdetailmodal__text-006", children: "Delivery Mode:" }), _jsx("span", { className: "orderdetailmodal__text-008", children: order.delivery_option === "pickup"
                                                    ? "🏪 Self Pickup"
                                                    : order.delivery_option === "schedule"
                                                        ? "⏱️ Scheduled"
                                                        : "⚡ Instant" })] }), order.estimated_delivery && (_jsxs("div", { className: "orderdetailmodal__layout-008", children: [_jsx("span", { className: "orderdetailmodal__text-006", children: "Timing:" }), _jsx("span", { className: "orderdetailmodal__text-009", children: order.estimated_delivery })] })), _jsxs("div", { className: "orderdetailmodal__layout-008", children: [_jsx("span", { className: "orderdetailmodal__text-006", children: "Status:" }), _jsx("span", { className: "orderdetailmodal__text-010", children: order.payment_status })] }), _jsxs("div", { className: "orderdetailmodal__layout-009", children: [_jsx("span", { className: "orderdetailmodal__text-008", children: "Total Paid:" }), _jsxs("span", { className: "orderdetailmodal__text-011", children: ["\u20B9", order.total] })] })] })] }), _jsxs("div", { className: "orderdetailmodal__container-010", children: [_jsxs("div", { className: "orderdetailmodal__layout-010", children: [_jsx("span", { children: "\u2B50" }), _jsx("span", { children: "Rate & Review this Order" })] }), reviewSubmitted ? (_jsx("p", { className: "orderdetailmodal__copy-005", children: "\u2713 Thank you for your review! It helps other neighborhood customers." })) : (_jsxs("form", { onSubmit: handleReviewSubmit, className: "orderdetailmodal__form-001", children: [_jsx("div", { className: "orderdetailmodal__layout-011", children: [1, 2, 3, 4, 5].map((s) => (_jsx("button", { type: "button", onClick: () => setRating(s), className: "orderdetailmodal__action-button-005", children: s <= rating ? "⭐" : "☆" }, s))) }), _jsx("input", { type: "text", placeholder: "Share your feedback with the local store...", value: reviewText, onChange: (e) => setReviewText(e.target.value), className: "orderdetailmodal__form-field-002" }), _jsx("button", { type: "submit", className: "orderdetailmodal__action-button-006", children: "Submit Feedback" })] }))] })] }), showInvoiceModal && (_jsx(OrderInvoiceGenerator, { order: order, onClose: () => setShowInvoiceModal(false) }))] }));
}
