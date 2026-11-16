import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useRef } from "react";
import { apiCreateOrder, apiPayOrderOnline } from "@/lib/api";
import { paymentService } from "@/lib/payment";
import PaymentConfirmation from "./PaymentConfirmation";
import InteractivePaymentCard from "./InteractivePaymentCard";
import PaymentProcessingModal from "./PaymentProcessingModal";
import { getWalletData, addWalletFunds } from "@/lib/wallet";
import { calculateCouponDiscount } from "./CouponSection";
import { buildUpiUri, buildUpiQrCodeUrl, MERCHANT_UPI_CONFIG, isMobileDevice } from "@/lib/upiUtils";
export default function PaymentPage({ cartItems, user, selectedAddress, deliverySelection, selectedPaymentMethod = "cod", onSelectPaymentMethod, onBackToCheckout, onPaymentSuccess, onContinueShopping, appliedCoupon, walletTopUpAmount, onWalletTopUpSuccess, onBackToWallet, existingOrder, }) {
    const isExistingOrderPay = Boolean(existingOrder && existingOrder.total > 0);
    const isWalletTopUp = Boolean(walletTopUpAmount && walletTopUpAmount > 0);
    const [openSection, setOpenSection] = useState(isWalletTopUp || isExistingOrderPay ? "upi" : "cod");
    const [method, setMethod] = useState(isWalletTopUp || isExistingOrderPay ? "upi" : selectedPaymentMethod);
    const [walletTopUpConfirmed, setWalletTopUpConfirmed] = useState(false);
    const [walletConfirmedAmount, setWalletConfirmedAmount] = useState(0);
    const [upiSubOption, setUpiSubOption] = useState("phonepe");
    const [upiId, setUpiId] = useState("");
    const [isPaymentDetailsOpen, setIsPaymentDetailsOpen] = useState(false);
    const [isQrRevealed, setIsQrRevealed] = useState(false);
    // Card form state & 3D flip animation
    const [cardNumber, setCardNumber] = useState("");
    const [cardHolder, setCardHolder] = useState(user?.name || selectedAddress?.receiver_name || selectedAddress?.name || "Customer Name");
    const [cardExpiry, setCardExpiry] = useState("");
    const [cardCvv, setCardCvv] = useState("");
    const [isCardFlipped, setIsCardFlipped] = useState(false);
    // Net banking state
    const [selectedBank, setSelectedBank] = useState("SBI");
    // Status & Processing State
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [processingStatus, setProcessingStatus] = useState("idle");
    const [processingError, setProcessingError] = useState("");
    const [confirmedOrder, setConfirmedOrder] = useState(null);
    const [confirmedOrderId, setConfirmedOrderId] = useState("");
    const [confirmedOrderNumber, setConfirmedOrderNumber] = useState("");
    const orderCreatedRef = useRef(false);
    const [idempotencyKey] = useState(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
    const delivery = deliverySelection ||
        {
            type: "instant",
            effectiveDateLabel: "Today",
            effectiveTimeLabel: "10:00 AM – 12:00 PM",
            summaryLabel: "10–15 mins",
        };
    // Financial Calculations
    const subtotal = isWalletTopUp
        ? Number(walletTopUpAmount) || 0
        : existingOrder
            ? existingOrder.total
            : cartItems.reduce((sum, item) => sum + Math.max(0, Number(item.price) || 0) * Math.max(1, Number(item.qty) || 1), 0);
    const rawDeliveryFee = isWalletTopUp || existingOrder ? 0 : (delivery.type === "pickup" || subtotal >= 199 || !subtotal ? 0 : 40);
    const isFreeDeliveryCoupon = !isWalletTopUp && !existingOrder && appliedCoupon?.discountType === "free_delivery";
    const deliveryFee = isFreeDeliveryCoupon ? 0 : rawDeliveryFee;
    const packagingFee = 0; // Excluded per requirements
    const platformFee = isWalletTopUp || existingOrder ? 0 : (subtotal > 0 ? 6 : 0);
    const couponDiscount = !isWalletTopUp && !existingOrder && appliedCoupon
        ? calculateCouponDiscount(appliedCoupon, subtotal, rawDeliveryFee)
        : 0;
    // Gift Card / Voucher state
    const [isGiftCardOpen, setIsGiftCardOpen] = useState(false);
    const [giftCardCode, setGiftCardCode] = useState("");
    const [giftCardApplied, setGiftCardApplied] = useState(false);
    const [giftCardDiscount, setGiftCardDiscount] = useState(0);
    const [giftCardMsg, setGiftCardMsg] = useState("");
    const handleApplyGiftCard = () => {
        const code = giftCardCode.trim().toUpperCase();
        if (!code) {
            setGiftCardMsg("Please enter a valid gift card or voucher code.");
            return;
        }
        if (code.includes("GIFT") || code.includes("MOHALLA") || code.length >= 4) {
            setGiftCardApplied(true);
            setGiftCardDiscount(50);
            setGiftCardMsg("🎉 ₹50 Gift Voucher applied successfully!");
        }
        else {
            setGiftCardMsg("Invalid or expired gift voucher code.");
        }
    };
    const total = isWalletTopUp
        ? Number(walletTopUpAmount) || 0
        : existingOrder
            ? existingOrder.total
            : Math.max(0, subtotal +
                deliveryFee +
                packagingFee +
                platformFee -
                (isFreeDeliveryCoupon ? 0 : couponDiscount) -
                giftCardDiscount);
    const totalItemCount = isWalletTopUp || existingOrder ? 1 : cartItems.reduce((acc, i) => acc + Math.max(1, Number(i.qty) || 1), 0);
    const walletData = getWalletData(user?.id);
    const walletBalance = walletData.balance;
    const toggleSection = (section, paymentMethod) => {
        setOpenSection((prev) => (prev === section ? null : section));
        setMethod(paymentMethod);
        onSelectPaymentMethod?.(paymentMethod);
        if (paymentMethod !== "cod" && paymentMethod !== "upi") {
            if (isWalletTopUp) {
                setError("Note: Card and Net Banking are in preview mode. Please select UPI / QR to add money to your wallet.");
            }
            else {
                setError("Note: Card and Net Banking payment methods are in preview mode pending Razorpay integration. Please select Cash on Delivery (COD) or PhonePe UPI QR to complete your order.");
            }
        }
        else {
            setError("");
        }
    };
    const [copiedUpi, setCopiedUpi] = useState(false);
    const isMobile = typeof window !== "undefined" ? isMobileDevice() : false;
    const handleCopyUpi = () => {
        try {
            if (typeof navigator !== "undefined" && navigator.clipboard) {
                navigator.clipboard.writeText(MERCHANT_UPI_CONFIG.vpa);
            }
            setCopiedUpi(true);
            setTimeout(() => setCopiedUpi(false), 2200);
        }
        catch {
            // Fallback
        }
    };
    const handleLaunchUpiApp = (app) => {
        setUpiSubOption(app);
        setError("");
        const upiUri = buildUpiUri({ amount: total, app });
        const mobile = isMobileDevice();
        if (mobile) {
            try {
                window.location.href = upiUri;
            }
            catch (e) {
                console.warn("Could not launch deep link:", e);
            }
        }
        else {
            // Desktop: auto-reveal QR code when app selected
            setIsQrRevealed(true);
        }
    };
    const handlePay = async () => {
        if (orderCreatedRef.current || loading)
            return;
        setError("");
        if (!isWalletTopUp && !cartItems.length) {
            setError("Your cart is empty. Please add items before proceeding.");
            return;
        }
        if (isWalletTopUp && method === "cod") {
            setError("Cash on Delivery is not available for wallet top-up. Please pay via UPI, Card, or Net Banking.");
            setMethod("upi");
            setOpenSection("upi");
            return;
        }
        if (!isWalletTopUp && method !== "cod" && method !== "upi") {
            setError("Card and Net Banking payment methods are in preview mode. Please select Cash on Delivery (COD) or PhonePe UPI QR to complete your order.");
            setMethod("cod");
            setOpenSection("cod");
            return;
        }
        setLoading(true);
        if (method !== "cod") {
            setProcessingStatus("processing");
        }
        setProcessingError("");
        try {
            const customerName = user?.name || selectedAddress?.receiver_name || selectedAddress?.name || "Customer";
            const customerPhone = user?.mobile || selectedAddress?.receiver_phone || selectedAddress?.phone || "9999999999";
            // 1. Create Payment Order Session
            const session = await paymentService.createPaymentOrder({
                amount: total,
                customerName,
                customerPhone,
            });
            // 2. Transition processing modal to verifying state (online only)
            if (method !== "cod") {
                setProcessingStatus("verifying");
            }
            // 3. Open Payment Gateway / Dispatch
            const result = await paymentService.openPaymentGateway({
                paymentOrderId: session.paymentOrderId,
                details: { amount: total, customerName, customerPhone },
                method,
                upiApp: method === "upi" ? upiSubOption : undefined,
            });
            if (!result.success) {
                throw new Error(result.message || "Payment authorization was not successful.");
            }
            // 4. Trusted Backend Payment Verification
            const verification = await paymentService.verifyPayment(result);
            if (!verification.verified) {
                throw new Error(verification.error || "Payment verification failed.");
            }
            // 4b. Wallet Top-Up Handling
            if (isWalletTopUp) {
                const topUpAmt = Number(walletTopUpAmount) || total;
                addWalletFunds(user?.id, topUpAmt, method.toUpperCase());
                setProcessingStatus("idle");
                setWalletConfirmedAmount(topUpAmt);
                setWalletTopUpConfirmed(true);
                if (onWalletTopUpSuccess) {
                    onWalletTopUpSuccess(topUpAmt, method.toUpperCase());
                }
                return;
            }
            // 4c. Existing Order Online Payment Handling (Directly pays order without creating duplicate)
            if (existingOrder) {
                orderCreatedRef.current = true;
                setProcessingStatus("idle");
                await apiPayOrderOnline(existingOrder.id, {
                    paymentMethod: method === "upi" ? (upiSubOption === "qr" ? "upi_qr" : `upi_${upiSubOption}`) : method,
                    amount: total,
                });
                const updatedRecord = {
                    id: Number(existingOrder.id),
                    orderNumber: existingOrder.orderNumber,
                    total,
                    status: "confirmed",
                    paymentStatus: "paid",
                    paymentMethod: method === "upi" ? "UPI" : method.toUpperCase(),
                    shopName: existingOrder.shopName || "Merchant Store",
                    items: [],
                };
                setConfirmedOrder(updatedRecord);
                setConfirmedOrderId(existingOrder.id);
                setConfirmedOrderNumber(existingOrder.orderNumber);
                onPaymentSuccess(updatedRecord, Number(existingOrder.id), existingOrder.orderNumber);
                return;
            }
            // 5. Create actual Order record in database (Packaging fee: 0)
            const response = await apiCreateOrder({
                userId: user?.id,
                idempotencyKey,
                shopName: cartItems[0]?.shop || "Mohalla Kirana",
                shopAddress: "Main Market, Civil Lines, Morena",
                shopPhone: "+91 98260 12345",
                shopImage: cartItems[0]?.img || "/categories/placeholder.svg",
                items: cartItems,
                itemsTotal: subtotal,
                deliveryFee,
                packagingFee: 0,
                platformFee,
                discount: 0,
                taxes: 0,
                total,
                paymentMethod: method === "upi" ? "upi" : "cod",
                paymentStatus: method === "upi" ? "completed" : "pending",
                deliveryAddress: selectedAddress,
                deliveryOption: delivery.type,
                scheduledSlot: delivery.type === "instant"
                    ? ""
                    : `${delivery.effectiveDateLabel} • ${delivery.effectiveTimeLabel}`,
                estimatedDelivery: delivery.summaryLabel,
            });
            // Mark order as created to guarantee idempotency
            orderCreatedRef.current = true;
            setProcessingStatus("idle");
            setConfirmedOrder(response.order);
            setConfirmedOrderId(response.orderId);
            setConfirmedOrderNumber(response.orderNumber);
        }
        catch (err) {
            orderCreatedRef.current = false;
            const isCancel = err?.message?.toLowerCase()?.includes("cancel");
            setProcessingStatus(isCancel ? "cancelled" : "failed");
            setProcessingError(err?.message || "Payment could not be completed. Please try again.");
            setError(err?.message || "Payment could not be completed. Please try again.");
        }
        finally {
            setLoading(false);
        }
    };
    // Render wallet top-up confirmation if recharge succeeded
    if (walletTopUpConfirmed) {
        const currentWallet = getWalletData(user?.id);
        return (_jsxs("div", { className: "paymentpage__container-001 animate-fade-in", children: [_jsx("div", { className: "paymentpage__pill-001", children: "\u2713" }), _jsxs("div", { children: [_jsx("span", { className: "paymentpage__status-badge-001", children: "Wallet Recharged Successfully" }), _jsxs("h1", { className: "paymentpage__heading-001", children: ["\u20B9", walletConfirmedAmount.toFixed(2), " Added!"] }), _jsx("p", { className: "paymentpage__copy-001", children: "Funds have been instantly credited to your MohallShop Wallet." })] }), _jsxs("div", { className: "paymentpage__container-002", children: [_jsxs("div", { className: "paymentpage__layout-001", children: [_jsx("span", { children: "Transaction Type" }), _jsx("span", { className: "paymentpage__text-001", children: "Wallet Top-Up" })] }), _jsxs("div", { className: "paymentpage__layout-001", children: [_jsx("span", { children: "Payment Mode" }), _jsx("span", { className: "paymentpage__text-001", children: method.toUpperCase() })] }), _jsxs("div", { className: "paymentpage__layout-002", children: [_jsx("span", { children: "Current Wallet Balance" }), _jsxs("span", { className: "paymentpage__text-002", children: ["\u20B9", currentWallet.balance.toFixed(2)] })] })] }), _jsxs("div", { className: "paymentpage__container-003", children: [_jsx("button", { type: "button", onClick: () => {
                                if (onBackToWallet)
                                    onBackToWallet();
                                else
                                    onBackToCheckout();
                            }, className: "paymentpage__action-button-001", children: "Go to MohallShop Wallet" }), _jsx("button", { type: "button", onClick: () => {
                                if (onContinueShopping)
                                    onContinueShopping();
                                else if (onBackToWallet)
                                    onBackToWallet();
                                else
                                    onBackToCheckout();
                            }, className: "paymentpage__action-button-002", children: "Continue Shopping" })] })] }));
    }
    // Render animated thermal receipt payment confirmation if order is successfully verified and created
    if (confirmedOrder) {
        return (_jsx(PaymentConfirmation, { order: confirmedOrder, onViewOrder: () => {
                onPaymentSuccess(confirmedOrder, Number(confirmedOrderId) || confirmedOrder.id, confirmedOrderNumber || confirmedOrder.order_number);
            }, onContinueShopping: () => {
                if (onContinueShopping) {
                    onContinueShopping();
                }
                else {
                    onPaymentSuccess(confirmedOrder, Number(confirmedOrderId) || confirmedOrder.id, confirmedOrderNumber || confirmedOrder.order_number);
                }
            } }));
    }
    const shopName = cartItems[0]?.shop || "Daily Needs Store";
    const deliveryAreaText = selectedAddress?.area ||
        selectedAddress?.street ||
        selectedAddress?.city ||
        "Civil Lines, Morena";
    return (_jsxs("div", { className: "paymentpage__container-004", children: [_jsx(PaymentProcessingModal, { isOpen: processingStatus !== "idle" && method !== "cod", method: method, status: processingStatus, amount: total, shopName: shopName, errorMessage: processingError, onRetry: () => {
                    setProcessingStatus("idle");
                    handlePay();
                }, onCancel: () => {
                    setProcessingStatus("idle");
                } }), _jsxs("div", { className: "paymentpage__container-005", children: [_jsxs("div", { className: "paymentpage__layout-003", children: [_jsx("span", { className: "paymentpage__status-badge-002", children: isWalletTopUp ? "WALLET RECHARGE" : "STEP 3 OF 3" }), _jsx("span", { className: "paymentpage__text-003", children: isWalletTopUp ? "Recharge & Payment" : "Checkout & Payment" })] }), _jsxs("div", { className: "paymentpage__pill-002", children: [_jsx("span", { className: "paymentpage__status-badge-003" }), _jsx("span", { children: "100% Safe & Secure Checkout" })] })] }), _jsxs("div", { className: "paymentpage__card-001", children: [_jsxs("button", { type: "button", onClick: () => setIsPaymentDetailsOpen((prev) => !prev), className: "paymentpage__action-button-003", "aria-expanded": isPaymentDetailsOpen, children: [_jsxs("div", { children: [_jsx("span", { className: "paymentpage__text-004", children: isWalletTopUp ? "WALLET RECHARGE" : "STEP 3 OF 3" }), _jsx("h2", { className: "paymentpage__heading-002", children: isWalletTopUp ? "Wallet Payment" : "Payment" })] }), _jsxs("div", { className: "paymentpage__layout-004", children: [_jsxs("span", { className: "paymentpage__text-005", children: ["\u20B9", total.toLocaleString("en-IN")] }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: `paymentpage__icon-001 ${isPaymentDetailsOpen ? "paymentpage__icon-002" : ""}`, children: _jsx("path", { d: "M19 9l-7 7-7-7", strokeLinecap: "round", strokeLinejoin: "round" }) })] })] }), isPaymentDetailsOpen && (_jsxs("div", { className: "paymentpage__container-006 animate-fade-in", children: [_jsxs("div", { className: "paymentpage__layout-005", children: [_jsx("span", { children: isWalletTopUp ? "Wallet Top-up Amount" : `Items Subtotal (${totalItemCount} ${totalItemCount === 1 ? "item" : "items"})` }), _jsxs("span", { className: "paymentpage__text-006", children: ["\u20B9", subtotal.toLocaleString("en-IN")] })] }), !isWalletTopUp && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "paymentpage__layout-005", children: [_jsx("span", { children: "Delivery Partner Fee" }), _jsx("span", { className: `paymentpage__text-007 ${deliveryFee === 0 ? "paymentpage__text-008" : "paymentpage__text-009"}`, children: deliveryFee === 0 ? "₹0 (Free)" : `₹${deliveryFee}` })] }), _jsxs("div", { className: "paymentpage__layout-005", children: [_jsx("span", { children: "Handling / Platform Fee" }), _jsxs("span", { className: "paymentpage__text-006", children: ["\u20B9", platformFee] })] })] })), _jsxs("div", { className: "paymentpage__layout-005", children: [_jsx("span", { children: "GST & Convenience Fee" }), _jsx("span", { className: "paymentpage__text-010", children: "FREE" })] }), _jsxs("div", { className: "paymentpage__layout-006", children: [_jsx("span", { className: "paymentpage__text-009", children: "Total Amount Payable" }), _jsxs("span", { className: "paymentpage__text-011", children: ["\u20B9", total.toLocaleString("en-IN")] })] })] }))] }), _jsx("main", { className: "paymentpage__card-002", children: _jsxs("div", { className: "paymentpage__grid-001", children: [_jsxs("div", { className: "paymentpage__container-007", children: [_jsx("div", { className: "paymentpage__pill-003" }), _jsx("div", { className: "paymentpage__pill-004" }), _jsxs("div", { className: "paymentpage__layout-007", children: [_jsxs("div", { className: "paymentpage__layout-008", children: [method === "card" && (_jsxs("div", { className: "paymentpage__container-008", children: [_jsx(InteractivePaymentCard, { cardNumber: cardNumber, cardHolder: cardHolder, cardExpiry: cardExpiry, cardCvv: cardCvv, isFlipped: isCardFlipped }), _jsx("div", { className: "paymentpage__container-009", children: _jsx("span", { className: "paymentpage__status-badge-004", children: isCardFlipped ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "paymentpage__text-012", children: "\uD83D\uDD04" }), _jsx("span", { children: "Security Panel (CVV) active" })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "\uD83D\uDCA1" }), _jsx("span", { children: "Focus CVV in card form to flip in 3D" })] })) }) })] })), method === "cod" && (_jsxs("div", { className: "paymentpage__container-010", children: [_jsx("div", { className: "paymentpage__layout-009", children: "\uD83D\uDEF5" }), _jsxs("div", { children: [_jsx("h3", { className: "paymentpage__heading-003", children: "Pay at Your Doorstep" }), _jsx("p", { className: "paymentpage__copy-002", children: "Inspect items upon arrival. Pay with cash or scan the delivery partner's UPI QR code directly at your door." })] }), _jsxs("div", { className: "paymentpage__pill-005", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: "Zero Advance Payment Required" })] })] })), method === "upi" && (_jsxs("div", { className: "paymentpage__container-011 animate-fade-in", children: [_jsxs("div", { className: "paymentpage__layout-010", children: [_jsx("img", { src: buildUpiQrCodeUrl(total), alt: "PhonePe UPI QR", onError: (e) => {
                                                                        e.currentTarget.src = "/phonepe-qr.png";
                                                                    }, className: `paymentpage__image-001 ${isQrRevealed ? "paymentpage__image-002" : "paymentpage__image-003"}` }), !isQrRevealed && (_jsxs("div", { onClick: () => setIsQrRevealed(true), className: "paymentpage__positioned-layer-001", children: [_jsxs("button", { type: "button", onClick: (e) => {
                                                                                e.stopPropagation();
                                                                                setIsQrRevealed(true);
                                                                            }, className: "paymentpage__action-button-004", children: [_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "paymentpage__icon-003", children: [_jsx("path", { d: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" }), _jsx("circle", { cx: "12", cy: "12", r: "3" })] }), _jsx("span", { children: "Show QR Code" })] }), _jsx("span", { className: "paymentpage__text-013", children: "Tap to scan with any UPI app" })] }))] }), _jsx("div", { className: "paymentpage__layout-011", children: _jsxs("span", { className: "paymentpage__status-badge-005", children: [_jsx("span", { children: "\uD83C\uDFAF Amount:" }), _jsxs("span", { children: ["\u20B9", total.toLocaleString("en-IN")] })] }) }), _jsxs("div", { className: "paymentpage__container-012", children: [_jsxs("div", { className: "paymentpage__layout-012", children: [_jsx("span", { className: "paymentpage__text-014", children: "\u2713 Verified Merchant:" }), _jsx("span", { className: "paymentpage__text-015", children: MERCHANT_UPI_CONFIG.name })] }), _jsxs("div", { className: "paymentpage__layout-013", children: [_jsx("span", { className: "paymentpage__text-016", children: MERCHANT_UPI_CONFIG.vpa }), _jsx("button", { type: "button", onClick: handleCopyUpi, className: "paymentpage__action-button-005", title: "Copy UPI ID", children: copiedUpi ? "Copied!" : "Copy" })] })] }), _jsxs("div", { className: "paymentpage__layout-014", children: [_jsx("span", { className: "paymentpage__text-017", children: "PhonePe" }), _jsx("span", { className: "paymentpage__text-018", children: "GPay" }), _jsx("span", { className: "paymentpage__text-019", children: "Paytm" }), _jsx("span", { className: "paymentpage__text-020", children: "BHIM UPI" })] })] })), method === "netbanking" && (_jsxs("div", { className: "paymentpage__container-010", children: [_jsx("div", { className: "paymentpage__layout-015", children: "\uD83C\uDFE6" }), _jsxs("div", { children: [_jsxs("h3", { className: "paymentpage__heading-003", children: [selectedBank, " Net Banking"] }), _jsx("p", { className: "paymentpage__copy-002", children: "Direct bank transfer with 256-bit SSL high security gateway." })] }), _jsxs("div", { className: "paymentpage__pill-006", children: [_jsx("span", { children: "\uD83D\uDD12" }), _jsx("span", { children: "Direct Bank Gateway" })] })] })), method === "wallet" && (_jsxs("div", { className: "paymentpage__container-010", children: [_jsx("div", { className: "paymentpage__layout-016", children: "\uD83D\uDC5B" }), _jsxs("div", { children: [_jsx("h3", { className: "paymentpage__heading-003", children: "MohallShop Wallet" }), _jsxs("p", { className: "paymentpage__copy-002", children: ["Available Balance: ", _jsxs("span", { className: "paymentpage__text-021", children: ["\u20B9", walletBalance.toFixed(2)] })] })] }), _jsxs("div", { className: "paymentpage__pill-007", children: [_jsx("span", { children: "\u26A1" }), _jsx("span", { children: "1-Click Instant Payment" })] })] }))] }), _jsxs("div", { className: "paymentpage__card-003", children: [_jsx("div", { className: "paymentpage__container-013", children: isWalletTopUp ? "WALLET TOP-UP DETAILS" : "YOUR ORDER" }), _jsxs("div", { className: "paymentpage__container-014", children: [_jsxs("div", { className: "paymentpage__layout-017", children: [_jsxs("div", { children: [_jsx("span", { className: "paymentpage__text-022", children: isWalletTopUp ? "Wallet Recharge" : "Items Subtotal" }), _jsx("span", { className: "paymentpage__text-023", children: isWalletTopUp ? `Beneficiary: ${user?.name || "Customer"}` : `${totalItemCount} ${totalItemCount === 1 ? "item" : "items"}` })] }), _jsxs("span", { className: "paymentpage__text-024", children: ["\u20B9", subtotal.toLocaleString("en-IN")] })] }), isWalletTopUp ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "paymentpage__layout-018", children: [_jsx("span", { className: "paymentpage__text-025", children: "Current Balance" }), _jsxs("span", { className: "paymentpage__text-026", children: ["\u20B9", walletBalance.toFixed(2)] })] }), _jsxs("div", { className: "paymentpage__layout-018", children: [_jsx("span", { className: "paymentpage__text-025", children: "New Balance" }), _jsxs("span", { className: "paymentpage__text-027", children: ["\u20B9", (walletBalance + total).toFixed(2)] })] }), _jsxs("div", { className: "paymentpage__layout-018", children: [_jsx("span", { className: "paymentpage__text-025", children: "Convenience Fee" }), _jsx("span", { className: "paymentpage__text-027", children: "FREE" })] })] })) : (_jsxs(_Fragment, { children: [appliedCoupon && (_jsxs("div", { className: "paymentpage__layout-019", children: [_jsxs("span", { children: ["Discount (", appliedCoupon.code, ")"] }), _jsx("span", { children: isFreeDeliveryCoupon ? "FREE DELIVERY" : `-₹${couponDiscount}` })] })), _jsxs("div", { className: "paymentpage__layout-018", children: [_jsx("span", { className: "paymentpage__text-025", children: "Priority delivery" }), _jsx("span", { className: "paymentpage__text-027", children: deliveryFee === 0 ? "Included" : `₹${deliveryFee}` })] }), _jsxs("div", { className: "paymentpage__layout-018", children: [_jsx("span", { className: "paymentpage__text-025", children: "Estimated tax & fees" }), _jsxs("span", { className: "paymentpage__text-028", children: ["\u20B9", platformFee] })] })] }))] }), _jsx("div", { className: "paymentpage__container-015" }), _jsxs("div", { className: "paymentpage__layout-017", children: [_jsx("span", { className: "paymentpage__text-029", children: "Total due today" }), _jsxs("span", { className: "paymentpage__text-030", children: ["\u20B9", total.toLocaleString("en-IN")] })] })] })] })] }), _jsxs("div", { className: "paymentpage__layout-020", children: [_jsxs("div", { className: "paymentpage__layout-021", children: [_jsxs("h2", { className: "paymentpage__heading-004", children: [_jsx("span", { children: "\uD83D\uDCB3" }), _jsx("span", { children: "Payment Method" })] }), _jsx("span", { className: "paymentpage__text-031", children: "Select Option" })] }), error && (_jsxs("div", { className: "paymentpage__layout-022 animate-fade-in", children: [_jsx("span", { className: "paymentpage__text-032", children: "\u26A0\uFE0F" }), _jsx("span", { className: "paymentpage__text-033", children: error })] })), _jsxs("div", { className: "paymentpage__container-016", children: [!isWalletTopUp && (_jsx("div", { className: `paymentpage__container-017 ${isExistingOrderPay
                                                ? "paymentpage__container-018"
                                                : method === "cod"
                                                    ? "paymentpage__container-019"
                                                    : "paymentpage__container-020"}`, children: _jsxs("button", { type: "button", disabled: isExistingOrderPay, onClick: () => {
                                                    if (isExistingOrderPay)
                                                        return;
                                                    setOpenSection("cod");
                                                    setMethod("cod");
                                                    onSelectPaymentMethod?.("cod");
                                                    setError("");
                                                }, className: `paymentpage__action-button-006 ${isExistingOrderPay ? "paymentpage__action-button-007" : "paymentpage__action-button-008"}`, children: [_jsxs("div", { className: "paymentpage__layout-023", children: [_jsx("div", { className: `paymentpage__layout-024 ${isExistingOrderPay ? "paymentpage__container-021" : "paymentpage__container-022"}`, children: "\uD83D\uDCB5" }), _jsxs("div", { children: [_jsxs("div", { className: "paymentpage__layout-025", children: [_jsx("span", { className: `paymentpage__text-034 ${isExistingOrderPay ? "paymentpage__text-035" : "paymentpage__text-036"}`, children: "Cash on Delivery (COD)" }), isExistingOrderPay ? (_jsx("span", { className: "paymentpage__text-037 py-0.2", children: "Disabled for Online Pay" })) : (_jsx("span", { className: "paymentpage__text-038 py-0.2", children: "Active & Available \u2713" }))] }), _jsx("p", { className: "paymentpage__copy-003", children: isExistingOrderPay
                                                                            ? "Not available when paying online for an active tracking order."
                                                                            : "Pay cash or scan rider's UPI QR at your doorstep. Zero advance payment." })] })] }), !isExistingOrderPay && method === "cod" ? (_jsx("div", { className: "paymentpage__pill-008", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 3, className: "paymentpage__icon-004", children: _jsx("path", { d: "M5 13l4 4L19 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })) : (_jsx("div", { className: "paymentpage__pill-009" }))] }) })), _jsxs("div", { className: "paymentpage__container-023", children: [_jsxs("div", { className: `paymentpage__container-017 ${method === "upi" ? "paymentpage__container-024" : "paymentpage__container-025"}`, children: [_jsxs("button", { type: "button", onClick: () => toggleSection("upi", "upi"), className: "paymentpage__action-button-009", children: [_jsxs("div", { className: "paymentpage__layout-023", children: [_jsx("div", { className: "paymentpage__layout-026", children: "\u092A\u0947" }), _jsxs("div", { className: "paymentpage__container-026", children: [_jsxs("div", { className: "paymentpage__layout-025", children: [_jsx("span", { className: "paymentpage__text-039", children: "UPI (PhonePe, GPay, Paytm)" }), _jsx("span", { className: "paymentpage__text-040 py-0.2", children: "PhonePe QR Active \u2713" })] }), _jsx("p", { className: "paymentpage__copy-004", children: "Scan PhonePe QR or tap UPI app to pay" })] })] }), _jsx("div", { className: "paymentpage__layout-027", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: `paymentpage__icon-005 ${openSection === "upi" ? "paymentpage__icon-006" : ""}`, children: _jsx("path", { d: "M19 9l-7 7-7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] }), openSection === "upi" && (_jsxs("div", { className: "paymentpage__container-027 animate-fade-in", children: [_jsxs("div", { className: "paymentpage__container-028", children: [_jsxs("div", { className: "paymentpage__layout-028", children: [_jsxs("span", { className: "paymentpage__text-041", children: [_jsx("span", { className: "paymentpage__status-badge-003" }), _jsx("span", { children: "Scan PhonePe QR Code" })] }), _jsxs("span", { className: "paymentpage__text-042", children: ["Amount: \u20B9", total.toLocaleString("en-IN")] })] }), _jsxs("div", { className: "paymentpage__layout-029", children: [_jsx("img", { src: buildUpiQrCodeUrl(total), alt: "PhonePe UPI QR Code", onError: (e) => {
                                                                                        e.currentTarget.src = "/phonepe-qr.png";
                                                                                    }, className: `paymentpage__image-004 ${isQrRevealed ? "paymentpage__image-002" : "paymentpage__image-003"}` }), !isQrRevealed && (_jsxs("div", { onClick: () => setIsQrRevealed(true), className: "paymentpage__positioned-layer-002", children: [_jsxs("button", { type: "button", onClick: (e) => {
                                                                                                e.stopPropagation();
                                                                                                setIsQrRevealed(true);
                                                                                            }, className: "paymentpage__action-button-010", children: [_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "paymentpage__icon-007", children: [_jsx("path", { d: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" }), _jsx("circle", { cx: "12", cy: "12", r: "3" })] }), _jsx("span", { children: "Show QR" })] }), _jsx("span", { className: "paymentpage__text-043", children: "Tap to reveal QR code" })] }))] }), _jsx("div", { className: "paymentpage__layout-030", children: _jsxs("span", { className: "paymentpage__status-badge-006", children: [_jsx("span", { children: "\uD83C\uDFAF Exact Payable Amount:" }), _jsxs("span", { className: "paymentpage__text-044", children: ["\u20B9", total.toLocaleString("en-IN")] })] }) }), _jsxs("div", { className: "paymentpage__container-029", children: [_jsxs("div", { className: "paymentpage__layout-031", children: [_jsx("span", { className: "paymentpage__text-014", children: "\u2713 Verified:" }), _jsx("span", { children: MERCHANT_UPI_CONFIG.name })] }), _jsxs("div", { className: "paymentpage__layout-032", children: [_jsx("span", { className: "paymentpage__text-045", children: "UPI ID:" }), _jsx("span", { className: "paymentpage__text-046", children: MERCHANT_UPI_CONFIG.vpa }), _jsx("button", { type: "button", onClick: handleCopyUpi, className: "paymentpage__action-button-011", title: "Copy UPI ID to clipboard", children: copiedUpi ? (_jsxs(_Fragment, { children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: "Copied!" })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "\uD83D\uDCCB" }), _jsx("span", { children: "Copy" })] })) })] })] })] }), _jsxs("div", { className: "paymentpage__container-030", children: [_jsx("span", { className: "paymentpage__text-047", children: "Or Pay With UPI App" }), _jsxs("div", { className: "paymentpage__grid-002", children: [_jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("phonepe"), className: `paymentpage__action-button-012 ${upiSubOption === "phonepe"
                                                                                        ? "paymentpage__primary-button-001"
                                                                                        : "paymentpage__primary-button-002"} paymentpage__action-button-013`, title: "Open PhonePe app directly", children: [_jsx("div", { className: "paymentpage__pill-010", children: "\u092A\u0947" }), _jsx("span", { className: "paymentpage__text-048", children: "PhonePe" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("gpay"), className: `paymentpage__action-button-012 ${upiSubOption === "gpay"
                                                                                        ? "paymentpage__action-button-014"
                                                                                        : "paymentpage__action-button-015"} paymentpage__action-button-013`, title: "Open Google Pay directly", children: [_jsx("div", { className: "paymentpage__card-004", children: "G" }), _jsx("span", { className: "paymentpage__text-048", children: "GPay" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("paytm"), className: `paymentpage__action-button-012 ${upiSubOption === "paytm"
                                                                                        ? "paymentpage__action-button-016"
                                                                                        : "paymentpage__action-button-017"} paymentpage__action-button-013`, title: "Open Paytm app directly", children: [_jsx("div", { className: "paymentpage__pill-011", children: "P" }), _jsx("span", { className: "paymentpage__text-048", children: "Paytm" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("any"), className: `paymentpage__action-button-012 ${upiSubOption === "any"
                                                                                        ? "paymentpage__primary-button-003"
                                                                                        : "paymentpage__primary-button-004"} paymentpage__action-button-013`, title: "Choose any installed UPI app", children: [_jsx("div", { className: "paymentpage__pill-012", children: "\u26A1" }), _jsx("span", { className: "paymentpage__text-048", children: "Other UPI" })] })] })] })] }))] }), _jsxs("div", { className: `paymentpage__container-017 ${method === "card" ? "paymentpage__container-031" : "paymentpage__container-025"}`, children: [_jsxs("button", { type: "button", onClick: () => toggleSection("card", "card"), className: "paymentpage__action-button-009", children: [_jsxs("div", { className: "paymentpage__layout-023", children: [_jsx("div", { className: "paymentpage__layout-033", children: "\uD83D\uDCB3" }), _jsxs("div", { className: "paymentpage__container-026", children: [_jsxs("div", { className: "paymentpage__layout-025", children: [_jsx("span", { className: "paymentpage__text-049", children: "Credit / Debit / ATM Card" }), _jsx("span", { className: "paymentpage__text-050 py-0.1", children: "Coming Soon (Razorpay)" })] }), _jsx("p", { className: "paymentpage__copy-005", children: "RuPay, Visa, Mastercard (Interactive 3D Card)" })] })] }), _jsxs("div", { className: "paymentpage__layout-027", children: [_jsx("span", { className: "paymentpage__text-051", children: "\uD83D\uDD12" }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: `paymentpage__icon-005 ${openSection === "card" ? "paymentpage__icon-006" : ""}`, children: _jsx("path", { d: "M19 9l-7 7-7-7", strokeLinecap: "round", strokeLinejoin: "round" }) })] })] }), openSection === "card" && (_jsx("div", { className: "paymentpage__container-032 animate-fade-in", children: _jsxs("div", { className: "paymentpage__container-023", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "payment-card-number", className: "paymentpage__field-label-001", children: "Card Number" }), _jsx("input", { id: "payment-card-number", type: "text", maxLength: 19, value: cardNumber, onChange: (e) => {
                                                                                    const v = e.target.value.replace(/\D/g, "").slice(0, 16);
                                                                                    setCardNumber(v.replace(/(\d{4})(?=\d)/g, "$1 "));
                                                                                }, placeholder: "4532 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 8892", className: "paymentpage__form-field-001" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "payment-card-holder", className: "paymentpage__field-label-001", children: "Cardholder Name" }), _jsx("input", { id: "payment-card-holder", type: "text", value: cardHolder, onChange: (e) => setCardHolder(e.target.value.toUpperCase()), placeholder: "e.g. RAMESH KUMAR", className: "paymentpage__form-field-002" })] }), _jsxs("div", { className: "paymentpage__grid-003", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "payment-card-expiry", className: "paymentpage__field-label-001", children: "Valid Thru (MM/YY)" }), _jsx("input", { id: "payment-card-expiry", type: "text", maxLength: 5, value: cardExpiry, onChange: (e) => {
                                                                                            let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                                                                                            if (v.length >= 2)
                                                                                                v = v.slice(0, 2) + "/" + v.slice(2);
                                                                                            setCardExpiry(v);
                                                                                        }, placeholder: "MM/YY", className: "paymentpage__form-field-003" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "payment-card-cvv", className: "paymentpage__field-label-001", children: "CVV (3 Digits)" }), _jsx("input", { id: "payment-card-cvv", type: "password", maxLength: 4, value: cardCvv, onFocus: () => setIsCardFlipped(true), onBlur: () => setIsCardFlipped(false), onChange: (e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4)), placeholder: "\u2022\u2022\u2022", className: "paymentpage__form-field-003" })] })] })] }) }))] }), _jsxs("div", { className: "paymentpage__container-033", children: [_jsxs("button", { type: "button", onClick: () => toggleSection("netbanking", "netbanking"), className: "paymentpage__action-button-009", children: [_jsxs("div", { className: "paymentpage__layout-023", children: [_jsx("div", { className: "paymentpage__layout-034", children: "\uD83C\uDFE6" }), _jsxs("div", { className: "paymentpage__container-026", children: [_jsxs("div", { className: "paymentpage__layout-025", children: [_jsx("span", { className: "paymentpage__text-052", children: "Net Banking" }), _jsx("span", { className: "paymentpage__text-050 py-0.1", children: "Coming Soon (Razorpay)" })] }), _jsx("p", { className: "paymentpage__copy-005", children: "SBI, HDFC, ICICI, Axis & others" })] })] }), _jsx("span", { className: "paymentpage__text-053", children: "\uD83D\uDD12" })] }), openSection === "netbanking" && (_jsx("div", { className: "paymentpage__container-034 animate-fade-in", children: _jsx("div", { className: "paymentpage__grid-004", children: ["SBI", "HDFC", "ICICI", "Axis"].map((bank) => (_jsxs("button", { type: "button", onClick: () => setSelectedBank(bank), className: `paymentpage__action-button-018 ${selectedBank === bank
                                                                        ? "paymentpage__primary-button-005"
                                                                        : "paymentpage__action-button-019"}`, children: [bank, " Bank"] }, bank))) }) }))] }), _jsx("div", { className: "paymentpage__container-033", children: _jsxs("button", { type: "button", onClick: () => toggleSection("wallet", "wallet"), className: "paymentpage__action-button-009", children: [_jsxs("div", { className: "paymentpage__layout-023", children: [_jsx("div", { className: "paymentpage__layout-035", children: "\uD83D\uDC5B" }), _jsxs("div", { className: "paymentpage__container-026", children: [_jsxs("div", { className: "paymentpage__layout-025", children: [_jsx("span", { className: "paymentpage__text-054", children: "MohallShop Wallet" }), _jsx("span", { className: "paymentpage__text-050 py-0.1", children: "Coming Soon (Razorpay)" })] }), _jsxs("p", { className: "paymentpage__copy-005", children: ["Balance: \u20B9", walletBalance.toFixed(2), " (Unavailable)"] })] })] }), _jsx("span", { className: "paymentpage__text-053", children: "\uD83D\uDD12" })] }) }), _jsxs("div", { className: "paymentpage__container-035", children: [_jsxs("button", { type: "button", onClick: () => setIsGiftCardOpen((prev) => !prev), className: "paymentpage__action-button-020", children: [_jsxs("div", { className: "paymentpage__layout-003", children: [_jsx("div", { className: "paymentpage__layout-036", children: "\uD83C\uDF81" }), _jsx("span", { className: "paymentpage__text-039", children: "Have a Gift Card / Voucher?" })] }), _jsx("span", { className: "paymentpage__text-055", children: isGiftCardOpen ? "Hide" : "Apply" })] }), isGiftCardOpen && (_jsxs("div", { className: "paymentpage__container-036 animate-fade-in", children: [_jsxs("div", { className: "paymentpage__layout-037", children: [_jsx("input", { type: "text", value: giftCardCode, onChange: (e) => setGiftCardCode(e.target.value.toUpperCase()), placeholder: "Enter Gift Card code", className: "paymentpage__form-field-004" }), _jsx("button", { type: "button", onClick: handleApplyGiftCard, className: "paymentpage__action-button-021", children: "Apply" })] }), giftCardMsg && (_jsx("p", { className: `paymentpage__copy-006 ${giftCardApplied ? "paymentpage__copy-007" : "paymentpage__copy-008"}`, children: giftCardMsg }))] }))] })] }), _jsxs("div", { className: "paymentpage__container-037", children: [_jsxs("div", { className: "paymentpage__layout-038", children: [_jsxs("div", { className: "paymentpage__layout-039", children: [_jsx("span", { className: "paymentpage__text-056", children: isWalletTopUp ? "👛" : "🏪" }), _jsx("span", { className: "paymentpage__text-057", children: isWalletTopUp ? "MohallShop Customer Wallet" : shopName })] }), _jsx("span", { className: "paymentpage__text-058", children: isWalletTopUp ? "Instant Credit" : "Verified Store" })] }), _jsx("button", { type: "button", onClick: handlePay, disabled: loading, className: "paymentpage__action-button-022", children: loading ? (_jsxs(_Fragment, { children: [_jsxs("svg", { className: "paymentpage__icon-008", viewBox: "0 0 24 24", fill: "none", children: [_jsx("circle", { className: "paymentpage__circle-001", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "paymentpage__path-001", fill: "currentColor", d: "M4 12a8 8 0 018-8v8H4z" })] }), _jsx("span", { children: isWalletTopUp ? "Authorizing Recharge..." : "Authorizing Order..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: isWalletTopUp
                                                                    ? method === "upi"
                                                                        ? `Confirm Top-Up (Paid via UPI ₹${total.toLocaleString("en-IN")})`
                                                                        : `Add ₹${total.toLocaleString("en-IN")} to Wallet`
                                                                    : method === "cod"
                                                                        ? `Confirm Order (₹${total.toLocaleString("en-IN")} on Delivery)`
                                                                        : method === "upi"
                                                                            ? `Confirm Order (Paid via UPI ₹${total.toLocaleString("en-IN")})`
                                                                            : `Pay ₹${total.toLocaleString("en-IN")}` }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "paymentpage__icon-009", children: _jsx("path", { d: "M5 12h14M12 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) })] })) }), _jsxs("div", { className: "paymentpage__layout-040", children: [_jsx("span", { children: "\uD83D\uDD12 256-Bit SSL" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "RBI Authorized PG" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "PCI-DSS Level 1" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "Doorstep Inspection" })] })] })] })] })] }) })] }));
}
