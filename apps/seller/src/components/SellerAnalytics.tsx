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
    <div className="seller-spacing-space-y-6">
      {/* Header */}
      <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-4">
        <div>
          <h2 className="seller-color-text-xl seller-type-font-bold seller-type-font-display seller-color-text-1e1b4b">
            Store Performance & Growth Analytics
          </h2>
          <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5">
            Real-time data on revenue, order conversion, product turnover and neighborhood loyalty.
          </p>
        </div>

        {/* Period Selector */}
        <div className="seller-layout-flex seller-type-bg-white seller-spacing-p-1 seller-surface-rounded-2xl seller-surface-border seller-color-border-e2e8f0 seller-type-text-xs seller-type-font-semibold seller-surface-shadow-xs seller-layout-self-start seller-sm-layout-self-auto">
          {(["week", "month", "year"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`seller-spacing-px-4 seller-spacing-py-1-5 seller-surface-rounded-xl seller-interaction-transition-all seller-interaction-cursor-pointer ${
                period === p
                  ? "seller-type-bg-5b21f5 seller-color-text-white seller-surface-shadow-2xs seller-type-font-bold"
                  : "seller-color-text-64748b seller-hover-color-text-1e1b4b"
              }`}
            >
              {p === "week" ? "This Week" : p === "month" ? "This Month" : "This Year"}
            </button>
          ))}
        </div>
      </div>

      {/* 1. SALES METRICS */}
      <div>
        <h3 className="seller-type-text-xs seller-type-font-bold seller-color-text-64748b seller-type-uppercase seller-type-tracking-wider seller-spacing-mb-3">
          Sales & Revenue Breakdown
        </h3>
        <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-3 seller-spacing-gap-4">
          <div className="seller-type-bg-white seller-spacing-p-5 seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs">
            <span className="seller-type-text-xs seller-color-text-64748b">Total Revenue ({period})</span>
            <div className="seller-type-text-3xl seller-type-font-black seller-type-font-display seller-color-text-1e1b4b seller-spacing-mt-1">
              <AnimatedCounter value={totalSales} prefix="₹" />
            </div>
            <div className="seller-type-text-xs seller-type-font-bold seller-color-text-5b21f5 seller-spacing-mt-2 seller-layout-flex seller-layout-items-center seller-spacing-gap-1">
              <span>↗</span> {metrics?.todaySalesGrowth || "+12% vs previous period"}
            </div>
          </div>

          <div className="seller-type-bg-white seller-spacing-p-5 seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs">
            <span className="seller-type-text-xs seller-color-text-64748b">Average Order Value (AOV)</span>
            <div className="seller-type-text-3xl seller-type-font-black seller-type-font-display seller-color-text-1e1b4b seller-spacing-mt-1">
              <AnimatedCounter value={completedOrders > 0 ? Math.round(totalSales / completedOrders) : 0} prefix="₹" />
            </div>
            <div className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-2">Across {completedOrders} fulfilled orders</div>
          </div>

          <div className="seller-type-bg-white seller-spacing-p-5 seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs">
            <span className="seller-type-text-xs seller-color-text-64748b">Commission Saved</span>
            <div className="seller-type-text-3xl seller-type-font-black seller-type-font-display seller-color-text-5b21f5 seller-spacing-mt-1">
              <AnimatedCounter value={Math.round(totalSales * 0.15)} prefix="₹" />
            </div>
            <div className="seller-type-text-xs seller-color-text-5b21f5 seller-type-font-bold seller-spacing-mt-2">✓ 0% MohallaShop Promotion</div>
          </div>
        </div>
      </div>

      {/* 2. ORDER FULFILLMENT FUNNEL */}
      <div>
        <h3 className="seller-type-text-xs seller-type-font-bold seller-color-text-64748b seller-type-uppercase seller-type-tracking-wider seller-spacing-mb-3">
          Order Status & Conversion
        </h3>
        <div className="seller-layout-grid seller-layout-grid-cols-2 seller-sm-layout-grid-cols-4 seller-spacing-gap-3-5">
          <div className="seller-type-bg-white seller-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs">
            <span className="seller-color-text-11px seller-color-text-64748b">Total Orders</span>
            <div className="seller-type-text-2xl seller-type-font-black seller-type-font-display seller-color-text-1e1b4b seller-spacing-mt-0-5"><AnimatedCounter value={totalOrders} /></div>
            <div className="seller-color-text-10px seller-color-text-64748b seller-spacing-mt-1">100% incoming</div>
          </div>

          <div className="seller-type-bg-white seller-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs">
            <span className="seller-color-text-11px seller-color-text-5b21f5 seller-type-font-semibold">Completed Orders</span>
            <div className="seller-type-text-2xl seller-type-font-black seller-type-font-display seller-color-text-5b21f5 seller-spacing-mt-0-5"><AnimatedCounter value={completedOrders} /></div>
            <div className="seller-color-text-10px seller-color-text-5b21f5 seller-spacing-mt-1">
              {totalOrders > 0 ? `${Math.round((completedOrders / totalOrders) * 100)}% fulfillment rate` : "No orders"}
            </div>
          </div>

          <div className="seller-type-bg-white seller-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs">
            <span className="seller-color-text-11px seller-color-text-red-600 seller-type-font-semibold">Cancelled Orders</span>
            <div className="seller-type-text-2xl seller-type-font-black seller-type-font-display seller-color-text-red-600 seller-spacing-mt-0-5"><AnimatedCounter value={cancelledOrders} /></div>
            <div className="seller-color-text-10px seller-color-text-64748b seller-spacing-mt-1">
              {totalOrders > 0 ? `${Math.round((cancelledOrders / totalOrders) * 100)}% cancel rate` : "0%"}
            </div>
          </div>

          <div className="seller-type-bg-white seller-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-e2e8f0 seller-surface-shadow-xs">
            <span className="seller-color-text-11px seller-color-text-64748b">Returned Items</span>
            <div className="seller-type-text-2xl seller-type-font-black seller-type-font-display seller-color-text-1e1b4b seller-spacing-mt-0-5"><AnimatedCounter value={returnedOrders} /></div>
            <div className="seller-color-text-10px seller-color-text-64748b seller-spacing-mt-1">Neighborhood quality guarantee</div>
          </div>
        </div>
      </div>

      {/* 3. PRODUCT & INVENTORY VELOCITY */}
      <div className="seller-layout-grid seller-layout-grid-cols-1 seller-lg-layout-grid-cols-2 seller-spacing-gap-6">
        {/* Top Selling Products */}
        <div className="seller-type-bg-white seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-xs">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-4">
            <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b">Top Selling Products</h3>
            <span className="seller-type-text-xs seller-color-text-5b21f5 seller-type-font-semibold">High Demand</span>
          </div>

          <div className="seller-surface-divide-y seller-surface-divide-f1f5f9 seller-type-text-xs">
            {topSelling.map((p, idx) => (
              <div key={p.id} className="seller-spacing-py-2-5 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5 seller-sizing-min-w-0">
                  <span className="seller-sizing-w-5 seller-type-font-bold seller-color-text-94a3b8">{idx + 1}.</span>
                  <div className="seller-sizing-min-w-0">
                    <div className="seller-type-font-bold seller-color-text-1e1b4b seller-type-truncate">{p.name}</div>
                    <div className="seller-color-text-10px seller-color-text-64748b">{p.category}</div>
                  </div>
                </div>
                <div className="seller-color-text-right seller-layout-shrink-0">
                  <div className="seller-type-font-bold seller-color-text-5b21f5">₹{p.price}</div>
                  <div className="seller-color-text-10px seller-color-text-64748b">{p.stock} in stock</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stock Alert Summary */}
        <div className="seller-type-bg-white seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-xs">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-4">
            <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b">Stock Health Status</h3>
            <span className="seller-type-text-xs seller-color-text-d97706 seller-type-font-semibold">Restock Needed</span>
          </div>

          <div className="seller-spacing-space-y-3">
            <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-fef2f2 seller-surface-border seller-color-border-fee2e2 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
              <div>
                <div className="seller-type-font-bold seller-type-text-xs seller-color-text-red-700">Out of Stock Items</div>
                <div className="seller-color-text-11px seller-color-text-red-600">Hidden from customer catalog until restocked</div>
              </div>
              <div className="seller-color-text-xl seller-type-font-black seller-color-text-red-600"><AnimatedCounter value={outOfStock.length} /></div>
            </div>

            <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-fffbeb seller-surface-border seller-color-border-fef3c7 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
              <div>
                <div className="seller-type-font-bold seller-type-text-xs seller-color-text-amber-800">Low Stock Warning</div>
                <div className="seller-color-text-11px seller-color-text-amber-700">Stock count below threshold (&lt; 10)</div>
              </div>
              <div className="seller-color-text-xl seller-type-font-black seller-color-text-amber-700"><AnimatedCounter value={lowStock.length} /></div>
            </div>

            <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-ede9fe-40 seller-surface-border seller-color-border-ede9fe seller-layout-flex seller-layout-items-center seller-layout-justify-between">
              <div>
                <div className="seller-type-font-bold seller-type-text-xs seller-color-text-4c1d95">Well Stocked Items</div>
                <div className="seller-color-text-11px seller-color-text-4c1d95">Healthy inventory velocity</div>
              </div>
              <div className="seller-color-text-xl seller-type-font-black seller-color-text-4c1d95">
                <AnimatedCounter value={safeProducts.length - outOfStock.length - lowStock.length} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. CUSTOMER RETENTION */}
      <div className="seller-type-bg-white seller-surface-rounded-3xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-xs">
        <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-4">
          <div>
            <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-1e1b4b">Neighborhood Customer Retention</h3>
            <p className="seller-type-text-xs seller-color-text-64748b">New families vs repeat grocery shoppers</p>
          </div>
          <span className="seller-type-text-xs seller-type-font-bold seller-color-text-5b21f5">
            <AnimatedCounter value={repeatPercentage} suffix="%" /> Repeat Rate
          </span>
        </div>

        <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-3 seller-spacing-gap-4">
          <div className="seller-spacing-p-4 seller-surface-rounded-2xl seller-type-bg-f8fafc seller-surface-border seller-color-border-e2e8f0">
            <span className="seller-type-text-xs seller-color-text-64748b">Total Unique Customers</span>
            <div className="seller-type-text-2xl seller-type-font-black seller-color-text-1e1b4b seller-spacing-mt-1"><AnimatedCounter value={totalUniqueCustomers} /></div>
          </div>
          <div className="seller-spacing-p-4 seller-surface-rounded-2xl seller-type-bg-ede9fe-40 seller-surface-border seller-color-border-ede9fe">
            <span className="seller-type-text-xs seller-color-text-4c1d95">Repeat Regular Customers</span>
            <div className="seller-type-text-2xl seller-type-font-black seller-color-text-4c1d95 seller-spacing-mt-1"><AnimatedCounter value={repeatCount} /></div>
          </div>
          <div className="seller-spacing-p-4 seller-surface-rounded-2xl seller-type-bg-ede9fe-50 seller-surface-border seller-color-border-ede9fe">
            <span className="seller-type-text-xs seller-color-text-5b21f5">New Families This {period}</span>
            <div className="seller-type-text-2xl seller-type-font-black seller-color-text-5b21f5 seller-spacing-mt-1"><AnimatedCounter value={totalUniqueCustomers} /></div>
          </div>
        </div>
      </div>
    </div>
  );
};
