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
          title: "Debiting MohallShop Wallet",
          subtitle: "Deducting from your registered MohallShop balance...",
          icon: "👛",
          color: "from-amber-600 to-orange-700",
          tag: "MohallShop Wallet",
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
    <div className="paymentprocessingmodal__overlay-001 animate-fade-in">
      <div className="paymentprocessingmodal__card-001 animate-scale-in">
        {/* Subtle decorative top bar */}
        <div className={`paymentprocessingmodal__container-001 ${methodMeta.color}`} />

        {/* ─── 1. BUSY / PROCESSING STATE ─── */}
        {isBusy && (
          <div className="paymentprocessingmodal__container-002">
            {/* Animated Pulsing Radar Rings */}
            <div className="paymentprocessingmodal__layout-001">
              <span className="paymentprocessingmodal__status-badge-001" />
              <span className="paymentprocessingmodal__status-badge-002" />
              <div className="paymentprocessingmodal__pill-001">
                {methodMeta.icon}
              </div>
            </div>

            <div>
              <span className="paymentprocessingmodal__status-badge-003">
                {status === "verifying" ? "Verifying Transaction" : methodMeta.tag}
              </span>
              <h3 className="paymentprocessingmodal__heading-001">
                {methodMeta.title}
              </h3>
              <p className="paymentprocessingmodal__copy-001">
                {methodMeta.subtitle}
              </p>
            </div>

            {/* Live Amount Box */}
            <div className="paymentprocessingmodal__layout-002">
              <span className="paymentprocessingmodal__text-001">Payable Amount</span>
              <span className="paymentprocessingmodal__text-002">
                ₹{amount.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="paymentprocessingmodal__layout-003">
              <span>🔒</span>
              <span>256-Bit Bank-Grade Encryption · Do Not Close</span>
            </div>
          </div>
        )}

        {/* ─── 2. FAILED STATE ─── */}
        {isFailed && (
          <div className="paymentprocessingmodal__container-002">
            <div className="paymentprocessingmodal__pill-002">
              ✕
            </div>

            <div>
              <span className="paymentprocessingmodal__status-badge-004">
                Payment Incomplete
              </span>
              <h3 className="paymentprocessingmodal__heading-002">
                Transaction Failed
              </h3>
              <p className="paymentprocessingmodal__copy-002">
                {errorMessage || "The transaction was declined or timed out. Please try again."}
              </p>
            </div>

            <div className="paymentprocessingmodal__container-003">
              <button
                type="button"
                onClick={onRetry}
                className="paymentprocessingmodal__action-button-001"
              >
                Retry Payment (₹{amount})
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="paymentprocessingmodal__action-button-002"
              >
                Choose Another Payment Method
              </button>
            </div>
          </div>
        )}

        {/* ─── 3. CANCELLED STATE ─── */}
        {isCancelled && (
          <div className="paymentprocessingmodal__container-002">
            <div className="paymentprocessingmodal__pill-003">
              ⚠️
            </div>

            <div>
              <span className="paymentprocessingmodal__status-badge-005">
                Cancelled
              </span>
              <h3 className="paymentprocessingmodal__heading-002">
                Payment Cancelled
              </h3>
              <p className="paymentprocessingmodal__copy-001">
                The payment session was cancelled. No money was deducted from your account.
              </p>
            </div>

            <div className="paymentprocessingmodal__container-004">
              <button
                type="button"
                onClick={onCancel}
                className="paymentprocessingmodal__action-button-003"
              >
                Return to Payment Options
              </button>
            </div>
          </div>
        )}

        {/* ─── 4. PENDING STATE ─── */}
        {isPending && (
          <div className="paymentprocessingmodal__container-002">
            <div className="paymentprocessingmodal__pill-004">
              ⏳
            </div>

            <div>
              <span className="paymentprocessingmodal__status-badge-006">
                Awaiting Confirmation
              </span>
              <h3 className="paymentprocessingmodal__heading-002">
                Payment Pending
              </h3>
              <p className="paymentprocessingmodal__copy-001">
                We are waiting for authorization from your bank/UPI provider. If money was debited, your order will automatically be confirmed.
              </p>
            </div>

            <div className="paymentprocessingmodal__container-003">
              <button
                type="button"
                onClick={onRetry}
                className="paymentprocessingmodal__action-button-003"
              >
                Check Status Again
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="paymentprocessingmodal__action-button-002"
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
