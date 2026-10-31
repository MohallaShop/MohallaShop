import React from "react";
import { ADMIN_FLAT_NAV_ITEMS, NavItem } from "./Sidebar";
import { useAdminAuth } from "../context/AdminAuthContext";

export interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentRoute: string;
  onNavigate: (route: string) => void;
  pendingBadges?: {
    sellers?: number;
    support?: number;
    notifications?: number;
  };
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  isOpen,
  onClose,
  currentRoute,
  onNavigate,
  pendingBadges = {},
}) => {
  const { can, user, logout } = useAdminAuth();

  if (!isOpen) return null;

  const handleSelect = (route: string) => {
    onNavigate(route);
    onClose();
  };

  const getBadge = (key?: "sellers" | "support" | "notifications") => {
    if (!key) return 0;
    return pendingBadges[key] || 0;
  };

  const isRouteActive = (targetRoute: string) => {
    if (currentRoute === targetRoute) return true;
    const [currPath, currQuery] = currentRoute.split("?");
    const [targetPath, targetQuery] = targetRoute.split("?");
    if (currPath !== targetPath) return false;
    if (!targetQuery && !currQuery) return true;
    if (targetQuery && currQuery) return targetQuery === currQuery;
    return false;
  };

  const visibleItems = ADMIN_FLAT_NAV_ITEMS.filter((it) => !it.permission || can(it.permission));

  return (
    <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-md-hidden-e477a" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="admin-fixed-7bc55 admin-inset-0-7b7df admin-background-slate-950-70-216b7 admin-transition-opacity-67d61 animate-in fade-in admin-duration-200-625a4"
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="admin-fixed-7bc55 admin-inset-y-0-5f89f admin-left-0-c78fa admin-width-72-92e13 admin-max-width-85vw-6516e admin-background-gradient-to-b-24a9e admin-from-4a148c-a5d15 admin-via-351070-b06e6 admin-to-240a50-b564f admin-text-color-white-72a4c admin-box-shadow-2xl-14e46 admin-display-flex-60fbb admin-flex-col-8ddde admin-border-r-5ceb6 admin-border-purple-900-50-e8bb3 animate-in slide-in-from-left admin-duration-250-77c83">
        {/* Header */}
        <div className="admin-height-16-acaee admin-padding-inline-4-f0fae admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-border-b-65fdb admin-border-white-10-fa00a admin-shrink-0-012fb">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2">
            <div className="admin-width-9-ae218 admin-height-9-e7a76 admin-border-radius-xl-a217b admin-background-white-5e10c admin-font-size-4a148c-5b724 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-font-black-7fbb8 admin-font-size-base-4ee73 admin-shrink-0-012fb admin-box-shadow-md-febc3 admin-box-shadow-purple-950-30-a6445">
              M
            </div>
            <div>
              <div className="admin-font-size-sm-fc747 admin-font-extrabold-0ce2a admin-text-color-white-72a4c admin-tracking-tight-1d7f2">MohallaShop</div>
              <div className="admin-font-size-9px-e0988 admin-text-color-purple-200-345a3 admin-font-semibold-e83a7 admin-uppercase-117ec admin-tracking-widest-08cc9">
                Admin Control Center
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="admin-width-8-2bbcf admin-height-8-ed8a5 admin-border-radius-xl-a217b admin-background-white-10-793ae admin-hover-bg-white-20-05ead admin-text-color-purple-200-345a3 admin-hover-text-white-b5a12 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-cursor-pointer-34516 admin-transition-colors-ceb69"
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        {/* Navigation list */}
        <div className="admin-flex-1-36e57 admin-overflow-y-auto-92bf8 admin-padding-block-3-1b2d5 admin-padding-inline-2-5-0b914 admin-vertical-space-1-da7c3 sidebar-scroll">
          {visibleItems.map((item) => {
            const isActive = isRouteActive(item.route);
            const badge = getBadge(item.badgeKey);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`admin-width-full-6da6a admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-5-7e9a2 admin-padding-inline-3-81976 admin-padding-block-2-005d4 admin-border-radius-xl-a217b admin-font-size-12px-69cdf admin-transition-colors-ceb69 admin-cursor-pointer-34516 ${
                  isActive
                    ? "admin-background-white-5e10c admin-font-size-4a148c-5b724 admin-font-extrabold-0ce2a admin-box-shadow-sm-438b2"
                    : "admin-text-color-purple-100-90-0336d admin-font-medium-2689f admin-hover-text-white-b5a12 admin-hover-bg-white-10-b1dae"
                }`}
              >
                <span className="admin-font-size-15px-cff55 admin-shrink-0-012fb">{item.icon}</span>
                <span className="admin-truncate-f283e admin-flex-1-36e57 admin-text-color-left-2eba0 admin-tracking-tight-1d7f2 admin-leading-tight-e9fad">
                  {item.name}
                </span>
                {badge > 0 && (
                  <span className="admin-padding-inline-1-5-45d82 admin-font-size-9px-e0988 admin-font-bold-69450 admin-border-radius-full-ac204 admin-background-rose-500-45a73 admin-text-color-white-72a4c">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* User profile & Logout footer */}
        <div className="admin-padding-3-5-56796 admin-border-t-b950d admin-border-white-10-fa00a admin-background-purple-950-40-e22ab admin-shrink-0-012fb">
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-gap-2-77a2a">
            <div className="admin-truncate-f283e admin-padding-right-2-aa2c1">
              <div className="admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-white-72a4c admin-truncate-f283e">{user?.name || "Admin"}</div>
              <div className="admin-font-size-10px-1dc57 admin-text-color-purple-200-345a3 admin-truncate-f283e">{user?.email}</div>
            </div>
            <button
              onClick={() => {
                onClose();
                logout();
              }}
              className="admin-padding-inline-2-5-0b914 admin-padding-block-1-5-ec009 admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-rose-300-f554f admin-hover-text-white-b5a12 admin-background-rose-500-20-0816a admin-hover-bg-rose-500-40-67a00 admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-rose-500-30-e9a64 admin-cursor-pointer-34516 admin-shrink-0-012fb admin-transition-colors-ceb69"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
