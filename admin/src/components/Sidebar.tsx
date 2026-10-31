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
      className={`admin-sidebar__aside-1a52a0b ${
        collapsed ? "admin-sidebar__aside-83d8ff3" : "admin-sidebar__aside-657d75b"
      }`}
    >
      {/* ── Brand Header ── */}
      <div className="admin-sidebar__layout-f536e01">
        {!collapsed ? (
          <div className="admin-sidebar__layout-bcebaa9">
            <div className="admin-sidebar__layout-6e07a1f">
              M
            </div>
            <div className="admin-sidebar__section-26f120e">
              <div className="admin-sidebar__section-833f393">
                MohallaShop
              </div>
              <div className="admin-sidebar__section-6c14eda">
                Admin Control Center
              </div>
            </div>
          </div>
        ) : (
          <div className="admin-sidebar__layout-d74f21f">
            M
          </div>
        )}

        {onToggleCollapsed && !collapsed && (
          <button
            onClick={onToggleCollapsed}
            className="admin-sidebar__action-e931a08"
            title="Collapse sidebar"
          >
            <svg className="admin-sidebar__icon-46e87db" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Collapsible Navigation Groups ── */}
      <div className="admin-sidebar__section-81a6df0 sidebar-scroll">
        {ADMIN_NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((it) => !it.permission || can(it.permission));
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.group} className="admin-sidebar__section-8a8572b">
              {!collapsed ? (
                <div className="admin-sidebar__layout-6cbf36b">
                  <span>{group.group}</span>
                </div>
              ) : (
                <div className="admin-sidebar__section-eede214" />
              )}

              <div className="admin-sidebar__section-4b5dfc4">
                {visibleItems.map((item) => {
                  const hasChildren = Boolean(item.children && item.children.length > 0);
                  const isExpanded = Boolean(expandedParents[item.id]);
                  const parentActive = isParentActive(item);
                  const badge = getBadge(item.badgeKey);

                  if (hasChildren && !collapsed) {
                    return (
                      <div key={item.id} className="admin-sidebar__section-4b5dfc4">
                        <button
                          type="button"
                          onClick={(e) => {
                            if (item.route) onNavigate(item.route);
                            toggleParent(item.id, e);
                          }}
                          className={`admin-sidebar__action-bc39003 ${
                            parentActive
                              ? "admin-sidebar__action-700a166"
                              : "admin-sidebar__action-d753448"
                          }`}
                        >
                          <span className="admin-sidebar__text-487ad7b">
                            {item.icon}
                          </span>
                          <span className="admin-sidebar__text-4e4dcd4">
                            {item.name}
                          </span>

                          {badge > 0 && (
                            <span className="admin-sidebar__badge-42019da">
                              {badge}
                            </span>
                          )}

                          <svg
                            className={`admin-sidebar__icon-0db6757 ${
                              isExpanded ? "admin-sidebar__icon-e05af45" : ""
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
                          <div className="admin-sidebar__section-a2a58ba">
                            {item.children.map((child) => {
                              if (child.permission && !can(child.permission)) return null;
                              const active = isRouteActive(child.route);
                              const childBadge = getBadge(child.badgeKey);

                              return (
                                <button
                                  key={child.id}
                                  type="button"
                                  onClick={() => onNavigate(child.route)}
                                  className={`admin-sidebar__action-49ea035 ${
                                    active
                                      ? "admin-sidebar__action-c20159c"
                                      : "admin-sidebar__action-14d2b29"
                                  }`}
                                >
                                  <span className="admin-sidebar__text-0c961d2">{child.name}</span>
                                  {childBadge > 0 && (
                                    <span className="admin-sidebar__badge-3563f4f">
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
                      className="admin-sidebar__section-e130987"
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
                        className={`admin-sidebar__action-bc39003 ${
                          isActive || (collapsed && parentActive)
                            ? "admin-sidebar__action-c20159c"
                            : "admin-sidebar__action-d753448"
                        } ${collapsed ? "admin-sidebar__action-30cbb02" : ""}`}
                      >
                        <span className={`admin-sidebar__text-2ef6ce6 ${
                          isActive || (collapsed && parentActive) ? "admin-sidebar__text-183198c" : "admin-sidebar__text-03dbf33"
                        }`}>
                          {item.icon}
                        </span>

                        {!collapsed && (
                          <>
                            <span className="admin-sidebar__text-4e4dcd4">
                              {item.name}
                            </span>
                            {badge > 0 && (
                              <span className="admin-sidebar__badge-c598d99">
                                {badge}
                              </span>
                            )}
                          </>
                        )}
                      </button>

                      {/* Collapsed Mode Popover Menu */}
                      {collapsed && hoveredCollapsedItem === item.id && (
                        <div className="admin-sidebar__panel-cc10373">
                          <div className="admin-sidebar__layout-c33d059">
                            <span>{item.name}</span>
                            {badge > 0 && (
                              <span className="admin-sidebar__badge-c1a92f2">
                                {badge}
                              </span>
                            )}
                          </div>
                          {hasChildren ? (
                            <div className="admin-sidebar__section-4b5dfc4">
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
                                    className={`admin-sidebar__action-799eae1 ${
                                      isRouteActive(child.route)
                                        ? "admin-sidebar__action-1cef685"
                                        : "admin-sidebar__action-cc50219"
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
                              className="admin-sidebar__action-bb4bf2c"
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
        <div className="admin-sidebar__section-6e41668">
          <button
            onClick={onToggleCollapsed}
            className="admin-sidebar__action-cf16aae"
            title="Expand sidebar"
          >
            <svg className="admin-sidebar__icon-46e87db" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </aside>
  );
};
