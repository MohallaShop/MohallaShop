import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
import { AdminPayout } from "../types/admin";

export const PayoutsPage: React.FC = () => {
  const { toast } = useToast();
  const [payouts, setPayouts] = useState<AdminPayout[]>([]);
  const [loading, setLoading] = useState(true);

  // Settlement Processing Modal
  const [selectedPayout, setSelectedPayout] = useState<AdminPayout | null>(null);
  const [refNumber, setRefNumber] = useState("");
  const [notes, setNotes] = useState("");

  const fetchPayouts = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPayouts();
      if (res && res.payouts) {
        setPayouts(res.payouts);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load seller payouts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayouts();
  }, []);

  const handleOpenProcess = (p: AdminPayout) => {
    setSelectedPayout(p);
    setRefNumber(`NEFT-${Date.now().toString().slice(-8)}`);
    setNotes("Weekly seller net payout settlement");
  };

  const handleConfirmProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayout || !refNumber.trim()) return;

    try {
      await adminApi.processPayout(selectedPayout.sellerId, selectedPayout.netPayout, refNumber.trim(), notes.trim());
      toast.success(`Settlement of ₹${selectedPayout.netPayout} processed for ${selectedPayout.storeName}`);
      setSelectedPayout(null);
      fetchPayouts();
    } catch (err: any) {
      toast.error(err.message || "Failed to process settlement");
    }
  };

  const totalGross = payouts.reduce((acc, p) => acc + p.grossSales, 0);
  const totalCommission = payouts.reduce((acc, p) => acc + p.commission, 0);
  const totalNetDue = payouts.reduce((acc, p) => acc + p.netPayout, 0);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Merchant Payouts & Settlement</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Weekly merchant gross sales, automated 5% platform commission deductions, and net disbursements.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="admin-card p-3.5">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Gross Merchant Sales</span>
          <div className="text-lg font-bold text-slate-900 mt-1">₹{totalGross.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-card p-3.5">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Platform Commission Retained</span>
          <div className="text-lg font-bold text-emerald-700 mt-1">₹{totalCommission.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-card p-3.5">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Net Disbursable Balance</span>
          <div className="text-lg font-bold text-blue-700 mt-1">₹{totalNetDue.toLocaleString("en-IN")}</div>
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading payout balances...</div>
        ) : payouts.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No active sellers available for payout.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="px-4 py-3">Store & Merchant</th>
                  <th className="px-4 py-3">Gross Sales</th>
                  <th className="px-4 py-3">Commission (5%)</th>
                  <th className="px-4 py-3">Net Due</th>
                  <th className="px-4 py-3">Bank / UPI Destination</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {payouts.map((p) => (
                  <tr key={p.sellerId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{p.storeName}</div>
                      <div className="text-[11px] text-slate-500">{p.sellerName} · {p.ordersCount} orders</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800">
                      ₹{p.grossSales.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-slate-500 font-medium">
                      -₹{p.commission.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-700">
                      ₹{p.netPayout.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{p.bankName}</div>
                      <div className="text-[11px] font-mono text-slate-500">{p.accountNumber} ({p.ifscCode})</div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={p.status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleOpenProcess(p)}
                        disabled={p.netPayout === 0}
                        className="px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 bg-white rounded border border-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        Disburse Payout
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Process Payout Modal */}
      {selectedPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-lg border border-slate-200 shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Disburse Merchant Payout</h3>
                <p className="text-xs text-slate-500 mt-0.5">{selectedPayout.storeName} ({selectedPayout.sellerName})</p>
              </div>
              <button onClick={() => setSelectedPayout(null)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmProcess} className="space-y-3 text-xs">
              <div className="p-3.5 bg-emerald-50 rounded-lg border border-emerald-100 flex items-center justify-between">
                <span className="text-emerald-900 font-medium">Net Disbursable Amount:</span>
                <span className="text-lg font-bold text-emerald-700">₹{selectedPayout.netPayout}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg space-y-1 text-slate-600">
                <div>Bank: <strong className="text-slate-900">{selectedPayout.bankName}</strong></div>
                <div>Account: <strong className="font-mono text-slate-900">{selectedPayout.accountNumber}</strong></div>
                <div>IFSC: <strong className="font-mono text-slate-900">{selectedPayout.ifscCode}</strong></div>
                {selectedPayout.upiId && <div>UPI: <strong className="font-mono text-slate-900">{selectedPayout.upiId}</strong></div>}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Bank Reference / UTR Number *
                </label>
                <input
                  type="text"
                  value={refNumber}
                  onChange={(e) => setRefNumber(e.target.value)}
                  required
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded font-mono text-slate-900 font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Audit Settlement Note</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPayout(null)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 shadow-xs"
                >
                  Confirm Payout Sent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
