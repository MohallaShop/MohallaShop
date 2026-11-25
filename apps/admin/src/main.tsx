import SitePasswordGate from "../../../src/components/SitePasswordGate";
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { AdminAuthProvider } from "./context/AdminAuthContext";
import { ToastProvider } from "./context/ToastContext";
import { ThemeProvider } from "./context/ThemeContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider>
      <AdminAuthProvider>
        <ToastProvider>
          <SitePasswordGate><App /></SitePasswordGate>
        </ToastProvider>
      </AdminAuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);
