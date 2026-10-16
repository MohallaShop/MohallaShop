import React, { useState, useEffect } from "react";
import {
  Wallet,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Coins,
  RefreshCw,
  Building,
  CreditCard,
} from "lucide-react";
import type { Rider, RiderEarningsData } from "@/types/rider";
import { fetchRiderEarnings, requestRiderPayout } from "@/lib/riderApi";

interface RiderEarningsProps {
  rider: Rider;
  onRefreshRider: () => void;
}

export const RiderEarnings: React.FC<RiderEarningsProps> = ({
  rider,
  onRefreshRider,
}) => {
  const [data, setData] = useState<RiderEarningsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Withdraw Modal State
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState<string>("");
  const [withdrawing, setWithdrawing] = useState(false);

  const loadEarnings = async () => {
    setLoading(true);
    try {
      const res = await fetchRiderEarnings();
      if (res.success && res.data) {
        setData(res.data);
      } else {
        setError(res.error || "Failed to load earnings data.");
      }
    } catch {
      setError("Network error loading earnings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEarnings();
  }, []);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(withdrawAmount);
    if (Number.isNaN(amount) || amount < 100) {
      setError("Minimum withdrawal amount is ₹100.");
      return;
    }

    const available = data?.wallet_balance || rider.wallet_balance || 0;
    if (amount > available) {
      setError(`Amount exceeds available wallet balance (₹${available}).`);
      return;
    }

    setError(null);
    setWithdrawing(true);
    try {
      const res = await requestRiderPayout(amount);
      if (res.success) {
        setSuccessMsg(res.message || `Withdrawal of ₹${amount} submitted!`);
        setShowWithdrawModal(false);
        setWithdrawAmount("");
        loadEarnings();
        onRefreshRider();
      } else {
        setError(res.error || "Withdrawal failed.");
      }
    } catch {
      setError("Network error submitting payout.");
    } finally {
      setWithdrawing(false);
    }
  };

  const currentBalance = data?.wallet_balance ?? rider.wallet_balance ?? 0;
  const todayEarned = data?.today_earned ?? rider.today_earned ?? 0;
  const totalEarned = data?.total_earned ?? rider.total_earned ?? 0;

  return (
    <div className="space-y-4 pb-20">
      {/* Balance Card */}
      <div className="bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl border border-purple-500/30">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-purple-200">
            Available Wallet Balance
          </span>
          <span className="bg-purple-800/80 text-purple-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-purple-600/40">
            Instant UPI IMPS
          </span>
        </div>

        <h2 className="text-3xl font-black text-white">
          ₹{currentBalance}
        </h2>

        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10 text-xs">
          <div>
            <p className="text-purple-300">Today's Earnings</p>
            <p className="text-base font-bold text-amber-400">₹{todayEarned}</p>
          </div>
          <div>
            <p className="text-purple-300">Total Lifetime</p>
            <p className="text-base font-bold text-emerald-400">₹{totalEarned}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowWithdrawModal(true)}
          disabled={currentBalance < 100}
          className="w-full mt-4 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <ArrowDownLeft className="w-4 h-4" />
          Withdraw Funds to Bank / UPI
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Payout History */}
      {data?.payouts && data.payouts.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Withdrawals & Payout Requests
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.payouts.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-mono font-bold text-slate-900 dark:text-white">
                    {p.payout_number}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {new Date(p.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900 dark:text-white">₹{p.amount}</p>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      p.status === "completed"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : p.status === "rejected"
                        ? "bg-red-500/10 text-red-600"
                        : "bg-amber-500/10 text-amber-600"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transactions Ledger */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Earnings History Ledger
          </h3>
          <button
            onClick={loadEarnings}
            className="text-xs text-purple-600 dark:text-purple-400 font-semibold flex items-center gap-1"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {data?.ledger && data.ledger.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto">
            {data.ledger.map((entry) => {
              const isCredit = entry.amount > 0;
              return (
                <div key={entry.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        isCredit
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-amber-500/10 text-amber-600"
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {entry.description}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(entry.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`font-bold ${
                        isCredit
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {isCredit ? `+₹${entry.amount}` : `₹${entry.amount}`}
                    </span>
                    <p className="text-[10px] text-slate-400">Bal: ₹{entry.balance_after}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-500 text-center py-4">
            No transactions yet. Complete trips to see earnings credited here!
          </p>
        )}
      </div>

      {/* MODAL: Payout Withdrawal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl animate-scaleIn">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Withdraw to Bank / UPI
            </h3>

            <div className="p-3 bg-purple-50 dark:bg-purple-950/30 rounded-xl text-xs space-y-1 text-purple-900 dark:text-purple-300">
              <p>Available Balance: <strong>₹{currentBalance}</strong></p>
              <p>Target Account: <strong>{rider.upi_id || rider.bank_account_number || "UPI / Bank Transfer"}</strong></p>
            </div>

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Enter Amount to Withdraw (Min ₹100)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-base font-bold text-slate-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    min={100}
                    max={currentBalance}
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full pl-8 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold focus:outline-none focus:border-purple-600"
                    autoFocus
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="w-1/3 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={withdrawing || !withdrawAmount || Number(withdrawAmount) < 100}
                  className="w-2/3 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 disabled:opacity-50"
                >
                  {withdrawing ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Confirm Payout"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
