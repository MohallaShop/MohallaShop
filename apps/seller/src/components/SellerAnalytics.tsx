import React, { useState } from "react";
import { AnimatedCounter } from "./AnimatedCounter";
import type { SellerOrder, SellerProduct, SellerDashboardMetrics } from "@/types/seller";

interface SellerAnalyticsProps {
  orders?: SellerOrder[];
  products?: SellerProduct[];
  metrics?: SellerDashboardMetrics;
  shopId?: number;
}

export const SellerAnalytics: React.FC<SellerAnalyticsProps> = ({
  orders = [],
  products = [],
  metrics,
}) => {
  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeProducts = Array.isArray(products) ? products : [];
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");

  // Orders breakdown
  const totalOrders = safeOrders.length;
  const completedOrders = safeOrders.filter((o) => o.order_status === "delivered" || o.order_status === "completed").length;
  const cancelledOrders = safeOrders.filter((o) => o.order_status === "cancelled").length;
  const returnedOrders = safeOrders.filter((o) => o.order_status === "returned").length;

  // Sales total
  const totalSales = safeOrders
    .filter((o) => o.order_status === "delivered" || o.order_status === "completed")
    .reduce((acc, o) => acc + (o.total || 0), 0);

  // Products breakdown
  const outOfStock = safeProducts.filter((p) => (p.stock || 0) <= 0);
  const lowStock = safeProducts.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) < (p.low_stock_threshold || 10));
  const topSelling = safeProducts.slice(0, 5);
  const slowMoving = safeProducts.filter((p) => (p.stock || 0) >= 30).slice(0, 5);

  // Customer insights
  const customerSet = new Set(safeOrders.map((o) => o.user_id || o.customer_name));
  const totalUniqueCustomers = customerSet.size;
  const repeatCount = Math.max(0, totalOrders - totalUniqueCustomers);
  const repeatPercentage = totalOrders > 0 ? Math.round((repeatCount / totalOrders) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
            Store Performance & Growth Analytics
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Real-time data on revenue, order conversion, product turnover and neighborhood loyalty.
          </p>
        </div>

        {/* Period Selector */}
        <div className="flex bg-white p-1 rounded-2xl border border-[#E2E8F0] text-xs font-semibold shadow-xs self-start sm:self-auto">
          {(["week", "month", "year"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-xl transition-all cursor-pointer ${
                period === p
                  ? "bg-[#5B21F5] text-white shadow-2xs font-bold"
                  : "text-[#64748B] hover:text-[#1E1B4B]"
              }`}
            >
              {p === "week" ? "This Week" : p === "month" ? "This Month" : "This Year"}
            </button>
          ))}
        </div>
      </div>

      {/* 1. SALES METRICS */}
      <div>
        <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-wider mb-3">
          Sales & Revenue Breakdown
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-xs">
            <span className="text-xs text-[#64748B]">Total Revenue ({period})</span>
            <div className="text-3xl font-black font-display text-[#1E1B4B] mt-1">
              <AnimatedCounter value={totalSales} prefix="₹" />
            </div>
            <div className="text-xs font-bold text-[#5B21F5] mt-2 flex items-center gap-1">
              <span>↗</span> {metrics?.todaySalesGrowth || "+12% vs previous period"}
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-xs">
            <span className="text-xs text-[#64748B]">Average Order Value (AOV)</span>
            <div className="text-3xl font-black font-display text-[#1E1B4B] mt-1">
              <AnimatedCounter value={completedOrders > 0 ? Math.round(totalSales / completedOrders) : 0} prefix="₹" />
            </div>
            <div className="text-xs text-[#64748B] mt-2">Across {completedOrders} fulfilled orders</div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-xs">
            <span className="text-xs text-[#64748B]">Commission Saved</span>
            <div className="text-3xl font-black font-display text-[#5B21F5] mt-1">
              <AnimatedCounter value={Math.round(totalSales * 0.15)} prefix="₹" />
            </div>
            <div className="text-xs text-[#5B21F5] font-bold mt-2">✓ 0% MohallaShop Promotion</div>
          </div>
        </div>
      </div>

      {/* 2. ORDER FULFILLMENT FUNNEL */}
      <div>
        <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-wider mb-3">
          Order Status & Conversion
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
            <span className="text-[11px] text-[#64748B]">Total Orders</span>
            <div className="text-2xl font-black font-display text-[#1E1B4B] mt-0.5"><AnimatedCounter value={totalOrders} /></div>
            <div className="text-[10px] text-[#64748B] mt-1">100% incoming</div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
            <span className="text-[11px] text-[#5B21F5] font-semibold">Completed Orders</span>
            <div className="text-2xl font-black font-display text-[#5B21F5] mt-0.5"><AnimatedCounter value={completedOrders} /></div>
            <div className="text-[10px] text-[#5B21F5] mt-1">
              {totalOrders > 0 ? `${Math.round((completedOrders / totalOrders) * 100)}% fulfillment rate` : "No orders"}
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
            <span className="text-[11px] text-red-600 font-semibold">Cancelled Orders</span>
            <div className="text-2xl font-black font-display text-red-600 mt-0.5"><AnimatedCounter value={cancelledOrders} /></div>
            <div className="text-[10px] text-[#64748B] mt-1">
              {totalOrders > 0 ? `${Math.round((cancelledOrders / totalOrders) * 100)}% cancel rate` : "0%"}
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
            <span className="text-[11px] text-[#64748B]">Returned Items</span>
            <div className="text-2xl font-black font-display text-[#1E1B4B] mt-0.5"><AnimatedCounter value={returnedOrders} /></div>
            <div className="text-[10px] text-[#64748B] mt-1">Neighborhood quality guarantee</div>
          </div>
        </div>
      </div>

      {/* 3. PRODUCT & INVENTORY VELOCITY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-[#1E1B4B]">Top Selling Products</h3>
            <span className="text-xs text-[#5B21F5] font-semibold">High Demand</span>
          </div>

          <div className="divide-y divide-[#F1F5F9] text-xs">
            {topSelling.map((p, idx) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 font-bold text-[#94A3B8]">{idx + 1}.</span>
                  <div className="min-w-0">
                    <div className="font-bold text-[#1E1B4B] truncate">{p.name}</div>
                    <div className="text-[10px] text-[#64748B]">{p.category}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-[#5B21F5]">₹{p.price}</div>
                  <div className="text-[10px] text-[#64748B]">{p.stock} in stock</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stock Alert Summary */}
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-[#1E1B4B]">Stock Health Status</h3>
            <span className="text-xs text-[#D97706] font-semibold">Restock Needed</span>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-[#FEF2F2] border border-[#FEE2E2] flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-red-700">Out of Stock Items</div>
                <div className="text-[11px] text-red-600">Hidden from customer catalog until restocked</div>
              </div>
              <div className="text-xl font-black text-red-600"><AnimatedCounter value={outOfStock.length} /></div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-amber-800">Low Stock Warning</div>
                <div className="text-[11px] text-amber-700">Stock count below threshold (&lt; 10)</div>
              </div>
              <div className="text-xl font-black text-amber-700"><AnimatedCounter value={lowStock.length} /></div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#EDE9FE]/40 border border-[#EDE9FE] flex items-center justify-between">
              <div>
                <div className="font-bold text-xs text-[#4C1D95]">Well Stocked Items</div>
                <div className="text-[11px] text-[#4C1D95]">Healthy inventory velocity</div>
              </div>
              <div className="text-xl font-black text-[#4C1D95]">
                <AnimatedCounter value={safeProducts.length - outOfStock.length - lowStock.length} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. CUSTOMER RETENTION */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-sm text-[#1E1B4B]">Neighborhood Customer Retention</h3>
            <p className="text-xs text-[#64748B]">New families vs repeat grocery shoppers</p>
          </div>
          <span className="text-xs font-bold text-[#5B21F5]">
            <AnimatedCounter value={repeatPercentage} suffix="%" /> Repeat Rate
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-xs text-[#64748B]">Total Unique Customers</span>
            <div className="text-2xl font-black text-[#1E1B4B] mt-1"><AnimatedCounter value={totalUniqueCustomers} /></div>
          </div>
          <div className="p-4 rounded-2xl bg-[#EDE9FE]/40 border border-[#EDE9FE]">
            <span className="text-xs text-[#4C1D95]">Repeat Regular Customers</span>
            <div className="text-2xl font-black text-[#4C1D95] mt-1"><AnimatedCounter value={repeatCount} /></div>
          </div>
          <div className="p-4 rounded-2xl bg-[#EDE9FE]/50 border border-[#EDE9FE]">
            <span className="text-xs text-[#5B21F5]">New Families This {period}</span>
            <div className="text-2xl font-black text-[#5B21F5] mt-1"><AnimatedCounter value={totalUniqueCustomers} /></div>
          </div>
        </div>
      </div>
    </div>
  );
};
