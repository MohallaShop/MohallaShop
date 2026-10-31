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
          <span className="admin-orders-page__text-8dcb1b0">{o.order_number}</span>
          <div className="admin-orders-page__section-daea196">
            {new Date(o.created_at).toLocaleDateString([], { month: "short", day: "numeric" })} ·{" "}
            {new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
      ),
    },
    {
      key: "shop_name",
      header: "Store",
      render: (o) => <span className="admin-orders-page__text-1d497c2">{o.shop_name}</span>,
    },
    {
      key: "items_count",
      header: "Items",
      render: (o) => <span className="admin-orders-page__text-569cd65">{o.items_count ?? 1} items</span>,
    },
    {
      key: "total",
      header: "Total",
      render: (o) => <span className="admin-orders-page__text-b750815">₹{o.total}</span>,
    },
    {
      key: "payment",
      header: "Payment",
      render: (o) => (
        <div>
          <span className="admin-orders-page__text-4c2c201">{o.payment_method}</span>
          <span className="admin-orders-page__text-e511c6c">({o.payment_status})</span>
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
          className="admin-orders-page__action-a1faac6"
        >
          View Details
        </button>
      ),
    },
  ];

  const mobileCardRender = (o: AdminOrder) => (
    <div className="admin-orders-page__section-467f9c7">
      <div className="admin-orders-page__layout-76781fc">
        <div className="admin-orders-page__section-00d30e2">
          <div className="admin-orders-page__section-3825372">{o.order_number}</div>
          <div className="admin-orders-page__section-38480c8">
            {o.shop_name} · {new Date(o.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
        <StatusBadge status={o.order_status} size="sm" />
      </div>

      <div className="admin-orders-page__layout-56f395b">
        <div className="admin-orders-page__section-c52b076">
          Total: <strong className="admin-orders-page__strong-57dab8d">₹{o.total}</strong>
          <span className="admin-orders-page__text-57a6b83">·</span>
          <span className="admin-orders-page__text-984da6f">{o.payment_method}</span>
        </div>
        <span className="admin-orders-page__text-7dcd68b">{o.items_count ?? 1} items</span>
      </div>
    </div>
  );

  return (
    <div className="admin-orders-page__section-93aaef5">
      <div>
        <h2 className="admin-heading">Orders & Fulfillment Control</h2>
        <p className="admin-orders-page__body-text-b2cf5c7 admin-desc">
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
        widthClass="admin-orders-page__drawer-width-038a884"
        footer={
          <div className="admin-orders-page__layout-c7344c9">
            {/* Forward Status Action */}
            <div className="admin-orders-page__layout-fd42bdf">
              {currentOrder?.order_status === "placed" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "accepted")}
                  className="admin-orders-page__action-5ceb75a"
                >
                  Accept Order
                </button>
              )}
              {currentOrder?.order_status === "accepted" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "preparing")}
                  className="admin-orders-page__action-6a77aa0"
                >
                  Mark Preparing
                </button>
              )}
              {currentOrder?.order_status === "preparing" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "ready")}
                  className="admin-orders-page__action-11ac904"
                >
                  Mark Ready
                </button>
              )}
              {currentOrder?.order_status === "ready" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "dispatched")}
                  className="admin-orders-page__action-36165ae"
                >
                  Dispatch Order
                </button>
              )}
              {currentOrder?.order_status === "dispatched" && (
                <button
                  onClick={() => promptStatusChange(currentOrder.id, "delivered")}
                  className="admin-orders-page__action-5ceb75a"
                >
                  Mark Delivered
                </button>
              )}
            </div>

            {/* Consequential Actions */}
            <div className="admin-orders-page__layout-fd42bdf">
              {orderDetail?.order?.order_status !== "cancelled" && orderDetail?.order?.order_status !== "delivered" && (
                <button
                  onClick={() => promptStatusChange(orderDetail!.order.id, "cancelled")}
                  className="admin-orders-page__action-da854b8"
                >
                  Cancel Order
                </button>
              )}
              {orderDetail?.order?.order_status !== "refunded" && (
                <button
                  onClick={() => promptStatusChange(orderDetail!.order.id, "refunded")}
                  className="admin-orders-page__action-409cb30"
                >
                  Issue Refund
                </button>
              )}
            </div>
          </div>
        }
      >
        {detailLoading ? (
          <div className="admin-orders-page__section-2ec4560">Loading order breakdown...</div>
        ) : orderDetail?.order ? (
          <div className="admin-orders-page__section-628cf0b">
            {/* Visual Order Timeline */}
            <div className="admin-orders-page__panel-0e6880c">
              <h4 className="admin-orders-page__heading-636ef0a">
                Fulfillment Timeline
              </h4>

              {isTerminated ? (
                <div className="admin-orders-page__layout-0e0ccd2">
                  <span className="admin-orders-page__text-da24775">
                    Order {currentOrder.order_status}
                  </span>
                  <span className="admin-orders-page__text-7086552">
                    Updated: {new Date(currentOrder.updated_at || currentOrder.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ) : (
                <div className="admin-orders-page__layout-859c025">
                  {ORDER_STEPS.map((step, idx) => {
                    const isPassed = idx <= currentStatusIndex;
                    const isCurrent = idx === currentStatusIndex;
                    return (
                      <div key={step} className="admin-orders-page__layout-3c0e11e">
                        <div
                          className={`admin-orders-page__badge-9bddb0d ${
                            isCurrent
                              ? "admin-orders-page__section-edd3256"
                              : isPassed
                              ? "admin-orders-page__section-166cb3a"
                              : "admin-orders-page__section-5aa28c8"
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <span
                          className={`admin-orders-page__text-66a8f32 ${
                            isCurrent
                              ? "admin-orders-page__text-5e82931"
                              : isPassed
                              ? "admin-orders-page__text-771d114"
                              : "admin-orders-page__text-e774351"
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
              <div className="admin-orders-page__panel-9616b73">
                <h4 className="admin-orders-page__heading-4282ac4">
                  Delivery Fleet Dispatch
                </h4>
                <div className="admin-orders-page__layout-e18fc42">
                  <div>
                    <span className="admin-orders-page__text-850b99b">Assigned Rider</span>
                    <span className="admin-orders-page__text-b750815">
                      {orderDetail.delivery.rider_name || "Unassigned"}
                    </span>
                  </div>
                  <div>
                    <span className="admin-orders-page__text-850b99b">Rider Contact</span>
                    <span className="admin-orders-page__text-8f501d4">
                      {orderDetail.delivery.rider_phone || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="admin-orders-page__text-850b99b">Dispatch Status</span>
                    <StatusBadge status={orderDetail.delivery.status || "pending"} size="sm" />
                  </div>
                  <div>
                    <span className="admin-orders-page__text-850b99b">Estimated Delivery</span>
                    <span className="admin-orders-page__text-8f1a9d7">15-25 minutes</span>
                  </div>
                </div>
              </div>
            )}

            {/* Store & Pricing summary */}
            <div className="admin-orders-page__panel-9616b73">
              <h4 className="admin-orders-page__heading-4282ac4">
                Order Financial Breakdown
              </h4>
              <div className="admin-orders-page__layout-c1a00f9">
                <span>Fulfillment Store:</span>
                <span className="admin-orders-page__text-7ca16b2">{orderDetail.order.shop_name}</span>
              </div>
              <div className="admin-orders-page__layout-c1a00f9">
                <span>Payment Method:</span>
                <span className="admin-orders-page__text-c01dd12">
                  {orderDetail.order.payment_method} ({orderDetail.order.payment_status})
                </span>
              </div>
              <div className="admin-orders-page__layout-c1a00f9">
                <span>Items Subtotal:</span>
                <span className="admin-orders-page__text-1d497c2">₹{orderDetail.order.items_total}</span>
              </div>
              <div className="admin-orders-page__layout-c1a00f9">
                <span>Platform Governance Fee:</span>
                <span className="admin-orders-page__text-1d497c2">₹{orderDetail.order.platform_fee || 5}</span>
              </div>
              <div className="admin-orders-page__layout-c1a00f9">
                <span>Packaging & Handling:</span>
                <span className="admin-orders-page__text-1d497c2">₹{orderDetail.order.packaging_fee || 0}</span>
              </div>
              <div className="admin-orders-page__layout-c1a00f9">
                <span>Discount / Promo:</span>
                <span className="admin-orders-page__text-9f3244f">-₹{orderDetail.order.discount || 0}</span>
              </div>
              <div className="admin-orders-page__layout-ab478a5">
                <span>Total Amount Charged:</span>
                <span>₹{orderDetail.order.total}</span>
              </div>
            </div>

            {/* Line Items */}
            {orderDetail.items && orderDetail.items.length > 0 && (
              <div className="admin-orders-page__panel-0e6880c">
                <h4 className="admin-orders-page__heading-ed9d964">
                  Line Items ({orderDetail.items.length})
                </h4>
                <div className="admin-orders-page__section-90bc185">
                  {orderDetail.items.map((it) => (
                    <div key={it.id} className="admin-orders-page__layout-14a7573">
                      <div>
                        <div className="admin-orders-page__section-24c5650">{it.product_name}</div>
                        <div className="admin-orders-page__section-daea196">
                          Quantity: {it.quantity} × ₹{it.price}
                        </div>
                      </div>
                      <span className="admin-orders-page__text-b750815">₹{it.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Customer Details & Address Snapshot */}
            {orderDetail.customerAddress && (
              <div className="admin-orders-page__panel-0e6880c">
                <h4 className="admin-orders-page__heading-ed9d964">
                  Customer & Delivery Location Snapshot
                </h4>
                <div className="admin-orders-page__section-92e4c7f">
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
              <div className="admin-orders-page__panel-9616b73">
                <h4 className="admin-orders-page__heading-4282ac4">
                  Admin Action History
                </h4>
                <div className="admin-orders-page__section-90bc185">
                  {orderDetail.auditLogs.map((log) => (
                    <div key={log.id} className="admin-orders-page__section-83204d5">
                      <div className="admin-orders-page__section-4860a1d">{log.admin_name} — {log.action}</div>
                      {log.reason && <div className="admin-orders-page__section-a481019">&ldquo;{log.reason}&rdquo;</div>}
                      <div className="admin-orders-page__section-2247741">{new Date(log.created_at).toLocaleString()}</div>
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
