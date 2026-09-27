import React from "react";
import { useAdminAuth } from "../context/AdminAuthContext";

export interface NavItem {
  id: string;
  name: string;
  route: string;
  icon: string;
  permission?: string;
  badgeCount?: number;
}

export interface NavGroup {
  group: string;
  items: NavItem[];
}

export const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    group: "OVERVIEW",
    items: [
      { id: "dashboard", name: "Dashboard", route: "/dashboard", icon: "📊", permission: "dashboard.view" },
    ],
  },
  {
    group: "MARKETPLACE",
    items: [
      { id: "sellers", name: "Sellers", route: "/sellers", icon: "🏪", permission: "sellers.view" },
      { id: "products", name: "Products", route: "/products", icon: "📦", permission: "products.view" },
      { id: "categories", name: "Categories", route: "/categories", icon: "📑", permission: "categories.view" },
      { id: "inventory", name: "Inventory", route: "/inventory", icon: "🗄️", permission: "inventory.view" },
      { id: "orders", name: "Orders", route: "/orders", icon: "🛍️", permission: "orders.view" },
      { id: "customers", name: "Customers", route: "/customers", icon: "👥", permission: "customers.view" },
    ],
  },
  {
    group: "COMMERCE",
    items: [
      { id: "offers", name: "Offers & Promotions", route: "/offers", icon: "🏷️", permission: "offers.view" },
      { id: "reviews", name: "Reviews & Ratings", route: "/reviews", icon: "⭐", permission: "reviews.view" },
    ],
  },
  {
    group: "FINANCE",
    items: [
      { id: "payments", name: "Payments", route: "/payments", icon: "💳", permission: "payments.view" },
      { id: "payouts", name: "Payouts", route: "/payouts", icon: "🏦", permission: "payouts.view" },
    ],
  },
  {
    group: "INSIGHTS",
    items: [
      { id: "analytics", name: "Analytics", route: "/analytics", icon: "📈", permission: "reports.view" },
      { id: "reports", name: "Reports", route: "/reports", icon: "📋", permission: "reports.export" },
    ],
  },
  {
    group: "OPERATIONS",
    items: [
      { id: "notifications", name: "Notifications", route: "/notifications", icon: "🔔", permission: "notifications.view" },
      { id: "support", name: "Support", route: "/support", icon: "🎧", permission: "support.view" },
    ],
  },
  {
    group: "SYSTEM",
    items: [
      { id: "admins", name: "Admin Users", route: "/admins", icon: "🛡️", permission: "admins.view" },
      { id: "roles", name: "Roles & Permissions", route: "/roles", icon: "🔑", permission: "roles.view" },
      { id: "audit", name: "Audit Logs", route: "/audit", icon: "📜", permission: "audit.view" },
      { id: "settings", name: "Settings", route: "/settings", icon: "⚙️", permission: "settings.view" },
    ],
  },
];

export interface SidebarProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  pendingBadges?: {
    sellers?: number;
    support?: number;
    notifications?: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  onNavigate,
  collapsed = false,
  onToggleCollapsed,
  pendingBadges = {},
}) => {
  const { can } = useAdminAuth();

  return (
    <aside
      className={`hidden md:flex flex-col bg-gradient-to-b from-[#4A148C] via-[#351070] to-[#240A50] text-white border-r border-purple-900/40 shadow-xl transition-all duration-200 select-none z-30 ${
        collapsed ? "w-[76px]" : "w-[280px]"
      }`}
    >
      {/* ── Brand Header ── */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        {!collapsed ? (
          <div className="flex items-center gap-3 overflow-hidden">
            {/* White/light logo treatment with M */}
            <div className="w-10 h-10 rounded-xl bg-white text-[#4A148C] flex items-center justify-center font-black text-lg shrink-0 shadow-md shadow-purple-950/30">
              M
            </div>
            <div className="truncate">
              <div className="text-[15px] font-extrabold text-white tracking-tight leading-tight">
                MohallaShop
              </div>
              <div className="text-[10px] text-purple-200 font-semibold tracking-widest uppercase">
                Admin Control Center
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto w-10 h-10 rounded-xl bg-white text-[#4A148C] flex items-center justify-center font-black text-lg shadow-md shadow-purple-950/30">
            M
          </div>
        )}

        {onToggleCollapsed && !collapsed && (
          <button
            onClick={onToggleCollapsed}
            className="text-purple-200 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            title="Collapse sidebar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Navigation Groups ── */}
      <div className="flex-1 overflow-y-auto py-2.5 px-2.5 space-y-3">
        {ADMIN_NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((it) => !it.permission || can(it.permission));
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.group}>
              {!collapsed ? (
                <div className="px-2.5 mb-1 text-[9.5px] font-bold text-purple-200/70 tracking-widest uppercase">
                  {group.group}
                </div>
              ) : (
                <div className="w-8 h-px bg-white/10 mx-auto mb-1.5" />
              )}

              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const isActive = currentRoute === item.route;
                  let badge = 0;
                  if (item.id === "sellers" && pendingBadges.sellers) badge = pendingBadges.sellers;
                  if (item.id === "support" && pendingBadges.support) badge = pendingBadges.support;
                  if (item.id === "notifications" && pendingBadges.notifications) badge = pendingBadges.notifications;

                  return (
                    <button
                      key={item.id}
                      onClick={() => onNavigate(item.route)}
                      title={collapsed ? item.name : undefined}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium transition-all duration-150 cursor-pointer group relative ${
                        isActive
                          ? "bg-white text-[#4A148C] font-bold shadow-sm shadow-purple-950/20"
                          : "text-purple-100/90 hover:text-white hover:bg-white/10"
                      } ${collapsed ? "justify-center px-0 py-2" : ""}`}
                    >
                      <span className={`text-[15px] shrink-0 transition-transform group-hover:scale-105 ${
                        isActive ? "opacity-100" : "opacity-90 group-hover:opacity-100"
                      }`}>
                        {item.icon}
                      </span>

                      {!collapsed && (
                        <>
                          <span className="truncate flex-1 text-left tracking-tight leading-tight">{item.name}</span>
                          {badge > 0 && (
                            <span className="ml-auto px-1.5 py-0.2 text-[9.5px] font-extrabold rounded-full bg-rose-500 text-white shadow-xs">
                              {badge}
                            </span>
                          )}
                        </>
                      )}

                      {/* Tooltip for collapsed mode */}
                      {collapsed && (
                        <div className="absolute left-full ml-2 px-2.5 py-1 bg-slate-900 text-white text-[10.5px] font-medium rounded-md shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                          {item.name}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Collapse Toggle Footer (When Collapsed) ── */}
      {onToggleCollapsed && collapsed && (
        <div className="p-3 border-t border-white/10 text-center">
          <button
            onClick={onToggleCollapsed}
            className="w-9 h-9 mx-auto flex items-center justify-center rounded-xl bg-white/10 text-purple-200 hover:text-white hover:bg-white/20 transition-colors cursor-pointer"
            title="Expand sidebar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </aside>
  );
};
