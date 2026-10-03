import { useRef, useEffect, useState } from "react";
import logoImg from "@/imports/mohallashop.jpg";
import type { AccountSection, User, View } from "@/types";
import HeaderLocation from "@/components/HeaderLocation";
import HeaderSearchBar from "@/components/HeaderSearchBar";
import HeaderActions from "@/components/HeaderActions";
import BackButton from "@/components/BackButton";
import CategoryNavigation from "@/components/CategoryNavigation";
import useScrollDirection from "@/hooks/useScrollDirection";

const LOGO_STYLE: React.CSSProperties = {};

type HeaderProps = {
  onBack?: () => void;
  onHomeClick?: () => void;
  onCartClick: () => void;
  view: View;
  cartCount: number;
  user: User | null;
  authInitializing?: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  isMobile: boolean;
  onMenuOpen: () => void;
  onRequestLocation: () => void;
  locationStatus: "idle" | "granted" | "denied";
  isLocating?: boolean;
  onAccountPage: (section: AccountSection) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onOpenSearch?: (initialQuery?: string) => void;
  deliveryAddress?: string;
  deliveryTime?: string;
  selectedCategory?: string;
  onSelectCategory?: (categoryId: string) => void;
  onOpenMoreCategories?: () => void;
  effectiveSidebarWidth?: number;
  style?: React.CSSProperties;
  className?: string;
};

