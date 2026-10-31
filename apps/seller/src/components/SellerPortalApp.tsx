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
        <div className="p-6 md:p-8 max-w-xl mx-auto my-8 bg-white rounded-3xl border border-slate-200/90 shadow-sm text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-2xl mx-auto mb-4 border border-amber-200">
            ⚠️
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">
            Unable to load {this.props.moduleName}
          </h3>
          <p className="text-xs text-slate-500 mb-4 max-w-md mx-auto">
            {this.state.error?.message || "A temporary issue occurred while rendering this module."}
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                if (this.props.onRetry) this.props.onRetry();
              }}
              className="px-4 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold transition-colors cursor-pointer"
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
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A] font-sans flex flex-col lg:flex-row antialiased">
      {/* Mobile Top Navigation Bar */}
      <div className="lg:hidden sticky top-0 z-40 bg-[#0B0F19] text-white border-b border-white/10 px-3 sm:px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-2 rounded-lg text-purple-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Open menu"
          >
            <IconMenu className="w-5 h-5 text-white" size={20} />
          </button>

          {/* Mobile Top Left: Shop Name, DP & Shop ID in Compact Rounded Radius Box */}
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs min-w-0">
            <div className="w-6 h-6 rounded-lg bg-white text-[#4A148C] flex items-center justify-center font-black text-[11px] shrink-0 shadow-xs overflow-hidden">
              {seller.logo_url ? (
                <img src={seller.logo_url} alt="" className="w-full h-full object-cover" />
              ) : (
                (seller.store_name?.[0]?.toUpperCase() || "B")
              )}
            </div>
            <div className="truncate">
              <div className="font-extrabold text-[11px] sm:text-xs text-white truncate max-w-[110px] sm:max-w-[150px] leading-tight">
                {seller.display_name || seller.store_name || "Seller Hub"}
              </div>
              <div className="text-[9px] font-semibold text-purple-200 leading-none mt-0.5">
                MS00{seller.shop_id || seller.id || "124"}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile Online / Offline Toggle Button */}
          <button
            type="button"
            onClick={handleToggleStoreStatus}
            className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
              isStoreOnline
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
            }`}
            title="Toggle Shop Online / Offline"
          >
            <span className={`w-2 h-2 rounded-full ${isStoreOnline ? "bg-emerald-400 animate-pulse" : "bg-rose-400"}`} />
            <span>{isStoreOnline ? "Online" : "Offline"}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-rose-300 hover:text-white hover:bg-rose-500/20 transition-colors cursor-pointer"
            title="Log Out"
          >
            <IconLogOut className="w-4 h-4" size={16} />
          </button>
        </div>
      </div>

      {/* Backdrop for mobile drawer */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-2xs lg:hidden animate-in fade-in duration-150"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* DESKTOP & MOBILE SIDEBAR (FIXED ON DESKTOP, NEVER SCROLLS OUT OF VIEW) */}
      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-[275px] bg-gradient-to-b from-[#4A148C] via-[#351070] to-[#240A50] text-white border-r border-purple-900/40 shadow-2xl p-4 flex flex-col justify-between transition-transform duration-200 overflow-y-auto select-none ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Brand Header with White Square Logo (Matching Admin Style) */}
          <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white text-[#4A148C] flex items-center justify-center font-black text-lg shrink-0 shadow-md shadow-purple-950/30">
                M
              </div>
              <div className="truncate">
                <div className="text-[15px] font-extrabold text-white tracking-tight leading-tight">
                  MohallaShop
                </div>
                <div className="text-[10px] text-purple-200 font-bold tracking-widest uppercase mt-0.5">
                  Merchant Portal
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 text-purple-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <IconClose className="w-4 h-4 text-white" size={16} />
            </button>
          </div>

          {/* Store Info & Live Status Bar with Online/Offline Toggle */}
          <div className="mb-3 p-3 rounded-2xl bg-white/10 border border-white/10 text-white backdrop-blur-xs shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="truncate">
                <div className="text-xs font-extrabold text-white truncate tracking-tight">
                  {seller.display_name || seller.store_name || "My Store"}
                </div>
                <div className={`text-[10px] font-semibold mt-0.5 flex items-center gap-1.5 ${isStoreOnline ? "text-emerald-300" : "text-rose-300"}`}>
                  <span className={`w-2 h-2 rounded-full shrink-0 ${isStoreOnline ? "bg-emerald-400 animate-pulse" : "bg-rose-400"}`} />
                  <span>{isStoreOnline ? "Online & Open" : "Offline / Closed"}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleStoreStatus}
                title={isStoreOnline ? "Switch Store to Offline" : "Switch Store to Online"}
                aria-label="Toggle store online status"
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                  isStoreOnline ? "bg-emerald-500" : "bg-white/20"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-md transform ring-0 transition duration-200 ease-in-out ${
                    isStoreOnline ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Continuous Navigation List (Without Category Headings) */}
          <nav className="space-y-1 pt-1">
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
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-150 cursor-pointer group ${
                    isActive
                      ? "bg-white text-[#4A148C] font-extrabold shadow-md shadow-purple-950/20"
                      : "text-purple-100/90 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ItemIcon
                      className={`w-[18px] h-[18px] shrink-0 transition-transform group-hover:scale-110 ${
                        isActive ? "text-[#4A148C]" : "text-purple-200 group-hover:text-white"
                      }`}
                      size={18}
                    />
                    <span className="truncate leading-snug">{item.label}</span>
                  </div>

                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                        isActive
                          ? "bg-[#5B21F5] text-white"
                          : "bg-white/20 text-white"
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
        <div className="pt-3 border-t border-white/10 space-y-2 shrink-0 mt-4">
          {/* Need Assistance Card (Matching Image 2 Reference) */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("help");
              setIsMobileSidebarOpen(false);
            }}
            className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white/10 hover:bg-white/15 transition-colors border border-white/10 text-white group cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 18v-6a9 9 0 0 1 18 0v6M3 18a3 3 0 0 0 3 3h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H4M21 18a3 3 0 0 1-3 3h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
                />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white leading-tight">Need assistance?</div>
              <div className="text-[10px] text-purple-200 truncate mt-0.5">Contact seller support</div>
            </div>
            <span className="text-purple-200 group-hover:translate-x-0.5 transition-transform text-sm font-bold">
              ›
            </span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-200 hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <IconLogOut className="w-3.5 h-3.5" size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0 lg:ml-[275px] p-3 sm:p-4 lg:p-5 lg:pt-3.5 lg:pl-4">
        {/* Desktop Top Header Bar (Matching Image 3: Standalone Search, Standalone Bell, Standalone Shop Profile — No enclosing white container behind them) */}
        <header className="hidden lg:flex items-center justify-between gap-4 mb-4 select-none">
          {/* 1. Standalone Search Bar */}
          <div className="relative flex items-center w-80 xl:w-96 bg-white rounded-xl border border-slate-200/90 shadow-2xs px-3.5 py-2 text-slate-700 focus-within:border-[#5B21F5] focus-within:ring-2 focus-within:ring-[#5B21F5]/10 transition-all">
            <IconSearch className="w-4 h-4 text-slate-400 shrink-0 mr-2.5" size={16} />
            <input
              type="text"
              placeholder="Search orders, products, customers..."
              className="w-full bg-transparent text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden"
            />
          </div>

          {/* Right Group: Standalone Notification Bell & Standalone Shop Profile */}
          <div className="flex items-center gap-3">
            {/* 2. Standalone Notification Bell */}
            <button
              type="button"
              onClick={() => setActiveTab("notifications")}
              className="relative p-2.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs text-slate-600 hover:text-[#5B21F5] hover:border-purple-200 hover:shadow-xs transition-all cursor-pointer"
              title="Notifications"
            >
              <IconBell className="w-4 h-4" size={16} />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-xs">
                4
              </span>
            </button>

            {/* 3. Standalone Shop Profile Card */}
            <div
              onClick={() => setActiveTab("settings")}
              className="bg-white rounded-xl border border-slate-200/90 shadow-2xs px-3 py-1.5 flex items-center gap-2.5 cursor-pointer hover:border-purple-200 hover:shadow-xs transition-all"
              title="Shop Settings"
            >
              <div className="w-8 h-8 rounded-full bg-[#5B21F5]/10 text-[#5B21F5] flex items-center justify-center font-black text-xs shrink-0 overflow-hidden border border-purple-200">
                {seller.logo_url ? (
                  <img src={seller.logo_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  (seller.store_name?.[0]?.toUpperCase() || "B")
                )}
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[150px]">
                  {seller.display_name || seller.store_name || "Bhanu Kirana & Daily Needs"}
                </div>
                <div className="text-[10px] font-semibold text-slate-400">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => {
              if (!isUpdatingStatus) setStatusConfirmModalOpen(false);
            }}
          />

          {/* Modal Container */}
          <div
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 p-6 animate-in zoom-in-95 duration-200"
          >
            {/* Warning Icon Badge */}
            <div className="flex justify-center mb-4">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm ${
                  isStoreOnline
                    ? "bg-rose-50 text-rose-600 border border-rose-200"
                    : "bg-emerald-50 text-emerald-600 border border-emerald-200"
                }`}
              >
                {isStoreOnline ? "⚠️" : "🟢"}
              </div>
            </div>

            {/* Modal Heading */}
            <div className="text-center mb-4">
              <h3 className="font-display font-extrabold text-lg text-slate-900 tracking-tight">
                {isStoreOnline ? "Close Store for Now?" : "Open Store for Customers?"}
              </h3>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                {isStoreOnline
                  ? "क्या आप दुकान को बंद (Offline) करना चाहते हैं?"
                  : "क्या आप दुकान को चालू (Online) करना चाहते हैं?"}
              </p>
            </div>

            {/* Warning Points Card */}
            <div
              className={`rounded-2xl p-4 mb-5 border text-xs leading-relaxed space-y-2 ${
                isStoreOnline
                  ? "bg-rose-50/70 border-rose-200/70 text-rose-950"
                  : "bg-emerald-50/70 border-emerald-200/70 text-emerald-950"
              }`}
            >
              {isStoreOnline ? (
                <>
                  <div className="flex items-start gap-2 font-medium">
                    <span className="text-rose-600 font-bold shrink-0">•</span>
                    <span>
                      Customers will <strong>not be able to place new orders</strong> while your store is offline.
                    </span>
                  </div>
                  <div className="flex items-start gap-2 font-medium">
                    <span className="text-rose-600 font-bold shrink-0">•</span>
                    <span>
                      Your store badge will appear as <strong>"Offline / Closed"</strong> on the customer app.
                    </span>
                  </div>
                  <div className="flex items-start gap-2 font-medium">
                    <span className="text-rose-600 font-bold shrink-0">•</span>
                    <span>
                      Any existing pending orders must still be accepted and prepared.
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-2 font-medium">
                    <span className="text-emerald-700 font-bold shrink-0">•</span>
                    <span>
                      Your store will be <strong>immediately visible</strong> to all nearby customers.
                    </span>
                  </div>
                  <div className="flex items-start gap-2 font-medium">
                    <span className="text-emerald-700 font-bold shrink-0">•</span>
                    <span>
                      You will receive instant alerts for incoming delivery and pickup orders.
                    </span>
                  </div>
                  <div className="flex items-start gap-2 font-medium">
                    <span className="text-emerald-700 font-bold shrink-0">•</span>
                    <span>
                      Please make sure you or your staff are ready to fulfill incoming requests.
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => setStatusConfirmModalOpen(false)}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-50"
              >
                {isStoreOnline ? "Keep Store Open" : "Cancel"}
              </button>

              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={confirmToggleStoreStatus}
                className={`flex-1 py-2.5 px-4 rounded-xl text-white font-extrabold text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 ${
                  isStoreOnline
                    ? "bg-rose-600 hover:bg-rose-700 shadow-rose-600/20 active:scale-98"
                    : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20 active:scale-98"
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
