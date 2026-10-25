import React, { useState } from "react";
import type { Seller, SellerDashboardData } from "@/types/seller";
import {
  IconSearch,
  IconBell,
  IconPackage,
  IconOrders,
  IconStore,
  IconOffers,
} from "./SellerIcons";
export { AnimatedCounter } from "./AnimatedCounter";
import { AnimatedCounter } from "./AnimatedCounter";

interface SellerDashboardProps {
  data: SellerDashboardData | null;
  seller?: Seller;
  onNavigate?: (tab: string) => void;
  onNavigateTab?: (tab: string) => void;
  isLoading?: boolean;
  onRefresh?: () => void;
}

// Recent orders shown on the dashboard (newest first)
const RECENT_ORDERS = [
  {
    id: "#MSC0125",
    items: "2 items • ₹117",
    customer: "Rahul Sharma",
    time: "10:24 AM",
    status: "Pending",
    statusClass: "bg-amber-50 text-amber-700 border-amber-200",
    img: "/images/1582284540020-8acbe03f4924.jpg",
  },
  {
    id: "#MSC0124",
    items: "5 items • ₹450",
    customer: "Priya Singh",
    time: "09:18 AM",
    status: "Preparing",
    statusClass: "bg-blue-50 text-blue-700 border-blue-200",
    img: "/images/1542838132-92c53300491e.jpg",
  },
  {
    id: "#MSC0123",
    items: "3 items • ₹280",
    customer: "Amit Kumar",
    time: "08:45 AM",
    status: "Ready",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    img: "/images/1517686469429-8bdb88b9f907.jpg",
  },
  {
    id: "#MSC0122",
    items: "1 item • ₹98",
    customer: "Neha Verma",
    time: "07:32 AM",
    status: "Out for Delivery",
    statusClass: "bg-purple-50 text-purple-700 border-purple-200",
    img: "/images/1586201375761-83865001e31c.jpg",
  },
  {
    id: "#MSC0121",
    items: "4 items • ₹320",
    customer: "Saurav Patel",
    time: "Yesterday",
    status: "Delivered",
    statusClass: "bg-slate-100 text-slate-700 border-slate-200",
    img: "/images/1568584711075-3d021a7c3ca3.jpg",
  },
  {
    id: "#MSC0120",
    items: "6 items • ₹540",
    customer: "Vikram Yadav",
    time: "Yesterday",
    status: "Cancelled",
    statusClass: "bg-rose-50 text-rose-700 border-rose-200",
    img: "/images/1518110925495-5fe2fda0442c.jpg",
  },
];


