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
    return (_jsx("div", { className: "paymentprocessingmodal__overlay-001 animate-fade-in", children: _jsxs("div", { className: "paymentprocessingmodal__card-001 animate-scale-in", children: [_jsx("div", { className: `paymentprocessingmodal__container-001 ${methodMeta.color}` }), isBusy && (_jsxs("div", { className: "paymentprocessingmodal__container-002", children: [_jsxs("div", { className: "paymentprocessingmodal__layout-001", children: [_jsx("span", { className: "paymentprocessingmodal__status-badge-001" }), _jsx("span", { className: "paymentprocessingmodal__status-badge-002" }), _jsx("div", { className: "paymentprocessingmodal__pill-001", children: methodMeta.icon })] }), _jsxs("div", { children: [_jsx("span", { className: "paymentprocessingmodal__status-badge-003", children: status === "verifying" ? "Verifying Transaction" : methodMeta.tag }), _jsx("h3", { className: "paymentprocessingmodal__heading-001", children: methodMeta.title }), _jsx("p", { className: "paymentprocessingmodal__copy-001", children: methodMeta.subtitle })] }), _jsxs("div", { className: "paymentprocessingmodal__layout-002", children: [_jsx("span", { className: "paymentprocessingmodal__text-001", children: "Payable Amount" }), _jsxs("span", { className: "paymentprocessingmodal__text-002", children: ["\u20B9", amount.toLocaleString("en-IN")] })] }), _jsxs("div", { className: "paymentprocessingmodal__layout-003", children: [_jsx("span", { children: "\uD83D\uDD12" }), _jsx("span", { children: "256-Bit Bank-Grade Encryption \u00B7 Do Not Close" })] })] })), isFailed && (_jsxs("div", { className: "paymentprocessingmodal__container-002", children: [_jsx("div", { className: "paymentprocessingmodal__pill-002", children: "\u2715" }), _jsxs("div", { children: [_jsx("span", { className: "paymentprocessingmodal__status-badge-004", children: "Payment Incomplete" }), _jsx("h3", { className: "paymentprocessingmodal__heading-002", children: "Transaction Failed" }), _jsx("p", { className: "paymentprocessingmodal__copy-002", children: errorMessage || "The transaction was declined or timed out. Please try again." })] }), _jsxs("div", { className: "paymentprocessingmodal__container-003", children: [_jsxs("button", { type: "button", onClick: onRetry, className: "paymentprocessingmodal__action-button-001", children: ["Retry Payment (\u20B9", amount, ")"] }), _jsx("button", { type: "button", onClick: onCancel, className: "paymentprocessingmodal__action-button-002", children: "Choose Another Payment Method" })] })] })), isCancelled && (_jsxs("div", { className: "paymentprocessingmodal__container-002", children: [_jsx("div", { className: "paymentprocessingmodal__pill-003", children: "\u26A0\uFE0F" }), _jsxs("div", { children: [_jsx("span", { className: "paymentprocessingmodal__status-badge-005", children: "Cancelled" }), _jsx("h3", { className: "paymentprocessingmodal__heading-002", children: "Payment Cancelled" }), _jsx("p", { className: "paymentprocessingmodal__copy-001", children: "The payment session was cancelled. No money was deducted from your account." })] }), _jsx("div", { className: "paymentprocessingmodal__container-004", children: _jsx("button", { type: "button", onClick: onCancel, className: "paymentprocessingmodal__action-button-003", children: "Return to Payment Options" }) })] })), isPending && (_jsxs("div", { className: "paymentprocessingmodal__container-002", children: [_jsx("div", { className: "paymentprocessingmodal__pill-004", children: "\u23F3" }), _jsxs("div", { children: [_jsx("span", { className: "paymentprocessingmodal__status-badge-006", children: "Awaiting Confirmation" }), _jsx("h3", { className: "paymentprocessingmodal__heading-002", children: "Payment Pending" }), _jsx("p", { className: "paymentprocessingmodal__copy-001", children: "We are waiting for authorization from your bank/UPI provider. If money was debited, your order will automatically be confirmed." })] }), _jsxs("div", { className: "paymentprocessingmodal__container-003", children: [_jsx("button", { type: "button", onClick: onRetry, className: "paymentprocessingmodal__action-button-003", children: "Check Status Again" }), _jsx("button", { type: "button", onClick: onCancel, className: "paymentprocessingmodal__action-button-002", children: "Back to Payment Methods" })] })] }))] }) }));
}
