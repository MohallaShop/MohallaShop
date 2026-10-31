import React, { useState, useEffect } from "react";
import { adminApi } from "../lib/adminApi";
import { useAdminAuth } from "../context/AdminAuthContext";
import { KpiCard } from "../components/KpiCard";
import { StatusBadge } from "../components/StatusBadge";
import { Drawer } from "../components/Drawer";
import { PlatformKPIs, OperationalAttention, PerformancePoint } from "../types/admin";

export interface DashboardPageProps {
  onNavigate: (route: string, state?: any) => void;
  initialTab?: string;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAdminAuth();
  const adminDisplayName = user?.name || "Bhanu";

  const [range, setRange] = useState<"today" | "7d" | "30d" | "90d">("7d");
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState<PlatformKPIs | null>(null);
  const [attention, setAttention] = useState<OperationalAttention | null>(null);
  const [performance, setPerformance] = useState<PerformancePoint[]>([]);
  const [topSellers, setTopSellers] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [topCategories, setTopCategories] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [sellerApplications, setSellerApplications] = useState<any[]>([]);

  // Quick Order Drawer
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getDashboard(range);
      if (data) {
        setKpis(data.kpis);
        setAttention(data.operationalAttention);
        setPerformance(data.performance || []);
        setTopSellers(data.topSellers || []);
        setTopProducts(data.topProducts || []);
        setTopCategories(data.topCategories || []);
        setRecentOrders(data.recentOrders || []);
        setRecentActivity(data.recentActivity || []);
      }

