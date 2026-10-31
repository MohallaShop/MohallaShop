import React, { useEffect } from "react";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  badge?: React.ReactNode;
  panelSize?: "default" | "compact" | "wide" | "extraWide";
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  badge,
  panelSize = "default",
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
    <div className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-overflow-hidden-2cd02" role="dialog" aria-modal="true">
      {/* Backdrop without harsh blur - clean dimmed overlay */}
      <div
        onClick={onClose}
        className="admin-fixed-7bc55 admin-inset-0-7b7df admin-background-slate-900-40-d5bb8 admin-transition-opacity-67d61 animate-in fade-in admin-duration-200-625a4"
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <div className="admin-fixed-7bc55 admin-inset-y-0-5f89f admin-right-0-d8cdc admin-max-width-full-c0980 admin-display-flex-60fbb admin-padding-left-0-d5698 admin-sm-pl-6-b42d7">
        <div
          className={`drawer-panel drawer-panel--${panelSize} admin-width-screen-71ec5 admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-border-l-d4f78 admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xl-14e46 admin-display-flex-60fbb admin-flex-col-8ddde animate-in slide-in-from-right admin-duration-250-77c83`}
        >
          {/* Header */}
          <div className="admin-padding-3-5-56796 admin-sm-p-4-18845 admin-border-b-65fdb admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-shrink-0-012fb">
            <div className="admin-min-width-0-7e0b7 admin-flex-1-36e57 admin-padding-right-3-fafb9">
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a">
                <h3 className="admin-font-size-sm-fc747 admin-sm-text-base-9bcf4 admin-font-bold-69450 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4 admin-truncate-f283e">{title}</h3>
                {badge && <div>{badge}</div>}
              </div>
              {subtitle && <p className="admin-margin-top-0-5-15e1b admin-font-size-11px-d058c admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-truncate-f283e">{subtitle}</p>}
            </div>
            <button
              onClick={onClose}
              className="admin-width-7-cbbf9 admin-height-7-d0a52 admin-border-radius-lg-5f22e admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-text-color-slate-600-2d6fb admin-dark-text-slate-300-ca110 admin-font-size-xs-35909 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-shrink-0-012fb"
              aria-label="Close panel"
            >
              ✕
            </button>
          </div>

          {/* Scrollable Content Body */}
          <div className="admin-flex-1-36e57 admin-overflow-y-auto-92bf8 admin-padding-3-eb6e8 admin-sm-p-4-5-6d8ea admin-background-slate-50-50-dc229 admin-dark-bg-0b0f19-50-e2370">
            {children}
          </div>

          {/* Optional Footer */}
          {footer && (
            <div className="admin-padding-3-eb6e8 admin-sm-p-3-5-1dde3 admin-border-t-b950d admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-shrink-0-012fb admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-2-77a2a">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
