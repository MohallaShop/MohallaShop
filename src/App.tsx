import { useState, useEffect, useCallback, useRef } from "react";
import {
  CATEGORIES,
  SHOPS,
  DEALS_DATA,
  ALL_SEARCH_PRODUCTS,
  matchesCategory as matchesCategoryData,
  findShopByIdOrSlug,
  slugifyShop,
} from "@/data/mockData";
import logoImg from "@/imports/mohallashop.jpg";
import heroGraphicImg from "@/imports/hero-banner.jpg";
import mohallaBgImg from "@/imports/mohalla_bg.jpg";
import mohallaRiderImg from "@/imports/mohalla_rider.png";
import mohallaPhoneImg from "@/imports/mohalla_phone.png";
import AppSidebar from "@/components/Sidebar";
import AppHeader from "@/components/Header";
import SearchPage from "@/components/SearchPage";
import AccountPages from "@/components/AccountPages";
import AllShopsPage from "@/components/AllShopsPage";
import Deals from "./components/Deals";
import HomeCategoriesSection, { type CategoryTileItem } from "@/components/HomeCategoriesSection";
import CategoryDetailModal from "@/components/CategoryDetailModal";
import BestsellersGrid from "@/components/BestsellersGrid";
import HomeShowcases from "./components/HomeShowcases";
import HomeHeroCarousel from "./components/HomeHeroCarousel";
import CategoryProductsCarousel from "@/components/CategoryProductsCarousel";
import ShopPage from "./components/ShopPage";
import { applySEO, getShopPageSEO, getCategoryPageSEO, getBreadcrumbJsonLd, MAIN_BASE_URL, SELLER_BASE_URL, PARTNER_BASE_URL } from "@/lib/seo";

const CATEGORY_CHIP_META: Record<string, { label: string; emoji: string }> = {
  all: { label: "All", emoji: "✨" },
  grocery: { label: "Grocery", emoji: "🧺" },
  "fruits-veg": { label: "Fruits & Veg", emoji: "🍎" },
  dairy: { label: "Dairy & Milk", emoji: "🥛" },
  "atta-dal": { label: "Atta, Rice & Dal", emoji: "🌾" },
  bakery: { label: "Bakery", emoji: "🍞" },
  snacks: { label: "Snacks", emoji: "🍿" },
  "oil-masala": { label: "Oil & Masale", emoji: "🌶️" },
  "personal-care": { label: "Personal Care", emoji: "🧴" },
  household: { label: "Pooja & Cleaning", emoji: "🪔" },
  medicines: { label: "Medicines", emoji: "💊" },
  "meat-fish": { label: "Eggs & Meat", emoji: "🥚" },
  "pet-care": { label: "Pet Care", emoji: "🐾" },
  electronics: { label: "Electronics", emoji: "🎧" },
};
import LocationModal from "./components/LocationModal";
import DeliveryStatusBanner from "./components/DeliveryStatusBanner";
import ProductCard from "./components/ProductCard";
import ProductCardImage from "./components/ProductCardImage";
import AddToCartButton from "./components/AddToCartButton";
import CartPage from "./components/CartPage";
import CartIcon from "./components/CartIcon";
import PaymentPage from "./components/PaymentPage";
import BackButton from "./components/BackButton";
import type { DeliverySelection } from "./components/DeliveryOptionsSelector";
import type { PaymentMethod } from "@/lib/payment";
import type { Coupon } from "./components/CouponSection";
import OrderConfirmationPage from "./components/OrderConfirmationPage";
import OrderTrackingPage from "./components/OrderTrackingPage";
import ActiveOrderFloatingBar from "./components/ActiveOrderFloatingBar";
import OrderDetailModal from "./components/OrderDetailModal";
import OrderDetailsPage from "./components/OrderDetailsPage";
import ComboOffersPage from "./components/ComboOffersPage";
import CategoriesPage from "./components/CategoriesPage";
import CategoryRisingPanel from "./components/CategoryRisingPanel";
import { TOP_NAV_CATEGORIES } from "./components/CategoryNavigation";
import ProductListingPage from "./components/ProductListingPage";
import Footer from "./components/Footer";
import NotFoundPage from "./components/NotFoundPage";
import PolicyModal, { type PolicyTab } from "./components/PolicyModal";
import PartnerPortalModal from "./components/PartnerPortalModal";
import { SellerPortalApp } from "./components/seller/SellerPortalApp";
import { AdminPortalApp } from "./components/admin/AdminPortalApp";
import { RiderPortalApp } from "./components/rider/RiderPortalApp";
import {
  apiFetchCart,
  apiAddToCart,
  apiUpdateCartQty,
  apiRemoveFromCart,
  apiClearCart,
  apiFetchAddresses,
} from "@/lib/api";
import {
  mergeCartItems,
  addItemToCart,
  removeItemFromCart,
  updateItemQtyInCart,
} from "@/lib/cartUtils";
import {
  Categories as HomeCategories,
  ShopCards as HomeShopCards,
} from "@/components/HomeSections";
import AppCartBar from "@/components/CartBar";
import { BottomNavBar } from "@/components/BottomNavBar";
import TopProgressBar, { startTopProgress, doneTopProgress } from "@/components/TopProgressBar";
import {
  ShopSkeleton,
  AccountSkeleton,
  AllShopsSkeleton,
  SearchSkeleton,
  HomePageSkeleton,
  FullPageSkeleton,
} from "@/components/PageSkeletons";
import useIsMobile from "@/hooks/useIsMobile";
import useScrollDirection from "@/hooks/useScrollDirection";
import type { AccountSection, Address, CartItem, OrderRecord, Shop, User, View } from "@/types";
import { supabase } from "@/lib/supabase";
import {
  reverseGeocodeToEnglish,
  getDetailedLocationFromCoords,
  cleanEnglishAddress,
  isRawCoordinate,
  DEFAULT_ENGLISH_ADDRESS,
} from "@/lib/location";
const LOGO_STYLE: React.CSSProperties = {};
const AUTH_SESSION_KEY = "mohallamart.auth.session";
const AUTH_SESSION_DAYS = 28;
const MAX_SAFE_TIMEOUT = 2147483647; // 2^31 - 1 (~24.85 days)

type StoredAuthSession = {
  user: User;
  token: string;
  expiresAt: number;
};

function readAuthSession(): StoredAuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as StoredAuthSession;
    if (!session.user || !session.token || session.expiresAt <= Date.now()) {
      localStorage.removeItem(AUTH_SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    localStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
}

function createAuthToken(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const PROFILES_STORAGE_KEY = "mohallamart.user_profiles";

function getStoredProfile(userId: string): Partial<User> | null {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return null;
    const profiles = JSON.parse(raw);
    return profiles[userId] || null;
  } catch {
    return null;
  }
}

function saveStoredProfile(userId: string, profile: User) {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    const profiles = raw ? JSON.parse(raw) : {};
    profiles[userId] = profile;
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch { }
}

function getInitialSupabaseUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    // 1. Check custom session first
    const customSession = readAuthSession();
    if (customSession?.user?.id) {
      return customSession.user;
    }

    // 2. Check Supabase persisted auth token in localStorage synchronously
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith("sb-") && key.endsWith("-auth-token"))) {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          const supaUser = parsed?.user || parsed?.currentSession?.user;
          if (supaUser?.id) {
            const cachedProfile = getStoredProfile(supaUser.id);
            const userMeta = supaUser.user_metadata || {};
            const supaEmail = supaUser.email || "";
            return {
              id: supaUser.id,
              email: supaEmail,
              name: userMeta.name || cachedProfile?.name || supaEmail.split("@")[0] || "Customer",
              mobile: userMeta.mobile || cachedProfile?.mobile || "",
              avatar: userMeta.avatar || cachedProfile?.avatar || "",
            };
          }
        }
      }
    }
  } catch (e) {
    console.warn("Could not read initial Supabase session synchronously:", e);
  }
  return null;
}

function hasPotentialAuthSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (localStorage.getItem(AUTH_SESSION_KEY)) return true;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith("sb-") && key.endsWith("-auth-token"))) {
        return true;
      }
    }
  } catch { }
  return false;
}

