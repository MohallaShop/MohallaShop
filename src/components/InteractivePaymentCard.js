import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function InteractivePaymentCard({ cardNumber, cardHolder, cardExpiry, cardCvv, isFlipped, }) {
    // Detect card brand from first digit
    const firstDigit = cardNumber.replace(/\s/g, "").charAt(0);
    const brand = (() => {
        if (firstDigit === "4")
            return "VISA";
        if (firstDigit === "5")
            return "Mastercard";
        if (firstDigit === "6")
            return "RuPay";
        return "RuPay / Visa";
    })();
    // Format card number with bullet placeholders and stable slot identifiers
    const cleanNumber = cardNumber.replace(/\s/g, "");
    const formattedGroups = [0, 4, 8, 12].map((start, slotIndex) => {
        const chunk = cleanNumber.slice(start, start + 4);
        const value = chunk.length === 4 ? chunk : chunk.length > 0 ? chunk.padEnd(4, "•") : "••••";
        return {
            slot: `card-chunk-pos-${slotIndex}`,
            value,
        };
    });
    const displayName = cardHolder.trim() || "CARDHOLDER NAME";
    const displayExpiry = cardExpiry || "MM/YY";
    const displayCvv = cardCvv ? "•".repeat(cardCvv.length) : "•••";
    return (_jsx("div", { className: "interactivepaymentcard__container-001", style: { perspective: "1200px" }, children: _jsxs("div", { className: "interactivepaymentcard__container-002", style: {
                transformStyle: "preserve-3d",
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
            }, children: [_jsxs("div", { className: "interactivepaymentcard__positioned-layer-001", style: {
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        background: "linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 30%, #BAE6FD 65%, #C7D2FE 100%)",
                        boxShadow: "0 14px 30px -8px rgba(30, 58, 138, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.8)",
                    }, children: [_jsx("div", { className: "interactivepaymentcard__positioned-layer-002", style: {
                                background: "linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.6) 45%, rgba(255,255,255,0.1) 60%, transparent 80%)",
                            } }), _jsxs("div", { className: "interactivepaymentcard__layout-001", children: [_jsxs("div", { className: "interactivepaymentcard__layout-002", children: [_jsx("div", { className: "interactivepaymentcard__layout-003", children: _jsxs("div", { className: "interactivepaymentcard__layout-004", children: [_jsx("div", { className: "interactivepaymentcard__container-003" }), _jsx("div", { className: "interactivepaymentcard__container-003" })] }) }), _jsxs("svg", { className: "interactivepaymentcard__icon-001", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", children: [_jsx("path", { d: "M8.5 16.5a5 5 0 0 1 0-9" }), _jsx("path", { d: "M12 19a8.5 8.5 0 0 0 0-14" }), _jsx("path", { d: "M15.5 21.5a12 12 0 0 0 0-19" })] })] }), _jsxs("div", { className: "interactivepaymentcard__container-004", children: [_jsx("span", { className: "interactivepaymentcard__text-001", children: "MohallaPay" }), _jsx("span", { className: "interactivepaymentcard__text-002", children: brand })] })] }), _jsx("div", { className: "interactivepaymentcard__container-005", children: _jsx("div", { className: "interactivepaymentcard__layout-005", children: formattedGroups.map((group) => (_jsx("span", { className: "interactivepaymentcard__text-003", children: group.value }, group.slot))) }) }), _jsxs("div", { className: "interactivepaymentcard__layout-006", children: [_jsxs("div", { className: "interactivepaymentcard__container-006", children: [_jsx("span", { className: "interactivepaymentcard__text-004", children: "Cardholder Name" }), _jsx("span", { className: "interactivepaymentcard__text-005", children: displayName })] }), _jsxs("div", { className: "interactivepaymentcard__container-004", children: [_jsx("span", { className: "interactivepaymentcard__text-004", children: "Expires" }), _jsx("span", { className: "interactivepaymentcard__text-006", children: displayExpiry })] })] })] }), _jsxs("div", { className: "interactivepaymentcard__positioned-layer-003", style: {
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                        background: "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 50%, #CBD5E1 100%)",
                        boxShadow: "0 14px 30px -8px rgba(15, 23, 42, 0.2), inset 0 1px 2px rgba(255, 255, 255, 0.9)",
                    }, children: [_jsx("div", { className: "interactivepaymentcard__container-007" }), _jsxs("div", { className: "interactivepaymentcard__container-008", children: [_jsxs("div", { className: "interactivepaymentcard__layout-007", children: [_jsx("div", { className: "interactivepaymentcard__card-001", children: _jsx("span", { className: "interactivepaymentcard__text-007", children: "Authorized Signature" }) }), _jsx("div", { className: "interactivepaymentcard__card-002", children: displayCvv })] }), _jsx("div", { className: "interactivepaymentcard__container-009", children: "CVV / CVC (3 or 4 digits)" })] }), _jsx("div", { className: "interactivepaymentcard__container-010", children: "Protected with 256-bit encryption under RBI security directives. Never share your OTP or CVV with anyone." })] })] }) }));
}
