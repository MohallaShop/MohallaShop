import React, { useState, type ReactNode } from "react";

interface SitePasswordGateProps {
  children: ReactNode;
}

const STORAGE_KEY = "mohallamart_site_access";
// Read the shared secret password from Vite's client-side environment variable
const REQUIRED_PASSWORD = import.meta.env.VITE_SITE_PASSWORD;

export default function SitePasswordGate({ children }: SitePasswordGateProps) {
  // If VITE_SITE_PASSWORD is not configured, pass through without blocking
  const isGateConfigured = Boolean(
    REQUIRED_PASSWORD && typeof REQUIRED_PASSWORD === "string" && REQUIRED_PASSWORD.trim().length > 0
  );

  const [isAuthorized, setIsAuthorized] = useState<boolean>(() => {
    if (!isGateConfigured) return true;
    try {
      return sessionStorage.getItem(STORAGE_KEY) === "granted";
    } catch {
      return false;
    }
  });

  const [passwordInput, setPasswordInput] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // If gate is not configured or already unlocked for this session, render children
  if (!isGateConfigured || isAuthorized) {
    return <>{children}</>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!passwordInput) {
      setErrorMessage("Please enter the access password.");
      return;
    }

    if (passwordInput === REQUIRED_PASSWORD) {
      try {
        sessionStorage.setItem(STORAGE_KEY, "granted");
      } catch {
        // Gracefully handle environments with restricted storage
      }
      setIsAuthorized(true);
    } else {
      setErrorMessage("Incorrect password. Please try again.");
      setPasswordInput("");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0F0C20",
        backgroundImage: "radial-gradient(ellipse at 50% 30%, #20134D 0%, #0F0C20 70%)",
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        padding: "20px",
        color: "#FAF9FF",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "380px",
          background: "rgba(26, 20, 56, 0.85)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(124, 111, 160, 0.25)",
          borderRadius: "20px",
          padding: "32px 24px",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.45)",
          textAlign: "center",
        }}
      >
        {/* Lock Icon Badge */}
        <div
          style={{
            width: "52px",
            height: "52px",
            margin: "0 auto 16px",
            background: "linear-gradient(135deg, #7C3AED, #5B21F5)",
            borderRadius: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "22px",
            boxShadow: "0 8px 20px rgba(91, 33, 245, 0.35)",
          }}
        >
          🔒
        </div>

        <h1
          style={{
            fontSize: "19px",
            fontWeight: 700,
            margin: "0 0 6px",
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
          }}
        >
          Access Restricted
        </h1>

        <p
          style={{
            fontSize: "13px",
            color: "#A79BC8",
            margin: "0 0 22px",
            lineHeight: 1.4,
          }}
        >
          Enter the access password to view the site.
        </p>

        <form onSubmit={handleSubmit} style={{ textAlign: "left" }}>
          <div style={{ marginBottom: "16px" }}>
            <label
              htmlFor="site-gate-password"
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: 600,
                color: "#D4CEF2",
                marginBottom: "8px",
              }}
            >
              Access Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                id="site-gate-password"
                type={showPassword ? "text" : "password"}
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Enter access password"
                autoFocus
                autoComplete="current-password"
                style={{
                  width: "100%",
                  padding: "11px 42px 11px 13px",
                  fontSize: "14px",
                  borderRadius: "12px",
                  border: errorMessage
                    ? "1.5px solid #EF4444"
                    : "1.5px solid rgba(124, 111, 160, 0.35)",
                  background: "rgba(15, 12, 32, 0.7)",
                  color: "#FFFFFF",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "#A79BC8",
                  cursor: "pointer",
                  fontSize: "12px",
                  padding: "4px 6px",
                }}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errorMessage && (
              <p
                role="alert"
                style={{
                  fontSize: "12px",
                  color: "#F87171",
                  margin: "8px 0 0",
                  fontWeight: 500,
                }}
              >
                {errorMessage}
              </p>
            )}
          </div>

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "11px 16px",
              fontSize: "14px",
              fontWeight: 600,
              borderRadius: "12px",
              border: "none",
              background: "linear-gradient(135deg, #7C3AED, #5B21F5)",
              color: "#FFFFFF",
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(91, 33, 245, 0.4)",
            }}
          >
            Unlock Site
          </button>
        </form>
      </div>
    </div>
  );
}
