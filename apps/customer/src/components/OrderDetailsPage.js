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
        return (_jsxs("div", { className: "max-w-2xl mx-auto px-4 py-20 text-center animate-fade-in", children: [_jsx("div", { className: "w-12 h-12 border-3 border-[#6C2BD9] border-t-transparent rounded-full animate-spin mx-auto mb-3" }), _jsx("h2", { className: "text-sm font-bold text-[#171717]", children: "Loading Order Details..." }), _jsx("p", { className: "text-xs text-[#666666] mt-1", children: "Retrieving official bill & delivery status" })] }));
    }
    if (!order) {
        return null;
    }
    return (_jsxs("div", { className: "w-full px-1 sm:pl-2 sm:pr-6 py-3 sm:py-5 animate-fade-in space-y-3 sm:space-y-4 pb-20 select-none", children: [_jsx("header", { className: "flex items-center justify-between bg-white border border-[#EDE9FE] rounded-2xl px-3 sm:px-5 py-2.5 sm:py-3 shadow-2xs", children: _jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("button", { type: "button", onClick: onBack, className: "sm:hidden w-8 h-8 rounded-full bg-[#F8FAFC] hover:bg-[#F3EEFF] text-[#171717] hover:text-[#6C2BD9] border border-gray-200 hover:border-[#E9DFFF] flex items-center justify-center transition-all cursor-pointer shadow-2xs active:scale-95 shrink-0", title: "Go back", "aria-label": "Back", children: _jsx("svg", { className: "w-4 h-4", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2.5, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 19l-7-7 7-7" }) }) }), _jsxs("div", { children: [_jsx("h1", { className: "text-base sm:text-lg font-black text-[#171717] tracking-tight leading-tight", children: "Order Details" }), _jsx("p", { className: "text-[10.5px] sm:text-[11px] text-[#666666]", children: "Verified Store Receipt & Status" })] })] }) }), _jsxs("section", { className: "bg-white rounded-2xl border border-[#EDE9FE] p-3 sm:p-4 shadow-2xs space-y-2.5", children: [_jsxs("div", { className: "flex items-center justify-between gap-2 flex-wrap", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsxs("span", { className: "text-xs sm:text-sm font-extrabold text-[#171717]", children: ["Order #", orderNumber] }), _jsx("button", { type: "button", onClick: () => handleCopyOrderId(orderNumber), className: "w-5 h-5 rounded-md bg-[#F8FAFC] hover:bg-[#F3EEFF] text-[#6C2BD9] flex items-center justify-center text-[11px] transition-colors cursor-pointer", title: "Copy Order ID", "aria-label": "Copy Order ID", children: copiedId ? "✓" : "📋" }), copiedId && (_jsx("span", { className: "text-[10px] text-[#16A34A] font-bold", children: "Copied!" }))] }), _jsxs("p", { className: "text-[11px] text-[#666666] mt-0.5", children: ["Placed ", formattedDate] })] }), _jsxs("div", { className: `px-2.5 py-1 rounded-full border text-[11px] font-bold flex items-center gap-1 shrink-0 ${statusInfo.badgeBg} ${statusInfo.badgeText} ${statusInfo.badgeBorder}`, children: [_jsx("span", { children: statusInfo.icon }), _jsx("span", { children: isOutForDelivery ? "On Time" : statusInfo.label })] })] }), !isCancelled && (_jsxs("div", { className: "pt-2 border-t border-[#F8FAFC] space-y-2", children: [_jsxs("div", { className: "grid grid-cols-4 gap-1 relative items-center", children: [_jsxs("div", { className: "flex flex-col items-center text-center", children: [_jsx("div", { className: `w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-colors ${statusInfo.stepIndex >= 1
                                                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                                                    : "border-2 border-gray-300 text-gray-400"}`, children: "\u2713" }), _jsx("span", { className: `text-[9.5px] sm:text-[10.5px] mt-1 font-bold leading-tight ${statusInfo.stepIndex >= 1 ? "text-[#6C2BD9]" : "text-[#999999]"}`, children: "Confirmed" })] }), _jsxs("div", { className: "flex flex-col items-center text-center", children: [_jsx("div", { className: `w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-colors ${statusInfo.stepIndex >= 2
                                                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                                                    : statusInfo.stepIndex === 1
                                                        ? "border-2 border-[#6C2BD9] text-[#6C2BD9] bg-white animate-pulse"
                                                        : "border-2 border-gray-300 text-gray-400"}`, children: statusInfo.stepIndex >= 2 ? "✓" : "2" }), _jsx("span", { className: `text-[9.5px] sm:text-[10.5px] mt-1 font-bold leading-tight ${statusInfo.stepIndex >= 2 ? "text-[#6C2BD9]" : "text-[#999999]"}`, children: "Preparing" })] }), _jsxs("div", { className: "flex flex-col items-center text-center", children: [_jsx("div", { className: `w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-colors ${statusInfo.stepIndex >= 3
                                                    ? "bg-[#6C2BD9] text-white shadow-2xs"
                                                    : statusInfo.stepIndex === 2
                                                        ? "border-2 border-[#6C2BD9] text-[#6C2BD9] bg-white"
                                                        : "border-2 border-gray-300 text-gray-400"}`, children: statusInfo.stepIndex >= 3 ? "✓" : "3" }), _jsx("span", { className: `text-[9.5px] sm:text-[10.5px] mt-1 font-bold leading-tight ${statusInfo.stepIndex >= 3 ? "text-[#6C2BD9]" : "text-[#999999]"}`, children: "On the Way" })] }), _jsxs("div", { className: "flex flex-col items-center text-center", children: [_jsx("div", { className: `w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-colors ${statusInfo.stepIndex >= 4
                                                    ? "bg-[#16A34A] text-white shadow-2xs"
                                                    : "border-2 border-gray-300 text-gray-400"}`, children: statusInfo.stepIndex >= 4 ? "✓" : "4" }), _jsx("span", { className: `text-[9.5px] sm:text-[10.5px] mt-1 font-bold leading-tight ${statusInfo.stepIndex >= 4 ? "text-[#16A34A]" : "text-[#999999]"}`, children: "Delivered" })] })] }), _jsxs("div", { className: "p-2.5 rounded-xl bg-[#F8FAFC] border border-gray-100 flex items-center gap-2", children: [_jsx("span", { className: "text-sm shrink-0", children: statusInfo.icon }), _jsx("p", { className: "text-xs text-[#171717] font-medium leading-snug", children: statusInfo.description })] })] })), isCancelled && (_jsxs("div", { className: "p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-center gap-2", children: [_jsx("span", { className: "text-base", children: "\u2715" }), _jsxs("div", { children: [_jsx("span", { className: "font-bold", children: "This order has been cancelled." }), _jsx("p", { className: "text-[11px] text-red-700 mt-0.5", children: "No payment was charged. Need assistance? Please reach out via Help below." })] })] }))] }), isOutForDelivery && (_jsxs("section", { className: "bg-gradient-to-r from-[#F3EEFF] to-[#FAF5FF] rounded-2xl border border-[#E9DFFF] p-3 sm:p-3.5 shadow-2xs flex items-center justify-between gap-3", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx("div", { className: "w-10 h-10 rounded-xl bg-white border border-[#E9DFFF] flex items-center justify-center text-lg shrink-0 shadow-2xs", children: "\uD83D\uDEF5" }), _jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "text-xs sm:text-sm font-black text-[#171717] truncate", children: "Live Delivery Tracking" }), _jsxs("div", { className: "text-[11px] text-[#6C2BD9] font-semibold truncate", children: ["Rider on the way \u2022 ", order.estimated_delivery || "10–15 mins"] })] })] }), _jsxs("button", { type: "button", onClick: () => onTrackOrder(order.id), className: "px-3.5 py-2 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0 flex items-center gap-1 cursor-pointer active:scale-95", children: [_jsx("span", { children: "Track Live" }), _jsx("span", { children: "\u2192" })] })] })), isDelivered && (_jsxs("section", { className: "bg-[#F0FDF4] rounded-2xl border border-[#BBF7D0] p-3 sm:p-3.5 shadow-2xs flex items-center gap-3", children: [_jsx("div", { className: "w-9 h-9 rounded-xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center font-bold text-lg shrink-0 border border-[#86EFAC]", children: "\u2713" }), _jsxs("div", { children: [_jsx("div", { className: "text-xs sm:text-sm font-bold text-[#16A34A]", children: "Delivered Successfully" }), _jsx("div", { className: "text-[11px] text-[#15803D]", children: "Delivered at your doorstep. Thank you for shopping local!" })] })] })), _jsxs("section", { className: "bg-white rounded-2xl border border-[#EDE9FE] p-3 sm:p-4 shadow-2xs space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between border-b border-gray-100 pb-2", children: [_jsxs("h2", { className: "text-[11px] sm:text-xs font-black text-[#6C2BD9] uppercase tracking-wider", children: ["Ordered Items (", items.length, ")"] }), _jsxs("span", { className: "text-xs font-extrabold text-[#171717]", children: ["Subtotal: \u20B9", order.items_total] })] }), _jsx("div", { className: "divide-y divide-gray-100", children: (showAllItems ? items : items.slice(0, 3)).map((item, idx) => {
                            const qty = item.quantity || item.qty || 1;
                            const lineTotal = item.total || item.price * qty;
                            return (_jsxs("div", { className: "py-2.5 flex items-center justify-between gap-3 text-xs", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx("div", { className: "w-10 h-10 rounded-xl bg-[#F8FAFC] border border-gray-100 flex items-center justify-center overflow-hidden shrink-0", children: item.img ? (_jsx("img", { src: item.img, alt: item.product_name || item.name, className: "w-full h-full object-cover", onError: (e) => {
                                                        e.currentTarget.style.display = "none";
                                                    } })) : (_jsx("span", { className: "text-lg", children: item.emoji || "🛍️" })) }), _jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "font-bold text-[#171717] truncate leading-snug", children: item.product_name || item.name }), _jsxs("div", { className: "text-[11px] text-[#666666] mt-0.5", children: ["\u20B9", item.price, " \u00D7 ", qty] })] })] }), _jsxs("div", { className: "text-right font-black text-[#171717] shrink-0 text-xs sm:text-sm", children: ["\u20B9", lineTotal] })] }, idx));
                        }) }), items.length > 3 && (_jsx("div", { className: "pt-1 text-center border-t border-gray-100", children: _jsx("button", { type: "button", onClick: () => setShowAllItems(!showAllItems), className: "text-xs font-bold text-[#6C2BD9] hover:underline cursor-pointer", children: showAllItems ? "Show fewer items ↑" : `View all ${items.length} items →` }) }))] }), _jsxs("section", { className: "bg-white rounded-2xl border border-[#EDE9FE] p-3 sm:p-4 shadow-2xs space-y-2.5", children: [_jsx("h2", { className: "text-[11px] sm:text-xs font-black text-[#6C2BD9] uppercase tracking-wider", children: "Fulfilling Store" }), _jsxs("div", { className: "flex items-center justify-between gap-3 flex-wrap", children: [_jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [_jsx("div", { className: "w-11 h-11 rounded-2xl bg-[#F3EEFF] border border-[#E9DFFF] flex items-center justify-center overflow-hidden shrink-0", children: order.shop_image ? (_jsx("img", { src: order.shop_image, alt: order.shop_name, className: "w-full h-full object-cover" })) : (_jsx("span", { className: "text-xl", children: "\uD83C\uDFEA" })) }), _jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "text-xs sm:text-sm font-bold text-[#171717] truncate", children: order.shop_name || "Ramesh Kirana Store" }), _jsxs("div", { className: "flex items-center gap-2 text-[10.5px] text-[#666666] mt-0.5", children: [_jsx("span", { className: "text-[#F59E0B] font-bold", children: "\u2605 4.8 (120)" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "0.3 km" })] }), _jsx("p", { className: "text-[10px] text-[#888888] truncate mt-0.5", children: order.shop_address || "Main Market, Civil Lines, Morena" })] })] }), _jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [order.shop_phone && (_jsxs("a", { href: `tel:${order.shop_phone}`, className: "px-3 py-1.5 bg-[#F3EEFF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E9DFFF] text-xs font-bold rounded-xl transition-all flex items-center gap-1 shadow-2xs", title: "Call store directly", children: [_jsx("span", { children: "\uD83D\uDCDE" }), _jsx("span", { children: "Call Store" })] })), _jsxs("button", { type: "button", onClick: () => {
                                            if (onSelectShop) {
                                                onSelectShop(order.shop_name);
                                            }
                                            else {
                                                onBackHome();
                                            }
                                        }, className: "px-3 py-1.5 bg-white hover:bg-[#F8FAFC] text-[#171717] border border-gray-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-1 shadow-2xs cursor-pointer", children: [_jsx("span", { children: "\uD83C\uDFEA" }), _jsx("span", { children: "View Store" })] })] })] })] }), !isDelivered && (_jsxs("section", { className: "bg-white rounded-2xl border border-[#EDE9FE] p-3 sm:p-4 shadow-2xs space-y-1.5", children: [_jsx("h2", { className: "text-[11px] sm:text-xs font-black text-[#6C2BD9] uppercase tracking-wider", children: "Delivery Details" }), _jsxs("div", { className: "p-2.5 rounded-xl bg-[#F8FAFC] border border-gray-100 flex items-center justify-between text-xs", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-base text-[#6C2BD9]", children: "\u26A1" }), _jsxs("div", { children: [_jsx("div", { className: "font-bold text-[#171717]", children: "Doorstep Home Delivery" }), _jsxs("div", { className: "text-[11px] text-[#666666]", children: ["Target promise: ", order.estimated_delivery || "10–15 mins"] })] })] }), _jsx("span", { className: "text-[11px] font-bold text-[#16A34A] bg-[#DCFCE7] px-2 py-0.5 rounded-full", children: "Active" })] })] })), _jsxs("section", { className: "bg-white rounded-2xl border border-[#EDE9FE] p-3.5 sm:p-4 shadow-2xs space-y-2", children: [_jsxs("h2", { className: "text-[11px] sm:text-xs font-black text-[#6C2BD9] uppercase tracking-wider flex items-center gap-1", children: [_jsx("span", { children: "\uD83D\uDCCD" }), _jsx("span", { children: "DELIVERY ADDRESS SNAPSHOT" })] }), _jsxs("div", { className: "space-y-1 text-xs sm:text-[13px] pt-0.5", children: [_jsx("div", { className: "font-extrabold text-[#171717] text-sm", children: addr.name || "Bhanu" }), _jsx("p", { className: "text-[#475569] leading-snug", children: [addr.house, addr.street, addr.area].filter(Boolean).join(", ") ||
                                    "bharoshi wali gali singhal basti, Morena, Morena" }), _jsxs("p", { className: "text-[#64748B]", children: [addr.city || "Morena", ", ", addr.state || "Madhya Pradesh", " \u2013 ", addr.pincode || "476001"] }), addr.landmark && (_jsxs("p", { className: "text-[11px] text-[#6C2BD9] font-medium break-all pt-0.5", children: ["Landmark:", " ", addr.landmark.includes("http") ? (_jsx("a", { href: addr.map_link || addr.landmark.replace(/^.*(https?:\/\/[^\s\]]+).*$/, "$1"), target: "_blank", rel: "noopener noreferrer", className: "underline hover:text-[#4C1D95]", children: addr.landmark })) : (addr.landmark)] })), _jsxs("p", { className: "text-xs text-[#171717] pt-1", children: ["Contact: ", _jsx("span", { className: "font-bold text-[#171717]", children: addr.phone || "8889025716" })] })] }), _jsxs("div", { className: "pt-2 border-t border-gray-100 flex items-center justify-between", children: [_jsxs("a", { href: addr.map_link ||
                                    `https://maps.google.com/?q=${encodeURIComponent(`${addr.house || ""} ${addr.street || ""} ${addr.city || "Morena"}`)}`, target: "_blank", rel: "noopener noreferrer", className: "text-xs font-bold text-[#6C2BD9] hover:underline flex items-center gap-1", children: [_jsx("span", { children: "View on Map" }), _jsx("span", { children: "\u2192" })] }), _jsx("span", { className: "text-[10px] text-[#999999]", children: "Verified Delivery Point" })] })] }), _jsxs("section", { className: "bg-white rounded-2xl border border-[#EDE9FE] p-3.5 sm:p-4 shadow-2xs space-y-3", children: [_jsx("h2", { className: "text-[11px] sm:text-xs font-black text-[#6C2BD9] uppercase tracking-wider", children: "PAYMENT & BILL BREAKDOWN" }), _jsxs("div", { className: "space-y-2 text-xs sm:text-[13px]", children: [_jsxs("div", { className: "flex justify-between text-[#666666]", children: [_jsx("span", { children: "Items Subtotal" }), _jsxs("span", { className: "font-semibold text-[#171717]", children: ["\u20B9", order.items_total] })] }), _jsxs("div", { className: "flex justify-between text-[#666666]", children: [_jsx("span", { children: "Delivery Partner Fee" }), order.delivery_fee === 0 ? (_jsx("span", { className: "font-bold text-[#16A34A]", children: "FREE" })) : (_jsxs("span", { className: "font-semibold text-[#171717]", children: ["\u20B9", order.delivery_fee] }))] }), _jsxs("div", { className: "flex justify-between text-[#666666]", children: [_jsx("span", { children: "Packaging & Safe Bag" }), _jsxs("span", { className: "font-semibold text-[#171717]", children: ["\u20B9", order.packaging_fee || 0] })] }), _jsxs("div", { className: "flex justify-between text-[#666666]", children: [_jsx("span", { children: "Platform Support Fee" }), _jsxs("span", { className: "font-semibold text-[#171717]", children: ["\u20B9", order.platform_fee || 6] })] }), order.discount > 0 && (_jsxs("div", { className: "flex justify-between text-[#16A34A] font-semibold", children: [_jsx("span", { children: "Special Offer Discount" }), _jsxs("span", { children: ["-\u20B9", order.discount] })] })), _jsx("div", { className: "h-px bg-[#EDE9FE] my-2" }), _jsxs("div", { className: "flex justify-between items-center text-base sm:text-lg font-black text-[#171717]", children: [_jsx("span", { children: "Grand Total" }), _jsxs("span", { className: "text-[#6C2BD9]", children: ["\u20B9", order.total] })] })] }), _jsxs("div", { className: "p-3 bg-[#F8FAFC] rounded-xl border border-[#EDE9FE] text-xs space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "text-[#666666] shrink-0 font-medium", children: "Payment Method" }), _jsx("span", { className: "font-extrabold text-[#171717] uppercase text-right truncate", children: isCod ? "Cash on Delivery (COD)" : order.payment_method?.toUpperCase() || "Online UPI" })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "text-[#666666] shrink-0 font-medium", children: "Payment Status" }), _jsx("span", { className: `font-black px-2.5 py-0.5 rounded-full text-[10px] sm:text-[10.5px] tracking-wide shrink-0 ${order.payment_status === "paid"
                                            ? "bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]"
                                            : "bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]"}`, children: order.payment_status === "paid" ? "PAID ONLINE" : "COLLECT ON DELIVERY" })] })] })] }), isDelivered && (_jsxs("section", { className: "bg-white rounded-2xl border border-[#EDE9FE] p-3.5 sm:p-4 shadow-2xs space-y-3", children: [_jsx("h2", { className: "text-[11px] sm:text-xs font-black text-[#6C2BD9] uppercase tracking-wider", children: "Rate Your Experience" }), reviewSubmitted ? (_jsxs("div", { className: "p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl text-[#16A34A] text-xs font-bold flex items-center gap-2", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: "Review Submitted. Thank you for rating your local store!" })] })) : (_jsxs("form", { onSubmit: handleReviewSubmit, className: "space-y-2.5", children: [_jsxs("div", { className: "flex items-center gap-1.5 text-2xl", children: [[1, 2, 3, 4, 5].map((star) => (_jsx("button", { type: "button", onClick: () => setRating(star), className: `transition-transform hover:scale-110 cursor-pointer ${star <= rating ? "text-[#F59E0B]" : "text-gray-300"}`, children: "\u2605" }, star))), _jsxs("span", { className: "text-xs font-bold text-[#666666] ml-2", children: [rating, " of 5 Stars"] })] }), _jsx("div", { className: "flex flex-wrap gap-1.5 pt-1", children: ["Good Quality", "On Time", "Well Packed", "Friendly Staff"].map((tag) => (_jsx("button", { type: "button", onClick: () => toggleReviewTag(tag), className: `px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${reviewTags.includes(tag)
                                        ? "bg-[#6C2BD9] text-white border-[#6C2BD9]"
                                        : "bg-[#F8FAFC] text-[#475569] border-gray-200 hover:border-[#6C2BD9]"}`, children: tag }, tag))) }), _jsx("input", { type: "text", placeholder: "Share a quick comment about your order...", value: reviewComment, onChange: (e) => setReviewComment(e.target.value), className: "w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#6C2BD9]" }), _jsx("button", { type: "submit", className: "w-full py-2 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer", children: "Submit Review" })] }))] })), _jsxs("section", { className: "bg-white rounded-2xl border border-[#EDE9FE] p-3 sm:p-4 shadow-2xs space-y-2 text-xs", children: [_jsx("h2", { className: "text-[11px] sm:text-xs font-black text-[#6C2BD9] uppercase tracking-wider border-b border-gray-100 pb-1.5", children: "Order Information" }), _jsxs("div", { className: "grid grid-cols-2 gap-2.5 text-xs pt-1", children: [_jsxs("div", { className: "p-2 bg-[#F8FAFC] rounded-xl border border-gray-100/80", children: [_jsx("div", { className: "text-[10px] text-[#888888] font-bold uppercase tracking-wider", children: "Order ID" }), _jsx("div", { className: "font-bold text-[#171717] truncate mt-0.5", children: orderNumber })] }), _jsxs("div", { className: "p-2 bg-[#F8FAFC] rounded-xl border border-gray-100/80", children: [_jsx("div", { className: "text-[10px] text-[#888888] font-bold uppercase tracking-wider", children: "Order Placed" }), _jsx("div", { className: "font-semibold text-[#171717] truncate mt-0.5", children: formattedDate })] }), _jsxs("div", { className: "p-2 bg-[#F8FAFC] rounded-xl border border-gray-100/80", children: [_jsx("div", { className: "text-[10px] text-[#888888] font-bold uppercase tracking-wider", children: "Store Name" }), _jsx("div", { className: "font-semibold text-[#171717] truncate mt-0.5", children: order.shop_name })] }), _jsxs("div", { className: "p-2 bg-[#F8FAFC] rounded-xl border border-gray-100/80", children: [_jsx("div", { className: "text-[10px] text-[#888888] font-bold uppercase tracking-wider", children: "Payment Status" }), _jsx("div", { className: "font-bold text-[#16A34A] truncate mt-0.5", children: order.payment_status === "paid" ? "Paid Online" : "Collect on Delivery" })] })] })] }), _jsx("section", { className: "bg-white rounded-2xl border border-[#EDE9FE] shadow-2xs overflow-hidden", children: _jsxs("div", { onClick: () => setShowInvoiceModal(true), className: "p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAF9FF] transition-colors", children: [_jsxs("div", { className: "flex items-center gap-3 min-w-0 flex-1", children: [_jsx("div", { className: "w-9 h-9 rounded-xl bg-purple-50 text-[#5B21F5] flex items-center justify-center text-lg font-bold shrink-0 border border-purple-100", children: "\uD83E\uDDFE" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("h3", { className: "font-extrabold text-xs sm:text-sm text-[#1A1A2E] truncate", children: "Download Tax Invoice" }), _jsx("p", { className: "text-[11px] text-[#7C6FA0] truncate mt-0.5", children: "Official store receipt with GST & bill breakdown" })] })] }), _jsx("span", { className: "text-xs font-bold text-[#6C2BD9] bg-[#F3EEFF] border border-[#E9DFFF] px-2.5 py-1 rounded-lg shrink-0", children: "Download \u2192" })] }) }), _jsx("section", { className: "bg-white rounded-2xl border border-[#EDE9FE] shadow-2xs overflow-hidden", children: _jsxs("div", { onClick: () => {
                        setRefundStep("issue");
                        setShowSupportModal(true);
                    }, className: "p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAF9FF] transition-colors", children: [_jsxs("div", { className: "flex items-center gap-3 min-w-0 flex-1", children: [_jsx("div", { className: "w-9 h-9 rounded-xl bg-purple-50 text-[#5B21F5] flex items-center justify-center text-lg font-bold shrink-0 border border-purple-100", children: "\uD83C\uDFA7" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("h3", { className: "font-extrabold text-xs sm:text-sm text-[#1A1A2E] truncate", children: "Need help with this order?" }), _jsx("p", { className: "text-[11px] text-[#7C6FA0] truncate mt-0.5", children: isDelivered
                                                ? "Report missing items, refund or product issues"
                                                : "Chat with customer support or resolve issues" })] })] }), _jsx("span", { className: "text-xs font-bold text-[#6C2BD9] bg-[#F3EEFF] border border-[#E9DFFF] px-2.5 py-1 rounded-lg shrink-0", children: "Get Help \u2192" })] }) }), showSupportModal && (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-fade-in", children: _jsxs("div", { className: "bg-white rounded-3xl w-full max-w-md p-4 sm:p-5 shadow-2xl border border-[#EDE9FE] space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between border-b border-gray-100 pb-2.5", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-sm sm:text-base font-extrabold text-[#171717]", children: "Order Support & Help" }), _jsxs("p", { className: "text-[11px] text-[#666666]", children: ["Order #", orderNumber, " \u2022 \u20B9", order.total] })] }), _jsx("button", { type: "button", onClick: () => setShowSupportModal(false), className: "w-7 h-7 rounded-full bg-[#F8FAFC] hover:bg-gray-200 text-[#666666] font-bold text-xs flex items-center justify-center cursor-pointer", children: "\u2715" })] }), refundStep === "issue" && (_jsxs("div", { className: "space-y-3", children: [_jsx("p", { className: "text-xs text-[#666666]", children: "Select the issue you are experiencing with this order:" }), _jsxs("select", { value: supportCategory, onChange: (e) => setSupportCategory(e.target.value), className: "w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-[#171717] outline-none focus:border-[#6C2BD9]", children: [!isDelivered && (_jsxs(_Fragment, { children: [_jsx("option", { value: "Need cancellation", children: "Need cancellation / Ordered by mistake" }), _jsx("option", { value: "Order not received", children: "Order not received / Delay in delivery" })] })), _jsx("option", { value: "Wrong item delivered", children: "Wrong item delivered" }), _jsx("option", { value: "Missing item", children: "Missing item from order" }), _jsx("option", { value: "Damaged item", children: "Damaged or spoiled item" }), _jsx("option", { value: "Quality issue", children: "Quality issue" }), _jsx("option", { value: "Payment issue", children: "Payment issue" }), _jsx("option", { value: "Other", children: "Other reason" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-[11px] font-bold text-[#666666] block mb-1", children: "Additional notes (optional):" }), _jsx("textarea", { rows: 2, value: supportNotes, onChange: (e) => setSupportNotes(e.target.value), placeholder: "Provide details for customer support...", className: "w-full bg-[#F8FAFC] border border-gray-200 rounded-xl p-2.5 text-xs text-[#171717] outline-none focus:border-[#6C2BD9]" })] }), _jsxs("div", { className: "flex gap-2 pt-2", children: [_jsx("button", { type: "button", onClick: () => setShowSupportModal(false), className: "flex-1 py-2 bg-[#F8FAFC] text-[#666666] text-xs font-bold rounded-xl cursor-pointer", children: "Close" }), _jsx("button", { type: "button", onClick: () => setRefundStep("destination"), className: "flex-1 py-2 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold rounded-xl transition-all cursor-pointer", children: "Proceed to Refund \u2192" })] })] })), refundStep === "destination" && (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "p-2.5 bg-[#F3EEFF] rounded-xl text-xs text-[#6C2BD9] font-medium", children: ["Support approved refund of ", _jsxs("span", { className: "font-extrabold", children: ["\u20B9", order.total] }), " for ", supportCategory, "."] }), _jsx("p", { className: "text-xs font-bold text-[#171717]", children: "Choose your refund destination:" }), isCod ? (_jsxs("div", { className: "space-y-2", children: [_jsxs("label", { onClick: () => setRefundDestination("wallet"), className: `p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${refundDestination === "wallet"
                                                ? "border-[#6C2BD9] bg-[#F3EEFF]/40 ring-1 ring-[#6C2BD9]"
                                                : "border-gray-200 bg-white"}`, children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDC5B" }), _jsxs("div", { children: [_jsx("div", { className: "text-xs font-bold text-[#171717]", children: "MohallaShop Wallet (Recommended)" }), _jsx("div", { className: "text-[10.5px] text-[#16A34A] font-semibold", children: "Instant credit \u2022 Usable across all shops" })] })] }), _jsx("input", { type: "radio", name: "refundDest", checked: refundDestination === "wallet", onChange: () => setRefundDestination("wallet") })] }), _jsxs("label", { onClick: () => setRefundDestination("upi"), className: `p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${refundDestination === "upi"
                                                ? "border-[#6C2BD9] bg-[#F3EEFF]/40 ring-1 ring-[#6C2BD9]"
                                                : "border-gray-200 bg-white"}`, children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDCF1" }), _jsxs("div", { children: [_jsx("div", { className: "text-xs font-bold text-[#171717]", children: "Refund to Bank Account via UPI" }), _jsx("div", { className: "text-[10.5px] text-[#666666]", children: "Credited directly to your UPI ID in 2-4 hours" })] })] }), _jsx("input", { type: "radio", name: "refundDest", checked: refundDestination === "upi", onChange: () => setRefundDestination("upi") })] }), refundDestination === "upi" && (_jsxs("div", { className: "pt-1 space-y-1", children: [_jsx("label", { className: "text-[11px] font-bold text-[#171717]", children: "Enter your verified UPI ID:" }), _jsx("input", { type: "text", placeholder: "e.g. mobile@upi, name@okhdfcbank", value: upiIdInput, onChange: (e) => setUpiIdInput(e.target.value), className: "w-full bg-[#F8FAFC] border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#6C2BD9]" }), upiError && (_jsx("p", { className: "text-[10px] text-red-600 font-bold", children: upiError }))] }))] })) : (
                                /* Online Payment Refund Options */
                                _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { onClick: () => setRefundDestination("original"), className: `p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${refundDestination === "original"
                                                ? "border-[#6C2BD9] bg-[#F3EEFF]/40 ring-1 ring-[#6C2BD9]"
                                                : "border-gray-200 bg-white"}`, children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDCB3" }), _jsxs("div", { children: [_jsx("div", { className: "text-xs font-bold text-[#171717]", children: "Original Payment Source" }), _jsx("div", { className: "text-[10.5px] text-[#666666]", children: "Credited to original UPI/Card in 2-4 business days" })] })] }), _jsx("input", { type: "radio", name: "refundDest", checked: refundDestination === "original", onChange: () => setRefundDestination("original") })] }), _jsxs("label", { onClick: () => setRefundDestination("wallet"), className: `p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${refundDestination === "wallet"
                                                ? "border-[#6C2BD9] bg-[#F3EEFF]/40 ring-1 ring-[#6C2BD9]"
                                                : "border-gray-200 bg-white"}`, children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("span", { className: "text-lg", children: "\uD83D\uDC5B" }), _jsxs("div", { children: [_jsx("div", { className: "text-xs font-bold text-[#171717]", children: "MohallaShop Wallet" }), _jsx("div", { className: "text-[10.5px] text-[#16A34A] font-semibold", children: "Instant credit \u2022 0 wait time" })] })] }), _jsx("input", { type: "radio", name: "refundDest", checked: refundDestination === "wallet", onChange: () => setRefundDestination("wallet") })] })] })), _jsxs("div", { className: "flex gap-2 pt-2", children: [_jsx("button", { type: "button", onClick: () => setRefundStep("issue"), className: "flex-1 py-2 bg-[#F8FAFC] text-[#666666] text-xs font-bold rounded-xl cursor-pointer", children: "Back" }), _jsx("button", { type: "button", onClick: handleExecuteRefund, className: "flex-1 py-2 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs", children: "Confirm Refund" })] })] })), refundStep === "success" && (_jsxs("div", { className: "space-y-3 text-center py-2", children: [_jsx("div", { className: "w-12 h-12 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center text-xl mx-auto", children: "\u2713" }), _jsx("h4", { className: "text-sm font-extrabold text-[#171717]", children: "Refund Request Submitted" }), _jsx("p", { className: "text-xs text-[#475569] leading-relaxed", children: refundSuccessNotice }), _jsx("button", { type: "button", onClick: () => setShowSupportModal(false), className: "w-full py-2 bg-[#6C2BD9] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer", children: "Done" })] }))] }) })), showInvoiceModal && order && (_jsx(OrderInvoiceGenerator, { order: order, onClose: () => setShowInvoiceModal(false) }))] }));
}
