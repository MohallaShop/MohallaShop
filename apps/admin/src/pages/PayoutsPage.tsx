import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/ToastContext";
import { AdminPayout } from "../types/admin";

export interface PayoutsPageProps {
  initialStatus?: string;
  initialTab?: string;
}

export const PayoutsPage: React.FC<PayoutsPageProps> = ({ initialStatus }) => {
  const { toast } = useToast();
  const [payouts, setPayouts] = useState<AdminPayout[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus || "all");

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

  const displayedPayouts = statusFilter === "all"
    ? payouts
    : payouts.filter((p) => {
        if (statusFilter === "pending") return p.status === "pending";
        if (statusFilter === "approved") return p.status === "processing";
        if (statusFilter === "completed") return p.status === "paid" || p.status === "settled";
        return (p.status as string) === statusFilter;
      });

  return (
    <div className="space-y-3 sm:space-y-4">
      <div>
        <h2 className="admin-heading">Merchant Payouts & Settlement</h2>
        <p className="admin-desc mt-0.5">
          Weekly merchant gross sales, automated 5% platform commission deductions, and net disbursements.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
        <div className="admin-card p-2.5 sm:p-3">
          <span className="text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Gross Merchant Sales</span>
          <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">₹{totalGross.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-card p-2.5 sm:p-3">
          <span className="text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Platform Commission (5%)</span>
          <div className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">₹{totalCommission.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-card p-2.5 sm:p-3">
          <span className="text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Net Disbursable Balance</span>
          <div className="text-base sm:text-lg font-bold text-blue-600 dark:text-blue-400 mt-0.5">₹{totalNetDue.toLocaleString("en-IN")}</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: "all", label: "All Settlements" },
          { id: "pending", label: "Pending Requests" },
          { id: "approved", label: "Approved" },
          { id: "completed", label: "Completed Payouts" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              statusFilter === tab.id
                ? "bg-purple-600 text-white shadow-xs"
                : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading payout balances...</div>
        ) : displayedPayouts.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No payout records matching this filter.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="block md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {displayedPayouts.map((p) => (
                <div key={p.sellerId} className="p-2 sm:p-2.5 space-y-1.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-slate-900 dark:text-white text-[12px] truncate">{p.storeName}</div>
                      <div className="text-[9.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {p.sellerName} · {p.ordersCount} orders
                      </div>
                    </div>
                    <StatusBadge status={p.status} size="sm" />
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-slate-50 dark:bg-slate-800/60 rounded-md text-[10px]">
                    <div>
                      <span className="text-[8.5px] text-slate-400 dark:text-slate-500 uppercase font-semibold block">Gross</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">₹{p.grossSales}</span>
                    </div>
                    <div>
                      <span className="text-[8.5px] text-slate-400 dark:text-slate-500 uppercase font-semibold block">Fee (5%)</span>
                      <span className="font-semibold text-rose-600 dark:text-rose-400">-₹{p.commission}</span>
                    </div>
                    <div>
                      <span className="text-[8.5px] text-slate-400 dark:text-slate-500 uppercase font-semibold block">Net Due</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{p.netPayout}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-[9px] text-slate-500 dark:text-slate-400 font-mono truncate max-w-[60%]">
                      {p.bankName} · {p.accountNumber}
                    </div>
                    <button
                      onClick={() => handleOpenProcess(p)}
                      disabled={p.netPayout === 0}
                      className="px-2 py-0.5 text-[9.5px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded border border-emerald-300 dark:border-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      Disburse Payout
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px]">
                    <th className="px-3.5 py-2.5">Store & Merchant</th>
                    <th className="px-3.5 py-2.5">Gross Sales</th>
                    <th className="px-3.5 py-2.5">Commission (5%)</th>
                    <th className="px-3.5 py-2.5">Net Due</th>
                    <th className="px-3.5 py-2.5">Bank / UPI Destination</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-[#131B2E]">
                  {displayedPayouts.map((p) => (
                    <tr key={p.sellerId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-3.5 py-2.5">
                        <div className="font-bold text-slate-900 dark:text-white">{p.storeName}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{p.sellerName} · {p.ordersCount} orders</div>
                      </td>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                        ₹{p.grossSales.toLocaleString("en-IN")}
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-500 dark:text-slate-400 font-medium">
                        -₹{p.commission.toLocaleString("en-IN")}
                      </td>
                      <td className="px-3.5 py-2.5 font-bold text-emerald-600 dark:text-emerald-400">
                        ₹{p.netPayout.toLocaleString("en-IN")}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{p.bankName}</div>
                        <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{p.accountNumber} ({p.ifscCode})</div>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge status={p.status} size="sm" />
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <button
                          onClick={() => handleOpenProcess(p)}
                          disabled={p.netPayout === 0}
                          className="px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded border border-emerald-300 dark:border-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                        >
                          Disburse Payout
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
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
