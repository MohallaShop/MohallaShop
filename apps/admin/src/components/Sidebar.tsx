import React, { useState, useEffect } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";

export interface NavChildItem {
  id: string;
  name: string;
  route: string;
  permission?: string;
  badgeKey?: "sellers" | "support" | "notifications";
}

export interface NavParentItem {
  id: string;
  name: string;
  icon: string;
  route?: string;
  permission?: string;
  badgeKey?: "sellers" | "support" | "notifications";
  children?: NavChildItem[];
}

export interface NavSectionGroup {
  group: string;
  items: NavParentItem[];
}

export const ADMIN_NAV_GROUPS: NavSectionGroup[] = [
  {
    group: "OVERVIEW & OPERATIONS",
    items: [
      {
        id: "dashboard_group",
        name: "Dashboard",
        icon: "📊",
        route: "/dashboard",
        permission: "dashboard.view",
      },
      {
        id: "orders_group",
        name: "Orders & Fulfillment",
        icon: "🛍️",
        route: "/orders",
        permission: "orders.view",
      },
      {
        id: "customers_group",
        name: "Customers",
        icon: "👥",
        route: "/customers",
        permission: "customers.view",
      },
      {
        id: "sellers_group",
        name: "Sellers & Shops",
        icon: "🏪",
        route: "/sellers",
        permission: "sellers.view",
        badgeKey: "sellers",
      },
    ],
  },
  {
    group: "CATALOG & LOGISTICS",
    items: [
      {
        id: "catalog_group",
        name: "Catalog & Inventory",
        icon: "📦",
        route: "/products",
        permission: "products.view",
        children: [
          { id: "cat_products", name: "Products", route: "/products", permission: "products.view" },
          { id: "cat_categories", name: "Categories", route: "/categories", permission: "categories.view" },
          { id: "cat_inventory", name: "Inventory", route: "/inventory", permission: "inventory.view" },
        ],
      },
      {
        id: "delivery_group",
        name: "Delivery & Fleet",
        icon: "🛵",
        route: "/delivery",
        permission: "orders.view",
      },
    ],
  },
  {
    group: "FINANCE & MARKETING",
    items: [
      {
        id: "finance_group",
        name: "Finance & Payouts",
        icon: "💳",
        route: "/payments",
        permission: "payments.view",
        children: [
          { id: "fin_payments", name: "Payments & Refunds", route: "/payments", permission: "payments.view" },
          { id: "fin_payouts", name: "Merchant Payouts", route: "/payouts", permission: "payouts.view" },
        ],
      },
      {
        id: "offers_group",
        name: "Offers & Coupons",
        icon: "🏷️",
        route: "/offers",
        permission: "offers.view",
      },
    ],
  },
  {
    group: "COMMUNICATION & MODERATION",
    items: [
      {
        id: "broadcast_group",
        name: "Broadcast & Alerts",
        icon: "📢",
        route: "/notifications",
        permission: "notifications.view",
        badgeKey: "notifications",
      },
      {
        id: "reviews_group",
        name: "Reviews Moderation",
        icon: "⭐",
        route: "/reviews",
        permission: "reviews.view",
      },
      {
        id: "support_group",
        name: "Support Tickets",
        icon: "🎧",
        route: "/support",
        permission: "support.view",
        badgeKey: "support",
      },
    ],
  },
  {
    group: "INSIGHTS & GOVERNANCE",
    items: [
      {
        id: "insights_group",
        name: "Analytics & Reports",
        icon: "📈",
        route: "/analytics",
        permission: "reports.view",
        children: [
          { id: "ins_analytics", name: "Marketplace Analytics", route: "/analytics", permission: "reports.view" },
          { id: "ins_reports", name: "Reports Export", route: "/reports", permission: "reports.export" },
          { id: "ins_seo", name: "Search Console (SEO)", route: "/seo", permission: "settings.view" },
        ],
      },
      {
        id: "admin_team_group",
        name: "Admin Team & Roles",
        icon: "🛡️",
        route: "/admins",
        permission: "admins.view",
        children: [
          { id: "adm_users", name: "Admin Directory", route: "/admins", permission: "admins.view" },
          { id: "adm_roles", name: "Roles & RBAC", route: "/roles", permission: "roles.view" },
        ],
      },
      {
        id: "audit_group",
        name: "Audit Ledger",
        icon: "📜",
        route: "/audit",
        permission: "audit.view",
      },
      {
        id: "settings_group",
        name: "Settings",
        icon: "⚙️",
        route: "/settings",
        permission: "settings.view",
      },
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
  // Sub-options are collapsed by default; only opened on explicit user interaction
  const [expandedParents, setExpandedParents] = useState<Record<string, boolean>>({});

  const [hoveredCollapsedItem, setHoveredCollapsedItem] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.removeItem("admin_sidebar_expanded");
    } catch {}
  }, []);

  const toggleParent = (parentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedParents((prev) => ({
      ...prev,
      [parentId]: !prev[parentId],
    }));
  };

  const getBadge = (key?: "sellers" | "support" | "notifications") => {
    if (!key) return 0;
    return pendingBadges[key] || 0;
  };

  const isRouteActive = (targetRoute: string) => {
    if (currentRoute === targetRoute) return true;
    const [currPath, currQuery] = currentRoute.split("?");
    const [targetPath, targetQuery] = targetRoute.split("?");
    if (currPath !== targetPath) return false;
    // If target has no query and current has no query, match
    if (!targetQuery && !currQuery) return true;
    // If both have query, match exact query
    if (targetQuery && currQuery) return targetQuery === currQuery;
    return false;
  };

  const isParentActive = (item: NavParentItem) => {
    if (item.route && isRouteActive(item.route)) return true;
    if (item.children) {
      return item.children.some((c) => isRouteActive(c.route));
    }
    return false;
  };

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

      {/* ── Collapsible Navigation Groups ── */}
      <div className="flex-1 overflow-y-auto py-2 px-2.5 space-y-3 sidebar-scroll">
        {ADMIN_NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((it) => !it.permission || can(it.permission));
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.group} className="space-y-1">
              {!collapsed ? (
                <div className="px-2 pt-1.5 pb-0.5 text-[9.5px] font-bold text-purple-200/70 tracking-widest uppercase flex items-center justify-between">
                  <span>{group.group}</span>
                </div>
              ) : (
                <div className="w-8 h-px bg-white/10 mx-auto my-1.5" />
              )}

              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const hasChildren = Boolean(item.children && item.children.length > 0);
                  const isExpanded = Boolean(expandedParents[item.id]);
                  const parentActive = isParentActive(item);
                  const badge = getBadge(item.badgeKey);

                  if (hasChildren && !collapsed) {
                    return (
                      <div key={item.id} className="space-y-0.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            if (item.route) onNavigate(item.route);
                            toggleParent(item.id, e);
                          }}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-all duration-150 cursor-pointer group relative ${
                            parentActive
                              ? "bg-white/15 text-white font-semibold"
                              : "text-purple-100/90 hover:text-white hover:bg-white/10"
                          }`}
                        >
                          <span className="text-[15px] shrink-0 opacity-90 group-hover:opacity-100">
                            {item.icon}
                          </span>
                          <span className="truncate flex-1 text-left tracking-tight leading-tight">
                            {item.name}
                          </span>

                          {badge > 0 && (
                            <span className="px-1.5 py-0.2 text-[9.5px] font-extrabold rounded-full bg-rose-500 text-white shadow-xs">
                              {badge}
                            </span>
                          )}

                          <svg
                            className={`w-3.5 h-3.5 text-purple-300 transition-transform duration-200 shrink-0 ${
                              isExpanded ? "transform rotate-180" : ""
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>

                        {/* Collapsible Children */}
                        {isExpanded && item.children && (
                          <div className="ml-3 pl-3.5 border-l border-white/15 space-y-0.5 pt-0.5 pb-1">
                            {item.children.map((child) => {
                              if (child.permission && !can(child.permission)) return null;
                              const active = isRouteActive(child.route);
                              const childBadge = getBadge(child.badgeKey);

                              return (
                                <button
                                  key={child.id}
                                  type="button"
                                  onClick={() => onNavigate(child.route)}
                                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                                    active
                                      ? "bg-white text-[#4A148C] font-bold shadow-sm shadow-purple-950/20"
                                      : "text-purple-200 hover:text-white hover:bg-white/10"
                                  }`}
                                >
                                  <span className="truncate text-left">{child.name}</span>
                                  {childBadge > 0 && (
                                    <span className="ml-1.5 px-1.5 py-0.2 text-[9px] font-bold rounded-full bg-rose-500 text-white">
                                      {childBadge}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  // Non-collapsible item or Collapsed Mode Item
                  const isActive = isRouteActive(item.route || "");

                  return (
                    <div
                      key={item.id}
                      className="relative"
                      onMouseEnter={() => collapsed && setHoveredCollapsedItem(item.id)}
                      onMouseLeave={() => collapsed && setHoveredCollapsedItem(null)}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (hasChildren && collapsed) {
                            // On collapsed mode, navigate to first child
                            onNavigate(item.children![0].route);
                          } else if (item.route) {
                            onNavigate(item.route);
                          }
                        }}
                        title={collapsed ? item.name : undefined}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-all duration-150 cursor-pointer group relative ${
                          isActive || (collapsed && parentActive)
                            ? "bg-white text-[#4A148C] font-bold shadow-sm shadow-purple-950/20"
                            : "text-purple-100/90 hover:text-white hover:bg-white/10"
                        } ${collapsed ? "justify-center px-0 py-2" : ""}`}
                      >
                        <span className={`text-[15px] shrink-0 transition-transform group-hover:scale-105 ${
                          isActive || (collapsed && parentActive) ? "opacity-100" : "opacity-90 group-hover:opacity-100"
                        }`}>
                          {item.icon}
                        </span>

                        {!collapsed && (
                          <>
                            <span className="truncate flex-1 text-left tracking-tight leading-tight">
                              {item.name}
                            </span>
                            {badge > 0 && (
                              <span className="ml-auto px-1.5 py-0.2 text-[9.5px] font-extrabold rounded-full bg-rose-500 text-white shadow-xs">
                                {badge}
                              </span>
                            )}
                          </>
                        )}
                      </button>

                      {/* Collapsed Mode Popover Menu */}
                      {collapsed && hoveredCollapsedItem === item.id && (
                        <div className="absolute left-full top-0 ml-2 py-2 px-1.5 bg-slate-900 border border-slate-700 text-white rounded-xl shadow-2xl min-w-[200px] z-50 animate-in fade-in zoom-in-95 duration-150">
                          <div className="px-2.5 py-1 text-[11px] font-bold text-purple-300 border-b border-slate-800 mb-1 flex items-center justify-between">
                            <span>{item.name}</span>
                            {badge > 0 && (
                              <span className="px-1.5 py-0.2 text-[9px] font-bold rounded-full bg-rose-500 text-white">
                                {badge}
                              </span>
                            )}
                          </div>
                          {hasChildren ? (
                            <div className="space-y-0.5">
                              {item.children!.map((child) => {
                                if (child.permission && !can(child.permission)) return null;
                                return (
                                  <button
                                    key={child.id}
                                    type="button"
                                    onClick={() => {
                                      onNavigate(child.route);
                                      setHoveredCollapsedItem(null);
                                    }}
                                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition-colors cursor-pointer ${
                                      isRouteActive(child.route)
                                        ? "bg-purple-600 text-white font-bold"
                                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                                    }`}
                                  >
                                    {child.name}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                if (item.route) onNavigate(item.route);
                                setHoveredCollapsedItem(null);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                            >
                              Open {item.name}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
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
