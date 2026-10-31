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
    <div className="admin-admin-layout__layout-f10151f">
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
      <div className="admin-admin-layout__layout-2f0f54f">
        {/* Top Progress Loading Bar for Navigation */}
        {isPageLoading && (
          <div className="admin-admin-layout__section-e9a9ecd">
            <div className="admin-admin-layout__section-1f7b77b animate-page-loading" />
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
        <main className="admin-admin-layout__main-0aec082">
          <div key={currentRoute} className="admin-admin-layout__section-21ba759 animate-page-fade">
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
