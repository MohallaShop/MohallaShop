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
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="w-16 h-16 border-4 border-[#5B21F5] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h2 className="text-base font-bold text-[#1A1A2E]">Loading Order Confirmation...</h2>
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
          {error || "We couldn't locate this order record. Please check your order history."}
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onViewOrders}
            className="px-4 py-2 bg-[#5B21F5] text-white text-xs font-bold rounded-xl"
          >
            My Orders
          </button>
          <button
            onClick={onBackHome}
            className="px-4 py-2 bg-[#F0EEFF] text-[#5B21F5] text-xs font-bold rounded-xl"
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
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in pb-28 space-y-6">
      {/* 1. Header Confirmation Banner */}
      <div className="bg-white rounded-3xl border border-[#E4E0F5] p-6 text-center shadow-sm relative overflow-hidden">
        <div className="w-20 h-20 bg-[#DCFCE7] text-[#16A34A] rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#16A34A]/20">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} className="w-10 h-10">
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <span className="text-xs font-bold uppercase tracking-widest text-[#16A34A] bg-[#DCFCE7] px-3 py-1 rounded-full">
          ✓ Order Placed Successfully
        </span>

        <h1 className="text-2xl sm:text-3xl font-black text-[#1A1A2E] font-display mt-3">
          Thank you for your order!
        </h1>
        <p className="text-xs sm:text-sm text-[#7C6FA0] mt-1">
          Your neighborhood store has received your order and started packing.
        </p>

        {/* Order Quick Metadata */}
        <div className="mt-6 pt-5 border-t border-[#F0EEFF] grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
          <div className="p-3 bg-[#FAF9FF] rounded-2xl">
            <div className="text-[10px] uppercase font-bold text-[#7C6FA0]">Order ID</div>
            <div className="text-xs sm:text-sm font-black text-[#5B21F5] truncate mt-0.5">
              {orderNumber}
            </div>
          </div>
          <div className="p-3 bg-[#FAF9FF] rounded-2xl">
            <div className="text-[10px] uppercase font-bold text-[#7C6FA0]">Order Time</div>
            <div className="text-xs font-bold text-[#1A1A2E] truncate mt-0.5">
              {orderDate}
            </div>
          </div>
          <div className="p-3 bg-[#FAF9FF] rounded-2xl">
            <div className="text-[10px] uppercase font-bold text-[#7C6FA0]">Est. Delivery</div>
            <div className="text-xs font-black text-[#16A34A] truncate mt-0.5">
              ⚡ {order.estimated_delivery || "10–15 mins"}
            </div>
          </div>
          <div className="p-3 bg-[#FAF9FF] rounded-2xl">
            <div className="text-[10px] uppercase font-bold text-[#7C6FA0]">Order Status</div>
            <div className="text-xs font-black uppercase text-[#5B21F5] truncate mt-0.5">
              {order.order_status}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <button
            type="button"
            onClick={() => onTrackOrder(order.id)}
            className="flex-1 min-w-[150px] bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold py-3 px-4 rounded-xl shadow-md text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <span>🗺️</span>
            <span>Track Order Live</span>
          </button>
          <button
            type="button"
            onClick={() => onViewOrderDetails(order.id)}
            className="flex-1 min-w-[150px] bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#5B21F5] font-bold py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <span>📋</span>
            <span>View Order Details</span>
          </button>
          <button
            type="button"
            onClick={() => setShowReceiptModal(true)}
            className="flex-1 min-w-[140px] bg-[#FAF9FF] border border-[#E4E0F5] hover:bg-[#F0EEFF] text-[#5B21F5] font-bold py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs"
          >
            <span>🧾</span>
            <span>Thermal Receipt</span>
          </button>
          <button
            type="button"
            onClick={() => setShowInvoiceModal(true)}
            className="flex-1 min-w-[140px] bg-white border border-[#E4E0F5] hover:bg-[#FAF9FF] text-[#1A1A2E] font-bold py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs"
          >
            <span>🖨️</span>
            <span>Print Invoice</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="w-full sm:w-auto bg-[#F8F6FF] hover:bg-[#F0EEFF] text-[#524B66] font-bold py-3 px-5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <span>🏪</span>
            <span>Continue Shopping</span>
          </button>
        </div>
      </div>

      {/* 2. Order Tracking Timeline */}
      <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs">
        <h2 className="text-xs font-bold text-[#7C6FA0] uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <span>📦</span>
          <span>Live Order Tracking Progress</span>
        </h2>
        <div className="relative">
          <div className="overflow-x-auto pb-2">
            <div className="flex items-center min-w-[600px] justify-between relative">
              {timelineSteps.map((step, idx) => (
                <div key={step.key} className="flex flex-col items-center flex-1 relative text-center">
                  {/* Step Connector line */}
                  {idx < timelineSteps.length - 1 && (
                    <div
                      className={`absolute top-3 left-1/2 w-full h-1 -z-0 transition-colors ${
                        timelineSteps[idx + 1].done ? "bg-[#16A34A]" : "bg-[#E4E0F5]"
                      }`}
                    />
                  )}
                  {/* Step Circle */}
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold z-10 transition-all ${
                      step.done
                        ? "bg-[#16A34A] text-white shadow-xs"
                        : "bg-white border-2 border-[#CBD5E1] text-[#94A3B8]"
                    }`}
                  >
                    {step.done ? "✓" : idx + 1}
                  </div>
                  <span
                    className={`text-[10px] mt-1.5 font-bold max-w-[80px] leading-tight ${
                      step.done ? "text-[#1A1A2E]" : "text-[#94A3B8]"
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
      <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#F0EEFF] overflow-hidden flex items-center justify-center text-xl flex-shrink-0 border border-[#E4E0F5]">
            {order.shop_image ? (
              <img
                src={order.shop_image}
                alt={order.shop_name}
                className="w-full h-full object-cover"
              />
            ) : (
              "🏪"
            )}
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#5B21F5] uppercase tracking-wider">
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
            <span>Call Shop</span>
          </a>
        )}
      </div>

      {/* 4. Ordered Items Breakdown */}
      <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-3">
        <h2 className="text-xs font-bold text-[#7C6FA0] uppercase tracking-wider">
          Ordered Products ({items.length})
        </h2>
        <div className="divide-y divide-[#F0EEFF]">
          {items.map((item, idx) => {
            const qty = item.quantity || item.qty || 1;
            return (
              <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#F0EEFF] overflow-hidden flex items-center justify-center text-lg flex-shrink-0 border border-[#E4E0F5]">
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
                    <div className="text-xs text-[#7C6FA0]">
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

      {/* 5. Delivery Address Snapshot & Payment Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Address Snapshot */}
        <div className="bg-white rounded-2xl border border-[#E4E0F5] p-4 shadow-xs text-xs space-y-1">
          <div className="text-[10px] font-bold text-[#5B21F5] uppercase tracking-wider flex items-center gap-1">
            <span>📍</span>
            <span>Saved Order Delivery Address</span>
          </div>
          <div className="font-bold text-sm text-[#1A1A2E] mt-1">
            {addr.name || "Customer"}
          </div>
          <p className="text-[#475569] leading-relaxed">
            {addr.house}, {addr.street}, {addr.area}
          </p>
          <p className="text-[#7C6FA0]">
            {addr.city}, {addr.state || "Madhya Pradesh"} - {addr.pincode || "476001"}
          </p>
          {addr.phone && <p className="text-[#7C6FA0] pt-1">📞 {addr.phone}</p>}
        </div>

        {/* Payment Record */}
        <div className="bg-white rounded-2xl border border-[#E4E0F5] p-4 shadow-xs text-xs space-y-2">
          <div className="text-[10px] font-bold text-[#5B21F5] uppercase tracking-wider flex items-center gap-1">
            <span>💳</span>
            <span>Payment Summary</span>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-[#7C6FA0]">Payment Method:</span>
            <span className="font-bold text-[#1A1A2E] uppercase">
              {order.payment_method === "cod" ? "Cash on Delivery" : order.payment_method}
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
              {order.payment_method === "cod" ? "Cash on Delivery" : order.payment_status.toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-[#F0EEFF]">
            <span className="font-bold text-[#1A1A2E]">Final Amount:</span>
            <span className="text-base font-black text-[#5B21F5]">₹{order.total}</span>
          </div>
        </div>
      </div>

      {/* 6. Final Bill Breakdown */}
      <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-2 text-xs sm:text-sm">
        <h2 className="text-xs font-bold text-[#7C6FA0] uppercase tracking-wider mb-2">
          Price Breakdown
        </h2>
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
          <span>Packaging Fee</span>
          <span className="font-semibold text-[#1A1A2E]">₹{order.packaging_fee}</span>
        </div>
        <div className="flex justify-between text-[#7C6FA0]">
          <span>Platform Fee</span>
          <span className="font-semibold text-[#1A1A2E]">₹{order.platform_fee}</span>
        </div>
        <div className="h-px bg-[#E4E0F5] my-2" />
        <div className="flex justify-between items-center text-base sm:text-lg font-black text-[#1A1A2E] font-display">
          <span>Final Total</span>
          <span className="text-[#5B21F5]">₹{order.total}</span>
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
