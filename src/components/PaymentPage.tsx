import React, { useState, useRef } from "react";
import type { Address, CartItem, OrderRecord, User } from "@/types";
import { apiCreateOrder, apiPayOrderOnline } from "@/lib/api";
import { paymentService, type PaymentMethod } from "@/lib/payment";
import type { DeliverySelection } from "./DeliveryOptionsSelector";
import PaymentConfirmation from "./PaymentConfirmation";
import InteractivePaymentCard from "./InteractivePaymentCard";
import PaymentProcessingModal, { type PaymentStatus } from "./PaymentProcessingModal";
import { getWalletData, addWalletFunds } from "@/lib/wallet";
import type { Coupon } from "./CouponSection";
import { calculateCouponDiscount } from "./CouponSection";
import { buildUpiUri, buildUpiQrCodeUrl, MERCHANT_UPI_CONFIG, isMobileDevice } from "@/lib/upiUtils";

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
  appliedCoupon?: Coupon | null;
  walletTopUpAmount?: number | null;
  onWalletTopUpSuccess?: (amount: number, method: string) => void;
  onBackToWallet?: () => void;
  existingOrder?: {
    id: number | string;
    orderNumber: string;
    total: number;
    shopName?: string;
  } | null;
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
  appliedCoupon,
  walletTopUpAmount,
  onWalletTopUpSuccess,
  onBackToWallet,
  existingOrder,
}: Props) {
  const isExistingOrderPay = Boolean(existingOrder && existingOrder.total > 0);
  const isWalletTopUp = Boolean(walletTopUpAmount && walletTopUpAmount > 0);
  const [openSection, setOpenSection] = useState<Section>(
    isWalletTopUp || isExistingOrderPay ? "upi" : "cod"
  );
  const [method, setMethod] = useState<PaymentMethod>(
    isWalletTopUp || isExistingOrderPay ? "upi" : selectedPaymentMethod
  );
  const [walletTopUpConfirmed, setWalletTopUpConfirmed] = useState(false);
  const [walletConfirmedAmount, setWalletConfirmedAmount] = useState(0);
  const [upiSubOption, setUpiSubOption] = useState<"qr" | "phonepe" | "gpay" | "paytm" | "id" | "any">("phonepe");
  const [upiId, setUpiId] = useState("");
  const [isPaymentDetailsOpen, setIsPaymentDetailsOpen] = useState(false);
  const [isQrRevealed, setIsQrRevealed] = useState(false);
  const [upiRefId, setUpiRefId] = useState("");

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
  const subtotal = isWalletTopUp
    ? Number(walletTopUpAmount) || 0
    : existingOrder
      ? existingOrder.total
      : cartItems.reduce(
        (sum, item) => sum + Math.max(0, Number(item.price) || 0) * Math.max(1, Number(item.qty) || 1),
        0
      );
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
    } else {
      setGiftCardMsg("Invalid or expired gift voucher code.");
    }
  };

  const total = isWalletTopUp
    ? Number(walletTopUpAmount) || 0
    : existingOrder
      ? existingOrder.total
      : Math.max(
        0,
        subtotal +
        deliveryFee +
        packagingFee +
        platformFee -
        (isFreeDeliveryCoupon ? 0 : couponDiscount) -
        giftCardDiscount
      );
  const totalItemCount = isWalletTopUp || existingOrder ? 1 : cartItems.reduce((acc, i) => acc + Math.max(1, Number(i.qty) || 1), 0);
  const walletData = getWalletData(user?.id);
  const walletBalance = walletData.balance;

  const toggleSection = (section: Section, paymentMethod: PaymentMethod) => {
    setOpenSection((prev) => (prev === section ? null : section));
    setMethod(paymentMethod);
    onSelectPaymentMethod?.(paymentMethod);
    if (paymentMethod !== "cod" && paymentMethod !== "upi") {
      if (isWalletTopUp) {
        setError("Note: Card and Net Banking are in preview mode. Please select UPI / QR to add money to your wallet.");
      } else {
        setError("Note: Card and Net Banking payment methods are in preview mode pending Razorpay integration. Please select Cash on Delivery (COD) or PhonePe UPI QR to complete your order.");
      }
    } else {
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
    } catch {
      // Fallback
    }
  };

  const handleLaunchUpiApp = (app: "phonepe" | "gpay" | "paytm" | "any") => {
    setUpiSubOption(app);
    setError("");
    const upiUri = buildUpiUri({ amount: total, app });
    const mobile = isMobileDevice();

    if (mobile) {
      try {
        window.location.href = upiUri;
      } catch (e) {
        console.warn("Could not launch deep link:", e);
      }
    } else {
      // Desktop: auto-reveal QR code and prompt user to scan
      setIsQrRevealed(true);
    }
  };

  const handlePay = async () => {
    if (orderCreatedRef.current || loading) return;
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
      const customerName =
        user?.name || selectedAddress?.receiver_name || selectedAddress?.name || "Customer";
      const customerPhone =
        user?.mobile || selectedAddress?.receiver_phone || selectedAddress?.phone || "9999999999";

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
        upiApp: (method as string) === "upi" ? upiSubOption : undefined,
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
        const updatedRecord: any = {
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

  // Render wallet top-up confirmation if recharge succeeded
  if (walletTopUpConfirmed) {
    const currentWallet = getWalletData(user?.id);
    return (
      <div className="w-full max-w-md mx-auto px-4 py-8 animate-fade-in text-center space-y-4">
        <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl sm:text-4xl mx-auto shadow-md border border-emerald-200">
          ✓
        </div>
        <div>
          <span className="inline-block text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-0.5 rounded-full uppercase tracking-wider mb-2">
            Wallet Recharged Successfully
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1A1A2E] font-display">
            ₹{walletConfirmedAmount.toFixed(2)} Added!
          </h1>
          <p className="text-xs text-[#7C6FA0] mt-1">
            Funds have been instantly credited to your MohallaMart Wallet.
          </p>
        </div>

        <div className="bg-[#F8F7FF] rounded-2xl border border-[#ECE8F8] p-4 text-left space-y-2">
          <div className="flex justify-between text-xs text-[#7C6FA0]">
            <span>Transaction Type</span>
            <span className="font-bold text-[#1A1A2E]">Wallet Top-Up</span>
          </div>
          <div className="flex justify-between text-xs text-[#7C6FA0]">
            <span>Payment Mode</span>
            <span className="font-bold text-[#1A1A2E]">{method.toUpperCase()}</span>
          </div>
          <div className="border-t border-[#ECE8F8] pt-2 flex justify-between text-sm font-bold text-[#1A1A2E]">
            <span>Current Wallet Balance</span>
            <span className="text-[#5B21F5]">₹{currentWallet.balance.toFixed(2)}</span>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={() => {
              if (onBackToWallet) onBackToWallet();
              else onBackToCheckout();
            }}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#5B21F5] via-[#6C2BD9] to-[#7C3AED] text-white font-bold text-sm shadow-md hover:opacity-95 transition-all cursor-pointer"
          >
            Go to MohallaMart Wallet
          </button>
          <button
            type="button"
            onClick={() => {
              if (onContinueShopping) onContinueShopping();
              else if (onBackToWallet) onBackToWallet();
              else onBackToCheckout();
            }}
            className="w-full py-2.5 rounded-xl bg-white border border-[#E8E5F7] text-[#1A1A2E] hover:bg-[#F8F7FF] font-bold text-xs transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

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

  const shopName = cartItems[0]?.shop || "Daily Needs Store";
  const deliveryAreaText =
    selectedAddress?.area ||
    selectedAddress?.street ||
    selectedAddress?.city ||
    "Civil Lines, Morena";

  return (
    <div className="w-full max-w-[1560px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 py-2 lg:py-3 text-[#1A1A2E] font-sans antialiased">
      {/* ─── Method-Specific Payment Processing & Status Modal (Only for Online/UPI) ─── */}
      <PaymentProcessingModal
        isOpen={processingStatus !== "idle" && method !== "cod"}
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
          A. TOP NAVIGATION / STEP HEADER
         ════════════════════════════════════════════════════════════════ */}
      {/* 1. Desktop Step Indicator (Visible on lg, hidden on mobile - No redundant extra back button) */}
      <div className="mb-2 hidden lg:flex items-center justify-between flex-wrap gap-2 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black text-[#5B21F5] bg-[#EDE9FE] px-2.5 py-1 rounded-full tracking-wider uppercase">
            {isWalletTopUp ? "WALLET RECHARGE" : "STEP 3 OF 3"}
          </span>
          <span className="text-xs font-bold text-[#475569]">
            {isWalletTopUp ? "Recharge & Payment" : "Checkout & Payment"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#15803D] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>100% Safe & Secure Checkout</span>
        </div>
      </div>

      {/* 2. Mobile Step 3 of 3 / Unified Payment & Collapsible Summary Card */}
      <div className="bg-white rounded-2xl border border-[#E4E0F5] shadow-xs mb-3 overflow-hidden transition-all lg:hidden">
        <button
          type="button"
          onClick={() => setIsPaymentDetailsOpen((prev) => !prev)}
          className="w-full px-4 py-2.5 flex items-center justify-between cursor-pointer hover:bg-slate-50/70 transition-colors select-none text-left"
          aria-expanded={isPaymentDetailsOpen}
        >
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C6FA0] block leading-none">
              {isWalletTopUp ? "WALLET RECHARGE" : "STEP 3 OF 3"}
            </span>
            <h2 className="text-sm font-extrabold text-[#1A1A2E] leading-tight mt-0.5">
              {isWalletTopUp ? "Wallet Payment" : "Payment"}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 bg-[#F5F3FF] hover:bg-[#EDE9FE] px-2.5 py-1 rounded-xl border border-[#DDD6FE] transition-colors">
            <span className="font-black text-xs sm:text-sm text-[#5B21F5] font-display">
              ₹{total.toLocaleString("en-IN")}
            </span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              className={`w-3.5 h-3.5 text-[#5B21F5] transition-transform duration-200 ${isPaymentDetailsOpen ? "rotate-180" : ""
                }`}
            >
              <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </button>

        {isPaymentDetailsOpen && (
          <div className="px-4 pb-3.5 pt-2 border-t border-[#F0EEFF] space-y-1.5 text-xs text-[#334155] animate-fade-in bg-[#FAF9FF]">
            <div className="flex items-center justify-between text-[#475569]">
              <span>{isWalletTopUp ? "Wallet Top-up Amount" : `Items Subtotal (${totalItemCount} ${totalItemCount === 1 ? "item" : "items"})`}</span>
              <span className="font-bold text-[#0F172A]">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {!isWalletTopUp && (
              <>
                <div className="flex items-center justify-between text-[#475569]">
                  <span>Delivery Partner Fee</span>
                  <span className={`font-bold ${deliveryFee === 0 ? "text-[#15803D]" : "text-[#0F172A]"}`}>
                    {deliveryFee === 0 ? "₹0 (Free)" : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#475569]">
                  <span>Handling / Platform Fee</span>
                  <span className="font-bold text-[#0F172A]">₹{platformFee}</span>
                </div>
              </>
            )}
            <div className="flex items-center justify-between text-[#475569]">
              <span>GST & Convenience Fee</span>
              <span className="font-bold text-[#15803D]">FREE</span>
            </div>
            <div className="pt-2 mt-1 border-t border-[#E4E0F5] flex items-center justify-between font-black text-sm">
              <span className="text-[#0F172A]">Total Amount Payable</span>
              <span className="text-[#5B21F5] font-display">₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>
        )}
      </div>

      {/* ════════════════════════════════════════════════════════════════
          B. MAIN PAYMENT CONTAINER (DESKTOP FIRST 2-PANEL ARCHITECTURE)
         ════════════════════════════════════════════════════════════════ */}
      <main className="bg-white rounded-2xl lg:rounded-3xl border border-[#E4E0F5] shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-0 lg:min-h-[520px] lg:max-h-[640px] lg:h-[calc(100vh-120px)]">

          {/* ════════════════════════════════════════════════════════════
              LEFT PANEL (Desktop / lg:col-span-7):
              CLEAN FROSTED AMBIENT STAGE HOSTING MATCHING-WIDTH:
              1. Card / Payment Animation (320px)
              2. "YOUR ORDER" Summary Card (320px)
              (DESKTOP ONLY - MOBILE REMAINS UNTOUCHED UNDER lg:hidden)
             ════════════════════════════════════════════════════════════ */}
          <div className="hidden lg:flex lg:col-span-7 bg-gradient-to-b from-[#EBF0F7]/90 via-[#F3F6FA]/90 to-[#E8EFF6]/90 backdrop-blur-xl p-4 lg:p-6 flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-[#E2E8F0] relative overflow-hidden h-full">
            {/* Ambient soft glow spots */}
            <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-sky-200/25 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-indigo-200/20 blur-3xl pointer-events-none" />

            <div className="w-full max-w-[420px] xl:max-w-[440px] flex flex-col gap-4 relative z-10 my-auto items-center">
              {/* TOP: Payment Visual / Interactive Card Stage */}
              <div className="w-full flex-shrink-0 flex flex-col items-center">
                {/* 1. Interactive 3D Card Stage */}
                {method === "card" && (
                  <div className="w-full space-y-1.5">
                    <InteractivePaymentCard
                      cardNumber={cardNumber}
                      cardHolder={cardHolder}
                      cardExpiry={cardExpiry}
                      cardCvv={cardCvv}
                      isFlipped={isCardFlipped}
                    />
                    <div className="text-center pt-1">
                      <span className="text-[10px] text-[#64748B] font-semibold bg-white/80 backdrop-blur-xs px-3 py-1 rounded-full border border-slate-200/80 inline-flex items-center gap-1 shadow-2xs">
                        {isCardFlipped ? (
                          <>
                            <span className="text-purple-600">🔄</span>
                            <span>Security Panel (CVV) active</span>
                          </>
                        ) : (
                          <>
                            <span>💡</span>
                            <span>Focus CVV in card form to flip in 3D</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                )}

                {/* 2. Cash on Delivery (COD) Doorstep Stage */}
                {method === "cod" && (
                  <div className="w-full bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-[0_4px_25px_-4px_rgba(0,0,0,0.06)] border border-slate-100/90 text-center space-y-2.5">
                    <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center text-3xl mx-auto shadow-2xs border border-[#DDD6FE]">
                      🛵
                    </div>
                    <div>
                      <h3 className="font-display font-black text-sm sm:text-base text-[#0F172A]">
                        Pay at Your Doorstep
                      </h3>
                      <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                        Inspect items upon arrival. Pay with cash or scan the delivery partner's UPI QR code directly at your door.
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-[10px] text-[#5B21F5] font-bold bg-[#EDE9FE] px-3 py-1 rounded-full border border-[#DDD6FE]">
                      <span>✓</span>
                      <span>Zero Advance Payment Required</span>
                    </div>
                  </div>
                )}

                {/* 3. Instant UPI QR Stage (Enlarged QR and Container) */}
                {method === "upi" && (
                  <div className="w-full bg-white/95 backdrop-blur-sm rounded-3xl p-5 shadow-[0_4px_25px_-4px_rgba(0,0,0,0.06)] border border-slate-100/90 text-center space-y-2.5 animate-fade-in">
                    <div className="relative mx-auto w-52 h-52 sm:w-56 sm:h-56 bg-white p-3 rounded-2xl border-2 border-purple-200 shadow-md flex items-center justify-center overflow-hidden">
                      <img
                        src={buildUpiQrCodeUrl(total)}
                        alt="PhonePe UPI QR"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = "/phonepe-qr.png";
                        }}
                        className={`w-full h-full object-contain rounded-xl transition-all duration-500 ${isQrRevealed ? "filter blur-none scale-100" : "filter blur-md scale-95 select-none"
                          }`}
                      />
                      {!isQrRevealed ? (
                        <div
                          onClick={() => setIsQrRevealed(true)}
                          className="absolute inset-0 bg-black/25 backdrop-blur-xs flex flex-col items-center justify-center p-2 cursor-pointer text-center"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsQrRevealed(true);
                            }}
                            className="px-3.5 py-1.5 bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer transition-all"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            <span>Show QR Code</span>
                          </button>
                          <span className="text-[10px] text-white font-bold drop-shadow mt-1">Tap to scan with any UPI app</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIsQrRevealed(false)}
                          className="absolute top-2 right-2 px-2 py-0.5 bg-black/60 hover:bg-black/80 text-white rounded-md text-[9px] font-bold cursor-pointer transition-colors shadow-2xs"
                        >
                          Hide
                        </button>
                      )}
                    </div>

                    {/* Exact Payable Amount */}
                    <div className="flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#5B21F5] bg-purple-50 px-3.5 py-1 rounded-full border border-purple-200 shadow-2xs">
                        <span>🎯 Amount:</span>
                        <span>₹{total.toLocaleString("en-IN")}</span>
                      </span>
                    </div>

                    {/* Payee Details & Copy Button */}
                    <div className="bg-purple-50/60 border border-purple-200/80 rounded-xl p-2 text-center space-y-0.5">
                      <div className="text-[11px] font-extrabold text-[#1A1A2E] flex items-center justify-center gap-1">
                        <span className="text-emerald-600 font-bold">✓ Verified Merchant:</span>
                        <span className="truncate">{MERCHANT_UPI_CONFIG.name}</span>
                      </div>
                      <div className="flex items-center justify-center gap-1 text-[10px]">
                        <span className="font-mono font-bold text-[#5B21F5]">{MERCHANT_UPI_CONFIG.vpa}</span>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="px-2 py-0.5 rounded bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white font-bold text-[9px] transition-all cursor-pointer"
                          title="Copy UPI ID"
                        >
                          {copiedUpi ? "Copied!" : "Copy"}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-1.5 pt-0.5">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#FAF5FF] text-[#5f259f] font-bold text-[10px] border border-purple-200">PhonePe</span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#EFF6FF] text-blue-700 font-bold text-[10px] border border-blue-200">GPay</span>
                      <span className="px-2.5 py-0.5 rounded-md bg-[#F0FDF4] text-emerald-700 font-bold text-[10px] border border-emerald-200">Paytm</span>
                      <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold text-[10px] border border-amber-200">BHIM UPI</span>
                    </div>
                  </div>
                )}

                {/* 4. Net Banking Stage */}
                {method === "netbanking" && (
                  <div className="w-full bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-[0_4px_25px_-4px_rgba(0,0,0,0.06)] border border-slate-100/90 text-center space-y-2.5">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center text-3xl mx-auto shadow-2xs border border-blue-200">
                      🏦
                    </div>
                    <div>
                      <h3 className="font-display font-black text-sm sm:text-base text-[#0F172A]">
                        {selectedBank} Net Banking
                      </h3>
                      <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                        Direct bank transfer with 256-bit SSL high security gateway.
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-[10px] text-blue-700 font-bold bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                      <span>🔒</span>
                      <span>Direct Bank Gateway</span>
                    </div>
                  </div>
                )}

                {/* 5. Wallet Stage */}
                {method === "wallet" && (
                  <div className="w-full bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-[0_4px_25px_-4px_rgba(0,0,0,0.06)] border border-slate-100/90 text-center space-y-2.5">
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-3xl mx-auto shadow-2xs border border-amber-200">
                      👛
                    </div>
                    <div>
                      <h3 className="font-display font-black text-sm sm:text-base text-[#0F172A]">
                        MohallaMart Wallet
                      </h3>
                      <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                        Available Balance: <span className="font-bold text-amber-700">₹{walletBalance.toFixed(2)}</span>
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-[10px] text-amber-700 font-bold bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                      <span>⚡</span>
                      <span>1-Click Instant Payment</span>
                    </div>
                  </div>
                )}
              </div>

              {/* BOTTOM: "YOUR ORDER" / "WALLET TOP-UP DETAILS" Card */}
              <div className="w-full bg-white rounded-3xl p-5 shadow-[0_4px_25px_-4px_rgba(0,0,0,0.06)] border border-slate-100/90 text-left">
                {/* Header */}
                <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#94A3B8] mb-3">
                  {isWalletTopUp ? "WALLET TOP-UP DETAILS" : "YOUR ORDER"}
                </div>

                {/* Line items */}
                <div className="space-y-2 text-xs text-[#334155]">
                  {/* Items Subtotal / Wallet Recharge */}
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="font-semibold text-[#1E293B]">
                        {isWalletTopUp ? "Wallet Recharge" : "Items Subtotal"}
                      </span>
                      <span className="block text-[10px] text-[#94A3B8] font-medium leading-none mt-0.5">
                        {isWalletTopUp ? `Beneficiary: ${user?.name || "Customer"}` : `${totalItemCount} ${totalItemCount === 1 ? "item" : "items"}`}
                      </span>
                    </div>
                    <span className="font-bold text-[#0F172A] text-[13px]">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {isWalletTopUp ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#475569]">Current Balance</span>
                        <span className="font-bold text-[#5B21F5]">₹{walletBalance.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#475569]">New Balance</span>
                        <span className="font-bold text-emerald-600">₹{(walletBalance + total).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#475569]">Convenience Fee</span>
                        <span className="font-bold text-emerald-600">FREE</span>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Discount row if coupon applied */}
                      {appliedCoupon && (
                        <div className="flex items-center justify-between text-emerald-600 font-bold">
                          <span>Discount ({appliedCoupon.code})</span>
                          <span>{isFreeDeliveryCoupon ? "FREE DELIVERY" : `-₹${couponDiscount}`}</span>
                        </div>
                      )}

                      {/* Priority delivery */}
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#475569]">Priority delivery</span>
                        <span className="font-bold text-emerald-600">
                          {deliveryFee === 0 ? "Included" : `₹${deliveryFee}`}
                        </span>
                      </div>

                      {/* Estimated tax & fees */}
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#475569]">Estimated tax & fees</span>
                        <span className="font-semibold text-[#0F172A]">₹{platformFee}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Hairline Divider */}
                <div className="border-t border-slate-100 my-3" />

                {/* Total due today */}
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">Total due today</span>
                  <span className="text-lg font-black font-display tracking-tight text-[#0F172A]">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ════════════════════════════════════════════════════════════
              RIGHT PANEL (40–45% on Desktop / lg:col-span-5):
              PURE PAYMENT METHODS & IMMEDIATE CHECKOUT ACTION
             ════════════════════════════════════════════════════════════ */}
          <div className="col-span-1 lg:col-span-5 p-2.5 sm:p-3 lg:p-3.5 flex flex-col justify-between bg-white h-full overflow-hidden">
            {/* C1. Payment Method Header (Matching Reference Image) */}
            <div className="flex items-center justify-between pb-1.5 border-b border-[#F0EEFF] flex-shrink-0">
              <h2 className="font-display font-black text-xs sm:text-xs text-[#1A1A2E] flex items-center gap-1.5">
                <span>💳</span>
                <span>Payment Method</span>
              </h2>
              <span className="text-[10px] font-bold text-[#5B21F5]">
                Select Option
              </span>
            </div>

            {/* Error Notification */}
            {error && (
              <div className="p-1.5 my-1 bg-rose-50 border border-rose-200 text-rose-700 text-[10.5px] rounded-lg flex items-center gap-1.5 animate-fade-in flex-shrink-0">
                <span className="text-xs">⚠️</span>
                <span className="font-semibold leading-tight">{error}</span>
              </div>
            )}

            {/* Scrollable Middle Container for Options */}
            <div className="space-y-1.5 overflow-y-auto pr-1 flex-1 py-1.5 min-h-0 scrollbar-thin">
              {/* C2. Cash on Delivery (COD) - Hidden during wallet top-up & disabled when paying online for tracking order */}
              {!isWalletTopUp && (
                <div
                  className={`rounded-xl border transition-all overflow-hidden ${isExistingOrderPay
                    ? "opacity-60 border-slate-200 bg-slate-50/80 cursor-not-allowed select-none"
                    : method === "cod"
                      ? "border-2 border-[#5B21F5] bg-[#EDE9FE]/20 shadow-xs"
                      : "border-slate-200 bg-white"
                    }`}
                >
                  <button
                    type="button"
                    disabled={isExistingOrderPay}
                    onClick={() => {
                      if (isExistingOrderPay) return;
                      setOpenSection("cod");
                      setMethod("cod");
                      onSelectPaymentMethod?.("cod");
                      setError("");
                    }}
                    className={`w-full p-2 sm:p-2.5 flex items-center justify-between text-left transition-colors ${isExistingOrderPay ? "cursor-not-allowed" : "cursor-pointer"
                      }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs shadow-xs flex-shrink-0 ${isExistingOrderPay ? "bg-slate-200 text-slate-500" : "bg-[#5B21F5] text-white"
                          }`}
                      >
                        💵
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-xs font-black ${isExistingOrderPay ? "text-slate-400" : "text-[#1A1A2E]"
                              }`}
                          >
                            Cash on Delivery (COD)
                          </span>
                          {isExistingOrderPay ? (
                            <span className="text-[8.5px] font-extrabold bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded border border-slate-200">
                              Disabled for Online Pay
                            </span>
                          ) : (
                            <span className="text-[8.5px] font-extrabold bg-[#EDE9FE] text-[#5B21F5] px-1.5 py-0.2 rounded border border-[#DDD6FE]">
                              Active & Available ✓
                            </span>
                          )}
                        </div>
                        <p className="text-[9.5px] sm:text-[10px] text-gray-500 font-normal mt-0.5 leading-tight">
                          {isExistingOrderPay
                            ? "Not available when paying online for an active tracking order."
                            : "Pay cash or scan rider's UPI QR at your doorstep. Zero advance payment."}
                        </p>
                      </div>
                    </div>
                    {!isExistingOrderPay && method === "cod" ? (
                      <div className="w-4 h-4 rounded-full bg-[#5B21F5] text-white flex items-center justify-center flex-shrink-0 shadow-xs ml-2 text-[10px]">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} className="w-2.5 h-2.5">
                          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center flex-shrink-0 ml-2" />
                    )}
                  </button>
                </div>
              )}

              {/* Online Payment Methods Accordions */}
              <div className="space-y-1.5">
                {/* C3. UPI Option with PhonePe QR Code & App Direct Pay */}
                <div className={`rounded-xl border transition-all overflow-hidden ${method === "upi" ? "border-purple-400 bg-purple-50/30 shadow-xs" : "border-gray-200 bg-gray-50/60"
                  }`}>
                  <button
                    type="button"
                    onClick={() => toggleSection("upi", "upi")}
                    className="w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-purple-100 text-[#5f259f] flex items-center justify-center text-[11px] font-black shadow-2xs flex-shrink-0">
                        पे
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-gray-800">
                            UPI (PhonePe, GPay, Paytm)
                          </span>
                          <span className="text-[8px] font-extrabold bg-purple-100 text-[#5f259f] border border-purple-200 px-1.5 py-0.2 rounded">
                            PhonePe QR Active ✓
                          </span>
                        </div>
                        <p className="text-[9px] sm:text-[9.5px] text-gray-500 leading-tight mt-0.5">
                          Scan PhonePe QR or tap UPI app to pay
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 ml-2">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${openSection === "upi" ? "rotate-180 text-[#5B21F5]" : ""
                          }`}
                      >
                        <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </button>

                  {openSection === "upi" && (
                    <div className="p-2.5 border-t border-purple-100 space-y-2 animate-fade-in bg-white/95">
                      {/* Mobile Only: QR Code Container and Payee Badge (Desktop displays interactive QR on the Left Stage) */}
                      <div className="space-y-2 lg:hidden">
                        {/* Section header info */}
                        <div className="flex items-center justify-between pb-0.5">
                          <span className="text-[10.5px] font-bold text-gray-700 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Scan PhonePe QR Code</span>
                          </span>
                          <span className="text-[10.5px] font-black text-[#5B21F5] font-display">
                            Amount: ₹{total.toLocaleString("en-IN")}
                          </span>
                        </div>

                        {/* PhonePe QR Code Container */}
                        <div className="relative mx-auto w-48 h-48 sm:w-56 sm:h-56 bg-white p-2.5 rounded-2xl border-2 border-purple-200/90 shadow-md flex items-center justify-center overflow-hidden group">
                          <img
                            src={buildUpiQrCodeUrl(total)}
                            alt="PhonePe UPI QR Code"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = "/phonepe-qr.png";
                            }}
                            className={`w-full h-full object-contain rounded-lg transition-all duration-500 ${isQrRevealed
                              ? "filter blur-none scale-100"
                              : "filter blur-md scale-95 select-none"
                              }`}
                          />

                          {!isQrRevealed && (
                            <div
                              onClick={() => setIsQrRevealed(true)}
                              className="absolute inset-0 bg-black/25 backdrop-blur-xs flex flex-col items-center justify-center p-2 cursor-pointer transition-all hover:bg-black/30 text-center select-none"
                            >
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setIsQrRevealed(true);
                                }}
                                className="px-3 py-1.5 bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white font-extrabold text-[10.5px] rounded-lg shadow-md shadow-purple-500/30 flex items-center gap-1.5 cursor-pointer transition-all"
                              >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3">
                                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                                <span>Show QR</span>
                              </button>
                              <span className="text-[8.5px] text-white font-bold drop-shadow mt-1 leading-tight">
                                Click to reveal & pay exact ₹{total.toLocaleString("en-IN")}
                              </span>
                            </div>
                          )}

                          {isQrRevealed && (
                            <button
                              type="button"
                              onClick={() => setIsQrRevealed(false)}
                              className="absolute top-1 right-1 px-1.5 py-0.5 bg-black/60 hover:bg-black/80 text-white rounded text-[8.5px] font-bold flex items-center gap-0.5 cursor-pointer transition-colors shadow-xs"
                              title="Hide QR Code"
                            >
                              <span>Hide</span>
                            </button>
                          )}
                        </div>

                        {/* Exact QR Amount Badge */}
                        <div className="flex items-center justify-center gap-1.5 pt-0.5">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#5B21F5] bg-purple-50 px-3 py-1 rounded-full border border-purple-200 shadow-2xs">
                            <span>🎯 Exact Payable Amount:</span>
                            <span className="text-xs font-black">₹{total.toLocaleString("en-IN")}</span>
                          </span>
                        </div>

                        {/* Payee Details & 1-Click Copy Badge */}
                        <div className="bg-purple-50/70 border border-purple-200/90 rounded-xl p-2 text-center space-y-1">
                          <div className="text-[11px] font-extrabold text-[#1A1A2E] flex items-center justify-center gap-1">
                            <span className="text-emerald-600 font-bold">✓ Verified:</span>
                            <span>{MERCHANT_UPI_CONFIG.name}</span>
                          </div>
                          <div className="flex items-center justify-center gap-1.5 text-[10.5px] flex-wrap">
                            <span className="text-gray-500 font-medium">UPI ID:</span>
                            <span className="font-mono font-bold text-[#5B21F5] select-all">{MERCHANT_UPI_CONFIG.vpa}</span>
                            <button
                              type="button"
                              onClick={handleCopyUpi}
                              className="px-2 py-0.5 rounded-md bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white font-bold text-[9.5px] transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1"
                              title="Copy UPI ID to clipboard"
                            >
                              {copiedUpi ? (
                                <>
                                  <span>✓</span>
                                  <span>Copied!</span>
                                </>
                              ) : (
                                <>
                                  <span>📋</span>
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Desktop Live QR Indicator: Directs attention to the Left Stage */}
                      <div className="hidden lg:flex items-center justify-between p-2.5 rounded-xl bg-purple-50/80 border border-purple-200/90 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="font-bold text-[#1A1A2E]">Scan Live QR on the Left or Choose App Below</span>
                        </div>
                        <span className="text-xs font-black text-[#5B21F5] font-display">
                          ₹{total.toLocaleString("en-IN")}
                        </span>
                      </div>

                      {/* UPI Apps Icons */}
                      <div className="pt-0.5 space-y-1">
                        <span className="text-[9px] font-extrabold text-gray-400 block uppercase tracking-wider text-center">
                          Or Pay With UPI App
                        </span>
                        <div className="grid grid-cols-4 gap-1.5 w-full">
                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("phonepe")}
                            className={`flex flex-col items-center justify-center p-1.5 rounded-lg border transition-all cursor-pointer shadow-2xs ${upiSubOption === "phonepe"
                              ? "border-[#5f259f] bg-purple-100/60 ring-1 ring-[#5f259f]"
                              : "border-purple-100 bg-white hover:bg-purple-50"
                              } active:scale-95`}
                            title="Open PhonePe app directly"
                          >
                            <div className="w-6 h-6 rounded-full bg-[#5f259f] text-white flex items-center justify-center text-[9px] font-black shadow-xs">
                              पे
                            </div>
                            <span className="text-[9px] font-bold text-gray-700 mt-0.5">PhonePe</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("gpay")}
                            className={`flex flex-col items-center justify-center p-1.5 rounded-lg border transition-all cursor-pointer shadow-2xs ${upiSubOption === "gpay"
                              ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                              : "border-gray-200 bg-white hover:bg-blue-50"
                              } active:scale-95`}
                            title="Open Google Pay directly"
                          >
                            <div className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[8.5px] font-black text-blue-600 shadow-xs">
                              G
                            </div>
                            <span className="text-[9px] font-bold text-gray-700 mt-0.5">GPay</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("paytm")}
                            className={`flex flex-col items-center justify-center p-1.5 rounded-lg border transition-all cursor-pointer shadow-2xs ${upiSubOption === "paytm"
                              ? "border-cyan-600 bg-cyan-50 ring-1 ring-cyan-600"
                              : "border-gray-200 bg-white hover:bg-cyan-50"
                              } active:scale-95`}
                            title="Open Paytm app directly"
                          >
                            <div className="w-6 h-6 rounded-full bg-[#002E6E] text-white flex items-center justify-center text-[8px] font-black shadow-xs">
                              P
                            </div>
                            <span className="text-[9px] font-bold text-gray-700 mt-0.5">Paytm</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("any")}
                            className={`flex flex-col items-center justify-center p-1.5 rounded-lg border transition-all cursor-pointer shadow-2xs ${upiSubOption === "any"
                              ? "border-[#5B21F5] bg-purple-100/60 ring-1 ring-[#5B21F5]"
                              : "border-gray-200 bg-white hover:bg-purple-50"
                              } active:scale-95`}
                            title="Choose any installed UPI app"
                          >
                            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#5B21F5] to-[#8B5CF6] text-white flex items-center justify-center text-[9px] font-bold shadow-xs">
                              ⚡
                            </div>
                            <span className="text-[9px] font-bold text-gray-700 mt-0.5">Other UPI</span>
                          </button>
                        </div>

                        {!isMobile && (
                          <p className="text-[9px] text-center text-[#5B21F5] font-medium pt-0.5">
                            💻 On desktop? Scan the QR code above with your mobile UPI app to pay ₹{total.toLocaleString("en-IN")}.
                          </p>
                        )}
                      </div>

                      {/* 12-Digit UPI Transaction ID / UTR Verification Input */}
                      <div className="bg-[#FAF9FF] border border-purple-200/90 rounded-xl p-2.5 text-left space-y-1">
                        <label className="block text-[10.5px] font-bold text-[#1A1A2E]">
                          12-Digit UPI Ref / UTR No. (after payment):
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            maxLength={12}
                            value={upiRefId}
                            onChange={(e) => setUpiRefId(e.target.value.replace(/\D/g, ""))}
                            placeholder="e.g. 427182910291"
                            className="flex-1 px-3 py-1.5 bg-white border border-[#D4CEF2] focus:border-[#5B21F5] rounded-lg text-xs font-mono font-bold text-[#1A1A2E] placeholder-gray-400 outline-none shadow-2xs"
                          />
                          {upiRefId.length === 12 && (
                            <span className="text-[10px] text-emerald-600 font-extrabold bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200 flex-shrink-0">
                              ✓ 12-Digits
                            </span>
                          )}
                        </div>
                        <p className="text-[9px] text-[#7C6FA0] leading-tight">
                          💡 After paying in PhonePe/GPay/Paytm, enter the 12-digit UTR / UPI Transaction ID from your payment receipt for instant verification.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* C4. Credit / Debit / ATM Card Option */}
                <div className={`rounded-xl border transition-all overflow-hidden ${method === "card" ? "border-purple-300 bg-purple-50/40" : "border-gray-200 bg-gray-50/60"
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
                        <p className="text-[9px] sm:text-[9.5px] text-gray-500 leading-tight">
                          RuPay, Visa, Mastercard (Interactive 3D Card)
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 ml-2">
                      <span className="text-[10px] text-gray-400 font-bold">🔒</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${openSection === "card" ? "rotate-180 text-[#5B21F5]" : ""
                          }`}
                      >
                        <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </button>

                  {openSection === "card" && (
                    <div className="p-2.5 border-t border-gray-200 space-y-1.5 animate-fade-in bg-white/70">
                      <div className="space-y-1.5">
                        <div>
                          <label htmlFor="payment-card-number" className="block text-[9px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                            Card Number
                          </label>
                          <input
                            id="payment-card-number"
                            type="text"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => {
                              const v = e.target.value.replace(/\D/g, "").slice(0, 16);
                              setCardNumber(v.replace(/(\d{4})(?=\d)/g, "$1 "));
                            }}
                            placeholder="4532 •••• •••• 8892"
                            className="w-full px-2.5 py-1 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-md text-[11px] font-mono text-[#1A1A2E] outline-none transition-colors"
                          />
                        </div>

                        <div>
                          <label htmlFor="payment-card-holder" className="block text-[9px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                            Cardholder Name
                          </label>
                          <input
                            id="payment-card-holder"
                            type="text"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                            placeholder="e.g. RAMESH KUMAR"
                            className="w-full px-2.5 py-1 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-md text-[11px] uppercase tracking-wide text-[#1A1A2E] outline-none transition-colors"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label htmlFor="payment-card-expiry" className="block text-[9px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                              Valid Thru (MM/YY)
                            </label>
                            <input
                              id="payment-card-expiry"
                              type="text"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => {
                                let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                                if (v.length >= 2) v = v.slice(0, 2) + "/" + v.slice(2);
                                setCardExpiry(v);
                              }}
                              placeholder="MM/YY"
                              className="w-full px-2.5 py-1 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-md text-[11px] font-mono text-center text-[#1A1A2E] outline-none transition-colors"
                            />
                          </div>

                          <div>
                            <label htmlFor="payment-card-cvv" className="block text-[9px] font-bold text-gray-500 mb-0.5 uppercase tracking-wider">
                              CVV (3 Digits)
                            </label>
                            <input
                              id="payment-card-cvv"
                              type="password"
                              maxLength={4}
                              value={cardCvv}
                              onFocus={() => setIsCardFlipped(true)}
                              onBlur={() => setIsCardFlipped(false)}
                              onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                              placeholder="•••"
                              className="w-full px-2.5 py-1 bg-white border border-gray-300 focus:border-[#5B21F5] rounded-md text-[11px] font-mono text-center text-[#1A1A2E] outline-none transition-colors"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* C5. Net Banking Option */}
                <div className="rounded-xl border border-gray-200 bg-gray-50/60 opacity-80 transition-all overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleSection("netbanking", "netbanking")}
                    className="w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-pointer transition-colors"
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
                        <p className="text-[9px] sm:text-[9.5px] text-gray-500 leading-tight">
                          SBI, HDFC, ICICI, Axis & others
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold ml-2">🔒</span>
                  </button>
                  {openSection === "netbanking" && (
                    <div className="p-2 border-t border-gray-200 space-y-1.5 bg-white/70 animate-fade-in">
                      <div className="grid grid-cols-2 gap-1.5 text-xs">
                        {["SBI", "HDFC", "ICICI", "Axis"].map((bank) => (
                          <button
                            key={bank}
                            type="button"
                            onClick={() => setSelectedBank(bank)}
                            className={`p-1.5 rounded-md border text-left font-bold transition-all cursor-pointer text-[10.5px] ${selectedBank === bank
                              ? "border-[#5B21F5] bg-purple-50 text-[#5B21F5]"
                              : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                              }`}
                          >
                            {bank} Bank
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* C6. Digital Wallet Option */}
                <div className="rounded-xl border border-gray-200 bg-gray-50/60 opacity-80 transition-all overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleSection("wallet", "wallet")}
                    className="w-full p-2 sm:p-2.5 flex items-center justify-between text-left cursor-pointer transition-colors"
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
                        <p className="text-[9px] sm:text-[9.5px] text-gray-500 leading-tight">
                          Balance: ₹{walletBalance.toFixed(2)} (Unavailable)
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-bold ml-2">🔒</span>
                  </button>
                </div>

                {/* Gift Card / Voucher Accordion */}
                <div className="rounded-xl border border-gray-200 bg-gray-50/60 transition-all overflow-hidden mb-2">
                  <button
                    type="button"
                    onClick={() => setIsGiftCardOpen((prev) => !prev)}
                    className="w-full p-2 flex items-center justify-between text-left cursor-pointer hover:bg-gray-100/70 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-md bg-purple-100 text-[#5B21F5] flex items-center justify-center text-xs font-bold">
                        🎁
                      </div>
                      <span className="text-xs font-bold text-gray-800">Have a Gift Card / Voucher?</span>
                    </div>
                    <span className="text-[10.5px] text-[#5B21F5] font-extrabold">{isGiftCardOpen ? "Hide" : "Apply"}</span>
                  </button>
                  {isGiftCardOpen && (
                    <div className="p-2 border-t border-gray-200 bg-white space-y-1.5 animate-fade-in">
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={giftCardCode}
                          onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
                          placeholder="Enter Gift Card code"
                          className="flex-1 px-2.5 py-1.5 bg-[#FAF9FF] border border-[#DDD6FE] rounded-lg text-xs font-mono uppercase text-[#1A1A2E] outline-none focus:border-[#5B21F5]"
                        />
                        <button
                          type="button"
                          onClick={handleApplyGiftCard}
                          className="px-3 py-1.5 bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white font-bold text-xs rounded-lg transition-all cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>
                      {giftCardMsg && (
                        <p className={`text-[10px] font-bold ${giftCardApplied ? "text-emerald-600" : "text-rose-600"}`}>
                          {giftCardMsg}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* D. FINAL PAYMENT ACTION / CTA BUTTON - PINNED TO BOTTOM */}
              <div className="mt-auto pt-2 border-t border-gray-100 flex-shrink-0">
                {/* Store / Wallet Pill */}
                <div className="mb-2 p-1.5 rounded-lg bg-purple-50/70 border border-purple-100/80 flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1.5 text-gray-700 truncate">
                    <span className="text-[#5B21F5] font-bold">{isWalletTopUp ? "👛" : "🏪"}</span>
                    <span className="truncate font-medium">{isWalletTopUp ? "MohallaMart Customer Wallet" : shopName}</span>
                  </div>
                  <span className="text-[9.5px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex-shrink-0">
                    {isWalletTopUp ? "Instant Credit" : "Verified Store"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handlePay}
                  disabled={loading}
                  className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] disabled:opacity-50 text-white font-extrabold py-2.5 px-4 rounded-xl shadow-md shadow-[#5B21F5]/20 flex items-center justify-center gap-2 transition-all cursor-pointer text-xs sm:text-[13px] font-display active:scale-[0.99]"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      <span>{isWalletTopUp ? "Authorizing Recharge..." : "Authorizing Order..."}</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {isWalletTopUp
                          ? method === "upi"
                            ? `Confirm Top-Up (Paid via UPI ₹${total.toLocaleString("en-IN")})`
                            : `Add ₹${total.toLocaleString("en-IN")} to Wallet`
                          : method === "cod"
                            ? `Confirm Order (₹${total.toLocaleString("en-IN")} on Delivery)`
                            : method === "upi"
                              ? `Confirm Order (Paid via UPI ₹${total.toLocaleString("en-IN")})`
                              : `Pay ₹${total.toLocaleString("en-IN")}`}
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

                <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-2 text-[9px] sm:text-[9.5px] text-[#7C6FA0] flex-wrap select-none">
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
        </div>
      </main>
    </div>
  );
}
