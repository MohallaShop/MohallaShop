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
    <div className="admin-payouts-page__section-d97718c">
      <div>
        <h2 className="admin-heading">Merchant Payouts & Settlement</h2>
        <p className="admin-payouts-page__body-text-e5af03f admin-desc">
          Weekly merchant gross sales, automated 5% platform commission deductions, and net disbursements.
        </p>
      </div>

      <div className="admin-payouts-page__layout-1184fa5">
        <div className="admin-payouts-page__section-1d4147a admin-card">
          <span className="admin-payouts-page__text-c363327">Gross Merchant Sales</span>
          <div className="admin-payouts-page__section-6ef0cfc">₹{totalGross.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-payouts-page__section-1d4147a admin-card">
          <span className="admin-payouts-page__text-c363327">Platform Commission (5%)</span>
          <div className="admin-payouts-page__section-841382a">₹{totalCommission.toLocaleString("en-IN")}</div>
        </div>
        <div className="admin-payouts-page__section-1d4147a admin-card">
          <span className="admin-payouts-page__text-c363327">Net Disbursable Balance</span>
          <div className="admin-payouts-page__section-eebeacd">₹{totalNetDue.toLocaleString("en-IN")}</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="admin-payouts-page__layout-1d7ca28">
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
            className={`admin-payouts-page__action-a474a00 ${
              statusFilter === tab.id
                ? "admin-payouts-page__action-8b102b1"
                : "admin-payouts-page__action-2533923"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="admin-payouts-page__section-c1a3b47 admin-card">
        {loading ? (
          <div className="admin-payouts-page__section-8d57b9b">Loading payout balances...</div>
        ) : displayedPayouts.length === 0 ? (
          <div className="admin-payouts-page__section-5e5cd6d">No payout records matching this filter.</div>
        ) : (
          <>
            {/* Mobile View */}
            <div className="admin-payouts-page__section-4a5ea7e">
              {displayedPayouts.map((p) => (
                <div key={p.sellerId} className="admin-payouts-page__section-888107d">
                  <div className="admin-payouts-page__layout-a5e75b2">
                    <div className="admin-payouts-page__section-d76f5d7">
                      <div className="admin-payouts-page__section-381196b">{p.storeName}</div>
                      <div className="admin-payouts-page__section-2b3f8c0">
                        {p.sellerName} · {p.ordersCount} orders
                      </div>
                    </div>
                    <StatusBadge status={p.status} size="sm" />
                  </div>

                  <div className="admin-payouts-page__layout-f0b7645">
                    <div>
                      <span className="admin-payouts-page__text-967b974">Gross</span>
                      <span className="admin-payouts-page__text-fdeaacc">₹{p.grossSales}</span>
                    </div>
                    <div>
                      <span className="admin-payouts-page__text-967b974">Fee (5%)</span>
                      <span className="admin-payouts-page__text-eec959c">-₹{p.commission}</span>
                    </div>
                    <div>
                      <span className="admin-payouts-page__text-967b974">Net Due</span>
                      <span className="admin-payouts-page__text-a16d8ce">₹{p.netPayout}</span>
                    </div>
                  </div>

                  <div className="admin-payouts-page__layout-1fef160">
                    <div className="admin-payouts-page__section-39e261d">
                      {p.bankName} · {p.accountNumber}
                    </div>
                    <button
                      onClick={() => handleOpenProcess(p)}
                      disabled={p.netPayout === 0}
                      className="admin-payouts-page__action-b5973cc"
                    >
                      Disburse Payout
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="admin-payouts-page__section-d2f4d95">
              <table className="admin-payouts-page__table-cd6c829">
                <thead>
                  <tr className="admin-payouts-page__row-90730bb">
                    <th className="admin-payouts-page__column-heading-49374d2">Store & Merchant</th>
                    <th className="admin-payouts-page__column-heading-49374d2">Gross Sales</th>
                    <th className="admin-payouts-page__column-heading-49374d2">Commission (5%)</th>
                    <th className="admin-payouts-page__column-heading-49374d2">Net Due</th>
                    <th className="admin-payouts-page__column-heading-49374d2">Bank / UPI Destination</th>
                    <th className="admin-payouts-page__column-heading-49374d2">Status</th>
                    <th className="admin-payouts-page__column-heading-aa4e923">Action</th>
                  </tr>
                </thead>
                <tbody className="admin-payouts-page__tbody-3a64428">
                  {displayedPayouts.map((p) => (
                    <tr key={p.sellerId} className="admin-payouts-page__row-95f52e7">
                      <td className="admin-payouts-page__cell-d4a7072">
                        <div className="admin-payouts-page__section-6d8d5ab">{p.storeName}</div>
                        <div className="admin-payouts-page__section-13ffca4">{p.sellerName} · {p.ordersCount} orders</div>
                      </td>
                      <td className="admin-payouts-page__cell-81ac98e">
                        ₹{p.grossSales.toLocaleString("en-IN")}
                      </td>
                      <td className="admin-payouts-page__cell-bad39ef">
                        -₹{p.commission.toLocaleString("en-IN")}
                      </td>
                      <td className="admin-payouts-page__cell-56b1ef2">
                        ₹{p.netPayout.toLocaleString("en-IN")}
                      </td>
                      <td className="admin-payouts-page__cell-d4a7072">
                        <div className="admin-payouts-page__section-2938aae">{p.bankName}</div>
                        <div className="admin-payouts-page__section-900c6f2">{p.accountNumber} ({p.ifscCode})</div>
                      </td>
                      <td className="admin-payouts-page__cell-d4a7072">
                        <StatusBadge status={p.status} size="sm" />
                      </td>
                      <td className="admin-payouts-page__cell-2b3ce0b">
                        <button
                          onClick={() => handleOpenProcess(p)}
                          disabled={p.netPayout === 0}
                          className="admin-payouts-page__action-09485c7"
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
        <div className="admin-payouts-page__layout-c802f8f">
          <div className="admin-payouts-page__panel-5565e11">
            <div className="admin-payouts-page__layout-fbb082e">
              <div>
                <h3 className="admin-payouts-page__heading-50213b9">Disburse Merchant Payout</h3>
                <p className="admin-payouts-page__body-text-4047219">{selectedPayout.storeName} ({selectedPayout.sellerName})</p>
              </div>
              <button onClick={() => setSelectedPayout(null)} className="admin-payouts-page__action-1126627">
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmProcess} className="admin-payouts-page__form-2ee86e7">
              <div className="admin-payouts-page__layout-9df925f">
                <span className="admin-payouts-page__text-5a08bd2">Net Disbursable Amount:</span>
                <span className="admin-payouts-page__text-9919a5d">₹{selectedPayout.netPayout}</span>
              </div>

              <div className="admin-payouts-page__panel-847bddf">
                <div>Bank: <strong className="admin-payouts-page__strong-fe684ad">{selectedPayout.bankName}</strong></div>
                <div>Account: <strong className="admin-payouts-page__strong-38162f8">{selectedPayout.accountNumber}</strong></div>
                <div>IFSC: <strong className="admin-payouts-page__strong-38162f8">{selectedPayout.ifscCode}</strong></div>
                {selectedPayout.upiId && <div>UPI: <strong className="admin-payouts-page__strong-38162f8">{selectedPayout.upiId}</strong></div>}
              </div>

              <div>
                <label className="admin-payouts-page__field-label-1a926ab">
                  Bank Reference / UTR Number *
                </label>
                <input
                  type="text"
                  value={refNumber}
                  onChange={(e) => setRefNumber(e.target.value)}
                  required
                  className="admin-payouts-page__field-58d39bc"
                />
              </div>

              <div>
                <label className="admin-payouts-page__field-label-1a926ab">Audit Settlement Note</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="admin-payouts-page__field-6815599"
                />
              </div>

              <div className="admin-payouts-page__layout-2c3bdc5">
                <button
                  type="button"
                  onClick={() => setSelectedPayout(null)}
                  className="admin-payouts-page__action-93183ed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-payouts-page__action-7d84a20"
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
