import React, { useState, useEffect } from "react";
import { useAdminAuth } from "./context/AdminAuthContext";
import { AdminLayout } from "./components/AdminLayout";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { SellersPage } from "./pages/SellersPage";
import { ProductsPage } from "./pages/ProductsPage";
import { CategoriesPage } from "./pages/CategoriesPage";
import { InventoryPage } from "./pages/InventoryPage";
import { OrdersPage } from "./pages/OrdersPage";
import { CustomersPage } from "./pages/CustomersPage";
import { OffersPage } from "./pages/OffersPage";
import { ReviewsPage } from "./pages/ReviewsPage";
import { PaymentsPage } from "./pages/PaymentsPage";
import { PayoutsPage } from "./pages/PayoutsPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { ReportsPage } from "./pages/ReportsPage";
import { SupportPage } from "./pages/SupportPage";
import { DeliveryPage } from "./pages/DeliveryPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { RolesPage } from "./pages/RolesPage";
import { AuditLogsPage } from "./pages/AuditLogsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SeoManagementPage } from "./pages/SeoManagementPage";
import { PermissionGate, PermissionDeniedScreen } from "./components/PermissionGate";

interface AdminModuleErrorBoundaryProps {
  children: React.ReactNode;
  route: string;
  onRetry: () => void;
}

