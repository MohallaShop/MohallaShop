import React, { memo } from "react";

type SidebarProps = {
  expanded: boolean;
  onToggle: () => void;
  isMobile: boolean;
  onNavigate: (label: string) => void;
  activeItem?: string;
  topOffset?: number;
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
  { icon: "grid", label: "Categories" },
  { icon: "orders", label: "Orders" },
  { icon: "profile", label: "Profile" },
  { icon: "heart", label: "Favourites" },
  { icon: "wallet", label: "Wallet" },
  { icon: "seller", label: "Become a Seller" },
  { icon: "support", label: "Support" },
];

function Icon({ name, className = "w-4 h-4" }: { name: string; className?: string }) {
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
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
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

function SidebarComponent({
  expanded,
  onToggle,
  isMobile,
  onNavigate,
  activeItem,
  topOffset = 60,
}: SidebarProps) {
  return (
    <>
      {/* Mobile Backdrop (Lightweight, zero-blur for instant 60fps response) */}
      {expanded && isMobile && (
        <div
          className="fixed inset-0 z-45 bg-black/40 transition-opacity duration-150"
          style={{ top: topOffset }}
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Rail / Drawer */}
      <aside
        style={{
          width: expanded ? (isMobile ? 260 : SIDEBAR_EXPANDED) : isMobile ? 0 : SIDEBAR_COLLAPSED,
          top: isMobile ? topOffset : 0,
          height: isMobile ? `calc(100vh - ${topOffset}px)` : "100vh",
          transform: isMobile
            ? expanded
              ? "translate3d(0, 0, 0)"
              : "translate3d(-105%, 0, 0)"
            : "translate3d(0, 0, 0)",
          willChange: "transform, width",
          transition: "transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), width 0.18s cubic-bezier(0.16, 1, 0.3, 1)",
          pointerEvents: isMobile && !expanded ? "none" : "auto",
        }}
        className={`fixed left-0 flex flex-col ${
          isMobile ? "z-50 shadow-2xl" : "z-45 shadow-xs"
        } overflow-hidden bg-gradient-to-b from-[#EDE5FF] via-[#F4EEFF] to-[#FAF8FF] border-r border-[#E2D8F9] select-none`}
      >
        {/* Top Header / Hamburger Menu Toggle: Sits directly atop the Left Menu Bar */}
        {!isMobile ? (
          /* Desktop Header: 60px height matching top header row */
          <div className="h-[60px] flex items-center justify-between border-b border-[#E2D8F9]/80 bg-white/40 flex-shrink-0 px-2.5">
            {!expanded ? (
              <button
                type="button"
                onClick={onToggle}
                className="w-8 h-8 mx-auto rounded-lg flex items-center justify-center text-[#6C2BD9] hover:text-[#5B21F5] hover:bg-white/90 active:scale-95 transition-all cursor-pointer"
                title="Expand menu"
                aria-label="Expand menu"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="w-5 h-5">
                  <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggle}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6C2BD9] hover:bg-white/90 active:scale-95 transition-all cursor-pointer"
                    title="Collapse menu"
                    aria-label="Collapse menu"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="w-5 h-5">
                      <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <span className="font-display font-extrabold text-[#1F1635] text-[14px] tracking-tight">
                    Menu
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onToggle}
                  className="p-1 text-[#7C6FA0] hover:text-[#6C2BD9] rounded-lg hover:bg-white/80 transition-colors cursor-pointer"
                  aria-label="Collapse menu"
                  title="Collapse"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="w-4 h-4">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </>
            )}
          </div>
        ) : (
          /* Mobile Drawer Header */
          expanded && (
            <div className="h-[48px] flex items-center justify-between border-b border-[#E2D8F9]/80 bg-white/40 flex-shrink-0 px-3">
              <span className="font-display font-extrabold text-[#1F1635] text-[14px] tracking-tight">
                Menu
              </span>

              <button
                type="button"
                onClick={onToggle}
                className="p-1 text-[#7C6FA0] hover:text-[#6C2BD9] rounded-lg hover:bg-white/80 transition-colors cursor-pointer"
                aria-label="Close menu"
                title="Close"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="w-4 h-4">
                  <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )
        )}

        {/* Navigation Items (Perfect Fit: Compact Spacing, Zero Bloat) */}
        <nav className="flex-1 py-1.5 overflow-y-auto overflow-x-hidden flex flex-col gap-0.5 px-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeItem ? item.label === activeItem : item.label === "Home";
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.label)}
                title={!expanded ? item.label : undefined}
                className={`w-full flex items-center transition-all duration-150 relative group cursor-pointer text-left ${
                  !expanded ? "justify-center py-1" : "px-1 py-0.5"
                }`}
              >
                {!expanded ? (
                  /* COLLAPSED ICON BADGE */
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-150 relative ${
                      isActive
                        ? "bg-gradient-to-br from-[#6C2BD9] to-[#5B21F5] text-white shadow-md shadow-[#6C2BD9]/35 scale-105"
                        : "text-[#5A4B81] hover:text-[#6C2BD9] hover:bg-white/90 hover:shadow-2xs group-hover:scale-105"
                    }`}
                  >
                    <Icon name={item.icon} className="w-4.5 h-4.5" />
                    {item.badge && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#EF4444] border-2 border-white ring-1 ring-[#EF4444]/30" />
                    )}
                  </div>
                ) : (
                  /* EXPANDED ROW: 2-COLUMN ALIGNED LAYOUT WITH PERFECT COMPACT SPACING */
                  <div
                    className={`w-full px-2 py-1.5 rounded-lg flex items-center justify-start gap-2 transition-colors ${
                      isActive
                        ? "bg-gradient-to-r from-[#6C2BD9] to-[#5B21F5] text-white shadow-xs font-bold"
                        : "text-[#483B6F] hover:text-[#6C2BD9] hover:bg-white/80"
                    }`}
                  >
                    {/* Column 1: Fixed Icon Container */}
                    <div
                      className={`w-7 h-7 rounded-md flex items-center justify-center transition-all shrink-0 ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "text-[#6C2BD9] bg-white/80 border border-[#E2D8F9]/80 group-hover:bg-white"
                      }`}
                    >
                      <Icon name={item.icon} className="w-4 h-4" />
                    </div>

                    {/* Column 2: Compact Left-Aligned Label */}
                    <span
                      className={`font-display text-[13px] tracking-tight whitespace-nowrap text-left flex-1 truncate ${
                        isActive
                          ? "font-bold text-white"
                          : "font-semibold text-[#2D2252] group-hover:text-[#6C2BD9]"
                      }`}
                      style={{ textAlign: "left" }}
                    >
                      {item.label}
                    </span>

                    {/* Column 3: Optional Badge */}
                    {item.badge && (
                      <span
                        className={`text-[8.5px] font-black px-1.5 py-0.5 rounded-full shrink-0 ml-auto ${
                          isActive ? "bg-white text-[#6C2BD9]" : "bg-[#6C2BD9] text-white"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom subtle brand pill */}
        {expanded && (
          <div className="p-2 border-t border-[#E2D8F9]/80 mt-auto bg-white/30 backdrop-blur-xs flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span className="text-[10px] font-bold text-[#5A4B81] tracking-tight">MohallaShop Local</span>
            </div>
            <span className="text-[9px] font-semibold text-[#8B7BAF]">v1.0</span>
          </div>
        )}
      </aside>
    </>
  );
}

export default memo(SidebarComponent);
