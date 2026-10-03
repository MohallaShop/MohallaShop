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
        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
          {p.transaction_id || `TXN-${p.id * 8921}`}
        </span>
      ),
    },
    {
      key: "order_number",
      header: "Order Reference",
      render: (p) => (
        <span className="font-mono font-bold text-slate-900 dark:text-white">
          {p.order_number || `#${p.order_id}`}
        </span>
      ),
    },
    {
      key: "shop_name",
      header: "Merchant Store",
      render: (p) => (
        <span className="font-medium text-slate-800 dark:text-slate-200">
          {p.shop_name || "Merchant"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (p) => (
        <span className="font-bold text-slate-900 dark:text-white">
          ₹{(p.amount || 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "payment_method",
      header: "Method",
      render: (p) => (
        <span className="uppercase text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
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
        <span className="text-slate-500 dark:text-slate-400 text-[11.5px]">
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
          className="px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer"
        >
          Inspect
        </button>
      ),
    },
  ];

  const mobileCardRender = (p: AdminPayment) => (
    <div className="p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-mono font-bold text-slate-900 dark:text-white text-xs truncate">
            {p.order_number || `#${p.order_id}`}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {p.shop_name || "Merchant"} · <span className="font-mono">{p.transaction_id || `TXN-${p.id * 8921}`}</span>
          </div>
        </div>
        <StatusBadge status={p.status} size="sm" />
      </div>

      <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-100 dark:border-slate-800">
        <div className="text-slate-600 dark:text-slate-300">
          Amount: <strong className="text-slate-900 dark:text-slate-100 font-bold">₹{p.amount}</strong>
          <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
          <span className="uppercase text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{p.payment_method}</span>
        </div>
        <span className="text-[10px] text-slate-400">
          {new Date(p.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
        </span>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="admin-heading">Payment Transactions Audit</h2>
        <p className="admin-desc mt-0.5">
          Central settlement log, gateway transactions, platform fee withholdings, and real-time refunds.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="admin-card p-3">
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Settled Volume</span>
          <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">₹{totalVolume.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-card p-3">
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Total Transactions</span>
          <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{total}</div>
        </div>
        <div className="admin-card p-3">
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Successful</span>
          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{successCount}</div>
        </div>
        <div className="admin-card p-3">
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Refunded</span>
          <div className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5">{refundedCount}</div>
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
          <div className="flex items-center justify-between w-full">
            <span className="text-xs text-slate-500">
              Ref: <span className="font-mono">{selectedPayment?.order_number || `#${selectedPayment?.order_id}`}</span>
            </span>
            {selectedPayment && selectedPayment.status === "success" && (
              <button
                onClick={() => promptRefund(selectedPayment.id, selectedPayment.amount)}
                className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                Issue Full Refund
              </button>
            )}
          </div>
        }
      >
        {selectedPayment && (
          <div className="space-y-4 text-xs">
            {/* Financial Ledger Details */}
            <div className="bg-white dark:bg-slate-800/60 p-4 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2.5">
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px] border-b border-slate-100 dark:border-slate-700 pb-2">
                Transaction Breakdown
              </h4>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Transaction Reference:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {selectedPayment.transaction_id || `TXN-${selectedPayment.id * 8921}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Associated Order:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {selectedPayment.order_number || `#${selectedPayment.order_id}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Merchant / Store:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedPayment.shop_name || "Merchant"}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Payment Method:</span>
                <span className="uppercase font-bold text-slate-900 dark:text-white">{selectedPayment.payment_method}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Transaction Status:</span>
                <StatusBadge status={selectedPayment.status} size="sm" />
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-700 font-bold text-sm text-slate-900 dark:text-white">
                <span>Amount Paid:</span>
                <span>₹{selectedPayment.amount}</span>
              </div>
            </div>

            {/* Reconciliation Note */}
            <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs">
              <div className="font-bold text-[11px] uppercase tracking-wider">Settlement & Audit Note</div>
              <div className="mt-1 leading-relaxed">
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
