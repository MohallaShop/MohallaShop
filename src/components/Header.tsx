import { useRef, useEffect } from "react";
import logoImg from "@/imports/mohallashop.jpg";
import type { AccountSection, User, View } from "@/types";
import HeaderLocation from "@/components/HeaderLocation";
import HeaderSearchBar from "@/components/HeaderSearchBar";
import HeaderActions from "@/components/HeaderActions";

const LOGO_STYLE: React.CSSProperties = {
  filter: "hue-rotate(148deg) saturate(1.2)",
};

type HeaderProps = {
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
  isLocating?: boolean;
  onAccountPage: (section: AccountSection) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onOpenSearch?: (initialQuery?: string) => void;
  deliveryAddress?: string;
  deliveryTime?: string;
};

export default function Header({
  onBack,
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
}: HeaderProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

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

  return (
    <header className="app-header">
      {/* TOP ROW: Logo & Location on Left, Search Bar in Middle on Desktop, Cart & Login on Right */}
      <div className="header-top-row">
        {/* LEFT: Logo + Delivery Location Pill */}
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
          ) : (
            <button
              onClick={onBack}
              className="header-back-btn"
            >
              ← Back
            </button>
          )}

          {/* LOCATION PILL DIRECTLY NEXT TO LOGO */}
          <HeaderLocation
            isLocating={isLocating}
            deliveryTime={deliveryTime}
            deliveryAddress={deliveryAddress}
            onRequestLocation={onRequestLocation}
          />
        </div>

        {/* DESKTOP SEARCH BAR: In middle on screens sm and above (hidden on account page) */}
        {view !== "account" ? (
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

        {/* RIGHT: Cart icon + Login / Profile */}
        <HeaderActions
          cartCount={cartCount}
          onCartClick={onCartClick}
          user={user}
          view={view}
          onAccountPage={onAccountPage}
          onSignIn={onSignIn}
        />
      </div>

      {/* MOBILE ROW 2: Search Bar Full Width underneath Logo and Cart/Login */}
      {view !== "account" && (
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
