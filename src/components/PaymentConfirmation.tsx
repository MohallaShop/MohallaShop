import React, { useState, useEffect } from "react";
import type { OrderRecord } from "@/types";

export interface PaymentConfirmationProps {
  order: OrderRecord;
  onViewOrder: (orderId: number | string) => void;
  onContinueShopping: () => void;
}

export default function PaymentConfirmation({
  order,
  onViewOrder,
  onContinueShopping,
}: PaymentConfirmationProps) {
  // Phase: 0 = printer entrance, 1 = receipt feeding out, 2 = completed with action buttons
  const [phase, setPhase] = useState<"enter" | "printing" | "completed">("enter");

  useEffect(() => {
    // 1. Printer unit appears
    const timer1 = setTimeout(() => {
      setPhase("printing");
      // Optional subtle haptic pulse for mobile receipt feed
      try {
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(30);
        }
      } catch { }
    }, 450);

    // 2. Receipt finishes printing and shows final confirmed state with actions
    const timer2 = setTimeout(() => {
      setPhase("completed");
      try {
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate([40, 80, 40]);
        }
      } catch { }
    }, 2800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  const handleSkip = () => {
    setPhase("completed");
  };

  // Extract real order fields
  const orderNumber = order.order_number || `MM-2026-${order.id || "101"}`;
  const shopName = order.shop_name || "MohallaMart Partner Store";
  const shopAddress = order.shop_address || "Civil Lines, Morena";
  const items = Array.isArray(order.items) ? order.items : [];
  const subtotal = Number(order.items_total) || 0;
  const deliveryFee = Number(order.delivery_fee) || 0;
  const packagingFee = Number(order.packaging_fee) || 0;
  const platformFee = Number(order.platform_fee) || 0;
  const discount = Number(order.discount) || 0;
  const totalAmount = Number(order.total) || subtotal + deliveryFee + packagingFee + platformFee - discount;

  const orderDate = order.created_at
    ? new Date(order.created_at).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : new Date().toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

  const paymentMethodLabel = (() => {
    const m = (order.payment_method || "upi").toLowerCase();
    if (m === "upi") return "UPI / QR Payment";
    if (m === "cod") return "Cash on Delivery (COD)";
    if (m === "card") return "Debit / Credit Card";
    if (m === "wallet") return "MohallaMart Wallet";
    if (m === "netbanking") return "Net Banking";
    return order.payment_method || "Online Payment";
  })();

  const isPaid = order.payment_status === "paid";

  return (
    <div className="fixed inset-0 z-50 bg-[#FAF9FF]/95 backdrop-blur-md flex flex-col items-center justify-start overflow-y-auto px-3 py-5 sm:py-8 antialiased animate-fade-in select-none">
      {/* Top Bar with Status & Skip button */}
      <div className="w-full max-w-[360px] flex items-center justify-between gap-2 mb-3 px-1">
        <div
          className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border shadow-2xs shrink-0 ${
            isPaid
              ? "text-emerald-700 bg-emerald-50 border-emerald-200"
              : "text-amber-800 bg-amber-50 border-amber-200"
          }`}
        >
          <span className={`w-2 h-2 rounded-full shrink-0 ${isPaid ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
          <span className="whitespace-nowrap">{isPaid ? "Payment Verified" : "Order Placed (COD)"}</span>
        </div>

        {phase !== "completed" ? (
          <button
            type="button"
            onClick={handleSkip}
            className="text-[11px] font-semibold text-[#5B21F5] hover:text-[#4A17D4] bg-white border border-[#E4E0F5] px-2.5 py-1 rounded-full shadow-2xs cursor-pointer transition-all active:scale-95 shrink-0"
          >
            Skip Animation →
          </button>
        ) : (
          <span className="text-[10.5px] font-bold text-[#7C6FA0] tracking-wide uppercase shrink-0 bg-[#F3EEFF] border border-[#E9DFFF] px-2.5 py-0.5 rounded-full">
            Receipt Ready ✓
          </span>
        )}
      </div>

      {/* Main Container */}
      <div className="w-full max-w-[340px] sm:max-w-[360px] flex flex-col items-center relative">
        {/* ─── 1. THERMAL PRINTER UNIT ─── */}
        <div className="w-full relative z-30 receipt-printer-appear">
          <div className="w-full bg-gradient-to-b from-[#2E2A44] via-[#211E33] to-[#161424] rounded-2xl p-2.5 px-3.5 shadow-2xl border border-[#433D60] flex items-center justify-between gap-2">
            {/* Left: Printer brand pill */}
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-md bg-[#5B21F5] flex items-center justify-center text-[10px] text-white font-black shadow-inner">
                MS
              </div>
              <span className="text-[11px] font-bold text-white tracking-wide">
                MohallaShop<span className="text-[#A78BFA] text-[9px] font-normal">™</span>
              </span>
            </div>

            {/* Middle: Slot indicator line */}
            <div className="flex-1 max-w-[120px] h-1.5 bg-[#0C0B14] rounded-full shadow-inner border-b border-white/10" />

            {/* Right: Power & Activity Status LED */}
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  phase === "printing"
                    ? "bg-amber-400 shadow-[0_0_8px_#fbbf24] animate-ping"
                    : "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                }`}
              />
              <span className="text-[9.5px] font-mono text-slate-300 font-medium uppercase tracking-wider">
                {phase === "printing" ? "FEED" : "OK"}
              </span>
            </div>
          </div>

          {/* Realistic printer paper exit slot */}
          <div className="w-[88%] mx-auto h-2 bg-[#0C0B14] rounded-b-md shadow-inner relative -mt-0.5 z-20" />
        </div>

        {/* ─── 2. THE THERMAL RECEIPT PAPER ─── */}
        <div className="w-[92%] sm:w-[94%] relative z-10 -mt-1.5">
          <div
            className={`w-full bg-white text-[#1A1A2E] rounded-b-2xl shadow-2xl border-x border-b border-slate-200/90 overflow-hidden transition-all duration-500 ${
              phase === "enter"
                ? "opacity-0 max-h-0"
                : phase === "printing"
                ? "receipt-paper-printing"
                : "opacity-100 transform translate-y-0"
            }`}
          >
            {/* Paper Header / Store Branding */}
            <div className="p-4 pb-2 text-center bg-gradient-to-b from-slate-50 to-white border-b border-dashed border-slate-200">
              <div className="w-10 h-10 rounded-full bg-[#EDE9FE] border-2 border-white shadow-sm mx-auto flex items-center justify-center text-lg mb-1.5">
                🏪
              </div>
              <h2 className="text-base font-extrabold text-[#1A1A2E] tracking-tight leading-tight">
                {shopName}
              </h2>
              <p className="text-[11px] text-[#7C6FA0] mt-0.5">{shopAddress}</p>
              <div className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-bold border border-emerald-200">
                <span>✓</span>
                <span>{isPaid ? "Payment Confirmed" : "Order Placed (COD)"}</span>
              </div>
            </div>

            {/* Receipt Metadata */}
            <div className="px-4 py-2.5 bg-white border-b border-dashed border-slate-200 text-xs">
              <div className="flex justify-between py-0.5 text-[11.5px]">
                <span className="text-[#7C6FA0]">Order ID</span>
                <span className="font-mono font-bold text-[#1A1A2E] tracking-tight">
                  {orderNumber}
                </span>
              </div>
              <div className="flex justify-between py-0.5 text-[11.5px]">
                <span className="text-[#7C6FA0]">Date & Time</span>
                <span className="text-[#1A1A2E] font-medium">{orderDate}</span>
              </div>
              <div className="flex justify-between py-0.5 text-[11.5px]">
                <span className="text-[#7C6FA0]">Payment Method</span>
                <span className="font-semibold text-[#1A1A2E]">{paymentMethodLabel}</span>
              </div>
              <div className="flex justify-between py-0.5 text-[11.5px]">
                <span className="text-[#7C6FA0]">Status</span>
                <span className="font-bold text-emerald-600 uppercase tracking-wide">
                  {isPaid ? "Paid in Full" : "Due on Delivery"}
                </span>
              </div>
            </div>

            {/* Items Summary */}
            <div className="px-4 py-2.5 bg-white border-b border-dashed border-slate-200">
              <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider mb-1.5">
                Order Summary ({items.length} {items.length === 1 ? "item" : "items"})
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {items.map((item, idx) => {
                  const qty = Math.max(1, Number(item.qty || (item as any).quantity) || 1);
                  const price = Number(item.price) || 0;
                  const itemTotal = price * qty;
                  return (
                    <div
                      key={`${item.name}-${idx}`}
                      className="flex items-center justify-between text-xs text-[#2D2A3E]"
                    >
                      <div className="flex items-center gap-1.5 min-w-0 pr-2">
                        <span className="text-xs">{item.emoji || "🛍️"}</span>
                        <span className="truncate font-medium text-[11.5px]">
                          {item.name || (item as any).product_name}
                        </span>
                        <span className="text-[10.5px] text-[#7C6FA0] font-semibold">
                          ×{qty}
                        </span>
                      </div>
                      <span className="font-semibold text-[11.5px] flex-shrink-0">
                        ₹{itemTotal}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pricing Breakdown */}
            <div className="px-4 py-2.5 bg-[#FAF9FF] border-b border-dashed border-slate-200 space-y-1 text-xs">
              <div className="flex justify-between text-[#524B66] text-[11px]">
                <span>Items Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-[#524B66] text-[11px]">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
              </div>
              {packagingFee > 0 && (
                <div className="flex justify-between text-[#524B66] text-[11px]">
                  <span>Packaging & Handling</span>
                  <span>₹{packagingFee}</span>
                </div>
              )}
              {platformFee > 0 && (
                <div className="flex justify-between text-[#524B66] text-[11px]">
                  <span>Platform Fee</span>
                  <span>₹{platformFee}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 text-[11px] font-semibold">
                  <span>Savings & Discounts</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="h-px bg-slate-200 my-1" />
              <div className="flex justify-between items-baseline pt-0.5">
                <span className="font-extrabold text-sm text-[#1A1A2E]">
                  {isPaid ? "Total Paid" : "Total Due on Delivery"}
                </span>
                <span className="font-extrabold text-base text-[#5B21F5]">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Thermal Barcode & Thank You */}
            <div className="p-3 bg-white text-center">
              {/* Barcode SVG representation */}
              <div className="flex justify-center items-center py-1">
                <svg
                  className="w-48 h-9 text-slate-800"
                  viewBox="0 0 200 40"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="5" y="0" width="3" height="35" />
                  <rect x="11" y="0" width="1" height="35" />
                  <rect x="15" y="0" width="4" height="35" />
                  <rect x="22" y="0" width="2" height="35" />
                  <rect x="27" y="0" width="1" height="35" />
                  <rect x="31" y="0" width="5" height="35" />
                  <rect x="39" y="0" width="2" height="35" />
                  <rect x="44" y="0" width="3" height="35" />
                  <rect x="50" y="0" width="1" height="35" />
                  <rect x="54" y="0" width="4" height="35" />
                  <rect x="61" y="0" width="2" height="35" />
                  <rect x="66" y="0" width="5" height="35" />
                  <rect x="74" y="0" width="1" height="35" />
                  <rect x="78" y="0" width="3" height="35" />
                  <rect x="84" y="0" width="2" height="35" />
                  <rect x="89" y="0" width="4" height="35" />
                  <rect x="96" y="0" width="2" height="35" />
                  <rect x="101" y="0" width="1" height="35" />
                  <rect x="105" y="0" width="5" height="35" />
                  <rect x="113" y="0" width="2" height="35" />
                  <rect x="118" y="0" width="3" height="35" />
                  <rect x="124" y="0" width="1" height="35" />
                  <rect x="128" y="0" width="4" height="35" />
                  <rect x="135" y="0" width="2" height="35" />
                  <rect x="140" y="0" width="5" height="35" />
                  <rect x="148" y="0" width="1" height="35" />
                  <rect x="152" y="0" width="3" height="35" />
                  <rect x="158" y="0" width="2" height="35" />
                  <rect x="163" y="0" width="4" height="35" />
                  <rect x="170" y="0" width="2" height="35" />
                  <rect x="175" y="0" width="1" height="35" />
                  <rect x="179" y="0" width="5" height="35" />
                  <rect x="187" y="0" width="2" height="35" />
                  <rect x="192" y="0" width="3" height="35" />
                </svg>
              </div>
              <div className="text-[9.5px] font-mono font-semibold text-[#7C6FA0] tracking-widest uppercase">
                {orderNumber}
              </div>
              <div className="text-[10px] font-bold text-[#5B21F5] mt-1 tracking-tight">
                Your Neighborhood Store · MohallaShop
              </div>
            </div>

            {/* Perforated / scalloped receipt tear bottom */}
            <div className="w-full h-3 bg-white border-t border-dashed border-slate-200 flex justify-between overflow-hidden px-1">
              {[...Array(18)].map((_, i) => (
                <div
                  key={i}
                  className="w-2.5 h-2.5 rounded-full bg-[#FAF9FF] -mt-1.5 flex-shrink-0"
                />
              ))}
            </div>
          </div>
        </div>

        {/* ─── 3. FINAL CONFIRMATION STATE & ACTIONS ─── */}
        {phase === "completed" && (
          <div className="w-full mt-4 space-y-3 animate-slide-up">
            {/* Payment / Order Confirmation Badge & Amount */}
            <div className={`bg-white rounded-2xl p-3.5 border shadow-sm text-center flex items-center justify-between px-4 ${
              isPaid ? "border-emerald-200" : "border-purple-200"
            }`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  isPaid ? "bg-emerald-100 text-emerald-600" : "bg-purple-100 text-[#5B21F5]"
                }`}>
                  ✓
                </div>
                <div className="text-left">
                  <div className={`text-xs font-bold ${isPaid ? "text-emerald-800" : "text-[#1A1A2E]"}`}>
                    {isPaid ? "Payment Successful" : "Order Placed (COD)"}
                  </div>
                  <div className={`text-[10.5px] font-medium ${isPaid ? "text-emerald-600" : "text-[#7C6FA0]"}`}>
                    {isPaid ? "Order confirmed with local shop" : "Pay at doorstep on delivery"}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm sm:text-base font-extrabold text-[#1A1A2E]">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </div>
                <div className={`text-[10px] font-bold uppercase ${isPaid ? "text-emerald-600" : "text-[#5B21F5]"}`}>
                  {isPaid ? "Verified" : "Collect on Delivery"}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onViewOrder(order.id || orderNumber)}
                className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-[0.98] text-white font-bold text-sm py-3 px-4 rounded-xl shadow-lg shadow-[#5B21F5]/25 flex items-center justify-center gap-2 transition-all cursor-pointer select-none"
              >
                <span>📦 View Order & Live Tracking</span>
                <span>→</span>
              </button>

              <button
                type="button"
                onClick={onContinueShopping}
                className="w-full bg-white hover:bg-[#F0EEFF] active:scale-[0.98] text-[#5B21F5] font-semibold text-xs py-2.5 px-4 rounded-xl border border-[#E4E0F5] transition-all cursor-pointer select-none"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
