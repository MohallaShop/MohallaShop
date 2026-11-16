import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
export default function PaymentConfirmation({ order, onViewOrder, onContinueShopping, }) {
    // Phase: 0 = printer entrance, 1 = receipt feeding out, 2 = completed with action buttons
    const [phase, setPhase] = useState("enter");
    useEffect(() => {
        // 1. Printer unit appears
        const timer1 = setTimeout(() => {
            setPhase("printing");
            // Optional subtle haptic pulse for mobile receipt feed
            try {
                if (typeof navigator !== "undefined" && navigator.vibrate) {
                    navigator.vibrate(30);
                }
            }
            catch { }
        }, 450);
        // 2. Receipt finishes printing and shows final confirmed state with actions
        const timer2 = setTimeout(() => {
            setPhase("completed");
            try {
                if (typeof navigator !== "undefined" && navigator.vibrate) {
                    navigator.vibrate([40, 80, 40]);
                }
            }
            catch { }
        }, 2800);
        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
        };
    }, []);
    const handleSkip = () => {
        setPhase("completed");
    };
    // Extract real order fields
    const orderNumber = order.order_number || `MM-2026-${order.id || "101"}`;
    const shopName = order.shop_name || "MohallShop Partner Store";
    const shopAddress = order.shop_address || "Civil Lines, Morena";
    const items = Array.isArray(order.items) ? order.items : [];
    const subtotal = Number(order.items_total) || 0;
    const deliveryFee = Number(order.delivery_fee) || 0;
    const packagingFee = Number(order.packaging_fee) || 0;
    const platformFee = Number(order.platform_fee) || 0;
    const discount = Number(order.discount) || 0;
    const totalAmount = Number(order.total) || subtotal + deliveryFee + packagingFee + platformFee - discount;
    const orderDate = order.created_at
        ? new Date(order.created_at).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        })
        : new Date().toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    const paymentMethodLabel = (() => {
        const m = (order.payment_method || "upi").toLowerCase();
        if (m === "upi")
            return "UPI / QR Payment";
        if (m === "cod")
            return "Cash on Delivery (COD)";
        if (m === "card")
            return "Debit / Credit Card";
        if (m === "wallet")
            return "MohallShop Wallet";
        if (m === "netbanking")
            return "Net Banking";
        return order.payment_method || "Online Payment";
    })();
    const isPaid = order.payment_status === "paid";
    return (_jsxs("div", { className: "paymentconfirmation__overlay-001 animate-fade-in", children: [_jsxs("div", { className: "paymentconfirmation__layout-001", children: [_jsxs("div", { className: "paymentconfirmation__layout-002", children: [_jsx("span", { className: `paymentconfirmation__status-badge-001 ${isPaid ? "paymentconfirmation__text-001" : "paymentconfirmation__text-002"}` }), _jsx("span", { className: "paymentconfirmation__text-003", children: isPaid ? "Payment Verified (Online)" : "Order Placed (Cash on Delivery)" })] }), phase !== "completed" ? (_jsx("button", { type: "button", onClick: handleSkip, className: "paymentconfirmation__action-button-001", children: "Skip \u2192" })) : (_jsx("span", { className: "paymentconfirmation__text-004", children: "RECEIPT READY \u2713" }))] }), _jsxs("div", { className: "paymentconfirmation__layout-003", children: [_jsxs("div", { className: "paymentconfirmation__container-001 receipt-printer-appear", children: [_jsxs("div", { className: "paymentconfirmation__layout-004", children: [_jsxs("div", { className: "paymentconfirmation__layout-005", children: [_jsx("div", { className: "paymentconfirmation__layout-006", children: "MS" }), _jsxs("span", { className: "paymentconfirmation__text-005", children: ["MohallaShop", _jsx("span", { className: "paymentconfirmation__text-006", children: "\u2122" })] })] }), _jsx("div", { className: "paymentconfirmation__pill-001" }), _jsxs("div", { className: "paymentconfirmation__layout-005", children: [_jsx("span", { className: `paymentconfirmation__status-badge-002 ${phase === "printing"
                                                    ? "paymentconfirmation__text-007"
                                                    : "paymentconfirmation__text-008"}` }), _jsx("span", { className: "paymentconfirmation__text-009", children: phase === "printing" ? "FEED" : "OK" })] })] }), _jsx("div", { className: "paymentconfirmation__container-002" })] }), _jsx("div", { className: "paymentconfirmation__container-003", children: _jsxs("div", { className: `paymentconfirmation__container-004 ${phase === "enter"
                                ? "paymentconfirmation__container-005"
                                : phase === "printing"
                                    ? "receipt-paper-printing"
                                    : "paymentconfirmation__container-006"}`, children: [_jsxs("div", { className: "paymentconfirmation__container-007", children: [_jsx("div", { className: "paymentconfirmation__pill-002", children: "\uD83C\uDFEA" }), _jsx("h2", { className: "paymentconfirmation__heading-001", children: shopName }), _jsx("p", { className: "paymentconfirmation__copy-001", children: shopAddress }), _jsxs("div", { className: "paymentconfirmation__pill-003", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: isPaid ? "Payment Confirmed" : "Order Placed (COD)" })] })] }), _jsxs("div", { className: "paymentconfirmation__container-008", children: [_jsxs("div", { className: "paymentconfirmation__layout-007", children: [_jsx("span", { className: "paymentconfirmation__text-010", children: "Order ID" }), _jsx("span", { className: "paymentconfirmation__text-011", children: orderNumber })] }), _jsxs("div", { className: "paymentconfirmation__layout-007", children: [_jsx("span", { className: "paymentconfirmation__text-010", children: "Date & Time" }), _jsx("span", { className: "paymentconfirmation__text-012", children: orderDate })] }), _jsxs("div", { className: "paymentconfirmation__layout-007", children: [_jsx("span", { className: "paymentconfirmation__text-010", children: "Payment Method" }), _jsx("span", { className: "paymentconfirmation__text-013", children: paymentMethodLabel })] }), _jsxs("div", { className: "paymentconfirmation__layout-007", children: [_jsx("span", { className: "paymentconfirmation__text-010", children: "Status" }), _jsx("span", { className: "paymentconfirmation__text-014", children: isPaid ? "Paid in Full" : "Due on Delivery" })] })] }), _jsxs("div", { className: "paymentconfirmation__container-009", children: [_jsxs("div", { className: "paymentconfirmation__container-010", children: ["Order Summary (", items.length, " ", items.length === 1 ? "item" : "items", ")"] }), _jsx("div", { className: "paymentconfirmation__container-011", children: items.map((item, idx) => {
                                                const qty = Math.max(1, Number(item.qty || item.quantity) || 1);
                                                const price = Number(item.price) || 0;
                                                const itemTotal = price * qty;
                                                return (_jsxs("div", { className: "paymentconfirmation__layout-008", children: [_jsxs("div", { className: "paymentconfirmation__layout-009", children: [_jsx("span", { className: "paymentconfirmation__text-015", children: item.emoji || "🛍️" }), _jsx("span", { className: "paymentconfirmation__text-016", children: item.name || item.product_name }), _jsxs("span", { className: "paymentconfirmation__text-017", children: ["\u00D7", qty] })] }), _jsxs("span", { className: "paymentconfirmation__text-018", children: ["\u20B9", itemTotal] })] }, `${item.name}-${idx}`));
                                            }) })] }), _jsxs("div", { className: "paymentconfirmation__container-012", children: [_jsxs("div", { className: "paymentconfirmation__layout-010", children: [_jsx("span", { children: "Items Subtotal" }), _jsxs("span", { children: ["\u20B9", subtotal] })] }), _jsxs("div", { className: "paymentconfirmation__layout-010", children: [_jsx("span", { children: "Delivery Fee" }), _jsx("span", { children: deliveryFee === 0 ? "FREE" : `₹${deliveryFee}` })] }), packagingFee > 0 && (_jsxs("div", { className: "paymentconfirmation__layout-010", children: [_jsx("span", { children: "Packaging & Handling" }), _jsxs("span", { children: ["\u20B9", packagingFee] })] })), platformFee > 0 && (_jsxs("div", { className: "paymentconfirmation__layout-010", children: [_jsx("span", { children: "Platform Fee" }), _jsxs("span", { children: ["\u20B9", platformFee] })] })), discount > 0 && (_jsxs("div", { className: "paymentconfirmation__layout-011", children: [_jsx("span", { children: "Savings & Discounts" }), _jsxs("span", { children: ["-\u20B9", discount] })] })), _jsx("div", { className: "paymentconfirmation__container-013" }), _jsxs("div", { className: "paymentconfirmation__layout-012", children: [_jsx("span", { className: "paymentconfirmation__text-019", children: isPaid ? "Total Paid" : "Total Due on Delivery" }), _jsxs("span", { className: "paymentconfirmation__text-020", children: ["\u20B9", totalAmount.toLocaleString("en-IN")] })] })] }), _jsxs("div", { className: "paymentconfirmation__container-014", children: [_jsx("div", { className: "paymentconfirmation__layout-013", children: _jsxs("svg", { className: "paymentconfirmation__icon-001", viewBox: "0 0 200 40", fill: "currentColor", "aria-hidden": "true", children: [_jsx("rect", { x: "5", y: "0", width: "3", height: "35" }), _jsx("rect", { x: "11", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "15", y: "0", width: "4", height: "35" }), _jsx("rect", { x: "22", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "27", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "31", y: "0", width: "5", height: "35" }), _jsx("rect", { x: "39", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "44", y: "0", width: "3", height: "35" }), _jsx("rect", { x: "50", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "54", y: "0", width: "4", height: "35" }), _jsx("rect", { x: "61", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "66", y: "0", width: "5", height: "35" }), _jsx("rect", { x: "74", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "78", y: "0", width: "3", height: "35" }), _jsx("rect", { x: "84", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "89", y: "0", width: "4", height: "35" }), _jsx("rect", { x: "96", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "101", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "105", y: "0", width: "5", height: "35" }), _jsx("rect", { x: "113", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "118", y: "0", width: "3", height: "35" }), _jsx("rect", { x: "124", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "128", y: "0", width: "4", height: "35" }), _jsx("rect", { x: "135", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "140", y: "0", width: "5", height: "35" }), _jsx("rect", { x: "148", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "152", y: "0", width: "3", height: "35" }), _jsx("rect", { x: "158", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "163", y: "0", width: "4", height: "35" }), _jsx("rect", { x: "170", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "175", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "179", y: "0", width: "5", height: "35" }), _jsx("rect", { x: "187", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "192", y: "0", width: "3", height: "35" })] }) }), _jsx("div", { className: "paymentconfirmation__container-015", children: orderNumber }), _jsx("div", { className: "paymentconfirmation__container-016", children: "Your Neighborhood Store \u00B7 MohallaShop" })] }), _jsx("div", { className: "paymentconfirmation__layout-014", children: [...Array(18)].map((_, i) => (_jsx("div", { className: "paymentconfirmation__pill-004" }, i))) })] }) }), phase === "completed" && (_jsxs("div", { className: "paymentconfirmation__container-017 animate-slide-up", children: [_jsxs("div", { className: `paymentconfirmation__card-001 ${isPaid ? "paymentconfirmation__container-018" : "paymentconfirmation__container-019"}`, children: [_jsxs("div", { className: "paymentconfirmation__layout-015", children: [_jsx("div", { className: `paymentconfirmation__pill-005 ${isPaid ? "paymentconfirmation__container-020" : "paymentconfirmation__container-021"}`, children: "\u2713" }), _jsxs("div", { className: "paymentconfirmation__container-022", children: [_jsx("div", { className: `paymentconfirmation__container-023 ${isPaid ? "paymentconfirmation__container-024" : "paymentconfirmation__container-025"}`, children: isPaid ? "Payment Successful" : "Order Placed (COD)" }), _jsx("div", { className: `paymentconfirmation__container-026 ${isPaid ? "paymentconfirmation__container-027" : "paymentconfirmation__container-028"}`, children: isPaid ? "Order confirmed with local shop" : "Pay at doorstep on delivery" })] })] }), _jsxs("div", { className: "paymentconfirmation__container-029", children: [_jsxs("div", { className: "paymentconfirmation__container-030", children: ["\u20B9", totalAmount.toLocaleString("en-IN")] }), _jsx("div", { className: `paymentconfirmation__container-031 ${isPaid ? "paymentconfirmation__container-027" : "paymentconfirmation__container-032"}`, children: isPaid ? "Verified" : "Collect on Delivery" })] })] }), _jsxs("div", { className: "paymentconfirmation__container-033", children: [_jsxs("button", { type: "button", onClick: () => onViewOrder(order.id || orderNumber), className: "paymentconfirmation__action-button-002", children: [_jsx("span", { children: "\uD83D\uDCE6 View Order & Live Tracking" }), _jsx("span", { children: "\u2192" })] }), _jsx("button", { type: "button", onClick: onContinueShopping, className: "paymentconfirmation__action-button-003", children: "Continue Shopping" })] })] }))] })] }));
}
