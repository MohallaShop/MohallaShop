import React, { createContext, useContext, useState, useCallback } from "react";

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
}

interface ToastContextType {
  toast: {
    success: (msg: string) => void;
    error: (msg: string) => void;
    info: (msg: string) => void;
    warning: (msg: string) => void;
  };
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((type: "success" | "error" | "info" | "warning", message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const toast = {
    success: (msg: string) => addToast("success", msg),
    error: (msg: string) => addToast("error", msg),
    info: (msg: string) => addToast("info", msg),
    warning: (msg: string) => addToast("warning", msg),
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Toast Render Container */}
      <div className="admin-fixed-7bc55 admin-bottom-4-c1b9b admin-right-4-5a438 admin-z-50-181b2 admin-display-flex-60fbb admin-flex-col-8ddde admin-gap-2-77a2a admin-max-width-sm-2472e admin-pointer-events-none-a4326">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`admin-pointer-events-auto-7d5d4 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-padding-3-5-56796 admin-border-radius-lg-5f22e admin-border-ca6bc admin-font-size-sm-fc747 admin-font-medium-2689f admin-box-shadow-lg-06bbb admin-transition-all-0fe7d animate-in fade-in slide-in-from-bottom-3 admin-duration-200-625a4 ${
              t.type === "success"
                ? "admin-background-emerald-950-90-43e8b admin-text-color-emerald-100-bbb94 admin-border-emerald-700-60-1d9f7"
                : t.type === "error"
                ? "admin-background-rose-950-90-e6ecd admin-text-color-rose-100-c9f6b admin-border-rose-700-60-eb3fb"
                : t.type === "warning"
                ? "admin-background-amber-950-90-65f13 admin-text-color-amber-100-ae5eb admin-border-amber-700-60-f8b8a"
                : "admin-background-slate-900-90-3cfbc admin-text-color-slate-100-fbe16 admin-border-slate-700-bdf29"
            }`}
          >
            <span>{t.message}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              className="admin-margin-left-3-fd9bb admin-font-size-xs-35909 admin-opacity-70-0c67c admin-hover-opacity-100-5da1d admin-cursor-pointer-34516 admin-padding-1-eb6a3"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}
