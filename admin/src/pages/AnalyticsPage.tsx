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
    <div className="admin-analytics-page__section-deb0e27">
      <div className="admin-analytics-page__layout-560ce82">
        <div>
          <h2 className="admin-heading">Marketplace Analytics</h2>
          <p className="admin-analytics-page__body-text-c26b798 admin-desc">
            Operational metrics, sales trends, average basket size, and taxonomy performance.
          </p>
        </div>

        <div className="admin-analytics-page__layout-56f0ecb">
          {["7d", "30d", "90d"].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`admin-analytics-page__action-7cd0a51 ${
                range === r
                  ? "admin-analytics-page__action-20f1ae8"
                  : "admin-analytics-page__action-1bfbde3"
              }`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="admin-analytics-page__layout-3c4d311">
        <div className="admin-analytics-page__section-1a71ad4 admin-card">
          <span className="admin-analytics-page__text-08029e5">Gross Volume ({range.toUpperCase()})</span>
          <div className="admin-analytics-page__section-481f272">₹{totalSales.toLocaleString("en-IN")}</div>
          <span className="admin-analytics-page__text-20ac0d8">Delivered marketplace sales</span>
        </div>
        <div className="admin-analytics-page__section-1a71ad4 admin-card">
          <span className="admin-analytics-page__text-08029e5">Orders Processed</span>
          <div className="admin-analytics-page__section-481f272">{totalOrders}</div>
          <span className="admin-analytics-page__text-b81ff91">Completed checkouts</span>
        </div>
        <div className="admin-analytics-page__section-1a71ad4 admin-card">
          <span className="admin-analytics-page__text-08029e5">Average Order Value (AOV)</span>
          <div className="admin-analytics-page__section-481f272">₹{avgAov}</div>
          <span className="admin-analytics-page__text-9dea74a">Per customer transaction</span>
        </div>
      </div>

      {/* Daily Sales Trend Chart */}
      <div className="admin-analytics-page__section-0975dfa admin-card">
        <h3 className="admin-analytics-page__heading-7f4c782">Daily Gross Sales Curve</h3>
        <p className="admin-analytics-page__body-text-def9009">Aggregated sales per calendar day.</p>

        {loading ? (
          <div className="admin-analytics-page__section-391f609">Loading metrics...</div>
        ) : dailyMetrics.length === 0 ? (
          <div className="admin-analytics-page__section-391f609">No data points for this date range.</div>
        ) : (
          <div className="admin-analytics-page__layout-4683ff9">
            {dailyMetrics.map((m, idx) => {
              const sTotal = Number(m?.sales_total) || 0;
              const oCount = Number(m?.orders_count) || 0;
              const h = maxSales > 0 ? (sTotal / maxSales) * 100 : 0;
              return (
                <div key={idx} className="admin-analytics-page__layout-72a197d">
                  <div className="admin-analytics-page__panel-82f9dca">
                    ₹{sTotal} ({oCount} orders)
                  </div>
                  <div
                    style={{ height: `${Math.max(h, 4)}%` }}
                    className="admin-analytics-page__panel-220d3d3"
                  />
                  <span className="admin-analytics-page__text-c9e18dd">
                    {m?.date_str ? String(m.date_str).slice(5) : `D${idx + 1}`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category Distribution Grid */}
      <div className="admin-analytics-page__section-3857a34 admin-card">
        <h3 className="admin-analytics-page__heading-e09579b">Product Inventory Distribution by Category</h3>
        <p className="admin-analytics-page__body-text-443b5c9">Stock density across merchandise categories.</p>

        <div className="admin-analytics-page__layout-778b9a1">
          {categoryDistribution.map((c) => (
            <div key={c.category} className="admin-analytics-page__layout-8e28695">
              <div>
                <div className="admin-analytics-page__section-0aa2b92">{c.category || "General"}</div>
                <div className="admin-analytics-page__section-e3ccf39">{c.product_count} unique listings</div>
              </div>
              <div className="admin-analytics-page__section-d15f779">
                {c.total_stock} in stock
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
