import React from "react";
import type { View, AccountSection } from "@/types";

interface BottomNavBarProps {
  currentView: View;
  accountSection?: AccountSection;
  onNavigateHome: () => void;
  onNavigateSearch: () => void;
  onNavigateShops: () => void;
  onNavigateOrders: () => void;
  onNavigateProfile: () => void;
  onNavigateWishlist?: () => void;
  forceVisible?: boolean;
  isNavVisible?: boolean;
}

const HIDDEN_VIEWS: View[] = [
  "cart",
  "payment",
  "order-confirmation",
  "track-order",
  "order-details",
  "login",
  "register",
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentView,
  accountSection,
  onNavigateHome,
  onNavigateSearch,
  onNavigateShops,
  onNavigateOrders,
  onNavigateProfile,
  forceVisible,
  isNavVisible = true,
}) => {
  // Do not render bottom nav on cart, checkout, payment, or order tracking screens, or if forced false
  if (HIDDEN_VIEWS.includes(currentView) || forceVisible === false) {
    return null;
  }

  const isHomeActive = currentView === "home";
  const isSearchActive = currentView === "search";
  const isShopsActive = currentView === "all-shops" || currentView === "shop";
  const isOrdersActive = currentView === "account" && accountSection === "orders";
  const isProfileActive =
    currentView === "account" &&
    accountSection !== "orders" &&
    accountSection !== "favourites";

  const navItems = [
    {
      id: "home",
      label: "Home",
      tooltip: "MohallaShop Homepage",
      active: isHomeActive,
      onClick: onNavigateHome,
      icon: (active: boolean) => (
        <svg
          className="w-[21px] h-[21px] transition-transform duration-200"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? "1.8" : "1.85"}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15a1 1 0 0 1-1-1v-5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v5a1 1 0 0 1-1 1H4.5A1.5 1.5 0 0 1 3 20v-9.5z" />
        </svg>
      ),
    },
    {
      id: "search",
      label: "Search",
      tooltip: "Search Products & Shops",
      active: isSearchActive,
      onClick: onNavigateSearch,
      icon: (active: boolean) => (
        <svg
          className="w-[21px] h-[21px] transition-transform duration-200"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? "2.5" : "2"}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      ),
    },
    {
      id: "shops",
      label: "Shops",
      tooltip: "Nearby & Open Shops",
      active: isShopsActive,
      onClick: onNavigateShops,
      icon: (active: boolean) => (
        <svg
          className="w-[21px] h-[21px] transition-transform duration-200"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? "2.2" : "1.85"}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 9l1.5-6h15L21 9v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z" />
          <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M9 22v-8h6v8" />
        </svg>
      ),
    },
    {
      id: "orders",
      label: "Orders",
      tooltip: "Current & Past Orders",
      active: isOrdersActive,
      onClick: onNavigateOrders,
      icon: (active: boolean) => (
        <svg
          className="w-[21px] h-[21px] transition-transform duration-200"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={active ? "2.2" : "1.85"}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      ),
    },
    {
      id: "profile",
      label: "Profile",
      tooltip: "Account, Addresses & Settings",
      active: isProfileActive,
      onClick: onNavigateProfile,
      icon: (active: boolean) => (
        <svg
          className="w-[21px] h-[21px] transition-transform duration-200"
          viewBox="0 0 24 24"
          fill={active ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={active ? "1.8" : "1.85"}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
  ];

  const isHidden = isNavVisible === false;

  return (
    <nav
      aria-label="Bottom Navigation"
      className={`sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8DFFF] shadow-[0_-4px_24px_rgba(108,43,217,0.06)] will-change-transform ${
        isHidden ? "translate-y-full opacity-0 pointer-events-none" : "translate-y-0 opacity-100"
      }`}
      style={{
        paddingBottom: "max(0.35rem, env(safe-area-inset-bottom))",
        transform: isHidden ? "translateY(100%)" : "translateY(0)",
        opacity: isHidden ? 0 : 1,
        transition: "transform 0.38s cubic-bezier(0.16, 1, 0.3, 1), translate 0.38s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease",
      }}
    >
      <div className="max-w-md md:max-w-xl mx-auto px-2 pt-1 pb-0.5 flex items-center justify-between">
        {navItems.map((item) => {
          const activeTextColor = "text-[#6C2BD9]";
          const activePillBg = "bg-[#E9DFFF] text-[#6C2BD9]";

          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              title={item.tooltip}
              className="group flex-1 flex flex-col items-center justify-center py-1 px-1 transition-all cursor-pointer relative select-none active:scale-95"
            >
              {/* Icon with modern active pill container */}
              <div
                className={`relative flex items-center justify-center px-3.5 py-1 rounded-full transition-all duration-200 ${
                  item.active ? activePillBg : "text-[#6B6580] group-hover:text-[#171329] group-hover:bg-[#E9DFFF]/40"
                }`}
              >
                {item.icon(item.active)}
              </div>

              {/* Label */}
              <span
                className={`text-[10.5px] sm:text-[11px] mt-0.5 tracking-tight transition-colors duration-150 leading-tight ${
                  item.active ? `${activeTextColor} font-bold` : "text-[#6B6580] font-medium group-hover:text-[#171329]"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
