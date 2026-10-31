import React, { useEffect } from "react";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  badge?: React.ReactNode;
  widthClass?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  badge,
  widthClass = "admin-drawer__drawer-width-ab162e7",
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="admin-drawer__section-cf4125e" role="dialog" aria-modal="true">
      {/* Backdrop without harsh blur - clean dimmed overlay */}
      <div
        onClick={onClose}
        className="admin-drawer__section-5738414"
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <div className="admin-drawer__layout-3300b63">
        <div
          className={`admin-drawer__section-2b37e8b ${widthClass} admin-drawer__layout-906668c`}
        >
          {/* Header */}
          <div className="admin-drawer__layout-c2c0ed6">
            <div className="admin-drawer__section-845af76">
              <div className="admin-drawer__layout-8ff9141">
                <h3 className="admin-drawer__heading-0cbce75">{title}</h3>
                {badge && <div>{badge}</div>}
              </div>
              {subtitle && <p className="admin-drawer__body-text-3c69eea">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              className="admin-drawer__action-0dae546"
              aria-label="Close panel"
            >
              ✕
            </button>
          </div>

          {/* Scrollable Content Body */}
          <div className="admin-drawer__section-e67d50c">
            {children}
          </div>

          {/* Optional Footer */}
          {footer && (
            <div className="admin-drawer__layout-d0a6f55">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
