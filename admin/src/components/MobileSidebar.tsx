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
    <div className="admin-mobile-sidebar__section-d630de9" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="admin-mobile-sidebar__section-5291cb4"
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="admin-mobile-sidebar__layout-ede8a52">
        {/* Header */}
        <div className="admin-mobile-sidebar__layout-642ba92">
          <div className="admin-mobile-sidebar__layout-42a53f9">
            <div className="admin-mobile-sidebar__layout-88d340f">
              M
            </div>
            <div>
              <div className="admin-mobile-sidebar__section-6e7b576">MohallaShop</div>
              <div className="admin-mobile-sidebar__section-2d46f46">
                Admin Control Center
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="admin-mobile-sidebar__action-d4d2dc8"
            aria-label="Close navigation"
          >
            ✕
          </button>
        </div>

        {/* Navigation list */}
        <div className="admin-mobile-sidebar__section-4c99717 sidebar-scroll">
          {ADMIN_NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((it) => !it.permission || can(it.permission));
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.group} className="admin-mobile-sidebar__section-160eed7">
                <div className="admin-mobile-sidebar__section-07cdd24">
                  {group.group}
                </div>

                <div className="admin-mobile-sidebar__section-97905b6">
                  {visibleItems.map((item) => {
                    const hasChildren = Boolean(item.children && item.children.length > 0);
                    const isExpanded = Boolean(expandedParents[item.id]);
                    const parentActive = isParentActive(item);
                    const badge = getBadge(item.badgeKey);

                    if (hasChildren) {
                      return (
                        <div key={item.id} className="admin-mobile-sidebar__section-97905b6">
                          <button
                            type="button"
                            onClick={(e) => toggleParent(item.id, e)}
                            className={`admin-mobile-sidebar__action-a7d74e2 ${
                              parentActive
                                ? "admin-mobile-sidebar__action-ef73cc8"
                                : "admin-mobile-sidebar__action-b9bcba7"
                            }`}
                          >
                            <span className="admin-mobile-sidebar__text-86e335b">{item.icon}</span>
                            <span className="admin-mobile-sidebar__text-7734579">
                              {item.name}
                            </span>
                            {badge > 0 && (
                              <span className="admin-mobile-sidebar__badge-c768b3e">
                                {badge}
                              </span>
                            )}
                            <svg
                              className={`admin-mobile-sidebar__icon-071f027 ${
                                isExpanded ? "admin-mobile-sidebar__icon-fb47cc9" : ""
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>

                          {isExpanded && item.children && (
                            <div className="admin-mobile-sidebar__section-5e36f84">
                              {item.children.map((child) => {
                                if (child.permission && !can(child.permission)) return null;
                                const active = isRouteActive(child.route);
                                const childBadge = getBadge(child.badgeKey);

                                return (
                                  <button
                                    key={child.id}
                                    type="button"
                                    onClick={() => handleSelect(child.route)}
                                    className={`admin-mobile-sidebar__action-ac1f1ba ${
                                      active
                                        ? "admin-mobile-sidebar__action-99faa7c"
                                        : "admin-mobile-sidebar__action-0b1392f"
                                    }`}
                                  >
                                    <span className="admin-mobile-sidebar__text-10d265e">{child.name}</span>
                                    {childBadge > 0 && (
                                      <span className="admin-mobile-sidebar__badge-a7a1ea1">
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
                        className={`admin-mobile-sidebar__action-a7d74e2 ${
                          isActive
                            ? "admin-mobile-sidebar__action-d681e6b"
                            : "admin-mobile-sidebar__action-b9bcba7"
                        }`}
                      >
                        <span className="admin-mobile-sidebar__text-86e335b">{item.icon}</span>
                        <span className="admin-mobile-sidebar__text-7734579">
                          {item.name}
                        </span>
                        {badge > 0 && (
                          <span className="admin-mobile-sidebar__badge-fc32238">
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
        <div className="admin-mobile-sidebar__section-c60d4ab">
          <div className="admin-mobile-sidebar__layout-bb4f152">
            <div className="admin-mobile-sidebar__section-eca4e23">
              <div className="admin-mobile-sidebar__section-f76b9eb">{user?.name || "Admin"}</div>
              <div className="admin-mobile-sidebar__section-25c3802">{user?.email}</div>
            </div>
            <button
              onClick={() => {
                onClose();
                logout();
              }}
              className="admin-mobile-sidebar__action-b21d3d0"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
