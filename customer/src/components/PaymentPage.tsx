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
    if (paymentMethod !== "cod") {
      if (isWalletTopUp) {
        setError("Note: Card and Net Banking are in preview mode. Wallet top-ups are unavailable until online payments are configured.");
      } else {
        setError("Note: Card and Net Banking payment methods are in preview mode pending Razorpay integration. Please select Cash on Delivery (COD). Online payments are unavailable.");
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
      // Desktop: auto-reveal QR code when app selected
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

    if (isWalletTopUp && total > 5000) {
      setError("Maximum ₹5,000 can be added in a single transaction.");
      return;
    }

    if (isWalletTopUp && method === "cod") {
      setError("Cash on Delivery is not available for wallet top-up. Please pay via UPI, Card, or Net Banking.");
      setMethod("upi");
      setOpenSection("upi");
      return;
    }

    if (!isWalletTopUp && method !== "cod" && method !== "upi") {
      setError("Card and Net Banking payment methods are in preview mode. Please select Cash on Delivery (COD). Online payments are unavailable.");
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
      <div className="paymentpage__container-001 animate-fade-in">
        <div className="paymentpage__pill-001">
          ✓
        </div>
        <div>
          <span className="paymentpage__status-badge-001">
            Wallet Recharged Successfully
          </span>
          <h1 className="paymentpage__heading-001">
            ₹{walletConfirmedAmount.toFixed(2)} Added!
          </h1>
          <p className="paymentpage__copy-001">
            Funds have been instantly credited to your MohallShop Wallet.
          </p>
        </div>

        <div className="paymentpage__container-002">
          <div className="paymentpage__layout-001">
            <span>Transaction Type</span>
            <span className="paymentpage__text-001">Wallet Top-Up</span>
          </div>
          <div className="paymentpage__layout-001">
            <span>Payment Mode</span>
            <span className="paymentpage__text-001">{method.toUpperCase()}</span>
          </div>
          <div className="paymentpage__layout-002">
            <span>Current Wallet Balance</span>
            <span className="paymentpage__text-002">₹{currentWallet.balance.toFixed(2)}</span>
          </div>
        </div>

        <div className="paymentpage__container-003">
          <button
            type="button"
            onClick={() => {
              if (onBackToWallet) onBackToWallet();
              else onBackToCheckout();
            }}
            className="paymentpage__action-button-001"
          >
            Go to MohallShop Wallet
          </button>
          <button
            type="button"
            onClick={() => {
              if (onContinueShopping) onContinueShopping();
              else if (onBackToWallet) onBackToWallet();
              else onBackToCheckout();
            }}
            className="paymentpage__action-button-002"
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
    <div className="paymentpage__container-004">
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
      <div className="paymentpage__container-005">
        <div className="paymentpage__layout-003">
          <span className="paymentpage__status-badge-002">
            {isWalletTopUp ? "WALLET RECHARGE" : "STEP 3 OF 3"}
          </span>
          <span className="paymentpage__text-003">
            {isWalletTopUp ? "Recharge & Payment" : "Checkout & Payment"}
          </span>
        </div>

        <div className="paymentpage__pill-002">
          <span className="paymentpage__status-badge-003" />
          <span>100% Safe & Secure Checkout</span>
        </div>
      </div>

      {/* 2. Mobile Step 3 of 3 / Unified Payment & Collapsible Summary Card */}
      <div className="paymentpage__card-001">
        <button
          type="button"
          onClick={() => setIsPaymentDetailsOpen((prev) => !prev)}
          className="paymentpage__action-button-003"
          aria-expanded={isPaymentDetailsOpen}
        >
          <div>
            <span className="paymentpage__text-004">
              {isWalletTopUp ? "WALLET RECHARGE" : "STEP 3 OF 3"}
            </span>
            <h2 className="paymentpage__heading-002">
              {isWalletTopUp ? "Wallet Payment" : "Payment"}
            </h2>
          </div>
          <div className="paymentpage__layout-004">
            <span className="paymentpage__text-005">
              ₹{total.toLocaleString("en-IN")}
            </span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              className={`paymentpage__icon-001 ${isPaymentDetailsOpen ? "paymentpage__icon-002" : ""
                }`}
            >
              <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </button>

        {isPaymentDetailsOpen && (
          <div className="paymentpage__container-006 animate-fade-in">
            <div className="paymentpage__layout-005">
              <span>{isWalletTopUp ? "Wallet Top-up Amount" : `Items Subtotal (${totalItemCount} ${totalItemCount === 1 ? "item" : "items"})`}</span>
              <span className="paymentpage__text-006">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {!isWalletTopUp && (
              <>
                <div className="paymentpage__layout-005">
                  <span>Delivery Partner Fee</span>
                  <span className={`paymentpage__text-007 ${deliveryFee === 0 ? "paymentpage__text-008" : "paymentpage__text-009"}`}>
                    {deliveryFee === 0 ? "₹0 (Free)" : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="paymentpage__layout-005">
                  <span>Handling / Platform Fee</span>
                  <span className="paymentpage__text-006">₹{platformFee}</span>
                </div>
              </>
            )}
            <div className="paymentpage__layout-005">
              <span>GST & Convenience Fee</span>
              <span className="paymentpage__text-010">FREE</span>
            </div>
            <div className="paymentpage__layout-006">
              <span className="paymentpage__text-009">Total Amount Payable</span>
              <span className="paymentpage__text-011">₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>
        )}
      </div>

      {/* ════════════════════════════════════════════════════════════════
          B. MAIN PAYMENT CONTAINER (DESKTOP FIRST 2-PANEL ARCHITECTURE)
         ════════════════════════════════════════════════════════════════ */}
      <main className="paymentpage__card-002">
        <div className="paymentpage__grid-001">

          {/* ════════════════════════════════════════════════════════════
              LEFT PANEL (Desktop / lg:col-span-7):
              CLEAN FROSTED AMBIENT STAGE HOSTING MATCHING-WIDTH:
              1. Card / Payment Animation (320px)
              2. "YOUR ORDER" Summary Card (320px)
              (DESKTOP ONLY - NON-SCROLLABLE, CLEAN EMBEDDED STAGE)
             ════════════════════════════════════════════════════════════ */}
          <div className="paymentpage__container-007">
            {/* Ambient soft glow spots */}
            <div className="paymentpage__pill-003" />
            <div className="paymentpage__pill-004" />

            <div className="paymentpage__layout-007">
              {/* TOP: Payment Visual / Interactive Card Stage */}
              <div className="paymentpage__layout-008">
                {/* 1. Interactive 3D Card Stage */}
                {method === "card" && (
                  <div className="paymentpage__container-008">
                    <InteractivePaymentCard
                      cardNumber={cardNumber}
                      cardHolder={cardHolder}
                      cardExpiry={cardExpiry}
                      cardCvv={cardCvv}
                      isFlipped={isCardFlipped}
                    />
                    <div className="paymentpage__container-009">
                      <span className="paymentpage__status-badge-004">
                        {isCardFlipped ? (
                          <>
                            <span className="paymentpage__text-012">🔄</span>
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
                  <div className="paymentpage__container-010">
                    <div className="paymentpage__layout-009">
                      🛵
                    </div>
                    <div>
                      <h3 className="paymentpage__heading-003">
                        Pay at Your Doorstep
                      </h3>
                      <p className="paymentpage__copy-002">
                        Inspect items upon arrival. Pay with cash or scan the delivery partner's UPI QR code directly at your door.
                      </p>
                    </div>
                    <div className="paymentpage__pill-005">
                      <span>✓</span>
                      <span>Zero Advance Payment Required</span>
                    </div>
                  </div>
                )}

                {/* 3. Instant UPI QR Stage (With Show QR Button, No Hide Option) */}
                {method === "upi" && (
                  <div className="paymentpage__container-011 animate-fade-in">
                    <div className="paymentpage__layout-010">
                      <img
                        src={buildUpiQrCodeUrl(total)}
                        alt="PhonePe UPI QR"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = "/phonepe-qr.png";
                        }}
                        className={`paymentpage__image-001 ${isQrRevealed ? "paymentpage__image-002" : "paymentpage__image-003"
                          }`}
                      />
                      {!isQrRevealed && (
                        <div
                          onClick={() => setIsQrRevealed(true)}
                          className="paymentpage__positioned-layer-001"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsQrRevealed(true);
                            }}
                            className="paymentpage__action-button-004"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="paymentpage__icon-003">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            <span>Show QR Code</span>
                          </button>
                          <span className="paymentpage__text-013">Tap to scan with any UPI app</span>
                        </div>
                      )}
                    </div>

                    {/* Exact Payable Amount */}
                    <div className="paymentpage__layout-011">
                      <span className="paymentpage__status-badge-005">
                        <span>🎯 Amount:</span>
                        <span>₹{total.toLocaleString("en-IN")}</span>
                      </span>
                    </div>

                    {/* Payee Details & Copy Button */}
                    <div className="paymentpage__container-012">
                      <div className="paymentpage__layout-012">
                        <span className="paymentpage__text-014">✓ Verified Merchant:</span>
                        <span className="paymentpage__text-015">{MERCHANT_UPI_CONFIG.name}</span>
                      </div>
                      <div className="paymentpage__layout-013">
                        <span className="paymentpage__text-016">{MERCHANT_UPI_CONFIG.vpa}</span>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="paymentpage__action-button-005"
                          title="Copy UPI ID"
                        >
                          {copiedUpi ? "Copied!" : "Copy"}
                        </button>
                      </div>
                    </div>

                    <div className="paymentpage__layout-014">
                      <span className="paymentpage__text-017">PhonePe</span>
                      <span className="paymentpage__text-018">GPay</span>
                      <span className="paymentpage__text-019">Paytm</span>
                      <span className="paymentpage__text-020">BHIM UPI</span>
                    </div>
                  </div>
                )}

                {/* 4. Net Banking Stage */}
                {method === "netbanking" && (
                  <div className="paymentpage__container-010">
                    <div className="paymentpage__layout-015">
                      🏦
                    </div>
                    <div>
                      <h3 className="paymentpage__heading-003">
                        {selectedBank} Net Banking
                      </h3>
                      <p className="paymentpage__copy-002">
                        Direct bank transfer with 256-bit SSL high security gateway.
                      </p>
                    </div>
                    <div className="paymentpage__pill-006">
                      <span>🔒</span>
                      <span>Direct Bank Gateway</span>
                    </div>
                  </div>
                )}

                {/* 5. Wallet Stage */}
                {method === "wallet" && (
                  <div className="paymentpage__container-010">
                    <div className="paymentpage__layout-016">
                      👛
                    </div>
                    <div>
                      <h3 className="paymentpage__heading-003">
                        MohallShop Wallet
                      </h3>
                      <p className="paymentpage__copy-002">
                        Available Balance: <span className="paymentpage__text-021">₹{walletBalance.toFixed(2)}</span>
                      </p>
                    </div>
                    <div className="paymentpage__pill-007">
                      <span>⚡</span>
                      <span>1-Click Instant Payment</span>
                    </div>
                  </div>
                )}
              </div>

              {/* BOTTOM: "YOUR ORDER" / "WALLET TOP-UP DETAILS" Card */}
              <div className="paymentpage__card-003">
                {/* Header */}
                <div className="paymentpage__container-013">
                  {isWalletTopUp ? "WALLET TOP-UP DETAILS" : "YOUR ORDER"}
                </div>

                {/* Line items */}
                <div className="paymentpage__container-014">
                  {/* Items Subtotal / Wallet Recharge */}
                  <div className="paymentpage__layout-017">
                    <div>
                      <span className="paymentpage__text-022">
                        {isWalletTopUp ? "Wallet Recharge" : "Items Subtotal"}
                      </span>
                      <span className="paymentpage__text-023">
                        {isWalletTopUp ? `Beneficiary: ${user?.name || "Customer"}` : `${totalItemCount} ${totalItemCount === 1 ? "item" : "items"}`}
                      </span>
                    </div>
                    <span className="paymentpage__text-024">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {isWalletTopUp ? (
                    <>
                      <div className="paymentpage__layout-018">
                        <span className="paymentpage__text-025">Current Balance</span>
                        <span className="paymentpage__text-026">₹{walletBalance.toFixed(2)}</span>
                      </div>
                      <div className="paymentpage__layout-018">
                        <span className="paymentpage__text-025">New Balance</span>
                        <span className="paymentpage__text-027">₹{(walletBalance + total).toFixed(2)}</span>
                      </div>
                      <div className="paymentpage__layout-018">
                        <span className="paymentpage__text-025">Convenience Fee</span>
                        <span className="paymentpage__text-027">FREE</span>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Discount row if coupon applied */}
                      {appliedCoupon && (
                        <div className="paymentpage__layout-019">
                          <span>Discount ({appliedCoupon.code})</span>
                          <span>{isFreeDeliveryCoupon ? "FREE DELIVERY" : `-₹${couponDiscount}`}</span>
                        </div>
                      )}

                      {/* Priority delivery */}
                      <div className="paymentpage__layout-018">
                        <span className="paymentpage__text-025">Priority delivery</span>
                        <span className="paymentpage__text-027">
                          {deliveryFee === 0 ? "Included" : `₹${deliveryFee}`}
                        </span>
                      </div>

                      {/* Estimated tax & fees */}
                      <div className="paymentpage__layout-018">
                        <span className="paymentpage__text-025">Estimated tax & fees</span>
                        <span className="paymentpage__text-028">₹{platformFee}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Hairline Divider */}
                <div className="paymentpage__container-015" />

                {/* Total due today */}
                <div className="paymentpage__layout-017">
                  <span className="paymentpage__text-029">Total due today</span>
                  <span className="paymentpage__text-030">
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
          <div className="paymentpage__layout-020">
            {/* C1. Payment Method Header (Matching Reference Image) */}
            <div className="paymentpage__layout-021">
              <h2 className="paymentpage__heading-004">
                <span>💳</span>
                <span>Payment Method</span>
              </h2>
              <span className="paymentpage__text-031">
                Select Option
              </span>
            </div>

            {/* Error Notification */}
            {error && (
              <div className="paymentpage__layout-022 animate-fade-in">
                <span className="paymentpage__text-032">⚠️</span>
                <span className="paymentpage__text-033">{error}</span>
              </div>
            )}

            {/* Scrollable Middle Container for Options */}
            <div className="paymentpage__container-016">
              {/* C2. Cash on Delivery (COD) - Hidden during wallet top-up & disabled when paying online for tracking order */}
              {!isWalletTopUp && (
                <div
                  className={`paymentpage__container-017 ${isExistingOrderPay
                    ? "paymentpage__container-018"
                    : method === "cod"
                      ? "paymentpage__container-019"
                      : "paymentpage__container-020"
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
                    className={`paymentpage__action-button-006 ${isExistingOrderPay ? "paymentpage__action-button-007" : "paymentpage__action-button-008"
                      }`}
                  >
                    <div className="paymentpage__layout-023">
                      <div
                        className={`paymentpage__layout-024 ${isExistingOrderPay ? "paymentpage__container-021" : "paymentpage__container-022"
                          }`}
                      >
                        💵
                      </div>
                      <div>
                        <div className="paymentpage__layout-025">
                          <span
                            className={`paymentpage__text-034 ${isExistingOrderPay ? "paymentpage__text-035" : "paymentpage__text-036"
                              }`}
                          >
                            Cash on Delivery (COD)
                          </span>
                          {isExistingOrderPay ? (
                            <span className="paymentpage__text-037 py-0.2">
                              Disabled for Online Pay
                            </span>
                          ) : (
                            <span className="paymentpage__text-038 py-0.2">
                              Active & Available ✓
                            </span>
                          )}
                        </div>
                        <p className="paymentpage__copy-003">
                          {isExistingOrderPay
                            ? "Not available when paying online for an active tracking order."
                            : "Pay cash or scan rider's UPI QR at your doorstep. Zero advance payment."}
                        </p>
                      </div>
                    </div>
                    {!isExistingOrderPay && method === "cod" ? (
                      <div className="paymentpage__pill-008">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} className="paymentpage__icon-004">
                          <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                    ) : (
                      <div className="paymentpage__pill-009" />
                    )}
                  </button>
                </div>
              )}

              {/* Online Payment Methods Accordions */}
              <div className="paymentpage__container-023">
                {/* C3. UPI Option with PhonePe QR Code & App Direct Pay */}
                <div className={`paymentpage__container-017 ${method === "upi" ? "paymentpage__container-024" : "paymentpage__container-025"
                  }`}>
                  <button
                    type="button"
                    onClick={() => toggleSection("upi", "upi")}
                    className="paymentpage__action-button-009"
                  >
                    <div className="paymentpage__layout-023">
                      <div className="paymentpage__layout-026">
                        पे
                      </div>
                      <div className="paymentpage__container-026">
                        <div className="paymentpage__layout-025">
                          <span className="paymentpage__text-039">
                            UPI (PhonePe, GPay, Paytm)
                          </span>
                          <span className="paymentpage__text-040 py-0.2">
                            PhonePe QR Active ✓
                          </span>
                        </div>
                        <p className="paymentpage__copy-004">
                          Scan PhonePe QR or tap UPI app to pay
                        </p>
                      </div>
                    </div>
                    <div className="paymentpage__layout-027">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        className={`paymentpage__icon-005 ${openSection === "upi" ? "paymentpage__icon-006" : ""
                          }`}
                      >
                        <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </button>

                  {openSection === "upi" && (
                    <div className="paymentpage__container-027 animate-fade-in">
                      {/* Mobile Only: QR Code Container and Payee Badge (Desktop displays interactive QR on the Left Stage) */}
                      <div className="paymentpage__container-028">
                        {/* Section header info */}
                        <div className="paymentpage__layout-028">
                          <span className="paymentpage__text-041">
                            <span className="paymentpage__status-badge-003" />
                            <span>Scan PhonePe QR Code</span>
                          </span>
                          <span className="paymentpage__text-042">
                            Amount: ₹{total.toLocaleString("en-IN")}
                          </span>
                        </div>

                        {/* PhonePe QR Code Container */}
                        <div className="paymentpage__layout-029">
                          <img
                            src={buildUpiQrCodeUrl(total)}
                            alt="PhonePe UPI QR Code"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = "/phonepe-qr.png";
                            }}
                            className={`paymentpage__image-004 ${isQrRevealed ? "paymentpage__image-002" : "paymentpage__image-003"
                              }`}
                          />
                          {!isQrRevealed && (
                            <div
                              onClick={() => setIsQrRevealed(true)}
                              className="paymentpage__positioned-layer-002"
                            >
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setIsQrRevealed(true);
                                }}
                                className="paymentpage__action-button-010"
                              >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="paymentpage__icon-007">
                                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                                <span>Show QR</span>
                              </button>
                              <span className="paymentpage__text-043">
                                Tap to reveal QR code
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Exact QR Amount Badge */}
                        <div className="paymentpage__layout-030">
                          <span className="paymentpage__status-badge-006">
                            <span>🎯 Exact Payable Amount:</span>
                            <span className="paymentpage__text-044">₹{total.toLocaleString("en-IN")}</span>
                          </span>
                        </div>

                        {/* Payee Details & 1-Click Copy Badge */}
                        <div className="paymentpage__container-029">
                          <div className="paymentpage__layout-031">
                            <span className="paymentpage__text-014">✓ Verified:</span>
                            <span>{MERCHANT_UPI_CONFIG.name}</span>
                          </div>
                          <div className="paymentpage__layout-032">
                            <span className="paymentpage__text-045">UPI ID:</span>
                            <span className="paymentpage__text-046">{MERCHANT_UPI_CONFIG.vpa}</span>
                            <button
                              type="button"
                              onClick={handleCopyUpi}
                              className="paymentpage__action-button-011"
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

                      {/* UPI Apps Icons */}
                      <div className="paymentpage__container-030">
                        <span className="paymentpage__text-047">
                          Or Pay With UPI App
                        </span>
                        <div className="paymentpage__grid-002">
                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("phonepe")}
                            className={`paymentpage__action-button-012 ${upiSubOption === "phonepe"
                              ? "paymentpage__primary-button-001"
                              : "paymentpage__primary-button-002"
                              } paymentpage__action-button-013`}
                            title="Open PhonePe app directly"
                          >
                            <div className="paymentpage__pill-010">
                              पे
                            </div>
                            <span className="paymentpage__text-048">PhonePe</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("gpay")}
                            className={`paymentpage__action-button-012 ${upiSubOption === "gpay"
                              ? "paymentpage__action-button-014"
                              : "paymentpage__action-button-015"
                              } paymentpage__action-button-013`}
                            title="Open Google Pay directly"
                          >
                            <div className="paymentpage__card-004">
                              G
                            </div>
                            <span className="paymentpage__text-048">GPay</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("paytm")}
                            className={`paymentpage__action-button-012 ${upiSubOption === "paytm"
                              ? "paymentpage__action-button-016"
                              : "paymentpage__action-button-017"
                              } paymentpage__action-button-013`}
                            title="Open Paytm app directly"
                          >
                            <div className="paymentpage__pill-011">
                              P
                            </div>
                            <span className="paymentpage__text-048">Paytm</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleLaunchUpiApp("any")}
                            className={`paymentpage__action-button-012 ${upiSubOption === "any"
                              ? "paymentpage__primary-button-003"
                              : "paymentpage__primary-button-004"
                              } paymentpage__action-button-013`}
                            title="Choose any installed UPI app"
                          >
                            <div className="paymentpage__pill-012">
                              ⚡
                            </div>
                            <span className="paymentpage__text-048">Other UPI</span>
                          </button>
                        </div>


                      </div>

                    </div>
                  )}
                </div>

                {/* C4. Credit / Debit / ATM Card Option */}
                <div className={`paymentpage__container-017 ${method === "card" ? "paymentpage__container-031" : "paymentpage__container-025"
                  }`}>
                  <button
                    type="button"
                    onClick={() => toggleSection("card", "card")}
                    className="paymentpage__action-button-009"
                  >
                    <div className="paymentpage__layout-023">
                      <div className="paymentpage__layout-033">
                        💳
                      </div>
                      <div className="paymentpage__container-026">
                        <div className="paymentpage__layout-025">
                          <span className="paymentpage__text-049">
                            Credit / Debit / ATM Card
                          </span>
                          <span className="paymentpage__text-050 py-0.1">
                            Coming Soon (Razorpay)
                          </span>
                        </div>
                        <p className="paymentpage__copy-005">
                          RuPay, Visa, Mastercard (Interactive 3D Card)
                        </p>
                      </div>
                    </div>
                    <div className="paymentpage__layout-027">
                      <span className="paymentpage__text-051">🔒</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        className={`paymentpage__icon-005 ${openSection === "card" ? "paymentpage__icon-006" : ""
                          }`}
                      >
                        <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </button>

                  {openSection === "card" && (
                    <div className="paymentpage__container-032 animate-fade-in">
                      <div className="paymentpage__container-023">
                        <div>
                          <label htmlFor="payment-card-number" className="paymentpage__field-label-001">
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
                            className="paymentpage__form-field-001"
                          />
                        </div>

                        <div>
                          <label htmlFor="payment-card-holder" className="paymentpage__field-label-001">
                            Cardholder Name
                          </label>
                          <input
                            id="payment-card-holder"
                            type="text"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                            placeholder="e.g. RAMESH KUMAR"
                            className="paymentpage__form-field-002"
                          />
                        </div>

                        <div className="paymentpage__grid-003">
                          <div>
                            <label htmlFor="payment-card-expiry" className="paymentpage__field-label-001">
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
                              className="paymentpage__form-field-003"
                            />
                          </div>

                          <div>
                            <label htmlFor="payment-card-cvv" className="paymentpage__field-label-001">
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
                              className="paymentpage__form-field-003"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* C5. Net Banking Option */}
                <div className="paymentpage__container-033">
                  <button
                    type="button"
                    onClick={() => toggleSection("netbanking", "netbanking")}
                    className="paymentpage__action-button-009"
                  >
                    <div className="paymentpage__layout-023">
                      <div className="paymentpage__layout-034">
                        🏦
                      </div>
                      <div className="paymentpage__container-026">
                        <div className="paymentpage__layout-025">
                          <span className="paymentpage__text-052">
                            Net Banking
                          </span>
                          <span className="paymentpage__text-050 py-0.1">
                            Coming Soon (Razorpay)
                          </span>
                        </div>
                        <p className="paymentpage__copy-005">
                          SBI, HDFC, ICICI, Axis & others
                        </p>
                      </div>
                    </div>
                    <span className="paymentpage__text-053">🔒</span>
                  </button>
                  {openSection === "netbanking" && (
                    <div className="paymentpage__container-034 animate-fade-in">
                      <div className="paymentpage__grid-004">
                        {["SBI", "HDFC", "ICICI", "Axis"].map((bank) => (
                          <button
                            key={bank}
                            type="button"
                            onClick={() => setSelectedBank(bank)}
                            className={`paymentpage__action-button-018 ${selectedBank === bank
                              ? "paymentpage__primary-button-005"
                              : "paymentpage__action-button-019"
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
                <div className="paymentpage__container-033">
                  <button
                    type="button"
                    onClick={() => toggleSection("wallet", "wallet")}
                    className="paymentpage__action-button-009"
                  >
                    <div className="paymentpage__layout-023">
                      <div className="paymentpage__layout-035">
                        👛
                      </div>
                      <div className="paymentpage__container-026">
                        <div className="paymentpage__layout-025">
                          <span className="paymentpage__text-054">
                            MohallShop Wallet
                          </span>
                          <span className="paymentpage__text-050 py-0.1">
                            Coming Soon (Razorpay)
                          </span>
                        </div>
                        <p className="paymentpage__copy-005">
                          Balance: ₹{walletBalance.toFixed(2)} (Unavailable)
                        </p>
                      </div>
                    </div>
                    <span className="paymentpage__text-053">🔒</span>
                  </button>
                </div>

                {/* Gift Card / Voucher Accordion */}
                <div className="paymentpage__container-035">
                  <button
                    type="button"
                    onClick={() => setIsGiftCardOpen((prev) => !prev)}
                    className="paymentpage__action-button-020"
                  >
                    <div className="paymentpage__layout-003">
                      <div className="paymentpage__layout-036">
                        🎁
                      </div>
                      <span className="paymentpage__text-039">Have a Gift Card / Voucher?</span>
                    </div>
                    <span className="paymentpage__text-055">{isGiftCardOpen ? "Hide" : "Apply"}</span>
                  </button>
                  {isGiftCardOpen && (
                    <div className="paymentpage__container-036 animate-fade-in">
                      <div className="paymentpage__layout-037">
                        <input
                          type="text"
                          value={giftCardCode}
                          onChange={(e) => setGiftCardCode(e.target.value.toUpperCase())}
                          placeholder="Enter Gift Card code"
                          className="paymentpage__form-field-004"
                        />
                        <button
                          type="button"
                          onClick={handleApplyGiftCard}
                          className="paymentpage__action-button-021"
                        >
                          Apply
                        </button>
                      </div>
                      {giftCardMsg && (
                        <p className={`paymentpage__copy-006 ${giftCardApplied ? "paymentpage__copy-007" : "paymentpage__copy-008"}`}>
                          {giftCardMsg}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* D. FINAL PAYMENT ACTION / CTA BUTTON - PINNED TO BOTTOM */}
              <div className="paymentpage__container-037">
                {/* Store / Wallet Pill */}
                <div className="paymentpage__layout-038">
                  <div className="paymentpage__layout-039">
                    <span className="paymentpage__text-056">{isWalletTopUp ? "👛" : "🏪"}</span>
                    <span className="paymentpage__text-057">{isWalletTopUp ? "MohallShop Customer Wallet" : shopName}</span>
                  </div>
                  <span className="paymentpage__text-058">
                    {isWalletTopUp ? "Instant Credit" : "Verified Store"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handlePay}
                  disabled={loading}
                  className="paymentpage__action-button-022"
                >
                  {loading ? (
                    <>
                      <svg className="paymentpage__icon-008" viewBox="0 0 24 24" fill="none">
                        <circle className="paymentpage__circle-001" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="paymentpage__path-001" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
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
                        className="paymentpage__icon-009"
                      >
                        <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </>
                  )}
                </button>

                <div className="paymentpage__layout-040">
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
