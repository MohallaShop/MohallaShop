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
    <div className="admin-dashboard-page__section-5da8eec">
      {/* ── 1. WELCOME BANNER (Approved MohallaShop Purple Banner) ── */}
      <div className="admin-dashboard-page__layout-78d11b2">
        {/* Subtle decorative background circles */}
        <div className="admin-dashboard-page__badge-b597e85" />
        <div className="admin-dashboard-page__badge-4c655ac" />

        {/* Left Side: Welcome greeting & subtitle */}
        <div className="admin-dashboard-page__section-1dd9e4f">
          <div className="admin-dashboard-page__layout-6e972a9">
            <span className="admin-dashboard-page__badge-89c6798">
              Live Operations
            </span>
            <span className="admin-dashboard-page__text-47455ac">Morena Central Marketplace</span>
          </div>

          <h2 className="admin-dashboard-page__heading-0373d1e">
            Welcome back, <br className="admin-dashboard-page__br-43e71fa" />{adminDisplayName}!
          </h2>

          <p className="admin-dashboard-page__body-text-b51203b">
            Everything you need to manage MohallaShop platform sellers, orders, products, and settlements.
          </p>
        </div>

        {/* Right Side: Storefront Graphic & Action Button */}
        <div className="admin-dashboard-page__layout-61101df">
          {/* Subtle Storefront Illustration */}
          <div className="admin-dashboard-page__section-af217cd">
            <svg viewBox="0 0 120 100" className="admin-dashboard-page__icon-8f5d0db">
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
            className="admin-dashboard-page__action-5fd5acd"
          >
            <svg className="admin-dashboard-page__icon-64cc5ed" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Create Report</span>
          </button>
        </div>
      </div>

      {/* ── 2. APPROVED ROW OF KPI CARDS (Real Database Data) ── */}
      <div className="admin-dashboard-page__layout-b4ab478">
        {/* KPI 1: Total Sellers */}
        <KpiCard
          title="Total Sellers"
          value={kpis?.totalSellers ?? kpis?.activeSellers ?? 0}
          subtitle={`${kpis?.activeSellers ?? 0} stores live`}
          trend={{ value: "Live", isNeutral: true }}
          icon={<span className="admin-dashboard-page__text-cd40bf0">🏪</span>}
          iconBgColor="admin-dashboard-page__icon-tone-fd99440"
          onClick={() => onNavigate("/sellers")}
        />

        {/* KPI 2: Total Customers */}
        <KpiCard
          title="Total Customers"
          value={kpis?.totalCustomers ?? 0}
          subtitle="Registered users"
          trend={{ value: "Live", isNeutral: true }}
          icon={<span className="admin-dashboard-page__text-cd40bf0">👥</span>}
          iconBgColor="admin-dashboard-page__icon-tone-6310f87"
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
          icon={<span className="admin-dashboard-page__text-cd40bf0">📋</span>}
          iconBgColor="admin-dashboard-page__icon-tone-18fe8df"
          onClick={() => onNavigate("/sellers", { status: "under_review" })}
        />

        {/* KPI 3: Total Products */}
        <KpiCard
          title="Products"
          value={kpis?.totalProducts ?? 0}
          subtitle="Live catalog"
          trend={{ value: "Active", isPositive: true }}
          icon={<span className="admin-dashboard-page__text-cd40bf0">📦</span>}
          iconBgColor="admin-dashboard-page__icon-tone-c7ab784"
          onClick={() => onNavigate("/products")}
        />

        {/* KPI 4: Total Orders */}
        <KpiCard
          title="Orders"
          value={kpis?.totalOrders ?? (kpis?.todayOrders ?? 0)}
          subtitle={`Today: ${kpis?.todayOrders ?? 0}`}
          trend={{ value: "Live", isNeutral: true }}
          icon={<span className="admin-dashboard-page__text-cd40bf0">🛍️</span>}
          iconBgColor="admin-dashboard-page__icon-tone-9be477c"
          onClick={() => onNavigate("/orders")}
        />

        {/* KPI 5: Total Sales */}
        <KpiCard
          title="Total Sales"
          value={`₹${(kpis?.totalRevenue ?? kpis?.todaySales ?? 0).toLocaleString("en-IN")}`}
          subtitle={`Today: ₹${(kpis?.todaySales ?? 0).toLocaleString("en-IN")}`}
          trend={{ value: "Gross GMV", isPositive: true }}
          icon={<span className="admin-dashboard-page__text-cd40bf0">💰</span>}
          iconBgColor="admin-dashboard-page__icon-tone-562eb05"
          onClick={() => onNavigate("/payments")}
          className="admin-dashboard-page__kpicard-897576e"
        />
      </div>

      {/* ── 3. DUAL CHARTS + QUICK ACTIONS (Approved Layout) ── */}
      <div className="admin-dashboard-page__layout-d41ff18">
        {/* Chart 1: Orders Overview (Smooth Purple Line Chart with Lavender Fill) */}
        <div className="admin-dashboard-page__layout-14b4ccd admin-card">
          <div>
            <div className="admin-dashboard-page__layout-7898ea7">
              <div>
                <h3 className="admin-dashboard-page__heading-5dbe00e">Orders Overview</h3>
                <p className="admin-dashboard-page__body-text-ba7c4ed">
                  Daily orders volume trend
                </p>
              </div>

              {/* Date Filter selector */}
              <div className="admin-dashboard-page__layout-0dbfc61">
                {(["7d", "30d", "90d"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`admin-dashboard-page__action-bfa86f3 ${
                      range === r
                        ? "admin-dashboard-page__action-2082353"
                        : "admin-dashboard-page__action-8f76fe8"
                    }`}
                  >
                    {r.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Purple Line Chart */}
            <div className="admin-dashboard-page__layout-6a663ab">
              <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="admin-dashboard-page__icon-9118e03">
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
                      className="admin-dashboard-page__line-3626680"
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
                  <g key={i} className="admin-dashboard-page__g-b0895be">
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r="4"
                      className="admin-dashboard-page__circle-881d3af"
                    />
                  </g>
                ))}
              </svg>

              {/* X-Axis Labels */}
              <div className="admin-dashboard-page__layout-acea426">
                {chartPoints.map((p, i) => (
                  <span key={i} className="admin-dashboard-page__text-350dd3c">
                    {new Date(p.date).toLocaleDateString([], { weekday: "narrow" }) || `D${i + 1}`}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="admin-dashboard-page__layout-2424a8c">
            <span className="admin-dashboard-page__text-377875a">Total Period Orders:</span>
            <span className="admin-dashboard-page__text-b0bf9f5">
              {chartPoints.reduce((acc, curr) => acc + curr.orders, 0)} orders
            </span>
          </div>
        </div>

        {/* Chart 2: Seller Registrations / Performance (Purple Bar Chart) */}
        <div className="admin-dashboard-page__layout-7cd5753 admin-card">
          <div>
            <div className="admin-dashboard-page__layout-7898ea7">
              <div>
                <h3 className="admin-dashboard-page__heading-5dbe00e">Seller Registrations</h3>
                <p className="admin-dashboard-page__body-text-ba7c4ed">
                  New merchants & onboarding activity
                </p>
              </div>
              <span className="admin-dashboard-page__badge-5ebaf6e">
                Real-time
              </span>
            </div>

            {/* Vertical Purple Bars */}
            <div className="admin-dashboard-page__layout-c776703">
              {chartPoints.map((p, idx) => {
                const heightPercent = maxOrders > 0 ? Math.max((p.orders / maxOrders) * 100, 12) : 12;
                return (
                  <div key={idx} className="admin-dashboard-page__layout-abbb0d9">
                    {/* Tooltip */}
                    <div className="admin-dashboard-page__panel-97e776e">
                      {p.orders} onboarded
                    </div>

                    {/* Bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="admin-dashboard-page__panel-d2068d4"
                    />

                    <span className="admin-dashboard-page__text-3ecd16e">
                      {new Date(p.date).toLocaleDateString([], { weekday: "narrow" }) || `${idx + 1}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="admin-dashboard-page__layout-2424a8c">
            <span className="admin-dashboard-page__text-377875a">Active Platform Stores:</span>
            <span className="admin-dashboard-page__text-b0bf9f5">
              {kpis?.activeSellers ?? 0} active
            </span>
          </div>
        </div>

        {/* Column 3: Quick Actions (Approved SaaS Quick Action Card) */}
        <div className="admin-dashboard-page__layout-bb651d3 admin-card">
          <div>
            <div className="admin-dashboard-page__layout-352413a">
              <h3 className="admin-dashboard-page__heading-5dbe00e">Quick Actions</h3>
              <span className="admin-dashboard-page__text-4eeadf9">Shortcuts</span>
            </div>

            <div className="admin-dashboard-page__section-5bb1aaa">
              {/* Action 1: Review Applications */}
              <button
                onClick={() => onNavigate("/sellers", { status: "under_review" })}
                className="admin-dashboard-page__action-4bc3443"
              >
                <div className="admin-dashboard-page__layout-ec89b9f">
                  <div className="admin-dashboard-page__layout-080b280">
                    📝
                  </div>
                  <span>Review Applications</span>
                </div>
                {(attention?.pendingSellers?.length ?? 0) > 0 ? (
                  <span className="admin-dashboard-page__badge-3aa1cd3">
                    {attention?.pendingSellers?.length}
                  </span>
                ) : (
                  <span className="admin-dashboard-page__text-1cbd883">→</span>
                )}
              </button>

              {/* Action 2: Add New Seller */}
              <button
                onClick={() => onNavigate("/sellers")}
                className="admin-dashboard-page__action-4bc3443"
              >
                <div className="admin-dashboard-page__layout-ec89b9f">
                  <div className="admin-dashboard-page__layout-7126df9">
                    🏪
                  </div>
                  <span>Add New Seller</span>
                </div>
                <span className="admin-dashboard-page__text-1cbd883">→</span>
              </button>

              {/* Action 3: Manage Products */}
              <button
                onClick={() => onNavigate("/products")}
                className="admin-dashboard-page__action-4bc3443"
              >
                <div className="admin-dashboard-page__layout-ec89b9f">
                  <div className="admin-dashboard-page__layout-03eda5f">
                    📦
                  </div>
                  <span>Manage Products</span>
                </div>
                <span className="admin-dashboard-page__text-1cbd883">→</span>
              </button>

              {/* Action 4: View Orders */}
              <button
                onClick={() => onNavigate("/orders")}
                className="admin-dashboard-page__action-4bc3443"
              >
                <div className="admin-dashboard-page__layout-ec89b9f">
                  <div className="admin-dashboard-page__layout-0f9a051">
                    🛍️
                  </div>
                  <span>View Orders</span>
                </div>
                <span className="admin-dashboard-page__text-1cbd883">→</span>
              </button>

              {/* Action 5: Process Payouts */}
              <button
                onClick={() => onNavigate("/payouts")}
                className="admin-dashboard-page__action-4bc3443"
              >
                <div className="admin-dashboard-page__layout-ec89b9f">
                  <div className="admin-dashboard-page__layout-6cc7041">
                    🏦
                  </div>
                  <span>Process Payouts</span>
                </div>
                <span className="admin-dashboard-page__text-1cbd883">→</span>
              </button>

              {/* Action 6: View Reports */}
              <button
                onClick={() => onNavigate("/reports")}
                className="admin-dashboard-page__action-4bc3443"
              >
                <div className="admin-dashboard-page__layout-ec89b9f">
                  <div className="admin-dashboard-page__layout-6d53b45">
                    📊
                  </div>
                  <span>View Reports</span>
                </div>
                <span className="admin-dashboard-page__text-1cbd883">→</span>
              </button>
            </div>
          </div>

          <div className="admin-dashboard-page__section-96cb59a">
            <span className="admin-dashboard-page__text-bd46455">All actions audited in system log</span>
          </div>
        </div>
      </div>

      {/* ── 4. RECENT SELLER APPLICATIONS + SYSTEM ALERTS & SUPPORT ── */}
      <div className="admin-dashboard-page__layout-0bbcc40">
        {/* Left Column: Recent Seller Applications Table (Approved Layout) */}
        <div className="admin-dashboard-page__layout-45dad36 admin-card">
          <div>
            <div className="admin-dashboard-page__layout-51a357f">
              <div>
                <h3 className="admin-dashboard-page__heading-5dbe00e">
                  Recent Seller Applications
                </h3>
                <p className="admin-dashboard-page__body-text-cff6199">
                  Direct merchant store registrations submitted for platform onboarding.
                </p>
              </div>
              <button
                onClick={() => onNavigate("/sellers")}
                className="admin-dashboard-page__action-fd03bed"
              >
                View all ({kpis?.activeSellers ?? 0}) →
              </button>
            </div>

            {/* Table */}
            <div className="admin-dashboard-page__section-2e561c2">
              <table className="admin-dashboard-page__table-636ae8e">
                <thead>
                  <tr className="admin-dashboard-page__row-c8f12fe">
                    <th className="admin-dashboard-page__column-heading-2188c0e">Store Name</th>
                    <th className="admin-dashboard-page__column-heading-2188c0e">Merchant</th>
                    <th className="admin-dashboard-page__column-heading-2188c0e">Category</th>
                    <th className="admin-dashboard-page__column-heading-2188c0e">Date</th>
                    <th className="admin-dashboard-page__column-heading-2188c0e">Status</th>
                    <th className="admin-dashboard-page__column-heading-76a47f4">Action</th>
                  </tr>
                </thead>
                <tbody className="admin-dashboard-page__tbody-affc25b">
                  {/* Priority 1: Attention pending sellers */}
                  {attention?.pendingSellers && attention.pendingSellers.length > 0 ? (
                    attention.pendingSellers.slice(0, 5).map((s) => (
                      <tr key={s.id} className="admin-dashboard-page__row-3aa2074">
                        <td className="admin-dashboard-page__cell-cd2aede">
                          {s.store_name}
                        </td>
                        <td className="admin-dashboard-page__cell-3b04c12">
                          {s.full_name}
                        </td>
                        <td className="admin-dashboard-page__cell-96dc537">
                          {s.category || "General"}
                        </td>
                        <td className="admin-dashboard-page__cell-a4d39ea">
                          {s.created_at ? new Date(s.created_at).toLocaleDateString([], { month: "short", day: "numeric" }) : "Recent"}
                        </td>
                        <td className="admin-dashboard-page__cell-a09b4b0">
                          <StatusBadge status="under_review" size="sm" />
                        </td>
                        <td className="admin-dashboard-page__cell-545e087">
                          <button
                            onClick={() => onNavigate("/sellers", { sellerId: s.id })}
                            className="admin-dashboard-page__action-6adc542"
                          >
                            Review →
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : sellerApplications.length > 0 ? (
                    sellerApplications.slice(0, 5).map((s) => (
                      <tr key={s.id} className="admin-dashboard-page__row-3aa2074">
                        <td className="admin-dashboard-page__cell-cd2aede">
                          {s.store_name || s.name}
                        </td>
                        <td className="admin-dashboard-page__cell-3b04c12">
                          {s.full_name || s.owner_name || "Merchant"}
                        </td>
                        <td className="admin-dashboard-page__cell-96dc537">
                          {s.category || "Retail"}
                        </td>
                        <td className="admin-dashboard-page__cell-a4d39ea">
                          {s.created_at ? new Date(s.created_at).toLocaleDateString([], { month: "short", day: "numeric" }) : "Recent"}
                        </td>
                        <td className="admin-dashboard-page__cell-a09b4b0">
                          <StatusBadge status={s.status || "active"} size="sm" />
                        </td>
                        <td className="admin-dashboard-page__cell-545e087">
                          <button
                            onClick={() => onNavigate("/sellers", { sellerId: s.id })}
                            className="admin-dashboard-page__action-6adc542"
                          >
                            Details →
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="admin-dashboard-page__cell-31b9a68">
                        No pending seller applications currently. All registrations reviewed.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-dashboard-page__section-890c1c6">
            <span className="admin-dashboard-page__text-332a054">
              Only verified merchants are permitted to publish catalogs on MohallaShop
            </span>
          </div>
        </div>

        {/* Right Column: System Alerts & Support Card */}
        <div className="admin-dashboard-page__section-100a30f">
          {/* System Alerts / Operational Activity */}
          <div className="admin-dashboard-page__section-93d7fca admin-card">
            <div className="admin-dashboard-page__layout-352413a">
              <h3 className="admin-dashboard-page__heading-5dbe00e">
                System Alerts & Activity
              </h3>
              <button
                onClick={() => onNavigate("/audit")}
                className="admin-dashboard-page__action-fd03bed"
              >
                Audit Log
              </button>
            </div>

            <div className="admin-dashboard-page__section-496ad97">
              {recentActivity.length > 0 ? (
                recentActivity.slice(0, 4).map((log) => (
                  <div key={log.id} className="admin-dashboard-page__layout-5db2849">
                    <span className="admin-dashboard-page__text-10e37fe">🔔</span>
                    <div className="admin-dashboard-page__section-64430f1">
                      <div className="admin-dashboard-page__section-cc99c89">
                        {log.admin_name}
                      </div>
                      <div className="admin-dashboard-page__section-1cbd02c">
                        {log.action} on {log.target_type} #{log.target_id}
                      </div>
                      <div className="admin-dashboard-page__section-a518c66">
                        {new Date(log.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="admin-dashboard-page__section-a802c75">
                  Platform operating smoothly. No urgent alerts.
                </div>
              )}
            </div>
          </div>

          {/* Support Card (Approved clean lavender style) */}
          <div className="admin-dashboard-page__panel-1a5a9fc">
            <div className="admin-dashboard-page__layout-bdaae5e">
              <div className="admin-dashboard-page__layout-8e3929e">
                🎧
              </div>
              <div>
                <h4 className="admin-dashboard-page__heading-b88ccf3">
                  Admin Support Desk
                </h4>
                <p className="admin-dashboard-page__body-text-a5a990b">
                  Central assistance for platform operators
                </p>
              </div>
            </div>

            <p className="admin-dashboard-page__body-text-e1e03de">
              Have questions regarding merchant approvals, payout settlements, or technical escalations?
            </p>

            <div className="admin-dashboard-page__section-86ef67d">
              <a
                href="mailto:mohallashop2026@gmail.com"
                className="admin-dashboard-page__link-84fb9bc"
              >
                <span>✉️</span>
                <span>mohallashop2026@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── 5. RECENT MARKETPLACE ORDERS TABLE (Preserved Real Order Feed) ── */}
      <div className="admin-dashboard-page__section-d814577 admin-card">
        <div className="admin-dashboard-page__layout-51a357f">
          <div>
            <h3 className="admin-dashboard-page__heading-5dbe00e">Recent Marketplace Orders</h3>
            <p className="admin-dashboard-page__body-text-cff6199">Live stream of customer orders across Morena stores.</p>
          </div>
          <button
            onClick={() => onNavigate("/orders")}
            className="admin-dashboard-page__action-fd03bed"
          >
            All Orders ({kpis?.totalOrders ?? 0}) →
          </button>
        </div>

        <div className="admin-dashboard-page__section-2e561c2">
          <table className="admin-dashboard-page__table-636ae8e">
            <thead>
              <tr className="admin-dashboard-page__row-c8f12fe">
                <th className="admin-dashboard-page__column-heading-2188c0e">Order Number</th>
                <th className="admin-dashboard-page__column-heading-2188c0e">Store</th>
                <th className="admin-dashboard-page__column-heading-2188c0e">Items</th>
                <th className="admin-dashboard-page__column-heading-2188c0e">Total</th>
                <th className="admin-dashboard-page__column-heading-2188c0e">Payment</th>
                <th className="admin-dashboard-page__column-heading-2188c0e">Order Status</th>
                <th className="admin-dashboard-page__column-heading-2188c0e">Created</th>
                <th className="admin-dashboard-page__column-heading-76a47f4">Action</th>
              </tr>
            </thead>
            <tbody className="admin-dashboard-page__tbody-affc25b">
              {recentOrders.length > 0 ? (
                recentOrders.map((o) => (
                  <tr key={o.id} className="admin-dashboard-page__row-3aa2074">
                    <td className="admin-dashboard-page__cell-4834f21">
                      {o.order_number}
                    </td>
                    <td className="admin-dashboard-page__cell-0f680c7">{o.shop_name}</td>
                    <td className="admin-dashboard-page__cell-49be633">{o.items_total ? `₹${o.items_total}` : "—"}</td>
                    <td className="admin-dashboard-page__cell-46756d9">₹{o.total}</td>
                    <td className="admin-dashboard-page__cell-af44a54">
                      <span className="admin-dashboard-page__text-c506149">{o.payment_method}</span>
                      <span className="admin-dashboard-page__text-80e9685">({o.payment_status})</span>
                    </td>
                    <td className="admin-dashboard-page__cell-a09b4b0">
                      <StatusBadge status={o.order_status} size="sm" />
                    </td>
                    <td className="admin-dashboard-page__cell-96dc537">
                      {new Date(o.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="admin-dashboard-page__cell-545e087">
                      <button
                        onClick={() => handleViewOrder(o)}
                        className="admin-dashboard-page__action-79364b4"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="admin-dashboard-page__cell-31b9a68">
                    No orders recorded for this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 6. SUBTLE FOOTER ── */}
      <footer className="admin-dashboard-page__footer-61e8a7f">
        <div>MohallaShop Admin Control Center · Version 1.0.0</div>
        <div className="admin-dashboard-page__section-19ccd28">Live Production State · Protected by RBAC & Supabase Auth</div>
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
            className="admin-dashboard-page__action-974ed01"
          >
            Close
          </button>
        }
      >
        {selectedOrder && (
          <div className="admin-dashboard-page__section-04c496a">
            <div className="admin-dashboard-page__panel-ababff1">
              <div className="admin-dashboard-page__layout-3194ae9">
                <span className="admin-dashboard-page__text-377875a">Store:</span>
                <span className="admin-dashboard-page__text-2fde047">
                  {selectedOrder.order?.shop_name || selectedOrder.shop_name}
                </span>
              </div>
              <div className="admin-dashboard-page__layout-3194ae9">
                <span className="admin-dashboard-page__text-377875a">Payment:</span>
                <span className="admin-dashboard-page__text-b5bf309">
                  {selectedOrder.order?.payment_method || selectedOrder.payment_method} (
                  {selectedOrder.order?.payment_status || selectedOrder.payment_status})
                </span>
              </div>
              <div className="admin-dashboard-page__layout-3194ae9">
                <span className="admin-dashboard-page__text-377875a">Items Total:</span>
                <span className="admin-dashboard-page__text-2fde047">
                  ₹{selectedOrder.order?.items_total || selectedOrder.items_total || selectedOrder.total}
                </span>
              </div>
              <div className="admin-dashboard-page__layout-3194ae9">
                <span className="admin-dashboard-page__text-377875a">Platform Fee:</span>
                <span className="admin-dashboard-page__text-2fde047">
                  ₹{selectedOrder.order?.platform_fee || 5}
                </span>
              </div>
              <div className="admin-dashboard-page__layout-adea456">
                <span>Total Amount:</span>
                <span>₹{selectedOrder.order?.total || selectedOrder.total}</span>
              </div>
            </div>

            {selectedOrder.items && selectedOrder.items.length > 0 && (
              <div className="admin-dashboard-page__panel-11a85cc">
                <h4 className="admin-dashboard-page__heading-d4bb81e">
                  Order Items ({selectedOrder.items.length})
                </h4>
                <div className="admin-dashboard-page__section-8328a78">
                  {selectedOrder.items.map((it: any) => (
                    <div key={it.id} className="admin-dashboard-page__layout-b12be57">
                      <div>
                        <div className="admin-dashboard-page__section-17f1916">{it.product_name}</div>
                        <div className="admin-dashboard-page__section-526fcc5">
                          Qty: {it.quantity} × ₹{it.price}
                        </div>
                      </div>
                      <span className="admin-dashboard-page__text-6defaeb">₹{it.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedOrder.customerAddress && (
              <div className="admin-dashboard-page__panel-11a85cc">
                <h4 className="admin-dashboard-page__heading-d4bb81e">
                  Delivery Address Snapshot
                </h4>
                <p className="admin-dashboard-page__body-text-1ef2cc4">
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
