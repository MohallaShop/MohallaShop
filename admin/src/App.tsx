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
import { NotificationsPage } from "./pages/NotificationsPage";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { RolesPage } from "./pages/RolesPage";
import { AuditLogsPage } from "./pages/AuditLogsPage";
import { SettingsPage } from "./pages/SettingsPage";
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
        <div className="p-8 max-w-lg mx-auto my-12 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl mx-auto mb-3 border border-amber-200">
            ⚠️
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-1">
            Section Load Glitch
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            {this.state.error?.message || "An unexpected error occurred while loading this section."}
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, error: null });
              this.props.onRetry();
            }}
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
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
    return normalizeRoute(window.location.pathname);
  });

  const [routeState, setRouteState] = useState<any>(null);
  const [isPageLoading, setIsPageLoading] = useState<boolean>(false);

  // Sync with browser history
  useEffect(() => {
    const handlePopState = () => {
      setIsPageLoading(true);
      setCurrentRoute(normalizeRoute(window.location.pathname));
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
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
    setCurrentRoute(route);
    setRouteState(state || null);
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-[#1E1B4B] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-xl bg-[#5B21F5] flex items-center justify-center text-white font-black text-xl shadow-lg shadow-[#5B21F5]/30 animate-pulse mb-3">
          M
        </div>
        <div className="text-sm font-bold text-white tracking-tight">MohallaShop Admin</div>
        <div className="text-xs text-purple-300 font-semibold uppercase tracking-widest mt-1">
          Loading Control Center...
        </div>
      </div>
    );
  }

  // Not signed in -> Show Login Page
  if (!user) {
    return <LoginPage onLoginSuccess={() => navigate("/dashboard")} />;
  }

  // Route page title mapping
  const routeTitles: Record<string, string> = {
    "/dashboard": "Operations Overview",
    "/sellers": "Seller Management",
    "/products": "Product Catalog Management",
    "/categories": "Global Category Taxonomy",
    "/inventory": "Central Inventory Monitor",
    "/orders": "Order Monitoring & Fulfillment",
    "/customers": "Customer Directory",
    "/offers": "Promotions & Offers",
    "/reviews": "Reviews & Feedback Moderation",
    "/payments": "Payment Transactions Audit",
    "/payouts": "Merchant Payout Settlements",
    "/analytics": "Marketplace Analytics",
    "/reports": "Report & Export Center",
    "/support": "Support & Escalations",
    "/notifications": "Admin Alerts & Notifications",
    "/admins": "Internal Admin Users",
    "/roles": "Roles & Permission Matrix",
    "/audit": "System Audit Logs",
    "/settings": "Platform Configuration",
  };

  const renderCurrentPage = () => {
    switch (currentRoute) {
      case "/dashboard":
        return (
          <PermissionGate permission="dashboard.view" fallback={<PermissionDeniedScreen requiredPermission="dashboard.view" />}>
            <DashboardPage onNavigate={navigate} />
          </PermissionGate>
        );
      case "/sellers":
        return (
          <PermissionGate permission="sellers.view" fallback={<PermissionDeniedScreen requiredPermission="sellers.view" />}>
            <SellersPage
              initialSellerId={routeState?.sellerId}
              initialStatus={routeState?.status}
            />
          </PermissionGate>
        );
      case "/products":
        return (
          <PermissionGate permission="products.view" fallback={<PermissionDeniedScreen requiredPermission="products.view" />}>
            <ProductsPage />
          </PermissionGate>
        );
      case "/categories":
        return (
          <PermissionGate permission="categories.view" fallback={<PermissionDeniedScreen requiredPermission="categories.view" />}>
            <CategoriesPage />
          </PermissionGate>
        );
      case "/inventory":
        return (
          <PermissionGate permission="inventory.view" fallback={<PermissionDeniedScreen requiredPermission="inventory.view" />}>
            <InventoryPage />
          </PermissionGate>
        );
      case "/orders":
        return (
          <PermissionGate permission="orders.view" fallback={<PermissionDeniedScreen requiredPermission="orders.view" />}>
            <OrdersPage />
          </PermissionGate>
        );
      case "/customers":
        return (
          <PermissionGate permission="customers.view" fallback={<PermissionDeniedScreen requiredPermission="customers.view" />}>
            <CustomersPage />
          </PermissionGate>
        );
      case "/offers":
        return (
          <PermissionGate permission="offers.view" fallback={<PermissionDeniedScreen requiredPermission="offers.view" />}>
            <OffersPage />
          </PermissionGate>
        );
      case "/reviews":
        return (
          <PermissionGate permission="reviews.view" fallback={<PermissionDeniedScreen requiredPermission="reviews.view" />}>
            <ReviewsPage />
          </PermissionGate>
        );
      case "/payments":
        return (
          <PermissionGate permission="payments.view" fallback={<PermissionDeniedScreen requiredPermission="payments.view" />}>
            <PaymentsPage />
          </PermissionGate>
        );
      case "/payouts":
        return (
          <PermissionGate permission="payouts.view" fallback={<PermissionDeniedScreen requiredPermission="payouts.view" />}>
            <PayoutsPage />
          </PermissionGate>
        );
      case "/analytics":
        return (
          <PermissionGate permission="reports.view" fallback={<PermissionDeniedScreen requiredPermission="reports.view" />}>
            <AnalyticsPage />
          </PermissionGate>
        );
      case "/reports":
        return (
          <PermissionGate permission="reports.export" fallback={<PermissionDeniedScreen requiredPermission="reports.export" />}>
            <ReportsPage />
          </PermissionGate>
        );
      case "/support":
        return (
          <PermissionGate permission="support.view" fallback={<PermissionDeniedScreen requiredPermission="support.view" />}>
            <SupportPage />
          </PermissionGate>
        );
      case "/notifications":
        return (
          <PermissionGate permission="notifications.view" fallback={<PermissionDeniedScreen requiredPermission="notifications.view" />}>
            <NotificationsPage onNavigate={navigate} />
          </PermissionGate>
        );
      case "/admins":
        return (
          <PermissionGate permission="admins.view" fallback={<PermissionDeniedScreen requiredPermission="admins.view" />}>
            <AdminUsersPage />
          </PermissionGate>
        );
      case "/roles":
        return (
          <PermissionGate permission="roles.view" fallback={<PermissionDeniedScreen requiredPermission="roles.view" />}>
            <RolesPage />
          </PermissionGate>
        );
      case "/audit":
        return (
          <PermissionGate permission="audit.view" fallback={<PermissionDeniedScreen requiredPermission="audit.view" />}>
            <AuditLogsPage />
          </PermissionGate>
        );
      case "/settings":
        return (
          <PermissionGate permission="settings.view" fallback={<PermissionDeniedScreen requiredPermission="settings.view" />}>
            <SettingsPage />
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
      pageTitle={routeTitles[currentRoute] || "Control Center"}
      isPageLoading={isPageLoading}
    >
      <AdminModuleErrorBoundary route={currentRoute} onRetry={() => navigate(currentRoute)}>
        {renderCurrentPage()}
      </AdminModuleErrorBoundary>
    </AdminLayout>
  );
};
