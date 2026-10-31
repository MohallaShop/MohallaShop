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
    <div className="seller-sizing-w-full seller-spacing-space-y-4 seller-color-text-0f172a seller-type-font-sans">


      {/* ── PROMOTIONAL BANNER ── */}
      {showBanner && (
        <section className="seller-layout-relative seller-layout-overflow-hidden seller-surface-rounded-2xl seller-type-bg-gradient-to-r seller-utility-from-4a148c seller-utility-via-5b21f5 seller-utility-to-7c3aed seller-color-text-white seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-md seller-surface-shadow-purple-900-10">
          <div className="seller-layout-relative seller-layout-z-10 seller-sizing-max-w-xl">
            <h2 className="seller-type-text-lg seller-sm-color-text-xl seller-type-font-black seller-type-font-display seller-type-tracking-tight seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
              <span>Grow Your Mohalla Business</span>
              <span className="seller-type-text-base">📈</span>
            </h2>
            <p className="seller-type-text-xs seller-color-text-purple-100-95 seller-spacing-mt-1-5 seller-type-font-medium seller-type-leading-relaxed">
              Add more products, run offers and reach more customers in your area.
            </p>
            <div className="seller-spacing-mt-4">
              <button
                type="button"
                onClick={() => navigate("products")}
                className="seller-spacing-px-4 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-white seller-color-text-4a148c seller-hover-type-bg-purple-50 seller-type-font-extrabold seller-type-text-xs seller-surface-shadow-sm seller-interaction-transition-all seller-interaction-cursor-pointer seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5"
              >
                <span>Add Product</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* 3D Decorative Shop Graphic & Badge on the right */}
          <div className="seller-layout-hidden seller-md-layout-flex seller-layout-items-center seller-spacing-gap-4 seller-layout-absolute seller-layout-right-8 seller-layout-top-1-2 seller-utility-translate-y-1-2 seller-interaction-pointer-events-none seller-interaction-select-none">
            {/* Soft Floating Badge */}
            <div className="seller-type-bg-white-95 seller-effect-backdrop-blur-xs seller-color-text-4a148c seller-spacing-px-3-5 seller-spacing-py-1-5 seller-surface-rounded-xl seller-surface-shadow-lg seller-surface-border seller-color-border-purple-100 seller-color-text-right seller-interaction-rotate-4deg">
              <div className="seller-color-text-10px seller-type-font-extrabold seller-type-leading-tight">More Orders</div>
              <div className="seller-color-text-9px seller-type-font-semibold seller-color-text-purple-600">More Customers</div>
            </div>

            {/* 3D Illustrated Shop Asset */}
            <div className="seller-layout-relative seller-sizing-w-36 seller-sizing-h-28 seller-layout-flex seller-layout-items-center seller-layout-justify-center">
              <svg viewBox="0 0 160 120" className="seller-sizing-w-full seller-sizing-h-full seller-utility-drop-shadow-xl" fill="none">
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
            className="seller-layout-absolute seller-layout-top-3 seller-layout-right-3 seller-color-text-purple-200 seller-hover-color-text-white seller-spacing-p-1 seller-surface-rounded-lg seller-interaction-transition-colors seller-interaction-cursor-pointer"
            aria-label="Dismiss banner"
          >
            ✕
          </button>
        </section>
      )}

      {/* ── 5 SUMMARY METRIC CARDS (Image 2 Exact) ── */}
      <section className="seller-layout-grid seller-layout-grid-cols-2 seller-md-layout-grid-cols-3 seller-lg-layout-grid-cols-5 seller-spacing-gap-3">
        {/* Card 1: Today's Sales */}
        <div
          onClick={() => navigate("orders")}
          className="seller-type-bg-white seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-interaction-cursor-pointer seller-hover-surface-shadow-md seller-hover-color-border-emerald-300 seller-interaction-transition-all"
          title="Click to view Orders"
        >
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-emerald-50 seller-color-text-emerald-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-700 seller-type-bg-emerald-50 seller-surface-border seller-color-border-emerald-200-80 seller-surface-rounded-md seller-spacing-px-1-5 seller-spacing-py-0-5">
              ↑ 18% vs yesterday
            </span>
          </div>
          <div className="seller-spacing-mt-2">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block">Today&apos;s Sales</span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={todaySalesVal} prefix="₹" />
            </div>
          </div>
          <div className="seller-spacing-mt-2 seller-sizing-h-4 seller-sizing-w-full seller-layout-flex seller-layout-items-end seller-layout-justify-end">
            <svg viewBox="0 0 80 16" className="seller-sizing-w-16 seller-sizing-h-4 seller-color-text-emerald-500 seller-layout-overflow-visible" fill="none">
              <path d="M 0 14 Q 25 15, 50 9 T 80 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 2: Today's Orders */}
        <div
          onClick={() => navigate("orders")}
          className="seller-type-bg-white seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-interaction-cursor-pointer seller-hover-surface-shadow-md seller-hover-color-border-purple-300 seller-interaction-transition-all"
          title="Click to view Orders"
        >
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-purple-50 seller-color-text-7c3aed seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-700 seller-type-bg-emerald-50 seller-surface-border seller-color-border-emerald-200-80 seller-surface-rounded-md seller-spacing-px-1-5 seller-spacing-py-0-5">
              ↑ 2 new
            </span>
          </div>
          <div className="seller-spacing-mt-2">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block">Today&apos;s Orders</span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={todayOrdersVal} />
            </div>
          </div>
          <div className="seller-spacing-mt-2 seller-sizing-h-4 seller-sizing-w-full seller-layout-flex seller-layout-items-end seller-layout-justify-end">
            <svg viewBox="0 0 80 16" className="seller-sizing-w-16 seller-sizing-h-4 seller-color-text-7c3aed seller-layout-overflow-visible" fill="none">
              <path d="M 0 14 Q 25 15, 50 9 T 80 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 3: Pending Amount */}
        <div
          onClick={() => navigate("earnings")}
          className="seller-type-bg-white seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-interaction-cursor-pointer seller-hover-surface-shadow-md seller-hover-color-border-amber-300 seller-interaction-transition-all"
          title="Click to view Settlements"
        >
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-amber-50 seller-color-text-amber-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <div className="seller-spacing-mt-2">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block">Pending Amount</span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={pendingAmountVal} prefix="₹" />
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-amber-600 seller-spacing-mt-1 seller-layout-block">
              Transfer in 7 days
            </span>
          </div>
          <div className="seller-spacing-mt-2 seller-sizing-h-4 seller-sizing-w-full seller-layout-flex seller-layout-items-end seller-layout-justify-end">
            <svg viewBox="0 0 80 16" className="seller-sizing-w-16 seller-sizing-h-4 seller-color-text-amber-500 seller-layout-overflow-visible" fill="none">
              <path d="M 0 14 Q 20 14, 45 10 T 80 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 4: Total Products */}
        <div
          onClick={() => navigate("products")}
          className="seller-type-bg-white seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-interaction-cursor-pointer seller-hover-surface-shadow-md seller-hover-color-border-sky-300 seller-interaction-transition-all"
          title="Click to view Products"
        >
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-sky-50 seller-color-text-sky-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-700 seller-type-bg-emerald-50 seller-surface-border seller-color-border-emerald-200-80 seller-surface-rounded-md seller-spacing-px-1-5 seller-spacing-py-0-5">
              ↑ 4 added
            </span>
          </div>
          <div className="seller-spacing-mt-2">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block">Total Products</span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={totalProductsVal} />
            </div>
          </div>
          <div className="seller-spacing-mt-2 seller-sizing-h-4 seller-sizing-w-full seller-layout-flex seller-layout-items-end seller-layout-justify-end">
            <svg viewBox="0 0 80 16" className="seller-sizing-w-16 seller-sizing-h-4 seller-color-text-sky-500 seller-layout-overflow-visible" fill="none">
              <path d="M 0 14 Q 25 15, 50 9 T 80 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* Card 5: Low Stock Items */}
        <div
          onClick={() => navigate("inventory")}
          className="seller-type-bg-white seller-spacing-p-3 seller-sm-spacing-p-3-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-interaction-cursor-pointer seller-hover-surface-shadow-md seller-hover-color-border-rose-300 seller-interaction-transition-all"
          title="Click to view Low Stock Items"
        >
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-rose-50 seller-color-text-rose-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-layout-shrink-0">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <span className="seller-color-text-10px seller-type-font-bold seller-color-text-rose-600 seller-type-bg-rose-50 seller-surface-border seller-color-border-rose-200-80 seller-surface-rounded-md seller-spacing-px-1-5 seller-spacing-py-0-5">
              ↓ Need restock
            </span>
          </div>
          <div className="seller-spacing-mt-2">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block">Low Stock Items</span>
            <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              <AnimatedCounter value={lowStockVal} />
            </div>
          </div>
          <div className="seller-spacing-mt-2 seller-sizing-h-4 seller-sizing-w-full seller-layout-flex seller-layout-items-end seller-layout-justify-end">
            <svg viewBox="0 0 80 16" className="seller-sizing-w-16 seller-sizing-h-4 seller-color-text-rose-500 seller-layout-overflow-visible" fill="none">
              <path d="M 0 6 Q 25 10, 50 14 T 80 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </section>

      {/* ── MIDDLE ROW: Sales Overview (Col 5) + Recent Orders (Col 4) + Quick Actions (Col 3) ── */}
      <section className="seller-layout-grid seller-layout-grid-cols-1 seller-lg-layout-grid-cols-12 seller-spacing-gap-3-5">
        {/* Sales Overview Chart */}
        <div className="seller-lg-layout-col-span-5 seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-2 seller-spacing-mb-2">
            <div>
              <h3 className="seller-type-font-extrabold seller-type-text-sm seller-sm-type-text-base seller-color-text-slate-900 seller-type-tracking-tight">
                Sales Overview
              </h3>
            </div>

            {/* Timeframe Toggles: This Week / This Month / This Year */}
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1 seller-type-bg-slate-100 seller-spacing-p-0-5 seller-surface-rounded-xl seller-type-text-xs seller-type-font-semibold seller-color-text-slate-500">
              <button
                type="button"
                onClick={() => setSalesFilter("week")}
                className={`seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-lg seller-interaction-transition-colors seller-interaction-cursor-pointer seller-color-text-11px ${
                  salesFilter === "week"
                    ? "seller-type-bg-5b21f5 seller-color-text-white seller-type-font-bold seller-surface-shadow-xs"
                    : "seller-hover-color-text-slate-900"
                }`}
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => setSalesFilter("month")}
                className={`seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-lg seller-interaction-transition-colors seller-interaction-cursor-pointer seller-color-text-11px ${
                  salesFilter === "month"
                    ? "seller-type-bg-5b21f5 seller-color-text-white seller-type-font-bold seller-surface-shadow-xs"
                    : "seller-hover-color-text-slate-900"
                }`}
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setSalesFilter("year")}
                className={`seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-lg seller-interaction-transition-colors seller-interaction-cursor-pointer seller-color-text-11px ${
                  salesFilter === "year"
                    ? "seller-type-bg-5b21f5 seller-color-text-white seller-type-font-bold seller-surface-shadow-xs"
                    : "seller-hover-color-text-slate-900"
                }`}
              >
                This Year
              </button>
            </div>
          </div>

          {/* Legend */}
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-end seller-spacing-gap-3 seller-color-text-11px seller-type-font-semibold seller-spacing-mb-1">
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-color-text-slate-700">
              <span className="seller-sizing-w-2-5 seller-sizing-h-2-5 seller-surface-rounded-full seller-type-bg-6d28d9" />
              <span>Sales</span>
            </div>
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-color-text-slate-700">
              <span className="seller-sizing-w-2-5 seller-sizing-h-2-5 seller-surface-rounded-full seller-type-bg-ddd6fe seller-surface-border seller-color-border-purple-300" />
              <span>Earnings</span>
            </div>
          </div>

          {/* Dual Bar Chart (Compact Height) */}
          <div className="seller-layout-relative seller-spacing-pt-1 seller-spacing-pb-1 seller-sizing-w-full">
            <svg viewBox="0 0 600 150" className="seller-sizing-w-full seller-sizing-h-32 seller-sm-sizing-h-36 seller-layout-overflow-visible">
              {/* Horizontal Grid lines */}
              <line x1="45" y1="20" x2="580" y2="20" stroke="#F1F5F9" strokeDasharray="3 3" />
              <line x1="45" y1="52" x2="580" y2="52" stroke="#F1F5F9" strokeDasharray="3 3" />
              <line x1="45" y1="84" x2="580" y2="84" stroke="#F1F5F9" strokeDasharray="3 3" />
              <line x1="45" y1="116" x2="580" y2="116" stroke="#E2E8F0" />

              {/* Y Axis Labels */}
              <text x="35" y="24" fontSize="9" fill="#94A3B8" textAnchor="end">15K</text>
              <text x="35" y="56" fontSize="9" fill="#94A3B8" textAnchor="end">10K</text>
              <text x="35" y="88" fontSize="9" fill="#94A3B8" textAnchor="end">5K</text>
              <text x="35" y="120" fontSize="9" fill="#94A3B8" textAnchor="end">0</text>

              {/* Days Data (Mon-Sun Dual Bars) */}
              {[
                { day: "Mon", x: 80, sales: 5200, earnings: 3200 },
                { day: "Tue", x: 155, sales: 6500, earnings: 4300 },
                { day: "Wed", x: 230, sales: 6800, earnings: 4600 },
                { day: "Thu", x: 305, sales: 7500, earnings: 5100 },
                { day: "Fri", x: 380, sales: 8450, earnings: 6980, active: true },
                { day: "Sat", x: 455, sales: 10200, earnings: 7100 },
                { day: "Sun", x: 530, sales: 12500, earnings: 9500 },
              ].map((d, i) => {
                const salesH = (d.sales / 15000) * 96;
                const earningsH = (d.earnings / 15000) * 96;
                const salesY = 116 - salesH;
                const earningsY = 116 - earningsH;

                return (
                  <g key={i} className="seller-interaction-cursor-pointer seller-interaction-group">
                    {/* Dark Purple Sales Bar */}
                    <rect
                      x={d.x - 16}
                      y={salesY}
                      width={16}
                      height={salesH}
                      rx={3}
                      fill="#6D28D9"
                      className="seller-interaction-transition-all seller-hover-effect-opacity-90"
                    />

                    {/* Light Purple / Lavender Earnings Bar */}
                    <rect
                      x={d.x}
                      y={earningsY}
                      width={16}
                      height={earningsH}
                      rx={3}
                      fill="#DDD6FE"
                      className="seller-interaction-transition-all seller-hover-effect-opacity-90"
                    />

                    {/* Day label */}
                    <text
                      x={d.x}
                      y="132"
                      fontSize="10"
                      fill={d.active ? "#6D28D9" : "#64748B"}
                      fontWeight={d.active ? "bold" : "600"}
                      textAnchor="middle"
                    >
                      {d.day}
                    </text>

                    {/* Active Indicator & Tooltip on Friday */}
                    {d.active && (
                      <g>
                        {/* Purple Dot indicator on Friday's sales bar */}
                        <circle
                          cx={d.x - 8}
                          cy={salesY - 1}
                          r={3.5}
                          fill="#6D28D9"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />

                        {/* Floating Dark Tooltip Card */}
                        <g transform={`translate(${d.x - 65}, ${salesY - 55})`}>
                          <rect
                            x="0"
                            y="0"
                            width="130"
                            height="44"
                            rx="7"
                            fill="#0F172A"
                            className="seller-surface-shadow-xl"
                          />
                          {/* Triangle Pointer */}
                          <polygon
                            points="60,44 68,44 64,48"
                            fill="#0F172A"
                          />
                          {/* Row 1: Sales */}
                          <circle cx="14" cy="16" r="3" fill="#7C3AED" />
                          <text x="23" y="19" fill="#94A3B8" fontSize="9" fontWeight="600">
                            Sales
                          </text>
                          <text x="120" y="19" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="end">
                            ₹8,450
                          </text>

                          {/* Row 2: Earnings */}
                          <circle cx="14" cy="31" r="3" fill="#C4B5FD" />
                          <text x="23" y="34" fill="#94A3B8" fontSize="9" fontWeight="600">
                            Earnings
                          </text>
                          <text x="120" y="34" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="end">
                            ₹6,980
                          </text>
                        </g>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Recent Orders List (Col 4) */}
        <div className="seller-lg-layout-col-span-4 seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-3">
            <h3 className="seller-type-font-extrabold seller-type-text-sm seller-color-text-slate-900">Recent Orders</h3>
            <button
              type="button"
              onClick={() => navigate("orders")}
              className="seller-type-text-xs seller-type-font-bold seller-color-text-6c2bd9 seller-hover-utility-underline seller-interaction-cursor-pointer"
            >
              View All →
            </button>
          </div>

          <div className="seller-spacing-space-y-2-5">
            {[
              {
                id: "#MSC0124",
                items: "2 items • ₹117",
                customer: "Rahul Sharma",
                time: "10:24 AM",
                status: "Pending",
                statusClass: "bg-amber-50 text-amber-700 border-amber-200",
                img: "/images/1582284540020-8acbe03f4924.jpg",
              },
              {
                id: "#MSC0123",
                items: "5 items • ₹450",
                customer: "Priya Singh",
                time: "09:18 AM",
                status: "Preparing",
                statusClass: "bg-blue-50 text-blue-700 border-blue-200",
                img: "/images/1542838132-92c53300491e.jpg",
              },
              {
                id: "#MSC0122",
                items: "3 items • ₹280",
                customer: "Amit Kumar",
                time: "08:45 AM",
                status: "Ready",
                statusClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
                img: "/images/1517686469429-8bdb88b9f907.jpg",
              },
              {
                id: "#MSC0121",
                items: "1 item • ₹98",
                customer: "Neha Verma",
                time: "07:32 PM",
                status: "Out for Delivery",
                statusClass: "bg-purple-50 text-purple-700 border-purple-200",
                img: "/images/1586201375761-83865001e31c.jpg",
              },
              {
                id: "#MSC0120",
                items: "4 items • ₹320",
                customer: "Saurav Patel",
                time: "05:12 PM",
                status: "Delivered",
                statusClass: "bg-slate-100 text-slate-700 border-slate-200",
                img: "/images/1568584711075-3d021a7c3ca3.jpg",
              },
            ].map((ord, idx) => (
              <div
                key={idx}
                onClick={() => navigate("orders")}
                className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-p-2 seller-surface-rounded-xl seller-hover-type-bg-slate-50 seller-interaction-transition-colors seller-interaction-cursor-pointer seller-surface-border seller-color-border-transparent seller-hover-color-border-slate-100"
              >
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5 seller-sizing-min-w-0">
                  <img
                    src={ord.img}
                    alt={ord.id}
                    className="seller-sizing-w-9 seller-sizing-h-9 seller-surface-rounded-lg seller-layout-object-cover seller-type-bg-slate-100 seller-layout-shrink-0 seller-surface-border seller-color-border-slate-200"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/images/1582284540020-8acbe03f4924.jpg";
                    }}
                  />
                  <div className="seller-type-truncate">
                    <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5">
                      <span className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">{ord.id}</span>
                      <span className="seller-color-text-10px seller-color-text-slate-400 seller-type-font-medium">{ord.time}</span>
                    </div>
                    <div className="seller-color-text-11px seller-color-text-slate-500 seller-type-truncate">
                      {ord.customer} · <span className="seller-type-font-semibold seller-color-text-slate-700">{ord.items}</span>
                    </div>
                  </div>
                </div>

                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-layout-shrink-0">
                  <span
                    className={`seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-md seller-color-text-10px seller-type-font-bold seller-surface-border ${ord.statusClass}`}
                  >
                    {ord.status}
                  </span>
                  <span className="seller-color-text-slate-400 seller-type-text-xs seller-type-font-bold">›</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions (6 Tiles) + Low Stock Alert (Col 3) */}
        <div className="seller-lg-layout-col-span-3 seller-layout-flex seller-layout-flex-col seller-spacing-gap-3-5">
          {/* Quick Actions Panel */}
          <div className="seller-type-bg-white seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex-1">
            <h3 className="seller-type-font-extrabold seller-type-text-sm seller-color-text-slate-900 seller-spacing-mb-3">Quick Actions</h3>

            <div className="seller-layout-grid seller-layout-grid-cols-2 seller-spacing-gap-2-5">
              {/* 1. Add Product */}
              <button
                type="button"
                onClick={() => navigate("products")}
                className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-layout-justify-center seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-purple-50 seller-hover-type-bg-purple-100 seller-interaction-transition-colors seller-interaction-group seller-interaction-cursor-pointer seller-color-text-center"
              >
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-lg seller-type-bg-6c2bd9 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-sm seller-type-font-bold seller-surface-shadow-xs seller-group-hover-interaction-scale-105 seller-interaction-transition-transform">
                  ＋
                </div>
                <span className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-800 seller-spacing-mt-1-5 seller-type-leading-tight">
                  Add Product
                </span>
              </button>

              {/* 2. Add Multiple */}
              <button
                type="button"
                onClick={() => navigate("products")}
                className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-layout-justify-center seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-blue-50 seller-hover-type-bg-blue-100 seller-interaction-transition-colors seller-interaction-group seller-interaction-cursor-pointer seller-color-text-center"
              >
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-lg seller-type-bg-blue-600 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-sm seller-type-font-bold seller-surface-shadow-xs seller-group-hover-interaction-scale-105 seller-interaction-transition-transform">
                  📋
                </div>
                <span className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-800 seller-spacing-mt-1-5 seller-type-leading-tight">
                  Add Multiple
                </span>
              </button>

              {/* 3. View Orders */}
              <button
                type="button"
                onClick={() => navigate("orders")}
                className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-layout-justify-center seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-amber-50 seller-hover-type-bg-amber-100 seller-interaction-transition-colors seller-interaction-group seller-interaction-cursor-pointer seller-color-text-center"
              >
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-lg seller-type-bg-amber-500 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-sm seller-type-font-bold seller-surface-shadow-xs seller-group-hover-interaction-scale-105 seller-interaction-transition-transform">
                  📑
                </div>
                <span className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-800 seller-spacing-mt-1-5 seller-type-leading-tight">
                  View Orders
                </span>
              </button>

              {/* 4. Manage Inventory */}
              <button
                type="button"
                onClick={() => navigate("inventory")}
                className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-layout-justify-center seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-emerald-50 seller-hover-type-bg-emerald-100 seller-interaction-transition-colors seller-interaction-group seller-interaction-cursor-pointer seller-color-text-center"
              >
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-lg seller-type-bg-emerald-600 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-sm seller-type-font-bold seller-surface-shadow-xs seller-group-hover-interaction-scale-105 seller-interaction-transition-transform">
                  📦
                </div>
                <span className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-800 seller-spacing-mt-1-5 seller-type-leading-tight">
                  Manage Inventory
                </span>
              </button>

              {/* 5. Create Offer */}
              <button
                type="button"
                onClick={() => navigate("offers")}
                className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-layout-justify-center seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-rose-50 seller-hover-type-bg-rose-100 seller-interaction-transition-colors seller-interaction-group seller-interaction-cursor-pointer seller-color-text-center"
              >
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-lg seller-type-bg-rose-500 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-sm seller-type-font-bold seller-surface-shadow-xs seller-group-hover-interaction-scale-105 seller-interaction-transition-transform">
                  🏷️
                </div>
                <span className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-800 seller-spacing-mt-1-5 seller-type-leading-tight">
                  Create Offer
                </span>
              </button>

              {/* 6. Store Settings */}
              <button
                type="button"
                onClick={() => navigate("settings")}
                className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-layout-justify-center seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-sky-50 seller-hover-type-bg-sky-100 seller-interaction-transition-colors seller-interaction-group seller-interaction-cursor-pointer seller-color-text-center"
              >
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-lg seller-type-bg-sky-600 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-sm seller-type-font-bold seller-surface-shadow-xs seller-group-hover-interaction-scale-105 seller-interaction-transition-transform">
                  ⚙️
                </div>
                <span className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-800 seller-spacing-mt-1-5 seller-type-leading-tight">
                  Store Settings
                </span>
              </button>
            </div>
          </div>

          {/* Low Stock Alert Box */}
          <div
            onClick={() => navigate("inventory")}
            className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-gradient-to-r seller-utility-from-orange-50 seller-utility-to-amber-50 seller-surface-border seller-color-border-orange-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-3 seller-interaction-cursor-pointer seller-hover-surface-shadow-xs seller-interaction-transition-shadow"
          >
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5">
              <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-orange-100 seller-color-text-orange-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-bold seller-type-text-sm seller-layout-shrink-0">
                🔔
              </div>
              <div>
                <h4 className="seller-type-text-xs seller-type-font-bold seller-color-text-orange-950 seller-type-leading-tight">
                  5 products are low in stock
                </h4>
                <p className="seller-color-text-10px seller-color-text-orange-700-90 seller-type-font-medium seller-spacing-mt-0-5">
                  Update inventory to avoid missing orders.
                </p>
              </div>
            </div>
            <span className="seller-color-text-orange-500 seller-type-font-bold seller-type-text-base">›</span>
          </div>
        </div>
      </section>

      {/* ── BOTTOM ROW: Top Selling Products + Customer Insights + Earnings Summary ── */}
      <section className="seller-layout-grid seller-layout-grid-cols-1 seller-md-layout-grid-cols-2 seller-lg-layout-grid-cols-3 seller-spacing-gap-3-5">
        {/* Panel 1: Top Selling Products */}
        <div className="seller-type-bg-white seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-3">
            <h3 className="seller-type-font-extrabold seller-type-text-sm seller-color-text-slate-900">Top Selling Products</h3>
            <button
              type="button"
              onClick={() => navigate("products")}
              className="seller-type-text-xs seller-type-font-bold seller-color-text-6c2bd9 seller-hover-utility-underline seller-interaction-cursor-pointer"
            >
              View All →
            </button>
          </div>

          <div className="seller-spacing-space-y-2-5">
            {[
              { rank: "1", name: "Tomato 1kg", sold: "120 sold", price: "₹22", trend: "↑ 12%", img: "/images/1582284540020-8acbe03f4924.jpg" },
              { rank: "2", name: "Onion 1kg", sold: "98 sold", price: "₹24", trend: "↑ 8%", img: "/images/1517686469429-8bdb88b9f907.jpg" },
              { rank: "3", name: "Potato 1kg", sold: "76 sold", price: "₹18", trend: "↑ 6%", img: "/images/1518110925495-5fe2fda0442c.jpg" },
              { rank: "4", name: "Banana 1kg", sold: "64 sold", price: "₹32", trend: "↑ 10%", img: "/images/1571771894821-ce9b6c11b08e.jpg" },
              { rank: "5", name: "Apple 1kg", sold: "52 sold", price: "₹98", trend: "↑ 15%", img: "/images/1568584711075-3d021a7c3ca3.jpg" },
            ].map((p) => (
              <div key={p.rank} className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-50 seller-last-surface-border-none">
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5">
                  <span className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-400 seller-sizing-w-3 seller-color-text-center">{p.rank}</span>
                  <img
                    src={p.img}
                    alt={p.name}
                    className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-lg seller-layout-object-cover seller-type-bg-slate-50 seller-surface-border seller-color-border-slate-200"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/images/1582284540020-8acbe03f4924.jpg";
                    }}
                  />
                  <div>
                    <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900 seller-type-leading-tight">{p.name}</div>
                    <div className="seller-color-text-10px seller-color-text-slate-400 seller-type-font-medium">{p.sold}</div>
                  </div>
                </div>

                <div className="seller-color-text-right">
                  <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">{p.price}</div>
                  <div className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600">{p.trend}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 2: Customer Insights */}
        <div className="seller-type-bg-white seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-3">
            <h3 className="seller-type-font-extrabold seller-type-text-sm seller-color-text-slate-900">Customer Insights</h3>
            <button
              type="button"
              onClick={() => navigate("customers")}
              className="seller-type-text-xs seller-type-font-bold seller-color-text-6c2bd9 seller-hover-utility-underline seller-interaction-cursor-pointer"
            >
              View All →
            </button>
          </div>

          {/* Customer Tabs */}
          <div className="seller-layout-grid seller-layout-grid-cols-3 seller-spacing-gap-1 seller-type-bg-slate-100 seller-spacing-p-0-5 seller-surface-rounded-lg seller-spacing-mb-3 seller-color-text-11px seller-type-font-semibold seller-color-text-slate-600 seller-color-text-center">
            <button
              type="button"
              onClick={() => setCustomerTab("new")}
              className={`seller-spacing-py-1 seller-surface-rounded-md seller-interaction-transition-colors seller-interaction-cursor-pointer ${
                customerTab === "new" ? "seller-type-bg-5b21f5 seller-color-text-white seller-type-font-bold seller-surface-shadow-xs" : "seller-hover-color-text-slate-900"
              }`}
            >
              New (30)
            </button>
            <button
              type="button"
              onClick={() => setCustomerTab("repeat")}
              className={`seller-spacing-py-1 seller-surface-rounded-md seller-interaction-transition-colors seller-interaction-cursor-pointer ${
                customerTab === "repeat" ? "seller-type-bg-5b21f5 seller-color-text-white seller-type-font-bold seller-surface-shadow-xs" : "seller-hover-color-text-slate-900"
              }`}
            >
              Repeat (120)
            </button>
            <button
              type="button"
              onClick={() => setCustomerTab("top")}
              className={`seller-spacing-py-1 seller-surface-rounded-md seller-interaction-transition-colors seller-interaction-cursor-pointer ${
                customerTab === "top" ? "seller-type-bg-5b21f5 seller-color-text-white seller-type-font-bold seller-surface-shadow-xs" : "seller-hover-color-text-slate-900"
              }`}
            >
              Top Customers
            </button>
          </div>

          {/* Customer rows */}
          <div className="seller-spacing-space-y-2-5">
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
                className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-interaction-cursor-pointer seller-hover-type-bg-slate-50 seller-surface-rounded-lg seller-spacing-px-1 seller-interaction-transition-colors"
              >
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5">
                  <div className={`seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-full seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-bold seller-type-text-xs ${c.color}`}>
                    {c.initial}
                  </div>
                  <div>
                    <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900 seller-type-leading-tight">{c.name}</div>
                    <div className="seller-color-text-10px seller-color-text-slate-500">{c.orders}</div>
                  </div>
                </div>

                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5">
                  <span className="seller-color-text-10px seller-color-text-slate-400 seller-type-font-medium">{c.last}</span>
                  <span className="seller-color-text-slate-400 seller-type-text-xs seller-type-font-bold">›</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 3: Earnings Summary */}
        <div className="seller-type-bg-white seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-3">
            <h3 className="seller-type-font-extrabold seller-type-text-sm seller-color-text-slate-900">Earnings Summary</h3>
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
              <button
                type="button"
                onClick={() => navigate("earnings")}
                className="seller-type-text-xs seller-type-font-bold seller-color-text-6c2bd9 seller-hover-utility-underline seller-interaction-cursor-pointer"
              >
                View Details →
              </button>
              <span className="seller-color-text-10px seller-type-font-semibold seller-color-text-slate-500 seller-type-bg-slate-100 seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-md">
                This Week ▾
              </span>
            </div>
          </div>

          {/* 3 Metrics */}
          <div className="seller-layout-grid seller-layout-grid-cols-3 seller-spacing-gap-2">
            <div className="seller-type-bg-slate-50 seller-spacing-p-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-100">
              <span className="seller-color-text-10px seller-color-text-slate-500 seller-type-font-medium seller-layout-block">Total Sales</span>
              <div className="seller-type-text-sm seller-sm-type-text-base seller-type-font-black seller-color-text-slate-900 seller-spacing-mt-0-5">₹32,450</div>
              <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600">↑ 18%</span>
            </div>

            <div className="seller-type-bg-slate-50 seller-spacing-p-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-100">
              <span className="seller-color-text-10px seller-color-text-slate-500 seller-type-font-medium seller-layout-block">Total Orders</span>
              <div className="seller-type-text-sm seller-sm-type-text-base seller-type-font-black seller-color-text-slate-900 seller-spacing-mt-0-5">320</div>
              <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600">↑ 12%</span>
            </div>

            <div className="seller-type-bg-slate-50 seller-spacing-p-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-100">
              <span className="seller-color-text-10px seller-color-text-slate-500 seller-type-font-medium seller-layout-block">Avg. Order Value</span>
              <div className="seller-type-text-sm seller-sm-type-text-base seller-type-font-black seller-color-text-slate-900 seller-spacing-mt-0-5">₹142</div>
              <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600">↑ 5%</span>
            </div>
          </div>

          {/* Payout Timeline Stepper */}
          <div className="seller-spacing-mt-4 seller-spacing-pt-3 seller-color-border-t seller-color-border-slate-100">
            <span className="seller-color-text-11px seller-type-font-bold seller-color-text-slate-700 seller-layout-block seller-spacing-mb-3">Payout Timeline</span>

            <div className="seller-layout-relative seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-px-2">
              {/* Stepper Progress Line */}
              <div className="seller-layout-absolute seller-layout-left-6 seller-layout-right-6 seller-layout-top-2-5 seller-sizing-h-0-5 seller-type-bg-slate-200 seller-layout-z-0">
                <div className="seller-sizing-h-full seller-type-bg-emerald-500 seller-sizing-w-2-3" />
              </div>

              {/* Step 1: Order Delivered */}
              <div className="seller-layout-relative seller-layout-z-10 seller-layout-flex seller-layout-flex-col seller-layout-items-center">
                <div className="seller-sizing-w-5 seller-sizing-h-5 seller-surface-rounded-full seller-type-bg-emerald-500 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-10px seller-type-font-bold seller-surface-shadow-xs">
                  ✓
                </div>
                <span className="seller-color-text-9px seller-type-font-medium seller-color-text-slate-600 seller-spacing-mt-1 seller-color-text-center seller-type-whitespace-nowrap">
                  Order Delivered
                </span>
              </div>

              {/* Step 2: 7 Days */}
              <div className="seller-layout-relative seller-layout-z-10 seller-layout-flex seller-layout-flex-col seller-layout-items-center">
                <div className="seller-sizing-w-5 seller-sizing-h-5 seller-surface-rounded-full seller-type-bg-emerald-500 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-10px seller-type-font-bold seller-surface-shadow-xs">
                  ✓
                </div>
                <span className="seller-color-text-9px seller-type-font-medium seller-color-text-slate-600 seller-spacing-mt-1 seller-color-text-center seller-type-whitespace-nowrap">
                  7 Days
                </span>
              </div>

              {/* Step 3: Transfer to Bank */}
              <div className="seller-layout-relative seller-layout-z-10 seller-layout-flex seller-layout-flex-col seller-layout-items-center">
                <div className="seller-sizing-w-5 seller-sizing-h-5 seller-surface-rounded-full seller-type-bg-6c2bd9 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-10px seller-type-font-bold seller-surface-ring-2 seller-surface-ring-purple-200 seller-surface-shadow-xs">
                  →
                </div>
                <span className="seller-color-text-9px seller-type-font-bold seller-color-text-6c2bd9 seller-spacing-mt-1 seller-color-text-center seller-type-whitespace-nowrap">
                  Transfer to Bank
                </span>
              </div>

              {/* Step 4: Completed */}
              <div className="seller-layout-relative seller-layout-z-10 seller-layout-flex seller-layout-flex-col seller-layout-items-center">
                <div className="seller-sizing-w-5 seller-sizing-h-5 seller-surface-rounded-full seller-type-bg-slate-200 seller-color-text-slate-500 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-10px seller-type-font-bold">
                  ✓
                </div>
                <span className="seller-color-text-9px seller-type-font-medium seller-color-text-slate-400 seller-spacing-mt-1 seller-color-text-center seller-type-whitespace-nowrap">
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
