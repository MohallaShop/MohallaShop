import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { createPortal } from "react-dom";
export const ConfirmDialog = ({ isOpen, title, message, confirmLabel = "Confirm Action", cancelLabel = "Cancel", isDangerous = false, requireReason = false, reasonPlaceholder = "Provide a clear operational reason...", onConfirm, onCancel, loading = false, }) => {
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");
    if (!isOpen)
        return null;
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
    return createPortal(_jsx("div", { className: "admin-confirm-dialog__layout-15678db", role: "dialog", "aria-modal": "true", children: _jsxs("div", { className: "admin-confirm-dialog__panel-c6c7d83", style: { width: "calc(100% - 24px)", maxWidth: "460px" }, onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "admin-confirm-dialog__layout-8c644c2", children: [_jsxs("div", { children: [_jsx("h3", { className: `admin-confirm-dialog__heading-fcfde0c ${isDangerous ? "admin-confirm-dialog__heading-1b11774" : "admin-confirm-dialog__heading-26d3c50"}`, children: title }), _jsx("p", { className: "admin-confirm-dialog__body-text-53c505b", children: message })] }), _jsx("button", { onClick: handleClose, className: "admin-confirm-dialog__action-976d846", "aria-label": "Close dialog", children: "\u2715" })] }), requireReason && (_jsxs("div", { className: "admin-confirm-dialog__section-44b32c4", children: [_jsxs("label", { className: "admin-confirm-dialog__field-label-4f39a79", children: ["Reason ", _jsx("span", { className: "admin-confirm-dialog__text-61297ea", children: "*" })] }), _jsx("textarea", { rows: 3, value: reason, onChange: (e) => {
                                setReason(e.target.value);
                                if (error)
                                    setError("");
                            }, placeholder: reasonPlaceholder, className: "admin-confirm-dialog__field-fe1a5bf" }), error && _jsx("p", { className: "admin-confirm-dialog__body-text-095423d", children: error })] })), _jsxs("div", { className: "admin-confirm-dialog__layout-69ff370", children: [_jsx("button", { type: "button", onClick: handleClose, disabled: loading, className: "admin-confirm-dialog__action-bb2d2e7", children: cancelLabel }), _jsx("button", { type: "button", onClick: handleConfirm, disabled: loading, className: `admin-confirm-dialog__action-2118ce9 ${isDangerous
                                ? "admin-confirm-dialog__action-be9529b"
                                : "admin-confirm-dialog__action-c418462"}`, children: loading ? "Processing..." : confirmLabel })] })] }) }), document.body);
};