export default function Header({
  onBack,
  onHomeClick,
  onCartClick,
  view,
  cartCount,
  user,
  authInitializing = false,
  onSignIn,
  onSignOut,
  isMobile = false,
  onMenuOpen,
  onRequestLocation,
  locationStatus = "idle",
  isLocating = false,
  onAccountPage,
  searchQuery = "",
  onSearchChange,
  onOpenSearch,
  deliveryAddress = "GX5W+8VQ, Mahavirpura, Morena, Madhya Pradesh 4760...",
  deliveryTime = "8 minutes",
  addressTag = "Home",
  selectedCategory = "all",
  onSelectCategory,
  onOpenMoreCategories,
  effectiveSidebarWidth = 0,
  style,
  className,
}: HeaderProps & { addressTag?: string }) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  const getAddressTagMeta = (rawTag?: string) => {
    const t = (rawTag || "Home").trim();
    const lower = t.toLowerCase();
    if (lower.includes("work") || lower.includes("office")) {
      return { label: t || "Work", emoji: "🏢" };
    }
    if (lower.includes("hotel")) {
      return { label: t || "Hotel", emoji: "🏨" };
    }
    if (lower.includes("other")) {
      return { label: t || "Other", emoji: "👥" };
    }
    if (lower.includes("home")) {
      return { label: "Home", emoji: "🏠" };
    }
    return { label: t, emoji: "📍" };
  };

  const addressTagMeta = getAddressTagMeta(addressTag);

  useEffect(() => {
    if (view === "search") {
      searchInputRef.current?.focus();
    }
  }, [view]);

  const handleSearchActivate = (queryValue = searchQuery) => {
    if (view !== "search" && onOpenSearch) {
      onOpenSearch(queryValue);
    }
  };

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = (window.scrollY || document.documentElement.scrollTop) > 25;
      setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isMobileEffective =
    isMobile || (typeof window !== "undefined" && window.innerWidth < 768);

  const isScrollVisible = useScrollDirection(15, 6);

  return (
    <header
      className={`app-header relative overflow-hidden ${
        isMobileEffective && !isScrollVisible ? "header-hidden" : ""
      } ${isScrolled ? "is-scrolled" : ""} ${className || ""}`}
      style={style}
    >
      {/* Rich MohallaShop Brand Purple Gradient Background (#6C2BD9) */}
      <div className="header-wavy-bg-wrap" aria-hidden="true">
        <svg
          className="header-wavy-svg"
          preserveAspectRatio="none"
          viewBox="0 0 400 135"
          fill="none"
        >
          <defs>
            <linearGradient id="headerBaseGrad" x1="0" y1="0" x2="0" y2="135" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EDE5FF" />
              <stop offset="50%" stopColor="#F2EAFF" />
              <stop offset="100%" stopColor="#EDE5FF" />
            </linearGradient>
            <linearGradient id="headerPurpleWave" x1="0" y1="0" x2="260" y2="95" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D4C0FF" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#DFD0FF" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#EFE6FF" stopOpacity="0.2" />
            </linearGradient>
            <filter id="whiteLineGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#6C2BD9" floodOpacity="0.16" />
            </filter>
          </defs>
          {/* Base fill covering entire height down to categories */}
          <rect width="100%" height="100%" fill="url(#headerBaseGrad)" />
          {/* Top-left organic soft purple wave shape */}
          <path d="M0,0 L255,0 C210,42 130,88 0,98 Z" fill="url(#headerPurpleWave)" />
          {/* Flowing curved white line cutting through the purple */}
          <path
            d="M0,98 C130,88 210,42 255,0"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            filter="url(#whiteLineGlow)"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* ── MOBILE SCROLLED COMPACT STICKY BAR: Logo + Location + Search + Cart (Visible on scroll down) ── */}
      {isMobileEffective && isScrolled && view !== "cart" && view !== "payment" ? (
        <div className="mobile-scrolled-header flex items-center justify-between gap-1.5 px-2.5 py-1.5 w-full relative z-10 animate-fade-in">
          {/* 1. Logo or Back button */}
          {onBack && view !== "home" ? (
            <BackButton onClick={onBack} className="w-8 h-8 flex-shrink-0" />
          ) : (
            <button
              type="button"
              onClick={onHomeClick || onBack}
              className="flex items-center flex-shrink-0 cursor-pointer active:scale-95 transition-transform"
              title="MohallaShop Home"
            >
              <img
                src={logoImg}
                alt="MohallaShop"
                className="w-7 h-7 rounded-lg object-contain shadow-2xs"
                style={LOGO_STYLE}
              />
            </button>
          )}

          {/* 2. Compact Location Pill */}
          <button
            type="button"
            onClick={onRequestLocation}
            className="flex items-center gap-1 bg-white/90 hover:bg-white border border-[#E4E0F5] px-1.5 py-1 rounded-xl shadow-2xs transition-all cursor-pointer flex-shrink-0 max-w-[112px] text-left active:scale-95"
            title="Change delivery location"
          >
            <span className="text-[11px] leading-none">📍</span>
            <div className="min-w-0 flex flex-col justify-center leading-none">
              <span className="text-[10px] font-black text-[#0F172A] leading-tight">
                {deliveryTime || "8 min"}
              </span>
              <span className="text-[8.5px] font-semibold text-[#475569] truncate max-w-[55px] leading-tight">
                {deliveryAddress ? deliveryAddress.split(",")[0] : "Location"}
              </span>
            </div>
            <span className="text-[9px] text-[#475569] font-bold leading-none">▾</span>
          </button>

          {/* 3. Compact Search Bar in middle */}
          <div
            onClick={() => handleSearchActivate()}
            className="flex-1 min-w-0 relative flex items-center cursor-pointer"
          >
            <div className="w-full h-8 bg-white border border-[#E2E8F0] hover:border-[#6C2BD9]/50 rounded-xl flex items-center px-2 gap-1.5 shadow-2xs transition-all">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6C2BD9"
                strokeWidth={2.2}
                className="w-3.5 h-3.5 flex-shrink-0"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span className="text-[11px] text-[#7B7395] font-medium truncate select-none">
                {searchQuery || "Search anything..."}
              </span>
            </div>
          </div>

          {/* 4. Cart basket on the right */}
          <button
            type="button"
            onClick={onCartClick}
            className="relative p-1 rounded-xl transition-all cursor-pointer flex-shrink-0 active:scale-95 hover:bg-purple-100/50"
            title="Shopping Cart"
            aria-label="View Shopping Cart"
          >
            <img
              src="/cart-basket.png"
              alt="Cart"
              className="w-6 h-6 object-contain"
              loading="eager"
            />
            {cartCount > 0 && (
              <span className="header-cart-badge">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      ) : (
        /* ── EXPANDED / DESKTOP HEADER (Top Row + Desktop Search / Mobile Row 2 Search) ── */
        <>
          <div className="header-top-row relative z-10">
            {/* LEFT: Desktop Logo + Delivery Info | Mobile: Delivery Info Only (No Duplicate Logo) */}
            <div className="header-left-col flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {view === "home" ? (
                <>
                  {/* Brand Logo: Mobile shows square logo; Desktop shows logo + name */}
                  <div
                    className="header-brand-wrap flex items-center gap-2 cursor-pointer"
                    onClick={onHomeClick}
                    title="MohallaShop Home"
                  >
                    <img
                      src={logoImg}
                      alt="MohallaShop"
                      className="header-logo-img"
                      style={LOGO_STYLE}
                    />
                    <span className="header-brand-name">
                      MohallaShop
                    </span>
                  </div>

                  {/* Vertical divider on desktop between Logo and Location */}
                  <div className="h-6 w-px bg-purple-200/80 hidden md:block" />

                  {/* Delivery Location: Desktop shows clean text (no duplicate logo); Mobile shows single icon + text */}
                  <HeaderLocation
                    isLocating={isLocating}
                    deliveryTime={deliveryTime}
                    deliveryAddress={deliveryAddress}
                    onRequestLocation={onRequestLocation}
                    showIconOnDesktop={false}
                  />
                </>
              ) : view === "cart" || view === "payment" ? (
                /* CART & PAYMENT COMPACT HOME + LOCATION HEADER WITH BACK ON LEFT */
                <div className="header-cart-nav-location flex items-center gap-1 sm:gap-1.5">
                  {onBack && (
                    <BackButton onClick={onBack} />
                  )}

                  <button
                    type="button"
                    onClick={onHomeClick || onBack}
                    className="header-home-btn"
                    title={`Address: ${addressTagMeta.label}`}
                    aria-label={addressTagMeta.label}
                  >
                    <span className="header-home-icon">{addressTagMeta.emoji}</span>
                    <span className="header-home-text">{addressTagMeta.label}</span>
                  </button>

                  <span className="header-nav-divider" aria-hidden="true">|</span>

                  <button
                    type="button"
                    onClick={onRequestLocation}
                    className="header-nav-location-btn"
                    title="Change delivery location"
                    aria-label="Change delivery location"
                  >
                    <span className="header-nav-location-text">
                      {isLocating ? "Detecting live location..." : deliveryAddress}
                    </span>
                    <span className="header-nav-location-arrow">▾</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {onBack && (
                    <BackButton onClick={onBack} />
                  )}
                  <div
                    className="header-brand-wrap hidden md:flex items-center gap-2 cursor-pointer"
                    onClick={onHomeClick || onBack}
                    title="MohallaShop Home"
                  >
                    <img
                      src={logoImg}
                      alt="MohallaShop"
                      className="header-logo-img"
                      style={LOGO_STYLE}
                    />
                    <span className="header-brand-name">
                      MohallaShop
                    </span>
                  </div>
                  <div className="h-6 w-px bg-purple-200/80 hidden md:block" />
                  <HeaderLocation
                    isLocating={isLocating}
                    deliveryTime={deliveryTime}
                    deliveryAddress={deliveryAddress}
                    onRequestLocation={onRequestLocation}
                    showIconOnDesktop={false}
                  />
                </div>
              )}
            </div>

            {/* DESKTOP SEARCH BAR: Rendered on all views except cart and payment flows */}
            {view !== "cart" && view !== "payment" ? (
              <div className="header-search-desktop">
                <HeaderSearchBar
                  searchInputRef={searchInputRef}
                  searchQuery={searchQuery}
                  onSearchChange={onSearchChange}
                  onActivate={handleSearchActivate}
                />
              </div>
            ) : (
              <div className="header-search-desktop-empty" />
            )}

            {/* RIGHT: Cart icon (hidden on cart page) + Login / Profile */}
            <HeaderActions
              cartCount={cartCount}
              onCartClick={onCartClick}
              user={user}
              authInitializing={authInitializing}
              view={view}
              onAccountPage={onAccountPage}
              onSignIn={onSignIn}
            />
          </div>

          {/* MOBILE ROW 2: Search Bar Full Width (Hidden on account, cart, and payment flows) */}
          {view !== "account" && view !== "cart" && view !== "payment" && (
            <div className="header-search-mobile">
              <HeaderSearchBar
                searchInputRef={searchInputRef}
                searchQuery={searchQuery}
                onSearchChange={onSearchChange}
                onActivate={handleSearchActivate}
              />
            </div>
          )}
        </>
      )}

      {/* CATEGORY NAVIGATION: Responsive Category Strip (Source of Truth 1:1) */}
      {view === "home" && onSelectCategory && (
        <div
          className="header-category-nav-bar transition-[padding] duration-300"
          style={
            !isMobileEffective && effectiveSidebarWidth > 0
              ? { paddingLeft: `${effectiveSidebarWidth}px` }
              : undefined
          }
        >
          <CategoryNavigation
            selectedCategory={selectedCategory || "all"}
            onSelectCategory={onSelectCategory}
            onOpenMore={onOpenMoreCategories}
          />
        </div>
      )}
    </header>
  );
}
