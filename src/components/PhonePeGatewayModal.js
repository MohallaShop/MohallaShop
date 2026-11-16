import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { apiCreateOrder } from "@/lib/api";
import { paymentService } from "@/lib/payment";
import { buildUpiUri } from "@/lib/upiUtils";
export default function PhonePeGatewayModal({ isOpen, onClose, amount, cartItems, user, selectedAddress, deliverySelection, onChangePaymentMethod, onSuccess, }) {
    const isMobile = typeof window !== "undefined" ? window.innerWidth < 768 : false;
    const [activeTab, setActiveTab] = useState(isMobile ? "app" : "qr");
    const [upiId, setUpiId] = useState(user?.mobile ? `${user.mobile}@ybl` : "");
    const [countdown, setCountdown] = useState(300); // 5 minutes timer
    const [processingState, setProcessingState] = useState("idle");
    const [statusMessage, setStatusMessage] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    // Countdown timer for PhonePe QR session
    useEffect(() => {
        if (!isOpen) {
            setProcessingState("idle");
            setCountdown(300);
            return;
        }
        const mobile = typeof window !== "undefined" ? window.innerWidth < 768 : false;
        if (mobile) {
            setActiveTab("app");
        }
        const timer = setInterval(() => {
            setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [isOpen]);
    if (!isOpen)
        return null;
    const minutes = Math.floor(countdown / 60);
    const seconds = countdown % 60;
    const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    const handleLaunchUpiApp = (app) => {
        const url = buildUpiUri({ amount, app });
        try {
            window.location.href = url;
        }
        catch (err) {
            console.warn("UPI launch error:", err);
        }
    };
    const handlePayNow = async () => {
        if (activeTab === "app" || isMobile) {
            handleLaunchUpiApp("phonepe");
        }
        setErrorMsg("");
        setProcessingState("authorizing");
        setStatusMessage("Opening PhonePe Secure UPI Gateway...");
        try {
            const customerName = selectedAddress.receiver_name || selectedAddress.name || user?.name || "Customer";
            const customerPhone = selectedAddress.receiver_phone || selectedAddress.phone || user?.mobile || "9826012345";
            // 1. Create payment order reference
            setStatusMessage("Creating secure session with PhonePe...");
            const paymentOrder = await paymentService.createPaymentOrder({
                amount,
                customerName,
                customerPhone,
            });
            // 2. Dispatch PhonePe payment
            setStatusMessage("Waiting for authorization on PhonePe...");
            await new Promise((r) => setTimeout(r, 1400));
            const paymentResult = await paymentService.openPaymentGateway({
                paymentOrderId: paymentOrder.paymentOrderId,
                details: {
                    amount,
                    customerName,
                    customerPhone,
                },
                method: "upi",
                upiApp: "phonepe",
            });
            // 3. Verify
            setStatusMessage("Verifying PhonePe transaction...");
            const verification = await paymentService.verifyPayment(paymentResult);
            if (!verification.verified) {
                throw new Error(verification.error || "PhonePe verification failed");
            }
            setProcessingState("success");
            setStatusMessage("Payment Approved by PhonePe! Creating your order...");
            // 4. Create Order in backend
            const primaryShop = cartItems[0]?.shop || "Mohalla Kirana";
            const delivery = deliverySelection || {
                type: "instant",
                dateType: "today",
                customDate: new Date().toISOString().split("T")[0],
                slot: "10:00 AM – 12:00 PM",
                effectiveDateLabel: "Today",
                effectiveTimeLabel: "10:00 AM – 12:00 PM",
                summaryLabel: "10–15 mins",
            };
            const itemTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
            const deliveryFee = delivery.type === "pickup" ? 0 : itemTotal >= 199 || itemTotal === 0 ? 0 : 40;
            const packagingFee = 0;
            const platformFee = itemTotal > 0 ? 6 : 0;
            const payload = {
                userId: user?.id || undefined,
                idempotencyKey: "phonepe-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9),
                shopName: primaryShop,
                shopAddress: "Main Bazaar, Civil Lines, Morena",
                shopPhone: "+91 98260 12345",
                shopImage: cartItems[0]?.img || "/categories/placeholder.svg",
                items: cartItems,
                itemsTotal: itemTotal,
                deliveryFee,
                packagingFee,
                platformFee,
                discount: 0,
                taxes: 0,
                total: amount,
                paymentMethod: "upi",
                paymentStatus: "paid",
                deliveryAddress: selectedAddress,
                deliveryOption: delivery.type,
                scheduledSlot: delivery.type === "instant" ? "" : `${delivery.effectiveDateLabel} • ${delivery.effectiveTimeLabel}`,
                estimatedDelivery: delivery.summaryLabel,
            };
            const res = await apiCreateOrder(payload);
            await new Promise((r) => setTimeout(r, 600));
            onSuccess(res.order, res.orderId, res.orderNumber);
        }
        catch (err) {
            console.error("PhonePe Gateway error:", err);
            setProcessingState("failed");
            setErrorMsg(err.message || "PhonePe payment was not authorized. Please try again.");
        }
    };
    return (_jsx("div", { className: "phonepegatewaymodal__overlay-001 animate-fade-in", children: _jsxs("div", { className: "phonepegatewaymodal__card-001 animate-scale-up", onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "phonepegatewaymodal__container-001", children: [_jsxs("div", { className: "phonepegatewaymodal__layout-001", children: [_jsxs("div", { className: "phonepegatewaymodal__layout-002", children: [_jsx("div", { className: "phonepegatewaymodal__layout-003", children: _jsxs("svg", { viewBox: "0 0 48 48", fill: "none", className: "phonepegatewaymodal__icon-001", children: [_jsx("rect", { width: "48", height: "48", rx: "12", fill: "#5F259F" }), _jsx("path", { d: "M34.8 20.8H26.2V13.5C26.2 12.7 25.5 12 24.7 12H21.3C20.5 12 19.8 12.7 19.8 13.5V20.8H15.2C14.4 20.8 13.8 21.5 13.8 22.3V25.7C13.8 26.5 14.4 27.2 15.2 27.2H19.8V34.5C19.8 35.3 20.5 36 21.3 36H24.7C25.5 36 26.2 35.3 26.2 34.5V27.2H34.8C35.6 27.2 36.2 26.5 36.2 25.7V22.3C36.2 21.5 35.6 20.8 34.8 20.8Z", fill: "white" }), _jsx("circle", { cx: "28", cy: "18", r: "3", fill: "#00C389" })] }) }), _jsxs("div", { children: [_jsxs("div", { className: "phonepegatewaymodal__layout-004", children: [_jsx("span", { className: "phonepegatewaymodal__text-001", children: "PhonePe" }), _jsx("span", { className: "phonepegatewaymodal__status-badge-001", children: "Gateway" })] }), _jsxs("div", { className: "phonepegatewaymodal__layout-005", children: [_jsx("span", { children: "100% Safe UPI Payment" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "MohallShop" })] })] })] }), _jsx("button", { type: "button", onClick: onClose, disabled: processingState === "authorizing", className: "phonepegatewaymodal__action-button-001", title: "Close PhonePe Gateway", children: "\u2715" })] }), _jsxs("div", { className: "phonepegatewaymodal__layout-006", children: [_jsx("span", { className: "phonepegatewaymodal__text-002", children: "Amount to Pay" }), _jsxs("span", { className: "phonepegatewaymodal__text-003", children: ["\u20B9", amount] })] })] }), _jsxs("div", { className: "phonepegatewaymodal__container-002", children: [processingState === "authorizing" && (_jsxs("div", { className: "phonepegatewaymodal__container-003 animate-fade-in", children: [_jsx("div", { className: "phonepegatewaymodal__layout-007", children: _jsxs("svg", { className: "phonepegatewaymodal__icon-002", viewBox: "0 0 24 24", fill: "none", children: [_jsx("circle", { className: "phonepegatewaymodal__circle-001", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "phonepegatewaymodal__path-001", fill: "currentColor", d: "M4 12a8 8 0 018-8v8H4z" })] }) }), _jsx("h3", { className: "phonepegatewaymodal__heading-001", children: statusMessage }), _jsx("p", { className: "phonepegatewaymodal__copy-001", children: "Please do not close or refresh this window while we verify your transaction with PhonePe." })] })), processingState === "success" && (_jsxs("div", { className: "phonepegatewaymodal__container-003 animate-fade-in", children: [_jsx("div", { className: "phonepegatewaymodal__pill-001", children: "\u2713" }), _jsx("h3", { className: "phonepegatewaymodal__heading-002", children: "Payment Authorized!" }), _jsx("p", { className: "phonepegatewaymodal__copy-002", children: statusMessage })] })), processingState !== "authorizing" && processingState !== "success" && (_jsxs(_Fragment, { children: [errorMsg && (_jsxs("div", { className: "phonepegatewaymodal__layout-008", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: errorMsg })] })), _jsxs("div", { className: "phonepegatewaymodal__grid-001", children: [_jsx("button", { type: "button", onClick: () => setActiveTab("app"), className: `phonepegatewaymodal__action-button-002 ${activeTab === "app" ? "phonepegatewaymodal__action-button-003" : "phonepegatewaymodal__action-button-004"}`, children: isMobile ? "⚡ UPI Apps" : "PhonePe App" }), _jsx("button", { type: "button", onClick: () => setActiveTab("qr"), className: `phonepegatewaymodal__action-button-002 ${activeTab === "qr" ? "phonepegatewaymodal__action-button-003" : "phonepegatewaymodal__action-button-004"}`, children: isMobile ? "Scan QR" : "Scan QR" }), _jsx("button", { type: "button", onClick: () => setActiveTab("upi_id"), className: `phonepegatewaymodal__action-button-002 ${activeTab === "upi_id" ? "phonepegatewaymodal__action-button-003" : "phonepegatewaymodal__action-button-004"}`, children: "UPI ID" })] }), activeTab === "qr" && (_jsxs("div", { className: "phonepegatewaymodal__container-004", children: [_jsxs("div", { className: "phonepegatewaymodal__container-005", children: [_jsx("div", { className: "phonepegatewaymodal__layout-009", children: _jsx("img", { src: "/phonepe-qr.png", alt: "PhonePe Accepted Here QR Code", className: "phonepegatewaymodal__image-001" }) }), _jsx("div", { className: "phonepegatewaymodal__container-006", children: "Scan with PhonePe, GPay, Paytm or any UPI App" }), _jsx("div", { className: "phonepegatewaymodal__container-007", children: "BHANU PRATAP JONWAR" })] }), _jsxs("div", { className: "phonepegatewaymodal__container-008", children: [_jsxs("div", { className: "phonepegatewaymodal__layout-010", children: [_jsx("div", { className: "phonepegatewaymodal__container-009" }), _jsx("span", { className: "phonepegatewaymodal__text-004", children: "Tap to Pay via App" }), _jsx("div", { className: "phonepegatewaymodal__container-009" })] }), _jsxs("div", { className: "phonepegatewaymodal__grid-002", children: [_jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("phonepe"), className: "phonepegatewaymodal__action-button-005", title: "Open PhonePe with payment pre-filled", children: [_jsx("div", { className: "phonepegatewaymodal__pill-002", children: "\u092A\u0947" }), _jsx("span", { className: "phonepegatewaymodal__text-005", children: "PhonePe" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("gpay"), className: "phonepegatewaymodal__action-button-006", title: "Open Google Pay with payment pre-filled", children: [_jsxs("div", { className: "phonepegatewaymodal__card-002", children: [_jsx("span", { className: "phonepegatewaymodal__text-006", children: "G" }), _jsx("span", { className: "phonepegatewaymodal__text-007", children: "P" })] }), _jsx("span", { className: "phonepegatewaymodal__text-005", children: "GPay" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("paytm"), className: "phonepegatewaymodal__action-button-007", title: "Open Paytm with payment pre-filled", children: [_jsx("div", { className: "phonepegatewaymodal__pill-003", children: "Paytm" }), _jsx("span", { className: "phonepegatewaymodal__text-005", children: "Paytm" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("any"), className: "phonepegatewaymodal__primary-button-001", title: "Open Any UPI App", children: [_jsx("div", { className: "phonepegatewaymodal__pill-004", children: "\u26A1" }), _jsx("span", { className: "phonepegatewaymodal__text-005", children: "Any UPI" })] })] })] }), _jsxs("div", { className: "phonepegatewaymodal__layout-011", children: [_jsx("span", { children: "Session expires in:" }), _jsxs("span", { className: "phonepegatewaymodal__text-008", children: ["\u23F1 ", formattedTime] })] })] })), activeTab === "app" && (_jsxs("div", { className: "phonepegatewaymodal__container-010", children: [_jsxs("div", { className: "phonepegatewaymodal__container-011", children: [_jsx("div", { className: "phonepegatewaymodal__layout-012", children: "\u092A\u0947" }), _jsx("h4", { className: "phonepegatewaymodal__heading-003", children: "Tap App to Pay Instantly" }), _jsxs("p", { className: "phonepegatewaymodal__copy-003", children: ["Select your installed UPI app to pay \u20B9", amount, " directly on this phone"] })] }), _jsxs("div", { className: "phonepegatewaymodal__grid-002", children: [_jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("phonepe"), className: "phonepegatewaymodal__action-button-008", title: "Open PhonePe app", children: [_jsx("div", { className: "phonepegatewaymodal__pill-005", children: "\u092A\u0947" }), _jsx("span", { className: "phonepegatewaymodal__text-005", children: "PhonePe" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("gpay"), className: "phonepegatewaymodal__action-button-006", title: "Open Google Pay", children: [_jsxs("div", { className: "phonepegatewaymodal__card-002", children: [_jsx("span", { className: "phonepegatewaymodal__text-006", children: "G" }), _jsx("span", { className: "phonepegatewaymodal__text-007", children: "P" })] }), _jsx("span", { className: "phonepegatewaymodal__text-005", children: "GPay" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("paytm"), className: "phonepegatewaymodal__action-button-007", title: "Open Paytm", children: [_jsx("div", { className: "phonepegatewaymodal__pill-003", children: "Paytm" }), _jsx("span", { className: "phonepegatewaymodal__text-005", children: "Paytm" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("any"), className: "phonepegatewaymodal__primary-button-001", title: "Open Any UPI App", children: [_jsx("div", { className: "phonepegatewaymodal__pill-004", children: "\u26A1" }), _jsx("span", { className: "phonepegatewaymodal__text-005", children: "Any UPI" })] })] }), _jsxs("div", { className: "phonepegatewaymodal__layout-013", children: [_jsx("span", { children: "Session valid for:" }), _jsxs("span", { className: "phonepegatewaymodal__text-008", children: ["\u23F1 ", formattedTime] })] })] })), activeTab === "upi_id" && (_jsx("div", { className: "phonepegatewaymodal__container-012", children: _jsxs("div", { children: [_jsx("label", { className: "phonepegatewaymodal__field-label-001", children: "Enter PhonePe / Bank UPI ID" }), _jsxs("div", { className: "phonepegatewaymodal__container-013", children: [_jsx("input", { type: "text", value: upiId, onChange: (e) => setUpiId(e.target.value), placeholder: "e.g. mobile@ybl, username@ibl", className: "phonepegatewaymodal__form-field-001" }), _jsx("span", { className: "phonepegatewaymodal__text-009", children: "PhonePe" })] }), _jsx("p", { className: "phonepegatewaymodal__copy-004", children: "A payment request will be sent to your PhonePe mobile app." })] }) })), _jsxs("button", { type: "button", onClick: handlePayNow, className: "phonepegatewaymodal__primary-button-002", children: [_jsxs("span", { children: ["Pay \u20B9", amount, " via PhonePe"] }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "phonepegatewaymodal__icon-003", children: _jsx("path", { d: "M5 12h14M12 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) })] }), _jsx("div", { className: "phonepegatewaymodal__container-014", children: _jsxs("button", { type: "button", onClick: () => {
                                            onClose();
                                            onChangePaymentMethod();
                                        }, className: "phonepegatewaymodal__action-button-009", children: [_jsx("span", { children: "Pay via Cash on Delivery, Card, or Net Banking instead" }), _jsx("span", { children: "\u2192" })] }) }), _jsxs("div", { className: "phonepegatewaymodal__layout-014", children: [_jsx("span", { children: "\uD83D\uDD12 256-bit Encrypted" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "NPCI / RBI Authorized" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "PhonePe PG" })] })] }))] })] }) }));
}
