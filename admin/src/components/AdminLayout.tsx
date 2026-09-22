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
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentRoute,
  onNavigate,
  pageTitle,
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
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8F9FD] dark:bg-[#0B0F19] font-sans text-[#1E1B4B] dark:text-slate-100 transition-colors duration-200">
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
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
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

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto w-full">{children}</div>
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
