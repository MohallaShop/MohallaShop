import React, { useState, useEffect } from "react";
import type { Seller, SellerDashboardData, SellerProduct, SellerOrder } from "@/types/seller";
import {
  getStoredSeller,
  logoutSeller,
  fetchSellerDashboard,
  fetchSellerProducts,
  fetchSellerOrders,
  updateSellerStore,
} from "@/lib/sellerApi";
import { applySEO, SELLER_BASE_URL } from "@/lib/seo";
import { SellerIntroPage } from "./SellerIntroPage";
import { SellerAuthModal } from "./SellerAuthModal";
import { SellerRegistration } from "./SellerRegistration";
import { SellerApplicationStatus } from "./SellerApplicationStatus";
import { SellerDashboard } from "./SellerDashboard";
import { SellerProducts } from "./SellerProducts";
import { SellerCategories } from "./SellerCategories";
import { SellerInventory } from "./SellerInventory";
import { SellerOrders } from "./SellerOrders";
import { SellerCustomers } from "./SellerCustomers";
import { SellerOffers } from "./SellerOffers";
import { SellerEarnings } from "./SellerEarnings";
import { SellerStoreSettings } from "./SellerStoreSettings";
import { SellerAnalytics } from "./SellerAnalytics";
import { SellerDocuments } from "./SellerDocuments";
import { SellerNotifications } from "./SellerNotifications";
import { SellerSettings } from "./SellerSettings";
import { SellerHelp } from "./SellerHelp";
import { OrderAlertManager } from "./OrderAlertManager";
import { SellerPortalSkeleton } from "@/components/PageSkeletons";
import {
  IconDashboard,
  IconPackage,
  IconCategories,
  IconInventory,
  IconOrders,
  IconUsers,
  IconOffers,
  IconEarnings,
  IconStore,
  IconAnalytics,
  IconDocuments,
  IconBell,
  IconSettings,
  IconHelp,
  IconLogOut,
  IconArrowLeft,
  IconClose,
  IconMenu,
  IconSearch,
} from "./SellerIcons";

export type SellerTab =
  | "dashboard"
  | "products"
  | "categories"
  | "inventory"
  | "orders"
  | "customers"
  | "offers"
  | "earnings"
  | "store"
  | "analytics"
  | "documents"
  | "notifications"
  | "settings"
  | "help";

interface ModuleErrorBoundaryProps {
  children: React.ReactNode;
  moduleName: string;
  onRetry?: () => void;
}

interface ModuleErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ModuleErrorBoundary extends React.Component<ModuleErrorBoundaryProps, ModuleErrorBoundaryState> {
  constructor(props: ModuleErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ModuleErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(`[SellerPortal] Glitch in module "${this.props.moduleName}":`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="seller-spacing-p-6 seller-md-spacing-p-8 seller-sizing-max-w-xl seller-spacing-mx-auto seller-spacing-my-8 seller-type-bg-white seller-surface-rounded-3xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-sm seller-color-text-center">
          <div className="seller-sizing-w-14 seller-sizing-h-14 seller-surface-rounded-2xl seller-type-bg-amber-50 seller-color-text-amber-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-2xl seller-spacing-mx-auto seller-spacing-mb-4 seller-surface-border seller-color-border-amber-200">
            ⚠️
          </div>
          <h3 className="seller-type-text-lg seller-type-font-bold seller-color-text-slate-900 seller-spacing-mb-1">
            Unable to load {this.props.moduleName}
          </h3>
          <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mb-4 seller-sizing-max-w-md seller-spacing-mx-auto">
            {this.state.error?.message || "A temporary issue occurred while rendering this module."}
          </p>
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-3">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                if (this.props.onRetry) this.props.onRetry();
              }}
              className="seller-spacing-px-4 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-text-xs seller-type-font-bold seller-interaction-transition-colors seller-interaction-cursor-pointer"
            >
              Retry Module
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface SellerPortalAppProps {
  onBackToStore: () => void;
  initialMode?: "intro" | "registration" | "dashboard" | "status" | "login";
}

export const SellerPortalApp: React.FC<SellerPortalAppProps> = ({
  onBackToStore,
  initialMode = "intro",
}) => {
  // Clear any legacy dummy Ramesh Sharma session from browser
  const [currentSeller, setCurrentSeller] = useState<Seller | null>(() => {
    const s = getStoredSeller();
    if (s && s.full_name === "Ramesh Sharma" && s.mobile === "9826011223") {
      logoutSeller();
      return null;
    }
    return s;
  });

  // Screen resolution strictly adhering to the route
  const [activeScreen, setActiveScreen] = useState<"intro" | "registration" | "dashboard" | "status">(() => {
    if (initialMode === "registration") return "registration";
    if (initialMode === "status") return "status";
    if (initialMode === "dashboard") {
      const s = getStoredSeller();
      if (s && s.status === "approved") return "dashboard";
      return "intro";
    }
    // Canonical /seller route: ALWAYS start on intro landing page
    return "intro";
  });

  const [activeTab, setActiveTab] = useState<SellerTab>("dashboard");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(
    initialMode === "login" || (initialMode === "dashboard" && (!getStoredSeller() || getStoredSeller()?.status !== "approved"))
  );
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isStoreOnline, setIsStoreOnline] = useState<boolean>(() => {
    const s = getStoredSeller();
    return s?.is_open !== 0;
  });

