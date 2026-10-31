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
    <div className="rider-maximum-width-md rider-margin-inline-auto rider-padding-inline-4 rider-padding-block-3 rider-width-full rider-children-space-block-4 rider-padding-bottom-20">
      {/* ──────────────────────────────────────────────────────────────────────────
          MAIN WALLET BALANCE CARD
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-background-gradient-to-br rider-gradient-from-purple-900 rider-gradient-via-indigo-950 rider-gradient-to-slate-900 rider-text-color-white rider-border-radius- rider-padding-5 rider-box-shadow--2d786c rider-border-width-default rider-style-border-purple-500-30">
        <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-margin-bottom-1-5">
          <span className="rider-font-size- rider-font-weight-semibold rider-text-color-purple-200">
            Available Wallet Balance
          </span>
          <span className="rider-background-emerald-500-20 rider-text-color-emerald-300 rider-font-size--70785d rider-font-weight-black rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--756c6c rider-border-width-default rider-style-border-emerald-500-30">
            Instant IMPS Transfer
          </span>
        </div>

        <h2 className="rider-font-size--33786c rider-font-weight-black rider-text-color-white rider-letter-spacing-tight">
          ₹{currentBalance}
        </h2>

        {/* Shift summary metrics */}
        <div className="rider-display-grid rider-grid-columns-2 rider-gap-2 rider-margin-top-3 rider-padding-top-3 rider-border-top-width-default rider-style-border-white-10 rider-font-size-">
          <div>
            <p className="rider-text-color-purple-300 rider-font-size--70785d">Today's Shift Earning</p>
            <p className="rider-font-size--617365 rider-font-weight-black rider-text-color-amber-400">₹{todayEarned}</p>
          </div>
          <div>
            <p className="rider-text-color-purple-300 rider-font-size--70785d">Lifetime Earnings</p>
            <p className="rider-font-size--617365 rider-font-weight-black rider-text-color-emerald-400">₹{totalEarned}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowWithdrawModal(true)}
          disabled={currentBalance < 100}
          className="rider-width-full rider-margin-top-3 rider-padding-block-3 rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-hover-gradient-from-amber-300 rider-hover-gradient-to-amber-400 rider-text-color-slate-950 rider-font-weight-black rider-border-radius--2d786c rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-box-shadow--2d6c67 rider-box-shadow--2f3230 rider-disabled-opacity-50 rider-disabled-cursor-not-allowed rider-transition-all rider-style-transform rider-active-transform-scale-95"
        >
          <ArrowDownLeft className="rider-width-4 rider-height-4" />
          <span>Withdraw to UPI / Bank Account</span>
        </button>
      </div>

      {error && (
        <div className="rider-padding-3 rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-30 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-gap-2 rider-font-size- rider-text-color-red-600 rider-dark-theme-text-color-red-400">
          <AlertCircle className="rider-width-4 rider-height-4 rider-flex-shrink-" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="rider-padding-3 rider-background-emerald-500-10 rider-border-width-default rider-style-border-emerald-500-30 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-gap-2 rider-font-size- rider-text-color-emerald-600 rider-dark-theme-text-color-emerald-400">
          <CheckCircle2 className="rider-width-4 rider-height-4 rider-flex-shrink-" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          PAYOUT RATE & INCENTIVE DETAILS
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-padding-4 rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-box-shadow--2d736d rider-children-space-block-2-5">
        <h3 className="rider-font-weight-bold rider-font-size- rider-text-color-slate-900 rider-dark-theme-text-color-white rider-text-transform-uppercase rider-letter-spacing-wider rider-display-flex rider-align-items-center rider-gap-1-5">
          <Coins className="rider-width-3-5 rider-height-3-5 rider-text-color-purple-600" />
          Earnings Rate Card (Morena Sector)
        </h3>

        <div className="rider-display-grid rider-grid-columns-3 rider-gap-2 rider-text-align- rider-font-size-">
          <div className="rider-padding-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800-60 rider-border-radius--2d786c rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700-60">
            <span className="rider-font-size--70785d rider-text-color-slate-500 rider-display-block">Base Pay</span>
            <span className="rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white rider-font-size--2d736d">₹30</span>
            <span className="rider-font-size--70785d rider-text-color-slate-400 rider-display-block">Per order</span>
          </div>
          <div className="rider-padding-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800-60 rider-border-radius--2d786c rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700-60">
            <span className="rider-font-size--70785d rider-text-color-slate-500 rider-display-block">Distance</span>
            <span className="rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white rider-font-size--2d736d">₹5/km</span>
            <span className="rider-font-size--70785d rider-text-color-slate-400 rider-display-block">After 1.5 km</span>
          </div>
          <div className="rider-padding-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800-60 rider-border-radius--2d786c rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700-60">
            <span className="rider-font-size--70785d rider-text-color-slate-500 rider-display-block">Hex Surge</span>
            <span className="rider-font-weight-black rider-text-color-amber-500 rider-font-size--2d736d">+₹15</span>
            <span className="rider-font-size--70785d rider-text-color-slate-400 rider-display-block">Peak hours</span>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          RECENT TRIP EARNINGS LEDGER
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-4 rider-box-shadow--2d736d rider-children-space-block-3">
        <div className="rider-display-flex rider-align-items-center rider-justify-content-between">
          <h3 className="rider-font-weight-bold rider-font-size- rider-text-color-slate-900 rider-dark-theme-text-color-white rider-text-transform-uppercase rider-letter-spacing-wider rider-display-flex rider-align-items-center rider-gap-1-5">
            <History className="rider-width-3-5 rider-height-3-5 rider-text-color-purple-600" />
            Recent Trips History
          </h3>
          <span className="rider-font-size--70785d rider-text-color-slate-500 rider-font-weight-semibold">
            {data?.ledger?.length || 0} Transactions
          </span>
        </div>

        {data?.ledger && data.ledger.length > 0 ? (
          <div className="rider-children-space-block-2">
            {data.ledger.slice(0, 6).map((entry) => (
              <div
                key={entry.id}
                className="rider-padding-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800-60 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size- rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700-60"
              >
                <div className="rider-display-flex rider-align-items-center rider-gap-2">
                  <div className="rider-width-7 rider-height-7 rider-border-radius--2d786c rider-background-emerald-500-10 rider-text-color-emerald-600 rider-display-flex rider-align-items-center rider-justify-content-center rider-font-weight-bold">
                    <ArrowDownLeft className="rider-width-3-5 rider-height-3-5" />
                  </div>
                  <div>
                    <p className="rider-font-weight-bold rider-text-color-slate-900 rider-dark-theme-text-color-white rider-line-height-tight">
                      {entry.description || "Delivery Payout"}
                    </p>
                    <span className="rider-font-size--70785d rider-text-color-slate-500">
                      {new Date(entry.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
                <div className="rider-text-align--676874">
                  <span className="rider-font-weight-black rider-text-color-emerald-600 rider-dark-theme-text-color-emerald-400 rider-display-block">
                    +₹{entry.amount}
                  </span>
                  <span className="rider-font-size--70785d rider-text-color-slate-400">Bal: ₹{entry.balance_after}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rider-font-size- rider-text-color-slate-500 rider-padding-block-3 rider-text-align-">
            No completed trip earnings yet today. Complete your first delivery to see ledger credits!
          </p>
        )}
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          INSTANT WITHDRAWAL MODAL
      ────────────────────────────────────────────────────────────────────────── */}
      {showWithdrawModal && (
        <div className="rider-position-fixed rider-inset-0 rider-stacking-order-50 rider-background-black-70 rider-style-backdrop-blur-sm rider-display-flex rider-align-items-center rider-justify-content-center rider-padding-4 rider-animation-fade-in">
          <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-maximum-width-sm rider-width-full rider-children-space-block-3-5 rider-box-shadow- rider-position-relative">
            <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2">
              <h3 className="rider-font-weight-bold rider-font-size--2d736d rider-text-color-slate-900 rider-dark-theme-text-color-white rider-display-flex rider-align-items-center rider-gap-1-5">
                <Wallet className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
                Instant Wallet Withdrawal
              </h3>
              <button
                type="button"
                onClick={() => setShowWithdrawModal(false)}
                className="rider-padding-1 rider-text-color-slate-400 rider-hover-text-color-slate-600 rider-border-radius--2d6c67"
              >
                <X className="rider-width-4 rider-height-4" />
              </button>
            </div>

            <div>
              <span className="rider-font-size- rider-text-color-slate-500 rider-display-block">Available Balance:</span>
              <span className="rider-text-color-xl rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white">
                ₹{currentBalance}
              </span>
            </div>

            <form onSubmit={handleWithdraw} className="rider-children-space-block-3">
              <div>
                <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                  Enter Amount to Withdraw (Min ₹100)
                </label>
                <div className="rider-position-relative">
                  <span className="rider-position-absolute rider-inset-left-3-5 rider-inset-top-2-5 rider-font-weight-bold rider-text-color-slate-400 rider-font-size--2d736d">₹</span>
                  <input
                    type="number"
                    min={100}
                    max={currentBalance}
                    required
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="e.g. 250"
                    className="rider-width-full rider-padding-left-8 rider-padding-right-4 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size--2d736d rider-font-weight-bold rider-focus-outline-none rider-focus-style-border-purple-600"
                    autoFocus
                  />
                </div>
              </div>

              {/* Quick amount chips */}
              <div className="rider-display-flex rider-gap-2">
                {[100, 200, 500, currentBalance].map((amt, idx) => (
                  <button
                    type="button"
                    key={idx}
                    disabled={amt > currentBalance}
                    onClick={() => setWithdrawAmount(String(amt))}
                    className="rider-padding-inline-2-5 rider-padding-block-1 rider-border-radius--2d6c67 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-hover-background-purple-50 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-size--70785d rider-font-weight-bold rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-disabled-opacity-30"
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>

              <div className="rider-padding-3 rider-background-purple-50 rider-dark-theme-background-purple-950-20 rider-border-width-default rider-style-border-purple-200 rider-dark-theme-style-border-purple-900-40 rider-border-radius--2d786c rider-font-size- rider-text-color-purple-900 rider-dark-theme-text-color-purple-300 rider-children-space-block-0-5">
                <span className="rider-font-weight-bold rider-display-block">Payout Destination:</span>
                <span className="rider-font-family- rider-font-size--70785d rider-display-block">{upiDestination}</span>
              </div>

              <div className="rider-display-flex rider-gap-2 rider-padding-top-1">
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="rider-width-1-3 rider-padding-block-2-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={withdrawing || !withdrawAmount}
                  className="rider-width-2-3 rider-padding-block-2-5 rider-background-gradient-to-r rider-gradient-from-emerald-500 rider-gradient-to-teal-600 rider-hover-gradient-from-emerald-400 rider-text-color-white rider-font-weight-extrabold rider-border-radius--2d786c rider-font-size- rider-box-shadow--2d6d64 rider-transition-all rider-disabled-opacity-50"
                >
                  {withdrawing ? (
                    <RefreshCw className="rider-width-3-5 rider-height-3-5 rider-animation-spin rider-margin-inline-auto" />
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
