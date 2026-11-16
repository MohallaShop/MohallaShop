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
        return (_jsxs("div", { className: "w-full max-w-md mx-auto px-4 py-8 animate-fade-in text-center space-y-4", children: [_jsx("div", { className: "w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl sm:text-4xl mx-auto shadow-md border border-emerald-200", children: "\u2713" }), _jsxs("div", { children: [_jsx("span", { className: "inline-block text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-0.5 rounded-full uppercase tracking-wider mb-2", children: "Wallet Recharged Successfully" }), _jsxs("h1", { className: "text-2xl sm:text-3xl font-black text-[#1A1A2E] font-display", children: ["\u20B9", walletConfirmedAmount.toFixed(2), " Added!"] }), _jsx("p", { className: "text-xs text-[#7C6FA0] mt-1", children: "Funds have been instantly credited to your MohallShop Wallet." })] }), _jsxs("div", { className: "bg-[#F8F7FF] rounded-2xl border border-[#ECE8F8] p-4 text-left space-y-2", children: [_jsxs("div", { className: "flex justify-between text-xs text-[#7C6FA0]", children: [_jsx("span", { children: "Transaction Type" }), _jsx("span", { className: "font-bold text-[#1A1A2E]", children: "Wallet Top-Up" })] }), _jsxs("div", { className: "flex justify-between text-xs text-[#7C6FA0]", children: [_jsx("span", { children: "Payment Mode" }), _jsx("span", { className: "font-bold text-[#1A1A2E]", children: method.toUpperCase() })] }), _jsxs("div", { className: "border-t border-[#ECE8F8] pt-2 flex justify-between text-sm font-bold text-[#1A1A2E]", children: [_jsx("span", { children: "Current Wallet Balance" }), _jsxs("span", { className: "text-[#5B21F5]", children: ["\u20B9", currentWallet.balance.toFixed(2)] })] })] }), _jsxs("div", { className: "space-y-2 pt-2", children: [_jsx("button", { type: "button", onClick: () => {
                                if (onBackToWallet)
                                    onBackToWallet();
                                else
                                    onBackToCheckout();
                            }, className: "w-full py-3 rounded-xl bg-gradient-to-r from-[#5B21F5] via-[#6C2BD9] to-[#7C3AED] text-white font-bold text-sm shadow-md hover:opacity-95 transition-all cursor-pointer", children: "Go to MohallShop Wallet" }), _jsx("button", { type: "button", onClick: () => {
                                if (onContinueShopping)
                                    onContinueShopping();
                                else if (onBackToWallet)
                                    onBackToWallet();
                                else
                                    onBackToCheckout();
                            }, className: "w-full py-2.5 rounded-xl bg-white border border-[#E8E5F7] text-[#1A1A2E] hover:bg-[#F8F7FF] font-bold text-xs transition-colors cursor-pointer", children: "Continue Shopping" })] })] }));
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
    return (_jsxs("div", { className: "w-full max-w-[1560px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-2 lg:py-3 text-[#1A1A2E] font-sans antialiased", children: [_jsx(PaymentProcessingModal, { isOpen: processingStatus !== "idle" && method !== "cod", method: method, status: processingStatus, amount: total, shopName: shopName, errorMessage: processingError, onRetry: () => {
                    setProcessingStatus("idle");
                    handlePay();
                }, onCancel: () => {
                    setProcessingStatus("idle");
                } }), _jsxs("div", { className: "mb-2 hidden lg:flex items-center justify-between flex-wrap gap-2 text-[11px]", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-[10px] font-black text-[#5B21F5] bg-[#EDE9FE] px-2.5 py-1 rounded-full tracking-wider uppercase", children: isWalletTopUp ? "WALLET RECHARGE" : "STEP 3 OF 3" }), _jsx("span", { className: "text-xs font-bold text-[#475569]", children: isWalletTopUp ? "Recharge & Payment" : "Checkout & Payment" })] }), _jsxs("div", { className: "flex items-center gap-1.5 text-[10px] font-bold text-[#15803D] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full border border-emerald-200", children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" }), _jsx("span", { children: "100% Safe & Secure Checkout" })] })] }), _jsxs("div", { className: "bg-white rounded-2xl border border-[#E4E0F5] shadow-xs mb-3 overflow-hidden transition-all lg:hidden", children: [_jsxs("button", { type: "button", onClick: () => setIsPaymentDetailsOpen((prev) => !prev), className: "w-full px-4 py-2.5 flex items-center justify-between cursor-pointer hover:bg-slate-50/70 transition-colors select-none text-left", "aria-expanded": isPaymentDetailsOpen, children: [_jsxs("div", { children: [_jsx("span", { className: "text-[10px] font-extrabold uppercase tracking-wider text-[#7C6FA0] block leading-none", children: isWalletTopUp ? "WALLET RECHARGE" : "STEP 3 OF 3" }), _jsx("h2", { className: "text-sm font-extrabold text-[#1A1A2E] leading-tight mt-0.5", children: isWalletTopUp ? "Wallet Payment" : "Payment" })] }), _jsxs("div", { className: "flex items-center gap-1.5 bg-[#F5F3FF] hover:bg-[#EDE9FE] px-2.5 py-1 rounded-xl border border-[#DDD6FE] transition-colors", children: [_jsxs("span", { className: "font-black text-xs sm:text-sm text-[#5B21F5] font-display", children: ["\u20B9", total.toLocaleString("en-IN")] }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: `w-3.5 h-3.5 text-[#5B21F5] transition-transform duration-200 ${isPaymentDetailsOpen ? "rotate-180" : ""}`, children: _jsx("path", { d: "M19 9l-7 7-7-7", strokeLinecap: "round", strokeLinejoin: "round" }) })] })] }), isPaymentDetailsOpen && (_jsxs("div", { className: "px-4 pb-3.5 pt-2 border-t border-[#F0EEFF] space-y-1.5 text-xs text-[#334155] animate-fade-in bg-[#FAF9FF]", children: [_jsxs("div", { className: "flex items-center justify-between text-[#475569]", children: [_jsx("span", { children: isWalletTopUp ? "Wallet Top-up Amount" : `Items Subtotal (${totalItemCount} ${totalItemCount === 1 ? "item" : "items"})` }), _jsxs("span", { className: "font-bold text-[#0F172A]", children: ["\u20B9", subtotal.toLocaleString("en-IN")] })] }), !isWalletTopUp && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex items-center justify-between text-[#475569]", children: [_jsx("span", { children: "Delivery Partner Fee" }), _jsx("span", { className: `font-bold ${deliveryFee === 0 ? "text-[#15803D]" : "text-[#0F172A]"}`, children: deliveryFee === 0 ? "₹0 (Free)" : `₹${deliveryFee}` })] }), _jsxs("div", { className: "flex items-center justify-between text-[#475569]", children: [_jsx("span", { children: "Handling / Platform Fee" }), _jsxs("span", { className: "font-bold text-[#0F172A]", children: ["\u20B9", platformFee] })] })] })), _jsxs("div", { className: "flex items-center justify-between text-[#475569]", children: [_jsx("span", { children: "GST & Convenience Fee" }), _jsx("span", { className: "font-bold text-[#15803D]", children: "FREE" })] }), _jsxs("div", { className: "pt-2 mt-1 border-t border-[#E4E0F5] flex items-center justify-between font-black text-sm", children: [_jsx("span", { className: "text-[#0F172A]", children: "Total Amount Payable" }), _jsxs("span", { className: "text-[#5B21F5] font-display", children: ["\u20B9", total.toLocaleString("en-IN")] })] })] }))] }), _jsx("main", { className: "bg-white rounded-2xl lg:rounded-3xl border border-[#E4E0F5] shadow-lg overflow-hidden", children: _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-0 lg:min-h-[500px]", children: [_jsxs("div", { className: "hidden lg:flex lg:col-span-7 bg-gradient-to-b from-[#EBF0F7]/90 via-[#F3F6FA]/90 to-[#E8EFF6]/90 backdrop-blur-xl p-3 lg:p-4 pt-3.5 sm:pt-4 lg:pt-4 flex-col items-center justify-start border-b lg:border-b-0 lg:border-r border-[#E2E8F0] relative overflow-hidden h-full", children: [_jsx("div", { className: "absolute -top-16 -left-16 w-64 h-64 rounded-full bg-sky-200/25 blur-3xl pointer-events-none" }), _jsx("div", { className: "absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-indigo-200/20 blur-3xl pointer-events-none" }), _jsxs("div", { className: "w-full max-w-[380px] xl:max-w-[400px] flex flex-col gap-2.5 relative z-10 items-center", children: [_jsxs("div", { className: "w-full flex-shrink-0 flex flex-col items-center", children: [method === "card" && (_jsxs("div", { className: "w-full space-y-1.5", children: [_jsx(InteractivePaymentCard, { cardNumber: cardNumber, cardHolder: cardHolder, cardExpiry: cardExpiry, cardCvv: cardCvv, isFlipped: isCardFlipped }), _jsx("div", { className: "text-center pt-1", children: _jsx("span", { className: "text-[10px] text-[#64748B] font-semibold bg-white/80 backdrop-blur-xs px-3 py-1 rounded-full border border-slate-200/80 inline-flex items-center gap-1 shadow-2xs", children: isCardFlipped ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "text-purple-600", children: "\uD83D\uDD04" }), _jsx("span", { children: "Security Panel (CVV) active" })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "\uD83D\uDCA1" }), _jsx("span", { children: "Focus CVV in card form to flip in 3D" })] })) }) })] })), method === "cod" && (_jsxs("div", { className: "w-full bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-[0_4px_25px_-4px_rgba(0,0,0,0.06)] border border-slate-100/90 text-center space-y-2.5", children: [_jsx("div", { className: "w-14 h-14 rounded-2xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center text-3xl mx-auto shadow-2xs border border-[#DDD6FE]", children: "\uD83D\uDEF5" }), _jsxs("div", { children: [_jsx("h3", { className: "font-display font-black text-sm sm:text-base text-[#0F172A]", children: "Pay at Your Doorstep" }), _jsx("p", { className: "text-xs text-[#64748B] mt-1 leading-relaxed", children: "Inspect items upon arrival. Pay with cash or scan the delivery partner's UPI QR code directly at your door." })] }), _jsxs("div", { className: "inline-flex items-center gap-1.5 text-[10px] text-[#5B21F5] font-bold bg-[#EDE9FE] px-3 py-1 rounded-full border border-[#DDD6FE]", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: "Zero Advance Payment Required" })] })] })), method === "upi" && (_jsxs("div", { className: "w-full bg-white/95 backdrop-blur-sm rounded-2xl p-3 shadow-sm border border-slate-100/90 text-center space-y-1.5 animate-fade-in", children: [_jsxs("div", { className: "relative mx-auto w-40 h-40 sm:w-44 sm:h-44 bg-white p-2 rounded-2xl border-2 border-purple-200 shadow-sm flex items-center justify-center overflow-hidden", children: [_jsx("img", { src: buildUpiQrCodeUrl(total), alt: "PhonePe UPI QR", onError: (e) => {
                                                                        e.currentTarget.src = "/phonepe-qr.png";
                                                                    }, className: `w-full h-full object-contain rounded-xl transition-all duration-300 ${isQrRevealed ? "filter blur-none scale-100" : "filter blur-md scale-95 select-none"}` }), !isQrRevealed && (_jsxs("div", { onClick: () => setIsQrRevealed(true), className: "absolute inset-0 bg-black/25 backdrop-blur-xs flex flex-col items-center justify-center p-2 cursor-pointer text-center select-none", children: [_jsxs("button", { type: "button", onClick: (e) => {
                                                                                e.stopPropagation();
                                                                                setIsQrRevealed(true);
                                                                            }, className: "px-3.5 py-1.5 bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer transition-all", children: [_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-3.5 h-3.5", children: [_jsx("path", { d: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" }), _jsx("circle", { cx: "12", cy: "12", r: "3" })] }), _jsx("span", { children: "Show QR Code" })] }), _jsx("span", { className: "text-[10px] text-white font-bold drop-shadow mt-1", children: "Tap to scan with any UPI app" })] }))] }), _jsx("div", { className: "flex items-center justify-center", children: _jsxs("span", { className: "inline-flex items-center gap-1.5 text-xs font-black text-[#5B21F5] bg-purple-50 px-3 py-0.5 rounded-full border border-purple-200 shadow-2xs", children: [_jsx("span", { children: "\uD83C\uDFAF Amount:" }), _jsxs("span", { children: ["\u20B9", total.toLocaleString("en-IN")] })] }) }), _jsxs("div", { className: "bg-purple-50/60 border border-purple-200/80 rounded-xl p-1.5 text-center space-y-0.5", children: [_jsxs("div", { className: "text-[10.5px] font-extrabold text-[#1A1A2E] flex items-center justify-center gap-1", children: [_jsx("span", { className: "text-emerald-600 font-bold", children: "\u2713 Verified Merchant:" }), _jsx("span", { className: "truncate", children: MERCHANT_UPI_CONFIG.name })] }), _jsxs("div", { className: "flex items-center justify-center gap-1 text-[10px]", children: [_jsx("span", { className: "font-mono font-bold text-[#5B21F5]", children: MERCHANT_UPI_CONFIG.vpa }), _jsx("button", { type: "button", onClick: handleCopyUpi, className: "px-2 py-0.5 rounded bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white font-bold text-[9px] transition-all cursor-pointer", title: "Copy UPI ID", children: copiedUpi ? "Copied!" : "Copy" })] })] }), _jsxs("div", { className: "flex items-center justify-center gap-1 pt-0.5", children: [_jsx("span", { className: "px-2 py-0.5 rounded-md bg-[#FAF5FF] text-[#5f259f] font-bold text-[9.5px] border border-purple-200", children: "PhonePe" }), _jsx("span", { className: "px-2 py-0.5 rounded-md bg-[#EFF6FF] text-blue-700 font-bold text-[9.5px] border border-blue-200", children: "GPay" }), _jsx("span", { className: "px-2 py-0.5 rounded-md bg-[#F0FDF4] text-emerald-700 font-bold text-[9.5px] border border-emerald-200", children: "Paytm" }), _jsx("span", { className: "px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold text-[9.5px] border border-amber-200", children: "BHIM UPI" })] })] })), method === "netbanking" && (_jsxs("div", { className: "w-full bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-[0_4px_25px_-4px_rgba(0,0,0,0.06)] border border-slate-100/90 text-center space-y-2.5", children: [_jsx("div", { className: "w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center text-3xl mx-auto shadow-2xs border border-blue-200", children: "\uD83C\uDFE6" }), _jsxs("div", { children: [_jsxs("h3", { className: "font-display font-black text-sm sm:text-base text-[#0F172A]", children: [selectedBank, " Net Banking"] }), _jsx("p", { className: "text-xs text-[#64748B] mt-1 leading-relaxed", children: "Direct bank transfer with 256-bit SSL high security gateway." })] }), _jsxs("div", { className: "inline-flex items-center gap-1.5 text-[10px] text-blue-700 font-bold bg-blue-50 px-3 py-1 rounded-full border border-blue-200", children: [_jsx("span", { children: "\uD83D\uDD12" }), _jsx("span", { children: "Direct Bank Gateway" })] })] })), method === "wallet" && (_jsxs("div", { className: "w-full bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-[0_4px_25px_-4px_rgba(0,0,0,0.06)] border border-slate-100/90 text-center space-y-2.5", children: [_jsx("div", { className: "w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-3xl mx-auto shadow-2xs border border-amber-200", children: "\uD83D\uDC5B" }), _jsxs("div", { children: [_jsx("h3", { className: "font-display font-black text-sm sm:text-base text-[#0F172A]", children: "MohallShop Wallet" }), _jsxs("p", { className: "text-xs text-[#64748B] mt-1 leading-relaxed", children: ["Available Balance: ", _jsxs("span", { className: "font-bold text-amber-700", children: ["\u20B9", walletBalance.toFixed(2)] })] })] }), _jsxs("div", { className: "inline-flex items-center gap-1.5 text-[10px] text-amber-700 font-bold bg-amber-50 px-3 py-1 rounded-full border border-amber-200", children: [_jsx("span", { children: "\u26A1" }), _jsx("span", { children: "1-Click Instant Payment" })] })] }))] }), _jsxs("div", { className: "w-full bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 shadow-[0_4px_25px_-4px_rgba(0,0,0,0.06)] border border-slate-100/90 text-left", children: [_jsx("div", { className: "text-[10.5px] font-extrabold uppercase tracking-widest text-[#94A3B8] mb-2", children: isWalletTopUp ? "WALLET TOP-UP DETAILS" : "YOUR ORDER" }), _jsxs("div", { className: "space-y-1.5 text-xs text-[#334155]", children: [_jsxs("div", { className: "flex items-baseline justify-between", children: [_jsxs("div", { children: [_jsx("span", { className: "font-semibold text-[#1E293B]", children: isWalletTopUp ? "Wallet Recharge" : "Items Subtotal" }), _jsx("span", { className: "block text-[10px] text-[#94A3B8] font-medium leading-none mt-0.5", children: isWalletTopUp ? `Beneficiary: ${user?.name || "Customer"}` : `${totalItemCount} ${totalItemCount === 1 ? "item" : "items"}` })] }), _jsxs("span", { className: "font-bold text-[#0F172A] text-[13px]", children: ["\u20B9", subtotal.toLocaleString("en-IN")] })] }), isWalletTopUp ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "font-medium text-[#475569]", children: "Current Balance" }), _jsxs("span", { className: "font-bold text-[#5B21F5]", children: ["\u20B9", walletBalance.toFixed(2)] })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "font-medium text-[#475569]", children: "New Balance" }), _jsxs("span", { className: "font-bold text-emerald-600", children: ["\u20B9", (walletBalance + total).toFixed(2)] })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "font-medium text-[#475569]", children: "Convenience Fee" }), _jsx("span", { className: "font-bold text-emerald-600", children: "FREE" })] })] })) : (_jsxs(_Fragment, { children: [appliedCoupon && (_jsxs("div", { className: "flex items-center justify-between text-emerald-600 font-bold", children: [_jsxs("span", { children: ["Discount (", appliedCoupon.code, ")"] }), _jsx("span", { children: isFreeDeliveryCoupon ? "FREE DELIVERY" : `-₹${couponDiscount}` })] })), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "font-medium text-[#475569]", children: "Priority delivery" }), _jsx("span", { className: "font-bold text-emerald-600", children: deliveryFee === 0 ? "Included" : `₹${deliveryFee}` })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "font-medium text-[#475569]", children: "Estimated tax & fees" }), _jsxs("span", { className: "font-semibold text-[#0F172A]", children: ["\u20B9", platformFee] })] })] }))] }), _jsx("div", { className: "border-t border-slate-100 my-2" }), _jsxs("div", { className: "flex items-baseline justify-between", children: [_jsx("span", { className: "text-xs font-semibold text-[#64748B]", children: "Total due today" }), _jsxs("span", { className: "text-base sm:text-lg font-black font-display tracking-tight text-[#0F172A]", children: ["\u20B9", total.toLocaleString("en-IN")] })] })] })] })] }), _jsxs("div", { className: "col-span-1 lg:col-span-5 p-2.5 sm:p-3 lg:p-3.5 flex flex-col justify-between bg-white h-full overflow-hidden", children: [_jsxs("div", { className: "flex items-center justify-between pb-1.5 border-b border-[#F0EEFF] flex-shrink-0", children: [_jsxs("h2", { className: "font-display font-black text-xs sm:text-xs text-[#1A1A2E] flex items-center gap-1.5", children: [_jsx("span", { children: "\uD83D\uDCB3" }), _jsx("span", { children: "Payment Method" })] }), _jsx("span", { className: "text-[10px] font-bold text-[#5B21F5]", children: "Select Option" })] }), error && (_jsxs("div", { className: "p-1.5 my-1 bg-rose-50 border border-rose-200 text-rose-700 text-[10.5px] rounded-lg flex items-center gap-1.5 animate-fade-in flex-shrink-0", children: [_jsx("span", { className: "text-xs", children: "\u26A0\uFE0F" }), _jsx("span", { className: "font-semibold leading-tight", children: error })] })), _jsxs("div", { className: "space-y-1.5 overflow-y-auto pr-1 flex-1 py-1.5 min-h-0 scrollbar-thin", children: [!isWalletTopUp && (_jsx("div", { className: `rounded-xl border transition-all overflow-hidden ${isExistingOrderPay
                                                ? "opacity-60 border-slate-200 bg-slate-50/80 cursor-not-allowed select-none"
                                                : method === "cod"
                                                    ? "border-2 border-[#5B21F5] bg-[#EDE9FE]/20 shadow-xs"
                                                    : "border-slate-200 bg-white"}`, children: _jsxs("button", { type: "button", disabled: isExistingOrderPay, onClick: () => {
                                                    if (isExistingOrderPay)
                                                        return;
                                                    setOpenSection("cod");
                                                    setMethod("cod");
                                                    onSelectPaymentMethod?.("cod");
                                                    setError("");
                                                }, className: `w-full p-2 sm:p-2.5 flex items-center justify-between text-left transition-colors ${isExistingOrderPay ? "cursor-not-allowed" : "cursor-pointer"}`, children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: `w-7 h-7 rounded-lg flex items-center justify-center text-xs shadow-xs flex-shrink-0 ${isExistingOrderPay ? "bg-slate-200 text-slate-500" : "bg-[#5B21F5] text-white"}`, children: "\uD83D\uDCB5" }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [_jsx("span", { className: `text-xs font-black ${isExistingOrderPay ? "text-slate-400" : "text-[#1A1A2E]"}`, children: "Cash on Delivery (COD)" }), isExistingOrderPay ? (_jsx("span", { className: "text-[8.5px] font-extrabold bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded border border-slate-200", children: "Disabled for Online Pay" })) : (_jsx("span", { className: "text-[8.5px] font-extrabold bg-[#EDE9FE] text-[#5B21F5] px-1.5 py-0.2 rounded border border-[#DDD6FE]", children: "Active & Available \u2713" }))] }), _jsx("p", { className: "text-[9.5px] sm:text-[10px] text-gray-500 font-normal mt-0.5 leading-tight", children: isExistingOrderPay
                                                                            ? "Not available when paying online for an active tracking order."
                                                                            : "Pay cash or scan rider's UPI QR at your doorstep. Zero advance payment." })] })] }), !isExistingOrderPay && method === "cod" ? (_jsx("div", { className: "w-4 h-4 rounded-full bg-[#5B21F5] text-white flex items-center justify-center flex-shrink-0 shadow-xs ml-2 text-[10px]", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 3, className: "w-2.5 h-2.5", children: _jsx("path", { d: "M5 13l4 4L19 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })) : (_jsx("div", { className: "w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center flex-shrink-0 ml-2" }))] }) })), _jsxs("div", { className: "space-y-1.5", children: [_jsxs("div", { className: `rounded-xl border transition-all overflow-hidden ${method === "upi" ? "border-purple-400 bg-purple-50/30 shadow-xs" : "border-gray-200 bg-gray-50/60"}`, children: [_jsxs("button", { type: "button", onClick: () => toggleSection("upi", "upi"), className: "w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-pointer transition-colors", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: "w-7 h-7 rounded-lg bg-purple-100 text-[#5f259f] flex items-center justify-center text-[11px] font-black shadow-2xs flex-shrink-0", children: "\u092A\u0947" }), _jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [_jsx("span", { className: "text-xs font-bold text-gray-800", children: "UPI (PhonePe, GPay, Paytm)" }), _jsx("span", { className: "text-[8px] font-extrabold bg-purple-100 text-[#5f259f] border border-purple-200 px-1.5 py-0.2 rounded", children: "PhonePe QR Active \u2713" })] }), _jsx("p", { className: "text-[9px] sm:text-[9.5px] text-gray-500 leading-tight mt-0.5", children: "Scan PhonePe QR or tap UPI app to pay" })] })] }), _jsx("div", { className: "flex items-center gap-1.5 ml-2", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: `w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${openSection === "upi" ? "rotate-180 text-[#5B21F5]" : ""}`, children: _jsx("path", { d: "M19 9l-7 7-7-7", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] }), openSection === "upi" && (_jsxs("div", { className: "p-2.5 border-t border-purple-100 space-y-2 animate-fade-in bg-white/95", children: [_jsxs("div", { className: "space-y-2 lg:hidden", children: [_jsxs("div", { className: "flex items-center justify-between pb-0.5", children: [_jsxs("span", { className: "text-[10.5px] font-bold text-gray-700 flex items-center gap-1", children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" }), _jsx("span", { children: "Scan PhonePe QR Code" })] }), _jsxs("span", { className: "text-[10.5px] font-black text-[#5B21F5] font-display", children: ["Amount: \u20B9", total.toLocaleString("en-IN")] })] }), _jsxs("div", { className: "relative mx-auto w-40 h-40 sm:w-44 sm:h-44 bg-white p-2 rounded-2xl border-2 border-purple-200/90 shadow-md flex items-center justify-center overflow-hidden", children: [_jsx("img", { src: buildUpiQrCodeUrl(total), alt: "PhonePe UPI QR Code", onError: (e) => {
                                                                                        e.currentTarget.src = "/phonepe-qr.png";
                                                                                    }, className: `w-full h-full object-contain rounded-lg transition-all duration-300 ${isQrRevealed ? "filter blur-none scale-100" : "filter blur-md scale-95 select-none"}` }), !isQrRevealed && (_jsxs("div", { onClick: () => setIsQrRevealed(true), className: "absolute inset-0 bg-black/25 backdrop-blur-xs flex flex-col items-center justify-center p-2 cursor-pointer transition-all hover:bg-black/30 text-center select-none", children: [_jsxs("button", { type: "button", onClick: (e) => {
                                                                                                e.stopPropagation();
                                                                                                setIsQrRevealed(true);
                                                                                            }, className: "px-3 py-1.5 bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white font-extrabold text-[10.5px] rounded-lg shadow-md flex items-center gap-1.5 cursor-pointer transition-all", children: [_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-3 h-3", children: [_jsx("path", { d: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" }), _jsx("circle", { cx: "12", cy: "12", r: "3" })] }), _jsx("span", { children: "Show QR" })] }), _jsx("span", { className: "text-[8.5px] text-white font-bold drop-shadow mt-1 leading-tight", children: "Tap to reveal QR code" })] }))] }), _jsx("div", { className: "flex items-center justify-center gap-1.5 pt-0.5", children: _jsxs("span", { className: "inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#5B21F5] bg-purple-50 px-3 py-1 rounded-full border border-purple-200 shadow-2xs", children: [_jsx("span", { children: "\uD83C\uDFAF Exact Payable Amount:" }), _jsxs("span", { className: "text-xs font-black", children: ["\u20B9", total.toLocaleString("en-IN")] })] }) }), _jsxs("div", { className: "bg-purple-50/70 border border-purple-200/90 rounded-xl p-2 text-center space-y-1", children: [_jsxs("div", { className: "text-[11px] font-extrabold text-[#1A1A2E] flex items-center justify-center gap-1", children: [_jsx("span", { className: "text-emerald-600 font-bold", children: "\u2713 Verified:" }), _jsx("span", { children: MERCHANT_UPI_CONFIG.name })] }), _jsxs("div", { className: "flex items-center justify-center gap-1.5 text-[10.5px] flex-wrap", children: [_jsx("span", { className: "text-gray-500 font-medium", children: "UPI ID:" }), _jsx("span", { className: "font-mono font-bold text-[#5B21F5] select-all", children: MERCHANT_UPI_CONFIG.vpa }), _jsx("button", { type: "button", onClick: handleCopyUpi, className: "px-2 py-0.5 rounded-md bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white font-bold text-[9.5px] transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1", title: "Copy UPI ID to clipboard", children: copiedUpi ? (_jsxs(_Fragment, { children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: "Copied!" })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "\uD83D\uDCCB" }), _jsx("span", { children: "Copy" })] })) })] })] })] }), _jsxs("div", { className: "pt-0.5 space-y-1", children: [_jsx("span", { className: "text-[9px] font-extrabold text-gray-400 block uppercase tracking-wider text-center", children: "Or Pay With UPI App" }), _jsxs("div", { className: "grid grid-cols-4 gap-1.5 w-full", children: [_jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("phonepe"), className: `flex flex-col items-center justify-center p-1.5 rounded-lg border transition-all cursor-pointer shadow-2xs ${upiSubOption === "phonepe"
                                                                                        ? "border-[#5f259f] bg-purple-100/60 ring-1 ring-[#5f259f]"
                                                                                        : "border-purple-100 bg-white hover:bg-purple-50"} active:scale-95`, title: "Open PhonePe app directly", children: [_jsx("div", { className: "w-6 h-6 rounded-full bg-[#5f259f] text-white flex items-center justify-center text-[9px] font-black shadow-xs", children: "\u092A\u0947" }), _jsx("span", { className: "text-[9px] font-bold text-gray-700 mt-0.5", children: "PhonePe" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("gpay"), className: `flex flex-col items-center justify-center p-1.5 rounded-lg border transition-all cursor-pointer shadow-2xs ${upiSubOption === "gpay"
                                                                                        ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                                                                                        : "border-gray-200 bg-white hover:bg-blue-50"} active:scale-95`, title: "Open Google Pay directly", children: [_jsx("div", { className: "w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[8.5px] font-black text-blue-600 shadow-xs", children: "G" }), _jsx("span", { className: "text-[9px] font-bold text-gray-700 mt-0.5", children: "GPay" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("paytm"), className: `flex flex-col items-center justify-center p-1.5 rounded-lg border transition-all cursor-pointer shadow-2xs ${upiSubOption === "paytm"
                                                                                        ? "border-cyan-600 bg-cyan-50 ring-1 ring-cyan-600"
                                                                                        : "border-gray-200 bg-white hover:bg-cyan-50"} active:scale-95`, title: "Open Paytm app directly", children: [_jsx("div", { className: "w-6 h-6 rounded-full bg-[#002E6E] text-white flex items-center justify-center text-[8px] font-black shadow-xs", children: "P" }), _jsx("span", { className: "text-[9px] font-bold text-gray-700 mt-0.5", children: "Paytm" })] }), _jsxs("button", { type: "button", onClick: () => handleLaunchUpiApp("any"), className: `flex flex-col items-center justify-center p-1.5 rounded-lg border transition-all cursor-pointer shadow-2xs ${upiSubOption === "any"
                                                                                        ? "border-[#5B21F5] bg-purple-100/60 ring-1 ring-[#5B21F5]"
                                                                                        : "border-gray-200 bg-white hover:bg-purple-50"} active:scale-95`, title: "Choose any installed UPI app", children: [_jsx("div", { className: "w-6 h-6 rounded-full bg-gradient-to-tr from-[#5B21F5] to-[#8B5CF6] text-white flex items-center justify-center text-[9px] font-bold shadow-xs", children: "\u26A1" }), _jsx("span", { className: "text-[9px] font-bold text-gray-700 mt-0.5", children: "Other UPI" })] })] })] })] }))] }), _jsxs("div", { className: `rounded-xl border transition-all overflow-hidden ${method === "card" ? "border-purple-300 bg-purple-50/40" : "border-gray-200 bg-gray-50/60"}`, children: [_jsxs("button", { type: "button", onClick: () => toggleSection("card", "card"), className: "w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-pointer transition-colors", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: "w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shadow-2xs flex-shrink-0", children: "\uD83D\uDCB3" }), _jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [_jsx("span", { className: "text-xs font-bold text-gray-800 block", children: "Credit / Debit / ATM Card" }), _jsx("span", { className: "text-[8px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 px-1 py-0.1 rounded", children: "Coming Soon (Razorpay)" })] }), _jsx("p", { className: "text-[9px] sm:text-[9.5px] text-gray-500 leading-tight", children: "RuPay, Visa, Mastercard (Interactive 3D Card)" })] })] }), _jsxs("div", { className: "flex items-center gap-1.5 ml-2", children: [_jsx("span", { className: "text-[10px] text-gray-400 font-bold", children: "\uD83D\uDD12" }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: `w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${openSection === "card" ? "rotate-180 text-[#5B21F5]" : ""}`, children: _jsx("path", { d: "M19 9l-7 7-7-7", strokeLinecap: "round", strokeLinejoin: "round" }) })] })] }), openSection === "card" && (_jsx("div", { className: "p-2.5 border-t border-gray-200 space-y-1.5 animate-fade-in bg-white/70", children: _jsxs("div", { className: "space-y-1.5", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "payment-card-number", className: "block text-[9px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider", children: "Card Number" }), _jsx("input", { id: "payment-card-number", type: "text", maxLength: 19, value: cardNumber, onChange: (e) => {
                                                                                    const v = e.target.value.replace(/\D/g, "").slice(0, 16);
                                                                                    setCardNumber(v.replace(/(\d{4})(?=\d)/g, "$1 "));
                                                                                }, placeholder: "4532 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 8892", className: "w-full px-2.5 py-1 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-md text-[11px] font-mono text-[#1A1A2E] outline-none transition-colors" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "payment-card-holder", className: "block text-[9px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider", children: "Cardholder Name" }), _jsx("input", { id: "payment-card-holder", type: "text", value: cardHolder, onChange: (e) => setCardHolder(e.target.value.toUpperCase()), placeholder: "e.g. RAMESH KUMAR", className: "w-full px-2.5 py-1 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-md text-[11px] uppercase tracking-wide text-[#1A1A2E] outline-none transition-colors" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-2", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "payment-card-expiry", className: "block text-[9px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider", children: "Valid Thru (MM/YY)" }), _jsx("input", { id: "payment-card-expiry", type: "text", maxLength: 5, value: cardExpiry, onChange: (e) => {
                                                                                            let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                                                                                            if (v.length >= 2)
                                                                                                v = v.slice(0, 2) + "/" + v.slice(2);
                                                                                            setCardExpiry(v);
                                                                                        }, placeholder: "MM/YY", className: "w-full px-2.5 py-1 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-md text-[11px] font-mono text-center text-[#1A1A2E] outline-none transition-colors" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "payment-card-cvv", className: "block text-[9px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider", children: "CVV (3 Digits)" }), _jsx("input", { id: "payment-card-cvv", type: "password", maxLength: 4, value: cardCvv, onFocus: () => setIsCardFlipped(true), onBlur: () => setIsCardFlipped(false), onChange: (e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4)), placeholder: "\u2022\u2022\u2022", className: "w-full px-2.5 py-1 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-md text-[11px] font-mono text-center text-[#1A1A2E] outline-none transition-colors" })] })] })] }) }))] }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-gray-50/60 opacity-80 transition-all overflow-hidden", children: [_jsxs("button", { type: "button", onClick: () => toggleSection("netbanking", "netbanking"), className: "w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-pointer transition-colors", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: "w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shadow-2xs flex-shrink-0", children: "\uD83C\uDFE6" }), _jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [_jsx("span", { className: "text-xs font-bold text-gray-700 block", children: "Net Banking" }), _jsx("span", { className: "text-[8px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 px-1 py-0.1 rounded", children: "Coming Soon (Razorpay)" })] }), _jsx("p", { className: "text-[9px] sm:text-[9.5px] text-gray-500 leading-tight", children: "SBI, HDFC, ICICI, Axis & others" })] })] }), _jsx("span", { className: "text-[10px] text-gray-400 font-bold ml-2", children: "\uD83D\uDD12" })] }), openSection === "netbanking" && (_jsx("div", { className: "p-2 border-t border-gray-200 space-y-1.5 bg-white/70 animate-fade-in", children: _jsx("div", { className: "grid grid-cols-2 gap-1.5 text-xs", children: ["SBI", "HDFC", "ICICI", "Axis"].map((bank) => (_jsxs("button", { type: "button", onClick: () => setSelectedBank(bank), className: `p-1.5 rounded-md border text-left font-bold transition-all cursor-pointer text-[10.5px] ${selectedBank === bank
                                                                        ? "border-[#5B21F5] bg-purple-50 text-[#5B21F5]"
                                                                        : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"}`, children: [bank, " Bank"] }, bank))) }) }))] }), _jsx("div", { className: "rounded-xl border border-gray-200 bg-gray-50/60 opacity-80 transition-all overflow-hidden", children: _jsxs("button", { type: "button", onClick: () => toggleSection("wallet", "wallet"), className: "w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-pointer transition-colors", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: "w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold shadow-2xs flex-shrink-0", children: "\uD83D\uDC5B" }), _jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "flex items-center gap-1.5 flex-wrap", children: [_jsx("span", { className: "text-xs font-bold text-gray-700", children: "MohallShop Wallet" }), _jsx("span", { className: "text-[8px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 px-1 py-0.1 rounded", children: "Coming Soon (Razorpay)" })] }), _jsxs("p", { className: "text-[9px] sm:text-[9.5px] text-gray-500 leading-tight", children: ["Balance: \u20B9", walletBalance.toFixed(2), " (Unavailable)"] })] })] }), _jsx("span", { className: "text-[10px] text-gray-400 font-bold ml-2", children: "\uD83D\uDD12" })] }) }), _jsxs("div", { className: "rounded-xl border border-gray-200 bg-gray-50/60 transition-all overflow-hidden mb-2", children: [_jsxs("button", { type: "button", onClick: () => setIsGiftCardOpen((prev) => !prev), className: "w-full p-2 flex items-center justify-between text-left cursor-pointer hover:bg-gray-100/70 transition-colors", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "w-6 h-6 rounded-md bg-purple-100 text-[#5B21F5] flex items-center justify-center text-xs font-bold", children: "\uD83C\uDF81" }), _jsx("span", { className: "text-xs font-bold text-gray-800", children: "Have a Gift Card / Voucher?" })] }), _jsx("span", { className: "text-[10.5px] text-[#5B21F5] font-extrabold", children: isGiftCardOpen ? "Hide" : "Apply" })] }), isGiftCardOpen && (_jsxs("div", { className: "p-2 border-t border-gray-200 bg-white space-y-1.5 animate-fade-in", children: [_jsxs("div", { className: "flex gap-1.5", children: [_jsx("input", { type: "text", value: giftCardCode, onChange: (e) => setGiftCardCode(e.target.value.toUpperCase()), placeholder: "Enter Gift Card code", className: "flex-1 px-2.5 py-1.5 bg-[#FAF9FF] border border-[#DDD6FE] rounded-lg text-xs font-mono uppercase text-[#1A1A2E] outline-none focus:border-[#5B21F5]" }), _jsx("button", { type: "button", onClick: handleApplyGiftCard, className: "px-3 py-1.5 bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white font-bold text-xs rounded-lg transition-all cursor-pointer", children: "Apply" })] }), giftCardMsg && (_jsx("p", { className: `text-[10px] font-bold ${giftCardApplied ? "text-emerald-600" : "text-rose-600"}`, children: giftCardMsg }))] }))] })] }), _jsxs("div", { className: "mt-auto pt-2 border-t border-gray-100 flex-shrink-0", children: [_jsxs("div", { className: "mb-2 p-1.5 rounded-lg bg-purple-50/70 border border-purple-100/80 flex items-center justify-between text-[10px]", children: [_jsxs("div", { className: "flex items-center gap-1.5 text-gray-700 truncate", children: [_jsx("span", { className: "text-[#5B21F5] font-bold", children: isWalletTopUp ? "👛" : "🏪" }), _jsx("span", { className: "truncate font-medium", children: isWalletTopUp ? "MohallShop Customer Wallet" : shopName })] }), _jsx("span", { className: "text-[9.5px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex-shrink-0", children: isWalletTopUp ? "Instant Credit" : "Verified Store" })] }), _jsx("button", { type: "button", onClick: handlePay, disabled: loading, className: "w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] disabled:opacity-50 text-white font-extrabold py-2.5 px-4 rounded-xl shadow-md shadow-[#5B21F5]/20 flex items-center justify-center gap-2 transition-all cursor-pointer text-xs sm:text-[13px] font-display active:scale-[0.99]", children: loading ? (_jsxs(_Fragment, { children: [_jsxs("svg", { className: "animate-spin h-3.5 w-3.5 text-white", viewBox: "0 0 24 24", fill: "none", children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8v8H4z" })] }), _jsx("span", { children: isWalletTopUp ? "Authorizing Recharge..." : "Authorizing Order..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: isWalletTopUp
                                                                    ? method === "upi"
                                                                        ? `Confirm Top-Up (Paid via UPI ₹${total.toLocaleString("en-IN")})`
                                                                        : `Add ₹${total.toLocaleString("en-IN")} to Wallet`
                                                                    : method === "cod"
                                                                        ? `Confirm Order (₹${total.toLocaleString("en-IN")} on Delivery)`
                                                                        : method === "upi"
                                                                            ? `Confirm Order (Paid via UPI ₹${total.toLocaleString("en-IN")})`
                                                                            : `Pay ₹${total.toLocaleString("en-IN")}` }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "w-4 h-4", children: _jsx("path", { d: "M5 12h14M12 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) })] })) }), _jsxs("div", { className: "flex items-center justify-center gap-1.5 sm:gap-2 mt-2 text-[9px] sm:text-[9.5px] text-[#7C6FA0] flex-wrap select-none", children: [_jsx("span", { children: "\uD83D\uDD12 256-Bit SSL" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "RBI Authorized PG" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "PCI-DSS Level 1" }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: "Doorstep Inspection" })] })] })] })] })] }) })] }));
}
