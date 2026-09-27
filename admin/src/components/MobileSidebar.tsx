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
        <div className="flex-1 overflow-y-auto py-3 px-2.5 space-y-3">
          {ADMIN_NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((it) => !it.permission || can(it.permission));
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.group}>
                <div className="px-2.5 mb-1 text-[9.5px] font-bold text-purple-200/70 tracking-widest uppercase">
                  {group.group}
                </div>
                <div className="space-y-0.5">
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
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                          isActive
                            ? "bg-white text-[#4A148C] font-bold shadow-sm shadow-purple-950/20"
                            : "text-purple-100/90 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        <span className="text-[15px] shrink-0">{item.icon}</span>
                        <span className="truncate flex-1 text-left tracking-tight leading-tight">{item.name}</span>
                        {badge > 0 && (
                          <span className="ml-auto px-1.5 py-0.2 text-[9.5px] font-extrabold rounded-full bg-rose-500 text-white shadow-xs">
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
