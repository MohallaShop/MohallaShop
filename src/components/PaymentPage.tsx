import { useState } from "react";
import type { CartItem, User, Address, OrderRecord } from "@/types";
import { apiCreateOrder } from "@/lib/api";
import { getWalletData, deductWalletFunds } from "@/lib/wallet";
import type { DeliverySelection } from "./DeliveryOptionsSelector";

type PaymentPageProps = {
  cartItems: CartItem[];
  user: User | null;
  selectedAddress: Address;
  deliverySelection?: DeliverySelection;
  onBackToCheckout: () => void;
  onPaymentSuccess: (order: OrderRecord, orderId: number, orderNumber: string) => void;
};

export default function PaymentPage({
  cartItems,
  user,
  selectedAddress,
  deliverySelection,
  onBackToCheckout,
  onPaymentSuccess,
}: PaymentPageProps) {
  const [delivery] = useState<DeliverySelection>(
    deliverySelection || {
      type: "instant",
      dateType: "today",
      customDate: new Date().toISOString().split("T")[0],
      slot: "10:00 AM – 12:00 PM",
      effectiveDateLabel: "Today",
      effectiveTimeLabel: "10:00 AM – 12:00 PM",
      summaryLabel: "10–15 mins",
    }
  );

  const [paymentMethod, setPaymentMethod] = useState<"cod" | "upi" | "card" | "wallet">("cod");
  const [upiOption, setUpiOption] = useState<"gpay" | "phonepe" | "paytm" | "custom">("gpay");
  const [customUpiId, setCustomUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [walletOption, setWalletOption] = useState<"mohallamart" | "paytm" | "amazon" | "phonepe">("mohallamart");
  const walletData = getWalletData(user?.id);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [idempotencyKey] = useState(() => "idem-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9));

  // Dynamic calculations supporting Instant, Scheduled, and Self Pickup
  const isPickup = delivery.type === "pickup";
  const itemTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = isPickup ? 0 : itemTotal >= 199 || itemTotal === 0 ? 0 : 40;
  const packagingFee = isPickup ? 0 : itemTotal > 0 ? 7 : 0;
  const platformFee = itemTotal > 0 ? 6 : 0;
  const totalPayable = itemTotal + deliveryFee + packagingFee + platformFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    // 1. Validations
    if (cartItems.length === 0) {
      setErrorMsg("Your cart is empty. Please add products to proceed.");
      return;
    }
    if (!selectedAddress || !selectedAddress.house || !selectedAddress.street) {
      setErrorMsg("Please select a valid delivery address.");
      return;
    }

    if (paymentMethod === "upi" && upiOption === "custom") {
      if (!customUpiId.includes("@")) {
        setErrorMsg("Please enter a valid UPI ID (e.g. mobile@upi)");
        return;
      }
    }

    if (paymentMethod === "card") {
      const cleanNum = cardNumber.replace(/\s+/g, "");
      if (cleanNum.length < 15) {
        setErrorMsg("Please enter a valid 16-digit Card Number.");
        return;
      }
      if (!cardExpiry.includes("/") || cardExpiry.length < 5) {
        setErrorMsg("Please enter Card Expiry as MM/YY.");
        return;
      }
      if (cardCvv.length < 3) {
        setErrorMsg("Please enter a valid 3-digit CVV.");
        return;
      }
    }

    if (paymentMethod === "wallet" && walletOption === "mohallamart") {
      if (walletData.balance < totalPayable) {
        setErrorMsg(
          `Insufficient MohallaMart Wallet balance (₹${walletData.balance.toFixed(2)}). Total payable is ₹${totalPayable.toFixed(2)}. Please add money in Account > Wallet, or choose another payment method.`
        );
        return;
      }
    }

    // 2. Prevent duplicate clicks
    if (loading) return;
    setLoading(true);

    try {
      const primaryShop = cartItems[0]?.shop || "Mohalla Kirana";
      const payload = {
        userId: user?.id || undefined,
        idempotencyKey,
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
        total: totalPayable,
        paymentMethod,
        paymentStatus: paymentMethod === "cod" ? "cod" : "paid",
        deliveryAddress: selectedAddress,
        deliveryOption: delivery.type,
        scheduledSlot: delivery.type === "instant" ? "" : `${delivery.effectiveDateLabel} • ${delivery.effectiveTimeLabel}`,
        estimatedDelivery: delivery.summaryLabel,
      };

      const res = await apiCreateOrder(payload);

      // Deduct from MohallaMart wallet if used
      if (paymentMethod === "wallet" && walletOption === "mohallamart") {
        deductWalletFunds(user?.id, totalPayable, res.orderNumber);
      }

      // On successful order creation:
      onPaymentSuccess(res.order, res.orderId, res.orderNumber);
    } catch (err: any) {
      console.error("Order creation failed:", err);
      setErrorMsg(
        err.message ||
          "Payment processing failed. Your cart has NOT been charged or cleared. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 animate-fade-in pb-28">
      {/* Navigation Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E4E0F5] flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToCheckout}
            disabled={loading}
            className="p-2 -ml-2 rounded-xl hover:bg-[#F0EEFF] text-[#1A1A2E] transition-colors cursor-pointer disabled:opacity-50"
            title="Back to Checkout"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-5 h-5">
              <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#1A1A2E] font-display">
              Payment Method & Order Finalization
            </h1>
            <p className="text-xs text-[#7C6FA0] mt-0.5">
              Step 3 of 3: Secure payment authorization
            </p>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="text-[#16A34A] flex items-center gap-1">✓ Cart</span>
          <span className="text-[#A198BD]">→</span>
          <span className="text-[#16A34A] flex items-center gap-1">✓ Address</span>
          <span className="text-[#A198BD]">→</span>
          <span className="text-[#5B21F5] bg-[#EDE9FE] px-2.5 py-1 rounded-full">
            3. Payment
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-3 animate-slide-up">
          <span className="text-xl flex-shrink-0">⚠️</span>
          <div className="flex-1">{errorMsg}</div>
          <button
            type="button"
            onClick={() => setErrorMsg("")}
            className="text-red-500 hover:text-red-700 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Payment Methods */}
        <div className="lg:col-span-7 space-y-5">
          {/* Select Payment Method */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#1A1A2E] uppercase tracking-wider">
              Select Payment Method
            </h2>

            <div className="space-y-3">
              {/* Option 1: Cash on Delivery (COD) */}
              <div
                onClick={() => setPaymentMethod("cod")}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  paymentMethod === "cod"
                    ? "border-[#5B21F5] bg-[#FAF9FF] shadow-xs"
                    : "border-[#E4E0F5] hover:border-[#5B21F5]/30 bg-white"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center ${
                      paymentMethod === "cod" ? "border-[#5B21F5]" : "border-[#C4B8E8]"
                    }`}
                  >
                    {paymentMethod === "cod" && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#5B21F5]" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">💵</span>
                      <span className="font-bold text-sm text-[#1A1A2E]">
                        Cash on Delivery (COD)
                      </span>
                      <span className="text-[10px] font-bold bg-[#DCFCE7] text-[#16A34A] px-2 py-0.5 rounded-full">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-[#7C6FA0] mt-1">
                      Pay cash or scan rider's QR code upon receiving delivery at your doorstep.
                    </p>
                  </div>
                </div>
              </div>

              {/* Option 2: UPI */}
              <div
                onClick={() => setPaymentMethod("upi")}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  paymentMethod === "upi"
                    ? "border-[#5B21F5] bg-[#FAF9FF] shadow-xs"
                    : "border-[#E4E0F5] hover:border-[#5B21F5]/30 bg-white"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center ${
                      paymentMethod === "upi" ? "border-[#5B21F5]" : "border-[#C4B8E8]"
                    }`}
                  >
                    {paymentMethod === "upi" && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#5B21F5]" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📱</span>
                      <span className="font-bold text-sm text-[#1A1A2E]">
                        UPI / QR (Google Pay, PhonePe, Paytm)
                      </span>
                    </div>
                    <p className="text-xs text-[#7C6FA0] mt-1">
                      Instant 1-click payment via your preferred UPI application.
                    </p>

                    {/* Sub-options when UPI is active */}
                    {paymentMethod === "upi" && (
                      <div className="mt-3 pt-3 border-t border-[#EDE9FE] space-y-2.5" onClick={(e) => e.stopPropagation()}>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { id: "gpay", label: "Google Pay", icon: "🟢" },
                              { id: "phonepe", label: "PhonePe", icon: "🟣" },
                              { id: "paytm", label: "Paytm UPI", icon: "🔵" },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setUpiOption(opt.id)}
                              className={`p-2 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-1.5 ${
                                upiOption === opt.id
                                  ? "bg-[#EDE9FE] text-[#5B21F5] border-[#5B21F5]"
                                  : "bg-white text-[#475569] border-[#E4E0F5]"
                              }`}
                            >
                              <span>{opt.icon}</span>
                              <span>{opt.label}</span>
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Or enter UPI ID (e.g. mobile@upi)"
                            value={customUpiId}
                            onChange={(e) => {
                              setCustomUpiId(e.target.value);
                              setUpiOption("custom");
                            }}
                            className="flex-1 bg-white border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Option 3: Credit / Debit Card */}
              <div
                onClick={() => setPaymentMethod("card")}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  paymentMethod === "card"
                    ? "border-[#5B21F5] bg-[#FAF9FF] shadow-xs"
                    : "border-[#E4E0F5] hover:border-[#5B21F5]/30 bg-white"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center ${
                      paymentMethod === "card" ? "border-[#5B21F5]" : "border-[#C4B8E8]"
                    }`}
                  >
                    {paymentMethod === "card" && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#5B21F5]" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">💳</span>
                      <span className="font-bold text-sm text-[#1A1A2E]">
                        Credit / Debit Card
                      </span>
                      <span className="text-[10px] text-[#7C6FA0]">
                        Visa, Mastercard, RuPay
                      </span>
                    </div>

                    {paymentMethod === "card" && (
                      <div className="mt-3 pt-3 border-t border-[#EDE9FE] space-y-2.5" onClick={(e) => e.stopPropagation()}>
                        <div>
                          <label className="text-[10px] font-bold text-[#1A1A2E] block mb-1">
                            Card Number
                          </label>
                          <input
                            type="text"
                            placeholder="1234 5678 9123 4567"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="w-full bg-white border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-[#1A1A2E] block mb-1">
                              Expiry Date (MM/YY)
                            </label>
                            <input
                              type="text"
                              placeholder="MM/YY"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              className="w-full bg-white border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-[#1A1A2E] block mb-1">
                              CVV
                            </label>
                            <input
                              type="password"
                              placeholder="123"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              className="w-full bg-white border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Option 4: Digital Wallet / MohallaMart Cash */}
              <div
                onClick={() => setPaymentMethod("wallet")}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  paymentMethod === "wallet"
                    ? "border-[#5B21F5] bg-[#FAF9FF] shadow-xs"
                    : "border-[#E4E0F5] hover:border-[#5B21F5]/30 bg-white"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center ${
                      paymentMethod === "wallet" ? "border-[#5B21F5]" : "border-[#C4B8E8]"
                    }`}
                  >
                    {paymentMethod === "wallet" && (
                      <div className="w-2.5 h-2.5 rounded-full bg-[#5B21F5]" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">👛</span>
                        <span className="font-bold text-sm text-[#1A1A2E]">
                          Digital Wallet / MohallaMart Cash
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#5B21F5] bg-[#EDE9FE] px-2 py-0.5 rounded-full">
                        Balance: ₹{walletData.balance.toFixed(2)}
                      </span>
                    </div>

                    {paymentMethod === "wallet" && (
                      <div className="mt-3 pt-3 border-t border-[#EDE9FE] space-y-2.5" onClick={(e) => e.stopPropagation()}>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(
                            [
                              { id: "mohallamart", label: "MohallaMart", sub: `₹${walletData.balance.toFixed(2)}` },
                              { id: "paytm", label: "Paytm", sub: "Wallet" },
                              { id: "amazon", label: "Amazon Pay", sub: "Wallet" },
                              { id: "phonepe", label: "PhonePe", sub: "Wallet" },
                            ] as const
                          ).map((w) => (
                            <button
                              key={w.id}
                              type="button"
                              onClick={() => setWalletOption(w.id)}
                              className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                                walletOption === w.id
                                  ? "bg-[#EDE9FE] text-[#5B21F5] border-[#5B21F5] font-bold shadow-2xs"
                                  : "bg-white text-[#475569] border-[#E4E0F5] hover:border-[#5B21F5]/40"
                              }`}
                            >
                              <div className="text-xs font-bold truncate">{w.label}</div>
                              <div className="text-[10px] text-[#7C6FA0] truncate mt-0.5">{w.sub}</div>
                            </button>
                          ))}
                        </div>

                        {walletOption === "mohallamart" && (
                          <div className={`p-2.5 rounded-xl text-xs font-medium ${
                            walletData.balance >= totalPayable
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}>
                            {walletData.balance >= totalPayable ? (
                              <span>✓ Sufficient balance! ₹{totalPayable.toFixed(2)} will be deducted from your wallet instantly.</span>
                            ) : (
                              <span>⚠️ Insufficient balance (₹{walletData.balance.toFixed(2)}). Total payable is ₹{totalPayable.toFixed(2)}. Please add money in Account &gt; Wallet or choose UPI/COD.</span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Details & Confirmation Button */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#1A1A2E] uppercase tracking-wider">
              Payment Summary
            </h2>

            {/* Selected Delivery Option Badge */}
            <div className="p-3 bg-[#FAF9FF] border border-[#EDE9FE] rounded-xl text-xs space-y-1">
              <div className="font-bold text-[#5B21F5] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span>{isPickup ? "🏪" : delivery.type === "schedule" ? "⏱️" : "⚡"}</span>
                  <span>{isPickup ? "Store Self Pickup" : delivery.type === "schedule" ? "Scheduled Delivery" : "Instant Delivery"}</span>
                </span>
                <span className="text-[10px] bg-[#EDE9FE] text-[#5B21F5] px-2 py-0.5 rounded-full font-bold uppercase">
                  {delivery.type}
                </span>
              </div>
              <p className="text-[#1A1A2E] font-medium text-[11px]">
                {delivery.summaryLabel}
              </p>
            </div>

            {/* Delivery Address Review OR Store Pickup Point */}
            <div className="p-3 bg-white border border-[#E4E0F5] rounded-xl text-xs space-y-0.5">
              <div className="font-bold text-[#5B21F5] flex items-center justify-between">
                <span>{isPickup ? "🏪 Pickup Store Point:" : "📍 Delivering To:"}</span>
                {!isPickup && (
                  <button
                    type="button"
                    onClick={onBackToCheckout}
                    className="text-[11px] underline cursor-pointer"
                  >
                    Change
                  </button>
                )}
              </div>
              {isPickup ? (
                <>
                  <div className="font-bold text-[#1A1A2E]">{cartItems[0]?.shop || "Mohalla Kirana Store"}</div>
                  <p className="text-[#475569]">Main Bazaar, Civil Lines, Morena, MP - 476001</p>
                  <p className="text-[#16A34A] font-semibold text-[10px]">Zero delivery charges • Collect directly from counter</p>
                </>
              ) : (
                <>
                  <div className="font-bold text-[#1A1A2E]">
                    {selectedAddress.name || user?.name || "Customer"}
                  </div>
                  <p className="text-[#475569] truncate">
                    {selectedAddress.house}, {selectedAddress.street}, {selectedAddress.area}
                  </p>
                  <p className="text-[#7C6FA0] text-[11px]">
                    {selectedAddress.city} - {selectedAddress.pincode}
                  </p>
                </>
              )}
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Items Total</span>
                <span className="font-semibold text-[#1A1A2E]">₹{itemTotal}</span>
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Delivery Partner Fee</span>
                {deliveryFee === 0 ? (
                  <span className="font-bold text-[#16A34A]">{isPickup ? "FREE (Self Pickup)" : "FREE"}</span>
                ) : (
                  <span className="font-semibold text-[#1A1A2E]">₹{deliveryFee}</span>
                )}
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Packaging & Safe Bag</span>
                {packagingFee === 0 ? (
                  <span className="font-bold text-[#16A34A]">FREE</span>
                ) : (
                  <span className="font-semibold text-[#1A1A2E]">₹{packagingFee}</span>
                )}
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Platform Support Fee</span>
                <span className="font-semibold text-[#1A1A2E]">₹{platformFee}</span>
              </div>

              <div className="h-px bg-[#E4E0F5] my-2" />

              <div className="flex justify-between items-center text-base sm:text-lg font-black text-[#1A1A2E] font-display">
                <span>Total to Pay</span>
                <span className="text-[#5B21F5]">₹{totalPayable}</span>
              </div>
            </div>

            {/* Confirm & Place Order CTA */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-black py-4 px-4 rounded-xl shadow-lg shadow-green-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer text-base disabled:opacity-60"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Processing Order...</span>
                </>
              ) : (
                <>
                  <span>
                    {paymentMethod === "cod" ? "Confirm Order (COD)" : `Pay ₹${totalPayable} Now`}
                  </span>
                  <span>→</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#7C6FA0]">
              <span>🔒 256-bit Secure Encryption</span>
              <span>•</span>
              <span>100% Purchase Protection</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
