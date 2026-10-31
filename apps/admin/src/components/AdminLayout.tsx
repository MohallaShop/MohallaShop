import React, { useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { MobileSidebar } from "./MobileSidebar";
import { Header } from "./Header";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { adminApi } from "../lib/adminApi";
import { AdminNotification } from "../types/admin";

export interface AdminLayoutProps {
  currentRoute: string;
  onNavigate: (route: string, state?: any) => void;
  pageTitle: string;
  isPageLoading?: boolean;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentRoute,
  onNavigate,
  pageTitle,
  isPageLoading = false,
  children,
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem("admin_sidebar_collapsed") === "true";
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [pendingBadges, setPendingBadges] = useState<{ sellers?: number; support?: number; notifications?: number }>({});

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("admin_sidebar_collapsed", String(next));
  };

  // Keyboard shortcut listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Fetch notifications and pending counts
  const loadNotifications = async () => {
    try {
      const res = await adminApi.getNotifications();
      if (res && res.notifications) {
        setNotifications(res.notifications);
        setUnreadCount(res.unreadCount || 0);
        setPendingBadges((prev) => ({ ...prev, notifications: res.unreadCount }));
      }
    } catch {}
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000); // 30s poll
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="admin-display-flex-60fbb admin-height-screen-ef114 admin-width-screen-71ec5 admin-overflow-hidden-2cd02 admin-background-f8f9fd-ce5f4 admin-dark-bg-0b0f19-4036f admin-font-sans-79bf1 admin-font-size-1e1b4b-08601 admin-dark-text-slate-100-e1d41 admin-transition-colors-ceb69 admin-duration-200-625a4">
      {/* Desktop Collapsible Sidebar */}
      <Sidebar
        currentRoute={currentRoute}
        onNavigate={onNavigate}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
        pendingBadges={pendingBadges}
      />

      {/* Mobile Sliding Drawer */}
      <MobileSidebar
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        currentRoute={currentRoute}
        onNavigate={onNavigate}
        pendingBadges={pendingBadges}
      />

      {/* Main Column */}
      <div className="admin-flex-1-36e57 admin-display-flex-60fbb admin-flex-col-8ddde admin-min-width-0-7e0b7 admin-overflow-hidden-2cd02 admin-relative-d8997">
        {/* Top Progress Loading Bar for Navigation */}
        {isPageLoading && (
          <div className="admin-absolute-da4db admin-top-0-21674 admin-left-0-c78fa admin-right-0-d8cdc admin-height-1-3a126 admin-z-50-181b2 admin-overflow-hidden-2cd02 admin-background-purple-100-e4340 admin-dark-bg-purple-950-50-bd181">
            <div className="admin-height-full-668b2 admin-width-full-6da6a admin-background-gradient-to-r-6ae7d admin-from-6c2bd9-d6b8c admin-via-a855f7-67c58 admin-to-ec4899-fbb0a animate-page-loading" />
          </div>
        )}

        <Header
          pageTitle={pageTitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenGlobalSearch={() => setSearchOpen(true)}
          notifications={notifications}
          unreadNotificationCount={unreadCount}
          onNotificationClick={(notif) => {
            if (notif.link) onNavigate(notif.link);
            adminApi.markNotificationsRead(notif.id);
            setUnreadCount((c) => Math.max(0, c - 1));
          }}
          onNavigate={onNavigate}
        />

        {/* Scrollable Page Body with smooth transition and full available width */}
        <main className="admin-flex-1-36e57 admin-overflow-y-auto-92bf8 admin-padding-3-eb6e8 admin-sm-p-5-f704b admin-lg-p-6-cfebf admin-min-width-0-7e0b7">
          <div key={currentRoute} className="admin-width-full-6da6a admin-min-width-0-7e0b7 animate-page-fade">
            {children}
          </div>
        </main>
      </div>

      {/* Global Search Modal */}
      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={onNavigate}
      />
    </div>
  );
};
