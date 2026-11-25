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
import type { Rider, RiderEarningsData } from "@rider/types/rider";
import { fetchRiderEarnings, requestRiderPayout } from "@rider/lib/riderApi";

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
    <div className="riderriderearnings__container-001">
      {/* ──────────────────────────────────────────────────────────────────────────
          MAIN WALLET BALANCE CARD
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderearnings__container-002">
        <div className="riderriderearnings__layout-001">
          <span className="riderriderearnings__text-001">
            Available Wallet Balance
          </span>
          <span className="riderriderearnings__status-badge-001">
            Instant IMPS Transfer
          </span>
        </div>

        <h2 className="riderriderearnings__heading-001">
          ₹{currentBalance}
        </h2>

        {/* Shift summary metrics */}
        <div className="riderriderearnings__grid-001">
          <div>
            <p className="riderriderearnings__copy-001">Today's Shift Earning</p>
            <p className="riderriderearnings__copy-002">₹{todayEarned}</p>
          </div>
          <div>
            <p className="riderriderearnings__copy-001">Lifetime Earnings</p>
            <p className="riderriderearnings__copy-003">₹{totalEarned}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowWithdrawModal(true)}
          disabled={currentBalance < 100}
          className="riderriderearnings__action-button-001"
        >
          <ArrowDownLeft className="riderriderearnings__arrowdownleft-001" />
          <span>Withdraw to UPI / Bank Account</span>
        </button>
      </div>

      {error && (
        <div className="riderriderearnings__layout-002">
          <AlertCircle className="riderriderearnings__alertcircle-001" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="riderriderearnings__layout-003">
          <CheckCircle2 className="riderriderearnings__checkcircle2-001" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          PAYOUT RATE & INCENTIVE DETAILS
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderearnings__card-001">
        <h3 className="riderriderearnings__heading-002">
          <Coins className="riderriderearnings__coins-001" />
          Earnings Rate Card (Morena Sector)
        </h3>

        <div className="riderriderearnings__grid-002">
          <div className="riderriderearnings__container-003">
            <span className="riderriderearnings__text-002">Base Pay</span>
            <span className="riderriderearnings__text-003">₹30</span>
            <span className="riderriderearnings__text-004">Per order</span>
          </div>
          <div className="riderriderearnings__container-003">
            <span className="riderriderearnings__text-002">Distance</span>
            <span className="riderriderearnings__text-003">₹5/km</span>
            <span className="riderriderearnings__text-004">After 1.5 km</span>
          </div>
          <div className="riderriderearnings__container-003">
            <span className="riderriderearnings__text-002">Hex Surge</span>
            <span className="riderriderearnings__text-005">+₹15</span>
            <span className="riderriderearnings__text-004">Peak hours</span>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          RECENT TRIP EARNINGS LEDGER
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderearnings__card-002">
        <div className="riderriderearnings__layout-004">
          <h3 className="riderriderearnings__heading-002">
            <History className="riderriderearnings__history-001" />
            Recent Trips History
          </h3>
          <span className="riderriderearnings__text-006">
            {data?.ledger?.length || 0} Transactions
          </span>
        </div>

        {data?.ledger && data.ledger.length > 0 ? (
          <div className="riderriderearnings__container-004">
            {data.ledger.slice(0, 6).map((entry) => (
              <div
                key={entry.id}
                className="riderriderearnings__layout-005"
              >
                <div className="riderriderearnings__layout-006">
                  <div className="riderriderearnings__layout-007">
                    <ArrowDownLeft className="riderriderearnings__arrowdownleft-002" />
                  </div>
                  <div>
                    <p className="riderriderearnings__copy-004">
                      {entry.description || "Delivery Payout"}
                    </p>
                    <span className="riderriderearnings__text-007">
                      {new Date(entry.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
                <div className="riderriderearnings__container-005">
                  <span className="riderriderearnings__text-008">
                    +₹{entry.amount}
                  </span>
                  <span className="riderriderearnings__text-009">Bal: ₹{entry.balance_after}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="riderriderearnings__copy-005">
            No completed trip earnings yet today. Complete your first delivery to see ledger credits!
          </p>
        )}
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          INSTANT WITHDRAWAL MODAL
      ────────────────────────────────────────────────────────────────────────── */}
      {showWithdrawModal && (
        <div className="riderriderearnings__overlay-001 animate-fade-in">
          <div className="riderriderearnings__card-003">
            <div className="riderriderearnings__layout-008">
              <h3 className="riderriderearnings__heading-003">
                <Wallet className="riderriderearnings__wallet-001" />
                Instant Wallet Withdrawal
              </h3>
              <button
                type="button"
                onClick={() => setShowWithdrawModal(false)}
                className="riderriderearnings__action-button-002"
              >
                <X className="riderriderearnings__x-001" />
              </button>
            </div>

            <div>
              <span className="riderriderearnings__text-010">Available Balance:</span>
              <span className="riderriderearnings__text-011">
                ₹{currentBalance}
              </span>
            </div>

            <form onSubmit={handleWithdraw} className="riderriderearnings__form-001">
              <div>
                <label className="riderriderearnings__field-label-001">
                  Enter Amount to Withdraw (Min ₹100)
                </label>
                <div className="riderriderearnings__container-006">
                  <span className="riderriderearnings__text-012">₹</span>
                  <input
                    type="number"
                    min={100}
                    max={currentBalance}
                    required
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder="e.g. 250"
                    className="riderriderearnings__form-field-001"
                    autoFocus
                  />
                </div>
              </div>

              {/* Quick amount chips */}
              <div className="riderriderearnings__layout-009">
                {[100, 200, 500, currentBalance].map((amt, idx) => (
                  <button
                    type="button"
                    key={idx}
                    disabled={amt > currentBalance}
                    onClick={() => setWithdrawAmount(String(amt))}
                    className="riderriderearnings__primary-button-001"
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>

              <div className="riderriderearnings__container-007">
                <span className="riderriderearnings__text-013">Payout Destination:</span>
                <span className="riderriderearnings__text-014">{upiDestination}</span>
              </div>

              <div className="riderriderearnings__layout-010">
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="riderriderearnings__action-button-003"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={withdrawing || !withdrawAmount}
                  className="riderriderearnings__success-button-001"
                >
                  {withdrawing ? (
                    <RefreshCw className="riderriderearnings__refreshcw-001" />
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
