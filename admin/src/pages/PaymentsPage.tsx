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
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Payment Transactions Audit</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Central settlement log, gateway transactions, platform fee withholdings, and order payments.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="admin-card p-3.5">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Settled Volume</span>
          <div className="text-lg font-bold text-slate-900 mt-1">₹{totalVolume.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-card p-3.5">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Transactions</span>
          <div className="text-lg font-bold text-slate-900 mt-1">{payments.length}</div>
        </div>
        <div className="admin-card p-3.5">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Successful</span>
          <div className="text-lg font-bold text-emerald-600 mt-1">{successCount}</div>
        </div>
        <div className="admin-card p-3.5">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Platform Fee Cap</span>
          <div className="text-lg font-bold text-slate-900 mt-1">₹5 / order</div>
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading payment ledger...</div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No payment transactions found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Order Number</th>
                  <th className="px-4 py-3">Store</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono text-slate-600">
                      {p.transaction_id || `TXN-${p.id * 8921}`}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">
                      {p.order_number || `#${p.order_id}`}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">{p.shop_name || "Merchant"}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">₹{p.amount}</td>
                    <td className="px-4 py-3 uppercase font-semibold text-slate-700">{p.payment_method}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-right text-slate-500">
                      {new Date(p.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
