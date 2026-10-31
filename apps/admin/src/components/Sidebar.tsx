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
      className={`admin-display-none-99d72 admin-md-flex-7651a admin-flex-col-8ddde admin-background-gradient-to-b-24a9e admin-from-4a148c-a5d15 admin-via-351070-b06e6 admin-to-240a50-b564f admin-text-color-white-72a4c admin-border-r-5ceb6 admin-border-purple-900-40-b0fd5 admin-box-shadow-xl-a7398 admin-transition-all-0fe7d admin-duration-200-625a4 admin-select-none-7f691 admin-z-30-0f2ff ${
        collapsed ? "admin-width-76px-a65d6" : "admin-width-280px-5e82f"
      }`}
    >
      {/* ── Brand Header ── */}
      <div className="admin-height-16-acaee admin-padding-inline-4-f0fae admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-border-b-65fdb admin-border-white-10-fa00a admin-shrink-0-012fb">
        {!collapsed ? (
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-3-1004c admin-overflow-hidden-2cd02">
            <div className="admin-width-10-d854e admin-height-10-426b8 admin-border-radius-xl-a217b admin-background-white-5e10c admin-font-size-4a148c-5b724 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-black-7fbb8 admin-font-size-lg-42536 admin-shrink-0-012fb admin-box-shadow-md-febc3 admin-box-shadow-purple-950-30-a6445">
              M
            </div>
            <div className="admin-truncate-f283e">
              <div className="admin-font-size-15px-cff55 admin-font-extrabold-0ce2a admin-text-color-white-72a4c admin-tracking-tight-1d7f2 admin-leading-tight-e9fad">
                MohallaShop
              </div>
              <div className="admin-font-size-10px-1dc57 admin-text-color-purple-200-345a3 admin-font-semibold-e83a7 admin-tracking-widest-08cc9 admin-uppercase-117ec">
                Admin Control Center
              </div>
            </div>
          </div>
        ) : (
          <div className="admin-margin-inline-auto-0e12d admin-width-10-d854e admin-height-10-426b8 admin-border-radius-xl-a217b admin-background-white-5e10c admin-font-size-4a148c-5b724 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-black-7fbb8 admin-font-size-lg-42536 admin-box-shadow-md-febc3 admin-box-shadow-purple-950-30-a6445">
            M
          </div>
        )}

        {onToggleCollapsed && !collapsed && (
          <button
            onClick={onToggleCollapsed}
            className="admin-text-color-purple-200-345a3 admin-hover-text-white-b5a12 admin-padding-1-5-cd009 admin-border-radius-lg-5f22e admin-hover-bg-white-10-b1dae admin-transition-colors-ceb69 admin-cursor-pointer-34516"
            title="Collapse sidebar"
          >
            <svg className="admin-width-4-dc797 admin-height-4-11e59" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Collapsible Navigation Groups ── */}
      <div className="admin-flex-1-36e57 admin-overflow-y-auto-92bf8 admin-padding-block-2-03b4d admin-padding-inline-2-5-0b914 admin-vertical-space-3-6ed54 sidebar-scroll">
        {ADMIN_NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((it) => !it.permission || can(it.permission));
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.group} className="admin-vertical-space-1-da7c3">
              {!collapsed ? (
                <div className="admin-padding-inline-2-d5eab admin-padding-top-1-5-6874b admin-padding-bottom-0-5-f5fe4 admin-font-size-9-5px-0a1f8 admin-font-bold-69450 admin-text-color-purple-200-70-3e79d admin-tracking-widest-08cc9 admin-uppercase-117ec admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                  <span>{group.group}</span>
                </div>
              ) : (
                <div className="admin-width-8-2bbcf admin-height-px-aea61 admin-background-white-10-793ae admin-margin-inline-auto-0e12d admin-margin-block-1-5-d1658" />
              )}

              <div className="admin-vertical-space-0-5-e2eed">
                {visibleItems.map((item) => {
                  const hasChildren = Boolean(item.children && item.children.length > 0);
                  const isExpanded = Boolean(expandedParents[item.id]);
                  const parentActive = isParentActive(item);
                  const badge = getBadge(item.badgeKey);

                  if (hasChildren && !collapsed) {
                    return (
                      <div key={item.id} className="admin-vertical-space-0-5-e2eed">
                        <button
                          type="button"
                          onClick={(e) => {
                            if (item.route) onNavigate(item.route);
                            toggleParent(item.id, e);
                          }}
                          className={`admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-padding-inline-2-5-0b914 admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-font-size-12px-69cdf admin-font-medium-2689f admin-transition-all-0fe7d admin-duration-150-233c0 admin-cursor-pointer-34516 admin-group-64292 admin-relative-d8997 ${
                            parentActive
                              ? "admin-background-white-15-990f0 admin-text-color-white-72a4c admin-font-semibold-e83a7"
                              : "admin-text-color-purple-100-90-0336d admin-hover-text-white-b5a12 admin-hover-bg-white-10-b1dae"
                          }`}
                        >
                          <span className="admin-font-size-15px-cff55 admin-shrink-0-012fb admin-opacity-90-4f587 admin-group-hover-opacity-100-181f3">
                            {item.icon}
                          </span>
                          <span className="admin-truncate-f283e admin-flex-1-36e57 admin-text-color-left-2eba0 admin-tracking-tight-1d7f2 admin-leading-tight-e9fad">
                            {item.name}
                          </span>

                          {badge > 0 && (
                            <span className="admin-padding-inline-1-5-45d82 admin-font-size-9-5px-0a1f8 admin-font-extrabold-0ce2a admin-border-radius-full-ac204 admin-background-rose-500-45a73 admin-text-color-white-72a4c admin-box-shadow-xs-cef5b">
                              {badge}
                            </span>
                          )}

                          <svg
                            className={`admin-width-3-5-bf600 admin-height-3-5-7fc7f admin-text-color-purple-300-af79f admin-transition-transform-eadef admin-duration-200-625a4 admin-shrink-0-012fb ${
                              isExpanded ? "admin-transform-dd8ce admin-rotate-180-33509" : ""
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
                          <div className="admin-margin-left-3-fd9bb admin-padding-left-3-5-f76b9 admin-border-l-d4f78 admin-border-white-15-6b9a4 admin-vertical-space-0-5-e2eed admin-padding-top-0-5-087ea admin-padding-bottom-1-569eb">
                            {item.children.map((child) => {
                              if (child.permission && !can(child.permission)) return null;
                              const active = isRouteActive(child.route);
                              const childBadge = getBadge(child.badgeKey);

                              return (
                                <button
                                  key={child.id}
                                  type="button"
                                  onClick={() => onNavigate(child.route)}
                                  className={`admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-inline-2-d5eab admin-padding-block-1-5-ec009 admin-border-radius-md-421ac admin-font-size-11px-d058c admin-font-medium-2689f admin-transition-all-0fe7d admin-cursor-pointer-34516 ${
                                    active
                                      ? "admin-background-white-5e10c admin-font-size-4a148c-5b724 admin-font-bold-69450 admin-box-shadow-sm-438b2 admin-box-shadow-purple-950-20-20d96"
                                      : "admin-text-color-purple-200-345a3 admin-hover-text-white-b5a12 admin-hover-bg-white-10-b1dae"
                                  }`}
                                >
                                  <span className="admin-truncate-f283e admin-text-color-left-2eba0">{child.name}</span>
                                  {childBadge > 0 && (
                                    <span className="admin-margin-left-1-5-61b99 admin-padding-inline-1-5-45d82 admin-font-size-9px-e0988 admin-font-bold-69450 admin-border-radius-full-ac204 admin-background-rose-500-45a73 admin-text-color-white-72a4c">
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
                      className="admin-relative-d8997"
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
                        className={`admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-padding-inline-2-5-0b914 admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-font-size-12px-69cdf admin-font-medium-2689f admin-transition-all-0fe7d admin-duration-150-233c0 admin-cursor-pointer-34516 admin-group-64292 admin-relative-d8997 ${
                          isActive || (collapsed && parentActive)
                            ? "admin-background-white-5e10c admin-font-size-4a148c-5b724 admin-font-bold-69450 admin-box-shadow-sm-438b2 admin-box-shadow-purple-950-20-20d96"
                            : "admin-text-color-purple-100-90-0336d admin-hover-text-white-b5a12 admin-hover-bg-white-10-b1dae"
                        } ${collapsed ? "admin-justify-content-center-86843 admin-padding-inline-0-5a270 admin-padding-block-2-03b4d" : ""}`}
                      >
                        <span className={`admin-font-size-15px-cff55 admin-shrink-0-012fb admin-transition-transform-eadef admin-group-hover-scale-105-1a919 ${
                          isActive || (collapsed && parentActive) ? "admin-opacity-100-3972e" : "admin-opacity-90-4f587 admin-group-hover-opacity-100-181f3"
                        }`}>
                          {item.icon}
                        </span>

                        {!collapsed && (
                          <>
                            <span className="admin-truncate-f283e admin-flex-1-36e57 admin-text-color-left-2eba0 admin-tracking-tight-1d7f2 admin-leading-tight-e9fad">
                              {item.name}
                            </span>
                            {badge > 0 && (
                              <span className="admin-margin-left-auto-fb56d admin-padding-inline-1-5-45d82 admin-font-size-9-5px-0a1f8 admin-font-extrabold-0ce2a admin-border-radius-full-ac204 admin-background-rose-500-45a73 admin-text-color-white-72a4c admin-box-shadow-xs-cef5b">
                                {badge}
                              </span>
                            )}
                          </>
                        )}
                      </button>

                      {/* Collapsed Mode Popover Menu */}
                      {collapsed && hoveredCollapsedItem === item.id && (
                        <div className="admin-absolute-da4db admin-left-full-2e560 admin-top-0-21674 admin-margin-left-2-c68af admin-padding-block-2-03b4d admin-padding-inline-1-5-45d82 admin-background-slate-900-15821 admin-border-ca6bc admin-border-slate-700-bdf29 admin-text-color-white-72a4c admin-border-radius-xl-a217b admin-box-shadow-2xl-14e46 admin-min-width-200px-c6140 admin-z-50-181b2 animate-in fade-in zoom-in-95 admin-duration-150-233c0">
                          <div className="admin-padding-inline-2-5-0b914 admin-padding-block-1-660d2 admin-font-size-11px-d058c admin-font-bold-69450 admin-text-color-purple-300-af79f admin-border-b-65fdb admin-border-slate-800-b9aec admin-margin-bottom-1-65281 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22">
                            <span>{item.name}</span>
                            {badge > 0 && (
                              <span className="admin-padding-inline-1-5-45d82 admin-font-size-9px-e0988 admin-font-bold-69450 admin-border-radius-full-ac204 admin-background-rose-500-45a73 admin-text-color-white-72a4c">
                                {badge}
                              </span>
                            )}
                          </div>
                          {hasChildren ? (
                            <div className="admin-vertical-space-0-5-e2eed">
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
                                    className={`admin-width-full-6da6a admin-text-color-left-2eba0 admin-padding-inline-2-5-0b914 admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-font-size-11px-d058c admin-transition-colors-ceb69 admin-cursor-pointer-34516 ${
                                      isRouteActive(child.route)
                                        ? "admin-background-purple-600-d4dab admin-text-color-white-72a4c admin-font-bold-69450"
                                        : "admin-text-color-slate-300-02d45 admin-hover-text-white-b5a12 admin-hover-bg-slate-800-47419"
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
                              className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-padding-inline-2-5-0b914 admin-padding-block-1-5-ec009 admin-border-radius-lg-5f22e admin-font-size-11px-d058c admin-text-color-slate-300-02d45 admin-hover-text-white-b5a12 admin-hover-bg-slate-800-47419 admin-cursor-pointer-34516"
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
        <div className="admin-padding-3-eb6e8 admin-border-t-b950d admin-border-white-10-fa00a admin-text-color-center-ca6bf">
          <button
            onClick={onToggleCollapsed}
            className="admin-width-9-ae218 admin-height-9-e7a76 admin-margin-inline-auto-0e12d admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-border-radius-xl-a217b admin-background-white-10-793ae admin-text-color-purple-200-345a3 admin-hover-text-white-b5a12 admin-hover-bg-white-20-05ead admin-transition-colors-ceb69 admin-cursor-pointer-34516"
            title="Expand sidebar"
          >
            <svg className="admin-width-4-dc797 admin-height-4-11e59" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </aside>
  );
};