interface AdminModuleErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class AdminModuleErrorBoundary extends React.Component<AdminModuleErrorBoundaryProps, AdminModuleErrorBoundaryState> {
  constructor(props: AdminModuleErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): AdminModuleErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(`[AdminPanel] Error in route "${this.props.route}":`, error, errorInfo);
  }

  componentDidUpdate(prevProps: AdminModuleErrorBoundaryProps) {
    if (prevProps.route !== this.props.route && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="admin-app__panel-613972b">
          <div className="admin-app__layout-7a97271">
            ⚠️
          </div>
          <h3 className="admin-app__heading-c7f4c76">
            Section Load Glitch
          </h3>
          <p className="admin-app__body-text-766b03e">
            {this.state.error?.message || "An unexpected error occurred while loading this section."}
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, error: null });
              this.props.onRetry();
            }}
            className="admin-app__action-c7ca34c"
          >
            Retry Section
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  const { user, loading } = useAdminAuth();

  const normalizeRoute = (p: string) => {
    let clean = p.replace(/^\/admin\/?/, "/");
    if (clean === "" || clean === "/") return "/dashboard";
    return clean;
  };

  // Route state
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    return normalizeRoute(window.location.pathname + window.location.search);
  });

  const [routeState, setRouteState] = useState<any>(null);
  const [isPageLoading, setIsPageLoading] = useState<boolean>(false);

  // Sync with browser history
  useEffect(() => {
    const handlePopState = () => {
      setIsPageLoading(true);
      setCurrentRoute(normalizeRoute(window.location.pathname + window.location.search));
      const t = setTimeout(() => setIsPageLoading(false), 240);
      return () => clearTimeout(t);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (route: string, state?: any) => {
    if (route !== currentRoute) {
      setIsPageLoading(true);
      setTimeout(() => setIsPageLoading(false), 260);
    }
    const isUnderAdmin = window.location.pathname.startsWith("/admin");
    const targetPath = isUnderAdmin
      ? "/admin" + (route.startsWith("/") ? route : "/" + route)
      : route;
    if (window.location.pathname + window.location.search !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setCurrentRoute(route);
    setRouteState(state || null);
  };

  // Loading screen
  if (loading) {
    return (
      <div className="admin-app__layout-d2b63f8">
        <div className="admin-app__layout-7dfe21b">
          M
        </div>
        <div className="admin-app__section-81a611c">MohallaShop Admin</div>
        <div className="admin-app__section-f574d9d">
          Loading Control Center...
        </div>
      </div>
    );
  }

  // Not signed in -> Show Login Page
  if (!user) {
    return <LoginPage onLoginSuccess={() => navigate("/dashboard")} />;
  }

  // Parse path and query parameters
  const [baseRoute, queryString] = currentRoute.split("?");
  const queryParams = new URLSearchParams(queryString || "");

  // Route page title mapping
  const routeTitles: Record<string, string> = {
    "/dashboard": "Operations Overview",
    "/sellers": "Seller Management",
    "/products": "Product Catalog Management",
    "/categories": "Global Category Taxonomy",
    "/inventory": "Central Inventory Monitor",
    "/orders": "Order Monitoring & Fulfillment",
    "/customers": "Customer Accounts & 360 Dossier",
    "/offers": "Promotions & Offers",
    "/reviews": "Reviews & Feedback Moderation",
    "/payments": "Payment Transactions Audit",
    "/payouts": "Merchant Payout Settlements",
    "/analytics": "Marketplace Analytics",
    "/reports": "Report & Export Center",
    "/support": "Support & Escalations",
    "/delivery": "Delivery & Logistics Operations",
    "/notifications": "Admin Alerts & Notifications",
    "/admins": "Internal Admin Users",
    "/roles": "Roles & Permission Matrix",
    "/audit": "System Audit Logs",
    "/settings": "Platform Configuration",
    "/seo": "Google Search Console & SEO",
  };

  const renderCurrentPage = () => {
    switch (baseRoute) {
      case "/dashboard":
        return (
          <PermissionGate permission="dashboard.view" fallback={<PermissionDeniedScreen requiredPermission="dashboard.view" />}>
            <DashboardPage onNavigate={navigate} initialTab={queryParams.get("tab") || undefined} />
          </PermissionGate>
        );
      case "/sellers":
        return (
          <PermissionGate permission="sellers.view" fallback={<PermissionDeniedScreen requiredPermission="sellers.view" />}>
            <SellersPage
              initialSellerId={routeState?.sellerId ? Number(routeState.sellerId) : (queryParams.get("id") ? Number(queryParams.get("id")) : undefined)}
              initialStatus={routeState?.status || queryParams.get("status") || undefined}
              initialTab={queryParams.get("tab") || undefined}
            />
          </PermissionGate>
        );
      case "/products":
        return (
          <PermissionGate permission="products.view" fallback={<PermissionDeniedScreen requiredPermission="products.view" />}>
            <ProductsPage
              initialStatus={queryParams.get("status") || undefined}
              initialTab={queryParams.get("tab") || undefined}
            />
          </PermissionGate>
        );
      case "/categories":
        return (
          <PermissionGate permission="categories.view" fallback={<PermissionDeniedScreen requiredPermission="categories.view" />}>
            <CategoriesPage
              initialAction={queryParams.get("action") || undefined}
              initialTab={queryParams.get("tab") || undefined}
            />
          </PermissionGate>
        );
      case "/inventory":
        return (
          <PermissionGate permission="inventory.view" fallback={<PermissionDeniedScreen requiredPermission="inventory.view" />}>
            <InventoryPage
              initialFilter={queryParams.get("filter") || undefined}
            />
          </PermissionGate>
        );
      case "/orders":
        return (
          <PermissionGate permission="orders.view" fallback={<PermissionDeniedScreen requiredPermission="orders.view" />}>
            <OrdersPage
              initialStatus={queryParams.get("status") || undefined}
              initialOrderId={routeState?.orderId ? Number(routeState.orderId) : (queryParams.get("id") ? Number(queryParams.get("id")) : undefined)}
              initialView={queryParams.get("view") || undefined}
              initialTab={queryParams.get("tab") || undefined}
            />
          </PermissionGate>
        );
      case "/customers":
        return (
          <PermissionGate permission="customers.view" fallback={<PermissionDeniedScreen requiredPermission="customers.view" />}>
            <CustomersPage
              initialCustomerId={routeState?.customerId ? Number(routeState.customerId) : (queryParams.get("id") ? Number(queryParams.get("id")) : undefined)}
              initialStatus={routeState?.status || queryParams.get("status") || undefined}
              initialView={queryParams.get("view") === "360" ? "360" : undefined}
              initialTab={queryParams.get("tab") || undefined}
            />
          </PermissionGate>
        );
      case "/offers":
        return (
          <PermissionGate permission="offers.view" fallback={<PermissionDeniedScreen requiredPermission="offers.view" />}>
            <OffersPage
              initialType={queryParams.get("type") || undefined}
              initialStatus={queryParams.get("status") || undefined}
              initialAction={queryParams.get("action") || undefined}
            />
          </PermissionGate>
        );
      case "/reviews":
        return (
          <PermissionGate permission="reviews.view" fallback={<PermissionDeniedScreen requiredPermission="reviews.view" />}>
            <ReviewsPage
              initialStatus={queryParams.get("status") || undefined}
              initialType={queryParams.get("type") || undefined}
            />
          </PermissionGate>
        );
      case "/payments":
        return (
          <PermissionGate permission="payments.view" fallback={<PermissionDeniedScreen requiredPermission="payments.view" />}>
            <PaymentsPage
              initialStatus={queryParams.get("status") || undefined}
              initialTab={queryParams.get("tab") || undefined}
            />
          </PermissionGate>
        );
      case "/payouts":
        return (
          <PermissionGate permission="payouts.view" fallback={<PermissionDeniedScreen requiredPermission="payouts.view" />}>
            <PayoutsPage
              initialStatus={queryParams.get("status") || undefined}
              initialTab={queryParams.get("tab") || undefined}
            />
          </PermissionGate>
        );
      case "/analytics":
        return (
          <PermissionGate permission="reports.view" fallback={<PermissionDeniedScreen requiredPermission="reports.view" />}>
            <AnalyticsPage
              initialTab={queryParams.get("tab") || undefined}
              initialRange={queryParams.get("range") || undefined}
            />
          </PermissionGate>
        );
      case "/reports":
        return (
          <PermissionGate permission="reports.export" fallback={<PermissionDeniedScreen requiredPermission="reports.export" />}>
            <ReportsPage
              initialType={queryParams.get("type") || undefined}
              initialTab={queryParams.get("tab") || undefined}
            />
          </PermissionGate>
        );
      case "/support":
        return (
          <PermissionGate permission="support.view" fallback={<PermissionDeniedScreen requiredPermission="support.view" />}>
            <SupportPage
              initialStatus={queryParams.get("status") || undefined}
              initialTab={queryParams.get("tab") || undefined}
              initialFilter={queryParams.get("filter") || undefined}
            />
          </PermissionGate>
        );
      case "/delivery":
        return (
          <PermissionGate permission="orders.view" fallback={<PermissionDeniedScreen requiredPermission="orders.view" />}>
            <DeliveryPage
              initialTab={queryParams.get("tab") || undefined}
              initialStatus={queryParams.get("status") || undefined}
            />
          </PermissionGate>
        );
      case "/notifications":
        return (
          <PermissionGate permission="notifications.view" fallback={<PermissionDeniedScreen requiredPermission="notifications.view" />}>
            <NotificationsPage onNavigate={navigate} initialTab={queryParams.get("tab") || undefined} />
          </PermissionGate>
        );
      case "/admins":
        return (
          <PermissionGate permission="admins.view" fallback={<PermissionDeniedScreen requiredPermission="admins.view" />}>
            <AdminUsersPage
              initialAction={queryParams.get("action") || undefined}
              initialTab={queryParams.get("tab") || undefined}
            />
          </PermissionGate>
        );
      case "/roles":
        return (
          <PermissionGate permission="roles.view" fallback={<PermissionDeniedScreen requiredPermission="roles.view" />}>
            <RolesPage
              initialTab={queryParams.get("tab") || undefined}
              initialAction={queryParams.get("action") || undefined}
            />
          </PermissionGate>
        );
      case "/audit":
        return (
          <PermissionGate permission="audit.view" fallback={<PermissionDeniedScreen requiredPermission="audit.view" />}>
            <AuditLogsPage
              initialTab={queryParams.get("tab") || undefined}
              initialAction={queryParams.get("action") || undefined}
            />
          </PermissionGate>
        );
      case "/settings":
        return (
          <PermissionGate permission="settings.view" fallback={<PermissionDeniedScreen requiredPermission="settings.view" />}>
            <SettingsPage
              initialTab={queryParams.get("tab") || queryParams.get("section") || undefined}
            />
          </PermissionGate>
        );
      case "/seo":
        return (
          <PermissionGate permission="settings.view" fallback={<PermissionDeniedScreen requiredPermission="settings.view" />}>
            <SeoManagementPage />
          </PermissionGate>
        );
      default:
        return (
          <PermissionGate permission="dashboard.view">
            <DashboardPage onNavigate={navigate} />
          </PermissionGate>
        );
    }
  };

  return (
    <AdminLayout
      currentRoute={currentRoute}
      onNavigate={navigate}
      pageTitle={routeTitles[baseRoute] || "Control Center"}
      isPageLoading={isPageLoading}
    >
      <AdminModuleErrorBoundary route={currentRoute} onRetry={() => navigate(currentRoute)}>
        {renderCurrentPage()}
      </AdminModuleErrorBoundary>
    </AdminLayout>
  );
};
