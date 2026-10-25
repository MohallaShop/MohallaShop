import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable, Column } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { AdminOrder } from "../types/admin";

const ORDER_STEPS = ["placed", "accepted", "preparing", "ready", "dispatched", "delivered"];

export interface OrdersPageProps {
  initialStatus?: string;
  initialOrderId?: number;
  initialView?: string;
  initialTab?: string;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({
  initialStatus,
  initialOrderId,
}) => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 15;

  // Selected Order for Detail Drawer
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [orderDetail, setOrderDetail] = useState<{
    order: AdminOrder;
    items: any[];
    payments: any[];
    delivery?: any;
    customerAddress: any;
    auditLogs: any[];
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  // Status Action Confirmation Modal
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionType: string;
    orderId?: number;
    requireReason: boolean;
    isDangerous: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    actionType: "cancelled",
    requireReason: true,
    isDangerous: false,
  });

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getOrders({
        search,
        status: statusFilter,
        payment_status: paymentFilter,
        page,
        limit,
      });
      if (res) {
        setOrders(res.orders || []);
        setTotal(res.total || 0);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [search, statusFilter, paymentFilter, page]);

  const openOrderDetail = async (id: number) => {
    setSelectedOrderId(id);
    setDrawerOpen(true);
    setDetailLoading(true);
    try {
      const data = await adminApi.getOrder(id);
      setOrderDetail(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load order details");
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId) {
      openOrderDetail(initialOrderId);
    }
  }, [initialOrderId]);

  const promptStatusChange = (orderId: number, status: string) => {
    const isDangerous = ["cancelled", "refunded"].includes(status);
    const requireReason = ["cancelled", "refunded"].includes(status);
    let title = `Update Order #${orderId} Status`;
    let message = `Are you sure you want to transition this order to '${status}'?`;

    if (status === "cancelled") {
      title = `Cancel Order #${orderId}`;
      message = "This will immediately halt order fulfillment. A clear operational reason is required.";
    } else if (status === "refunded") {
      title = `Issue Refund for Order #${orderId}`;
      message = "This will mark the order as refunded and update accounting and payment records. Reason required.";
    } else if (status === "delivered") {
      title = `Mark Order #${orderId} Delivered`;
      message = "Confirm that the customer has received all ordered items successfully.";
    }

    setConfirmDialog({
      isOpen: true,
      title,
      message,
      actionType: status,
      orderId,
      requireReason,
      isDangerous,
    });
  };

  const handleConfirmStatus = async (reason?: string) => {
    if (!confirmDialog.orderId) return;
    try {
      const res = await adminApi.updateOrderStatus(confirmDialog.orderId, confirmDialog.actionType, reason);
      toast.success(res.message || "Order updated");
      setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
      if (selectedOrderId === confirmDialog.orderId) {
        openOrderDetail(confirmDialog.orderId);
      }
      fetchOrders();
    } catch (err: any) {
      toast.error(err.message || "Action failed");
    }
  };

  const currentOrder = orderDetail?.order;
  const currentStatusIndex = currentOrder ? ORDER_STEPS.indexOf(currentOrder.order_status) : -1;
  const isTerminated = currentOrder && ["cancelled", "refunded"].includes(currentOrder.order_status);

  const columns: Column<AdminOrder>[] = [
    {
      key: "order_number",
      header: "Order Number",
      render: (o) => (
        <div>
          <span className="font-mono font-bold text-slate-900 dark:text-white">{o.order_number}</span>
          <div className="text-[11px] text-slate-400">
            {new Date(o.created_at).toLocaleDateString([], { month: "short", day: "numeric" })} ·{" "}
            {new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
      ),
    },
    {
      key: "shop_name",
      header: "Store",
      render: (o) => <span className="font-medium text-slate-900 dark:text-white">{o.shop_name}</span>,
    },
    {
      key: "items_count",
      header: "Items",
      render: (o) => <span className="text-slate-600 dark:text-slate-300 font-medium">{o.items_count ?? 1} items</span>,
    },
    {
      key: "total",
      header: "Total",
      render: (o) => <span className="font-bold text-slate-900 dark:text-white">₹{o.total}</span>,
    },
    {
      key: "payment",
      header: "Payment",
      render: (o) => (
        <div>
          <span className="font-medium uppercase text-slate-800 dark:text-slate-200">{o.payment_method}</span>
          <span className="ml-1 text-[10px] text-slate-400">({o.payment_status})</span>
        </div>
      ),
    },
    {
      key: "order_status",
      header: "Status",
      render: (o) => <StatusBadge status={o.order_status} size="sm" />,
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (o) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            openOrderDetail(o.id);
          }}
          className="px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer"
        >
          View Details
        </button>
      ),
    },
  ];

  const mobileCardRender = (o: AdminOrder) => (
    <div className="p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-mono font-bold text-slate-900 dark:text-white text-xs truncate">{o.order_number}</div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {o.shop_name} · {new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
        <StatusBadge status={o.order_status} size="sm" />
      </div>

      <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-100 dark:border-slate-800">
        <div className="text-slate-600 dark:text-slate-300">
          Total: <strong className="text-slate-900 dark:text-slate-100 font-bold">₹{o.total}</strong>
          <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
          <span className="uppercase text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{o.payment_method}</span>
        </div>
        <span className="text-[10px] text-slate-400">{o.items_count ?? 1} items</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="admin-heading">Orders & Fulfillment Control</h2>
        <p className="admin-desc mt-0.5">
          Live marketplace orders, fulfillment workflows, status overrides, and cancellation audits.
        </p>
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search by order # or store name..."
        filters={[
          {
            key: "status",
            label: "Order Status",
            value: statusFilter,
            onChange: (val) => {
              setStatusFilter(val);
              setPage(1);
            },
            options: [
              { label: "All Statuses", value: "all" },
              { label: "Placed", value: "placed" },
              { label: "Accepted", value: "accepted" },
              { label: "Preparing", value: "preparing" },
              { label: "Ready", value: "ready" },
              { label: "Dispatched", value: "dispatched" },
              { label: "Delivered", value: "delivered" },
              { label: "Cancelled", value: "cancelled" },
              { label: "Refunded", value: "refunded" },
            ],
          },
          {
            key: "payment",
            label: "Payment Status",
            value: paymentFilter,
            onChange: (val) => {
              setPaymentFilter(val);
              setPage(1);
            },
            options: [
              { label: "All Payments", value: "all" },
              { label: "Success / Paid", value: "success" },
              { label: "Pending", value: "pending" },
              { label: "Failed", value: "failed" },
              { label: "Refunded", value: "refunded" },
            ],
          },
        ]}
      />

      <DataTable
        columns={columns}
        data={orders}
        keyExtractor={(o) => o.id}
        loading={loading}
        currentPage={page}
        totalPages={Math.ceil(total / limit) || 1}
        totalItems={total}
        onPageChange={setPage}
        onRowClick={(o) => openOrderDetail(o.id)}
        mobileCardRender={mobileCardRender}
        emptyTitle="No orders found"
        emptyDescription="No customer orders match the applied search or filter parameters."
      />

      {/* Order Detail Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={orderDetail?.order?.order_number || "Order Inspection"}
        subtitle={`Placed at ${new Date(orderDetail?.order?.created_at || Date.now()).toLocaleString()}`}
        badge={<StatusBadge status={orderDetail?.order?.order_status || "placed"} />}
        widthClass="max-w-3xl lg:max-w-4xl"
        footer={
          <div className="flex items-center justify-between w-full">
            {/* Forward Status Action */}
            <div className="flex items-center gap-1.5">
              {currentOrder?.order_status === "placed" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "accepted")}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold transition-colors cursor-pointer"
                >
                  Accept Order
                </button>
              )}
              {currentOrder?.order_status === "accepted" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "preparing")}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded text-xs font-bold transition-colors cursor-pointer"
                >
                  Mark Preparing
                </button>
              )}
              {currentOrder?.order_status === "preparing" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "ready")}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-bold transition-colors cursor-pointer"
                >
                  Mark Ready
                </button>
              )}
              {currentOrder?.order_status === "ready" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "dispatched")}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs font-bold transition-colors cursor-pointer"
                >
                  Dispatch Order
                </button>
              )}
              {currentOrder?.order_status === "dispatched" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "delivered")}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold transition-colors cursor-pointer"
                >
                  Mark Delivered
                </button>
              )}
            </div>

            {/* Consequential Actions */}
            <div className="flex items-center gap-1.5">
              {orderDetail?.order?.order_status !== "cancelled" && orderDetail?.order?.order_status !== "delivered" && (
                <button
                  onClick={() => promptStatusChange(orderDetail!.order.id, "cancelled")}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 rounded border border-rose-200 dark:border-rose-800 cursor-pointer"
                >
                  Cancel Order
                </button>
              )}
              {orderDetail?.order?.order_status !== "refunded" && (
                <button
                  onClick={() => promptStatusChange(orderDetail!.order.id, "refunded")}
                  className="px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 rounded border border-amber-300 dark:border-amber-800 cursor-pointer"
                >
                  Issue Refund
                </button>
              )}
            </div>
          </div>
        }
      >
        {detailLoading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading order breakdown...</div>
        ) : orderDetail?.order ? (
          <div className="space-y-4 text-xs">
            {/* Visual Order Timeline */}
            <div className="bg-white dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] border-b border-slate-100 dark:border-slate-700 pb-2 mb-3">
                Fulfillment Timeline
              </h4>

              {isTerminated ? (
                <div className="p-3 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center justify-between">
                  <span className="font-bold text-rose-800 dark:text-rose-300 uppercase tracking-wider text-xs">
                    Order {currentOrder.order_status}
                  </span>
                  <span className="text-[11px] text-rose-600 dark:text-rose-400">
                    Updated: {new Date(currentOrder.updated_at || currentOrder.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between relative px-2">
                  {ORDER_STEPS.map((step, idx) => {
                    const isPassed = idx <= currentStatusIndex;
                    const isCurrent = idx === currentStatusIndex;
                    return (
                      <div key={step} className="flex flex-col items-center z-10">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] transition-colors ${
                            isCurrent
                              ? "bg-emerald-600 text-white ring-4 ring-emerald-100 dark:ring-emerald-950"
                              : isPassed
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-100 dark:bg-slate-700 text-slate-400"
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <span
                          className={`mt-1.5 text-[9.5px] uppercase font-semibold capitalize text-center ${
                            isCurrent
                              ? "text-emerald-700 dark:text-emerald-400 font-bold"
                              : isPassed
                              ? "text-slate-700 dark:text-slate-300"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          {step.replace(/_/g, " ")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Delivery Dispatch Info if available */}
            {orderDetail.delivery && (
              <div className="bg-white dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] border-b border-slate-100 dark:border-slate-700 pb-2">
                  Delivery Fleet Dispatch
                </h4>
                <div className="grid grid-cols-2 gap-2 text-slate-700 dark:text-slate-300">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Assigned Rider</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {orderDetail.delivery.rider_name || "Unassigned"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Rider Contact</span>
                    <span className="font-mono text-slate-900 dark:text-white">
                      {orderDetail.delivery.rider_phone || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Dispatch Status</span>
                    <StatusBadge status={orderDetail.delivery.status || "pending"} size="sm" />
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Estimated Delivery</span>
                    <span className="text-slate-900 dark:text-white">15-25 minutes</span>
                  </div>
                </div>
              </div>
            )}

            {/* Store & Pricing summary */}
            <div className="bg-white dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] border-b border-slate-100 dark:border-slate-700 pb-2">
                Order Financial Breakdown
              </h4>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Fulfillment Store:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{orderDetail.order.shop_name}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Payment Method:</span>
                <span className="font-semibold uppercase text-slate-900 dark:text-white">
                  {orderDetail.order.payment_method} ({orderDetail.order.payment_status})
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Items Subtotal:</span>
                <span className="text-slate-900 dark:text-white font-medium">₹{orderDetail.order.items_total}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Platform Governance Fee:</span>
                <span className="text-slate-900 dark:text-white font-medium">₹{orderDetail.order.platform_fee || 5}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Packaging & Handling:</span>
                <span className="text-slate-900 dark:text-white font-medium">₹{orderDetail.order.packaging_fee || 0}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Discount / Promo:</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">-₹{orderDetail.order.discount || 0}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-700 font-bold text-sm text-slate-900 dark:text-white">
                <span>Total Amount Charged:</span>
                <span>₹{orderDetail.order.total}</span>
              </div>
            </div>

            {/* Line Items */}
            {orderDetail.items && orderDetail.items.length > 0 && (
              <div className="bg-white dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] border-b border-slate-100 dark:border-slate-700 pb-2 mb-2">
                  Line Items ({orderDetail.items.length})
                </h4>
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {orderDetail.items.map((it) => (
                    <div key={it.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">{it.product_name}</div>
                        <div className="text-slate-400 text-[11px]">
                          Quantity: {it.quantity} × ₹{it.price}
                        </div>
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white">₹{it.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Customer Details & Address Snapshot */}
            {orderDetail.customerAddress && (
              <div className="bg-white dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] border-b border-slate-100 dark:border-slate-700 pb-2 mb-2">
                  Customer & Delivery Location Snapshot
                </h4>
                <div className="text-slate-700 dark:text-slate-300 leading-relaxed space-y-1">
                  <div>
                    <strong>Receiver:</strong> {orderDetail.customerAddress.name || orderDetail.customerAddress.receiver_name}
                  </div>
                  <div>
                    <strong>Contact Phone:</strong> {orderDetail.customerAddress.phone || orderDetail.customerAddress.receiver_phone}
                  </div>
                  <div>
                    <strong>Address:</strong> {orderDetail.customerAddress.house}, {orderDetail.customerAddress.street}, {orderDetail.customerAddress.area}
                  </div>
                  <div>
                    <strong>City:</strong> {orderDetail.customerAddress.city}, {orderDetail.customerAddress.state} - {orderDetail.customerAddress.pincode}
                  </div>
                  {orderDetail.customerAddress.landmark && (
                    <div>
                      <strong>Landmark:</strong> {orderDetail.customerAddress.landmark}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Audit Logs for this order */}
            {orderDetail.auditLogs && orderDetail.auditLogs.length > 0 && (
              <div className="bg-white dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] border-b border-slate-100 dark:border-slate-700 pb-2">
                  Admin Action History
                </h4>
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {orderDetail.auditLogs.map((log) => (
                    <div key={log.id} className="py-2 text-[11px]">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{log.admin_name} — {log.action}</div>
                      {log.reason && <div className="text-slate-500 italic">&ldquo;{log.reason}&rdquo;</div>}
                      <div className="text-slate-400 mt-0.5">{new Date(log.created_at).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Drawer>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        isDangerous={confirmDialog.isDangerous}
        requireReason={confirmDialog.requireReason}
        onConfirm={handleConfirmStatus}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
