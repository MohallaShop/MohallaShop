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
  const shopName = order.shop_name || "MohallShop Partner Store";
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
    if (m === "wallet") return "MohallShop Wallet";
    if (m === "netbanking") return "Net Banking";
    return order.payment_method || "Online Payment";
  })();

  const isPaid = order.payment_status === "paid";

  return (
    <div className="paymentconfirmation__overlay-001 animate-fade-in">
      {/* Top Bar with Status & Skip button */}
      <div className="paymentconfirmation__layout-001">
        <div className="paymentconfirmation__layout-002">
          <span className={`paymentconfirmation__status-badge-001 ${isPaid ? "paymentconfirmation__text-001" : "paymentconfirmation__text-002"}`} />
          <span className="paymentconfirmation__text-003">
            {isPaid ? "Payment Verified (Online)" : "Order Placed (Cash on Delivery)"}
          </span>
        </div>

        {phase !== "completed" ? (
          <button
            type="button"
            onClick={handleSkip}
            className="paymentconfirmation__action-button-001"
          >
            Skip →
          </button>
        ) : (
          <span className="paymentconfirmation__text-004">
            RECEIPT READY ✓
          </span>
        )}
      </div>

      {/* Main Container */}
      <div className="paymentconfirmation__layout-003">
        {/* ─── 1. THERMAL PRINTER UNIT ─── */}
        <div className="paymentconfirmation__container-001 receipt-printer-appear">
          <div className="paymentconfirmation__layout-004">
            {/* Left: Printer brand pill */}
            <div className="paymentconfirmation__layout-005">
              <div className="paymentconfirmation__layout-006">
                MS
              </div>
              <span className="paymentconfirmation__text-005">
                MohallaShop<span className="paymentconfirmation__text-006">™</span>
              </span>
            </div>

            {/* Middle: Slot indicator line */}
            <div className="paymentconfirmation__pill-001" />

            {/* Right: Power & Activity Status LED */}
            <div className="paymentconfirmation__layout-005">
              <span
                className={`paymentconfirmation__status-badge-002 ${phase === "printing"
                    ? "paymentconfirmation__text-007"
                    : "paymentconfirmation__text-008"
                  }`}
              />
              <span className="paymentconfirmation__text-009">
                {phase === "printing" ? "FEED" : "OK"}
              </span>
            </div>
          </div>

          {/* Realistic printer paper exit slot */}
          <div className="paymentconfirmation__container-002" />
        </div>

        {/* ─── 2. THE THERMAL RECEIPT PAPER ─── */}
        <div className="paymentconfirmation__container-003">
          <div
            className={`paymentconfirmation__container-004 ${phase === "enter"
                ? "paymentconfirmation__container-005"
                : phase === "printing"
                  ? "receipt-paper-printing"
                  : "paymentconfirmation__container-006"
              }`}
          >
            {/* Paper Header / Store Branding */}
            <div className="paymentconfirmation__container-007">
              <div className="paymentconfirmation__pill-002">
                🏪
              </div>
              <h2 className="paymentconfirmation__heading-001">
                {shopName}
              </h2>
              <p className="paymentconfirmation__copy-001">{shopAddress}</p>
              <div className="paymentconfirmation__pill-003">
                <span>✓</span>
                <span>{isPaid ? "Payment Confirmed" : "Order Placed (COD)"}</span>
              </div>
            </div>

            {/* Receipt Metadata */}
            <div className="paymentconfirmation__container-008">
              <div className="paymentconfirmation__layout-007">
                <span className="paymentconfirmation__text-010">Order ID</span>
                <span className="paymentconfirmation__text-011">
                  {orderNumber}
                </span>
              </div>
              <div className="paymentconfirmation__layout-007">
                <span className="paymentconfirmation__text-010">Date & Time</span>
                <span className="paymentconfirmation__text-012">{orderDate}</span>
              </div>
              <div className="paymentconfirmation__layout-007">
                <span className="paymentconfirmation__text-010">Payment Method</span>
                <span className="paymentconfirmation__text-013">{paymentMethodLabel}</span>
              </div>
              <div className="paymentconfirmation__layout-007">
                <span className="paymentconfirmation__text-010">Status</span>
                <span className="paymentconfirmation__text-014">
                  {isPaid ? "Paid in Full" : "Due on Delivery"}
                </span>
              </div>
            </div>

            {/* Items Summary */}
            <div className="paymentconfirmation__container-009">
              <div className="paymentconfirmation__container-010">
                Order Summary ({items.length} {items.length === 1 ? "item" : "items"})
              </div>
              <div className="paymentconfirmation__container-011">
                {items.map((item, idx) => {
                  const qty = Math.max(1, Number(item.qty || (item as any).quantity) || 1);
                  const price = Number(item.price) || 0;
                  const itemTotal = price * qty;
                  return (
                    <div
                      key={`${item.name}-${idx}`}
                      className="paymentconfirmation__layout-008"
                    >
                      <div className="paymentconfirmation__layout-009">
                        <span className="paymentconfirmation__text-015">{item.emoji || "🛍️"}</span>
                        <span className="paymentconfirmation__text-016">
                          {item.name || (item as any).product_name}
                        </span>
                        <span className="paymentconfirmation__text-017">
                          ×{qty}
                        </span>
                      </div>
                      <span className="paymentconfirmation__text-018">
                        ₹{itemTotal}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pricing Breakdown */}
            <div className="paymentconfirmation__container-012">
              <div className="paymentconfirmation__layout-010">
                <span>Items Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="paymentconfirmation__layout-010">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
              </div>
              {packagingFee > 0 && (
                <div className="paymentconfirmation__layout-010">
                  <span>Packaging & Handling</span>
                  <span>₹{packagingFee}</span>
                </div>
              )}
              {platformFee > 0 && (
                <div className="paymentconfirmation__layout-010">
                  <span>Platform Fee</span>
                  <span>₹{platformFee}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="paymentconfirmation__layout-011">
                  <span>Savings & Discounts</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="paymentconfirmation__container-013" />
              <div className="paymentconfirmation__layout-012">
                <span className="paymentconfirmation__text-019">
                  {isPaid ? "Total Paid" : "Total Due on Delivery"}
                </span>
                <span className="paymentconfirmation__text-020">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Thermal Barcode & Thank You */}
            <div className="paymentconfirmation__container-014">
              {/* Barcode SVG representation */}
              <div className="paymentconfirmation__layout-013">
                <svg
                  className="paymentconfirmation__icon-001"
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
              <div className="paymentconfirmation__container-015">
                {orderNumber}
              </div>
              <div className="paymentconfirmation__container-016">
                Your Neighborhood Store · MohallaShop
              </div>
            </div>

            {/* Perforated / scalloped receipt tear bottom */}
            <div className="paymentconfirmation__layout-014">
              {[...Array(18)].map((_, i) => (
                <div
                  key={i}
                  className="paymentconfirmation__pill-004"
                />
              ))}
            </div>
          </div>
        </div>

        {/* ─── 3. FINAL CONFIRMATION STATE & ACTIONS ─── */}
        {phase === "completed" && (
          <div className="paymentconfirmation__container-017 animate-slide-up">
            {/* Payment / Order Confirmation Badge & Amount */}
            <div className={`paymentconfirmation__card-001 ${isPaid ? "paymentconfirmation__container-018" : "paymentconfirmation__container-019"
              }`}>
              <div className="paymentconfirmation__layout-015">
                <div className={`paymentconfirmation__pill-005 ${isPaid ? "paymentconfirmation__container-020" : "paymentconfirmation__container-021"
                  }`}>
                  ✓
                </div>
                <div className="paymentconfirmation__container-022">
                  <div className={`paymentconfirmation__container-023 ${isPaid ? "paymentconfirmation__container-024" : "paymentconfirmation__container-025"}`}>
                    {isPaid ? "Payment Successful" : "Order Placed (COD)"}
                  </div>
                  <div className={`paymentconfirmation__container-026 ${isPaid ? "paymentconfirmation__container-027" : "paymentconfirmation__container-028"}`}>
                    {isPaid ? "Order confirmed with local shop" : "Pay at doorstep on delivery"}
                  </div>
                </div>
              </div>
              <div className="paymentconfirmation__container-029">
                <div className="paymentconfirmation__container-030">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </div>
                <div className={`paymentconfirmation__container-031 ${isPaid ? "paymentconfirmation__container-027" : "paymentconfirmation__container-032"}`}>
                  {isPaid ? "Verified" : "Collect on Delivery"}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="paymentconfirmation__container-033">
              <button
                type="button"
                onClick={() => onViewOrder(order.id || orderNumber)}
                className="paymentconfirmation__action-button-002"
              >
                <span>📦 View Order & Live Tracking</span>
                <span>→</span>
              </button>

              <button
                type="button"
                onClick={onContinueShopping}
                className="paymentconfirmation__action-button-003"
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
