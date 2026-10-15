import React, { useState, useEffect } from "react";
import type { Seller, SellerDashboardData, SellerProduct, SellerOrder } from "@/types/seller";
import {
  getStoredSeller,
  logoutSeller,
  fetchSellerDashboard,
  fetchSellerProducts,
  fetchSellerOrders,
} from "@/lib/sellerApi";
import { applySEO, PARTNER_BASE_URL, SELLER_BASE_URL } from "@/lib/seo";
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

  const isSellerHost =
    typeof window !== "undefined" &&
    ((window.location.hostname || "").toLowerCase() === "seller.mohallashop.in" ||
      (window.location.hostname || "").toLowerCase().startsWith("seller.") ||
      (window.location.hostname || "").toLowerCase().startsWith("shop."));

  const isPartnerHost =
    typeof window !== "undefined" &&
    ((window.location.hostname || "").toLowerCase() === "partner.mohallashop.in" ||
      (window.location.hostname || "").toLowerCase().startsWith("partner."));

  const isDedicatedHost = isSellerHost || isPartnerHost;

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
    const base = isSellerHost
      ? SELLER_BASE_URL
      : isPartnerHost
      ? PARTNER_BASE_URL
      : "https://mohallashop.in/seller";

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
  }, [activeScreen, isAuthModalOpen, isDedicatedHost, isPartnerHost, isSellerHost]);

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

  // 1. INTRO / WELCOME PAGE (Canonical /seller)
  if (activeScreen === "intro" || (!currentSeller && activeScreen !== "registration" && activeScreen !== "status")) {
    return (
      <>
        <SellerIntroPage
          onStartRegistration={() => navigateToScreen("registration")}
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

  // 2. REGISTRATION WIZARD (9 STEPS)
  if (activeScreen === "registration") {
    return (
      <SellerRegistration
        initialSeller={currentSeller}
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

  // Structured Sidebar Sections with SVG Icons
  const SIDEBAR_SECTIONS = [
    {
      title: "MAIN",
      items: [
        { id: "dashboard", label: "Dashboard", Icon: IconDashboard },
      ],
    },
    {
      title: "CATALOG",
      items: [
        { id: "products", label: "Products Catalog", Icon: IconPackage },
        { id: "categories", label: "Categories", Icon: IconCategories },
        { id: "inventory", label: "Inventory", Icon: IconInventory, badge: lowStockCount > 0 ? lowStockCount : undefined },
      ],
    },
    {
      title: "ORDERS",
      items: [
        { id: "orders", label: "Orders", Icon: IconOrders, badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined },
      ],
    },
    {
      title: "CUSTOMER & GROWTH",
      items: [
        { id: "customers", label: "Customers", Icon: IconUsers },
        { id: "offers", label: "Offers", Icon: IconOffers },
      ],
    },
    {
      title: "FINANCE",
      items: [
        { id: "earnings", label: "Earnings", Icon: IconEarnings },
      ],
    },
    {
      title: "BUSINESS",
      items: [
        { id: "store", label: "My Store", Icon: IconStore },
        { id: "analytics", label: "Analytics", Icon: IconAnalytics },
      ],
    },
    {
      title: "ACCOUNT",
      items: [
        { id: "documents", label: "Documents", Icon: IconDocuments },
        { id: "notifications", label: "Notifications", Icon: IconBell, badge: unreadNotifCount > 0 ? unreadNotifCount : undefined },
        { id: "settings", label: "Settings", Icon: IconSettings },
        { id: "help", label: "Help & Support", Icon: IconHelp },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex flex-col lg:flex-row antialiased">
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
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-white text-[#4A148C] flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
              M
            </div>
            <span className="font-bold text-xs sm:text-sm text-white truncate max-w-[140px] sm:max-w-[200px]">
              {seller.display_name || seller.store_name || "Seller Hub"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onBackToStore}
            className="text-xs font-semibold text-white bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
          >
            Store →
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

      {/* DESKTOP & MOBILE SIDEBAR (ADMIN PURPLE THEME) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[275px] bg-gradient-to-b from-[#4A148C] via-[#351070] to-[#240A50] text-white border-r border-purple-900/40 shadow-2xl p-4 flex flex-col justify-between transition-transform duration-200 overflow-y-auto select-none ${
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

          {/* Store Info & Live Status Bar (Below Merchant Portal & Above Dashboard) */}
          <div className="mb-3 p-3 rounded-2xl bg-white/10 border border-white/10 text-white backdrop-blur-xs shadow-xs">
            <div className="text-xs font-extrabold text-white truncate tracking-tight">
              {seller.display_name || seller.store_name || "My Store"}
            </div>
            <div className="text-[10px] text-emerald-300 font-semibold mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span>Store Active & Online</span>
            </div>
          </div>

          {/* Structured Navigation Groups */}
          <nav className="space-y-3 pt-1">
            {SIDEBAR_SECTIONS.map((section) => (
              <div key={section.title} className="space-y-0.5">
                <div className="text-[11px] font-extrabold text-purple-200/80 tracking-wider uppercase px-2.5 pt-2 pb-0.5">
                  {section.title}
                </div>

                {section.items.map((item) => {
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
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer group ${
                        isActive
                          ? "bg-white text-[#4A148C] font-extrabold shadow-md shadow-purple-950/20"
                          : "text-purple-100/90 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <ItemIcon
                          className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                            isActive ? "text-[#4A148C]" : "text-purple-200 group-hover:text-white"
                          }`}
                          size={16}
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
              </div>
            ))}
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
            onClick={onBackToStore}
            className="w-full py-2.5 px-3 rounded-xl border border-white/20 hover:bg-white/10 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <IconArrowLeft className="w-3.5 h-3.5" size={14} />
            <span>Back to MohallaShop</span>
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
      <main className="flex-1 min-w-0 p-3 sm:p-6 lg:p-8">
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
              onRefresh={() => loadData()}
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
            />
          )}

          {activeTab === "store" && (
            <SellerStoreSettings
              seller={seller}
              onRefresh={() => loadData()}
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

          {activeTab === "settings" && (
            <SellerSettings
              seller={seller}
              onRefresh={() => loadData()}
              onLogout={handleLogout}
              onNavigateTab={(tab) => setActiveTab(tab as SellerTab)}
            />
          )}

          {activeTab === "help" && (
            <SellerHelp />
          )}
        </ModuleErrorBoundary>
      </main>
    </div>
  );
};

export default SellerPortalApp;
