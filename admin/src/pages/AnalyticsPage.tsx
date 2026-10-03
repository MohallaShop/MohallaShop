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
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="admin-heading">Marketplace Analytics</h2>
          <p className="admin-desc mt-0.5">
            Operational metrics, sales trends, average basket size, and taxonomy performance.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs self-start sm:self-auto">
          {["7d", "30d", "90d"].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                range === r
                  ? "bg-emerald-600 text-white font-bold shadow-xs"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        <div className="admin-card p-2.5 sm:p-3.5">
          <span className="text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Gross Volume ({range.toUpperCase()})</span>
          <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">₹{totalSales.toLocaleString("en-IN")}</div>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5 block">Delivered marketplace sales</span>
        </div>
        <div className="admin-card p-2.5 sm:p-3.5">
          <span className="text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Orders Processed</span>
          <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">{totalOrders}</div>
          <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium mt-0.5 block">Completed checkouts</span>
        </div>
        <div className="admin-card p-2.5 sm:p-3.5">
          <span className="text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Average Order Value (AOV)</span>
          <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">₹{avgAov}</div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 block">Per customer transaction</span>
        </div>
      </div>

      {/* Daily Sales Trend Chart */}
      <div className="admin-card p-3 sm:p-4">
        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mb-0.5">Daily Gross Sales Curve</h3>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">Aggregated sales per calendar day.</p>

        {loading ? (
          <div className="py-16 text-center text-xs text-slate-400">Loading metrics...</div>
        ) : dailyMetrics.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">No data points for this date range.</div>
        ) : (
          <div className="flex items-end gap-1.5 sm:gap-2 h-48 pt-6">
            {dailyMetrics.map((m, idx) => {
              const sTotal = Number(m?.sales_total) || 0;
              const oCount = Number(m?.orders_count) || 0;
              const h = maxSales > 0 ? (sTotal / maxSales) * 100 : 0;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                  <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] px-2 py-0.5 rounded pointer-events-none whitespace-nowrap z-20">
                    ₹{sTotal} ({oCount} orders)
                  </div>
                  <div
                    style={{ height: `${Math.max(h, 4)}%` }}
                    className="w-full bg-emerald-500 group-hover:bg-emerald-600 rounded-t transition-all"
                  />
                  <span className="text-[9px] text-slate-400 mt-1.5 truncate max-w-full text-center">
                    {m?.date_str ? String(m.date_str).slice(5) : `D${idx + 1}`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category Distribution Grid */}
      <div className="admin-card p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-1">Product Inventory Distribution by Category</h3>
        <p className="text-xs text-slate-500 mb-4">Stock density across merchandise categories.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categoryDistribution.map((c) => (
            <div key={c.category} className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center text-xs">
              <div>
                <div className="font-bold text-slate-900">{c.category || "General"}</div>
                <div className="text-[11px] text-slate-500">{c.product_count} unique listings</div>
              </div>
              <div className="text-right font-bold text-slate-800">
                {c.total_stock} in stock
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
