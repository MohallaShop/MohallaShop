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
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div>
        <h2 className="admin-heading">Merchant Payouts & Settlement</h2>
        <p className="admin-desc admin-margin-top-0-5-15e1b">
          Weekly merchant gross sales, automated 5% platform commission deductions, and net disbursements.
        </p>
      </div>

      <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-sm-grid-cols-3-ab1b2 admin-gap-2-77a2a admin-sm-gap-3-153fd">
        <div className="admin-card admin-padding-2-5-9fe52 admin-sm-p-3-8a6e5">
          <span className="admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec">Gross Merchant Sales</span>
          <div className="admin-font-size-base-4ee73 admin-sm-text-lg-12f38 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-top-0-5-15e1b">₹{totalGross.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-card admin-padding-2-5-9fe52 admin-sm-p-3-8a6e5">
          <span className="admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec">Platform Commission (5%)</span>
          <div className="admin-font-size-base-4ee73 admin-sm-text-lg-12f38 admin-font-bold-69450 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-margin-top-0-5-15e1b">₹{totalCommission.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-card admin-padding-2-5-9fe52 admin-sm-p-3-8a6e5">
          <span className="admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec">Net Disbursable Balance</span>
          <div className="admin-font-size-base-4ee73 admin-sm-text-lg-12f38 admin-font-bold-69450 admin-text-color-blue-600-4c3a8 admin-dark-text-blue-400-dd9ba admin-margin-top-0-5-15e1b">₹{totalNetDue.toLocaleString("en-IN")}</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-overflow-x-auto-1384f admin-padding-bottom-1-569eb admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c">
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
            className={`admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-whitespace-nowrap-e82ae admin-transition-colors-ceb69 admin-cursor-pointer-34516 ${
              statusFilter === tab.id
                ? "admin-background-purple-600-d4dab admin-text-color-white-72a4c admin-box-shadow-xs-cef5b"
                : "admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-hover-bg-slate-50-ec704 admin-dark-hover-bg-slate-700-dff06"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="admin-card admin-overflow-hidden-2cd02">
        {loading ? (
          <div className="admin-padding-8-845f5 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading payout balances...</div>
        ) : displayedPayouts.length === 0 ? (
          <div className="admin-padding-12-16a58 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">No payout records matching this filter.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-display-block-0214b admin-md-hidden-e477a admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
              {displayedPayouts.map((p) => (
                <div key={p.sellerId} className="admin-padding-2-7660b admin-sm-p-2-5-5b444 admin-vertical-space-1-5-5a250 admin-hover-bg-slate-50-50-c63a0 admin-dark-hover-bg-slate-800-40-b1c92">
                  <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-gap-2-77a2a">
                    <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57">
                      <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-font-size-12px-69cdf admin-truncate-f283e">{p.storeName}</div>
                      <div className="admin-font-size-9-5px-0a1f8 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e admin-margin-top-0-5-15e1b">
                        {p.sellerName} · {p.ordersCount} orders
                      </div>
                    </div>
                    <StatusBadge status={p.status} size="sm" />
                  </div>

                  <div className="admin-display-grid-f3c54 admin-grid-cols-3-be2e8 admin-gap-1-5-58284 admin-padding-1-5-cd009 admin-background-slate-50-f97e9 admin-dark-bg-slate-800-60-40905 admin-border-radius-md-421ac admin-font-size-10px-1dc57">
                    <div>
                      <span className="admin-font-size-8-5px-68d75 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">Gross</span>
                      <span className="admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">₹{p.grossSales}</span>
                    </div>
                    <div>
                      <span className="admin-font-size-8-5px-68d75 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">Fee (5%)</span>
                      <span className="admin-font-semibold-e83a7 admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de">-₹{p.commission}</span>
                    </div>
                    <div>
                      <span className="admin-font-size-8-5px-68d75 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-font-semibold-e83a7 admin-display-block-0214b">Net Due</span>
                      <span className="admin-font-bold-69450 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641">₹{p.netPayout}</span>
                    </div>
                  </div>

                  <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-10px-1dc57 admin-padding-top-1-6b7d6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
                    <div className="admin-font-size-9px-e0988 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-mono-0e657 admin-truncate-f283e admin-max-width-60-897d4">
                      {p.bankName} · {p.accountNumber}
                    </div>
                    <button
                      onClick={() => handleOpenProcess(p)}
                      disabled={p.netPayout === 0}
                      className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-hover-bg-emerald-50-8d177 admin-dark-hover-bg-emerald-950-40-2d04c admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-300-66f42 admin-dark-border-emerald-800-1e2c8 admin-disabled-opacity-40-765ae admin-disabled-cursor-not-allowed-5f533 admin-cursor-pointer-34516 admin-transition-colors-ceb69"
                    >
                      Disburse Payout
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-display-none-99d72 admin-md-block-9d60b admin-overflow-x-auto-1384f">
              <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                <thead>
                  <tr className="admin-background-slate-50-f97e9 admin-dark-bg-slate-900-80-96db0 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-10-5px-b486a">
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Store & Merchant</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Gross Sales</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Commission (5%)</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Net Due</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Bank / UPI Destination</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">Status</th>
                    <th className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">Action</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-60-8c28e admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {displayedPayouts.map((p) => (
                    <tr key={p.sellerId} className="admin-hover-bg-slate-50-70-94624 admin-dark-hover-bg-slate-800-40-b1c92 admin-transition-colors-ceb69">
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{p.storeName}</div>
                        <div className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">{p.sellerName} · {p.ordersCount} orders</div>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">
                        ₹{p.grossSales.toLocaleString("en-IN")}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-medium-2689f">
                        -₹{p.commission.toLocaleString("en-IN")}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-font-bold-69450 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641">
                        ₹{p.netPayout.toLocaleString("en-IN")}
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <div className="admin-font-medium-2689f admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">{p.bankName}</div>
                        <div className="admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">{p.accountNumber} ({p.ifscCode})</div>
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5">
                        <StatusBadge status={p.status} size="sm" />
                      </td>
                      <td className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-5-e7ee5 admin-text-color-right-308fc">
                        <button
                          onClick={() => handleOpenProcess(p)}
                          disabled={p.netPayout === 0}
                          className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-300-97840 admin-hover-bg-emerald-50-8d177 admin-dark-hover-bg-emerald-950-40-2d04c admin-border-radius-07389 admin-border-ca6bc admin-border-emerald-300-66f42 admin-dark-border-emerald-800-1e2c8 admin-disabled-opacity-40-765ae admin-disabled-cursor-not-allowed-5f533 admin-cursor-pointer-34516 admin-transition-colors-ceb69"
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
        <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-4-8e634 admin-background-slate-900-60-17b6d admin-backdrop-blur-xs-1839a">
          <div className="admin-width-full-6da6a admin-max-width-md-9794a admin-background-white-5e10c admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-box-shadow-2xl-14e46 admin-padding-5-c07e5 admin-vertical-space-4-3e7ce">
            <div className="admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22 admin-border-b-65fdb admin-border-slate-100-e4888 admin-padding-bottom-3-7fcf9">
              <div>
                <h3 className="admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-font-size-sm-fc747">Disburse Merchant Payout</h3>
                <p className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-margin-top-0-5-15e1b">{selectedPayout.storeName} ({selectedPayout.sellerName})</p>
              </div>
              <button onClick={() => setSelectedPayout(null)} className="admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506">
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmProcess} className="admin-vertical-space-3-6ed54 admin-font-size-xs-35909">
              <div className="admin-padding-3-5-56796 admin-background-emerald-50-d01e7 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-emerald-100-38fd2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                <span className="admin-text-color-emerald-900-bc1d1 admin-font-medium-2689f">Net Disbursable Amount:</span>
                <span className="admin-font-size-lg-42536 admin-font-bold-69450 admin-text-color-emerald-700-cf2c3">₹{selectedPayout.netPayout}</span>
              </div>

              <div className="admin-padding-3-eb6e8 admin-background-slate-50-f97e9 admin-border-radius-lg-5f22e admin-vertical-space-1-da7c3 admin-text-color-slate-600-2d6fb">
                <div>Bank: <strong className="admin-text-color-slate-900-f5f13">{selectedPayout.bankName}</strong></div>
                <div>Account: <strong className="admin-font-mono-0e657 admin-text-color-slate-900-f5f13">{selectedPayout.accountNumber}</strong></div>
                <div>IFSC: <strong className="admin-font-mono-0e657 admin-text-color-slate-900-f5f13">{selectedPayout.ifscCode}</strong></div>
                {selectedPayout.upiId && <div>UPI: <strong className="admin-font-mono-0e657 admin-text-color-slate-900-f5f13">{selectedPayout.upiId}</strong></div>}
              </div>

              <div>
                <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">
                  Bank Reference / UTR Number *
                </label>
                <input
                  type="text"
                  value={refNumber}
                  onChange={(e) => setRefNumber(e.target.value)}
                  required
                  className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-font-mono-0e657 admin-text-color-slate-900-f5f13 admin-font-bold-69450"
                />
              </div>

              <div>
                <label className="admin-display-block-0214b admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-margin-bottom-1-65281">Audit Settlement Note</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="admin-width-full-6da6a admin-padding-2-7660b admin-background-slate-50-f97e9 admin-border-ca6bc admin-border-slate-200-52f4d admin-border-radius-07389 admin-text-color-slate-900-f5f13"
                />
              </div>

              <div className="admin-padding-top-3-ce335 admin-border-t-b950d admin-border-slate-100-e4888 admin-display-flex-60fbb admin-justify-content-end-77c08 admin-gap-2-77a2a">
                <button
                  type="button"
                  onClick={() => setSelectedPayout(null)}
                  className="admin-padding-inline-3-0e17f admin-padding-block-1-5-ec009 admin-background-slate-100-34d54 admin-text-color-slate-700-bcbca admin-border-radius-07389 admin-font-medium-2689f"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-padding-inline-4-f0fae admin-padding-block-1-5-ec009 admin-background-emerald-600-0e4e3 admin-text-color-white-72a4c admin-border-radius-07389 admin-font-bold-69450 admin-hover-bg-emerald-700-5e6d7 admin-box-shadow-xs-cef5b"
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
