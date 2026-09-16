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
  selectedPaymentMethod = "upi",
  onSelectPaymentMethod,
  onBackToCheckout,
  onPaymentSuccess,
  onContinueShopping,
}: Props) {
  const [openSection, setOpenSection] = useState<Section>(
    selectedPaymentMethod === "cod" ? "cod" : selectedPaymentMethod === "card" ? "card" : "upi"
  );
  const [method, setMethod] = useState<PaymentMethod>(
    selectedPaymentMethod === "cod" ? "cod" : selectedPaymentMethod === "card" ? "card" : "upi"
  );
  const [upiSubOption, setUpiSubOption] = useState<"qr" | "phonepe" | "gpay" | "paytm" | "id">("phonepe");
  const [upiId, setUpiId] = useState("");

  // Card form state & 3D flip animation
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState(
    user?.name || selectedAddress.receiver_name || selectedAddress.name || "Customer Name"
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
    if (openSection === section) {
      setOpenSection(null);
    } else {
      setOpenSection(section);
    }
    setMethod(paymentMethod);
    onSelectPaymentMethod?.(paymentMethod);
    setError("");
  };

  const handleLaunchUpiApp = (app: "phonepe" | "gpay" | "paytm" | "any") => {
    const pa = "6263266817@axl";
    const pn = encodeURIComponent("BHANU PRATAP JONWAR");
    const am = total;
    const tn = encodeURIComponent("MohallaMart Order");
    const baseParams = `pa=${pa}&pn=${pn}&mc=0000&mode=02&purpose=00&am=${am}&cu=INR&tn=${tn}`;

    let url = `upi://pay?${baseParams}`;
    if (app === "phonepe") {
      url = `phonepe://pay?${baseParams}`;
    } else if (app === "gpay") {
      url = `gpay://upi/pay?${baseParams}`;
    } else if (app === "paytm") {
      url = `paytmmp://pay?${baseParams}`;
    }

    try {
      window.location.href = url;
    } catch {
      window.location.href = `upi://pay?${baseParams}`;
    }
  };

  const handlePay = async () => {
    if (orderCreatedRef.current || loading) return;
    setError("");

    if (!cartItems.length) {
      setError("Your cart is empty. Please add items before proceeding.");
      return;
    }

    if (method === "upi" && upiSubOption === "id" && !upiId.includes("@")) {
      setError("Please enter a valid UPI ID (e.g. mobile@upi).");
      return;
    }

    if (method === "card") {
      const cleanCard = cardNumber.replace(/\s/g, "");
      if (cleanCard.length < 15 || cardExpiry.length < 5 || cardCvv.length < 3) {
        setError("Please enter complete and valid card details.");
        return;
      }
    }

    if (method === "wallet" && walletBalance < total) {
      setError(
        `Insufficient wallet balance (₹${walletBalance.toFixed(2)}). Please choose another payment method or add funds to your wallet.`
      );
      return;
    }

    setLoading(true);
    setProcessingStatus("processing");
    setProcessingError("");

    try {
      const customerName =
        selectedAddress.receiver_name || selectedAddress.name || user?.name || "Customer";
      const customerPhone =
        selectedAddress.receiver_phone || selectedAddress.phone || user?.mobile || "9999999999";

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
        paymentMethod: method,
        paymentStatus: method === "cod" ? "pending" : "paid",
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
    <div className="min-h-screen bg-[#F8F9FD] py-2 sm:py-6 text-[#1A1A2E] font-sans antialiased animate-fade-in">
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
          A. TOP HEADER (Existing MohallaMart Header System with Step 3)
         ════════════════════════════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mb-3 sm:mb-5">
        <header className="px-4 sm:px-6 py-3.5 bg-white rounded-2xl border border-[#E4E0F5] shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToCheckout}
              aria-label="Go Back"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white hover:bg-[#F0EEFF] text-[#5B21F5] flex items-center justify-center font-bold text-sm transition-all cursor-pointer shadow-2xs border border-[#E4E0F5] flex-shrink-0 active:scale-95"
              title="Go back to checkout"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="w-4 h-4"
              >
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-[#7C6FA0] tracking-wider uppercase block leading-tight">
                Step 3 of 3
              </span>
              <h1 className="text-base sm:text-lg font-black text-[#1A1A2E] tracking-tight leading-snug truncate font-display">
                Payment
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10.5px] font-bold border border-emerald-200 shadow-2xs">
            <span>🛡️</span>
            <span>100% RBI Certified & Safe</span>
          </div>
        </header>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          B. MAIN PAYMENT CONTAINER (DESKTOP FIRST 2-PANEL GRID)
         ════════════════════════════════════════════════════════════════ */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          {/* ════════════════════════════════════════════════════════════
              LEFT PANEL (55–60%):
              B1. PAYMENT ANIMATION STAGE
              B2. PAYMENT DETAILS / BILL BREAKDOWN
             ════════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            {/* ─── B1. PAYMENT ANIMATION STAGE ─── */}
            <div className="bg-gradient-to-br from-[#FAF9FF] via-[#F4F1FF] to-[#EDE8FF] rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-[#E4E0F5] shadow-xs relative overflow-hidden min-h-[290px] sm:min-h-[330px] flex flex-col justify-center items-center">
              {/* Subtle background glow circle */}
              <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-[#5B21F5]/10 blur-2xl pointer-events-none" />
              <div className="absolute -left-12 -top-12 w-48 h-48 rounded-full bg-blue-500/10 blur-2xl pointer-events-none" />

              {/* Stage Header Badge */}
              <div className="w-full flex items-center justify-between mb-4 relative z-10">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#5B21F5] bg-white/90 px-3 py-1 rounded-full border border-purple-100 shadow-2xs">
                  {method === "card"
                    ? "Interactive 3D Card Stage"
                    : method === "upi"
                    ? "Instant UPI Payment Stage"
                    : method === "netbanking"
                    ? "Bank-Grade Encryption Stage"
                    : method === "wallet"
                    ? "MohallaMart Digital Wallet"
                    : "Doorstep Cash & UPI Stage"}
                </span>

                <span className="text-[11px] font-bold text-[#7C6FA0] flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Encrypted Channel</span>
                </span>
              </div>

              {/* STAGE CONTENT ACCORDING TO SELECTED METHOD */}
              <div className="w-full relative z-10 my-auto flex flex-col items-center justify-center">
                {/* 1. CREDIT/DEBIT CARD STAGE (Interactive 3D Flip Card from Storyboard) */}
                {method === "card" && (
                  <div className="w-full space-y-3 animate-fade-in">
                    <InteractivePaymentCard
                      cardNumber={cardNumber}
                      cardHolder={cardHolder}
                      cardExpiry={cardExpiry}
                      cardCvv={cardCvv}
                      isFlipped={isCardFlipped}
                    />
                    <div className="text-center">
                      <span className="text-[10.5px] text-[#7C6FA0] font-medium bg-white/80 px-3 py-1 rounded-full border border-purple-100 inline-block shadow-2xs">
                        {isCardFlipped
                          ? "🔄 Viewing Security Panel (CVV / Magnetic Stripe)"
                          : "💡 Tip: Click CVV input to flip card in 3D"}
                      </span>
                    </div>
                  </div>
                )}

                {/* 2. UPI STAGE */}
                {method === "upi" && (
                  <div className="w-full max-w-sm mx-auto bg-white/95 backdrop-blur-md rounded-2xl p-5 border border-purple-100 shadow-sm text-center space-y-3.5 animate-fade-in">
                    <div className="w-12 h-12 rounded-2xl bg-[#5f259f] text-white flex items-center justify-center text-xl font-black mx-auto shadow-md">
                      पे
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-base text-[#1A1A2E]">
                        Scan with PhonePe, GPay, Paytm or Any UPI
                      </h3>
                      <p className="text-xs text-[#7C6FA0] mt-0.5">
                        Amount: <span className="font-extrabold text-[#5B21F5]">₹{total}</span> • Direct Bank Transfer
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("phonepe")}
                        className="px-3 py-1.5 rounded-xl bg-[#5f259f]/10 text-[#5f259f] font-bold text-xs hover:bg-[#5f259f]/20 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <span className="text-sm">पे</span> PhonePe
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("gpay")}
                        className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs hover:bg-blue-100 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <span className="text-sm">🇬</span> Google Pay
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("paytm")}
                        className="px-3 py-1.5 rounded-xl bg-cyan-50 text-cyan-800 font-bold text-xs hover:bg-cyan-100 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <span className="text-sm">🅿️</span> Paytm
                      </button>
                    </div>
                  </div>
                )}

                {/* 3. NET BANKING STAGE */}
                {method === "netbanking" && (
                  <div className="w-full max-w-sm mx-auto bg-white/95 backdrop-blur-md rounded-2xl p-5 border border-purple-100 shadow-sm text-center space-y-3 animate-fade-in">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto shadow-xs border border-blue-100">
                      🏦
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-base text-[#1A1A2E]">
                        {selectedBank} Net Banking
                      </h3>
                      <p className="text-xs text-[#7C6FA0] mt-0.5">
                        256-Bit SSL Encrypted Direct Net Banking Portal
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      <span>✓</span>
                      <span>Instant Confirmation via IMPS / NEFT</span>
                    </div>
                  </div>
                )}

                {/* 4. CASH ON DELIVERY STAGE */}
                {method === "cod" && (
                  <div className="w-full max-w-sm mx-auto bg-white/95 backdrop-blur-md rounded-2xl p-5 border border-purple-100 shadow-sm text-center space-y-3 animate-fade-in">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl mx-auto shadow-xs border border-emerald-100">
                      🛵
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-base text-[#1A1A2E]">
                        Pay ₹{total} at Your Doorstep
                      </h3>
                      <p className="text-xs text-[#7C6FA0] mt-0.5">
                        Inspect items first upon delivery. Pay cash or scan delivery rider's QR code.
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      <span>✓</span>
                      <span>Zero Upfront Online Payment Required</span>
                    </div>
                  </div>
                )}

                {/* 5. WALLET STAGE */}
                {method === "wallet" && (
                  <div className="w-full max-w-sm mx-auto bg-white/95 backdrop-blur-md rounded-2xl p-5 border border-amber-200 shadow-sm text-center space-y-3 animate-fade-in">
                    <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center text-2xl mx-auto shadow-xs border border-amber-200">
                      👛
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-base text-[#1A1A2E]">
                        MohallaMart Digital Wallet
                      </h3>
                      <p className="text-xs text-[#7C6FA0] mt-0.5">
                        Current Balance: <span className="font-extrabold text-amber-700">₹{walletBalance.toFixed(2)}</span>
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border bg-amber-50 text-amber-800 border-amber-200">
                      <span>⚡</span>
                      <span>1-Tap Instant Checkout</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ─── B2. PAYMENT DETAILS / BILL DETAILS CARD (Matching Reference Storyboard) ─── */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-[#E4E0F5] shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#F0EEFF]">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🧾</span>
                  <h2 className="font-display font-black text-sm sm:text-base text-[#1A1A2E]">
                    Payment Details
                  </h2>
                </div>
                <span className="text-[10.5px] font-bold text-[#5B21F5] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
                  Verified Order
                </span>
              </div>

              {/* Breakdown Table */}
              <div className="space-y-2.5 text-xs text-[#524B66]">
                <div className="flex items-center justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-[#1A1A2E]">₹{subtotal}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <span>Delivery Partner Fee</span>
                    {deliveryFee === 0 && (
                      <span className="text-[9.5px] font-black text-[#15803D] bg-[#DCFCE7] px-1.5 py-0.2 rounded">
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
              <div className="pt-3.5 border-t border-[#F0EEFF] flex items-baseline justify-between">
                <div>
                  <span className="text-xs text-[#7C6FA0] block font-medium">
                    Total Amount Payable
                  </span>
                  <span className="text-[10px] text-emerald-600 font-bold">
                    ✓ All taxes & charges included
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-2xl sm:text-3xl font-black text-[#5B21F5] font-display tracking-tight">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ════════════════════════════════════════════════════════════
              RIGHT PANEL (40–45%):
              C1. PAYMENT METHOD HEADER
              C2–C5. PAYMENT METHODS & FORM INPUTS
              C6. ORDER / CART SUMMARY
              D. FINAL PAYMENT CTA
             ════════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-5">
            {/* Error Notification */}
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl flex items-center gap-2 animate-fade-in">
                <span className="text-base">⚠️</span>
                <span className="font-semibold leading-tight">{error}</span>
              </div>
            )}

            {/* C1. Payment Methods Container */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-[#E4E0F5] shadow-xs space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-[#F0EEFF]">
                <h2 className="font-display font-black text-sm sm:text-base text-[#1A1A2E] flex items-center gap-2">
                  <span>💳</span>
                  <span>Payment Method</span>
                </h2>
                <span className="text-[10.5px] font-bold text-[#7C6FA0]">
                  Select Option
                </span>
              </div>

              {/* ──────────────────────────────────────────────────────────
                  C2. UPI (PhonePe, GPay, Paytm, QR)
                 ────────────────────────────────────────────────────────── */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  method === "upi"
                    ? "border-[#5B21F5] shadow-xs bg-[#FAF9FF]"
                    : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("upi", "upi")}
                  className="w-full p-3 sm:p-3.5 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#5f259f] flex items-center justify-center text-sm font-black shadow-2xs flex-shrink-0">
                      पे
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs sm:text-sm font-bold text-[#1A1A2E]">
                          UPI (PhonePe, GPay, Paytm)
                        </span>
                        <span className="text-[9px] font-bold bg-[#DCFCE7] text-[#15803D] px-1.5 py-0.2 rounded">
                          Instant ⚡
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                        Direct 1-tap app pay or scan QR
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#7C6FA0] font-bold">
                    {method === "upi" && openSection === "upi" ? "▲" : "▼"}
                  </span>
                </button>

                {method === "upi" && openSection === "upi" && (
                  <div className="px-3.5 pb-3.5 pt-1 border-t border-[#F0EEFF] space-y-3 animate-fade-in">
                    {/* 1-Tap App Grid */}
                    <div className="grid grid-cols-4 gap-1.5 w-full pt-1">
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("phonepe")}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-[#5f259f]/30 bg-white hover:bg-purple-50 active:scale-95 transition-all cursor-pointer shadow-2xs"
                      >
                        <div className="w-7 h-7 rounded-full bg-[#5f259f] text-white flex items-center justify-center text-xs font-black">
                          पे
                        </div>
                        <span className="text-[10px] font-bold text-[#1A1A2E] mt-1">PhonePe</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("gpay")}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 active:scale-95 transition-all cursor-pointer shadow-2xs"
                      >
                        <div className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[10px] font-black">
                          GPay
                        </div>
                        <span className="text-[10px] font-bold text-[#1A1A2E] mt-1">GPay</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("paytm")}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-cyan-200 bg-white hover:bg-cyan-50 active:scale-95 transition-all cursor-pointer shadow-2xs"
                      >
                        <div className="w-7 h-7 rounded-full bg-[#002E6E] text-white flex items-center justify-center text-[8px] font-black">
                          Paytm
                        </div>
                        <span className="text-[10px] font-bold text-[#1A1A2E] mt-1">Paytm</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("any")}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 active:scale-95 transition-all cursor-pointer shadow-2xs"
                      >
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#5B21F5] to-purple-600 text-white flex items-center justify-center text-xs font-bold">
                          ⚡
                        </div>
                        <span className="text-[10px] font-bold text-[#1A1A2E] mt-1">Any UPI</span>
                      </button>
                    </div>

                    {/* UPI ID input */}
                    <div className="pt-1">
                      <label className="block text-[10.5px] font-bold text-[#7C6FA0] mb-1 uppercase tracking-wider">
                        Or Enter UPI ID (VPA)
                      </label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@okhdfcbank / mobile@ybl"
                        className="w-full px-3 py-2 bg-white border border-[#D4CEF2] rounded-xl text-xs text-[#1A1A2E] font-medium focus:border-[#5B21F5] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* ──────────────────────────────────────────────────────────
                  C3. CREDIT / DEBIT / ATM CARDS
                 ────────────────────────────────────────────────────────── */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  method === "card"
                    ? "border-[#5B21F5] shadow-xs bg-[#FAF9FF]"
                    : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("card", "card")}
                  className="w-full p-3 sm:p-3.5 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-base font-bold shadow-2xs flex-shrink-0">
                      💳
                    </div>
                    <div>
                      <span className="text-xs sm:text-sm font-bold text-[#1A1A2E] block">
                        Credit / Debit / ATM Card
                      </span>
                      <p className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                        RuPay, Visa, Mastercard (3D Secure)
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#7C6FA0] font-bold">
                    {method === "card" && openSection === "card" ? "▲" : "▼"}
                  </span>
                </button>

                {method === "card" && openSection === "card" && (
                  <div className="px-3.5 pb-4 pt-2 border-t border-[#F0EEFF] space-y-3 animate-fade-in bg-white/70">
                    <div>
                      <label className="block text-[10.5px] font-bold text-[#524B66] mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        maxLength={19}
                        value={cardNumber}
                        onFocus={() => setIsCardFlipped(false)}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, "").slice(0, 16);
                          setCardNumber(v.replace(/(\d{4})/g, "$1 ").trim());
                        }}
                        placeholder="4532 •••• •••• ••••"
                        className="w-full px-3 py-2 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs font-mono tracking-wider focus:border-[#5B21F5] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10.5px] font-bold text-[#524B66] mb-1">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={cardHolder}
                        onFocus={() => setIsCardFlipped(false)}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="e.g. Ramesh Kumar"
                        className="w-full px-3 py-2 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs uppercase tracking-wide focus:border-[#5B21F5] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10.5px] font-bold text-[#524B66] mb-1">
                          Valid Thru (MM/YY)
                        </label>
                        <input
                          type="text"
                          maxLength={5}
                          value={cardExpiry}
                          onFocus={() => setIsCardFlipped(false)}
                          onChange={(e) => {
                            let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                            if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
                            setCardExpiry(v);
                          }}
                          placeholder="MM/YY"
                          className="w-full px-3 py-2 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs font-mono text-center focus:border-[#5B21F5] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10.5px] font-bold text-[#524B66] mb-1 flex items-center justify-between">
                          <span>CVV (3 Digits)</span>
                          <span className="text-[9.5px] text-[#5B21F5]">Flips Card 🔄</span>
                        </label>
                        <input
                          type="password"
                          maxLength={4}
                          value={cardCvv}
                          onFocus={() => setIsCardFlipped(true)}
                          onBlur={() => setIsCardFlipped(false)}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          placeholder="•••"
                          className="w-full px-3 py-2 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs font-mono text-center focus:border-[#5B21F5] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ──────────────────────────────────────────────────────────
                  C4. NET BANKING
                 ────────────────────────────────────────────────────────── */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  method === "netbanking"
                    ? "border-[#5B21F5] shadow-xs bg-[#FAF9FF]"
                    : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("netbanking", "netbanking")}
                  className="w-full p-3 sm:p-3.5 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center text-base font-bold shadow-2xs flex-shrink-0">
                      🏦
                    </div>
                    <div>
                      <span className="text-xs sm:text-sm font-bold text-[#1A1A2E] block">
                        Net Banking
                      </span>
                      <p className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                        SBI, HDFC, ICICI, Axis, Kotak & others
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#7C6FA0] font-bold">
                    {method === "netbanking" && openSection === "netbanking" ? "▲" : "▼"}
                  </span>
                </button>

                {method === "netbanking" && openSection === "netbanking" && (
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-[#F0EEFF] space-y-2.5 animate-fade-in">
                    <div className="grid grid-cols-3 gap-1.5">
                      {["SBI", "HDFC", "ICICI", "Axis", "Kotak", "PNB"].map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={`p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedBank === bank
                              ? "border-[#5B21F5] bg-[#EDE9FE] text-[#5B21F5] shadow-2xs"
                              : "border-[#E4E0F5] bg-white text-[#1A1A2E] hover:border-purple-200"
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* ──────────────────────────────────────────────────────────
                  C5. CASH ON DELIVERY (COD)
                 ────────────────────────────────────────────────────────── */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  method === "cod"
                    ? "border-emerald-600 bg-emerald-50/40 shadow-xs"
                    : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenSection("cod");
                    setMethod("cod");
                    onSelectPaymentMethod?.("cod");
                    setError("");
                  }}
                  className="w-full p-3 sm:p-3.5 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center text-base font-bold shadow-2xs flex-shrink-0">
                      💵
                    </div>
                    <div>
                      <span className="text-xs sm:text-sm font-bold text-[#1A1A2E] block">
                        Cash on Delivery (COD)
                      </span>
                      <p className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                        Pay with cash or UPI to rider upon doorstep delivery
                      </p>
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      method === "cod" ? "border-emerald-600 bg-emerald-600" : "border-[#D4CEF2]"
                    }`}
                  >
                    {method === "cod" && <span className="text-white text-[8px] font-black">✓</span>}
                  </div>
                </button>
              </div>

              {/* ──────────────────────────────────────────────────────────
                  MOHALLAMART WALLET
                 ────────────────────────────────────────────────────────── */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  method === "wallet"
                    ? "border-amber-500 bg-amber-50/40 shadow-xs"
                    : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenSection("wallet");
                    setMethod("wallet");
                    onSelectPaymentMethod?.("wallet");
                    setError("");
                  }}
                  className="w-full p-3 sm:p-3.5 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-base font-bold shadow-2xs flex-shrink-0">
                      👛
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs sm:text-sm font-bold text-[#1A1A2E]">
                          MohallaMart Wallet
                        </span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            walletBalance >= total && walletBalance > 0
                              ? "bg-amber-200 text-amber-900"
                              : "bg-gray-100 text-gray-500 border border-gray-200"
                          }`}
                        >
                          Balance: ₹{walletBalance.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                        {walletBalance >= total && walletBalance > 0
                          ? "Instant 1-tap checkout with wallet balance"
                          : walletBalance <= 0
                          ? "Wallet balance is ₹0.00. Add money in profile to use."
                          : `Insufficient balance (₹${walletBalance.toFixed(2)} < ₹${total}). Please add funds.`}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      method === "wallet" ? "border-amber-600 bg-amber-600" : "border-[#D4CEF2]"
                    }`}
                  >
                    {method === "wallet" && <span className="text-white text-[8px] font-black">✓</span>}
                  </div>
                </button>
              </div>
            </div>

            {/* C6. Order Summary Card */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-[#E4E0F5] shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#F0EEFF]">
                <span className="text-xs font-bold text-[#7C6FA0] uppercase tracking-wider">
                  Delivering From
                </span>
                <span className="text-xs font-bold text-[#5B21F5]">
                  {cartItems.length} {cartItems.length === 1 ? "Item" : "Items"}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF9FF] border border-[#E4E0F5] flex items-center justify-center text-lg flex-shrink-0">
                  🏪
                </div>
                <div className="min-w-0 flex-1">
                  <span className="font-bold text-xs sm:text-sm text-[#1A1A2E] truncate block">
                    {shopName}
                  </span>
                  <span className="text-[11px] text-[#7C6FA0] truncate block mt-0.5">
                    📍 {selectedAddress.area || selectedAddress.city || "Neighborhood Shop"}
                  </span>
                </div>
              </div>

              {/* Item Thumbnails preview */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                {cartItems.slice(0, 5).map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="w-9 h-9 rounded-lg border border-[#E4E0F5] bg-white p-0.5 flex-shrink-0 overflow-hidden"
                    title={`${item.name} (${item.qty}x)`}
                  >
                    {item.img ? (
                      <img src={item.img} alt={item.name} className="w-full h-full object-cover rounded" />
                    ) : (
                      <span className="text-sm flex items-center justify-center h-full">
                        {item.emoji || "📦"}
                      </span>
                    )}
                  </div>
                ))}
                {cartItems.length > 5 && (
                  <span className="text-[10px] font-bold text-[#7C6FA0] px-1.5">
                    +{cartItems.length - 5} more
                  </span>
                )}
              </div>
            </div>

            {/* D. Final Payment CTA Action Button */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handlePay}
                disabled={loading}
                className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] disabled:opacity-50 text-white font-extrabold py-3.5 px-5 rounded-2xl shadow-lg shadow-[#5B21F5]/25 flex items-center justify-center gap-2 transition-all cursor-pointer text-sm sm:text-base font-display active:scale-[0.98]"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Authorizing Payment...</span>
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
                      className="w-4 h-4 sm:w-5 sm:h-5"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[10.5px] text-[#7C6FA0]">
                <span>🔒 256-Bit SSL Encryption</span>
                <span>•</span>
                <span>RBI Authorized PG</span>
                <span>•</span>
                <span>PCI-DSS Level 1</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
