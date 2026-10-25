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
  History,
  Calendar,
  Sparkles,
  HelpCircle,
  X,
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
      setError("Minimum instant withdrawal amount is ₹100.");
      return;
    }

    const available = data?.wallet_balance ?? rider.wallet_balance ?? 0;
    if (amount > available) {
      setError(`Requested amount exceeds available balance (₹${available}).`);
      return;
    }

    setError(null);
    setWithdrawing(true);
    try {
      const res = await requestRiderPayout(amount);
      if (res.success) {
        setSuccessMsg(res.message || `₹${amount} withdrawal request submitted successfully!`);
        setShowWithdrawModal(false);
        setWithdrawAmount("");
        loadEarnings();
        onRefreshRider();
        setTimeout(() => setSuccessMsg(null), 4000);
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
  const upiDestination = rider.upi_id || rider.bank_account_number || "Default UPI Account";

  return (
    <div className="max-w-md mx-auto px-4 py-3 w-full space-y-4 pb-20">
      {/* ──────────────────────────────────────────────────────────────────────────
          MAIN WALLET BALANCE CARD
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-purple-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-5 shadow-xl border border-purple-500/30">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold text-purple-200">
            Available Wallet Balance
          </span>
          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-500/30">
            Instant IMPS Transfer
          </span>
        </div>

        <h2 className="text-3xl font-black text-white tracking-tight">
          ₹{currentBalance}
        </h2>

        {/* Shift summary metrics */}
        <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/10 text-xs">
          <div>
            <p className="text-purple-300 text-[11px]">Today's Shift Earning</p>
            <p className="text-base font-black text-amber-400">₹{todayEarned}</p>
          </div>
          <div>
            <p className="text-purple-300 text-[11px]">Lifetime Earnings</p>
            <p className="text-base font-black text-emerald-400">₹{totalEarned}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowWithdrawModal(true)}
          disabled={currentBalance < 100}
          className="w-full mt-3 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95"
        >
          <ArrowDownLeft className="w-4 h-4" />
          <span>Withdraw to UPI / Bank Account</span>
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

      {/* ──────────────────────────────────────────────────────────────────────────
          PAYOUT RATE & INCENTIVE DETAILS
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-2.5">
        <h3 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
          <Coins className="w-3.5 h-3.5 text-purple-600" />
          Earnings Rate Card (Morena Sector)
        </h3>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60">
            <span className="text-[10px] text-slate-500 block">Base Pay</span>
            <span className="font-black text-slate-900 dark:text-white text-sm">₹30</span>
            <span className="text-[9px] text-slate-400 block">Per order</span>
          </div>
          <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60">
            <span className="text-[10px] text-slate-500 block">Distance</span>
            <span className="font-black text-slate-900 dark:text-white text-sm">₹5/km</span>
            <span className="text-[9px] text-slate-400 block">After 1.5 km</span>
          </div>
          <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60">
            <span className="text-[10px] text-slate-500 block">Hex Surge</span>
            <span className="font-black text-amber-500 text-sm">+₹15</span>
            <span className="text-[9px] text-slate-400 block">Peak hours</span>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          RECENT TRIP EARNINGS LEDGER
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-purple-600" />
            Recent Trips History
          </h3>
          <span className="text-[10px] text-slate-500 font-semibold">
            {data?.ledger?.length || 0} Transactions
          </span>
        </div>

        {data?.ledger && data.ledger.length > 0 ? (
          <div className="space-y-2">
            {data.ledger.slice(0, 6).map((entry) => (
              <div
                key={entry.id}
                className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl flex items-center justify-between text-xs border border-slate-200 dark:border-slate-700/60"
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white leading-tight">
                      {entry.description || "Delivery Payout"}
                    </p>
                    <span className="text-[10px] text-slate-500">
                      {new Date(entry.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-black text-emerald-600 dark:text-emerald-400 block">
                    +₹{entry.amount}
                  </span>
                  <span className="text-[10px] text-slate-400">Bal: ₹{entry.balance_after}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 py-3 text-center">
            No completed trip earnings yet today. Complete your first delivery to see ledger credits!
          </p>
        )}
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          INSTANT WITHDRAWAL MODAL
      ────────────────────────────────────────────────────────────────────────── */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-purple-600" />
                Instant Wallet Withdrawal
              </h3>
              <button
                type="button"
                onClick={() => setShowWithdrawModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <span className="text-xs text-slate-500 block">Available Balance:</span>
              <span className="text-xl font-black text-slate-900 dark:text-white">
                ₹{currentBalance}
              </span>
            </div>

            <form onSubmit={handleWithdraw} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Enter Amount to Withdraw (Min ₹100)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 font-bold text-slate-400 text-sm">₹</span>
                  <input
                    type="number"
                    min={100}
                    max={currentBalance}
                    required
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="e.g. 250"
                    className="w-full pl-8 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:outline-none focus:border-purple-600"
                    autoFocus
                  />
                </div>
              </div>

              {/* Quick amount chips */}
              <div className="flex gap-2">
                {[100, 200, 500, currentBalance].map((amt, idx) => (
                  <button
                    type="button"
                    key={idx}
                    disabled={amt > currentBalance}
                    onClick={() => setWithdrawAmount(String(amt))}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-purple-50 text-slate-700 dark:text-slate-300 text-[11px] font-bold border border-slate-200 dark:border-slate-700 disabled:opacity-30"
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>

              <div className="p-3 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40 rounded-xl text-xs text-purple-900 dark:text-purple-300 space-y-0.5">
                <span className="font-bold block">Payout Destination:</span>
                <span className="font-mono text-[11px] block">{upiDestination}</span>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="w-1/3 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={withdrawing || !withdrawAmount}
                  className="w-2/3 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-white font-extrabold rounded-xl text-xs shadow-md transition-all disabled:opacity-50"
                >
                  {withdrawing ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin mx-auto" />
                  ) : (
                    "Confirm Withdrawal"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default RiderEarnings;
