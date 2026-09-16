import React, { Component, type ErrorInfo, type ReactNode } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import SitePasswordGate from "./components/SitePasswordGate";
import "leaflet/dist/leaflet.css";
import "./styles/index.css";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught runtime error in MohallaMart:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px", fontFamily: "sans-serif", background: "#FAF9FF", color: "#1A1A2E" }}>
          <div style={{ maxWidth: "420px", background: "#fff", border: "1px solid #E4E0F5", borderRadius: "16px", padding: "24px", textAlign: "center", boxShadow: "0 10px 25px rgba(91, 33, 245, 0.08)" }}>
            <div style={{ fontSize: "36px", marginBottom: "12px" }}>🏪</div>
            <h2 style={{ fontSize: "18px", fontWeight: "bold", margin: "0 0 8px" }}>Something went wrong</h2>
            <p style={{ fontSize: "13px", color: "#7C6FA0", margin: "0 0 20px", lineHeight: "1.5" }}>
              MohallaMart encountered a temporary issue. Click below to reload and continue shopping.
            </p>
            <button
              onClick={() => {
                try {
                  localStorage.removeItem("mohallamart.view");
                } catch {}
                window.location.href = "/";
              }}
              style={{ background: "#5B21F5", color: "#fff", border: "none", padding: "10px 24px", borderRadius: "12px", fontSize: "14px", fontWeight: "bold", cursor: "pointer" }}
            >
              Refresh MohallaMart
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <SitePasswordGate>
        <App />
      </SitePasswordGate>
    </ErrorBoundary>
  </React.StrictMode>,
);
