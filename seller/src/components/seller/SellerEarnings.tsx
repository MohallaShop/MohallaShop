import React, { useState, useMemo } from "react";
import type { Seller, SellerOrder } from "@seller/types/seller";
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
    <div className="sellersellerearnings__container-001">
      {/* ── 1. PAGE HEADER (Image 2 Exact) ── */}
      <div className="sellersellerearnings__layout-001">
        <div>
          <h1 className="sellersellerearnings__heading-001">
            Earnings &amp; Payouts
          </h1>
          <p className="sellersellerearnings__copy-001">
            Track your sales, earnings and settlement payments.
          </p>
        </div>

        {/* Date Range Selector Pill with Dropdown */}
        <div className="sellersellerearnings__container-002">
          <button
            type="button"
            onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
            className="sellersellerearnings__primary-button-001"
          >
            <svg className="sellersellerearnings__icon-001" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{dateLabel}</span>
            <svg className="sellersellerearnings__icon-002" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isDateDropdownOpen && (
            <div className="sellersellerearnings__card-001 animate-fadeIn">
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
                  className={`sellersellerearnings__primary-button-002 ${
                    dateRange === opt.id ? "sellersellerearnings__primary-button-003" : "sellersellerearnings__action-button-001"
                  }`}
                >
                  <span>{opt.label}</span>
                  {dateRange === opt.id && <span className="sellersellerearnings__text-001">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── 2. FIVE SUMMARY CARDS IN ONE ROW (Image 2 Exact) ── */}
      <div className="sellersellerearnings__grid-001">
        {/* Card 1 — Today's Sales */}
        <button
          type="button"
          onClick={() => jumpToTab("recent")}
          className="sellersellerearnings__primary-button-004"
        >
          <div className="sellersellerearnings__layout-002">
            <svg className="sellersellerearnings__icon-003" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <div className="sellersellerearnings__container-003">
            <div className="sellersellerearnings__container-004">Today&apos;s Sales</div>
            <div className="sellersellerearnings__container-005">
              <AnimatedCounter value={todaySalesVal} prefix="₹" />
            </div>
            <div className="sellersellerearnings__layout-003">
              <span className="sellersellerearnings__text-002">↑ 18% vs yesterday</span>
              <svg viewBox="0 0 60 20" className="sellersellerearnings__icon-004" preserveAspectRatio="none">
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
          className="sellersellerearnings__success-button-001"
        >
          <div className="sellersellerearnings__layout-004">
            <svg className="sellersellerearnings__icon-003" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div className="sellersellerearnings__container-003">
            <div className="sellersellerearnings__container-004">Today&apos;s Orders</div>
            <div className="sellersellerearnings__container-005">
              <AnimatedCounter value={todayOrdersVal} />
            </div>
            <div className="sellersellerearnings__layout-003">
              <span className="sellersellerearnings__text-002">↑ 2 new</span>
              <svg viewBox="0 0 60 20" className="sellersellerearnings__icon-005" preserveAspectRatio="none">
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
          className="sellersellerearnings__action-button-002"
        >
          <div className="sellersellerearnings__layout-005">
            <svg className="sellersellerearnings__icon-003" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="sellersellerearnings__container-003">
            <div className="sellersellerearnings__container-004">Total Sales</div>
            <div className="sellersellerearnings__container-005">
              <AnimatedCounter value={totalSalesVal} prefix="₹" />
            </div>
            <div className="sellersellerearnings__layout-003">
              <span className="sellersellerearnings__text-002">↑ 12% this month</span>
              <svg viewBox="0 0 60 20" className="sellersellerearnings__icon-006" preserveAspectRatio="none">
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
          className="sellersellerearnings__action-button-003"
        >
          <div className="sellersellerearnings__layout-006">
            <svg className="sellersellerearnings__icon-003" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="sellersellerearnings__container-003">
            <div className="sellersellerearnings__container-004">Pending Settlement</div>
            <div className="sellersellerearnings__container-005">
              <AnimatedCounter value={pendingSettlementVal} prefix="₹" />
            </div>
            <div className="sellersellerearnings__layout-003">
              <span className="sellersellerearnings__text-003">Will transfer in 7 days</span>
              <svg viewBox="0 0 60 20" className="sellersellerearnings__icon-007" preserveAspectRatio="none">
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
          className="sellersellerearnings__danger-button-001"
        >
          <div className="sellersellerearnings__layout-007">
            <svg className="sellersellerearnings__icon-003" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
            </svg>
          </div>
          <div className="sellersellerearnings__container-003">
            <div className="sellersellerearnings__container-004">Total Payouts</div>
            <div className="sellersellerearnings__container-005">
              <AnimatedCounter value={totalPayoutsVal} prefix="₹" />
            </div>
            <div className="sellersellerearnings__layout-003">
              <span className="sellersellerearnings__text-004">12 transfers completed</span>
              <svg viewBox="0 0 60 20" className="sellersellerearnings__icon-008" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </button>
      </div>

      {/* ── 3. MIDDLE SECTION: DUAL BAR CHART (55%) + PAYOUT TIMELINE (45%) ── */}
      <div className="sellersellerearnings__grid-002">
        {/* Left: Sales & Earnings Overview (approx 55% -> col-span-7) */}
        <div className="sellersellerearnings__card-002">
          <div className="sellersellerearnings__layout-008">
            <div>
              <h3 className="sellersellerearnings__heading-002">
                Sales &amp; Earnings Overview
              </h3>
              <div className="sellersellerearnings__layout-009">
                <span className="sellersellerearnings__text-005">
                  <span className="sellersellerearnings__status-badge-001" />
                  <span>Sales</span>
                </span>
                <span className="sellersellerearnings__text-005">
                  <span className="sellersellerearnings__status-badge-002" />
                  <span>Earnings</span>
                </span>
              </div>
            </div>

            {/* Time Filter Pills: This Week / Month / Year */}
            <div className="sellersellerearnings__layout-010">
              {(["week", "month", "year"] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setOverviewPeriod(period)}
                  className={`sellersellerearnings__action-button-004 ${
                    overviewPeriod === period
                      ? "sellersellerearnings__action-button-005"
                      : "sellersellerearnings__action-button-006"
                  }`}
                >
                  {period === "week" ? "This Week" : period === "month" ? "This Month" : "This Year"}
                </button>
              ))}
            </div>
          </div>

          {/* Gradient Bar Chart with Y-axis and highlight on today's bar */}
          <div className="sellersellerearnings__container-006">
            <div className="sellersellerearnings__layout-011">
              {/* Y-Axis Labels */}
              <div className="sellersellerearnings__layout-012">
                <span>12k</span>
                <span>9k</span>
                <span>6k</span>
                <span>3k</span>
                <span>0</span>
              </div>

              {/* Grid lines + Bars */}
              <div className="sellersellerearnings__layout-013">
                {/* Horizontal guidelines */}
                <div className="sellersellerearnings__positioned-layer-001">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="sellersellerearnings__container-007" />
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
                      className="sellersellerearnings__layout-014"
                      style={{ width: "100%" }}
                      tabIndex={0}
                    >
                      {/* Tooltip for hovered / today's bar */}
                      {isActive && (
                        <div
                          className="sellersellerearnings__container-008 animate-fadeIn"
                          style={{ bottom: barPx + 8 }}
                        >
                          <div className="sellersellerearnings__container-009">₹{d.sales.toLocaleString("en-IN")}</div>
                          <div className="sellersellerearnings__container-010">{d.day}</div>
                          <div className="sellersellerearnings__container-011" />
                        </div>
                      )}

                      {/* Bar */}
                      <div
                        className={`sellersellerearnings__container-012 ${
                          isActive
                            ? "sellersellerearnings__container-013"
                            : "sellersellerearnings__container-014"
                        }`}
                        style={{ height: `${barPx}px` }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Day Labels */}
            <div className="sellersellerearnings__layout-015">
              <div className="sellersellerearnings__container-015" />
              <div className="sellersellerearnings__layout-016">
                {chartData.map((d) => (
                  <span
                    key={d.day}
                    className={`sellersellerearnings__text-006 ${
                      (hoveredDay ? hoveredDay === d.day : d.highlight)
                        ? "sellersellerearnings__text-007"
                        : "sellersellerearnings__text-008"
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
        <div className="sellersellerearnings__card-003">
          <div className="sellersellerearnings__layout-017">
            <h3 className="sellersellerearnings__heading-002">
              Payout Timeline
            </h3>
          </div>

          {/* 4-Stage Horizontal Settlement Stepper */}
          <div className="sellersellerearnings__container-016">
            <div className="sellersellerearnings__layout-018">
              {/* Connecting Background Line */}
              <div className="sellersellerearnings__container-017" />

              {/* Stage 1: Order Delivered */}
              <div className="sellersellerearnings__layout-019">
                <div className="sellersellerearnings__pill-001">
                  ✓
                </div>
                <div className="sellersellerearnings__container-018">Order Delivered</div>
                <div className="sellersellerearnings__container-019">20 Apr</div>
                <div className="sellersellerearnings__container-020">₹8,450</div>
              </div>

              {/* Stage 2: Settlement Eligible */}
              <div className="sellersellerearnings__layout-019">
                <div className="sellersellerearnings__pill-001">
                  ✓
                </div>
                <div className="sellersellerearnings__container-018">Settlement Eligible</div>
                <div className="sellersellerearnings__container-019">22 Apr</div>
                <div className="sellersellerearnings__container-020">₹8,450</div>
              </div>

              {/* Stage 3: Transfer to Bank (Active) */}
              <div className="sellersellerearnings__layout-019">
                <div className="sellersellerearnings__pill-002">
                  <svg className="sellersellerearnings__icon-009" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                  </svg>
                </div>
                <div className="sellersellerearnings__container-021">Transfer to Bank</div>
                <div className="sellersellerearnings__container-019">29 Apr</div>
                <div className="sellersellerearnings__container-022">₹8,450</div>
                <span className="sellersellerearnings__text-009">In 7 days</span>
              </div>

              {/* Stage 4: Completed */}
              <div className="sellersellerearnings__layout-020">
                <div className="sellersellerearnings__pill-003">
                  ★
                </div>
                <div className="sellersellerearnings__container-023">Completed</div>
                <div className="sellersellerearnings__container-024">-</div>
              </div>
            </div>
          </div>

          {/* Information Banner (Image 2 Exact) */}
          <div className="sellersellerearnings__layout-021">
            <div className="sellersellerearnings__layout-022">
              <div className="sellersellerearnings__layout-023">
                <svg className="sellersellerearnings__icon-009" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="sellersellerearnings__copy-002">
                Your earnings are transferred to your bank account <strong>7 days</strong> after order delivery.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowLearnMoreModal(true)}
              className="sellersellerearnings__primary-button-005"
            >
              Learn More
            </button>
          </div>
        </div>
      </div>

      {/* ── 4. AVAILABLE PAYOUT & BANK SUMMARY STRIP (Image 2 Exact) ── */}
      <div className="sellersellerearnings__card-004">
        <div className="sellersellerearnings__grid-003">
          {/* Section 1: Available for Next Payout */}
          <div className="sellersellerearnings__layout-024">
            <div className="sellersellerearnings__layout-025">
              <svg className="sellersellerearnings__icon-003" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="sellersellerearnings__text-010">
                Available for Next Payout
              </span>
              <div className="sellersellerearnings__container-025">
                ₹{nextPayoutVal.toLocaleString()}
              </div>
              <span className="sellersellerearnings__text-011">
                <span>From 15 delivered orders</span>
                <span className="sellersellerearnings__text-012" title="Delivered and settlement matured">ⓘ</span>
              </span>
            </div>
          </div>

          {/* Section 2: Next Payout Date */}
          <div className="sellersellerearnings__layout-026">
            <div className="sellersellerearnings__layout-027">
              <svg className="sellersellerearnings__icon-003" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <span className="sellersellerearnings__text-010">
                Next Payout Date
              </span>
              <div className="sellersellerearnings__container-026">
                29 Apr 2024
              </div>
              <span className="sellersellerearnings__text-013">
                In 7 days
              </span>
            </div>
          </div>

          {/* Section 3: Bank Account */}
          <div className="sellersellerearnings__layout-026">
            <div className="sellersellerearnings__layout-028">
              <svg className="sellersellerearnings__icon-003" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
              </svg>
            </div>
            <div>
              <span className="sellersellerearnings__text-010">
                Bank Account
              </span>
              <div className="sellersellerearnings__container-027">
                {maskedAccount}
              </div>
              <span className="sellersellerearnings__text-014">
                {bankName}
              </span>
            </div>
          </div>

          {/* Section 4: Manage Bank Details Button */}
          <div className="sellersellerearnings__layout-029">
            <button
              type="button"
              onClick={() => onNavigateTab && onNavigateTab("settings")}
              className="sellersellerearnings__primary-button-006"
            >
              <svg className="sellersellerearnings__icon-009" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Manage Bank Details</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── 5. TRANSACTIONS & PAYOUT HISTORY CARD (Image 2 Exact) ── */}
      <div id="earnings-transactions" className="sellersellerearnings__card-005">
        {/* Tab Strip */}
        <div className="sellersellerearnings__layout-030">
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
                className={`sellersellerearnings__action-button-007 ${
                  isActive
                    ? "sellersellerearnings__action-button-005"
                    : "sellersellerearnings__action-button-008"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Recent Transactions */}
        {activeTab === "recent" && (
          <div className="sellersellerearnings__container-028">
            <table className="sellersellerearnings__table-001">
              <thead className="sellersellerearnings__thead-001">
                <tr>
                  <th className="sellersellerearnings__th-001">Date</th>
                  <th className="sellersellerearnings__th-001">Type</th>
                  <th className="sellersellerearnings__th-001">Description</th>
                  <th className="sellersellerearnings__th-001">Order ID</th>
                  <th className="sellersellerearnings__th-001">Amount</th>
                  <th className="sellersellerearnings__th-001">Status</th>
                  <th className="sellersellerearnings__th-002">Actions</th>
                </tr>
              </thead>
              <tbody className="sellersellerearnings__tbody-001">
                {paginatedTransactions.map((tx) => (
                  <tr key={tx.id} className="sellersellerearnings__tr-001">
                    <td className="sellersellerearnings__td-001">
                      {tx.date}
                    </td>
                    <td className="sellersellerearnings__td-002">
                      <span className={`sellersellerearnings__text-015 ${
                        tx.amount >= 0 ? "sellersellerearnings__text-016" : "sellersellerearnings__text-017"
                      }`}>
                        <span>{tx.amount >= 0 ? "↑" : "⊖"}</span>
                        <span>{tx.type}</span>
                      </span>
                    </td>
                    <td className="sellersellerearnings__td-003">
                      {tx.description}
                    </td>
                    <td className="sellersellerearnings__td-004">
                      <span className="sellersellerearnings__text-018">
                        {tx.orderId}
                      </span>
                    </td>
                    <td className="sellersellerearnings__td-005">
                      <span className={tx.amount >= 0 ? "sellersellerearnings__text-007" : "sellersellerearnings__text-017"}>
                        {tx.amount >= 0 ? `₹${tx.amount}` : `-₹${Math.abs(tx.amount)}`}
                      </span>
                    </td>
                    <td className="sellersellerearnings__td-004">
                      <span
                        className={`sellersellerearnings__status-badge-003 ${
                          tx.status === "Pending Settlement"
                            ? "sellersellerearnings__text-019"
                            : tx.status === "Transferred"
                            ? "sellersellerearnings__text-020"
                            : "sellersellerearnings__text-021"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="sellersellerearnings__td-006">
                      <button
                        type="button"
                        className="sellersellerearnings__action-button-009"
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
          <div className="sellersellerearnings__container-028">
            <table className="sellersellerearnings__table-001">
              <thead className="sellersellerearnings__thead-001">
                <tr>
                  <th className="sellersellerearnings__th-001">Payout Ref</th>
                  <th className="sellersellerearnings__th-001">Date</th>
                  <th className="sellersellerearnings__th-001">Amount</th>
                  <th className="sellersellerearnings__th-001">Bank Destination</th>
                  <th className="sellersellerearnings__th-001">UTR Reference</th>
                  <th className="sellersellerearnings__th-001">Status</th>
                </tr>
              </thead>
              <tbody className="sellersellerearnings__tbody-001">
                {payoutHistory.map((po) => (
                  <tr key={po.ref} className="sellersellerearnings__tr-001">
                    <td className="sellersellerearnings__td-007">{po.ref}</td>
                    <td className="sellersellerearnings__td-008">{po.date}</td>
                    <td className="sellersellerearnings__td-009">₹{po.amount.toLocaleString()}</td>
                    <td className="sellersellerearnings__td-010">{po.account}</td>
                    <td className="sellersellerearnings__td-011">{po.utr}</td>
                    <td className="sellersellerearnings__td-004">
                      <span className="sellersellerearnings__status-badge-004">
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
          <div className="sellersellerearnings__container-028">
            <table className="sellersellerearnings__table-001">
              <thead className="sellersellerearnings__thead-001">
                <tr>
                  <th className="sellersellerearnings__th-001">Cycle Period</th>
                  <th className="sellersellerearnings__th-001">Gross Sales</th>
                  <th className="sellersellerearnings__th-001">Platform Fee (0%)</th>
                  <th className="sellersellerearnings__th-001">TDS/TCS (1%)</th>
                  <th className="sellersellerearnings__th-001">Net Settlement</th>
                  <th className="sellersellerearnings__th-001">Payout Date</th>
                  <th className="sellersellerearnings__th-001">Status</th>
                </tr>
              </thead>
              <tbody className="sellersellerearnings__tbody-001">
                {settlementDetails.map((st, i) => (
                  <tr key={i} className="sellersellerearnings__tr-001">
                    <td className="sellersellerearnings__td-012">{st.period}</td>
                    <td className="sellersellerearnings__td-013">₹{st.gross.toLocaleString()}</td>
                    <td className="sellersellerearnings__td-014">₹0 (0% Promo)</td>
                    <td className="sellersellerearnings__td-015">₹{st.tax}</td>
                    <td className="sellersellerearnings__td-009">₹{st.net.toLocaleString()}</td>
                    <td className="sellersellerearnings__td-008">{st.expectedDate}</td>
                    <td className="sellersellerearnings__td-004">
                      <span className={`sellersellerearnings__status-badge-003 ${
                        st.status === "Settled" ? "sellersellerearnings__text-020" : "sellersellerearnings__text-019"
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
          <div className="sellersellerearnings__container-028">
            <table className="sellersellerearnings__table-001">
              <thead className="sellersellerearnings__thead-001">
                <tr>
                  <th className="sellersellerearnings__th-001">Order ID</th>
                  <th className="sellersellerearnings__th-001">Items Total</th>
                  <th className="sellersellerearnings__th-001">Commission</th>
                  <th className="sellersellerearnings__th-001">Payment Method</th>
                  <th className="sellersellerearnings__th-001">Seller Earning</th>
                  <th className="sellersellerearnings__th-001">Settlement Status</th>
                </tr>
              </thead>
              <tbody className="sellersellerearnings__tbody-001">
                {[
                  { id: "#MS00124", total: 240, method: "UPI Online", earning: 240, status: "Eligible for next cycle" },
                  { id: "#MS00123", total: 450, method: "UPI Online", earning: 450, status: "Eligible for next cycle" },
                  { id: "#MS00122", total: 280, method: "Cash on Delivery", earning: 280, status: "Eligible for next cycle" },
                  { id: "#MS00121", total: 98, method: "UPI Online", earning: 98, status: "Settled in Bank" },
                ].map((row) => (
                  <tr key={row.id} className="sellersellerearnings__tr-001">
                    <td className="sellersellerearnings__td-016">{row.id}</td>
                    <td className="sellersellerearnings__td-010">₹{row.total}</td>
                    <td className="sellersellerearnings__td-014">₹0 (0% Fee)</td>
                    <td className="sellersellerearnings__td-008">{row.method}</td>
                    <td className="sellersellerearnings__td-009">₹{row.earning}</td>
                    <td className="sellersellerearnings__td-004">
                      <span className="sellersellerearnings__status-badge-005">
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
        <div className="sellersellerearnings__layout-031">
          <span>Showing page {currentPage} of {totalPages}</span>
          <div className="sellersellerearnings__layout-032">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="sellersellerearnings__action-button-010"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="sellersellerearnings__action-button-010"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* ── 6. LEARN MORE MODAL (Settlement Policy) ── */}
      {showLearnMoreModal && (
        <div className="sellersellerearnings__overlay-001 animate-fadeIn">
          <div className="sellersellerearnings__card-006">
            <div className="sellersellerearnings__layout-033">
              <div className="sellersellerearnings__layout-034">
                <span className="sellersellerearnings__text-022">🏦</span>
                <h3 className="sellersellerearnings__heading-003">MohallaShop Settlement Policy</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLearnMoreModal(false)}
                className="sellersellerearnings__action-button-011"
              >
                ✕
              </button>
            </div>

            <div className="sellersellerearnings__container-029">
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

            <div className="sellersellerearnings__layout-035">
              <button
                type="button"
                onClick={() => setShowLearnMoreModal(false)}
                className="sellersellerearnings__action-button-012"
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
