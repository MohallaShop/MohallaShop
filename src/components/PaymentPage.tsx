import React, { useState, useRef } from "react";
import type { Address, CartItem, OrderRecord, User } from "@/types";
import { apiCreateOrder } from "@/lib/api";
import { paymentService, type PaymentMethod } from "@/lib/payment";
import type { DeliverySelection } from "./DeliveryOptionsSelector";
import PaymentConfirmation from "./PaymentConfirmation";
import InteractivePaymentCard from "./InteractivePaymentCard";
import PaymentProcessingModal, { type PaymentStatus } from "./PaymentProcessingModal";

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
  const [openSection, setOpenSection] = useState<Section>("upi");
  const [method, setMethod] = useState<PaymentMethod>(
    selectedPaymentMethod === "cod" ? "cod" : "upi"
  );
  const [upiSubOption, setUpiSubOption] = useState<"qr" | "phonepe" | "gpay" | "paytm" | "id">("qr");
  const [upiId, setUpiId] = useState("");
  const [showBillDetails, setShowBillDetails] = useState(false);

  // Card form state & 3D flip animation
  const [cardNumber, setCardNumber] = useState("");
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

    window.location.href = url;

    // Universal fallback for devices with differing schemes
    if (app !== "any") {
      setTimeout(() => {
        window.location.href = `upi://pay?${baseParams}`;
      }, 1000);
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

      <main className="mx-auto w-full max-w-md md:max-w-4xl lg:max-w-5xl bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-[#E4E0F5] overflow-hidden">
        {/* Top Header */}
        <header className="px-3.5 sm:px-6 py-3 sm:py-3.5 border-b border-[#F0EEFF] flex items-center justify-between bg-white sticky top-0 z-20 shadow-2xs">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToCheckout}
              aria-label="Go Back"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white hover:bg-[#F0EEFF] text-[#5B21F5] flex items-center justify-center font-bold text-sm transition-all cursor-pointer shadow-2xs border border-[#E4E0F5] flex-shrink-0 active:scale-95"
              title="Go back"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="w-4 h-4"
              >
                <path
                  d="M15 19l-7-7 7-7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-[#7C6FA0] tracking-wider uppercase block leading-tight">
                Step 3 of 3
              </span>
              <h1 className="text-base sm:text-lg font-black text-[#1A1A2E] tracking-tight leading-snug truncate">
                Payment
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10.5px] font-bold border border-emerald-200 shadow-2xs">
            <span>🛡️</span>
            <span>100% RBI Certified & Safe</span>
          </div>
        </header>

        {/* ─── Responsive Desktop 2-Column Grid / Mobile Single Column ─── */}
        <div className="md:grid md:grid-cols-12 md:divide-x md:divide-[#F0EEFF]">
          {/* ════════════════════════════════════════════════════════════
              LEFT COLUMN: PAYMENT METHODS & INPUTS
             ════════════════════════════════════════════════════════════ */}
          <div className="md:col-span-7 p-3.5 sm:p-6 space-y-4">
            {/* Error Notification */}
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 animate-fade-in">
                <span>⚠️</span>
                <span className="font-semibold">{error}</span>
              </div>
            )}

            {/* Total Amount Card (Mobile visible, hidden on desktop summary) */}
            <div className="md:hidden">
              <div className="bg-[#FAF9FF] rounded-xl p-3 border border-[#E4E0F5]">
                <div
                  className="flex items-center justify-between cursor-pointer select-none"
                  onClick={() => setShowBillDetails(!showBillDetails)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm">🧾</span>
                    <span className="text-xs font-bold text-[#1A1A2E]">Total Amount Payable</span>
                    <span className="text-[10px] text-[#7C6FA0]">{showBillDetails ? "▲" : "▼"}</span>
                  </div>
                  <span className="text-sm sm:text-base font-extrabold text-[#5B21F5]">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>

                {showBillDetails && (
                  <div className="mt-2.5 pt-2.5 border-t border-[#F0EEFF] space-y-1.5 text-[11px] text-[#524B66] animate-fade-in">
                    <div className="flex justify-between">
                      <span>Items Subtotal</span>
                      <span className="font-semibold text-[#1A1A2E]">₹{subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Fee</span>
                      <span className="font-semibold text-[#1A1A2E]">
                        {deliveryFee === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : `₹${deliveryFee}`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Packaging & Handling</span>
                      <span className="font-semibold text-[#1A1A2E]">₹{packagingFee}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Platform Fee</span>
                      <span className="font-semibold text-[#1A1A2E]">₹{platformFee}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Methods Accordion */}
            <div className="space-y-3">
              {/* ──────────────────────────────────────────────────────────
                  1. UPI / PHONEPE QR & INTENT
                 ────────────────────────────────────────────────────────── */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  openSection === "upi"
                    ? "border-[#5B21F5] shadow-xs bg-[#FAF9FF]/60"
                    : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("upi", "upi")}
                  className="w-full p-3.5 sm:p-4 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#5f259f]/10 text-[#5f259f] flex items-center justify-center text-lg font-black shadow-2xs flex-shrink-0">
                      पे
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs sm:text-sm font-bold text-[#1A1A2E]">
                          UPI (PhonePe, GPay, Paytm, QR)
                        </span>
                        <span className="text-[9.5px] font-bold bg-[#EDE9FE] text-[#5B21F5] px-2 py-0.5 rounded-full">
                          Instant ⚡
                        </span>
                      </div>
                      <p className="text-[11px] text-[#7C6FA0] mt-0.5">
                        Scan QR code or pay directly with any UPI App
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#7C6FA0] font-bold">
                    {openSection === "upi" ? "▲" : "▼"}
                  </span>
                </button>

                {openSection === "upi" && (
                  <div className="px-3.5 pb-4 pt-1 border-t border-[#F0EEFF] space-y-3.5 animate-fade-in">
                    {/* Sub-tabs: Scan QR vs Enter UPI ID */}
                    <div className="flex bg-[#F0EEFF]/60 p-1 rounded-xl gap-1">
                      <button
                        type="button"
                        onClick={() => setUpiSubOption("qr")}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          upiSubOption === "qr"
                            ? "bg-white text-[#5B21F5] shadow-2xs"
                            : "text-[#7C6FA0] hover:text-[#1A1A2E]"
                        }`}
                      >
                        ⚡ Scan PhonePe QR
                      </button>
                      <button
                        type="button"
                        onClick={() => setUpiSubOption("id")}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          upiSubOption === "id"
                            ? "bg-white text-[#5B21F5] shadow-2xs"
                            : "text-[#7C6FA0] hover:text-[#1A1A2E]"
                        }`}
                      >
                        ✏️ Enter UPI ID
                      </button>
                    </div>

                    {/* QR View */}
                    {upiSubOption === "qr" && (
                      <div className="bg-white p-4 rounded-2xl border border-[#E4E0F5] shadow-2xs flex flex-col items-center text-center">
                        <div className="relative p-2 bg-white rounded-xl border border-slate-200 shadow-sm mb-2">
                          <img
                            src="/phonepe-qr.png"
                            alt="PhonePe QR Code"
                            className="w-36 h-36 sm:w-44 sm:h-44 object-contain rounded-lg"
                          />
                          <div className="absolute inset-x-2 bottom-2 bg-black/70 backdrop-blur-xs text-white text-[9.5px] font-bold py-1 rounded text-center">
                            Scan with Any UPI App
                          </div>
                        </div>

                        <p className="text-[11.5px] text-[#524B66]">
                          Scan using <b className="text-[#5f259f]">PhonePe</b>, Google Pay, Paytm, or tap below:
                        </p>

                        {/* 1-Tap App Buttons */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full mt-3">
                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("phonepe")}
                            className="flex flex-col items-center justify-center p-2 rounded-xl border border-[#5f259f]/20 bg-[#5f259f]/5 hover:bg-[#5f259f]/10 active:scale-95 transition-all cursor-pointer"
                          >
                            <div className="w-8 h-8 rounded-full bg-[#5f259f] text-white flex items-center justify-center text-sm font-bold shadow-2xs">
                              पे
                            </div>
                            <span className="text-[11px] font-bold text-[#1A1A2E] mt-1">PhonePe</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("gpay")}
                            className="flex flex-col items-center justify-center p-2 rounded-xl border border-blue-200 bg-blue-50/40 hover:bg-blue-100/60 active:scale-95 transition-all cursor-pointer"
                          >
                            <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xs font-bold shadow-2xs">
                              <span className="text-[#4285F4]">G</span>
                              <span className="text-[#EA4335]">P</span>
                              <span className="text-[#FBBC05]">a</span>
                              <span className="text-[#34A853]">y</span>
                            </div>
                            <span className="text-[11px] font-bold text-[#1A1A2E] mt-1">Google Pay</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("paytm")}
                            className="flex flex-col items-center justify-center p-2 rounded-xl border border-cyan-200 bg-cyan-50/40 hover:bg-cyan-100/60 active:scale-95 transition-all cursor-pointer"
                          >
                            <div className="w-8 h-8 rounded-full bg-[#002E6E] text-white flex items-center justify-center text-[9px] font-bold tracking-tight shadow-2xs">
                              Paytm
                            </div>
                            <span className="text-[11px] font-bold text-[#1A1A2E] mt-1">Paytm</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("any")}
                            className="flex flex-col items-center justify-center p-2 rounded-xl border border-purple-200 bg-purple-50/40 hover:bg-purple-100/60 active:scale-95 transition-all cursor-pointer"
                          >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5B21F5] to-purple-600 text-white flex items-center justify-center text-sm font-bold shadow-2xs">
                              ⚡
                            </div>
                            <span className="text-[11px] font-bold text-[#1A1A2E] mt-1">Any UPI</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Enter UPI ID */}
                    {upiSubOption === "id" && (
                      <div className="space-y-2.5 bg-white p-4 rounded-2xl border border-[#E4E0F5]">
                        <label className="block text-xs font-bold text-[#1A1A2E]">
                          Enter UPI ID (VPA)
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@okhdfcbank / mobile@ybl"
                          className="w-full px-3.5 py-2.5 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs text-[#1A1A2E] font-medium focus:border-[#5B21F5] focus:bg-white focus:outline-none"
                        />
                        <p className="text-[10.5px] text-[#7C6FA0]">
                          A payment request will be sent directly to your UPI app for authorization.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ──────────────────────────────────────────────────────────
                  2. CREDIT / DEBIT / ATM CARDS WITH 3D FLIP ANIMATION
                 ────────────────────────────────────────────────────────── */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  openSection === "card"
                    ? "border-[#5B21F5] shadow-xs bg-[#FAF9FF]/60"
                    : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("card", "card")}
                  className="w-full p-3.5 sm:p-4 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg font-bold shadow-2xs flex-shrink-0">
                      💳
                    </div>
                    <div>
                      <span className="text-xs sm:text-sm font-bold text-[#1A1A2E] block">
                        Credit / Debit / ATM Card
                      </span>
                      <p className="text-[11px] text-[#7C6FA0] mt-0.5">
                        RuPay, Visa, Mastercard & Maestro (3D Secure)
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#7C6FA0] font-bold">
                    {openSection === "card" ? "▲" : "▼"}
                  </span>
                </button>

                {openSection === "card" && (
                  <div className="px-3.5 pb-4 pt-2 border-t border-[#F0EEFF] space-y-3.5 animate-fade-in">
                    {/* 3D Interactive Card Preview with Flip on CVV Focus */}
                    <div className="py-1">
                      <InteractivePaymentCard
                        cardNumber={cardNumber}
                        cardHolder={user?.name || selectedAddress.name || "Customer"}
                        cardExpiry={cardExpiry}
                        cardCvv={cardCvv}
                        isFlipped={isCardFlipped}
                      />
                      <div className="text-center mt-1.5">
                        <span className="text-[10.5px] text-[#7C6FA0] font-medium">
                          {isCardFlipped ? "Viewing CVV Security Panel (Back)" : "Live Interactive Card Preview"}
                        </span>
                      </div>
                    </div>

                    {/* Card Form Inputs */}
                    <div className="space-y-3 bg-white p-4 rounded-2xl border border-[#E4E0F5]">
                      <div>
                        <label className="block text-[11px] font-bold text-[#1A1A2E] mb-1">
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
                          className="w-full px-3.5 py-2.5 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs font-mono tracking-wider focus:border-[#5B21F5] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-[#1A1A2E] mb-1">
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
                            className="w-full px-3.5 py-2.5 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs font-mono text-center focus:border-[#5B21F5] focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#1A1A2E] mb-1">
                            CVV / CVC (3 Digits)
                          </label>
                          <input
                            type="password"
                            maxLength={4}
                            value={cardCvv}
                            onFocus={() => setIsCardFlipped(true)}
                            onBlur={() => setIsCardFlipped(false)}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                            placeholder="•••"
                            className="w-full px-3.5 py-2.5 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs font-mono text-center focus:border-[#5B21F5] focus:bg-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <p className="text-[10.5px] text-[#7C6FA0] flex items-center gap-1 pt-1">
                        <span>🔒</span>
                        <span>Processed securely under RBI tokenization guidelines.</span>
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* ──────────────────────────────────────────────────────────
                  3. MOHALLAMART WALLET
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
                  className="w-full p-3.5 sm:p-4 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-bold shadow-2xs flex-shrink-0">
                      👛
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-bold text-[#1A1A2E]">
                          MohallaMart Wallet
                        </span>
                        <span className="text-[9px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">
                          Balance: ₹250
                        </span>
                      </div>
                      <p className="text-[11px] text-[#7C6FA0] mt-0.5">
                        Instant 1-tap checkout with wallet balance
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

              {/* ──────────────────────────────────────────────────────────
                  4. NET BANKING
                 ────────────────────────────────────────────────────────── */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  openSection === "netbanking"
                    ? "border-[#5B21F5] shadow-xs bg-[#FAF9FF]/60"
                    : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSection("netbanking", "netbanking")}
                  className="w-full p-3.5 sm:p-4 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center text-lg font-bold shadow-2xs flex-shrink-0">
                      🏦
                    </div>
                    <div>
                      <span className="text-xs sm:text-sm font-bold text-[#1A1A2E] block">
                        Net Banking
                      </span>
                      <p className="text-[11px] text-[#7C6FA0] mt-0.5">
                        SBI, HDFC, ICICI, Axis, Kotak, PNB & others
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#7C6FA0] font-bold">
                    {openSection === "netbanking" ? "▲" : "▼"}
                  </span>
                </button>

                {openSection === "netbanking" && (
                  <div className="px-3.5 pb-4 pt-2 border-t border-[#F0EEFF] space-y-2.5 animate-fade-in">
                    <div className="grid grid-cols-3 gap-2">
                      {["SBI", "HDFC", "ICICI", "Axis", "Kotak", "PNB"].map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setSelectedBank(b)}
                          className={`p-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            selectedBank === b
                              ? "border-[#5B21F5] bg-[#EDE9FE] text-[#5B21F5] shadow-2xs"
                              : "border-[#E4E0F5] bg-white text-[#524B66] hover:bg-[#FAF9FF]"
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* ──────────────────────────────────────────────────────────
                  5. CASH ON DELIVERY (COD)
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
                    setOpenSection(null);
                    setMethod("cod");
                    onSelectPaymentMethod?.("cod");
                    setError("");
                  }}
                  className="w-full p-3.5 sm:p-4 flex items-center justify-between text-left cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg font-bold shadow-2xs flex-shrink-0">
                      💵
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-bold text-[#1A1A2E]">
                          Cash on Delivery (COD)
                        </span>
                        {method === "cod" && (
                          <span className="text-[9px] font-bold bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full">
                            Selected
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#7C6FA0] mt-0.5">
                        Pay with Cash or UPI to rider upon doorstep delivery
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
            </div>

            {/* Desktop / Mobile Pay CTA Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handlePay}
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-[#5B21F5] via-[#4A17D4] to-[#3B11B8] hover:from-[#4A17D4] hover:to-[#3B11B8] active:scale-[0.98] disabled:opacity-60 text-white font-bold text-sm rounded-xl shadow-lg shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center justify-center gap-2 select-none"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying with Gateway...</span>
                  </>
                ) : method === "cod" ? (
                  <>
                    <span>Confirm COD Order (₹{total.toLocaleString("en-IN")})</span>
                    <span>➔</span>
                  </>
                ) : (
                  <>
                    <span>Pay ₹{total.toLocaleString("en-IN")} Securely</span>
                    <span>➔</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* ════════════════════════════════════════════════════════════
              RIGHT COLUMN (DESKTOP STICKY ORDER & BILL SUMMARY)
             ════════════════════════════════════════════════════════════ */}
          <div className="hidden md:block md:col-span-5 p-5 sm:p-6 bg-[#FAF9FF] space-y-4">
            {/* Store & Delivery Overview */}
            <div className="bg-white p-4 rounded-2xl border border-[#E4E0F5] shadow-2xs space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1A1A2E]">
                <span>🏪</span>
                <span className="truncate">{shopName}</span>
              </div>
              <div className="text-[11px] text-[#7C6FA0] leading-relaxed">
                📍 {selectedAddress.house}, {selectedAddress.area}, {selectedAddress.city}
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-bold">
                <span>⚡</span>
                <span>Est. Delivery: {delivery.summaryLabel || "10–15 mins"}</span>
              </div>
            </div>

            {/* Bill Details */}
            <div className="bg-white p-4 rounded-2xl border border-[#E4E0F5] shadow-2xs space-y-2.5">
              <h4 className="text-xs font-bold text-[#1A1A2E] flex items-center justify-between">
                <span>Detailed Bill</span>
                <span className="text-[#7C6FA0] font-medium text-[11px]">
                  {cartItems.length} {cartItems.length === 1 ? "item" : "items"}
                </span>
              </h4>

              <div className="space-y-1.5 text-xs text-[#524B66]">
                <div className="flex justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-[#1A1A2E]">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Partner Fee</span>
                  <span className="font-semibold text-[#1A1A2E]">
                    {deliveryFee === 0 ? <span className="text-emerald-600 font-bold">FREE</span> : `₹${deliveryFee}`}
                  </span>
                </div>
                {packagingFee > 0 && (
                  <div className="flex justify-between">
                    <span>Packaging & Bag</span>
                    <span className="font-semibold text-[#1A1A2E]">₹{packagingFee}</span>
                  </div>
                )}
                {platformFee > 0 && (
                  <div className="flex justify-between">
                    <span>Platform Support Fee</span>
                    <span className="font-semibold text-[#1A1A2E]">₹{platformFee}</span>
                  </div>
                )}
              </div>

              <div className="h-px bg-[#E4E0F5] my-2" />

              <div className="flex justify-between items-baseline">
                <span className="text-sm font-extrabold text-[#1A1A2E]">Total Payable</span>
                <span className="text-lg font-black text-[#5B21F5]">
                  ₹{total.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Security Guarantee Card */}
            <div className="p-3.5 bg-white rounded-2xl border border-[#E4E0F5] shadow-2xs space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-emerald-700">
                <span>🛡️</span>
                <span>MohallaMart Payment Protection</span>
              </div>
              <p className="text-[11px] text-[#7C6FA0] leading-relaxed">
                Transactions are end-to-end encrypted under RBI directives. Your card details are never stored on plain text servers.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
