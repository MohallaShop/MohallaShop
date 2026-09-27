import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable, Column } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { AdminOrder } from "../types/admin";

export const OrdersPage: React.FC = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 15;

  // Selected Order for Detail Drawer
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [orderDetail, setOrderDetail] = useState<{
    order: AdminOrder;
    items: any[];
    payments: any[];
    customerAddress: any;
    auditLogs: any[];
  } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  // Cancellation / Refund Confirmation Modal
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionType: "cancelled" | "refunded";
    orderId?: number;
    requireReason: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    actionType: "cancelled",
    requireReason: true,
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

  const promptStatusChange = (orderId: number, status: "cancelled" | "refunded") => {
    setConfirmDialog({
      isOpen: true,
      title: `${status === "cancelled" ? "Cancel Order" : "Issue Refund"} #${orderId}`,
      message: `Are you sure you want to mark this order as ${status}? A mandatory operational reason is required for the audit record.`,
      actionType: status,
      orderId,
      requireReason: true,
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

  const columns: Column<AdminOrder>[] = [
    {
      key: "order_number",
      header: "Order Number",
      render: (o) => (
        <div>
          <span className="font-mono font-bold text-slate-900">{o.order_number}</span>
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
      render: (o) => <span className="font-medium text-slate-900">{o.shop_name}</span>,
    },
    {
      key: "items_count",
      header: "Items",
      render: (o) => <span className="text-slate-600 font-medium">{o.items_count ?? 1} items</span>,
    },
    {
      key: "total",
      header: "Total",
      render: (o) => <span className="font-bold text-slate-900">₹{o.total}</span>,
    },
    {
      key: "payment",
      header: "Payment",
      render: (o) => (
        <div>
          <span className="font-medium uppercase text-slate-800">{o.payment_method}</span>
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
      header: "Actions",
      align: "right",
      render: (o) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            openOrderDetail(o.id);
          }}
          className="px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded border border-emerald-200 transition-colors cursor-pointer"
        >
          View Details
        </button>
      ),
    },
  ];

  const mobileCardRender = (o: AdminOrder) => (
    <div className="p-2 sm:p-2.5 space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-mono font-bold text-slate-900 dark:text-white text-[11.5px] leading-tight truncate">
            {o.order_number}
          </div>
          <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5 truncate leading-tight">
            {o.shop_name} · {o.customer_name || "Customer"}
          </div>
        </div>
        <StatusBadge status={o.order_status} size="sm" />
      </div>

      <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="text-slate-600 dark:text-slate-300">
          Total: <strong className="text-slate-900 dark:text-slate-100 font-bold">₹{o.total}</strong>
          <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
          <span className="uppercase text-[9px] text-slate-500 dark:text-slate-400 font-medium">{o.payment_method} ({o.payment_status})</span>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            openOrderDetail(o.id);
          }}
          className="text-[9.5px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
        >
          Inspect →
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">Order Monitoring</h2>
        <p className="admin-desc mt-0.5">
          Central stream of marketplace orders, payment audits, status histories, and customer issues.
        </p>
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by order number or store name..."
        totalCount={total}
        itemLabel="orders"
        hasActiveFilters={search !== "" || statusFilter !== "all" || paymentFilter !== "all"}
        onClearFilters={() => {
          setSearch("");
          setStatusFilter("all");
          setPaymentFilter("all");
          setPage(1);
        }}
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
              { label: "All Order Statuses", value: "all" },
              { label: "Placed", value: "placed" },
              { label: "Accepted", value: "accepted" },
              { label: "Preparing", value: "preparing" },
              { label: "Ready", value: "ready" },
              { label: "Dispatched", value: "dispatched" },
              { label: "Delivered", value: "delivered" },
              { label: "Cancelled", value: "cancelled" },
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
              { label: "Success", value: "success" },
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
        totalPages={Math.ceil(total / limit)}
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
        widthClass="max-w-xl"
        footer={
          <div className="flex items-center gap-2">
            {orderDetail?.order?.order_status !== "cancelled" && (
              <button
                onClick={() => promptStatusChange(orderDetail!.order.id, "cancelled")}
                className="px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded border border-rose-200"
              >
                Cancel Order
              </button>
            )}
            {orderDetail?.order?.order_status !== "refunded" && (
              <button
                onClick={() => promptStatusChange(orderDetail!.order.id, "refunded")}
                className="px-3.5 py-2 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 rounded border border-amber-300"
              >
                Issue Refund
              </button>
            )}
          </div>
        }
      >
        {detailLoading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading order breakdown...</div>
        ) : orderDetail?.order ? (
          <div className="space-y-4 text-xs">
            {/* Store & Pricing summary */}
            <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-100 pb-2">
                Order Financial Breakdown
              </h4>
              <div className="flex justify-between text-slate-600">
                <span>Fulfillment Store:</span>
                <span className="font-semibold text-slate-900">{orderDetail.order.shop_name}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payment Method:</span>
                <span className="font-semibold uppercase text-slate-900">
                  {orderDetail.order.payment_method} ({orderDetail.order.payment_status})
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal:</span>
                <span className="text-slate-900 font-medium">₹{orderDetail.order.items_total}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Platform Governance Fee:</span>
                <span className="text-slate-900 font-medium">₹{orderDetail.order.platform_fee || 5}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Packaging & Handling:</span>
                <span className="text-slate-900 font-medium">₹{orderDetail.order.packaging_fee || 0}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Discount / Promo:</span>
                <span className="text-emerald-700 font-medium">-₹{orderDetail.order.discount || 0}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-sm text-slate-900">
                <span>Total Amount Charged:</span>
                <span>₹{orderDetail.order.total}</span>
              </div>
            </div>

            {/* Line Items */}
            {orderDetail.items && orderDetail.items.length > 0 && (
              <div className="bg-white p-4 rounded-lg border border-slate-200">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-100 pb-2 mb-2">
                  Line Items ({orderDetail.items.length})
                </h4>
                <div className="divide-y divide-slate-100">
                  {orderDetail.items.map((it) => (
                    <div key={it.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-slate-900">{it.product_name}</div>
                        <div className="text-slate-400 text-[11px]">
                          Quantity: {it.quantity} × ₹{it.price}
                        </div>
                      </div>
                      <span className="font-bold text-slate-900">₹{it.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Customer Details & Address Snapshot */}
            {orderDetail.customerAddress && (
              <div className="bg-white p-4 rounded-lg border border-slate-200">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-100 pb-2 mb-2">
                  Customer & Delivery Location Snapshot
                </h4>
                <div className="text-slate-700 leading-relaxed space-y-1">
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
              <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-100 pb-2">
                  Admin Action History
                </h4>
                <div className="divide-y divide-slate-100">
                  {orderDetail.auditLogs.map((log) => (
                    <div key={log.id} className="py-2 text-[11px]">
                      <div className="font-semibold text-slate-800">{log.admin_name} — {log.action}</div>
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
        isDangerous={true}
        requireReason={confirmDialog.requireReason}
        onConfirm={handleConfirmStatus}
        onCancel={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
