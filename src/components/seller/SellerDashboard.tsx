import React, { useState } from "react";
import type { Seller, SellerDashboardData } from "@/types/seller";
import { AddProductModal } from "./AddProductModal";
import { createSellerProduct } from "@/lib/sellerApi";
import {
  IconSearch,
  IconBell,
  IconAlertCircle,
  IconOrders,
  IconClock,
  IconEarnings,
  IconPackage,
  IconStore,
  IconOffers,
  IconPlus,
  IconCheck,
  IconTrendingUp,
} from "./SellerIcons";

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
    full_name: "Merchant",
    store_name: "My Local Store",
    shop_id: 1,
  } as Seller,
  onNavigate,
  onNavigateTab,
  isLoading = false,
  onRefresh = () => {},
}) => {
  const navigate = onNavigate || onNavigateTab || (() => {});
  const [trendMetric, setTrendMetric] = useState<"sales" | "orders">("sales");
  const [trendRange, setTrendRange] = useState<"week" | "month" | "year">("week");
  const [autoAcceptEnabled, setAutoAcceptEnabled] = useState(Boolean(seller.auto_accept !== 0));
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const metrics = data?.metrics;
  const lowStockItems = data?.lowStockItems || [];
  const recentOrders = data?.recentOrders || [];

  const todaySalesVal = Number(metrics?.todaySales || 0);
  const totalOrdersVal = Number(metrics?.totalOrders || recentOrders.length || 0);
  const pendingOrdersVal = Number(metrics?.pendingOrders || 0);
  const lowStockVal = Number(metrics?.lowStockAlerts || lowStockItems.length || 0);
  const availablePayoutVal = Number(metrics?.availablePayout || 0);

  // SVG Chart data calculation
  const hasSales = todaySalesVal > 0;
  const points = hasSales
    ? [
        { x: 30, y: 160 },
        { x: 100, y: 140 },
        { x: 170, y: 155 },
        { x: 240, y: 110 },
        { x: 310, y: 120 },
        { x: 380, y: 70 },
        { x: 450, y: 50 },
      ]
    : [
        { x: 30, y: 195 },
        { x: 100, y: 195 },
        { x: 170, y: 195 },
        { x: 240, y: 195 },
        { x: 310, y: 195 },
        { x: 380, y: 195 },
        { x: 450, y: 195 },
      ];

  const pathD = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map((p, i) => {
    const prev = points[i];
    const cp1x = prev.x + (p.x - prev.x) / 2;
    const cp1y = prev.y;
    const cp2x = prev.x + (p.x - prev.x) / 2;
    const cp2y = p.y;
    return `C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p.x} ${p.y}`;
  }).join(" ");

  const areaD = `${pathD} L 450 200 L 30 200 Z`;

  const handleAddProduct = async (prod: any) => {
    await createSellerProduct({ ...prod, shop_id: seller.shop_id || 1 });
    onRefresh();
  };

  const sellerName = (seller.full_name || seller.store_name || "Merchant").split(" ")[0];

  // Dynamic Alerts
  const alerts: Array<{ id: string; text: string; actionText: string; actionTab: string; type: "warning" | "info" }> = [];
  if (seller.status === "under_review" || seller.status === "draft") {
    alerts.push({
      id: "docs",
      text: "Document verification is pending review. Upload verified documents to speed up processing.",
      actionText: "Check Documents",
      actionTab: "documents",
      type: "warning",
    });
  }
  if (!seller.bank_name || !seller.account_number) {
    alerts.push({
      id: "bank",
      text: "Bank payout account is not configured yet. Add your account or UPI ID to receive daily earnings.",
      actionText: "Add Bank Details",
      actionTab: "settings",
      type: "info",
    });
  }
  if (lowStockVal > 0) {
    alerts.push({
      id: "stock",
      text: `${lowStockVal} item${lowStockVal > 1 ? "s" : ""} are running low on stock. Update your inventory to avoid missed orders.`,
      actionText: "Update Stock",
      actionTab: "inventory",
      type: "warning",
    });
  }

  return (
    <div className="space-y-5 sm:space-y-6 max-w-6xl">
      {/* Top Welcome Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-[#F1F5F9]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            Namaste, {sellerName}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Store performance and daily operations overview.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative hidden md:block w-56">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8]">
              <IconSearch className="w-3.5 h-3.5" size={14} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search orders, catalog..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#E2E8F0] bg-white focus:outline-none focus:border-[#5B21F5]"
            />
          </div>

          <button
            type="button"
            onClick={() => navigate("notifications")}
            className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] flex items-center justify-center transition-colors relative cursor-pointer"
            title="Notifications"
          >
            <IconBell className="w-4 h-4" size={16} />
            {pendingOrdersVal > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate("settings")}
            className="flex items-center gap-2 cursor-pointer"
            title="Settings"
          >
            <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#4C1D95] font-bold text-xs flex items-center justify-center border border-[#5B21F5]/20">
              {sellerName[0]}
            </div>
          </button>
        </div>
      </div>

      {/* Important Alerts Banner */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-3 sm:p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs ${
                alert.type === "warning"
                  ? "bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]"
                  : "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]"
              }`}
            >
              <div className="flex items-start gap-2">
                <IconAlertCircle className="w-4 h-4 shrink-0 mt-0.5" size={16} />
                <span className="font-medium leading-relaxed">{alert.text}</span>
              </div>
              <button
                type="button"
                onClick={() => navigate(alert.actionTab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap self-start sm:self-auto cursor-pointer transition-colors ${
                  alert.type === "warning"
                    ? "bg-[#D97706] hover:bg-[#B45309] text-white"
                    : "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                }`}
              >
                {alert.actionText} →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 5 KPI CARDS (Responsive: 1 col on xs, 2 on sm, 5 on lg) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Card 1: Today's Sales */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-3.5 sm:p-4 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-[#EDE9FE] text-[#5B21F5] font-bold text-xs flex items-center justify-center">
              ₹
            </div>
            <span className="text-[10px] text-[#94A3B8] font-medium">Today</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-[#64748B]">Today&apos;s Sales</span>
            <div className="text-xl sm:text-2xl font-bold text-[#0F172A] mt-0.5 truncate">
              ₹{todaySalesVal.toLocaleString()}
            </div>
            <div className={`text-[11px] font-medium mt-1 flex items-center gap-1 ${
              todaySalesVal > 0 ? "text-[#5B21F5]" : "text-[#94A3B8]"
            }`}>
              <IconTrendingUp className="w-3 h-3" size={12} />
              <span>{todaySalesVal > 0 ? "+18% vs yesterday" : "No sales yet today"}</span>
            </div>
          </div>
        </div>

        {/* Card 2: Total Orders */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-3.5 sm:p-4 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <IconOrders className="w-4 h-4" size={16} />
            </div>
            <span className="text-[10px] text-[#94A3B8] font-medium">Lifetime</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-[#64748B]">Total Orders</span>
            <div className="text-xl sm:text-2xl font-bold text-[#0F172A] mt-0.5">
              {totalOrdersVal}
            </div>
            <div className="text-[11px] text-[#64748B] mt-1">
              {metrics?.todayOrders || 0} received today
            </div>
          </div>
        </div>

        {/* Card 3: Pending Orders */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-3.5 sm:p-4 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <IconClock className="w-4 h-4" size={16} />
            </div>
            <span className="text-[10px] text-[#94A3B8] font-medium">To Prep</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-[#64748B]">Pending Orders</span>
            <div className="text-xl sm:text-2xl font-bold text-[#0F172A] mt-0.5">
              {pendingOrdersVal}
            </div>
            <div className="text-[11px] text-[#64748B] mt-1">
              {pendingOrdersVal > 0 ? `${pendingOrdersVal} awaiting prep` : "All caught up"}
            </div>
          </div>
        </div>

        {/* Card 4: Low Stock Items */}
        <div className={`rounded-xl border p-3.5 sm:p-4 shadow-2xs flex flex-col justify-between ${
          lowStockVal > 0 ? "bg-[#FEF2F2] border-[#FEE2E2]" : "bg-white border-[#E2E8F0]"
        }`}>
          <div className="flex items-center justify-between mb-1.5">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              lowStockVal > 0 ? "bg-[#FEE2E2] text-red-600" : "bg-[#F1F5F9] text-[#64748B]"
            }`}>
              <IconPackage className="w-4 h-4" size={16} />
            </div>
            <span className="text-[10px] text-[#94A3B8] font-medium">Inventory</span>
          </div>
          <div>
            <span className={`text-xs font-semibold ${lowStockVal > 0 ? "text-red-700" : "text-[#64748B]"}`}>
              Low Stock Items
            </span>
            <div className={`text-xl sm:text-2xl font-bold mt-0.5 ${lowStockVal > 0 ? "text-red-600" : "text-[#0F172A]"}`}>
              {lowStockVal}
            </div>
            <div className={`text-[11px] font-medium mt-1 ${lowStockVal > 0 ? "text-red-600" : "text-[#5B21F5]"}`}>
              {lowStockVal > 0 ? "Need restocking" : "Well stocked"}
            </div>
          </div>
        </div>

        {/* Card 5: Available Payout */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-3.5 sm:p-4 shadow-2xs flex flex-col justify-between sm:col-span-2 md:col-span-1">
          <div className="flex items-center justify-between mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center">
              <IconEarnings className="w-4 h-4" size={16} />
            </div>
            <span className="text-[10px] text-[#5B21F5] font-semibold">Daily</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-[#64748B]">Available Payout</span>
            <div className="text-xl sm:text-2xl font-bold text-[#0F172A] mt-0.5 truncate">
              ₹{availablePayoutVal.toLocaleString()}
            </div>
            <div className="text-[11px] font-medium text-[#5B21F5] mt-1 flex items-center gap-1">
              <IconCheck className="w-3 h-3 text-[#5B21F5]" size={12} />
              <span>Auto-bank transfer</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Trends Chart (Left 2 cols) & Quick Actions (Right 1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Trend Chart (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-[#0F172A]">
                {trendMetric === "sales" ? "Sales Trend" : "Order Trend"}
              </h3>
              <p className="text-xs text-[#64748B]">Revenue & order activity</p>
            </div>

            <div className="flex items-center gap-2">
              {/* Metric Toggle */}
              <div className="flex bg-[#F1F5F9] p-0.5 rounded-lg text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setTrendMetric("sales")}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    trendMetric === "sales" ? "bg-white text-[#0F172A] shadow-2xs font-semibold" : "text-[#64748B]"
                  }`}
                >
                  Sales (₹)
                </button>
                <button
                  type="button"
                  onClick={() => setTrendMetric("orders")}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    trendMetric === "orders" ? "bg-white text-[#0F172A] shadow-2xs font-semibold" : "text-[#64748B]"
                  }`}
                >
                  Orders
                </button>
              </div>

              {/* Time Range */}
              <div className="flex bg-[#F1F5F9] p-0.5 rounded-lg text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setTrendRange("week")}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    trendRange === "week" ? "bg-white text-[#0F172A] shadow-2xs font-semibold" : "text-[#64748B]"
                  }`}
                >
                  Week
                </button>
                <button
                  type="button"
                  onClick={() => setTrendRange("month")}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    trendRange === "month" ? "bg-white text-[#0F172A] shadow-2xs font-semibold" : "text-[#64748B]"
                  }`}
                >
                  Month
                </button>
              </div>
            </div>
          </div>

          {/* SVG Area Curve */}
          <div className="relative w-full h-52">
            <svg viewBox="0 0 480 220" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="trendGreenGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5B21F5" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#5B21F5" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {[40, 80, 120, 160, 200].map((y) => (
                <line
                  key={y}
                  x1="30"
                  y1={y}
                  x2="470"
                  y2={y}
                  stroke="#F1F5F9"
                  strokeWidth="1"
                />
              ))}

              <text x="20" y="44" fill="#94A3B8" fontSize="10" textAnchor="end">
                {trendMetric === "sales" ? "14k" : "30"}
              </text>
              <text x="20" y="84" fill="#94A3B8" fontSize="10" textAnchor="end">
                {trendMetric === "sales" ? "10k" : "20"}
              </text>
              <text x="20" y="124" fill="#94A3B8" fontSize="10" textAnchor="end">
                {trendMetric === "sales" ? "7k" : "15"}
              </text>
              <text x="20" y="164" fill="#94A3B8" fontSize="10" textAnchor="end">
                {trendMetric === "sales" ? "3k" : "8"}
              </text>
              <text x="20" y="204" fill="#94A3B8" fontSize="10" textAnchor="end">0</text>

              <path d={areaD} fill="url(#trendGreenGradient)" />
              <path
                d={pathD}
                fill="none"
                stroke="#5B21F5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {points.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r="3.5"
                  fill="white"
                  stroke="#5B21F5"
                  strokeWidth="2"
                />
              ))}

              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => (
                <text
                  key={day}
                  x={points[i]?.x || 30}
                  y="218"
                  fill="#94A3B8"
                  fontSize="10"
                  textAnchor="middle"
                >
                  {day}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* Quick Actions (Right Col) */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-[#0F172A]">Quick Actions</h3>
            <p className="text-xs text-[#64748B] mb-3.5">Store operations shortcuts</p>

            <div className="space-y-2">
              {/* Auto-accept toggle card */}
              <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-[#EDE9FE] text-[#4C1D95] flex items-center justify-center">
                    <IconCheck className="w-3.5 h-3.5" size={14} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#0F172A]">Auto-accept Orders</div>
                    <div className="text-[10px] text-[#64748B]">Auto-confirm new orders</div>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoAcceptEnabled}
                    onChange={(e) => setAutoAcceptEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-[#5B21F5]"></div>
                </label>
              </div>

              {/* Action 1: Add Product */}
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="w-full py-2 px-3 rounded-lg bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <IconPlus className="w-3.5 h-3.5" size={14} />
                <span>Add Product</span>
              </button>

              {/* Action 2: Update Inventory */}
              <button
                type="button"
                onClick={() => navigate("inventory")}
                className="w-full py-2 px-3 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] font-medium text-xs transition-colors cursor-pointer flex items-center justify-start gap-2"
              >
                <IconPackage className="w-3.5 h-3.5 text-[#64748B]" size={14} />
                <span>Update Inventory</span>
              </button>

              {/* Action 3: View Orders */}
              <button
                type="button"
                onClick={() => navigate("orders")}
                className="w-full py-2 px-3 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] font-medium text-xs transition-colors cursor-pointer flex items-center justify-start gap-2"
              >
                <IconOrders className="w-3.5 h-3.5 text-[#64748B]" size={14} />
                <span>View Orders ({pendingOrdersVal})</span>
              </button>

              {/* Action 4: Manage Store */}
              <button
                type="button"
                onClick={() => navigate("store")}
                className="w-full py-2 px-3 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] font-medium text-xs transition-colors cursor-pointer flex items-center justify-start gap-2"
              >
                <IconStore className="w-3.5 h-3.5 text-[#64748B]" size={14} />
                <span>Manage Store Timings</span>
              </button>

              {/* Action 5: Create Offer */}
              <button
                type="button"
                onClick={() => navigate("offers")}
                className="w-full py-2 px-3 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] font-medium text-xs transition-colors cursor-pointer flex items-center justify-start gap-2"
              >
                <IconOffers className="w-3.5 h-3.5 text-[#64748B]" size={14} />
                <span>Create Customer Offer</span>
              </button>
            </div>
          </div>

          <div className="mt-3.5 pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between text-[11px] text-[#64748B]">
            <span>Store Status:</span>
            <span className="text-[#15803D] font-semibold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
              Open & Active
            </span>
          </div>
        </div>
      </div>

      {/* Row: Low Stock Alerts & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Low Stock Alerts */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <IconPackage className="w-4 h-4 text-[#64748B]" size={16} />
              <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">Stock Alerts</h3>
            </div>
            <button
              type="button"
              onClick={() => navigate("inventory")}
              className="text-xs font-semibold text-[#5B21F5] hover:underline cursor-pointer"
            >
              Manage Inventory →
            </button>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="py-7 text-center text-xs text-[#64748B]">
              <IconCheck className="w-5 h-5 mx-auto text-[#5B21F5] mb-1" size={20} />
              All products are currently well stocked.
            </div>
          ) : (
            <div className="space-y-2">
              {lowStockItems.slice(0, 4).map((item) => {
                const isOut = (item.stock || 0) <= 0;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-xs ${
                      isOut
                        ? "bg-[#FEF2F2] border-[#FEE2E2]"
                        : "bg-[#FFFBEB] border-[#FEF3C7]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[#0F172A] truncate">{item.name}</div>
                      <div className={`text-[11px] font-medium mt-0.5 ${
                        isOut ? "text-red-600" : "text-[#D97706]"
                      }`}>
                        {isOut ? "Out of Stock (0 remaining)" : `Only ${item.stock} left in stock`}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate("inventory")}
                      className={`px-2.5 py-1 rounded-md text-white text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                        isOut ? "bg-red-600 hover:bg-red-700" : "bg-[#D97706] hover:bg-[#B45309]"
                      }`}
                    >
                      Restock
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Orders List */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <IconOrders className="w-4 h-4 text-[#64748B]" size={16} />
              <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">Recent Orders</h3>
            </div>
            <button
              type="button"
              onClick={() => navigate("orders")}
              className="text-xs font-semibold text-[#5B21F5] hover:underline cursor-pointer"
            >
              All Orders ({recentOrders.length}) →
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-7 text-center text-xs text-[#64748B]">
              <IconOrders className="w-5 h-5 mx-auto text-[#94A3B8] mb-1" size={20} />
              No orders placed yet. Orders will appear here live!
            </div>
          ) : (
            <div className="space-y-2">
              {recentOrders.slice(0, 4).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0F172A] font-mono">
                      {order.order_number || `MM-${order.id}`}
                    </div>
                    <div className="text-[11px] text-[#64748B] mt-0.5 truncate">
                      ₹{order.total} · {order.order_status?.toUpperCase()} · {order.created_at || "Recent"}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("orders")}
                    className="px-2.5 py-1 rounded-md bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-[11px] font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    View →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddProduct}
      />
    </div>
  );
};

export default SellerDashboard;
