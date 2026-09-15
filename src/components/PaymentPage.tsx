import React, { useState } from "react";
import type { Address, CartItem, OrderRecord, User } from "@/types";
import { apiCreateOrder } from "@/lib/api";
import { paymentService, type PaymentMethod } from "@/lib/payment";
import type { DeliverySelection } from "./DeliveryOptionsSelector";

type Props = {
  cartItems: CartItem[];
  user: User | null;
  selectedAddress: Address;
  deliverySelection?: DeliverySelection;
  selectedPaymentMethod?: PaymentMethod;
  onSelectPaymentMethod?: (method: PaymentMethod) => void;
  onBackToCheckout: () => void;
  onPaymentSuccess: (order: OrderRecord, orderId: number, orderNumber: string) => void;
};

type Section = "upi" | "card" | "emi" | "netbanking" | "cod" | null;

export default function PaymentPage({
  cartItems,
  user,
  selectedAddress,
  deliverySelection,
  selectedPaymentMethod = "upi",
  onSelectPaymentMethod,
  onBackToCheckout,
  onPaymentSuccess,
}: Props) {
  const [openSection, setOpenSection] = useState<Section>("upi");
  const [method, setMethod] = useState<PaymentMethod>(
    selectedPaymentMethod === "cod" ? "cod" : "upi"
  );
  const [upiSubOption, setUpiSubOption] = useState<"qr" | "phonepe" | "gpay" | "paytm" | "id">("qr");
  const [upiId, setUpiId] = useState("");
  const [showBillDetails, setShowBillDetails] = useState(false);

  // Card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Net banking state
  const [selectedBank, setSelectedBank] = useState("SBI");

  // Status state
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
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

  // Calculations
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
    try {
      const customerName =
        selectedAddress.receiver_name || selectedAddress.name || user?.name || "Customer";
      const customerPhone =
        selectedAddress.receiver_phone || selectedAddress.phone || user?.mobile || "9999999999";

      // Create Payment Order Session
      const session = await paymentService.createPaymentOrder({
        amount: total,
        customerName,
        customerPhone,
      });

      // Open Payment Gateway simulation
      const result = await paymentService.openPaymentGateway({
        paymentOrderId: session.paymentOrderId,
        details: { amount: total, customerName, customerPhone },
        method,
        upiApp: method === "upi" ? upiSubOption : undefined,
      });

      // Verify transaction
      const verification = await paymentService.verifyPayment(result);
      if (!verification.verified) {
        throw new Error(verification.error || "Payment verification failed.");
      }

      // Create actual Order record in Supabase / SQLite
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

      onPaymentSuccess(response.order, response.orderId, response.orderNumber);
    } catch (err: any) {
      setError(err?.message || "Payment could not be completed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD] py-2 sm:py-5 text-[#1A1A2E] font-sans antialiased animate-fade-in">
      <main className="mx-auto w-full max-w-md bg-white rounded-2xl shadow-xs border border-[#E4E0F5] overflow-hidden">
        {/* Header */}
        <header className="px-3.5 sm:px-5 py-3 border-b border-[#F0EEFF] flex items-center justify-between bg-white sticky top-0 z-20 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToCheckout}
              aria-label="Go Back"
              className="w-7 h-7 rounded-full bg-[#FAF9FF] hover:bg-[#F0EEFF] text-[#5B21F5] flex items-center justify-center font-bold text-xs transition-all cursor-pointer shadow-2xs border border-[#E4E0F5]"
            >
              ←
            </button>
            <div>
              <span className="text-[10px] font-semibold text-[#7C6FA0] tracking-wider uppercase block">
                Step 3 of 3
              </span>
              <h1 className="text-sm sm:text-base font-bold text-[#1A1A2E] tracking-tight">
                Payments
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-bold border border-emerald-200">
            <span>🛡️</span>
            <span>100% Secure</span>
          </div>
        </header>

        {/* Total Amount Card */}
        <section className="p-3 sm:p-3.5 bg-[#FAF9FF] border-b border-[#F0EEFF]">
          <div className="bg-white rounded-xl p-3 border border-[#E4E0F5] shadow-2xs">
            <div
              className="flex items-center justify-between cursor-pointer select-none"
              onClick={() => setShowBillDetails(!showBillDetails)}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">🧾</span>
                <span className="text-xs font-bold text-[#1A1A2E]">
                  Total Amount Payable
                </span>
                <span className="text-[10px] text-[#7C6FA0]">
                  {showBillDetails ? "▲" : "▼"}
                </span>
              </div>
              <span className="text-sm sm:text-base font-extrabold text-[#5B21F5]">
                ₹{total.toLocaleString("en-IN")}
              </span>
            </div>

            {/* Expandable Bill Breakdown */}
            {showBillDetails && (
              <div className="mt-2.5 pt-2.5 border-t border-[#F0EEFF] space-y-1.5 text-[11px] text-[#524B66] animate-fade-in">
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
                <div className="flex justify-between">
                  <span>Packaging & Bag</span>
                  <span className="font-semibold text-[#1A1A2E]">₹{packagingFee}</span>
                </div>
                <div className="flex justify-between">
                  <span>Platform Support Fee</span>
                  <span className="font-semibold text-[#1A1A2E]">₹{platformFee}</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Error Notification */}
        {error && (
          <div className="mx-3 sm:mx-3.5 mt-2.5 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 animate-fade-in">
            <span>⚠️</span>
            <span className="font-semibold">{error}</span>
          </div>
        )}

        {/* Payment Methods Accordion */}
        <section className="p-3 sm:p-3.5 space-y-2.5">
          {/* ══════════════════════════════════════════════════════════
              OPTION 1: UPI & PHONEPE QR CODE
             ══════════════════════════════════════════════════════════ */}
          <div
            className={`rounded-xl border transition-all overflow-hidden ${
              openSection === "upi"
                ? "border-[#5B21F5] shadow-xs bg-[#FAF9FF]/40"
                : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
            }`}
          >
            <button
              type="button"
              onClick={() => toggleSection("upi", "upi")}
              className="w-full p-3 flex items-center justify-between text-left cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center text-sm font-bold shadow-2xs flex-shrink-0">
                  ⚡
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-[13px] font-bold text-[#1A1A2E]">
                      UPI & QR Code
                    </span>
                    <span className="text-[9px] font-bold bg-[#EDE9FE] text-[#5B21F5] px-1.5 py-0.5 rounded-full">
                      Recommended
                    </span>
                  </div>
                  <p className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                    PhonePe QR, Google Pay, Paytm, or UPI ID
                  </p>
                </div>
              </div>
              <span className="text-[10px] text-[#7C6FA0] font-bold">
                {openSection === "upi" ? "▲" : "▼"}
              </span>
            </button>

            {/* UPI Expanded Content with PhonePe QR */}
            {openSection === "upi" && (
              <div className="px-3 pb-3.5 pt-1 border-t border-[#F0EEFF] space-y-3 animate-fade-in">
                {/* UPI Mode Selector Pills */}
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F0EEFF] rounded-lg text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setUpiSubOption("qr")}
                    className={`py-1.5 px-2 rounded-md transition-all text-center text-[11px] cursor-pointer ${
                      upiSubOption === "qr"
                        ? "bg-white text-[#5B21F5] shadow-xs"
                        : "text-[#7C6FA0] hover:text-[#1A1A2E]"
                    }`}
                  >
                    📱 Scan PhonePe QR
                  </button>
                  <button
                    type="button"
                    onClick={() => setUpiSubOption("id")}
                    className={`py-1.5 px-2 rounded-md transition-all text-center text-[11px] cursor-pointer ${
                      upiSubOption === "id"
                        ? "bg-white text-[#5B21F5] shadow-xs"
                        : "text-[#7C6FA0] hover:text-[#1A1A2E]"
                    }`}
                  >
                    🆔 Enter UPI ID
                  </button>
                </div>

                {/* SUB-VIEW 1: PHONEPE ACCEPTED HERE QR CODE */}
                {upiSubOption === "qr" && (
                  <div className="bg-white p-3 rounded-xl border border-[#E4E0F5] shadow-xs flex flex-col items-center text-center space-y-2.5">
                    <div className="flex items-center gap-1 text-[10.5px] text-purple-700 font-bold bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                      <span>✓</span>
                      <span>Instant UPI Payment</span>
                    </div>

                    {/* Exact PhonePe QR Image Display */}
                    <div className="relative p-1.5 bg-white rounded-xl border border-[#5B21F5]/20 shadow-xs max-w-[190px] w-full">
                      <img
                        src="/phonepe-qr.png"
                        alt="PhonePe QR Code - Accepted Here"
                        className="w-full h-auto rounded-lg object-contain"
                      />
                    </div>

                    {/* Amount & Account Label */}
                    <div className="space-y-0.5">
                      <p className="text-[11px] text-[#7C6FA0]">
                        Scan with <b className="text-[#1A1A2E]">PhonePe</b>, GPay, Paytm or tap below:
                      </p>
                      <p className="text-xs sm:text-sm font-extrabold text-[#5B21F5]">
                        Payable Amount: ₹{total.toLocaleString("en-IN")}
                      </p>
                    </div>

                    {/* Direct UPI Apps: Click to open app & auto scan/pay */}
                    <div className="w-full pt-2 border-t border-[#F0EEFF]">
                      <div className="flex items-center justify-center gap-2 mb-1.5">
                        <div className="h-px bg-[#E4E0F5] flex-1" />
                        <span className="text-[9.5px] font-bold text-[#7C6FA0] uppercase tracking-wider px-1.5">
                          Tap App to Pay Directly
                        </span>
                        <div className="h-px bg-[#E4E0F5] flex-1" />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
                        {/* 1. PhonePe */}
                        <button
                          type="button"
                          onClick={() => handleLaunchUpiApp("phonepe")}
                          className="flex flex-col items-center justify-center p-2 rounded-xl border border-[#5f259f]/20 bg-[#5f259f]/5 hover:bg-[#5f259f]/10 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#5f259f] text-white flex items-center justify-center text-sm font-bold shadow-2xs group-hover:scale-105 transition-transform">
                            पे
                          </div>
                          <span className="text-[11px] font-bold text-[#1A1A2E] mt-1">
                            PhonePe
                          </span>
                          <span className="text-[8.5px] font-semibold text-[#5f259f]">
                            Instant Pay
                          </span>
                        </button>

                        {/* 2. Google Pay */}
                        <button
                          type="button"
                          onClick={() => handleLaunchUpiApp("gpay")}
                          className="flex flex-col items-center justify-center p-2 rounded-xl border border-blue-200 bg-blue-50/40 hover:bg-blue-100/60 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                        >
                          <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xs font-bold shadow-2xs group-hover:scale-105 transition-transform overflow-hidden">
                            <span className="text-[#4285F4]">G</span>
                            <span className="text-[#EA4335]">P</span>
                            <span className="text-[#FBBC05]">a</span>
                            <span className="text-[#34A853]">y</span>
                          </div>
                          <span className="text-[11px] font-bold text-[#1A1A2E] mt-1">
                            Google Pay
                          </span>
                          <span className="text-[8.5px] font-semibold text-blue-600">
                            Fast UPI
                          </span>
                        </button>

                        {/* 3. Paytm */}
                        <button
                          type="button"
                          onClick={() => handleLaunchUpiApp("paytm")}
                          className="flex flex-col items-center justify-center p-2 rounded-xl border border-cyan-200 bg-cyan-50/40 hover:bg-cyan-100/60 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#002E6E] text-white flex items-center justify-center text-[9px] font-bold tracking-tight shadow-2xs group-hover:scale-105 transition-transform">
                            Paytm
                          </div>
                          <span className="text-[11px] font-bold text-[#1A1A2E] mt-1">
                            Paytm
                          </span>
                          <span className="text-[8.5px] font-semibold text-cyan-700">
                            UPI Intent
                          </span>
                        </button>

                        {/* 4. Any UPI App */}
                        <button
                          type="button"
                          onClick={() => handleLaunchUpiApp("any")}
                          className="flex flex-col items-center justify-center p-2 rounded-xl border border-purple-200 bg-purple-50/40 hover:bg-purple-100/60 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5B21F5] to-purple-600 text-white flex items-center justify-center text-sm font-bold shadow-2xs group-hover:scale-105 transition-transform">
                            ⚡
                          </div>
                          <span className="text-[11px] font-bold text-[#1A1A2E] mt-1">
                            Any UPI
                          </span>
                          <span className="text-[8.5px] font-semibold text-purple-700">
                            BHIM / CRED
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-VIEW 2: ENTER UPI ID */}
                {upiSubOption === "id" && (
                  <div className="space-y-2 bg-white p-3 rounded-xl border border-[#E4E0F5]">
                    <label className="block text-[11px] font-bold text-[#1A1A2E]">
                      Enter Virtual Payment Address (UPI ID)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="mobile-number@ybl / username@oksbi"
                        className="w-full px-3 py-2 bg-[#FAF9FF] border border-[#D4CEF2] rounded-lg text-xs text-[#1A1A2E] font-medium focus:border-emerald-500 focus:bg-white focus:outline-none placeholder-gray-400"
                      />
                    </div>
                    <p className="text-[10px] text-[#7C6FA0]">
                      A payment request will be sent directly to your UPI app.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ══════════════════════════════════════════════════════════
              OPTION 2: CREDIT / DEBIT / ATM CARDS
             ══════════════════════════════════════════════════════════ */}
          <div
            className={`rounded-xl border transition-all overflow-hidden ${
              openSection === "card"
                ? "border-[#5B21F5] shadow-xs bg-[#FAF9FF]/40"
                : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
            }`}
          >
            <button
              type="button"
              onClick={() => toggleSection("card", "card")}
              className="w-full p-3 flex items-center justify-between text-left cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold shadow-2xs flex-shrink-0">
                  💳
                </div>
                <div>
                  <span className="text-xs sm:text-[13px] font-bold text-[#1A1A2E] block">
                    Credit / Debit / ATM Card
                  </span>
                  <p className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                    Visa, Mastercard, RuPay & Maestro
                  </p>
                </div>
              </div>
              <span className="text-[10px] text-[#7C6FA0] font-bold">
                {openSection === "card" ? "▲" : "▼"}
              </span>
            </button>

            {openSection === "card" && (
              <div className="px-3 pb-3.5 pt-1 border-t border-[#F0EEFF] space-y-2.5 animate-fade-in">
                <div>
                  <label className="block text-[10.5px] font-bold text-[#1A1A2E] mb-1">
                    Card Number
                  </label>
                  <input
                    type="text"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "").slice(0, 16);
                      setCardNumber(v.replace(/(\d{4})/g, "$1 ").trim());
                    }}
                    placeholder="4532 •••• •••• ••••"
                    className="w-full px-3 py-2 bg-white border border-[#D4CEF2] rounded-lg text-xs font-mono tracking-wider focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10.5px] font-bold text-[#1A1A2E] mb-1">
                      Valid Thru (MM/YY)
                    </label>
                    <input
                      type="text"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => {
                        let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                        if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
                        setCardExpiry(v);
                      }}
                      placeholder="MM/YY"
                      className="w-full px-3 py-2 bg-white border border-[#D4CEF2] rounded-lg text-xs font-mono text-center focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10.5px] font-bold text-[#1A1A2E] mb-1">
                      CVV / Security Code
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      placeholder="•••"
                      className="w-full px-3 py-2 bg-white border border-[#D4CEF2] rounded-lg text-xs font-mono text-center focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <p className="text-[10px] text-[#7C6FA0] flex items-center gap-1 pt-0.5">
                  <span>🔒</span>
                  <span>Processed securely as per RBI guidelines.</span>
                </p>
              </div>
            )}
          </div>

          {/* ══════════════════════════════════════════════════════════
              OPTION 3: NET BANKING
             ══════════════════════════════════════════════════════════ */}
          <div
            className={`rounded-xl border transition-all overflow-hidden ${
              openSection === "netbanking"
                ? "border-[#5B21F5] shadow-xs bg-[#FAF9FF]/40"
                : "border-[#E4E0F5] bg-white hover:border-[#D4CEF2]"
            }`}
          >
            <button
              type="button"
              onClick={() => toggleSection("netbanking", "netbanking")}
              className="w-full p-3 flex items-center justify-between text-left cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-sm font-bold shadow-2xs flex-shrink-0">
                  🏦
                </div>
                <div>
                  <span className="text-xs sm:text-[13px] font-bold text-[#1A1A2E] block">
                    Net Banking
                  </span>
                  <p className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                    All major Indian banks supported
                  </p>
                </div>
              </div>
              <span className="text-[10px] text-[#7C6FA0] font-bold">
                {openSection === "netbanking" ? "▲" : "▼"}
              </span>
            </button>

            {openSection === "netbanking" && (
              <div className="px-3 pb-3.5 pt-1 border-t border-[#F0EEFF] space-y-2.5 animate-fade-in">
                <div className="grid grid-cols-3 gap-1.5">
                  {["SBI", "HDFC", "ICICI", "Axis", "Kotak", "PNB"].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setSelectedBank(b)}
                      className={`p-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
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

          {/* ══════════════════════════════════════════════════════════
              OPTION 4: CASH ON DELIVERY (COD)
             ══════════════════════════════════════════════════════════ */}
          <div
            className={`rounded-xl border transition-all overflow-hidden ${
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
              className="w-full p-3 flex items-center justify-between text-left cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold shadow-2xs flex-shrink-0">
                  💵
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-[13px] font-bold text-[#1A1A2E]">
                      Cash on Delivery (COD)
                    </span>
                    {method === "cod" && (
                      <span className="text-[9px] font-bold bg-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded-full">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                    Pay with Cash or UPI to rider upon delivery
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
        </section>

        {/* Sticky Action Footer */}
        <div className="p-3 sm:p-3.5 border-t border-[#F0EEFF] bg-white sticky bottom-0 z-20 shadow-sm">
          <button
            type="button"
            onClick={handlePay}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-[#5B21F5] via-[#4A17D4] to-[#3B11B8] hover:from-[#4A17D4] hover:to-[#3B11B8] active:scale-[0.98] disabled:opacity-60 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-[#5B21F5]/20 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing Order...</span>
              </>
            ) : method === "cod" ? (
              <>
                <span>Place Cash on Delivery Order (₹{total.toLocaleString("en-IN")})</span>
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
      </main>
    </div>
  );
}
