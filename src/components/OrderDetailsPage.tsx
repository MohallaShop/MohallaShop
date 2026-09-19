import { useState, useEffect } from "react";
import type { OrderRecord, Address } from "@/types";
import { apiFetchOrderDetails, apiCancelOrder } from "@/lib/api";
import OrderInvoiceGenerator from "./OrderInvoiceGenerator";

type OrderDetailsPageProps = {
  orderId: number | string;
  onBack: () => void;
  onTrackOrder: (orderId: number | string) => void;
  onBackHome: () => void;
  onViewOrders: () => void;
};

export default function OrderDetailsPage({
  orderId,
  onBack,
  onTrackOrder,
  onBackHome,
  onViewOrders,
}: OrderDetailsPageProps) {
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  // Cancellation state
  const [cancelling, setCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState("Changed mind / Ordered by mistake");
  const [showCancelPrompt, setShowCancelPrompt] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState(false);

  // Review state
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const loadOrder = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetchOrderDetails(orderId);
      setOrder(data);
    } catch (err: any) {
      console.error("Failed to load order details:", err);
      setError(err.message || "Order details could not be found.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const handleCancelOrder = async () => {
    if (!order) return;
    setCancelling(true);
    setCancelError("");
    try {
      await apiCancelOrder(order.id, cancelReason);
      setCancelSuccess(true);
      setShowCancelPrompt(false);
      // Reload updated status from database
      await loadOrder();
    } catch (err: any) {
      setCancelError(err.message || "Could not cancel order.");
    } finally {
      setCancelling(false);
    }
  };

  const handlePrintInvoice = () => {
    setShowInvoiceModal(true);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="w-14 h-14 border-4 border-[#5B21F5] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h2 className="text-base font-bold text-[#1A1A2E]">Loading Order Details...</h2>
        <p className="text-xs text-[#7C6FA0] mt-1">Retrieving official invoice & delivery status</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
          ⚠️
        </div>
        <h2 className="text-xl font-bold text-[#1A1A2E] mb-2">Order Not Found</h2>
        <p className="text-xs text-[#7C6FA0] mb-6">
          {error || "We could not find details for this order. It may have been removed or entered incorrectly."}
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onViewOrders}
            className="px-5 py-2.5 bg-[#5B21F5] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer hover:bg-[#4A17D4]"
          >
            My Orders History
          </button>
          <button
            onClick={onBackHome}
            className="px-5 py-2.5 bg-[#F0EEFF] text-[#5B21F5] text-xs font-bold rounded-xl cursor-pointer hover:bg-[#E4E0F5]"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  const items = order.items || [];
  const addr: Partial<Address> = order.deliveryAddress || {};
  const isCancelled = order.order_status === "cancelled";
  const isCancellable = order.order_status === "placed" || order.order_status === "accepted";
  const orderNumber = order.order_number || `MM-2026-${order.id}`;
  const formattedDate = new Date(order.created_at).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const getStatusBadge = () => {
    switch (order.order_status) {
      case "placed":
        return { label: "ORDER PLACED", bg: "bg-blue-100 text-blue-700 border-blue-200", icon: "✓" };
      case "accepted":
        return { label: "ACCEPTED BY SHOP", bg: "bg-indigo-100 text-indigo-700 border-indigo-200", icon: "🏪" };
      case "preparing":
        return { label: "BEING PACKED", bg: "bg-amber-100 text-amber-800 border-amber-200", icon: "📦" };
      case "ready":
        return { label: "READY FOR PICKUP", bg: "bg-purple-100 text-purple-700 border-purple-200", icon: "🛍️" };
      case "out_for_delivery":
        return { label: "OUT FOR DELIVERY", bg: "bg-orange-100 text-orange-800 border-orange-200", icon: "🛵" };
      case "delivered":
        return { label: "DELIVERED", bg: "bg-emerald-100 text-emerald-800 border-emerald-200", icon: "🎉" };
      case "cancelled":
        return { label: "ORDER CANCELLED", bg: "bg-red-100 text-red-700 border-red-200", icon: "✕" };
      default:
        return { label: (order.order_status || "ACTIVE").toUpperCase(), bg: "bg-purple-100 text-purple-700 border-purple-200", icon: "📦" };
    }
  };

  const statusBadge = getStatusBadge();

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 animate-fade-in pb-28">
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E4E0F5] flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 -ml-2 rounded-xl hover:bg-[#F0EEFF] text-[#1A1A2E] transition-colors cursor-pointer"
            title="Go Back"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-5 h-5">
              <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-[#1A1A2E] font-display">
                Order Details
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${statusBadge.bg} flex items-center gap-1`}>
                <span>{statusBadge.icon}</span>
                <span>{statusBadge.label}</span>
              </span>
            </div>
            <p className="text-xs text-[#7C6FA0] mt-0.5">
              Official order receipt #{orderNumber} • Placed on {formattedDate}
            </p>
          </div>
        </div>

        {/* Action Buttons Header */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrintInvoice}
            className="px-3.5 py-2 bg-white border border-[#E4E0F5] hover:bg-[#FAF9FF] text-[#1A1A2E] font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>🖨️</span>
            <span>Print Invoice</span>
          </button>
          {!isCancelled && (
            <button
              type="button"
              onClick={() => onTrackOrder(order.id)}
              className="px-4 py-2 bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>🗺️</span>
              <span>Track Live</span>
            </button>
          )}
        </div>
      </div>

      {cancelSuccess && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center gap-3">
          <span className="text-xl">ℹ️</span>
          <div>This order has been cancelled successfully. No charges will be applied.</div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (Items & Merchant) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Fulfilling Merchant Details */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#F0EEFF] overflow-hidden flex items-center justify-center text-xl flex-shrink-0 border border-[#E4E0F5]">
                  {order.shop_image ? (
                    <img src={order.shop_image} alt={order.shop_name} className="w-full h-full object-cover" />
                  ) : (
                    "🏪"
                  )}
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#5B21F5] uppercase tracking-wider block">
                    Fulfilling Merchant
                  </span>
                  <h2 className="text-base font-bold text-[#1A1A2E]">{order.shop_name}</h2>
                  <p className="text-xs text-[#7C6FA0]">{order.shop_address || "Civil Lines, Morena"}</p>
                </div>
              </div>
              {order.shop_phone && (
                <a
                  href={`tel:${order.shop_phone}`}
                  className="text-xs font-bold text-[#5B21F5] bg-[#EDE9FE] hover:bg-[#DDD6FE] px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <span>📞</span>
                  <span>Call Store</span>
                </a>
              )}
            </div>
          </div>

          {/* Ordered Products */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-[#F0EEFF] pb-3">
              <h2 className="text-xs font-bold text-[#1A1A2E] uppercase tracking-wider">
                Ordered Products ({items.length} {items.length === 1 ? "Item" : "Items"})
              </h2>
              <span className="text-xs font-bold text-[#5B21F5]">
                Total: ₹{order.items_total}
              </span>
            </div>

            <div className="divide-y divide-[#F0EEFF]">
              {items.map((item, idx) => {
                const qty = item.quantity || item.qty || 1;
                return (
                  <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-[#F8F6FF] overflow-hidden flex items-center justify-center text-xl flex-shrink-0 border border-[#E4E0F5]">
                        {item.img ? (
                          <img src={item.img} alt={item.product_name} className="w-full h-full object-cover" />
                        ) : (
                          item.emoji || "🛍️"
                        )}
                      </div>
                      <div className="truncate">
                        <div className="font-bold text-[#1A1A2E] truncate">
                          {item.product_name || item.name}
                        </div>
                        <div className="text-xs text-[#7C6FA0] mt-0.5">
                          ₹{item.price} × {qty}
                        </div>
                      </div>
                    </div>
                    <div className="text-right font-black text-[#1A1A2E]">
                      ₹{item.price * qty}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cancellation Option (If active & eligible) */}
          {isCancellable && (
            <div className="bg-[#FFFBFB] rounded-2xl border border-red-200 p-4 shadow-xs flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="font-bold text-xs text-red-700">Need to cancel this order?</h3>
                <p className="text-[11px] text-[#7C6FA0] mt-0.5">
                  Order can be cancelled free of charge while in placed or accepted status.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCancelPrompt(true)}
                className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Cancel Order
              </button>
            </div>
          )}

          {/* Rating & Review Section */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-3">
            <h2 className="text-xs font-bold text-[#1A1A2E] uppercase tracking-wider">
              Rate Your Experience
            </h2>
            {reviewSubmitted ? (
              <div className="p-3.5 bg-green-50 border border-green-200 rounded-xl text-green-800 text-xs font-bold flex items-center gap-2">
                <span>✓</span>
                <span>Thank you for rating! Your feedback helps your neighborhood merchant improve.</span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setReviewSubmitted(true);
                }}
                className="space-y-3"
              >
                <div className="flex items-center gap-1.5 text-2xl cursor-pointer">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`transition-transform hover:scale-110 ${star <= rating ? "text-amber-400" : "text-gray-300"}`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#7C6FA0] ml-2">
                    {rating} of 5 Stars
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="Share a quick comment about items freshness or delivery speed..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Submit Review
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Column (Address, Delivery Option & Payment Summary) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Delivery Option Details */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-3">
            <h2 className="text-xs font-bold text-[#7C6FA0] uppercase tracking-wider">
              Delivery Preference
            </h2>
            <div className="p-3.5 bg-[#FAF9FF] border border-[#EDE9FE] rounded-xl text-xs space-y-1">
              <div className="font-bold text-[#5B21F5] flex items-center gap-2">
                <span>{order.delivery_status === "pickup" ? "🏪 Store Self Pickup" : "⚡ Doorstep Home Delivery"}</span>
              </div>
              <p className="text-[#1A1A2E] text-xs font-medium mt-1">
                {order.estimated_delivery || "Estimated delivery in 10–15 minutes"}
              </p>
            </div>
          </div>

          {/* Delivery Address Card */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-2">
            <h2 className="text-xs font-bold text-[#7C6FA0] uppercase tracking-wider flex items-center gap-1.5">
              <span>📍</span>
              <span>Delivery Address Snapshot</span>
            </h2>
            <div className="text-sm font-bold text-[#1A1A2E] pt-1">
              {addr.name || "Customer"}
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              {addr.house}, {addr.street}, {addr.area}
            </p>
            <p className="text-xs text-[#7C6FA0]">
              {addr.city}, {addr.state || "Madhya Pradesh"} - {addr.pincode || "476001"}
            </p>
            {addr.landmark && (
              <p className="text-[11px] text-[#5B21F5] font-medium">
                Landmark: {addr.landmark}
              </p>
            )}
            {addr.phone && (
              <p className="text-xs text-[#1A1A2E] pt-1">
                Contact: <span className="font-bold">{addr.phone}</span>
              </p>
            )}
          </div>

          {/* Payment & Invoice Summary */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-3.5">
            <h2 className="text-xs font-bold text-[#7C6FA0] uppercase tracking-wider">
              Payment & Bill Breakdown
            </h2>

            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#1A1A2E]">₹{order.items_total}</span>
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Delivery Partner Fee</span>
                {order.delivery_fee === 0 ? (
                  <span className="font-bold text-[#16A34A]">FREE</span>
                ) : (
                  <span className="font-semibold text-[#1A1A2E]">₹{order.delivery_fee}</span>
                )}
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Packaging & Safe Bag</span>
                <span className="font-semibold text-[#1A1A2E]">₹{order.packaging_fee}</span>
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Platform Support Fee</span>
                <span className="font-semibold text-[#1A1A2E]">₹{order.platform_fee}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-[#16A34A] font-semibold">
                  <span>Special Discount</span>
                  <span>-₹{order.discount}</span>
                </div>
              )}
              <div className="h-px bg-[#E4E0F5] my-2" />
              <div className="flex justify-between items-center text-base font-black text-[#1A1A2E] font-display">
                <span>Grand Total</span>
                <span className="text-[#5B21F5]">₹{order.total}</span>
              </div>
            </div>

            {/* Payment Mode info */}
            <div className="p-3 bg-[#FAF9FF] rounded-xl border border-[#EDE9FE] text-xs space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-[#7C6FA0]">Payment Method:</span>
                <span className="font-bold text-[#1A1A2E] uppercase">
                  {order.payment_method === "cod" ? "Cash on Delivery (COD)" : order.payment_method}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#7C6FA0]">Payment Status:</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                    order.payment_status === "paid"
                      ? "bg-[#DCFCE7] text-[#16A34A]"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {order.payment_status === "paid" ? "PAID ONLINE" : "COLLECT ON DELIVERY"}
                </span>
              </div>
            </div>

            {/* Support Helper */}
            <div className="pt-2 text-center">
              <p className="text-[11px] text-[#7C6FA0]">
                Need help with this order? Call MohallaCare at{" "}
                <a href="tel:+919876543210" className="text-[#5B21F5] font-bold underline">
                  +91 98765 43210
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Cancellation Prompt Modal */}
      {showCancelPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-[#E4E0F5] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E4E0F5] pb-3">
              <h3 className="text-base font-black text-[#1A1A2E]">Cancel Order #{orderNumber}</h3>
              <button
                onClick={() => setShowCancelPrompt(false)}
                className="w-7 h-7 rounded-full bg-[#F0EEFF] text-[#524B66] font-bold text-xs"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[#7C6FA0]">
              Are you sure you want to cancel this order? Please let us know the reason:
            </p>
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2.5 text-xs text-[#1A1A2E] outline-none"
            >
              <option value="Changed mind / Ordered by mistake">Changed mind / Ordered by mistake</option>
              <option value="Delivery time is too long">Delivery time is too long</option>
              <option value="Forgot to add more items to cart">Forgot to add more items to cart</option>
              <option value="Found better pricing elsewhere">Found better pricing elsewhere</option>
              <option value="Other reason">Other reason</option>
            </select>
            {cancelError && <div className="text-xs text-red-600 font-bold">{cancelError}</div>}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setShowCancelPrompt(false)}
                className="flex-1 py-2.5 bg-[#F0EEFF] hover:bg-[#E4E0F5] text-[#524B66] text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelOrder}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                {cancelling ? "Cancelling..." : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Tax Invoice Modal */}
      {showInvoiceModal && order && (
        <OrderInvoiceGenerator
          order={order}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
}
