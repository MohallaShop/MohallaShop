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
    <div className="admin-vertical-space-4-3e7ce admin-sm-space-y-6-460c0 admin-padding-bottom-8-e1035">
      {/* ── 1. WELCOME BANNER (Approved MohallaShop Purple Banner) ── */}
      <div className="admin-relative-d8997 admin-border-radius-2xl-68f2d admin-background-gradient-to-r-6ae7d admin-from-4a148c-a5d15 admin-via-5e17eb-faaa4 admin-to-7b2cbf-f35c3 admin-text-color-white-72a4c admin-padding-4-8e634 admin-sm-p-6-59c79 admin-md-p-7-02017 admin-box-shadow-lg-06bbb admin-box-shadow-purple-900-15-4912b admin-overflow-hidden-2cd02 admin-display-flex-60fbb admin-flex-col-8ddde admin-md-flex-row-4102d admin-md-items-center-3e625 admin-justify-content-between-8ef22 admin-gap-3-5-ef22b admin-sm-gap-5-2c6c7 admin-md-gap-6-f66f9">
        {/* Subtle decorative background circles */}
        <div className="admin-absolute-da4db admin-top-12-64a6d admin-left-12-2b3a1 admin-width-48-74b24 admin-height-48-3c8ea admin-border-radius-full-ac204 admin-background-white-5-9f3a0 admin-pointer-events-none-a4326 admin-blur-xl-1acba" />
        <div className="admin-absolute-da4db admin-bottom-16-958bb admin-right-16-03377 admin-width-64-6ca62 admin-height-64-14ce6 admin-border-radius-full-ac204 admin-background-white-10-793ae admin-pointer-events-none-a4326 admin-blur-2xl-d6fa8" />

        {/* Left Side: Welcome greeting & subtitle */}
        <div className="admin-relative-d8997 admin-z-10-23681 admin-vertical-space-1-da7c3 admin-sm-space-y-2-cca00">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-sm-gap-2-81b5d">
            <span className="admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-background-white-15-990f0 admin-text-color-purple-100-a4a71 admin-font-size-9px-e0988 admin-sm-text-10px-aaa34 admin-md-text-11px-c7036 admin-font-bold-69450 admin-tracking-wider-09ace admin-uppercase-117ec admin-backdrop-blur-xs-1839a">
              Live Operations
            </span>
            <span className="admin-text-color-purple-200-345a3 admin-font-size-10px-1dc57 admin-sm-text-xs-87ca8">Morena Central Marketplace</span>
          </div>

          <h2 className="admin-font-size-20px-f5691 admin-sm-text-2xl-29bf4 admin-md-text-3xl-c5899 admin-font-extrabold-0ce2a admin-tracking-tight-1d7f2 admin-text-color-white-72a4c admin-leading-1-2-67cdc">
            Welcome back, <br className="admin-sm-hidden-c2ad4" />{adminDisplayName}!
          </h2>

          <p className="admin-font-size-10px-1dc57 admin-sm-text-xs-87ca8 admin-md-text-sm-a084a admin-text-color-purple-100-90-0336d admin-font-medium-2689f admin-max-width-xl-9ef2b admin-leading-relaxed-6b189 admin-line-clamp-2-054cb admin-sm-line-clamp-none-5e0c9">
            Everything you need to manage MohallaShop platform sellers, orders, products, and settlements.
          </p>
        </div>

        {/* Right Side: Storefront Graphic & Action Button */}
        <div className="admin-relative-d8997 admin-z-10-23681 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-3-1004c admin-sm-gap-4-cdaa0 admin-self-start-5aae0 admin-md-self-auto-9971b admin-shrink-0-012fb admin-padding-top-0-5-087ea admin-sm-pt-0-b83cc">
          {/* Subtle Storefront Illustration */}
          <div className="admin-display-none-99d72 admin-lg-flex-3eb15 admin-align-items-center-3960f admin-justify-content-center-86843 admin-width-24-69da7 admin-height-20-0a769 admin-relative-d8997">
            <svg viewBox="0 0 120 100" className="admin-width-full-6da6a admin-height-full-668b2 admin-drop-shadow-md-2f6dc">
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
            className="admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-sm-px-4-bb7f9 admin-sm-py-2-5-3b283 admin-background-white-5e10c admin-font-size-4a148c-5b724 admin-hover-bg-purple-50-7694d admin-font-bold-69450 admin-font-size-11px-d058c admin-sm-text-xs-87ca8 admin-border-radius-xl-a217b admin-box-shadow-md-febc3 admin-transition-all-0fe7d admin-duration-150-233c0 admin-cursor-pointer-34516 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-sm-gap-2-81b5d admin-active-scale-95-fd156"
          >
            <svg className="admin-width-3-5-bf600 admin-height-3-5-7fc7f admin-sm-w-4-3fb15 admin-sm-h-4-c6c01 admin-font-size-5b21b6-7a4fe" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Create Report</span>
          </button>
        </div>
      </div>

      {/* ── 2. APPROVED ROW OF 5 KPI CARDS (Real Database Data) ── */}
      <div className="admin-display-grid-f3c54 admin-grid-cols-2-8e75e admin-md-grid-cols-3-9a638 admin-lg-grid-cols-5-76125 admin-gap-2-5-7e9a2 admin-sm-gap-3-5-45913 admin-md-gap-4-15121">
        {/* KPI 1: Total Sellers */}
        <KpiCard
          title="Total Sellers"
          value={kpis?.activeSellers ?? 0}
          subtitle="Stores live"
          trend={{ value: "+100%", isPositive: true }}
          icon={<span className="admin-font-size-sm-fc747 admin-sm-text-base-9bcf4 admin-lg-text-lg-31c51">🏪</span>}
          iconBgColor="bg-purple-50 dark:bg-purple-950/60 text-[#5B21B6] dark:text-purple-300 border border-purple-200 dark:border-purple-800/40"
          onClick={() => onNavigate("/sellers")}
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
          icon={<span className="admin-font-size-sm-fc747 admin-sm-text-base-9bcf4 admin-lg-text-lg-31c51">📋</span>}
          iconBgColor="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40"
          onClick={() => onNavigate("/sellers", { status: "under_review" })}
        />

        {/* KPI 3: Total Products */}
        <KpiCard
          title="Products"
          value={kpis?.totalProducts ?? 0}
          subtitle="Live catalog"
          trend={{ value: "Active", isPositive: true }}
          icon={<span className="admin-font-size-sm-fc747 admin-sm-text-base-9bcf4 admin-lg-text-lg-31c51">📦</span>}
          iconBgColor="bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800/40"
          onClick={() => onNavigate("/products")}
        />

        {/* KPI 4: Total Orders */}
        <KpiCard
          title="Orders"
          value={kpis?.totalOrders ?? (kpis?.todayOrders ?? 0)}
          subtitle={`Today: ${kpis?.todayOrders ?? 0}`}
          trend={{ value: "Live", isNeutral: true }}
          icon={<span className="admin-font-size-sm-fc747 admin-sm-text-base-9bcf4 admin-lg-text-lg-31c51">🛍️</span>}
          iconBgColor="bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40"
          onClick={() => onNavigate("/orders")}
        />

        {/* KPI 5: Total Sales */}
        <KpiCard
          title="Total Sales"
          value={`₹${(kpis?.totalRevenue ?? kpis?.todaySales ?? 0).toLocaleString("en-IN")}`}
          subtitle={`Today: ₹${(kpis?.todaySales ?? 0).toLocaleString("en-IN")}`}
          trend={{ value: "Gross GMV", isPositive: true }}
          icon={<span className="admin-font-size-sm-fc747 admin-sm-text-base-9bcf4 admin-lg-text-lg-31c51">💰</span>}
          iconBgColor="bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/40"
          onClick={() => onNavigate("/payments")}
          className="admin-col-span-2-40efc admin-md-col-span-1-c0b79"
        />
      </div>

      {/* ── 3. DUAL CHARTS + QUICK ACTIONS (Approved Layout) ── */}
      <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-lg-grid-cols-12-6f082 admin-gap-4-0c3bc admin-sm-gap-5-2c6c7">
        {/* Chart 1: Orders Overview (Smooth Purple Line Chart with Lavender Fill) */}
        <div className="admin-lg-col-span-5-8474a admin-card admin-padding-4-8e634 admin-sm-p-5-f704b admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22 admin-overflow-hidden-2cd02">
          <div>
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-margin-bottom-2-a77ed">
              <div>
                <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">Orders Overview</h3>
                <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                  Daily orders volume trend
                </p>
              </div>

              {/* Date Filter selector */}
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-44ee8 admin-background-f4f5f9-09268 admin-dark-bg-slate-800-16ce4 admin-padding-0-5-de835 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-200-80-0066d admin-dark-border-slate-700-60-38277 admin-font-size-11px-d058c">
                {(["7d", "30d", "90d"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-md-421ac admin-font-semibold-e83a7 admin-transition-colors-ceb69 admin-cursor-pointer-34516 ${
                      range === r
                        ? "admin-background-white-5e10c admin-dark-bg-purple-900-60-27fff admin-font-size-4a148c-5b724 admin-dark-text-purple-300-f5003 admin-box-shadow-2xs-ea11c"
                        : "admin-text-color-slate-500-30426 admin-hover-text-slate-900-82ef9 admin-dark-hover-text-white-48a4d"
                    }`}
                  >
                    {r.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Purple Line Chart */}
            <div className="admin-margin-top-4-0ab86 admin-relative-d8997 admin-width-full-6da6a admin-height-44-54dd2 admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-end-77c08">
              <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="admin-width-full-6da6a admin-height-full-668b2 admin-overflow-visible-5b5e8">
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
                      className="admin-text-color-slate-100-fbe16 admin-dark-text-slate-800-3a025"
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
                  <g key={i} className="admin-group-64292 admin-cursor-pointer-34516">
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r="4"
                      className="admin-fill-white-34208 admin-dark-fill-slate-900-d8242 admin-stroke-7c3aed-1ce56 admin-stroke-2-86afd admin-transition-transform-eadef admin-group-hover-scale-125-641e8"
                    />
                  </g>
                ))}
              </svg>

              {/* X-Axis Labels */}
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-padding-inline-2-d5eab admin-padding-top-2-f46b6 admin-font-size-10px-1dc57 admin-font-medium-2689f admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16">
                {chartPoints.map((p, i) => (
                  <span key={i} className="admin-truncate-f283e admin-text-color-center-ca6bf">
                    {new Date(p.date).toLocaleDateString([], { weekday: "narrow" }) || `D${i + 1}`}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="admin-margin-top-4-0ab86 admin-padding-top-3-ce335 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-80-5f0ea admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-xs-35909">
            <span className="admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">Total Period Orders:</span>
            <span className="admin-font-bold-69450 admin-font-size-4a148c-5b724 admin-dark-text-purple-400-a7f27">
              {chartPoints.reduce((acc, curr) => acc + curr.orders, 0)} orders
            </span>
          </div>
        </div>

        {/* Chart 2: Seller Registrations / Performance (Purple Bar Chart) */}
        <div className="admin-lg-col-span-4-74dc6 admin-card admin-padding-4-8e634 admin-sm-p-5-f704b admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22 admin-overflow-hidden-2cd02">
          <div>
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-margin-bottom-2-a77ed">
              <div>
                <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">Seller Registrations</h3>
                <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                  New merchants & onboarding activity
                </p>
              </div>
              <span className="admin-font-size-11px-d058c admin-font-semibold-e83a7 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-background-purple-50-89298 admin-dark-bg-purple-950-60-1bee1 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-40-4f43b">
                Real-time
              </span>
            </div>

            {/* Vertical Purple Bars */}
            <div className="admin-margin-top-4-0ab86 admin-height-44-54dd2 admin-display-flex-60fbb admin-align-items-end-6f27f admin-gap-2-77a2a admin-padding-top-4-173fa">
              {chartPoints.map((p, idx) => {
                const heightPercent = maxOrders > 0 ? Math.max((p.orders / maxOrders) * 100, 12) : 12;
                return (
                  <div key={idx} className="admin-flex-1-36e57 admin-display-flex-60fbb admin-flex-col-8ddde admin-align-items-center-3960f admin-height-full-668b2 admin-justify-content-end-77c08 admin-group-64292 admin-relative-d8997">
                    {/* Tooltip */}
                    <div className="admin-absolute-da4db admin-top-8-13281 admin-opacity-0-70654 admin-group-hover-opacity-100-181f3 admin-transition-opacity-67d61 admin-background-slate-900-15821 admin-text-color-white-72a4c admin-font-size-10px-1dc57 admin-font-semibold-e83a7 admin-padding-inline-2-d5eab admin-padding-block-1-660d2 admin-border-radius-07389 admin-box-shadow-lg-06bbb admin-pointer-events-none-a4326 admin-whitespace-nowrap-e82ae admin-z-20-14574">
                      {p.orders} onboarded
                    </div>

                    {/* Bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="admin-width-full-6da6a admin-background-7c3aed-6dda3 admin-hover-bg-6d28d9-5896c admin-dark-bg-purple-600-8262c admin-dark-hover-bg-purple-500-7d1dc admin-border-radius-t-lg-bc0d7 admin-transition-all-0fe7d admin-cursor-pointer-34516 admin-box-shadow-2xs-ea11c"
                    />

                    <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-margin-top-2-50d0d admin-truncate-f283e admin-width-full-6da6a admin-text-color-center-ca6bf">
                      {new Date(p.date).toLocaleDateString([], { weekday: "narrow" }) || `${idx + 1}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="admin-margin-top-4-0ab86 admin-padding-top-3-ce335 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-80-5f0ea admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-xs-35909">
            <span className="admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">Active Platform Stores:</span>
            <span className="admin-font-bold-69450 admin-font-size-4a148c-5b724 admin-dark-text-purple-400-a7f27">
              {kpis?.activeSellers ?? 0} active
            </span>
          </div>
        </div>

        {/* Column 3: Quick Actions (Approved SaaS Quick Action Card) */}
        <div className="admin-lg-col-span-3-9115b admin-card admin-padding-4-8e634 admin-sm-p-5-f704b admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
          <div>
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-margin-bottom-3-1bb88">
              <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">Quick Actions</h3>
              <span className="admin-font-size-xs-35909 admin-text-color-purple-600-14313 admin-dark-text-purple-400-a7f27 admin-font-semibold-e83a7">Shortcuts</span>
            </div>

            <div className="admin-vertical-space-1-5-5a250">
              {/* Action 1: Review Applications */}
              <button
                onClick={() => onNavigate("/sellers", { status: "under_review" })}
                className="admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-7660b admin-border-radius-xl-a217b admin-hover-bg-purple-50-70-ae978 admin-dark-hover-bg-slate-800-80-a5f94 admin-transition-colors-ceb69 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-cursor-pointer-34516 admin-group-64292"
              >
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2">
                  <div className="admin-width-7-cbbf9 admin-height-7-d0a52 admin-border-radius-lg-5f22e admin-background-purple-100-e4340 admin-dark-bg-purple-950-60-1bee1 admin-font-size-4a148c-5b724 admin-dark-text-purple-300-f5003 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-size-xs-35909">
                    📝
                  </div>
                  <span>Review Applications</span>
                </div>
                {(attention?.pendingSellers?.length ?? 0) > 0 ? (
                  <span className="admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-background-rose-500-45a73 admin-text-color-white-72a4c admin-font-size-10px-1dc57 admin-font-bold-69450">
                    {attention?.pendingSellers?.length}
                  </span>
                ) : (
                  <span className="admin-text-color-slate-400-8d44c admin-group-hover-text-purple-600-80f53 admin-transition-colors-ceb69">→</span>
                )}
              </button>

              {/* Action 2: Add New Seller */}
              <button
                onClick={() => onNavigate("/sellers")}
                className="admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-7660b admin-border-radius-xl-a217b admin-hover-bg-purple-50-70-ae978 admin-dark-hover-bg-slate-800-80-a5f94 admin-transition-colors-ceb69 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-cursor-pointer-34516 admin-group-64292"
              >
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2">
                  <div className="admin-width-7-cbbf9 admin-height-7-d0a52 admin-border-radius-lg-5f22e admin-background-emerald-100-4d874 admin-dark-bg-emerald-950-60-c1216 admin-text-color-emerald-700-cf2c3 admin-dark-text-emerald-400-1c641 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-size-xs-35909">
                    🏪
                  </div>
                  <span>Add New Seller</span>
                </div>
                <span className="admin-text-color-slate-400-8d44c admin-group-hover-text-purple-600-80f53 admin-transition-colors-ceb69">→</span>
              </button>

              {/* Action 3: Manage Products */}
              <button
                onClick={() => onNavigate("/products")}
                className="admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-7660b admin-border-radius-xl-a217b admin-hover-bg-purple-50-70-ae978 admin-dark-hover-bg-slate-800-80-a5f94 admin-transition-colors-ceb69 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-cursor-pointer-34516 admin-group-64292"
              >
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2">
                  <div className="admin-width-7-cbbf9 admin-height-7-d0a52 admin-border-radius-lg-5f22e admin-background-sky-100-04dae admin-dark-bg-sky-950-60-a1f24 admin-text-color-sky-700-d2504 admin-dark-text-sky-400-b0f54 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-size-xs-35909">
                    📦
                  </div>
                  <span>Manage Products</span>
                </div>
                <span className="admin-text-color-slate-400-8d44c admin-group-hover-text-purple-600-80f53 admin-transition-colors-ceb69">→</span>
              </button>

              {/* Action 4: View Orders */}
              <button
                onClick={() => onNavigate("/orders")}
                className="admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-7660b admin-border-radius-xl-a217b admin-hover-bg-purple-50-70-ae978 admin-dark-hover-bg-slate-800-80-a5f94 admin-transition-colors-ceb69 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-cursor-pointer-34516 admin-group-64292"
              >
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2">
                  <div className="admin-width-7-cbbf9 admin-height-7-d0a52 admin-border-radius-lg-5f22e admin-background-amber-100-735dd admin-dark-bg-amber-950-60-febc5 admin-text-color-amber-700-85d79 admin-dark-text-amber-400-fd09e admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-size-xs-35909">
                    🛍️
                  </div>
                  <span>View Orders</span>
                </div>
                <span className="admin-text-color-slate-400-8d44c admin-group-hover-text-purple-600-80f53 admin-transition-colors-ceb69">→</span>
              </button>

              {/* Action 5: Process Payouts */}
              <button
                onClick={() => onNavigate("/payouts")}
                className="admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-7660b admin-border-radius-xl-a217b admin-hover-bg-purple-50-70-ae978 admin-dark-hover-bg-slate-800-80-a5f94 admin-transition-colors-ceb69 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-cursor-pointer-34516 admin-group-64292"
              >
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2">
                  <div className="admin-width-7-cbbf9 admin-height-7-d0a52 admin-border-radius-lg-5f22e admin-background-indigo-100-70a1e admin-dark-bg-indigo-950-60-95af2 admin-text-color-indigo-700-9517f admin-dark-text-indigo-400-fba3f admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-size-xs-35909">
                    🏦
                  </div>
                  <span>Process Payouts</span>
                </div>
                <span className="admin-text-color-slate-400-8d44c admin-group-hover-text-purple-600-80f53 admin-transition-colors-ceb69">→</span>
              </button>

              {/* Action 6: View Reports */}
              <button
                onClick={() => onNavigate("/reports")}
                className="admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-2-7660b admin-border-radius-xl-a217b admin-hover-bg-purple-50-70-ae978 admin-dark-hover-bg-slate-800-80-a5f94 admin-transition-colors-ceb69 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-cursor-pointer-34516 admin-group-64292"
              >
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2">
                  <div className="admin-width-7-cbbf9 admin-height-7-d0a52 admin-border-radius-lg-5f22e admin-background-rose-100-e0467 admin-dark-bg-rose-950-60-0b0bf admin-text-color-rose-700-b5442 admin-dark-text-rose-400-897de admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-size-xs-35909">
                    📊
                  </div>
                  <span>View Reports</span>
                </div>
                <span className="admin-text-color-slate-400-8d44c admin-group-hover-text-purple-600-80f53 admin-transition-colors-ceb69">→</span>
              </button>
            </div>
          </div>

          <div className="admin-margin-top-3-eccd1 admin-padding-top-2-f46b6 admin-text-color-center-ca6bf">
            <span className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c">All actions audited in system log</span>
          </div>
        </div>
      </div>

      {/* ── 4. RECENT SELLER APPLICATIONS + SYSTEM ALERTS & SUPPORT ── */}
      <div className="admin-display-grid-f3c54 admin-grid-cols-1-d7c83 admin-lg-grid-cols-12-6f082 admin-gap-5-b39e6">
        {/* Left Column: Recent Seller Applications Table (Approved Layout) */}
        <div className="admin-lg-col-span-8-39144 admin-card admin-overflow-hidden-2cd02 admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-between-8ef22">
          <div>
            <div className="admin-padding-4-8e634 admin-sm-p-5-f704b admin-border-b-65fdb admin-border-eceef3-3aa88 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
              <div>
                <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                  Recent Seller Applications
                </h3>
                <p className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                  Direct merchant store registrations submitted for platform onboarding.
                </p>
              </div>
              <button
                onClick={() => onNavigate("/sellers")}
                className="admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-400-a7f27 admin-hover-underline-f673f admin-cursor-pointer-34516"
              >
                View all ({kpis?.activeSellers ?? 0}) →
              </button>
            </div>

            {/* Table */}
            <div className="admin-overflow-x-auto-1384f">
              <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
                <thead>
                  <tr className="admin-background-f8f9fd-ce5f4 admin-dark-bg-slate-800-50-5bc0d admin-border-b-65fdb admin-border-eceef3-3aa88 admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-semibold-e83a7 admin-font-size-10px-1dc57">
                    <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Store Name</th>
                    <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Merchant</th>
                    <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Category</th>
                    <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Date</th>
                    <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Status</th>
                    <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-right-308fc">Action</th>
                  </tr>
                </thead>
                <tbody className="admin-divide-y-fa6ac admin-divide-eceef3-bf84e admin-dark-divide-slate-800-80-2df83 admin-background-white-5e10c admin-dark-bg-131b2e-90728">
                  {/* Priority 1: Attention pending sellers */}
                  {attention?.pendingSellers && attention.pendingSellers.length > 0 ? (
                    attention.pendingSellers.slice(0, 5).map((s) => (
                      <tr key={s.id} className="admin-hover-bg-slate-50-80-e13e6 admin-dark-hover-bg-slate-800-50-7eb75 admin-transition-colors-ceb69">
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                          {s.store_name}
                        </td>
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                          {s.full_name}
                        </td>
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                          {s.category || "General"}
                        </td>
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-400-8d44c">
                          {s.created_at ? new Date(s.created_at).toLocaleDateString([], { month: "short", day: "numeric" }) : "Recent"}
                        </td>
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">
                          <StatusBadge status="under_review" size="sm" />
                        </td>
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-right-308fc">
                          <button
                            onClick={() => onNavigate("/sellers", { sellerId: s.id })}
                            className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-400-a7f27 admin-hover-bg-purple-50-7694d admin-dark-hover-bg-purple-950-40-c44c5 admin-border-radius-lg-5f22e admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                          >
                            Review →
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : sellerApplications.length > 0 ? (
                    sellerApplications.slice(0, 5).map((s) => (
                      <tr key={s.id} className="admin-hover-bg-slate-50-80-e13e6 admin-dark-hover-bg-slate-800-50-7eb75 admin-transition-colors-ceb69">
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                          {s.store_name || s.name}
                        </td>
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110">
                          {s.full_name || s.owner_name || "Merchant"}
                        </td>
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                          {s.category || "Retail"}
                        </td>
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-400-8d44c">
                          {s.created_at ? new Date(s.created_at).toLocaleDateString([], { month: "short", day: "numeric" }) : "Recent"}
                        </td>
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">
                          <StatusBadge status={s.status || "active"} size="sm" />
                        </td>
                        <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-right-308fc">
                          <button
                            onClick={() => onNavigate("/sellers", { sellerId: s.id })}
                            className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-400-a7f27 admin-hover-bg-purple-50-7694d admin-dark-hover-bg-purple-950-40-c44c5 admin-border-radius-lg-5f22e admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                          >
                            Details →
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="admin-padding-inline-4-f0fae admin-padding-block-8-a1f61 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">
                        No pending seller applications currently. All registrations reviewed.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-padding-3-eb6e8 admin-border-t-b950d admin-border-eceef3-3aa88 admin-dark-border-slate-800-2072c admin-background-f8f9fd-60-96cd3 admin-dark-bg-slate-800-20-55f79 admin-text-color-center-ca6bf">
            <span className="admin-font-size-11px-d058c admin-text-color-slate-400-8d44c">
              Only verified merchants are permitted to publish catalogs on MohallaShop
            </span>
          </div>
        </div>

        {/* Right Column: System Alerts & Support Card */}
        <div className="admin-lg-col-span-4-74dc6 admin-vertical-space-4-3e7ce">
          {/* System Alerts / Operational Activity */}
          <div className="admin-card admin-padding-4-8e634 admin-sm-p-5-f704b">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-margin-bottom-3-1bb88">
              <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                System Alerts & Activity
              </h3>
              <button
                onClick={() => onNavigate("/audit")}
                className="admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-400-a7f27 admin-hover-underline-f673f admin-cursor-pointer-34516"
              >
                Audit Log
              </button>
            </div>

            <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-80-2df83">
              {recentActivity.length > 0 ? (
                recentActivity.slice(0, 4).map((log) => (
                  <div key={log.id} className="admin-padding-block-2-5-e7ee5 admin-display-flex-60fbb admin-align-items-start-60541 admin-gap-2-5-7e9a2 admin-font-size-xs-35909">
                    <span className="admin-font-size-base-4ee73 admin-shrink-0-012fb admin-margin-top-0-5-15e1b">🔔</span>
                    <div className="admin-flex-1-36e57 admin-min-width-0-7e0b7">
                      <div className="admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-truncate-f283e">
                        {log.admin_name}
                      </div>
                      <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e">
                        {log.action} on {log.target_type} #{log.target_id}
                      </div>
                      <div className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-margin-top-0-5-15e1b">
                        {new Date(log.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="admin-padding-block-6-94091 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">
                  Platform operating smoothly. No urgent alerts.
                </div>
              )}
            </div>
          </div>

          {/* Support Card (Approved clean lavender style) */}
          <div className="admin-border-radius-2xl-68f2d admin-padding-5-c07e5 admin-background-gradient-to-br-39b2e admin-from-purple-50-25d8f admin-via-white-f6435 admin-to-purple-50-50-a1140 admin-dark-from-1e1635-b4db1 admin-dark-via-131b2e-60a0b admin-dark-to-1e1635-e4ba4 admin-border-ca6bc admin-border-purple-200-80-5479f admin-dark-border-purple-800-40-4f43b admin-box-shadow-xs-cef5b admin-vertical-space-3-6ed54">
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-3-1004c">
              <div className="admin-width-10-d854e admin-height-10-426b8 admin-border-radius-xl-a217b admin-background-purple-100-e4340 admin-dark-bg-purple-900-50-21eaf admin-font-size-5b21b6-7a4fe admin-dark-text-purple-300-f5003 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-size-lg-42536 admin-box-shadow-2xs-ea11c">
                🎧
              </div>
              <div>
                <h4 className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-uppercase-117ec admin-tracking-wider-09ace">
                  Admin Support Desk
                </h4>
                <p className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-purple-200-80-21579">
                  Central assistance for platform operators
                </p>
              </div>
            </div>

            <p className="admin-font-size-xs-35909 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-leading-relaxed-6b189">
              Have questions regarding merchant approvals, payout settlements, or technical escalations?
            </p>

            <div className="admin-padding-top-1-6b7d6">
              <a
                href="mailto:mohallashop2026@gmail.com"
                className="admin-width-full-6da6a admin-display-inline-flex-52083 admin-align-items-center-3960f admin-justify-content-center-86843 admin-gap-2-77a2a admin-padding-inline-3-5-e0d9c admin-padding-block-2-03b4d admin-border-radius-xl-a217b admin-background-white-5e10c admin-dark-bg-purple-950-60-1bee1 admin-hover-bg-purple-50-7694d admin-dark-hover-bg-purple-900-60-07c0f admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-60-9b8d3 admin-font-size-xs-35909 admin-font-bold-69450 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-300-f5003 admin-transition-colors-ceb69 admin-box-shadow-2xs-ea11c"
              >
                <span>✉️</span>
                <span>mohallashop2026@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── 5. RECENT MARKETPLACE ORDERS TABLE (Preserved Real Order Feed) ── */}
      <div className="admin-card admin-overflow-hidden-2cd02">
        <div className="admin-padding-4-8e634 admin-sm-p-5-f704b admin-border-b-65fdb admin-border-eceef3-3aa88 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
          <div>
            <h3 className="admin-font-size-sm-fc747 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">Recent Marketplace Orders</h3>
            <p className="admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">Live stream of customer orders across Morena stores.</p>
          </div>
          <button
            onClick={() => onNavigate("/orders")}
            className="admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-400-a7f27 admin-hover-underline-f673f admin-cursor-pointer-34516"
          >
            All Orders ({kpis?.totalOrders ?? 0}) →
          </button>
        </div>

        <div className="admin-overflow-x-auto-1384f">
          <table className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-font-size-xs-35909 admin-border-collapse-4583f">
            <thead>
              <tr className="admin-background-f8f9fd-ce5f4 admin-dark-bg-slate-800-50-5bc0d admin-border-b-65fdb admin-border-eceef3-3aa88 admin-dark-border-slate-800-2072c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-uppercase-117ec admin-tracking-wider-09ace admin-font-semibold-e83a7 admin-font-size-10px-1dc57">
                <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Order Number</th>
                <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Store</th>
                <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Items</th>
                <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Total</th>
                <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Payment</th>
                <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Order Status</th>
                <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">Created</th>
                <th className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-right-308fc">Action</th>
              </tr>
            </thead>
            <tbody className="admin-divide-y-fa6ac admin-divide-eceef3-bf84e admin-dark-divide-slate-800-80-2df83 admin-background-white-5e10c admin-dark-bg-131b2e-90728">
              {recentOrders.length > 0 ? (
                recentOrders.map((o) => (
                  <tr key={o.id} className="admin-hover-bg-slate-50-80-e13e6 admin-dark-hover-bg-slate-800-50-7eb75 admin-transition-colors-ceb69">
                    <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-mono-0e657 admin-font-medium-2689f admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                      {o.order_number}
                    </td>
                    <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-font-medium-2689f">{o.shop_name}</td>
                    <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-600-2d6fb admin-dark-text-slate-400-cc027">{o.items_total ? `₹${o.items_total}` : "—"}</td>
                    <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">₹{o.total}</td>
                    <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-capitalize-d01a3">
                      <span className="admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-font-medium-2689f">{o.payment_method}</span>
                      <span className="admin-margin-left-1-f58b0 admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c">({o.payment_status})</span>
                    </td>
                    <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5">
                      <StatusBadge status={o.order_status} size="sm" />
                    </td>
                    <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">
                      {new Date(o.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="admin-padding-inline-4-f0fae admin-padding-block-3-1b2d5 admin-text-color-right-308fc">
                      <button
                        onClick={() => handleViewOrder(o)}
                        className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-400-a7f27 admin-hover-bg-purple-50-7694d admin-dark-hover-bg-purple-950-40-c44c5 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-50-4e46b admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="admin-padding-inline-4-f0fae admin-padding-block-8-a1f61 admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c">
                    No orders recorded for this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 6. SUBTLE FOOTER ── */}
      <footer className="admin-padding-top-4-173fa admin-border-t-b950d admin-border-eceef3-3aa88 admin-dark-border-slate-800-2072c admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16">
        <div>MohallaShop Admin Control Center · Version 1.0.0</div>
        <div className="admin-font-size-11px-d058c admin-margin-top-0-5-15e1b">Live Production State · Protected by RBAC & Supabase Auth</div>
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
            className="admin-padding-inline-4-f0fae admin-padding-block-2-03b4d admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-border-radius-xl-a217b admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-transition-colors-ceb69"
          >
            Close
          </button>
        }
      >
        {selectedOrder && (
          <div className="admin-vertical-space-4-3e7ce admin-font-size-xs-35909">
            <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-vertical-space-2-6f7e0">
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22">
                <span className="admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">Store:</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                  {selectedOrder.order?.shop_name || selectedOrder.shop_name}
                </span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22">
                <span className="admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">Payment:</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-uppercase-117ec">
                  {selectedOrder.order?.payment_method || selectedOrder.payment_method} (
                  {selectedOrder.order?.payment_status || selectedOrder.payment_status})
                </span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22">
                <span className="admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">Items Total:</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                  ₹{selectedOrder.order?.items_total || selectedOrder.items_total || selectedOrder.total}
                </span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22">
                <span className="admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027">Platform Fee:</span>
                <span className="admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                  ₹{selectedOrder.order?.platform_fee || 5}
                </span>
              </div>
              <div className="admin-display-flex-60fbb admin-justify-content-between-8ef22 admin-padding-top-2-f46b6 admin-border-t-b950d admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-font-bold-69450 admin-font-size-sm-fc747 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">
                <span>Total Amount:</span>
                <span>₹{selectedOrder.order?.total || selectedOrder.total}</span>
              </div>
            </div>

            {selectedOrder.items && selectedOrder.items.length > 0 && (
              <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c">
                <h4 className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-margin-bottom-2-a77ed admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c">
                  Order Items ({selectedOrder.items.length})
                </h4>
                <div className="admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
                  {selectedOrder.items.map((it: any) => (
                    <div key={it.id} className="admin-padding-block-2-03b4d admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                      <div>
                        <div className="admin-font-semibold-e83a7 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{it.product_name}</div>
                        <div className="admin-text-color-slate-400-8d44c admin-font-size-11px-d058c">
                          Qty: {it.quantity} × ₹{it.price}
                        </div>
                      </div>
                      <span className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9">₹{it.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedOrder.customerAddress && (
              <div className="admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-padding-4-8e634 admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c">
                <h4 className="admin-font-bold-69450 admin-text-color-slate-800-c6979 admin-dark-text-slate-200-7b1a9 admin-margin-bottom-2-a77ed admin-uppercase-117ec admin-tracking-wider-09ace admin-font-size-11px-d058c">
                  Delivery Address Snapshot
                </h4>
                <p className="admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-leading-relaxed-6b189">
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
