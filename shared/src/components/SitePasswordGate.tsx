import React, { useEffect, useState, type ReactNode } from "react";
import { apiVerifySitePassword } from "@shared/lib/siteAccess";
import { apiFetch, SITE_TOKEN_KEY } from "@shared/lib/http";
import ownerProfileImg from "@shared/assets/owner_profile.jpg";

interface SitePasswordGateProps {
  children: ReactNode;
}

export default function SitePasswordGate({ children }: SitePasswordGateProps) {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    let active = true;
    const lock = () => { sessionStorage.removeItem(SITE_TOKEN_KEY); setIsAuthorized(false); };
    window.addEventListener("MohallShop:site_locked", lock);
    apiFetch("/api/site-access/status").then(async res => {
      if (!res.ok) throw new Error("Website access service is unavailable.");
      const data = await res.json();
      if (active) setIsAuthorized(data.authorized === true);
    }).catch(() => { if (active) setError("Could not reach the access service. Start the backend and try again."); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; window.removeEventListener("MohallShop:site_locked", lock); };
  }, []);

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // If already unlocked for this browser session, render website directly
  if (checking) return <div role="status" className="p-6 text-center">Checking website access?</div>;
  if (isAuthorized) {
    return <>{children}</>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPassword = password.trim();

    if (!cleanPassword) {
      setError("Please enter the access password.");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      const result = await apiVerifySitePassword(cleanPassword);

      if (result.success && result.token) {
        try {
          sessionStorage.setItem(SITE_TOKEN_KEY, result.token);
        } catch {
          // Fallback if sessionStorage is restricted
        }
        setIsAuthorized(true);
      } else {
        setError(result.error || "Incorrect password. Please try again.");
        setPassword("");
      }
    } catch {
      setError("Incorrect password. Please try again.");
      setPassword("");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(ellipse at 50% 20%, #1a0b2e 0%, #0d0614 70%, #060209 100%)",
        padding: "1.5rem",
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Poppins', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Ambient background glows */}
      <div
        style={{
          position: "absolute",
          top: "15%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "480px",
          height: "480px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(139, 92, 246, 0.22) 0%, rgba(139, 92, 246, 0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Main Glass Card */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          maxWidth: "400px",
          background: "rgba(22, 14, 38, 0.85)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(139, 92, 246, 0.3)",
          borderRadius: "24px",
          padding: "2.25rem 2rem",
          boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px -10px rgba(124, 58, 237, 0.25)",
          textAlign: "center",
        }}
      >
        {/* Owner Profile Avatar */}
        <div style={{ marginBottom: "1.25rem" }}>
          <div
            style={{
              width: "104px",
              height: "104px",
              borderRadius: "50%",
              margin: "0 auto 0.85rem",
              padding: "3px",
              background: "linear-gradient(135deg, #a855f7 0%, #6366f1 100%)",
              boxShadow: "0 8px 24px rgba(168, 85, 247, 0.4)",
              overflow: "hidden",
            }}
          >
            <img
              src={ownerProfileImg}
              alt="Bhanu Pratap Jonwar"
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </div>
          <h2
            style={{
              color: "#ffffff",
              fontSize: "1.25rem",
              fontWeight: 700,
              letterSpacing: "-0.01em",
              margin: "0 0 0.35rem 0",
            }}
          >
            Bhanu Pratap Jonwar
          </h2>
          <nav aria-label="Contact Bhanu Pratap Jonwar" style={{ display: "flex", justifyContent: "center", gap: "0.75rem", margin: "0.75rem 0 1rem" }}>
            <a href="https://www.instagram.com/bhanujonwar" target="_blank" rel="noopener noreferrer" aria-label="Instagram: @bhanujonwar" title="Instagram: @bhanujonwar" style={{ display: "grid", placeItems: "center", width: "44px", height: "44px", borderRadius: "12px", color: "#f9a8d4", background: "rgba(255, 255, 255, 0.08)" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href="mailto:Bhanupratapjonwar@gmail.com" aria-label="Email: Bhanupratapjonwar@gmail.com" title="Bhanupratapjonwar@gmail.com" style={{ display: "grid", placeItems: "center", width: "44px", height: "44px", borderRadius: "12px", color: "#ddd6fe", background: "rgba(255, 255, 255, 0.08)" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 6 9 7 9-7" />
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/bhanupratapjonwar" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn: Bhanu Pratap Jonwar" title="LinkedIn: Bhanu Pratap Jonwar" style={{ display: "grid", placeItems: "center", width: "44px", height: "44px", borderRadius: "12px", color: "#93c5fd", background: "rgba(255, 255, 255, 0.08)" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96C2 21.32 2.69 22 3.55 22h16.9c.86 0 1.55-.68 1.55-1.52V3.52C22 2.68 21.31 2 20.45 2ZM7.93 18.75H4.98V9.2h2.95v9.55ZM6.45 7.9a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12.3 10.85H15.8V14.1c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.73H9.51V9.2h2.83v1.3h.04c.4-.75 1.36-1.55 2.79-1.55 2.99 0 3.58 1.97 3.58 4.53v5.27Z" />
              </svg>
            </a>
          </nav>
          <p
            style={{
              color: "#a78bfa",
              fontSize: "0.825rem",
              margin: 0,
              fontWeight: 400,
            }}
          >
            Enter site password to unlock website
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ marginTop: "1.5rem" }}>
          <div style={{ position: "relative", marginBottom: "0.75rem" }}>
            <input
              id="site-access-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
              placeholder="Enter password"
              autoFocus
              autoComplete="current-password"
              disabled={isVerifying}
              aria-label="Password"
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "0.85rem 3rem 0.85rem 1.1rem",
                background: "rgba(255, 255, 255, 0.08)",
                border: error ? "1.5px solid #ef4444" : "1.5px solid rgba(167, 139, 250, 0.35)",
                borderRadius: "14px",
                color: "#ffffff",
                fontSize: "0.95rem",
                outline: "none",
                transition: "all 0.2s ease",
              }}
              onFocus={(e) => {
                if (!error) e.currentTarget.style.borderColor = "#a855f7";
                e.currentTarget.style.boxShadow = "0 0 0 3px rgba(168, 85, 247, 0.25)";
              }}
              onBlur={(e) => {
                if (!error) e.currentTarget.style.borderColor = "rgba(167, 139, 250, 0.35)";
                e.currentTarget.style.boxShadow = "none";
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              tabIndex={-1}
              style={{
                position: "absolute",
                right: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "#a78bfa",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "4px",
              }}
            >
              {showPassword ? (
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                </svg>
              ) : (
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
          </div>

          {error && (
            <p
              role="alert"
              style={{
                color: "#f87171",
                fontSize: "0.825rem",
                margin: "0 0 0.75rem 0",
                textAlign: "left",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isVerifying}
            style={{
              width: "100%",
              padding: "0.85rem 1.5rem",
              background: "linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)",
              color: "#ffffff",
              border: "none",
              borderRadius: "14px",
              fontWeight: 600,
              fontSize: "0.95rem",
              cursor: isVerifying ? "not-allowed" : "pointer",
              boxShadow: "0 6px 20px rgba(124, 58, 237, 0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              transition: "transform 0.15s ease, box-shadow 0.15s ease",
              opacity: isVerifying ? 0.7 : 1,
            }}
            onMouseEnter={(e) => {
              if (!isVerifying) e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              if (!isVerifying) e.currentTarget.style.transform = "none";
            }}
          >
            {isVerifying ? (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ animation: "spin 1s linear infinite" }}>
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.3" />
                  <path fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>Verifying...</span>
              </>
            ) : (
              <span>Unlock Website</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
