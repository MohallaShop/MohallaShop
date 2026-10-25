import React, { useState } from "react";
import { ADMIN_NAV_GROUPS, NavParentItem } from "./Sidebar";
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
  const [expandedParents, setExpandedParents] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const handleSelect = (route: string) => {
    onNavigate(route);
    onClose();
  };

  const toggleParent = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedParents((prev) => ({ ...prev, [id]: !prev[id] }));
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

  const isParentActive = (item: NavParentItem) => {
    if (item.route && isRouteActive(item.route)) return true;
    if (item.children) {
      return item.children.some((c) => isRouteActive(c.route));
    }
    return false;
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/70 transition-opacity animate-in fade-in duration-200"
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-gradient-to-b from-[#4A148C] via-[#351070] to-[#240A50] text-white shadow-2xl flex flex-col border-r border-purple-900/50 animate-in slide-in-from-left duration-250">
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
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto py-3 px-2.5 space-y-3 sidebar-scroll">
          {ADMIN_NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((it) => !it.permission || can(it.permission));
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.group} className="space-y-1">
                <div className="px-2 pt-1 pb-0.5 text-[9px] font-bold text-purple-200/70 tracking-widest uppercase">
                  {group.group}
                </div>

                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const hasChildren = Boolean(item.children && item.children.length > 0);
                    const isExpanded = Boolean(expandedParents[item.id]);
                    const parentActive = isParentActive(item);
                    const badge = getBadge(item.badgeKey);

                    if (hasChildren) {
                      return (
                        <div key={item.id} className="space-y-0.5">
                          <button
                            type="button"
                            onClick={(e) => toggleParent(item.id, e)}
                            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                              parentActive
                                ? "bg-white/15 text-white font-semibold"
                                : "text-purple-100/90 hover:text-white hover:bg-white/10"
                            }`}
                          >
                            <span className="text-[15px] shrink-0">{item.icon}</span>
                            <span className="truncate flex-1 text-left tracking-tight leading-tight">
                              {item.name}
                            </span>
                            {badge > 0 && (
                              <span className="px-1.5 py-0.2 text-[9px] font-bold rounded-full bg-rose-500 text-white">
                                {badge}
                              </span>
                            )}
                            <svg
                              className={`w-3.5 h-3.5 text-purple-300 transition-transform duration-200 shrink-0 ${
                                isExpanded ? "transform rotate-180" : ""
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>

                          {isExpanded && item.children && (
                            <div className="ml-3 pl-3 border-l border-white/15 space-y-0.5 pt-0.5 pb-1">
                              {item.children.map((child) => {
                                if (child.permission && !can(child.permission)) return null;
                                const active = isRouteActive(child.route);
                                const childBadge = getBadge(child.badgeKey);

                                return (
                                  <button
                                    key={child.id}
                                    type="button"
                                    onClick={() => handleSelect(child.route)}
                                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                                      active
                                        ? "bg-white text-[#4A148C] font-bold shadow-sm"
                                        : "text-purple-200 hover:text-white hover:bg-white/10"
                                    }`}
                                  >
                                    <span className="truncate text-left">{child.name}</span>
                                    {childBadge > 0 && (
                                      <span className="ml-1.5 px-1.5 py-0.2 text-[9px] font-bold rounded-full bg-rose-500 text-white">
                                        {childBadge}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }

                    const isActive = isRouteActive(item.route || "");

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => item.route && handleSelect(item.route)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                          isActive
                            ? "bg-white text-[#4A148C] font-bold shadow-sm shadow-purple-950/20"
                            : "text-purple-100/90 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        <span className="text-[15px] shrink-0">{item.icon}</span>
                        <span className="truncate flex-1 text-left tracking-tight leading-tight">
                          {item.name}
                        </span>
                        {badge > 0 && (
                          <span className="ml-auto px-1.5 py-0.2 text-[9px] font-extrabold rounded-full bg-rose-500 text-white shadow-xs">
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
