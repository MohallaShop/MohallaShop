import React, { useState, useEffect } from "react";
import type { CartItem, User, Address, OrderRecord } from "@/types";
import { apiCreateOrder } from "@/lib/api";
import { paymentService } from "@/lib/payment";
import type { DeliverySelection } from "./DeliveryOptionsSelector";

type PhonePeGatewayModalProps = {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  cartItems: CartItem[];
  user: User | null;
  selectedAddress: Address;
  deliverySelection?: DeliverySelection;
  onChangePaymentMethod: () => void;
  onSuccess: (order: OrderRecord, orderId: number, orderNumber: string) => void;
};

export default function PhonePeGatewayModal({
  isOpen,
  onClose,
  amount,
  cartItems,
  user,
  selectedAddress,
  deliverySelection,
  onChangePaymentMethod,
  onSuccess,
}: PhonePeGatewayModalProps) {
  const isMobile = typeof window !== "undefined" ? window.innerWidth < 768 : false;
  const [activeTab, setActiveTab] = useState<"qr" | "app" | "upi_id">(isMobile ? "app" : "qr");
  const [upiId, setUpiId] = useState(user?.mobile ? `${user.mobile}@ybl` : "");
  const [countdown, setCountdown] = useState(300); // 5 minutes timer
  const [processingState, setProcessingState] = useState<"idle" | "authorizing" | "success" | "failed">("idle");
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

  if (!isOpen) return null;

  const minutes = Math.floor(countdown / 60);
  const seconds = countdown % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const handleLaunchUpiApp = (app: "phonepe" | "gpay" | "paytm" | "any") => {
    const pa = "6263266817@axl";
    const pn = encodeURIComponent("BHANU PRATAP JONWAR");
    const am = amount;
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

    if (app !== "any") {
      setTimeout(() => {
        window.location.href = `upi://pay?${baseParams}`;
      }, 1000);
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
      const customerName =
        selectedAddress.receiver_name || selectedAddress.name || user?.name || "Customer";
      const customerPhone =
        selectedAddress.receiver_phone || selectedAddress.phone || user?.mobile || "9826012345";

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
      const packagingFee = delivery.type === "pickup" ? 0 : itemTotal > 0 ? 7 : 0;
      const platformFee = itemTotal > 0 ? 6 : 0;

      const payload = {
        userId: user?.id || undefined,
        idempotencyKey: "phonepe-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9),
        shopName: primaryShop,
        shopAddress: "Main Bazaar, Civil Lines, Morena",
        shopPhone: "+91 98260 12345",
        shopImage: cartItems[0]?.img || "/images/1604719312566-8912e9227c6a.jpg",
        items: cartItems,
        itemsTotal: itemTotal,
        deliveryFee,
        packagingFee,
        platformFee,
        discount: 0,
        taxes: 0,
        total: amount,
        paymentMethod: "upi" as const,
        paymentStatus: "paid" as const,
        deliveryAddress: selectedAddress,
        deliveryOption: delivery.type,
        scheduledSlot:
          delivery.type === "instant" ? "" : `${delivery.effectiveDateLabel} • ${delivery.effectiveTimeLabel}`,
        estimatedDelivery: delivery.summaryLabel,
      };

      const res = await apiCreateOrder(payload);

      await new Promise((r) => setTimeout(r, 600));
      onSuccess(res.order, res.orderId, res.orderNumber);
    } catch (err: any) {
      console.error("PhonePe Gateway error:", err);
      setProcessingState("failed");
      setErrorMsg(err.message || "PhonePe payment was not authorized. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-purple-100 animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* PhonePe Branded Header */}
        <div className="bg-gradient-to-r from-[#5f259f] via-[#6d2ea9] to-[#4c1c80] text-white p-4 sm:p-5 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {/* PhonePe Iconic Logo Badge */}
              <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-md p-1.5 flex-shrink-0">
                <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
                  <rect width="48" height="48" rx="12" fill="#5F259F" />
                  <path
                    d="M34.8 20.8H26.2V13.5C26.2 12.7 25.5 12 24.7 12H21.3C20.5 12 19.8 12.7 19.8 13.5V20.8H15.2C14.4 20.8 13.8 21.5 13.8 22.3V25.7C13.8 26.5 14.4 27.2 15.2 27.2H19.8V34.5C19.8 35.3 20.5 36 21.3 36H24.7C25.5 36 26.2 35.3 26.2 34.5V27.2H34.8C35.6 27.2 36.2 26.5 36.2 25.7V22.3C36.2 21.5 35.6 20.8 34.8 20.8Z"
                    fill="white"
                  />
                  <circle cx="28" cy="18" r="3" fill="#00C389" />
                </svg>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight font-display">PhonePe</span>
                  <span className="text-[10px] font-bold bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full uppercase tracking-wider text-purple-100">
                    Gateway
                  </span>
                </div>
                <div className="text-[11px] text-purple-200 flex items-center gap-1">
                  <span>100% Safe UPI Payment</span>
                  <span>•</span>
                  <span>MohallaMart</span>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              disabled={processingState === "authorizing"}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer text-sm"
              title="Close PhonePe Gateway"
            >
              ✕
            </button>
          </div>

          {/* Amount Badge */}
          <div className="mt-4 pt-3 border-t border-white/15 flex items-baseline justify-between">
            <span className="text-xs text-purple-200">Amount to Pay</span>
            <span className="text-2xl font-black tracking-tight text-white font-display">
              ₹{amount}
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* PROCESSING / AUTHORIZATION OVERLAY STATE */}
          {processingState === "authorizing" && (
            <div className="py-8 text-center space-y-3 animate-fade-in">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-purple-50 flex items-center justify-center text-[#5f259f] border-2 border-purple-200 animate-pulse">
                <svg className="animate-spin h-8 w-8 text-[#5f259f]" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              </div>
              <h3 className="font-extrabold text-base text-gray-900 font-display">
                {statusMessage}
              </h3>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                Please do not close or refresh this window while we verify your transaction with PhonePe.
              </p>
            </div>
          )}

          {/* SUCCESS STATE */}
          {processingState === "success" && (
            <div className="py-8 text-center space-y-3 animate-fade-in">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl font-black shadow-inner">
                ✓
              </div>
              <h3 className="font-extrabold text-lg text-gray-900 font-display">
                Payment Authorized!
              </h3>
              <p className="text-xs text-emerald-700 font-semibold">
                {statusMessage}
              </p>
            </div>
          )}

          {/* IDLE OR FAILED STATE */}
          {processingState !== "authorizing" && processingState !== "success" && (
            <>
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-center gap-2">
                  <span>⚠️</span>
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Sub-tabs: UPI Apps | Scan QR | UPI ID */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-gray-100 rounded-xl text-xs font-bold text-gray-600">
                <button
                  type="button"
                  onClick={() => setActiveTab("app")}
                  className={`py-2 px-1.5 rounded-lg transition-all text-center cursor-pointer ${
                    activeTab === "app" ? "bg-white text-[#5f259f] shadow-xs" : "hover:text-gray-900"
                  }`}
                >
                  {isMobile ? "⚡ UPI Apps" : "PhonePe App"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("qr")}
                  className={`py-2 px-1.5 rounded-lg transition-all text-center cursor-pointer ${
                    activeTab === "qr" ? "bg-white text-[#5f259f] shadow-xs" : "hover:text-gray-900"
                  }`}
                >
                  {isMobile ? "Scan QR" : "Scan QR"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("upi_id")}
                  className={`py-2 px-1.5 rounded-lg transition-all text-center cursor-pointer ${
                    activeTab === "upi_id" ? "bg-white text-[#5f259f] shadow-xs" : "hover:text-gray-900"
                  }`}
                >
                  UPI ID
                </button>
              </div>

              {/* TAB 1: QR CODE */}
              {activeTab === "qr" && (
                <div className="text-center space-y-3 py-1">
                  <div className="inline-block p-3.5 bg-white rounded-2xl border-2 border-purple-200 shadow-md relative group">
                    {/* PhonePe QR Image Display */}
                    <div className="w-52 h-auto max-w-[220px] mx-auto flex items-center justify-center p-1">
                      <img
                        src="/phonepe-qr.png"
                        alt="PhonePe Accepted Here QR Code"
                        className="w-full h-auto rounded-xl object-contain shadow-xs"
                      />
                    </div>

                    {/* Scan Badge */}
                    <div className="text-[11px] font-bold text-gray-700 mt-2">
                      Scan with PhonePe, GPay, Paytm or any UPI App
                    </div>
                    <div className="text-[11px] font-extrabold text-[#5f259f]">
                      BHANU PRATAP JONWAR
                    </div>
                  </div>

                  {/* Direct UPI Apps: Click to open app & auto scan/pay */}
                  <div className="w-full pt-2">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="h-px bg-purple-200 flex-1" />
                      <span className="text-[10px] font-extrabold text-[#7C6FA0] uppercase tracking-wider px-1">
                        Tap to Pay via App
                      </span>
                      <div className="h-px bg-purple-200 flex-1" />
                    </div>

                    <div className="grid grid-cols-4 gap-2 w-full">
                      {/* 1. PhonePe */}
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("phonepe")}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-[#5f259f]/30 bg-[#5f259f]/5 hover:bg-[#5f259f]/10 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                        title="Open PhonePe with payment pre-filled"
                      >
                        <div className="w-8 h-8 rounded-full bg-[#5f259f] text-white flex items-center justify-center text-sm font-black shadow-xs group-hover:scale-110 transition-transform">
                          पे
                        </div>
                        <span className="text-[10px] font-extrabold text-[#1A1A2E] mt-1">
                          PhonePe
                        </span>
                      </button>

                      {/* 2. Google Pay */}
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("gpay")}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-100/70 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                        title="Open Google Pay with payment pre-filled"
                      >
                        <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xs font-black shadow-xs group-hover:scale-110 transition-transform overflow-hidden">
                          <span className="text-[#4285F4] font-black">G</span>
                          <span className="text-[#EA4335] font-black">P</span>
                        </div>
                        <span className="text-[10px] font-extrabold text-[#1A1A2E] mt-1">
                          GPay
                        </span>
                      </button>

                      {/* 3. Paytm */}
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("paytm")}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-cyan-200 bg-cyan-50/50 hover:bg-cyan-100/70 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                        title="Open Paytm with payment pre-filled"
                      >
                        <div className="w-8 h-8 rounded-full bg-[#002E6E] text-white flex items-center justify-center text-[8px] font-black tracking-tight shadow-xs group-hover:scale-110 transition-transform">
                          Paytm
                        </div>
                        <span className="text-[10px] font-extrabold text-[#1A1A2E] mt-1">
                          Paytm
                        </span>
                      </button>

                      {/* 4. Any UPI App */}
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("any")}
                        className="flex flex-col items-center justify-center p-2 rounded-xl border border-purple-200 bg-purple-50/50 hover:bg-purple-100/70 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                        title="Open Any UPI App"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5B21F5] to-purple-600 text-white flex items-center justify-center text-sm font-black shadow-xs group-hover:scale-110 transition-transform">
                          ⚡
                        </div>
                        <span className="text-[10px] font-extrabold text-[#1A1A2E] mt-1">
                          Any UPI
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-gray-500 font-medium pt-1">
                    <span>Session expires in:</span>
                    <span className="font-extrabold text-[#5f259f] bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                      ⏱ {formattedTime}
                    </span>
                  </div>
                </div>
              )}

              {/* TAB 2: PHONEPE APP DIRECT */}
              {activeTab === "app" && (
                <div className="space-y-3 py-1">
                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-50 to-indigo-50/60 border border-purple-200/80 text-center">
                    <div className="w-10 h-10 mx-auto rounded-2xl bg-[#5f259f] text-white flex items-center justify-center text-lg font-bold shadow-md mb-1.5">
                      पे
                    </div>
                    <h4 className="font-extrabold text-sm text-gray-900">
                      Tap App to Pay Instantly
                    </h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Select your installed UPI app to pay ₹{amount} directly on this phone
                    </p>
                  </div>

                  {/* 4 1-Tap UPI Apps */}
                  <div className="grid grid-cols-4 gap-2 w-full">
                    {/* 1. PhonePe */}
                    <button
                      type="button"
                      onClick={() => handleLaunchUpiApp("phonepe")}
                      className="flex flex-col items-center justify-center p-2 rounded-xl border border-[#5f259f]/40 bg-[#5f259f]/5 hover:bg-[#5f259f]/15 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                      title="Open PhonePe app"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#5f259f] text-white flex items-center justify-center text-xs font-black shadow-xs group-hover:scale-110 transition-transform">
                        पे
                      </div>
                      <span className="text-[10px] font-extrabold text-[#1A1A2E] mt-1">
                        PhonePe
                      </span>
                    </button>

                    {/* 2. Google Pay */}
                    <button
                      type="button"
                      onClick={() => handleLaunchUpiApp("gpay")}
                      className="flex flex-col items-center justify-center p-2 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-100/70 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                      title="Open Google Pay"
                    >
                      <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xs font-black shadow-xs group-hover:scale-110 transition-transform overflow-hidden">
                        <span className="text-[#4285F4] font-black">G</span>
                        <span className="text-[#EA4335] font-black">P</span>
                      </div>
                      <span className="text-[10px] font-extrabold text-[#1A1A2E] mt-1">
                        GPay
                      </span>
                    </button>

                    {/* 3. Paytm */}
                    <button
                      type="button"
                      onClick={() => handleLaunchUpiApp("paytm")}
                      className="flex flex-col items-center justify-center p-2 rounded-xl border border-cyan-200 bg-cyan-50/50 hover:bg-cyan-100/70 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                      title="Open Paytm"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#002E6E] text-white flex items-center justify-center text-[8px] font-black tracking-tight shadow-xs group-hover:scale-110 transition-transform">
                        Paytm
                      </div>
                      <span className="text-[10px] font-extrabold text-[#1A1A2E] mt-1">
                        Paytm
                      </span>
                    </button>

                    {/* 4. Any UPI App */}
                    <button
                      type="button"
                      onClick={() => handleLaunchUpiApp("any")}
                      className="flex flex-col items-center justify-center p-2 rounded-xl border border-purple-200 bg-purple-50/50 hover:bg-purple-100/70 active:scale-95 transition-all cursor-pointer shadow-2xs group"
                      title="Open Any UPI App"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5B21F5] to-purple-600 text-white flex items-center justify-center text-sm font-black shadow-xs group-hover:scale-110 transition-transform">
                        ⚡
                      </div>
                      <span className="text-[10px] font-extrabold text-[#1A1A2E] mt-1">
                        Any UPI
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-[11px] text-gray-500 font-medium">
                    <span>Session valid for:</span>
                    <span className="font-extrabold text-[#5f259f] bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                      ⏱ {formattedTime}
                    </span>
                  </div>
                </div>
              )}

              {/* TAB 3: ENTER UPI ID */}
              {activeTab === "upi_id" && (
                <div className="space-y-3 p-1">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Enter PhonePe / Bank UPI ID
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="e.g. mobile@ybl, username@ibl"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#5f259f]/30 focus:border-[#5f259f]"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                        PhonePe
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      A payment request will be sent to your PhonePe mobile app.
                    </p>
                  </div>
                </div>
              )}

              {/* Main Pay Action */}
              <button
                type="button"
                onClick={handlePayNow}
                className="w-full bg-[#5f259f] hover:bg-[#501c87] active:bg-[#431475] text-white font-extrabold py-3.5 px-4 rounded-2xl shadow-lg shadow-purple-900/25 flex items-center justify-center gap-2 transition-all cursor-pointer text-base font-display active:scale-[0.98]"
              >
                <span>Pay ₹{amount} via PhonePe</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-5 h-5">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {/* Alternate method link: "us ammound per click krne ke bad payment page khule" */}
              <div className="pt-2 border-t border-gray-100 text-center">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onChangePaymentMethod();
                  }}
                  className="text-xs font-bold text-[#5f259f] hover:text-[#431475] hover:underline cursor-pointer py-1 inline-flex items-center gap-1"
                >
                  <span>Pay via Cash on Delivery, Card, or Net Banking instead</span>
                  <span>→</span>
                </button>
              </div>

              {/* Security Footnote */}
              <div className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-2 pt-1">
                <span>🔒 256-bit Encrypted</span>
                <span>•</span>
                <span>NPCI / RBI Authorized</span>
                <span>•</span>
                <span>PhonePe PG</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
