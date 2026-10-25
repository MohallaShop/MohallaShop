import React, { useState, useMemo } from "react";
import type { Seller, SellerOrder } from "@/types/seller";
import { AnimatedCounter } from "./AnimatedCounter";

interface SellerEarningsProps {
  orders?: SellerOrder[];
  shopId?: number;
  seller?: Seller;
  onNavigateTab?: (tab: string) => void;
}

type DateRange = "week" | "month" | "year" | "custom";
type EarningTab = "recent" | "payouts" | "settlement" | "order_wise";

interface TransactionRow {
  id: string;
  date: string;
  type: "Order Earnings" | "Refund Adjustment" | "Payout Transfer";
  description: string;
  orderId: string;
  amount: number;
  status: "Pending Settlement" | "Transferred" | "Completed" | "Processing";
}

export const SellerEarnings: React.FC<SellerEarningsProps> = ({
  orders = [],
  seller,
  onNavigateTab,
}) => {
  const safeOrders = Array.isArray(orders) ? orders : [];
  const [dateRange, setDateRange] = useState<DateRange>("month");
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [overviewPeriod, setOverviewPeriod] = useState<"week" | "month" | "year">("week");
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<EarningTab>("recent");
  const [showLearnMoreModal, setShowLearnMoreModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const jumpToTab = (tab: EarningTab) => {
    setActiveTab(tab);
    document
      .getElementById("earnings-transactions")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Real or realistic baseline calculations
  const deliveredOrders = safeOrders.filter(
    (o) => o.order_status === "delivered" || o.order_status === "completed"
  );
  const realTotalSales = deliveredOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalSalesVal = realTotalSales > 0 ? realTotalSales : 32450;
  const todaySalesVal = Math.round(totalSalesVal * 0.126) || 4099;
  const todayOrdersVal = safeOrders.length > 0 ? Math.min(safeOrders.length, 14) : 8;
  const pendingSettlementVal = Math.round(totalSalesVal * 0.088) || 2850;
  const totalPayoutsVal = Math.round(totalSalesVal * 0.88) || 28600;
  const nextPayoutVal = 8450;

  // Masked bank details
  const rawAccount = seller?.account_number || "382948294321";
  const maskedAccount = `•••• ${rawAccount.slice(-4)}`;
  const bankName = seller?.bank_name || "State Bank of India (SBI)";

  // Dual Bar Chart data (Mon - Sun)
  const chartData = [
    { day: "Mon", sales: 4200, earnings: 3800 },
    { day: "Tue", sales: 6500, earnings: 5600 },
    { day: "Wed", sales: 5800, earnings: 5100 },
    { day: "Thu", sales: 8200, earnings: 7100 },
    { day: "Fri", sales: 12500, earnings: 10200, highlight: true },
    { day: "Sat", sales: 9400, earnings: 8100 },
    { day: "Sun", sales: 11800, earnings: 9800 },
  ];

  // Mock / Real transactions
  const transactions: TransactionRow[] = [
    {
      id: "TX-101",
      date: "22 Apr 2024, 10:24 AM",
      type: "Order Earnings",
      description: "Order payment received",
      orderId: "#MS00124",
      amount: 240,
      status: "Pending Settlement",
    },
    {
      id: "TX-102",
      date: "22 Apr 2024, 09:18 AM",
      type: "Order Earnings",
      description: "Order payment received",
      orderId: "#MS00123",
      amount: 450,
      status: "Pending Settlement",
    },
    {
      id: "TX-103",
      date: "21 Apr 2024, 08:45 AM",
      type: "Order Earnings",
      description: "Order payment received",
      orderId: "#MS00122",
      amount: 280,
      status: "Pending Settlement",
    },
    {
      id: "TX-104",
      date: "20 Apr 2024, 07:32 PM",
      type: "Order Earnings",
      description: "Order payment received",
      orderId: "#MS00121",
      amount: 98,
      status: "Transferred",
    },
    {
      id: "TX-105",
      date: "20 Apr 2024, 05:12 PM",
      type: "Refund Adjustment",
      description: "Refund for Order #MS00120",
      orderId: "#MS00120",
      amount: -50,
      status: "Completed",
    },
    {
      id: "TX-106",
      date: "19 Apr 2024, 02:40 PM",
      type: "Order Earnings",
      description: "Order payment received",
      orderId: "#MS00119",
      amount: 620,
      status: "Transferred",
    },
    {
      id: "TX-107",
      date: "18 Apr 2024, 11:15 AM",
      type: "Order Earnings",
      description: "Order payment received",
      orderId: "#MS00118",
      amount: 340,
      status: "Transferred",
    },
  ];

  // Payout history data
  const payoutHistory = [
    {
      ref: "PO-20240415-098",
      date: "15 Apr 2024",
      amount: 12450,
      account: `SBI ${maskedAccount}`,
      status: "Completed",
      utr: "SBIN0029384920",
    },
    {
      ref: "PO-20240408-087",
      date: "08 Apr 2024",
      amount: 9850,
      account: `SBI ${maskedAccount}`,
      status: "Completed",
      utr: "SBIN0019284729",
    },
    {
      ref: "PO-20240401-076",
      date: "01 Apr 2024",
      amount: 6300,
      account: `SBI ${maskedAccount}`,
      status: "Completed",
      utr: "SBIN0009283746",
    },
  ];

  // Settlement details breakdown
  const settlementDetails = [
    { period: "15 Apr - 21 Apr 2024", gross: 8450, commission: 0, deliveryFees: 0, tax: 84.5, net: 8365.5, expectedDate: "29 Apr 2024", status: "In Process" },
    { period: "08 Apr - 14 Apr 2024", gross: 12575, commission: 0, deliveryFees: 0, tax: 125, net: 12450, expectedDate: "15 Apr 2024", status: "Settled" },
    { period: "01 Apr - 07 Apr 2024", gross: 9950, commission: 0, deliveryFees: 0, tax: 100, net: 9850, expectedDate: "08 Apr 2024", status: "Settled" },
  ];

  const totalPages = Math.ceil(transactions.length / pageSize) || 1;
  const paginatedTransactions = transactions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const dateLabel = useMemo(() => {
    if (dateRange === "week") return "15 Apr 2024 - 21 Apr 2024";
    if (dateRange === "month") return "01 Apr 2024 - 30 Apr 2024";
    if (dateRange === "year") return "01 Jan 2024 - 31 Dec 2024";
    return "Custom Date Range";
  }, [dateRange]);

  return (
    <div className="w-full space-y-4 text-[#0F172A] font-sans antialiased pb-12">
      {/* ── 1. PAGE HEADER (Image 2 Exact) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
            Earnings &amp; Payouts
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track your sales, earnings and settlement payments.
          </p>
        </div>

        {/* Date Range Selector Pill with Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 shadow-2xs hover:border-purple-300 text-xs font-bold text-slate-700 transition-all cursor-pointer"
          >
            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{dateLabel}</span>
            <svg className="w-3.5 h-3.5 text-slate-400 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isDateDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-40 animate-fadeIn text-xs">
              {[
                { id: "week", label: "This Week" },
                { id: "month", label: "This Month (01 - 30 Apr)" },
                { id: "year", label: "This Year (2024)" },
                { id: "custom", label: "Custom Range..." },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDateRange(opt.id as DateRange);
                    setIsDateDropdownOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 hover:bg-purple-50 transition-colors flex items-center justify-between cursor-pointer ${
                    dateRange === opt.id ? "text-[#5B21F5] font-bold bg-purple-50/50" : "text-slate-700"
                  }`}
                >
                  <span>{opt.label}</span>
                  {dateRange === opt.id && <span className="text-[#5B21F5]">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── 2. FIVE SUMMARY CARDS IN ONE ROW (Image 2 Exact) ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Card 1 — Today's Sales */}
        <button
          type="button"
          onClick={() => jumpToTab("recent")}
          className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs hover:border-purple-400 transition-all flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#6D28D9] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-slate-500 leading-none">Today&apos;s Sales</div>
            <div className="text-xl font-black text-slate-900 tracking-tight mt-1">
              <AnimatedCounter value={todaySalesVal} prefix="₹" />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-emerald-600 truncate">↑ 18% vs yesterday</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-[#7C3AED] shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </button>

        {/* Card 2 — Today's Orders */}
        <button
          type="button"
          onClick={() => onNavigateTab?.("orders")}
          className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs hover:border-emerald-400 transition-all flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-slate-500 leading-none">Today&apos;s Orders</div>
            <div className="text-xl font-black text-slate-900 tracking-tight mt-1">
              <AnimatedCounter value={todayOrdersVal} />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-emerald-600 truncate">↑ 2 new</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-emerald-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </button>

        {/* Card 3 — Total Sales */}
        <button
          type="button"
          onClick={() => jumpToTab("recent")}
          className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs hover:border-amber-400 transition-all flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-slate-500 leading-none">Total Sales</div>
            <div className="text-xl font-black text-slate-900 tracking-tight mt-1">
              <AnimatedCounter value={totalSalesVal} prefix="₹" />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-emerald-600 truncate">↑ 12% this month</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-amber-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </button>

        {/* Card 4 — Pending Settlement */}
        <button
          type="button"
          onClick={() => jumpToTab("settlement")}
          className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs hover:border-blue-400 transition-all flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-slate-500 leading-none">Pending Settlement</div>
            <div className="text-xl font-black text-slate-900 tracking-tight mt-1">
              <AnimatedCounter value={pendingSettlementVal} prefix="₹" />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-bold text-amber-600 truncate">Will transfer in 7 days</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-blue-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </button>

        {/* Card 5 — Total Payouts */}
        <button
          type="button"
          onClick={() => jumpToTab("payouts")}
          className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs hover:border-rose-400 transition-all flex items-center gap-3 text-left cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-slate-500 leading-none">Total Payouts</div>
            <div className="text-xl font-black text-slate-900 tracking-tight mt-1">
              <AnimatedCounter value={totalPayoutsVal} prefix="₹" />
            </div>
            <div className="flex items-end justify-between gap-1 mt-0.5">
              <span className="text-[10px] font-semibold text-slate-400 truncate">12 transfers completed</span>
              <svg viewBox="0 0 60 20" className="w-10 h-4 text-rose-500 shrink-0" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </button>
      </div>

      {/* ── 3. MIDDLE SECTION: DUAL BAR CHART (55%) + PAYOUT TIMELINE (45%) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Left: Sales & Earnings Overview (approx 55% -> col-span-7) */}
        <div className="lg:col-span-7 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
                Sales &amp; Earnings Overview
              </h3>
              <div className="flex items-center gap-3 mt-1 text-[11px] font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#6D28D9]" />
                  <span>Sales</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C4B5FD]" />
                  <span>Earnings</span>
                </span>
              </div>
            </div>

            {/* Time Filter Pills: This Week / Month / Year */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-xs font-bold shrink-0">
              {(["week", "month", "year"] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setOverviewPeriod(period)}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer capitalize ${
                    overviewPeriod === period
                      ? "bg-[#5B21F5] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {period === "week" ? "This Week" : period === "month" ? "This Month" : "This Year"}
                </button>
              ))}
            </div>
          </div>

          {/* Gradient Bar Chart with Y-axis and highlight on today's bar */}
          <div className="relative pt-6 pb-2">
            <div className="flex gap-2 sm:gap-3 pl-8">
              {/* Y-Axis Labels */}
              <div className="absolute left-0 top-6 bottom-7 w-7 flex flex-col justify-between text-[10px] text-slate-400 font-semibold pointer-events-none">
                <span>12k</span>
                <span>9k</span>
                <span>6k</span>
                <span>3k</span>
                <span>0</span>
              </div>

              {/* Grid lines + Bars */}
              <div className="relative flex-1 h-[190px] flex items-end justify-between gap-2 sm:gap-4 border-b border-slate-200">
                {/* Horizontal guidelines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="border-b border-slate-100" />
                  ))}
                  <div />
                </div>

                {chartData.map((d) => {
                  const barPx = Math.max(6, Math.round((d.sales / 12000) * 190));
                  const isActive = hoveredDay ? hoveredDay === d.day : !!d.highlight;

                  return (
                    <div
                      key={d.day}
                      onMouseEnter={() => setHoveredDay(d.day)}
                      onMouseLeave={() => setHoveredDay(null)}
                      onFocus={() => setHoveredDay(d.day)}
                      className="relative z-10 flex flex-col items-center justify-end h-full group cursor-pointer"
                      style={{ width: "100%" }}
                      tabIndex={0}
                    >
                      {/* Tooltip for hovered / today's bar */}
                      {isActive && (
                        <div
                          className="absolute z-30 bg-[#0F172A] text-white px-2.5 py-1.5 rounded-lg text-[10px] shadow-xl whitespace-nowrap animate-fadeIn"
                          style={{ bottom: barPx + 8 }}
                        >
                          <div className="font-black">₹{d.sales.toLocaleString("en-IN")}</div>
                          <div className="text-[9px] text-slate-300">{d.day}</div>
                          <div className="w-2 h-2 bg-[#0F172A] rotate-45 mx-auto -mb-2.5 mt-1" />
                        </div>
                      )}

                      {/* Bar */}
                      <div
                        className={`w-full max-w-[38px] rounded-t-md transition-all duration-300 ${
                          isActive
                            ? "bg-gradient-to-t from-[#A78BFA] to-[#5B21F5] ring-1 ring-[#5B21F5]/30"
                            : "bg-gradient-to-t from-[#EDE9FE] to-[#8B5CF6] group-hover:from-[#C4B5FD] group-hover:to-[#7C3AED]"
                        }`}
                        style={{ height: `${barPx}px` }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Day Labels */}
            <div className="flex pl-8 mt-1.5">
              <div className="w-7" />
              <div className="flex-1 flex justify-between gap-2 sm:gap-4">
                {chartData.map((d) => (
                  <span
                    key={d.day}
                    className={`flex-1 text-center text-[10px] font-bold ${
                      (hoveredDay ? hoveredDay === d.day : d.highlight)
                        ? "text-slate-900"
                        : "text-slate-500"
                    }`}
                  >
                    {d.day}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Payout Timeline (approx 45% -> col-span-5) */}
        <div className="lg:col-span-5 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <h3 className="font-extrabold text-base text-slate-900 tracking-tight">
              Payout Timeline
            </h3>
          </div>

          {/* 4-Stage Horizontal Settlement Stepper */}
          <div className="py-2">
            <div className="relative flex items-start justify-between">
              {/* Connecting Background Line */}
              <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-200 -z-0" />

              {/* Stage 1: Order Delivered */}
              <div className="flex flex-col items-center text-center relative z-10 w-1/4">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs ring-4 ring-white shadow-xs">
                  ✓
                </div>
                <div className="text-[11px] font-bold text-slate-900 mt-2 leading-tight">Order Delivered</div>
                <div className="text-[10px] text-slate-500 mt-0.5">20 Apr</div>
                <div className="text-[10px] font-bold text-slate-900 mt-0.5">₹8,450</div>
              </div>

              {/* Stage 2: Settlement Eligible */}
              <div className="flex flex-col items-center text-center relative z-10 w-1/4">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs ring-4 ring-white shadow-xs">
                  ✓
                </div>
                <div className="text-[11px] font-bold text-slate-900 mt-2 leading-tight">Settlement Eligible</div>
                <div className="text-[10px] text-slate-500 mt-0.5">22 Apr</div>
                <div className="text-[10px] font-bold text-slate-900 mt-0.5">₹8,450</div>
              </div>

              {/* Stage 3: Transfer to Bank (Active) */}
              <div className="flex flex-col items-center text-center relative z-10 w-1/4">
                <div className="w-8 h-8 rounded-full bg-[#5B21F5] text-white flex items-center justify-center font-bold text-xs ring-4 ring-white shadow-xs animate-pulse">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                  </svg>
                </div>
                <div className="text-[11px] font-bold text-[#5B21F5] mt-2 leading-tight">Transfer to Bank</div>
                <div className="text-[10px] text-slate-500 mt-0.5">29 Apr</div>
                <div className="text-[10px] font-bold text-[#5B21F5] mt-0.5">₹8,450</div>
                <span className="text-[9px] font-semibold text-amber-600">In 7 days</span>
              </div>

              {/* Stage 4: Completed */}
              <div className="flex flex-col items-center text-center relative z-10 w-1/4 opacity-60">
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-xs ring-4 ring-white">
                  ★
                </div>
                <div className="text-[11px] font-bold text-slate-700 mt-2 leading-tight">Completed</div>
                <div className="text-[10px] text-slate-400 mt-0.5">-</div>
              </div>
            </div>
          </div>

          {/* Information Banner (Image 2 Exact) */}
          <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-200/80 text-[#5B21F5] flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-[11px] text-purple-900 font-semibold leading-relaxed">
                Your earnings are transferred to your bank account <strong>7 days</strong> after order delivery.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowLearnMoreModal(true)}
              className="px-3 py-1.5 rounded-xl bg-white text-[#5B21F5] hover:bg-purple-100/60 border border-purple-200 text-xs font-bold shrink-0 transition-colors cursor-pointer"
            >
              Learn More
            </button>
          </div>
        </div>
      </div>

      {/* ── 4. AVAILABLE PAYOUT & BANK SUMMARY STRIP (Image 2 Exact) ── */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {/* Section 1: Available for Next Payout */}
          <div className="flex items-center gap-3.5 pt-2 sm:pt-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-lg shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block leading-tight">
                Available for Next Payout
              </span>
              <div className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                ₹{nextPayoutVal.toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                <span>From 15 delivered orders</span>
                <span className="text-slate-400" title="Delivered and settlement matured">ⓘ</span>
              </span>
            </div>
          </div>

          {/* Section 2: Next Payout Date */}
          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-4">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-lg shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block leading-tight">
                Next Payout Date
              </span>
              <div className="text-lg font-black text-slate-900 tracking-tight mt-0.5">
                29 Apr 2024
              </div>
              <span className="text-[10px] text-blue-600 font-semibold mt-0.5 block">
                In 7 days
              </span>
            </div>
          </div>

          {/* Section 3: Bank Account */}
          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-4">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#5B21F5] flex items-center justify-center text-lg shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
              </svg>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 block leading-tight">
                Bank Account
              </span>
              <div className="text-base font-black text-slate-900 tracking-tight mt-0.5">
                {maskedAccount}
              </div>
              <span className="text-[10px] text-slate-500 font-medium truncate max-w-[150px] block mt-0.5">
                {bankName}
              </span>
            </div>
          </div>

          {/* Section 4: Manage Bank Details Button */}
          <div className="flex items-center justify-start sm:justify-end pt-3 sm:pt-0 sm:pl-4">
            <button
              type="button"
              onClick={() => onNavigateTab && onNavigateTab("settings")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-[#5B21F5] text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Manage Bank Details</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── 5. TRANSACTIONS & PAYOUT HISTORY CARD (Image 2 Exact) ── */}
      <div id="earnings-transactions" className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden scroll-mt-24">
        {/* Tab Strip */}
        <div className="p-3 sm:p-4 border-b border-slate-100 flex items-center gap-2 overflow-x-auto scrollbar-none">
          {[
            { id: "recent", label: "Recent Transactions" },
            { id: "payouts", label: "Payout History" },
            { id: "settlement", label: "Settlement Details" },
            { id: "order_wise", label: "Order Wise Earnings" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id as EarningTab);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-[#5B21F5] text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Recent Transactions */}
        {activeTab === "recent" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-slate-200/80 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#F8FAFC]/70 transition-colors">
                    <td className="py-3 px-4 font-medium text-slate-600 whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="py-3 px-4 font-semibold whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 ${
                        tx.amount >= 0 ? "text-emerald-600" : "text-rose-600"
                      }`}>
                        <span>{tx.amount >= 0 ? "↑" : "⊖"}</span>
                        <span>{tx.type}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {tx.description}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-slate-900 hover:text-[#5B21F5] cursor-pointer">
                        {tx.orderId}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-black">
                      <span className={tx.amount >= 0 ? "text-slate-900" : "text-rose-600"}>
                        {tx.amount >= 0 ? `₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          tx.status === "Pending Settlement"
                            ? "bg-amber-100 text-amber-800"
                            : tx.status === "Transferred"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
                        title="View transaction details"
                      >
                        ⋮
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Payout History */}
        {activeTab === "payouts" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-slate-200/80 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Payout Ref</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Bank Destination</th>
                  <th className="py-3 px-4">UTR Reference</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payoutHistory.map((po) => (
                  <tr key={po.ref} className="hover:bg-[#F8FAFC]/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#5B21F5]">{po.ref}</td>
                    <td className="py-3 px-4 text-slate-600">{po.date}</td>
                    <td className="py-3 px-4 font-black text-slate-900">₹{po.amount.toLocaleString()}</td>
                    <td className="py-3 px-4 text-slate-700">{po.account}</td>
                    <td className="py-3 px-4 font-mono text-slate-500 text-[11px]">{po.utr}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        ✓ {po.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Settlement Details */}
        {activeTab === "settlement" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-slate-200/80 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Cycle Period</th>
                  <th className="py-3 px-4">Gross Sales</th>
                  <th className="py-3 px-4">Platform Fee (0%)</th>
                  <th className="py-3 px-4">TDS/TCS (1%)</th>
                  <th className="py-3 px-4">Net Settlement</th>
                  <th className="py-3 px-4">Payout Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {settlementDetails.map((st, i) => (
                  <tr key={i} className="hover:bg-[#F8FAFC]/70 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{st.period}</td>
                    <td className="py-3 px-4 font-medium text-slate-700">₹{st.gross.toLocaleString()}</td>
                    <td className="py-3 px-4 text-emerald-600 font-bold">₹0 (0% Promo)</td>
                    <td className="py-3 px-4 text-slate-500">₹{st.tax}</td>
                    <td className="py-3 px-4 font-black text-slate-900">₹{st.net.toLocaleString()}</td>
                    <td className="py-3 px-4 text-slate-600">{st.expectedDate}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        st.status === "Settled" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}>
                        {st.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Order Wise Earnings */}
        {activeTab === "order_wise" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-slate-200/80 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Items Total</th>
                  <th className="py-3 px-4">Commission</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Seller Earning</th>
                  <th className="py-3 px-4">Settlement Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { id: "#MS00124", total: 240, method: "UPI Online", earning: 240, status: "Eligible for next cycle" },
                  { id: "#MS00123", total: 450, method: "UPI Online", earning: 450, status: "Eligible for next cycle" },
                  { id: "#MS00122", total: 280, method: "Cash on Delivery", earning: 280, status: "Eligible for next cycle" },
                  { id: "#MS00121", total: 98, method: "UPI Online", earning: 98, status: "Settled in Bank" },
                ].map((row) => (
                  <tr key={row.id} className="hover:bg-[#F8FAFC]/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{row.id}</td>
                    <td className="py-3 px-4 text-slate-700">₹{row.total}</td>
                    <td className="py-3 px-4 text-emerald-600 font-bold">₹0 (0% Fee)</td>
                    <td className="py-3 px-4 text-slate-600">{row.method}</td>
                    <td className="py-3 px-4 font-black text-slate-900">₹{row.earning}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-[#5B21F5]">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        <div className="p-3 sm:p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Showing page {currentPage} of {totalPages}</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* ── 6. LEARN MORE MODAL (Settlement Policy) ── */}
      {showLearnMoreModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xl">🏦</span>
                <h3 className="font-bold text-sm text-slate-900">MohallaShop Settlement Policy</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLearnMoreModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <p>
                <strong>1. 7-Day Order Matured Cycle:</strong> Every order delivered to a customer undergoes a 7-day customer satisfaction and return resolution window.
              </p>
              <p>
                <strong>2. 0% Introductory Commission:</strong> MohallaShop charges 0% platform fee on all eligible orders for verified local neighborhood merchants.
              </p>
              <p>
                <strong>3. Automated NEFT/IMPS Payout:</strong> Once an order passes the 7-day threshold, its earnings are grouped into the weekly batch and transferred directly to your verified bank account.
              </p>
              <p>
                <strong>4. Bank Verification:</strong> Ensure your IFSC and bank account numbers are verified in Store Settings to avoid any settlement delays.
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowLearnMoreModal(false)}
                className="px-5 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-xs cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
