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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E4E0F5] relative p-6 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E4E0F5]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg">📦</span>
              <h2 className="text-lg font-black text-[#1A1A2E] font-display">
                Order #{order.order_number || order.id}
              </h2>
            </div>
            <p className="text-xs text-[#7C6FA0] mt-0.5">
              Placed on {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F0EEFF] hover:bg-[#E4E0F5] text-[#524B66] flex items-center justify-center font-bold text-sm cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Status Badge */}
        <div className="flex items-center justify-between p-3.5 bg-[#FAF9FF] rounded-2xl border border-[#EDE9FE] flex-wrap gap-2">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#7C6FA0]">Current Status</span>
            <div className="text-sm font-black text-[#5B21F5] uppercase mt-0.5">
              {order.order_status}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowInvoiceModal(true)}
              className="px-3 py-1.5 bg-white border border-[#E4E0F5] hover:bg-[#FAF9FF] text-[#1A1A2E] text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>🖨️</span>
              <span>Invoice</span>
            </button>
            <button
              onClick={() => {
                onClose();
                onTrackOrder(order.id);
              }}
              className="px-3 py-1.5 bg-[#5B21F5] text-white text-xs font-bold rounded-xl shadow-xs hover:bg-[#4A17D4] transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>🗺️</span>
              <span>Track Live</span>
            </button>
            {isCancellable && (
              <button
                onClick={() => setShowCancelPrompt(true)}
                className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 text-xs font-bold rounded-xl hover:bg-red-100 transition-all cursor-pointer"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Cancellation Box */}
        {showCancelPrompt && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl space-y-3 animate-slide-up">
            <div className="flex justify-between items-center text-xs font-bold text-red-700">
              <span>Cancel Order #{order.order_number}</span>
              <button onClick={() => setShowCancelPrompt(false)}>✕</button>
            </div>
            {cancelError && <p className="text-xs text-red-600">{cancelError}</p>}
            <input
              type="text"
              placeholder="Reason for cancellation (e.g. ordered by mistake)"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-red-300 rounded-xl outline-none"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowCancelPrompt(false)}
                className="px-3 py-1.5 bg-white border border-gray-300 text-xs font-bold rounded-xl"
              >
                Keep Order
              </button>
              <button
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="px-4 py-1.5 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700 disabled:opacity-50"
              >
                {cancelling ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        )}

        {/* Shop Info */}
        <div className="flex items-center gap-3 p-3 bg-white border border-[#E4E0F5] rounded-2xl">
          <span className="text-2xl">🏪</span>
          <div>
            <div className="text-xs font-bold text-[#1A1A2E]">{order.shop_name}</div>
            <div className="text-[11px] text-[#7C6FA0]">{order.shop_address || "Civil Lines, Morena"}</div>
          </div>
        </div>

        {/* Items */}
        <div>
          <h3 className="text-xs font-bold text-[#7C6FA0] uppercase tracking-wider mb-2">
            Items ({items.length})
          </h3>
          <div className="divide-y divide-[#F0EEFF] border border-[#E4E0F5] rounded-2xl overflow-hidden bg-white">
            {items.map((it, idx) => (
              <div key={idx} className="p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#F0EEFF] flex items-center justify-center">
                    {it.emoji || "🛍️"}
                  </span>
                  <div>
                    <div className="font-bold text-[#1A1A2E]">{it.product_name || it.name}</div>
                    <div className="text-[10px] text-[#7C6FA0]">
                      ₹{it.price} × {it.quantity || it.qty || 1}
                    </div>
                  </div>
                </div>
                <div className="font-black text-[#1A1A2E]">₹{it.total || it.price * (it.quantity || 1)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Address & Payment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 bg-[#FAF9FF] rounded-2xl border border-[#EDE9FE] space-y-1">
            <span className="font-bold text-[#5B21F5] block text-[10px] uppercase">
              📍 Delivery Address
            </span>
            <div className="font-bold text-[#1A1A2E]">{addr.name || "Customer"}</div>
            <p className="text-[#475569]">
              {addr.house}, {addr.street}, {addr.area}
            </p>
            <p className="text-[#7C6FA0]">
              {addr.city}, {addr.state || "Madhya Pradesh"} - {addr.pincode || "476001"}
            </p>
          </div>

          <div className="p-3.5 bg-[#FAF9FF] rounded-2xl border border-[#EDE9FE] space-y-1.5">
            <span className="font-bold text-[#5B21F5] block text-[10px] uppercase">
              💳 Payment & Totals
            </span>
            <div className="flex justify-between">
              <span className="text-[#7C6FA0]">Method:</span>
              <span className="font-bold uppercase text-[#1A1A2E]">{order.payment_method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7C6FA0]">Delivery Mode:</span>
              <span className="font-bold text-[#1A1A2E]">
                {order.delivery_option === "pickup"
                  ? "🏪 Self Pickup"
                  : order.delivery_option === "schedule"
                  ? "⏱️ Scheduled"
                  : "⚡ Instant"}
              </span>
            </div>
            {order.estimated_delivery && (
              <div className="flex justify-between">
                <span className="text-[#7C6FA0]">Timing:</span>
                <span className="font-bold text-[#5B21F5] text-[11px]">{order.estimated_delivery}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#7C6FA0]">Status:</span>
              <span className="font-bold uppercase text-[#16A34A]">{order.payment_status}</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-[#E4E0F5]">
              <span className="font-bold text-[#1A1A2E]">Total Paid:</span>
              <span className="font-black text-sm text-[#5B21F5]">₹{order.total}</span>
            </div>
          </div>
        </div>

        {/* Review or Complaint Section */}
        <div className="p-4 bg-[#FAF9FF] border border-[#EDE9FE] rounded-2xl space-y-3">
          <div className="text-xs font-bold text-[#1A1A2E] flex items-center gap-1.5">
            <span>⭐</span>
            <span>Rate & Review this Order</span>
          </div>
          {reviewSubmitted ? (
            <p className="text-xs font-bold text-[#16A34A]">
              ✓ Thank you for your review! It helps other neighborhood customers.
            </p>
          ) : (
            <form onSubmit={handleReviewSubmit} className="space-y-2">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    className="text-lg cursor-pointer"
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
                className="w-full text-xs px-3 py-2 bg-white border border-[#E4E0F5] rounded-xl outline-none"
              />
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#5B21F5] text-white text-xs font-bold rounded-xl hover:bg-[#4A17D4]"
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
