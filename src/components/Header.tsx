import { useRef, useEffect } from "react";
import logoImg from "@/imports/mohallashop.jpg";
import type { AccountSection, User, View } from "@/types";
import HeaderLocation from "@/components/HeaderLocation";
import HeaderSearchBar from "@/components/HeaderSearchBar";
import HeaderActions from "@/components/HeaderActions";
import useScrollDirection from "@/hooks/useScrollDirection";

const LOGO_STYLE: React.CSSProperties = {
  filter: "hue-rotate(148deg) saturate(1.2)",
};

type HeaderProps = {
  onBack?: () => void;
  onHomeClick?: () => void;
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
  isLocating?: boolean;
  onAccountPage: (section: AccountSection) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onOpenSearch?: (initialQuery?: string) => void;
  deliveryAddress?: string;
  deliveryTime?: string;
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
  onSignIn,
  onRequestLocation,
  isLocating = false,
  onAccountPage,
  searchQuery = "",
  onSearchChange,
  onOpenSearch,
  deliveryAddress = "GX5W+8VQ, Mahavirpura, Morena, Madhya Pradesh 4760...",
  deliveryTime = "8 minutes",
  addressTag = "Home",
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

  const isNavVisible = useScrollDirection(20, 6);
  const isSearchActive =
    Boolean(searchInputRef.current && document.activeElement === searchInputRef.current);
  const isHeaderVisible = isNavVisible || isSearchActive;

  return (
    <header
      className={`app-header relative overflow-hidden ${
        !isHeaderVisible ? "header-hidden" : ""
      } ${className || ""}`}
      style={style}
    >
      {/* Decorative Wavy Background with White Flowing Line from Top-Left (matching reference design) */}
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
              <stop offset="65%" stopColor="#F5EFFF" />
              <stop offset="100%" stopColor="#F7F5FF" />
            </linearGradient>
            <linearGradient id="headerPurpleWave" x1="0" y1="0" x2="260" y2="95" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D4C0FF" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#E0D0FF" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#EFE6FF" stopOpacity="0.2" />
            </linearGradient>
            <filter id="whiteLineGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#6C2BD9" floodOpacity="0.16" />
            </filter>
          </defs>
          {/* Base soft lavender fill */}
          <rect width="400" height="135" fill="url(#headerBaseGrad)" />
          {/* Top-left organic soft purple wave shape */}
          <path d="M0,0 L255,0 C210,42 130,88 0,98 Z" fill="url(#headerPurpleWave)" />
          {/* Prominent flowing curved white line cutting through the purple */}
          <path
            d="M0,98 C130,88 210,42 255,0"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            filter="url(#whiteLineGlow)"
          />
          {/* Secondary soft white contour line */}
          <path
            d="M0,114 C150,102 245,48 290,0"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* TOP ROW: Logo & Location on Left, Search Bar in Middle on Desktop, Cart & Login on Right */}
      <div className="header-top-row relative z-10">
        {/* LEFT: Logo/Back + Delivery Location Pill OR Cart/Payment Header */}
        <div className="header-left-col">
          {view === "home" ? (
            <div className="header-brand-wrap">
              <img
                src={logoImg}
                alt="MohallaMart"
                className="header-logo-img"
                style={LOGO_STYLE}
              />
              <span className="header-brand-name">
                MohallaMart
              </span>
            </div>
          ) : view === "cart" || view === "payment" ? (
            /* CART & PAYMENT COMPACT HOME + LOCATION HEADER WITH BACK ON LEFT */
            <div className="header-cart-nav-location flex items-center gap-1 sm:gap-1.5">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-[#F4F1FF] hover:bg-[#EDE9FE] active:scale-95 text-[#5B21F5] flex items-center justify-center font-bold transition-all cursor-pointer border border-[#E4E0F5] flex-shrink-0"
                  title="Go back"
                  aria-label="Go back"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                  >
                    <path
                      d="M15 19l-7-7 7-7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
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
            <button
              onClick={onBack}
              className="header-back-btn"
              title="Return to previous page"
            >
              ← Back
            </button>
          )}

          {/* Top navbar left: Location pill on browsing views, clean Back button on other views */}
          {view === "cart" || view === "payment" ? null : (
            /* LOCATION PILL: Rendered on Home, Shop, Categories, Search, etc. */
            <HeaderLocation
              isLocating={isLocating}
              deliveryTime={deliveryTime}
              deliveryAddress={deliveryAddress}
              onRequestLocation={onRequestLocation}
            />
          )}
        </div>

        {/* DESKTOP SEARCH BAR: Hidden on account, cart, and checkout flows */}
        {view !== "account" && view !== "cart" && view !== "payment" ? (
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
    </header>
  );
}
