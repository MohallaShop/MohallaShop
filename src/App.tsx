import { useState, useEffect, useCallback, useRef } from "react";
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
import LocationModal from "./components/LocationModal";
import ProductCard from "./components/ProductCard";
import CartPage from "./components/CartPage";
import CartIcon from "./components/CartIcon";
import CheckoutPage from "./components/CheckoutPage";
import PaymentPage from "./components/PaymentPage";
import type { DeliverySelection } from "./components/DeliveryOptionsSelector";
import type { PaymentMethod } from "@/lib/payment";
import OrderConfirmationPage from "./components/OrderConfirmationPage";
import OrderTrackingPage from "./components/OrderTrackingPage";
import OrderDetailModal from "./components/OrderDetailModal";
import OrderDetailsPage from "./components/OrderDetailsPage";
import Footer from "./components/Footer";
import PolicyModal, { type PolicyTab } from "./components/PolicyModal";
import PartnerPortalModal from "./components/PartnerPortalModal";
import {
  apiFetchCart,
  apiAddToCart,
  apiUpdateCartQty,
  apiRemoveFromCart,
  apiClearCart,
  apiFetchAddresses,
} from "@/lib/api";
import {
  Categories as HomeCategories,
  ShopCards as HomeShopCards,
} from "@/components/HomeSections";
import AppCartBar from "@/components/CartBar";
import { FlyToCartOverlay, triggerFlyToCart } from "@/lib/cartAnimation";
import { BottomNavBar } from "@/components/BottomNavBar";
import TopProgressBar from "@/components/TopProgressBar";
import {
  ShopSkeleton,
  AccountSkeleton,
  AllShopsSkeleton,
  SearchSkeleton,
} from "@/components/PageSkeletons";
import useIsMobile from "@/hooks/useIsMobile";
import useCountdown from "@/hooks/useCountdown";
import type { AccountSection, Address, CartItem, OrderRecord, User, View } from "@/types";
import { supabase } from "@/lib/supabase";
import {
  reverseGeocodeToEnglish,
  cleanEnglishAddress,
  isRawCoordinate,
  DEFAULT_ENGLISH_ADDRESS,
} from "@/lib/location";
const LOGO_STYLE: React.CSSProperties = {
  filter: "hue-rotate(148deg) saturate(1.2)",
};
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
      {/* Backdrop — show on mobile when expanded */}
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
        {/* Hamburger toggle row — fixed at top, no logo here */}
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
  user: { name: string } | null;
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
          {isMobile && (
            <button
              onClick={onMenuOpen}
              className="p-2 rounded-xl hover:bg-[#F0EEFF] transition-colors text-[#7C6FA0] flex-shrink-0"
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
          )}
          <img
            src={logoImg}
            alt="MohallaMart"
            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
            style={LOGO_STYLE}
          />
          <span className="font-display font-bold text-sm text-[#1A1A2E] hidden sm:block">
            MohallaMart
          </span>
        </div>
      ) : (
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm font-semibold text-[#5B21F5] hover:text-[#4A17D4] transition-colors flex-shrink-0"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            className="w-4 h-4"
          >
            <path
              d="M15 19l-7-7 7-7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back
        </button>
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
    <div className="relative bg-gradient-to-br from-[#FFF3EC] via-white to-[#EEF0FF] rounded-2xl overflow-hidden border border-[#E4E0F5] shadow-sm animate-slide-up">
      <div className="flex flex-row items-stretch min-h-[220px] md:min-h-[220px]">
        {/* Left — text */}
        <div className="flex-1 min-w-0 px-3 sm:px-7 py-4 sm:py-7 z-10 flex flex-col justify-center">
          <h1 className="font-sans text-[1.05rem] sm:text-2xl md:text-[1.85rem] font-black text-[#1A1A2E] leading-tight mb-2.5">
            Apne Mohalle Ki Dukan.
            <br />
            Ab Apne <span className="text-[#5B21F5]">Mobile Per.</span>
          </h1>
          <p className="text-[10px] sm:text-sm leading-relaxed mb-3 sm:mb-5 max-w-[260px]">
            Order from local shops near you and get fast delivery in 15–30
            minutes.
          </p>
          <div className="flex items-center gap-1.5 sm:gap-3 flex-wrap">
            <button className="bg-[#5B21F5] text-white font-bold text-[10px] sm:text-sm px-3 sm:px-6 py-2 sm:py-2.5 rounded-full hover:bg-[#4A17D4] transition-all hover:scale-105 shadow-md shadow-[#5B21F5]/30">
              Shop Near Me
            </button>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center gap-1.5 text-[9px] sm:text-xs text-[#7C6FA0]">
            <CartIcon className="w-4 h-4 flex-shrink-0" />
            Supporting 500+ local shops
          </div>
        </div>

        {/* Right — animated delivery illustration */}
        <div className="relative z-10 flex min-w-0 flex-shrink-0 w-[48%] md:w-[420px] h-[220px] md:h-auto self-stretch items-end overflow-hidden">
          {/* Background layer — static */}
          <div className="absolute inset-0 z-0 bg-gradient-to-bl from-[#E8EDFF] via-[#F8F2FF]/70 to-transparent rounded-r-2xl" />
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
          <div className="absolute bottom-9 right-3 w-9 h-14 rounded-t bg-[#C4B5FD]/55" />
          <div className="absolute bottom-9 right-14 w-6 h-11 rounded-t bg-[#A78BFA]/45" />

          {/* ── LAYER 1: Phone — floats independently, always looping ── */}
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

          {/* 15–30 min badge — floats independently */}
          <div
            className="absolute top-4 left-1 md:top-6 bg-white rounded-2xl shadow-xl border border-[#E4E0F5] px-1.5 py-1 md:px-3 md:py-2 flex items-center gap-1.5 md:gap-2"
            style={{ animationDelay: "0.9s", zIndex: 5 }}
          >
            <div className="w-7 h-7 rounded-full bg-[#FFF3E0] flex items-center justify-center text-base">
              ⚡
            </div>
            <div>
              <div className="font-display font-black text-[#5B21F5] text-sm md:text-base leading-none">
                15–30
              </div>
              <div className="text-[9px] text-[#7C6FA0] font-semibold tracking-wide">
                min delivery
              </div>
            </div>
          </div>

          <div className="absolute inset-0 z-[3] pointer-events-none">
            <div className="absolute right-[18%] top-3 w-14 h-28 md:w-20 md:h-40 rounded-[16px] md:rounded-[22px] border-[3px] border-[#5B21F5]/30 bg-white shadow-xl shadow-[#5B21F5]/20 rotate-[-5deg] overflow-hidden">
              <div className="h-3 md:h-4 bg-[#5B21F5]" />
              <div className="relative h-full bg-[#EEF2FF]">
                <div className="absolute inset-0 opacity-40 bg-[linear-gradient(135deg,transparent_45%,#818CF8_46%,transparent_48%),linear-gradient(45deg,transparent_58%,#818CF8_59%,transparent_61%)]" />
                <div className="absolute top-[38%] left-[42%] text-sm md:text-xl">
                  📍
                </div>
                <div className="absolute bottom-2 left-2 right-2 h-1 rounded-full bg-[#C7D2FE]" />
              </div>
            </div>
            <div className="absolute bottom-1 left-[18%] text-[4.5rem] md:text-[7rem] leading-none drop-shadow-xl">
              🛵
            </div>
            <div className="absolute bottom-14 left-[30%] text-2xl md:text-4xl leading-none">
              🧑‍🚀
            </div>
          </div>

          {/* ── LAYER 2: Rider entrance wrapper — translates from right, runs once ── */}
          <div
            className="hidden absolute bottom-4 left-0 right-0 flex justify-center items-end"
            style={{ zIndex: 4 }}
          >
            {/* ── LAYER 3: Idle bounce — loops continuously after arrival ── */}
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
    <section className="hero-banner-root animate-fade-in" aria-label="MohallaMart Hero Banner">
      <div className="hero-banner-container">
        {/* Left Side: Headline, Subtext, Action Buttons & Features */}
        <div className="hero-content-col">
          <h1 className="hero-main-heading">
            <span className="block mb-1 sm:mb-1.5 whitespace-nowrap">Apne Mohalle Ki Dukan.</span>
            <span className="block whitespace-nowrap">
              Ab Apne <span className="hero-brand-highlight">Mobile Per.</span>
            </span>
          </h1>

          <p className="hero-subtext-para">
            Order from local shops near you and get fast delivery in 15–30 minutes.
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
                className="w-4 h-4"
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

          <div className="hero-features-flow flex flex-col gap-1 sm:gap-1.5 pt-0.5">
            {/* Top row: Left 500+ Shops, Right 15–30 Min Delivery */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <div className="hero-feature-item">
                <span className="hero-feature-icon">🏪</span>
                <span>500+ Local Shops</span>
              </div>
              <div className="hero-feature-item">
                <span className="hero-feature-icon">⚡</span>
                <span>15–30 Min Delivery</span>
              </div>
            </div>
            {/* Bottom row: Fresh & Local Products */}
            <div className="flex items-center">
              <div className="hero-feature-item">
                <span className="hero-feature-icon">📍</span>
                <span>Fresh & Local Products</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Animated Delivery Boy on Scooter + Floating Smartphone + Scenic Neighborhood */}
        <div className="hero-visual-col">
          {/* Scenic Background with Soft Neighborhood Landscape */}
          <img
            src={mohallaBgImg}
            alt="MohallaMart Neighborhood Scene"
            className="hero-bg-scene"
          />
          <div className="hero-bg-fade" />

          {/* Floating Large Smartphone with MohallaMart Map & Navigation */}
          <div className="hero-phone-wrap hero-phone-float">
            <img
              src={mohallaPhoneImg}
              alt="MohallaMart Live Tracking & Map Route"
              className="hero-phone-img"
            />
          </div>

          {/* Animated Delivery Boy Riding Purple Scooter (Page Load Entrance -> Smooth Engine Idle) */}
          <div
            className={`hero-rider-wrap ${riderEntered ? "hero-scooter-idle" : "hero-rider-enter"
              }`}
            onAnimationEnd={() => setRiderEntered(true)}
          >
            <img
              src={mohallaRiderImg}
              alt="MohallaMart Delivery Boy on Scooter"
              className="hero-rider-img"
            />
          </div>

          {/* Floating 15–30 Min Fast Delivery Badge */}
          <div className="hero-delivery-badge hero-badge-float">
            <div className="hero-badge-bolt">⚡</div>
            <div>
              <div className="hero-badge-text-primary">15–30 min</div>
              <div className="hero-badge-text-sub">delivery</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const CATEGORIES = [
  { emoji: "🏪", label: "All\nCategories" },
  { emoji: "🍎", label: "Fruits &\nVegetables" },
  { emoji: "🥛", label: "Dairy &\nMilk" },
  { emoji: "🧅", label: "Grocery &\nStaples" },
  { emoji: "🥤", label: "Snacks &\nDrinks" },
  { emoji: "🧴", label: "Personal\nCare" },
  { emoji: "💊", label: "Pharmacy" },
  { emoji: "📱", label: "Electronics" },
  { emoji: "•••", label: "More" },
];

function Categories() {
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

const SHOPS = [
  {
    name: "Ramesh Kirana Store",
    tag: "Grocery",
    dist: "0.3 km · Civil Lines",
    time: "15–25 min",
    min: "₹99",
    rating: "4.8",
    img: "/images/1655522060985-6769176edff7.jpg",
  },
  {
    name: "Fresh Bazaar",
    tag: "Fresh Produce",
    dist: "0.4 km · Civil Lines",
    time: "10–20 min",
    min: "₹79",
    rating: "4.9",
    img: "/images/1542838132-92c53300491e.jpg",
  },
  {
    name: "Daily Needs Store",
    tag: "Grocery",
    dist: "0.5 km · Civil Lines",
    time: "20–30 min",
    min: "₹149",
    rating: "4.9",
    img: "/images/1698466632366-09fa1d925de6.jpg",
  },
  {
    name: "MedPlus Pharmacy",
    tag: "Pharmacy",
    dist: "0.7 km · Civil Lines",
    time: "15–20 min",
    min: "₹199",
    rating: "4.9",
    img: "/images/1642055514517-7b52288890ec.jpg",
  },
  {
    name: "Gadget Hub",
    tag: "Electronics",
    dist: "1.0 km · Civil Lines",
    time: "25–35 min",
    min: "₹299",
    rating: "4.6",
    img: "/images/1606824722920-4c652a70f348.jpg",
  },
];

function DeliveryStatusBanner({
  shop,
  onClose,
}: {
  shop: (typeof SHOPS)[0];
  onClose?: () => void;
}) {
  return (
    <div className="mb-3 flex items-center justify-between rounded-2xl border border-[#E4E0F5] bg-white px-3.5 py-2.5 sm:px-5 sm:py-3 shadow-xs animate-slide-up transition-all">
      {/* LEFT: Shop Name & Address Grouped Together */}
      <div className="flex items-center gap-3 min-w-0 flex-1 text-left">
        <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDE9FE] border border-[#DDD6FE] text-[#5B21F5] font-bold text-lg">
          🏪
        </div>
        <div className="min-w-0 flex-1 text-left">
          <div className="font-display font-black text-xs sm:text-sm text-[#1A1A2E] truncate text-left">
            {shop.name}
          </div>
          <div className="text-[10px] sm:text-[11px] text-[#7C6FA0] flex items-center gap-1.5 flex-wrap mt-0.5 text-left">
            <span className="font-semibold text-[#1E293B]">📍 {shop.dist}</span>
            <span className="text-[#DDD6FE]">•</span>
            <span className="text-[#16A34A] font-semibold">⚡ {shop.time}</span>
            <span className="text-[#DDD6FE] hidden sm:inline">•</span>
            <span className="text-[#64748B] hidden sm:inline">Min {shop.min}</span>
          </div>
        </div>
      </div>

      {/* RIGHT: Status Badge & Optional Close */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 pl-2">
        <span className="hidden sm:inline text-[10px] font-bold text-[#16A34A] bg-[#DCFCE7] px-2 py-0.5 rounded-full">
          Free delivery above {shop.min}
        </span>
        {onClose && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer"
            title="Deselect shop"
            aria-label="Close delivery banner"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

function ShopCards({
  onShopSelect,
  onShopDetail,
  selectedShopName,
}: {
  onShopSelect: (shop: (typeof SHOPS)[0]) => void;
  onShopDetail: (shop: (typeof SHOPS)[0]) => void;
  selectedShopName?: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display font-bold text-[#1A1A2E] text-lg">
          Popular Local Shops
        </h2>
        <button className="text-sm text-[#5B21F5] font-semibold hover:underline flex items-center gap-1">
          View all shops
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="w-3.5 h-3.5"
          >
            <path
              d="M9 5l7 7-7 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <div className="shop-scroll-row flex gap-3 overflow-x-auto snap-x snap-mandatory">
        {SHOPS.map((shop) => {
          const isSelected = selectedShopName === shop.name;
          return (
            <div
              key={shop.name}
              onClick={() => onShopSelect(shop)}
              className={`w-[48vw] min-w-[155px] max-w-[185px] sm:w-[260px] lg:w-[280px] flex-shrink-0 snap-start bg-white rounded-xl sm:rounded-2xl border overflow-hidden transition-all cursor-pointer group relative hover-lift animate-slide-up ${isSelected ? "border-[#5B21F5] shadow-md shadow-[#5B21F5]/10" : "border-[#E4E0F5] hover:border-[#5B21F5]/40"}`}
            >
              <div className="relative h-20 sm:h-32 bg-[#F0EEFF]">
                <img
                  src={shop.img}
                  alt={shop.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur text-[10px] font-bold text-[#5B21F5] px-2 py-0.5 rounded-full border border-[#5B21F5]/20">
                  {shop.tag}
                </div>
                {isSelected && (
                  <div className="absolute top-2 left-2 bg-[#5B21F5] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Selected
                  </div>
                )}
              </div>
              <div className="p-3 pb-8 text-left">
                <h3 className="font-display font-bold text-[#1A1A2E] text-sm group-hover:text-[#5B21F5] transition-colors leading-tight mb-1 text-left">
                  {shop.name}
                </h3>
                <div className="flex items-center gap-1 text-[10px] text-[#5B21F5] font-semibold mb-1 text-left">
                  <span>★ {shop.rating}</span>
                  <span className="text-[#E4E0F5]">·</span>
                  <span className="text-[#7C6FA0] font-medium text-left">
                    📍 {shop.dist}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#7C6FA0]">
                  <span>{shop.time}</span>
                  <span>Min {shop.min}</span>
                  <span className="bg-[#DCFCE7] text-[#16A34A] font-bold px-2 py-0.5 rounded-full">
                    Open
                  </span>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onShopDetail(shop);
                }}
                className="absolute bottom-2 right-2 text-[10px] font-semibold text-[#5B21F5] bg-[#EDE9FE] hover:bg-[#5B21F5] hover:text-white px-2.5 py-1 rounded-lg transition-all border border-[#5B21F5]/20"
              >
                View Detail →
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProductCardImage({
  src,
  alt,
  emoji,
  badge,
}: {
  src?: string;
  alt: string;
  emoji?: string;
  badge?: string;
}) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="product-image-box">
      {!hasError && src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="product-fallback-box">
          <span className="product-fallback-emoji leading-none mb-1">
            {emoji || "🛍️"}
          </span>
          <span className="product-fallback-name">
            {alt}
          </span>
        </div>
      )}
      {badge && (
        <span className="product-badge">
          {badge}
        </span>
      )}
    </div>
  );
}

function InlineShopProducts({
  shop,
  cartItems,
  onAdd,
  onRemove,
  onViewDetail,
}: {
  shop: (typeof SHOPS)[0];
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">) => void;
  onRemove: (name: string) => void;
  onViewDetail: (shop: (typeof SHOPS)[0]) => void;
}) {
  const products = SHOP_PRODUCTS.filter((p) => p.shop === shop.name);
  const getQty = (name: string) =>
    cartItems.find((i) => i.name === name)?.qty || 0;
  return (
    <div className="bg-white rounded-2xl border border-[#5B21F5]/30 overflow-hidden shadow-sm animate-slide-up">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E0F5] bg-[#F8F6FF]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#E4E0F5]">
            <img
              src={shop.img}
              alt={shop.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="font-display font-bold text-[#1A1A2E] text-sm">
              {shop.name}
            </div>
            <div className="text-[10px] text-[#7C6FA0]">
              ★ {shop.rating} · {shop.dist} · {shop.time}
            </div>
          </div>
        </div>
        <button
          onClick={() => onViewDetail(shop)}
          className="text-xs font-bold text-[#5B21F5] bg-[#EDE9FE] hover:bg-[#5B21F5] hover:text-white px-4 py-2 rounded-xl transition-all border border-[#5B21F5]/20"
        >
          View Full Shop →
        </button>
      </div>
      <div className="product-grid p-2.5 sm:p-4">
        {products.length === 0 ? (
          <div className="col-span-full text-center py-8 text-[#7C6FA0] text-sm">
            No products listed for this shop yet.
          </div>
        ) : (
          products.map((p) => {
            const qty = getQty(p.name);
            return (
              <ProductCard
                key={p.name}
                product={p}
                cartQty={qty}
                onAdd={onAdd}
                onRemove={onRemove}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

const DEALS_DATA = [
  {
    name: "Banana (1 Dozen)",
    price: 64,
    old: "₹85",
    off: "25% OFF",
    emoji: "🍌",
    shop: "Ramesh Kirana Store",
    img: "/images/1587132137056-bfbf0166836e.jpg",
  },
  {
    name: "Amul Milk 1L",
    price: 64,
    old: "₹70",
    off: "10% OFF",
    emoji: "🥛",
    shop: "Ramesh Kirana Store",
    img: "/images/1634141510639-d691d86f47be.jpg",
  },
  {
    name: "Aashirvaad Atta 5kg",
    price: 285,
    old: "₹340",
    off: "16% OFF",
    emoji: "🌾",
    shop: "Daily Needs Store",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
  },
  {
    name: "Red Apple 1kg",
    price: 120,
    old: "₹160",
    off: "25% OFF",
    emoji: "🍎",
    shop: "Ramesh Kirana Store",
    img: "/images/1630563451961-ac2ff27616ab.jpg",
  },
  {
    name: "Surf Excel 1kg",
    price: 199,
    old: "₹250",
    off: "20% OFF",
    emoji: "🧺",
    shop: "Daily Needs Store",
    img: "/images/1593095948071-474c5cc2989d.jpg",
  },
  {
    name: "Basmati Rice 5kg",
    price: 349,
    old: "₹420",
    off: "17% OFF",
    emoji: "🍚",
    shop: "Daily Needs Store",
    img: "/images/1586201375761-83865001e31c.jpg",
  },
  {
    name: "Tomato 1kg",
    price: 25,
    old: "₹35",
    off: "28% OFF",
    emoji: "🍅",
    shop: "Ramesh Kirana Store",
    img: "/images/1582284540020-8acbe03f4924.jpg",
  },
  {
    name: "Potato 1kg",
    price: 22,
    old: "₹30",
    off: "26% OFF",
    emoji: "🥔",
    shop: "Ramesh Kirana Store",
    img: "/images/1590165482129-1b8b27698780.jpg",
  },
  {
    name: "Onion 1kg",
    price: 28,
    old: "₹40",
    off: "30% OFF",
    emoji: "🧅",
    shop: "Ramesh Kirana Store",
    img: "/images/1618512496248-a07fe83aa8cb.jpg",
  },
  {
    name: "Toor Dal 1kg",
    price: 128,
    old: "₹155",
    off: "17% OFF",
    emoji: "🫘",
    shop: "Daily Needs Store",
    img: "/images/1515543237350-b3eea1ec8082.jpg",
  },
  {
    name: "Mustard Oil 1L",
    price: 158,
    old: "₹190",
    off: "16% OFF",
    emoji: "🫙",
    shop: "Daily Needs Store",
    img: "/images/1474979266404-7eaacbcd87c5.jpg",
  },
  {
    name: "Fresh Curd 400g",
    price: 42,
    old: "₹55",
    off: "23% OFF",
    emoji: "🥣",
    shop: "Ramesh Kirana Store",
    img: "/images/1559598467-f8b76c8155d0.jpg",
  },
  {
    name: "Spinach 500g",
    price: 24,
    old: "₹35",
    off: "31% OFF",
    emoji: "🥬",
    shop: "Fresh Bazaar",
    img: "/images/1576045057995-568f588f82fb.jpg",
  },
  {
    name: "Carrot 1kg",
    price: 38,
    old: "₹50",
    off: "24% OFF",
    emoji: "🥕",
    shop: "Fresh Bazaar",
    img: "/images/1598170845058-32b9d6a5da37.jpg",
  },
  {
    name: "Mango 1kg",
    price: 110,
    old: "₹145",
    off: "24% OFF",
    emoji: "🥭",
    shop: "Fresh Bazaar",
    img: "/images/1553279768-865429fa0078.jpg",
  },
  {
    name: "Eggs (12 pcs)",
    price: 84,
    old: "₹100",
    off: "16% OFF",
    emoji: "🥚",
    shop: "Fresh Bazaar",
    img: "/images/1582722872445-44dc5f7e3c8f.jpg",
  },
  {
    name: "Fresh Paneer 200g",
    price: 78,
    old: "₹95",
    off: "17% OFF",
    emoji: "🧀",
    shop: "Fresh Bazaar",
    img: "/images/1631452180519-c014fe946bc7.jpg",
  },
  {
    name: "Chicken Breast 500g",
    price: 179,
    old: "₹220",
    off: "18% OFF",
    emoji: "🍗",
    shop: "Fresh Bazaar",
    img: "/images/1604503468506-a8da13d82791.jpg",
  },
  {
    name: "Paracetamol 10 tabs",
    price: 18,
    old: "₹25",
    off: "28% OFF",
    emoji: "💊",
    shop: "MedPlus Pharmacy",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
  },
  {
    name: "Hand Sanitizer 300ml",
    price: 79,
    old: "₹99",
    off: "20% OFF",
    emoji: "🧴",
    shop: "MedPlus Pharmacy",
    img: "/images/1584744982491-665216d95f8b.jpg",
  },
  {
    name: "Vitamin C 60 tabs",
    price: 219,
    old: "₹280",
    off: "21% OFF",
    emoji: "🍊",
    shop: "MedPlus Pharmacy",
    img: "/images/1550572017-4fcdbb59cc32.jpg",
  },
  {
    name: "Face Mask 50 pcs",
    price: 129,
    old: "₹160",
    off: "19% OFF",
    emoji: "😷",
    shop: "MedPlus Pharmacy",
    img: "/images/1609501676725-7186f017a4b7.jpg",
  },
  {
    name: "USB-C Charger 65W",
    price: 699,
    old: "₹899",
    off: "22% OFF",
    emoji: "🔌",
    shop: "Gadget Hub",
    img: "/images/1593642632559-0c6d3fc62b89.jpg",
  },
  {
    name: "Wireless Earbuds",
    price: 1299,
    old: "₹1799",
    off: "27% OFF",
    emoji: "🎧",
    shop: "Gadget Hub",
    img: "/images/1590658268037-6bf12165a8df.jpg",
  },
  {
    name: "Power Bank 20000mAh",
    price: 1799,
    old: "₹2499",
    off: "28% OFF",
    emoji: "🔋",
    shop: "Gadget Hub",
    img: "/images/1609091839311-d5365f9ff1c5.jpg",
  },
  {
    name: "Phone Stand",
    price: 249,
    old: "₹349",
    off: "28% OFF",
    emoji: "📱",
    shop: "Gadget Hub",
    img: "/images/1586953208448-b95a79798f07.jpg",
  },
  {
    name: "Moong Dal 1kg",
    price: 118,
    old: "₹145",
    off: "18% OFF",
    emoji: "🫘",
    shop: "Daily Needs Store",
    img: "/images/1543339308-43e59d6b73a6.jpg",
  },
  {
    name: "Chana Dal 1kg",
    price: 99,
    old: "₹125",
    off: "20% OFF",
    emoji: "🫘",
    shop: "Daily Needs Store",
    img: "/images/1586201375761-83865001e31c.jpg",
  },
  {
    name: "Sunflower Oil 1L",
    price: 135,
    old: "₹165",
    off: "18% OFF",
    emoji: "🌻",
    shop: "Daily Needs Store",
    img: "/images/1558618666-fcd25c85cd64.jpg",
  },
  {
    name: "Maggi Noodles 4pk",
    price: 68,
    old: "₹85",
    off: "20% OFF",
    emoji: "🍜",
    shop: "Ramesh Kirana Store",
    img: "/images/1569718212165-3a8278d5f624.jpg",
  },
  {
    name: "Biscuits Pack",
    price: 30,
    old: "₹40",
    off: "25% OFF",
    emoji: "🍪",
    shop: "Ramesh Kirana Store",
    img: "/images/1558961363-fa8fdf82db35.jpg",
  },
  {
    name: "Tea Powder 500g",
    price: 149,
    old: "₹185",
    off: "19% OFF",
    emoji: "🍵",
    shop: "Ramesh Kirana Store",
    img: "/images/1544787219-7f47ccb76574.jpg",
  },
  {
    name: "Coffee 200g",
    price: 229,
    old: "₹285",
    off: "19% OFF",
    emoji: "☕",
    shop: "Ramesh Kirana Store",
    img: "/images/1559056199-641a0ac8b55e.jpg",
  },
  {
    name: "Salt 1kg",
    price: 18,
    old: "₹25",
    off: "28% OFF",
    emoji: "🧂",
    shop: "Daily Needs Store",
    img: "/images/1518110925495-5fe2fda0442c.jpg",
  },
  {
    name: "Sugar 1kg",
    price: 45,
    old: "₹58",
    off: "22% OFF",
    emoji: "🍬",
    shop: "Daily Needs Store",
    img: "/images/1550159930-40066082a4fc.jpg",
  },
  {
    name: "Dettol Soap 3pk",
    price: 79,
    old: "₹99",
    off: "20% OFF",
    emoji: "🧼",
    shop: "Daily Needs Store",
    img: "/images/1584464491033-06628f3a6b7b.jpg",
  },
  {
    name: "Colgate 200g",
    price: 89,
    old: "₹110",
    off: "19% OFF",
    emoji: "🪥",
    shop: "Daily Needs Store",
    img: "/images/1598256989800-fe5f95da9787.jpg",
  },
  {
    name: "Amla Hair Oil 200ml",
    price: 65,
    old: "₹85",
    off: "23% OFF",
    emoji: "💆",
    shop: "Daily Needs Store",
    img: "/images/1526045612212-70caf35c14df.jpg",
  },
  {
    name: "Lemon 500g",
    price: 35,
    old: "₹48",
    off: "27% OFF",
    emoji: "🍋",
    shop: "Fresh Bazaar",
    img: "/images/1533038590840-1cde6e668a91.jpg",
  },
  {
    name: "Brinjal 500g",
    price: 22,
    old: "₹32",
    off: "31% OFF",
    emoji: "🍆",
    shop: "Fresh Bazaar",
    img: "/images/1659261200833-ec8761558af7.jpg",
  },
  {
    name: "Capsicum 3 pcs",
    price: 45,
    old: "₹60",
    off: "25% OFF",
    emoji: "🫑",
    shop: "Fresh Bazaar",
    img: "/images/1563565375-f3fdfdbefa83.jpg",
  },
  {
    name: "Cucumber 4 pcs",
    price: 28,
    old: "₹38",
    off: "26% OFF",
    emoji: "🥒",
    shop: "Fresh Bazaar",
    img: "/images/1568584711075-3d021a7c3ca3.jpg",
  },
  {
    name: "Watermelon 1pc",
    price: 79,
    old: "₹110",
    off: "28% OFF",
    emoji: "🍉",
    shop: "Fresh Bazaar",
    img: "/images/1563114773-84221bd62daa.jpg",
  },
  {
    name: "BP Monitor",
    price: 1199,
    old: "₹1599",
    off: "25% OFF",
    emoji: "🩺",
    shop: "MedPlus Pharmacy",
    img: "/images/1615461066841-6116e61058f4.jpg",
  },
  {
    name: "Glucose D 500g",
    price: 89,
    old: "₹115",
    off: "22% OFF",
    emoji: "⚡",
    shop: "MedPlus Pharmacy",
    img: "/images/1550572017-edd951b55104.jpg",
  },
  {
    name: "Eye Drops 10ml",
    price: 55,
    old: "₹75",
    off: "26% OFF",
    emoji: "👁️",
    shop: "MedPlus Pharmacy",
    img: "/images/1559757148-5c350d0d3c56.jpg",
  },
  {
    name: "Screen Protector",
    price: 169,
    old: "₹249",
    off: "32% OFF",
    emoji: "🛡️",
    shop: "Gadget Hub",
    img: "/images/1601784551446-20c9e07cdbdb.jpg",
  },
  {
    name: "Bluetooth Speaker",
    price: 999,
    old: "₹1499",
    off: "33% OFF",
    emoji: "🔊",
    shop: "Gadget Hub",
    img: "/images/1608043152269-423dbba4e7e1.jpg",
  },
  {
    name: "Selfie Stick",
    price: 299,
    old: "₹449",
    off: "33% OFF",
    emoji: "🤳",
    shop: "Gadget Hub",
    img: "/images/1585565804112-f201f68c48b4.jpg",
  },
  {
    name: "Wheat Biscuits",
    price: 40,
    old: "₹55",
    off: "27% OFF",
    emoji: "🌾",
    shop: "Ramesh Kirana Store",
    img: "/images/1534432182912-63863115e106.jpg",
  },
  {
    name: "Peanut Butter 400g",
    price: 199,
    old: "₹260",
    off: "23% OFF",
    emoji: "🥜",
    shop: "Daily Needs Store",
    img: "/images/1590080875515-8a3a8dc5735e.jpg",
  },
  {
    name: "Honey 500g",
    price: 249,
    old: "₹320",
    off: "22% OFF",
    emoji: "🍯",
    shop: "Daily Needs Store",
    img: "/images/1587049352846-4a222e784d38.jpg",
  },
  {
    name: "Green Tea 25 bags",
    price: 119,
    old: "₹160",
    off: "25% OFF",
    emoji: "🍵",
    shop: "Daily Needs Store",
    img: "/images/1556679343-c7306c1976bc.jpg",
  },
  {
    name: "Chips Lays 3pk",
    price: 60,
    old: "₹80",
    off: "25% OFF",
    emoji: "🥔",
    shop: "Ramesh Kirana Store",
    img: "/images/1566478989037-eec170784d0b.jpg",
  },
  {
    name: "Namkeen Mix 400g",
    price: 75,
    old: "₹100",
    off: "25% OFF",
    emoji: "🥨",
    shop: "Ramesh Kirana Store",
    img: "/images/1599490659213-e2b9527bd087.jpg",
  },
  {
    name: "Ghee 500ml",
    price: 299,
    old: "₹380",
    off: "21% OFF",
    emoji: "🫙",
    shop: "Ramesh Kirana Store",
    img: "/images/1628088062854-d1870b4553da.jpg",
  },
  {
    name: "Masala Chai 250g",
    price: 99,
    old: "₹130",
    off: "23% OFF",
    emoji: "☕",
    shop: "Ramesh Kirana Store",
    img: "/images/1576092768241-dec231879fc3.jpg",
  },
  {
    name: "Shampoo 200ml",
    price: 129,
    old: "₹170",
    off: "24% OFF",
    emoji: "🧴",
    shop: "Daily Needs Store",
    img: "/images/1585751119414-ef2636f8aede.jpg",
  },
  {
    name: "Face Wash 100ml",
    price: 89,
    old: "₹120",
    off: "25% OFF",
    emoji: "🧖",
    shop: "Daily Needs Store",
    img: "/images/1556228720-195a672e8a03.jpg",
  },
  {
    name: "Body Lotion 200ml",
    price: 149,
    old: "₹199",
    off: "25% OFF",
    emoji: "🧴",
    shop: "Daily Needs Store",
    img: "/images/1601049541289-9b1b7bbbfe19.jpg",
  },
  {
    name: "Strawberry 250g",
    price: 89,
    old: "₹120",
    off: "25% OFF",
    emoji: "🍓",
    shop: "Fresh Bazaar",
    img: "/images/1464965911861-746a04b4bca6.jpg",
  },
  {
    name: "Grapes 500g",
    price: 75,
    old: "₹100",
    off: "25% OFF",
    emoji: "🍇",
    shop: "Fresh Bazaar",
    img: "/images/1537640538966-79f369143f8f.jpg",
  },
  {
    name: "Papaya 1kg",
    price: 55,
    old: "₹75",
    off: "26% OFF",
    emoji: "🍈",
    shop: "Fresh Bazaar",
    img: "/images/1526318896980-cf78c088247c.jpg",
  },
  {
    name: "Cauliflower 1pc",
    price: 30,
    old: "₹45",
    off: "33% OFF",
    emoji: "🥦",
    shop: "Fresh Bazaar",
    img: "/images/1568584711271-6c929fb49b60.jpg",
  },
  {
    name: "Peas 500g",
    price: 35,
    old: "₹50",
    off: "30% OFF",
    emoji: "🫛",
    shop: "Fresh Bazaar",
    img: "/images/1587486913049-53fc88980cfc.jpg",
  },
  {
    name: "Corn 4 pcs",
    price: 40,
    old: "₹55",
    off: "27% OFF",
    emoji: "🌽",
    shop: "Fresh Bazaar",
    img: "/images/1551754655-cd27e38d2076.jpg",
  },
  {
    name: "Coriander 100g",
    price: 12,
    old: "₹18",
    off: "33% OFF",
    emoji: "🌿",
    shop: "Fresh Bazaar",
    img: "/images/1585032226651-759b368d7246.jpg",
  },
  {
    name: "Ginger 200g",
    price: 22,
    old: "₹32",
    off: "31% OFF",
    emoji: "🫚",
    shop: "Fresh Bazaar",
    img: "/images/1615485500704-8e990f9900f7.jpg",
  },
  {
    name: "Garlic 200g",
    price: 28,
    old: "₹40",
    off: "30% OFF",
    emoji: "🧄",
    shop: "Fresh Bazaar",
    img: "/images/1615485290382-441e4d049cb5.jpg",
  },
  {
    name: "Phenyl 500ml",
    price: 49,
    old: "₹65",
    off: "24% OFF",
    emoji: "🧹",
    shop: "Daily Needs Store",
    img: "/images/1583947581924-860bda6a26df.jpg",
  },
  {
    name: "Detergent Powder 2kg",
    price: 179,
    old: "₹230",
    off: "22% OFF",
    emoji: "🫧",
    shop: "Daily Needs Store",
    img: "/images/1585771724684-38269d6639fd.jpg",
  },
  {
    name: "Bathroom Cleaner",
    price: 69,
    old: "₹90",
    off: "23% OFF",
    emoji: "🚽",
    shop: "Daily Needs Store",
    img: "/images/1563453392212-326f5e854473.jpg",
  },
  {
    name: "Dish Wash Gel 500ml",
    price: 79,
    old: "₹105",
    off: "24% OFF",
    emoji: "🍽️",
    shop: "Daily Needs Store",
    img: "/images/1585771724684-38269d6639fd.jpg",
  },
  {
    name: "Ceiling Fan",
    price: 1299,
    old: "₹1799",
    off: "27% OFF",
    emoji: "🌀",
    shop: "Gadget Hub",
    img: "/images/1585771724684-38269d6639fd.jpg",
  },
  {
    name: "LED Bulb 9W 4pk",
    price: 189,
    old: "₹260",
    off: "27% OFF",
    emoji: "💡",
    shop: "Gadget Hub",
    img: "/images/1555664424-778a1e5e1b48.jpg",
  },
  {
    name: "Extension Cord 6m",
    price: 349,
    old: "₹480",
    off: "27% OFF",
    emoji: "🔌",
    shop: "Gadget Hub",
    img: "/images/1558618666-fcd25c85cd64.jpg",
  },
  {
    name: "Notebook A4 3pk",
    price: 79,
    old: "₹110",
    off: "28% OFF",
    emoji: "📓",
    shop: "Daily Needs Store",
    img: "/images/1531346878377-a5be20888e57.jpg",
  },
  {
    name: "Pen Set 10 pcs",
    price: 45,
    old: "₹65",
    off: "30% OFF",
    emoji: "🖊️",
    shop: "Daily Needs Store",
    img: "/images/1583485088034-697b5bc54ccd.jpg",
  },
  {
    name: "Butter 500g",
    price: 225,
    old: "₹270",
    off: "16% OFF",
    emoji: "🧈",
    shop: "Ramesh Kirana Store",
    img: "/images/1589985270826-4b7bb135bc9d.jpg",
  },
  {
    name: "Bread Loaf",
    price: 42,
    old: "₹55",
    off: "23% OFF",
    emoji: "🍞",
    shop: "Ramesh Kirana Store",
    img: "/images/1509440159596-0249088772ff.jpg",
  },
  {
    name: "Jam Strawberry 500g",
    price: 119,
    old: "₹155",
    off: "23% OFF",
    emoji: "🍓",
    shop: "Ramesh Kirana Store",
    img: "/images/1564501049412-61c2a3083791.jpg",
  },
  {
    name: "Cornflakes 500g",
    price: 149,
    old: "₹199",
    off: "25% OFF",
    emoji: "🌽",
    shop: "Daily Needs Store",
    img: "/images/1517686469429-8bdb88b9f907.jpg",
  },
  {
    name: "Oats 1kg",
    price: 169,
    old: "₹220",
    off: "23% OFF",
    emoji: "🥣",
    shop: "Daily Needs Store",
    img: "/images/1584285405429-136bf988919c.jpg",
  },
  {
    name: "Juice Orange 1L",
    price: 89,
    old: "₹120",
    off: "25% OFF",
    emoji: "🍊",
    shop: "Ramesh Kirana Store",
    img: "/images/1621506289937-a8e4df240d0b.jpg",
  },
  {
    name: "Soft Drink 2L",
    price: 65,
    old: "₹85",
    off: "23% OFF",
    emoji: "🥤",
    shop: "Ramesh Kirana Store",
    img: "/images/1622483767028-3f66f32aef97.jpg",
  },
  {
    name: "Coconut Water 500ml",
    price: 45,
    old: "₹60",
    off: "25% OFF",
    emoji: "🥥",
    shop: "Fresh Bazaar",
    img: "/images/1546173159-315724a31696.jpg",
  },
  {
    name: "Aloe Vera Gel 200ml",
    price: 89,
    old: "₹120",
    off: "25% OFF",
    emoji: "🌿",
    shop: "MedPlus Pharmacy",
    img: "/images/1570197788417-0e82375c9371.jpg",
  },
  {
    name: "Multivitamin 30 tabs",
    price: 199,
    old: "₹260",
    off: "23% OFF",
    emoji: "💊",
    shop: "MedPlus Pharmacy",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
  },
  {
    name: "Bandage Roll 5m",
    price: 35,
    old: "₹50",
    off: "30% OFF",
    emoji: "🩹",
    shop: "MedPlus Pharmacy",
    img: "/images/1603398938378-e54eab446dde.jpg",
  },
  {
    name: "Thermometer Digital",
    price: 299,
    old: "₹420",
    off: "28% OFF",
    emoji: "🌡️",
    shop: "MedPlus Pharmacy",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
  },
];

function matchesCategory(
  categoryLabel: string,
  item: { name: string; shop?: string },
) {
  const cleanCat = categoryLabel.replace(/\n/g, " ").trim().toLowerCase();
  if (cleanCat.includes("all")) return true;

  const text = `${item.name} ${item.shop || ""}`.toLowerCase();

  if (cleanCat.includes("fruit") || cleanCat.includes("vegetable")) {
    return (
      text.includes("tomato") ||
      text.includes("potato") ||
      text.includes("onion") ||
      text.includes("apple") ||
      text.includes("banana") ||
      text.includes("mango") ||
      text.includes("spinach") ||
      text.includes("carrot") ||
      text.includes("cauliflower") ||
      text.includes("peas") ||
      text.includes("corn") ||
      text.includes("coriander") ||
      text.includes("ginger") ||
      text.includes("garlic") ||
      text.includes("papaya") ||
      text.includes("grapes") ||
      text.includes("strawberry") ||
      text.includes("watermelon") ||
      text.includes("fresh bazaar")
    );
  }

  if (cleanCat.includes("dairy") || cleanCat.includes("milk")) {
    return (
      text.includes("milk") ||
      text.includes("curd") ||
      text.includes("paneer") ||
      text.includes("ghee") ||
      text.includes("butter") ||
      text.includes("egg") ||
      text.includes("cheese")
    );
  }

  if (cleanCat.includes("grocery") || cleanCat.includes("staples")) {
    return (
      text.includes("atta") ||
      text.includes("rice") ||
      text.includes("dal") ||
      text.includes("oil") ||
      text.includes("sugar") ||
      text.includes("salt") ||
      text.includes("kirana")
    );
  }

  if (cleanCat.includes("snack") || cleanCat.includes("drink")) {
    return (
      text.includes("maggi") ||
      text.includes("biscuit") ||
      text.includes("tea") ||
      text.includes("chai") ||
      text.includes("coffee") ||
      text.includes("chips") ||
      text.includes("lays") ||
      text.includes("namkeen") ||
      text.includes("peanut butter") ||
      text.includes("honey")
    );
  }

  if (cleanCat.includes("personal") || cleanCat.includes("care")) {
    return (
      text.includes("shampoo") ||
      text.includes("face wash") ||
      text.includes("lotion") ||
      text.includes("soap") ||
      text.includes("sanitizer") ||
      text.includes("surf excel") ||
      text.includes("detergent") ||
      text.includes("phenyl") ||
      text.includes("cleaner") ||
      text.includes("dish wash")
    );
  }

  if (cleanCat.includes("pharmacy")) {
    return (
      text.includes("pharmacy") ||
      text.includes("medplus") ||
      text.includes("paracetamol") ||
      text.includes("bp monitor") ||
      text.includes("glucose") ||
      text.includes("vitamin") ||
      text.includes("drops") ||
      text.includes("mask") ||
      text.includes("thermometer")
    );
  }

  if (cleanCat.includes("electronics")) {
    return (
      text.includes("gadget") ||
      text.includes("charger") ||
      text.includes("earbuds") ||
      text.includes("stand") ||
      text.includes("protector") ||
      text.includes("power bank") ||
      text.includes("speaker") ||
      text.includes("selfie") ||
      text.includes("fan") ||
      text.includes("bulb")
    );
  }

  return true;
}

function Deals({
  cartItems,
  onAdd,
  onRemove,
  countdown,
  shopName,
  categoryLabel,
  onResetCategory,
}: {
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">) => void;
  onRemove: (name: string) => void;
  countdown: string;
  shopName?: string;
  categoryLabel?: string;
  onResetCategory?: () => void;
}) {
  const getQty = (name: string) =>
    cartItems.find((i) => i.name === name)?.qty || 0;

  const cleanCat = categoryLabel?.replace(/\n/g, " ").trim() || "";
  const isFiltered = Boolean(cleanCat && !cleanCat.toLowerCase().includes("all"));

  let deals = shopName
    ? DEALS_DATA.filter((deal) => deal.shop === shopName)
    : DEALS_DATA;

  if (isFiltered) {
    const categoryMatched = deals.filter((deal) => matchesCategory(cleanCat, deal));
    if (categoryMatched.length > 0) {
      deals = categoryMatched;
    }
  }

  return (
    <div id="deals" className="animate-slide-up stagger-3">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="font-display font-bold text-[#1A1A2E] text-lg">
            {isFiltered
              ? `${cleanCat} Deals & Items`
              : shopName
                ? `${shopName}'s Best Sellers`
                : "Today's Super Deals"}
          </h2>
          {isFiltered && (
            <button
              type="button"
              onClick={onResetCategory}
              className="text-xs bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#5B21F5] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 transition-colors"
              title="Reset category filter"
            >
              <span>{cleanCat} ({deals.length})</span>
              <span>✕</span>
            </button>
          )}
        </div>
        <button
          onClick={() =>
            document
              .getElementById("deals")
              ?.scrollIntoView({ behavior: "smooth" })
          }
          className="text-sm text-[#5B21F5] font-semibold hover:underline flex items-center gap-1"
        >
          View all deals
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="w-3.5 h-3.5"
          >
            <path
              d="M9 5l7 7-7 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      <div className="product-grid">
        {deals.map((deal) => {
          const qty = getQty(deal.name);
          return (
            <div
              key={deal.name}
              className="product-card"
            >
              <ProductCardImage
                src={deal.img}
                alt={deal.name}
                emoji={deal.emoji}
                badge={deal.off}
              />
              <div className="product-body">
                <div>
                  <div className="product-title">
                    {deal.name}
                  </div>
                  <div className="product-price-row">
                    <span className="product-price">
                      ₹{deal.price}
                    </span>
                    <span className="product-old-price">
                      {deal.old}
                    </span>
                  </div>
                </div>
                <div className="product-actions">
                  {qty === 0 ? (
                    <button
                      onClick={(e) =>
                        onAdd(
                          {
                            name: deal.name,
                            price: deal.price,
                            shop: deal.shop,
                            emoji: deal.emoji,
                            img: deal.img,
                          },
                          e
                        )
                      }
                      className="btn-product-add active:scale-90 transition-transform select-none"
                    >
                      ADD
                    </button>
                  ) : (
                    <div className="product-qty-stepper">
                      <button
                        onClick={() => onRemove(deal.name)}
                        className="btn-stepper active:scale-90 transition-transform select-none"
                      >
                        −
                      </button>
                      <span className="stepper-count">{qty}</span>
                      <button
                        onClick={(e) =>
                          onAdd(
                            {
                              name: deal.name,
                              price: deal.price,
                              shop: deal.shop,
                              emoji: deal.emoji,
                              img: deal.img,
                            },
                            e
                          )
                        }
                        className="btn-stepper active:scale-90 transition-transform select-none"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Shop Detail Page ─────────────────────────────────────────────────────────
const SHOP_TABS = [
  "All",
  "Fruits & Veg",
  "Dairy & Eggs",
  "Snacks",
  "Beverages",
  "Grocery",
  "Personal Care",
  "Household",
];

const SHOP_PRODUCTS = [
  {
    name: "Tomato",
    qty: "1 kg",
    price: 25,
    emoji: "🍅",
    off: "11% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1582284540020-8acbe03f4924.jpg",
  },
  {
    name: "Potato",
    qty: "1 kg",
    price: 22,
    emoji: "🥔",
    off: "8% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1590165482129-1b8b27698780.jpg",
  },
  {
    name: "Amul Milk",
    qty: "500 ml",
    price: 28,
    emoji: "🥛",
    off: "5% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1634141510639-d691d86f47be.jpg",
  },
  {
    name: "Banana",
    qty: "1 Dozen",
    price: 36,
    emoji: "🍌",
    off: "13% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1587132137056-bfbf0166836e.jpg",
  },
  {
    name: "Aashirvaad Atta",
    qty: "5 kg",
    price: 265,
    emoji: "🌾",
    off: "10% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
  },
  {
    name: "Onion",
    qty: "1 kg",
    price: 30,
    emoji: "🧅",
    off: "6% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1618512496248-a07fe83aa8cb.jpg",
  },
  {
    name: "Toor Dal",
    qty: "1 kg",
    price: 140,
    emoji: "🫘",
    off: "9% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1786994060314-eccbdd13066d.jpg",
  },
  {
    name: "Mustard Oil",
    qty: "1 L",
    price: 175,
    emoji: "🫙",
    off: "7% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1654245201134-49f7e8115817.jpg",
  },
  {
    name: "Basmati Rice",
    qty: "5 kg",
    price: 349,
    emoji: "🍚",
    off: "12% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1586201375761-83865001e31c.jpg",
  },
  {
    name: "Red Apple",
    qty: "1 kg",
    price: 120,
    emoji: "🍎",
    off: "8% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1630563451961-ac2ff27616ab.jpg",
  },
  {
    name: "Surf Excel",
    qty: "1 kg",
    price: 199,
    emoji: "🧺",
    off: "11% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1593095948071-474c5cc2989d.jpg",
  },
  {
    name: "Fresh Curd",
    qty: "400 g",
    price: 45,
    emoji: "🥣",
    off: "5% OFF",
    shop: "Ramesh Kirana Store",
    img: "/images/1488477181946-6428a0291777.jpg",
  },
  {
    name: "Chicken Breast",
    qty: "500 g",
    price: 199,
    emoji: "🍗",
    off: "12% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1604503468506-a8da13d82791.jpg",
  },
  {
    name: "Fresh Paneer",
    qty: "200 g",
    price: 85,
    emoji: "🧀",
    off: "8% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1631452180519-c014fe946bc7.jpg",
  },
  {
    name: "Spinach",
    qty: "500 g",
    price: 28,
    emoji: "🥬",
    off: "15% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1576045057995-568f588f82fb.jpg",
  },
  {
    name: "Carrot",
    qty: "1 kg",
    price: 42,
    emoji: "🥕",
    off: "10% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1598170845058-32b9d6a5da37.jpg",
  },
  {
    name: "Eggs",
    qty: "12 pcs",
    price: 90,
    emoji: "🥚",
    off: "5% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1582722872445-44dc5f7e3c8f.jpg",
  },
  {
    name: "Mango",
    qty: "1 kg",
    price: 130,
    emoji: "🥭",
    off: "18% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1553279768-865429fa0078.jpg",
  },
  {
    name: "Paracetamol 500mg",
    qty: "10 tabs",
    price: 22,
    emoji: "💊",
    off: "5% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1584308666744-24d5c474f2ae.jpg",
  },
  {
    name: "Hand Sanitizer",
    qty: "300 ml",
    price: 89,
    emoji: "🧴",
    off: "10% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1584744982491-665216d95f8b.jpg",
  },
  {
    name: "Vitamin C",
    qty: "60 tabs",
    price: 249,
    emoji: "🍊",
    off: "12% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1550572017-4fcdbb59cc32.jpg",
  },
  {
    name: "BP Monitor",
    qty: "1 pc",
    price: 1299,
    emoji: "🩺",
    off: "15% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1615461066841-6116e61058f4.jpg",
  },
  {
    name: "Face Mask",
    qty: "50 pcs",
    price: 149,
    emoji: "😷",
    off: "8% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1609501676725-7186f017a4b7.jpg",
  },
  {
    name: "USB-C Charger",
    qty: "65W",
    price: 799,
    emoji: "🔌",
    off: "20% OFF",
    shop: "Gadget Hub",
    img: "/images/1593642632559-0c6d3fc62b89.jpg",
  },
  {
    name: "Wireless Earbuds",
    qty: "1 pair",
    price: 1499,
    emoji: "🎧",
    off: "25% OFF",
    shop: "Gadget Hub",
    img: "/images/1590658268037-6bf12165a8df.jpg",
  },
  {
    name: "Phone Stand",
    qty: "1 pc",
    price: 299,
    emoji: "📱",
    off: "10% OFF",
    shop: "Gadget Hub",
    img: "/images/1586953208448-b95a79798f07.jpg",
  },
  {
    name: "Screen Protector",
    qty: "2 pcs",
    price: 199,
    emoji: "🛡️",
    off: "15% OFF",
    shop: "Gadget Hub",
    img: "/images/1601784551446-20c9e07cdbdb.jpg",
  },
  {
    name: "Power Bank 20000",
    qty: "1 pc",
    price: 1999,
    emoji: "🔋",
    off: "18% OFF",
    shop: "Gadget Hub",
    img: "/images/1609091839311-d5365f9ff1c5.jpg",
  },
];

const ALL_SEARCH_PRODUCTS = [
  ...SHOP_PRODUCTS,
  ...DEALS_DATA.filter((d: (typeof DEALS_DATA)[0]) => !SHOP_PRODUCTS.some((p) => p.name === d.name)).map((d: (typeof DEALS_DATA)[0]) => ({
    name: d.name,
    qty: "1 pack",
    price: d.price,
    emoji: d.emoji,
    off: d.off,
    shop: d.shop,
    img: d.img,
  })),
];

function ShopPage({
  shop,
  cartItems,
  onAdd,
  onRemove,
}: {
  shop: (typeof SHOPS)[0];
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">) => void;
  onRemove: (name: string) => void;
}) {
  const [activeTab, setActiveTab] = useState("All");
  const getQty = (name: string) =>
    cartItems.find((i) => i.name === name)?.qty || 0;
  const shopProducts = SHOP_PRODUCTS.filter(
    (product) => product.shop === shop.name,
  );

  return (
    <div>
      {/* Delivery status banner - hidden on mobile view as requested */}
      <div className="hidden sm:block">
        <DeliveryStatusBanner shop={shop} />
      </div>

      {/* Shop hero - compact on mobile similar to hero banner size */}
      <div className="relative h-28 sm:h-44 md:h-48 bg-[#F0EEFF] rounded-xl sm:rounded-2xl overflow-hidden mb-0 shadow-sm">
        <img
          src={shop.img}
          alt={shop.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
      </div>

      {/* Shop info card - compact layout on mobile */}
      <div className="bg-white rounded-xl sm:rounded-2xl border border-[#E4E0F5] p-3 sm:p-5 mb-3 sm:mb-4 -mt-3 sm:-mt-6 relative mx-0 shadow-sm sm:shadow-md">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-[#EDE9FE] border-2 border-white shadow flex items-center justify-center text-xl sm:text-2xl flex-shrink-0 -mt-6 sm:-mt-8">
            🏪
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-2">
              <div className="min-w-0">
                <h2 className="font-display font-black text-[#1A1A2E] text-base sm:text-xl leading-tight">
                  {shop.name}
                </h2>
                <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-[#7C6FA0] mt-0.5 sm:mt-1 flex-wrap">
                  <span className="flex items-center gap-1 text-amber-500 font-bold">
                    ★ {shop.rating}{" "}
                    <span className="text-[#7C6FA0] font-normal">(200+)</span>
                  </span>
                  <span>📍 {shop.dist}</span>
                  <span>🕐 {shop.time}</span>
                  <span>Min {shop.min} order</span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 mt-1 sm:mt-2">
                  <span className="text-[10px] sm:text-xs font-bold text-[#16A34A] bg-[#DCFCE7] px-1.5 py-0.5 sm:px-2 rounded-full">
                    Open
                  </span>
                  <span className="text-[11px] sm:text-xs text-[#7C6FA0]">
                    Closes at 11:00 PM
                  </span>
                </div>
              </div>
              <div className="bg-[#EDE9FE] text-[#5B21F5] text-[10px] sm:text-xs font-bold px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl flex-shrink-0 self-start">
                5% extra off on orders above ₹99
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category tabs */}
      <div
        className="flex gap-2 overflow-x-auto pb-2 mb-5"
        style={{ scrollbarWidth: "none" }}
      >
        {SHOP_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-full text-xs font-semibold flex-shrink-0 transition-all ${activeTab === tab ? "bg-[#5B21F5] text-white" : "bg-white border border-[#E4E0F5] text-[#7C6FA0] hover:border-[#5B21F5]/40"}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Best Sellers */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-bold text-[#1A1A2E] text-lg">
          Best Sellers
        </h3>
        <button className="text-sm text-[#5B21F5] font-semibold hover:underline">
          View all
        </button>
      </div>

      <div className="product-grid">
        {shopProducts.map((p) => {
          const qty = getQty(p.name);
          return (
            <div
              key={p.name}
              className="product-card"
            >
              <ProductCardImage
                src={p.img}
                alt={p.name}
                emoji={p.emoji}
                badge={p.off}
              />
              <div className="product-body">
                <div>
                  {p.qty ? (
                    <div className="product-qty-label">
                      {p.qty}
                    </div>
                  ) : null}
                  <div className="product-title">
                    {p.name}
                  </div>
                  <div className="product-price-row">
                    <span className="product-price">
                      ₹{p.price}
                    </span>
                  </div>
                </div>
                <div className="product-actions">
                  {qty === 0 ? (
                    <button
                      onClick={(e) =>
                        onAdd(
                          {
                            name: p.name,
                            price: p.price,
                            shop: shop.name,
                            emoji: p.emoji,
                            img: p.img,
                          },
                          e
                        )
                      }
                      className="btn-product-add active:scale-90 transition-transform select-none"
                    >
                      ADD
                    </button>
                  ) : (
                    <div className="product-qty-stepper">
                      <button
                        onClick={() => onRemove(p.name)}
                        className="btn-stepper active:scale-90 transition-transform select-none"
                      >
                        −
                      </button>
                      <span className="stepper-count">
                        {qty}
                      </span>
                      <button
                        onClick={(e) =>
                          onAdd(
                            {
                              name: p.name,
                              price: p.price,
                              shop: shop.name,
                              emoji: p.emoji,
                              img: p.img,
                            },
                            e
                          )
                        }
                        className="btn-stepper active:scale-90 transition-transform select-none"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Cart Page is modularly imported from "@/components/CartPage" ───────────────

// ─── Cart Bar ─────────────────────────────────────────────────────────────────
function CartBar({
  cartItems = [],
  totalItems,
  totalPrice,
  onViewCart,
  sidebarWidth = 0,
}: {
  cartItems: CartItem[];
  totalItems: number;
  totalPrice: number;
  onViewCart: () => void;
  sidebarWidth?: number;
}) {
  if (totalItems === 0 || cartItems.length === 0) return null;
  const preview = cartItems.slice(0, 3);
  return (
    <div
      className="fixed bottom-0 right-0 z-40 transition-all duration-300"
      style={{ left: sidebarWidth }}
    >
      <div className="max-w-5xl mx-auto px-6 pb-4">
        <div className="bg-[#5B21F5] rounded-2xl flex items-center justify-between px-5 py-3.5 shadow-2xl shadow-[#5B21F5]/40 gap-4">
          {/* Thumbnails + names */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex -space-x-2">
              {preview.map((item) => (
                <div
                  key={item.name}
                  className="w-9 h-9 rounded-lg border-2 border-[#5B21F5] overflow-hidden bg-white flex-shrink-0"
                >
                  <img
                    src={item.img}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
              {cartItems.length > 3 && (
                <div className="w-9 h-9 rounded-lg border-2 border-[#5B21F5] bg-white/20 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                  +{cartItems.length - 3}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-white/70 text-[10px] font-bold uppercase tracking-wider">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </div>
              <div className="text-white text-xs font-medium truncate">
                {preview.map((i) => i.name.split(" ")[0]).join(", ")}
                {cartItems.length > 3 ? "…" : ""}
              </div>
            </div>
          </div>
          {/* Price + button */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="text-white font-display font-black text-xl">
              ₹{totalPrice}
            </div>
            <button
              onClick={onViewCart}
              className="bg-white text-[#5B21F5] font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-[#EDE9FE] transition-colors flex items-center gap-1.5"
            >
              View Cart
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                className="w-4 h-4"
              >
                <path
                  d="M9 5l7 7-7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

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

    try {
      const { data, error: supaError } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: enteredOtp,
        type: "email",
      });

      if (supaError) {
        if (supaError.message?.toLowerCase().includes("expired")) {
          setError("OTP code has expired. Please click resend to get a new code.");
        } else if (
          supaError.message?.toLowerCase().includes("invalid") ||
          supaError.message?.toLowerCase().includes("token")
        ) {
          setError("Invalid OTP code. Please check your email and try again.");
        } else {
          setError(supaError.message || "Invalid OTP code");
        }
        setLoading(false);
        return;
      }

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
    <div className="min-h-screen bg-gradient-to-br from-[#F0EEFF] via-white to-[#EDE9FE] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#E4E0F5] bg-white/80 backdrop-blur-sm">
        <button
          onClick={() => {
            try { sessionStorage.removeItem("mohallamart_pending_login"); } catch { }
            onBack();
          }}
          className="p-2 rounded-xl hover:bg-[#F0EEFF] transition-colors text-[#7C6FA0]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            className="w-5 h-5"
          >
            <path
              d="M15 19l-7-7 7-7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <img
            src={logoImg}
            alt="MohallaMart"
            className="w-7 h-7 rounded-full object-cover"
            style={LOGO_STYLE}
          />
          <span className="font-display font-bold text-sm text-[#1A1A2E]">
            MohallaMart
          </span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm animate-scale-in">
          {/* Card */}
          <div className="bg-white rounded-3xl shadow-2xl shadow-[#5B21F5]/10 overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-[#5B21F5] via-[#7C3AED] to-[#A855F7]" />
            <div className="p-8">
              {/* Logo & Heading */}
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-2xl overflow-hidden mx-auto mb-4 shadow-lg shadow-[#5B21F5]/25">
                  <img
                    src={logoImg}
                    alt="MohallaMart"
                    className="w-full h-full object-cover"
                    style={LOGO_STYLE}
                  />
                </div>
                <h1 className="font-display font-black text-[#1A1A2E] text-2xl mb-1.5">
                  {step === "details" ? "Login" : "Verify Your Email"}
                </h1>
                <p className="text-[#7C6FA0] text-xs sm:text-sm leading-relaxed max-w-[280px] mx-auto">
                  {step === "details"
                    ? "Enter your registered email or mobile to receive OTP"
                    : "Enter the 6-digit OTP sent to your email"}
                </p>
                {step === "otp" && (
                  <p className="text-[#5B21F5] text-xs sm:text-sm font-bold mt-1 truncate">
                    {resolvedEmail || identifier}
                  </p>
                )}
              </div>

              {step === "details" ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    sendOtp();
                  }}
                  className="space-y-4 animate-slide-up"
                >
                  {/* Single Box: Email ID or Mobile Number */}
                  <div>
                    <label htmlFor="login-identifier" className="text-xs font-bold text-[#1A1A2E] mb-2 block cursor-pointer">
                      Email ID or Mobile Number *
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4B5563] pointer-events-none select-none">
                        <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      </span>
                      <input
                        id="login-identifier"
                        value={identifier}
                        onChange={(e) => {
                          setIdentifier(e.target.value);
                          setError("");
                        }}
                        placeholder="Email/Mobile Number"
                        type="text"
                        autoComplete="username"
                        autoFocus
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl border-2 border-[#5B21F5] focus:border-[#5B21F5] focus:outline-none text-sm bg-white text-[#1A1A2E] placeholder-[#9CA3AF] transition-colors cursor-text"
                      />
                    </div>
                  </div>

                  {newUserNotice && (
                    <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-xl px-4 py-3 text-center animate-fade-in shadow-sm">
                      <p className="text-xs font-bold flex items-center justify-center gap-1.5">
                        <span>👋</span>
                        <span>No account found. Please create an account first. Redirecting to registration…</span>
                      </p>
                    </div>
                  )}

                  {error && (
                    <p className="text-red-500 text-xs font-medium flex items-center gap-1.5">
                      <span>⚠️</span>
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !identifier.trim()}
                    className="w-full bg-gradient-to-r from-[#9D76FC] to-[#8B5CF6] hover:from-[#8B5CF6] hover:to-[#7C3AED] text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-[#8B5CF6]/25 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg
                          className="animate-spin w-4 h-4"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8H4z"
                          />
                        </svg>
                        Sending OTP to Email…
                      </>
                    ) : (
                      "Send OTP to Email"
                    )}
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    verifyOtp();
                  }}
                  className="space-y-4 animate-slide-up"
                >
                  <div className="bg-[#FAF7FF] border border-[#E9DFFC] rounded-2xl px-4 py-3 text-center">
                    <p className="text-xs text-[#5B21F5] font-semibold flex items-center justify-center gap-1.5">
                      <span>📩</span>
                      <span>Verification code sent to {resolvedEmail || identifier}</span>
                    </p>
                  </div>

                  <div>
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

                  {error && (
                    <p className="text-red-500 text-xs font-medium text-center flex items-center justify-center gap-1.5">
                      <span>⚠️</span>
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="w-full bg-gradient-to-r from-[#9D76FC] to-[#8B5CF6] hover:from-[#8B5CF6] hover:to-[#7C3AED] text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-[#8B5CF6]/25 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg
                          className="animate-spin w-4 h-4"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8H4z"
                          />
                        </svg>
                        Verifying…
                      </>
                    ) : (
                      "Verify Email"
                    )}
                  </button>

                  <div className="flex flex-col items-center justify-center gap-2 text-xs text-[#7C6FA0] pt-1">
                    {timer > 0 ? (
                      <span>Resend OTP in ({timer}s)</span>
                    ) : (
                      <button
                        type="button"
                        onClick={sendOtp}
                        className="text-[#5B21F5] font-bold hover:underline"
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
                      className="text-[#7C6FA0] hover:text-[#1A1A2E] underline mt-1"
                    >
                      Change email / mobile
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-6 text-center">
                <span className="text-xs text-[#7C6FA0]">
                  Don't have an account?{" "}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const isEmail = identifier.includes("@");
                    const cleanDigits = identifier.replace(/\D/g, "");
                    onGoRegister(isEmail ? identifier.trim() : "", !isEmail ? cleanDigits.slice(-10) : "");
                  }}
                  className="text-xs font-bold text-[#5B21F5] hover:underline"
                >
                  Register
                </button>
              </div>
            </div>
          </div>

          <p className="text-center text-[11px] sm:text-xs text-[#7C6FA0] mt-6 px-4">
            By logging in you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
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

    try {
      const { data, error: supaError } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: enteredOtp,
        type: "email",
      });

      if (supaError) {
        if (supaError.message?.toLowerCase().includes("expired")) {
          setErrors({ otp: "OTP code has expired. Please request a new code." });
        } else if (
          supaError.message?.toLowerCase().includes("invalid") ||
          supaError.message?.toLowerCase().includes("token")
        ) {
          setErrors({ otp: "Invalid OTP code. Please check your email." });
        } else {
          setErrors({ otp: supaError.message || "Invalid OTP code" });
        }
        setLoading(false);
        return;
      }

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
    <div className="min-h-screen bg-gradient-to-br from-[#F0EEFF] via-white to-[#EDE9FE] flex flex-col">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#E4E0F5] bg-white/80 backdrop-blur-sm">
        <button
          onClick={() => {
            try { sessionStorage.removeItem("mohallamart_pending_reg"); } catch { }
            onBack();
          }}
          className="p-2 rounded-xl hover:bg-[#F0EEFF] transition-colors text-[#7C6FA0]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            className="w-5 h-5"
          >
            <path
              d="M15 19l-7-7 7-7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <img
            src={logoImg}
            alt="MohallaMart"
            className="w-7 h-7 rounded-full object-cover"
            style={LOGO_STYLE}
          />
          <span className="font-display font-bold text-sm text-[#1A1A2E]">
            MohallaMart
          </span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 py-8">
        <div className="w-full max-w-sm animate-scale-in">
          <div className="bg-white rounded-3xl shadow-2xl shadow-[#5B21F5]/10 overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-[#5B21F5] via-[#7C3AED] to-[#A855F7]" />
            <div className="p-8">
              <div className="text-center mb-6">
                <div className="w-14 h-14 rounded-2xl overflow-hidden mx-auto mb-3 shadow-lg shadow-[#5B21F5]/30 animate-float">
                  <img
                    src={logoImg}
                    alt="MohallaMart"
                    className="w-full h-full object-cover"
                    style={LOGO_STYLE}
                  />
                </div>
                <h1 className="font-display font-black text-[#1A1A2E] text-xl">
                  {step === "details" ? "Create Account" : "Verify Your Email"}
                </h1>
                <p className="text-[#7C6FA0] text-xs mt-1">
                  {step === "details"
                    ? "Fill in your details to get started"
                    : `Enter the 6-digit OTP sent to your email`}
                </p>
                {step === "otp" && (
                  <p className="text-[#5B21F5] text-xs font-semibold mt-1 truncate">
                    {email}
                  </p>
                )}
              </div>

              {step === "details" ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    sendOtp();
                  }}
                  className="space-y-4 animate-slide-up"
                >
                  {initialEmail && (
                    <div className="bg-purple-50 border border-purple-200 text-purple-900 rounded-xl px-4 py-2.5 text-center animate-fade-in shadow-sm mb-2">
                      <p className="text-xs font-semibold flex items-center justify-center gap-1.5">
                        <span>👋</span>
                        <span>Welcome! Complete your details to register:</span>
                      </p>
                    </div>
                  )}

                  {/* 1. Full Name * */}
                  <div>
                    <label htmlFor="reg-name" className="text-xs font-bold text-[#1A1A2E] mb-1.5 block cursor-pointer">
                      Full Name *
                    </label>
                    <div className="relative">
                      <input
                        id="reg-name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setErrors((prev) => ({ ...prev, name: "" }));
                        }}
                        type="text"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        autoFocus
                        className={`w-full px-4 py-3 rounded-xl border-2 text-sm bg-[#FAFAFA] focus:bg-white focus:outline-none transition-colors cursor-text ${errors.name ? "border-red-400 bg-red-50" : "border-[#E4E0F5] focus:border-[#5B21F5]"}`}
                      />
                    </div>
                    {errors.name && (
                      <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1">
                        <span>⚠️</span>
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* 2. Email ID * */}
                  <div>
                    <label htmlFor="reg-email" className="text-xs font-bold text-[#1A1A2E] mb-1.5 block cursor-pointer">
                      Email ID (OTP will be sent here) *
                    </label>
                    <div className="relative">
                      <input
                        id="reg-email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErrors((prev) => ({ ...prev, email: "" }));
                        }}
                        type="email"
                        placeholder="Enter your email address"
                        autoComplete="email"
                        className={`w-full px-4 py-3 rounded-xl border-2 text-sm bg-[#FAFAFA] focus:bg-white focus:outline-none transition-colors cursor-text ${errors.email ? "border-red-400 bg-red-50" : "border-[#E4E0F5] focus:border-[#5B21F5]"}`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1">
                        <span>⚠️</span>
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* 3. Mobile Number * */}
                  <div>
                    <label htmlFor="reg-mobile" className="text-xs font-bold text-[#1A1A2E] mb-1.5 block cursor-pointer">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#5B21F5] pointer-events-none select-none">
                        +91
                      </span>
                      <input
                        id="reg-mobile"
                        value={mobile}
                        onChange={(e) => {
                          setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
                          setErrors((prev) => ({ ...prev, mobile: "" }));
                        }}
                        type="tel"
                        maxLength={10}
                        placeholder="Enter 10-digit mobile number"
                        autoComplete="tel"
                        className={`w-full py-3 pl-14 pr-4 rounded-xl border-2 text-sm bg-[#FAFAFA] focus:bg-white focus:outline-none transition-colors cursor-text ${errors.mobile ? "border-red-400 bg-red-50" : "border-[#E4E0F5] focus:border-[#5B21F5]"}`}
                      />
                    </div>
                    {errors.mobile && (
                      <p className="text-red-500 text-[10px] mt-1 flex items-center gap-1">
                        <span>⚠️</span>
                        {errors.mobile}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !name.trim() || !email.trim() || mobile.replace(/\D/g, "").length !== 10}
                    className="w-full bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] text-white font-bold py-3.5 rounded-xl hover:opacity-90 transition-all shadow-lg shadow-[#5B21F5]/30 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                  >
                    {loading ? (
                      <>
                        <svg
                          className="animate-spin w-4 h-4"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8H4z"
                          />
                        </svg>
                        Sending OTP to Email…
                      </>
                    ) : (
                      "Send OTP to Email"
                    )}
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    verifyAndRegister();
                  }}
                  className="space-y-4 animate-slide-up"
                >
                  {infoMsg && (
                    <div className="bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 text-center">
                      <p className="text-xs text-purple-800 font-medium flex items-center justify-center gap-1.5">
                        <span>📩</span>
                        <span>{infoMsg}</span>
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-[#1A1A2E] mb-3 block text-center">
                      Enter the 6-digit OTP sent to your email
                    </label>
                    <OtpInput
                      value={otp}
                      onChange={(v) => {
                        setOtp(v);
                        setErrors({});
                      }}
                    />
                  </div>

                  {errors.otp && (
                    <p className="text-red-500 text-xs text-center flex items-center justify-center gap-1">
                      <span>⚠️</span>
                      {errors.otp}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="w-full bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] text-white font-bold py-3.5 rounded-xl hover:opacity-90 transition-all shadow-lg shadow-[#5B21F5]/30 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg
                          className="animate-spin w-4 h-4"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8H4z"
                          />
                        </svg>
                        Verifying…
                      </>
                    ) : (
                      "Verify Email"
                    )}
                  </button>

                  <div className="flex flex-col items-center justify-center gap-2 text-xs text-[#7C6FA0] pt-1">
                    {timer > 0 ? (
                      <span>Resend OTP in ({timer}s)</span>
                    ) : (
                      <button
                        type="button"
                        onClick={sendOtp}
                        className="text-[#5B21F5] font-bold hover:underline"
                      >
                        Resend OTP
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        try { sessionStorage.removeItem("mohallamart_pending_reg"); } catch { }
                        setStep("details");
                      }}
                      className="text-[#7C6FA0] hover:text-[#1A1A2E] underline mt-1"
                    >
                      Change details
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-5 text-center">
                <span className="text-xs text-[#7C6FA0]">
                  Already have an account?{" "}
                </span>
                <button
                  onClick={onGoLogin}
                  className="text-xs font-bold text-[#5B21F5] hover:underline"
                >
                  Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}





// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [view, setView] = useState<View>(() => {
    try {
      const saved = localStorage.getItem("mohallamart.view");
      return (saved as View) || "home";
    } catch {
      return "home";
    }
  });
  useEffect(() => {
    localStorage.setItem("mohallamart.view", view);
  }, [view]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);
  const [user, setUser] = useState<User | null>(
    () => readAuthSession()?.user ?? null,
  );
  const [savedAddress, setSavedAddress] = useState<Address | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(0);
  const [activeShop, setActiveShop] = useState<(typeof SHOPS)[0] | null>(null);
  const [inlineShop, setInlineShop] = useState<(typeof SHOPS)[0] | null>(null);
  const [completedOrderId, setCompletedOrderId] = useState<number | string | null>(null);
  const [completedOrderRecord, setCompletedOrderRecord] = useState<OrderRecord | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<number | string | null>(null);
  const [detailOrderId, setDetailOrderId] = useState<number | string | null>(null);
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
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [policyModalTab, setPolicyModalTab] = useState<PolicyTab>("terms");
  const [partnerPortalOpen, setPartnerPortalOpen] = useState(false);
  const [partnerPortalType, setPartnerPortalType] = useState<"merchant" | "delivery">("merchant");

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem("mohallamart.cart");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("mohallamart.cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // Sync cart with backend database on mount & when user changes
  useEffect(() => {
    apiFetchCart(user?.id || null).then((dbCart) => {
      if (dbCart && Array.isArray(dbCart)) {
        setCartItems(dbCart);
      }
    });
  }, [user]);

  // When opening cart: re-verify with database to ensure zero stale items
  useEffect(() => {
    if (view === "cart") {
      apiFetchCart(user?.id || null).then((dbCart) => {
        setCartItems(dbCart || []);
      });
    }
  }, [view, user]);

  // Guard: if navigating to checkout or payment with empty cart, redirect to cart
  useEffect(() => {
    if ((view === "checkout" || view === "payment") && cartItems.length === 0) {
      setView("cart");
      try {
        window.history.replaceState({ view: "cart" }, "", "/cart");
      } catch { }
    }
  }, [view, cartItems.length]);
  const [postLoginView, setPostLoginView] = useState<View>("home");
  const [registerEmailPrefill, setRegisterEmailPrefill] = useState("");
  const [registerMobilePrefill, setRegisterMobilePrefill] = useState("");
  const [pendingAccountSection, setPendingAccountSection] =
    useState<AccountSection | null>(null);
  const [accountSection, setAccountSection] =
    useState<AccountSection>("menu");
  const countdown = useCountdown();
  const isMobile = useIsMobile();
  const [locationStatus, setLocationStatus] = useState<
    "idle" | "granted" | "denied"
  >("idle");
  const [deliveryAddress, setDeliveryAddress] = useState<string>(() => {
    try {
      const stored = localStorage.getItem("mohallamart.delivery_address");
      if (stored && !isRawCoordinate(stored)) {
        return cleanEnglishAddress(stored);
      }
      return DEFAULT_ENGLISH_ADDRESS;
    } catch {
      return DEFAULT_ENGLISH_ADDRESS;
    }
  });
  const [deliveryTime, setDeliveryTime] = useState<string>("8 minutes");
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [showLocationModal, setShowLocationModal] = useState<boolean>(false);

  const fetchAddressFromCoords = useCallback(
    async (lat: number, lon: number, isInteractive = false) => {
      if (isInteractive) {
        setIsLocating(true);
      }
      try {
        const cleanAddress = await reverseGeocodeToEnglish(lat, lon);
        if (cleanAddress && !isRawCoordinate(cleanAddress)) {
          setDeliveryAddress(cleanAddress);
          try {
            localStorage.setItem("mohallamart.delivery_address", cleanAddress);
          } catch { }
        }
      } catch {
        // Retain existing English address fallback cleanly
      } finally {
        setIsLocating(false);
      }
    },
    [],
  );

  const requestLocation = useCallback(
    (interactive = false) => {
      if (!navigator.geolocation) {
        setLocationStatus("denied");
        if (interactive) {
          alert("Geolocation is not supported by your browser.");
        }
        return;
      }

      // Only show active locating spinner if user clicked explicitly
      if (interactive) {
        setIsLocating(true);
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocationStatus("granted");
          fetchAddressFromCoords(
            pos.coords.latitude,
            pos.coords.longitude,
            interactive,
          );
          setShowLocationModal(false);
        },
        (err) => {
          setLocationStatus("denied");
          setIsLocating(false);
          if (interactive && err.code === 1) {
            alert(
              "Location permission is denied. Please allow location access in your browser settings to detect your live location.",
            );
          }
        },
        interactive
          ? { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
          : { enableHighAccuracy: false, timeout: 3500, maximumAge: 300000 },
      );
    },
    [fetchAddressFromCoords],
  );

  useEffect(() => {
    // Non-blocking background check on mount (does not delay products or images)
    requestLocation(false);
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

      // 1. UPDATE REAL CART STATE FIRST (CART STATE RULE)
      setCartItems((prev) => {
        const existing = prev.find((i) => i.name === cleanItem.name);
        if (existing)
          return prev.map((i) =>
            i.name === cleanItem.name
              ? { ...i, ...cleanItem, qty: Math.min(99, i.qty + 1) }
              : i,
          );
        return [...prev, { ...cleanItem, qty: 1 }];
      });
      apiAddToCart(cleanItem, user?.id || null, 1).catch(console.error);

      // 2. TRIGGER FLYING ANIMATION TOWARDS FLOATING CART
      try {
        triggerFlyToCart(cleanItem, sourceEvent);
      } catch (err) {
        console.warn("Fly to cart animation error:", err);
      }
    },
    [user],
  );

  const removeFromCart = useCallback(
    (name: string) => {
      setCartItems((prev) => {
        const target = prev.find((i) => i.name === name);
        const nextQty = target ? target.qty - 1 : 0;
        apiUpdateCartQty(name, nextQty, user?.id || 1).catch(console.error);
        return prev
          .map((i) => (i.name === name ? { ...i, qty: i.qty - 1 } : i))
          .filter((i) => i.qty > 0);
      });
    },
    [user],
  );

  const updateCartQty = useCallback(
    (name: string, qty: number) => {
      setCartItems((prev) => {
        apiUpdateCartQty(name, qty, user?.id || 1).catch(console.error);
        if (qty <= 0) return prev.filter((i) => i.name !== name);
        return prev.map((i) => (i.name === name ? { ...i, qty } : i));
      });
    },
    [user],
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
      skeletonType: "shop" | "account" | "all-shops" | "search" | "home",
      action: () => void,
    ) => {
      // Step 1: Start Chrome-style top progress bar immediately (0 -> 35%)
      window.scrollTo({ top: 0, behavior: "smooth" });
      setNavTransition({
        active: true,
        progress: 35,
        phase: "loading",
        skeletonType,
      });

      // Step 2: At ~120ms (loading reached halfway ~65%), show the fake skeleton layout
      const t1 = setTimeout(() => {
        setNavTransition((prev) => ({
          ...prev,
          progress: 68,
          phase: "skeleton",
        }));
      }, 120);

      // Step 3: At ~340ms, apply real view state change and progress to 95%
      const t2 = setTimeout(() => {
        action();
        setNavTransition((prev) => ({
          ...prev,
          progress: 95,
        }));
      }, 340);

      // Step 4: At ~460ms, progress completes to 100% and real content fades in
      const t3 = setTimeout(() => {
        setNavTransition((prev) => ({
          ...prev,
          progress: 100,
          phase: "ready",
        }));
      }, 460);

      // Step 5: At ~650ms, hide progress bar and reset
      const t4 = setTimeout(() => {
        setNavTransition((prev) => ({
          ...prev,
          active: false,
          progress: 0,
          skeletonType: null,
        }));
      }, 650);
    },
    [],
  );

  const goToShop = useCallback(
    (shop: (typeof SHOPS)[0]) => {
      startPageTransition("shop", () => {
        setActiveShop(shop);
        setView("shop");
      });
    },
    [startPageTransition],
  );

  const selectInlineShop = useCallback((shop: (typeof SHOPS)[0]) => {
    setInlineShop((prev) => (prev?.name === shop.name ? null : shop));
  }, []);

  const navigateTo = useCallback(
    (
      newView: View,
      options?: {
        orderId?: number | string;
        order?: OrderRecord;
        section?: AccountSection;
        address?: Address;
        deliveryOption?: DeliverySelection;
        paymentMethod?: PaymentMethod;
        path?: string;
      },
    ) => {
      let path = options?.path;
      if (!path) {
        switch (newView) {
          case "home":
            path = "/";
            break;
          case "cart":
            path = "/cart";
            break;
          case "checkout":
            path = "/checkout";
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
          default:
            path = "/";
        }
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

      try {
        window.history.pushState({ view: newView, ...options }, "", path);
      } catch { }
      setView(newView);
      window.scrollTo(0, 0);
    },
    [completedOrderId, trackingOrderId, detailOrderId],
  );

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.startsWith("/order-success/")) {
        const id = path.replace("/order-success/", "");
        setCompletedOrderId(id);
        setView("order-confirmation");
      } else if (path.startsWith("/track-order/")) {
        const id = path.replace("/track-order/", "");
        setTrackingOrderId(id);
        setView("track-order");
      } else if (path.startsWith("/orders/")) {
        const id = path.replace("/orders/", "");
        setDetailOrderId(id);
        setView("order-details");
      } else if (path === "/orders") {
        setAccountSection("orders");
        setView("account");
      } else if (path === "/cart") {
        setView("cart");
      } else if (path === "/checkout") {
        setView("checkout");
      } else if (path === "/payment") {
        setView("payment");
      } else if (path === "/all-shops") {
        setView("all-shops");
      } else if (path === "/search") {
        setView("search");
      } else if (path === "/account") {
        setView("account");
      } else {
        setView("home");
      }
    };

    window.addEventListener("popstate", handlePopState);
    if (window.location.pathname !== "/" && window.location.pathname !== "") {
      handlePopState();
    }
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const goHome = useCallback(() => {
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

  const handleCategorySelect = useCallback((index: number) => {
    setSelectedCategoryIndex(index);
  }, []);

  const goAccountPage = useCallback(
    (section: AccountSection) => {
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
        setView(postLoginView);
      }
      try {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
      } catch {
        // Keep the current login active even when browser storage is blocked.
      }
    },
    [pendingAccountSection, postLoginView],
  );

  const handleSignOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error("Error signing out from Supabase:", e);
    }
    localStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.removeItem("mohallamart.cart");
    setCartItems([]);
    setUser(null);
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

  // Supabase Session Restoration and Auth State Listener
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

    // Restore active Supabase session
    supabase.auth.getSession().then(async ({ data: { session }, error }) => {
      if (!isMounted) return;
      if (error) {
        console.warn("Supabase getSession error:", error.message);
        return;
      }
      if (session?.user) {
        const supaUser = session.user;
        const userMeta = supaUser.user_metadata || {};
        const supaEmail = supaUser.email || "";

        let dbProfile = null;
        try {
          const { data } = await supabase.from("profiles").select("*").eq("id", supaUser.id).maybeSingle();
          dbProfile = data;
        } catch { }

        const cachedProfile = getStoredProfile(supaUser.id);

        const restoredUser: User = {
          id: supaUser.id,
          email: supaEmail,
          name: dbProfile?.name || userMeta.name || cachedProfile?.name || supaEmail.split("@")[0] || "Customer",
          mobile: dbProfile?.mobile || userMeta.mobile || cachedProfile?.mobile || "",
          avatar: dbProfile?.avatar_url || userMeta.avatar || cachedProfile?.avatar || "",
        };

        setUser(restoredUser);
        saveStoredProfile(supaUser.id, restoredUser);
        const newLocalSession: StoredAuthSession = {
          user: restoredUser,
          token: session.access_token || createAuthToken(),
          expiresAt: session.expires_at ? session.expires_at * 1000 : Date.now() + AUTH_SESSION_DAYS * 24 * 60 * 60 * 1000,
        };
        try {
          localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(newLocalSession));
        } catch { }
      } else {
        localStorage.removeItem(AUTH_SESSION_KEY);
        setUser(null);
      }
    });

    // Listen for auth changes (login, logout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;
      if (event === "SIGNED_IN" && session?.user) {
        const supaUser = session.user;
        const userMeta = supaUser.user_metadata || {};
        const supaEmail = supaUser.email || "";

        let dbProfile = null;
        try {
          const { data } = await supabase.from("profiles").select("*").eq("id", supaUser.id).maybeSingle();
          dbProfile = data;
        } catch { }

        const cachedProfile = getStoredProfile(supaUser.id);

        const activeUser: User = {
          id: supaUser.id,
          email: supaEmail,
          name: dbProfile?.name || userMeta.name || cachedProfile?.name || supaEmail.split("@")[0] || "Customer",
          mobile: dbProfile?.mobile || userMeta.mobile || cachedProfile?.mobile || "",
          avatar: dbProfile?.avatar_url || userMeta.avatar || cachedProfile?.avatar || "",
        };

        setUser(activeUser);
        saveStoredProfile(supaUser.id, activeUser);
        const newLocalSession: StoredAuthSession = {
          user: activeUser,
          token: session.access_token || createAuthToken(),
          expiresAt: session.expires_at ? session.expires_at * 1000 : Date.now() + AUTH_SESSION_DAYS * 24 * 60 * 60 * 1000,
        };
        try {
          localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(newLocalSession));
        } catch { }
      } else if (event === "SIGNED_OUT") {
        localStorage.removeItem(AUTH_SESSION_KEY);
        localStorage.removeItem("mohallamart.cart");
        setCartItems([]);
        setUser(null);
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

  const goLogin = useCallback((targetView?: View) => {
    try {
      sessionStorage.removeItem("mohallamart_pending_login");
    } catch { }
    setPostLoginView(targetView || (view === "cart" ? "checkout" : view));
    setView("login");
  }, [view]);

  const sidebarWidth = sidebarExpanded ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED;
  const effectiveSidebarWidth = isMobile ? 0 : sidebarWidth;
  // Auth pages are full-screen, no sidebar/header
  if (view === "login") {
    return (
      <LoginPage
        onLogin={handleLogin}
        onGoRegister={(prefillEmail, prefillMobile) => {
          if (prefillEmail) setRegisterEmailPrefill(prefillEmail);
          if (prefillMobile) setRegisterMobilePrefill(prefillMobile);
          setView("register");
        }}
        onBack={() => {
          setPendingAccountSection(null);
          setView(pendingAccountSection ? "home" : postLoginView);
        }}
      />
    );
  }
  if (view === "register") {
    return (
      <RegisterPage
        initialEmail={registerEmailPrefill}
        initialMobile={registerMobilePrefill}
        onLogin={handleLogin}
        onGoLogin={() => {
          try {
            sessionStorage.removeItem("mohallamart_pending_login");
          } catch { }
          setView("login");
        }}
        onBack={() => {
          setPendingAccountSection(null);
          setView(pendingAccountSection ? "home" : postLoginView);
        }}
      />
    );
  }

  const activeSidebarItem =
    view === "home"
      ? "Home"
      : view === "all-shops"
        ? "Browse Shops"
        : view === "account"
          ? accountSection === "orders"
            ? "My Orders"
            : accountSection === "favourites"
              ? "Favourites"
              : accountSection === "wallet"
                ? "Wallet"
                : accountSection === "seller"
                  ? "Become a Seller"
                  : accountSection === "help"
                    ? "Support"
                    : undefined
          : undefined;

  return (
    <div className="min-h-screen bg-[#F5F6FA]">
      {/* Chrome-Style Glowing Top Progress Bar on Page Navigation */}
      <TopProgressBar
        progress={navTransition.progress}
        visible={navTransition.active}
      />

      <AppSidebar
        expanded={sidebarExpanded}
        onToggle={() => setSidebarExpanded((v) => !v)}
        isMobile={isMobile}
        activeItem={activeSidebarItem}
        onNavigate={(label) => {
          if (label === "Home") {
            goHome();
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (label === "Browse Shops") {
            goAllShops();
          } else if (label === "My Orders") {
            goAccountPage("orders");
          } else if (label === "Favourites") {
            goAccountPage("favourites");
          } else if (label === "Wallet") {
            goAccountPage("wallet");
          } else if (label === "Become a Seller") {
            goAccountPage("seller");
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
          } else if (view === "checkout") {
            navigateTo("cart");
          } else if (view === "payment") {
            navigateTo("checkout");
          } else if (view === "account") {
            if (accountSection !== "menu") {
              setAccountSection("menu");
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
        onSignIn={goLogin}
        onSignOut={handleSignOut}
        isMobile={isMobile}
        onMenuOpen={() => setSidebarExpanded(true)}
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
      />

      <main
        className={`${view === "cart" || view === "checkout" || view === "payment"
            ? "pt-14 sm:pt-16"
            : view === "account"
              ? "pt-16 sm:pt-20"
              : "pt-[98px] sm:pt-16"
          } transition-all duration-300`}
        style={{
          marginLeft: effectiveSidebarWidth,
          paddingBottom:
            view === "checkout" || view === "payment"
              ? "1rem"
              : view === "account"
              ? "3.75rem"
              : totalItems > 0
              ? "7.5rem"
              : "4.5rem",
        }}
      >
        <div
          className={`w-full ${view === "cart" || view === "checkout" || view === "payment"
              ? "px-2 sm:px-6 pt-0 sm:pt-1 pb-2 sm:pb-3 space-y-2 sm:space-y-3"
              : "px-3 sm:px-6 pt-1 sm:pt-3 pb-2 sm:pb-3 space-y-3 sm:space-y-5"
            }`}
        >
          {/* Halfway Fake Layout / Skeleton Screen (Ghost UI) */}
          {navTransition.active && navTransition.phase === "skeleton" ? (
            navTransition.skeletonType === "shop" ? (
              <ShopSkeleton />
            ) : navTransition.skeletonType === "account" ? (
              <AccountSkeleton />
            ) : navTransition.skeletonType === "all-shops" ? (
              <AllShopsSkeleton />
            ) : navTransition.skeletonType === "search" ? (
              <SearchSkeleton />
            ) : null
          ) : (
            <>
              {view === "search" && (
                <SearchPage
                  query={searchQuery}
                  onQueryChange={setSearchQuery}
                  products={ALL_SEARCH_PRODUCTS}
                  shops={SHOPS}
                  categories={CATEGORIES}
                  cartItems={cartItems}
                  onAddToCart={addToCart}
                  onRemoveFromCart={removeFromCart}
                  onSelectShop={goToShop}
                  onBack={goHome}
                />
              )}
              {view === "home" && (
                <>
                  {inlineShop && (
                    <DeliveryStatusBanner
                      shop={inlineShop}
                      onClose={() => setInlineShop(null)}
                    />
                  )}
                  <HeroBanner />
                  <HomeCategories
                    items={CATEGORIES}
                    activeCategoryIndex={selectedCategoryIndex}
                    onSelectCategory={handleCategorySelect}
                  />
                  <HomeShopCards
                    shops={SHOPS}
                    onShopSelect={selectInlineShop}
                    onShopDetail={goToShop}
                    onViewAllShops={goAllShops}
                    selectedShopName={inlineShop?.name}
                    activeCategoryLabel={CATEGORIES[selectedCategoryIndex]?.label}
                    onResetCategory={() => setSelectedCategoryIndex(0)}
                  />
                  <Deals
                    cartItems={cartItems}
                    onAdd={addToCart}
                    onRemove={removeFromCart}
                    countdown={countdown}
                    shopName={inlineShop?.name}
                    categoryLabel={CATEGORIES[selectedCategoryIndex]?.label}
                    onResetCategory={() => setSelectedCategoryIndex(0)}
                  />
                </>
              )}
              {view === "all-shops" && (
                <AllShopsPage
                  shops={SHOPS}
                  onSelectShop={goToShop}
                  onBack={goHome}
                />
              )}
              {view === "shop" && activeShop && (
                <ShopPage
                  shop={activeShop}
                  cartItems={cartItems}
                  onAdd={addToCart}
                  onRemove={removeFromCart}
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
                      goLogin("checkout");
                      return;
                    }
                    navigateTo("checkout");
                  }}
                  onContinueShopping={() => navigateTo("home")}
                  onBack={() => {
                    if (activeShop) setView("shop");
                    else goHome();
                  }}
                />
              )}

              {view === "checkout" && (
                <CheckoutPage
                  cartItems={cartItems}
                  user={user}
                  initialAddress={selectedDeliveryAddress}
                  selectedPaymentMethod={selectedPaymentMethod}
                  onSelectPaymentMethod={setSelectedPaymentMethod}
                  onBackToCart={() => navigateTo("cart")}
                  onProceedToPayment={(addr, deliveryOpt) => {
                    if (!user) {
                      goLogin("payment");
                      return;
                    }
                    setSelectedDeliveryAddress(addr);
                    if (deliveryOpt) setSelectedDeliveryOption(deliveryOpt);
                    navigateTo("payment", { address: addr, deliveryOption: deliveryOpt });
                  }}
                  onOpenPaymentMethodPage={(addr, deliveryOpt) => {
                    if (!user) {
                      goLogin("payment");
                      return;
                    }
                    setSelectedDeliveryAddress(addr);
                    if (deliveryOpt) setSelectedDeliveryOption(deliveryOpt);
                    navigateTo("payment", { address: addr, deliveryOption: deliveryOpt });
                  }}
                  onPaymentSuccess={(order, orderId, orderNumber) => {
                    setCartItems([]);
                    try {
                      localStorage.removeItem("mohallamart.cart");
                    } catch { }
                    apiClearCart(user?.id || 1).catch(console.error);

                    setCompletedOrderId(orderId);
                    setCompletedOrderRecord(order);
                    navigateTo("order-confirmation", { orderId, order });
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
                  onBackToCheckout={() => navigateTo("cart")}
                  onPaymentSuccess={(order, orderId, orderNumber) => {
                    // Permanently clear cart in database & frontend
                    setCartItems([]);
                    try {
                      localStorage.removeItem("mohallamart.cart");
                    } catch { }
                    apiClearCart(user?.id || 1).catch(console.error);

                    setCompletedOrderId(orderId);
                    setCompletedOrderRecord(order);
                    navigateTo("order-confirmation", { orderId, order });
                  }}
                  onContinueShopping={() => {
                    setCartItems([]);
                    try {
                      localStorage.removeItem("mohallamart.cart");
                    } catch { }
                    apiClearCart(user?.id || 1).catch(console.error);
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
                  onViewOrderDetails={(id) => navigateTo("order-details", { orderId: id })}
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
                  onViewOrderDetails={(id) => navigateTo("order-details", { orderId: id })}
                />
              )}

              {view === "order-details" && (
                <OrderDetailsPage
                  orderId={detailOrderId || completedOrderId || 1}
                  onBack={() => {
                    if (completedOrderId) {
                      navigateTo("order-confirmation", { orderId: completedOrderId });
                    } else {
                      navigateTo("account", { section: "orders" });
                    }
                  }}
                  onTrackOrder={(id) => navigateTo("track-order", { orderId: id })}
                  onBackHome={() => navigateTo("home")}
                  onViewOrders={() => navigateTo("account", { section: "orders" })}
                />
              )}

              {view === "account" && (
                <AccountPages
                  section={accountSection}
                  user={user}
                  cartItems={cartItems}
                  onBack={goHome}
                  onSectionChange={setAccountSection}
                  onSignOut={handleSignOut}
                  onGoLogin={goLogin}
                  onAddToCart={addToCart}
                  deliveryAddress={deliveryAddress}
                  onSaveDeliveryAddress={(addr) => {
                    setDeliveryAddress(addr);
                    try {
                      localStorage.setItem("mohallamart.delivery_address", addr);
                    } catch { }
                  }}
                  onUpdateUser={handleUpdateUser}
                  onTrackOrder={(id) => navigateTo("track-order", { orderId: id })}
                />
              )}
            </>
          )}
        </div>

        {/* MOHALLAMART FULL RESPONSIVE PROFESSIONAL FOOTER (ONLY on Index / Home Page) */}
        {view === "home" && (
          <Footer
            currentView={view}
            user={user}
            cartCount={totalItems}
            deliveryAddress={deliveryAddress}
            onNavigate={navigateTo}
            onAccountPage={goAccountPage}
            onSignIn={goLogin}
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
        )}
      </main>

      {view !== "cart" &&
        view !== "checkout" &&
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
              if (!user) goLogin();
              else navigateTo("checkout");
            }}
            onAdd={addToCart}
            onRemove={removeFromCart}
            onUpdateQty={updateCartQty}
            isMobile={isMobile}
          />
        )}

      {/* ─── FLY-TO-CART ANIMATION OVERLAY ─── */}
      <FlyToCartOverlay />

      {/* ─── BOTTOM NAVIGATION BAR (Home, Shops, Orders, Wishlist, Profile) ─── */}
      <BottomNavBar
        currentView={view}
        accountSection={accountSection}
        onNavigateHome={() => {
          setView("home");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onNavigateShops={() => {
          setView("all-shops");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onNavigateOrders={() => {
          setView("account");
          setAccountSection("orders");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onNavigateWishlist={() => {
          setView("account");
          setAccountSection("favourites");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onNavigateProfile={() => {
          setView("account");
          setAccountSection("menu");
          window.scrollTo({ top: 0, behavior: "smooth" });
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
          } catch { }
          setShowLocationModal(false);
        }}
        onUseCurrentLocation={() => requestLocation(true)}
        isLocating={isLocating}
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
        onNavigateToSellerRegistration={() => goAccountPage("seller")}
      />
    </div>
  );
}
