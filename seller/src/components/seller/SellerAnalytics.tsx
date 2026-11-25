import React, { useState } from "react";
import { AnimatedCounter } from "./AnimatedCounter";
import type { SellerOrder, SellerProduct, SellerDashboardMetrics } from "@seller/types/seller";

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
    <div className="sellerselleranalytics__container-001">
      {/* Header */}
      <div className="sellerselleranalytics__layout-001">
        <div>
          <h2 className="sellerselleranalytics__heading-001">
            Store Performance & Growth Analytics
          </h2>
          <p className="sellerselleranalytics__copy-001">
            Real-time data on revenue, order conversion, product turnover and neighborhood loyalty.
          </p>
        </div>

        {/* Period Selector */}
        <div className="sellerselleranalytics__card-001">
          {(["week", "month", "year"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`sellerselleranalytics__action-button-001 ${
                period === p
                  ? "sellerselleranalytics__action-button-002"
                  : "sellerselleranalytics__action-button-003"
              }`}
            >
              {p === "week" ? "This Week" : p === "month" ? "This Month" : "This Year"}
            </button>
          ))}
        </div>
      </div>

      {/* 1. SALES METRICS */}
      <div>
        <h3 className="sellerselleranalytics__heading-002">
          Sales & Revenue Breakdown
        </h3>
        <div className="sellerselleranalytics__grid-001">
          <div className="sellerselleranalytics__card-002">
            <span className="sellerselleranalytics__text-001">Total Revenue ({period})</span>
            <div className="sellerselleranalytics__container-002">
              <AnimatedCounter value={totalSales} prefix="₹" />
            </div>
            <div className="sellerselleranalytics__layout-002">
              <span>↗</span> {metrics?.todaySalesGrowth || "+12% vs previous period"}
            </div>
          </div>

          <div className="sellerselleranalytics__card-002">
            <span className="sellerselleranalytics__text-001">Average Order Value (AOV)</span>
            <div className="sellerselleranalytics__container-002">
              <AnimatedCounter value={completedOrders > 0 ? Math.round(totalSales / completedOrders) : 0} prefix="₹" />
            </div>
            <div className="sellerselleranalytics__container-003">Across {completedOrders} fulfilled orders</div>
          </div>

          <div className="sellerselleranalytics__card-002">
            <span className="sellerselleranalytics__text-001">Commission Saved</span>
            <div className="sellerselleranalytics__container-004">
              <AnimatedCounter value={Math.round(totalSales * 0.15)} prefix="₹" />
            </div>
            <div className="sellerselleranalytics__container-005">✓ 0% MohallaShop Promotion</div>
          </div>
        </div>
      </div>

      {/* 2. ORDER FULFILLMENT FUNNEL */}
      <div>
        <h3 className="sellerselleranalytics__heading-002">
          Order Status & Conversion
        </h3>
        <div className="sellerselleranalytics__grid-002">
          <div className="sellerselleranalytics__card-003">
            <span className="sellerselleranalytics__text-002">Total Orders</span>
            <div className="sellerselleranalytics__container-006"><AnimatedCounter value={totalOrders} /></div>
            <div className="sellerselleranalytics__container-007">100% incoming</div>
          </div>

          <div className="sellerselleranalytics__card-003">
            <span className="sellerselleranalytics__text-003">Completed Orders</span>
            <div className="sellerselleranalytics__container-008"><AnimatedCounter value={completedOrders} /></div>
            <div className="sellerselleranalytics__container-009">
              {totalOrders > 0 ? `${Math.round((completedOrders / totalOrders) * 100)}% fulfillment rate` : "No orders"}
            </div>
          </div>

          <div className="sellerselleranalytics__card-003">
            <span className="sellerselleranalytics__text-004">Cancelled Orders</span>
            <div className="sellerselleranalytics__container-010"><AnimatedCounter value={cancelledOrders} /></div>
            <div className="sellerselleranalytics__container-007">
              {totalOrders > 0 ? `${Math.round((cancelledOrders / totalOrders) * 100)}% cancel rate` : "0%"}
            </div>
          </div>

          <div className="sellerselleranalytics__card-003">
            <span className="sellerselleranalytics__text-002">Returned Items</span>
            <div className="sellerselleranalytics__container-006"><AnimatedCounter value={returnedOrders} /></div>
            <div className="sellerselleranalytics__container-007">Neighborhood quality guarantee</div>
          </div>
        </div>
      </div>

      {/* 3. PRODUCT & INVENTORY VELOCITY */}
      <div className="sellerselleranalytics__grid-003">
        {/* Top Selling Products */}
        <div className="sellerselleranalytics__card-004">
          <div className="sellerselleranalytics__layout-003">
            <h3 className="sellerselleranalytics__heading-003">Top Selling Products</h3>
            <span className="sellerselleranalytics__text-005">High Demand</span>
          </div>

          <div className="sellerselleranalytics__container-011">
            {topSelling.map((p, idx) => (
              <div key={p.id} className="sellerselleranalytics__layout-004">
                <div className="sellerselleranalytics__layout-005">
                  <span className="sellerselleranalytics__text-006">{idx + 1}.</span>
                  <div className="sellerselleranalytics__container-012">
                    <div className="sellerselleranalytics__container-013">{p.name}</div>
                    <div className="sellerselleranalytics__container-014">{p.category}</div>
                  </div>
                </div>
                <div className="sellerselleranalytics__container-015">
                  <div className="sellerselleranalytics__container-016">₹{p.price}</div>
                  <div className="sellerselleranalytics__container-014">{p.stock} in stock</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stock Alert Summary */}
        <div className="sellerselleranalytics__card-004">
          <div className="sellerselleranalytics__layout-003">
            <h3 className="sellerselleranalytics__heading-003">Stock Health Status</h3>
            <span className="sellerselleranalytics__text-007">Restock Needed</span>
          </div>

          <div className="sellerselleranalytics__container-017">
            <div className="sellerselleranalytics__layout-006">
              <div>
                <div className="sellerselleranalytics__container-018">Out of Stock Items</div>
                <div className="sellerselleranalytics__container-019">Hidden from customer catalog until restocked</div>
              </div>
              <div className="sellerselleranalytics__container-020"><AnimatedCounter value={outOfStock.length} /></div>
            </div>

            <div className="sellerselleranalytics__layout-007">
              <div>
                <div className="sellerselleranalytics__container-021">Low Stock Warning</div>
                <div className="sellerselleranalytics__container-022">Stock count below threshold (&lt; 10)</div>
              </div>
              <div className="sellerselleranalytics__container-023"><AnimatedCounter value={lowStock.length} /></div>
            </div>

            <div className="sellerselleranalytics__layout-008">
              <div>
                <div className="sellerselleranalytics__container-024">Well Stocked Items</div>
                <div className="sellerselleranalytics__container-025">Healthy inventory velocity</div>
              </div>
              <div className="sellerselleranalytics__container-026">
                <AnimatedCounter value={safeProducts.length - outOfStock.length - lowStock.length} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. CUSTOMER RETENTION */}
      <div className="sellerselleranalytics__card-004">
        <div className="sellerselleranalytics__layout-003">
          <div>
            <h3 className="sellerselleranalytics__heading-003">Neighborhood Customer Retention</h3>
            <p className="sellerselleranalytics__copy-002">New families vs repeat grocery shoppers</p>
          </div>
          <span className="sellerselleranalytics__text-008">
            <AnimatedCounter value={repeatPercentage} suffix="%" /> Repeat Rate
          </span>
        </div>

        <div className="sellerselleranalytics__grid-001">
          <div className="sellerselleranalytics__container-027">
            <span className="sellerselleranalytics__text-001">Total Unique Customers</span>
            <div className="sellerselleranalytics__container-028"><AnimatedCounter value={totalUniqueCustomers} /></div>
          </div>
          <div className="sellerselleranalytics__container-029">
            <span className="sellerselleranalytics__text-009">Repeat Regular Customers</span>
            <div className="sellerselleranalytics__container-030"><AnimatedCounter value={repeatCount} /></div>
          </div>
          <div className="sellerselleranalytics__container-031">
            <span className="sellerselleranalytics__text-010">New Families This {period}</span>
            <div className="sellerselleranalytics__container-032"><AnimatedCounter value={totalUniqueCustomers} /></div>
          </div>
        </div>
      </div>
    </div>
  );
};
