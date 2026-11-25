import React, { useState, useEffect } from "react";
import type { Seller, SellerDashboardData, SellerProduct, SellerOrder } from "@seller/types/seller";
import {
  getStoredSeller,
  logoutSeller,
  fetchSellerDashboard,
  fetchSellerProducts,
  fetchSellerOrders,
  updateSellerStore,
} from "@seller/lib/sellerApi";
import { applySEO, SELLER_BASE_URL } from "@shared/lib/seo";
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
import { SellerPortalSkeleton } from "@shared/components/PageSkeletons";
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
        <div className="sellersellerportalapp__card-001">
          <div className="sellersellerportalapp__layout-001">
            ⚠️
          </div>
          <h3 className="sellersellerportalapp__heading-001">
            Unable to load {this.props.moduleName}
          </h3>
          <p className="sellersellerportalapp__copy-001">
            {this.state.error?.message || "A temporary issue occurred while rendering this module."}
          </p>
          <div className="sellersellerportalapp__layout-002">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                if (this.props.onRetry) this.props.onRetry();
              }}
              className="sellersellerportalapp__action-button-001"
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
      setIsStoreOnline(currentSeller.is_open !== 0);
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

  useEffect(() => {
    const expired = (event: Event) => {
      if ((event as CustomEvent).detail.startsWith("/seller/")) handleLogout();
    };
    window.addEventListener("MohallShop:session_expired", expired);
    return () => window.removeEventListener("MohallShop:session_expired", expired);
  }, []);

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
    <div className="sellersellerportalapp__layout-003">
      {/* Mobile Top Navigation Bar */}
      <div className="sellersellerportalapp__layout-004">
        <div className="sellersellerportalapp__layout-005">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="sellersellerportalapp__primary-button-001"
            aria-label="Open menu"
          >
            <IconMenu className="sellersellerportalapp__iconmenu-001" size={20} />
          </button>

          {/* Mobile Top Left: Shop Name, DP & Shop ID in Compact Rounded Radius Box */}
          <div className="sellersellerportalapp__layout-006">
            <div className="sellersellerportalapp__layout-007">
              {seller.logo_url ? (
                <img src={seller.logo_url} alt="" className="sellersellerportalapp__image-001" />
              ) : (
                (seller.store_name?.[0]?.toUpperCase() || "B")
              )}
            </div>
            <div className="sellersellerportalapp__container-001">
              <div className="sellersellerportalapp__container-002">
                {seller.display_name || seller.store_name || "Seller Hub"}
              </div>
              <div className="sellersellerportalapp__container-003">
                MS00{seller.shop_id || seller.id || "124"}
              </div>
            </div>
          </div>
        </div>

        <div className="sellersellerportalapp__layout-008">
          {/* Mobile Online / Offline Toggle Button */}
          <button
            type="button"
            onClick={handleToggleStoreStatus}
            className={`sellersellerportalapp__action-button-002 ${
              isStoreOnline
                ? "sellersellerportalapp__success-button-001"
                : "sellersellerportalapp__danger-button-001"
            }`}
            title="Toggle Shop Online / Offline"
          >
            <span className={`sellersellerportalapp__status-badge-001 ${isStoreOnline ? "sellersellerportalapp__text-001" : "sellersellerportalapp__text-002"}`} />
            <span>{isStoreOnline ? "Online" : "Offline"}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="sellersellerportalapp__danger-button-002"
            title="Log Out"
          >
            <IconLogOut className="sellersellerportalapp__iconlogout-001" size={16} />
          </button>
        </div>
      </div>

      {/* Backdrop for mobile drawer */}
      {isMobileSidebarOpen && (
        <div
          className="sellersellerportalapp__overlay-001 backdrop-blur-2xs animate-in fade-in"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* DESKTOP & MOBILE SIDEBAR (FIXED ON DESKTOP, NEVER SCROLLS OUT OF VIEW) */}
      <aside
        className={`sellersellerportalapp__sidebar-001 ${
          isMobileSidebarOpen ? "sellersellerportalapp__sidebar-002" : "sellersellerportalapp__sidebar-003"
        }`}
      >
        <div>
          {/* Brand Header with White Square Logo (Matching Admin Style) */}
          <div className="sellersellerportalapp__layout-009">
            <div className="sellersellerportalapp__layout-010">
              <div className="sellersellerportalapp__layout-011">
                M
              </div>
              <div className="sellersellerportalapp__container-001">
                <div className="sellersellerportalapp__container-004">
                  MohallaShop
                </div>
                <div className="sellersellerportalapp__container-005">
                  Merchant Portal
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="sellersellerportalapp__primary-button-002"
            >
              <IconClose className="sellersellerportalapp__iconclose-001" size={16} />
            </button>
          </div>

          {/* Store Info & Live Status Bar with Online/Offline Toggle */}
          <div className="sellersellerportalapp__container-006">
            <div className="sellersellerportalapp__layout-012">
              <div className="sellersellerportalapp__container-001">
                <div className="sellersellerportalapp__container-007">
                  {seller.display_name || seller.store_name || "My Store"}
                </div>
                <div className={`sellersellerportalapp__layout-013 ${isStoreOnline ? "sellersellerportalapp__container-008" : "sellersellerportalapp__container-009"}`}>
                  <span className={`sellersellerportalapp__status-badge-002 ${isStoreOnline ? "sellersellerportalapp__text-001" : "sellersellerportalapp__text-002"}`} />
                  <span>{isStoreOnline ? "Online & Open" : "Offline / Closed"}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleStoreStatus}
                title={isStoreOnline ? "Switch Store to Offline" : "Switch Store to Online"}
                aria-label="Toggle store online status"
                className={`sellersellerportalapp__action-button-003 ${
                  isStoreOnline ? "sellersellerportalapp__success-button-002" : "sellersellerportalapp__action-button-004"
                }`}
              >
                <span
                  className={`sellersellerportalapp__status-badge-003 ${
                    isStoreOnline ? "sellersellerportalapp__text-003" : "sellersellerportalapp__text-004"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Continuous Navigation List (Without Category Headings) */}
          <nav className="sellersellerportalapp__navigation-001">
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
                  className={`sellersellerportalapp__action-button-005 ${
                    isActive
                      ? "sellersellerportalapp__primary-button-003"
                      : "sellersellerportalapp__primary-button-004"
                  }`}
                >
                  <div className="sellersellerportalapp__layout-010">
                    <ItemIcon
                      className={`sellersellerportalapp__itemicon-001 ${
                        isActive ? "sellersellerportalapp__itemicon-002" : "sellersellerportalapp__itemicon-003"
                      }`}
                      size={18}
                    />
                    <span className="sellersellerportalapp__text-005">{item.label}</span>
                  </div>

                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`sellersellerportalapp__status-badge-004 py-0.2 ${
                        isActive
                          ? "sellersellerportalapp__text-006"
                          : "sellersellerportalapp__text-007"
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
        <div className="sellersellerportalapp__container-010">
          {/* Need Assistance Card (Matching Image 2 Reference) */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("help");
              setIsMobileSidebarOpen(false);
            }}
            className="sellersellerportalapp__action-button-006"
          >
            <div className="sellersellerportalapp__layout-014">
              <svg className="sellersellerportalapp__icon-001" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 18v-6a9 9 0 0 1 18 0v6M3 18a3 3 0 0 0 3 3h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H4M21 18a3 3 0 0 1-3 3h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
                />
              </svg>
            </div>
            <div className="sellersellerportalapp__container-011">
              <div className="sellersellerportalapp__container-012">Need assistance?</div>
              <div className="sellersellerportalapp__container-013">Contact seller support</div>
            </div>
            <span className="sellersellerportalapp__text-008">
              ›
            </span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="sellersellerportalapp__danger-button-003"
          >
            <IconLogOut className="sellersellerportalapp__iconlogout-002" size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="sellersellerportalapp__main-001">
        {/* Desktop Top Header Bar (Matching Image 3: Standalone Search, Standalone Bell, Standalone Shop Profile — No enclosing white container behind them) */}
        <header className="sellersellerportalapp__header-001">
          {/* 1. Standalone Search Bar */}
          <div className="sellersellerportalapp__card-002">
            <IconSearch className="sellersellerportalapp__iconsearch-001" size={16} />
            <input
              type="text"
              placeholder="Search orders, products, customers..."
              className="sellersellerportalapp__form-field-001"
            />
          </div>

          {/* Right Group: Standalone Notification Bell & Standalone Shop Profile */}
          <div className="sellersellerportalapp__layout-015">
            {/* 2. Standalone Notification Bell */}
            <button
              type="button"
              onClick={() => setActiveTab("notifications")}
              className="sellersellerportalapp__primary-button-005"
              title="Notifications"
            >
              <IconBell className="sellersellerportalapp__iconbell-001" size={16} />
              <span className="sellersellerportalapp__status-badge-005">
                4
              </span>
            </button>

            {/* 3. Standalone Shop Profile Card */}
            <div
              onClick={() => setActiveTab("settings")}
              className="sellersellerportalapp__card-003"
              title="Shop Settings"
            >
              <div className="sellersellerportalapp__pill-001">
                {seller.logo_url ? (
                  <img src={seller.logo_url} alt="" className="sellersellerportalapp__image-001" />
                ) : (
                  (seller.store_name?.[0]?.toUpperCase() || "B")
                )}
              </div>
              <div className="sellersellerportalapp__container-014">
                <div className="sellersellerportalapp__container-015">
                  {seller.display_name || seller.store_name || "Bhanu Kirana & Daily Needs"}
                </div>
                <div className="sellersellerportalapp__container-016">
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
        <div className="sellersellerportalapp__overlay-002">
          {/* Backdrop */}
          <div
            className="sellersellerportalapp__overlay-003 animate-in fade-in"
            onClick={() => {
              if (!isUpdatingStatus) setStatusConfirmModalOpen(false);
            }}
          />

          {/* Modal Container */}
          <div
            role="dialog"
            aria-modal="true"
            className="sellersellerportalapp__card-004 animate-in zoom-in-95"
          >
            {/* Warning Icon Badge */}
            <div className="sellersellerportalapp__layout-016">
              <div
                className={`sellersellerportalapp__layout-017 ${
                  isStoreOnline
                    ? "sellersellerportalapp__container-017"
                    : "sellersellerportalapp__container-018"
                }`}
              >
                {isStoreOnline ? "⚠️" : "🟢"}
              </div>
            </div>

            {/* Modal Heading */}
            <div className="sellersellerportalapp__container-019">
              <h3 className="sellersellerportalapp__heading-002">
                {isStoreOnline ? "Close Store for Now?" : "Open Store for Customers?"}
              </h3>
              <p className="sellersellerportalapp__copy-002">
                {isStoreOnline
                  ? "क्या आप दुकान को बंद (Offline) करना चाहते हैं?"
                  : "क्या आप दुकान को चालू (Online) करना चाहते हैं?"}
              </p>
            </div>

            {/* Warning Points Card */}
            <div
              className={`sellersellerportalapp__container-020 ${
                isStoreOnline
                  ? "sellersellerportalapp__container-021"
                  : "sellersellerportalapp__container-022"
              }`}
            >
              {isStoreOnline ? (
                <>
                  <div className="sellersellerportalapp__layout-018">
                    <span className="sellersellerportalapp__text-009">•</span>
                    <span>
                      Customers will <strong>not be able to place new orders</strong> while your store is offline.
                    </span>
                  </div>
                  <div className="sellersellerportalapp__layout-018">
                    <span className="sellersellerportalapp__text-009">•</span>
                    <span>
                      Your store badge will appear as <strong>"Offline / Closed"</strong> on the customer app.
                    </span>
                  </div>
                  <div className="sellersellerportalapp__layout-018">
                    <span className="sellersellerportalapp__text-009">•</span>
                    <span>
                      Any existing pending orders must still be accepted and prepared.
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="sellersellerportalapp__layout-018">
                    <span className="sellersellerportalapp__text-010">•</span>
                    <span>
                      Your store will be <strong>immediately visible</strong> to all nearby customers.
                    </span>
                  </div>
                  <div className="sellersellerportalapp__layout-018">
                    <span className="sellersellerportalapp__text-010">•</span>
                    <span>
                      You will receive instant alerts for incoming delivery and pickup orders.
                    </span>
                  </div>
                  <div className="sellersellerportalapp__layout-018">
                    <span className="sellersellerportalapp__text-010">•</span>
                    <span>
                      Please make sure you or your staff are ready to fulfill incoming requests.
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Action Buttons */}
            <div className="sellersellerportalapp__layout-015">
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => setStatusConfirmModalOpen(false)}
                className="sellersellerportalapp__action-button-007"
              >
                {isStoreOnline ? "Keep Store Open" : "Cancel"}
              </button>

              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={confirmToggleStoreStatus}
                className={`sellersellerportalapp__action-button-008 ${
                  isStoreOnline
                    ? "sellersellerportalapp__danger-button-004"
                    : "sellersellerportalapp__success-button-003"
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
