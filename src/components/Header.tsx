import { useRef, useEffect, useState } from "react";
import logoImg from "@/imports/mohallashop.jpg";
import type { AccountSection, User, View } from "@/types";
import HeaderLocation from "@/components/HeaderLocation";
import HeaderSearchBar from "@/components/HeaderSearchBar";
import HeaderActions from "@/components/HeaderActions";
import BackButton from "@/components/BackButton";
import CategoryNavigation from "@/components/CategoryNavigation";
import VoiceSearchModal from "@/components/VoiceSearchModal";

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
  isNavVisible?: boolean;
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
  isNavVisible = true,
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

  const [showVoiceModal, setShowVoiceModal] = useState(false);

  const handleVoiceSubmit = (query: string) => {
    onSearchChange?.(query);
    handleSearchActivate(query);
  };

  const isMobileEffective =
    isMobile || (typeof window !== "undefined" && window.innerWidth < 768);

  return (
    <header
      className={`app-header overflow-hidden will-change-transform ${
        isMobileEffective && isNavVisible === false ? "-translate-y-full" : "translate-y-0"
      } ${className || ""}`}
      style={{
        ...style,
        transition: "transform 0.42s cubic-bezier(0.33, 1, 0.68, 1)",
      }}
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

      {/* ── CONSISTENT, STABLE HEADER: Top Row (Logo, Location, Actions) + Mobile Row 2 Search ── */}
      <div className="header-top-row relative z-10">
            {/* LEFT: Desktop Logo + Delivery Info | Mobile: Delivery Info Only (No Duplicate Logo) */}
            <div className="header-left-col flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {view === "cart" || view === "payment" ? (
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
              ) : view === "home" ? (
                /* ── HOME VIEW: Hamburger Menu + Logo + Location ── */
                <>
                  {/* Tablet & Desktop 3-Line Hamburger Menu Toggle */}
                  <button
                    type="button"
                    onClick={onMenuOpen}
                    className="hidden md:flex w-8 h-8 rounded-xl items-center justify-center text-[#6C2BD9] hover:text-[#5B21F5] hover:bg-white/60 active:scale-95 transition-all flex-shrink-0 cursor-pointer mr-0.5"
                    title="Toggle Menu"
                    aria-label="Toggle Menu"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="w-5 h-5">
                      <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
                    </svg>
                  </button>

                  {/* Brand Logo: ONLY ON HOME PAGE */}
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

                  {/* Delivery Location */}
                  <HeaderLocation
                    isLocating={isLocating}
                    deliveryTime={deliveryTime}
                    deliveryAddress={deliveryAddress}
                    onRequestLocation={onRequestLocation}
                    showIconOnDesktop={false}
                  />
                </>
              ) : (
                /* ── ALL INTERNAL VIEWS (Shop Profile, Search, Orders, Account, etc.): Back Button + Location (NO LOGO) ── */
                <>
                  {/* Exactly one functional Back Button on the header */}
                  {onBack && (
                    <BackButton onClick={onBack} className="mr-0.5" />
                  )}

                  {/* Delivery Location without large brand logo */}
                  <HeaderLocation
                    isLocating={isLocating}
                    deliveryTime={deliveryTime}
                    deliveryAddress={deliveryAddress}
                    onRequestLocation={onRequestLocation}
                    showIconOnDesktop={false}
                  />
                </>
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
                  onOpenVoiceSearch={() => setShowVoiceModal(true)}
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
                onOpenVoiceSearch={() => setShowVoiceModal(true)}
              />
            </div>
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

      {/* BLINKIT-STYLE VOICE ORDERING BOTTOM SHEET DRAWER */}
      <VoiceSearchModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        onQuerySubmit={handleVoiceSubmit}
      />
    </header>
  );
}
