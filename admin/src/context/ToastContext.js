import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useContext, useState, useCallback } from "react";
const ToastContext = createContext(undefined);
export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);
    const addToast = useCallback((type, message) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts((prev) => [...prev, { id, type, message }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4000);
    }, []);
    const toast = {
        success: (msg) => addToast("success", msg),
        error: (msg) => addToast("error", msg),
        info: (msg) => addToast("info", msg),
        warning: (msg) => addToast("warning", msg),
    };
    return (_jsxs(ToastContext.Provider, { value: { toast }, children: [children, _jsx("div", { className: "admin-toast-context__layout-8cb14e7", children: toasts.map((t) => (_jsxs("div", { className: `admin-toast-context__layout-ecbb0f8 ${t.type === "success"
                        ? "admin-toast-context__section-3f2289d"
                        : t.type === "error"
                            ? "admin-toast-context__section-8d82ea9"
                            : t.type === "warning"
                                ? "admin-toast-context__section-79a613c"
                                : "admin-toast-context__section-9a7c96a"}`, children: [_jsx("span", { children: t.message }), _jsx("button", { onClick: () => setToasts((prev) => prev.filter((item) => item.id !== t.id)), className: "admin-toast-context__action-39a952f", children: "\u2715" })] }, t.id))) })] }));
};
export function useToast() {
    const context = useContext(ToastContext);
    if (!context)
        throw new Error("useToast must be used within ToastProvider");
    return context;
}
