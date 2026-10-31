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
      className="admin-confirm-dialog__layout-15678db"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="admin-confirm-dialog__panel-c6c7d83"
        style={{ width: "calc(100% - 24px)", maxWidth: "460px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-confirm-dialog__layout-8c644c2">
          <div>
            <h3 className={`admin-confirm-dialog__heading-fcfde0c ${isDangerous ? "admin-confirm-dialog__heading-1b11774" : "admin-confirm-dialog__heading-26d3c50"}`}>
              {title}
            </h3>
            <p className="admin-confirm-dialog__body-text-53c505b">{message}</p>
          </div>
          <button
            onClick={handleClose}
            className="admin-confirm-dialog__action-976d846"
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        {requireReason && (
          <div className="admin-confirm-dialog__section-44b32c4">
            <label className="admin-confirm-dialog__field-label-4f39a79">
              Reason <span className="admin-confirm-dialog__text-61297ea">*</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError("");
              }}
              placeholder={reasonPlaceholder}
              className="admin-confirm-dialog__field-fe1a5bf"
            />
            {error && <p className="admin-confirm-dialog__body-text-095423d">{error}</p>}
          </div>
        )}

        <div className="admin-confirm-dialog__layout-69ff370">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="admin-confirm-dialog__action-bb2d2e7"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`admin-confirm-dialog__action-2118ce9 ${
              isDangerous
                ? "admin-confirm-dialog__action-be9529b"
                : "admin-confirm-dialog__action-c418462"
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
