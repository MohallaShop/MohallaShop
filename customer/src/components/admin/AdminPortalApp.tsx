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
      className={`mohallashop-admin-portal adminadminportalapp__container-001 ${
        resolvedTheme === "dark" ? "adminadminportalapp__container-002" : "adminadminportalapp__container-003"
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