  useEffect(() => {
    if (currentSeller) {
      setIsStoreOnline(currentSeller.is_open !== 0);
    }
  }, [currentSeller?.is_open]);

  // Scroll to top whenever any option or screen is clicked
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.body.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [activeTab, activeScreen]);

  const [statusConfirmModalOpen, setStatusConfirmModalOpen] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const handleToggleStoreStatus = () => {
    setStatusConfirmModalOpen(true);
  };

  const confirmToggleStoreStatus = async () => {
    if (!currentSeller) return;
    setIsUpdatingStatus(true);
    const nextStatus = isStoreOnline ? 0 : 1;
    try {
      const updated = await updateSellerStore(currentSeller.id, { is_open: nextStatus });
      if (updated) {
        setCurrentSeller(updated);
      }
      setIsStoreOnline(nextStatus === 1);
    } catch (err) {
      console.warn("Failed to toggle store online status:", err);
      setIsStoreOnline(nextStatus === 1);
    } finally {
      setIsUpdatingStatus(false);
      setStatusConfirmModalOpen(false);
    }
  };

  const isDedicatedHost =
    typeof window !== "undefined" &&
    ((window.location.hostname || "").toLowerCase() === "seller.mohallashop.in" ||
      (window.location.hostname || "").toLowerCase().startsWith("seller.") ||
      (window.location.hostname || "").toLowerCase().startsWith("shop."));

  // Navigation helper that synchronizes browser URL and history
  const navigateToScreen = (
    screen: "intro" | "registration" | "dashboard" | "status",
    options?: { replace?: boolean }
  ) => {
    const basePath = isDedicatedHost ? "" : "/seller";
    let targetPath = isDedicatedHost ? "/" : "/seller";
    if (screen === "registration") {
      targetPath = `${basePath}/register`;
    } else if (screen === "status") {
      targetPath = `${basePath}/status`;
    } else if (screen === "dashboard") {
      const s = getStoredSeller();
      if (!s || s.status !== "approved") {
        setActiveScreen("intro");
        setIsAuthModalOpen(true);
        const fallback = isDedicatedHost ? "/" : "/seller";
        if (window.location.pathname !== fallback) {
          window.history.replaceState({ screen: "intro" }, "", fallback);
        }
        return;
      }
      targetPath = `${basePath}/dashboard`;
    }

    if (window.location.pathname !== targetPath) {
      if (options?.replace) {
        window.history.replaceState({ screen }, "", targetPath);
      } else {
        window.history.pushState({ screen }, "", targetPath);
      }
    }
    setActiveScreen(screen);
    window.scrollTo(0, 0);
  };

  // Sync activeScreen with browser popstate
  useEffect(() => {
    const handlePopState = () => {
      const p = (window.location.pathname || "").toLowerCase();
      if (p === "/register" || p === "/seller/register" || p.startsWith("/seller/register") || p.startsWith("/register")) {
        setActiveScreen("registration");
      } else if (p === "/status" || p === "/seller/status" || p.startsWith("/seller/status") || p.startsWith("/status")) {
        setActiveScreen("status");
      } else if (p === "/dashboard" || p === "/seller/dashboard" || p.startsWith("/seller/dashboard") || p.startsWith("/dashboard")) {
        const s = getStoredSeller();
        if (s && s.status === "approved") {
          setActiveScreen("dashboard");
        } else {
          setActiveScreen("intro");
          setIsAuthModalOpen(true);
          const fallback = isDedicatedHost ? "/" : "/seller";
          window.history.replaceState({ screen: "intro" }, "", fallback);
        }
      } else if (p === "/" || p.startsWith("/seller") || p.startsWith("/become-a-seller")) {
        setActiveScreen("intro");
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [isDedicatedHost]);

  // Ensure unauthenticated direct access to /seller/dashboard redirects to /seller
  useEffect(() => {
    if (initialMode === "dashboard") {
      const s = getStoredSeller();
      if (!s || s.status !== "approved") {
        const fallback = isDedicatedHost ? "/" : "/seller";
        if (window.location.pathname !== fallback) {
          window.history.replaceState({ screen: "intro" }, "", fallback);
        }
      }
    }
  }, [initialMode, isDedicatedHost]);

  // Reactive merchant portal SEO synchronization (ensures /register, /login, /status, /dashboard stay noindex)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const base = isDedicatedHost
      ? SELLER_BASE_URL
      : "https://www.mohallashop.in/seller";

    if (isAuthModalOpen) {
      applySEO({
        title: "Seller Login - MohallaShop Merchant Portal",
        description: "Log in to your MohallaShop seller account to manage your store inventory, orders, and daily payouts.",
        canonical: `${base}/login`,
        robots: "noindex, nofollow",
      });
      return;
    }

    if (activeScreen === "registration") {
      applySEO({
        title: "Register as Seller - MohallaShop Merchant Portal",
        description: "Join MohallaShop as a verified neighborhood merchant. Reach nearby local customers and get online orders delivered in 15-30 mins.",
        canonical: `${base}/register`,
        robots: "noindex, nofollow",
      });
    } else if (activeScreen === "status") {
      applySEO({
        title: "Application Status - MohallaShop Merchant Portal",
        description: "Check the status of your MohallaShop seller registration and store verification.",
        canonical: `${base}/status`,
        robots: "noindex, nofollow",
      });
    } else if (activeScreen === "dashboard") {
      applySEO({
        title: "Seller Dashboard - MohallaShop Merchant Portal",
        description: "Manage your local store products, live orders, and business earnings on MohallaShop Merchant Portal.",
        canonical: `${base}/dashboard`,
        robots: "noindex, nofollow",
      });
    } else {
      applySEO({
        title: "Sell on MohallaShop - Merchant & Seller Portal | Local Quick Commerce",
        description: "Partner with MohallaShop to bring your kirana, pharmacy, dairy, or local shop online. 0% onboarding fee, doorstep delivery fleet provided.",
        canonical: isDedicatedHost ? `${base}/` : base,
        robots: isDedicatedHost ? "index, follow" : "noindex, follow",
      });
    }
  }, [activeScreen, isAuthModalOpen, isDedicatedHost]);

  // Dashboard Data State
  const [dashboardData, setDashboardData] = useState<SellerDashboardData | null>(null);
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Initial load when seller changes
  useEffect(() => {
    if (currentSeller?.id) {
      loadData(currentSeller);
    }
  }, [currentSeller?.id]);

  const loadData = async (sellerObj = currentSeller) => {
    if (!sellerObj?.id) return;

    setIsLoading(true);
    try {
      const [dash, prods, ords] = await Promise.all([
        fetchSellerDashboard(sellerObj.id, sellerObj.shop_id || 1),
        fetchSellerProducts(sellerObj.shop_id || 1),
        fetchSellerOrders(sellerObj.shop_id || 1),
      ]);
      setDashboardData(dash);
      setProducts(prods);
      setOrders(ords);
    } catch (err) {
      console.warn("Failed to load seller portal data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = (seller: Seller) => {
    setCurrentSeller(seller);
    if (seller.status === "approved") {
      navigateToScreen("dashboard");
    } else if (seller.status === "draft") {
      navigateToScreen("registration");
    } else {
      navigateToScreen("status");
    }
    loadData(seller);
  };

  const handleLogout = () => {
    logoutSeller();
    setCurrentSeller(null);
    navigateToScreen("intro", { replace: true });
    setDashboardData(null);
    setProducts([]);
    setOrders([]);
  };

  const [regPrefillIdentifier, setRegPrefillIdentifier] = useState("");

  // 1. INTRO / WELCOME PAGE (Canonical /seller)
  if (activeScreen === "intro" || (!currentSeller && activeScreen !== "registration" && activeScreen !== "status")) {
    return (
      <>
        <SellerIntroPage
          onStartRegistration={(ident) => {
            if (ident) setRegPrefillIdentifier(ident);
            navigateToScreen("registration");
          }}
          onLogin={() => setIsAuthModalOpen(true)}
          onCheckStatus={() => {
            if (currentSeller) {
              navigateToScreen("status");
            } else {
              setIsAuthModalOpen(true);
            }
          }}
          onBackToStore={onBackToStore}
          onAuthSuccess={handleAuthSuccess}
          currentSeller={currentSeller}
          onGoToDashboard={() => navigateToScreen("dashboard")}
        />
        <SellerAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </>
    );
  }

  // 2. REGISTRATION WIZARD (4 STEPS)
  if (activeScreen === "registration") {
    return (
      <SellerRegistration
        initialSeller={currentSeller}
        initialIdentifier={regPrefillIdentifier}
        onSuccess={(seller) => {
          setCurrentSeller(seller);
          if (seller.status === "approved") {
            navigateToScreen("dashboard");
          } else {
            navigateToScreen("status");
          }
          loadData(seller);
        }}
        onExit={() => navigateToScreen(currentSeller ? "dashboard" : "intro")}
      />
    );
  }

  // 3. APPLICATION STATUS TRACKER
  if (activeScreen === "status") {
    return (
      <SellerApplicationStatus
        seller={currentSeller}
        onContinueRegistration={() => navigateToScreen("registration")}
        onGoToDashboard={() => navigateToScreen("dashboard")}
        onLogout={handleLogout}
        onBackToStore={onBackToStore}
      />
    );
  }

  // 4. APPROVED SELLER PORTAL - STRICT GUARD
  if (!currentSeller || currentSeller.status !== "approved") {
    return (
      <>
        <SellerIntroPage
          onStartRegistration={() => navigateToScreen("registration")}
          onLogin={() => setIsAuthModalOpen(true)}
          onCheckStatus={() => setIsAuthModalOpen(true)}
          onBackToStore={onBackToStore}
          onAuthSuccess={handleAuthSuccess}
          currentSeller={currentSeller}
          onGoToDashboard={() => navigateToScreen("dashboard")}
        />
        <SellerAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </>
    );
  }

  const seller = currentSeller;

  const pendingOrdersCount = orders.filter((o) => {
    const s = o.order_status || o.status || "";
    return s === "new" || s === "pending" || s === "pending_seller_confirmation" || s === "accepted" || s === "seller_accepted";
  }).length;
  const lowStockCount = products.filter((p) => p.stock <= (p.low_stock_threshold || 5)).length;
  const unreadNotifCount = 2;

  // Clean continuous navigation items (My Store moved to Settings, Notifications in top bell)
  const SIDEBAR_ITEMS: Array<{ id: SellerTab; label: string; Icon: React.FC<any>; badge?: number }> = [
    { id: "dashboard", label: "Dashboard", Icon: IconDashboard },
    { id: "orders", label: "Orders", Icon: IconOrders, badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined },
    { id: "products", label: "Products", Icon: IconPackage },
    { id: "inventory", label: "Inventory", Icon: IconInventory, badge: lowStockCount > 0 ? lowStockCount : undefined },
    { id: "customers", label: "Customers", Icon: IconUsers },
    { id: "offers", label: "Offers & Coupons", Icon: IconOffers },
    { id: "earnings", label: "Earnings & Payouts", Icon: IconEarnings },
    { id: "analytics", label: "Analytics", Icon: IconAnalytics },
    { id: "settings", label: "Settings", Icon: IconSettings },
  ];

  return (
    <div className="seller-sizing-min-h-screen seller-type-bg-f1f5f9 seller-color-text-0f172a seller-type-font-sans seller-layout-flex seller-layout-flex-col seller-lg-layout-flex-row seller-type-antialiased">
      {/* Mobile Top Navigation Bar */}
      <div className="seller-lg-layout-hidden seller-layout-sticky seller-layout-top-0 seller-layout-z-40 seller-type-bg-0b0f19 seller-color-text-white seller-color-border-b seller-color-border-white-10 seller-spacing-px-3 seller-sm-spacing-px-4 seller-sizing-h-14 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
        <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-sizing-min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="seller-spacing-p-2 seller-surface-rounded-lg seller-color-text-purple-200 seller-hover-color-text-white seller-hover-type-bg-white-10 seller-interaction-transition-colors seller-interaction-cursor-pointer"
            aria-label="Open menu"
          >
            <IconMenu className="seller-sizing-w-5 seller-sizing-h-5 seller-color-text-white" size={20} />
          </button>

          {/* Mobile Top Left: Shop Name, DP & Shop ID in Compact Rounded Radius Box */}
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-xl seller-type-bg-white-10 seller-surface-border seller-color-border-white-15 seller-effect-backdrop-blur-xs seller-sizing-min-w-0">
            <div className="seller-sizing-w-6 seller-sizing-h-6 seller-surface-rounded-lg seller-type-bg-white seller-color-text-4a148c seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-black seller-color-text-11px seller-layout-shrink-0 seller-surface-shadow-xs seller-layout-overflow-hidden">
              {seller.logo_url ? (
                <img src={seller.logo_url} alt="" className="seller-sizing-w-full seller-sizing-h-full seller-layout-object-cover" />
              ) : (
                (seller.store_name?.[0]?.toUpperCase() || "B")
              )}
            </div>
            <div className="seller-type-truncate">
              <div className="seller-type-font-extrabold seller-color-text-11px seller-sm-type-text-xs seller-color-text-white seller-type-truncate seller-sizing-max-w-110px seller-sm-sizing-max-w-150px seller-type-leading-tight">
                {seller.display_name || seller.store_name || "Seller Hub"}
              </div>
              <div className="seller-color-text-9px seller-type-font-semibold seller-color-text-purple-200 seller-type-leading-none seller-spacing-mt-0-5">
                MS00{seller.shop_id || seller.id || "124"}
              </div>
            </div>
          </div>
        </div>

        <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-layout-shrink-0">
          {/* Mobile Online / Offline Toggle Button */}
          <button
            type="button"
            onClick={handleToggleStoreStatus}
            className={`seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-full seller-type-text-xs seller-type-font-bold seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-interaction-transition-all seller-surface-shadow-xs seller-interaction-cursor-pointer ${
              isStoreOnline
                ? "seller-type-bg-emerald-500-20 seller-color-text-emerald-300 seller-surface-border seller-color-border-emerald-500-40"
                : "seller-type-bg-rose-500-20 seller-color-text-rose-300 seller-surface-border seller-color-border-rose-500-40"
            }`}
            title="Toggle Shop Online / Offline"
          >
            <span className={`seller-sizing-w-2 seller-sizing-h-2 seller-surface-rounded-full ${isStoreOnline ? "seller-type-bg-emerald-400 seller-interaction-animate-pulse" : "seller-type-bg-rose-400"}`} />
            <span>{isStoreOnline ? "Online" : "Offline"}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="seller-spacing-p-1-5 seller-surface-rounded-lg seller-color-text-rose-300 seller-hover-color-text-white seller-hover-type-bg-rose-500-20 seller-interaction-transition-colors seller-interaction-cursor-pointer"
            title="Log Out"
          >
            <IconLogOut className="seller-sizing-w-4 seller-sizing-h-4" size={16} />
          </button>
        </div>
      </div>

      {/* Backdrop for mobile drawer */}
      {isMobileSidebarOpen && (
        <div
          className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-40 seller-type-bg-black-60 seller-effect-backdrop-blur-2xs seller-lg-layout-hidden seller-animation-enter seller-animation-fade-in seller-interaction-duration-150"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* DESKTOP & MOBILE SIDEBAR (FIXED ON DESKTOP, NEVER SCROLLS OUT OF VIEW) */}
      <aside
        className={`seller-layout-fixed seller-layout-top-0 seller-layout-left-0 seller-layout-z-40 seller-sizing-h-screen seller-sizing-w-275px seller-type-bg-gradient-to-b seller-utility-from-4a148c seller-utility-via-351070 seller-utility-to-240a50 seller-color-text-white seller-color-border-r seller-color-border-purple-900-40 seller-surface-shadow-2xl seller-spacing-p-4 seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-interaction-transition-transform seller-interaction-duration-200 seller-layout-overflow-y-auto seller-interaction-select-none ${
          isMobileSidebarOpen ? "seller-interaction-translate-x-0" : "seller-utility-translate-x-full seller-lg-interaction-translate-x-0"
        }`}
      >
        <div>
          {/* Brand Header with White Square Logo (Matching Admin Style) */}
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-3-5 seller-spacing-mb-3 seller-color-border-b seller-color-border-white-10">
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3 seller-sizing-min-w-0">
              <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-white seller-color-text-4a148c seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-black seller-type-text-lg seller-layout-shrink-0 seller-surface-shadow-md seller-surface-shadow-purple-950-30">
                M
              </div>
              <div className="seller-type-truncate">
                <div className="seller-color-text-15px seller-type-font-extrabold seller-color-text-white seller-type-tracking-tight seller-type-leading-tight">
                  MohallaShop
                </div>
                <div className="seller-color-text-10px seller-color-text-purple-200 seller-type-font-bold seller-type-tracking-widest seller-type-uppercase seller-spacing-mt-0-5">
                  Merchant Portal
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="seller-lg-layout-hidden seller-spacing-p-1-5 seller-color-text-purple-200 seller-hover-color-text-white seller-hover-type-bg-white-10 seller-surface-rounded-lg seller-interaction-transition-colors seller-interaction-cursor-pointer"
            >
              <IconClose className="seller-sizing-w-4 seller-sizing-h-4 seller-color-text-white" size={16} />
            </button>
          </div>

          {/* Store Info & Live Status Bar with Online/Offline Toggle */}
          <div className="seller-spacing-mb-3 seller-spacing-p-3 seller-surface-rounded-2xl seller-type-bg-white-10 seller-surface-border seller-color-border-white-10 seller-color-text-white seller-effect-backdrop-blur-xs seller-surface-shadow-xs">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-2">
              <div className="seller-type-truncate">
                <div className="seller-type-text-xs seller-type-font-extrabold seller-color-text-white seller-type-truncate seller-type-tracking-tight">
                  {seller.display_name || seller.store_name || "My Store"}
                </div>
                <div className={`seller-color-text-10px seller-type-font-semibold seller-spacing-mt-0-5 seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 ${isStoreOnline ? "seller-color-text-emerald-300" : "seller-color-text-rose-300"}`}>
                  <span className={`seller-sizing-w-2 seller-sizing-h-2 seller-surface-rounded-full seller-layout-shrink-0 ${isStoreOnline ? "seller-type-bg-emerald-400 seller-interaction-animate-pulse" : "seller-type-bg-rose-400"}`} />
                  <span>{isStoreOnline ? "Online & Open" : "Offline / Closed"}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleStoreStatus}
                title={isStoreOnline ? "Switch Store to Offline" : "Switch Store to Online"}
                aria-label="Toggle store online status"
                className={`seller-layout-relative seller-layout-inline-flex seller-sizing-h-6 seller-sizing-w-11 seller-layout-shrink-0 seller-interaction-cursor-pointer seller-surface-rounded-full seller-surface-border-2 seller-color-border-transparent seller-interaction-transition-colors seller-interaction-duration-200 seller-interaction-ease-in-out seller-focus-surface-outline-hidden ${
                  isStoreOnline ? "seller-type-bg-emerald-500" : "seller-type-bg-white-20"
                }`}
              >
                <span
                  className={`seller-interaction-pointer-events-none seller-layout-inline-block seller-sizing-h-5 seller-sizing-w-5 seller-surface-rounded-full seller-type-bg-white seller-surface-shadow-md seller-interaction-transform seller-surface-ring-0 seller-interaction-transition seller-interaction-duration-200 seller-interaction-ease-in-out ${
                    isStoreOnline ? "seller-interaction-translate-x-5" : "seller-interaction-translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Continuous Navigation List (Without Category Headings) */}
          <nav className="seller-spacing-space-y-1 seller-spacing-pt-1">
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              const ItemIcon = item.Icon;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id as SellerTab);
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`seller-sizing-w-full seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-px-3-5 seller-spacing-py-2-5 seller-surface-rounded-xl seller-color-text-13-5px seller-type-font-semibold seller-interaction-transition-all seller-interaction-duration-150 seller-interaction-cursor-pointer seller-interaction-group ${
                    isActive
                      ? "seller-type-bg-white seller-color-text-4a148c seller-type-font-extrabold seller-surface-shadow-md seller-surface-shadow-purple-950-20"
                      : "seller-color-text-purple-100-90 seller-hover-color-text-white seller-hover-type-bg-white-10"
                  }`}
                >
                  <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3 seller-sizing-min-w-0">
                    <ItemIcon
                      className={`seller-sizing-w-18px seller-sizing-h-18px seller-layout-shrink-0 seller-interaction-transition-transform seller-group-hover-interaction-scale-110 ${
                        isActive ? "seller-color-text-4a148c" : "seller-color-text-purple-200 seller-group-hover-color-text-white"
                      }`}
                      size={18}
                    />
                    <span className="seller-type-truncate seller-type-leading-snug">{item.label}</span>
                  </div>

                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`seller-spacing-px-1-5 seller-spacing-py-0-2 seller-surface-rounded-full seller-color-text-10px seller-type-font-black ${
                        isActive
                          ? "seller-type-bg-5b21f5 seller-color-text-white"
                          : "seller-type-bg-white-20 seller-color-text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Bottom: Need Assistance & Quick Actions */}
        <div className="seller-spacing-pt-3 seller-color-border-t seller-color-border-white-10 seller-spacing-space-y-2 seller-layout-shrink-0 seller-spacing-mt-4">
          {/* Need Assistance Card (Matching Image 2 Reference) */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("help");
              setIsMobileSidebarOpen(false);
            }}
            className="seller-sizing-w-full seller-layout-flex seller-layout-items-center seller-spacing-gap-3 seller-spacing-p-3 seller-surface-rounded-2xl seller-type-bg-white-10 seller-hover-type-bg-white-15 seller-interaction-transition-colors seller-surface-border seller-color-border-white-10 seller-color-text-white seller-interaction-group seller-interaction-cursor-pointer seller-color-text-left"
          >
            <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-white-10 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-white seller-layout-shrink-0 seller-group-hover-interaction-scale-105 seller-interaction-transition-transform">
              <svg className="seller-sizing-w-4 seller-sizing-h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 18v-6a9 9 0 0 1 18 0v6M3 18a3 3 0 0 0 3 3h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H4M21 18a3 3 0 0 1-3 3h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
                />
              </svg>
            </div>
            <div className="seller-layout-flex-1 seller-sizing-min-w-0">
              <div className="seller-type-text-xs seller-type-font-bold seller-color-text-white seller-type-leading-tight">Need assistance?</div>
              <div className="seller-color-text-10px seller-color-text-purple-200 seller-type-truncate seller-spacing-mt-0-5">Contact seller support</div>
            </div>
            <span className="seller-color-text-purple-200 seller-group-hover-interaction-translate-x-0-5 seller-interaction-transition-transform seller-type-text-sm seller-type-font-bold">
              ›
            </span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="seller-sizing-w-full seller-spacing-py-2-5 seller-spacing-px-3 seller-surface-rounded-xl seller-type-bg-rose-500-20 seller-hover-type-bg-rose-500-30 seller-surface-border seller-color-border-rose-500-30 seller-color-text-rose-200 seller-hover-color-text-white seller-type-text-xs seller-type-font-semibold seller-interaction-transition-colors seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-2 seller-interaction-cursor-pointer"
          >
            <IconLogOut className="seller-sizing-w-3-5 seller-sizing-h-3-5" size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="seller-layout-flex-1 seller-sizing-min-w-0 seller-lg-spacing-ml-275px seller-spacing-p-3 seller-sm-spacing-p-4 seller-lg-spacing-p-5 seller-lg-spacing-pt-3-5 seller-lg-spacing-pl-4">
        {/* Desktop Top Header Bar (Matching Image 3: Standalone Search, Standalone Bell, Standalone Shop Profile — No enclosing white container behind them) */}
        <header className="seller-layout-hidden seller-lg-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-4 seller-spacing-mb-4 seller-interaction-select-none">
          {/* 1. Standalone Search Bar */}
          <div className="seller-layout-relative seller-layout-flex seller-layout-items-center seller-sizing-w-80 seller-xl-sizing-w-96 seller-type-bg-white seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-spacing-px-3-5 seller-spacing-py-2 seller-color-text-slate-700 seller-focus-within-color-border-5b21f5 seller-focus-within-surface-ring-2 seller-focus-within-surface-ring-5b21f5-10 seller-interaction-transition-all">
            <IconSearch className="seller-sizing-w-4 seller-sizing-h-4 seller-color-text-slate-400 seller-layout-shrink-0 seller-spacing-mr-2-5" size={16} />
            <input
              type="text"
              placeholder="Search orders, products, customers..."
              className="seller-sizing-w-full seller-type-bg-transparent seller-type-text-xs seller-type-font-medium seller-color-text-slate-800 seller-color-placeholder-slate-400 seller-focus-surface-outline-hidden"
            />
          </div>

          {/* Right Group: Standalone Notification Bell & Standalone Shop Profile */}
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
            {/* 2. Standalone Notification Bell */}
            <button
              type="button"
              onClick={() => setActiveTab("notifications")}
              className="seller-layout-relative seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-white seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-color-text-slate-600 seller-hover-color-text-5b21f5 seller-hover-color-border-purple-200 seller-hover-surface-shadow-xs seller-interaction-transition-all seller-interaction-cursor-pointer"
              title="Notifications"
            >
              <IconBell className="seller-sizing-w-4 seller-sizing-h-4" size={16} />
              <span className="seller-layout-absolute seller-utility-top-1 seller-utility-right-1 seller-sizing-w-4 seller-sizing-h-4 seller-surface-rounded-full seller-type-bg-rose-500 seller-color-text-white seller-color-text-9px seller-type-font-black seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-surface-shadow-xs">
                4
              </span>
            </button>

            {/* 3. Standalone Shop Profile Card */}
            <div
              onClick={() => setActiveTab("settings")}
              className="seller-type-bg-white seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-spacing-px-3 seller-spacing-py-1-5 seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5 seller-interaction-cursor-pointer seller-hover-color-border-purple-200 seller-hover-surface-shadow-xs seller-interaction-transition-all"
              title="Shop Settings"
            >
              <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-full seller-type-bg-5b21f5-10 seller-color-text-5b21f5 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-black seller-type-text-xs seller-layout-shrink-0 seller-layout-overflow-hidden seller-surface-border seller-color-border-purple-200">
                {seller.logo_url ? (
                  <img src={seller.logo_url} alt="" className="seller-sizing-w-full seller-sizing-h-full seller-layout-object-cover" />
                ) : (
                  (seller.store_name?.[0]?.toUpperCase() || "B")
                )}
              </div>
              <div className="seller-color-text-left">
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900 seller-type-leading-tight seller-type-truncate seller-sizing-max-w-150px">
                  {seller.display_name || seller.store_name || "Bhanu Kirana & Daily Needs"}
                </div>
                <div className="seller-color-text-10px seller-type-font-semibold seller-color-text-slate-400">
                  Store ID: MS00{seller.shop_id || seller.id || "124"}
                </div>
              </div>
            </div>
          </div>
        </header>

        {isLoading && !dashboardData && products.length === 0 ? (
          <SellerPortalSkeleton />
        ) : (
          <ModuleErrorBoundary moduleName={activeTab} onRetry={() => loadData()}>
            {/* Dynamic Screen/Tab Routing */}
            {activeTab === "dashboard" && (
              <SellerDashboard
                data={dashboardData}
                seller={seller}
                onNavigate={(tab) => setActiveTab(tab as SellerTab)}
                onNavigateTab={(tab) => setActiveTab(tab as SellerTab)}
                isLoading={isLoading}
                onRefresh={() => loadData()}
              />
            )}

            {activeTab === "products" && (
              <SellerProducts
                shopId={seller.shop_id || seller.id || 1}
                products={products}
                onRefresh={() => loadData()}
              />
            )}

            {activeTab === "categories" && (
              <SellerCategories
                products={products}
                onNavigateTab={(tab) => setActiveTab(tab as SellerTab)}
              />
            )}

            {activeTab === "inventory" && (
              <SellerInventory
                products={products}
                onRefresh={() => loadData()}
              />
            )}

            {activeTab === "orders" && (
              <SellerOrders
                orders={orders}
                seller={seller}
                onRefresh={() => loadData()}
                onNavigateTab={(tab) => setActiveTab(tab as SellerTab)}
              />
            )}

            {activeTab === "customers" && (
              <SellerCustomers
                orders={orders}
              />
            )}

            {activeTab === "offers" && (
              <SellerOffers />
            )}

            {activeTab === "earnings" && (
              <SellerEarnings
                orders={orders}
                seller={seller}
                shopId={seller.shop_id || seller.id || 1}
                onNavigateTab={(tab) => setActiveTab(tab as SellerTab)}
              />
            )}

            {(activeTab === "store" || activeTab === "settings") && (
              <SellerSettings
                seller={seller}
                initialSubTab="store"
                onRefresh={() => loadData()}
                onLogout={handleLogout}
                onNavigateTab={(tab) => setActiveTab(tab as SellerTab)}
                onUpdated={(updated) => setCurrentSeller(updated)}
              />
            )}

            {activeTab === "analytics" && (
              <SellerAnalytics
                orders={orders}
                products={products}
              />
            )}

            {activeTab === "documents" && (
              <SellerDocuments
                sellerId={seller.id || seller.shop_id || 1}
              />
            )}

            {activeTab === "notifications" && (
              <SellerNotifications
                onNavigateTab={(tab) => setActiveTab(tab as SellerTab)}
              />
            )}

            {activeTab === "help" && (
              <SellerHelp />
            )}
          </ModuleErrorBoundary>
        )}
      </main>

      {/* Realtime Order Alerts: Screen 13 (Bottom Sheet) & Screen 14 (Incoming Ring) */}
      <OrderAlertManager
        orders={orders}
        onViewOrder={() => setActiveTab("orders")}
        shopName={seller.display_name || seller.store_name}
        shopLogo={seller.logo_url}
      />

      {/* STORE STATUS TOGGLE WARNING CONFIRMATION MODAL */}
      {statusConfirmModalOpen && (
        <div className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-50 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-p-4">
          {/* Backdrop */}
          <div
            className="seller-layout-fixed seller-layout-inset-0 seller-type-bg-black-60 seller-effect-backdrop-blur-xs seller-interaction-transition-opacity seller-animation-enter seller-animation-fade-in seller-interaction-duration-200"
            onClick={() => {
              if (!isUpdatingStatus) setStatusConfirmModalOpen(false);
            }}
          />

          {/* Modal Container */}
          <div
            role="dialog"
            aria-modal="true"
            className="seller-layout-relative seller-layout-z-10 seller-sizing-w-full seller-sizing-max-w-md seller-type-bg-white seller-surface-rounded-3xl seller-surface-shadow-2xl seller-layout-overflow-hidden seller-surface-border seller-color-border-slate-100 seller-spacing-p-6 seller-animation-enter seller-animation-zoom-in seller-interaction-duration-200"
          >
            {/* Warning Icon Badge */}
            <div className="seller-layout-flex seller-layout-justify-center seller-spacing-mb-4">
              <div
                className={`seller-sizing-w-14 seller-sizing-h-14 seller-surface-rounded-2xl seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-2xl seller-surface-shadow-sm ${
                  isStoreOnline
                    ? "seller-type-bg-rose-50 seller-color-text-rose-600 seller-surface-border seller-color-border-rose-200"
                    : "seller-type-bg-emerald-50 seller-color-text-emerald-600 seller-surface-border seller-color-border-emerald-200"
                }`}
              >
                {isStoreOnline ? "⚠️" : "🟢"}
              </div>
            </div>

            {/* Modal Heading */}
            <div className="seller-color-text-center seller-spacing-mb-4">
              <h3 className="seller-type-font-display seller-type-font-extrabold seller-type-text-lg seller-color-text-slate-900 seller-type-tracking-tight">
                {isStoreOnline ? "Close Store for Now?" : "Open Store for Customers?"}
              </h3>
              <p className="seller-type-text-xs seller-type-font-semibold seller-color-text-slate-500 seller-spacing-mt-0-5">
                {isStoreOnline
                  ? "क्या आप दुकान को बंद (Offline) करना चाहते हैं?"
                  : "क्या आप दुकान को चालू (Online) करना चाहते हैं?"}
              </p>
            </div>

            {/* Warning Points Card */}
            <div
              className={`seller-surface-rounded-2xl seller-spacing-p-4 seller-spacing-mb-5 seller-surface-border seller-type-text-xs seller-type-leading-relaxed seller-spacing-space-y-2 ${
                isStoreOnline
                  ? "seller-type-bg-rose-50-70 seller-color-border-rose-200-70 seller-color-text-rose-950"
                  : "seller-type-bg-emerald-50-70 seller-color-border-emerald-200-70 seller-color-text-emerald-950"
              }`}
            >
              {isStoreOnline ? (
                <>
                  <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-2 seller-type-font-medium">
                    <span className="seller-color-text-rose-600 seller-type-font-bold seller-layout-shrink-0">•</span>
                    <span>
                      Customers will <strong>not be able to place new orders</strong> while your store is offline.
                    </span>
                  </div>
                  <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-2 seller-type-font-medium">
                    <span className="seller-color-text-rose-600 seller-type-font-bold seller-layout-shrink-0">•</span>
                    <span>
                      Your store badge will appear as <strong>"Offline / Closed"</strong> on the customer app.
                    </span>
                  </div>
                  <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-2 seller-type-font-medium">
                    <span className="seller-color-text-rose-600 seller-type-font-bold seller-layout-shrink-0">•</span>
                    <span>
                      Any existing pending orders must still be accepted and prepared.
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-2 seller-type-font-medium">
                    <span className="seller-color-text-emerald-700 seller-type-font-bold seller-layout-shrink-0">•</span>
                    <span>
                      Your store will be <strong>immediately visible</strong> to all nearby customers.
                    </span>
                  </div>
                  <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-2 seller-type-font-medium">
                    <span className="seller-color-text-emerald-700 seller-type-font-bold seller-layout-shrink-0">•</span>
                    <span>
                      You will receive instant alerts for incoming delivery and pickup orders.
                    </span>
                  </div>
                  <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-2 seller-type-font-medium">
                    <span className="seller-color-text-emerald-700 seller-type-font-bold seller-layout-shrink-0">•</span>
                    <span>
                      Please make sure you or your staff are ready to fulfill incoming requests.
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Action Buttons */}
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => setStatusConfirmModalOpen(false)}
                className="seller-layout-flex-1 seller-spacing-py-2-5 seller-spacing-px-4 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-type-bg-slate-50 seller-color-text-slate-700 seller-type-font-bold seller-type-text-xs seller-sm-type-text-sm seller-interaction-transition-colors seller-interaction-cursor-pointer seller-disabled-effect-opacity-50"
              >
                {isStoreOnline ? "Keep Store Open" : "Cancel"}
              </button>

              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={confirmToggleStoreStatus}
                className={`seller-layout-flex-1 seller-spacing-py-2-5 seller-spacing-px-4 seller-surface-rounded-xl seller-color-text-white seller-type-font-extrabold seller-type-text-xs seller-sm-type-text-sm seller-surface-shadow-md seller-interaction-transition-all seller-interaction-cursor-pointer seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-2 seller-disabled-effect-opacity-50 ${
                  isStoreOnline
                    ? "seller-type-bg-rose-600 seller-hover-type-bg-rose-700 seller-surface-shadow-rose-600-20 seller-active-interaction-scale-98"
                    : "seller-type-bg-emerald-600 seller-hover-type-bg-emerald-700 seller-surface-shadow-emerald-600-20 seller-active-interaction-scale-98"
                }`}
              >
                {isUpdatingStatus ? (
                  <span>Updating...</span>
                ) : isStoreOnline ? (
                  <span>Yes, Turn Offline</span>
                ) : (
                  <span>Yes, Go Online</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerPortalApp;
