import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function PaymentProcessingModal({ isOpen, method, status, amount, shopName, errorMessage, onRetry, onCancel, }) {
    if (!isOpen || status === "idle")
        return null;
    const isFailed = status === "failed";
    const isCancelled = status === "cancelled";
    const isPending = status === "pending";
    const isBusy = status === "processing" || status === "verifying";
    const methodMeta = (() => {
        switch (method) {
            case "upi":
                return {
                    title: "Processing UPI Payment",
                    subtitle: `Waiting for authorization from UPI app for ${shopName}...`,
                    icon: "📱",
                    color: "from-purple-600 to-indigo-700",
                    tag: "UPI / PhonePe / GPay",
                };
            case "card":
                return {
                    title: "Authorizing Card Transaction",
                    subtitle: "Communicating securely with issuing bank & RBI gateway...",
                    icon: "💳",
                    color: "from-blue-600 to-indigo-700",
                    tag: "Debit / Credit Card",
                };
            case "cod":
                return {
                    title: "Confirming Cash on Delivery Order",
                    subtitle: `Booking order with ${shopName}. Cash will be collected at doorstep.`,
                    icon: "📦",
                    color: "from-emerald-600 to-teal-700",
                    tag: "Cash on Delivery",
                };
            case "wallet":
                return {
                    title: "Debiting MohallShop Wallet",
                    subtitle: "Deducting from your registered MohallShop balance...",
                    icon: "👛",
                    color: "from-amber-600 to-orange-700",
                    tag: "MohallShop Wallet",
                };
            case "netbanking":
                return {
                    title: "Authenticating Net Banking",
                    subtitle: "Establishing 256-bit encrypted banking session...",
                    icon: "🏛️",
                    color: "from-slate-700 to-slate-900",
                    tag: "Net Banking",
                };
            default:
                return {
                    title: "Processing Payment",
                    subtitle: "Verifying your order transaction...",
                    icon: "⚡",
                    color: "from-[#5B21F5] to-indigo-700",
                    tag: "Online Payment",
                };
        }
    })();
    return (_jsx("div", { className: "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in select-none", children: _jsxs("div", { className: "bg-white rounded-3xl p-6 sm:p-7 max-w-sm w-full text-center shadow-2xl border border-slate-100 animate-scale-in relative overflow-hidden", children: [_jsx("div", { className: `absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${methodMeta.color}` }), isBusy && (_jsxs("div", { className: "space-y-4 py-2", children: [_jsxs("div", { className: "relative w-20 h-20 mx-auto flex items-center justify-center", children: [_jsx("span", { className: "absolute inset-0 rounded-full bg-[#5B21F5]/15 animate-ping duration-1000" }), _jsx("span", { className: "absolute inset-2 rounded-full bg-[#5B21F5]/25 animate-pulse" }), _jsx("div", { className: "relative z-10 w-14 h-14 rounded-full bg-gradient-to-tr from-[#5B21F5] to-purple-600 text-white flex items-center justify-center text-2xl shadow-lg shadow-[#5B21F5]/30", children: methodMeta.icon })] }), _jsxs("div", { children: [_jsx("span", { className: "inline-block text-[10px] font-bold text-[#5B21F5] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1.5", children: status === "verifying" ? "Verifying Transaction" : methodMeta.tag }), _jsx("h3", { className: "text-base sm:text-lg font-black text-[#1A1A2E] leading-tight", children: methodMeta.title }), _jsx("p", { className: "text-xs text-[#7C6FA0] mt-1 px-2 leading-relaxed", children: methodMeta.subtitle })] }), _jsxs("div", { className: "bg-[#FAF9FF] p-3 rounded-2xl border border-[#E4E0F5] flex items-center justify-between px-4", children: [_jsx("span", { className: "text-xs text-[#7C6FA0] font-medium", children: "Payable Amount" }), _jsxs("span", { className: "text-base font-extrabold text-[#5B21F5]", children: ["\u20B9", amount.toLocaleString("en-IN")] })] }), _jsxs("div", { className: "text-[10px] text-slate-400 flex items-center justify-center gap-1.5 pt-1", children: [_jsx("span", { children: "\uD83D\uDD12" }), _jsx("span", { children: "256-Bit Bank-Grade Encryption \u00B7 Do Not Close" })] })] })), isFailed && (_jsxs("div", { className: "space-y-4 py-2", children: [_jsx("div", { className: "w-16 h-16 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center text-2xl shadow-sm", children: "\u2715" }), _jsxs("div", { children: [_jsx("span", { className: "inline-block text-[10px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1.5", children: "Payment Incomplete" }), _jsx("h3", { className: "text-base sm:text-lg font-black text-[#1A1A2E]", children: "Transaction Failed" }), _jsx("p", { className: "text-xs text-rose-600 mt-1 px-2 leading-relaxed font-medium", children: errorMessage || "The transaction was declined or timed out. Please try again." })] }), _jsxs("div", { className: "space-y-2 pt-2", children: [_jsxs("button", { type: "button", onClick: onRetry, className: "w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-98 text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-md transition-all cursor-pointer", children: ["Retry Payment (\u20B9", amount, ")"] }), _jsx("button", { type: "button", onClick: onCancel, className: "w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs py-2.5 px-4 rounded-xl transition-all cursor-pointer", children: "Choose Another Payment Method" })] })] })), isCancelled && (_jsxs("div", { className: "space-y-4 py-2", children: [_jsx("div", { className: "w-16 h-16 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center text-2xl shadow-sm", children: "\u26A0\uFE0F" }), _jsxs("div", { children: [_jsx("span", { className: "inline-block text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1.5", children: "Cancelled" }), _jsx("h3", { className: "text-base sm:text-lg font-black text-[#1A1A2E]", children: "Payment Cancelled" }), _jsx("p", { className: "text-xs text-[#7C6FA0] mt-1 px-2 leading-relaxed", children: "The payment session was cancelled. No money was deducted from your account." })] }), _jsx("div", { className: "pt-2", children: _jsx("button", { type: "button", onClick: onCancel, className: "w-full bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-md transition-all cursor-pointer", children: "Return to Payment Options" }) })] })), isPending && (_jsxs("div", { className: "space-y-4 py-2", children: [_jsx("div", { className: "w-16 h-16 rounded-full bg-blue-100 text-blue-600 mx-auto flex items-center justify-center text-2xl shadow-sm animate-pulse", children: "\u23F3" }), _jsxs("div", { children: [_jsx("span", { className: "inline-block text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1.5", children: "Awaiting Confirmation" }), _jsx("h3", { className: "text-base sm:text-lg font-black text-[#1A1A2E]", children: "Payment Pending" }), _jsx("p", { className: "text-xs text-[#7C6FA0] mt-1 px-2 leading-relaxed", children: "We are waiting for authorization from your bank/UPI provider. If money was debited, your order will automatically be confirmed." })] }), _jsxs("div", { className: "space-y-2 pt-2", children: [_jsx("button", { type: "button", onClick: onRetry, className: "w-full bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-md transition-all cursor-pointer", children: "Check Status Again" }), _jsx("button", { type: "button", onClick: onCancel, className: "w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs py-2.5 px-4 rounded-xl transition-all cursor-pointer", children: "Back to Payment Methods" })] })] }))] }) }));
}
