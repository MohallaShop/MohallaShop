import React from "react";
import type { View, AccountSection } from "@/types";
import useScrollDirection from "@/hooks/useScrollDirection";

interface BottomNavBarProps {
  currentView: View;
  accountSection?: AccountSection;
  onNavigateHome: () => void;
  onNavigateShops: () => void;
  onNavigateOrders: () => void;
  onNavigateWishlist: () => void;
  onNavigateProfile: () => void;
  forceVisible?: boolean;
}

const HIDDEN_VIEWS: View[] = [
  "cart",
  "checkout",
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
  onNavigateShops,
  onNavigateOrders,
  onNavigateWishlist,
  onNavigateProfile,
  forceVisible,
}) => {
  const isScrollVisible = useScrollDirection(18);
  const isVisible = forceVisible ?? isScrollVisible;

  // Do not render bottom nav on cart, checkout, payment, or order tracking screens
  if (HIDDEN_VIEWS.includes(currentView)) {
    return null;
  }

  const isHomeActive = currentView === "home";
  const isShopsActive = currentView === "all-shops" || currentView === "shop";
  const isOrdersActive = currentView === "account" && accountSection === "orders";
  const isWishlistActive = currentView === "account" && accountSection === "favourites";
  const isProfileActive =
    currentView === "account" &&
    accountSection !== "orders" &&
    accountSection !== "favourites";

  const navItems = [
    {
      id: "home",
      label: "Home",
      tooltip: "MohallaMart Homepage",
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
      id: "wishlist",
      label: "Wishlist",
      tooltip: "Saved & Favorite Products",
      active: isWishlistActive,
      onClick: onNavigateWishlist,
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
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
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

  return (
    <nav
      aria-label="Bottom Navigation"
      className={`fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] transition-transform duration-300 ease-in-out ${
        isVisible ? "translate-y-0" : "translate-y-full pointer-events-none"
      }`}
      style={{ paddingBottom: "max(0.35rem, env(safe-area-inset-bottom))" }}
    >
      <div className="max-w-md md:max-w-xl mx-auto px-2 pt-1 pb-0.5 flex items-center justify-between">
        {navItems.map((item) => {
          const isWishlist = item.id === "wishlist";
          const activeTextColor = isWishlist ? "text-rose-600" : "text-[#5B21F5]";
          const activePillBg = isWishlist ? "bg-rose-50 text-rose-600" : "bg-[#EDE9FE] text-[#5B21F5]";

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
                  item.active ? activePillBg : "text-slate-500 group-hover:text-slate-900 group-hover:bg-slate-100/60"
                }`}
              >
                {item.icon(item.active)}
              </div>

              {/* Label */}
              <span
                className={`text-[10.5px] sm:text-[11px] mt-0.5 tracking-tight transition-colors duration-150 leading-tight ${
                  item.active ? `${activeTextColor} font-bold` : "text-slate-500 font-medium group-hover:text-slate-800"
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
