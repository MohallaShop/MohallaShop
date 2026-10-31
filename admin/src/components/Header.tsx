import React, { useState, useRef, useEffect } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useTheme, Theme } from "../context/ThemeContext";
import { ROLE_LABELS } from "../lib/permissions";
import { AdminNotification } from "../types/admin";

export interface HeaderProps {
  pageTitle: string;
  onOpenMobileMenu: () => void;
  onOpenGlobalSearch: () => void;
  notifications?: AdminNotification[];
  unreadNotificationCount?: number;
  onNotificationClick?: (notif: AdminNotification) => void;
  onNavigate?: (route: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  pageTitle,
  onOpenMobileMenu,
  onOpenGlobalSearch,
  notifications = [],
  unreadNotificationCount = 0,
  onNotificationClick,
  onNavigate,
}) => {
  const { user, logout } = useAdminAuth();
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();

  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const themeRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setShowThemeMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const adminInitial = user?.name ? user.name.charAt(0).toUpperCase() : "B";
  const adminDisplayName = user?.name || "Bhanu";
  const adminRoleLabel = user?.role ? ROLE_LABELS[user.role] || user.role : "Super Admin";

  return (
    <header className="admin-header__header-295da57 admin-header-shadow">
      {/* Left side: Mobile Menu Button + Search Input */}
      <div className="admin-header__layout-f8bc4d8">
        <button
          onClick={onOpenMobileMenu}
          className="admin-header__action-36e4a2a"
          aria-label="Open mobile menu"
        >
          <svg className="admin-header__icon-2a38f50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Clean Modern Rounded Search Field */}
        <div
          onClick={onOpenGlobalSearch}
          className="admin-header__layout-ee90628"
          title="Search sellers, orders, products, customers... (Ctrl+K / ⌘K)"
        >
          <svg className="admin-header__icon-ce08796" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="admin-header__text-c3092ce">
            Search sellers, orders, products, customers...
          </span>
          <kbd className="admin-header__kbd-4047082">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right side: Theme Switcher (Left of Notifications) + Notifications + User Profile */}
      <div className="admin-header__layout-ff9845b">
        {/* ── THEME SWITCHER (1-Click Toggle with Smooth 200ms Transition) ── */}
        <div className="admin-header__section-8aba0c4" ref={themeRef}>
          <button
            onClick={() => toggleTheme()}
            onContextMenu={(e) => {
              e.preventDefault();
              setShowThemeMenu(!showThemeMenu);
            }}
            className="admin-header__action-95d752b"
            title={resolvedTheme === "dark" ? "Dark Mode is ON (Click to switch to Light)" : "Dark Mode is OFF (Click to switch to Dark)"}
            aria-label="Toggle dark mode"
          >
            {resolvedTheme === "dark" ? (
              <svg className="admin-header__icon-a50b7b1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            ) : (
              <svg className="admin-header__icon-2b7c3e7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>

          {/* Optional Theme Selection Dropdown */}
          {showThemeMenu && (
            <div className="admin-header__panel-e33b379">
              <div className="admin-header__section-96aa939">
                Theme Preference
              </div>

              {/* Light Mode Option */}
              <button
                onClick={() => {
                  setTheme("light");
                  setShowThemeMenu(false);
                }}
                className={`admin-header__action-15ec9c1 ${
                  theme === "light"
                    ? "admin-header__action-c875a95"
                    : "admin-header__action-b8fde7a"
                }`}
              >
                <div className="admin-header__layout-28aa624">
                  <span className="admin-header__text-83c77c5">☀️</span>
                  <span>Light</span>
                </div>
                {theme === "light" && <span className="admin-header__text-c261b2e">✓</span>}
              </button>

              {/* Dark Mode Option */}
              <button
                onClick={() => {
                  setTheme("dark");
                  setShowThemeMenu(false);
                }}
                className={`admin-header__action-15ec9c1 ${
                  theme === "dark"
                    ? "admin-header__action-c875a95"
                    : "admin-header__action-b8fde7a"
                }`}
              >
                <div className="admin-header__layout-28aa624">
                  <span className="admin-header__text-3d00123">🌙</span>
                  <span>Dark</span>
                </div>
                {theme === "dark" && <span className="admin-header__text-c261b2e">✓</span>}
              </button>

              {/* System Default Option */}
              <button
                onClick={() => {
                  setTheme("system");
                  setShowThemeMenu(false);
                }}
                className={`admin-header__action-15ec9c1 ${
                  theme === "system"
                    ? "admin-header__action-c875a95"
                    : "admin-header__action-b8fde7a"
                }`}
              >
                <div className="admin-header__layout-28aa624">
                  <span className="admin-header__text-b10ea13">💻</span>
                  <span>System (Default)</span>
                </div>
                {theme === "system" && <span className="admin-header__text-c261b2e">✓</span>}
              </button>
            </div>
          )}
        </div>

        {/* ── NOTIFICATIONS BELL ── */}
        <div className="admin-header__section-8aba0c4" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowThemeMenu(false);
              setShowUserMenu(false);
            }}
            className="admin-header__action-e67313c"
            aria-label="Notifications"
          >
            <svg className="admin-header__icon-b1dbf7d" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadNotificationCount > 0 && (
              <span className="admin-header__badge-85c4bf7">
                {unreadNotificationCount > 9 ? "9+" : unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="admin-header__panel-05e2906">
              <div className="admin-header__layout-5192cdf">
                <span className="admin-header__text-60a7314">Notifications</span>
                {onNavigate && (
                  <button
                    onClick={() => {
                      setShowNotifications(false);
                      onNavigate("/notifications");
                    }}
                    className="admin-header__action-5f752b4"
                  >
                    View all
                  </button>
                )}
              </div>
              <div className="admin-header__section-2180817">
                {notifications.length === 0 ? (
                  <div className="admin-header__section-b650ee1">
                    No recent notifications
                  </div>
                ) : (
                  notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        if (onNotificationClick) onNotificationClick(n);
                        setShowNotifications(false);
                      }}
                      className={`admin-header__section-81ef7c0 ${
                        !n.is_read ? "admin-header__section-4e9ccfe" : ""
                      }`}
                    >
                      <div className="admin-header__section-45fb0c2">{n.title}</div>
                      <div className="admin-header__section-208cc6f">
                        {n.message}
                      </div>
                      <div className="admin-header__section-cd0f37a">
                        {new Date(n.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="admin-header__section-1edac97" />

        {/* ── ADMIN PROFILE PILL (B / Dynamic Name / Dynamic Role / ▼) ── */}
        <div className="admin-header__section-8aba0c4" ref={userRef}>
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowThemeMenu(false);
              setShowNotifications(false);
            }}
            className="admin-header__action-a5cc8c5"
          >
            {/* Avatar circle */}
            <div className="admin-header__badge-dd71382">
              {adminInitial}
            </div>

            {/* Dynamic Name & Role */}
            <div className="admin-header__section-df8c275">
              <div className="admin-header__section-68a39b1">
                {adminDisplayName}
              </div>
              <div className="admin-header__section-6ecc01a">
                {adminRoleLabel}
              </div>
            </div>

            {/* Chevron icon */}
            <svg className="admin-header__icon-851b5a3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* User Menu Dropdown */}
          {showUserMenu && (
            <div className="admin-header__panel-b73207b">
              <div className="admin-header__section-b63f72e">
                <div className="admin-header__section-b783282">{adminDisplayName}</div>
                <div className="admin-header__section-3e84bff">{user?.email}</div>
                <div className="admin-header__badge-4fd4057">
                  {adminRoleLabel.toUpperCase()}
                </div>
              </div>

              <div className="admin-header__section-6ea04aa">
                {onNavigate && (
                  <>
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate("/settings");
                      }}
                      className="admin-header__action-dd1258e"
                    >
                      <span>⚙️</span> Platform Settings
                    </button>
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate("/audit");
                      }}
                      className="admin-header__action-dd1258e"
                    >
                      <span>📜</span> System Audit Logs
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    logout();
                  }}
                  className="admin-header__action-f0e9bc4"
                >
                  <span>🚪</span> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
