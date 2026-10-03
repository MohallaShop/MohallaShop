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
    group: "OVERVIEW & CORE",
    items: [
      {
        id: "dashboard_group",
        name: "Dashboard",
        icon: "📊",
        route: "/dashboard",
        permission: "dashboard.view",
        children: [
          { id: "dash_overview", name: "Business Overview", route: "/dashboard" },
          { id: "dash_kpi", name: "KPI Summary", route: "/dashboard?tab=kpi" },
          { id: "dash_revenue", name: "Revenue and Orders", route: "/dashboard?tab=revenue" },
          { id: "dash_metrics", name: "Customer & Seller Metrics", route: "/dashboard?tab=metrics" },
          { id: "dash_inventory", name: "Inventory Alerts", route: "/dashboard?tab=inventory" },
          { id: "dash_operations", name: "Operations Summary", route: "/dashboard?tab=operations" },
          { id: "dash_activity", name: "Recent Activity", route: "/dashboard?tab=activity" },
          { id: "dash_actions", name: "Action Center", route: "/dashboard?tab=actions" },
        ],
      },
      {
        id: "customers_group",
        name: "Customers (360)",
        icon: "👥",
        route: "/customers",
        permission: "customers.view",
        children: [
          { id: "cust_overview", name: "Overview", route: "/customers?tab=overview" },
          { id: "cust_all", name: "All Customers", route: "/customers" },
          { id: "cust_active", name: "Active Customers", route: "/customers?status=active" },
          { id: "cust_blocked", name: "Blocked / Suspended", route: "/customers?status=suspended" },
          { id: "cust_new", name: "New Registrations", route: "/customers?filter=new" },
          { id: "cust_360", name: "Customer 360", route: "/customers?view=360" },
          { id: "cust_orders", name: "Customer Orders", route: "/customers?tab=orders" },
          { id: "cust_payments", name: "Customer Payments", route: "/customers?tab=payments" },
          { id: "cust_addresses", name: "Addresses", route: "/customers?tab=addresses" },
          { id: "cust_support", name: "Support & Disputes", route: "/customers?tab=support" },
          { id: "cust_privacy", name: "Privacy Requests", route: "/customers?tab=privacy" },
        ],
      },
      {
        id: "sellers_group",
        name: "Sellers & Shops",
        icon: "🏪",
        route: "/sellers",
        permission: "sellers.view",
        badgeKey: "sellers",
        children: [
          { id: "seller_overview", name: "Overview", route: "/sellers?tab=overview" },
          { id: "seller_all", name: "All Sellers", route: "/sellers" },
          { id: "seller_pending_kyc", name: "Pending KYC", route: "/sellers?status=pending_kyc" },
          { id: "seller_pending_app", name: "Pending Approvals", route: "/sellers?status=pending" },
          { id: "seller_approved", name: "Approved Sellers", route: "/sellers?status=approved" },
          { id: "seller_rejected", name: "Rejected Applications", route: "/sellers?status=rejected" },
          { id: "seller_suspended", name: "Suspended Sellers", route: "/sellers?status=suspended" },
          { id: "seller_shops", name: "Shop Management", route: "/sellers?tab=shops" },
          { id: "seller_products", name: "Seller Products", route: "/sellers?tab=products" },
          { id: "seller_orders", name: "Seller Orders", route: "/sellers?tab=orders" },
          { id: "seller_commissions", name: "Commissions", route: "/sellers?tab=commissions" },
          { id: "seller_payouts", name: "Payouts", route: "/payouts" },
          { id: "seller_performance", name: "Seller Performance", route: "/sellers?tab=performance" },
          { id: "seller_verification_history", name: "Verification History", route: "/sellers?tab=verification-history" },
        ],
      },
      {
        id: "orders_group",
        name: "Orders & Live Timeline",
        icon: "🛍️",
        route: "/orders",
        permission: "orders.view",
        children: [
          { id: "ord_all", name: "All Orders", route: "/orders" },
          { id: "ord_new", name: "New", route: "/orders?status=placed" },
          { id: "ord_processing", name: "Processing", route: "/orders?status=preparing" },
          { id: "ord_accepted", name: "Accepted", route: "/orders?status=accepted" },
          { id: "ord_packed", name: "Packed", route: "/orders?status=packed" },
          { id: "ord_out", name: "Out for Delivery", route: "/orders?status=out_for_delivery" },
          { id: "ord_delivered", name: "Delivered", route: "/orders?status=delivered" },
          { id: "ord_cancelled", name: "Cancelled", route: "/orders?status=cancelled" },
          { id: "ord_returns", name: "Returns", route: "/orders?status=returned" },
          { id: "ord_details", name: "Order Details", route: "/orders?view=details" },
          { id: "ord_timeline", name: "Timeline", route: "/orders?view=timeline" },
        ],
      },
    ],
  },
  {
    group: "CATALOG & INVENTORY",
    items: [
      {
        id: "products_group",
        name: "Products",
        icon: "📦",
        route: "/products",
        permission: "products.view",
        children: [
          { id: "prod_all", name: "All Products", route: "/products" },
          { id: "prod_pending", name: "Pending Review", route: "/products?status=pending" },
          { id: "prod_approved", name: "Approved", route: "/products?status=approved" },
          { id: "prod_rejected", name: "Rejected", route: "/products?status=rejected" },
          { id: "prod_archived", name: "Archived", route: "/products?status=archived" },
          { id: "prod_details", name: "Product Details", route: "/products?tab=details" },
          { id: "prod_bulk", name: "Bulk Operations", route: "/products?tab=bulk" },
        ],
      },
      {
        id: "categories_group",
        name: "Categories",
        icon: "📑",
        route: "/categories",
        permission: "categories.view",
        children: [
          { id: "cat_all", name: "All Categories", route: "/categories" },
          { id: "cat_create", name: "Create Category", route: "/categories?action=create" },
          { id: "cat_edit", name: "Edit Categories", route: "/categories?action=edit" },
          { id: "cat_order", name: "Category Ordering", route: "/categories?tab=ordering" },
          { id: "cat_visibility", name: "Visibility", route: "/categories?tab=visibility" },
        ],
      },
      {
        id: "inventory_group",
        name: "Inventory",
        icon: "🗄️",
        route: "/inventory",
        permission: "inventory.view",
        children: [
          { id: "inv_overview", name: "Overview", route: "/inventory" },
          { id: "inv_low", name: "Low Stock", route: "/inventory?filter=low_stock" },
          { id: "inv_out", name: "Out of Stock", route: "/inventory?filter=out_of_stock" },
          { id: "inv_adjustments", name: "Stock Adjustments", route: "/inventory?tab=adjustments" },
          { id: "inv_history", name: "Inventory History", route: "/inventory?tab=history" },
        ],
      },
    ],
  },
  {
    group: "FULFILLMENT & LOGISTICS",
    items: [
      {
        id: "delivery_group",
        name: "Delivery & Fleet",
        icon: "🛵",
        route: "/delivery",
        permission: "orders.view",
        children: [
          { id: "del_overview", name: "Delivery Overview", route: "/delivery" },
          { id: "del_active", name: "Active Deliveries", route: "/delivery?status=active" },
          { id: "del_failed", name: "Failed Deliveries", route: "/delivery?status=failed" },
          { id: "del_fleet", name: "Delivery Personnel/Fleet", route: "/delivery?tab=partners" },
          { id: "del_areas", name: "Service Areas", route: "/delivery?tab=zones" },
          { id: "del_fees", name: "Delivery Fees", route: "/delivery?tab=fees" },
          { id: "del_settings", name: "Delivery Settings", route: "/delivery?tab=settings" },
        ],
      },
    ],
  },
  {
    group: "FINANCE & COMMERCE",
    items: [
      {
        id: "payments_group",
        name: "Payments & Refunds",
        icon: "💳",
        route: "/payments",
        permission: "payments.view",
        children: [
          { id: "pay_all", name: "All Transactions", route: "/payments" },
          { id: "pay_success", name: "Successful", route: "/payments?status=successful" },
          { id: "pay_pending", name: "Pending", route: "/payments?status=pending" },
          { id: "pay_failed", name: "Failed", route: "/payments?status=failed" },
          { id: "pay_details", name: "Transaction Details", route: "/payments?view=details" },
          { id: "pay_requests", name: "Refund Requests", route: "/payments?tab=refunds&status=pending" },
          { id: "pay_ref_pending", name: "Pending Refunds", route: "/payments?tab=refunds&status=pending" },
          { id: "pay_ref_processed", name: "Processed Refunds", route: "/payments?tab=refunds&status=processed" },
          { id: "pay_history", name: "Refund History", route: "/payments?tab=refunds" },
        ],
      },
      {
        id: "payouts_group",
        name: "Merchant Payouts",
        icon: "🏦",
        route: "/payouts",
        permission: "payouts.view",
        children: [
          { id: "payout_overview", name: "Payout Overview", route: "/payouts" },
          { id: "payout_pending", name: "Pending Requests", route: "/payouts?status=pending" },
          { id: "payout_approved", name: "Approved", route: "/payouts?status=approved" },
          { id: "payout_completed", name: "Completed", route: "/payouts?status=completed" },
          { id: "payout_failed", name: "Failed", route: "/payouts?status=failed" },
          { id: "payout_history", name: "Payout History", route: "/payouts?tab=history" },
          { id: "payout_commissions", name: "Commission Ledger", route: "/payouts?tab=commissions" },
          { id: "payout_settlements", name: "Settlements", route: "/payouts?tab=settlements" },
          { id: "payout_reconciliation", name: "Reconciliation", route: "/payouts?tab=reconciliation" },
        ],
      },
      {
        id: "offers_group",
        name: "Offers & Coupons",
        icon: "🏷️",
        route: "/offers",
        permission: "offers.view",
        children: [
          { id: "off_active", name: "Active Offers", route: "/offers?status=active" },
          { id: "off_create", name: "Create Offer", route: "/offers?action=create" },
          { id: "off_scheduled", name: "Scheduled", route: "/offers?status=scheduled" },
          { id: "off_expired", name: "Expired", route: "/offers?status=expired" },
          { id: "off_coupons", name: "All Coupons", route: "/offers?type=coupon" },
          { id: "off_create_coupon", name: "Create Coupon", route: "/offers?type=coupon&action=create" },
          { id: "off_rules", name: "Coupon Rules", route: "/offers?tab=rules" },
          { id: "off_usage", name: "Usage History", route: "/offers?tab=usage" },
        ],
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
        children: [
          { id: "notif_compose", name: "Compose Broadcast", route: "/notifications?action=compose" },
          { id: "notif_audience", name: "Audience Selection", route: "/notifications?tab=audience" },
          { id: "notif_history", name: "Notification History", route: "/notifications?tab=history" },
          { id: "notif_status", name: "Delivery Status", route: "/notifications?tab=status" },
          { id: "notif_system", name: "System Alerts", route: "/notifications?tab=alerts" },
        ],
      },
      {
        id: "reviews_group",
        name: "Reviews Moderation",
        icon: "⭐",
        route: "/reviews",
        permission: "reviews.view",
        children: [
          { id: "rev_product", name: "Product Reviews", route: "/reviews?type=product" },
          { id: "rev_shop", name: "Shop Reviews", route: "/reviews?type=shop" },
          { id: "rev_reported", name: "Reported Content", route: "/reviews?status=flagged" },
          { id: "rev_queue", name: "Moderation Queue", route: "/reviews?status=pending" },
          { id: "rev_history", name: "Moderation History", route: "/reviews?tab=history" },
        ],
      },
      {
        id: "support_group",
        name: "Support Tickets",
        icon: "🎧",
        route: "/support",
        permission: "support.view",
        badgeKey: "support",
        children: [
          { id: "sup_inbox", name: "Support Inbox", route: "/support" },
          { id: "sup_open", name: "Open", route: "/support?status=open" },
          { id: "sup_assigned", name: "Assigned", route: "/support?filter=assigned" },
          { id: "sup_escalated", name: "Escalated", route: "/support?status=escalated" },
          { id: "sup_disputes", name: "Disputes", route: "/support?tab=disputes" },
          { id: "sup_returns", name: "Returns", route: "/support?tab=returns" },
          { id: "sup_history", name: "Resolution History", route: "/support?tab=history" },
        ],
      },
    ],
  },
  {
    group: "INSIGHTS & REPORTS",
    items: [
      {
        id: "analytics_group",
        name: "Analytics",
        icon: "📈",
        route: "/analytics",
        permission: "reports.view",
        children: [
          { id: "an_overview", name: "Business Overview", route: "/analytics" },
          { id: "an_sales", name: "Sales", route: "/analytics?tab=sales" },
          { id: "an_orders", name: "Orders", route: "/analytics?tab=orders" },
          { id: "an_customers", name: "Customers", route: "/analytics?tab=customers" },
          { id: "an_sellers", name: "Sellers", route: "/analytics?tab=sellers" },
          { id: "an_products", name: "Products", route: "/analytics?tab=products" },
          { id: "an_finance", name: "Finance", route: "/analytics?tab=finance" },
          { id: "an_operations", name: "Operations", route: "/analytics?tab=operations" },
        ],
      },
      {
        id: "reports_group",
        name: "Reports Export",
        icon: "📋",
        route: "/reports",
        permission: "reports.export",
        children: [
          { id: "rep_revenue", name: "Revenue Reports", route: "/reports?type=sales" },
          { id: "rep_orders", name: "Orders", route: "/reports?type=orders" },
          { id: "rep_customers", name: "Customers", route: "/reports?type=customers" },
          { id: "rep_sellers", name: "Sellers", route: "/reports?type=sellers" },
          { id: "rep_products", name: "Products", route: "/reports?type=products" },
          { id: "rep_finance", name: "Financial Reports", route: "/reports?type=finance" },
          { id: "rep_history", name: "Export History", route: "/reports?tab=history" },
        ],
      },
    ],
  },
  {
    group: "ADMINISTRATION & GOVERNANCE",
    items: [
      {
        id: "admins_group",
        name: "Admin Accounts",
        icon: "🛡️",
        route: "/admins",
        permission: "admins.view",
        children: [
          { id: "adm_directory", name: "Admin Directory", route: "/admins" },
          { id: "adm_create", name: "Create/Edit Admin", route: "/admins?action=create" },
          { id: "adm_review", name: "Access Review", route: "/admins?tab=review" },
          { id: "adm_activity", name: "Admin Activity", route: "/admins?tab=activity" },
        ],
      },
      {
        id: "roles_group",
        name: "Roles & RBAC",
        icon: "🔑",
        route: "/roles",
        permission: "roles.view",
        children: [
          { id: "rol_roles", name: "Roles", route: "/roles" },
          { id: "rol_permissions", name: "Permissions", route: "/roles?tab=permissions" },
          { id: "rol_assignments", name: "Role Assignments", route: "/roles?tab=assignments" },
          { id: "rol_policies", name: "Access Policies", route: "/roles?tab=policies" },
        ],
      },
      {
        id: "audit_group",
        name: "System Audit Logs",
        icon: "📜",
        route: "/audit",
        permission: "audit.view",
        children: [
          { id: "aud_activity", name: "Admin Activity", route: "/audit?tab=activity" },
          { id: "aud_sensitive", name: "Sensitive Actions", route: "/audit?tab=sensitive" },
          { id: "aud_accounts", name: "Account Changes", route: "/audit?tab=accounts" },
          { id: "aud_financial", name: "Financial Changes", route: "/audit?tab=financial" },
          { id: "aud_security", name: "Security Events", route: "/audit?tab=security" },
        ],
      },
      {
        id: "settings_group",
        name: "Settings",
        icon: "⚙️",
        route: "/settings",
        permission: "settings.view",
        children: [
          { id: "set_general", name: "General Settings", route: "/settings?tab=general" },
          { id: "set_business", name: "Business Rules", route: "/settings?tab=business-rules" },
          { id: "set_payments", name: "Payment Settings", route: "/settings?tab=payments" },
          { id: "set_delivery", name: "Delivery Settings", route: "/settings?tab=delivery" },
          { id: "set_notifications", name: "Notification Settings", route: "/settings?tab=notifications" },
          { id: "set_flags", name: "Feature Flags", route: "/settings?tab=feature-flags" },
          { id: "set_integrations", name: "Integrations", route: "/settings?tab=integrations" },
          { id: "set_health", name: "System Health", route: "/settings?tab=health" },
          { id: "set_integrity", name: "Data Integrity", route: "/settings?tab=integrity" },
          { id: "set_backup", name: "Backup Status", route: "/settings?tab=backup" },
          { id: "set_maintenance", name: "App Version/Maintenance", route: "/settings?tab=maintenance" },
        ],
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
  const [expandedParents, setExpandedParents] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("admin_sidebar_expanded");
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      sellers_group: true,
      customers_group: true,
      orders_group: true,
    };
  });

  const [hoveredCollapsedItem, setHoveredCollapsedItem] = useState<string | null>(null);

  // Auto-expand parent module containing the currentRoute
  useEffect(() => {
    const currentBase = currentRoute.split("?")[0];
    for (const group of ADMIN_NAV_GROUPS) {
      for (const parent of group.items) {
        if (parent.children) {
          const match = parent.children.some(
            (c) => c.route === currentRoute || c.route.split("?")[0] === currentBase
          );
          if (match) {
            setExpandedParents((prev) => {
              if (prev[parent.id]) return prev;
              const next = { ...prev, [parent.id]: true };
              try {
                localStorage.setItem("admin_sidebar_expanded", JSON.stringify(next));
              } catch {}
              return next;
            });
            return;
          }
        }
      }
    }
  }, [currentRoute]);

  const toggleParent = (parentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedParents((prev) => {
      const next = { ...prev, [parentId]: !prev[parentId] };
      try {
        localStorage.setItem("admin_sidebar_expanded", JSON.stringify(next));
      } catch {}
      return next;
    });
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
                              {item.children!.map((child) => (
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
                              ))}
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
