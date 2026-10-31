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
          <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{o.order_number}</span>
          <div className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c">
            {new Date(o.created_at).toLocaleDateString([], { month: "short", day: "numeric" })} ·{" "}
            {new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
      ),
    },
    {
      key: "shop_name",
      header: "Store",
      render: (o) => <span className="admin-font-medium-2689f admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{o.shop_name}</span>,
    },
    {
      key: "items_count",
      header: "Items",
      render: (o) => <span className="admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-font-medium-2689f">{o.items_count ?? 1} items</span>,
    },
    {
      key: "total",
      header: "Total",
      render: (o) => <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">₹{o.total}</span>,
    },
    {
      key: "payment",
      header: "Payment",
      render: (o) => (
        <div>
          <span className="admin-font-medium-2689f admin-uppercase-117ec admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">{o.payment_method}</span>
          <span className="admin-margin-left-1-f58b0 admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c">({o.payment_status})</span>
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
          className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-400-1c641 admin-hover-bg-emerald-50-8d177 admin-dark-hover-bg-emerald-950-40-2d04c admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-800-1e2c8 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
        >
          View Details
        </button>
      ),
    },
  ];

  const mobileCardRender = (o: AdminOrder) => (
    <div className="admin-padding-3-eb6e8 admin-vertical-space-2-6f7e0">
      <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
        <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
          <div className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-xs-35909 admin-truncate-f283e">{o.order_number}</div>
          <div className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e admin-margin-top-0-5-15e1b">
            {o.shop_name} · {new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
        <StatusBadge status={o.order_status} size="sm" />
      </div>

      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-xs-35909 admin-padding-top-1-5-6874b admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
        <div className="admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
          Total: <strong className="admin-text-color-slate-900-f5f13 admin-dark-text-slate-100-e1d41 admin-font-bold-69450">₹{o.total}</strong>
          <span className="admin-margin-inline-1-0da48 admin-text-color-slate-300-02d45 admin-dark-text-slate-600-d8ef3">·</span>
          <span className="admin-uppercase-117ec admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7">{o.payment_method}</span>
        </div>
        <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c">{o.items_count ?? 1} items</span>
      </div>
    </div>
  );

  return (
    <div className="admin-vertical-space-4-3e7ce">
      <div>
        <h2 className="admin-heading">Orders & Fulfillment Control</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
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
        panelSize="extraWide"
        footer={
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-width-full-6da6a">
            {/* Forward Status Action */}
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
              {currentOrder?.order_status === "placed" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "accepted")}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-07389 admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                >
                  Accept Order
                </button>
              )}
              {currentOrder?.order_status === "accepted" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "preparing")}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-sky-600-79a92 admin-hover-bg-sky-700-e5132 admin-text-color-white-72a4c admin-border-radius-07389 admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                >
                  Mark Preparing
                </button>
              )}
              {currentOrder?.order_status === "preparing" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "ready")}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-amber-600-87e4d admin-hover-bg-amber-700-09d9d admin-text-color-white-72a4c admin-border-radius-07389 admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                >
                  Mark Ready
                </button>
              )}
              {currentOrder?.order_status === "ready" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "dispatched")}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-purple-600-d4dab admin-hover-bg-purple-700-0def8 admin-text-color-white-72a4c admin-border-radius-07389 admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                >
                  Dispatch Order
                </button>
              )}
              {currentOrder?.order_status === "dispatched" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "delivered")}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-text-color-white-72a4c admin-border-radius-07389 admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                >
                  Mark Delivered
                </button>
              )}
            </div>

            {/* Consequential Actions */}
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284">
              {orderDetail?.order?.order_status !== "cancelled" && orderDetail?.order?.order_status !== "delivered" && (
                <button
                  onClick={() => promptStatusChange(orderDetail!.order.id, "cancelled")}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-rose-700-b5442 admin-dark-text-rose-400-897de admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-hover-bg-rose-100-c29b4 admin-border-radius-07389 admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-800-b33ba admin-cursor-pointer-34516"
                >
                  Cancel Order
                </button>
              )}
              {orderDetail?.order?.order_status !== "refunded" && (
                <button
                  onClick={() => promptStatusChange(orderDetail!.order.id, "refunded")}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-amber-800-5c623 admin-dark-text-amber-400-fd09e admin-background-amber-50-67d22 admin-dark-bg-amber-950-40-2c252 admin-hover-bg-amber-100-fab25 admin-border-radius-07389 admin-border-ca6bc admin-border-amber-300-06f21 admin-dark-border-amber-800-a76b7 admin-cursor-pointer-34516"
                >
                  Issue Refund
                </button>
              )}
            </div>
          </div>
        }
      >
        {detailLoading ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading order breakdown...</div>
        ) : orderDetail?.order ? (
          <div className="admin-vertical-space-4-3e7ce admin-font-size-xs-35909">
            {/* Visual Order Timeline */}
            <div className="admin-background-white-5e10c admin-dark-bg-slate-800-60-40905 admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7">
              <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-700-30fb7 admin-padding-bottom-2-f4cc5 admin-margin-bottom-3-1bb88">
                Fulfillment Timeline
              </h4>

              {isTerminated ? (
                <div className="admin-padding-3-eb6e8 admin-border-radius-07389 admin-background-rose-50-0759a admin-dark-bg-rose-950-40-363d8 admin-border-ca6bc admin-border-rose-200-959f4 admin-dark-border-rose-800-b33ba admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                  <span className="admin-font-bold-69450 admin-text-color-rose-800-6699d admin-dark-text-rose-300-4947b admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-xs-35909">
                    Order {currentOrder.order_status}
                  </span>
                  <span className="admin-font-size-11px-d058c admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de">
                    Updated: {new Date(currentOrder.updated_at || currentOrder.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ) : (
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-relative-d8997 admin-padding-inline-2-d5eab">
                  {ORDER_STEPS.map((step, idx) => {
                    const isPassed = idx <= currentStatusIndex;
                    const isCurrent = idx === currentStatusIndex;
                    return (
                      <div key={step} className="admin-display-flex-60fbb admin-flex-col-8ddde admin-align-items-center-3960f admin-z-10-23681">
                        <div
                          className={`admin-width-6-7ec10 admin-height-6-f6fe9 admin-border-radius-full-ac204 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-bold-69450 admin-font-size-10px-1dc57 admin-transition-colors-ceb69 ${
                            isCurrent
                              ? "admin-background-emerald-600-0e4e3 admin-text-color-white-72a4c admin-ring-4-44559 admin-ring-emerald-100-cd7d3 admin-dark-ring-emerald-950-7a35b"
                              : isPassed
                              ? "admin-background-emerald-500-1d40a admin-text-color-white-72a4c"
                              : "admin-background-slate-100-34d54 admin-dark-bg-slate-700-3423e admin-text-color-slate-400-8d44c"
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <span
                          className={`admin-margin-top-1-5-aac62 admin-font-size-9-5px-0a1f8 admin-uppercase-117ec admin-font-semibold-e83a7 admin-capitalize-d01a3 admin-text-color-center-ca6bf ${
                            isCurrent
                              ? "admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-400-1c641 admin-font-bold-69450"
                              : isPassed
                              ? "admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110"
                              : "admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16"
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
              <div className="admin-background-white-5e10c admin-dark-bg-slate-800-60-40905 admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-vertical-space-2-6f7e0">
                <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-700-30fb7 admin-padding-bottom-2-f4cc5">
                  Delivery Fleet Dispatch
                </h4>
                <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-gap-2-77a2a admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">
                  <div>
                    <span className="admin-text-color-slate-400-8d44c admin-font-size-10px-1dc57 admin-display-block-0214b">Assigned Rider</span>
                    <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                      {orderDetail.delivery.rider_name || "Unassigned"}
                    </span>
                  </div>
                  <div>
                    <span className="admin-text-color-slate-400-8d44c admin-font-size-10px-1dc57 admin-display-block-0214b">Rider Contact</span>
                    <span className="admin-font-mono-0e657 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                      {orderDetail.delivery.rider_phone || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="admin-text-color-slate-400-8d44c admin-font-size-10px-1dc57 admin-display-block-0214b">Dispatch Status</span>
                    <StatusBadge status={orderDetail.delivery.status || "pending"} size="sm" />
                  </div>
                  <div>
                    <span className="admin-text-color-slate-400-8d44c admin-font-size-10px-1dc57 admin-display-block-0214b">Estimated Delivery</span>
                    <span className="admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">15-25 minutes</span>
                  </div>
                </div>
              </div>
            )}

            {/* Store & Pricing summary */}
            <div className="admin-background-white-5e10c admin-dark-bg-slate-800-60-40905 admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-vertical-space-2-6f7e0">
              <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-700-30fb7 admin-padding-bottom-2-f4cc5">
                Order Financial Breakdown
              </h4>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Fulfillment Store:</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{orderDetail.order.shop_name}</span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Payment Method:</span>
                <span className="admin-font-semibold-e83a7 admin-uppercase-117ec admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                  {orderDetail.order.payment_method} ({orderDetail.order.payment_status})
                </span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Items Subtotal:</span>
                <span className="admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-medium-2689f">₹{orderDetail.order.items_total}</span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Platform Governance Fee:</span>
                <span className="admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-medium-2689f">₹{orderDetail.order.platform_fee || 5}</span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Packaging & Handling:</span>
                <span className="admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-medium-2689f">₹{orderDetail.order.packaging_fee || 0}</span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Discount / Promo:</span>
                <span className="admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-400-1c641 admin-font-medium-2689f">-₹{orderDetail.order.discount || 0}</span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-padding-top-2-f46b6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-700-30fb7 admin-font-bold-69450 admin-font-size-sm-fc747 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                <span>Total Amount Charged:</span>
                <span>₹{orderDetail.order.total}</span>
              </div>
            </div>

            {/* Line Items */}
            {orderDetail.items && orderDetail.items.length > 0 && (
              <div className="admin-background-white-5e10c admin-dark-bg-slate-800-60-40905 admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7">
                <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-700-30fb7 admin-padding-bottom-2-f4cc5 admin-margin-bottom-2-a77ed">
                  Line Items ({orderDetail.items.length})
                </h4>
                <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-700-dd766">
                  {orderDetail.items.map((it) => (
                    <div key={it.id} className="admin-padding-block-2-5-e7ee5 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                      <div>
                        <div className="admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{it.product_name}</div>
                        <div className="admin-text-color-slate-400-8d44c admin-font-size-11px-d058c">
                          Quantity: {it.quantity} × ₹{it.price}
                        </div>
                      </div>
                      <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">₹{it.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Customer Details & Address Snapshot */}
            {orderDetail.customerAddress && (
              <div className="admin-background-white-5e10c admin-dark-bg-slate-800-60-40905 admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7">
                <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-700-30fb7 admin-padding-bottom-2-f4cc5 admin-margin-bottom-2-a77ed">
                  Customer & Delivery Location Snapshot
                </h4>
                <div className="admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-leading-relaxed-6b189 admin-vertical-space-1-da7c3">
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
              <div className="admin-background-white-5e10c admin-dark-bg-slate-800-60-40905 admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-vertical-space-2-6f7e0">
                <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-700-30fb7 admin-padding-bottom-2-f4cc5">
                  Admin Action History
                </h4>
                <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-700-dd766">
                  {orderDetail.auditLogs.map((log) => (
                    <div key={log.id} className="admin-padding-block-2-03b4d admin-font-size-11px-d058c">
                      <div className="admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">{log.admin_name} — {log.action}</div>
                      {log.reason && <div className="admin-text-color-slate-500-30426 admin-italic-90665">&ldquo;{log.reason}&rdquo;</div>}
                      <div className="admin-text-color-slate-400-8d44c admin-margin-top-0-5-15e1b">{new Date(log.created_at).toLocaleString()}</div>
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
