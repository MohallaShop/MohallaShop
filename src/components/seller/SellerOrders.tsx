import React, { useState, useEffect } from "react";
import type { SellerOrder } from "@/types/seller";
import { updateSellerOrderStatus } from "@/lib/sellerApi";

interface SellerOrdersProps {
  orders?: SellerOrder[];
  onRefresh?: () => void;
  shopId?: number;
}

export const SellerOrders: React.FC<SellerOrdersProps> = ({
  orders = [],
  onRefresh = () => {},
}) => {
  const safeOrders = Array.isArray(orders) ? orders : [];
  const [activeTab, setActiveTab] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<SellerOrder | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Live Auto-Refresh: Realtime SSE listener + interval polling fallback
  useEffect(() => {
    let es: EventSource | null = null;
    try {
      es = new EventSource("/api/events");
      es.addEventListener("new_order", () => onRefresh());
      es.addEventListener("order_update", () => onRefresh());
    } catch {}

    const interval = setInterval(() => {
      onRefresh();
    }, 4000);

    return () => {
      if (es) es.close();
      clearInterval(interval);
    };
  }, [onRefresh]);

  const handleStatusChange = async (orderId: number, nextStatus: string) => {
    setUpdatingId(orderId);
    try {
      await updateSellerOrderStatus(orderId, nextStatus);
      onRefresh();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, order_status: nextStatus });
      }
    } catch (err) {
      console.warn("Order status update failed:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const isNewStatus = (s: string) =>
    s === "placed" || s === "pending" || s === "pending_seller_confirmation" || s === "new";
  const isAcceptedStatus = (s: string) =>
    s === "accepted" || s === "seller_accepted";
  const isPreparingStatus = (s: string) =>
    s === "preparing";
  const isReadyStatus = (s: string) =>
    s === "ready" || s === "ready_for_pickup";
  const isDeliveredStatus = (s: string) =>
    s === "delivered" || s === "completed";
  const isCancelledStatus = (s: string) =>
    s === "cancelled" || s === "seller_rejected" || s === "rejected";

  const filteredOrders = safeOrders.filter((o) => {
    const status = (o.order_status || "placed").toLowerCase();

    // Tab filter
    if (activeTab === "new" && !isNewStatus(status)) return false;
    if (activeTab === "accepted" && !isAcceptedStatus(status)) return false;
    if (activeTab === "preparing" && !isPreparingStatus(status)) return false;
    if (activeTab === "ready" && !isReadyStatus(status)) return false;
    if (activeTab === "delivered" && !isDeliveredStatus(status)) return false;
    if (activeTab === "cancelled" && !isCancelledStatus(status)) return false;

    // Payment filter
    if (paymentFilter !== "all") {
      const payStatus = (o.payment_status || "pending").toLowerCase();
      if (paymentFilter === "paid" && payStatus !== "paid" && payStatus !== "completed") return false;
      if (paymentFilter === "pending" && (payStatus === "paid" || payStatus === "completed")) return false;
    }

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchNum = (o.order_number || String(o.id)).toLowerCase().includes(q);
      const matchCustomer = (o.customer_name || "Customer").toLowerCase().includes(q);
      const matchShop = (o.shop_name || "").toLowerCase().includes(q);
      if (!matchNum && !matchCustomer && !matchShop) return false;
    }

    return true;
  });

  const countNew = safeOrders.filter((o) => isNewStatus((o.order_status || "").toLowerCase())).length;
  const countAccepted = safeOrders.filter((o) => isAcceptedStatus((o.order_status || "").toLowerCase())).length;
  const countPreparing = safeOrders.filter((o) => isPreparingStatus((o.order_status || "").toLowerCase())).length;
  const countReady = safeOrders.filter((o) => isReadyStatus((o.order_status || "").toLowerCase())).length;
  const countDelivered = safeOrders.filter((o) => isDeliveredStatus((o.order_status || "").toLowerCase())).length;
  const countCancelled = safeOrders.filter((o) => isCancelledStatus((o.order_status || "").toLowerCase())).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
            Orders & Prep Management ({safeOrders.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Accept incoming customer orders, prepare bags, and hand over or mark delivered.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#475569] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <span>🔄</span> Refresh Orders
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: "all", label: "All Orders", count: safeOrders.length },
          { id: "new", label: "New", count: countNew, highlight: true },
          { id: "accepted", label: "Accepted", count: countAccepted },
          { id: "preparing", label: "Preparing", count: countPreparing },
          { id: "ready", label: "Ready", count: countReady },
          { id: "delivered", label: "Delivered", count: countDelivered },
          { id: "cancelled", label: "Cancelled", count: countCancelled },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#5B21F5] text-white shadow-xs font-bold"
                : "bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === tab.id
                  ? "bg-white/20 text-white"
                  : tab.highlight && tab.count > 0
                  ? "bg-red-500 text-white"
                  : "bg-[#F1F5F9] text-[#64748B]"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search & Payment Filter */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div className="relative flex-1 w-full">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] text-xs">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID or customer name..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
          />
        </div>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="w-full sm:w-auto px-3 py-1.5 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
        >
          <option value="all">All Payment Statuses</option>
          <option value="paid">Paid (Online / Prepaid)</option>
          <option value="pending">Pending (COD / Due)</option>
        </select>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#E2E8F0] shadow-xs">
          <div className="text-3xl mb-2">🛍️</div>
          <h3 className="font-bold text-sm text-[#1E1B4B]">No orders in this view</h3>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto mt-1">
            Incoming customer orders from MohallaShop will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const status = (order.order_status || "placed").toLowerCase();
            const isUpdating = updatingId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs hover:border-[#5B21F5]/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Order Meta */}
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-lg shrink-0">
                    🛍️
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#1E1B4B] font-mono">
                        {order.order_number || `MM-${order.id}`}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          status === "placed" || status === "pending"
                            ? "bg-red-50 text-red-600"
                            : status === "accepted"
                            ? "bg-blue-50 text-blue-700"
                            : status === "preparing"
                            ? "bg-amber-50 text-amber-700"
                            : status === "ready"
                            ? "bg-purple-50 text-purple-700"
                            : status === "delivered" || status === "completed"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {status.toUpperCase()}
                      </span>
                    </div>

                    <div className="text-xs text-[#64748B] mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                      <span>Customer: <strong className="text-[#1E1B4B]">{order.customer_name || `Customer #${order.user_id}`}</strong></span>
                      <span>·</span>
                      <span>Payment: <strong className="text-[#1E1B4B]">{order.payment_method?.toUpperCase()} ({order.payment_status || "Pending"})</strong></span>
                      <span>·</span>
                      <span>{order.created_at || "Recent"}</span>
                    </div>
                  </div>
                </div>

                {/* Amount & Actions */}
                <div className="flex items-center justify-between md:justify-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-[#F1F5F9]">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] text-[#64748B]">Total Amount</span>
                    <div className="text-base font-black text-[#5B21F5]">₹{order.total}</div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Action 1: View Details */}
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EDE9FE] text-[#5B21F5] font-bold text-xs border border-[#E2E8F0] transition-colors cursor-pointer"
                    >
                      Details
                    </button>

                    {/* Step-by-step Seller Prep Flow */}
                    {isNewStatus(status) && (
                      <>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(order.id, "seller_accepted")}
                          className="px-3 py-1.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                          ACCEPT ORDER
                        </button>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(order.id, "seller_rejected")}
                          className="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                          REJECT ORDER
                        </button>
                      </>
                    )}

                    {isAcceptedStatus(status) && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(order.id, "preparing")}
                        className="px-3.5 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        PREPARING
                      </button>
                    )}

                    {isPreparingStatus(status) && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(order.id, "ready_for_pickup")}
                        className="px-3.5 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        READY FOR PICKUP
                      </button>
                    )}

                    {isReadyStatus(status) && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(order.id, "out_for_delivery")}
                        className="px-3.5 py-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        OUT FOR DELIVERY
                      </button>
                    )}

                    {status === "out_for_delivery" && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(order.id, "delivered")}
                        className="px-3.5 py-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        DELIVERED ✓
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-[#E2E8F0] p-6 space-y-4 max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] shrink-0">
              <div>
                <h3 className="font-bold text-base text-[#1E1B4B] font-mono">
                  {selectedOrder.order_number || `MM-${selectedOrder.id}`}
                </h3>
                <div className="text-[11px] text-[#64748B]">Placed on {selectedOrder.created_at || "Recent"}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-[#64748B] flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 flex-1 pr-1 text-xs">
              {/* Customer Info Card */}
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <div className="font-bold text-[#1E1B4B] text-sm">
                  {selectedOrder.customer_name || `Customer #${selectedOrder.user_id}`}
                </div>
                <div className="text-[#64748B]">
                  Payment Method: <span className="font-bold text-[#1E1B4B]">{selectedOrder.payment_method?.toUpperCase()}</span>
                </div>
                <div className="text-[#64748B]">
                  Payment Status: <span className="font-bold text-[#5B21F5]">{selectedOrder.payment_status || "Pending"}</span>
                </div>
                {selectedOrder.delivery_address_snapshot && (
                  <div className="text-[#64748B] pt-1 border-t border-[#E2E8F0] mt-1">
                    📍 Delivery Address:{" "}
                    {typeof selectedOrder.delivery_address_snapshot === "string" && selectedOrder.delivery_address_snapshot.startsWith("{")
                      ? (() => {
                          try {
                            const parsed = JSON.parse(selectedOrder.delivery_address_snapshot);
                            return [parsed.house, parsed.street, parsed.area, parsed.city, parsed.pincode].filter(Boolean).join(", ");
                          } catch {
                            return selectedOrder.delivery_address_snapshot;
                          }
                        })()
                      : String(selectedOrder.delivery_address_snapshot)}
                  </div>
                )}
              </div>

              {/* Order Items */}
              {Array.isArray((selectedOrder as any).items) && (selectedOrder as any).items.length > 0 && (
                <div className="p-3.5 rounded-2xl border border-[#E2E8F0] space-y-2">
                  <div className="font-bold text-[#1E1B4B]">Items Ordered ({((selectedOrder as any).items).length})</div>
                  <div className="space-y-1.5 divide-y divide-[#F1F5F9]">
                    {((selectedOrder as any).items).map((item: any, idx: number) => (
                      <div key={idx} className="pt-1.5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#1E1B4B]">{item.product_name || item.name}</span>
                          <span className="text-[#64748B]">× {item.quantity || item.qty}</span>
                        </div>
                        <span className="font-bold text-[#5B21F5]">₹{item.total || (item.price * (item.quantity || item.qty))}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Order Timeline */}
              <div className="p-3.5 rounded-2xl border border-[#E2E8F0] space-y-2">
                <div className="font-bold text-[#1E1B4B]">Fulfillment Timeline</div>
                <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>Current Status:</span>
                  <span className="font-bold text-[#5B21F5] uppercase">{selectedOrder.order_status}</span>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
                <div className="flex justify-between text-[#64748B]">
                  <span>Items Subtotal:</span>
                  <span className="font-bold text-[#1E1B4B]">₹{selectedOrder.items_total || selectedOrder.total}</span>
                </div>
                {selectedOrder.delivery_fee > 0 && (
                  <div className="flex justify-between text-[#64748B]">
                    <span>Delivery Fee:</span>
                    <span className="font-bold text-[#1E1B4B]">₹{selectedOrder.delivery_fee}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-[#1E1B4B] pt-2 border-t border-[#E2E8F0]">
                  <span>Total Amount:</span>
                  <span className="text-[#5B21F5]">₹{selectedOrder.total}</span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#1E1B4B] hover:bg-[#E2E8F0] cursor-pointer"
              >
                Close
              </button>

              <div className="flex items-center gap-1.5">
                {isNewStatus(selectedOrder.order_status) && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(selectedOrder.id, "seller_accepted")}
                      className="px-4 py-2 rounded-xl bg-[#5B21F5] text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      ACCEPT ORDER
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(selectedOrder.id, "seller_rejected")}
                      className="px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold cursor-pointer"
                    >
                      REJECT ORDER
                    </button>
                  </>
                )}
                {isAcceptedStatus(selectedOrder.order_status) && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, "preparing")}
                    className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    PREPARING
                  </button>
                )}
                {isPreparingStatus(selectedOrder.order_status) && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, "ready_for_pickup")}
                    className="px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    READY FOR PICKUP
                  </button>
                )}
                {isReadyStatus(selectedOrder.order_status) && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, "out_for_delivery")}
                    className="px-4 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    OUT FOR DELIVERY
                  </button>
                )}
                {selectedOrder.order_status === "out_for_delivery" && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, "delivered")}
                    className="px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    DELIVERED ✓
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
