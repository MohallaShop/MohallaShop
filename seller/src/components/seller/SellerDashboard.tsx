import React, { useState } from "react";
import type { Seller, SellerDashboardData } from "@seller/types/seller";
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
    <div className="sellersellerdashboard__container-001">


      {/* ── PROMOTIONAL BANNER ── */}
      {showBanner && (
        <section className="sellersellerdashboard__section-001">
          <div className="sellersellerdashboard__container-002">
            <h2 className="sellersellerdashboard__heading-001">
              <span>Grow Your Mohalla Business</span>
              <span className="sellersellerdashboard__text-001">📈</span>
            </h2>
            <p className="sellersellerdashboard__copy-001">
              Add more products, run offers and reach more customers in your area.
            </p>
            <div className="sellersellerdashboard__container-003">
              <button
                type="button"
                onClick={() => navigate("products")}
                className="sellersellerdashboard__primary-button-001"
              >
                <span>Add Product</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* 3D Decorative Shop Graphic & Badge on the right */}
          <div className="sellersellerdashboard__container-004">
            {/* Soft Floating Badge */}
            <div className="sellersellerdashboard__container-005">
              <div className="sellersellerdashboard__container-006">More Orders</div>
              <div className="sellersellerdashboard__container-007">More Customers</div>
            </div>

            {/* 3D Illustrated Shop Asset */}
            <div className="sellersellerdashboard__layout-001">
              <svg viewBox="0 0 160 120" className="sellersellerdashboard__icon-001" fill="none">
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
            className="sellersellerdashboard__primary-button-002"
            aria-label="Dismiss banner"
          >
            ✕
          </button>
        </section>
      )}

      {/* ── 5 SUMMARY METRIC CARDS (Image 2 Exact) ── */}
      <section className="sellersellerdashboard__grid-001">
        {/* Card 1: Today's Sales */}
        <div
          onClick={() => navigate("orders")}
          className="sellersellerdashboard__card-001"
          title="Click to view Orders"
        >
          <div className="sellersellerdashboard__layout-002">
            <svg className="sellersellerdashboard__icon-002" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <div className="sellersellerdashboard__container-008">
            <span className="sellersellerdashboard__text-002">Today&apos;s Sales</span>
            <div className="sellersellerdashboard__container-009">
              <AnimatedCounter value={todaySalesVal} prefix="₹" />
            </div>
            <div className="sellersellerdashboard__layout-003">
              <span className="sellersellerdashboard__text-003">↑ 18% vs yesterday</span>
              <svg viewBox="0 0 60 20" className="sellersellerdashboard__icon-003" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 2: Today's Orders */}
        <div
          onClick={() => navigate("orders")}
          className="sellersellerdashboard__card-002"
          title="Click to view Orders"
        >
          <div className="sellersellerdashboard__layout-004">
            <svg className="sellersellerdashboard__icon-002" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div className="sellersellerdashboard__container-008">
            <span className="sellersellerdashboard__text-002">Today&apos;s Orders</span>
            <div className="sellersellerdashboard__container-009">
              <AnimatedCounter value={todayOrdersVal} />
            </div>
            <div className="sellersellerdashboard__layout-003">
              <span className="sellersellerdashboard__text-003">↑ 2 new</span>
              <svg viewBox="0 0 60 20" className="sellersellerdashboard__icon-004" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 3: Pending Amount */}
        <div
          onClick={() => navigate("earnings")}
          className="sellersellerdashboard__card-003"
          title="Click to view Settlements"
        >
          <div className="sellersellerdashboard__layout-005">
            <svg className="sellersellerdashboard__icon-002" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="sellersellerdashboard__container-008">
            <span className="sellersellerdashboard__text-002">Pending Amount</span>
            <div className="sellersellerdashboard__container-009">
              <AnimatedCounter value={pendingAmountVal} prefix="₹" />
            </div>
            <div className="sellersellerdashboard__layout-003">
              <span className="sellersellerdashboard__text-004">Transfer in 7 days</span>
              <svg viewBox="0 0 60 20" className="sellersellerdashboard__icon-005" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 4: Total Products */}
        <div
          onClick={() => navigate("products")}
          className="sellersellerdashboard__card-004"
          title="Click to view Products"
        >
          <div className="sellersellerdashboard__layout-006">
            <svg className="sellersellerdashboard__icon-002" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div className="sellersellerdashboard__container-008">
            <span className="sellersellerdashboard__text-002">Total Products</span>
            <div className="sellersellerdashboard__container-009">
              <AnimatedCounter value={totalProductsVal} />
            </div>
            <div className="sellersellerdashboard__layout-003">
              <span className="sellersellerdashboard__text-003">↑ 4 added</span>
              <svg viewBox="0 0 60 20" className="sellersellerdashboard__icon-006" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 5: Low Stock Items */}
        <div
          onClick={() => navigate("inventory")}
          className="sellersellerdashboard__card-005"
          title="Click to view Low Stock Items"
        >
          <div className="sellersellerdashboard__layout-007">
            <svg className="sellersellerdashboard__icon-002" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div className="sellersellerdashboard__container-008">
            <span className="sellersellerdashboard__text-002">Low Stock Items</span>
            <div className="sellersellerdashboard__container-009">
              <AnimatedCounter value={lowStockVal} />
            </div>
            <div className="sellersellerdashboard__layout-003">
              <span className="sellersellerdashboard__text-005">↓ Need restock</span>
              <svg viewBox="0 0 60 20" className="sellersellerdashboard__icon-007" preserveAspectRatio="none">
                <path d="M0 18 Q15 19, 30 11 T60 3 L60 20 L0 20 Z" fill="currentColor" opacity="0.15" />
                <path d="M0 18 Q15 19, 30 11 T60 3" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ── MIDDLE ROW: Sales Overview (Col 5) + Recent Orders (Col 4) + Quick Actions (Col 3) ── */}
      <section className="sellersellerdashboard__grid-002">
        {/* Sales Overview Chart */}
        <div className="sellersellerdashboard__card-006">
          <div className="sellersellerdashboard__layout-008">
            <div>
              <h3 className="sellersellerdashboard__heading-002">
                Sales Overview
              </h3>
            </div>

            {/* Timeframe Toggles: This Week / This Month / This Year */}
            <div className="sellersellerdashboard__layout-009">
              <button
                type="button"
                onClick={() => setSalesFilter("week")}
                className={`sellersellerdashboard__action-button-001 ${
                  salesFilter === "week"
                    ? "sellersellerdashboard__action-button-002"
                    : "sellersellerdashboard__action-button-003"
                }`}
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => setSalesFilter("month")}
                className={`sellersellerdashboard__action-button-001 ${
                  salesFilter === "month"
                    ? "sellersellerdashboard__action-button-002"
                    : "sellersellerdashboard__action-button-003"
                }`}
              >
                This Month
              </button>
              <button
                type="button"
                onClick={() => setSalesFilter("year")}
                className={`sellersellerdashboard__action-button-001 ${
                  salesFilter === "year"
                    ? "sellersellerdashboard__action-button-002"
                    : "sellersellerdashboard__action-button-003"
                }`}
              >
                This Year
              </button>
            </div>
          </div>

          {/* Gradient Bar Chart (Image 2 style) */}
          <div className="sellersellerdashboard__container-010">
            <div className="sellersellerdashboard__layout-010">
              {/* Y-axis labels — same height as the bars area so ticks line up */}
              <div className="sellersellerdashboard__layout-011">
                <span>12k</span>
                <span>9k</span>
                <span>6k</span>
                <span>3k</span>
                <span>0</span>
              </div>

              <div className="sellersellerdashboard__container-011">
                {/* Grid + bars */}
                <div className="sellersellerdashboard__layout-012">
                  <div className="sellersellerdashboard__positioned-layer-001">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="sellersellerdashboard__container-012" />
                    ))}
                    <div />
                  </div>

                  {/* Soft area wash behind the bars */}
                  <svg
                    className="sellersellerdashboard__icon-008"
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
                        className="sellersellerdashboard__layout-013"
                        style={{ width: "100%" }}
                      >
                        {isActive && (
                          <div
                            className="sellersellerdashboard__container-013"
                            style={{ bottom: barPx + 8 }}
                          >
                            <div className="sellersellerdashboard__container-014">₹{d.value.toLocaleString("en-IN")}</div>
                            <div className="sellersellerdashboard__container-015">{tooltipDate}</div>
                            <div className="sellersellerdashboard__container-016" />
                          </div>
                        )}

                        <div
                          className={`sellersellerdashboard__container-017 ${
                            isActive
                              ? "sellersellerdashboard__container-018"
                              : "sellersellerdashboard__container-019"
                          }`}
                          style={{ height: `${barPx}px` }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* X-axis labels */}
                <div className="sellersellerdashboard__layout-014">
                  {salesChartData.map((d) => (
                    <span
                      key={d.label}
                      className={`sellersellerdashboard__text-006 ${
                        (hoveredBar ? hoveredBar === d.label : d.active)
                          ? "sellersellerdashboard__text-007"
                          : "sellersellerdashboard__text-008"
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
        <div className="sellersellerdashboard__card-007">
          <div className="sellersellerdashboard__layout-015">
            <h3 className="sellersellerdashboard__heading-003">Recent Orders</h3>
            <button
              type="button"
              onClick={() => navigate("orders")}
              className="sellersellerdashboard__action-button-004"
            >
              View All →
            </button>
          </div>

          <div className="sellersellerdashboard__container-020">
            {RECENT_ORDERS.filter((o) => o && o.id).map((ord) => (
              <div
                key={ord.id}
                onClick={() => navigate("orders")}
                className="sellersellerdashboard__layout-016"
              >
                <div className="sellersellerdashboard__layout-017">
                  <img
                    src={ord.img}
                    alt={ord.id}
                    className="sellersellerdashboard__image-001"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/images/1582284540020-8acbe03f4924.jpg";
                    }}
                  />
                  <div className="sellersellerdashboard__container-021">
                    <div className="sellersellerdashboard__layout-018">
                      <span className="sellersellerdashboard__text-009">{ord.id}</span>
                      <span className="sellersellerdashboard__text-010">{ord.time}</span>
                    </div>
                    <div className="sellersellerdashboard__container-022">
                      {ord.customer} · <span className="sellersellerdashboard__text-011">{ord.items}</span>
                    </div>
                  </div>
                </div>

                <div className="sellersellerdashboard__layout-019">
                  <span
                    className={`sellersellerdashboard__text-012 ${ord.statusClass}`}
                  >
                    {ord.status}
                  </span>
                  <span className="sellersellerdashboard__text-013">›</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions (6 Tiles) + Low Stock Alert (Col 3) */}
        <div className="sellersellerdashboard__layout-020">
          {/* Quick Actions Panel */}
          <div className="sellersellerdashboard__card-008">
            <h3 className="sellersellerdashboard__heading-004">Quick Actions</h3>

            <div className="sellersellerdashboard__grid-003">
              {/* 1. Add Product */}
              <button
                type="button"
                onClick={() => navigate("products")}
                className="sellersellerdashboard__primary-button-003"
              >
                <div className="sellersellerdashboard__layout-021">
                  ＋
                </div>
                <span className="sellersellerdashboard__text-014">
                  Add Product
                </span>
              </button>

              {/* 2. Add Multiple */}
              <button
                type="button"
                onClick={() => navigate("products")}
                className="sellersellerdashboard__action-button-005"
              >
                <div className="sellersellerdashboard__layout-022">
                  📋
                </div>
                <span className="sellersellerdashboard__text-014">
                  Add Multiple
                </span>
              </button>

              {/* 3. View Orders */}
              <button
                type="button"
                onClick={() => navigate("orders")}
                className="sellersellerdashboard__action-button-006"
              >
                <div className="sellersellerdashboard__layout-023">
                  📑
                </div>
                <span className="sellersellerdashboard__text-014">
                  View Orders
                </span>
              </button>

              {/* 4. Manage Inventory */}
              <button
                type="button"
                onClick={() => navigate("inventory")}
                className="sellersellerdashboard__success-button-001"
              >
                <div className="sellersellerdashboard__layout-024">
                  📦
                </div>
                <span className="sellersellerdashboard__text-014">
                  Manage Inventory
                </span>
              </button>

              {/* 5. Create Offer */}
              <button
                type="button"
                onClick={() => navigate("offers")}
                className="sellersellerdashboard__danger-button-001"
              >
                <div className="sellersellerdashboard__layout-025">
                  🏷️
                </div>
                <span className="sellersellerdashboard__text-014">
                  Create Offer
                </span>
              </button>

              {/* 6. Store Settings */}
              <button
                type="button"
                onClick={() => navigate("settings")}
                className="sellersellerdashboard__action-button-007"
              >
                <div className="sellersellerdashboard__layout-026">
                  ⚙️
                </div>
                <span className="sellersellerdashboard__text-014">
                  Store Settings
                </span>
              </button>
            </div>
          </div>

          {/* Low Stock Alert Box */}
          <div
            onClick={() => navigate("inventory")}
            className="sellersellerdashboard__layout-027"
          >
            <div className="sellersellerdashboard__layout-028">
              <div className="sellersellerdashboard__layout-029">
                🔔
              </div>
              <div>
                <h4 className="sellersellerdashboard__heading-005">
                  5 products are low in stock
                </h4>
                <p className="sellersellerdashboard__copy-002">
                  Update inventory to avoid missing orders.
                </p>
              </div>
            </div>
            <span className="sellersellerdashboard__text-015">›</span>
          </div>
        </div>
      </section>

      {/* ── BOTTOM ROW: Top Selling Products + Customer Insights + Earnings Summary ── */}
      <section className="sellersellerdashboard__grid-004">
        {/* Panel 1: Top Selling Products */}
        <div className="sellersellerdashboard__card-009">
          <div className="sellersellerdashboard__layout-015">
            <h3 className="sellersellerdashboard__heading-003">Top Selling Products</h3>
            <button
              type="button"
              onClick={() => navigate("products")}
              className="sellersellerdashboard__action-button-004"
            >
              View All →
            </button>
          </div>

          <div className="sellersellerdashboard__container-020">
            {[
              { rank: "1", name: "Tomato 1kg", sold: "120 sold", price: "₹22", trend: "↑ 12%", img: "/images/1582284540020-8acbe03f4924.jpg" },
              { rank: "2", name: "Onion 1kg", sold: "98 sold", price: "₹24", trend: "↑ 8%", img: "/images/1517686469429-8bdb88b9f907.jpg" },
              { rank: "3", name: "Potato 1kg", sold: "76 sold", price: "₹18", trend: "↑ 6%", img: "/images/1518110925495-5fe2fda0442c.jpg" },
              { rank: "4", name: "Banana 1kg", sold: "64 sold", price: "₹32", trend: "↑ 10%", img: "/images/1571771894821-ce9b6c11b08e.jpg" },
              { rank: "5", name: "Apple 1kg", sold: "52 sold", price: "₹98", trend: "↑ 15%", img: "/images/1568584711075-3d021a7c3ca3.jpg" },
            ].map((p) => (
              <div key={p.rank} className="sellersellerdashboard__layout-030">
                <div className="sellersellerdashboard__layout-028">
                  <span className="sellersellerdashboard__text-016">{p.rank}</span>
                  <img
                    src={p.img}
                    alt={p.name}
                    className="sellersellerdashboard__image-002"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/images/1582284540020-8acbe03f4924.jpg";
                    }}
                  />
                  <div>
                    <div className="sellersellerdashboard__container-023">{p.name}</div>
                    <div className="sellersellerdashboard__container-024">{p.sold}</div>
                  </div>
                </div>

                <div className="sellersellerdashboard__container-025">
                  <div className="sellersellerdashboard__container-026">{p.price}</div>
                  <div className="sellersellerdashboard__container-027">{p.trend}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 2: Customer Insights */}
        <div className="sellersellerdashboard__card-009">
          <div className="sellersellerdashboard__layout-015">
            <h3 className="sellersellerdashboard__heading-003">Customer Insights</h3>
            <button
              type="button"
              onClick={() => navigate("customers")}
              className="sellersellerdashboard__action-button-004"
            >
              View All →
            </button>
          </div>

          {/* Customer Tabs */}
          <div className="sellersellerdashboard__grid-005">
            <button
              type="button"
              onClick={() => setCustomerTab("new")}
              className={`sellersellerdashboard__action-button-008 ${
                customerTab === "new" ? "sellersellerdashboard__action-button-002" : "sellersellerdashboard__action-button-003"
              }`}
            >
              New (30)
            </button>
            <button
              type="button"
              onClick={() => setCustomerTab("repeat")}
              className={`sellersellerdashboard__action-button-008 ${
                customerTab === "repeat" ? "sellersellerdashboard__action-button-002" : "sellersellerdashboard__action-button-003"
              }`}
            >
              Repeat (120)
            </button>
            <button
              type="button"
              onClick={() => setCustomerTab("top")}
              className={`sellersellerdashboard__action-button-008 ${
                customerTab === "top" ? "sellersellerdashboard__action-button-002" : "sellersellerdashboard__action-button-003"
              }`}
            >
              Top Customers
            </button>
          </div>

          {/* Customer rows */}
          <div className="sellersellerdashboard__container-020">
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
                className="sellersellerdashboard__layout-031"
              >
                <div className="sellersellerdashboard__layout-028">
                  <div className={`sellersellerdashboard__pill-001 ${c.color}`}>
                    {c.initial}
                  </div>
                  <div>
                    <div className="sellersellerdashboard__container-023">{c.name}</div>
                    <div className="sellersellerdashboard__container-028">{c.orders}</div>
                  </div>
                </div>

                <div className="sellersellerdashboard__layout-018">
                  <span className="sellersellerdashboard__text-010">{c.last}</span>
                  <span className="sellersellerdashboard__text-013">›</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 3: Earnings Summary */}
        <div className="sellersellerdashboard__card-009">
          <div className="sellersellerdashboard__layout-015">
            <h3 className="sellersellerdashboard__heading-003">Earnings Summary</h3>
            <div className="sellersellerdashboard__layout-032">
              <button
                type="button"
                onClick={() => navigate("earnings")}
                className="sellersellerdashboard__action-button-004"
              >
                View Details →
              </button>
              <span className="sellersellerdashboard__text-017">
                This Week ▾
              </span>
            </div>
          </div>

          {/* 3 Metrics */}
          <div className="sellersellerdashboard__grid-006">
            <div className="sellersellerdashboard__container-029">
              <span className="sellersellerdashboard__text-018">Total Sales</span>
              <div className="sellersellerdashboard__container-030">₹32,450</div>
              <span className="sellersellerdashboard__text-019">↑ 18%</span>
            </div>

            <div className="sellersellerdashboard__container-029">
              <span className="sellersellerdashboard__text-018">Total Orders</span>
              <div className="sellersellerdashboard__container-030">320</div>
              <span className="sellersellerdashboard__text-019">↑ 12%</span>
            </div>

            <div className="sellersellerdashboard__container-029">
              <span className="sellersellerdashboard__text-018">Avg. Order Value</span>
              <div className="sellersellerdashboard__container-030">₹142</div>
              <span className="sellersellerdashboard__text-019">↑ 5%</span>
            </div>
          </div>

          {/* Payout Timeline Stepper */}
          <div className="sellersellerdashboard__container-031">
            <span className="sellersellerdashboard__text-020">Payout Timeline</span>

            <div className="sellersellerdashboard__layout-033">
              {/* Stepper Progress Line */}
              <div className="sellersellerdashboard__container-032">
                <div className="sellersellerdashboard__container-033" />
              </div>

              {/* Step 1: Order Delivered */}
              <div className="sellersellerdashboard__layout-034">
                <div className="sellersellerdashboard__pill-002">
                  ✓
                </div>
                <span className="sellersellerdashboard__text-021">
                  Order Delivered
                </span>
              </div>

              {/* Step 2: 7 Days */}
              <div className="sellersellerdashboard__layout-034">
                <div className="sellersellerdashboard__pill-002">
                  ✓
                </div>
                <span className="sellersellerdashboard__text-021">
                  7 Days
                </span>
              </div>

              {/* Step 3: Transfer to Bank */}
              <div className="sellersellerdashboard__layout-034">
                <div className="sellersellerdashboard__pill-003">
                  →
                </div>
                <span className="sellersellerdashboard__text-022">
                  Transfer to Bank
                </span>
              </div>

              {/* Step 4: Completed */}
              <div className="sellersellerdashboard__layout-034">
                <div className="sellersellerdashboard__pill-004">
                  ✓
                </div>
                <span className="sellersellerdashboard__text-023">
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