      // Also fetch recent seller applications if available
      try {
        const sellersRes = await adminApi.getSellers({ limit: 6 });
        if (sellersRes && sellersRes.sellers) {
          setSellerApplications(sellersRes.sellers);
        }
      } catch {}
    } catch (err) {
      console.error("Failed to load dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [range]);

  const handleViewOrder = async (order: any) => {
    try {
      const full = await adminApi.getOrder(order.id);
      setSelectedOrder(full);
      setOrderDrawerOpen(true);
    } catch {
      setSelectedOrder(order);
      setOrderDrawerOpen(true);
    }
  };

  // Safe data extraction for charts
  const chartPoints = performance.length > 0 ? performance : [
    { date: "Day 1", sales: 0, orders: 0 },
    { date: "Day 2", sales: 0, orders: 0 },
    { date: "Day 3", sales: 0, orders: 0 },
    { date: "Day 4", sales: 0, orders: 0 },
    { date: "Day 5", sales: 0, orders: 0 },
    { date: "Day 6", sales: 0, orders: 0 },
    { date: "Day 7", sales: 0, orders: 0 },
  ];

  const maxSales = Math.max(...chartPoints.map((p) => p.sales), 100);
  const maxOrders = Math.max(...chartPoints.map((p) => p.orders), 10);

  // SVG Line Chart coordinates for Orders Overview
  const svgWidth = 460;
  const svgHeight = 150;
  const paddingX = 24;
  const paddingY = 20;

  const pointsCoordinates = chartPoints.map((pt, i) => {
    const x = paddingX + (i / Math.max(chartPoints.length - 1, 1)) * (svgWidth - paddingX * 2);
    const normalizedY = maxOrders > 0 ? pt.orders / maxOrders : 0;
    const y = svgHeight - paddingY - normalizedY * (svgHeight - paddingY * 2);
    return { x, y, pt };
  });

  const linePathD = pointsCoordinates.reduce((acc, curr, idx, arr) => {
    if (idx === 0) return `M ${curr.x} ${curr.y}`;
    const prev = arr[idx - 1];
    const cpX1 = prev.x + (curr.x - prev.x) / 2;
    const cpX2 = curr.x - (curr.x - prev.x) / 2;
    return `${acc} C ${cpX1} ${prev.y}, ${cpX2} ${curr.y}, ${curr.x} ${curr.y}`;
  }, "");

  const areaPathD = pointsCoordinates.length > 0
    ? `${linePathD} L ${pointsCoordinates[pointsCoordinates.length - 1].x} ${svgHeight - paddingY} L ${pointsCoordinates[0].x} ${svgHeight - paddingY} Z`
    : "";

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* ── 1. WELCOME BANNER (Approved MohallaShop Purple Banner) ── */}
      <div className="relative rounded-2xl bg-gradient-to-r from-[#4A148C] via-[#5E17EB] to-[#7B2CBF] text-white p-4 sm:p-6 md:p-7 shadow-lg shadow-purple-900/15 overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-5 md:gap-6">
        {/* Subtle decorative background circles */}
        <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-white/5 pointer-events-none blur-xl" />
        <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full bg-white/10 pointer-events-none blur-2xl" />

        {/* Left Side: Welcome greeting & subtitle */}
        <div className="relative z-10 space-y-1 sm:space-y-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="px-2 py-0.5 rounded-full bg-white/15 text-purple-100 text-[9px] sm:text-[10px] md:text-[11px] font-bold tracking-wider uppercase backdrop-blur-xs">
              Live Operations
            </span>
            <span className="text-purple-200 text-[10px] sm:text-xs">Morena Central Marketplace</span>
          </div>

          <h2 className="text-[20px] sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-[1.2]">
            Welcome back, <br className="sm:hidden" />{adminDisplayName}!
          </h2>

          <p className="text-[10px] sm:text-xs md:text-sm text-purple-100/90 font-medium max-w-xl leading-relaxed line-clamp-2 sm:line-clamp-none">
            Everything you need to manage MohallaShop platform sellers, orders, products, and settlements.
          </p>
        </div>

        {/* Right Side: Storefront Graphic & Action Button */}
        <div className="relative z-10 flex items-center gap-3 sm:gap-4 self-start md:self-auto shrink-0 pt-0.5 sm:pt-0">
          {/* Subtle Storefront Illustration */}
          <div className="hidden lg:flex items-center justify-center w-24 h-20 relative">
            <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-md">
              {/* Storefront roof awning */}
              <path d="M15 35 L105 35 L95 15 L25 15 Z" fill="#F3E8FF" />
              <path d="M15 35 Q25 45 35 35 Q45 45 55 35 Q65 45 75 35 Q85 45 95 35 Q105 45 105 35 L105 30 L15 30 Z" fill="#9333EA" />
              {/* Awning stripes */}
              <path d="M30 15 L23 35 L33 35 L38 15 Z" fill="#C084FC" />
              <path d="M50 15 L47 35 L57 35 L58 15 Z" fill="#C084FC" />
              <path d="M70 15 L71 35 L81 35 L78 15 Z" fill="#C084FC" />
              {/* Store front building */}
              <rect x="22" y="35" width="76" height="50" rx="3" fill="#FFFFFF" opacity="0.95" />
              {/* Window */}
              <rect x="30" y="44" width="22" height="20" rx="2" fill="#E9D5FF" />
              <line x1="41" y1="44" x2="41" y2="64" stroke="#7E22CE" strokeWidth="1.5" />
              <line x1="30" y1="54" x2="52" y2="54" stroke="#7E22CE" strokeWidth="1.5" />
              {/* Door */}
              <rect x="62" y="44" width="24" height="41" rx="2" fill="#7E22CE" />
              <circle cx="81" cy="65" r="1.5" fill="#FFFFFF" />
            </svg>
          </div>

          {/* Action button */}
          <button
            onClick={() => onNavigate("/reports")}
            className="px-3.5 py-2 sm:px-4 sm:py-2.5 bg-white text-[#4A148C] hover:bg-purple-50 font-bold text-[11px] sm:text-xs rounded-xl shadow-md transition-all duration-150 cursor-pointer flex items-center gap-1.5 sm:gap-2 active:scale-95"
          >
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#5B21B6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Create Report</span>
          </button>
        </div>
      </div>

      {/* ── 2. APPROVED ROW OF KPI CARDS (Real Database Data) ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5 md:gap-4">
        {/* KPI 1: Total Sellers */}
        <KpiCard
          title="Total Sellers"
          value={kpis?.totalSellers ?? kpis?.activeSellers ?? 0}
          subtitle={`${kpis?.activeSellers ?? 0} stores live`}
          trend={{ value: "Live", isNeutral: true }}
          icon={<span className="text-sm sm:text-base lg:text-lg">🏪</span>}
          iconBgColor="bg-purple-50 dark:bg-purple-950/60 text-[#5B21B6] dark:text-purple-300 border border-purple-200 dark:border-purple-800/40"
          onClick={() => onNavigate("/sellers")}
        />

        {/* KPI 2: Total Customers */}
        <KpiCard
          title="Total Customers"
          value={kpis?.totalCustomers ?? 0}
          subtitle="Registered users"
          trend={{ value: "Live", isNeutral: true }}
          icon={<span className="text-sm sm:text-base lg:text-lg">👥</span>}
          iconBgColor="bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/40"
          onClick={() => onNavigate("/customers")}
        />

        {/* KPI 2: Pending Applications */}
        <KpiCard
          title="Pending Apps"
          value={attention?.pendingSellers?.length ?? 0}
          subtitle="Awaiting review"
          badge={{
            text: (attention?.pendingSellers?.length ?? 0) > 0 ? "Review Req." : "Up to date",
            variant: (attention?.pendingSellers?.length ?? 0) > 0 ? "danger" : "success",
          }}
          icon={<span className="text-sm sm:text-base lg:text-lg">📋</span>}
          iconBgColor="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40"
          onClick={() => onNavigate("/sellers", { status: "under_review" })}
        />

        {/* KPI 3: Total Products */}
        <KpiCard
          title="Products"
          value={kpis?.totalProducts ?? 0}
          subtitle="Live catalog"
          trend={{ value: "Active", isPositive: true }}
          icon={<span className="text-sm sm:text-base lg:text-lg">📦</span>}
          iconBgColor="bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800/40"
          onClick={() => onNavigate("/products")}
        />

        {/* KPI 4: Total Orders */}
        <KpiCard
          title="Orders"
          value={kpis?.totalOrders ?? (kpis?.todayOrders ?? 0)}
          subtitle={`Today: ${kpis?.todayOrders ?? 0}`}
          trend={{ value: "Live", isNeutral: true }}
          icon={<span className="text-sm sm:text-base lg:text-lg">🛍️</span>}
          iconBgColor="bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40"
          onClick={() => onNavigate("/orders")}
        />

        {/* KPI 5: Total Sales */}
        <KpiCard
          title="Total Sales"
          value={`₹${(kpis?.totalRevenue ?? kpis?.todaySales ?? 0).toLocaleString("en-IN")}`}
          subtitle={`Today: ₹${(kpis?.todaySales ?? 0).toLocaleString("en-IN")}`}
          trend={{ value: "Gross GMV", isPositive: true }}
          icon={<span className="text-sm sm:text-base lg:text-lg">💰</span>}
          iconBgColor="bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40"
          onClick={() => onNavigate("/payments")}
          className="col-span-2 md:col-span-1"
        />
      </div>

      {/* ── 3. DUAL CHARTS + QUICK ACTIONS (Approved Layout) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Chart 1: Orders Overview (Smooth Purple Line Chart with Lavender Fill) */}
        <div className="lg:col-span-5 admin-card p-4 sm:p-5 flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Orders Overview</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Daily orders volume trend
                </p>
              </div>

              {/* Date Filter selector */}
              <div className="flex items-center gap-1 bg-[#F4F5F9] dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200/80 dark:border-slate-700/60 text-[11px]">
                {(["7d", "30d", "90d"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`px-2 py-0.5 rounded-md font-semibold transition-colors cursor-pointer ${
                      range === r
                        ? "bg-white dark:bg-purple-900/60 text-[#4A148C] dark:text-purple-300 shadow-2xs"
                        : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {r.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Purple Line Chart */}
            <div className="mt-4 relative w-full h-44 flex flex-col justify-end">
              <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="purpleAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Subtle horizontal grid lines */}
                {[0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = svgHeight - paddingY - ratio * (svgHeight - paddingY * 2);
                  return (
                    <line
                      key={ratio}
                      x1={paddingX}
                      y1={y}
                      x2={svgWidth - paddingX}
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-100 dark:text-slate-800"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Lavender / purple fill area */}
                {areaPathD && <path d={areaPathD} fill="url(#purpleAreaGrad)" />}

                {/* Purple Line Stroke */}
                {linePathD && (
                  <path
                    d={linePathD}
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Data Points on Line */}
                {pointsCoordinates.map((c, i) => (
                  <g key={i} className="group cursor-pointer">
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r="4"
                      className="fill-white dark:fill-slate-900 stroke-[#7C3AED] stroke-2 transition-transform group-hover:scale-125"
                    />
                  </g>
                ))}
              </svg>

              {/* X-Axis Labels */}
              <div className="flex justify-between px-2 pt-2 text-[10px] font-medium text-slate-400 dark:text-slate-500">
                {chartPoints.map((p, i) => (
                  <span key={i} className="truncate text-center">
                    {new Date(p.date).toLocaleDateString([], { weekday: "narrow" }) || `D${i + 1}`}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Total Period Orders:</span>
            <span className="font-bold text-[#4A148C] dark:text-purple-400">
              {chartPoints.reduce((acc, curr) => acc + curr.orders, 0)} orders
            </span>
          </div>
        </div>

        {/* Chart 2: Seller Registrations / Performance (Purple Bar Chart) */}
        <div className="lg:col-span-4 admin-card p-4 sm:p-5 flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Seller Registrations</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  New merchants & onboarding activity
                </p>
              </div>
              <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded-full border border-purple-200 dark:border-purple-800/40">
                Real-time
              </span>
            </div>

            {/* Vertical Purple Bars */}
            <div className="mt-4 h-44 flex items-end gap-2 pt-4">
              {chartPoints.map((p, idx) => {
                const heightPercent = maxOrders > 0 ? Math.max((p.orders / maxOrders) * 100, 12) : 12;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                    {/* Tooltip */}
                    <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] font-semibold px-2 py-1 rounded shadow-lg pointer-events-none whitespace-nowrap z-20">
                      {p.orders} onboarded
                    </div>

                    {/* Bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-[#7C3AED] hover:bg-[#6D28D9] dark:bg-purple-600 dark:hover:bg-purple-500 rounded-t-lg transition-all cursor-pointer shadow-2xs"
                    />

                    <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 truncate w-full text-center">
                      {new Date(p.date).toLocaleDateString([], { weekday: "narrow" }) || `${idx + 1}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Active Platform Stores:</span>
            <span className="font-bold text-[#4A148C] dark:text-purple-400">
              {kpis?.activeSellers ?? 0} active
            </span>
          </div>
        </div>

        {/* Column 3: Quick Actions (Approved SaaS Quick Action Card) */}
        <div className="lg:col-span-3 admin-card p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Quick Actions</h3>
              <span className="text-xs text-purple-600 dark:text-purple-400 font-semibold">Shortcuts</span>
            </div>

            <div className="space-y-1.5">
              {/* Action 1: Review Applications */}
              <button
                onClick={() => onNavigate("/sellers", { status: "under_review" })}
                className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-purple-50/70 dark:hover:bg-slate-800/80 transition-colors text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-950/60 text-[#4A148C] dark:text-purple-300 flex items-center justify-center text-xs">
                    📝
                  </div>
                  <span>Review Applications</span>
                </div>
                {(attention?.pendingSellers?.length ?? 0) > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                    {attention?.pendingSellers?.length}
                  </span>
                ) : (
                  <span className="text-slate-400 group-hover:text-purple-600 transition-colors">→</span>
                )}
              </button>

              {/* Action 2: Add New Seller */}
              <button
                onClick={() => onNavigate("/sellers")}
                className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-purple-50/70 dark:hover:bg-slate-800/80 transition-colors text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center text-xs">
                    🏪
                  </div>
                  <span>Add New Seller</span>
                </div>
                <span className="text-slate-400 group-hover:text-purple-600 transition-colors">→</span>
              </button>

              {/* Action 3: Manage Products */}
              <button
                onClick={() => onNavigate("/products")}
                className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-purple-50/70 dark:hover:bg-slate-800/80 transition-colors text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 flex items-center justify-center text-xs">
                    📦
                  </div>
                  <span>Manage Products</span>
                </div>
                <span className="text-slate-400 group-hover:text-purple-600 transition-colors">→</span>
              </button>

              {/* Action 4: View Orders */}
              <button
                onClick={() => onNavigate("/orders")}
                className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-purple-50/70 dark:hover:bg-slate-800/80 transition-colors text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center text-xs">
                    🛍️
                  </div>
                  <span>View Orders</span>
                </div>
                <span className="text-slate-400 group-hover:text-purple-600 transition-colors">→</span>
              </button>

              {/* Action 5: Process Payouts */}
              <button
                onClick={() => onNavigate("/payouts")}
                className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-purple-50/70 dark:hover:bg-slate-800/80 transition-colors text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 flex items-center justify-center text-xs">
                    🏦
                  </div>
                  <span>Process Payouts</span>
                </div>
                <span className="text-slate-400 group-hover:text-purple-600 transition-colors">→</span>
              </button>

              {/* Action 6: View Reports */}
              <button
                onClick={() => onNavigate("/reports")}
                className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-purple-50/70 dark:hover:bg-slate-800/80 transition-colors text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 flex items-center justify-center text-xs">
                    📊
                  </div>
                  <span>View Reports</span>
                </div>
                <span className="text-slate-400 group-hover:text-purple-600 transition-colors">→</span>
              </button>
            </div>
          </div>

          <div className="mt-3 pt-2 text-center">
            <span className="text-[10px] text-slate-400">All actions audited in system log</span>
          </div>
        </div>
      </div>

      {/* ── 4. RECENT SELLER APPLICATIONS + SYSTEM ALERTS & SUPPORT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Recent Seller Applications Table (Approved Layout) */}
        <div className="lg:col-span-8 admin-card overflow-hidden flex flex-col justify-between">
          <div>
            <div className="p-4 sm:p-5 border-b border-[#ECEEF3] dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Recent Seller Applications
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Direct merchant store registrations submitted for platform onboarding.
                </p>
              </div>
              <button
                onClick={() => onNavigate("/sellers")}
                className="text-xs font-semibold text-[#5B21B6] dark:text-purple-400 hover:underline cursor-pointer"
              >
                View all ({kpis?.activeSellers ?? 0}) →
              </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8F9FD] dark:bg-slate-800/50 border-b border-[#ECEEF3] dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                    <th className="px-4 py-3">Store Name</th>
                    <th className="px-4 py-3">Merchant</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF3] dark:divide-slate-800/80 bg-white dark:bg-[#131B2E]">
                  {/* Priority 1: Attention pending sellers */}
                  {attention?.pendingSellers && attention.pendingSellers.length > 0 ? (
                    attention.pendingSellers.slice(0, 5).map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                          {s.store_name}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {s.full_name}
                        </td>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                          {s.category || "General"}
                        </td>
                        <td className="px-4 py-3 text-slate-400">
                          {s.created_at ? new Date(s.created_at).toLocaleDateString([], { month: "short", day: "numeric" }) : "Recent"}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status="under_review" size="sm" />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => onNavigate("/sellers", { sellerId: s.id })}
                            className="px-2.5 py-1 text-xs font-semibold text-[#5B21B6] dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-lg transition-colors cursor-pointer"
                          >
                            Review →
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : sellerApplications.length > 0 ? (
                    sellerApplications.slice(0, 5).map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                          {s.store_name || s.name}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {s.full_name || s.owner_name || "Merchant"}
                        </td>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                          {s.category || "Retail"}
                        </td>
                        <td className="px-4 py-3 text-slate-400">
                          {s.created_at ? new Date(s.created_at).toLocaleDateString([], { month: "short", day: "numeric" }) : "Recent"}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={s.status || "active"} size="sm" />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => onNavigate("/sellers", { sellerId: s.id })}
                            className="px-2.5 py-1 text-xs font-semibold text-[#5B21B6] dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-lg transition-colors cursor-pointer"
                          >
                            Details →
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-400">
                        No pending seller applications currently. All registrations reviewed.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-3 border-t border-[#ECEEF3] dark:border-slate-800 bg-[#F8F9FD]/60 dark:bg-slate-800/20 text-center">
            <span className="text-[11px] text-slate-400">
              Only verified merchants are permitted to publish catalogs on MohallaShop
            </span>
          </div>
        </div>

        {/* Right Column: System Alerts & Support Card */}
        <div className="lg:col-span-4 space-y-4">
          {/* System Alerts / Operational Activity */}
          <div className="admin-card p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                System Alerts & Activity
              </h3>
              <button
                onClick={() => onNavigate("/audit")}
                className="text-xs font-semibold text-[#5B21B6] dark:text-purple-400 hover:underline cursor-pointer"
              >
                Audit Log
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentActivity.length > 0 ? (
                recentActivity.slice(0, 4).map((log) => (
                  <div key={log.id} className="py-2.5 flex items-start gap-2.5 text-xs">
                    <span className="text-base shrink-0 mt-0.5">🔔</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {log.admin_name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {log.action} on {log.target_type} #{log.target_id}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(log.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-slate-400">
                  Platform operating smoothly. No urgent alerts.
                </div>
              )}
            </div>
          </div>

          {/* Support Card (Approved clean lavender style) */}
          <div className="rounded-2xl p-5 bg-gradient-to-br from-purple-50 via-white to-purple-50/50 dark:from-[#1E1635] dark:via-[#131B2E] dark:to-[#1E1635] border border-purple-200/80 dark:border-purple-800/40 shadow-xs space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/50 text-[#5B21B6] dark:text-purple-300 flex items-center justify-center text-lg shadow-2xs">
                🎧
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Admin Support Desk
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-purple-200/80">
                  Central assistance for platform operators
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Have questions regarding merchant approvals, payout settlements, or technical escalations?
            </p>

            <div className="pt-1">
              <a
                href="mailto:mohallashop2026@gmail.com"
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-purple-950/60 hover:bg-purple-50 dark:hover:bg-purple-900/60 border border-purple-200 dark:border-purple-800/60 text-xs font-bold text-[#5B21B6] dark:text-purple-300 transition-colors shadow-2xs"
              >
                <span>✉️</span>
                <span>mohallashop2026@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── 5. RECENT MARKETPLACE ORDERS TABLE (Preserved Real Order Feed) ── */}
      <div className="admin-card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#ECEEF3] dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Marketplace Orders</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Live stream of customer orders across Morena stores.</p>
          </div>
          <button
            onClick={() => onNavigate("/orders")}
            className="text-xs font-semibold text-[#5B21B6] dark:text-purple-400 hover:underline cursor-pointer"
          >
            All Orders ({kpis?.totalOrders ?? 0}) →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8F9FD] dark:bg-slate-800/50 border-b border-[#ECEEF3] dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                <th className="px-4 py-3">Order Number</th>
                <th className="px-4 py-3">Store</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Order Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF3] dark:divide-slate-800/80 bg-white dark:bg-[#131B2E]">
              {recentOrders.length > 0 ? (
                recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 font-mono font-medium text-slate-900 dark:text-white">
                      {o.order_number}
                    </td>
                    <td className="px-4 py-3 text-slate-800 dark:text-slate-200 font-medium">{o.shop_name}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{o.items_total ? `₹${o.items_total}` : "—"}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">₹{o.total}</td>
                    <td className="px-4 py-3 capitalize">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">{o.payment_method}</span>
                      <span className="ml-1 text-[10px] text-slate-400">({o.payment_status})</span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.order_status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                      {new Date(o.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleViewOrder(o)}
                        className="px-2.5 py-1 text-xs font-semibold text-[#5B21B6] dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-lg border border-purple-200 dark:border-purple-800/50 transition-colors cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-xs text-slate-400">
                    No orders recorded for this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 6. SUBTLE FOOTER ── */}
      <footer className="pt-4 border-t border-[#ECEEF3] dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500">
        <div>MohallaShop Admin Control Center · Version 1.0.0</div>
        <div className="text-[11px] mt-0.5">Live Production State · Protected by RBAC & Supabase Auth</div>
      </footer>

      {/* ── 7. QUICK ORDER INSPECT DRAWER (Preserved Original Functionality) ── */}
      <Drawer
        isOpen={orderDrawerOpen}
        onClose={() => setOrderDrawerOpen(false)}
        title={selectedOrder?.order?.order_number || selectedOrder?.order_number || "Order Inspection"}
        subtitle={`Placed by ${selectedOrder?.customerAddress?.name || "Customer"}`}
        badge={<StatusBadge status={selectedOrder?.order?.order_status || selectedOrder?.order_status} />}
        footer={
          <button
            onClick={() => setOrderDrawerOpen(false)}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            Close
          </button>
        }
      >
        {selectedOrder && (
          <div className="space-y-4 text-xs">
            <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Store:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedOrder.order?.shop_name || selectedOrder.shop_name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Payment:</span>
                <span className="font-semibold text-slate-900 dark:text-white uppercase">
                  {selectedOrder.order?.payment_method || selectedOrder.payment_method} (
                  {selectedOrder.order?.payment_status || selectedOrder.payment_status})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Items Total:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  ₹{selectedOrder.order?.items_total || selectedOrder.items_total || selectedOrder.total}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Platform Fee:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  ₹{selectedOrder.order?.platform_fee || 5}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-white">
                <span>Total Amount:</span>
                <span>₹{selectedOrder.order?.total || selectedOrder.total}</span>
              </div>
            </div>

            {selectedOrder.items && selectedOrder.items.length > 0 && (
              <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2 uppercase tracking-wider text-[11px]">
                  Order Items ({selectedOrder.items.length})
                </h4>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedOrder.items.map((it: any) => (
                    <div key={it.id} className="py-2 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">{it.product_name}</div>
                        <div className="text-slate-400 text-[11px]">
                          Qty: {it.quantity} × ₹{it.price}
                        </div>
                      </div>
                      <span className="font-bold text-slate-800 dark:text-slate-200">₹{it.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedOrder.customerAddress && (
              <div className="bg-white dark:bg-[#131B2E] p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2 uppercase tracking-wider text-[11px]">
                  Delivery Address Snapshot
                </h4>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>
                    {selectedOrder.customerAddress.name || selectedOrder.customerAddress.receiver_name}
                  </strong>
                  <br />
                  {selectedOrder.customerAddress.house}, {selectedOrder.customerAddress.street},{" "}
                  {selectedOrder.customerAddress.area}
                  <br />
                  {selectedOrder.customerAddress.city}, {selectedOrder.customerAddress.pincode}
                  <br />
                  Phone: {selectedOrder.customerAddress.phone || selectedOrder.customerAddress.receiver_phone}
                </p>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
};
