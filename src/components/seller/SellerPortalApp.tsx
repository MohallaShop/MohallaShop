import React, { useState, useEffect } from "react";
import type { Seller, SellerDashboardData, SellerProduct, SellerOrder } from "@/types/seller";
import {
  getStoredSeller,
  logoutSeller,
  fetchSellerDashboard,
  fetchSellerProducts,
  fetchSellerOrders,
} from "@/lib/sellerApi";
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

  const [activeScreen, setActiveScreen] = useState<"intro" | "registration" | "dashboard" | "status">(() => {
    const s = getStoredSeller();
    if (!s || (s.full_name === "Ramesh Sharma" && s.mobile === "9826011223")) {
      return initialMode === "registration" ? "registration" : "intro";
    }
    if (s.status === "approved") return "dashboard";
    if (s.status === "draft") return "registration";
    return "status";
  });

  const [activeTab, setActiveTab] = useState<SellerTab>("dashboard");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(initialMode === "login");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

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
      setActiveScreen("dashboard");
    } else if (seller.status === "draft") {
      setActiveScreen("registration");
    } else {
      setActiveScreen("status");
    }
    loadData(seller);
  };

  const handleLogout = () => {
    logoutSeller();
    setCurrentSeller(null);
    setActiveScreen("intro");
    setDashboardData(null);
    setProducts([]);
    setOrders([]);
  };

  // 1. INTRO / WELCOME PAGE
  if (activeScreen === "intro" || (!currentSeller && activeScreen !== "registration" && activeScreen !== "status")) {
    return (
      <>
        <SellerIntroPage
          onStartRegistration={() => {
            setActiveScreen("registration");
          }}
          onLogin={() => setIsAuthModalOpen(true)}
          onCheckStatus={() => {
            if (currentSeller) {
              setActiveScreen("status");
            } else {
              setIsAuthModalOpen(true);
            }
          }}
          onBackToStore={onBackToStore}
          onAuthSuccess={handleAuthSuccess}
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
            setActiveScreen("dashboard");
          } else {
            setActiveScreen("status");
          }
          loadData(seller);
        }}
        onExit={() => setActiveScreen(currentSeller ? "dashboard" : "intro")}
      />
    );
  }

  // 3. APPLICATION STATUS TRACKER
  if (activeScreen === "status") {
    return (
      <SellerApplicationStatus
        seller={currentSeller}
        onContinueRegistration={() => setActiveScreen("registration")}
        onGoToDashboard={() => setActiveScreen("dashboard")}
        onLogout={handleLogout}
        onBackToStore={onBackToStore}
      />
    );
  }

  // 4. APPROVED SELLER PORTAL - STRICT GUARD
  if (!currentSeller) {
    return (
      <>
        <SellerIntroPage
          onStartRegistration={() => setActiveScreen("registration")}
          onLogin={() => setIsAuthModalOpen(true)}
          onCheckStatus={() => setIsAuthModalOpen(true)}
          onBackToStore={onBackToStore}
          onAuthSuccess={handleAuthSuccess}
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

  const pendingOrdersCount = orders.filter((o) => o.status === "new" || o.status === "accepted").length;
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
      <div className="lg:hidden sticky top-0 z-40 bg-white border-b border-[#E2E8F0] px-3 sm:px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-2 rounded-lg text-[#475569] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            aria-label="Open menu"
          >
            <IconMenu className="w-5 h-5" size={20} />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center shrink-0">
              <IconStore className="w-3.5 h-3.5" size={14} />
            </div>
            <span className="font-bold text-xs sm:text-sm text-[#0F172A] truncate max-w-[140px] sm:max-w-[200px]">
              {seller.display_name || seller.store_name || "Seller Hub"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onBackToStore}
            className="text-xs font-semibold text-[#5B21F5] bg-[#EDE9FE] hover:bg-[#DDD6FE] px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
          >
            Store →
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            title="Log Out"
          >
            <IconLogOut className="w-4 h-4" size={16} />
          </button>
        </div>
      </div>

      {/* Backdrop for mobile drawer */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-2xs lg:hidden animate-in fade-in duration-150"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* DESKTOP & MOBILE SIDEBAR (260px) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-[#E2E8F0] p-4 flex flex-col justify-between transition-transform duration-200 overflow-y-auto ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="flex items-center justify-between px-2.5 py-2 mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center shrink-0">
                <IconStore className="w-4 h-4" size={16} />
              </div>
              <div>
                <div className="font-bold text-sm text-[#0F172A] leading-tight">
                  MohallaShop
                </div>
                <div className="text-[10px] text-[#5B21F5] font-semibold">Merchant Portal</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
            >
              <IconClose className="w-4 h-4" size={16} />
            </button>
          </div>

          {/* Structured Navigation Groups */}
          <nav className="space-y-3 pt-1">
            {SIDEBAR_SECTIONS.map((section) => (
              <div key={section.title} className="space-y-0.5">
                <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider px-2.5 pt-2 pb-0.5">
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
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-[#EDE9FE] text-[#5B21F5] font-bold shadow-2xs"
                          : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <ItemIcon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#5B21F5]" : "text-[#64748B]"}`} size={16} />
                        <span>{item.label}</span>
                      </div>

                      {item.badge !== undefined && item.badge > 0 && (
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                            isActive
                              ? "bg-[#5B21F5] text-white"
                              : "bg-[#F1F5F9] text-[#5B21F5]"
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

        {/* Sidebar Bottom: Store Status, Switch/Logout & Back to Store */}
        <div className="pt-3 border-t border-[#E2E8F0] space-y-2 shrink-0 mt-4">
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-xs font-bold text-[#0F172A] truncate">
              {seller.display_name || seller.store_name || "My Store"}
            </div>
            <div className="text-[10px] text-[#16A34A] font-semibold mt-0.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
              Store Active & Online
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToStore}
            className="w-full py-2 px-3 rounded-lg border border-[#CBD5E1] hover:bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A] text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <IconArrowLeft className="w-3.5 h-3.5" size={14} />
            <span>Back to MohallaShop</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-lg hover:bg-red-50 text-red-600 text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <IconLogOut className="w-3.5 h-3.5" size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0 p-3 sm:p-6 lg:p-8">
        {/* Dynamic Screen/Tab Routing */}
        {activeTab === "dashboard" && (
          <SellerDashboard
            data={dashboardData}
            onNavigate={(tab) => setActiveTab(tab)}
            isLoading={isLoading}
            onRefresh={() => loadData()}
          />
        )}

        {activeTab === "products" && (
          <SellerProducts
            shopId={seller.shop_id || 1}
            initialProducts={products}
            onProductsUpdated={() => loadData()}
          />
        )}

        {activeTab === "categories" && (
          <SellerCategories
            shopId={seller.shop_id || 1}
            sellerProducts={products}
          />
        )}

        {activeTab === "inventory" && (
          <SellerInventory
            shopId={seller.shop_id || 1}
            initialProducts={products}
            onInventoryUpdated={() => loadData()}
          />
        )}

        {activeTab === "orders" && (
          <SellerOrders
            shopId={seller.shop_id || 1}
            initialOrders={orders}
            onOrdersUpdated={() => loadData()}
          />
        )}

        {activeTab === "customers" && (
          <SellerCustomers
            shopId={seller.shop_id || 1}
            orders={orders}
          />
        )}

        {activeTab === "offers" && (
          <SellerOffers
            shopId={seller.shop_id || 1}
            products={products}
          />
        )}

        {activeTab === "earnings" && (
          <SellerEarnings
            shopId={seller.shop_id || 1}
            seller={seller}
          />
        )}

        {activeTab === "store" && (
          <SellerStoreSettings
            seller={seller}
            onUpdated={(updated) => {
              setCurrentSeller(updated);
            }}
          />
        )}

        {activeTab === "analytics" && (
          <SellerAnalytics
            shopId={seller.shop_id || 1}
            orders={orders}
            products={products}
          />
        )}

        {activeTab === "documents" && (
          <SellerDocuments
            seller={seller}
            onDocumentsUpdated={() => loadData()}
          />
        )}

        {activeTab === "notifications" && (
          <SellerNotifications
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === "settings" && (
          <SellerSettings
            seller={seller}
            onUpdated={(updated) => {
              setCurrentSeller(updated);
            }}
            onLogout={handleLogout}
          />
        )}

        {activeTab === "help" && (
          <SellerHelp
            seller={seller}
          />
        )}
      </main>
    </div>
  );
};

export default SellerPortalApp;
