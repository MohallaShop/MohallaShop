import React from "react";
import { App as AdminInnerApp } from "@admin/App";
import { AdminAuthProvider } from "@admin/context/AdminAuthContext";
import { ToastProvider } from "@admin/context/ToastContext";
import { ThemeProvider } from "@admin/context/ThemeContext";
import "@admin/index.css";

export const AdminPortalApp: React.FC = () => {
  return (
    <div className="mohallashop-admin-portal min-h-screen bg-[#F8FAFC]">
      <ThemeProvider>
        <AdminAuthProvider>
          <ToastProvider>
            <AdminInnerApp />
          </ToastProvider>
        </AdminAuthProvider>
      </ThemeProvider>
    </div>
  );
};

export default AdminPortalApp;

