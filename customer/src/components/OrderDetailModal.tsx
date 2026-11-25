import { useState } from "react";
import type { OrderRecord, Address } from "@/types";
import { apiCancelOrder } from "@/lib/api";
import OrderInvoiceGenerator from "./OrderInvoiceGenerator";

type OrderDetailModalProps = {
  order: OrderRecord;
  onClose: () => void;
  onTrackOrder: (orderId: number | string) => void;
  onOrderUpdated?: () => void;
};

export default function OrderDetailModal({
  order,
  onClose,
  onTrackOrder,
  onOrderUpdated,
}: OrderDetailModalProps) {
  const [cancelling, setCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelPrompt, setShowCancelPrompt] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const items = order.items || [];
  const addr: Partial<Address> = order.deliveryAddress || {};
  const isCancellable =
    order.order_status === "placed" || order.order_status === "accepted";

  const handleConfirmCancel = async () => {
    if (!cancelReason.trim()) {
      setCancelError("Please provide a reason for cancellation");
      return;
    }
    setCancelling(true);
    setCancelError("");
    try {
      await apiCancelOrder(order.id, cancelReason);
      if (onOrderUpdated) onOrderUpdated();
      setShowCancelPrompt(false);
      onClose();
    } catch (err: any) {
      setCancelError(err.message || "Failed to cancel order");
    } finally {
      setCancelling(false);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitted(true);
  };

  return (
    <div className="orderdetailmodal__overlay-001 animate-fade-in">
      <div className="orderdetailmodal__card-001">
        {/* Header */}
        <div className="orderdetailmodal__layout-001">
          <div>
            <div className="orderdetailmodal__layout-002">
              <span className="orderdetailmodal__text-001">📦</span>
              <h2 className="orderdetailmodal__heading-001">
                Order #{order.order_number || order.id}
              </h2>
            </div>
            <p className="orderdetailmodal__copy-001">
              Placed on {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="orderdetailmodal__action-button-001"
          >
            ✕
          </button>
        </div>

        {/* Status Badge */}
        <div className="orderdetailmodal__layout-003">
          <div>
            <span className="orderdetailmodal__text-002">Current Status</span>
            <div className="orderdetailmodal__container-001">
              {order.order_status}
            </div>
          </div>
          <div className="orderdetailmodal__layout-004">
            <button
              type="button"
              onClick={() => setShowInvoiceModal(true)}
              className="orderdetailmodal__action-button-002"
            >
              <span>🖨️</span>
              <span>Invoice</span>
            </button>
            <button
              onClick={() => {
                onClose();
                onTrackOrder(order.id);
              }}
              className="orderdetailmodal__action-button-003"
            >
              <span>🗺️</span>
              <span>Track Live</span>
            </button>
            {isCancellable && (
              <button
                onClick={() => setShowCancelPrompt(true)}
                className="orderdetailmodal__danger-button-001"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Cancellation Box */}
        {showCancelPrompt && (
          <div className="orderdetailmodal__container-002 animate-slide-up">
            <div className="orderdetailmodal__layout-005">
              <span>Cancel Order #{order.order_number}</span>
              <button onClick={() => setShowCancelPrompt(false)}>✕</button>
            </div>
            {cancelError && <p className="orderdetailmodal__copy-002">{cancelError}</p>}
            <input
              type="text"
              placeholder="Reason for cancellation (e.g. ordered by mistake)"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="orderdetailmodal__form-field-001"
            />
            <div className="orderdetailmodal__layout-006">
              <button
                onClick={() => setShowCancelPrompt(false)}
                className="orderdetailmodal__action-button-004"
              >
                Keep Order
              </button>
              <button
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="orderdetailmodal__danger-button-002"
              >
                {cancelling ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        )}

        {/* Shop Info */}
        <div className="orderdetailmodal__card-002">
          <span className="orderdetailmodal__text-003">🏪</span>
          <div>
            <div className="orderdetailmodal__container-003">{order.shop_name}</div>
            <div className="orderdetailmodal__container-004">{order.shop_address || "Civil Lines, Morena"}</div>
          </div>
        </div>

        {/* Items */}
        <div>
          <h3 className="orderdetailmodal__heading-002">
            Items ({items.length})
          </h3>
          <div className="orderdetailmodal__card-003">
            {items.map((it, idx) => (
              <div key={idx} className="orderdetailmodal__layout-007">
                <div className="orderdetailmodal__layout-002">
                  <span className="orderdetailmodal__text-004">
                    {it.emoji || "🛍️"}
                  </span>
                  <div>
                    <div className="orderdetailmodal__container-005">{it.product_name || it.name}</div>
                    <div className="orderdetailmodal__container-006">
                      ₹{it.price} × {it.quantity || it.qty || 1}
                    </div>
                  </div>
                </div>
                <div className="orderdetailmodal__container-007">₹{it.total || it.price * (it.quantity || 1)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Address & Payment */}
        <div className="orderdetailmodal__grid-001">
          <div className="orderdetailmodal__container-008">
            <span className="orderdetailmodal__text-005">
              📍 Delivery Address
            </span>
            <div className="orderdetailmodal__container-005">{addr.name || "Customer"}</div>
            <p className="orderdetailmodal__copy-003">
              {addr.house}, {addr.street}, {addr.area}
            </p>
            <p className="orderdetailmodal__copy-004">
              {addr.city}, {addr.state || "Madhya Pradesh"} - {addr.pincode || "476001"}
            </p>
          </div>

          <div className="orderdetailmodal__container-009">
            <span className="orderdetailmodal__text-005">
              💳 Payment & Totals
            </span>
            <div className="orderdetailmodal__layout-008">
              <span className="orderdetailmodal__text-006">Method:</span>
              <span className="orderdetailmodal__text-007">{order.payment_method}</span>
            </div>
            <div className="orderdetailmodal__layout-008">
              <span className="orderdetailmodal__text-006">Delivery Mode:</span>
              <span className="orderdetailmodal__text-008">
                {order.delivery_option === "pickup"
                  ? "🏪 Self Pickup"
                  : order.delivery_option === "schedule"
                  ? "⏱️ Scheduled"
                  : "⚡ Instant"}
              </span>
            </div>
            {order.estimated_delivery && (
              <div className="orderdetailmodal__layout-008">
                <span className="orderdetailmodal__text-006">Timing:</span>
                <span className="orderdetailmodal__text-009">{order.estimated_delivery}</span>
              </div>
            )}
            <div className="orderdetailmodal__layout-008">
              <span className="orderdetailmodal__text-006">Status:</span>
              <span className="orderdetailmodal__text-010">{order.payment_status}</span>
            </div>
            <div className="orderdetailmodal__layout-009">
              <span className="orderdetailmodal__text-008">Total Paid:</span>
              <span className="orderdetailmodal__text-011">₹{order.total}</span>
            </div>
          </div>
        </div>

        {/* Review or Complaint Section */}
        <div className="orderdetailmodal__container-010">
          <div className="orderdetailmodal__layout-010">
            <span>⭐</span>
            <span>Rate & Review this Order</span>
          </div>
          {reviewSubmitted ? (
            <p className="orderdetailmodal__copy-005">
              ✓ Thank you for your review! It helps other neighborhood customers.
            </p>
          ) : (
            <form onSubmit={handleReviewSubmit} className="orderdetailmodal__form-001">
              <div className="orderdetailmodal__layout-011">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    className="orderdetailmodal__action-button-005"
                  >
                    {s <= rating ? "⭐" : "☆"}
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Share your feedback with the local store..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="orderdetailmodal__form-field-002"
              />
              <button
                type="submit"
                className="orderdetailmodal__action-button-006"
              >
                Submit Feedback
              </button>
            </form>
          )}
        </div>
      </div>

      {showInvoiceModal && (
        <OrderInvoiceGenerator
          order={order}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
}
