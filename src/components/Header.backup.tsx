import { useRef, useEffect } from "react";
import logoImg from "@/imports/mohallashop.jpg";
import type { AccountSection, User, View } from "@/types";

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
  onSignOut,
  isMobile,
  onMenuOpen,
  onRequestLocation,
  locationStatus,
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

  const renderSearchBar = () => (
    <div
      onClick={() => handleSearchActivate()}
      className="relative flex items-center cursor-pointer w-full"
    >
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7C6FA0] pointer-events-none flex items-center justify-center">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4 text-[#7C6FA0]"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </div>
      <input
        ref={searchInputRef}
        type="text"
        value={searchQuery}
        onChange={(e) => {
          onSearchChange?.(e.target.value);
          handleSearchActivate(e.target.value);
        }}
        onFocus={() => handleSearchActivate()}
        className="w-full pl-10 pr-12 sm:pr-14 py-2 sm:py-2.5 bg-[#F0EEFF] rounded-xl text-xs sm:text-sm text-[#1A1A2E] placeholder:text-[#7C6FA0] focus:outline-none focus:ring-2 focus:ring-[#5B21F5]/30 border border-transparent focus:border-[#5B21F5]/30 cursor-pointer transition-all"
        placeholder="Search for anything (milk, apple, medicine...)"
      />
      <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {searchQuery && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSearchChange?.("");
            }}
            className="w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold text-[#7C6FA0] hover:bg-white/80 hover:text-[#1A1A2E] transition-colors"
            title="Clear search"
          >
            ✕
          </button>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSearchActivate();
          }}
          className="bg-[#5B21F5] hover:bg-[#4A17D4] text-white w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-lg flex items-center justify-center transition-all shadow-xs active:scale-95 cursor-pointer flex-shrink-0"
          title="Search"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 text-white"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
      </div>
    </div>
  );

  return (
    <header
      className="fixed top-0 right-0 z-40 bg-white border-b border-[#E4E0F5] transition-all duration-300"
      style={{ left: 0 }}
    >
      {/* TOP ROW: Logo & Location on Left, Search Bar in Middle on Desktop, Cart & Login on Right */}
      <div className="h-14 sm:h-16 flex items-center justify-between px-2.5 sm:px-4 gap-2 sm:gap-4">
        {/* LEFT: Logo + Delivery Location Pill (Right beside Logo) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 sm:flex-initial">
          {view === "home" ? (
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <img
                src={logoImg}
                alt="MohallaMart"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover flex-shrink-0"
                style={LOGO_STYLE}
              />
              <span className="font-display font-bold text-xs sm:text-base text-[#1A1A2E] whitespace-nowrap hidden lg:inline">
                MohallaMart
              </span>
            </div>
          ) : (
            <button
              onClick={onBack}
              className="flex items-center gap-1 text-xs sm:text-sm font-bold text-[#5B21F5] hover:text-[#4A17D4] bg-[#F0EEFF] px-2.5 py-1.5 rounded-xl transition-colors flex-shrink-0 cursor-pointer"
            >
              ← Back
            </button>
          )}

          {/* LOCATION PILL DIRECTLY NEXT TO LOGO (NO BORDER, CLEAN AS IMAGE 1) */}
          <button
            type="button"
            onClick={onRequestLocation}
            className="flex flex-col items-start text-left min-w-0 max-w-[170px] min-[360px]:max-w-[195px] sm:max-w-[240px] lg:max-w-[270px] px-1 sm:px-1.5 py-0.5 rounded-lg hover:bg-[#F5F4FF] transition-all cursor-pointer group flex-shrink-0"
            title="Click to select delivery location"
          >
            <div className="font-black text-[12px] sm:text-[13px] text-[#1A1A2E] leading-tight flex items-center gap-1 whitespace-nowrap">
              {isLocating ? (
                <span className="text-[#5B21F5] flex items-center gap-1 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5B21F5] inline-block animate-ping" />
                  Locating GPS...
                </span>
              ) : (
                <span>Delivery in {deliveryTime}</span>
              )}
            </div>
            <div className="flex items-center gap-0.5 text-[10px] sm:text-[11px] text-[#1A1A2E] font-medium leading-tight mt-0.5 w-full">
              <span className="truncate">
                {isLocating ? "Detecting live location..." : deliveryAddress}
              </span>
              <span className="text-[#1A1A2E] text-[10px] font-bold flex-shrink-0 group-hover:translate-y-0.5 transition-transform ml-0.5">
                ▾
              </span>
            </div>
          </button>
        </div>

        {/* DESKTOP SEARCH BAR: In middle on screens sm and above (hidden on account/profile page) */}
        {view !== "account" ? (
          <div className="hidden sm:flex flex-1 relative min-w-0 max-w-xl mx-2">
            {renderSearchBar()}
          </div>
        ) : (
          <div className="hidden sm:flex flex-1" />
        )}

        {/* RIGHT: Cart icon + Login / Profile */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <button
            onClick={onCartClick}
            className="relative p-2 rounded-xl hover:bg-[#F0EEFF] transition-colors text-[#7C6FA0]"
            aria-label="View Shopping Cart"
          >
            🛒
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-[#5B21F5] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => onAccountPage("menu")}
              className={`flex items-center gap-1.5 sm:gap-2 rounded-xl px-2 py-1.5 transition-all cursor-pointer ${
                view === "account"
                  ? "bg-[#5B21F5] text-white shadow-xs"
                  : "hover:bg-[#F0EEFF] text-[#1A1A2E]"
              }`}
              title="Customer Profile & Account"
            >
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  view === "account"
                    ? "bg-white text-[#5B21F5]"
                    : "bg-gradient-to-br from-[#5B21F5] to-[#7C3AED] text-white shadow-xs"
                }`}
              >
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span
                className={`hidden md:block text-xs font-semibold ${
                  view === "account" ? "text-white" : "text-[#1A1A2E]"
                }`}
              >
                Hi, {user.name.split(" ")[0]}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] text-white text-xs sm:text-sm font-bold px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
            >
              Login
            </button>
          )}
        </div>
      </div>

      {/* MOBILE ROW 2: Search Bar Full Width underneath Logo and Cart/Login (hidden on account/profile page) */}
      {view !== "account" && (
        <div className="sm:hidden px-3 pb-1.5 pt-0">
          {renderSearchBar()}
        </div>
      )}
    </header>
  );
}
