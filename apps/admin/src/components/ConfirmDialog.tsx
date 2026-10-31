import React, { useState } from "react";
import { createPortal } from "react-dom";

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDangerous?: boolean;
  requireReason?: boolean;
  reasonPlaceholder?: string;
  onConfirm: (reason?: string) => void;
  onCancel: () => void;
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm Action",
  cancelLabel = "Cancel",
  isDangerous = false,
  requireReason = false,
  reasonPlaceholder = "Provide a clear operational reason...",
  onConfirm,
  onCancel,
  loading = false,
}) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) {
      setError("Reason is required for this action.");
      return;
    }
    setError("");
    onConfirm(reason.trim());
    setReason("");
  };

  const handleClose = () => {
    setReason("");
    setError("");
    onCancel();
  };

  return createPortal(
    <div
      className="admin-fixed-7bc55 admin-inset-0-7b7df admin-z-50-181b2 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-padding-3-eb6e8 admin-sm-p-4-18845 admin-background-slate-900-60-17b6d admin-backdrop-blur-xs-1839a animate-in fade-in admin-duration-150-233c0"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="admin-width-full-6da6a admin-max-width-md-9794a admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-border-radius-2xl-68f2d admin-border-ca6bc admin-border-slate-200-52f4d admin-dark-border-slate-800-2072c admin-box-shadow-2xl-14e46 admin-overflow-hidden-2cd02 animate-in zoom-in-95 admin-duration-150-233c0 admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4"
        style={{ width: "calc(100% - 24px)", maxWidth: "460px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-padding-4-8e634 admin-sm-p-5-f704b admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c admin-display-flex-60fbb admin-align-items-start-60541 admin-justify-content-between-8ef22">
          <div>
            <h3 className={`admin-font-size-base-4ee73 admin-font-bold-69450 ${isDangerous ? "admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de" : "admin-text-color-slate-900-f5f13 admin-dark-text-white-889e4"}`}>
              {title}
            </h3>
            <p className="admin-margin-top-1-b6b02 admin-font-size-xs-35909 admin-text-color-slate-500-30426 admin-dark-text-slate-400-cc027 admin-leading-relaxed-6b189">{message}</p>
          </div>
          <button
            onClick={handleClose}
            className="admin-width-7-cbbf9 admin-height-7-d0a52 admin-border-radius-lg-5f22e admin-background-slate-100-34d54 admin-dark-bg-slate-800-16ce4 admin-hover-bg-slate-200-70656 admin-dark-hover-bg-slate-700-dff06 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-text-color-slate-400-8d44c admin-hover-text-slate-600-51506 admin-dark-hover-text-white-48a4d admin-font-size-sm-fc747 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-shrink-0-012fb"
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        {requireReason && (
          <div className="admin-padding-4-8e634 admin-sm-p-5-f704b admin-background-slate-50-f97e9 admin-dark-bg-slate-900-50-0ffcb admin-border-b-65fdb admin-border-slate-100-e4888 admin-dark-border-slate-800-2072c">
            <label className="admin-display-block-0214b admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-margin-bottom-1-5-d7c13 admin-uppercase-117ec admin-tracking-wider-09ace">
              Reason <span className="admin-text-color-rose-600-595fc">*</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError("");
              }}
              placeholder={reasonPlaceholder}
              className="admin-width-full-6da6a admin-padding-2-5-9fe52 admin-font-size-xs-35909 admin-background-white-5e10c admin-dark-bg-slate-800-16ce4 admin-border-ca6bc admin-border-slate-300-85684 admin-dark-border-slate-700-30fb7 admin-border-radius-lg-5f22e admin-focus-outline-none-55d04 admin-focus-ring-1-0f3af admin-focus-ring-purple-600-7414a admin-transition-all-0fe7d admin-text-color-slate-800-c6979 admin-dark-text-slate-100-e1d41 admin-placeholder-slate-400-b2ee5"
            />
            {error && <p className="admin-margin-top-1-5-aac62 admin-font-size-xs-35909 admin-font-medium-2689f admin-text-color-rose-600-595fc admin-dark-text-rose-400-897de">{error}</p>}
          </div>
        )}

        <div className="admin-padding-4-8e634 admin-background-white-5e10c admin-dark-bg-131b2e-90728 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-end-77c08 admin-gap-2-5-7e9a2">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="admin-padding-inline-4-f0fae admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-font-medium-2689f admin-text-color-slate-700-bcbca admin-dark-text-slate-300-ca110 admin-hover-bg-slate-100-f3653 admin-dark-hover-bg-slate-800-5268e admin-border-radius-lg-5f22e admin-border-ca6bc admin-border-slate-300-85684 admin-dark-border-slate-700-30fb7 admin-transition-colors-ceb69 admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`admin-padding-inline-4-f0fae admin-padding-block-2-03b4d admin-font-size-xs-35909 admin-font-bold-69450 admin-text-color-white-72a4c admin-border-radius-lg-5f22e admin-transition-all-0fe7d admin-cursor-pointer-34516 admin-disabled-opacity-50-b29d8 admin-box-shadow-xs-cef5b ${
              isDangerous
                ? "admin-background-rose-600-25f65 admin-hover-bg-rose-700-498fa admin-active-bg-rose-800-ad27e"
                : "admin-background-emerald-600-0e4e3 admin-hover-bg-emerald-700-5e6d7 admin-active-bg-emerald-800-df3ce"
            }`}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
