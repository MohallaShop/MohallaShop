import React from "react";
import type { View, AccountSection } from "@/types";

interface BottomNavBarProps {
  currentView: View;
  accountSection?: AccountSection;
  onNavigateHome: () => void;
  onNavigateShops: () => void;
  onNavigateOrders: () => void;
  onNavigateWishlist: () => void;
  onNavigateProfile: () => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentView,
  accountSection,
  onNavigateHome,
  onNavigateShops,
  onNavigateOrders,
  onNavigateWishlist,
  onNavigateProfile,
}) => {
  // Do not render bottom nav on checkout or payment screens where action footer needs exclusive focus
  if (currentView === "checkout" || currentView === "payment") {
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
      tooltip: "Homepage & nearby shops",
      active: isHomeActive,
      onClick: onNavigateHome,
      icon: (active: boolean) => (
        <svg
          className={`w-5 h-5 transition-transform duration-200 ${active ? "scale-110" : "group-hover:scale-105"}`}
          viewBox="0 0 24 24"
          fill={active ? "#5B21F5" : "none"}
          stroke={active ? "#5B21F5" : "currentColor"}
          strokeWidth={active ? "2" : "1.9"}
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
      tooltip: "Nearby & open shops",
      active: isShopsActive,
      onClick: onNavigateShops,
      icon: (active: boolean) => (
        <svg
          className={`w-5 h-5 transition-transform duration-200 ${active ? "scale-110" : "group-hover:scale-105"}`}
          viewBox="0 0 24 24"
          fill={active ? "rgba(91, 33, 245, 0.15)" : "none"}
          stroke={active ? "#5B21F5" : "currentColor"}
          strokeWidth={active ? "2" : "1.9"}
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
      tooltip: "Track current & past orders",
      active: isOrdersActive,
      onClick: onNavigateOrders,
      icon: (active: boolean) => (
        <svg
          className={`w-5 h-5 transition-transform duration-200 ${active ? "scale-110" : "group-hover:scale-105"}`}
          viewBox="0 0 24 24"
          fill={active ? "rgba(91, 33, 245, 0.15)" : "none"}
          stroke={active ? "#5B21F5" : "currentColor"}
          strokeWidth={active ? "2" : "1.9"}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          <path d="M9 12h6" />
          <path d="M9 16h4" />
        </svg>
      ),
    },
    {
      id: "wishlist",
      label: "Wishlist",
      tooltip: "Saved & favorite products",
      active: isWishlistActive,
      onClick: onNavigateWishlist,
      icon: (active: boolean) => (
        <svg
          className={`w-5 h-5 transition-transform duration-200 ${active ? "scale-110" : "group-hover:scale-105"}`}
          viewBox="0 0 24 24"
          fill={active ? "#EF4444" : "none"}
          stroke={active ? "#EF4444" : "currentColor"}
          strokeWidth={active ? "2" : "1.9"}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19.5 12.572l-7.5 7.428l-7.5-7.428a5 5 0 1 1 7.5-6.566a5 5 0 1 1 7.5 6.572" />
        </svg>
      ),
    },
    {
      id: "profile",
      label: "Profile",
      tooltip: "Account, addresses & settings",
      active: isProfileActive,
      onClick: onNavigateProfile,
      icon: (active: boolean) => (
        <svg
          className={`w-5 h-5 transition-transform duration-200 ${active ? "scale-110" : "group-hover:scale-105"}`}
          viewBox="0 0 24 24"
          fill={active ? "#5B21F5" : "none"}
          stroke={active ? "#5B21F5" : "currentColor"}
          strokeWidth={active ? "2" : "1.9"}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
  ];

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-[#E4E0F5] shadow-[0_-4px_24px_rgba(0,0,0,0.06)]"
      style={{ paddingBottom: "max(0.4rem, env(safe-area-inset-bottom))" }}
    >
      <div className="max-w-md md:max-w-2xl mx-auto px-2 pt-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const activeColor = item.id === "wishlist" && item.active ? "text-rose-600" : "text-[#5B21F5]";
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              title={item.tooltip}
              className={`group flex-1 flex flex-col items-center justify-center py-1 px-1 transition-all cursor-pointer relative select-none active:scale-95 ${
                item.active ? activeColor : "text-[#7C6FA0] hover:text-[#1A1A2E]"
              }`}
            >
              <div className="relative flex items-center justify-center">
                {item.icon(item.active)}
                {item.active && (
                  <span
                    className={`absolute -bottom-1 w-1.5 h-1.5 rounded-full ${
                      item.id === "wishlist" ? "bg-rose-500" : "bg-[#5B21F5]"
                    }`}
                  />
                )}
              </div>
              <span
                className={`text-[10.5px] mt-1 transition-colors font-sans ${
                  item.active ? "font-black" : "font-semibold"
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
