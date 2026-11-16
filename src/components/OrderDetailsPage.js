import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useMemo } from "react";
import { apiFetchOrderDetails } from "@/lib/api";
import { refundToWallet } from "@/lib/wallet";
import OrderInvoiceGenerator from "./OrderInvoiceGenerator";
// Customer-Friendly Status Translations (Requirement 6)
export function getCustomerFriendlyStatus(status) {
    const s = (status || "placed").toLowerCase().replace(/[-\s]/g, "_");
    switch (s) {
        case "pending_seller_confirmation":
        case "placed":
            return {
                label: "Waiting for Store Confirmation",
                description: "Your order has been placed. Waiting for store to accept.",
                badgeBg: "bg-[#F3EEFF]",
                badgeText: "text-[#6C2BD9]",
                badgeBorder: "border-[#E9DFFF]",
                icon: "⏳",
                stepIndex: 1,
            };
        case "seller_accepted":
        case "accepted":
            return {
                label: "Order Confirmed",
                description: "The store has accepted your order and started gathering items.",
                badgeBg: "bg-[#EFF6FF]",
                badgeText: "text-[#2563EB]",
                badgeBorder: "border-[#DBEAFE]",
                icon: "✓",
                stepIndex: 1,
            };
        case "preparing":
        case "being_packed":
            return {
                label: "Preparing Your Order",
                description: "Store is packing your items fresh and securing safe bags.",
                badgeBg: "bg-[#FEF3C7]",
                badgeText: "text-[#D97706]",
                badgeBorder: "border-[#FDE68A]",
                icon: "📦",
                stepIndex: 2,
            };
        case "ready":
        case "ready_for_pickup":
            return {
                label: "Ready for Delivery",
                description: "Order is packed and ready for delivery partner pickup.",
                badgeBg: "bg-[#EDE9FE]",
                badgeText: "text-[#6C2BD9]",
                badgeBorder: "border-[#DDD6FE]",
                icon: "🛍️",
                stepIndex: 2,
            };
        case "rider_assigned":
        case "picked_up":
        case "out_for_delivery":
            return {
                label: "Out for Delivery",
                description: "Delivery partner is on the way to your doorstep.",
                badgeBg: "bg-[#FEF3C7]",
                badgeText: "text-[#B45309]",
                badgeBorder: "border-[#FDE68A]",
                icon: "🛵",
                stepIndex: 3,
            };
        case "delivered":
            return {
                label: "Delivered",
                description: "Order delivered successfully at your doorstep.",
                badgeBg: "bg-[#DCFCE7]",
                badgeText: "text-[#16A34A]",
                badgeBorder: "border-[#BBF7D0]",
                icon: "🎉",
                stepIndex: 4,
            };
        case "rejected":
        case "cancelled":
            return {
                label: "Order Cancelled",
                description: "This order was cancelled. Support & refund options below.",
                badgeBg: "bg-[#FEE2E2]",
                badgeText: "text-[#DC2626]",
                badgeBorder: "border-[#FECACA]",
                icon: "✕",
                stepIndex: 0,
            };
        default:
            return {
                label: "Active Order",
                description: "Order is in progress with your neighborhood store.",
                badgeBg: "bg-[#F3EEFF]",
                badgeText: "text-[#6C2BD9]",
                badgeBorder: "border-[#E9DFFF]",
                icon: "📦",
                stepIndex: 1,
            };
    }
}
// 1:1 Default Reference Order Snapshot (when offline or previewing mock order)
const DEFAULT_REFERENCE_ORDER = {
    id: 955873,
    order_number: "MM-2026-955873",
    user_id: 1,
    shop_name: "Ramesh Kirana Store",
    shop_address: "Main Market, Civil Lines, Morena",
    shop_phone: "8889025716",
    shop_image: "/images/1655522060985-6769176edff7.jpg",
    items_total: 560,
    delivery_fee: 0,
    packaging_fee: 0,
    platform_fee: 6,
    discount: 0,
    taxes: 0,
    total: 566,
    payment_method: "cod",
    payment_status: "pending",
    order_status: "out_for_delivery",
    delivery_status: "doorstep",
    delivery_option: "instant",
    estimated_delivery: "10–15 mins",
    created_at: new Date(Date.now() - 36 * 60 * 1000).toISOString(),
    deliveryAddress: {
        name: "Bhanu",
        phone: "8889025716",
        house: "bharoshi wali gali",
        street: "singhal basti",
        area: "Morena",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        landmark: "[Map: https://maps.google.com/?q=26.508579616635238,77.99634754657747]",
        map_link: "https://maps.google.com/?q=26.508579616635238,77.99634754657747",
    },
    items: [
        {
            product_name: "Onion 1kg",
            price: 28,
            quantity: 5,
            total: 140,
            img: "/images/1618512496248-a07fe83aa8cb.jpg",
            emoji: "🧅",
        },
        {
            product_name: "Fortune Kachi Ghani Mustard Oil 1L",
            price: 175,
            quantity: 1,
            total: 175,
            img: "/images/1585435557343-3b092031a831.jpg",
            emoji: "🫙",
        },
        {
            product_name: "Aashirvaad Shudh Chakki Atta 5kg",
            price: 245,
            quantity: 1,
            total: 245,
            img: "/images/1586201375761-83865001e31c.jpg",
            emoji: "🌾",
        },
    ],
};
// Helper to read cached active order for instant zero-latency loading
const getInitialOrder = (id) => {
    try {
        const active = typeof window !== "undefined" ? window.__MOHALLA_ACTIVE_ORDER__ : null;
        if (active && (String(active.id) === String(id) || active.order_number === String(id))) {
            return active;
        }
        if (typeof localStorage !== "undefined") {
            const stored = localStorage.getItem("MohallShop.orders");
            if (stored) {
                const list = JSON.parse(stored);
                const found = list.find((o) => String(o.id) === String(id) || o.order_number === String(id));
                if (found)
                    return found;
            }
        }
    }
    catch { }
    return null;
};
export default function OrderDetailsPage({ orderId, onBack, onTrackOrder, onBackHome, onViewOrders: _onViewOrders, onSelectShop, }) {
    const initialOrder = useMemo(() => getInitialOrder(orderId), [orderId]);
    const [order, setOrder] = useState(() => initialOrder);
    const [loading, setLoading] = useState(() => !initialOrder);
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);
    const [copiedId, setCopiedId] = useState(false);
    const [showAllItems, setShowAllItems] = useState(false);
    // Review state (Only available after Delivered)
    const [rating, setRating] = useState(5);
    const [reviewTags, setReviewTags] = useState([]);
    const [reviewComment, setReviewComment] = useState("");
    const [reviewSubmitted, setReviewSubmitted] = useState(false);
    // Support & Cancellation Modal
    const [showSupportModal, setShowSupportModal] = useState(false);
    const [supportCategory, setSupportCategory] = useState("Need cancellation");
    const [supportNotes, setSupportNotes] = useState("");
    const [refundStep, setRefundStep] = useState("issue");
    const [refundDestination, setRefundDestination] = useState("wallet");
    const [upiIdInput, setUpiIdInput] = useState("");
    const [upiError, setUpiError] = useState("");
    const [refundSuccessNotice, setRefundSuccessNotice] = useState(null);
    // Load order data from server or robust local fallback
    const loadOrder = async () => {
        if (!order)
            setLoading(true);
        try {
            const data = await apiFetchOrderDetails(orderId);
            if (data && data.id) {
                setOrder(data);
            }
            else {
                throw new Error("No data returned");
            }
        }
        catch {
            // Check stored orders in localStorage
            try {
                const stored = localStorage.getItem("MohallShop.orders");
                if (stored) {
                    const list = JSON.parse(stored);
                    const found = list.find((o) => String(o.id) === String(orderId) || o.order_number === String(orderId));
                    if (found) {
                        setOrder(found);
                        setLoading(false);
                        return;
                    }
                }
            }
            catch { }
            // Fallback to reference order so preview always works seamlessly
            setOrder((prev) => prev || {
                ...DEFAULT_REFERENCE_ORDER,
                id: typeof orderId === "number" ? orderId : 955873,
                order_number: typeof orderId === "string" && orderId.startsWith("MM-")
                    ? orderId
                    : `MM-2026-${orderId || 955873}`,
            });
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadOrder();
    }, [orderId]);
    // Copy Order ID with visual tooltip
    const handleCopyOrderId = (idText) => {
        if (navigator?.clipboard) {
            navigator.clipboard.writeText(idText);
            setCopiedId(true);
            setTimeout(() => setCopiedId(false), 2000);
        }
    };
    // Submit Experience Rating
    const handleReviewSubmit = (e) => {
        e.preventDefault();
        if (!order)
            return;
        try {
            const reviewKey = `MohallShop.review_${order.id}`;
            localStorage.setItem(reviewKey, JSON.stringify({
                orderId: order.id,
                rating,
                tags: reviewTags,
                comment: reviewComment,
                submittedAt: new Date().toISOString(),
            }));
        }
        catch { }
        setReviewSubmitted(true);
    };
    const toggleReviewTag = (tag) => {
        setReviewTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
    };
    // Support Refund Execution
    const handleExecuteRefund = () => {
        if (!order)
            return;
        if (refundDestination === "upi") {
            const clean = upiIdInput.trim();
            if (!clean || !clean.includes("@") || clean.length < 5) {
                setUpiError("Please enter a valid UPI ID (e.g. name@bank)");
                return;
            }
            setUpiError("");
            setRefundSuccessNotice(`Refund Requested: ₹${order.total} will be credited to UPI ID ${clean} within 2-4 hours.`);
            setRefundStep("success");
            return;
        }
        if (refundDestination === "wallet") {
            refundToWallet(order.user_id, order.total, order.order_number);
            setRefundSuccessNotice(`Refund Completed: ₹${order.total} has been credited to your MohallaShop Wallet instantly.`);
            setRefundStep("success");
            return;
        }
        // Original payment method (Online payments)
        setRefundSuccessNotice(`Refund Processed: ₹${order.total} will be credited back to your original payment method in 2-4 business days.`);
        setRefundStep("success");
    };
    // Current order derived calculations
    const items = useMemo(() => {
        return order?.items || [];
    }, [order]);
    const addr = order?.deliveryAddress || DEFAULT_REFERENCE_ORDER.deliveryAddress || {};
    const statusInfo = getCustomerFriendlyStatus(order?.order_status);
    const isCod = order?.payment_method?.toLowerCase() === "cod";
    const isDelivered = (order?.order_status || "").toLowerCase() === "delivered";
    const isOutForDelivery = (order?.order_status || "").toLowerCase() === "out_for_delivery" ||
        (order?.order_status || "").toLowerCase() === "picked_up" ||
        (order?.order_status || "").toLowerCase() === "rider_assigned";
    const isCancelled = (order?.order_status || "").toLowerCase() === "cancelled";
    const orderNumber = order?.order_number || `MM-2026-${order?.id || 955873}`;
    const formattedDate = order?.created_at
        ? new Date(order.created_at).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })
        : "29 Sep 2026, 9:58 AM";
    if (loading) {
        return (_jsxs("div", { className: "orderdetailspage__container-001 animate-fade-in", children: [_jsx("div", { className: "orderdetailspage__pill-001" }), _jsx("h2", { className: "orderdetailspage__heading-001", children: "Loading Order Details..." }), _jsx("p", { className: "orderdetailspage__copy-001", children: "Retrieving official bill & delivery status" })] }));
    }
    if (!order) {
        return null;
    }
    return (_jsxs("div", { className: "orderdetailspage__container-002 animate-fade-in", children: [_jsx("header", { className: "orderdetailspage__header-001", children: _jsxs("div", { className: "orderdetailspage__layout-001", children: [_jsx("button", { type: "button", onClick: onBack, className: "orderdetailspage__action-button-001", title: "Go back", "aria-label": "Back", children: _jsx("svg", { className: "orderdetailspage__icon-001", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2.5, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 19l-7-7 7-7" }) }) }), _jsxs("div", { children: [_jsx("h1", { className: "orderdetailspage__heading-002", children: "Order Details" }), _jsx("p", { className: "orderdetailspage__copy-002", children: "Verified Store Receipt & Status" })] })] }) }), _jsxs("section", { className: "orderdetailspage__card-001", children: [_jsxs("div", { className: "orderdetailspage__layout-002", children: [_jsxs("div", { children: [_jsxs("div", { className: "orderdetailspage__layout-003", children: [_jsxs("span", { className: "orderdetailspage__text-001", children: ["Order #", orderNumber] }), _jsx("button", { type: "button", onClick: () => handleCopyOrderId(orderNumber), className: "orderdetailspage__action-button-002", title: "Copy Order ID", "aria-label": "Copy Order ID", children: copiedId ? "✓" : "📋" }), copiedId && (_jsx("span", { className: "orderdetailspage__text-002", children: "Copied!" }))] }), _jsxs("p", { className: "orderdetailspage__copy-003", children: ["Placed ", formattedDate] })] }), _jsxs("div", { className: `orderdetailspage__pill-002 ${statusInfo.badgeBg} ${statusInfo.badgeText} ${statusInfo.badgeBorder}`, children: [_jsx("span", { children: statusInfo.icon }), _jsx("span", { children: isOutForDelivery ? "On Time" : statusInfo.label })] })] }), !isCancelled && (_jsxs("div", { className: "orderdetailspage__container-003", children: [_jsxs("div", { className: "orderdetailspage__grid-001", children: [_jsxs("div", { className: "orderdetailspage__layout-004", children: [_jsx("div", { className: `orderdetailspage__pill-003 ${statusInfo.stepIndex >= 1
                                                    ? "orderdetailspage__container-004"
                                                    : "orderdetailspage__container-005"}`, children: "\u2713" }), _jsx("span", { className: `orderdetailspage__text-003 ${statusInfo.stepIndex >= 1 ? "orderdetailspage__text-004" : "orderdetailspage__text-005"}`, children: "Confirmed" })] }), _jsxs("div", { className: "orderdetailspage__layout-004", children: [_jsx("div", { className: `orderdetailspage__pill-003 ${statusInfo.stepIndex >= 2
                                                    ? "orderdetailspage__container-004"
                                                    : statusInfo.stepIndex === 1
                                                        ? "orderdetailspage__container-006"
                                                        : "orderdetailspage__container-005"}`, children: statusInfo.stepIndex >= 2 ? "✓" : "2" }), _jsx("span", { className: `orderdetailspage__text-003 ${statusInfo.stepIndex >= 2 ? "orderdetailspage__text-004" : "orderdetailspage__text-005"}`, children: "Preparing" })] }), _jsxs("div", { className: "orderdetailspage__layout-004", children: [_jsx("div", { className: `orderdetailspage__pill-003 ${statusInfo.stepIndex >= 3
                                                    ? "orderdetailspage__container-004"
                                                    : statusInfo.stepIndex === 2
                                                        ? "orderdetailspage__container-007"
                                                        : "orderdetailspage__container-005"}`, children: statusInfo.stepIndex >= 3 ? "✓" : "3" }), _jsx("span", { className: `orderdetailspage__text-003 ${statusInfo.stepIndex >= 3 ? "orderdetailspage__text-004" : "orderdetailspage__text-005"}`, children: "On the Way" })] }), _jsxs("div", { className: "orderdetailspage__layout-004", children: [_jsx("div", { className: `orderdetailspage__pill-003 ${statusInfo.stepIndex >= 4
                                                    ? "orderdetailspage__container-008"
                                                    : "orderdetailspage__container-005"}`, children: statusInfo.stepIndex >= 4 ? "✓" : "4" }), _jsx("span", { className: `orderdetailspage__text-003 ${statusInfo.stepIndex >= 4 ? "orderdetailspage__text-006" : "orderdetailspage__text-005"}`, children: "Delivered" })] })] }), _jsxs("div", { className: "orderdetailspage__layout-005", children: [_jsx("span", { className: "orderdetailspage__text-007", children: statusInfo.icon }), _jsx("p", { className: "orderdetailspage__copy-004", children: statusInfo.description })] })] })), isCancelled && (_jsxs("div", { className: "orderdetailspage__layout-006", children: [_jsx("span", { className: "orderdetailspage__text-008", children: "\u2715" }), _jsxs("div", { children: [_jsx("span", { className: "orderdetailspage__text-009", children: "This order has been cancelled." }), _jsx("p", { className: "orderdetailspage__copy-005", children: "No payment was charged. Need assistance? Please reach out via Help below." })] })] }))] }), isOutForDelivery && (_jsxs("section", { className: "orderdetailspage__layout-007", children: [_jsxs("div", { className: "orderdetailspage__layout-008", children: [_jsx("div", { className: "orderdetailspage__card-002", children: "\uD83D\uDEF5" }), _jsxs("div", { className: "orderdetailspage__container-009", children: [_jsx("div", { className: "orderdetailspage__container-010", children: "Live Delivery Tracking" }), _jsxs("div", { className: "orderdetailspage__container-011", children: ["Rider on the way \u2022 ", order.estimated_delivery || "10–15 mins"] })] })] }), _jsxs("button", { type: "button", onClick: () => onTrackOrder(order.id), className: "orderdetailspage__action-button-003", children: [_jsx("span", { children: "Track Live" }), _jsx("span", { children: "\u2192" })] })] })), isDelivered && (_jsxs("section", { className: "orderdetailspage__layout-009", children: [_jsx("div", { className: "orderdetailspage__layout-010", children: "\u2713" }), _jsxs("div", { children: [_jsx("div", { className: "orderdetailspage__container-012", children: "Delivered Successfully" }), _jsx("div", { className: "orderdetailspage__container-013", children: "Delivered at your doorstep. Thank you for shopping local!" })] })] })), _jsxs("section", { className: "orderdetailspage__card-003", children: [_jsxs("div", { className: "orderdetailspage__layout-011", children: [_jsxs("h2", { className: "orderdetailspage__heading-003", children: ["Ordered Items (", items.length, ")"] }), _jsxs("span", { className: "orderdetailspage__text-010", children: ["Subtotal: \u20B9", order.items_total] })] }), _jsx("div", { className: "orderdetailspage__container-014", children: (showAllItems ? items : items.slice(0, 3)).map((item, idx) => {
                            const qty = item.quantity || item.qty || 1;
                            const lineTotal = item.total || item.price * qty;
                            return (_jsxs("div", { className: "orderdetailspage__layout-012", children: [_jsxs("div", { className: "orderdetailspage__layout-008", children: [_jsx("div", { className: "orderdetailspage__layout-013", children: item.img ? (_jsx("img", { src: item.img, alt: item.product_name || item.name, className: "orderdetailspage__image-001", onError: (e) => {
                                                        e.currentTarget.style.display = "none";
                                                    } })) : (_jsx("span", { className: "orderdetailspage__text-011", children: item.emoji || "🛍️" })) }), _jsxs("div", { className: "orderdetailspage__container-009", children: [_jsx("div", { className: "orderdetailspage__container-015", children: item.product_name || item.name }), _jsxs("div", { className: "orderdetailspage__container-016", children: ["\u20B9", item.price, " \u00D7 ", qty] })] })] }), _jsxs("div", { className: "orderdetailspage__container-017", children: ["\u20B9", lineTotal] })] }, idx));
                        }) }), items.length > 3 && (_jsx("div", { className: "orderdetailspage__container-018", children: _jsx("button", { type: "button", onClick: () => setShowAllItems(!showAllItems), className: "orderdetailspage__action-button-004", children: showAllItems ? "Show fewer items ↑" : `View all ${items.length} items →` }) }))] }), _jsxs("section", { className: "orderdetailspage__card-001", children: [_jsx("h2", { className: "orderdetailspage__heading-003", children: "Fulfilling Store" }), _jsxs("div", { className: "orderdetailspage__layout-014", children: [_jsxs("div", { className: "orderdetailspage__layout-015", children: [_jsx("div", { className: "orderdetailspage__layout-016", children: order.shop_image ? (_jsx("img", { src: order.shop_image, alt: order.shop_name, className: "orderdetailspage__image-001" })) : (_jsx("span", { className: "orderdetailspage__text-012", children: "\uD83C\uDFEA" })) }), _jsxs("div", { className: "orderdetailspage__container-009", children: [_jsx("div", { className: "orderdetailspage__container-019", children: order.shop_name || "Ramesh Kirana Store" }), _jsxs("div", { className: "orderdetailspage__layout-017", children: [_jsx("span", { className: "orderdetailspage__text-013", children: "\u2605 4.8 (120)" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "0.3 km" })] }), _jsx("p", { className: "orderdetailspage__copy-006", children: order.shop_address || "Main Market, Civil Lines, Morena" })] })] }), _jsxs("div", { className: "orderdetailspage__layout-018", children: [order.shop_phone && (_jsxs("a", { href: `tel:${order.shop_phone}`, className: "orderdetailspage__layout-019", title: "Call store directly", children: [_jsx("span", { children: "\uD83D\uDCDE" }), _jsx("span", { children: "Call Store" })] })), _jsxs("button", { type: "button", onClick: () => {
                                            if (onSelectShop) {
                                                onSelectShop(order.shop_name);
                                            }
                                            else {
                                                onBackHome();
                                            }
                                        }, className: "orderdetailspage__action-button-005", children: [_jsx("span", { children: "\uD83C\uDFEA" }), _jsx("span", { children: "View Store" })] })] })] })] }), !isDelivered && (_jsxs("section", { className: "orderdetailspage__card-004", children: [_jsx("h2", { className: "orderdetailspage__heading-003", children: "Delivery Details" }), _jsxs("div", { className: "orderdetailspage__layout-020", children: [_jsxs("div", { className: "orderdetailspage__layout-021", children: [_jsx("span", { className: "orderdetailspage__text-014", children: "\u26A1" }), _jsxs("div", { children: [_jsx("div", { className: "orderdetailspage__container-020", children: "Doorstep Home Delivery" }), _jsxs("div", { className: "orderdetailspage__container-021", children: ["Target promise: ", order.estimated_delivery || "10–15 mins"] })] })] }), _jsx("span", { className: "orderdetailspage__status-badge-001", children: "Active" })] })] })), _jsxs("section", { className: "orderdetailspage__card-005", children: [_jsxs("h2", { className: "orderdetailspage__heading-004", children: [_jsx("span", { children: "\uD83D\uDCCD" }), _jsx("span", { children: "DELIVERY ADDRESS SNAPSHOT" })] }), _jsxs("div", { className: "orderdetailspage__container-022", children: [_jsx("div", { className: "orderdetailspage__container-023", children: addr.name || "Bhanu" }), _jsx("p", { className: "orderdetailspage__copy-007", children: [addr.house, addr.street, addr.area].filter(Boolean).join(", ") ||
                                    "bharoshi wali gali singhal basti, Morena, Morena" }), _jsxs("p", { className: "orderdetailspage__copy-008", children: [addr.city || "Morena", ", ", addr.state || "Madhya Pradesh", " \u2013 ", addr.pincode || "476001"] }), addr.landmark && (_jsxs("p", { className: "orderdetailspage__copy-009", children: ["Landmark:", " ", addr.landmark.includes("http") ? (_jsx("a", { href: addr.map_link || addr.landmark.replace(/^.*(https?:\/\/[^\s\]]+).*$/, "$1"), target: "_blank", rel: "noopener noreferrer", className: "orderdetailspage__a-001", children: addr.landmark })) : (addr.landmark)] })), _jsxs("p", { className: "orderdetailspage__copy-010", children: ["Contact: ", _jsx("span", { className: "orderdetailspage__text-015", children: addr.phone || "8889025716" })] })] }), _jsxs("div", { className: "orderdetailspage__layout-022", children: [_jsxs("a", { href: addr.map_link ||
                                    `https://maps.google.com/?q=${encodeURIComponent(`${addr.house || ""} ${addr.street || ""} ${addr.city || "Morena"}`)}`, target: "_blank", rel: "noopener noreferrer", className: "orderdetailspage__layout-023", children: [_jsx("span", { children: "View on Map" }), _jsx("span", { children: "\u2192" })] }), _jsx("span", { className: "orderdetailspage__text-016", children: "Verified Delivery Point" })] })] }), _jsxs("section", { className: "orderdetailspage__card-006", children: [_jsx("h2", { className: "orderdetailspage__heading-003", children: "PAYMENT & BILL BREAKDOWN" }), _jsxs("div", { className: "orderdetailspage__container-024", children: [_jsxs("div", { className: "orderdetailspage__layout-024", children: [_jsx("span", { children: "Items Subtotal" }), _jsxs("span", { className: "orderdetailspage__text-017", children: ["\u20B9", order.items_total] })] }), _jsxs("div", { className: "orderdetailspage__layout-024", children: [_jsx("span", { children: "Delivery Partner Fee" }), order.delivery_fee === 0 ? (_jsx("span", { className: "orderdetailspage__text-018", children: "FREE" })) : (_jsxs("span", { className: "orderdetailspage__text-017", children: ["\u20B9", order.delivery_fee] }))] }), _jsxs("div", { className: "orderdetailspage__layout-024", children: [_jsx("span", { children: "Packaging & Safe Bag" }), _jsxs("span", { className: "orderdetailspage__text-017", children: ["\u20B9", order.packaging_fee || 0] })] }), _jsxs("div", { className: "orderdetailspage__layout-024", children: [_jsx("span", { children: "Platform Support Fee" }), _jsxs("span", { className: "orderdetailspage__text-017", children: ["\u20B9", order.platform_fee || 6] })] }), order.discount > 0 && (_jsxs("div", { className: "orderdetailspage__layout-025", children: [_jsx("span", { children: "Special Offer Discount" }), _jsxs("span", { children: ["-\u20B9", order.discount] })] })), _jsx("div", { className: "orderdetailspage__container-025" }), _jsxs("div", { className: "orderdetailspage__layout-026", children: [_jsx("span", { children: "Grand Total" }), _jsxs("span", { className: "orderdetailspage__text-004", children: ["\u20B9", order.total] })] })] }), _jsxs("div", { className: "orderdetailspage__container-026", children: [_jsxs("div", { className: "orderdetailspage__layout-027", children: [_jsx("span", { className: "orderdetailspage__text-019", children: "Payment Method" }), _jsx("span", { className: "orderdetailspage__text-020", children: isCod ? "Cash on Delivery (COD)" : order.payment_method?.toUpperCase() || "Online UPI" })] }), _jsxs("div", { className: "orderdetailspage__layout-027", children: [_jsx("span", { className: "orderdetailspage__text-019", children: "Payment Status" }), _jsx("span", { className: `orderdetailspage__status-badge-002 ${order.payment_status === "paid"
                                            ? "orderdetailspage__text-021"
                                            : "orderdetailspage__text-022"}`, children: order.payment_status === "paid" ? "PAID ONLINE" : "COLLECT ON DELIVERY" })] })] })] }), isDelivered && (_jsxs("section", { className: "orderdetailspage__card-006", children: [_jsx("h2", { className: "orderdetailspage__heading-003", children: "Rate Your Experience" }), reviewSubmitted ? (_jsxs("div", { className: "orderdetailspage__layout-028", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: "Review Submitted. Thank you for rating your local store!" })] })) : (_jsxs("form", { onSubmit: handleReviewSubmit, className: "orderdetailspage__form-001", children: [_jsxs("div", { className: "orderdetailspage__layout-029", children: [[1, 2, 3, 4, 5].map((star) => (_jsx("button", { type: "button", onClick: () => setRating(star), className: `orderdetailspage__action-button-006 ${star <= rating ? "orderdetailspage__action-button-007" : "orderdetailspage__action-button-008"}`, children: "\u2605" }, star))), _jsxs("span", { className: "orderdetailspage__text-023", children: [rating, " of 5 Stars"] })] }), _jsx("div", { className: "orderdetailspage__layout-030", children: ["Good Quality", "On Time", "Well Packed", "Friendly Staff"].map((tag) => (_jsx("button", { type: "button", onClick: () => toggleReviewTag(tag), className: `orderdetailspage__action-button-009 ${reviewTags.includes(tag)
                                        ? "orderdetailspage__action-button-010"
                                        : "orderdetailspage__action-button-011"}`, children: tag }, tag))) }), _jsx("input", { type: "text", placeholder: "Share a quick comment about your order...", value: reviewComment, onChange: (e) => setReviewComment(e.target.value), className: "orderdetailspage__form-field-001" }), _jsx("button", { type: "submit", className: "orderdetailspage__action-button-012", children: "Submit Review" })] }))] })), _jsxs("section", { className: "orderdetailspage__card-007", children: [_jsx("h2", { className: "orderdetailspage__heading-005", children: "Order Information" }), _jsxs("div", { className: "orderdetailspage__grid-002", children: [_jsxs("div", { className: "orderdetailspage__container-027", children: [_jsx("div", { className: "orderdetailspage__container-028", children: "Order ID" }), _jsx("div", { className: "orderdetailspage__container-029", children: orderNumber })] }), _jsxs("div", { className: "orderdetailspage__container-027", children: [_jsx("div", { className: "orderdetailspage__container-028", children: "Order Placed" }), _jsx("div", { className: "orderdetailspage__container-030", children: formattedDate })] }), _jsxs("div", { className: "orderdetailspage__container-027", children: [_jsx("div", { className: "orderdetailspage__container-028", children: "Store Name" }), _jsx("div", { className: "orderdetailspage__container-030", children: order.shop_name })] }), _jsxs("div", { className: "orderdetailspage__container-027", children: [_jsx("div", { className: "orderdetailspage__container-028", children: "Payment Status" }), _jsx("div", { className: "orderdetailspage__container-031", children: order.payment_status === "paid" ? "Paid Online" : "Collect on Delivery" })] })] })] }), _jsx("section", { className: "orderdetailspage__card-008", children: _jsxs("div", { onClick: () => setShowInvoiceModal(true), className: "orderdetailspage__layout-031", children: [_jsxs("div", { className: "orderdetailspage__layout-032", children: [_jsx("div", { className: "orderdetailspage__layout-033", children: "\uD83E\uDDFE" }), _jsxs("div", { className: "orderdetailspage__container-032", children: [_jsx("h3", { className: "orderdetailspage__heading-006", children: "Download Tax Invoice" }), _jsx("p", { className: "orderdetailspage__copy-011", children: "Official store receipt with GST & bill breakdown" })] })] }), _jsx("span", { className: "orderdetailspage__text-024", children: "Download \u2192" })] }) }), _jsx("section", { className: "orderdetailspage__card-008", children: _jsxs("div", { onClick: () => {
                        setRefundStep("issue");
                        setShowSupportModal(true);
                    }, className: "orderdetailspage__layout-031", children: [_jsxs("div", { className: "orderdetailspage__layout-032", children: [_jsx("div", { className: "orderdetailspage__layout-033", children: "\uD83C\uDFA7" }), _jsxs("div", { className: "orderdetailspage__container-032", children: [_jsx("h3", { className: "orderdetailspage__heading-006", children: "Need help with this order?" }), _jsx("p", { className: "orderdetailspage__copy-011", children: isDelivered
                                                ? "Report missing items, refund or product issues"
                                                : "Chat with customer support or resolve issues" })] })] }), _jsx("span", { className: "orderdetailspage__text-024", children: "Get Help \u2192" })] }) }), showSupportModal && (_jsx("div", { className: "orderdetailspage__overlay-001 animate-fade-in", children: _jsxs("div", { className: "orderdetailspage__card-009", children: [_jsxs("div", { className: "orderdetailspage__layout-034", children: [_jsxs("div", { children: [_jsx("h3", { className: "orderdetailspage__heading-007", children: "Order Support & Help" }), _jsxs("p", { className: "orderdetailspage__copy-012", children: ["Order #", orderNumber, " \u2022 \u20B9", order.total] })] }), _jsx("button", { type: "button", onClick: () => setShowSupportModal(false), className: "orderdetailspage__action-button-013", children: "\u2715" })] }), refundStep === "issue" && (_jsxs("div", { className: "orderdetailspage__container-033", children: [_jsx("p", { className: "orderdetailspage__copy-013", children: "Select the issue you are experiencing with this order:" }), _jsxs("select", { value: supportCategory, onChange: (e) => setSupportCategory(e.target.value), className: "orderdetailspage__form-field-002", children: [!isDelivered && (_jsxs(_Fragment, { children: [_jsx("option", { value: "Need cancellation", children: "Need cancellation / Ordered by mistake" }), _jsx("option", { value: "Order not received", children: "Order not received / Delay in delivery" })] })), _jsx("option", { value: "Wrong item delivered", children: "Wrong item delivered" }), _jsx("option", { value: "Missing item", children: "Missing item from order" }), _jsx("option", { value: "Damaged item", children: "Damaged or spoiled item" }), _jsx("option", { value: "Quality issue", children: "Quality issue" }), _jsx("option", { value: "Payment issue", children: "Payment issue" }), _jsx("option", { value: "Other", children: "Other reason" })] }), _jsxs("div", { children: [_jsx("label", { className: "orderdetailspage__field-label-001", children: "Additional notes (optional):" }), _jsx("textarea", { rows: 2, value: supportNotes, onChange: (e) => setSupportNotes(e.target.value), placeholder: "Provide details for customer support...", className: "orderdetailspage__form-field-003" })] }), _jsxs("div", { className: "orderdetailspage__layout-035", children: [_jsx("button", { type: "button", onClick: () => setShowSupportModal(false), className: "orderdetailspage__action-button-014", children: "Close" }), _jsx("button", { type: "button", onClick: () => setRefundStep("destination"), className: "orderdetailspage__action-button-015", children: "Proceed to Refund \u2192" })] })] })), refundStep === "destination" && (_jsxs("div", { className: "orderdetailspage__container-033", children: [_jsxs("div", { className: "orderdetailspage__container-034", children: ["Support approved refund of ", _jsxs("span", { className: "orderdetailspage__text-025", children: ["\u20B9", order.total] }), " for ", supportCategory, "."] }), _jsx("p", { className: "orderdetailspage__copy-014", children: "Choose your refund destination:" }), isCod ? (_jsxs("div", { className: "orderdetailspage__container-035", children: [_jsxs("label", { onClick: () => setRefundDestination("wallet"), className: `orderdetailspage__field-label-002 ${refundDestination === "wallet"
                                                ? "orderdetailspage__field-label-003"
                                                : "orderdetailspage__field-label-004"}`, children: [_jsxs("div", { className: "orderdetailspage__layout-001", children: [_jsx("span", { className: "orderdetailspage__text-011", children: "\uD83D\uDC5B" }), _jsxs("div", { children: [_jsx("div", { className: "orderdetailspage__container-036", children: "MohallaShop Wallet (Recommended)" }), _jsx("div", { className: "orderdetailspage__container-037", children: "Instant credit \u2022 Usable across all shops" })] })] }), _jsx("input", { type: "radio", name: "refundDest", checked: refundDestination === "wallet", onChange: () => setRefundDestination("wallet") })] }), _jsxs("label", { onClick: () => setRefundDestination("upi"), className: `orderdetailspage__field-label-002 ${refundDestination === "upi"
                                                ? "orderdetailspage__field-label-003"
                                                : "orderdetailspage__field-label-004"}`, children: [_jsxs("div", { className: "orderdetailspage__layout-001", children: [_jsx("span", { className: "orderdetailspage__text-011", children: "\uD83D\uDCF1" }), _jsxs("div", { children: [_jsx("div", { className: "orderdetailspage__container-036", children: "Refund to Bank Account via UPI" }), _jsx("div", { className: "orderdetailspage__container-038", children: "Credited directly to your UPI ID in 2-4 hours" })] })] }), _jsx("input", { type: "radio", name: "refundDest", checked: refundDestination === "upi", onChange: () => setRefundDestination("upi") })] }), refundDestination === "upi" && (_jsxs("div", { className: "orderdetailspage__container-039", children: [_jsx("label", { className: "orderdetailspage__field-label-005", children: "Enter your verified UPI ID:" }), _jsx("input", { type: "text", placeholder: "e.g. mobile@upi, name@okhdfcbank", value: upiIdInput, onChange: (e) => setUpiIdInput(e.target.value), className: "orderdetailspage__form-field-001" }), upiError && (_jsx("p", { className: "orderdetailspage__copy-015", children: upiError }))] }))] })) : (
                                /* Online Payment Refund Options */
                                _jsxs("div", { className: "orderdetailspage__container-035", children: [_jsxs("label", { onClick: () => setRefundDestination("original"), className: `orderdetailspage__field-label-002 ${refundDestination === "original"
                                                ? "orderdetailspage__field-label-003"
                                                : "orderdetailspage__field-label-004"}`, children: [_jsxs("div", { className: "orderdetailspage__layout-001", children: [_jsx("span", { className: "orderdetailspage__text-011", children: "\uD83D\uDCB3" }), _jsxs("div", { children: [_jsx("div", { className: "orderdetailspage__container-036", children: "Original Payment Source" }), _jsx("div", { className: "orderdetailspage__container-038", children: "Credited to original UPI/Card in 2-4 business days" })] })] }), _jsx("input", { type: "radio", name: "refundDest", checked: refundDestination === "original", onChange: () => setRefundDestination("original") })] }), _jsxs("label", { onClick: () => setRefundDestination("wallet"), className: `orderdetailspage__field-label-002 ${refundDestination === "wallet"
                                                ? "orderdetailspage__field-label-003"
                                                : "orderdetailspage__field-label-004"}`, children: [_jsxs("div", { className: "orderdetailspage__layout-001", children: [_jsx("span", { className: "orderdetailspage__text-011", children: "\uD83D\uDC5B" }), _jsxs("div", { children: [_jsx("div", { className: "orderdetailspage__container-036", children: "MohallaShop Wallet" }), _jsx("div", { className: "orderdetailspage__container-037", children: "Instant credit \u2022 0 wait time" })] })] }), _jsx("input", { type: "radio", name: "refundDest", checked: refundDestination === "wallet", onChange: () => setRefundDestination("wallet") })] })] })), _jsxs("div", { className: "orderdetailspage__layout-035", children: [_jsx("button", { type: "button", onClick: () => setRefundStep("issue"), className: "orderdetailspage__action-button-014", children: "Back" }), _jsx("button", { type: "button", onClick: handleExecuteRefund, className: "orderdetailspage__action-button-016", children: "Confirm Refund" })] })] })), refundStep === "success" && (_jsxs("div", { className: "orderdetailspage__container-040", children: [_jsx("div", { className: "orderdetailspage__pill-004", children: "\u2713" }), _jsx("h4", { className: "orderdetailspage__heading-008", children: "Refund Request Submitted" }), _jsx("p", { className: "orderdetailspage__copy-016", children: refundSuccessNotice }), _jsx("button", { type: "button", onClick: () => setShowSupportModal(false), className: "orderdetailspage__action-button-017", children: "Done" })] }))] }) })), showInvoiceModal && order && (_jsx(OrderInvoiceGenerator, { order: order, onClose: () => setShowInvoiceModal(false) }))] }));
}