export const SellerDashboard: React.FC<SellerDashboardProps> = ({
  data,
  seller = {
    id: 1,
    full_name: "Bhanu Kirana & Daily Needs",
    store_name: "Bhanu Kirana & Daily Needs",
    shop_id: 124,
  } as Seller,
  onNavigate,
  onNavigateTab,
  onRefresh = () => {},
}) => {
  const navigate = onNavigate || onNavigateTab || (() => {});
  const [salesFilter, setSalesFilter] = useState<"week" | "month" | "year">("week");
  const [customerTab, setCustomerTab] = useState<"new" | "repeat" | "top">("new");
  const [searchQuery, setSearchQuery] = useState("");
  const [showBanner, setShowBanner] = useState(true);
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

  // Chart series per timeframe — today's bar is highlighted by default
  const today = new Date();
  const activeIdx =
    salesFilter === "week"
      ? (today.getDay() + 6) % 7 // Mon = 0 … Sun = 6
      : salesFilter === "month"
      ? Math.min(3, Math.ceil(today.getDate() / 7) - 1) // Week 1-4 of this month
      : Math.min(7, today.getMonth()); // Jan = 0 … Aug = 7

  const salesChartData: { label: string; value: number; active?: boolean }[] = (
    salesFilter === "week"
      ? [
          { label: "Mon", value: 5200 },
          { label: "Tue", value: 6500 },
          { label: "Wed", value: 6800 },
          { label: "Thu", value: 7500 },
          { label: "Fri", value: 8450 },
          { label: "Sat", value: 10200 },
          { label: "Sun", value: 12500 },
        ]
      : salesFilter === "month"
      ? [
          { label: "Week 1", value: 8200 },
          { label: "Week 2", value: 9600 },
          { label: "Week 3", value: 7400 },
          { label: "Week 4", value: 11500 },
        ]
      : [
          { label: "Jan", value: 6200 },
          { label: "Feb", value: 7100 },
          { label: "Mar", value: 8400 },
          { label: "Apr", value: 9600 },
          { label: "May", value: 7800 },
          { label: "Jun", value: 10500 },
          { label: "Jul", value: 8900 },
          { label: "Aug", value: 11200 },
        ]
  ).map((d, i) => ({ ...d, active: i === activeIdx }));


  // Dynamic or fallback values matching reference image
  const metrics = data?.metrics;
  const todaySalesVal = Number(metrics?.todaySales || 4099);
  const todayOrdersVal = Number(metrics?.todayOrders || metrics?.totalOrders || 8);
  const pendingAmountVal = Number(metrics?.availablePayout || 2850);
  const totalProductsVal = Number(metrics?.totalProducts || 123);
  const lowStockVal = Number(metrics?.lowStockAlerts || 5);

  const storeName = seller.display_name || seller.store_name || "Bhanu Kirana & Daily Needs";
  const storeId = `MS00${seller.shop_id || seller.id || "124"}`;

  return (
    <div className="w-full space-y-4 text-[#0F172A] font-sans">


      {/* ── PROMOTIONAL BANNER ── */}
      {showBanner && (
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#4A148C] via-[#5B21F5] to-[#7C3AED] text-white p-5 sm:p-6 shadow-md shadow-purple-900/10">
          <div className="relative z-10 max-w-xl">
            <h2 className="text-lg sm:text-xl font-black font-display tracking-tight flex items-center gap-2">
              <span>Grow Your Mohalla Business</span>
              <span className="text-base">📈</span>
            </h2>
            <p className="text-xs text-purple-100/95 mt-1.5 font-medium leading-relaxed">
              Add more products, run offers and reach more customers in your area.
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => navigate("products")}
                className="px-4 py-2 rounded-xl bg-white text-[#4A148C] hover:bg-purple-50 font-extrabold text-xs shadow-sm transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>Add Product</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* 3D Decorative Shop Graphic & Badge on the right */}
          <div className="hidden md:flex items-center gap-4 absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none select-none">
            {/* Soft Floating Badge */}
            <div className="bg-white/95 backdrop-blur-xs text-[#4A148C] px-3.5 py-1.5 rounded-xl shadow-lg border border-purple-100 text-right rotate-[-4deg]">
              <div className="text-[10px] font-extrabold leading-tight">More Orders</div>
              <div className="text-[9px] font-semibold text-purple-600">More Customers</div>
            </div>

            {/* 3D Illustrated Shop Asset */}
            <div className="relative w-36 h-28 flex items-center justify-center">
              <svg viewBox="0 0 160 120" className="w-full h-full drop-shadow-xl" fill="none">
                {/* Store Roof Awning */}
                <path d="M15 35 L145 35 L135 55 L25 55 Z" fill="#F97316" />
                <path d="M35 35 L55 35 L50 55 L30 55 Z" fill="#FFFFFF" />
                <path d="M75 35 L95 35 L90 55 L70 55 Z" fill="#FFFFFF" />
                <path d="M115 35 L135 35 L130 55 L110 55 Z" fill="#FFFFFF" />
                {/* Store Base Building */}
                <rect x="25" y="55" width="110" height="55" rx="8" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="2" />
                {/* Glass Door / Window */}
                <rect x="35" y="65" width="45" height="40" rx="4" fill="#60A5FA" fillOpacity="0.3" stroke="#93C5FD" strokeWidth="1.5" />
                <rect x="90" y="65" width="35" height="45" rx="4" fill="#3B82F6" fillOpacity="0.2" stroke="#60A5FA" strokeWidth="1.5" />
                {/* Small parcels & goods */}
                <rect x="10" y="85" width="18" height="18" rx="3" fill="#F59E0B" />
                <rect x="18" y="92" width="16" height="16" rx="3" fill="#D97706" />
                <circle cx="58" cy="78" r="4" fill="#EF4444" />
                <circle cx="68" cy="78" r="4" fill="#10B981" />
              </svg>
            </div>
          </div>

          {/* Dismiss button */}
          <button
            type="button"
            onClick={() => setShowBanner(false)}
            className="absolute top-3 right-3 text-purple-200 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            aria-label="Dismiss banner"
          >
            ✕
          </button>
        </section>
      )}

      {/* ── 5 SUMMARY METRIC CARDS (Image 2 Exact) ── */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Card 1: Today's Sales */}
        <div
          onClick={() => navigate("orders")}
          className="bg-white p-3 sm:p-3.5 rounded-2xl border border-emerald-200 shadow-2xs flex items-center gap-2.5 cursor-pointer hover:shadow-md hover:border-emerald-400 transition-all"
          title="Click to view Orders"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-slate-500 block leading-none">Today&apos;s Sales</span>
            <div className="text-xl font-black text-slate-900 tracking-tight mt-1">
              <AnimatedCounter value={todaySalesVal} prefix="₹" />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-emerald-600 truncate">↑ 18% vs yesterday</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-emerald-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 2: Today's Orders */}
        <div
          onClick={() => navigate("orders")}
          className="bg-white p-3 sm:p-3.5 rounded-2xl border border-purple-200 shadow-2xs flex items-center gap-2.5 cursor-pointer hover:shadow-md hover:border-purple-400 transition-all"
          title="Click to view Orders"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#7C3AED] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-slate-500 block leading-none">Today&apos;s Orders</span>
            <div className="text-xl font-black text-slate-900 tracking-tight mt-1">
              <AnimatedCounter value={todayOrdersVal} />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-emerald-600 truncate">↑ 2 new</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-[#7C3AED] shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 3: Pending Amount */}
        <div
          onClick={() => navigate("earnings")}
          className="bg-white p-3 sm:p-3.5 rounded-2xl border border-amber-200 shadow-2xs flex items-center gap-2.5 cursor-pointer hover:shadow-md hover:border-amber-400 transition-all"
          title="Click to view Settlements"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-slate-500 block leading-none">Pending Amount</span>
            <div className="text-xl font-black text-slate-900 tracking-tight mt-1">
              <AnimatedCounter value={pendingAmountVal} prefix="₹" />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-amber-600 truncate">Transfer in 7 days</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-amber-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 4: Total Products */}
        <div
          onClick={() => navigate("products")}
          className="bg-white p-3 sm:p-3.5 rounded-2xl border border-sky-200 shadow-2xs flex items-center gap-2.5 cursor-pointer hover:shadow-md hover:border-sky-400 transition-all"
          title="Click to view Products"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-slate-500 block leading-none">Total Products</span>
            <div className="text-xl font-black text-slate-900 tracking-tight mt-1">
              <AnimatedCounter value={totalProductsVal} />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-emerald-600 truncate">↑ 4 added</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-sky-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 5: Low Stock Items */}
        <div
          onClick={() => navigate("inventory")}
          className="bg-white p-3 sm:p-3.5 rounded-2xl border border-rose-200 shadow-2xs flex items-center gap-2.5 cursor-pointer hover:shadow-md hover:border-rose-400 transition-all"
          title="Click to view Low Stock Items"
        >
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold text-slate-500 block leading-none">Low Stock Items</span>
            <div className="text-xl font-black text-slate-900 tracking-tight mt-1">
              <AnimatedCounter value={lowStockVal} />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-rose-600 truncate">↓ Need restock</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-rose-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ── MIDDLE ROW: Sales Overview (Col 5) + Recent Orders (Col 4) + Quick Actions (Col 3) ── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Sales Overview Chart */}
        <div className="lg:col-span-5 bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight">
                Sales Overview
              </h3>
            </div>

            {/* Timeframe Toggles: This Week / This Month / This Year */}
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl text-xs font-semibold text-slate-500">
              <button
                type="button"
                onClick={() => setSalesFilter("week")}
                className={`px-2.5 py-0.5 rounded-lg transition-colors cursor-pointer text-[11px] ${
                  salesFilter === "week"
                    ? "bg-[#5B21F5] text-white font-bold shadow-xs"
                    : "hover:text-slate-900"
                }`}
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => setSalesFilter("month")}
                className={`px-2.5 py-0.5 rounded-lg transition-colors cursor-pointer text-[11px] ${
                  salesFilter === "month"
                    ? "bg-[#5B21F5] text-white font-bold shadow-xs"
                    : "hover:text-slate-900"
                }`}
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setSalesFilter("year")}
                className={`px-2.5 py-0.5 rounded-lg transition-colors cursor-pointer text-[11px] ${
                  salesFilter === "year"
                    ? "bg-[#5B21F5] text-white font-bold shadow-xs"
                    : "hover:text-slate-900"
                }`}
              >
                This Year
              </button>
            </div>
          </div>

          {/* Gradient Bar Chart (Image 2 style) */}
          <div className="pt-2 w-full">
            <div className="flex gap-2">
              {/* Y-axis labels — same height as the bars area so ticks line up */}
              <div className="w-6 h-44 shrink-0 flex flex-col justify-between text-[9px] text-slate-400 font-semibold text-right pr-0.5 pointer-events-none">
                <span>12k</span>
                <span>9k</span>
                <span>6k</span>
                <span>3k</span>
                <span>0</span>
              </div>

              <div className="flex-1 min-w-0">
                {/* Grid + bars */}
                <div className="relative h-44 flex items-end justify-between gap-2 border-b border-slate-200">
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="border-b border-slate-100" />
                    ))}
                    <div />
                  </div>

                  {/* Soft area wash behind the bars */}
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="salesAreaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>
                    <path
                      d={`M0,100 ${salesChartData
                        .map((d, i) => {
                          const x = ((i + 0.5) / salesChartData.length) * 100;
                          const y = 100 - Math.min(100, (d.value / 12000) * 100);
                          return `L${x.toFixed(2)},${y.toFixed(2)}`;
                        })
                        .join(" ")} L100,100 Z`}
                      fill="url(#salesAreaFill)"
                    />
                  </svg>

                  {salesChartData.map((d, idx) => {
                    const barPx = Math.min(172, Math.max(6, Math.round((d.value / 12000) * 176)));
                    const isActive = hoveredBar ? hoveredBar === d.label : !!d.active;
                    const tooltipDate =
                      salesFilter === "week"
                        ? new Date(Date.now() + (idx - activeIdx) * 86400000).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })
                        : d.label;

                    return (
                      <div
                        key={d.label}
                        onMouseEnter={() => setHoveredBar(d.label)}
                        onMouseLeave={() => setHoveredBar(null)}
                        onFocus={() => setHoveredBar(d.label)}
                        tabIndex={0}
                        className="relative z-10 flex flex-col items-center justify-end h-full cursor-pointer"
                        style={{ width: "100%" }}
                      >
                        {isActive && (
                          <div
                            className="absolute z-30 bg-[#0F172A] text-white px-2.5 py-1.5 rounded-lg text-[10px] shadow-xl whitespace-nowrap"
                            style={{ bottom: barPx + 8 }}
                          >
                            <div className="font-black">₹{d.value.toLocaleString("en-IN")}</div>
                            <div className="text-[9px] text-slate-300">{tooltipDate}</div>
                            <div className="w-2 h-2 bg-[#0F172A] rotate-45 mx-auto -mb-2.5 mt-1" />
                          </div>
                        )}

                        <div
                          className={`w-full max-w-[46px] rounded-t-lg transition-all duration-300 ${
                            isActive
                              ? "bg-gradient-to-t from-[#C4B5FD] to-[#7C3AED] ring-1 ring-[#7C3AED]/25"
                              : "bg-gradient-to-t from-[#DDD6FE] to-[#A78BFA] hover:from-[#DDD6FE] hover:to-[#8B5CF6]"
                          }`}
                          style={{ height: `${barPx}px` }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* X-axis labels */}
                <div className="flex justify-between gap-2 mt-1.5">
                  {salesChartData.map((d) => (
                    <span
                      key={d.label}
                      className={`flex-1 text-center text-[9px] font-bold truncate ${
                        (hoveredBar ? hoveredBar === d.label : d.active)
                          ? "text-slate-900"
                          : "text-slate-500"
                      }`}
                    >
                      {d.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Orders List (Col 4) */}
        <div className="lg:col-span-4 bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-sm text-slate-900">Recent Orders</h3>
            <button
              type="button"
              onClick={() => navigate("orders")}
              className="text-xs font-bold text-[#6C2BD9] hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          <div className="space-y-2.5">
            {RECENT_ORDERS.filter((o) => o && o.id).map((ord) => (
              <div
                key={ord.id}
                onClick={() => navigate("orders")}
                className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer border border-transparent hover:border-slate-100"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={ord.img}
                    alt={ord.id}
                    className="w-9 h-9 rounded-lg object-cover bg-slate-100 shrink-0 border border-slate-200"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/images/1582284540020-8acbe03f4924.jpg";
                    }}
                  />
                  <div className="truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900">{ord.id}</span>
                      <span className="text-[10px] text-slate-400 font-medium">{ord.time}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {ord.customer} · <span className="font-semibold text-slate-700">{ord.items}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${ord.statusClass}`}
                  >
                    {ord.status}
                  </span>
                  <span className="text-slate-400 text-xs font-bold">›</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions (6 Tiles) + Low Stock Alert (Col 3) */}
        <div className="lg:col-span-3 flex flex-col gap-3.5">
          {/* Quick Actions Panel */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex-1">
            <h3 className="font-extrabold text-sm text-slate-900 mb-3">Quick Actions</h3>

            <div className="grid grid-cols-2 gap-2.5">
              {/* 1. Add Product */}
              <button
                type="button"
                onClick={() => navigate("products")}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 transition-colors group cursor-pointer text-center"
              >
                <div className="w-8 h-8 rounded-lg bg-[#6C2BD9] text-white flex items-center justify-center text-sm font-bold shadow-xs group-hover:scale-105 transition-transform">
                  ＋
                </div>
                <span className="text-[10px] font-bold text-slate-800 mt-1.5 leading-tight">
                  Add Product
                </span>
              </button>

              {/* 2. Add Multiple */}
              <button
                type="button"
                onClick={() => navigate("products")}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors group cursor-pointer text-center"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-xs group-hover:scale-105 transition-transform">
                  📋
                </div>
                <span className="text-[10px] font-bold text-slate-800 mt-1.5 leading-tight">
                  Add Multiple
                </span>
              </button>

              {/* 3. View Orders */}
              <button
                type="button"
                onClick={() => navigate("orders")}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 transition-colors group cursor-pointer text-center"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center text-sm font-bold shadow-xs group-hover:scale-105 transition-transform">
                  📑
                </div>
                <span className="text-[10px] font-bold text-slate-800 mt-1.5 leading-tight">
                  View Orders
                </span>
              </button>

              {/* 4. Manage Inventory */}
              <button
                type="button"
                onClick={() => navigate("inventory")}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 transition-colors group cursor-pointer text-center"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-sm font-bold shadow-xs group-hover:scale-105 transition-transform">
                  📦
                </div>
                <span className="text-[10px] font-bold text-slate-800 mt-1.5 leading-tight">
                  Manage Inventory
                </span>
              </button>

              {/* 5. Create Offer */}
              <button
                type="button"
                onClick={() => navigate("offers")}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 transition-colors group cursor-pointer text-center"
              >
                <div className="w-8 h-8 rounded-lg bg-rose-500 text-white flex items-center justify-center text-sm font-bold shadow-xs group-hover:scale-105 transition-transform">
                  🏷️
                </div>
                <span className="text-[10px] font-bold text-slate-800 mt-1.5 leading-tight">
                  Create Offer
                </span>
              </button>

              {/* 6. Store Settings */}
              <button
                type="button"
                onClick={() => navigate("settings")}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 transition-colors group cursor-pointer text-center"
              >
                <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center text-sm font-bold shadow-xs group-hover:scale-105 transition-transform">
                  ⚙️
                </div>
                <span className="text-[10px] font-bold text-slate-800 mt-1.5 leading-tight">
                  Store Settings
                </span>
              </button>
            </div>
          </div>

          {/* Low Stock Alert Box */}
          <div
            onClick={() => navigate("inventory")}
            className="p-3.5 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/80 shadow-2xs flex items-center justify-between gap-3 cursor-pointer hover:shadow-xs transition-shadow"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-sm shrink-0">
                🔔
              </div>
              <div>
                <h4 className="text-xs font-bold text-orange-950 leading-tight">
                  5 products are low in stock
                </h4>
                <p className="text-[10px] text-orange-700/90 font-medium mt-0.5">
                  Update inventory to avoid missing orders.
                </p>
              </div>
            </div>
            <span className="text-orange-500 font-bold text-base">›</span>
          </div>
        </div>
      </section>

      {/* ── BOTTOM ROW: Top Selling Products + Customer Insights + Earnings Summary ── */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {/* Panel 1: Top Selling Products */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-sm text-slate-900">Top Selling Products</h3>
            <button
              type="button"
              onClick={() => navigate("products")}
              className="text-xs font-bold text-[#6C2BD9] hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          <div className="space-y-2.5">
            {[
              { rank: "1", name: "Tomato 1kg", sold: "120 sold", price: "₹22", trend: "↑ 12%", img: "/images/1582284540020-8acbe03f4924.jpg" },
              { rank: "2", name: "Onion 1kg", sold: "98 sold", price: "₹24", trend: "↑ 8%", img: "/images/1517686469429-8bdb88b9f907.jpg" },
              { rank: "3", name: "Potato 1kg", sold: "76 sold", price: "₹18", trend: "↑ 6%", img: "/images/1518110925495-5fe2fda0442c.jpg" },
              { rank: "4", name: "Banana 1kg", sold: "64 sold", price: "₹32", trend: "↑ 10%", img: "/images/1571771894821-ce9b6c11b08e.jpg" },
              { rank: "5", name: "Apple 1kg", sold: "52 sold", price: "₹98", trend: "↑ 15%", img: "/images/1568584711075-3d021a7c3ca3.jpg" },
            ].map((p) => (
              <div key={p.rank} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-none">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-slate-400 w-3 text-center">{p.rank}</span>
                  <img
                    src={p.img}
                    alt={p.name}
                    className="w-8 h-8 rounded-lg object-cover bg-slate-50 border border-slate-200"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/images/1582284540020-8acbe03f4924.jpg";
                    }}
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900 leading-tight">{p.name}</div>
                    <div className="text-[10px] text-slate-400 font-medium">{p.sold}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold text-slate-900">{p.price}</div>
                  <div className="text-[10px] font-bold text-emerald-600">{p.trend}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 2: Customer Insights */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-sm text-slate-900">Customer Insights</h3>
            <button
              type="button"
              onClick={() => navigate("customers")}
              className="text-xs font-bold text-[#6C2BD9] hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          {/* Customer Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-0.5 rounded-lg mb-3 text-[11px] font-semibold text-slate-600 text-center">
            <button
              type="button"
              onClick={() => setCustomerTab("new")}
              className={`py-1 rounded-md transition-colors cursor-pointer ${
                customerTab === "new" ? "bg-[#5B21F5] text-white font-bold shadow-xs" : "hover:text-slate-900"
              }`}
            >
              New (30)
            </button>
            <button
              type="button"
              onClick={() => setCustomerTab("repeat")}
              className={`py-1 rounded-md transition-colors cursor-pointer ${
                customerTab === "repeat" ? "bg-[#5B21F5] text-white font-bold shadow-xs" : "hover:text-slate-900"
              }`}
            >
              Repeat (120)
            </button>
            <button
              type="button"
              onClick={() => setCustomerTab("top")}
              className={`py-1 rounded-md transition-colors cursor-pointer ${
                customerTab === "top" ? "bg-[#5B21F5] text-white font-bold shadow-xs" : "hover:text-slate-900"
              }`}
            >
              Top Customers
            </button>
          </div>

          {/* Customer rows */}
          <div className="space-y-2.5">
            {[
              { initial: "R", name: "Rahul Sharma", orders: "5 orders • ₹1,240", last: "Last order: Today", color: "bg-purple-100 text-[#6C2BD9]" },
              { initial: "P", name: "Priya Singh", orders: "3 orders • ₹860", last: "Last order: 2 days ago", color: "bg-pink-100 text-pink-700" },
              { initial: "A", name: "Amit Kumar", orders: "2 orders • ₹450", last: "Last order: 3 days ago", color: "bg-amber-100 text-amber-700" },
              { initial: "N", name: "Neha Verma", orders: "4 orders • ₹980", last: "Last order: 1 week ago", color: "bg-emerald-100 text-emerald-700" },
              { initial: "S", name: "Saurav Patel", orders: "1 order • ₹220", last: "Last order: 1 week ago", color: "bg-blue-100 text-blue-700" },
            ].map((c, idx) => (
              <div
                key={idx}
                onClick={() => navigate("customers")}
                className="flex items-center justify-between py-1 cursor-pointer hover:bg-slate-50 rounded-lg px-1 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${c.color}`}>
                    {c.initial}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 leading-tight">{c.name}</div>
                    <div className="text-[10px] text-slate-500">{c.orders}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400 font-medium">{c.last}</span>
                  <span className="text-slate-400 text-xs font-bold">›</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 3: Earnings Summary */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-sm text-slate-900">Earnings Summary</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate("earnings")}
                className="text-xs font-bold text-[#6C2BD9] hover:underline cursor-pointer"
              >
                View Details →
              </button>
              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                This Week ▾
              </span>
            </div>
          </div>

          {/* 3 Metrics */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-500 font-medium block">Total Sales</span>
              <div className="text-sm sm:text-base font-black text-slate-900 mt-0.5">₹32,450</div>
              <span className="text-[10px] font-bold text-emerald-600">↑ 18%</span>
            </div>

            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-500 font-medium block">Total Orders</span>
              <div className="text-sm sm:text-base font-black text-slate-900 mt-0.5">320</div>
              <span className="text-[10px] font-bold text-emerald-600">↑ 12%</span>
            </div>

            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-500 font-medium block">Avg. Order Value</span>
              <div className="text-sm sm:text-base font-black text-slate-900 mt-0.5">₹142</div>
              <span className="text-[10px] font-bold text-emerald-600">↑ 5%</span>
            </div>
          </div>

          {/* Payout Timeline Stepper */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-700 block mb-3">Payout Timeline</span>

            <div className="relative flex items-center justify-between px-2">
              {/* Stepper Progress Line */}
              <div className="absolute left-6 right-6 top-2.5 h-0.5 bg-slate-200 z-0">
                <div className="h-full bg-emerald-500 w-2/3" />
              </div>

              {/* Step 1: Order Delivered */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                  ✓
                </div>
                <span className="text-[9px] font-medium text-slate-600 mt-1 text-center whitespace-nowrap">
                  Order Delivered
                </span>
              </div>

              {/* Step 2: 7 Days */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                  ✓
                </div>
                <span className="text-[9px] font-medium text-slate-600 mt-1 text-center whitespace-nowrap">
                  7 Days
                </span>
              </div>

              {/* Step 3: Transfer to Bank */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-5 h-5 rounded-full bg-[#6C2BD9] text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-purple-200 shadow-xs">
                  →
                </div>
                <span className="text-[9px] font-bold text-[#6C2BD9] mt-1 text-center whitespace-nowrap">
                  Transfer to Bank
                </span>
              </div>

              {/* Step 4: Completed */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center text-[10px] font-bold">
                  ✓
                </div>
                <span className="text-[9px] font-medium text-slate-400 mt-1 text-center whitespace-nowrap">
                  Completed
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SellerDashboard;
