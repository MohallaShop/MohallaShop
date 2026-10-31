import React, { useState, useEffect } from "react";
import type { CartItem, User, Address, OrderRecord } from "@/types";
import { apiCreateOrder } from "@/lib/api";
import { paymentService } from "@/lib/payment";
import type { DeliverySelection } from "./DeliveryOptionsSelector";
import { buildUpiUri, MERCHANT_UPI_CONFIG, isMobileDevice } from "@/lib/upiUtils";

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
    const url = buildUpiUri({ amount, app });
    try {
      window.location.href = url;
    } catch (err) {
      console.warn("UPI launch error:", err);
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
      const packagingFee = 0;
      const platformFee = itemTotal > 0 ? 6 : 0;

      const payload = {
        userId: user?.id || undefined,
        idempotencyKey: "phonepe-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9),
        shopName: primaryShop,
        shopAddress: "Main Bazaar, Civil Lines, Morena",
        shopPhone: "+91 98260 12345",
        shopImage: cartItems[0]?.img || "/categories/placeholder.svg",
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
    <div className="phonepegatewaymodal__overlay-001 animate-fade-in">
      <div
        className="phonepegatewaymodal__card-001 animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* PhonePe Branded Header */}
        <div className="phonepegatewaymodal__container-001">
          <div className="phonepegatewaymodal__layout-001">
            <div className="phonepegatewaymodal__layout-002">
              {/* PhonePe Iconic Logo Badge */}
              <div className="phonepegatewaymodal__layout-003">
                <svg viewBox="0 0 48 48" fill="none" className="phonepegatewaymodal__icon-001">
                  <rect width="48" height="48" rx="12" fill="#5F259F" />
                  <path
                    d="M34.8 20.8H26.2V13.5C26.2 12.7 25.5 12 24.7 12H21.3C20.5 12 19.8 12.7 19.8 13.5V20.8H15.2C14.4 20.8 13.8 21.5 13.8 22.3V25.7C13.8 26.5 14.4 27.2 15.2 27.2H19.8V34.5C19.8 35.3 20.5 36 21.3 36H24.7C25.5 36 26.2 35.3 26.2 34.5V27.2H34.8C35.6 27.2 36.2 26.5 36.2 25.7V22.3C36.2 21.5 35.6 20.8 34.8 20.8Z"
                    fill="white"
                  />
                  <circle cx="28" cy="18" r="3" fill="#00C389" />
                </svg>
              </div>

              <div>
                <div className="phonepegatewaymodal__layout-004">
                  <span className="phonepegatewaymodal__text-001">PhonePe</span>
                  <span className="phonepegatewaymodal__status-badge-001">
                    Gateway
                  </span>
                </div>
                <div className="phonepegatewaymodal__layout-005">
                  <span>100% Safe UPI Payment</span>
                  <span>•</span>
                  <span>MohallShop</span>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              disabled={processingState === "authorizing"}
              className="phonepegatewaymodal__action-button-001"
              title="Close PhonePe Gateway"
            >
              ✕
            </button>
          </div>

          {/* Amount Badge */}
          <div className="phonepegatewaymodal__layout-006">
            <span className="phonepegatewaymodal__text-002">Amount to Pay</span>
            <span className="phonepegatewaymodal__text-003">
              ₹{amount}
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="phonepegatewaymodal__container-002">
          {/* PROCESSING / AUTHORIZATION OVERLAY STATE */}
          {processingState === "authorizing" && (
            <div className="phonepegatewaymodal__container-003 animate-fade-in">
              <div className="phonepegatewaymodal__layout-007">
                <svg className="phonepegatewaymodal__icon-002" viewBox="0 0 24 24" fill="none">
                  <circle className="phonepegatewaymodal__circle-001" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="phonepegatewaymodal__path-001" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              </div>
              <h3 className="phonepegatewaymodal__heading-001">
                {statusMessage}
              </h3>
              <p className="phonepegatewaymodal__copy-001">
                Please do not close or refresh this window while we verify your transaction with PhonePe.
              </p>
            </div>
          )}

          {/* SUCCESS STATE */}
          {processingState === "success" && (
            <div className="phonepegatewaymodal__container-003 animate-fade-in">
              <div className="phonepegatewaymodal__pill-001">
                ✓
              </div>
              <h3 className="phonepegatewaymodal__heading-002">
                Payment Authorized!
              </h3>
              <p className="phonepegatewaymodal__copy-002">
                {statusMessage}
              </p>
            </div>
          )}

          {/* IDLE OR FAILED STATE */}
          {processingState !== "authorizing" && processingState !== "success" && (
            <>
              {errorMsg && (
                <div className="phonepegatewaymodal__layout-008">
                  <span>⚠️</span>
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Sub-tabs: UPI Apps | Scan QR | UPI ID */}
              <div className="phonepegatewaymodal__grid-001">
                <button
                  type="button"
                  onClick={() => setActiveTab("app")}
                  className={`phonepegatewaymodal__action-button-002 ${activeTab === "app" ? "phonepegatewaymodal__action-button-003" : "phonepegatewaymodal__action-button-004"
                    }`}
                >
                  {isMobile ? "⚡ UPI Apps" : "PhonePe App"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("qr")}
                  className={`phonepegatewaymodal__action-button-002 ${activeTab === "qr" ? "phonepegatewaymodal__action-button-003" : "phonepegatewaymodal__action-button-004"
                    }`}
                >
                  {isMobile ? "Scan QR" : "Scan QR"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("upi_id")}
                  className={`phonepegatewaymodal__action-button-002 ${activeTab === "upi_id" ? "phonepegatewaymodal__action-button-003" : "phonepegatewaymodal__action-button-004"
                    }`}
                >
                  UPI ID
                </button>
              </div>

              {/* TAB 1: QR CODE */}
              {activeTab === "qr" && (
                <div className="phonepegatewaymodal__container-004">
                  <div className="phonepegatewaymodal__container-005">
                    {/* PhonePe QR Image Display */}
                    <div className="phonepegatewaymodal__layout-009">
                      <img
                        src="/phonepe-qr.png"
                        alt="PhonePe Accepted Here QR Code"
                        className="phonepegatewaymodal__image-001"
                      />
                    </div>

                    {/* Scan Badge */}
                    <div className="phonepegatewaymodal__container-006">
                      Scan with PhonePe, GPay, Paytm or any UPI App
                    </div>
                    <div className="phonepegatewaymodal__container-007">
                      BHANU PRATAP JONWAR
                    </div>
                  </div>

                  {/* Direct UPI Apps: Click to open app & auto scan/pay */}
                  <div className="phonepegatewaymodal__container-008">
                    <div className="phonepegatewaymodal__layout-010">
                      <div className="phonepegatewaymodal__container-009" />
                      <span className="phonepegatewaymodal__text-004">
                        Tap to Pay via App
                      </span>
                      <div className="phonepegatewaymodal__container-009" />
                    </div>

                    <div className="phonepegatewaymodal__grid-002">
                      {/* 1. PhonePe */}
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("phonepe")}
                        className="phonepegatewaymodal__action-button-005"
                        title="Open PhonePe with payment pre-filled"
                      >
                        <div className="phonepegatewaymodal__pill-002">
                          पे
                        </div>
                        <span className="phonepegatewaymodal__text-005">
                          PhonePe
                        </span>
                      </button>

                      {/* 2. Google Pay */}
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("gpay")}
                        className="phonepegatewaymodal__action-button-006"
                        title="Open Google Pay with payment pre-filled"
                      >
                        <div className="phonepegatewaymodal__card-002">
                          <span className="phonepegatewaymodal__text-006">G</span>
                          <span className="phonepegatewaymodal__text-007">P</span>
                        </div>
                        <span className="phonepegatewaymodal__text-005">
                          GPay
                        </span>
                      </button>

                      {/* 3. Paytm */}
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("paytm")}
                        className="phonepegatewaymodal__action-button-007"
                        title="Open Paytm with payment pre-filled"
                      >
                        <div className="phonepegatewaymodal__pill-003">
                          Paytm
                        </div>
                        <span className="phonepegatewaymodal__text-005">
                          Paytm
                        </span>
                      </button>

                      {/* 4. Any UPI App */}
                      <button
                        type="button"
                        onClick={() => handleLaunchUpiApp("any")}
                        className="phonepegatewaymodal__primary-button-001"
                        title="Open Any UPI App"
                      >
                        <div className="phonepegatewaymodal__pill-004">
                          ⚡
                        </div>
                        <span className="phonepegatewaymodal__text-005">
                          Any UPI
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="phonepegatewaymodal__layout-011">
                    <span>Session expires in:</span>
                    <span className="phonepegatewaymodal__text-008">
                      ⏱ {formattedTime}
                    </span>
                  </div>
                </div>
              )}

              {/* TAB 2: PHONEPE APP DIRECT */}
              {activeTab === "app" && (
                <div className="phonepegatewaymodal__container-010">
                  <div className="phonepegatewaymodal__container-011">
                    <div className="phonepegatewaymodal__layout-012">
                      पे
                    </div>
                    <h4 className="phonepegatewaymodal__heading-003">
                      Tap App to Pay Instantly
                    </h4>
                    <p className="phonepegatewaymodal__copy-003">
                      Select your installed UPI app to pay ₹{amount} directly on this phone
                    </p>
                  </div>

                  {/* 4 1-Tap UPI Apps */}
                  <div className="phonepegatewaymodal__grid-002">
                    {/* 1. PhonePe */}
                    <button
                      type="button"
                      onClick={() => handleLaunchUpiApp("phonepe")}
                      className="phonepegatewaymodal__action-button-008"
                      title="Open PhonePe app"
                    >
                      <div className="phonepegatewaymodal__pill-005">
                        पे
                      </div>
                      <span className="phonepegatewaymodal__text-005">
                        PhonePe
                      </span>
                    </button>

                    {/* 2. Google Pay */}
                    <button
                      type="button"
                      onClick={() => handleLaunchUpiApp("gpay")}
                      className="phonepegatewaymodal__action-button-006"
                      title="Open Google Pay"
                    >
                      <div className="phonepegatewaymodal__card-002">
                        <span className="phonepegatewaymodal__text-006">G</span>
                        <span className="phonepegatewaymodal__text-007">P</span>
                      </div>
                      <span className="phonepegatewaymodal__text-005">
                        GPay
                      </span>
                    </button>

                    {/* 3. Paytm */}
                    <button
                      type="button"
                      onClick={() => handleLaunchUpiApp("paytm")}
                      className="phonepegatewaymodal__action-button-007"
                      title="Open Paytm"
                    >
                      <div className="phonepegatewaymodal__pill-003">
                        Paytm
                      </div>
                      <span className="phonepegatewaymodal__text-005">
                        Paytm
                      </span>
                    </button>

                    {/* 4. Any UPI App */}
                    <button
                      type="button"
                      onClick={() => handleLaunchUpiApp("any")}
                      className="phonepegatewaymodal__primary-button-001"
                      title="Open Any UPI App"
                    >
                      <div className="phonepegatewaymodal__pill-004">
                        ⚡
                      </div>
                      <span className="phonepegatewaymodal__text-005">
                        Any UPI
                      </span>
                    </button>
                  </div>

                  <div className="phonepegatewaymodal__layout-013">
                    <span>Session valid for:</span>
                    <span className="phonepegatewaymodal__text-008">
                      ⏱ {formattedTime}
                    </span>
                  </div>
                </div>
              )}

              {/* TAB 3: ENTER UPI ID */}
              {activeTab === "upi_id" && (
                <div className="phonepegatewaymodal__container-012">
                  <div>
                    <label className="phonepegatewaymodal__field-label-001">
                      Enter PhonePe / Bank UPI ID
                    </label>
                    <div className="phonepegatewaymodal__container-013">
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="e.g. mobile@ybl, username@ibl"
                        className="phonepegatewaymodal__form-field-001"
                      />
                      <span className="phonepegatewaymodal__text-009">
                        PhonePe
                      </span>
                    </div>
                    <p className="phonepegatewaymodal__copy-004">
                      A payment request will be sent to your PhonePe mobile app.
                    </p>
                  </div>
                </div>
              )}

              {/* Main Pay Action */}
              <button
                type="button"
                onClick={handlePayNow}
                className="phonepegatewaymodal__primary-button-002"
              >
                <span>Pay ₹{amount} via PhonePe</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="phonepegatewaymodal__icon-003">
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {/* Alternate method link: "us ammound per click krne ke bad payment page khule" */}
              <div className="phonepegatewaymodal__container-014">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onChangePaymentMethod();
                  }}
                  className="phonepegatewaymodal__action-button-009"
                >
                  <span>Pay via Cash on Delivery, Card, or Net Banking instead</span>
                  <span>→</span>
                </button>
              </div>

              {/* Security Footnote */}
              <div className="phonepegatewaymodal__layout-014">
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
