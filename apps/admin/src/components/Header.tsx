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
    <header className="admin-height-14-73a13 admin-sm-h-16-28e27 admin-background-white-5e10c admin-dark-bg-0f172a-71e18 admin-border-b-65fdb admin-border-eceef3-3aa88 admin-dark-border-slate-800-2072c admin-padding-inline-3-0e17f admin-sm-px-6-7a9aa admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-header-shadow admin-shrink-0-012fb admin-z-20-14574 admin-transition-colors-ceb69 admin-duration-200-625a4">
      {/* Left side: Mobile Menu Button + Search Input */}
      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-sm-gap-4-cdaa0 admin-flex-1-36e57 admin-min-width-0-7e0b7 admin-max-width-xl-9ef2b">
        <button
          onClick={onOpenMobileMenu}
          className="admin-md-hidden-e477a admin-width-8-2bbcf admin-height-8-ed8a5 admin-sm-w-9-284a4 admin-sm-h-9-87ae4 admin-shrink-0-012fb admin-border-radius-xl-a217b admin-background-purple-50-89298 admin-dark-bg-slate-800-16ce4 admin-hover-bg-purple-100-7d8ae admin-font-size-4a148c-5b724 admin-dark-text-purple-300-f5003 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-cursor-pointer-34516 admin-transition-colors-ceb69"
          aria-label="Open mobile menu"
        >
          <svg className="admin-width-4-dc797 admin-height-4-11e59 admin-sm-w-5-41037 admin-sm-h-5-42eb1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Clean Modern Rounded Search Field */}
        <div
          onClick={onOpenGlobalSearch}
          className="admin-min-width-0-7e0b7 admin-flex-1-36e57 admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-padding-inline-2-5-0b914 admin-sm-px-3-5-3598e admin-padding-block-1-5-ec009 admin-sm-py-2-7209f admin-background-f4f5f9-09268 admin-dark-bg-slate-800-70-83985 admin-hover-bg-ebeef5-450a9 admin-dark-hover-bg-slate-800-5268e admin-border-ca6bc admin-border-slate-200-80-0066d admin-dark-border-slate-700-70-c0e17 admin-border-radius-xl-a217b admin-font-size-11px-d058c admin-sm-text-xs-87ca8 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-cursor-pointer-34516 admin-transition-all-0fe7d admin-box-shadow-xs-cef5b"
          title="Search sellers, orders, products, customers... (Ctrl+K / ⌘K)"
        >
          <svg className="admin-width-3-5-bf600 admin-height-3-5-7fc7f admin-sm-w-4-3fb15 admin-sm-h-4-c6c01 admin-text-color-slate-400-8d44c admin-shrink-0-012fb" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="admin-truncate-f283e admin-flex-1-36e57 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-font-size-11px-d058c admin-sm-text-xs-87ca8">
            Search sellers, orders, products, customers...
          </span>
          <kbd className="admin-display-none-99d72 admin-sm-inline-ee3c1 admin-font-size-10px-1dc57 admin-font-mono-0e657 admin-padding-inline-1-5-45d82 admin-padding-block-0-5-46560 admin-background-white-5e10c admin-dark-bg-slate-900-f2a0c admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-border-radius-07389 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-box-shadow-2xs-ea11c">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right side: Theme Switcher (Left of Notifications) + Notifications + User Profile */}
      <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-1-5-58284 admin-sm-gap-3-153fd admin-shrink-0-012fb admin-margin-left-1-5-61b99 admin-sm-ml-3-405e9">
        {/* ── THEME SWITCHER (1-Click Toggle with Smooth 200ms Transition) ── */}
        <div className="admin-relative-d8997" ref={themeRef}>
          <button
            onClick={() => toggleTheme()}
            onContextMenu={(e) => {
              e.preventDefault();
              setShowThemeMenu(!showThemeMenu);
            }}
            className="admin-width-8-2bbcf admin-height-8-ed8a5 admin-sm-w-9-284a4 admin-sm-h-9-87ae4 admin-border-radius-xl-a217b admin-background-f4f5f9-09268 admin-dark-bg-slate-800-16ce4 admin-hover-bg-ebeef5-450a9 admin-dark-hover-bg-slate-700-80-f2ad3 admin-border-ca6bc admin-border-slate-200-80-0066d admin-dark-border-slate-700-70-c0e17 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-transition-all-0fe7d admin-duration-200-625a4 admin-cursor-pointer-34516 admin-active-scale-95-fd156"
            title={resolvedTheme === "dark" ? "Dark Mode is ON (Click to switch to Light)" : "Dark Mode is OFF (Click to switch to Dark)"}
            aria-label="Toggle dark mode"
          >
            {resolvedTheme === "dark" ? (
              <svg className="admin-width-4-dc797 admin-height-4-11e59 admin-text-color-amber-400-29a9a admin-transition-transform-eadef admin-duration-200-625a4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            ) : (
              <svg className="admin-width-4-dc797 admin-height-4-11e59 admin-text-color-amber-500-1dd48 admin-transition-transform-eadef admin-duration-200-625a4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>

          {/* Optional Theme Selection Dropdown */}
          {showThemeMenu && (
            <div className="admin-absolute-da4db admin-right-0-d8cdc admin-margin-top-2-50d0d admin-width-44-9af42 admin-background-white-5e10c admin-dark-bg-1e293b-b9f9b admin-border-radius-xl-a217b admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-box-shadow-xl-a7398 admin-overflow-hidden-2cd02 admin-z-50-181b2 admin-padding-1-5-cd009 animate-in fade-in zoom-in-95 admin-duration-150-233c0">
              <div className="admin-padding-inline-2-5-0b914 admin-padding-block-1-5-ec009 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-uppercase-117ec admin-tracking-wider-09ace">
                Theme Preference
              </div>

              {/* Light Mode Option */}
              <button
                onClick={() => {
                  setTheme("light");
                  setShowThemeMenu(false);
                }}
                className={`admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-inline-2-5-0b914 admin-padding-block-2-03b4d admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-medium-2689f admin-transition-colors-ceb69 admin-cursor-pointer-34516 ${
                  theme === "light"
                    ? "admin-background-purple-50-89298 admin-dark-bg-purple-950-50-bd181 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-300-f5003 admin-font-semibold-e83a7"
                    : "admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-800-5268e"
                }`}
              >
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                  <span className="admin-text-color-amber-500-1dd48 admin-font-size-sm-fc747">☀️</span>
                  <span>Light</span>
                </div>
                {theme === "light" && <span className="admin-font-size-5b21b6-7a4fe admin-dark-text-purple-400-a7f27 admin-font-size-xs-35909">✓</span>}
              </button>

              {/* Dark Mode Option */}
              <button
                onClick={() => {
                  setTheme("dark");
                  setShowThemeMenu(false);
                }}
                className={`admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-inline-2-5-0b914 admin-padding-block-2-03b4d admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-medium-2689f admin-transition-colors-ceb69 admin-cursor-pointer-34516 ${
                  theme === "dark"
                    ? "admin-background-purple-50-89298 admin-dark-bg-purple-950-50-bd181 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-300-f5003 admin-font-semibold-e83a7"
                    : "admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-800-5268e"
                }`}
              >
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                  <span className="admin-text-color-indigo-400-5da7f admin-font-size-sm-fc747">🌙</span>
                  <span>Dark</span>
                </div>
                {theme === "dark" && <span className="admin-font-size-5b21b6-7a4fe admin-dark-text-purple-400-a7f27 admin-font-size-xs-35909">✓</span>}
              </button>

              {/* System Default Option */}
              <button
                onClick={() => {
                  setTheme("system");
                  setShowThemeMenu(false);
                }}
                className={`admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-inline-2-5-0b914 admin-padding-block-2-03b4d admin-border-radius-lg-5f22e admin-font-size-xs-35909 admin-font-medium-2689f admin-transition-colors-ceb69 admin-cursor-pointer-34516 ${
                  theme === "system"
                    ? "admin-background-purple-50-89298 admin-dark-bg-purple-950-50-bd181 admin-font-size-5b21b6-7a4fe admin-dark-text-purple-300-f5003 admin-font-semibold-e83a7"
                    : "admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-800-5268e"
                }`}
              >
                <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                  <span className="admin-text-color-slate-400-8d44c admin-font-size-sm-fc747">💻</span>
                  <span>System (Default)</span>
                </div>
                {theme === "system" && <span className="admin-font-size-5b21b6-7a4fe admin-dark-text-purple-400-a7f27 admin-font-size-xs-35909">✓</span>}
              </button>
            </div>
          )}
        </div>

        {/* ── NOTIFICATIONS BELL ── */}
        <div className="admin-relative-d8997" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowThemeMenu(false);
              setShowUserMenu(false);
            }}
            className="admin-width-9-ae218 admin-height-9-e7a76 admin-border-radius-xl-a217b admin-background-f4f5f9-09268 admin-dark-bg-slate-800-16ce4 admin-hover-bg-ebeef5-450a9 admin-dark-hover-bg-slate-700-80-f2ad3 admin-border-ca6bc admin-border-slate-200-80-0066d admin-dark-border-slate-700-70-c0e17 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-relative-d8997"
            aria-label="Notifications"
          >
            <svg className="admin-width-4-dc797 admin-height-4-11e59 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadNotificationCount > 0 && (
              <span className="admin-absolute-da4db admin-top-1-d7fbc admin-right-1-c9e05 admin-width-4-dc797 admin-height-4-11e59 admin-background-rose-500-45a73 admin-text-color-white-72a4c admin-border-radius-full-ac204 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-ring-2-16b1e admin-ring-white-0af61 admin-dark-ring-slate-900-c3735 admin-box-shadow-xs-cef5b">
                {unreadNotificationCount > 9 ? "9+" : unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="admin-absolute-da4db admin-right-0-d8cdc admin-margin-top-2-50d0d admin-width-80-7ab81 admin-background-white-5e10c admin-dark-bg-1e293b-b9f9b admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-box-shadow-xl-a7398 admin-overflow-hidden-2cd02 admin-z-50-181b2 animate-in fade-in zoom-in-95 admin-duration-150-233c0">
              <div className="admin-padding-3-5-56796 admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-700-80-aeee5 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-background-slate-50-f97e9 admin-dark-bg-slate-800-60-40905">
                <span className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">Notifications</span>
                {onNavigate && (
                  <button
                    onClick={() => {
                      setShowNotifications(false);
                      onNavigate("/notifications");
                    }}
                    className="admin-font-size-11px-d058c admin-font-size-5b21b6-7a4fe admin-dark-text-purple-400-a7f27 admin-hover-underline-f673f admin-font-semibold-e83a7 admin-cursor-pointer-34516"
                  >
                    View all
                  </button>
                )}
              </div>
              <div className="admin-max-height-72-ff4d2 admin-overflow-y-auto-92bf8 admin-divide-y-fa6ac admin-divide-slate-100-dd26e admin-dark-divide-slate-800-40a18">
                {notifications.length === 0 ? (
                  <div className="admin-padding-6-0478c admin-text-color-center-ca6bf admin-font-size-xs-35909 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16">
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
                      className={`admin-padding-3-eb6e8 admin-hover-bg-slate-50-ec704 admin-dark-hover-bg-slate-800-60-216b3 admin-cursor-pointer-34516 admin-font-size-xs-35909 admin-transition-colors-ceb69 ${
                        !n.is_read ? "admin-background-purple-50-50-58317 admin-dark-bg-purple-950-20-268de" : ""
                      }`}
                    >
                      <div className="admin-font-semibold-e83a7 admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41">{n.title}</div>
                      <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-margin-top-0-5-15e1b admin-line-clamp-2-054cb">
                        {n.message}
                      </div>
                      <div className="admin-font-size-10px-1dc57 admin-text-color-slate-400-8d44c admin-dark-text-slate-500-15b16 admin-margin-top-1-b6b02">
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
        <div className="admin-width-px-47a69 admin-height-6-f6fe9 admin-background-slate-200-5793d admin-dark-bg-slate-700-80-3f65e admin-margin-inline-1-0da48 admin-display-none-99d72 admin-sm-block-676c9" />

        {/* ── ADMIN PROFILE PILL (B / Dynamic Name / Dynamic Role / ▼) ── */}
        <div className="admin-relative-d8997" ref={userRef}>
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowThemeMenu(false);
              setShowNotifications(false);
            }}
            className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-padding-1-eb6a3 admin-sm-pr-2-5-ef8ed admin-hover-bg-slate-50-ec704 admin-dark-hover-bg-slate-800-80-a5f94 admin-border-radius-xl-a217b admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-border-ca6bc admin-border-transparent-521fa admin-hover-border-slate-200-8515b admin-dark-hover-border-slate-700-70-64fdd"
          >
            {/* Avatar circle */}
            <div className="admin-width-9-ae218 admin-height-9-e7a76 admin-border-radius-full-ac204 admin-background-gradient-to-tr-c6043 admin-from-4a148c-a5d15 admin-to-7b2cbf-f35c3 admin-text-color-white-72a4c admin-font-bold-69450 admin-font-size-sm-fc747 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-box-shadow-xs-cef5b admin-ring-2-16b1e admin-ring-purple-200-cd126 admin-dark-ring-purple-900-50-05240">
              {adminInitial}
            </div>

            {/* Dynamic Name & Role */}
            <div className="admin-text-color-left-2eba0 admin-display-none-99d72 admin-md-block-9d60b">
              <div className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-leading-tight-e9fad">
                {adminDisplayName}
              </div>
              <div className="admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-dark-text-purple-300-f5003 admin-font-medium-2689f">
                {adminRoleLabel}
              </div>
            </div>

            {/* Chevron icon */}
            <svg className="admin-width-3-5-bf600 admin-height-3-5-7fc7f admin-text-color-slate-400-8d44c admin-shrink-0-012fb admin-display-none-99d72 admin-sm-inline-ee3c1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* User Menu Dropdown */}
          {showUserMenu && (
            <div className="admin-absolute-da4db admin-right-0-d8cdc admin-margin-top-2-50d0d admin-width-56-d16aa admin-background-white-5e10c admin-dark-bg-1e293b-b9f9b admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-700-30fb7 admin-box-shadow-xl-a7398 admin-overflow-hidden-2cd02 admin-z-50-181b2 animate-in fade-in zoom-in-95 admin-duration-150-233c0">
              <div className="admin-padding-3-5-56796 admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-700-80-aeee5 admin-background-slate-50-70-94a16 admin-dark-bg-slate-800-50-5bc0d">
                <div className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4">{adminDisplayName}</div>
                <div className="admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e admin-margin-top-0-5-15e1b">{user?.email}</div>
                <div className="admin-margin-top-2-50d0d admin-display-inline-block-bb0c4 admin-font-size-10px-1dc57 admin-font-bold-69450 admin-padding-inline-2-d5eab admin-padding-block-0-5-46560 admin-border-radius-full-ac204 admin-background-purple-100-e4340 admin-dark-bg-purple-950-80-782bd admin-font-size-5b21b6-7a4fe admin-dark-text-purple-300-f5003 admin-border-ca6bc admin-border-purple-200-369fa admin-dark-border-purple-800-ad1c9">
                  {adminRoleLabel.toUpperCase()}
                </div>
              </div>

              <div className="admin-padding-1-5-cd009 admin-vertical-space-0-5-e2eed">
                {onNavigate && (
                  <>
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate("/settings");
                      }}
                      className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-hover-bg-slate-50-ec704 admin-dark-hover-bg-slate-800-5268e admin-border-radius-lg-5f22e admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-cursor-pointer-34516 admin-font-medium-2689f"
                    >
                      <span>⚙️</span> Platform Settings
                    </button>
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate("/audit");
                      }}
                      className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-text-color-slate-700-bcbca admin-dark-text-slate-200-7b1a9 admin-hover-bg-slate-50-ec704 admin-dark-hover-bg-slate-800-5268e admin-border-radius-lg-5f22e admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-cursor-pointer-34516 admin-font-medium-2689f"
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
                  className="admin-width-full-6da6a admin-text-color-left-2eba0 admin-padding-inline-3-0e17f admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de admin-hover-bg-rose-50-85cfc admin-dark-hover-bg-rose-950-30-508ca admin-border-radius-lg-5f22e admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-cursor-pointer-34516 admin-font-semibold-e83a7"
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
