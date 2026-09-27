import { useState } from "react";

type Category = { emoji: string; label: string };

type SidebarProps = {
  expanded: boolean;
  onToggle: () => void;
  isMobile: boolean;
  onNavigate: (label: string) => void;
  activeItem?: string;
};

const SIDEBAR_COLLAPSED = 52;
const SIDEBAR_EXPANDED = 220;

type NavItem = {
  icon: string;
  label: string;
  active?: boolean;
  badge?: string;
};

const NAV_ITEMS: NavItem[] = [
  { icon: "home", label: "Home" },
  { icon: "search", label: "Search" },
  { icon: "shop", label: "Shops" },
  { icon: "orders", label: "Orders" },
  { icon: "profile", label: "Profile" },
  { icon: "heart", label: "Favourites" },
  { icon: "wallet", label: "Wallet" },
  { icon: "seller", label: "Become a Seller" },
  { icon: "support", label: "Support" },
];

function Icon({ name }: { name: string }) {
  const icons: Record<string, string> = {
    home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
    search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
    shop: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z",
    grid: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
    orders:
      "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
    profile:
      "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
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
      "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 018 0z",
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
        .map((path, index) => (
          <path key={index} d={`M${path}`} />
        ))}
    </svg>
  );
}

export default function Sidebar({
  expanded,
  onToggle,
  isMobile,
  onNavigate,
  activeItem,
}: SidebarProps) {
  return (
    <>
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
        <nav className="flex-1 py-2 overflow-y-auto overflow-x-hidden flex flex-col">
          {NAV_ITEMS.map((item) => {
            const isActive = activeItem ? item.label === activeItem : item.label === "Home";
            return (
              <button
                key={item.label}
                onClick={() => onNavigate(item.label)}
                title={!expanded ? item.label : undefined}
                className={`w-full flex items-center transition-all duration-200 relative group ${
                  isActive ? "text-[#5B21F5]" : "text-[#7C6FA0] hover:text-[#5B21F5]"
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-7 bg-[#5B21F5] rounded-r-full" />
                )}
                <span
                  style={{
                    width: SIDEBAR_COLLAPSED,
                    minWidth: SIDEBAR_COLLAPSED,
                  }}
                  className={`flex items-center justify-center py-3 transition-colors ${
                    isActive ? "bg-[#EDE9FE]" : "hover:bg-[#F0EEFF]"
                  }`}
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
            );
          })}
        </nav>
      </aside>
    </>
  );
}