function getStoredProfileByEmail(email: string): Partial<User> | null {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return null;
    const profiles = JSON.parse(raw);
    const clean = email.trim().toLowerCase();
    for (const key of Object.keys(profiles)) {
      if (profiles[key]?.email?.toLowerCase() === clean) {
        return profiles[key];
      }
    }
    return null;
  } catch {
    return null;
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────
// ─── Icons ────────────────────────────────────────────────────────────────────
function Icon({ name }: { name: string }) {
  const icons: Record<string, string> = {
    home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    shop: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z",
    grid: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
    orders:
      "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
    heart:
      "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
    wallet:
      "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
    credit:
      "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    sub: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
    refer:
      "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
    seller:
      "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
    support:
      "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z",
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-5 h-5"
    >
      {(icons[name] || "")
        .split("M")
        .filter(Boolean)
        .map((d, i) => (
          <path key={i} d={"M" + d} />
        ))}
    </svg>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { icon: "home", label: "Home", active: true },
  { icon: "shop", label: "Browse Shops" },
  { icon: "grid", label: "Categories" },
  { icon: "orders", label: "My Orders" },
  { icon: "heart", label: "Favourites" },
  { icon: "wallet", label: "Wallet" },
  { icon: "credit", label: "Credits & Loans", badge: "New" },
  { icon: "sub", label: "Subscriptions" },
  { icon: "seller", label: "Become a Seller" },
  { icon: "support", label: "Support" },
];

const SIDEBAR_COLLAPSED = 52;
const SIDEBAR_EXPANDED = 220;

function SidebarCategories({ expanded }: { expanded: boolean }) {
  const [active, setActive] = useState(0);
  return (
    <div className="border-t border-[#E4E0F5] pt-2 pb-2">
      {expanded && (
        <div className="px-4 py-1 text-[9px] font-bold text-[#7C6FA0] uppercase tracking-wider">
          Categories
        </div>
      )}
      {CATEGORIES.map((cat, i) => (
        <button
          key={i}
          onClick={() => setActive(i)}
          title={!expanded ? cat.label.replace("\n", " ") : undefined}
          className={`w-full flex items-center transition-all duration-200 relative ${active === i ? "text-[#5B21F5]" : "text-[#7C6FA0] hover:text-[#5B21F5]"}`}
        >
          {active === i && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#5B21F5] rounded-r-full" />
          )}
          <span
            style={{ width: SIDEBAR_COLLAPSED, minWidth: SIDEBAR_COLLAPSED }}
            className={`flex items-center justify-center py-2.5 text-lg transition-colors ${active === i ? "bg-[#EDE9FE]" : "hover:bg-[#F0EEFF]"}`}
          >
            {cat.emoji === "•••" ? (
              <span className="text-xs font-bold">•••</span>
            ) : (
              cat.emoji
            )}
          </span>
          {expanded && (
            <span className="flex-1 text-left py-2.5 pr-3 text-xs font-medium whitespace-nowrap animate-fade-in leading-tight">
              {cat.label.replace("\n", " ")}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function Sidebar({
  expanded,
  onToggle,
  isMobile,
}: {
  expanded: boolean;
  onToggle: () => void;
  isMobile: boolean;
}) {
  return (
    <>
      {/* Backdrop - show on mobile when expanded */}
      {expanded && isMobile && (
        <div className="fixed inset-0 z-20 bg-black/20" onClick={onToggle} />
      )}

      <aside
        style={
          isMobile
            ? {
              width: SIDEBAR_EXPANDED,
              transform: expanded ? "translateX(0)" : "translateX(-120%)",
            }
            : { width: expanded ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED }
        }
        className="fixed top-16 left-0 h-[calc(100%-4rem)] bg-white border-r border-[#E4E0F5] z-30 flex flex-col transition-all duration-300 overflow-hidden"
      >
        {/* Hamburger toggle row - fixed at top, no logo here */}
        <div className="h-16 flex items-center border-b border-[#E4E0F5] flex-shrink-0">
          <button
            onClick={onToggle}
            style={{ width: SIDEBAR_COLLAPSED, minWidth: SIDEBAR_COLLAPSED }}
            className="flex items-center justify-center h-full text-[#7C6FA0] hover:text-[#5B21F5] hover:bg-[#F0EEFF] transition-colors flex-shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="w-5 h-5"
            >
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            </svg>
          </button>
          {expanded && (
            <span className="font-display font-bold text-[#1A1A2E] text-sm whitespace-nowrap animate-fade-in">
              Menu
            </span>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-2 overflow-y-auto overflow-x-hidden flex flex-col">
          <div>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                title={!expanded ? item.label : undefined}
                className={`w-full flex items-center transition-all duration-200 relative group ${item.active ? "text-[#5B21F5]" : "text-[#7C6FA0] hover:text-[#5B21F5]"}`}
              >
                {item.active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-7 bg-[#5B21F5] rounded-r-full" />
                )}
                <span
                  style={{
                    width: SIDEBAR_COLLAPSED,
                    minWidth: SIDEBAR_COLLAPSED,
                  }}
                  className={`flex items-center justify-center py-3 transition-colors ${item.active ? "bg-[#EDE9FE]" : "hover:bg-[#F0EEFF]"}`}
                >
                  <Icon name={item.icon} />
                </span>
                {expanded && (
                  <span className="flex-1 flex items-center justify-between pr-3 py-3 text-sm font-medium whitespace-nowrap animate-fade-in">
                    {item.label}
                    {item.badge && (
                      <span className="text-[9px] font-bold bg-[#5B21F5] text-white px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </span>
                )}
              </button>
            ))}
          </div>
        </nav>
      </aside>
    </>
  );
}

// ─── Profile Dropdown ─────────────────────────────────────────────────────────
const PROFILE_MENU = [
  { icon: "👤", label: "Personal Information" },
  { icon: "📦", label: "My Orders & Tracking" },
  { icon: "🛍️", label: "Saved Ration Basket" },
  { icon: "🛡️", label: "Security & Privacy" },
  { icon: "🎧", label: "Help & Support" },
  { icon: "❓", label: "FAQ & Policies" },
];

function ProfileDropdown({
  user,
  onClose,
  onSignOut,
}: {
  user: User | null;
  onClose: () => void;
  onSignOut?: () => void;
}) {
  const displayName = user?.name || (user?.email ? user.email.split("@")[0] : "Customer");
  const displayContact = user?.mobile ? `+91 ${user.mobile}` : (user?.email || "");
  const avatarInitial = (displayName || "C").charAt(0).toUpperCase();

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute right-0 top-12 z-50 w-72 bg-white rounded-2xl shadow-2xl border border-[#E4E0F5] overflow-hidden">
        <div className="flex items-center gap-4 px-5 py-5">
          <div className="w-14 h-14 rounded-full bg-[#1A1A2E] flex items-center justify-center text-white text-xl font-bold flex-shrink-0 overflow-hidden">
            {user?.avatar ? (
              <img src={user.avatar} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              avatarInitial
            )}
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-[#1A1A2E] text-base truncate">
              {displayName}
            </div>
            <div className="text-sm text-[#7C6FA0] mt-0.5 truncate">{displayContact}</div>
          </div>
        </div>
        <div className="h-px bg-[#E4E0F5] mx-4" />
        <div className="py-2">
          {PROFILE_MENU.map((item) => (
            <button
              key={item.label}
              className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-[#F0EEFF] transition-colors text-left group"
            >
              <span className="text-xl w-6 text-center">{item.icon}</span>
              <span className="text-sm font-semibold text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors">
                {item.label}
              </span>
            </button>
          ))}
          <div className="h-px bg-[#E4E0F5] mx-4 my-1" />
          <button
            onClick={onSignOut}
            className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-red-50 transition-colors text-left cursor-pointer"
          >
            <span className="text-xl w-6 text-center">🚪</span>
            <span className="text-sm font-semibold text-red-500">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}



// ─── Header ───────────────────────────────────────────────────────────────────
function Header({
  sidebarWidth,
  onBack,
  onCartClick,
  view,
  cartCount,
  user,
  onSignIn,
  onSignOut,
  isMobile,
  onMenuOpen,
  onRequestLocation,
  locationStatus,
}: {
  sidebarWidth: number;
  onBack?: () => void;
  onCartClick: () => void;
  view: View;
  cartCount: number;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  isMobile: boolean;
  onMenuOpen: () => void;
  onRequestLocation: () => void;
  locationStatus: "idle" | "granted" | "denied";
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  return (
    <header
      className="fixed top-0 right-0 z-20 h-16 bg-white border-b border-[#E4E0F5] flex items-center px-4 gap-3 transition-all duration-300"
      style={{ left: 0 }}
    >
      {/* Logo always in header */}
      {view === "home" ? (
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={onMenuOpen}
            className="hidden md:flex p-2 rounded-xl hover:bg-[#F0EEFF] transition-colors text-[#7C6FA0] flex-shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="w-5 h-5"
            >
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            </svg>
          </button>
          <img
            src={logoImg}
            alt="MohallaShop"
            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
            style={LOGO_STYLE}
          />
          <span className="font-display font-bold text-sm text-[#1A1A2E] hidden sm:block">
            MohallaShop
          </span>
        </div>
      ) : (
        <BackButton onClick={onBack} />
      )}

      {/* Location */}
      <button
        onClick={onRequestLocation}
        className="hidden sm:flex items-center gap-2 border border-[#E4E0F5] rounded-xl px-3 py-2 hover:border-[#5B21F5]/40 hover:bg-[#F0EEFF] transition-all flex-shrink-0"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#5B21F5"
          strokeWidth={2}
          className="w-4 h-4 flex-shrink-0"
        >
          <path
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="text-left">
          <div className="text-[9px] font-bold text-[#16A34A] uppercase tracking-wider leading-none mb-0.5">
            Delivering To
          </div>
          <div className="text-sm font-bold text-[#1A1A2E] leading-none">
            {locationStatus === "granted"
              ? "Location enabled"
              : locationStatus === "denied"
                ? "Location unavailable"
                : "Choose location"}
          </div>
        </div>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="w-3.5 h-3.5 text-[#7C6FA0]"
        >
          <path
            d="M19 9l-7 7-7-7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {/* Search */}
      <div className="flex-1 relative max-w-xl">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7C6FA0]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="w-4 h-4"
          >
            <path
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <input
          className="w-full pl-9 pr-4 py-2.5 bg-[#F0EEFF] rounded-xl text-sm text-[#1A1A2E] placeholder:text-[#7C6FA0] focus:outline-none focus:ring-2 focus:ring-[#5B21F5]/30 border border-transparent focus:border-[#5B21F5]/30"
          placeholder="Search for anything (milk, apple, medicine...)"
        />
        <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#5B21F5] text-white p-1.5 rounded-lg hover:bg-[#4A17D4] transition-colors">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="w-3.5 h-3.5"
          >
            <path
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-3 ml-auto flex-shrink-0">
        {/* Cart */}
        <button
          onClick={onCartClick}
          className="relative p-2 rounded-xl hover:bg-[#F0EEFF] transition-colors text-[#7C6FA0] group flex items-center justify-center"
          title="Shopping Cart"
        >
          <CartIcon className="w-6 h-6 drop-shadow-sm transition-transform group-hover:scale-110" />
          {cartCount > 0 && (
            <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-[#5B21F5] text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-sm">
              {cartCount}
            </span>
          )}
        </button>

        {/* User */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2.5 hover:bg-[#F0EEFF] rounded-xl px-2 py-1.5 transition-colors animate-fade-in"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5B21F5] to-[#7C3AED] flex items-center justify-center text-white text-xs font-bold shadow-md shadow-[#5B21F5]/30 overflow-hidden">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  (user.name || user.email || "C").charAt(0).toUpperCase()
                )}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-semibold text-[#1A1A2E]">
                  Hi, {(user.name || user.email?.split("@")[0] || "Customer").split(" ")[0]}
                </div>
              </div>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="w-3.5 h-3.5 text-[#7C6FA0]"
              >
                <path
                  d="M19 9l-7 7-7-7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            {profileOpen && (
              <ProfileDropdown
                user={user}
                onClose={() => setProfileOpen(false)}
                onSignOut={() => {
                  onSignOut();
                  setProfileOpen(false);
                }}
              />
            )}
          </div>
        ) : (
          <button
            onClick={onSignIn}
            className="flex items-center gap-2 bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] text-white text-sm font-bold px-4 py-2 rounded-xl hover:opacity-90 hover:-translate-y-0.5 transition-all shadow-md shadow-[#5B21F5]/25 animate-fade-in"
          >
            Login
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="w-3.5 h-3.5"
            >
              <path
                d="M11 16l-4-4m0 0l4-4m-4 4h14"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
    </header>
  );
}

// ─── Home Page Components ─────────────────────────────────────────────────────
function LegacyHeroBanner() {
  return (
    <div className="relative bg-white rounded-2xl overflow-hidden border border-[#E2E8F0] shadow-sm animate-slide-up">
      <div className="flex flex-row items-stretch min-h-[220px] md:min-h-[220px]">
        {/* Left: text */}
        <div className="flex-1 min-w-0 px-3 sm:px-7 py-4 sm:py-7 z-10 flex flex-col justify-center">
          <h2 className="font-sans text-[1.05rem] sm:text-2xl md:text-[1.85rem] font-black text-[#1A1A2E] leading-tight mb-2.5">
            Your Neighborhood Store.
            <br />
            Now On Your <span className="text-[#6C2BD9]">Mobile.</span>
          </h2>
          <p className="text-[10px] sm:text-sm leading-relaxed mb-3 sm:mb-5 max-w-[280px] text-slate-600">
            Order fresh groceries, dairy, and daily essentials from your trusted neighborhood kirana shops in 15-30 minutes.
          </p>
          <div className="flex items-center gap-1.5 sm:gap-3 flex-wrap">
            <button className="bg-[#6C2BD9] text-white font-bold text-[10px] sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl hover:bg-[#5B21F5] transition-all shadow-md">
              Shop Near Me
            </button>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center gap-1.5 text-[9px] sm:text-xs text-slate-500">
            <CartIcon className="w-4 h-4 flex-shrink-0 text-[#6C2BD9]" />
            Direct from verified local stores
          </div>
        </div>

        {/* Right: delivery illustration */}
        <div className="relative z-10 flex min-w-0 flex-shrink-0 w-[48%] md:w-[420px] h-[220px] md:h-auto self-stretch items-end overflow-hidden">
          {/* Background layer: static */}
          <div className="absolute inset-0 z-0 bg-slate-50 rounded-r-2xl" />
          {/* Clouds */}
          <div
            className="absolute top-5 right-10 w-14 h-4 bg-white/75 rounded-full"
            style={{ animation: "floatPhone 5.5s ease-in-out infinite" }}
          />
          <div
            className="absolute top-8 right-24 w-9 h-3 bg-white/55 rounded-full"
            style={{ animation: "floatPhone 4.2s ease-in-out 1.2s infinite" }}
          />
          <div
            className="absolute top-3 left-6 w-11 h-3 bg-white/45 rounded-full"
            style={{ animation: "floatPhone 6.5s ease-in-out 0.4s infinite" }}
          />
          {/* Ground */}
          <div
            className="absolute bottom-0 left-0 right-0 h-10 rounded-br-2xl"
            style={{
              background: "linear-gradient(to right, #C4B5FD22, #A78BFA33)",
            }}
          />
          {/* Trees */}
          <svg
            className="absolute bottom-9 left-3"
            viewBox="0 0 34 56"
            width="34"
            height="56"
          >
            <ellipse cx="17" cy="26" rx="13" ry="17" fill="#86EFAC" />
            <rect x="14" y="40" width="6" height="14" rx="2" fill="#A3A3A3" />
          </svg>
          <svg
            className="absolute bottom-9 left-11"
            viewBox="0 0 26 46"
            width="26"
            height="46"
          >
            <ellipse cx="13" cy="20" rx="10" ry="13" fill="#4ADE80" />
            <rect x="11" y="31" width="5" height="13" rx="2" fill="#A3A3A3" />
          </svg>
          {/* Background buildings */}
          <div className="absolute bottom-9 right-3 w-9 h-14 rounded-t bg-slate-200" />
          <div className="absolute bottom-9 right-14 w-6 h-11 rounded-t bg-slate-300" />

          {/* LAYER 1: Phone - floats independently, always looping */}
          <div
            className="absolute right-[4px] top-[18px] w-[60px] h-[112px] md:right-[18px] md:top-[10px] md:w-[110px] md:h-[178px]"
            style={{
              borderRadius: 22,
              border: "4px solid rgba(91,33,245,0.25)",
              background: "white",
              boxShadow: "6px 14px 36px rgba(91,33,245,0.25)",
              transform: "perspective(520px) rotateY(-10deg) rotateX(2deg)",
              zIndex: 2,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: 19,
                background: "#5B21F5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 5,
                  background: "rgba(255,255,255,0.3)",
                  borderRadius: 4,
                }}
              />
            </div>
            <div
              style={{
                position: "relative",
                background: "#EEF2FF",
                height: "calc(100% - 19px)",
                overflow: "hidden",
              }}
            >
              <svg
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  opacity: 0.25,
                }}
                viewBox="0 0 110 159"
                preserveAspectRatio="none"
              >
                <line
                  x1="37"
                  y1="0"
                  x2="37"
                  y2="159"
                  stroke="#818CF8"
                  strokeWidth="1"
                />
                <line
                  x1="74"
                  y1="0"
                  x2="74"
                  y2="159"
                  stroke="#818CF8"
                  strokeWidth="1"
                />
                <line
                  x1="0"
                  y1="53"
                  x2="110"
                  y2="53"
                  stroke="#818CF8"
                  strokeWidth="1"
                />
                <line
                  x1="0"
                  y1="106"
                  x2="110"
                  y2="106"
                  stroke="#818CF8"
                  strokeWidth="1"
                />
              </svg>
              <div
                style={{
                  position: "absolute",
                  top: 6,
                  left: 4,
                  width: 26,
                  height: 18,
                  background: "#BBF7D0",
                  borderRadius: 4,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 8,
                  left: 40,
                  width: 20,
                  height: 34,
                  background: "#C4B5FD",
                  borderRadius: "4px 4px 0 0",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 12,
                  right: 4,
                  width: 24,
                  height: 42,
                  background: "#A78BFA",
                  borderRadius: "4px 4px 0 0",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 22,
                  background: "#C7D2FE",
                  opacity: 0.65,
                }}
              />
              <svg
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                }}
                viewBox="0 0 110 159"
                preserveAspectRatio="none"
              >
                <path
                  d="M55 152 Q59 118 70 93 Q78 73 70 38"
                  stroke="#5B21F5"
                  strokeWidth="2.5"
                  fill="none"
                  strokeDasharray="5 3"
                  strokeLinecap="round"
                  style={{ animation: "roadDash 0.7s linear infinite" }}
                />
                <circle cx="70" cy="34" r="7" fill="#5B21F5" />
                <circle cx="70" cy="34" r="3.5" fill="white" />
              </svg>
              <div
                style={{
                  position: "absolute",
                  top: 3,
                  left: "50%",
                  transform: "translateX(-50%)",
                  background: "#5B21F5",
                  color: "white",
                  fontSize: 6,
                  fontWeight: 900,
                  padding: "2px 6px",
                  borderRadius: 4,
                  whiteSpace: "nowrap",
                }}
              >
                MohallaMart
              </div>
            </div>
          </div>

          {/* 15-30 min badge - floats independently */}
          <div
            className="absolute top-4 left-1 md:top-6 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] px-1.5 py-1 md:px-3 md:py-2 flex items-center gap-1.5 md:gap-2"
            style={{ animationDelay: "0.9s", zIndex: 5 }}
          >
            <div className="w-7 h-7 rounded-xl bg-[#F3E8FF] flex items-center justify-center text-[#6C2BD9]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div className="font-display font-black text-[#6C2BD9] text-sm md:text-base leading-none">
                15-30
              </div>
              <div className="text-[9px] text-slate-500 font-semibold tracking-wide">
                min delivery
              </div>
            </div>
          </div>

          <div className="absolute inset-0 z-[3] pointer-events-none">
            <div className="absolute right-[18%] top-3 w-14 h-28 md:w-20 md:h-40 rounded-[16px] md:rounded-[22px] border-[2px] border-[#6C2BD9]/30 bg-white shadow-xl rotate-[-5deg] overflow-hidden">
              <div className="h-3 md:h-4 bg-[#6C2BD9]" />
              <div className="relative h-full bg-slate-50">
                <div className="absolute top-[38%] left-[42%] text-[#6C2BD9]">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-5 h-5">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div className="absolute bottom-2 left-2 right-2 h-1 rounded-full bg-slate-200" />
              </div>
            </div>
          </div>

          {/* LAYER 2: Rider entrance wrapper - translates from right, runs once */}
          <div
            className="hidden absolute bottom-4 left-0 right-0 flex justify-center items-end"
            style={{ zIndex: 4 }}
          >
            {/* LAYER 3: Idle bounce - loops continuously after arrival */}
            <div className="animate-bike-idle select-none">
              <svg
                viewBox="0 0 220 162"
                className="w-[150px] md:w-[228px] h-auto"
                style={{
                  filter: "drop-shadow(0 10px 22px rgba(91,33,245,0.38))",
                }}
              >
                <defs>
                  <radialGradient id="hBodyG" cx="38%" cy="32%" r="62%">
                    <stop offset="0%" stopColor="#7C3AED" />
                    <stop offset="100%" stopColor="#4C1D95" />
                  </radialGradient>
                  <radialGradient id="hWheelG" cx="38%" cy="32%" r="62%">
                    <stop offset="0%" stopColor="#374151" />
                    <stop offset="100%" stopColor="#111827" />
                  </radialGradient>
                  <radialGradient id="hSkinG" cx="38%" cy="28%" r="62%">
                    <stop offset="0%" stopColor="#FBBF24" />
                    <stop offset="100%" stopColor="#D97706" />
                  </radialGradient>
                  <linearGradient
                    id="hBoxG"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#F3F0FF" />
                    <stop offset="100%" stopColor="#DDD6FE" />
                  </linearGradient>
                  <linearGradient id="hSeatG" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#3B1F8C" />
                    <stop offset="100%" stopColor="#2D1B69" />
                  </linearGradient>
                </defs>

                {/* ── Scooter body ── */}
                <path
                  d="M56 98 Q54 76 68 70 Q92 62 118 66 Q143 68 157 80 Q164 88 158 104 Q153 112 138 114 Q98 118 68 112 Q56 110 56 98Z"
                  fill="url(#hBodyG)"
                />
                <path
                  d="M78 70 Q88 58 113 56 Q134 55 147 66 Q143 68 118 66 Q92 62 68 70Z"
                  fill="#6D28D9"
                />
                <ellipse
                  cx="106"
                  cy="66"
                  rx="29"
                  ry="7.5"
                  fill="url(#hSeatG)"
                />
                <ellipse cx="106" cy="64" rx="27" ry="5.5" fill="#4C1D95" />
                {/* Front apron */}
                <path
                  d="M56 98 Q54 86 62 76 Q69 68 78 70 Q70 78 66 93 Q64 101 66 110 Q61 107 56 98Z"
                  fill="#6D28D9"
                />
                {/* Headlight */}
                <ellipse
                  cx="60"
                  cy="87"
                  rx="7"
                  ry="5"
                  fill="#FDE68A"
                  opacity="0.9"
                />
                <ellipse
                  cx="60"
                  cy="87"
                  rx="4"
                  ry="3"
                  fill="white"
                  opacity="0.85"
                />
                <path
                  d="M59 81 Q63 75 70 73"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                />
                {/* Handlebar */}
                <rect
                  x="43"
                  y="59"
                  width="16"
                  height="5"
                  rx="2.5"
                  fill="#6D28D9"
                />
                <circle cx="43" cy="61" r="4" fill="#374151" />

                {/* ── Delivery box ── */}
                <path d="M146 56 L146 93 L188 93 L188 56Z" fill="#C4B5FD" />
                <path d="M146 56 L158 46 L198 46 L188 56Z" fill="url(#hBoxG)" />
                <path d="M188 56 L198 46 L198 83 L188 93Z" fill="#A78BFA" />
                <rect
                  x="146"
                  y="56"
                  width="42"
                  height="37"
                  rx="2"
                  fill="url(#hBoxG)"
                  stroke="#B8A9F5"
                  strokeWidth="1.5"
                />
                <line
                  x1="146"
                  y1="74"
                  x2="188"
                  y2="74"
                  stroke="#B8A9F5"
                  strokeWidth="1.5"
                />
                <line
                  x1="167"
                  y1="56"
                  x2="167"
                  y2="93"
                  stroke="#B8A9F5"
                  strokeWidth="1.5"
                />
                <rect
                  x="155"
                  y="62"
                  width="24"
                  height="8"
                  rx="2"
                  fill="#5B21F5"
                  opacity="0.55"
                />
                <path
                  d="M146 73 Q167 78 188 73"
                  stroke="#8B5CF6"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                />

                {/* ── Rider ── */}
                {/* Body/jacket */}
                <path
                  d="M86 98 Q84 70 92 62 Q98 56 108 58 Q118 60 120 68 Q123 78 118 98Z"
                  fill="url(#hBodyG)"
                />
                {/* Arms */}
                <path
                  d="M92 80 Q78 76 62 68"
                  stroke="#5B21F5"
                  strokeWidth="9"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M92 80 Q78 76 62 68"
                  stroke="#4C1D95"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle cx="61" cy="68" r="5" fill="url(#hSkinG)" />
                <path
                  d="M96 66 Q98 60 106 60"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                />
                {/* Neck */}
                <rect
                  x="100"
                  y="50"
                  width="12"
                  height="12"
                  rx="4"
                  fill="url(#hSkinG)"
                />
                {/* Head */}
                <circle cx="106" cy="40" r="18" fill="url(#hSkinG)" />
                {/* Helmet */}
                <path
                  d="M88 40 Q88 18 106 16 Q124 16 124 40 Q124 45 121 47 L91 47 Q88 45 88 40Z"
                  fill="#5B21F5"
                />
                <path d="M88 40 Q88 18 106 16 Q124 16 124 40" fill="#7C3AED" />
                <path
                  d="M86 45 Q106 51 126 45"
                  stroke="#4C1D95"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M86 45 Q106 49 126 45"
                  stroke="#6D28D9"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M94 24 Q99 20 107 19"
                  stroke="rgba(255,255,255,0.4)"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                />
                {/* Face */}
                <circle cx="99" cy="43" r="2.5" fill="#1A1A2E" />
                <circle cx="113" cy="43" r="2.5" fill="#1A1A2E" />
                <path
                  d="M99 50 Q106 55 113 50"
                  stroke="#92400E"
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                />
                <ellipse cx="88" cy="43" rx="4" ry="5" fill="#D97706" />
                <circle cx="87" cy="43" r="3" fill="#374151" />

                {/* ── Rear wheel ── */}
                <circle cx="148" cy="128" r="26" fill="url(#hWheelG)" />
                <circle cx="148" cy="128" r="17" fill="#1F2937" />
                <circle cx="148" cy="128" r="7" fill="#4B5563" />
                <circle cx="148" cy="128" r="3.5" fill="#9CA3AF" />
                <g
                  style={{
                    transformOrigin: "148px 128px",
                    animation: "wheelSpin 0.5s linear infinite",
                  }}
                >
                  <line
                    x1="148"
                    y1="111"
                    x2="148"
                    y2="145"
                    stroke="#6B7280"
                    strokeWidth="2"
                  />
                  <line
                    x1="131"
                    y1="128"
                    x2="165"
                    y2="128"
                    stroke="#6B7280"
                    strokeWidth="2"
                  />
                  <line
                    x1="136"
                    y1="116"
                    x2="160"
                    y2="140"
                    stroke="#6B7280"
                    strokeWidth="2"
                  />
                  <line
                    x1="160"
                    y1="116"
                    x2="136"
                    y2="140"
                    stroke="#6B7280"
                    strokeWidth="2"
                  />
                </g>
                <path
                  d="M129 112 Q137 107 148 106"
                  stroke="rgba(255,255,255,0.13)"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />

                {/* ── Front wheel ── */}
                <circle cx="60" cy="128" r="22" fill="url(#hWheelG)" />
                <circle cx="60" cy="128" r="14" fill="#1F2937" />
                <circle cx="60" cy="128" r="6" fill="#4B5563" />
                <circle cx="60" cy="128" r="3" fill="#9CA3AF" />
                <g
                  style={{
                    transformOrigin: "60px 128px",
                    animation: "wheelSpin 0.5s linear infinite",
                  }}
                >
                  <line
                    x1="60"
                    y1="114"
                    x2="60"
                    y2="142"
                    stroke="#6B7280"
                    strokeWidth="1.8"
                  />
                  <line
                    x1="46"
                    y1="128"
                    x2="74"
                    y2="128"
                    stroke="#6B7280"
                    strokeWidth="1.8"
                  />
                  <line
                    x1="50"
                    y1="118"
                    x2="70"
                    y2="138"
                    stroke="#6B7280"
                    strokeWidth="1.8"
                  />
                  <line
                    x1="70"
                    y1="118"
                    x2="50"
                    y2="138"
                    stroke="#6B7280"
                    strokeWidth="1.8"
                  />
                </g>

                {/* Ground shadow */}
                <ellipse
                  cx="106"
                  cy="155"
                  rx="78"
                  ry="5.5"
                  fill="#4C1D95"
                  opacity="0.13"
                />

                {/* Exhaust puffs */}
                <circle
                  cx="173"
                  cy="116"
                  r="3.5"
                  fill="#E5E7EB"
                  opacity="0.55"
                  style={{
                    animation: "fadeIn 1s ease-in-out infinite alternate",
                  }}
                />
                <circle
                  cx="181"
                  cy="111"
                  r="2.5"
                  fill="#E5E7EB"
                  opacity="0.38"
                  style={{
                    animation: "fadeIn 1s ease-in-out 0.35s infinite alternate",
                  }}
                />
                <circle
                  cx="188"
                  cy="106"
                  r="1.8"
                  fill="#E5E7EB"
                  opacity="0.22"
                  style={{
                    animation: "fadeIn 1s ease-in-out 0.7s infinite alternate",
                  }}
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroBanner() {
  const [riderEntered, setRiderEntered] = useState(false);

  const scrollToShops = () => {
    document.getElementById("shops")?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToHowItWorks = () => {
    const target = document.getElementById("shops");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="hero-banner-root animate-fade-in" aria-label="MohallaShop Hero Banner">
      <div className="hero-banner-container">
        {/* Left Side: Headline, Subtext, Action Buttons & Features */}
        <div className="hero-content-col">
          <h1 className="hero-main-heading">
            <span className="block mb-0.5 sm:mb-1 sm:whitespace-nowrap">Your Neighborhood Store.</span>
            <span className="block sm:whitespace-nowrap">
              Now On Your <span className="hero-brand-highlight">Mobile.</span>
            </span>
          </h1>

          <p className="hero-subtext-para">
            Order fresh groceries, dairy & essentials from trusted local shops.
          </p>

          <div className="hero-actions-row">
            <button
              onClick={scrollToShops}
              className="btn-hero-primary"
              aria-label="Shop Near Me"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="w-3.5 h-3.5 sm:w-4 sm:h-4"
              >
                <path
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Shop Near Me</span>
            </button>
          </div>

          <div className="hero-features-flow flex items-center flex-wrap gap-1 sm:gap-1.5 pt-0.5 sm:pt-1">
            <div className="hero-feature-item">
              <span className="hero-feature-icon text-[#15803D]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </span>
              <span>Verified Stores</span>
            </div>
            <div className="hero-feature-item">
              <span className="hero-feature-icon text-[#2563EB]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span>
                <span className="inline min-[370px]:hidden">15-30 Min</span>
                <span className="hidden min-[370px]:inline">15-30 Min Delivery</span>
              </span>
            </div>
            <div className="hero-feature-item hidden sm:inline-flex">
              <span className="hero-feature-icon text-[#059669]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
                  <path d="M12 2a10 10 0 0 1 10 10c0 5.523-4.477 10-10 10S2 17.523 2 12c0-2.5 1-4.8 2.6-6.6L12 2z" />
                  <path d="M12 2v20" />
                </svg>
              </span>
              <span>Fresh & Local</span>
            </div>
          </div>
        </div>

        {/* Right Side: Delivery Boy on Scooter + Floating Smartphone + Scenic Neighborhood */}
        <div className="hero-visual-col">
          {/* Scenic Background with Soft Neighborhood Landscape */}
          <img
            src={mohallaBgImg}
            alt="MohallaShop Neighborhood Scene"
            className="hero-bg-scene"
          />
          <div className="hero-bg-fade" />

          {/* Floating Large Smartphone with MohallaShop Map & Navigation */}
          <div className="hero-phone-wrap hero-phone-float">
            <img
              src={mohallaPhoneImg}
              alt="MohallaShop Live Tracking & Map Route"
              className="hero-phone-img"
            />
          </div>

          {/* Delivery Boy on Scooter */}
          <div
            className={`hero-rider-wrap ${riderEntered ? "hero-scooter-idle" : "hero-rider-enter"
              }`}
            onAnimationEnd={() => setRiderEntered(true)}
          >
            <img
              src={mohallaRiderImg}
              alt="MohallaShop Delivery Boy on Scooter"
              className="hero-rider-img"
            />
          </div>

          {/* Floating 15-30 Min Fast Delivery Badge */}
          <div className="hero-delivery-badge hero-badge-float">
            <div className="hero-badge-bolt text-[#15803D]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div className="hero-badge-text-primary">15-30 min</div>
              <div className="hero-badge-text-sub">delivery</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}function Categories() {
  const [active, setActive] = useState(0);
  return (
    <div
      className="flex gap-2 overflow-x-auto py-2.5 -my-2.5 px-2 animate-slide-up stagger-2"
      style={{ scrollbarWidth: "none" }}
    >
      {CATEGORIES.map((cat, i) => (
        <button
          key={i}
          onClick={() => setActive(i)}
          className={`flex flex-col items-center gap-2 p-3 rounded-xl flex-shrink-0 w-20 transition-all hover-lift ${active === i ? "bg-[#EDE9FE] border-2 border-[#5B21F5]" : "bg-white border-2 border-[#E4E0F5] hover:border-[#5B21F5]/40"}`}
        >
          <div className="text-2xl">{cat.emoji}</div>
          <div className="text-[10px] font-medium text-[#1A1A2E] text-center leading-tight whitespace-pre-line">
            {cat.label}
          </div>
        </button>
      ))}
    </div>
  );
}

// ─── Cart Page is modularly imported from "@/components/CartPage" ───────────────

// ─── Helpers: Phone Normalization ──────────────────────────────────────────
function normalizePhone(raw: string): string {
  const digits = (raw || "").replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return digits;
}

// ─── OTP Input (Single 6-digit input box) ───────────────────────────────────
function OtpInput({
  value,
  onChange,
  disabled = false,
  autoFocus = true,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 6);
    onChange(raw);
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="relative w-full max-w-[280px]">
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          autoFocus={autoFocus}
          disabled={disabled}
          value={value}
          onChange={handleChange}
          placeholder="••••••"
          className="w-full h-14 text-center text-2xl sm:text-3xl font-black tracking-[0.45em] sm:tracking-[0.55em] border-2 rounded-2xl outline-none transition-all border-[#E4E0F5] focus:border-[#5B21F5] focus:bg-white bg-[#F8F6FF] text-[#1A1A2E] placeholder:text-[#C4BEDE] placeholder:tracking-[0.3em] shadow-inner focus:shadow-lg focus:shadow-[#5B21F5]/10 cursor-text select-all"
        />
      </div>
      <p className="text-[11px] text-[#7C6FA0] mt-2 font-medium">
        Enter all 6 digits in the box above
      </p>
    </div>
  );
}

// ─── Login Page ───────────────────────────────────────────────────────────────
function LoginPage({
  onLogin,
  onGoRegister,
  onBack,
}: {
  onLogin: (user: User) => void;
  onGoRegister: (prefillEmail?: string, prefillMobile?: string) => void;
  onBack: () => void;
}) {
  const [step, setStep] = useState<"details" | "otp">("details");
  const [identifier, setIdentifier] = useState("");
  const [resolvedEmail, setResolvedEmail] = useState("");
  const [resolvedMobile, setResolvedMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [newUserNotice, setNewUserNotice] = useState(false);
  const [timer, setTimer] = useState(0);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Mobile virtual keyboard state and visual viewport tracking
  useEffect(() => {
    if (typeof window === "undefined") return;
    const vv = window.visualViewport;

    const handleResize = () => {
      if (vv) {
        const height = vv.height;
        const keyboardActive = height < window.innerHeight * 0.82;
        setIsKeyboardOpen(keyboardActive);
        setViewportHeight(height);
      } else {
        setViewportHeight(window.innerHeight);
      }
    };

    handleResize();

    if (vv) {
      vv.addEventListener("resize", handleResize);
      vv.addEventListener("scroll", handleResize);
    } else {
      window.addEventListener("resize", handleResize);
    }

    return () => {
      if (vv) {
        vv.removeEventListener("resize", handleResize);
        vv.removeEventListener("scroll", handleResize);
      } else {
        window.removeEventListener("resize", handleResize);
      }
    };
  }, []);

  useEffect(() => {
    if (timer <= 0) return;
    const t = setTimeout(() => setTimer(timer - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  // Restore pending OTP state ONLY on browser reload/refresh while on OTP screen
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("mohallamart_pending_login");
      if (saved) {
        const parsed = JSON.parse(saved);
        const navEntry = performance.getEntriesByType?.("navigation")?.[0] as PerformanceNavigationTiming | undefined;
        const isReload = navEntry?.type === "reload" || (performance as any)?.navigation?.type === 1;

        if (isReload && parsed.step === "otp" && (parsed.email || parsed.identifier) && Date.now() - parsed.sentAt < 600 * 1000) {
          setStep("otp");
          if (parsed.identifier) setIdentifier(parsed.identifier);
          if (parsed.email) setResolvedEmail(parsed.email);
          if (parsed.mobile) setResolvedMobile(parsed.mobile);
          const elapsed = Math.floor((Date.now() - parsed.sentAt) / 1000);
          setTimer(Math.max(0, 60 - elapsed));
          setInfoMsg(`Verification code sent to ${parsed.email || parsed.identifier}`);
          return;
        }
        // If not a reload or expired, clear and remain on initial login screen
        sessionStorage.removeItem("mohallamart_pending_login");
      }
    } catch { }
  }, []);

  const sendOtp = async () => {
    const raw = identifier.trim();
    if (!raw) {
      setError("Please enter your email address or mobile number");
      return;
    }

    const isEmail = raw.includes("@");
    const cleanDigits = raw.replace(/\D/g, "");

    if (isEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.toLowerCase())) {
        setError("Please enter a valid email address");
        return;
      }
    } else {
      if (cleanDigits.length < 10) {
        setError("Please enter a valid 10-digit Indian mobile number or email address");
        return;
      }
    }

    setError("");
    setNewUserNotice(false);
    setLoading(true);

    try {
      // 1. Resolve registered email (if mobile was entered) or check account
      let targetEmail = isEmail ? raw.toLowerCase() : "";
      let targetMobile = !isEmail ? (cleanDigits.length === 10 ? `+91${cleanDigits}` : raw) : "";

      try {
        const res = await fetch("/api/auth/resolve-account", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: raw }),
        });

        const data = await res.json();
        if (res.ok && data?.email) {
          targetEmail = data.email;
          if (data.mobile) targetMobile = data.mobile;
        } else if (res.status === 404) {
          setError(data.error || "No account found. Please create an account first.");
          setNewUserNotice(true);
          setTimeout(() => {
            onGoRegister(isEmail ? raw : "", !isEmail ? cleanDigits.slice(-10) : "");
          }, 1500);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn("Resolve account notice:", err);
      }

      if (!targetEmail) {
        setError("Could not find registered email for this account. Please create an account first.");
        setLoading(false);
        return;
      }

      setResolvedEmail(targetEmail);
      setResolvedMobile(targetMobile);

      // Check server OTP guard (cooldown and lockout)
      try {
        const guardRes = await fetch("/api/auth/otp/guard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: targetEmail, action: "send" }),
        });
        const guardData = await guardRes.json().catch(() => ({}));
        if (guardRes.status === 429 || !guardData.allowed) {
          setError(guardData.error || "Too many OTP requests. Please wait a moment.");
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn("OTP guard notice:", err);
      }

      // 2. Send Supabase Email OTP with shouldCreateUser: false
      const { error: supaError } = await supabase.auth.signInWithOtp({
        email: targetEmail,
        options: {
          shouldCreateUser: false,
        },
      });

      if (supaError) {
        const isNewUser =
          supaError.status === 422 ||
          supaError.message?.toLowerCase().includes("signups not allowed") ||
          supaError.message?.toLowerCase().includes("user not found") ||
          (supaError as any).code === "otp_disabled";

        if (isNewUser) {
          setError("");
          setNewUserNotice(true);
          setTimeout(() => {
            onGoRegister(isEmail ? raw : targetEmail, !isEmail ? cleanDigits.slice(-10) : "");
          }, 1500);
          setLoading(false);
          return;
        }

        if (supaError.status === 429 || supaError.message?.toLowerCase().includes("rate limit")) {
          setError("Too many requests. Please wait a moment before trying again.");
        } else {
          setError(supaError.message || "Failed to send OTP to email. Please try again.");
        }
        setLoading(false);
        return;
      }

      try {
        sessionStorage.setItem("mohallamart_pending_login", JSON.stringify({
          step: "otp",
          identifier: raw,
          email: targetEmail,
          mobile: targetMobile,
          sentAt: Date.now(),
        }));
      } catch { }

      setInfoMsg(`Verification code sent to ${targetEmail}`);
      setStep("otp");
      setOtp("");
      setTimer(60);
    } catch {
      setError("Unable to connect to authentication service. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    const enteredOtp = otp.trim();
    if (enteredOtp.length !== 6) {
      setError("Please enter the 6-digit OTP code");
      return;
    }
    setError("");
    setLoading(true);
    const cleanEmail = (resolvedEmail || identifier).trim().toLowerCase();

    // 1. Check server OTP guard lockout before verifying
    try {
      const guardRes = await fetch("/api/auth/otp/guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, action: "check" }),
      });
      const guardData = await guardRes.json().catch(() => ({}));
      if (guardRes.status === 429 || guardData.locked) {
        setError(guardData.error || "Too many failed attempts. This OTP challenge has been locked for 15 minutes.");
        setLoading(false);
        return;
      }
    } catch (err) {
      console.warn("OTP check guard notice:", err);
    }

    try {
      const { data, error: supaError } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: enteredOtp,
        type: "email",
      });

      if (supaError) {
        let attemptsMsg = "";
        try {
          const failRes = await fetch("/api/auth/otp/guard", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: cleanEmail, action: "fail" }),
          });
          const failData = await failRes.json().catch(() => ({}));
          if (failData.locked) {
            setError(failData.error || "Maximum 3 attempts exceeded. This OTP challenge has been locked for 15 minutes.");
            setLoading(false);
            return;
          } else if (failData.remaining !== undefined) {
            attemptsMsg = ` (${failData.remaining} attempt${failData.remaining === 1 ? "" : "s"} remaining)`;
          }
        } catch {}

        if (supaError.message?.toLowerCase().includes("expired")) {
          setError("OTP code has expired. Please click resend to get a new code.");
        } else if (
          supaError.message?.toLowerCase().includes("invalid") ||
          supaError.message?.toLowerCase().includes("token")
        ) {
          setError(`Invalid OTP code. Please check your email and try again.${attemptsMsg}`);
        } else {
          setError((supaError.message || "Invalid OTP code") + attemptsMsg);
        }
        setLoading(false);
        return;
      }

      // Successful verification: clear OTP guard record
      fetch("/api/auth/otp/guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, action: "success" }),
      }).catch(() => {});

      if (!data.user) {
        setError("Verification succeeded but user session could not be established.");
        setLoading(false);
        return;
      }

      const supaUser = data.user;

      let profileMobile = "";
      let profileName = "";
      try {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .or(`id.eq.${supaUser.id},supabase_user_id.eq.${supaUser.id}`)
          .maybeSingle();

        if (profileData) {
          profileMobile = profileData.mobile || "";
          profileName = profileData.name || "";
        }
      } catch (err) {
        console.warn("Could not load profile:", err);
      }

      if (!profileMobile && supaUser.user_metadata?.mobile) {
        profileMobile = supaUser.user_metadata.mobile;
      }

      const userMeta = supaUser.user_metadata || {};
      const cachedProfile = getStoredProfile(supaUser.id);
      const loggedInUser: User = {
        id: supaUser.id,
        name: profileName || userMeta.name || cachedProfile?.name || cleanEmail.split("@")[0] || "Customer",
        email: cleanEmail,
        mobile: profileMobile || resolvedMobile || "",
        avatar: userMeta.avatar || cachedProfile?.avatar || "",
      };

      try { sessionStorage.removeItem("mohallamart_pending_login"); } catch { }
      saveStoredProfile(supaUser.id, loggedInUser);
      onLogin(loggedInUser);
    } catch {
      setError("Could not verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100dvh",
        height: viewportHeight ? `${viewportHeight}px` : "100dvh",
        contain: "paint",
      }}
      className="w-full max-w-full relative flex flex-col items-center bg-[#FAF9FF] bg-gradient-to-br from-[#FAF9FF] via-[#F4F1FD] to-[#EDE9FE] overflow-y-auto overflow-x-hidden selection:bg-[#5B21F5]/20 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
    >
      {/* Decorative curved shapes strictly contained within bounds */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" style={{ contain: "paint" }}>
        <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-gradient-to-br from-[#DDD6FE]/35 to-[#C4B5FD]/15 blur-xl pointer-events-none transform translate-x-8 -translate-y-8" />
        <svg
          className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 text-[#E9E4FA]/60 pointer-events-none"
          viewBox="0 0 200 200"
          fill="currentColor"
        >
          <path d="M45 0 C75 55 135 95 200 105 L200 0 Z" opacity="0.65" />
          <path d="M95 0 C125 75 165 125 200 155 L200 0 Z" opacity="0.35" />
        </svg>
      </div>

      {/* Top Bar with Safe-area Aware Circular Back Button */}
      <div className="w-full px-5 sm:px-8 lg:px-12 pt-5 sm:pt-6 z-20 shrink-0 flex items-center justify-start">
        <button
          type="button"
          onClick={() => {
            try { sessionStorage.removeItem("mohallamart_pending_login"); } catch { }
            if (step === "otp") {
              setOtp("");
              setStep("details");
              setError("");
              setInfoMsg("");
            } else {
              onBack();
            }
          }}
          aria-label="Go back"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white shadow-md shadow-[#5B21F5]/10 border border-[#F0ECFC] flex items-center justify-center text-[#5B21F5] hover:bg-[#F9F7FF] active:scale-95 transition-all cursor-pointer"
        >
          <svg className="w-5 h-5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-sm sm:max-w-md mx-auto flex-1 flex flex-col justify-between px-5 sm:px-6 pb-6 z-10 sm:justify-center sm:my-auto sm:py-8">
        {step === "details" ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendOtp();
            }}
            className="flex-1 flex flex-col justify-between"
          >
            {/* Top/Main Content Area */}
            <div className="flex flex-col items-center w-full">
              {/* Centered Logo Area */}
              <div
                className={`flex flex-col items-center transition-all duration-200 ${
                  isKeyboardOpen ? "mt-1 mb-2.5" : "mt-2 sm:mt-4 mb-6 sm:mb-8"
                }`}
              >
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-[22px] bg-[#008037] flex items-center justify-center overflow-hidden shadow-lg shadow-[#008037]/25">
                  <img
                    src={logoImg}
                    alt="MohallaShop"
                    className="w-full h-full object-cover"
                    style={LOGO_STYLE}
                  />
                </div>
                <div className="font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-[#1A162B] mt-2">
                  Mohalla<span className="text-[#5B21F5]">Shop</span>
                </div>
              </div>

              {/* Login Heading (Centered for balanced mobile layout) */}
              <div
                className={`w-full text-center transition-all duration-200 ${
                  isKeyboardOpen ? "mb-2.5" : "mb-5 sm:mb-6"
                }`}
              >
                <h2 className="font-display font-extrabold text-[22px] sm:text-[26px] text-[#111827] leading-snug tracking-tight">
                  Enter your mobile number or Email ID
                </h2>
                <p className="text-[12px] sm:text-[13px] text-[#6B5E87] mt-1.5 font-medium">
                  We'll send a 6-digit verification code to log you in
                </p>
              </div>

              {/* Single Login Input: [ 👤 | Mobile number / Email ID ] */}
              <div className="w-full">
                <div
                  className={`w-full flex items-center px-4 h-[54px] rounded-2xl bg-white overflow-hidden transition-all ${
                    isInputFocused
                      ? "border-2 border-[#5B21F5] ring-2 ring-[#5B21F5]/10 shadow-sm"
                      : "border border-[#DFD7F7] hover:border-[#C4B5FD]"
                  }`}
                >
                  <span className="text-[#6B7280] select-none flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  </span>
                  <div className="w-[1.5px] h-5 bg-[#D1D5DB] mx-3.5 shrink-0" />
                  <input
                    id="login-identifier"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      setError("");
                    }}
                    onFocus={() => setIsInputFocused(true)}
                    onBlur={() => setIsInputFocused(false)}
                    placeholder="Mobile number / Email ID"
                    type="text"
                    autoComplete="username"
                    autoFocus
                    className="flex-1 min-w-0 w-full bg-transparent text-[#111827] text-[15px] font-medium placeholder-[#9CA3AF] focus:outline-none"
                  />
                </div>
              </div>

              {/* Terms & Conditions (Directly below input, centered) */}
              <p className="text-center text-[12px] sm:text-[13px] text-[#6B5E87] leading-relaxed mt-3 px-2">
                By continuing, you agree to our<br />
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('mohallamart-open-policy', { detail: 'terms' }))}
                  className="text-[#5B21F5] font-semibold underline hover:text-[#4A17D4] cursor-pointer"
                >
                  Terms of Service
                </button>
                {" "}and{" "}
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('mohallamart-open-policy', { detail: 'privacy' }))}
                  className="text-[#5B21F5] font-semibold underline hover:text-[#4A17D4] cursor-pointer"
                >
                  Privacy Policy
                </button>
                .
              </p>

              {/* Dynamic Error / Notice Messages */}
              {newUserNotice && (
                <div className="w-full mt-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl px-4 py-2.5 text-center text-xs font-bold animate-fade-in shadow-xs">
                  👋 No account found. Redirecting to registration…
                </div>
              )}

              {error && (
                <p className="w-full mt-3 text-red-500 text-xs font-semibold text-center flex items-center justify-center gap-1.5 animate-shake">
                  <span>⚠️</span>
                  <span>{error}</span>
                </p>
              )}
            </div>

            {/* Flexible Spacer: Pushes button to bottom in State A (keyboard closed), collapses in State B (keyboard open) */}
            <div
              className={`transition-all duration-200 ${
                isKeyboardOpen
                  ? "h-3 sm:h-4 flex-none"
                  : "flex-1 min-h-[40px] sm:min-h-0 sm:flex-none sm:h-8"
              }`}
            />

            {/* Primary CTA: Continue Button */}
            <div className="w-full pt-1">
              <button
                type="submit"
                disabled={loading || !identifier.trim()}
                className="w-full bg-[#5B21F5] hover:bg-[#4E17DC] active:scale-[0.99] text-white font-bold h-[54px] rounded-2xl transition-all shadow-lg shadow-[#5B21F5]/25 disabled:opacity-50 flex items-center justify-center gap-2 text-base cursor-pointer"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Sending OTP…</span>
                  </>
                ) : (
                  <>
                    <span>Continue</span>
                    <span className="text-lg font-bold leading-none">→</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* OTP Verification Step */
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex flex-col items-center w-full">
              {/* Centered Logo Area */}
              <div className="flex flex-col items-center mt-2 sm:mt-4 mb-6">
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-[22px] bg-[#008037] flex items-center justify-center overflow-hidden shadow-lg shadow-[#008037]/25">
                  <img
                    src={logoImg}
                    alt="MohallaShop"
                    className="w-full h-full object-cover"
                    style={LOGO_STYLE}
                  />
                </div>
                <div className="font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-[#1A162B] mt-2">
                  Mohalla<span className="text-[#5B21F5]">Shop</span>
                </div>
              </div>

              {/* Heading */}
              <div className="w-full text-center mb-5">
                <h2 className="font-display font-extrabold text-[24px] sm:text-[28px] text-[#111827] leading-tight">
                  Verify Your Email
                </h2>
                <div className="mt-2.5 bg-[#FAF7FF] border border-[#E9DFFC] rounded-2xl px-4 py-2.5 inline-block max-w-full">
                  <p className="text-xs text-[#5B21F5] font-semibold flex items-center justify-center gap-1.5 truncate">
                    <span>📩</span>
                    <span className="truncate">Verification code sent to {resolvedEmail || identifier}</span>
                  </p>
                </div>
              </div>

              {/* OTP Form */}
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  verifyOtp();
                }}
                className="w-full flex flex-col items-center"
              >
                <div className="w-full mb-4">
                  <label className="text-xs font-bold text-[#1A1A2E] mb-2.5 block text-center">
                    Enter the 6-digit OTP sent to your email
                  </label>
                  <OtpInput
                    value={otp}
                    onChange={(v) => {
                      setOtp(v);
                      setError("");
                    }}
                  />
                </div>

                {/* Helpful Spam / Promotions note */}
                <div className="w-full mb-3 px-3 py-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-[11px] sm:text-xs flex items-center justify-between gap-1.5 text-left">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="flex-shrink-0">💡</span>
                    <span className="truncate">Not in inbox? Check <b>Spam</b> or <b>Updates</b> folder</span>
                  </div>
                  <a
                    href="https://mail.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#B45309] hover:underline font-bold text-[11px] whitespace-nowrap flex-shrink-0"
                  >
                    Open Gmail ↗
                  </a>
                </div>

                {error && (
                  <p className="text-red-500 text-xs font-medium text-center flex items-center justify-center gap-1.5 mb-3">
                    <span>⚠️</span>
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-[#5B21F5] hover:bg-[#4E17DC] active:scale-[0.99] text-white font-bold h-[54px] rounded-2xl transition-all shadow-lg shadow-[#5B21F5]/25 disabled:opacity-50 flex items-center justify-center gap-2 text-base cursor-pointer"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin w-4 h-4 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      <span>Verifying…</span>
                    </>
                  ) : (
                    <>
                      <span>Verify Email</span>
                      <span className="text-lg leading-none">→</span>
                    </>
                  )}
                </button>

                <div className="flex flex-col items-center justify-center gap-2 text-xs text-[#7C6FA0] pt-4">
                  {timer > 0 ? (
                    <span>Resend OTP in ({timer}s)</span>
                  ) : (
                    <button
                      type="button"
                      onClick={sendOtp}
                      className="text-[#5B21F5] font-bold hover:underline cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      try { sessionStorage.removeItem("mohallamart_pending_login"); } catch { }
                      setOtp("");
                      setStep("details");
                      setError("");
                      setInfoMsg("");
                    }}
                    className="text-[#7C6FA0] hover:text-[#1A1A2E] underline mt-1 cursor-pointer"
                  >
                    Change email / mobile
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Register Page ────────────────────────────────────────────────────────────
function RegisterPage({
  initialEmail = "",
  initialMobile = "",
  onLogin,
  onGoLogin,
  onBack,
}: {
  initialEmail?: string;
  initialMobile?: string;
  onLogin: (user: User) => void;
  onGoLogin: () => void;
  onBack: () => void;
}) {
  const [step, setStep] = useState<"details" | "otp">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail || "");
  const [mobile, setMobile] = useState(initialMobile || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [infoMsg, setInfoMsg] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [timer, setTimer] = useState(0);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [focusedField, setFocusedField] = useState<"name" | "email" | "mobile" | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const vv = window.visualViewport;

    const handleResize = () => {
      if (vv) {
        const height = vv.height;
        const keyboardActive = height < window.innerHeight * 0.82;
        setIsKeyboardOpen(keyboardActive);
        setViewportHeight(height);
      } else {
        setViewportHeight(window.innerHeight);
      }
    };

    handleResize();

    if (vv) {
      vv.addEventListener("resize", handleResize);
      vv.addEventListener("scroll", handleResize);
    } else {
      window.addEventListener("resize", handleResize);
    }

    return () => {
      if (vv) {
        vv.removeEventListener("resize", handleResize);
        vv.removeEventListener("scroll", handleResize);
      } else {
        window.removeEventListener("resize", handleResize);
      }
    };
  }, []);

  useEffect(() => {
    if (initialEmail && !email) setEmail(initialEmail);
    if (initialMobile && !mobile) setMobile(initialMobile);
  }, [initialEmail, initialMobile]);

  useEffect(() => {
    if (timer <= 0) return;
    const t = setTimeout(() => setTimer(timer - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  // Restore pending OTP state on refresh (TEST 5)
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("mohallamart_pending_reg");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.email && Date.now() - parsed.sentAt < 600 * 1000) {
          setStep("otp");
          if (parsed.name) setName(parsed.name);
          if (parsed.email) setEmail(parsed.email);
          if (parsed.mobile) setMobile(parsed.mobile);
          const elapsed = Math.floor((Date.now() - parsed.sentAt) / 1000);
          setTimer(Math.max(0, 60 - elapsed));
          setInfoMsg(`Verification code sent to ${parsed.email}`);
        } else {
          sessionStorage.removeItem("mohallamart_pending_reg");
        }
      }
    } catch { }
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) {
      e.name = "Enter your full name (min 2 characters)";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      e.email = "Enter a valid email address to receive OTP";
    }
    const cleanMobile = mobile.replace(/\D/g, "");
    if (!cleanMobile || cleanMobile.length !== 10) {
      e.mobile = "Enter a valid 10-digit mobile number";
    }
    return e;
  };

  const sendOtp = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const cleanMobile = `+91${mobile.replace(/\D/g, "")}`;

    // Check server OTP guard (cooldown and lockout)
    try {
      const guardRes = await fetch("/api/auth/otp/guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, action: "send" }),
      });
      const guardData = await guardRes.json().catch(() => ({}));
      if (guardRes.status === 429 || !guardData.allowed) {
        setErrors({ email: guardData.error || "Too many OTP requests. Please wait a moment." });
        setLoading(false);
        return;
      }
    } catch (err) {
      console.warn("OTP guard notice:", err);
    }

    try {
      const { error: supaError } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          shouldCreateUser: true,
          data: {
            name: cleanName,
            mobile: cleanMobile,
          },
        },
      });

      if (supaError) {
        if (supaError.status === 429 || supaError.message?.toLowerCase().includes("rate limit")) {
          setErrors({ email: "Too many requests. Please wait a minute before requesting another OTP." });
        } else {
          setErrors({ email: supaError.message || "Failed to send OTP to email" });
        }
        setLoading(false);
        return;
      }

      try {
        sessionStorage.setItem("mohallamart_pending_reg", JSON.stringify({
          step: "otp",
          name: cleanName,
          email: cleanEmail,
          mobile: mobile.replace(/\D/g, ""),
          sentAt: Date.now(),
        }));
      } catch { }

      setInfoMsg(`Verification code sent to ${cleanEmail}`);
      setStep("otp");
      setOtp("");
      setTimer(60);
    } catch {
      setErrors({ email: "Could not connect to authentication service. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const verifyAndRegister = async () => {
    const enteredOtp = otp.trim();
    if (enteredOtp.length !== 6) {
      setErrors({ otp: "Enter the 6-digit OTP code" });
      return;
    }
    setErrors({});
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const cleanMobile = `+91${mobile.replace(/\D/g, "")}`;

    // 1. Check server OTP guard lockout before verifying
    try {
      const guardRes = await fetch("/api/auth/otp/guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, action: "check" }),
      });
      const guardData = await guardRes.json().catch(() => ({}));
      if (guardRes.status === 429 || guardData.locked) {
        setErrors({ otp: guardData.error || "Too many failed attempts. This OTP challenge has been locked for 15 minutes." });
        setLoading(false);
        return;
      }
    } catch (err) {
      console.warn("OTP check guard notice:", err);
    }

    try {
      const { data, error: supaError } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: enteredOtp,
        type: "email",
      });

      if (supaError) {
        let attemptsMsg = "";
        try {
          const failRes = await fetch("/api/auth/otp/guard", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: cleanEmail, action: "fail" }),
          });
          const failData = await failRes.json().catch(() => ({}));
          if (failData.locked) {
            setErrors({ otp: failData.error || "Maximum 3 attempts exceeded. This OTP challenge has been locked for 15 minutes." });
            setLoading(false);
            return;
          } else if (failData.remaining !== undefined) {
            attemptsMsg = ` (${failData.remaining} attempt${failData.remaining === 1 ? "" : "s"} remaining)`;
          }
        } catch {}

        if (supaError.message?.toLowerCase().includes("expired")) {
          setErrors({ otp: "OTP code has expired. Please request a new code." });
        } else if (
          supaError.message?.toLowerCase().includes("invalid") ||
          supaError.message?.toLowerCase().includes("token")
        ) {
          setErrors({ otp: `Invalid OTP code. Please check your email.${attemptsMsg}` });
        } else {
          setErrors({ otp: (supaError.message || "Invalid OTP code") + attemptsMsg });
        }
        setLoading(false);
        return;
      }

      // Successful verification: clear OTP guard record
      fetch("/api/auth/otp/guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, action: "success" }),
      }).catch(() => {});

      if (!data.user) {
        setErrors({ otp: "Verification succeeded but user session could not be established." });
        setLoading(false);
        return;
      }

      const supaUser = data.user;

      // Update Supabase user metadata and application profiles table
      await supabase.auth.updateUser({
        data: { name: cleanName, mobile: cleanMobile },
      }).catch(() => { });

      try {
        await supabase.from("profiles").upsert({
          id: supaUser.id,
          supabase_user_id: supaUser.id,
          name: cleanName,
          email: cleanEmail,
          mobile: cleanMobile,
          updated_at: new Date().toISOString(),
        }, { onConflict: "id" });
      } catch (err) {
        console.warn("Profile upsert notice:", err);
      }

      const loggedInUser: User = {
        id: supaUser.id,
        name: cleanName || cleanEmail.split("@")[0],
        mobile: cleanMobile,
        email: cleanEmail,
      };

      try { sessionStorage.removeItem("mohallamart_pending_reg"); } catch { }
      saveStoredProfile(supaUser.id, loggedInUser);
      onLogin(loggedInUser);
    } catch {
      setErrors({ otp: "Could not verify code. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100dvh",
        height: viewportHeight ? `${viewportHeight}px` : "100dvh",
        contain: "paint",
      }}
      className="w-full max-w-full relative flex flex-col items-center bg-[#FAF9FF] bg-gradient-to-br from-[#FAF9FF] via-[#F4F1FD] to-[#EDE9FE] overflow-y-auto overflow-x-hidden selection:bg-[#5B21F5]/20 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
    >
      {/* Decorative curved shapes strictly contained within bounds */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" style={{ contain: "paint" }}>
        <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-gradient-to-br from-[#DDD6FE]/35 to-[#C4B5FD]/15 blur-xl pointer-events-none transform translate-x-8 -translate-y-8" />
        <svg
          className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 text-[#E9E4FA]/60 pointer-events-none"
          viewBox="0 0 200 200"
          fill="currentColor"
        >
          <path d="M45 0 C75 55 135 95 200 105 L200 0 Z" opacity="0.65" />
          <path d="M95 0 C125 75 165 125 200 155 L200 0 Z" opacity="0.35" />
        </svg>
      </div>

      {/* Top Bar with Safe-area Aware Circular Back Button */}
      <div className="w-full max-w-sm sm:max-w-md mx-auto px-5 sm:px-6 pt-5 sm:pt-6 z-10 shrink-0">
        <button
          type="button"
          onClick={() => {
            try { sessionStorage.removeItem("mohallamart_pending_reg"); } catch { }
            if (step === "otp") {
              setOtp("");
              setStep("details");
              setErrors({});
            } else {
              onBack();
            }
          }}
          aria-label="Go back"
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white shadow-md shadow-[#5B21F5]/10 border border-[#F0ECFC] flex items-center justify-center text-[#5B21F5] hover:bg-[#F9F7FF] active:scale-95 transition-all cursor-pointer"
        >
          <svg className="w-5 h-5 stroke-[2.5]" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-sm sm:max-w-md mx-auto flex-1 flex flex-col justify-start px-5 sm:px-6 pb-6 z-10 sm:justify-center sm:my-auto sm:py-8">
        {step === "details" ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendOtp();
            }}
            className="flex-1 flex flex-col justify-between"
          >
            <div className="flex flex-col items-center w-full">
              {/* Centered Logo Area */}
              <div
                className={`flex flex-col items-center transition-all duration-200 ${
                  isKeyboardOpen ? "mt-1 mb-2" : "mt-2 sm:mt-4 mb-5 sm:mb-6"
                }`}
              >
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-[22px] bg-[#008037] flex items-center justify-center overflow-hidden shadow-lg shadow-[#008037]/25">
                  <img
                    src={logoImg}
                    alt="MohallaShop"
                    className="w-full h-full object-cover"
                    style={LOGO_STYLE}
                  />
                </div>
                <div className="font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-[#1A162B] mt-2">
                  Mohalla<span className="text-[#5B21F5]">Shop</span>
                </div>
              </div>

              {/* Heading & Subheading (Centered as in reference) */}
              <div
                className={`w-full text-center transition-all duration-200 ${
                  isKeyboardOpen ? "mb-3" : "mb-5 sm:mb-6"
                }`}
              >
                <h2 className="font-display font-extrabold text-[24px] sm:text-[28px] text-[#111827] leading-tight">
                  Create Account
                </h2>
                <p className="text-[13px] sm:text-[14px] text-[#6B5E87] mt-1 font-medium">
                  Fill in your details to get started
                </p>
              </div>

              {initialEmail && (
                <div className="w-full bg-purple-50 border border-purple-200 text-purple-900 rounded-xl px-4 py-2 text-center animate-fade-in shadow-xs mb-3">
                  <p className="text-xs font-semibold flex items-center justify-center gap-1.5">
                    <span>👋</span>
                    <span>Welcome! Complete your details to register:</span>
                  </p>
                </div>
              )}

              {/* Input Fields */}
              <div className="w-full space-y-3.5">
                {/* 1. Full Name * */}
                <div>
                  <label htmlFor="reg-name" className="text-xs font-bold text-[#1A1A2E] mb-1.5 block cursor-pointer text-left">
                    Full Name *
                  </label>
                  <div
                    className={`w-full flex items-center px-4 h-[52px] rounded-2xl bg-white overflow-hidden transition-all ${
                      errors.name
                        ? "border-2 border-red-400 bg-red-50/40"
                        : focusedField === "name"
                        ? "border-2 border-[#5B21F5] ring-2 ring-[#5B21F5]/10 shadow-sm"
                        : "border border-[#DFD7F7] hover:border-[#C4B5FD]"
                    }`}
                  >
                    <span className="text-[#6B7280] select-none flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <div className="w-[1.5px] h-5 bg-[#D1D5DB] mx-3.5 shrink-0" />
                    <input
                      id="reg-name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setErrors((prev) => ({ ...prev, name: "" }));
                      }}
                      onFocus={() => setFocusedField("name")}
                      onBlur={() => setFocusedField(null)}
                      type="text"
                      placeholder="Enter your full name"
                      autoComplete="name"
                      autoFocus
                      className="flex-1 min-w-0 w-full bg-transparent text-[#111827] text-[15px] font-medium placeholder-[#9CA3AF] focus:outline-none"
                    />
                  </div>
                  {errors.name && (
                    <p className="text-red-500 text-[11px] font-medium mt-1 flex items-center gap-1">
                      <span>⚠️</span>
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                {/* 2. Email ID (OTP will be sent here) * */}
                <div>
                  <label htmlFor="reg-email" className="text-xs font-bold text-[#1A1A2E] mb-1.5 block cursor-pointer text-left">
                    Email ID (OTP will be sent here) *
                  </label>
                  <div
                    className={`w-full flex items-center px-4 h-[52px] rounded-2xl bg-white overflow-hidden transition-all ${
                      errors.email
                        ? "border-2 border-red-400 bg-red-50/40"
                        : focusedField === "email"
                        ? "border-2 border-[#5B21F5] ring-2 ring-[#5B21F5]/10 shadow-sm"
                        : "border border-[#DFD7F7] hover:border-[#C4B5FD]"
                    }`}
                  >
                    <span className="text-[#6B7280] select-none flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <polyline points="3 7 12 13 21 7" />
                      </svg>
                    </span>
                    <div className="w-[1.5px] h-5 bg-[#D1D5DB] mx-3.5 shrink-0" />
                    <input
                      id="reg-email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrors((prev) => ({ ...prev, email: "" }));
                      }}
                      onFocus={() => setFocusedField("email")}
                      onBlur={() => setFocusedField(null)}
                      type="email"
                      placeholder="Enter your email address"
                      autoComplete="email"
                      className="flex-1 min-w-0 w-full bg-transparent text-[#111827] text-[15px] font-medium placeholder-[#9CA3AF] focus:outline-none"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-red-500 text-[11px] font-medium mt-1 flex items-center gap-1">
                      <span>⚠️</span>
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {/* 3. Mobile Number * */}
                <div>
                  <label htmlFor="reg-mobile" className="text-xs font-bold text-[#1A1A2E] mb-1.5 block cursor-pointer text-left">
                    Mobile Number *
                  </label>
                  <div
                    className={`w-full flex items-center px-4 h-[52px] rounded-2xl bg-white overflow-hidden transition-all ${
                      errors.mobile
                        ? "border-2 border-red-400 bg-red-50/40"
                        : focusedField === "mobile"
                        ? "border-2 border-[#5B21F5] ring-2 ring-[#5B21F5]/10 shadow-sm"
                        : "border border-[#DFD7F7] hover:border-[#C4B5FD]"
                    }`}
                  >
                    <span className="text-[#6B7280] select-none flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </span>
                    <div className="w-[1.5px] h-5 bg-[#D1D5DB] mx-3.5 shrink-0" />
                    <span className="text-[15px] font-bold text-[#5B21F5] shrink-0 select-none">
                      +91
                    </span>
                    <div className="w-[1.5px] h-5 bg-[#D1D5DB] mx-3 shrink-0" />
                    <input
                      id="reg-mobile"
                      value={mobile}
                      onChange={(e) => {
                        setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
                        setErrors((prev) => ({ ...prev, mobile: "" }));
                      }}
                      onFocus={() => setFocusedField("mobile")}
                      onBlur={() => setFocusedField(null)}
                      type="tel"
                      maxLength={10}
                      placeholder="Enter 10-digit mobile number"
                      autoComplete="tel"
                      className="flex-1 min-w-0 w-full bg-transparent text-[#111827] text-[15px] font-medium placeholder-[#9CA3AF] focus:outline-none"
                    />
                  </div>
                  {errors.mobile && (
                    <p className="text-red-500 text-[11px] font-medium mt-1 flex items-center gap-1">
                      <span>⚠️</span>
                      <span>{errors.mobile}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Send OTP to Email Button */}
              <div className="w-full pt-4">
                <button
                  type="submit"
                  disabled={loading || !name.trim() || !email.trim() || mobile.replace(/\D/g, "").length !== 10}
                  className="w-full bg-[#5B21F5] hover:bg-[#4E17DC] active:scale-[0.99] text-white font-bold h-[54px] rounded-2xl transition-all shadow-lg shadow-[#5B21F5]/25 disabled:opacity-50 flex items-center justify-center gap-2 text-base cursor-pointer"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      <span>Sending OTP to Email…</span>
                    </>
                  ) : (
                    <>
                      <span>Send OTP to Email</span>
                      <span className="text-lg font-bold leading-none">→</span>
                    </>
                  )}
                </button>
              </div>

              {/* Terms of Service */}
              <p className="text-center text-[12px] text-[#6B5E87] leading-relaxed mt-4 px-2">
                By registering, you agree to our<br />
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('mohallamart-open-policy', { detail: 'terms' }))}
                  className="text-[#5B21F5] font-semibold underline hover:text-[#4A17D4] cursor-pointer"
                >
                  Terms of Service
                </button>
                ,{" "}
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('mohallamart-open-policy', { detail: 'privacy' }))}
                  className="text-[#5B21F5] font-semibold underline hover:text-[#4A17D4] cursor-pointer"
                >
                  Privacy Policy
                </button>
                {" "}and{" "}
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('mohallamart-open-policy', { detail: 'cookie' }))}
                  className="text-[#5B21F5] font-semibold underline hover:text-[#4A17D4] cursor-pointer"
                >
                  Cookie Policy
                </button>
                .
              </p>

              {/* Already have an account? Login */}
              <div className="mt-4 text-center">
                <span className="text-xs text-[#6B5E87]">
                  Already have an account?{" "}
                </span>
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                >
                  Login
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* SCREEN 2 — OTP VERIFICATION */
          <div className="flex-1 flex flex-col justify-start">
            <div className="flex flex-col items-center w-full">
              {/* Centered Logo Area */}
              <div
                className={`flex flex-col items-center transition-all duration-200 ${
                  isKeyboardOpen ? "mt-1 mb-2" : "mt-2 sm:mt-4 mb-5 sm:mb-6"
                }`}
              >
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-[22px] bg-[#008037] flex items-center justify-center overflow-hidden shadow-lg shadow-[#008037]/25">
                  <img
                    src={logoImg}
                    alt="MohallaShop"
                    className="w-full h-full object-cover"
                    style={LOGO_STYLE}
                  />
                </div>
                <div className="font-display font-extrabold text-[22px] sm:text-[24px] tracking-tight text-[#1A162B] mt-2">
                  Mohalla<span className="text-[#5B21F5]">Shop</span>
                </div>
              </div>

              {/* Heading & Subheading */}
              <div className="w-full text-center mb-5">
                <h2 className="font-display font-extrabold text-[24px] sm:text-[28px] text-[#111827] leading-tight">
                  Verify Your Email
                </h2>
                <p className="text-[13px] sm:text-[14px] text-[#6B5E87] mt-1 font-medium">
                  Enter the 6-digit OTP sent to your email
                </p>
              </div>

              {/* Email Verification Info Card (Exact match with reference) */}
              <div className="w-full bg-white border border-[#E9DFFC] rounded-2xl p-4 shadow-xs flex items-center gap-3.5 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5FF] border border-[#E9DFFC] flex items-center justify-center text-[#5B21F5] shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <polyline points="3 7 12 13 21 7" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-[12px] text-[#5B21F5] font-semibold leading-tight">
                    Verification code sent to
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#5B21F5] truncate mt-0.5">
                    {email}
                  </p>
                </div>
              </div>

              {/* OTP Form */}
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  verifyAndRegister();
                }}
                className="w-full flex flex-col items-center"
              >
                <div className="w-full mb-3 text-left">
                  <label className="text-xs font-bold text-[#1A1A2E] mb-2 block">
                    Enter the 6-digit OTP
                  </label>
                  <OtpInput
                    value={otp}
                    onChange={(v) => {
                      setOtp(v);
                      setErrors({});
                    }}
                  />
                </div>

                {/* Helpful Spam / Promotions note */}
                <div className="w-full mb-3 px-3 py-2 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-[11px] sm:text-xs flex items-center justify-between gap-1.5 text-left">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="flex-shrink-0">💡</span>
                    <span className="truncate">Not in inbox? Check <b>Spam</b> or <b>Updates</b> folder</span>
                  </div>
                  <a
                    href="https://mail.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#B45309] hover:underline font-bold text-[11px] whitespace-nowrap flex-shrink-0"
                  >
                    Open Gmail ↗
                  </a>
                </div>

                {errors.otp && (
                  <p className="text-red-500 text-xs font-medium text-center flex items-center justify-center gap-1.5 my-2 animate-shake">
                    <span>⚠️</span>
                    <span>{errors.otp}</span>
                  </p>
                )}

                {/* Verify Email Button */}
                <div className="w-full pt-2">
                  <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="w-full bg-[#5B21F5] hover:bg-[#4E17DC] active:scale-[0.99] text-white font-bold h-[54px] rounded-2xl transition-all shadow-lg shadow-[#5B21F5]/25 disabled:opacity-50 flex items-center justify-center gap-2 text-base cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <span>Verifying…</span>
                      </>
                    ) : (
                      <>
                        <span>Verify Email</span>
                        <span className="text-lg font-bold leading-none">→</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Resend OTP & Change email / mobile */}
                <div className="flex flex-col items-center justify-center gap-2 text-xs text-[#7C6FA0] pt-4">
                  {timer > 0 ? (
                    <span className="font-medium text-[#7C6FA0]">Resend OTP in ({timer}s)</span>
                  ) : (
                    <button
                      type="button"
                      onClick={sendOtp}
                      className="text-[#5B21F5] font-bold hover:underline cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      try { sessionStorage.removeItem("mohallamart_pending_reg"); } catch { }
                      setStep("details");
                      setOtp("");
                      setErrors({});
                    }}
                    className="text-[#7C6FA0] hover:text-[#1A1A2E] underline mt-1 cursor-pointer"
                  >
                    Change email / mobile
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}





