import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { apiFetchOrderDetails } from "@/lib/api";
import OrderInvoiceGenerator from "./OrderInvoiceGenerator";
import PaymentConfirmation from "./PaymentConfirmation";
export default function OrderConfirmationPage({ orderId, initialOrder, onBackHome, onViewOrders, onTrackOrder, onViewOrderDetails, }) {
    const [order, setOrder] = useState(initialOrder || null);
    const [loading, setLoading] = useState(!initialOrder);
    const [error, setError] = useState("");
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);
    const [showReceiptModal, setShowReceiptModal] = useState(false);
    useEffect(() => {
        async function load() {
            if (initialOrder && (initialOrder.id === orderId || initialOrder.order_number === orderId)) {
                setOrder(initialOrder);
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                const fetched = await apiFetchOrderDetails(orderId);
                setOrder(fetched);
            }
            catch (err) {
                console.error("Order details fetch error:", err);
                setError("Order details could not be loaded or order was not found.");
            }
            finally {
                setLoading(false);
            }
        }
        load();
    }, [orderId, initialOrder]);
    if (loading) {
        return (_jsxs("div", { className: "orderconfirmationpage__container-001 animate-fade-in", children: [_jsx("div", { className: "orderconfirmationpage__pill-001" }), _jsx("h2", { className: "orderconfirmationpage__heading-001", children: "Loading Order Confirmation..." })] }));
    }
    if (error || !order) {
        return (_jsxs("div", { className: "orderconfirmationpage__container-002 animate-fade-in", children: [_jsx("div", { className: "orderconfirmationpage__pill-002", children: "\u26A0\uFE0F" }), _jsx("h2", { className: "orderconfirmationpage__heading-002", children: "Order Not Found" }), _jsx("p", { className: "orderconfirmationpage__copy-001", children: error || "We couldn't locate this order record. Please check your order history." }), _jsxs("div", { className: "orderconfirmationpage__layout-001", children: [_jsx("button", { onClick: onViewOrders, className: "orderconfirmationpage__action-button-001", children: "My Orders" }), _jsx("button", { onClick: onBackHome, className: "orderconfirmationpage__action-button-002", children: "Go Home" })] })] }));
    }
    const items = order.items || [];
    const addr = order.deliveryAddress || {};
    const orderNumber = order.order_number || `MM-2026-${order.id}`;
    const orderDate = new Date(order.created_at).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
    const timelineSteps = [
        { key: "placed", label: "Order Placed", done: true },
        { key: "accepted", label: "Order Accepted", done: order.order_status !== "placed" },
        {
            key: "preparing",
            label: "Preparing",
            done: ["preparing", "ready", "rider_assigned", "picked_up", "out_for_delivery", "delivered"].includes(order.order_status),
        },
        {
            key: "ready",
            label: "Ready for Pickup",
            done: ["ready", "rider_assigned", "picked_up", "out_for_delivery", "delivered"].includes(order.order_status),
        },
        {
            key: "rider_assigned",
            label: "Rider Assigned",
            done: ["rider_assigned", "picked_up", "out_for_delivery", "delivered"].includes(order.order_status),
        },
        {
            key: "picked_up",
            label: "Picked Up",
            done: ["picked_up", "out_for_delivery", "delivered"].includes(order.order_status),
        },
        {
            key: "out_for_delivery",
            label: "Out for Delivery",
            done: ["out_for_delivery", "delivered"].includes(order.order_status),
        },
        { key: "delivered", label: "Delivered", done: order.order_status === "delivered" },
    ];
    return (_jsxs("div", { className: "orderconfirmationpage__container-003 animate-fade-in", children: [_jsxs("div", { className: "orderconfirmationpage__card-001", children: [_jsx("div", { className: "orderconfirmationpage__pill-003", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 3, className: "orderconfirmationpage__icon-001", children: _jsx("path", { d: "M5 13l4 4L19 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("span", { className: "orderconfirmationpage__status-badge-001", children: "\u2713 Order Placed Successfully" }), _jsx("h1", { className: "orderconfirmationpage__heading-003", children: "Thank you for your order!" }), _jsx("p", { className: "orderconfirmationpage__copy-002", children: "Your neighborhood store has received your order and started packing." }), _jsxs("div", { className: "orderconfirmationpage__grid-001", children: [_jsxs("div", { className: "orderconfirmationpage__container-004", children: [_jsx("div", { className: "orderconfirmationpage__container-005", children: "Order ID" }), _jsx("div", { className: "orderconfirmationpage__container-006", children: orderNumber })] }), _jsxs("div", { className: "orderconfirmationpage__container-004", children: [_jsx("div", { className: "orderconfirmationpage__container-005", children: "Order Time" }), _jsx("div", { className: "orderconfirmationpage__container-007", children: orderDate })] }), _jsxs("div", { className: "orderconfirmationpage__container-004", children: [_jsx("div", { className: "orderconfirmationpage__container-005", children: "Est. Delivery" }), _jsxs("div", { className: "orderconfirmationpage__container-008", children: ["\u26A1 ", order.estimated_delivery || "10–15 mins"] })] }), _jsxs("div", { className: "orderconfirmationpage__container-004", children: [_jsx("div", { className: "orderconfirmationpage__container-005", children: "Order Status" }), _jsx("div", { className: "orderconfirmationpage__container-009", children: order.order_status })] })] }), _jsxs("div", { className: "orderconfirmationpage__layout-002", children: [_jsxs("button", { type: "button", onClick: () => onTrackOrder(order.id), className: "orderconfirmationpage__action-button-003", children: [_jsx("span", { children: "\uD83D\uDDFA\uFE0F" }), _jsx("span", { children: "Track Order Live" })] }), _jsxs("button", { type: "button", onClick: () => onViewOrderDetails(order.id), className: "orderconfirmationpage__action-button-004", children: [_jsx("span", { children: "\uD83D\uDCCB" }), _jsx("span", { children: "View Order Details" })] }), _jsxs("button", { type: "button", onClick: () => setShowReceiptModal(true), className: "orderconfirmationpage__action-button-005", children: [_jsx("span", { children: "\uD83E\uDDFE" }), _jsx("span", { children: "Thermal Receipt" })] }), _jsxs("button", { type: "button", onClick: () => setShowInvoiceModal(true), className: "orderconfirmationpage__action-button-006", children: [_jsx("span", { children: "\uD83D\uDDA8\uFE0F" }), _jsx("span", { children: "Print Invoice" })] }), _jsxs("button", { type: "button", onClick: onBackHome, className: "orderconfirmationpage__action-button-007", children: [_jsx("span", { children: "\uD83C\uDFEA" }), _jsx("span", { children: "Continue Shopping" })] })] })] }), _jsxs("div", { className: "orderconfirmationpage__card-002", children: [_jsxs("h2", { className: "orderconfirmationpage__heading-004", children: [_jsx("span", { children: "\uD83D\uDCE6" }), _jsx("span", { children: "Live Order Tracking Progress" })] }), _jsx("div", { className: "orderconfirmationpage__container-010", children: _jsx("div", { className: "orderconfirmationpage__container-011", children: _jsx("div", { className: "orderconfirmationpage__layout-003", children: timelineSteps.map((step, idx) => (_jsxs("div", { className: "orderconfirmationpage__layout-004", children: [idx < timelineSteps.length - 1 && (_jsx("div", { className: `orderconfirmationpage__container-012 ${timelineSteps[idx + 1].done ? "orderconfirmationpage__container-013" : "orderconfirmationpage__container-014"}` })), _jsx("div", { className: `orderconfirmationpage__pill-004 ${step.done
                                                ? "orderconfirmationpage__container-015"
                                                : "orderconfirmationpage__container-016"}`, children: step.done ? "✓" : idx + 1 }), _jsx("span", { className: `orderconfirmationpage__text-001 ${step.done ? "orderconfirmationpage__text-002" : "orderconfirmationpage__text-003"}`, children: step.label })] }, step.key))) }) }) })] }), _jsxs("div", { className: "orderconfirmationpage__card-003", children: [_jsxs("div", { className: "orderconfirmationpage__layout-005", children: [_jsx("div", { className: "orderconfirmationpage__layout-006", children: order.shop_image ? (_jsx("img", { src: order.shop_image, alt: order.shop_name, className: "orderconfirmationpage__image-001" })) : ("🏪") }), _jsxs("div", { children: [_jsx("span", { className: "orderconfirmationpage__text-004", children: "Fulfilling Merchant" }), _jsx("h2", { className: "orderconfirmationpage__heading-001", children: order.shop_name }), _jsx("p", { className: "orderconfirmationpage__copy-003", children: order.shop_address || "Civil Lines, Morena" })] })] }), order.shop_phone && (_jsxs("a", { href: `tel:${order.shop_phone}`, className: "orderconfirmationpage__layout-007", children: [_jsx("span", { children: "\uD83D\uDCDE" }), _jsx("span", { children: "Call Shop" })] }))] }), _jsxs("div", { className: "orderconfirmationpage__card-004", children: [_jsxs("h2", { className: "orderconfirmationpage__heading-005", children: ["Ordered Products (", items.length, ")"] }), _jsx("div", { className: "orderconfirmationpage__container-017", children: items.map((item, idx) => {
                            const qty = item.quantity || item.qty || 1;
                            return (_jsxs("div", { className: "orderconfirmationpage__layout-008", children: [_jsxs("div", { className: "orderconfirmationpage__layout-009", children: [_jsx("div", { className: "orderconfirmationpage__layout-010", children: item.img ? (_jsx("img", { src: item.img, alt: item.product_name, className: "orderconfirmationpage__image-001" })) : (item.emoji || "🛍️") }), _jsxs("div", { className: "orderconfirmationpage__container-018", children: [_jsx("div", { className: "orderconfirmationpage__container-019", children: item.product_name || item.name }), _jsxs("div", { className: "orderconfirmationpage__container-020", children: ["\u20B9", item.price, " \u00D7 ", qty] })] })] }), _jsxs("div", { className: "orderconfirmationpage__container-021", children: ["\u20B9", item.price * qty] })] }, idx));
                        }) })] }), _jsxs("div", { className: "orderconfirmationpage__grid-002", children: [_jsxs("div", { className: "orderconfirmationpage__card-005", children: [_jsxs("div", { className: "orderconfirmationpage__layout-011", children: [_jsx("span", { children: "\uD83D\uDCCD" }), _jsx("span", { children: "Saved Order Delivery Address" })] }), _jsx("div", { className: "orderconfirmationpage__container-022", children: addr.name || "Customer" }), _jsxs("p", { className: "orderconfirmationpage__copy-004", children: [addr.house, ", ", addr.street, ", ", addr.area] }), _jsxs("p", { className: "orderconfirmationpage__copy-005", children: [addr.city, ", ", addr.state || "Madhya Pradesh", " - ", addr.pincode || "476001"] }), addr.phone && _jsxs("p", { className: "orderconfirmationpage__copy-006", children: ["\uD83D\uDCDE ", addr.phone] })] }), _jsxs("div", { className: "orderconfirmationpage__card-006", children: [_jsxs("div", { className: "orderconfirmationpage__layout-011", children: [_jsx("span", { children: "\uD83D\uDCB3" }), _jsx("span", { children: "Payment Summary" })] }), _jsxs("div", { className: "orderconfirmationpage__layout-012", children: [_jsx("span", { className: "orderconfirmationpage__text-005", children: "Payment Method:" }), _jsx("span", { className: "orderconfirmationpage__text-006", children: order.payment_method === "cod" ? "Cash on Delivery" : order.payment_method })] }), _jsxs("div", { className: "orderconfirmationpage__layout-013", children: [_jsx("span", { className: "orderconfirmationpage__text-005", children: "Payment Status:" }), _jsx("span", { className: `orderconfirmationpage__status-badge-002 ${order.payment_status === "paid"
                                            ? "orderconfirmationpage__text-007"
                                            : "orderconfirmationpage__text-008"}`, children: order.payment_method === "cod" ? "Cash on Delivery" : order.payment_status.toUpperCase() })] }), _jsxs("div", { className: "orderconfirmationpage__layout-014", children: [_jsx("span", { className: "orderconfirmationpage__text-009", children: "Final Amount:" }), _jsxs("span", { className: "orderconfirmationpage__text-010", children: ["\u20B9", order.total] })] })] })] }), _jsxs("div", { className: "orderconfirmationpage__card-007", children: [_jsx("h2", { className: "orderconfirmationpage__heading-006", children: "Price Breakdown" }), _jsxs("div", { className: "orderconfirmationpage__layout-015", children: [_jsx("span", { children: "Items Subtotal" }), _jsxs("span", { className: "orderconfirmationpage__text-011", children: ["\u20B9", order.items_total] })] }), _jsxs("div", { className: "orderconfirmationpage__layout-015", children: [_jsx("span", { children: "Delivery Partner Fee" }), order.delivery_fee === 0 ? (_jsx("span", { className: "orderconfirmationpage__text-012", children: "FREE" })) : (_jsxs("span", { className: "orderconfirmationpage__text-011", children: ["\u20B9", order.delivery_fee] }))] }), _jsxs("div", { className: "orderconfirmationpage__layout-015", children: [_jsx("span", { children: "Packaging Fee" }), _jsxs("span", { className: "orderconfirmationpage__text-011", children: ["\u20B9", order.packaging_fee] })] }), _jsxs("div", { className: "orderconfirmationpage__layout-015", children: [_jsx("span", { children: "Platform Fee" }), _jsxs("span", { className: "orderconfirmationpage__text-011", children: ["\u20B9", order.platform_fee] })] }), _jsx("div", { className: "orderconfirmationpage__container-023" }), _jsxs("div", { className: "orderconfirmationpage__layout-016", children: [_jsx("span", { children: "Final Total" }), _jsxs("span", { className: "orderconfirmationpage__text-013", children: ["\u20B9", order.total] })] })] }), showInvoiceModal && order && (_jsx(OrderInvoiceGenerator, { order: order, onClose: () => setShowInvoiceModal(false) })), showReceiptModal && order && (_jsx(PaymentConfirmation, { order: order, onViewOrder: () => setShowReceiptModal(false), onContinueShopping: onBackHome }))] }));
}
