import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { DataTable, Column } from "../components/DataTable";
import { FilterBar } from "../components/FilterBar";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../context/ToastContext";
import { AdminPayment } from "../types/admin";

export interface PaymentsPageProps {
  initialStatus?: string;
  initialTab?: string;
}

export const PaymentsPage: React.FC<PaymentsPageProps> = ({ initialStatus }) => {
  const { toast } = useToast();
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus || "all");
  const [page, setPage] = useState(1);
  const limit = 15;

  // Selected Payment for Detail Drawer
  const [selectedPayment, setSelectedPayment] = useState<AdminPayment | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Refund Confirmation Dialog
  const [refundDialog, setRefundDialog] = useState<{
    isOpen: boolean;
    paymentId?: number;
    amount?: number;
  }>({
    isOpen: false,
  });

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPayments({
        search,
        status: statusFilter,
        page,
        limit,
      });
      if (res) {
        setPayments(res.payments || []);
        setTotal(res.total || res.payments?.length || 0);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [search, statusFilter, page]);

  const handleOpenDetail = (payment: AdminPayment) => {
    setSelectedPayment(payment);
    setDrawerOpen(true);
  };

  const promptRefund = (paymentId: number, amount: number) => {
    setRefundDialog({
      isOpen: true,
      paymentId,
      amount,
    });
  };

  const handleConfirmRefund = async (reason?: string) => {
    if (!refundDialog.paymentId) return;
    try {
      const res = await adminApi.refundPayment(refundDialog.paymentId, reason || "Admin operational refund");
      toast.success(res.message || "Refund issued successfully");
      setRefundDialog({ isOpen: false });
      setDrawerOpen(false);
      fetchPayments();
    } catch (err: any) {
      toast.error(err.message || "Failed to issue refund");
    }
  };

  const totalVolume = payments.reduce((acc, p) => acc + (p.amount || 0), 0);
  const successCount = payments.filter((p) => p.status === "success").length;
  const refundedCount = payments.filter((p) => p.status === "refunded").length;

  const columns: Column<AdminPayment>[] = [
    {
      key: "transaction_id",
      header: "Transaction ID",
      render: (p) => (
        <span className="admin-payments-page__text-8b03bef">
          {p.transaction_id || `TXN-${p.id * 8921}`}
        </span>
      ),
    },
    {
      key: "order_number",
      header: "Order Reference",
      render: (p) => (
        <span className="admin-payments-page__text-3cc23a3">
          {p.order_number || `#${p.order_id}`}
        </span>
      ),
    },
    {
      key: "shop_name",
      header: "Merchant Store",
      render: (p) => (
        <span className="admin-payments-page__text-2e72f5a">
          {p.shop_name || "Merchant"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (p) => (
        <span className="admin-payments-page__text-a8f11d6">
          ₹{(p.amount || 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "payment_method",
      header: "Method",
      render: (p) => (
        <span className="admin-payments-page__text-ad6eb83">
          {p.payment_method || "UPI"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (p) => <StatusBadge status={p.status} size="sm" />,
    },
    {
      key: "created_at",
      header: "Timestamp",
      align: "right",
      render: (p) => (
        <span className="admin-payments-page__text-5e93612">
          {new Date(p.created_at).toLocaleString("en-IN", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      render: (p) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleOpenDetail(p);
          }}
          className="admin-payments-page__action-764441f"
        >
          Inspect
        </button>
      ),
    },
  ];

  const mobileCardRender = (p: AdminPayment) => (
    <div className="admin-payments-page__section-02450ae">
      <div className="admin-payments-page__layout-c3d48ad">
        <div className="admin-payments-page__section-7389dd1">
          <div className="admin-payments-page__section-836cf64">
            {p.order_number || `#${p.order_id}`}
          </div>
          <div className="admin-payments-page__section-39559d1">
            {p.shop_name || "Merchant"} · <span className="admin-payments-page__text-fce39b8">{p.transaction_id || `TXN-${p.id * 8921}`}</span>
          </div>
        </div>
        <StatusBadge status={p.status} size="sm" />
      </div>

      <div className="admin-payments-page__layout-785370d">
        <div className="admin-payments-page__section-a092f3c">
          Amount: <strong className="admin-payments-page__strong-1bc4457">₹{p.amount}</strong>
          <span className="admin-payments-page__text-b6a208a">·</span>
          <span className="admin-payments-page__text-bf502f3">{p.payment_method}</span>
        </div>
        <span className="admin-payments-page__text-5594735">
          {new Date(p.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
        </span>
      </div>
    </div>
  );

  return (
    <div className="admin-payments-page__section-12797a8">
      <div>
        <h2 className="admin-heading">Payment Transactions Audit</h2>
        <p className="admin-payments-page__body-text-ce75699 admin-desc">
          Central settlement log, gateway transactions, platform fee withholdings, and real-time refunds.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="admin-payments-page__layout-6fd7f7a">
        <div className="admin-payments-page__section-62966fa admin-card">
          <span className="admin-payments-page__text-0fa9611">Settled Volume</span>
          <div className="admin-payments-page__section-789c224">₹{totalVolume.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-payments-page__section-62966fa admin-card">
          <span className="admin-payments-page__text-0fa9611">Total Transactions</span>
          <div className="admin-payments-page__section-789c224">{total}</div>
        </div>
        <div className="admin-payments-page__section-62966fa admin-card">
          <span className="admin-payments-page__text-0fa9611">Successful</span>
          <div className="admin-payments-page__section-ff5e57c">{successCount}</div>
        </div>
        <div className="admin-payments-page__section-62966fa admin-card">
          <span className="admin-payments-page__text-0fa9611">Refunded</span>
          <div className="admin-payments-page__section-8f0a222">{refundedCount}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <FilterBar
        searchQuery={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search by transaction ID, order number, or merchant store..."
        filters={[
          {
            key: "status",
            label: "Payment Status",
            value: statusFilter,
            onChange: (val) => {
              setStatusFilter(val);
              setPage(1);
            },
            options: [
              { label: "All Statuses", value: "all" },
              { label: "Success / Paid", value: "success" },
              { label: "Pending", value: "pending" },
              { label: "Failed", value: "failed" },
              { label: "Refunded", value: "refunded" },
            ],
          },
        ]}
      />

      {/* DataTable */}
      <DataTable
        columns={columns}
        data={payments}
        keyExtractor={(p) => p.id}
        loading={loading}
        currentPage={page}
        totalPages={Math.ceil(total / limit) || 1}
        totalItems={total}
        onPageChange={setPage}
        onRowClick={handleOpenDetail}
        mobileCardRender={mobileCardRender}
        emptyTitle="No payment transactions found"
        emptyDescription="No transaction records match the specified search or filter criteria."
      />

      {/* Payment Inspection Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedPayment?.transaction_id || `Transaction #${selectedPayment?.id || ""}`}
        subtitle={`Recorded at ${selectedPayment ? new Date(selectedPayment.created_at).toLocaleString() : ""}`}
        badge={selectedPayment ? <StatusBadge status={selectedPayment.status} size="sm" /> : undefined}
        widthClass="admin-payments-page__drawer-width-67a3b59"
        footer={
          <div className="admin-payments-page__layout-d466213">
            <span className="admin-payments-page__text-5f20c63">
              Ref: <span className="admin-payments-page__text-fce39b8">{selectedPayment?.order_number || `#${selectedPayment?.order_id}`}</span>
            </span>
            {selectedPayment && selectedPayment.status === "success" && (
              <button
                onClick={() => promptRefund(selectedPayment.id, selectedPayment.amount)}
                className="admin-payments-page__action-f804b1a"
              >
                Issue Full Refund
              </button>
            )}
          </div>
        }
      >
        {selectedPayment && (
          <div className="admin-payments-page__section-7674170">
            {/* Financial Ledger Details */}
            <div className="admin-payments-page__panel-5ea4125">
              <h4 className="admin-payments-page__heading-a93b113">
                Transaction Breakdown
              </h4>
              <div className="admin-payments-page__layout-ec3d996">
                <span>Transaction Reference:</span>
                <span className="admin-payments-page__text-3cc23a3">
                  {selectedPayment.transaction_id || `TXN-${selectedPayment.id * 8921}`}
                </span>
              </div>
              <div className="admin-payments-page__layout-ec3d996">
                <span>Associated Order:</span>
                <span className="admin-payments-page__text-3cc23a3">
                  {selectedPayment.order_number || `#${selectedPayment.order_id}`}
                </span>
              </div>
              <div className="admin-payments-page__layout-ec3d996">
                <span>Merchant / Store:</span>
                <span className="admin-payments-page__text-a3c3518">{selectedPayment.shop_name || "Merchant"}</span>
              </div>
              <div className="admin-payments-page__layout-ec3d996">
                <span>Payment Method:</span>
                <span className="admin-payments-page__text-57ae789">{selectedPayment.payment_method}</span>
              </div>
              <div className="admin-payments-page__layout-ec3d996">
                <span>Transaction Status:</span>
                <StatusBadge status={selectedPayment.status} size="sm" />
              </div>
              <div className="admin-payments-page__layout-aaf16db">
                <span>Amount Paid:</span>
                <span>₹{selectedPayment.amount}</span>
              </div>
            </div>

            {/* Reconciliation Note */}
            <div className="admin-payments-page__panel-73a1c1d">
              <div className="admin-payments-page__section-3216e5c">Settlement & Audit Note</div>
              <div className="admin-payments-page__section-d891e18">
                Transactions are recorded with idempotency keys. Any refund issued here will automatically update the linked order status and adjust the merchant's gross settlement calculation.
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Refund Confirmation Modal */}
      <ConfirmDialog
        isOpen={refundDialog.isOpen}
        title="Confirm Operational Refund"
        message={`Are you sure you want to issue a full refund of ₹${refundDialog.amount || 0}? This will reverse the charge and update both payment and order ledger states.`}
        isDangerous={true}
        requireReason={true}
        onConfirm={handleConfirmRefund}
        onCancel={() => setRefundDialog({ isOpen: false })}
      />
    </div>
  );
};
