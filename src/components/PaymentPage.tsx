import React, { useState, useRef } from "react";
import type { Address, CartItem, OrderRecord, User } from "@/types";
import { apiCreateOrder } from "@/lib/api";
import { paymentService, type PaymentMethod } from "@/lib/payment";
import type { DeliverySelection } from "./DeliveryOptionsSelector";
import PaymentConfirmation from "./PaymentConfirmation";
import InteractivePaymentCard from "./InteractivePaymentCard";
import PaymentProcessingModal, { type PaymentStatus } from "./PaymentProcessingModal";
import { getWalletData } from "@/lib/wallet";

type Props = {
  cartItems: CartItem[];
  user: User | null;
  selectedAddress: Address;
  deliverySelection?: DeliverySelection;
  selectedPaymentMethod?: PaymentMethod;
  onSelectPaymentMethod?: (method: PaymentMethod) => void;
  onBackToCheckout: () => void;
  onPaymentSuccess: (order: OrderRecord, orderId: number, orderNumber: string) => void;
  onContinueShopping?: () => void;
};

type Section = "upi" | "card" | "wallet" | "netbanking" | "cod" | null;

export default function PaymentPage({
  cartItems,
  user,
  selectedAddress,
  deliverySelection,
  selectedPaymentMethod = "cod",
  onSelectPaymentMethod,
  onBackToCheckout,
  onPaymentSuccess,
  onContinueShopping,
}: Props) {
  const [openSection, setOpenSection] = useState<Section>("cod");
  const [method, setMethod] = useState<PaymentMethod>("cod");
  const [upiSubOption, setUpiSubOption] = useState<"qr" | "phonepe" | "gpay" | "paytm" | "id">("phonepe");
  const [upiId, setUpiId] = useState("");

  // Card form state & 3D flip animation
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState(
    user?.name || selectedAddress?.receiver_name || selectedAddress?.name || "Customer Name"
  );
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Net banking state
  const [selectedBank, setSelectedBank] = useState("SBI");

  // Status & Processing State
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<PaymentStatus>("idle");
  const [processingError, setProcessingError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [confirmedOrderId, setConfirmedOrderId] = useState<number | string>("");
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState<string>("");
  const orderCreatedRef = useRef(false);

  const [idempotencyKey] = useState(
    () => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  );

  const delivery =
    deliverySelection ||
    ({
      type: "instant",
      effectiveDateLabel: "Today",
      effectiveTimeLabel: "10:00 AM – 12:00 PM",
      summaryLabel: "10–15 mins",
    } as DeliverySelection);

  // Financial Calculations
  const subtotal = cartItems.reduce(
    (sum, item) => sum + Math.max(0, Number(item.price) || 0) * Math.max(1, Number(item.qty) || 1),
    0
  );
  const deliveryFee = delivery.type === "pickup" || subtotal >= 199 || !subtotal ? 0 : 40;
  const packagingFee = delivery.type === "pickup" || !subtotal ? 0 : 7;
  const platformFee = subtotal > 0 ? 6 : 0;
  const total = subtotal + deliveryFee + packagingFee + platformFee;
  const walletData = getWalletData(user?.id);
  const walletBalance = walletData.balance;

  const toggleSection = (section: Section, paymentMethod: PaymentMethod) => {
    setOpenSection((prev) => (prev === section ? null : section));
    setMethod(paymentMethod);
    onSelectPaymentMethod?.(paymentMethod);
    if (paymentMethod !== "cod") {
      setError("Note: Online payment methods (Card, UPI) are in preview mode pending Razorpay integration. Please select Cash on Delivery (COD) to place your order.");
    } else {
      setError("");
    }
  };

  const handleLaunchUpiApp = (_app: "phonepe" | "gpay" | "paytm" | "any") => {
    setError("Online payment via UPI is temporarily unavailable pending Razorpay integration. Please select Cash on Delivery (COD).");
  };

  const handlePay = async () => {
    if (orderCreatedRef.current || loading) return;
    setError("");

    if (!cartItems.length) {
      setError("Your cart is empty. Please add items before proceeding.");
      return;
    }

    if (method !== "cod") {
      setError("Online payment methods (UPI, Card, Net Banking) are temporarily unavailable pending Razorpay gateway integration. Please place your order using Cash on Delivery (COD).");
      setMethod("cod");
      setOpenSection("cod");
      return;
    }

    setLoading(true);
    setProcessingStatus("processing");
    setProcessingError("");

    try {
      const customerName =
        selectedAddress?.receiver_name || selectedAddress?.name || user?.name || "Customer";
      const customerPhone =
        selectedAddress?.receiver_phone || selectedAddress?.phone || user?.mobile || "9999999999";

      // 1. Create Payment Order Session
      const session = await paymentService.createPaymentOrder({
        amount: total,
        customerName,
        customerPhone,
      });

      // 2. Transition processing modal to verifying state
      setProcessingStatus("verifying");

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

      // 5. Create actual Order record in Supabase / SQLite
      const response = await apiCreateOrder({
        userId: user?.id,
        idempotencyKey,
        shopName: cartItems[0]?.shop || "Mohalla Kirana",
        shopAddress: "Main Market, Civil Lines, Morena",
        shopPhone: "+91 98260 12345",
        shopImage: cartItems[0]?.img || "/images/1604719312566-8912e9227c6a.jpg",
        items: cartItems,
        itemsTotal: subtotal,
        deliveryFee,
        packagingFee,
        platformFee,
        discount: 0,
        taxes: 0,
        total,
        paymentMethod: "cod",
        paymentStatus: "pending",
        deliveryAddress: selectedAddress,
        deliveryOption: delivery.type,
        scheduledSlot:
          delivery.type === "instant"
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
    } catch (err: any) {
      orderCreatedRef.current = false;
      const isCancel = err?.message?.toLowerCase()?.includes("cancel");
      setProcessingStatus(isCancel ? "cancelled" : "failed");
      setProcessingError(err?.message || "Payment could not be completed. Please try again.");
      setError(err?.message || "Payment could not be completed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Render animated thermal receipt payment confirmation if order is successfully verified and created
  if (confirmedOrder) {
    return (
      <PaymentConfirmation
        order={confirmedOrder}
        onViewOrder={() => {
          onPaymentSuccess(
            confirmedOrder,
            Number(confirmedOrderId) || confirmedOrder.id,
            confirmedOrderNumber || confirmedOrder.order_number
          );
        }}
        onContinueShopping={() => {
          if (onContinueShopping) {
            onContinueShopping();
          } else {
            onPaymentSuccess(
              confirmedOrder,
              Number(confirmedOrderId) || confirmedOrder.id,
              confirmedOrderNumber || confirmedOrder.order_number
            );
          }
        }}
      />
    );
  }

  const shopName = cartItems[0]?.shop || "Mohalla Kirana Store";

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 lg:px-6 py-1.5 sm:py-3 text-[#1A1A2E] font-sans antialiased animate-fade-in">
      {/* ─── Method-Specific Payment Processing & Status Modal ─── */}
      <PaymentProcessingModal
        isOpen={processingStatus !== "idle"}
        method={method}
        status={processingStatus}
        amount={total}
        shopName={shopName}
        errorMessage={processingError}
        onRetry={() => {
          setProcessingStatus("idle");
          handlePay();
        }}
        onCancel={() => {
          setProcessingStatus("idle");
        }}
      />

      {/* ════════════════════════════════════════════════════════════════
          A. PAYMENT STEP HEADER (Compact - No redundant back button)
         ════════════════════════════════════════════════════════════════ */}
      <div className="mb-2 sm:mb-2.5">
        <header className="px-3.5 sm:px-5 py-2 sm:py-2.5 bg-white rounded-xl sm:rounded-2xl border border-[#E4E0F5] shadow-xs flex items-center justify-between">
          <div className="min-w-0">
            <span className="text-[9.5px] font-bold text-[#7C6FA0] tracking-wider uppercase block leading-none">
              Step 3 of 3
            </span>
            <h1 className="text-sm sm:text-base font-black text-[#1A1A2E] tracking-tight leading-snug truncate font-display">
              Payment
            </h1>
          </div>

          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold border border-emerald-200 shadow-2xs">
            <span>🛡️</span>
            <span>100% RBI Certified & Safe</span>
          </div>
        </header>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          B. MAIN PAYMENT CONTAINER (UNIFIED 2-PANEL CARD FOR TABLETS & DESKTOPS)
         ════════════════════════════════════════════════════════════════ */}
      <main className="bg-white rounded-2xl sm:rounded-3xl border border-[#E4E0F5] shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch min-h-0">
          
          {/* ════════════════════════════════════════════════════════════
              LEFT PAYMENT SHOWCASE PANEL (Full-panel blue/purple background)
              - On Tablets (md:) & Desktops: Shows full showcase stage + bill breakdown
              - On Mobile (< md): Animation stage hidden per user request; shows bill details
             ════════════════════════════════════════════════════════════ */}
          <div className="md:col-span-5 bg-gradient-to-b from-[#F2F6FE] via-[#EDF3FD] to-[#E5EDFB] border-b md:border-b-0 md:border-r border-[#DCE4F5] p-3.5 sm:p-4 md:p-5 flex flex-col justify-between relative">
            {/* Subtle background glows */}
            <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-[#5B21F5]/10 blur-xl pointer-events-none" />
            <div className="absolute -left-8 -top-8 w-40 h-40 rounded-full bg-blue-500/10 blur-xl pointer-events-none" />

            {/* Animation Showcase Stage - Hidden on Mobile (< md), visible on Tablet & Desktop (md:) */}
            <div className="hidden md:block relative z-10 space-y-3">
              {/* Showcase Stage Header Badge */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B21F5] bg-white/90 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-purple-100 shadow-2xs">
                  {method === "card"
                    ? "Interactive Card Stage"
                    : method === "upi"
                    ? "Instant UPI Showcase"
                    : method === "netbanking"
                    ? "Net Banking Stage"
                    : method === "wallet"
                    ? "Digital Wallet"
                    : "Doorstep Cash & UPI"}
                </span>

                <span className="text-[10px] font-bold text-[#7C6FA0] flex items-center gap-1 bg-white/80 px-2 py-0.5 rounded-full border border-purple-50">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>256-Bit SSL</span>
                </span>
              </div>

              {/* Showcase Visual / Animation Area */}
              <div className="w-full">
                {/* 1. CASH ON DELIVERY STAGE (Active default) */}
                {method === "cod" && (
                  <div className="bg-white/95 backdrop-blur-xs rounded-xl p-3 sm:p-3.5 border border-emerald-100 shadow-xs text-center space-y-2 animate-fade-in">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl mx-auto shadow-2xs border border-emerald-200">
                      🛵
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-xs sm:text-sm text-[#1A1A2E]">
                        Pay ₹{total} at Your Doorstep
                      </h3>
                      <p className="text-[11px] text-[#7C6FA0] mt-0.5 leading-snug">
                        Inspect items first upon delivery. Pay cash or scan the delivery rider's UPI QR code.
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <span>✓</span>
                      <span>Zero Advance Payment Required</span>
                    </div>
                  </div>
                )}

                {/* 2. CARD STAGE */}
                {method === "card" && (
                  <div className="w-full space-y-2 animate-fade-in">
                    <div className="transform scale-90 sm:scale-95 origin-center">
                      <InteractivePaymentCard
                        cardNumber={cardNumber}
                        cardHolder={cardHolder}
                        cardExpiry={cardExpiry}
                        cardCvv={cardCvv}
                        isFlipped={isCardFlipped}
                      />
                    </div>
                    <div className="text-center">
                      <span className="text-[10px] text-[#7C6FA0] font-medium bg-white/80 px-2.5 py-0.5 rounded-full border border-purple-100 inline-block shadow-2xs">
                        {isCardFlipped
                          ? "🔄 Viewing Security Panel"
                          : "💡 Tip: Click CVV input to flip card in 3D"}
                      </span>
                    </div>
                  </div>
                )}

                {/* 3. UPI STAGE */}
                {method === "upi" && (
                  <div className="bg-white/95 backdrop-blur-xs rounded-xl p-3 border border-purple-100 shadow-xs text-center space-y-2 animate-fade-in">
                    <div className="w-9 h-9 rounded-xl bg-[#5f259f] text-white flex items-center justify-center text-base font-black mx-auto shadow-xs">
                      पे
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-xs sm:text-sm text-[#1A1A2E]">
                        UPI Payment Showcase
                      </h3>
                      <p className="text-[10.5px] text-[#7C6FA0]">
                        Amount: <span className="font-extrabold text-[#5B21F5]">₹{total}</span> • Direct Bank Transfer
                      </p>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 pt-0.5">
                      <span className="px-2 py-0.5 rounded-lg bg-[#5f259f]/10 text-[#5f259f] font-bold text-[10.5px]">पे PhonePe</span>
                      <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 font-bold text-[10.5px]">🇬 GPay</span>
                      <span className="px-2 py-0.5 rounded-lg bg-cyan-50 text-cyan-800 font-bold text-[10.5px]">🅿️ Paytm</span>
                    </div>
                  </div>
                )}

                {/* 4. NET BANKING STAGE */}
                {method === "netbanking" && (
                  <div className="bg-white/95 backdrop-blur-xs rounded-xl p-3 border border-blue-100 shadow-xs text-center space-y-2 animate-fade-in">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg mx-auto shadow-2xs border border-blue-100">
                      🏦
                    </div>
                    <h3 className="font-display font-extrabold text-xs sm:text-sm text-[#1A1A2E]">
                      {selectedBank} Net Banking
                    </h3>
                    <p className="text-[10.5px] text-[#7C6FA0]">
                      256-Bit SSL Encrypted Direct Net Banking Portal
                    </p>
                  </div>
                )}

                {/* 5. WALLET STAGE */}
                {method === "wallet" && (
                  <div className="bg-white/95 backdrop-blur-xs rounded-xl p-3 border border-amber-200 shadow-xs text-center space-y-2 animate-fade-in">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-lg mx-auto shadow-2xs border border-amber-200">
                      👛
                    </div>
                    <h3 className="font-display font-extrabold text-xs sm:text-sm text-[#1A1A2E]">
                      MohallaMart Digital Wallet
                    </h3>
                    <p className="text-[10.5px] text-[#7C6FA0]">
                      Current Balance: <span className="font-extrabold text-amber-700">₹{walletBalance.toFixed(2)}</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Supported Payment Apps Indicator */}
              <div className="flex items-center justify-center gap-1.5 flex-wrap pt-0.5">
                <span className="text-[9.5px] font-bold text-[#7C6FA0] mr-1">Supported:</span>
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-gray-700 border border-gray-200/60 shadow-2xs">UPI</span>
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-[#5f259f] border border-gray-200/60 shadow-2xs">PhonePe</span>
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-blue-600 border border-gray-200/60 shadow-2xs">GPay</span>
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-[#002E6E] border border-gray-200/60 shadow-2xs">Paytm</span>
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-emerald-700 border border-gray-200/60 shadow-2xs">Cash</span>
              </div>
            </div>

            {/* ─── PAYMENT DETAILS / BILL DETAILS CARD (Resting over the SAME left background) ─── */}
            <div className="relative z-10 mt-2 md:mt-3.5 bg-white/95 backdrop-blur-xs rounded-xl p-3 sm:p-3.5 border border-[#D8E1F3] shadow-xs space-y-2">
              <div className="flex items-center justify-between pb-1.5 border-b border-[#F0EEFF]">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">🧾</span>
                  <h2 className="font-display font-extrabold text-xs sm:text-sm text-[#1A1A2E]">
                    Payment Details
                  </h2>
                </div>
                <span className="text-[9.5px] font-bold text-[#5B21F5] bg-[#EDE9FE] px-2 py-0.2 rounded-full">
                  Verified Order
                </span>
              </div>

              {/* Line items */}
              <div className="space-y-1.5 text-[11px] sm:text-xs text-[#524B66]">
                <div className="flex items-center justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-[#1A1A2E]">₹{subtotal}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <span>Delivery Partner Fee</span>
                    {deliveryFee === 0 && (
                      <span className="text-[9px] font-black text-[#15803D] bg-[#DCFCE7] px-1.2 py-0.1 rounded">
                        FREE
                      </span>
                    )}
                  </span>
                  <span className={`font-bold ${deliveryFee === 0 ? "text-[#15803D]" : "text-[#1A1A2E]"}`}>
                    {deliveryFee === 0 ? "₹0 (Free)" : `₹${deliveryFee}`}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Packaging & Safe Bag</span>
                  <span className="font-bold text-[#1A1A2E]">₹{packagingFee}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Handling & Platform Fee</span>
                  <span className="font-bold text-[#1A1A2E]">₹{platformFee}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span>GST & Local Taxes</span>
                  <span className="font-bold text-[#15803D]">Included</span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Special Mohalla Discount</span>
                  <span className="font-bold text-[#15803D]">-₹0</span>
                </div>
              </div>

              {/* Total Row */}
              <div className="pt-2 border-t border-[#F0EEFF] flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] text-[#7C6FA0] block font-semibold leading-tight">
                    Total Amount Payable
                  </span>
                  <span className="text-[9px] text-emerald-600 font-bold">
                    ✓ All charges included
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-lg sm:text-xl font-black text-[#5B21F5] font-display tracking-tight">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ════════════════════════════════════════════════════════════
              RIGHT PAYMENT METHOD PANEL (White background, compact)
             ════════════════════════════════════════════════════════════ */}
          <div className="md:col-span-7 p-3.5 sm:p-4 md:p-5 flex flex-col justify-between space-y-3 bg-white">
            <div className="space-y-2.5">
              {/* Header */}
              <div className="flex items-center justify-between pb-1.5 border-b border-[#F0EEFF]">
                <h2 className="font-display font-black text-xs sm:text-sm text-[#1A1A2E] flex items-center gap-1.5">
                  <span>💳</span>
                  <span>Payment Method</span>
                </h2>
                <span className="text-[10px] font-bold text-[#7C6FA0]">
                  Select Option
                </span>
              </div>

              {/* Error Notification */}
              {error && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-[11px] rounded-xl flex items-center gap-2 animate-fade-in">
                  <span className="text-sm">⚠️</span>
                  <span className="font-semibold leading-tight">{error}</span>
                </div>
              )}

              {/* C1. CASH ON DELIVERY (COD) - ACTIVE & DEFAULT */}
              <div className="rounded-xl border-2 border-emerald-600 bg-emerald-50/70 shadow-xs transition-all overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setOpenSection("cod");
                    setMethod("cod");
                    onSelectPaymentMethod?.("cod");
                    setError("");
                  }}
                  className="w-full p-2.5 sm:p-3 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-sm font-bold shadow-xs flex-shrink-0">
                      💵
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs sm:text-sm font-black text-[#1A1A2E]">
                          Cash on Delivery (COD)
                        </span>
                        <span className="text-[8.5px] font-extrabold bg-emerald-200 text-emerald-900 px-1.5 py-0.2 rounded-full">
                          Active & Available ✓
                        </span>
                      </div>
                      <p className="text-[10.5px] text-emerald-800 font-medium mt-0.5 leading-snug">
                        Pay with cash or UPI QR directly to the delivery rider at your doorstep. Zero advance payment.
                      </p>
                    </div>
                  </div>
                  <div className="w-4 h-4 rounded-full border-2 border-emerald-600 bg-emerald-600 flex items-center justify-center flex-shrink-0 shadow-xs ml-2">
                    <span className="text-white text-[8px] font-black">✓</span>
                  </div>
                </button>
              </div>

              {/* Online payment methods container */}
              <div className="space-y-1.5">
                {/* C2. UPI Option */}
                <div className={`rounded-xl border transition-all overflow-hidden ${
                  method === "upi" ? "border-purple-300 bg-purple-50/40" : "border-gray-200 bg-gray-50/60"
                }`}>
                  <button
                    type="button"
                    onClick={() => toggleSection("upi", "upi")}
                    className="w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-purple-100 text-[#5f259f] flex items-center justify-center text-xs font-black shadow-2xs flex-shrink-0">
                        पे
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-gray-800">
                            UPI (PhonePe, GPay, Paytm)
                          </span>
                          <span className="text-[8px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 px-1 py-0.1 rounded">
                            Coming Soon (Razorpay)
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-tight">
                          1-tap app pay or QR (Preview)
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <span className="text-xs text-gray-400 font-bold">🔒</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${
                          openSection === "upi" ? "rotate-180 text-[#5B21F5]" : ""
                        }`}
                      >
                        <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </button>

                  {openSection === "upi" && (
                    <div className="px-3 pb-2.5 pt-1 border-t border-gray-200 space-y-2 animate-fade-in">
                      <div className="grid grid-cols-4 gap-1.5 w-full">
                        <button type="button" onClick={() => handleLaunchUpiApp("phonepe")} className="flex flex-col items-center justify-center p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer">
                          <div className="w-5 h-5 rounded-full bg-[#5f259f] text-white flex items-center justify-center text-[9px] font-black">पे</div>
                          <span className="text-[9px] font-bold text-gray-600 mt-0.5">PhonePe</span>
                        </button>
                        <button type="button" onClick={() => handleLaunchUpiApp("gpay")} className="flex flex-col items-center justify-center p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer">
                          <div className="w-5 h-5 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[8px] font-black">G</div>
                          <span className="text-[9px] font-bold text-gray-600 mt-0.5">GPay</span>
                        </button>
                        <button type="button" onClick={() => handleLaunchUpiApp("paytm")} className="flex flex-col items-center justify-center p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer">
                          <div className="w-5 h-5 rounded-full bg-[#002E6E] text-white flex items-center justify-center text-[7px] font-black">P</div>
                          <span className="text-[9px] font-bold text-gray-600 mt-0.5">Paytm</span>
                        </button>
                        <button type="button" onClick={() => handleLaunchUpiApp("any")} className="flex flex-col items-center justify-center p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer">
                          <div className="w-5 h-5 rounded-full bg-purple-200 text-purple-700 flex items-center justify-center text-[9px] font-bold">⚡</div>
                          <span className="text-[9px] font-bold text-gray-600 mt-0.5">Any UPI</span>
                        </button>
                      </div>
                      <div>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@okhdfcbank"
                          className="w-full px-2.5 py-1.5 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-lg text-[11px] text-gray-800 font-medium outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* C3. Card Payment Option */}
                <div className={`rounded-xl border transition-all overflow-hidden ${
                  method === "card" ? "border-purple-300 bg-purple-50/40" : "border-gray-200 bg-gray-50/60"
                }`}>
                  <button
                    type="button"
                    onClick={() => toggleSection("card", "card")}
                    className="w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shadow-2xs flex-shrink-0">
                        💳
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-gray-800 block">
                            Credit / Debit / ATM Card
                          </span>
                          <span className="text-[8px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 px-1 py-0.1 rounded">
                            Coming Soon (Razorpay)
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-tight">
                          RuPay, Visa, Mastercard (Interactive 3D Card)
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <span className="text-xs text-gray-400 font-bold">🔒</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${
                          openSection === "card" ? "rotate-180 text-[#5B21F5]" : ""
                        }`}
                      >
                        <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </button>

                  {openSection === "card" && (
                    <div className="px-3 pb-3 pt-2 border-t border-gray-200 space-y-2.5 animate-fade-in">
                      {/* 3D Card Animation Stage on Mobile (< md) */}
                      <div className="block md:hidden pb-1">
                        <div className="transform scale-[0.82] sm:scale-90 origin-center -my-2">
                          <InteractivePaymentCard
                            cardNumber={cardNumber}
                            cardHolder={cardHolder}
                            cardExpiry={cardExpiry}
                            cardCvv={cardCvv}
                            isFlipped={isCardFlipped}
                          />
                        </div>
                        <div className="text-center mt-1">
                          <span className="text-[9.5px] text-[#7C6FA0] font-medium bg-white/90 px-2.5 py-0.5 rounded-full border border-purple-100 inline-block shadow-2xs">
                            {isCardFlipped
                              ? "🔄 Viewing Security Panel (CVV)"
                              : "💡 Tip: Click CVV input below to flip card in 3D"}
                          </span>
                        </div>
                      </div>

                      {/* Card Details Inputs (Editable and interactive) */}
                      <div className="space-y-2 pt-1">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                            Card Number
                          </label>
                          <input
                            type="text"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => {
                              const v = e.target.value.replace(/\D/g, "").slice(0, 16);
                              const formatted = v.match(/.{1,4}/g)?.join(" ") || v;
                              setCardNumber(formatted);
                            }}
                            placeholder="4532 •••• •••• ••••"
                            className="w-full px-2.5 py-1.5 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-lg text-xs font-mono tracking-wider text-[#1A1A2E] outline-none transition-colors"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                            Cardholder Name
                          </label>
                          <input
                            type="text"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                            placeholder="e.g. RAMESH KUMAR"
                            className="w-full px-2.5 py-1.5 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-lg text-xs uppercase tracking-wide text-[#1A1A2E] outline-none transition-colors"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                              Valid Thru (MM/YY)
                            </label>
                            <input
                              type="text"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => {
                                let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                                if (v.length >= 2) v = v.slice(0, 2) + "/" + v.slice(2);
                                setCardExpiry(v);
                              }}
                              placeholder="MM/YY"
                              className="w-full px-2.5 py-1.5 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-lg text-xs font-mono text-center text-[#1A1A2E] outline-none transition-colors"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                              CVV (3 Digits)
                            </label>
                            <input
                              type="password"
                              maxLength={4}
                              value={cardCvv}
                              onFocus={() => setIsCardFlipped(true)}
                              onBlur={() => setIsCardFlipped(false)}
                              onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                              placeholder="•••"
                              className="w-full px-2.5 py-1.5 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-lg text-xs font-mono text-center text-[#1A1A2E] outline-none transition-colors"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* C4. Net Banking Option */}
                <div className="rounded-xl border border-gray-200 bg-gray-50/60 opacity-70 transition-all overflow-hidden cursor-not-allowed">
                  <button
                    type="button"
                    onClick={() => toggleSection("netbanking", "netbanking")}
                    className="w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-not-allowed transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shadow-2xs flex-shrink-0">
                        🏦
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-gray-700 block">
                            Net Banking
                          </span>
                          <span className="text-[8px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 px-1 py-0.1 rounded">
                            Coming Soon (Razorpay)
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-tight">
                          SBI, HDFC, ICICI & others
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400 font-bold ml-2">🔒</span>
                  </button>
                </div>

                {/* C5. MohallaMart Wallet */}
                <div className="rounded-xl border border-gray-200 bg-gray-50/60 opacity-70 transition-all overflow-hidden cursor-not-allowed">
                  <button
                    type="button"
                    onClick={() => toggleSection("wallet", "wallet")}
                    className="w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-not-allowed transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold shadow-2xs flex-shrink-0">
                        👛
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-gray-700">
                            MohallaMart Wallet
                          </span>
                          <span className="text-[8px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 px-1 py-0.1 rounded">
                            Coming Soon (Razorpay)
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 leading-tight">
                          Balance: ₹{walletBalance.toFixed(2)} (Temporarily unavailable)
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400 font-bold ml-2">🔒</span>
                  </button>
                </div>
              </div>

              {/* Compact Delivery Destination Bar */}
              <div className="px-3 py-1.5 bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl flex items-center justify-between text-[11px] text-[#524B66]">
                <div className="flex items-center gap-2 min-w-0">
                  <span>🏪</span>
                  <span className="truncate font-semibold text-[#1A1A2E]">{shopName}</span>
                  <span className="text-[#7C6FA0]">•</span>
                  <span className="truncate text-[#7C6FA0]">{cartItems.length} {cartItems.length === 1 ? "item" : "items"}</span>
                </div>
                <span className="font-bold text-[#5B21F5] flex-shrink-0 ml-2">
                  📍 {selectedAddress.area || selectedAddress.city || "Doorstep"}
                </span>
              </div>
            </div>

            {/* Final Payment CTA */}
            <div className="space-y-1.5 pt-1">
              <button
                type="button"
                onClick={handlePay}
                disabled={loading}
                className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] disabled:opacity-50 text-white font-extrabold py-2.5 sm:py-3 px-4 rounded-xl shadow-md shadow-[#5B21F5]/20 flex items-center justify-center gap-2 transition-all cursor-pointer text-xs sm:text-sm font-display active:scale-[0.99]"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Authorizing Order...</span>
                  </>
                ) : (
                  <>
                    <span>
                      {method === "cod"
                        ? `Confirm Order (₹${total} on Delivery)`
                        : `Pay ₹${total.toLocaleString("en-IN")} Securely`}
                    </span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      className="w-4 h-4"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[9.5px] sm:text-[10px] text-[#7C6FA0] text-center">
                <span>🔒 256-Bit SSL</span>
                <span>•</span>
                <span>RBI Authorized PG</span>
                <span>•</span>
                <span>PCI-DSS Level 1</span>
                <span>•</span>
                <span>Doorstep Inspection</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
