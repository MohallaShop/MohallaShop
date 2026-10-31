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
  const [activeTab, setActiveTab] = useState<EarningTab>("recent");
  const [showLearnMoreModal, setShowLearnMoreModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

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

  const maxChartVal = 15000;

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
    <div className="seller-sizing-w-full seller-spacing-space-y-4 seller-color-text-0f172a seller-type-font-sans seller-type-antialiased seller-spacing-pb-12">
      {/* ── 1. PAGE HEADER (Image 2 Exact) ── */}
      <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-3">
        <div>
          <h1 className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black seller-color-text-0f172a seller-type-tracking-tight">
            Earnings &amp; Payouts
          </h1>
          <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-0-5">
            Track your sales, earnings and settlement payments.
          </p>
        </div>

        {/* Date Range Selector Pill with Dropdown */}
        <div className="seller-layout-relative">
          <button
            type="button"
            onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
            className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-2 seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-white seller-surface-border seller-color-border-slate-200 seller-surface-shadow-2xs seller-hover-color-border-purple-300 seller-type-text-xs seller-type-font-bold seller-color-text-slate-700 seller-interaction-transition-all seller-interaction-cursor-pointer"
          >
            <svg className="seller-sizing-w-4 seller-sizing-h-4 seller-color-text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{dateLabel}</span>
            <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-color-text-slate-400 seller-spacing-ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isDateDropdownOpen && (
            <div className="seller-layout-absolute seller-layout-right-0 seller-spacing-mt-1-5 seller-sizing-w-56 seller-type-bg-white seller-surface-rounded-2xl seller-surface-shadow-xl seller-surface-border seller-color-border-slate-200 seller-spacing-py-1-5 seller-layout-z-40 seller-animation-fade-in-36626c seller-type-text-xs">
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
                  className={`seller-sizing-w-full seller-color-text-left seller-spacing-px-4 seller-spacing-py-2 seller-hover-type-bg-purple-50 seller-interaction-transition-colors seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-interaction-cursor-pointer ${
                    dateRange === opt.id ? "seller-color-text-5b21f5 seller-type-font-bold seller-type-bg-purple-50-50" : "seller-color-text-slate-700"
                  }`}
                >
                  <span>{opt.label}</span>
                  {dateRange === opt.id && <span className="seller-color-text-5b21f5">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── 2. FIVE SUMMARY CARDS IN ONE ROW (Image 2 Exact) ── */}
      <div className="seller-layout-grid seller-layout-grid-cols-2 seller-md-layout-grid-cols-3 seller-lg-layout-grid-cols-5 seller-spacing-gap-3-5">
        {/* Card 1 — Today's Sales */}
        <div className="seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-hover-surface-shadow-xs seller-hover-color-border-purple-300 seller-interaction-transition-all seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-9 seller-sizing-h-9 seller-surface-rounded-xl seller-type-bg-purple-100 seller-color-text-6d28d9 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-700 seller-type-bg-emerald-50 seller-surface-border seller-color-border-emerald-200-80 seller-surface-rounded-md seller-spacing-px-1-5 seller-spacing-py-0-5">
              ↑ 18% vs yesterday
            </span>
          </div>
          <div className="seller-spacing-mt-2-5">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
              Today&apos;s Sales
            </span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={todaySalesVal} prefix="₹" />
            </div>
          </div>
          <div className="seller-spacing-mt-2 seller-sizing-h-4 seller-sizing-w-full seller-layout-flex seller-layout-items-end seller-layout-justify-end">
            <svg viewBox="0 0 80 16" className="seller-sizing-w-16 seller-sizing-h-4 seller-color-text-7c3aed seller-layout-overflow-visible" fill="none">
              <path d="M 0 14 Q 20 15, 40 8 T 80 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 2 — Today's Orders */}
        <div className="seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-hover-surface-shadow-xs seller-hover-color-border-emerald-300 seller-interaction-transition-all seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-9 seller-sizing-h-9 seller-surface-rounded-xl seller-type-bg-emerald-100 seller-color-text-emerald-700 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-700 seller-type-bg-emerald-50 seller-surface-border seller-color-border-emerald-200-80 seller-surface-rounded-md seller-spacing-px-1-5 seller-spacing-py-0-5">
              ↑ 2 new
            </span>
          </div>
          <div className="seller-spacing-mt-2-5">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
              Today&apos;s Orders
            </span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={todayOrdersVal} />
            </div>
          </div>
          <div className="seller-spacing-mt-2 seller-sizing-h-4 seller-sizing-w-full seller-layout-flex seller-layout-items-end seller-layout-justify-end">
            <svg viewBox="0 0 80 16" className="seller-sizing-w-16 seller-sizing-h-4 seller-color-text-emerald-500 seller-layout-overflow-visible" fill="none">
              <path d="M 0 14 Q 25 15, 50 9 T 80 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 3 — Total Sales */}
        <div className="seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-hover-surface-shadow-xs seller-hover-color-border-amber-300 seller-interaction-transition-all seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-9 seller-sizing-h-9 seller-surface-rounded-xl seller-type-bg-amber-100 seller-color-text-amber-700 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-700 seller-type-bg-emerald-50 seller-surface-border seller-color-border-emerald-200-80 seller-surface-rounded-md seller-spacing-px-1-5 seller-spacing-py-0-5">
              ↑ 12% this month
            </span>
          </div>
          <div className="seller-spacing-mt-2-5">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
              Total Sales
            </span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={totalSalesVal} prefix="₹" />
            </div>
          </div>
          <div className="seller-spacing-mt-2 seller-sizing-h-4 seller-sizing-w-full seller-layout-flex seller-layout-items-end seller-layout-justify-end">
            <svg viewBox="0 0 80 16" className="seller-sizing-w-16 seller-sizing-h-4 seller-color-text-amber-500 seller-layout-overflow-visible" fill="none">
              <path d="M 0 14 Q 20 14, 45 10 T 80 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 4 — Pending Settlement */}
        <div className="seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-hover-surface-shadow-xs seller-hover-color-border-blue-300 seller-interaction-transition-all seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-9 seller-sizing-h-9 seller-surface-rounded-xl seller-type-bg-blue-100 seller-color-text-blue-700 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="seller-spacing-mt-2-5">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
              Pending Settlement
            </span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={pendingSettlementVal} prefix="₹" />
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-amber-600 seller-spacing-mt-1 seller-layout-block">
              Will transfer in 7 days
            </span>
          </div>
        </div>

        {/* Card 5 — Total Payouts */}
        <div className="seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-hover-surface-shadow-xs seller-hover-color-border-rose-300 seller-interaction-transition-all seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-9 seller-sizing-h-9 seller-surface-rounded-xl seller-type-bg-rose-100 seller-color-text-rose-700 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
              </svg>
            </div>
          </div>
          <div className="seller-spacing-mt-2-5">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
              Total Payouts
            </span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={totalPayoutsVal} prefix="₹" />
            </div>
            <span className="seller-color-text-10px seller-type-font-semibold seller-color-text-slate-400 seller-spacing-mt-1 seller-layout-block">
              12 transfers completed
            </span>
          </div>
        </div>
      </div>

      {/* ── 3. MIDDLE SECTION: DUAL BAR CHART (55%) + PAYOUT TIMELINE (45%) ── */}
      <div className="seller-layout-grid seller-layout-grid-cols-1 seller-lg-layout-grid-cols-12 seller-spacing-gap-3-5">
        {/* Left: Sales & Earnings Overview (approx 55% -> col-span-7) */}
        <div className="seller-lg-layout-col-span-7 seller-type-bg-white seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-spacing-space-y-4">
          <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-2-5">
            <div>
              <h3 className="seller-type-font-extrabold seller-type-text-base seller-color-text-slate-900 seller-type-tracking-tight">
                Sales &amp; Earnings Overview
              </h3>
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3 seller-spacing-mt-1 seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500">
                <span className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5">
                  <span className="seller-sizing-w-2-5 seller-sizing-h-2-5 seller-surface-rounded-full seller-type-bg-6d28d9" />
                  <span>Sales</span>
                </span>
                <span className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5">
                  <span className="seller-sizing-w-2-5 seller-sizing-h-2-5 seller-surface-rounded-full seller-type-bg-c4b5fd" />
                  <span>Earnings</span>
                </span>
              </div>
            </div>

            {/* Time Filter Pills: This Week / Month / Year */}
            <div className="seller-layout-flex seller-layout-items-center seller-type-bg-slate-100 seller-spacing-p-0-5 seller-surface-rounded-xl seller-type-text-xs seller-type-font-bold seller-layout-shrink-0">
              {(["week", "month", "year"] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setOverviewPeriod(period)}
                  className={`seller-spacing-px-3 seller-spacing-py-1 seller-surface-rounded-lg seller-interaction-transition-all seller-interaction-cursor-pointer seller-type-capitalize ${
                    overviewPeriod === period
                      ? "seller-type-bg-5b21f5 seller-color-text-white seller-surface-shadow-xs"
                      : "seller-color-text-slate-600 seller-hover-color-text-slate-900"
                  }`}
                >
                  {period === "week" ? "This Week" : period === "month" ? "This Month" : "This Year"}
                </button>
              ))}
            </div>
          </div>

          {/* Dual Bar Chart with Y-axis and Tooltip on Friday */}
          <div className="seller-layout-relative seller-spacing-pt-6 seller-spacing-pb-2">
            <div className="seller-layout-flex seller-sizing-h-52 seller-layout-items-end seller-layout-justify-between seller-spacing-gap-2 seller-sm-spacing-gap-4 seller-spacing-px-2 seller-sm-spacing-px-4 seller-color-border-b seller-color-border-slate-200">
              {/* Y-Axis Guidelines */}
              <div className="seller-layout-absolute seller-layout-left-0 seller-layout-top-0 seller-layout-bottom-6 seller-sizing-w-full seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-interaction-pointer-events-none seller-color-text-10px seller-color-text-slate-400 seller-type-font-semibold seller-spacing-pr-2">
                <div className="seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                  <span>15K</span>
                </div>
                <div className="seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                  <span>10K</span>
                </div>
                <div className="seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                  <span>5K</span>
                </div>
                <div className="seller-color-border-b seller-color-border-slate-200 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                  <span>0</span>
                </div>
              </div>

              {/* Day Bars (Mon to Sun) */}
              {chartData.map((d) => {
                const salesHeightPct = Math.round((d.sales / maxChartVal) * 100);
                const earningsHeightPct = Math.round((d.earnings / maxChartVal) * 100);

                return (
                  <div key={d.day} className="seller-layout-relative seller-layout-z-10 seller-layout-flex-1 seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-sizing-h-full seller-layout-justify-end seller-interaction-group">
                    {/* Tooltip on highlighted bar (Friday per reference image) */}
                    {d.highlight && (
                      <div className="seller-layout-absolute seller-utility-top-7 seller-layout-z-30 seller-type-bg-0f172a seller-color-text-white seller-spacing-px-3 seller-spacing-py-1-5 seller-surface-rounded-xl seller-color-text-10px seller-surface-shadow-xl seller-type-whitespace-nowrap seller-animation-fade-in-36626c">
                        <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                          <span className="seller-sizing-w-1-5 seller-sizing-h-1-5 seller-surface-rounded-full seller-type-bg-6d28d9" />
                          <span>Sales: <strong>₹8,450</strong></span>
                        </div>
                        <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-spacing-mt-0-5">
                          <span className="seller-sizing-w-1-5 seller-sizing-h-1-5 seller-surface-rounded-full seller-type-bg-c4b5fd" />
                          <span>Earnings: <strong>₹6,980</strong></span>
                        </div>
                        <div className="seller-sizing-w-2 seller-sizing-h-2 seller-type-bg-0f172a seller-interaction-rotate-45 seller-spacing-mx-auto seller-utility-mb-2 seller-spacing-mt-0-5" />
                      </div>
                    )}

                    {/* Dual Bars Pair */}
                    <div className="seller-layout-flex seller-layout-items-end seller-spacing-gap-1 seller-sm-spacing-gap-1-5 seller-sizing-w-full seller-layout-justify-center seller-sizing-max-w-42px">
                      {/* Sales Bar */}
                      <div
                        className="seller-sizing-w-3 seller-sm-sizing-w-4 seller-type-bg-6d28d9 seller-surface-rounded-t-md seller-interaction-transition-all seller-interaction-duration-300 seller-group-hover-effect-brightness-110"
                        style={{ height: `${salesHeightPct}%` }}
                        title={`${d.day} Sales: ₹${d.sales.toLocaleString()}`}
                      />
                      {/* Earnings Bar */}
                      <div
                        className="seller-sizing-w-3 seller-sm-sizing-w-4 seller-type-bg-c4b5fd seller-surface-rounded-t-md seller-interaction-transition-all seller-interaction-duration-300 seller-group-hover-effect-brightness-110"
                        style={{ height: `${earningsHeightPct}%` }}
                        title={`${d.day} Earnings: ₹${d.earnings.toLocaleString()}`}
                      />
                    </div>

                    {/* Day Label */}
                    <span className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-500 seller-spacing-mt-2">
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Payout Timeline (approx 45% -> col-span-5) */}
        <div className="seller-lg-layout-col-span-5 seller-type-bg-white seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-spacing-space-y-4">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-1 seller-color-border-b seller-color-border-slate-100">
            <h3 className="seller-type-font-extrabold seller-type-text-base seller-color-text-slate-900 seller-type-tracking-tight">
              Payout Timeline
            </h3>
          </div>

          {/* 4-Stage Horizontal Settlement Stepper */}
          <div className="seller-spacing-py-2">
            <div className="seller-layout-relative seller-layout-flex seller-layout-items-start seller-layout-justify-between">
              {/* Connecting Background Line */}
              <div className="seller-layout-absolute seller-layout-top-4 seller-layout-left-6 seller-layout-right-6 seller-sizing-h-0-5 seller-type-bg-slate-200 seller-utility-z-0" />

              {/* Stage 1: Order Delivered */}
              <div className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-color-text-center seller-layout-relative seller-layout-z-10 seller-sizing-w-1-4">
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-full seller-type-bg-emerald-500 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-bold seller-type-text-xs seller-surface-ring-4 seller-surface-ring-white seller-surface-shadow-xs">
                  ✓
                </div>
                <div className="seller-color-text-11px seller-type-font-bold seller-color-text-slate-900 seller-spacing-mt-2 seller-type-leading-tight">Order Delivered</div>
                <div className="seller-color-text-10px seller-color-text-slate-500 seller-spacing-mt-0-5">20 Apr</div>
                <div className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-900 seller-spacing-mt-0-5">₹8,450</div>
              </div>

              {/* Stage 2: Settlement Eligible */}
              <div className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-color-text-center seller-layout-relative seller-layout-z-10 seller-sizing-w-1-4">
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-full seller-type-bg-emerald-500 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-bold seller-type-text-xs seller-surface-ring-4 seller-surface-ring-white seller-surface-shadow-xs">
                  ✓
                </div>
                <div className="seller-color-text-11px seller-type-font-bold seller-color-text-slate-900 seller-spacing-mt-2 seller-type-leading-tight">Settlement Eligible</div>
                <div className="seller-color-text-10px seller-color-text-slate-500 seller-spacing-mt-0-5">22 Apr</div>
                <div className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-900 seller-spacing-mt-0-5">₹8,450</div>
              </div>

              {/* Stage 3: Transfer to Bank (Active) */}
              <div className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-color-text-center seller-layout-relative seller-layout-z-10 seller-sizing-w-1-4">
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-full seller-type-bg-5b21f5 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-bold seller-type-text-xs seller-surface-ring-4 seller-surface-ring-white seller-surface-shadow-xs seller-interaction-animate-pulse">
                  <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                  </svg>
                </div>
                <div className="seller-color-text-11px seller-type-font-bold seller-color-text-5b21f5 seller-spacing-mt-2 seller-type-leading-tight">Transfer to Bank</div>
                <div className="seller-color-text-10px seller-color-text-slate-500 seller-spacing-mt-0-5">29 Apr</div>
                <div className="seller-color-text-10px seller-type-font-bold seller-color-text-5b21f5 seller-spacing-mt-0-5">₹8,450</div>
                <span className="seller-color-text-9px seller-type-font-semibold seller-color-text-amber-600">In 7 days</span>
              </div>

              {/* Stage 4: Completed */}
              <div className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-color-text-center seller-layout-relative seller-layout-z-10 seller-sizing-w-1-4 seller-effect-opacity-60">
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-full seller-type-bg-slate-200 seller-color-text-slate-500 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-bold seller-type-text-xs seller-surface-ring-4 seller-surface-ring-white">
                  ★
                </div>
                <div className="seller-color-text-11px seller-type-font-bold seller-color-text-slate-700 seller-spacing-mt-2 seller-type-leading-tight">Completed</div>
                <div className="seller-color-text-10px seller-color-text-slate-400 seller-spacing-mt-0-5">-</div>
              </div>
            </div>
          </div>

          {/* Information Banner (Image 2 Exact) */}
          <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-purple-50-70 seller-surface-border seller-color-border-purple-200 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-3">
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
              <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-purple-200-80 seller-color-text-5b21f5 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
                <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="seller-color-text-11px seller-color-text-purple-900 seller-type-font-semibold seller-type-leading-relaxed">
                Your earnings are transferred to your bank account <strong>7 days</strong> after order delivery.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowLearnMoreModal(true)}
              className="seller-spacing-px-3 seller-spacing-py-1-5 seller-surface-rounded-xl seller-type-bg-white seller-color-text-5b21f5 seller-hover-type-bg-purple-100-60 seller-surface-border seller-color-border-purple-200 seller-type-text-xs seller-type-font-bold seller-layout-shrink-0 seller-interaction-transition-colors seller-interaction-cursor-pointer"
            >
              Learn More
            </button>
          </div>
        </div>
      </div>

      {/* ── 4. AVAILABLE PAYOUT & BANK SUMMARY STRIP (Image 2 Exact) ── */}
      <div className="seller-type-bg-white seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs">
        <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-lg-layout-grid-cols-4 seller-spacing-gap-4 seller-surface-divide-y seller-sm-surface-divide-y-0 seller-sm-surface-divide-x seller-surface-divide-slate-100">
          {/* Section 1: Available for Next Payout */}
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3-5 seller-spacing-pt-2 seller-sm-spacing-pt-0">
            <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-emerald-100 seller-color-text-emerald-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-lg seller-layout-shrink-0">
              <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
                Available for Next Payout
              </span>
              <div className="seller-color-text-xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
                ₹{nextPayoutVal.toLocaleString()}
              </div>
              <span className="seller-color-text-10px seller-color-text-slate-500 seller-type-font-medium seller-layout-flex seller-layout-items-center seller-spacing-gap-1 seller-spacing-mt-0-5">
                <span>From 15 delivered orders</span>
                <span className="seller-color-text-slate-400" title="Delivered and settlement matured">ⓘ</span>
              </span>
            </div>
          </div>

          {/* Section 2: Next Payout Date */}
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3-5 seller-spacing-pt-3 seller-sm-spacing-pt-0 seller-sm-spacing-pl-4">
            <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-blue-100 seller-color-text-blue-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-lg seller-layout-shrink-0">
              <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
                Next Payout Date
              </span>
              <div className="seller-type-text-lg seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
                29 Apr 2024
              </div>
              <span className="seller-color-text-10px seller-color-text-blue-600 seller-type-font-semibold seller-spacing-mt-0-5 seller-layout-block">
                In 7 days
              </span>
            </div>
          </div>

          {/* Section 3: Bank Account */}
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3-5 seller-spacing-pt-3 seller-sm-spacing-pt-0 seller-sm-spacing-pl-4">
            <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-purple-100 seller-color-text-5b21f5 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-lg seller-layout-shrink-0">
              <svg className="seller-sizing-w-5 seller-sizing-h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
              </svg>
            </div>
            <div>
              <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
                Bank Account
              </span>
              <div className="seller-type-text-base seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
                {maskedAccount}
              </div>
              <span className="seller-color-text-10px seller-color-text-slate-500 seller-type-font-medium seller-type-truncate seller-sizing-max-w-150px seller-layout-block seller-spacing-mt-0-5">
                {bankName}
              </span>
            </div>
          </div>

          {/* Section 4: Manage Bank Details Button */}
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-start seller-sm-layout-justify-end seller-spacing-pt-3 seller-sm-spacing-pt-0 seller-sm-spacing-pl-4">
            <button
              type="button"
              onClick={() => onNavigateTab && onNavigateTab("settings")}
              className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-2 seller-spacing-px-4 seller-spacing-py-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-purple-200 seller-type-bg-white seller-hover-type-bg-purple-50 seller-color-text-5b21f5 seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-surface-shadow-2xs seller-interaction-cursor-pointer"
            >
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Manage Bank Details</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── 5. TRANSACTIONS & PAYOUT HISTORY CARD (Image 2 Exact) ── */}
      <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-overflow-hidden">
        {/* Tab Strip */}
        <div className="seller-spacing-p-3 seller-sm-spacing-p-4 seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-layout-overflow-x-auto seller-utility-scrollbar-none">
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
                className={`seller-spacing-px-3-5 seller-spacing-py-1-5 seller-surface-rounded-xl seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-interaction-cursor-pointer seller-type-whitespace-nowrap ${
                  isActive
                    ? "seller-type-bg-5b21f5 seller-color-text-white seller-surface-shadow-xs"
                    : "seller-type-bg-slate-100 seller-color-text-slate-600 seller-hover-color-text-slate-900 seller-hover-type-bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Recent Transactions */}
        {activeTab === "recent" && (
          <div className="seller-layout-overflow-x-auto">
            <table className="seller-sizing-w-full seller-color-text-left seller-type-text-xs">
              <thead className="seller-type-bg-f8fafc seller-color-border-b seller-color-border-slate-200-80 seller-color-text-slate-500 seller-type-font-bold seller-color-text-11px seller-type-uppercase seller-type-tracking-wider">
                <tr>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Date</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Type</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Description</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Order ID</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Amount</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Status</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="seller-surface-divide-y seller-surface-divide-slate-100">
                {paginatedTransactions.map((tx) => (
                  <tr key={tx.id} className="seller-hover-type-bg-f8fafc-70 seller-interaction-transition-colors">
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-medium seller-color-text-slate-600 seller-type-whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-semibold seller-type-whitespace-nowrap">
                      <span className={`seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1 ${
                        tx.amount >= 0 ? "seller-color-text-emerald-600" : "seller-color-text-rose-600"
                      }`}>
                        <span>{tx.amount >= 0 ? "↑" : "⊖"}</span>
                        <span>{tx.type}</span>
                      </span>
                    </td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-slate-700 seller-type-font-medium">
                      {tx.description}
                    </td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4">
                      <span className="seller-type-font-mono seller-type-font-bold seller-color-text-slate-900 seller-hover-color-text-5b21f5 seller-interaction-cursor-pointer">
                        {tx.orderId}
                      </span>
                    </td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-black">
                      <span className={tx.amount >= 0 ? "seller-color-text-slate-900" : "seller-color-text-rose-600"}>
                        {tx.amount >= 0 ? `₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`}
                      </span>
                    </td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4">
                      <span
                        className={`seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold ${
                          tx.status === "Pending Settlement"
                            ? "seller-type-bg-amber-100 seller-color-text-amber-800"
                            : tx.status === "Transferred"
                            ? "seller-type-bg-emerald-100 seller-color-text-emerald-800"
                            : "seller-type-bg-slate-100 seller-color-text-slate-700"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-right">
                      <button
                        type="button"
                        className="seller-color-text-slate-400 seller-hover-color-text-slate-700 seller-spacing-p-1 seller-surface-rounded-lg seller-interaction-cursor-pointer"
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
          <div className="seller-layout-overflow-x-auto">
            <table className="seller-sizing-w-full seller-color-text-left seller-type-text-xs">
              <thead className="seller-type-bg-f8fafc seller-color-border-b seller-color-border-slate-200-80 seller-color-text-slate-500 seller-type-font-bold seller-color-text-11px seller-type-uppercase seller-type-tracking-wider">
                <tr>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Payout Ref</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Date</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Amount</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Bank Destination</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">UTR Reference</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Status</th>
                </tr>
              </thead>
              <tbody className="seller-surface-divide-y seller-surface-divide-slate-100">
                {payoutHistory.map((po) => (
                  <tr key={po.ref} className="seller-hover-type-bg-f8fafc-70 seller-interaction-transition-colors">
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-mono seller-type-font-bold seller-color-text-5b21f5">{po.ref}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-slate-600">{po.date}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-black seller-color-text-slate-900">₹{po.amount.toLocaleString()}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-slate-700">{po.account}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-mono seller-color-text-slate-500 seller-color-text-11px">{po.utr}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4">
                      <span className="seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold seller-type-bg-emerald-100 seller-color-text-emerald-800">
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
          <div className="seller-layout-overflow-x-auto">
            <table className="seller-sizing-w-full seller-color-text-left seller-type-text-xs">
              <thead className="seller-type-bg-f8fafc seller-color-border-b seller-color-border-slate-200-80 seller-color-text-slate-500 seller-type-font-bold seller-color-text-11px seller-type-uppercase seller-type-tracking-wider">
                <tr>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Cycle Period</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Gross Sales</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Platform Fee (0%)</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">TDS/TCS (1%)</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Net Settlement</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Payout Date</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Status</th>
                </tr>
              </thead>
              <tbody className="seller-surface-divide-y seller-surface-divide-slate-100">
                {settlementDetails.map((st, i) => (
                  <tr key={i} className="seller-hover-type-bg-f8fafc-70 seller-interaction-transition-colors">
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-bold seller-color-text-slate-900">{st.period}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-medium seller-color-text-slate-700">₹{st.gross.toLocaleString()}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-emerald-600 seller-type-font-bold">₹0 (0% Promo)</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-slate-500">₹{st.tax}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-black seller-color-text-slate-900">₹{st.net.toLocaleString()}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-slate-600">{st.expectedDate}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4">
                      <span className={`seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold ${
                        st.status === "Settled" ? "seller-type-bg-emerald-100 seller-color-text-emerald-800" : "seller-type-bg-amber-100 seller-color-text-amber-800"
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
          <div className="seller-layout-overflow-x-auto">
            <table className="seller-sizing-w-full seller-color-text-left seller-type-text-xs">
              <thead className="seller-type-bg-f8fafc seller-color-border-b seller-color-border-slate-200-80 seller-color-text-slate-500 seller-type-font-bold seller-color-text-11px seller-type-uppercase seller-type-tracking-wider">
                <tr>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Order ID</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Items Total</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Commission</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Payment Method</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Seller Earning</th>
                  <th className="seller-spacing-py-3 seller-spacing-px-4">Settlement Status</th>
                </tr>
              </thead>
              <tbody className="seller-surface-divide-y seller-surface-divide-slate-100">
                {[
                  { id: "#MS00124", total: 240, method: "UPI Online", earning: 240, status: "Eligible for next cycle" },
                  { id: "#MS00123", total: 450, method: "UPI Online", earning: 450, status: "Eligible for next cycle" },
                  { id: "#MS00122", total: 280, method: "Cash on Delivery", earning: 280, status: "Eligible for next cycle" },
                  { id: "#MS00121", total: 98, method: "UPI Online", earning: 98, status: "Settled in Bank" },
                ].map((row) => (
                  <tr key={row.id} className="seller-hover-type-bg-f8fafc-70 seller-interaction-transition-colors">
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-mono seller-type-font-bold seller-color-text-slate-900">{row.id}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-slate-700">₹{row.total}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-emerald-600 seller-type-font-bold">₹0 (0% Fee)</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-color-text-slate-600">{row.method}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4 seller-type-font-black seller-color-text-slate-900">₹{row.earning}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-4">
                      <span className="seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold seller-type-bg-purple-100 seller-color-text-5b21f5">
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
        <div className="seller-spacing-p-3 seller-sm-spacing-p-4 seller-color-border-t seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-type-text-xs seller-color-text-slate-500">
          <span>Showing page {currentPage} of {totalPages}</span>
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-lg seller-surface-border seller-color-border-slate-200 seller-hover-type-bg-slate-50 seller-disabled-effect-opacity-40 seller-interaction-cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-lg seller-surface-border seller-color-border-slate-200 seller-hover-type-bg-slate-50 seller-disabled-effect-opacity-40 seller-interaction-cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* ── 6. LEARN MORE MODAL (Settlement Policy) ── */}
      {showLearnMoreModal && (
        <div className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-50 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-p-4 seller-type-bg-black-60 seller-effect-backdrop-blur-xs seller-animation-fade-in-36626c">
          <div className="seller-type-bg-white seller-surface-rounded-3xl seller-sizing-w-full seller-sizing-max-w-lg seller-surface-shadow-2xl seller-surface-border seller-color-border-slate-200 seller-spacing-p-6 seller-spacing-space-y-4">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100">
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                <span className="seller-color-text-xl">🏦</span>
                <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-slate-900">MohallaShop Settlement Policy</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLearnMoreModal(false)}
                className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-full seller-type-bg-slate-100 seller-hover-type-bg-slate-200 seller-type-text-xs seller-type-font-bold seller-color-text-slate-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-interaction-cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="seller-spacing-space-y-3 seller-type-text-xs seller-color-text-slate-600 seller-type-leading-relaxed">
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

            <div className="seller-spacing-pt-2 seller-layout-flex seller-layout-justify-end">
              <button
                type="button"
                onClick={() => setShowLearnMoreModal(false)}
                className="seller-spacing-px-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-bold seller-type-text-xs seller-surface-shadow-xs seller-interaction-cursor-pointer"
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
