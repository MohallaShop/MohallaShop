import React, { useState } from "react";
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

  const filteredOrders = safeOrders.filter((o) => {
    const status = (o.order_status || "placed").toLowerCase();

    // Tab filter
    if (activeTab === "new" && status !== "placed" && status !== "pending") return false;
    if (activeTab === "accepted" && status !== "accepted") return false;
    if (activeTab === "preparing" && status !== "preparing") return false;
    if (activeTab === "ready" && status !== "ready") return false;
    if (activeTab === "delivered" && status !== "delivered" && status !== "completed") return false;
    if (activeTab === "cancelled" && status !== "cancelled") return false;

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

  const countNew = safeOrders.filter((o) => (o.order_status || "placed") === "placed" || o.order_status === "pending").length;
  const countAccepted = safeOrders.filter((o) => o.order_status === "accepted").length;
  const countPreparing = safeOrders.filter((o) => o.order_status === "preparing").length;
  const countReady = safeOrders.filter((o) => o.order_status === "ready").length;
  const countDelivered = safeOrders.filter((o) => o.order_status === "delivered" || o.order_status === "completed").length;
  const countCancelled = safeOrders.filter((o) => o.order_status === "cancelled").length;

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
                    {(status === "placed" || status === "pending") && (
                      <>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(order.id, "accepted")}
                          className="px-3.5 py-1.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(order.id, "cancelled")}
                          className="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}

                    {status === "accepted" && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(order.id, "preparing")}
                        className="px-3.5 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Start Preparing
                      </button>
                    )}

                    {status === "preparing" && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(order.id, "ready")}
                        className="px-3.5 py-1.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Mark Ready
                      </button>
                    )}

                    {status === "ready" && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(order.id, "delivered")}
                        className="px-3.5 py-1.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Mark Delivered ✓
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
                    📍 Delivery Address: {selectedOrder.delivery_address_snapshot}
                  </div>
                )}
              </div>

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
                {selectedOrder.order_status === "placed" && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, "accepted")}
                    className="px-4 py-2 rounded-xl bg-[#5B21F5] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Accept Order
                  </button>
                )}
                {selectedOrder.order_status === "accepted" && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, "preparing")}
                    className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Start Preparing
                  </button>
                )}
                {selectedOrder.order_status === "preparing" && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, "ready")}
                    className="px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Mark Ready
                  </button>
                )}
                {selectedOrder.order_status === "ready" && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(selectedOrder.id, "delivered")}
                    className="px-4 py-2 rounded-xl bg-[#5B21F5] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Mark Delivered ✓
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
