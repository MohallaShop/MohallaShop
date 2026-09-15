import React from "react";
import type { PaymentMethod } from "@/lib/payment";

export type PaymentStatus = "idle" | "processing" | "verifying" | "failed" | "cancelled" | "pending";

export interface PaymentProcessingModalProps {
  isOpen: boolean;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  shopName: string;
  errorMessage?: string;
  onRetry: () => void;
  onCancel: () => void;
}

export default function PaymentProcessingModal({
  isOpen,
  method,
  status,
  amount,
  shopName,
  errorMessage,
  onRetry,
  onCancel,
}: PaymentProcessingModalProps) {
  if (!isOpen || status === "idle") return null;

  const isFailed = status === "failed";
  const isCancelled = status === "cancelled";
  const isPending = status === "pending";
  const isBusy = status === "processing" || status === "verifying";

  const methodMeta = (() => {
    switch (method) {
      case "upi":
        return {
          title: "Processing UPI Payment",
          subtitle: `Waiting for authorization from UPI app for ${shopName}...`,
          icon: "📱",
          color: "from-purple-600 to-indigo-700",
          tag: "UPI / PhonePe / GPay",
        };
      case "card":
        return {
          title: "Authorizing Card Transaction",
          subtitle: "Communicating securely with issuing bank & RBI gateway...",
          icon: "💳",
          color: "from-blue-600 to-indigo-700",
          tag: "Debit / Credit Card",
        };
      case "cod":
        return {
          title: "Confirming Cash on Delivery Order",
          subtitle: `Booking order with ${shopName}. Cash will be collected at doorstep.`,
          icon: "📦",
          color: "from-emerald-600 to-teal-700",
          tag: "Cash on Delivery",
        };
      case "wallet":
        return {
          title: "Debiting MohallaMart Wallet",
          subtitle: "Deducting from your registered MohallaMart balance...",
          icon: "👛",
          color: "from-amber-600 to-orange-700",
          tag: "MohallaMart Wallet",
        };
      case "netbanking":
        return {
          title: "Authenticating Net Banking",
          subtitle: "Establishing 256-bit encrypted banking session...",
          icon: "🏛️",
          color: "from-slate-700 to-slate-900",
          tag: "Net Banking",
        };
      default:
        return {
          title: "Processing Payment",
          subtitle: "Verifying your order transaction...",
          icon: "⚡",
          color: "from-[#5B21F5] to-indigo-700",
          tag: "Online Payment",
        };
    }
  })();

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in select-none">
      <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-sm w-full text-center shadow-2xl border border-slate-100 animate-scale-in relative overflow-hidden">
        {/* Subtle decorative top bar */}
        <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${methodMeta.color}`} />

        {/* ─── 1. BUSY / PROCESSING STATE ─── */}
        {isBusy && (
          <div className="space-y-4 py-2">
            {/* Animated Pulsing Radar Rings */}
            <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-[#5B21F5]/15 animate-ping duration-1000" />
              <span className="absolute inset-2 rounded-full bg-[#5B21F5]/25 animate-pulse" />
              <div className="relative z-10 w-14 h-14 rounded-full bg-gradient-to-tr from-[#5B21F5] to-purple-600 text-white flex items-center justify-center text-2xl shadow-lg shadow-[#5B21F5]/30">
                {methodMeta.icon}
              </div>
            </div>

            <div>
              <span className="inline-block text-[10px] font-bold text-[#5B21F5] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1.5">
                {status === "verifying" ? "Verifying Transaction" : methodMeta.tag}
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#1A1A2E] leading-tight">
                {methodMeta.title}
              </h3>
              <p className="text-xs text-[#7C6FA0] mt-1 px-2 leading-relaxed">
                {methodMeta.subtitle}
              </p>
            </div>

            {/* Live Amount Box */}
            <div className="bg-[#FAF9FF] p-3 rounded-2xl border border-[#E4E0F5] flex items-center justify-between px-4">
              <span className="text-xs text-[#7C6FA0] font-medium">Payable Amount</span>
              <span className="text-base font-extrabold text-[#5B21F5]">
                ₹{amount.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1.5 pt-1">
              <span>🔒</span>
              <span>256-Bit Bank-Grade Encryption · Do Not Close</span>
            </div>
          </div>
        )}

        {/* ─── 2. FAILED STATE ─── */}
        {isFailed && (
          <div className="space-y-4 py-2">
            <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center text-2xl shadow-sm">
              ✕
            </div>

            <div>
              <span className="inline-block text-[10px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1.5">
                Payment Incomplete
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#1A1A2E]">
                Transaction Failed
              </h3>
              <p className="text-xs text-rose-600 mt-1 px-2 leading-relaxed font-medium">
                {errorMessage || "The transaction was declined or timed out. Please try again."}
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={onRetry}
                className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-98 text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-md transition-all cursor-pointer"
              >
                Retry Payment (₹{amount})
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs py-2.5 px-4 rounded-xl transition-all cursor-pointer"
              >
                Choose Another Payment Method
              </button>
            </div>
          </div>
        )}

        {/* ─── 3. CANCELLED STATE ─── */}
        {isCancelled && (
          <div className="space-y-4 py-2">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 mx-auto flex items-center justify-center text-2xl shadow-sm">
              ⚠️
            </div>

            <div>
              <span className="inline-block text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1.5">
                Cancelled
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#1A1A2E]">
                Payment Cancelled
              </h3>
              <p className="text-xs text-[#7C6FA0] mt-1 px-2 leading-relaxed">
                The payment session was cancelled. No money was deducted from your account.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-md transition-all cursor-pointer"
              >
                Return to Payment Options
              </button>
            </div>
          </div>
        )}

        {/* ─── 4. PENDING STATE ─── */}
        {isPending && (
          <div className="space-y-4 py-2">
            <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 mx-auto flex items-center justify-center text-2xl shadow-sm animate-pulse">
              ⏳
            </div>

            <div>
              <span className="inline-block text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1.5">
                Awaiting Confirmation
              </span>
              <h3 className="text-base sm:text-lg font-black text-[#1A1A2E]">
                Payment Pending
              </h3>
              <p className="text-xs text-[#7C6FA0] mt-1 px-2 leading-relaxed">
                We are waiting for authorization from your bank/UPI provider. If money was debited, your order will automatically be confirmed.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={onRetry}
                className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-md transition-all cursor-pointer"
              >
                Check Status Again
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs py-2.5 px-4 rounded-xl transition-all cursor-pointer"
              >
                Back to Payment Methods
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
