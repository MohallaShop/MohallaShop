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
    return (_jsxs("div", { className: "fixed inset-0 z-50 bg-[#FAF9FF]/95 backdrop-blur-md flex flex-col items-center justify-start overflow-y-auto px-3 py-5 sm:py-8 antialiased animate-fade-in select-none", children: [_jsxs("div", { className: "w-full max-w-[380px] bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/90 rounded-2xl px-3 py-2 flex items-center justify-between gap-2 mb-3 shadow-xs", children: [_jsxs("div", { className: "flex items-center gap-1.5 min-w-0 flex-1", children: [_jsx("span", { className: `w-2 h-2 rounded-full shrink-0 ${isPaid ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}` }), _jsx("span", { className: "text-[11.5px] font-bold text-amber-950 truncate", children: isPaid ? "Payment Verified (Online)" : "Order Placed (Cash on Delivery)" })] }), phase !== "completed" ? (_jsx("button", { type: "button", onClick: handleSkip, className: "text-[10.5px] font-bold text-[#5B21F5] hover:text-[#4A17D4] bg-white border border-[#E4E0F5] px-2.5 py-1 rounded-full shadow-2xs cursor-pointer transition-all active:scale-95 shrink-0", children: "Skip \u2192" })) : (_jsx("span", { className: "text-[10px] font-black text-amber-900 tracking-wider uppercase shrink-0 bg-amber-200/70 border border-amber-300/80 px-2 py-0.5 rounded-md whitespace-nowrap", children: "RECEIPT READY \u2713" }))] }), _jsxs("div", { className: "w-full max-w-[340px] sm:max-w-[360px] flex flex-col items-center relative", children: [_jsxs("div", { className: "w-full relative z-30 receipt-printer-appear", children: [_jsxs("div", { className: "w-full bg-gradient-to-b from-[#2E2A44] via-[#211E33] to-[#161424] rounded-2xl p-2.5 px-3.5 shadow-2xl border border-[#433D60] flex items-center justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("div", { className: "w-5 h-5 rounded-md bg-[#5B21F5] flex items-center justify-center text-[10px] text-white font-black shadow-inner", children: "MS" }), _jsxs("span", { className: "text-[11px] font-bold text-white tracking-wide", children: ["MohallaShop", _jsx("span", { className: "text-[#A78BFA] text-[9px] font-normal", children: "\u2122" })] })] }), _jsx("div", { className: "flex-1 max-w-[120px] h-1.5 bg-[#0C0B14] rounded-full shadow-inner border-b border-white/10" }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: `w-2 h-2 rounded-full transition-all duration-300 ${phase === "printing"
                                                    ? "bg-amber-400 shadow-[0_0_8px_#fbbf24] animate-ping"
                                                    : "bg-emerald-400 shadow-[0_0_8px_#34d399]"}` }), _jsx("span", { className: "text-[9.5px] font-mono text-slate-300 font-medium uppercase tracking-wider", children: phase === "printing" ? "FEED" : "OK" })] })] }), _jsx("div", { className: "w-[88%] mx-auto h-2 bg-[#0C0B14] rounded-b-md shadow-inner relative -mt-0.5 z-20" })] }), _jsx("div", { className: "w-[92%] sm:w-[94%] relative z-10 -mt-1.5", children: _jsxs("div", { className: `w-full bg-white text-[#1A1A2E] rounded-b-2xl shadow-2xl border-x border-b border-slate-200/90 overflow-hidden transition-all duration-500 ${phase === "enter"
                                ? "opacity-0 max-h-0"
                                : phase === "printing"
                                    ? "receipt-paper-printing"
                                    : "opacity-100 transform translate-y-0"}`, children: [_jsxs("div", { className: "p-4 pb-2 text-center bg-gradient-to-b from-slate-50 to-white border-b border-dashed border-slate-200", children: [_jsx("div", { className: "w-10 h-10 rounded-full bg-[#EDE9FE] border-2 border-white shadow-sm mx-auto flex items-center justify-center text-lg mb-1.5", children: "\uD83C\uDFEA" }), _jsx("h2", { className: "text-base font-extrabold text-[#1A1A2E] tracking-tight leading-tight", children: shopName }), _jsx("p", { className: "text-[11px] text-[#7C6FA0] mt-0.5", children: shopAddress }), _jsxs("div", { className: "inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-bold border border-emerald-200", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: isPaid ? "Payment Confirmed" : "Order Placed (COD)" })] })] }), _jsxs("div", { className: "px-4 py-2.5 bg-white border-b border-dashed border-slate-200 text-xs", children: [_jsxs("div", { className: "flex justify-between py-0.5 text-[11.5px]", children: [_jsx("span", { className: "text-[#7C6FA0]", children: "Order ID" }), _jsx("span", { className: "font-mono font-bold text-[#1A1A2E] tracking-tight", children: orderNumber })] }), _jsxs("div", { className: "flex justify-between py-0.5 text-[11.5px]", children: [_jsx("span", { className: "text-[#7C6FA0]", children: "Date & Time" }), _jsx("span", { className: "text-[#1A1A2E] font-medium", children: orderDate })] }), _jsxs("div", { className: "flex justify-between py-0.5 text-[11.5px]", children: [_jsx("span", { className: "text-[#7C6FA0]", children: "Payment Method" }), _jsx("span", { className: "font-semibold text-[#1A1A2E]", children: paymentMethodLabel })] }), _jsxs("div", { className: "flex justify-between py-0.5 text-[11.5px]", children: [_jsx("span", { className: "text-[#7C6FA0]", children: "Status" }), _jsx("span", { className: "font-bold text-emerald-600 uppercase tracking-wide", children: isPaid ? "Paid in Full" : "Due on Delivery" })] })] }), _jsxs("div", { className: "px-4 py-2.5 bg-white border-b border-dashed border-slate-200", children: [_jsxs("div", { className: "text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider mb-1.5", children: ["Order Summary (", items.length, " ", items.length === 1 ? "item" : "items", ")"] }), _jsx("div", { className: "space-y-1.5 max-h-36 overflow-y-auto pr-1", children: items.map((item, idx) => {
                                                const qty = Math.max(1, Number(item.qty || item.quantity) || 1);
                                                const price = Number(item.price) || 0;
                                                const itemTotal = price * qty;
                                                return (_jsxs("div", { className: "flex items-center justify-between text-xs text-[#2D2A3E]", children: [_jsxs("div", { className: "flex items-center gap-1.5 min-w-0 pr-2", children: [_jsx("span", { className: "text-xs", children: item.emoji || "🛍️" }), _jsx("span", { className: "truncate font-medium text-[11.5px]", children: item.name || item.product_name }), _jsxs("span", { className: "text-[10.5px] text-[#7C6FA0] font-semibold", children: ["\u00D7", qty] })] }), _jsxs("span", { className: "font-semibold text-[11.5px] flex-shrink-0", children: ["\u20B9", itemTotal] })] }, `${item.name}-${idx}`));
                                            }) })] }), _jsxs("div", { className: "px-4 py-2.5 bg-[#FAF9FF] border-b border-dashed border-slate-200 space-y-1 text-xs", children: [_jsxs("div", { className: "flex justify-between text-[#524B66] text-[11px]", children: [_jsx("span", { children: "Items Subtotal" }), _jsxs("span", { children: ["\u20B9", subtotal] })] }), _jsxs("div", { className: "flex justify-between text-[#524B66] text-[11px]", children: [_jsx("span", { children: "Delivery Fee" }), _jsx("span", { children: deliveryFee === 0 ? "FREE" : `₹${deliveryFee}` })] }), packagingFee > 0 && (_jsxs("div", { className: "flex justify-between text-[#524B66] text-[11px]", children: [_jsx("span", { children: "Packaging & Handling" }), _jsxs("span", { children: ["\u20B9", packagingFee] })] })), platformFee > 0 && (_jsxs("div", { className: "flex justify-between text-[#524B66] text-[11px]", children: [_jsx("span", { children: "Platform Fee" }), _jsxs("span", { children: ["\u20B9", platformFee] })] })), discount > 0 && (_jsxs("div", { className: "flex justify-between text-emerald-600 text-[11px] font-semibold", children: [_jsx("span", { children: "Savings & Discounts" }), _jsxs("span", { children: ["-\u20B9", discount] })] })), _jsx("div", { className: "h-px bg-slate-200 my-1" }), _jsxs("div", { className: "flex justify-between items-baseline pt-0.5", children: [_jsx("span", { className: "font-extrabold text-sm text-[#1A1A2E]", children: isPaid ? "Total Paid" : "Total Due on Delivery" }), _jsxs("span", { className: "font-extrabold text-base text-[#5B21F5]", children: ["\u20B9", totalAmount.toLocaleString("en-IN")] })] })] }), _jsxs("div", { className: "p-3 bg-white text-center", children: [_jsx("div", { className: "flex justify-center items-center py-1", children: _jsxs("svg", { className: "w-48 h-9 text-slate-800", viewBox: "0 0 200 40", fill: "currentColor", "aria-hidden": "true", children: [_jsx("rect", { x: "5", y: "0", width: "3", height: "35" }), _jsx("rect", { x: "11", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "15", y: "0", width: "4", height: "35" }), _jsx("rect", { x: "22", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "27", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "31", y: "0", width: "5", height: "35" }), _jsx("rect", { x: "39", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "44", y: "0", width: "3", height: "35" }), _jsx("rect", { x: "50", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "54", y: "0", width: "4", height: "35" }), _jsx("rect", { x: "61", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "66", y: "0", width: "5", height: "35" }), _jsx("rect", { x: "74", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "78", y: "0", width: "3", height: "35" }), _jsx("rect", { x: "84", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "89", y: "0", width: "4", height: "35" }), _jsx("rect", { x: "96", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "101", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "105", y: "0", width: "5", height: "35" }), _jsx("rect", { x: "113", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "118", y: "0", width: "3", height: "35" }), _jsx("rect", { x: "124", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "128", y: "0", width: "4", height: "35" }), _jsx("rect", { x: "135", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "140", y: "0", width: "5", height: "35" }), _jsx("rect", { x: "148", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "152", y: "0", width: "3", height: "35" }), _jsx("rect", { x: "158", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "163", y: "0", width: "4", height: "35" }), _jsx("rect", { x: "170", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "175", y: "0", width: "1", height: "35" }), _jsx("rect", { x: "179", y: "0", width: "5", height: "35" }), _jsx("rect", { x: "187", y: "0", width: "2", height: "35" }), _jsx("rect", { x: "192", y: "0", width: "3", height: "35" })] }) }), _jsx("div", { className: "text-[9.5px] font-mono font-semibold text-[#7C6FA0] tracking-widest uppercase", children: orderNumber }), _jsx("div", { className: "text-[10px] font-bold text-[#5B21F5] mt-1 tracking-tight", children: "Your Neighborhood Store \u00B7 MohallaShop" })] }), _jsx("div", { className: "w-full h-3 bg-white border-t border-dashed border-slate-200 flex justify-between overflow-hidden px-1", children: [...Array(18)].map((_, i) => (_jsx("div", { className: "w-2.5 h-2.5 rounded-full bg-[#FAF9FF] -mt-1.5 flex-shrink-0" }, i))) })] }) }), phase === "completed" && (_jsxs("div", { className: "w-full mt-4 space-y-3 animate-slide-up", children: [_jsxs("div", { className: `bg-white rounded-2xl p-3.5 border shadow-sm text-center flex items-center justify-between px-4 ${isPaid ? "border-emerald-200" : "border-purple-200"}`, children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: `w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${isPaid ? "bg-emerald-100 text-emerald-600" : "bg-purple-100 text-[#5B21F5]"}`, children: "\u2713" }), _jsxs("div", { className: "text-left", children: [_jsx("div", { className: `text-xs font-bold ${isPaid ? "text-emerald-800" : "text-[#1A1A2E]"}`, children: isPaid ? "Payment Successful" : "Order Placed (COD)" }), _jsx("div", { className: `text-[10.5px] font-medium ${isPaid ? "text-emerald-600" : "text-[#7C6FA0]"}`, children: isPaid ? "Order confirmed with local shop" : "Pay at doorstep on delivery" })] })] }), _jsxs("div", { className: "text-right", children: [_jsxs("div", { className: "text-sm sm:text-base font-extrabold text-[#1A1A2E]", children: ["\u20B9", totalAmount.toLocaleString("en-IN")] }), _jsx("div", { className: `text-[10px] font-bold uppercase ${isPaid ? "text-emerald-600" : "text-[#5B21F5]"}`, children: isPaid ? "Verified" : "Collect on Delivery" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("button", { type: "button", onClick: () => onViewOrder(order.id || orderNumber), className: "w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-[0.98] text-white font-bold text-sm py-3 px-4 rounded-xl shadow-lg shadow-[#5B21F5]/25 flex items-center justify-center gap-2 transition-all cursor-pointer select-none", children: [_jsx("span", { children: "\uD83D\uDCE6 View Order & Live Tracking" }), _jsx("span", { children: "\u2192" })] }), _jsx("button", { type: "button", onClick: onContinueShopping, className: "w-full bg-white hover:bg-[#F0EEFF] active:scale-[0.98] text-[#5B21F5] font-semibold text-xs py-2.5 px-4 rounded-xl border border-[#E4E0F5] transition-all cursor-pointer select-none", children: "Continue Shopping" })] })] }))] })] }));
}
