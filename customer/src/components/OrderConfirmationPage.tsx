import { useEffect, useState } from "react";
import type { OrderRecord, Address } from "@/types";
import { apiFetchOrderDetails } from "@/lib/api";
import OrderInvoiceGenerator from "./OrderInvoiceGenerator";
import PaymentConfirmation from "./PaymentConfirmation";

type OrderConfirmationPageProps = {
  orderId: number | string;
  initialOrder?: OrderRecord | null;
  onBackHome: () => void;
  onViewOrders: () => void;
  onTrackOrder: (orderId: number | string) => void;
  onViewOrderDetails: (orderId: number | string) => void;
};

export default function OrderConfirmationPage({
  orderId,
  initialOrder,
  onBackHome,
  onViewOrders,
  onTrackOrder,
  onViewOrderDetails,
}: OrderConfirmationPageProps) {
  const [order, setOrder] = useState<OrderRecord | null>(initialOrder || null);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState("");
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  useEffect(() => {
    async function load() {
      if (initialOrder && (initialOrder.id === orderId || initialOrder.order_number === orderId)) {
        setOrder(initialOrder);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const fetched = await apiFetchOrderDetails(orderId);
        setOrder(fetched);
      } catch (err: any) {
        console.error("Order details fetch error:", err);
        setError("Order details could not be loaded or order was not found.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [orderId, initialOrder]);

  if (loading) {
    return (
      <div className="orderconfirmationpage__container-001 animate-fade-in">
        <div className="orderconfirmationpage__pill-001" />
        <h2 className="orderconfirmationpage__heading-001">Loading Order Confirmation...</h2>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="orderconfirmationpage__container-002 animate-fade-in">
        <div className="orderconfirmationpage__pill-002">
          ⚠️
        </div>
        <h2 className="orderconfirmationpage__heading-002">Order Not Found</h2>
        <p className="orderconfirmationpage__copy-001">
          {error || "We couldn't locate this order record. Please check your order history."}
        </p>
        <div className="orderconfirmationpage__layout-001">
          <button
            onClick={onViewOrders}
            className="orderconfirmationpage__action-button-001"
          >
            My Orders
          </button>
          <button
            onClick={onBackHome}
            className="orderconfirmationpage__action-button-002"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const items = order.items || [];
  const addr: Partial<Address> = order.deliveryAddress || {};
  const orderNumber = order.order_number || `MM-2026-${order.id}`;
  const orderDate = new Date(order.created_at).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const timelineSteps = [
    { key: "placed", label: "Order Placed", done: true },
    { key: "accepted", label: "Order Accepted", done: order.order_status !== "placed" },
    {
      key: "preparing",
      label: "Preparing",
      done: ["preparing", "ready", "rider_assigned", "picked_up", "out_for_delivery", "delivered"].includes(order.order_status),
    },
    {
      key: "ready",
      label: "Ready for Pickup",
      done: ["ready", "rider_assigned", "picked_up", "out_for_delivery", "delivered"].includes(order.order_status),
    },
    {
      key: "rider_assigned",
      label: "Rider Assigned",
      done: ["rider_assigned", "picked_up", "out_for_delivery", "delivered"].includes(order.order_status),
    },
    {
      key: "picked_up",
      label: "Picked Up",
      done: ["picked_up", "out_for_delivery", "delivered"].includes(order.order_status),
    },
    {
      key: "out_for_delivery",
      label: "Out for Delivery",
      done: ["out_for_delivery", "delivered"].includes(order.order_status),
    },
    { key: "delivered", label: "Delivered", done: order.order_status === "delivered" },
  ];

  return (
    <div className="orderconfirmationpage__container-003 animate-fade-in">
      {/* 1. Header Confirmation Banner */}
      <div className="orderconfirmationpage__card-001">
        <div className="orderconfirmationpage__pill-003">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} className="orderconfirmationpage__icon-001">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <span className="orderconfirmationpage__status-badge-001">
          ✓ Order Placed Successfully
        </span>

        <h1 className="orderconfirmationpage__heading-003">
          Thank you for your order!
        </h1>
        <p className="orderconfirmationpage__copy-002">
          Your neighborhood store has received your order and started packing.
        </p>

        {/* Order Quick Metadata */}
        <div className="orderconfirmationpage__grid-001">
          <div className="orderconfirmationpage__container-004">
            <div className="orderconfirmationpage__container-005">Order ID</div>
            <div className="orderconfirmationpage__container-006">
              {orderNumber}
            </div>
          </div>
          <div className="orderconfirmationpage__container-004">
            <div className="orderconfirmationpage__container-005">Order Time</div>
            <div className="orderconfirmationpage__container-007">
              {orderDate}
            </div>
          </div>
          <div className="orderconfirmationpage__container-004">
            <div className="orderconfirmationpage__container-005">Est. Delivery</div>
            <div className="orderconfirmationpage__container-008">
              ⚡ {order.estimated_delivery || "10–15 mins"}
            </div>
          </div>
          <div className="orderconfirmationpage__container-004">
            <div className="orderconfirmationpage__container-005">Order Status</div>
            <div className="orderconfirmationpage__container-009">
              {order.order_status}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="orderconfirmationpage__layout-002">
          <button
            type="button"
            onClick={() => onTrackOrder(order.id)}
            className="orderconfirmationpage__action-button-003"
          >
            <span>🗺️</span>
            <span>Track Order Live</span>
          </button>
          <button
            type="button"
            onClick={() => onViewOrderDetails(order.id)}
            className="orderconfirmationpage__action-button-004"
          >
            <span>📋</span>
            <span>View Order Details</span>
          </button>
          <button
            type="button"
            onClick={() => setShowReceiptModal(true)}
            className="orderconfirmationpage__action-button-005"
          >
            <span>🧾</span>
            <span>Thermal Receipt</span>
          </button>
          <button
            type="button"
            onClick={() => setShowInvoiceModal(true)}
            className="orderconfirmationpage__action-button-006"
          >
            <span>🖨️</span>
            <span>Print Invoice</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="orderconfirmationpage__action-button-007"
          >
            <span>🏪</span>
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>

      {/* 2. Order Tracking Timeline */}
      <div className="orderconfirmationpage__card-002">
        <h2 className="orderconfirmationpage__heading-004">
          <span>📦</span>
          <span>Live Order Tracking Progress</span>
        </h2>
        <div className="orderconfirmationpage__container-010">
          <div className="orderconfirmationpage__container-011">
            <div className="orderconfirmationpage__layout-003">
              {timelineSteps.map((step, idx) => (
                <div key={step.key} className="orderconfirmationpage__layout-004">
                  {/* Step Connector line */}
                  {idx < timelineSteps.length - 1 && (
                    <div
                      className={`orderconfirmationpage__container-012 ${
                        timelineSteps[idx + 1].done ? "orderconfirmationpage__container-013" : "orderconfirmationpage__container-014"
                      }`}
                    />
                  )}
                  {/* Step Circle */}
                  <div
                    className={`orderconfirmationpage__pill-004 ${
                      step.done
                        ? "orderconfirmationpage__container-015"
                        : "orderconfirmationpage__container-016"
                    }`}
                  >
                    {step.done ? "✓" : idx + 1}
                  </div>
                  <span
                    className={`orderconfirmationpage__text-001 ${
                      step.done ? "orderconfirmationpage__text-002" : "orderconfirmationpage__text-003"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Shop Information */}
      <div className="orderconfirmationpage__card-003">
        <div className="orderconfirmationpage__layout-005">
          <div className="orderconfirmationpage__layout-006">
            {order.shop_image ? (
              <img
                src={order.shop_image}
                alt={order.shop_name}
                className="orderconfirmationpage__image-001"
              />
            ) : (
              "🏪"
            )}
          </div>
          <div>
            <span className="orderconfirmationpage__text-004">
              Fulfilling Merchant
            </span>
            <h2 className="orderconfirmationpage__heading-001">{order.shop_name}</h2>
            <p className="orderconfirmationpage__copy-003">{order.shop_address || "Civil Lines, Morena"}</p>
          </div>
        </div>
        {order.shop_phone && (
          <a
            href={`tel:${order.shop_phone}`}
            className="orderconfirmationpage__layout-007"
          >
            <span>📞</span>
            <span>Call Shop</span>
          </a>
        )}
      </div>

      {/* 4. Ordered Items Breakdown */}
      <div className="orderconfirmationpage__card-004">
        <h2 className="orderconfirmationpage__heading-005">
          Ordered Products ({items.length})
        </h2>
        <div className="orderconfirmationpage__container-017">
          {items.map((item, idx) => {
            const qty = item.quantity || item.qty || 1;
            return (
              <div key={idx} className="orderconfirmationpage__layout-008">
                <div className="orderconfirmationpage__layout-009">
                  <div className="orderconfirmationpage__layout-010">
                    {item.img ? (
                      <img src={item.img} alt={item.product_name} className="orderconfirmationpage__image-001" />
                    ) : (
                      item.emoji || "🛍️"
                    )}
                  </div>
                  <div className="orderconfirmationpage__container-018">
                    <div className="orderconfirmationpage__container-019">
                      {item.product_name || item.name}
                    </div>
                    <div className="orderconfirmationpage__container-020">
                      ₹{item.price} × {qty}
                    </div>
                  </div>
                </div>
                <div className="orderconfirmationpage__container-021">
                  ₹{item.price * qty}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Delivery Address Snapshot & Payment Info */}
      <div className="orderconfirmationpage__grid-002">
        {/* Address Snapshot */}
        <div className="orderconfirmationpage__card-005">
          <div className="orderconfirmationpage__layout-011">
            <span>📍</span>
            <span>Saved Order Delivery Address</span>
          </div>
          <div className="orderconfirmationpage__container-022">
            {addr.name || "Customer"}
          </div>
          <p className="orderconfirmationpage__copy-004">
            {addr.house}, {addr.street}, {addr.area}
          </p>
          <p className="orderconfirmationpage__copy-005">
            {addr.city}, {addr.state || "Madhya Pradesh"} - {addr.pincode || "476001"}
          </p>
          {addr.phone && <p className="orderconfirmationpage__copy-006">📞 {addr.phone}</p>}
        </div>

        {/* Payment Record */}
        <div className="orderconfirmationpage__card-006">
          <div className="orderconfirmationpage__layout-011">
            <span>💳</span>
            <span>Payment Summary</span>
          </div>
          <div className="orderconfirmationpage__layout-012">
            <span className="orderconfirmationpage__text-005">Payment Method:</span>
            <span className="orderconfirmationpage__text-006">
              {order.payment_method === "cod" ? "Cash on Delivery" : order.payment_method}
            </span>
          </div>
          <div className="orderconfirmationpage__layout-013">
            <span className="orderconfirmationpage__text-005">Payment Status:</span>
            <span
              className={`orderconfirmationpage__status-badge-002 ${
                order.payment_status === "paid"
                  ? "orderconfirmationpage__text-007"
                  : "orderconfirmationpage__text-008"
              }`}
            >
              {order.payment_method === "cod" ? "Cash on Delivery" : order.payment_status.toUpperCase()}
            </span>
          </div>
          <div className="orderconfirmationpage__layout-014">
            <span className="orderconfirmationpage__text-009">Final Amount:</span>
            <span className="orderconfirmationpage__text-010">₹{order.total}</span>
          </div>
        </div>
      </div>

      {/* 6. Final Bill Breakdown */}
      <div className="orderconfirmationpage__card-007">
        <h2 className="orderconfirmationpage__heading-006">
          Price Breakdown
        </h2>
        <div className="orderconfirmationpage__layout-015">
          <span>Items Subtotal</span>
          <span className="orderconfirmationpage__text-011">₹{order.items_total}</span>
        </div>
        <div className="orderconfirmationpage__layout-015">
          <span>Delivery Partner Fee</span>
          {order.delivery_fee === 0 ? (
            <span className="orderconfirmationpage__text-012">FREE</span>
          ) : (
            <span className="orderconfirmationpage__text-011">₹{order.delivery_fee}</span>
          )}
        </div>
        <div className="orderconfirmationpage__layout-015">
          <span>Packaging Fee</span>
          <span className="orderconfirmationpage__text-011">₹{order.packaging_fee}</span>
        </div>
        <div className="orderconfirmationpage__layout-015">
          <span>Platform Fee</span>
          <span className="orderconfirmationpage__text-011">₹{order.platform_fee}</span>
        </div>
        <div className="orderconfirmationpage__container-023" />
        <div className="orderconfirmationpage__layout-016">
          <span>Final Total</span>
          <span className="orderconfirmationpage__text-013">₹{order.total}</span>
        </div>
      </div>

      {/* Printable Tax Invoice Modal */}
      {showInvoiceModal && order && (
        <OrderInvoiceGenerator
          order={order}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}

      {/* Animated Thermal Receipt Modal */}
      {showReceiptModal && order && (
        <PaymentConfirmation
          order={order}
          onViewOrder={() => setShowReceiptModal(false)}
          onContinueShopping={onBackHome}
        />
      )}
    </div>
  );
}
