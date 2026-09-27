import React from "react";
import { App as AdminInnerApp } from "@admin/App";
import { AdminAuthProvider } from "@admin/context/AdminAuthContext";
import { ToastProvider } from "@admin/context/ToastContext";
import { ThemeProvider, useTheme } from "@admin/context/ThemeContext";
import "@admin/index.css";

const AdminPortalContainer: React.FC = () => {
  const { resolvedTheme } = useTheme();

  return (
    <div
      data-theme={resolvedTheme}
      className={`mohallashop-admin-portal min-h-screen transition-colors duration-200 ${
        resolvedTheme === "dark" ? "dark bg-[#0B0F19] text-slate-100" : "bg-[#F8F9FD] text-[#1E1B4B]"
      }`}
    >
      <AdminAuthProvider>
        <ToastProvider>
          <AdminInnerApp />
        </ToastProvider>
      </AdminAuthProvider>
    </div>
  );
};

export const AdminPortalApp: React.FC = () => {
  return (
    <ThemeProvider>
      <AdminPortalContainer />
    </ThemeProvider>
  );
};

export default AdminPortalApp;

