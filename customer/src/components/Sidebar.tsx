import React, { memo } from "react";

type SidebarProps = {
  expanded: boolean;
  onToggle: () => void;
  isMobile: boolean;
  onNavigate: (label: string) => void;
  activeItem?: string;
  topOffset?: number;
};

const SIDEBAR_COLLAPSED = 60;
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
  topOffset,
}: SidebarProps) {
  // Desktop rail always sits directly under the sticky header; mobile drawer stays full height.
  const railTop = topOffset != null ? `${topOffset}px` : "var(--app-header-height, 64px)";

  return (
    <>
      {/* Mobile Backdrop */}
      {expanded && isMobile && (
        <div
          className="sidebar__overlay-001"
          style={{ top: topOffset != null ? `${topOffset}px` : "var(--app-header-height, 64px)" }}
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Rail / Drawer - Positioned directly underneath header / categories */}
      <aside
        style={{
          width: expanded ? (isMobile ? 260 : SIDEBAR_EXPANDED) : isMobile ? 0 : SIDEBAR_COLLAPSED,
          top: isMobile ? 0 : railTop,
          height: isMobile ? "100vh" : `calc(100vh - ${railTop})`,
          transform: isMobile
            ? expanded
              ? "translate3d(0, 0, 0)"
              : "translate3d(-105%, 0, 0)"
            : "translate3d(0, 0, 0)",
          willChange: "transform, width, top, height",
          transition: "transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), width 0.18s cubic-bezier(0.16, 1, 0.3, 1), top 0.2s ease, height 0.2s ease",
          pointerEvents: isMobile && !expanded ? "none" : "auto",
        }}
        className={`sidebar__sidebar-001 ${
          isMobile ? "sidebar__sidebar-002" : "sidebar__sidebar-003"
        } sidebar__sidebar-004`}
      >
        {/* Navigation Items (3-Line Menu at top, followed by Home and other features) */}
        <nav className="sidebar__navigation-001">
          {/* Top 3-line Hamburger Menu Button (replaces position of Home button, sliding Home and other features downwards) */}
          <button
            type="button"
            onClick={onToggle}
            className={`sidebar__action-button-001 ${
              expanded ? "sidebar__action-button-002" : "sidebar__action-button-003"
            } sidebar__action-button-004`}
            title={expanded ? "Collapse menu" : "Menu"}
            aria-label="Toggle navigation menu"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="sidebar__icon-001">
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
            </svg>
            {expanded && (
              <span className="sidebar__text-001">
                Menu
              </span>
            )}
          </button>

          {/* Navigation Items (Search, Shops, Categories, Orders, etc.) */}
          {NAV_ITEMS.map((item) => {
            const isActive = activeItem ? item.label === activeItem : false;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.label)}
                title={!expanded ? item.label : undefined}
                className={`sidebar__action-button-005 ${
                  !expanded ? "sidebar__action-button-006" : "sidebar__action-button-007"
                }`}
              >
                {!expanded ? (
                  /* COLLAPSED ICON BADGE */
                  <div
                    className={`sidebar__layout-001 ${
                      isActive
                        ? "sidebar__container-001"
                        : "sidebar__container-002"
                    }`}
                  >
                    <Icon name={item.icon} className="sidebar__icon-002" />
                    {item.badge && (
                      <span className="sidebar__status-badge-001" />
                    )}
                  </div>
                ) : (
                  /* EXPANDED ROW */
                  <div
                    className={`sidebar__layout-002 ${
                      isActive
                        ? "sidebar__container-003"
                        : "sidebar__container-004"
                    }`}
                  >
                    <div
                      className={`sidebar__layout-003 ${
                        isActive
                          ? "sidebar__container-005"
                          : "sidebar__container-006"
                      }`}
                    >
                      <Icon name={item.icon} className="sidebar__icon-003" />
                    </div>

                    <span
                      className={`sidebar__text-002 ${
                        isActive
                          ? "sidebar__text-003"
                          : "sidebar__text-004"
                      }`}
                    >
                      {item.label}
                    </span>

                    {item.badge && (
                      <span
                        className={`sidebar__status-badge-002 ${
                          isActive ? "sidebar__text-005" : "sidebar__text-006"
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
          <div className="sidebar__layout-004">
            <div className="sidebar__layout-005">
              <span className="sidebar__status-badge-003" />
              <span className="sidebar__text-007">MohallaShop Local</span>
            </div>
            <span className="sidebar__text-008">v1.0</span>
          </div>
        )}
      </aside>
    </>
  );
}

export default memo(SidebarComponent);
