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
  const { theme, resolvedTheme, setTheme } = useTheme();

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
    <header className="h-16 bg-white dark:bg-[#0F172A] border-b border-[#ECEEF3] dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between admin-header-shadow shrink-0 z-20 transition-colors duration-200">
      {/* Left side: Mobile Menu Button + Search Input */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-xl">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden w-9 h-9 rounded-xl bg-purple-50 dark:bg-slate-800 hover:bg-purple-100 text-[#4A148C] dark:text-purple-300 flex items-center justify-center cursor-pointer transition-colors"
          aria-label="Open mobile menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Clean Modern Rounded Search Field */}
        <div
          onClick={onOpenGlobalSearch}
          className="w-full max-w-md flex items-center gap-2.5 px-3.5 py-2 bg-[#F4F5F9] dark:bg-slate-800/70 hover:bg-[#EBEEF5] dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/70 rounded-xl text-xs text-slate-500 dark:text-slate-400 cursor-pointer transition-all shadow-xs"
          title="Search sellers, orders, products, customers... (Ctrl+K / ⌘K)"
        >
          <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="truncate flex-1 text-slate-500 dark:text-slate-400">
            Search sellers, orders, products, customers...
          </span>
          <kbd className="hidden sm:inline text-[10px] font-mono px-1.5 py-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-slate-400 dark:text-slate-500 shadow-2xs">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right side: Theme Switcher (Left of Notifications) + Notifications + User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* ── THEME SWITCHER (To the left of notification icon) ── */}
        <div className="relative" ref={themeRef}>
          <button
            onClick={() => {
              setShowThemeMenu(!showThemeMenu);
              setShowNotifications(false);
              setShowUserMenu(false);
            }}
            className="w-9 h-9 rounded-xl bg-[#F4F5F9] dark:bg-slate-800 hover:bg-[#EBEEF5] dark:hover:bg-slate-700/80 border border-slate-200/80 dark:border-slate-700/70 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title={`Theme: ${theme === "system" ? "System Default" : theme === "dark" ? "Dark Mode" : "Light Mode"}`}
            aria-label="Toggle theme"
          >
            {theme === "system" ? (
              <svg className="w-4 h-4 text-[#5B21B6] dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            ) : resolvedTheme === "dark" ? (
              <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>

          {/* Theme Dropdown Menu */}
          {showThemeMenu && (
            <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-[#1E293B] rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden z-50 p-1.5 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-2.5 py-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Theme Preference
              </div>

              {/* Light Mode Option */}
              <button
                onClick={() => {
                  setTheme("light");
                  setShowThemeMenu(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  theme === "light"
                    ? "bg-purple-50 dark:bg-purple-950/50 text-[#5B21B6] dark:text-purple-300 font-semibold"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-amber-500 text-sm">☀️</span>
                  <span>Light</span>
                </div>
                {theme === "light" && <span className="text-[#5B21B6] dark:text-purple-400 text-xs">✓</span>}
              </button>

              {/* Dark Mode Option */}
              <button
                onClick={() => {
                  setTheme("dark");
                  setShowThemeMenu(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  theme === "dark"
                    ? "bg-purple-50 dark:bg-purple-950/50 text-[#5B21B6] dark:text-purple-300 font-semibold"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-indigo-400 text-sm">🌙</span>
                  <span>Dark</span>
                </div>
                {theme === "dark" && <span className="text-[#5B21B6] dark:text-purple-400 text-xs">✓</span>}
              </button>

              {/* System Default Option */}
              <button
                onClick={() => {
                  setTheme("system");
                  setShowThemeMenu(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  theme === "system"
                    ? "bg-purple-50 dark:bg-purple-950/50 text-[#5B21B6] dark:text-purple-300 font-semibold"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 text-sm">💻</span>
                  <span>System (Default)</span>
                </div>
                {theme === "system" && <span className="text-[#5B21B6] dark:text-purple-400 text-xs">✓</span>}
              </button>
            </div>
          )}
        </div>

        {/* ── NOTIFICATIONS BELL ── */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowThemeMenu(false);
              setShowUserMenu(false);
            }}
            className="w-9 h-9 rounded-xl bg-[#F4F5F9] dark:bg-slate-800 hover:bg-[#EBEEF5] dark:hover:bg-slate-700/80 border border-slate-200/80 dark:border-slate-700/70 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors cursor-pointer relative"
            aria-label="Notifications"
          >
            <svg className="w-4 h-4 text-slate-600 dark:text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900 shadow-xs">
                {unreadNotificationCount > 9 ? "9+" : unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="p-3.5 border-b border-slate-100 dark:border-slate-700/80 flex items-center justify-between bg-slate-50 dark:bg-slate-800/60">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Notifications</span>
                {onNavigate && (
                  <button
                    onClick={() => {
                      setShowNotifications(false);
                      onNavigate("/notifications");
                    }}
                    className="text-[11px] text-[#5B21B6] dark:text-purple-400 hover:underline font-semibold cursor-pointer"
                  >
                    View all
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500">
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
                      className={`p-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer text-xs transition-colors ${
                        !n.is_read ? "bg-purple-50/50 dark:bg-purple-950/20" : ""
                      }`}
                    >
                      <div className="font-semibold text-slate-800 dark:text-slate-100">{n.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                        {n.message}
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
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
        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700/80 mx-1 hidden sm:block" />

        {/* ── ADMIN PROFILE PILL (B / Dynamic Name / Dynamic Role / ▼) ── */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowThemeMenu(false);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 p-1 sm:pr-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700/70"
          >
            {/* Avatar circle */}
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#4A148C] to-[#7B2CBF] text-white font-bold text-sm flex items-center justify-center shadow-xs ring-2 ring-purple-200 dark:ring-purple-900/50">
              {adminInitial}
            </div>

            {/* Dynamic Name & Role */}
            <div className="text-left hidden md:block">
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                {adminDisplayName}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-purple-300 font-medium">
                {adminRoleLabel}
              </div>
            </div>

            {/* Chevron icon */}
            <svg className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* User Menu Dropdown */}
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1E293B] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="p-3.5 border-b border-slate-100 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50">
                <div className="text-xs font-bold text-slate-900 dark:text-white">{adminDisplayName}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{user?.email}</div>
                <div className="mt-2 inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/80 text-[#5B21B6] dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  {adminRoleLabel.toUpperCase()}
                </div>
              </div>

              <div className="p-1.5 space-y-0.5">
                {onNavigate && (
                  <>
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate("/settings");
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg flex items-center gap-2.5 cursor-pointer font-medium"
                    >
                      <span>⚙️</span> Platform Settings
                    </button>
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate("/audit");
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg flex items-center gap-2.5 cursor-pointer font-medium"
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
                  className="w-full text-left px-3 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg flex items-center gap-2.5 cursor-pointer font-semibold"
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