// ─── Cookie Consent Banner ───────────────────────────────────────────────────
const COOKIE_CONSENT_KEY = "mohallamart_cookie_consent";

function CookieConsentBanner({ onOpenPolicy }: { onOpenPolicy: (tab: PolicyTab) => void }) {
  const [visible, setVisible] = useState(() => {
    try {
      return !localStorage.getItem(COOKIE_CONSENT_KEY);
    } catch {
      return true;
    }
  });

  const handleAccept = () => {
    try { localStorage.setItem(COOKIE_CONSENT_KEY, "accepted"); } catch { }
    setVisible(false);
  };

  const handleDecline = () => {
    try { localStorage.setItem(COOKIE_CONSENT_KEY, "declined"); } catch { }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="cookie-consent-banner" role="dialog" aria-label="Cookie consent" aria-describedby="cookie-consent-text">
      <div className="max-w-3xl mx-auto bg-[#1A1A2E] border border-[#3E3A68] rounded-2xl shadow-2xl px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
        <div className="flex-1" id="cookie-consent-text">
          <p className="text-xs sm:text-sm text-white font-semibold mb-1 flex items-center gap-1.5">
            <span>🍪</span> We value your privacy
          </p>
          <p className="text-[11px] sm:text-xs text-[#A198BD] leading-relaxed">
            MohallaShop uses browser storage (not tracking cookies) for essential functions like keeping you logged in and saving your cart. No third-party analytics or advertising trackers are used.{" "}
            <button
              type="button"
              onClick={() => onOpenPolicy("cookie")}
              className="text-[#A78BFA] underline hover:text-white transition-colors"
            >
              Read our Cookie Policy
            </button>
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleDecline}
            className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold text-[#A198BD] hover:text-white border border-[#3E3A68] rounded-xl transition-colors cursor-pointer"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="flex-1 sm:flex-none px-5 py-2 text-xs font-bold text-white bg-[#5B21F5] hover:bg-[#4A17D4] rounded-xl transition-colors cursor-pointer shadow-lg shadow-[#5B21F5]/30"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [sellerInitialMode, setSellerInitialMode] = useState<"intro" | "registration" | "dashboard" | "status" | "login">(() => {
    if (typeof window !== "undefined") {
      const p = window.location.pathname.toLowerCase();
      const h = window.location.hostname.toLowerCase();
      const isSeller = h === "seller.mohallashop.in" || h.startsWith("seller.") || h.startsWith("shop.");
      if (p === "/seller/register" || p.startsWith("/seller/register") || (isSeller && (p === "/register" || p.startsWith("/register")))) return "registration";
      if (p === "/seller/status" || p.startsWith("/seller/status") || (isSeller && (p === "/status" || p.startsWith("/status")))) return "status";
      if (p === "/seller/dashboard" || p.startsWith("/seller/dashboard") || (isSeller && (p === "/dashboard" || p.startsWith("/dashboard")))) return "dashboard";
      if (p === "/seller/login" || p.startsWith("/seller/login") || (isSeller && (p === "/login" || p.startsWith("/login")))) return "login";
      if (isSeller && (p === "/seller" || p === "/" || p === "")) {
        try {
          const stored = localStorage.getItem("mohallamart_seller_auth");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed && (parsed.status === "approved" || parsed.verified)) {
              return "dashboard";
            }
          }
        } catch {}
      }
    }
    return "intro";
  });

  // Default view: checks host first, then direct path
  const [view, setView] = useState<View>(() => {
    if (typeof window !== "undefined") {
      const h = window.location.hostname.toLowerCase();
      const p = window.location.pathname.toLowerCase();

      // 1. Delivery Partner / Rider domain (partner.mohallashop.in, rider.*, delivery.*) or /rider, /partner, /is
      const isRiderDomain =
        h === "partner.mohallashop.in" ||
        h.startsWith("partner.") ||
        h.startsWith("rider.") ||
        h.startsWith("delivery.");
      if (
        isRiderDomain ||
        p === "/rider" ||
        p.startsWith("/rider/") ||
        p === "/partner" ||
        p.startsWith("/partner/") ||
        p === "/delivery-partner" ||
        p.startsWith("/delivery-partner/") ||
        p === "/is" ||
        p.startsWith("/is/")
      ) {
        return "rider";
      }

      // 2. Seller domain (seller.mohallashop.in, seller.*, shop.*) or /seller
      const isSellerDomain =
        h === "seller.mohallashop.in" ||
        h.startsWith("seller.") ||
        h.startsWith("shop.");
      if (
        isSellerDomain ||
        p.startsWith("/become-a-seller") ||
        p.startsWith("/seller-partner") ||
        p.startsWith("/seller")
      ) {
        return "seller";
      }

      if (p.startsWith("/admin") || h.startsWith("admin.")) {
        return "admin";
      }
      if (p.startsWith("/cart") || p === "/checkout") return "cart";
      if (p.startsWith("/track-order/")) return "track-order";
      if (p.startsWith("/order-success/")) return "order-confirmation";
      if (p.startsWith("/orders/")) return "order-details";
      if (p === "/orders" || p === "/account") return "account";
      if (p === "/login") return "login";
      if (p === "/register") return "register";
      if (p === "/search") return "search";
      if (p === "/all-shops") return "all-shops";
      if (p === "/combo-offers") return "combo-offers";
      if (p === "/categories") return "categories";
      if (p === "/products" || p === "/deals") return "products";
      if (p.startsWith("/shop/")) return "shop";
      if (p === "/" || p === "" || p === "/home") return "home";
      return "not-found";
    }
    return "home";
  });

  // Always clean up any legacy persisted view from localStorage & configure manual scroll restoration
  useEffect(() => {
    try {
      localStorage.removeItem("mohallamart.view");
    } catch { }
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const [headerHeight, setHeaderHeight] = useState<number>(view === "home" ? 140 : 60);

  useEffect(() => {
    const updateHeaderHeight = () => {
      const el = document.querySelector(".app-header");
      if (el) {
        const h = Math.round(el.getBoundingClientRect().height);
        if (h > 0) {
          setHeaderHeight((prev) => (Math.abs(prev - h) > 3 ? h : prev));
          document.documentElement.style.setProperty("--app-header-height", `${h}px`);
        }
      }
    };
    updateHeaderHeight();
    const timer = setTimeout(updateHeaderHeight, 60);
    window.addEventListener("resize", updateHeaderHeight);

    const el = document.querySelector(".app-header");
    let observer: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        updateHeaderHeight();
      });
      observer.observe(el);
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateHeaderHeight);
      if (observer) observer.disconnect();
    };
  }, [view]);
  const [user, setUser] = useState<User | null>(
    () => getInitialSupabaseUser(),
  );
  const [authInitializing, setAuthInitializing] = useState<boolean>(
    () => hasPotentialAuthSession(),
  );

  // Initial page load smooth skeleton state: Prevents blank white screen while assets/state initialize
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(() => {
    return typeof window !== "undefined" && (!window.location.pathname || window.location.pathname === "/" || window.location.pathname === "/home");
  });

  useEffect(() => {
    if (!isInitialLoading) return;
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 280);
    return () => clearTimeout(timer);
  }, [isInitialLoading]);

  const currentUserIdRef = useRef<string | number | null>(user?.id || null);

  useEffect(() => {
    currentUserIdRef.current = user?.id || null;
  }, [user?.id]);
  const [savedAddress, setSavedAddress] = useState<Address | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(0);
  const [selectedNavCategory, setSelectedNavCategory] = useState<string>("all");
  const [activeShop, setActiveShop] = useState<Shop | null>(null);
  const [inlineShop, setInlineShop] = useState<Shop | null>(null);
  const [completedOrderId, setCompletedOrderId] = useState<number | string | null>(null);
  const [completedOrderRecord, setCompletedOrderRecord] = useState<OrderRecord | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<number | string | null>(null);
  const [detailOrderId, setDetailOrderId] = useState<number | string | null>(null);
  const [orderDetailSource, setOrderDetailSource] = useState<"orders" | "confirmation" | "tracking">("orders");
  const [selectedDeliveryAddress, setSelectedDeliveryAddress] = useState<Address | null>(null);
  const [selectedDeliveryOption, setSelectedDeliveryOption] = useState<DeliverySelection | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>("cod");

  // Auto-sync user's active/default saved address into selectedDeliveryAddress
  useEffect(() => {
    if (!user?.id) return;
    apiFetchAddresses(user.id)
      .then((list) => {
        if (list && list.length > 0) {
          const def = list.find((a: Address) => a.is_default || a.isDefault) || list[0];
          if (def) {
            setSelectedDeliveryAddress((prev) => prev || def);
          }
        }
      })
      .catch(() => {});
  }, [user]);

  // Live Shops State: Initialized with verified SHOPS and synchronized with /api/shops backend
  const [shops, setShops] = useState<Shop[]>(SHOPS);

  useEffect(() => {
    fetch("/api/shops")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.shops && Array.isArray(data.shops) && data.shops.length > 0) {
          const apiShops: Shop[] = data.shops.map((s: any) => {
            const curatedMatch = SHOPS.find(
              (cs) => cs.name.trim().toLowerCase() === (s.name || "").trim().toLowerCase()
            );
            const validImg =
              s.image_url && s.image_url !== "/images/1604719312566-8912e9227c6a.jpg"
                ? s.image_url
                : curatedMatch?.img || s.image_url || "/categories/placeholder.svg";

            return {
              id: s.id,
              slug: s.slug || slugifyShop(s.name),
              name: s.name,
              tag: s.tag || s.category || "Grocery",
              dist: s.distance || "0.4 km · Morena",
              time: s.delivery_time || "15–25 min",
              min: s.minimum_order || "₹99",
              rating: String(s.rating || "4.9"),
              img: validImg,
              address: s.address,
              phone: s.phone,
              sellerId: s.seller_id,
            };
          });

          // Deduplicate shops by normalized name and ID so duplicate database rows don't repeat the same shop
          const merged: Shop[] = [];
          const seenShopKeys = new Set<string>();

          for (const s of apiShops) {
            const key = s.name.trim().toLowerCase();
            if (!seenShopKeys.has(key)) {
              seenShopKeys.add(key);
              merged.push(s);
            }
          }
          for (const s of SHOPS) {
            const key = s.name.trim().toLowerCase();
            if (!seenShopKeys.has(key) && !merged.some((m) => m.id === s.id)) {
              seenShopKeys.add(key);
              merged.push(s);
            }
          }
          setShops(merged);
        }
      })
      .catch((err) => console.warn("Failed to fetch live shops:", err));
  }, []);

  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [policyModalTab, setPolicyModalTab] = useState<PolicyTab>("terms");
  const [partnerPortalOpen, setPartnerPortalOpen] = useState(false);
  const [partnerPortalType, setPartnerPortalType] = useState<"merchant" | "delivery">("merchant");

  // Listen for policy modal open events from login/register forms
  useEffect(() => {
    const handler = (e: Event) => {
      const tab = (e as CustomEvent).detail as PolicyTab;
      if (tab) {
        setPolicyModalTab(tab);
        setPolicyModalOpen(true);
      }
    };
    window.addEventListener("mohallamart-open-policy", handler);
    return () => window.removeEventListener("mohallamart-open-policy", handler);
  }, []);

  // Dedicated URL path and hash detection for Privacy Policy and Terms and Conditions pages
  useEffect(() => {
    if (typeof window === "undefined") return;
    const checkPolicyRoutes = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (path.includes("privacy") || hash.includes("privacy")) {
        setPolicyModalTab("privacy");
        setPolicyModalOpen(true);
      } else if (path.includes("terms") || hash.includes("terms")) {
        setPolicyModalTab("terms");
        setPolicyModalOpen(true);
      } else if (path.includes("cookie") || hash.includes("cookie")) {
        setPolicyModalTab("cookie");
        setPolicyModalOpen(true);
      } else if (path.includes("refund") || path.includes("cancellation") || hash.includes("refund") || hash.includes("cancellation")) {
        setPolicyModalTab("cancellation");
        setPolicyModalOpen(true);
      }
    };
    checkPolicyRoutes();
    window.addEventListener("hashchange", checkPolicyRoutes);
    return () => window.removeEventListener("hashchange", checkPolicyRoutes);
  }, []);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem("mohallamart.cart");
      return stored ? mergeCartItems(JSON.parse(stored)) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("mohallamart.cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // Global coupon state applied to cart & carried to checkout
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Sync cart with backend database on mount & when user changes
  useEffect(() => {
    apiFetchCart(user?.id || null).then((dbCart) => {
      if (dbCart && Array.isArray(dbCart)) {
        setCartItems(mergeCartItems(dbCart));
      }
    });
  }, [user]);

  // When opening cart: re-verify with database for logged-in users only in background
  useEffect(() => {
    if (view === "cart" && user?.id) {
      apiFetchCart(user.id).then((dbCart) => {
        if (dbCart && Array.isArray(dbCart) && dbCart.length > 0) {
          setCartItems(mergeCartItems(dbCart));
        }
      }).catch(() => {});
    }
  }, [view, user?.id]);

  const [walletTopUpAmount, setWalletTopUpAmount] = useState<number | null>(null);

  // Guard: if navigating to payment with empty cart (and not for wallet top-up), redirect to cart
  useEffect(() => {
    if (view === "payment" && !walletTopUpAmount && cartItems.length === 0) {
      setView("cart");
      try {
        window.history.replaceState({ view: "cart" }, "", "/cart");
      } catch { }
    }
  }, [view, cartItems.length, walletTopUpAmount]);
  const [postLoginView, setPostLoginView] = useState<View>("home");
  const [registerEmailPrefill, setRegisterEmailPrefill] = useState("");
  const [registerMobilePrefill, setRegisterMobilePrefill] = useState("");
  const [pendingAccountSection, setPendingAccountSection] =
    useState<AccountSection | null>(null);
  const [accountSection, setAccountSection] =
    useState<AccountSection>("menu");
  const isMobile = useIsMobile();
  const isNavVisible = useScrollDirection(20, 8);
  const [productListingParams, setProductListingParams] = useState<{
    title?: string;
    subtitle?: string;
    category?: string;
    collection?: string;
    shopName?: string;
  }>({});
  const [locationStatus, setLocationStatus] = useState<
    "idle" | "granted" | "denied"
  >("idle");
  const [deliveryAddress, setDeliveryAddress] = useState<string>(() => {
    try {
      const stored = localStorage.getItem("mohallamart.delivery_address");
      if (stored && !isRawCoordinate(stored) && stored !== DEFAULT_ENGLISH_ADDRESS) {
        return cleanEnglishAddress(stored);
      }
      return "Select Location";
    } catch {
      return "Select Location";
    }
  });
  const [deliveryTime, setDeliveryTime] = useState<string>("15–25 min");
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [showLocationModal, setShowLocationModal] = useState<boolean>(false);
  const [selectedGridCategory, setSelectedGridCategory] = useState<CategoryTileItem | null>(null);

  // Synchronize deliveryTime dynamically with selected activeShop or cart store
  useEffect(() => {
    if (view === "shop" && activeShop) {
      setDeliveryTime(activeShop.time || activeShop.delivery_time || "15–25 min");
    } else if (cartItems.length > 0) {
      const firstShopName = cartItems[0]?.shop;
      const matched = shops.find((s) => s.name === firstShopName);
      if (matched?.time) {
        setDeliveryTime(matched.time);
      }
    } else if (shops.length > 0 && shops[0]?.time) {
      setDeliveryTime(shops[0].time);
    }
  }, [view, activeShop, cartItems, shops]);

  const fetchAddressFromCoords = useCallback(
    async (lat: number, lon: number, isInteractive = false, accuracy?: number) => {
      if (isInteractive) {
        setIsLocating(true);
      }
      try {
        const detailed = await getDetailedLocationFromCoords(lat, lon, accuracy);
        if (detailed && detailed.title && !isRawCoordinate(detailed.title)) {
          setDeliveryAddress(detailed.title);
          try {
            localStorage.setItem("mohallamart.delivery_address", detailed.title);
            if (detailed.fullAddress) {
              localStorage.setItem("mohallamart.delivery_address_full", detailed.fullAddress);
            }
            localStorage.setItem(
              "mohallamart.delivery_coords",
              JSON.stringify({ lat, lon, accuracy, timestamp: Date.now() })
            );
          } catch { }
        }
      } catch {
        try {
          const fallback = await reverseGeocodeToEnglish(lat, lon, accuracy);
          if (fallback && !isRawCoordinate(fallback)) {
            setDeliveryAddress(fallback);
            try {
              localStorage.setItem("mohallamart.delivery_address", fallback);
            } catch { }
          }
        } catch { }
      } finally {
        setIsLocating(false);
      }
    },
    [],
  );

  const [cartError, setCartError] = useState<string | null>(null);
  const cartErrorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showCartError = useCallback((msg: string) => {
    setCartError(msg);
    if (cartErrorTimerRef.current) clearTimeout(cartErrorTimerRef.current);
    cartErrorTimerRef.current = setTimeout(() => setCartError(null), 3500);
  }, []);

  const requestLocation = useCallback(
    (interactive = false) => {
      // If running in background (non-interactive), respect user's manual address selection
      if (!interactive) {
        try {
          const isManual = localStorage.getItem("mohallamart.manual_location_set") === "true";
          if (isManual) return;
        } catch { }
      }

      if (!navigator.geolocation) {
        setLocationStatus("denied");
        if (interactive) {
          alert("Geolocation is not supported by your browser or device.");
        }
        return;
      }

      // Only show active locating spinner if user clicked explicitly
      if (interactive) {
        setIsLocating(true);
      }

      const highAccuracyOptions: PositionOptions = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      };

      const fallbackOptions: PositionOptions = {
        enableHighAccuracy: false,
        timeout: 6000,
        maximumAge: 60000,
      };

      const handleSuccess = (pos: GeolocationPosition) => {
        setLocationStatus("granted");
        const { latitude, longitude, accuracy } = pos.coords;

        // If user explicitly clicked "Use Current Location", clear manual lock
        if (interactive) {
          try {
            localStorage.removeItem("mohallamart.manual_location_set");
          } catch { }
        }

        fetchAddressFromCoords(latitude, longitude, interactive, accuracy);
        setShowLocationModal(false);
      };

      const handleFallback = () => {
        navigator.geolocation.getCurrentPosition(
          handleSuccess,
          (fallbackErr) => {
            setLocationStatus("denied");
            setIsLocating(false);
            if (interactive && fallbackErr.code === fallbackErr.PERMISSION_DENIED) {
              alert(
                "Location permission was denied. Please allow location access in your browser settings to detect your address.",
              );
            }
          },
          fallbackOptions,
        );
      };

      navigator.geolocation.getCurrentPosition(
        handleSuccess,
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setLocationStatus("denied");
            setIsLocating(false);
            if (interactive) {
              alert(
                "Location permission is denied. Please allow location access in your browser settings to detect your live location.",
              );
            }
          } else {
            // High accuracy timed out or hardware unavailable -> fallback to network location
            handleFallback();
          }
        },
        highAccuracyOptions,
      );
    },
    [fetchAddressFromCoords],
  );

  // Background check: Auto-detect location on load like Blinkit / Zepto
  useEffect(() => {
    try {
      const isManual = localStorage.getItem("mohallamart.manual_location_set") === "true";
      const stored = localStorage.getItem("mohallamart.delivery_address") || "";
      const isDefaultPlaceholder =
        !stored ||
        stored === "Select Location" ||
        stored === "Morena, Madhya Pradesh" ||
        stored === "Morena" ||
        stored === DEFAULT_ENGLISH_ADDRESS;

      if (!isManual || isDefaultPlaceholder) {
        if ("permissions" in navigator && navigator.permissions?.query) {
          navigator.permissions
            .query({ name: "geolocation" as PermissionName })
            .then((result) => {
              if (result.state === "granted" || result.state === "prompt") {
                if (result.state === "granted") setLocationStatus("granted");
                requestLocation(false);
              } else if (result.state === "denied") {
                setLocationStatus("denied");
                // IP-based quick city detection if GPS is blocked
                fetch("https://ipapi.co/json/")
                  .then((res) => res.json())
                  .then((data) => {
                    if (data && (data.city || data.region)) {
                      const detected = data.city ? `${data.city}, ${data.region || ""}`.trim() : (data.region || "");
                      if (detected && isDefaultPlaceholder) {
                        setDeliveryAddress(detected);
                        try {
                          localStorage.setItem("mohallamart.delivery_address", detected);
                        } catch {}
                      }
                    }
                  })
                  .catch(() => {});
              }
            })
            .catch(() => {
              requestLocation(false);
            });
        } else {
          requestLocation(false);
        }
      }
    } catch { }
  }, [requestLocation]);


  const addToCart = useCallback(
    (
      item: Omit<CartItem, "qty">,
      sourceEvent?: React.MouseEvent | HTMLElement | { clientX: number; clientY: number }
    ) => {
      if (!item || !item.name) return;

      // Extract unit from item name if not explicitly provided
      let itemUnit = item.unit || item.weight;
      if (!itemUnit) {
        const parenMatch = item.name.match(/\(([^)]+)\)/);
        if (parenMatch) {
          itemUnit = parenMatch[1].trim();
        } else {
          const suffixMatch = item.name.match(
            /\b(\d+(?:\.\d+)?\s*(?:kg|g|gm|l|ltr|ml|pack|pkt|pcs|pc|tablets|capsules))\b/i
          );
          if (suffixMatch) itemUnit = suffixMatch[1].trim();
        }
      }

      const cleanItem = {
        ...item,
        price: Math.max(0, Number(item.price) || 0),
        mrp: item.mrp ? Math.max(0, Number(item.mrp)) : Math.round((Number(item.price) || 0) * 1.15),
        unit: itemUnit || undefined,
        weight: itemUnit || undefined,
      };

      // 1. UPDATE REAL CART STATE FIRST (CART STATE RULE - NEVER DUPLICATE ITEMS)
      setCartItems((prev) => addItemToCart(prev, cleanItem, 1));
      apiAddToCart(cleanItem, user?.id || null, 1).catch((err) => {
        console.error("Cart sync error:", err);
        showCartError("Could not sync item with server. Please check your connection.");
      });
    },
    [user, showCartError],
  );

  const removeFromCart = useCallback(
    (name: string) => {
      setCartItems((prev) => {
        apiUpdateCartQty(name, 0, user?.id || null).catch((err) => {
          console.error("Cart update error:", err);
          showCartError("Failed to update cart quantity on server.");
        });
        return removeItemFromCart(prev, name);
      });
    },
    [user, showCartError],
  );

  const updateCartQty = useCallback(
    (name: string, qty: number) => {
      setCartItems((prev) => {
        apiUpdateCartQty(name, qty, user?.id || null).catch((err) => {
          console.error("Cart update error:", err);
          showCartError("Failed to update cart quantity on server.");
        });
        return updateItemQtyInCart(prev, name, qty);
      });
    },
    [user, showCartError],
  );

  const totalItems = cartItems.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cartItems.reduce((s, i) => s + i.price * i.qty, 0);

  // Chrome-style Top Progress Bar & Halfway Fake Skeleton Transition State
  const [navTransition, setNavTransition] = useState<{
    active: boolean;
    progress: number;
    phase: "loading" | "skeleton" | "ready";
    skeletonType: "shop" | "account" | "all-shops" | "search" | "home" | null;
  }>({
    active: false,
    progress: 0,
    phase: "ready",
    skeletonType: null,
  });

  const startPageTransition = useCallback(
    (
      _skeletonType: "shop" | "account" | "all-shops" | "search" | "home",
      action: () => void,
    ) => {
      action();
      window.scrollTo(0, 0);
    },
    [],
  );

  const navigateTo = useCallback(
    (
      newView: View,
      options?: {
        orderId?: number | string;
        order?: OrderRecord;
        section?: AccountSection;
        address?: Address | null;
        deliveryOption?: DeliverySelection;
        paymentMethod?: PaymentMethod;
        path?: string;
        sellerMode?: "intro" | "registration" | "dashboard" | "status" | "login";
        shopId?: number | string;
        shop?: Shop;
        walletTopUpAmount?: number | null;
      },
    ) => {
      // Cross-domain redirection: mohallashop.in -> partner.mohallashop.in (rider) or seller.mohallashop.in (seller)
      if (typeof window !== "undefined") {
        const h = (window.location.hostname || "").toLowerCase();
        const isMainDomain = h === "mohallashop.in" || h === "www.mohallashop.in";

        if (isMainDomain && newView === "rider") {
          window.location.href = "https://partner.mohallashop.in";
          return;
        }

        if (isMainDomain && (newView === "seller" || newView === "become-a-seller")) {
          let targetSub = "";
          if (options?.sellerMode === "registration") targetSub = "/register";
          else if (options?.sellerMode === "status") targetSub = "/status";
          else if (options?.sellerMode === "dashboard") targetSub = "/dashboard";
          else if (options?.sellerMode === "login") targetSub = "/login";
          window.location.href = `https://seller.mohallashop.in${targetSub}`;
          return;
        }
      }

      let path = options?.path;
      if (!path) {
        switch (newView) {
          case "home":
            path = "/";
            break;
          case "shop": {
            const sid =
              options?.shopId ||
              options?.shop?.id ||
              (options?.shop?.name ? slugifyShop(options.shop.name) : "1");
            path = `/shop/${sid}`;
            break;
          }
          case "cart":
            path = "/cart";
            break;
          case "payment":
            path = "/payment";
            break;
          case "order-confirmation":
            path = `/order-success/${options?.orderId || completedOrderId || ""}`;
            break;
          case "track-order":
            path = `/track-order/${options?.orderId || trackingOrderId || ""}`;
            break;
          case "order-details":
            path = `/orders/${options?.orderId || detailOrderId || ""}`;
            break;
          case "all-shops":
            path = "/all-shops";
            break;
          case "search":
            path = "/search";
            break;
          case "account":
            path = options?.section === "orders" ? "/orders" : "/account";
            break;
          case "combo-offers":
            path = "/combo-offers";
            break;
          case "categories":
            path = "/categories";
            break;
          case "products":
            path = "/products";
            break;
          case "become-a-seller":
          case "seller": {
            const isSellerDomain =
              typeof window !== "undefined" &&
              ((window.location.hostname || "").toLowerCase() === "seller.mohallashop.in" ||
                (window.location.hostname || "").toLowerCase().startsWith("seller.") ||
                (window.location.hostname || "").toLowerCase().startsWith("shop."));
            const base = isSellerDomain ? "" : "/seller";
            if (options?.sellerMode === "registration") path = `${base}/register`;
            else if (options?.sellerMode === "status") path = `${base}/status`;
            else if (options?.sellerMode === "dashboard") path = `${base}/dashboard`;
            else if (options?.sellerMode === "login") path = `${base}/login`;
            else path = isSellerDomain ? "/" : "/seller";
            break;
          }
          case "rider": {
            const isRiderDomain =
              typeof window !== "undefined" &&
              ((window.location.hostname || "").toLowerCase() === "partner.mohallashop.in" ||
                (window.location.hostname || "").toLowerCase().startsWith("partner.") ||
                (window.location.hostname || "").toLowerCase().startsWith("rider."));
            path = isRiderDomain ? "/" : "/rider";
            break;
          }
          case "admin":
            path = "/admin";
            break;
          case "not-found":
            path = "/404";
            break;
          default:
            path = "/";
        }
      }

      if (options?.shop) {
        setActiveShop(options.shop);
      }
      if (options?.sellerMode) {
        setSellerInitialMode(options.sellerMode);
      }
      if (options?.orderId !== undefined) {
        setCompletedOrderId(options.orderId);
        setTrackingOrderId(options.orderId);
        setDetailOrderId(options.orderId);
      }
      if (options?.order) {
        setCompletedOrderRecord(options.order);
      }
      if (options?.section) {
        setAccountSection(options.section);
      }
      if (options?.address) {
        setSelectedDeliveryAddress(options.address);
      }
      if (options?.deliveryOption) {
        setSelectedDeliveryOption(options.deliveryOption);
      }
      if (options?.paymentMethod) {
        setSelectedPaymentMethod(options.paymentMethod);
      }
      if (options?.walletTopUpAmount !== undefined) {
        setWalletTopUpAmount(options.walletTopUpAmount);
      } else if (newView !== "payment") {
        setWalletTopUpAmount(null);
      }

      if (newView === "payment") {
        setNavTransition({
          active: false,
          progress: 0,
          phase: "ready",
          skeletonType: null,
        });
      }

      try {
        window.history.pushState({ view: newView, ...options }, "", path);
      } catch { }

      // Trigger Chrome-style Top Progress Bar
      startTopProgress();
      setView(newView);
      window.scrollTo(0, 0);
    },
    [completedOrderId, trackingOrderId, detailOrderId],
  );

  const goToShop = useCallback(
    (shop: Shop) => {
      setInlineShop(null);
      setActiveShop(shop);
      const sid = shop.id !== undefined ? String(shop.id) : slugifyShop(shop.name);
      navigateTo("shop", { shopId: sid, shop });
      window.scrollTo(0, 0);
    },
    [navigateTo],
  );

  const selectInlineShop = useCallback(
    (shop: Shop) => {
      goToShop(shop);
    },
    [goToShop],
  );

  // Animate Chrome-Style Top Progress Bar across page/view changes
  useEffect(() => {
    startTopProgress();
    const timer = setTimeout(() => {
      doneTopProgress();
    }, 280);
    return () => clearTimeout(timer);
  }, [view]);

  // Reactive SEO & Canonical Head Synchronization
  useEffect(() => {
    if (typeof window === "undefined") return;
    const h = (window.location.hostname || "").toLowerCase();
    const isSeller = h === "seller.mohallashop.in" || h.startsWith("seller.") || h.startsWith("shop.");
    const isPartner = h === "partner.mohallashop.in" || h.startsWith("partner.");

    if (isSeller) {
      if (sellerInitialMode === "registration") {
        applySEO({
          title: "Register as Seller - MohallaShop Merchant Portal",
          description: "Join MohallaShop as a verified neighborhood merchant. Reach nearby local customers and get online orders delivered in 15-30 mins.",
          canonical: `${SELLER_BASE_URL}/register`,
          robots: "noindex, nofollow",
        });
      } else if (sellerInitialMode === "login") {
        applySEO({
          title: "Seller Login - MohallaShop Merchant Portal",
          description: "Log in to your MohallaShop seller portal to manage store inventory, orders, and daily payouts.",
          canonical: `${SELLER_BASE_URL}/login`,
          robots: "noindex, nofollow",
        });
      } else if (sellerInitialMode === "status") {
        applySEO({
          title: "Application Status - MohallaShop Merchant Portal",
          description: "Check the status of your MohallaShop seller registration and store verification.",
          canonical: `${SELLER_BASE_URL}/status`,
          robots: "noindex, nofollow",
        });
      } else if (sellerInitialMode === "dashboard") {
        applySEO({
          title: "Seller Dashboard - MohallaShop Merchant Portal",
          description: "Manage your local store products, live orders, and business earnings on MohallaShop Merchant Portal.",
          canonical: `${SELLER_BASE_URL}/dashboard`,
          robots: "noindex, nofollow",
        });
      } else {
        applySEO({
          title: "Sell on MohallaShop - Merchant & Seller Portal | Local Quick Commerce",
          description: "Partner with MohallaShop to bring your kirana, pharmacy, dairy, or local shop online. 0% onboarding fee, doorstep delivery fleet provided.",
          canonical: `${SELLER_BASE_URL}/`,
          robots: "index, follow",
        });
      }
      return;
    }

    if (isPartner || view === "rider") {
      applySEO({
        title: "MohallaShop Delivery Partner - Rider Fleet App",
        description: "Join MohallaShop Delivery Fleet. Deliver local orders from neighborhood shops and kiranas in 15-30 minutes with flexible earnings.",
        canonical: `${PARTNER_BASE_URL}/`,
        robots: "index, follow",
      });
      return;
    }

    switch (view) {
      case "home":
        applySEO({
          title: "MohallaShop - Apne Mohalle Ki Dukan | Fast Local Delivery",
          description: "Fast 15-30 minute doorstep delivery from your trusted neighborhood kirana, fresh fruits & vegetables, dairy, pharmacy, and local stores in your mohalla.",
          canonical: `${MAIN_BASE_URL}/`,
          robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
        });
        break;
      case "all-shops":
        applySEO({
          title: "All Local Stores & Kirana Dukaan Near You | MohallaShop",
          description: "Browse verified local kirana, dairy, pharmacy, and daily needs stores with instant 15-30 minute delivery on MohallaShop.",
          canonical: `${MAIN_BASE_URL}/all-shops`,
          robots: "index, follow",
          jsonLd: getBreadcrumbJsonLd([
            { name: "Home", url: `${MAIN_BASE_URL}/` },
            { name: "All Shops", url: `${MAIN_BASE_URL}/all-shops` },
          ]),
        });
        break;
      case "categories":
        applySEO({
          title: "Shop by Category - Groceries & Daily Needs | MohallaShop",
          description: "Browse all grocery categories: fresh fruits, vegetables, dairy, snacks, bakery, staples, and personal care on MohallaShop.",
          canonical: `${MAIN_BASE_URL}/categories`,
          robots: "index, follow",
          jsonLd: getBreadcrumbJsonLd([
            { name: "Home", url: `${MAIN_BASE_URL}/` },
            { name: "Categories", url: `${MAIN_BASE_URL}/categories` },
          ]),
        });
        break;
      case "combo-offers":
        applySEO({
          title: "Value Packs & Grocery Combo Offers Online | MohallaShop",
          description: "Save big on family grocery combos, kitchen value bundles, and daily grocery essentials with fast doorstep delivery on MohallaShop.",
          canonical: `${MAIN_BASE_URL}/combo-offers`,
          robots: "index, follow",
          jsonLd: getBreadcrumbJsonLd([
            { name: "Home", url: `${MAIN_BASE_URL}/` },
            { name: "Combo Offers", url: `${MAIN_BASE_URL}/combo-offers` },
          ]),
        });
        break;
      case "products": {
        const cat = productListingParams?.category;
        if (cat && cat.toLowerCase() !== "all") {
          const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
          applySEO(getCategoryPageSEO(slug, cat));
        } else {
          applySEO({
            title: "Daily Grocery Products, Deals & Discounts | MohallaShop",
            description: "Explore discounted grocery items, daily kitchen essentials, and fresh produce with fast 15-30 min delivery on MohallaShop.",
            canonical: `${MAIN_BASE_URL}/products`,
            robots: "index, follow",
            jsonLd: getBreadcrumbJsonLd([
              { name: "Home", url: `${MAIN_BASE_URL}/` },
              { name: "Products & Deals", url: `${MAIN_BASE_URL}/products` },
            ]),
          });
        }
        break;
      }
      case "search":
        if (searchQuery && searchQuery.trim()) {
          applySEO({
            title: `Search for "${searchQuery.trim()}" | MohallaShop Marketplace`,
            description: `Browse search results for "${searchQuery.trim()}" across local neighborhood stores with fast doorstep delivery on MohallaShop.`,
            canonical: `${MAIN_BASE_URL}/search`,
            robots: "noindex, follow",
            jsonLd: null,
          });
        } else {
          applySEO({
            title: "Search Local Stores & Daily Groceries | MohallaShop",
            description: "Search across hundreds of grocery items, daily essentials, and neighborhood stores with fast 15-30 min delivery on MohallaShop.",
            canonical: `${MAIN_BASE_URL}/search`,
            robots: "index, follow",
            jsonLd: getBreadcrumbJsonLd([
              { name: "Home", url: `${MAIN_BASE_URL}/` },
              { name: "Search", url: `${MAIN_BASE_URL}/search` },
            ]),
          });
        }
        break;
      case "shop": {
        const idOrSlug = activeShop?.slug || (typeof window !== "undefined" ? window.location.pathname.replace(/^\/shop\//i, "") : "");
        const shopSEO = getShopPageSEO(activeShop, idOrSlug);
        applySEO(shopSEO);
        break;
      }
      case "cart":
        applySEO({
          title: "My Cart - MohallaShop",
          description: "Review items in your cart and proceed to secure checkout on MohallaShop.",
          canonical: `${MAIN_BASE_URL}/cart`,
          robots: "noindex, nofollow",
        });
        break;
      case "payment":
        applySEO({
          title: "Checkout & Payment - MohallaShop",
          description: "Complete payment securely for your MohallaShop order.",
          canonical: `${MAIN_BASE_URL}/payment`,
          robots: "noindex, nofollow",
        });
        break;
      case "order-confirmation":
      case "track-order":
      case "order-details":
        applySEO({
          title: "Order Status - MohallaShop",
          description: "Live tracking and details for your MohallaShop delivery order.",
          canonical: `${MAIN_BASE_URL}${typeof window !== "undefined" ? window.location.pathname : "/"}`,
          robots: "noindex, nofollow",
        });
        break;
      case "account":
        applySEO({
          title: "My Account - MohallaShop",
          description: "Manage your profile, delivery addresses, and past orders on MohallaShop.",
          canonical: `${MAIN_BASE_URL}/account`,
          robots: "noindex, nofollow",
        });
        break;
      case "login":
      case "register":
        applySEO({
          title: view === "login" ? "Login - MohallaShop" : "Register - MohallaShop",
          description: "Access your customer account on MohallaShop.",
          canonical: `${MAIN_BASE_URL}/${view}`,
          robots: "noindex, nofollow",
        });
        break;
      case "admin":

        applySEO({
          title: "Administration Portal - MohallaShop",
          description: "Internal operations and system management.",
          canonical: `${MAIN_BASE_URL}/admin`,
          robots: "noindex, nofollow",
        });
        break;
      case "seller":
      case "become-a-seller":
        applySEO({
          title: "Sell on MohallaShop - Merchant & Seller Portal | Local Quick Commerce",
          description: "Register your local store on MohallaShop. 0% onboarding fee, instant customer reach, and delivery fleet provided.",
          canonical: `${SELLER_BASE_URL}/`,
          robots: "index, follow",
        });
        break;
      case "not-found":
        applySEO({
          title: "404 - Page Not Found | MohallaShop",
          description: "The page or shop you are looking for does not exist on MohallaShop.",
          canonical: `${MAIN_BASE_URL}/404`,
          robots: "noindex, nofollow",
        });
        break;
      default:
        applySEO({
          title: "MohallaShop - Apne Mohalle Ki Dukan",
          description: "Fast 15-30 minute doorstep delivery from your trusted neighborhood stores.",
          canonical: `${MAIN_BASE_URL}/`,
          robots: "index, follow",
        });
        break;
    }
  }, [view, activeShop, sellerInitialMode, searchQuery]);

  useEffect(() => {
    const handlePopState = () => {
      const path = (window.location.pathname || "").toLowerCase();
      const host = (window.location.hostname || "").toLowerCase();
      const isRiderSubdomain =
        host === "partner.mohallashop.in" ||
        host.startsWith("partner.") ||
        host.startsWith("rider.") ||
        host.startsWith("delivery.");
      if (
        isRiderSubdomain ||
        path === "/rider" ||
        path.startsWith("/rider/") ||
        path === "/partner" ||
        path.startsWith("/partner/") ||
        path === "/delivery-partner" ||
        path.startsWith("/delivery-partner/") ||
        path === "/is" ||
        path.startsWith("/is/")
      ) {
        setView("rider");
        return;
      }

      const isSellerSubdomain =
        host === "seller.mohallashop.in" ||
        host.startsWith("seller.") ||
        host.startsWith("shop.");
      if (isSellerSubdomain) {
        if (path === "/register" || path.startsWith("/register") || path === "/seller/register" || path.startsWith("/seller/register")) {
          setSellerInitialMode("registration");
        } else if (path === "/status" || path.startsWith("/status") || path === "/seller/status" || path.startsWith("/seller/status")) {
          setSellerInitialMode("status");
        } else if (path === "/dashboard" || path.startsWith("/dashboard") || path === "/seller/dashboard" || path.startsWith("/seller/dashboard")) {
          setSellerInitialMode("dashboard");
        } else if (path === "/login" || path.startsWith("/login") || path === "/seller/login" || path.startsWith("/seller/login")) {
          setSellerInitialMode("login");
        } else {
          try {
            const raw = localStorage.getItem("mohallamart_seller_auth");
            if (raw) {
              const parsed = JSON.parse(raw);
              if (parsed && (parsed.status === "approved" || parsed.verified)) {
                setSellerInitialMode("dashboard");
              } else {
                setSellerInitialMode("intro");
              }
            } else {
              setSellerInitialMode("intro");
            }
          } catch {
            setSellerInitialMode("intro");
          }
        }
        setView("seller");
        return;
      }

      if (path.startsWith("/admin") || window.location.hostname.startsWith("admin.")) {
        setView("admin");
      } else if (path.startsWith("/seller") || path.startsWith("/become-a-seller") || path.startsWith("/seller-partner") || window.location.hostname.startsWith("shop.")) {
        if (path === "/seller/register" || path.startsWith("/seller/register")) {
          setSellerInitialMode("registration");
        } else if (path === "/seller/status" || path.startsWith("/seller/status")) {
          setSellerInitialMode("status");
        } else if (path === "/seller/dashboard" || path.startsWith("/seller/dashboard")) {
          setSellerInitialMode("dashboard");
        } else if (path === "/seller/login" || path.startsWith("/seller/login")) {
          setSellerInitialMode("login");
        } else {
          setSellerInitialMode("intro");
        }
        setView("seller");
      } else if (path.startsWith("/shop/")) {
        const idOrSlug = window.location.pathname.replace(/^\/shop\//i, "");
        const matched = findShopByIdOrSlug(idOrSlug, SHOPS) || findShopByIdOrSlug(idOrSlug, shops);
        if (matched) {
          setActiveShop(matched);
          setView("shop");
        } else {
          setActiveShop(null);
          setView("shop");
        }
      } else if (path.startsWith("/order-success/")) {
        const id = window.location.pathname.replace(/^\/order-success\//i, "");
        setCompletedOrderId(id);
        setView("order-confirmation");
      } else if (path.startsWith("/track-order/")) {
        const id = window.location.pathname.replace(/^\/track-order\//i, "");
        setTrackingOrderId(id);
        setView("track-order");
      } else if (path.startsWith("/orders/")) {
        const id = window.location.pathname.replace(/^\/orders\//i, "");
        setDetailOrderId(id);
        setView("order-details");
      } else if (path === "/orders") {
        setAccountSection("orders");
        setView("account");
      } else if (path === "/cart" || path === "/checkout") {
        setView("cart");
        if (path === "/checkout") {
          try {
            window.history.replaceState({ view: "cart" }, "", "/cart");
          } catch { }
        }
      } else if (path === "/payment") {
        setView("payment");
      } else if (path === "/all-shops") {
        setView("all-shops");
      } else if (path === "/search") {
        setView("search");
      } else if (path === "/account") {
        setView("account");
      } else if (path === "/combo-offers") {
        setView("combo-offers");
      } else if (path === "/categories") {
        setView("categories");
      } else if (path.startsWith("/category/") || path.startsWith("/categories/")) {
        const catSlug = path.replace(/^\/categor(y|ies)\//i, "");
        const categoryMap: Record<string, string> = {
          "fruits-veg": "Fruits & Vegetables",
          "dairy-breakfast": "Dairy & Milk",
          "cold-drinks-juices": "Snacks & Drinks",
          "snacks-munchies": "Snacks & Drinks",
          "grocery-staples": "Grocery & Staples",
          "tea-coffee": "Grocery & Staples",
          "bakery-biscuits": "Bakery & Breads",
          "sweet-tooth": "Snacks & Drinks",
          "sauces-instant": "Grocery & Staples",
          "personal-care": "Personal Care",
          "pharma-wellness": "Medicines & Pharmacy",
          "cleaning-essentials": "Household Essentials",
        };
        const catName = categoryMap[catSlug] || catSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        setProductListingParams({
          title: `${catName} Delivery in 15-30 Mins`,
          subtitle: `Fresh essentials delivered from trusted local shops in Morena`,
          category: catName,
        });
        setView("products");
      } else if (path === "/products" || path === "/deals") {
        setView("products");
      } else if (path === "/login") {
        setView("login");
      } else if (path === "/register") {
        setView("register");
      } else if (path === "/" || path === "" || path === "/home") {
        setView("home");
      } else {
        setView("not-found");
      }
    };

    window.addEventListener("popstate", handlePopState);

    const host = (window.location.hostname || "").toLowerCase();
    const isDedicated =
      host === "seller.mohallashop.in" ||
      host.startsWith("seller.") ||
      host === "partner.mohallashop.in" ||
      host.startsWith("partner.") ||
      host.startsWith("rider.") ||
      host.startsWith("delivery.") ||
      host.startsWith("shop.");

    if (isDedicated) {
      handlePopState();
      return () => window.removeEventListener("popstate", handlePopState);
    }

    // Detect fresh session
    let isFreshSession = false;
    try {
      if (!sessionStorage.getItem("mohallamart.session_active")) {
        isFreshSession = true;
        sessionStorage.setItem("mohallamart.session_active", "1");
      }
    } catch { }

    const pathname = (window.location.pathname || "").toLowerCase();

    // Direct rider path on root domain
    if (
      pathname === "/rider" ||
      pathname.startsWith("/rider/") ||
      pathname === "/partner" ||
      pathname.startsWith("/partner/") ||
      pathname === "/delivery-partner" ||
      pathname.startsWith("/delivery-partner/") ||
      pathname === "/is" ||
      pathname.startsWith("/is/")
    ) {
      setView("rider");
      return () => window.removeEventListener("popstate", handlePopState);
    }

    // Direct seller path on root domain
    if (
      pathname === "/seller" ||
      pathname.startsWith("/seller/") ||
      pathname.startsWith("/become-a-seller") ||
      pathname.startsWith("/seller-partner")
    ) {
      handlePopState();
      return () => window.removeEventListener("popstate", handlePopState);
    }

    // If user opened root directly in a fresh session, ensure home view. Otherwise, resolve exact route (or 404)
    if (isFreshSession && (pathname === "/" || pathname === "" || pathname === "/home")) {
      setView("home");
    } else {
      handlePopState();
    }

    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const goHome = useCallback(() => {
    setSelectedCategoryIndex(0);
    setSelectedNavCategory("all");
    navigateTo("home");
  }, [navigateTo]);

  const goCart = useCallback(() => {
    navigateTo("cart");
  }, [navigateTo]);

  const goSearch = useCallback(
    (initialQuery = "") => {
      setSearchQuery(initialQuery);
      navigateTo("search");
    },
    [navigateTo],
  );

  const goAllShops = useCallback(() => {
    navigateTo("all-shops");
  }, [navigateTo]);

  const goComboOffers = useCallback(() => {
    navigateTo("combo-offers");
  }, [navigateTo]);

  const goCategories = useCallback(() => {
    navigateTo("categories");
  }, [navigateTo]);

  const goProducts = useCallback(
    (params?: {
      title?: string;
      subtitle?: string;
      category?: string;
      collection?: string;
      shopName?: string;
    }) => {
      setProductListingParams(params || {});
      navigateTo("products");
    },
    [navigateTo],
  );

  const handleNavCategorySelect = useCallback(
    (catId: string) => {
      if (catId === "more") {
        goCategories();
        return;
      }
      setSelectedNavCategory(catId);
      const slugIndexMap: Record<string, number> = {
        all: 0,
        "fruits-veg": 1,
        dairy: 2,
        grocery: 3,
        "atta-dal": 3,
        bakery: 3,
        snacks: 4,
        "oil-masala": 3,
        "personal-care": 5,
        household: 5,
        medicines: 6,
        "meat-fish": 3,
        "pet-care": 5,
        electronics: 7,
      };
      const targetIndex = slugIndexMap[catId] ?? 0;
      setSelectedCategoryIndex(targetIndex);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [goCategories],
  );

  const handleCategorySelect = useCallback((category: number | string) => {
    const slugMap: Record<number, string> = {
      0: "all",
      1: "fruits-veg",
      2: "dairy",
      3: "grocery",
      4: "snacks",
      5: "personal-care",
      6: "medicines",
      7: "electronics",
    };
    let targetCatId = "all";
    if (typeof category === "number") {
      setSelectedCategoryIndex(category);
      targetCatId = slugMap[category] || "all";
      setSelectedNavCategory(targetCatId);
    } else {
      const cleanCat = category.toLowerCase().replace(/\n/g, " ").trim();
      if (cleanCat.includes("all")) {
        setSelectedCategoryIndex(0);
        setSelectedNavCategory("all");
        targetCatId = "all";
      } else {
        const idx = CATEGORIES.findIndex((c) => {
          const label = c.label.toLowerCase().replace(/\n/g, " ").trim();
          return label.includes(cleanCat) || cleanCat.includes(label);
        });
        const finalIdx = idx !== -1 ? idx : 0;
        setSelectedCategoryIndex(finalIdx);
        targetCatId = slugMap[finalIdx] || "all";
        setSelectedNavCategory(targetCatId);
      }
    }
  }, []);

  const goAccountPage = useCallback(
    (section: AccountSection) => {
      if (section === "seller") {
        navigateTo("seller");
        return;
      }
      setAccountSection(section);
      navigateTo("account", { section });
    },
    [navigateTo],
  );

  const handleLogin = useCallback(
    (u: User) => {
      let finalUser = u;
      if (u.id) {
        saveStoredProfile(String(u.id), u);
      }

      const session: StoredAuthSession = {
        user: u,
        token: createAuthToken(),
        expiresAt: Date.now() + AUTH_SESSION_DAYS * 24 * 60 * 60 * 1000,
      };
      setUser(u);
      if (pendingAccountSection) {
        setAccountSection(pendingAccountSection);
        setPendingAccountSection(null);
        setView("account");
      } else {
        const safeView =
          postLoginView === "seller" ||
          postLoginView === "admin" ||
          postLoginView === "become-a-seller" ||
          postLoginView === "login" ||
          postLoginView === "register"
            ? "home"
            : postLoginView;
        setView(safeView);
      }
      try {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
      } catch {
        // Keep the current login active even when browser storage is blocked.
      }
    },
    [pendingAccountSection, postLoginView],
  );

  const handleSignOut = useCallback(() => {
    // Immediately clear all user and session states without waiting for network
    currentUserIdRef.current = null;
    setUser(null);
    setAuthInitializing(false);
    setAccountSection("menu");
    localStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.removeItem("mohallamart.cart");
    setCartItems([]);

    // Call Supabase signOut in background asynchronously
    supabase.auth.signOut().catch((e) => {
      console.error("Error signing out from Supabase:", e);
    });
  }, []);

  const handleUpdateUser = useCallback(async (updated: User) => {
    setUser(updated);
    if (updated.id) {
      saveStoredProfile(String(updated.id), updated);
      try {
        await supabase.auth.updateUser({
          data: {
            name: updated.name,
            mobile: updated.mobile,
            avatar: updated.avatar,
            gender: updated.gender,
            dob: updated.dob,
            alt_phone: updated.altPhone,
            language: updated.language,
            city: updated.city,
          },
        });
        await supabase.from("profiles").upsert({
          id: updated.id,
          supabase_user_id: updated.id,
          name: updated.name,
          mobile: updated.mobile,
          avatar_url: updated.avatar,
          email: updated.email,
          updated_at: new Date().toISOString(),
        }, { onConflict: "id" });
      } catch (err) {
        console.warn("Could not sync profile to Supabase:", err);
      }
    }
    try {
      const raw = localStorage.getItem(AUTH_SESSION_KEY);
      if (raw) {
        const session = JSON.parse(raw);
        session.user = updated;
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
      }
    } catch { }
  }, []);

  // Supabase Session Restoration and Auth State Listener (Immediate Login State)
  useEffect(() => {
    let isMounted = true;

    // Clean up any residual hash fragments from legacy confirmation links (e.g. #access_token)
    if (
      typeof window !== "undefined" &&
      window.location.hash &&
      (window.location.hash.includes("access_token") || window.location.hash.includes("error_description"))
    ) {
      try {
        window.history.replaceState(null, "", window.location.pathname);
      } catch { }
    }

    // Helper: immediately apply user state from session, then hydrate profile in background
    const applySessionUser = (supaUser: any, token?: string, expiresAt?: number) => {
      if (!isMounted || !supaUser?.id) return;
      const userMeta = supaUser.user_metadata || {};
      const supaEmail = supaUser.email || "";
      const cachedProfile = getStoredProfile(supaUser.id);

      const immediateUser: User = {
        id: supaUser.id,
        email: supaEmail,
        name: userMeta.name || cachedProfile?.name || supaEmail.split("@")[0] || "Customer",
        mobile: userMeta.mobile || cachedProfile?.mobile || "",
        avatar: userMeta.avatar || cachedProfile?.avatar || "",
      };

      currentUserIdRef.current = supaUser.id;
      setUser(immediateUser);
      setAuthInitializing(false);

      if (token) {
        const newLocalSession: StoredAuthSession = {
          user: immediateUser,
          token,
          expiresAt: expiresAt || Date.now() + AUTH_SESSION_DAYS * 24 * 60 * 60 * 1000,
        };
        try {
          localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(newLocalSession));
        } catch { }
      }

      // Non-blocking background profile hydration
      supabase
        .from("profiles")
        .select("*")
        .eq("id", supaUser.id)
        .maybeSingle()
        .then(({ data: dbProfile }) => {
          if (!isMounted) return;
          // Stale user protection: only apply if the active user ID still matches
          if (currentUserIdRef.current !== supaUser.id) return;
          if (dbProfile) {
            const enrichedUser: User = {
              id: supaUser.id,
              email: supaEmail,
              name: dbProfile.name || userMeta.name || cachedProfile?.name || immediateUser.name,
              mobile: dbProfile.mobile || userMeta.mobile || cachedProfile?.mobile || immediateUser.mobile,
              avatar: dbProfile.avatar_url || userMeta.avatar || cachedProfile?.avatar || immediateUser.avatar,
              gender: dbProfile.gender || userMeta.gender || cachedProfile?.gender || immediateUser.gender,
              dob: dbProfile.dob || userMeta.dob || cachedProfile?.dob || immediateUser.dob,
              altPhone: dbProfile.alt_phone || userMeta.alt_phone || cachedProfile?.altPhone || immediateUser.altPhone,
              language: dbProfile.language || userMeta.language || cachedProfile?.language || immediateUser.language,
              city: dbProfile.city || userMeta.city || cachedProfile?.city || immediateUser.city,
            };
            setUser(enrichedUser);
            saveStoredProfile(supaUser.id, enrichedUser);
            try {
              const raw = localStorage.getItem(AUTH_SESSION_KEY);
              if (raw) {
                const s = JSON.parse(raw);
                s.user = enrichedUser;
                localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(s));
              }
            } catch { }
          }
        }, () => {});
    };

    // 1. Immediately restore active Supabase session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!isMounted) return;
      if (error) {
        console.warn("Supabase getSession error:", error.message);
        setAuthInitializing(false);
        return;
      }
      if (session?.user) {
        applySessionUser(
          session.user,
          session.access_token || createAuthToken(),
          session.expires_at ? session.expires_at * 1000 : undefined
        );
      } else {
        currentUserIdRef.current = null;
        localStorage.removeItem(AUTH_SESSION_KEY);
        setUser(null);
        setAuthInitializing(false);
      }
    });

    // 2. Single auth change listener (login, logout, token refresh, user updated)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      if (
        (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") &&
        session?.user
      ) {
        applySessionUser(
          session.user,
          session.access_token || createAuthToken(),
          session.expires_at ? session.expires_at * 1000 : undefined
        );
      } else if (event === "SIGNED_OUT") {
        currentUserIdRef.current = null;
        localStorage.removeItem(AUTH_SESSION_KEY);
        localStorage.removeItem("mohallamart.cart");
        setCartItems([]);
        setUser(null);
        setAuthInitializing(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const session = readAuthSession();
    if (!session) return;
    const remaining = session.expiresAt - Date.now();
    if (remaining <= 0) {
      handleSignOut();
      return;
    }
    // Only schedule setTimeout if it fits within JavaScript's 32-bit integer limit (~24.8 days)
    if (remaining <= MAX_SAFE_TIMEOUT) {
      const timeout = window.setTimeout(handleSignOut, remaining);
      return () => window.clearTimeout(timeout);
    }
  }, [user, handleSignOut]);

  const goLogin = useCallback((targetView?: any) => {
    try {
      sessionStorage.removeItem("mohallamart_pending_login");
    } catch { }

    const validViews: View[] = [
      "home", "shop", "cart", "payment", "order-confirmation",
      "track-order", "order-details", "account", "search",
      "all-shops", "combo-offers", "categories", "products",
      "seller", "become-a-seller", "admin"
    ];

    const safeTarget = typeof targetView === "string" ? targetView : undefined;
    if (safeTarget === "orders") {
      setPendingAccountSection("orders");
      setPostLoginView("account");
    } else if (safeTarget && validViews.includes(safeTarget as View)) {
      setPostLoginView(safeTarget as View);
    } else {
      const currentValidView = (typeof view === "string" && validViews.includes(view as View)) ? (view as View) : "home";
      setPostLoginView(currentValidView === "login" || currentValidView === "register" ? "home" : currentValidView);
    }

    try {
      if (typeof window !== "undefined" && window.location.pathname.toLowerCase() !== "/login") {
        window.history.pushState({ view: "login" }, "", "/login");
      }
    } catch { }
    setView("login");
  }, [view]);

  const handleAuthBack = useCallback(() => {
    setPolicyModalOpen(false);
    setPendingAccountSection(null);

    const validViews: View[] = [
      "home", "shop", "cart", "payment", "order-confirmation",
      "track-order", "order-details", "search",
      "all-shops", "combo-offers", "categories", "products"
    ];

    const safeTarget = (typeof postLoginView === "string" && validViews.includes(postLoginView as any))
      ? (postLoginView as View)
      : "home";

    // If currently on /login or /register, attempt browser history back first
    if (typeof window !== "undefined") {
      const p = window.location.pathname.toLowerCase();
      if ((p === "/login" || p === "/register") && window.history.length > 1) {
        try {
          window.history.back();
          return;
        } catch { }
      }
    }

    setView(safeTarget);
    try {
      window.history.replaceState({ view: safeTarget }, "", safeTarget === "home" ? "/" : `/${safeTarget}`);
    } catch { }
  }, [postLoginView]);

  useEffect(() => {
    if (user && (view === "login" || view === "register")) {
      const target =
        postLoginView === "login" || postLoginView === "register" || (postLoginView as string) === "orders"
          ? "home"
          : postLoginView;
      setView(target);
    }
  }, [user, view, postLoginView]);

  const sidebarWidth = sidebarExpanded ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED;
  const effectiveSidebarWidth = isMobile ? 0 : sidebarWidth;
  // Auth pages are full-screen, no sidebar/header
  if (view === "login") {
    if (authInitializing) {
      return (
        <div className="min-h-screen bg-[#F8F7FF] flex items-center justify-center p-4">
          <div className="w-10 h-10 rounded-full border-3 border-[#EDE9FE] border-t-[#5B21F5] animate-spin" />
        </div>
      );
    }
    if (user) {
      return null;
    }
    return (
      <>
        <LoginPage
          onLogin={handleLogin}
          onGoRegister={(prefillEmail, prefillMobile) => {
            if (prefillEmail) setRegisterEmailPrefill(prefillEmail);
            if (prefillMobile) setRegisterMobilePrefill(prefillMobile);
            try {
              if (typeof window !== "undefined" && window.location.pathname.toLowerCase() !== "/register") {
                window.history.pushState({ view: "register" }, "", "/register");
              }
            } catch { }
            setView("register");
          }}
          onBack={handleAuthBack}
        />
        <PolicyModal
          isOpen={policyModalOpen}
          initialTab={policyModalTab}
          onClose={() => setPolicyModalOpen(false)}
        />
      </>
    );
  }
  if (view === "register") {
    if (authInitializing) {
      return (
        <div className="min-h-screen bg-[#F8F7FF] flex items-center justify-center p-4">
          <div className="w-10 h-10 rounded-full border-3 border-[#EDE9FE] border-t-[#5B21F5] animate-spin" />
        </div>
      );
    }
    if (user) {
      return null;
    }
    return (
      <>
        <RegisterPage
          initialEmail={registerEmailPrefill}
          initialMobile={registerMobilePrefill}
          onLogin={handleLogin}
          onGoLogin={() => {
            try {
              sessionStorage.removeItem("mohallamart_pending_login");
              if (typeof window !== "undefined" && window.location.pathname.toLowerCase() !== "/login") {
                window.history.pushState({ view: "login" }, "", "/login");
              }
            } catch { }
            setView("login");
          }}
          onBack={handleAuthBack}
        />
        <PolicyModal
          isOpen={policyModalOpen}
          initialTab={policyModalTab}
          onClose={() => setPolicyModalOpen(false)}
        />
      </>
    );
  }

  const activeSidebarItem =
    view === "home"
      ? "Home"
      : view === "search"
        ? "Search"
        : view === "all-shops" || view === "shop"
          ? "Shops"
          : view === "categories"
            ? "Categories"
            : view === "become-a-seller"
              ? "Become a Seller"
              : view === "account" || (view as string) === "orders"
                ? accountSection === "orders" || (view as string) === "orders"
                  ? "Orders"
                  : accountSection === "favourites"
                    ? "Favourites"
                    : accountSection === "wallet"
                      ? "Wallet"
                      : accountSection === "seller"
                        ? "Become a Seller"
                        : accountSection === "help"
                          ? "Support"
                          : "Profile"
                : undefined;

  if (view === "admin") {
    return <AdminPortalApp />;
  }

  const isRiderSubdomain =
    typeof window !== "undefined" &&
    ((window.location.hostname || "").toLowerCase() === "partner.mohallashop.in" ||
      (window.location.hostname || "").toLowerCase().startsWith("rider.") ||
      (window.location.hostname || "").toLowerCase().startsWith("partner."));

  if (view === "rider" || isRiderSubdomain) {
    return <RiderPortalApp />;
  }

  const isSellerSubdomain =
    typeof window !== "undefined" &&
    ((window.location.hostname || "").toLowerCase() === "seller.mohallashop.in" ||
      (window.location.hostname || "").toLowerCase().startsWith("seller."));

  if (isSellerSubdomain || view === "seller" || view === "become-a-seller") {
    return (
      <SellerPortalApp
        initialMode={sellerInitialMode}
        onBackToStore={() => {
          if (isSellerSubdomain) {
            window.location.href = "https://mohallashop.in";
            return;
          }
          goHome();
        }}
      />
    );
  }

  if (isInitialLoading && (view === "home" || !view)) {
    return (
      <div className="w-full min-h-screen bg-transparent flex flex-col flex-1">
        <TopProgressBar />
        <FullPageSkeleton includeHeader={true} />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-transparent flex flex-col flex-1">
      {/* Chrome-Style Glowing Top Progress Bar */}
      <TopProgressBar />

      <AppSidebar
        expanded={sidebarExpanded}
        onToggle={() => setSidebarExpanded((v) => !v)}
        isMobile={isMobile}
        activeItem={activeSidebarItem}
        topOffset={headerHeight}
        onNavigate={(label) => {
          if (label === "Home") {
            goHome();
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (label === "Search") {
            goSearch();
          } else if (label === "Shops" || label === "Browse Shops") {
            goAllShops();
          } else if (label === "Categories") {
            goCategories();
          } else if (label === "Orders" || label === "My Orders") {
            goAccountPage("orders");
          } else if (label === "Profile") {
            goAccountPage("menu");
          } else if (label === "Favourites") {
            goAccountPage("favourites");
          } else if (label === "Wallet") {
            goAccountPage("wallet");
          } else if (label === "Become a Seller") {
            navigateTo("seller");
          } else if (label === "Support") {
            goAccountPage("help");
          } else {
            goHome();
          }
          if (isMobile) setSidebarExpanded(false);
        }}
      />
      <AppHeader
        view={view}
        onBack={() => {
          if (view === "cart") {
            if (activeShop) setView("shop");
            else goHome();
          } else if (view === "payment") {
            if (walletTopUpAmount) {
              setWalletTopUpAmount(null);
              navigateTo("account", { section: "wallet" });
            } else {
              navigateTo("cart");
            }
          } else if (view === "order-details") {
            if (orderDetailSource === "confirmation" && completedOrderId) {
              navigateTo("order-confirmation", { orderId: completedOrderId });
            } else {
              navigateTo("account", { section: "orders" });
            }
          } else if (view === "track-order") {
            if (orderDetailSource === "confirmation" && completedOrderId) {
              navigateTo("order-confirmation", { orderId: completedOrderId });
            } else {
              navigateTo("account", { section: "orders" });
            }
          } else if (view === "account" || (view as string) === "orders") {
            if (accountSection !== "menu") {
              setAccountSection("menu");
              if ((view as string) === "orders") setView("account");
            } else {
              goHome();
            }
          } else if (view === "shop") {
            if (window.history.length > 1) {
              window.history.back();
            } else {
              goHome();
            }
          } else {
            goHome();
          }
        }}
        onHomeClick={goHome}
        onCartClick={goCart}
        cartCount={totalItems}
        user={user}
        authInitializing={authInitializing}
        onSignIn={() => goLogin()}
        onSignOut={handleSignOut}
        isMobile={isMobile}
        onMenuOpen={() => setSidebarExpanded((v) => !v)}
        onRequestLocation={() => setShowLocationModal(true)}
        isLocating={isLocating}
        locationStatus={locationStatus}
        onAccountPage={goAccountPage}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSearch={goSearch}
        deliveryAddress={deliveryAddress}
        deliveryTime={deliveryTime}
        addressTag={selectedDeliveryAddress?.tag || "Home"}
        selectedCategory={selectedNavCategory}
        onSelectCategory={handleNavCategorySelect}
        onOpenMoreCategories={goCategories}
        effectiveSidebarWidth={effectiveSidebarWidth}
        isNavVisible={isNavVisible}
      />

      <main
        id="main-content"
        className="w-full flex-1 transition-all duration-300 ease-in-out pt-0 sm:pt-1 flex flex-col min-h-screen"
        style={{
          marginLeft: effectiveSidebarWidth,
          width: isMobile ? "100%" : `calc(100% - ${effectiveSidebarWidth}px)`,
          transition: "margin-left 0.18s cubic-bezier(0.16, 1, 0.3, 1), width 0.18s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div
          className={`w-full flex-1 ${
            view === "cart" || view === "payment"
              ? "px-0 pt-0 pb-0"
              : view === "shop"
                ? "px-0 pt-0 pb-2"
              : view === "search" || view === "all-shops"
                ? "px-2.5 min-[380px]:px-3 sm:px-6 pt-1 sm:pt-2 space-y-2.5 sm:space-y-4 pb-2 sm:pb-3"
                : view === "home" && selectedNavCategory !== "all"
                  ? "px-3 min-[380px]:px-3.5 sm:px-6 pt-3 min-[380px]:pt-3.5 sm:pt-4 space-y-3 sm:space-y-4 pb-3 sm:pb-4"
                  : "px-3 min-[380px]:px-3.5 sm:px-6 pt-2.5 min-[380px]:pt-3 sm:pt-4 space-y-2.5 sm:space-y-4 pb-3 sm:pb-4"
          }`}
        >
          {/* Halfway Fake Layout / Skeleton Screen (Ghost UI) */}
          {view !== "payment" && navTransition.active && navTransition.phase === "skeleton" ? (
            navTransition.skeletonType === "shop" ? (
              <ShopSkeleton />
            ) : navTransition.skeletonType === "account" ? (
              <AccountSkeleton />
            ) : navTransition.skeletonType === "all-shops" ? (
              <AllShopsSkeleton />
            ) : navTransition.skeletonType === "search" ? (
              <SearchSkeleton />
            ) : navTransition.skeletonType === "home" ? (
              <HomePageSkeleton includeHeader={false} />
            ) : null
          ) : (
            <>
              {view === "search" && (
                <SearchPage
                  query={searchQuery}
                  onQueryChange={setSearchQuery}
                  products={ALL_SEARCH_PRODUCTS}
                  shops={shops}
                  categories={CATEGORIES}
                  cartItems={cartItems}
                  onAddToCart={addToCart}
                  onRemoveFromCart={removeFromCart}
                  onSelectShop={goToShop}
                  onBack={goHome}
                  initialCategory={
                    selectedNavCategory !== "all"
                      ? CATEGORY_CHIP_META[selectedNavCategory]?.label || selectedNavCategory
                      : null
                  }
                  onSelectCategory={(cat) => {
                    if (!cat || cat === "all") {
                      setSelectedNavCategory("all");
                    } else {
                      const foundKey = Object.keys(CATEGORY_CHIP_META).find(
                        (k) =>
                          CATEGORY_CHIP_META[k].label.toLowerCase() === cat.toLowerCase()
                      );
                      setSelectedNavCategory(foundKey || cat);
                    }
                  }}
                />
              )}
              {(view === "home" || !["search", "combo-offers", "categories", "products", "all-shops", "shop", "cart", "payment", "order-confirmation", "track-order", "order-details", "account", "orders"].includes(view)) && (
                <>
                  {inlineShop && (
                    <DeliveryStatusBanner
                      shop={inlineShop}
                      onClose={() => setInlineShop(null)}
                      onShopDetail={goToShop}
                    />
                  )}
                  {selectedNavCategory === "all" && (
                    <HomeHeroCarousel
                      firstSlide={<HeroBanner />}
                      shops={shops}
                      onShopClick={goToShop}
                      onProductsClick={goProducts}
                      onSelectCategory={handleCategorySelect}
                    />
                  )}

                  {/* All Homepage Master View */}
                  <div id="category-results">
                    <HomeShopCards
                      shops={shops}
                      onShopSelect={goToShop}
                      onShopDetail={goToShop}
                      onViewAllShops={goAllShops}
                      selectedShopName={undefined}
                      activeCategoryLabel={
                        selectedNavCategory !== "all"
                          ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                            TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                            selectedNavCategory
                          : undefined
                      }
                      onResetCategory={() => handleNavCategorySelect("all")}
                    />
                  </div>

                  {/* ₹99 DEALS: Positioned directly below Nearby Shops as requested */}
                  <Deals
                    cartItems={cartItems}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    shopName={undefined}
                    categoryLabel={
                      selectedNavCategory !== "all"
                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                          TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                          selectedNavCategory
                        : undefined
                    }
                    onResetCategory={() => handleNavCategorySelect("all")}
                    onViewAllDeals={() =>
                      goProducts({
                        title: "Top Deals for You",
                        subtitle: "Grab lowest prices today",
                        collection: "deals",
                      })
                    }
                  />

                  {/* 1. GROCERY & KITCHEN: Category Discovery Grid -> Followed by Fresh Vegetables, Popular Groceries, Fresh Bazaar, Dairy */}
                  <HomeCategoriesSection
                    groupId="grocery-kitchen"
                    onSelectCategory={(cat) => setSelectedGridCategory(cat)}
                  />
                  <HomeShowcases
                    sectionGroup="grocery"
                    cartItems={cartItems}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    shops={shops}
                    onShopDetail={goToShop}
                    onOpenComboOffers={goComboOffers}
                    onOpenProducts={goProducts}
                    categoryLabel={
                      selectedNavCategory !== "all"
                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                          TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                          selectedNavCategory
                        : undefined
                    }
                    onResetCategory={() => handleNavCategorySelect("all")}
                    onViewAllDeals={() =>
                      goProducts({
                        title: "Top Deals for You",
                        subtitle: "Grab lowest prices today",
                        collection: "deals",
                      })
                    }
                  />

                  {/* 2. GLOBAL SAVINGS: Combo Offers & Featured Deals */}
                  <HomeShowcases
                    sectionGroup="global-promo"
                    cartItems={cartItems}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    shops={shops}
                    onShopDetail={goToShop}
                    onOpenComboOffers={goComboOffers}
                    onOpenProducts={goProducts}
                    categoryLabel={
                      selectedNavCategory !== "all"
                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                          TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                          selectedNavCategory
                        : undefined
                    }
                    onResetCategory={() => handleNavCategorySelect("all")}
                    onViewAllDeals={() =>
                      goProducts({
                        title: "Top Deals for You",
                        subtitle: "Grab lowest prices today",
                        collection: "deals",
                      })
                    }
                  />

                  {/* BESTSELLERS: Category Card Grid (Swapped into position of Bestsellers Nearby) */}
                  <BestsellersGrid
                    onSelectCategory={(categoryQuery, label) => {
                      goProducts({
                        title: label,
                        subtitle: "Top bestselling products in your neighborhood",
                        category: categoryQuery,
                      });
                    }}
                    onViewAllProducts={() => {
                      goProducts({
                        title: "Bestseller Products",
                        subtitle: "Most loved products from local shops",
                        collection: "bestsellers",
                      });
                    }}
                  />

                  {/* BESTSELLERS NEARBY: Product Cards (Swapped into position of BestsellersGrid) */}
                  <HomeShowcases
                    sectionGroup="bestsellers-nearby"
                    cartItems={cartItems}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    shops={shops}
                    onShopDetail={goToShop}
                    onOpenComboOffers={goComboOffers}
                    onOpenProducts={goProducts}
                    categoryLabel={
                      selectedNavCategory !== "all"
                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                          TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                          selectedNavCategory
                        : undefined
                    }
                    onResetCategory={() => handleNavCategorySelect("all")}
                    onViewAllDeals={() =>
                      goProducts({
                        title: "Top Deals for You",
                        subtitle: "Grab lowest prices today",
                        collection: "deals",
                      })
                    }
                  />

                  {/* 3. SNACKS & DRINKS: Category Discovery Grid -> Followed by Quick Needs, Munchies, Ramesh Kirana, Seasonal */}
                  <HomeCategoriesSection
                    groupId="snacks-drinks"
                    onSelectCategory={(cat) => setSelectedGridCategory(cat)}
                  />
                  <HomeShowcases
                    sectionGroup="snacks"
                    cartItems={cartItems}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    shops={shops}
                    onShopDetail={goToShop}
                    onOpenComboOffers={goComboOffers}
                    onOpenProducts={goProducts}
                    categoryLabel={
                      selectedNavCategory !== "all"
                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                          TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                          selectedNavCategory
                        : undefined
                    }
                    onResetCategory={() => handleNavCategorySelect("all")}
                    onViewAllDeals={() =>
                      goProducts({
                        title: "Top Deals for You",
                        subtitle: "Grab lowest prices today",
                        collection: "deals",
                      })
                    }
                  />

                  {/* 4. BEAUTY & PERSONAL CARE: Category Discovery Grid -> Followed by Health & Pharmacy */}
                  <HomeCategoriesSection
                    groupId="beauty-personal-care"
                    onSelectCategory={(cat) => setSelectedGridCategory(cat)}
                  />
                  <HomeShowcases
                    sectionGroup="beauty"
                    cartItems={cartItems}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    shops={shops}
                    onShopDetail={goToShop}
                    onOpenComboOffers={goComboOffers}
                    onOpenProducts={goProducts}
                    categoryLabel={
                      selectedNavCategory !== "all"
                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                          TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                          selectedNavCategory
                        : undefined
                    }
                    onResetCategory={() => handleNavCategorySelect("all")}
                    onViewAllDeals={() =>
                      goProducts({
                        title: "Top Deals for You",
                        subtitle: "Grab lowest prices today",
                        collection: "deals",
                      })
                    }
                  />

                  {/* 5. HOUSEHOLD ESSENTIALS: Category Discovery Grid -> Followed by Daily Needs Store & Home Care */}
                  <HomeCategoriesSection
                    groupId="household-essentials"
                    onSelectCategory={(cat) => setSelectedGridCategory(cat)}
                  />
                  <HomeShowcases
                    sectionGroup="household"
                    cartItems={cartItems}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    shops={shops}
                    onShopDetail={goToShop}
                    onOpenComboOffers={goComboOffers}
                    onOpenProducts={goProducts}
                    categoryLabel={
                      selectedNavCategory !== "all"
                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                          TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                          selectedNavCategory
                        : undefined
                    }
                    onResetCategory={() => handleNavCategorySelect("all")}
                    onViewAllDeals={() =>
                      goProducts({
                        title: "Top Deals for You",
                        subtitle: "Grab lowest prices today",
                        collection: "deals",
                      })
                    }
                  />
                </>
              )}
              {view === "not-found" && (
                <NotFoundPage
                  onNavigateHome={goHome}
                  onNavigateShops={goAllShops}
                  onOpenSearch={() => goSearch("")}
                  onNavigate={(v) => navigateTo(v)}
                />
              )}
              {view === "combo-offers" && (
                <ComboOffersPage
                  cartItems={cartItems}
                  onAdd={addToCart}
                  onRemove={removeFromCart}
                  onBack={goHome}
                  onCartClick={goCart}
                />
              )}
              {view === "categories" && (
                <CategoriesPage
                  onBack={goHome}
                  onSelectCategory={(catLabel) => {
                    goProducts({
                      category: catLabel,
                      title: catLabel.replace(/\n/g, " "),
                      subtitle: `Browse best products in ${catLabel.replace(/\n/g, " ")}`,
                    });
                  }}
                  onCartClick={goCart}
                  cartCount={cartItems.reduce((acc, it) => acc + it.qty, 0)}
                />
              )}
              {view === "products" && (
                <ProductListingPage
                  initialCategory={productListingParams.category}
                  initialCollection={productListingParams.collection}
                  initialShopName={productListingParams.shopName}
                  title={productListingParams.title}
                  subtitle={productListingParams.subtitle}
                  cartItems={cartItems}
                  onAdd={addToCart}
                  onRemove={removeFromCart}
                  onBack={goHome}
                  onCartClick={goCart}
                />
              )}
              {view === "all-shops" && (
                <AllShopsPage
                  shops={shops}
                  onSelectShop={goToShop}
                  onBack={goHome}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onResetSearch={() => setSearchQuery("")}
                  deliveryAddress={deliveryAddress}
                  deliveryTime={deliveryTime}
                  onRequestLocation={() => setShowLocationModal(true)}
                  cartCount={totalItems}
                  onCartClick={goCart}
                />
              )}
              {view === "shop" && (
                <ShopPage
                  shop={activeShop}
                  cartItems={cartItems}
                  onAdd={addToCart}
                  onRemove={removeFromCart}
                  onBack={goHome}
                  onSelectShop={goToShop}
                  onOpenProducts={goProducts}
                  onViewAllShops={goAllShops}
                  onOpenCart={goCart}
                  shops={shops}
                />
              )}
              {view === "cart" && (
                <CartPage
                  cartItems={cartItems}
                  user={user}
                  selectedAddress={selectedDeliveryAddress}
                  onSelectAddress={setSelectedDeliveryAddress}
                  deliverySelection={selectedDeliveryOption || undefined}
                  onSelectDeliveryOption={setSelectedDeliveryOption}
                  selectedPaymentMethod={selectedPaymentMethod}
                  onSelectPaymentMethod={setSelectedPaymentMethod}
                  appliedCoupon={appliedCoupon}
                  onApplyCoupon={setAppliedCoupon}
                  onRemoveCoupon={() => setAppliedCoupon(null)}
                  onOpenPaymentPage={() => {
                    if (!user) {
                      goLogin("payment");
                      return;
                    }
                    navigateTo("payment", { address: selectedDeliveryAddress, paymentMethod: selectedPaymentMethod });
                  }}
                  onProceedToPay={(addr, pMethod) => {
                    if (!user) {
                      goLogin("payment");
                      return;
                    }
                    setSelectedDeliveryAddress(addr);
                    setSelectedPaymentMethod(pMethod);
                    navigateTo("payment", { address: addr, paymentMethod: pMethod });
                  }}
                  onAdd={addToCart}
                  onRemove={removeFromCart}
                  onUpdateQty={updateCartQty}
                  onProceedToCheckout={(addr) => {
                    if (addr) setSelectedDeliveryAddress(addr);
                    if (!user) {
                      goLogin("payment");
                      return;
                    }
                    navigateTo("payment", { address: addr || selectedDeliveryAddress });
                  }}
                  onContinueShopping={() => navigateTo("home")}
                  onBack={() => {
                    if (activeShop) setView("shop");
                    else goHome();
                  }}
                />
              )}

              {view === "payment" && (
                <PaymentPage
                  cartItems={cartItems}
                  user={user}
                  selectedAddress={
                    selectedDeliveryAddress || {
                      house: "Flat 402",
                      street: "Station Road",
                      area: "Mahavirpura",
                      city: "Morena",
                    }
                  }
                  deliverySelection={selectedDeliveryOption || undefined}
                  selectedPaymentMethod={selectedPaymentMethod}
                  onSelectPaymentMethod={setSelectedPaymentMethod}
                  onBackToCheckout={() => {
                    if (walletTopUpAmount) {
                      setWalletTopUpAmount(null);
                      setAccountSection("wallet");
                      navigateTo("account", { section: "wallet" });
                    } else {
                      navigateTo("cart");
                    }
                  }}
                  onBackToWallet={() => {
                    setWalletTopUpAmount(null);
                    setAccountSection("wallet");
                    navigateTo("account", { section: "wallet" });
                  }}
                  walletTopUpAmount={walletTopUpAmount}
                  onWalletTopUpSuccess={(amt, method) => {
                    setWalletTopUpAmount(null);
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(new Event("mohallamart:wallet_updated"));
                    }
                  }}
                  appliedCoupon={appliedCoupon}
                  onPaymentSuccess={(order, orderId, orderNumber) => {
                    // Permanently clear cart in database & frontend
                    setCartItems([]);
                    setAppliedCoupon(null);
                    try {
                      localStorage.removeItem("mohallamart.cart");
                      localStorage.setItem("mohallamart.active_order_id", String(orderId));
                    } catch { }
                    apiClearCart(user?.id || null).catch(console.error);

                    setCompletedOrderId(orderId);
                    setCompletedOrderRecord(order);
                    navigateTo("order-confirmation", { orderId, order });
                  }}
                  onContinueShopping={() => {
                    setCartItems([]);
                    try {
                      localStorage.removeItem("mohallamart.cart");
                    } catch { }
                    apiClearCart(user?.id || null).catch(console.error);
                    navigateTo("home");
                  }}
                />
              )}

              {view === "order-confirmation" && completedOrderId && (
                <OrderConfirmationPage
                  orderId={completedOrderId}
                  initialOrder={completedOrderRecord}
                  onBackHome={() => navigateTo("home")}
                  onViewOrders={() => navigateTo("account", { section: "orders" })}
                  onTrackOrder={(id) => navigateTo("track-order", { orderId: id })}
                  onViewOrderDetails={(id) => {
                    setOrderDetailSource("confirmation");
                    navigateTo("order-details", { orderId: id });
                  }}
                />
              )}

              {view === "track-order" && (
                <OrderTrackingPage
                  orderId={trackingOrderId || completedOrderId || 1}
                  onBack={() => {
                    if (completedOrderId) {
                      navigateTo("order-confirmation", { orderId: completedOrderId });
                    } else {
                      navigateTo("account", { section: "orders" });
                    }
                  }}
                  onViewOrderDetails={(id) => {
                    setOrderDetailSource("tracking");
                    navigateTo("order-details", { orderId: id });
                  }}
                />
              )}

              {view === "order-details" && (
                <OrderDetailsPage
                  orderId={detailOrderId || completedOrderId || 1}
                  onBack={() => {
                    if (orderDetailSource === "confirmation" && completedOrderId) {
                      navigateTo("order-confirmation", { orderId: completedOrderId });
                    } else {
                      navigateTo("account", { section: "orders" });
                    }
                  }}
                  onTrackOrder={(id) => navigateTo("track-order", { orderId: id })}
                  onBackHome={() => navigateTo("home")}
                  onViewOrders={() => navigateTo("account", { section: "orders" })}
                  onSelectShop={(shop) => goToShop(shop)}
                />
              )}

              {(view === "account" || (view as string) === "orders") && (
                <AccountPages
                  section={(view as string) === "orders" ? "orders" : accountSection}
                  user={user}
                  authInitializing={authInitializing}
                  cartItems={cartItems}
                  onBack={() => {
                    if (accountSection !== "menu") {
                      setAccountSection("menu");
                    } else {
                      goHome();
                    }
                  }}
                  onSectionChange={setAccountSection}
                  onSignOut={handleSignOut}
                  onGoLogin={() => goLogin()}
                  onAddToCart={addToCart}
                  deliveryAddress={deliveryAddress}
                  onSaveDeliveryAddress={(addr) => {
                    setDeliveryAddress(addr);
                    try {
                      localStorage.setItem("mohallamart.delivery_address", addr);
                      localStorage.setItem("mohallamart.manual_location_set", "true");
                    } catch { }
                  }}
                  onUpdateUser={handleUpdateUser}
                  onTrackOrder={(id) => navigateTo("track-order", { orderId: id })}
                  onViewOrderDetails={(id) => {
                    setOrderDetailSource("orders");
                    setDetailOrderId(id);
                    navigateTo("order-details", { orderId: id });
                  }}
                  onNavigateToSeller={() => navigateTo("seller")}
                  onAddMoneyToWallet={(amt) => {
                    setWalletTopUpAmount(amt);
                    navigateTo("payment", { walletTopUpAmount: amt });
                  }}
                />
              )}
            </>
          )}
        </div>

        {/* MOHALLAMART FULL RESPONSIVE PROFESSIONAL FOOTER (Rendered across all pages) */}
        <Footer
          currentView={view}
          user={user}
          cartCount={totalItems}
          deliveryAddress={deliveryAddress}
          onNavigate={navigateTo}
          onAccountPage={goAccountPage}
          onSignIn={() => goLogin()}
          onRegister={() => setView("register")}
          onSignOut={handleSignOut}
          onOpenSearch={goSearch}
          onRequestLocation={() => setShowLocationModal(true)}
          onTrackActiveOrder={() => {
            if (completedOrderId) {
              navigateTo("track-order", { orderId: completedOrderId });
            } else if (trackingOrderId) {
              navigateTo("track-order", { orderId: trackingOrderId });
            } else {
              alert("No active delivery in transit right now. Opening your past orders.");
              goAccountPage("orders");
            }
          }}
          onOpenPolicy={(tab) => {
            setPolicyModalTab(tab);
            setPolicyModalOpen(true);
          }}
          onOpenPartnerPortal={(type) => {
            setPartnerPortalType(type);
            setPartnerPortalOpen(true);
          }}
        />
      </main>

      {view !== "cart" &&
        view !== "payment" &&
        view !== "order-confirmation" &&
        view !== "track-order" &&
        view !== "order-details" &&
        view !== "account" && (
          <AppCartBar
            cartItems={cartItems}
            totalItems={totalItems}
            totalPrice={totalPrice}
            onViewCart={goCart}
            onProceedToCheckout={() => {
              if (!user) goLogin("cart");
              else goCart();
            }}
            onAdd={addToCart}
            onRemove={removeFromCart}
            onUpdateQty={updateCartQty}
            isMobile={isMobile}
            isNavVisible={isNavVisible}
          />
        )}

      {/* ─── USER-VISIBLE CART ERROR TOAST ─── */}
      {cartError && (
        <div
          role="alert"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-rose-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-fade-in max-w-[90vw]"
        >
          <span>⚠️</span>
          <span>{cartError}</span>
          <button
            type="button"
            onClick={() => setCartError(null)}
            className="ml-2 text-white/80 hover:text-white cursor-pointer"
            aria-label="Dismiss cart error"
          >
            ✕
          </button>
        </div>
      )}

      {/* SWIGGY-STYLE LIVE ACTIVE ORDER STATUS PILL FLOATING ABOVE BOTTOM NAVBAR */}
      <ActiveOrderFloatingBar
        currentView={view}
        userId={user?.id || null}
        completedOrderId={completedOrderId}
        onTrackOrder={(orderId) => {
          setTrackingOrderId(orderId);
          navigateTo("track-order", { orderId });
          window.scrollTo(0, 0);
        }}
      />

      {/* ─── BOTTOM NAVIGATION BAR (Home, Search, Shops, Orders, Profile) ─── */}
      <BottomNavBar
        currentView={view}
        accountSection={accountSection}
        isNavVisible={isNavVisible}
        onNavigateHome={() => {
          goHome();
          window.scrollTo(0, 0);
        }}
        onNavigateSearch={() => {
          goSearch();
          window.scrollTo(0, 0);
        }}
        onNavigateShops={() => {
          goAllShops();
          window.scrollTo(0, 0);
        }}
        onNavigateOrders={() => {
          if (!user) {
            setPendingAccountSection("orders");
            goLogin("account");
          } else {
            goAccountPage("orders");
          }
          window.scrollTo(0, 0);
        }}
        onNavigateProfile={() => {
          goAccountPage("menu");
          window.scrollTo(0, 0);
        }}
      />

      {/* MODERN LOCATION SELECTOR MODAL */}
      <LocationModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        currentAddress={deliveryAddress}
        onSelectAddress={(addr) => {
          setDeliveryAddress(addr);
          try {
            localStorage.setItem("mohallamart.delivery_address", addr);
            localStorage.setItem("mohallamart.manual_location_set", "true");
          } catch { }
          setShowLocationModal(false);
        }}
        onUseCurrentLocation={() => requestLocation(true)}
        isLocating={isLocating}
      />

      {/* CATEGORY DETAIL INTERACTIVE POPUP MODAL (Related Shops & Products) */}
      <CategoryDetailModal
        isOpen={Boolean(selectedGridCategory)}
        onClose={() => setSelectedGridCategory(null)}
        category={selectedGridCategory}
        shops={shops}
        onSelectShop={goToShop}
        cartItems={cartItems}
        onAddToCart={addToCart}
        onRemoveFromCart={removeFromCart}
        onOpenProducts={goProducts}
        onOpenCart={goCart}
      />

      {/* POLICY & LEGAL MODAL */}
      <PolicyModal
        isOpen={policyModalOpen}
        initialTab={policyModalTab}
        onClose={() => setPolicyModalOpen(false)}
      />

      {/* PARTNER PORTAL MODAL (Merchant & Delivery Partners) */}
      <PartnerPortalModal
        isOpen={partnerPortalOpen}
        type={partnerPortalType}
        onClose={() => setPartnerPortalOpen(false)}
        onNavigateToSellerRegistration={() => navigateTo("seller")}
      />

      {/* COOKIE CONSENT BANNER */}
      <CookieConsentBanner onOpenPolicy={(tab) => { setPolicyModalTab(tab); setPolicyModalOpen(true); }} />
    </div>
  );
}