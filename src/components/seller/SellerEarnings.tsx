import React, { useState } from "react";
import type { SellerOrder, SellerEarningTransaction } from "@/types/seller";

interface SellerEarningsProps {
  orders?: SellerOrder[];
  shopId?: number;
  seller?: any;
}

export const SellerEarnings: React.FC<SellerEarningsProps> = ({ orders = [] }) => {
  const safeOrders = Array.isArray(orders) ? orders : [];
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Calculate real metrics from orders
  const deliveredOrders = safeOrders.filter(
    (o) => o.order_status === "delivered" || o.order_status === "completed"
  );
  const totalSales = deliveredOrders.reduce((acc, o) => acc + (o.total || 0), 0);

  const pendingOrders = safeOrders.filter(
    (o) => o.order_status === "placed" || o.order_status === "pending" || o.order_status === "preparing" || o.order_status === "ready"
  );
  const pendingAmount = pendingOrders.reduce((acc, o) => acc + (o.total || 0), 0);

  const availableAmount = Math.max(0, Math.round(totalSales * 0.95)); // 95% available for payout
  const paidAmount = totalSales > availableAmount ? totalSales - availableAmount : 0;

  // Generate real transactions from orders
  const transactions: SellerEarningTransaction[] = safeOrders.map((o) => {
    const isDelivered = o.order_status === "delivered" || o.order_status === "completed";
    const gross = o.total || 0;
    const fee = 0; // 0% initial commission as specified

    let txStatus: "pending" | "processing" | "paid" | "failed" = "pending";
    if (isDelivered) {
      txStatus = o.payment_status === "paid" ? "paid" : "processing";
    } else if (o.order_status === "cancelled") {
      txStatus = "failed";
    }

    return {
      id: `TXN-${o.id}-${o.order_number || "ORD"}`,
      date: o.created_at || "Recent",
      order_id: o.order_number || `MM-${o.id}`,
      gross_amount: gross,
      platform_fee: fee,
      net_amount: gross - fee,
      status: txStatus,
    };
  });

  const filteredTransactions = transactions.filter((t) => {
    if (statusFilter === "all") return true;
    return t.status === statusFilter;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
            Earnings & Payout Overview
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Track daily gross order revenue, settled payouts, and net bank deposits.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#EDE9FE] text-[#4C1D95] font-bold text-xs">
          <span>✓</span> 0% MohallaShop Commission Active
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-xs text-[#64748B] font-semibold">Total Gross Sales</span>
          <div className="text-2xl font-black font-display text-[#1E1B4B] mt-1">
            ₹{totalSales.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">From {deliveredOrders.length} completed orders</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-xs text-[#D97706] font-semibold">Pending Processing</span>
          <div className="text-2xl font-black font-display text-[#D97706] mt-1">
            ₹{pendingAmount.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">{pendingOrders.length} active orders</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-xs text-[#5B21F5] font-semibold">Available for Payout</span>
          <div className="text-2xl font-black font-display text-[#5B21F5] mt-1">
            ₹{availableAmount.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#5B21F5] mt-1">✓ Ready for daily bank transfer</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-xs text-[#5B21F5] font-semibold">Total Paid to Bank</span>
          <div className="text-2xl font-black font-display text-[#5B21F5] mt-1">
            ₹{paidAmount.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#64748B] mt-1">Settled to verified account</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {(["all", "paid", "processing", "pending", "failed"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              statusFilter === st
                ? "bg-[#5B21F5] text-white shadow-2xs font-bold"
                : "bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
            }`}
          >
            {st === "all" ? "All Transactions" : st.charAt(0).toUpperCase() + st.slice(1)}
          </button>
        ))}
      </div>

      {/* Transactions Table */}
      {filteredTransactions.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#E2E8F0] shadow-xs">
          <div className="text-3xl mb-2">💰</div>
          <h3 className="font-bold text-sm text-[#1E1B4B]">No transactions in this view</h3>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto mt-1">
            Order settlements will appear here as soon as orders are placed and delivered.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E2E8F0] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B] font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Date & Time</th>
                  <th className="py-3.5 px-4">Order ID</th>
                  <th className="py-3.5 px-4">Gross Revenue</th>
                  <th className="py-3.5 px-4">Platform Fee</th>
                  <th className="py-3.5 px-4">Net Payout</th>
                  <th className="py-3.5 px-4 text-right">Payout Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                    <td className="py-3 px-4 font-medium text-[#64748B]">{tx.date}</td>
                    <td className="py-3 px-4 font-mono font-bold text-[#1E1B4B]">{tx.order_id}</td>
                    <td className="py-3 px-4 font-bold text-[#1E1B4B]">₹{tx.gross_amount}</td>
                    <td className="py-3 px-4 text-[#5B21F5] font-medium">₹{tx.platform_fee} (0%)</td>
                    <td className="py-3 px-4 font-black text-[#5B21F5]">₹{tx.net_amount}</td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          tx.status === "paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : tx.status === "processing"
                            ? "bg-blue-50 text-blue-700"
                            : tx.status === "pending"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {tx.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
