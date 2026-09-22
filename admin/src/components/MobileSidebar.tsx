import React from "react";
import { ADMIN_NAV_GROUPS } from "./Sidebar";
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

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200"
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-72 bg-gradient-to-b from-[#4A148C] via-[#351070] to-[#240A50] text-white shadow-2xl flex flex-col border-r border-purple-900/50 animate-in slide-in-from-left duration-250">
        {/* Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white text-[#4A148C] flex items-center justify-center font-black text-base shrink-0 shadow-md shadow-purple-950/30">
              M
            </div>
            <div>
              <div className="text-sm font-extrabold text-white tracking-tight">MohallaShop</div>
              <div className="text-[9px] text-purple-200 font-semibold uppercase tracking-widest">
                Admin Control Center
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-purple-200 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-4">
          {ADMIN_NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((it) => !it.permission || can(it.permission));
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.group}>
                <div className="px-3.5 mb-1.5 text-[11px] font-extrabold text-purple-200/80 tracking-wider uppercase">
                  {group.group}
                </div>
                <div className="space-y-1">
                  {visibleItems.map((item) => {
                    const isActive = currentRoute === item.route;
                    let badge = 0;
                    if (item.id === "sellers" && pendingBadges.sellers) badge = pendingBadges.sellers;
                    if (item.id === "support" && pendingBadges.support) badge = pendingBadges.support;
                    if (item.id === "notifications" && pendingBadges.notifications) badge = pendingBadges.notifications;

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item.route)}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? "bg-white text-[#4A148C] font-extrabold shadow-md shadow-purple-950/20"
                            : "text-purple-100/90 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        <span className="text-[17px] shrink-0">{item.icon}</span>
                        <span className="truncate flex-1 text-left">{item.name}</span>
                        {badge > 0 && (
                          <span className="ml-auto px-2 py-0.5 text-[11px] font-black rounded-full bg-rose-500 text-white shadow-xs">
                            {badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* User profile & Logout footer */}
        <div className="p-3.5 border-t border-white/10 bg-purple-950/40 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="truncate pr-2">
              <div className="text-xs font-bold text-white truncate">{user?.name || "Admin"}</div>
              <div className="text-[10px] text-purple-200 truncate">{user?.email}</div>
            </div>
            <button
              onClick={() => {
                onClose();
                logout();
              }}
              className="px-2.5 py-1.5 text-xs font-bold text-rose-300 hover:text-white bg-rose-500/20 hover:bg-rose-500/40 rounded-lg border border-rose-500/30 cursor-pointer shrink-0 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
