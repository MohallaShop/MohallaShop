import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
import { AdminPayment } from "../types/admin";

export const PaymentsPage: React.FC = () => {
  const { toast } = useToast();
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPayments();
      if (res && res.payments) {
        setPayments(res.payments);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const totalVolume = payments.reduce((acc, p) => acc + (p.amount || 0), 0);
  const successCount = payments.filter((p) => p.status === "success").length;

  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">Payment Transactions Audit</h2>
        <p className="admin-desc mt-0.5">
          Central settlement log, gateway transactions, platform fee withholdings, and order payments.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="admin-card p-2.5 sm:p-3">
          <span className="text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Settled Volume</span>
          <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">₹{totalVolume.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-card p-2.5 sm:p-3">
          <span className="text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Transactions</span>
          <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">{payments.length}</div>
        </div>
        <div className="admin-card p-2.5 sm:p-3">
          <span className="text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Successful</span>
          <div className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{successCount}</div>
        </div>
        <div className="admin-card p-2.5 sm:p-3">
          <span className="text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Platform Fee Cap</span>
          <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">₹5 / order</div>
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading payment ledger...</div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No payment transactions found.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {payments.map((p) => (
                <div key={p.id} className="p-2 sm:p-2.5 space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-mono font-bold text-slate-900 dark:text-white text-[11.5px] truncate">
                        {p.order_number || `#${p.order_id}`}
                      </div>
                      <div className="text-[9px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {p.shop_name || "Merchant"} · <span className="font-mono">{p.transaction_id || `TXN-${p.id * 8921}`}</span>
                      </div>
                    </div>
                    <StatusBadge status={p.status} size="sm" />
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-slate-600 dark:text-slate-300">
                      Amount: <strong className="text-slate-900 dark:text-slate-100 font-bold">₹{p.amount}</strong>
                      <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
                      <span className="uppercase text-[9px] text-slate-500 dark:text-slate-400 font-semibold">{p.payment_method}</span>
                    </div>
                    <span className="text-[9px] text-slate-400">
                      {new Date(p.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                    <th className="px-3.5 py-2.5">Transaction ID</th>
                    <th className="px-3.5 py-2.5">Order Number</th>
                    <th className="px-3.5 py-2.5">Store</th>
                    <th className="px-3.5 py-2.5">Amount</th>
                    <th className="px-3.5 py-2.5">Method</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-3.5 py-2.5 font-mono text-slate-600 dark:text-slate-400">
                        {p.transaction_id || `TXN-${p.id * 8921}`}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono font-bold text-slate-900 dark:text-white">
                        {p.order_number || `#${p.order_id}`}
                      </td>
                      <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">{p.shop_name || "Merchant"}</td>
                      <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-white">₹{p.amount}</td>
                      <td className="px-3.5 py-2.5 uppercase font-semibold text-slate-700 dark:text-slate-300">{p.payment_method}</td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge status={p.status} size="sm" />
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-500 dark:text-slate-400">
                        {new Date(p.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
