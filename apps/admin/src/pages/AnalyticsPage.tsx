import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { useToast } from "../context/ToastContext";

export interface AnalyticsPageProps {
  initialTab?: string;
  initialRange?: string;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ initialRange }) => {
  const { toast } = useToast();
  const [range, setRange] = useState(initialRange || "30d");
  const [loading, setLoading] = useState(true);
  const [dailyMetrics, setDailyMetrics] = useState<any[]>([]);
  const [categoryDistribution, setCategoryDistribution] = useState<any[]>([]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getAnalytics(range);
      if (res) {
        setDailyMetrics(res.dailyMetrics || []);
        setCategoryDistribution(res.categoryDistribution || []);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [range]);

  const totalSales = dailyMetrics.reduce((acc, m) => acc + (Number(m?.sales_total) || 0), 0);
  const totalOrders = dailyMetrics.reduce((acc, m) => acc + (Number(m?.orders_count) || 0), 0);
  const avgAov = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0;
  const maxSales = Math.max(...dailyMetrics.map((m) => Number(m?.sales_total) || 0), 100);

  return (
    <div className="admin-vertical-space-3-6ed54 admin-sm-space-y-4-9e77d">
      <div className="admin-display-flex-60fbb admin-flex-col-8ddde admin-sm-flex-row-020ba admin-sm-items-center-9f76a admin-justify-content-between-8ef22 admin-gap-2-5-7e9a2">
        <div>
          <h2 className="admin-heading">Marketplace Analytics</h2>
          <p className="admin-desc admin-margin-top-0-5-15e1b">
            Operational metrics, sales trends, average basket size, and taxonomy performance.
          </p>
        </div>

        <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-44ee8 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-padding-0-5-de835 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-font-size-xs-35909 admin-self-start-5aae0 admin-sm-self-auto-ad5c9">
          {["7d", "30d", "90d"].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-border-radius-md-421ac admin-font-size-11px-d058c admin-font-medium-2689f admin-transition-colors-ceb69 admin-cursor-pointer-34516 ${
                range === r
                  ? "admin-background-emerald-600-0e4e3 admin-text-color-white-72a4c admin-font-bold-69450 admin-box-shadow-xs-cef5b"
                  : "admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-hover-text-slate-900-82ef9 admin-dark-hover-text-white-48a4d"
              }`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-sm-grid-cols-3-ab1b2 admin-gap-2-5-7e9a2 admin-sm-gap-3-153fd">
        <div className="admin-card admin-padding-2-5-9fe52 admin-sm-p-3-5-1dde3">
          <span className="admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec">Gross Volume ({range.toUpperCase()})</span>
          <div className="admin-font-size-lg-42536 admin-sm-text-xl-998e0 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-top-0-5-15e1b">₹{totalSales.toLocaleString("en-IN")}</div>
          <span className="admin-font-size-10px-1dc57 admin-text-color-emerald-600-22f3f admin-dark-text-emerald-400-1c641 admin-font-medium-2689f admin-margin-top-0-5-15e1b admin-display-block-0214b">Delivered marketplace sales</span>
        </div>
        <div className="admin-card admin-padding-2-5-9fe52 admin-sm-p-3-5-1dde3">
          <span className="admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec">Orders Processed</span>
          <div className="admin-font-size-lg-42536 admin-sm-text-xl-998e0 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-top-0-5-15e1b">{totalOrders}</div>
          <span className="admin-font-size-10px-1dc57 admin-text-color-blue-600-4c3a8 admin-dark-text-blue-400-dd9ba admin-font-medium-2689f admin-margin-top-0-5-15e1b admin-display-block-0214b">Completed checkouts</span>
        </div>
        <div className="admin-card admin-padding-2-5-9fe52 admin-sm-p-3-5-1dde3">
          <span className="admin-font-size-9-5px-0a1f8 admin-font-semibold-e83a7 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec">Average Order Value (AOV)</span>
          <div className="admin-font-size-lg-42536 admin-sm-text-xl-998e0 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-top-0-5-15e1b">₹{avgAov}</div>
          <span className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-medium-2689f admin-margin-top-0-5-15e1b admin-display-block-0214b">Per customer transaction</span>
        </div>
      </div>

      {/* Daily Sales Trend Chart */}
      <div className="admin-card admin-padding-3-eb6e8 admin-sm-p-4-18845">
        <h3 className="admin-font-size-xs-35909 admin-sm-text-sm-e2327 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-margin-bottom-0-5-166af">Daily Gross Sales Curve</h3>
        <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-bottom-4-da019">Aggregated sales per calendar day.</p>

        {loading ? (
          <div className="admin-padding-block-16-02caf admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">Loading metrics...</div>
        ) : dailyMetrics.length === 0 ? (
          <div className="admin-padding-block-16-02caf admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">No data points for this date range.</div>
        ) : (
          <div className="admin-display-flex-60fbb admin-align-items-end-6f27f admin-gap-1-5-58284 admin-sm-gap-2-81b5d admin-height-48-3c8ea admin-padding-top-6-30c1d">
            {dailyMetrics.map((m, idx) => {
              const sTotal = Number(m?.sales_total) || 0;
              const oCount = Number(m?.orders_count) || 0;
              const h = maxSales > 0 ? (sTotal / maxSales) * 100 : 0;
              return (
                <div key={idx} className="admin-flex-1-36e57 admin-display-flex-60fbb admin-flex-col-8ddde admin-align-items-center-3960f admin-height-full-668b2 admin-justify-content-end-77c08 admin-group-64292 admin-relative-d8997">
                  <div className="admin-absolute-da4db admin-top-8-13281 admin-opacity-0-70654 admin-group-hover-opacity-100-181f3 admin-transition-opacity-67d61 admin-background-slate-900-15821 admin-text-color-white-72a4c admin-font-size-10px-1dc57 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-07389 admin-pointer-events-none-a4326 admin-whitespace-nowrap-e82ae admin-z-20-14574">
                    ₹{sTotal} ({oCount} orders)
                  </div>
                  <div
                    style={{ height: `${Math.max(h, 4)}%` }}
                    className="admin-width-full-6da6a admin-background-emerald-500-1d40a admin-group-hover-bg-emerald-600-07274 admin-border-radius-t-29c09 admin-transition-all-0fe7d"
                  />
                  <span className="admin-font-size-9px-e0988 admin-text-color-slate-400-8d44c admin-margin-top-1-5-aac62 admin-truncate-f283e admin-max-width-full-c0980 admin-text-color-center-ca6bf">
                    {m?.date_str ? String(m.date_str).slice(5) : `D${idx + 1}`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category Distribution Grid */}
      <div className="admin-card admin-padding-5-c07e5">
        <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-margin-bottom-1-65281">Product Inventory Distribution by Category</h3>
        <p className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-margin-bottom-4-da019">Stock density across merchandise categories.</p>

        <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-sm-grid-cols-2-e00ad admin-lg-grid-cols-3-19d9b admin-gap-3-1004c">
          {categoryDistribution.map((c) => (
            <div key={c.category} className="admin-padding-3-eb6e8 admin-background-slate-50-f97e9 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-100-e4888 admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-align-items-center-3960f admin-font-size-xs-35909">
              <div>
                <div className="admin-font-bold-69450 admin-text-color-slate-900-f5f13">{c.category || "General"}</div>
                <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426">{c.product_count} unique listings</div>
              </div>
              <div className="admin-text-color-right-308fc admin-font-bold-69450 admin-text-color-slate-800-c6979">
                {c.total_stock} in stock
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
