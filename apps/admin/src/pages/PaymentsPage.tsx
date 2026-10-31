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
        <span className="admin-font-mono-0e657 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110">
          {p.transaction_id || `TXN-${p.id * 8921}`}
        </span>
      ),
    },
    {
      key: "order_number",
      header: "Order Reference",
      render: (p) => (
        <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
          {p.order_number || `#${p.order_id}`}
        </span>
      ),
    },
    {
      key: "shop_name",
      header: "Merchant Store",
      render: (p) => (
        <span className="admin-font-medium-2689f admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
          {p.shop_name || "Merchant"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (p) => (
        <span className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
          ₹{(p.amount || 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "payment_method",
      header: "Method",
      render: (p) => (
        <span className="admin-uppercase-117ec admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-07389">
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
        <span className="admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-size-11-5px-4563c">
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
          className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-400-1c641 admin-hover-bg-emerald-50-8d177 admin-dark-hover-bg-emerald-950-40-2d04c admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-800-1e2c8 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
        >
          Inspect
        </button>
      ),
    },
  ];

  const mobileCardRender = (p: AdminPayment) => (
    <div className="admin-padding-3-eb6e8 admin-vertical-space-2-6f7e0">
      <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
        <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
          <div className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-xs-35909 admin-truncate-f283e">
            {p.order_number || `#${p.order_id}`}
          </div>
          <div className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e admin-margin-top-0-5-15e1b">
            {p.shop_name || "Merchant"} · <span className="admin-font-mono-0e657">{p.transaction_id || `TXN-${p.id * 8921}`}</span>
          </div>
        </div>
        <StatusBadge status={p.status} size="sm" />
      </div>

      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-xs-35909 admin-padding-top-1-5-6874b admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
        <div className="admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
          Amount: <strong className="admin-text-color-slate-900-f5f13 admin-dark-text-slate-100-e1d41 admin-font-bold-69450">₹{p.amount}</strong>
          <span className="admin-margin-inline-1-0da48 admin-text-color-slate-300-02d45 admin-dark-text-slate-600-d8ef3">·</span>
          <span className="admin-uppercase-117ec admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7">{p.payment_method}</span>
        </div>
        <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c">
          {new Date(p.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
        </span>
      </div>
    </div>
  );

  return (
    <div className="admin-vertical-space-4-3e7ce">
      <div>
        <h2 className="admin-heading">Payment Transactions Audit</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
          Central settlement log, gateway transactions, platform fee withholdings, and real-time refunds.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-sm-grid-cols-4-898c0 admin-gap-3-1004c">
        <div className="admin-card admin-padding-3-eb6e8">
          <span className="admin-font-size-10px-1dc57 admin-font-semibold-e83a7 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec">Settled Volume</span>
          <div className="admin-font-size-lg-42536 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-top-0-5-15e1b">₹{totalVolume.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-card admin-padding-3-eb6e8">
          <span className="admin-font-size-10px-1dc57 admin-font-semibold-e83a7 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec">Total Transactions</span>
          <div className="admin-font-size-lg-42536 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-top-0-5-15e1b">{total}</div>
        </div>
        <div className="admin-card admin-padding-3-eb6e8">
          <span className="admin-font-size-10px-1dc57 admin-font-semibold-e83a7 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec">Successful</span>
          <div className="admin-font-size-lg-42536 admin-font-bold-69450 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-margin-top-0-5-15e1b">{successCount}</div>
        </div>
        <div className="admin-card admin-padding-3-eb6e8">
          <span className="admin-font-size-10px-1dc57 admin-font-semibold-e83a7 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec">Refunded</span>
          <div className="admin-font-size-lg-42536 admin-font-bold-69450 admin-text-color-amber-600-47d65 admin-dark-text-amber-400-fd09e admin-margin-top-0-5-15e1b">{refundedCount}</div>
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
        widthClass="max-w-2xl sm:max-w-3xl"
        footer={
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-width-full-6da6a">
            <span className="admin-font-size-xs-35909 admin-text-color-slate-500-30426">
              Ref: <span className="admin-font-mono-0e657">{selectedPayment?.order_number || `#${selectedPayment?.order_id}`}</span>
            </span>
            {selectedPayment && selectedPayment.status === "success" && (
              <button
                onClick={() => promptRefund(selectedPayment.id, selectedPayment.amount)}
                className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-background-rose-600-25f65 admin-hover-bg-rose-700-498fa admin-text-color-white-72a4c admin-border-radius-07389 admin-font-size-xs-35909 admin-font-bold-69450 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-box-shadow-xs-cef5b"
              >
                Issue Full Refund
              </button>
            )}
          </div>
        }
      >
        {selectedPayment && (
          <div className="admin-vertical-space-4-3e7ce admin-font-size-xs-35909">
            {/* Financial Ledger Details */}
            <div className="admin-background-white-5e10c admin-dark-bg-slate-800-60-40905 admin-padding-4-8e634 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-vertical-space-2-5-14dd4">
              <h4 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-700-30fb7 admin-padding-bottom-2-f4cc5">
                Transaction Breakdown
              </h4>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Transaction Reference:</span>
                <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                  {selectedPayment.transaction_id || `TXN-${selectedPayment.id * 8921}`}
                </span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Associated Order:</span>
                <span className="admin-font-mono-0e657 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                  {selectedPayment.order_number || `#${selectedPayment.order_id}`}
                </span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Merchant / Store:</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{selectedPayment.shop_name || "Merchant"}</span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Payment Method:</span>
                <span className="admin-uppercase-117ec admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{selectedPayment.payment_method}</span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                <span>Transaction Status:</span>
                <StatusBadge status={selectedPayment.status} size="sm" />
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-padding-top-2-f46b6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-700-30fb7 admin-font-bold-69450 admin-font-size-sm-fc747 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                <span>Amount Paid:</span>
                <span>₹{selectedPayment.amount}</span>
              </div>
            </div>

            {/* Reconciliation Note */}
            <div className="admin-padding-3-5-56796 admin-border-radius-lg-5f22e admin-background-emerald-50-d01e7 admin-dark-bg-emerald-950-30-a321d admin-border-ca6bc admin-border-emerald-200-5d261 admin-dark-border-emerald-800-1e2c8 admin-text-color-emerald-900-bc1d1 admin-dark-text-emerald-200-678af admin-font-size-xs-35909">
              <div className="admin-font-bold-69450 admin-font-size-11px-d058c admin-uppercase-117ec admin-tracking-wider-09ace">Settlement & Audit Note</div>
              <div className="admin-margin-top-1-b6b02 admin-leading-relaxed-6b189">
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
