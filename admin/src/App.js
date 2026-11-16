import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
class AdminModuleErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error, errorInfo) {
        console.error(`[AdminPanel] Error in route "${this.props.route}":`, error, errorInfo);
    }
    componentDidUpdate(prevProps) {
        if (prevProps.route !== this.props.route && this.state.hasError) {
            this.setState({ hasError: false, error: null });
        }
    }
    render() {
        if (this.state.hasError) {
            return (_jsxs("div", { className: "admin-app__panel-613972b", children: [_jsx("div", { className: "admin-app__layout-7a97271", children: "\u26A0\uFE0F" }), _jsx("h3", { className: "admin-app__heading-c7f4c76", children: "Section Load Glitch" }), _jsx("p", { className: "admin-app__body-text-766b03e", children: this.state.error?.message || "An unexpected error occurred while loading this section." }), _jsx("button", { type: "button", onClick: () => {
                            this.setState({ hasError: false, error: null });
                            this.props.onRetry();
                        }, className: "admin-app__action-c7ca34c", children: "Retry Section" })] }));
        }
        return this.props.children;
    }
}
export const App = () => {
    const { user, loading } = useAdminAuth();
    const normalizeRoute = (p) => {
        let clean = p.replace(/^\/admin\/?/, "/");
        if (clean === "" || clean === "/")
            return "/dashboard";
        return clean;
    };
    // Route state
    const [currentRoute, setCurrentRoute] = useState(() => {
        return normalizeRoute(window.location.pathname + window.location.search);
    });
    const [routeState, setRouteState] = useState(null);
    const [isPageLoading, setIsPageLoading] = useState(false);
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
    const navigate = (route, state) => {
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
        return (_jsxs("div", { className: "admin-app__layout-d2b63f8", children: [_jsx("div", { className: "admin-app__layout-7dfe21b", children: "M" }), _jsx("div", { className: "admin-app__section-81a611c", children: "MohallaShop Admin" }), _jsx("div", { className: "admin-app__section-f574d9d", children: "Loading Control Center..." })] }));
    }
    // Not signed in -> Show Login Page
    if (!user) {
        return _jsx(LoginPage, { onLoginSuccess: () => navigate("/dashboard") });
    }
    // Parse path and query parameters
    const [baseRoute, queryString] = currentRoute.split("?");
    const queryParams = new URLSearchParams(queryString || "");
    // Route page title mapping
    const routeTitles = {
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
                return (_jsx(PermissionGate, { permission: "dashboard.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "dashboard.view" }), children: _jsx(DashboardPage, { onNavigate: navigate, initialTab: queryParams.get("tab") || undefined }) }));
            case "/sellers":
                return (_jsx(PermissionGate, { permission: "sellers.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "sellers.view" }), children: _jsx(SellersPage, { initialSellerId: routeState?.sellerId ? Number(routeState.sellerId) : (queryParams.get("id") ? Number(queryParams.get("id")) : undefined), initialStatus: routeState?.status || queryParams.get("status") || undefined, initialTab: queryParams.get("tab") || undefined }) }));
            case "/products":
                return (_jsx(PermissionGate, { permission: "products.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "products.view" }), children: _jsx(ProductsPage, { initialStatus: queryParams.get("status") || undefined, initialTab: queryParams.get("tab") || undefined }) }));
            case "/categories":
                return (_jsx(PermissionGate, { permission: "categories.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "categories.view" }), children: _jsx(CategoriesPage, { initialAction: queryParams.get("action") || undefined, initialTab: queryParams.get("tab") || undefined }) }));
            case "/inventory":
                return (_jsx(PermissionGate, { permission: "inventory.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "inventory.view" }), children: _jsx(InventoryPage, { initialFilter: queryParams.get("filter") || undefined }) }));
            case "/orders":
                return (_jsx(PermissionGate, { permission: "orders.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "orders.view" }), children: _jsx(OrdersPage, { initialStatus: queryParams.get("status") || undefined, initialOrderId: routeState?.orderId ? Number(routeState.orderId) : (queryParams.get("id") ? Number(queryParams.get("id")) : undefined), initialView: queryParams.get("view") || undefined, initialTab: queryParams.get("tab") || undefined }) }));
            case "/customers":
                return (_jsx(PermissionGate, { permission: "customers.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "customers.view" }), children: _jsx(CustomersPage, { initialCustomerId: routeState?.customerId ? Number(routeState.customerId) : (queryParams.get("id") ? Number(queryParams.get("id")) : undefined), initialStatus: routeState?.status || queryParams.get("status") || undefined, initialView: queryParams.get("view") === "360" ? "360" : undefined, initialTab: queryParams.get("tab") || undefined }) }));
            case "/offers":
                return (_jsx(PermissionGate, { permission: "offers.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "offers.view" }), children: _jsx(OffersPage, { initialType: queryParams.get("type") || undefined, initialStatus: queryParams.get("status") || undefined, initialAction: queryParams.get("action") || undefined }) }));
            case "/reviews":
                return (_jsx(PermissionGate, { permission: "reviews.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "reviews.view" }), children: _jsx(ReviewsPage, { initialStatus: queryParams.get("status") || undefined, initialType: queryParams.get("type") || undefined }) }));
            case "/payments":
                return (_jsx(PermissionGate, { permission: "payments.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "payments.view" }), children: _jsx(PaymentsPage, { initialStatus: queryParams.get("status") || undefined, initialTab: queryParams.get("tab") || undefined }) }));
            case "/payouts":
                return (_jsx(PermissionGate, { permission: "payouts.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "payouts.view" }), children: _jsx(PayoutsPage, { initialStatus: queryParams.get("status") || undefined, initialTab: queryParams.get("tab") || undefined }) }));
            case "/analytics":
                return (_jsx(PermissionGate, { permission: "reports.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "reports.view" }), children: _jsx(AnalyticsPage, { initialTab: queryParams.get("tab") || undefined, initialRange: queryParams.get("range") || undefined }) }));
            case "/reports":
                return (_jsx(PermissionGate, { permission: "reports.export", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "reports.export" }), children: _jsx(ReportsPage, { initialType: queryParams.get("type") || undefined, initialTab: queryParams.get("tab") || undefined }) }));
            case "/support":
                return (_jsx(PermissionGate, { permission: "support.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "support.view" }), children: _jsx(SupportPage, { initialStatus: queryParams.get("status") || undefined, initialTab: queryParams.get("tab") || undefined, initialFilter: queryParams.get("filter") || undefined }) }));
            case "/delivery":
                return (_jsx(PermissionGate, { permission: "orders.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "orders.view" }), children: _jsx(DeliveryPage, { initialTab: queryParams.get("tab") || undefined, initialStatus: queryParams.get("status") || undefined }) }));
            case "/notifications":
                return (_jsx(PermissionGate, { permission: "notifications.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "notifications.view" }), children: _jsx(NotificationsPage, { onNavigate: navigate, initialTab: queryParams.get("tab") || undefined }) }));
            case "/admins":
                return (_jsx(PermissionGate, { permission: "admins.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "admins.view" }), children: _jsx(AdminUsersPage, { initialAction: queryParams.get("action") || undefined, initialTab: queryParams.get("tab") || undefined }) }));
            case "/roles":
                return (_jsx(PermissionGate, { permission: "roles.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "roles.view" }), children: _jsx(RolesPage, { initialTab: queryParams.get("tab") || undefined, initialAction: queryParams.get("action") || undefined }) }));
            case "/audit":
                return (_jsx(PermissionGate, { permission: "audit.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "audit.view" }), children: _jsx(AuditLogsPage, { initialTab: queryParams.get("tab") || undefined, initialAction: queryParams.get("action") || undefined }) }));
            case "/settings":
                return (_jsx(PermissionGate, { permission: "settings.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "settings.view" }), children: _jsx(SettingsPage, { initialTab: queryParams.get("tab") || queryParams.get("section") || undefined }) }));
            case "/seo":
                return (_jsx(PermissionGate, { permission: "settings.view", fallback: _jsx(PermissionDeniedScreen, { requiredPermission: "settings.view" }), children: _jsx(SeoManagementPage, {}) }));
            default:
                return (_jsx(PermissionGate, { permission: "dashboard.view", children: _jsx(DashboardPage, { onNavigate: navigate }) }));
        }
    };
    return (_jsx(AdminLayout, { currentRoute: currentRoute, onNavigate: navigate, pageTitle: routeTitles[baseRoute] || "Control Center", isPageLoading: isPageLoading, children: _jsx(AdminModuleErrorBoundary, { route: currentRoute, onRetry: () => navigate(currentRoute), children: renderCurrentPage() }) }));
};
