import React, { useState, type ReactNode } from "react";
import { apiVerifySitePassword } from "@/lib/api";
import ownerProfileImg from "@/imports/owner_profile.jpg";

interface SitePasswordGateProps {
  children: ReactNode;
}

const STORAGE_KEY = "MohallShop_site_access";
const REQUIRED_PASSWORD = import.meta.env.VITE_SITE_PASSWORD;

export default function SitePasswordGate({ children }: SitePasswordGateProps) {
  // Check if session already has valid site access for the current browser session
  const [isAuthorized, setIsAuthorized] = useState<boolean>(() => {
    try {
      if (!REQUIRED_PASSWORD) return true;
      return sessionStorage.getItem(STORAGE_KEY) === "granted";
    } catch {
      return !REQUIRED_PASSWORD;
    }
  });

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // If already unlocked for this browser session, render website directly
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
      // 1. Direct validation against configured client variable if provided
      if (REQUIRED_PASSWORD && cleanPassword === REQUIRED_PASSWORD) {
        try {
          sessionStorage.setItem(STORAGE_KEY, "granted");
        } catch {
          // Fallback if sessionStorage is restricted
        }
        setIsAuthorized(true);
        return;
      }

      // 2. Validate via backend / Supabase Edge function verify route
      const result = await apiVerifySitePassword(cleanPassword);

      if (result.success) {
        try {
          sessionStorage.setItem(STORAGE_KEY, "granted");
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
    <div className="sitepasswordgate__layout-001">
      {/* MohallShop Ambient Brand Background Glows */}
      <div className="sitepasswordgate__pill-001" />
      <div className="sitepasswordgate__pill-002" />

      {/* Main Card Container */}
      <div className="sitepasswordgate__container-001">
        {/* Owner Profile Section */}
        <div className="sitepasswordgate__layout-002">
          <div className="sitepasswordgate__pill-003">
            <img
              src={ownerProfileImg}
              alt="Bhanu Pratap Jonwar"
              className="sitepasswordgate__image-001"
            />
          </div>
          <h2 className="sitepasswordgate__heading-001">
            Bhanu Pratap Jonwar
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="sitepasswordgate__form-001">
          <div>
            <div className="sitepasswordgate__container-002">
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
                className={`sitepasswordgate__form-field-001 ${error
                    ? "sitepasswordgate__form-field-002"
                    : "sitepasswordgate__form-field-003"
                  }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="sitepasswordgate__action-button-001"
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg className="sitepasswordgate__icon-001" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                ) : (
                  <svg className="sitepasswordgate__icon-001" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="sitepasswordgate__copy-001 animate-fade-in"
              >
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            className="sitepasswordgate__action-button-002"
          >
            {isVerifying ? (
              <>
                <svg className="sitepasswordgate__icon-002" viewBox="0 0 24 24" fill="none">
                  <circle className="sitepasswordgate__circle-001" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="sitepasswordgate__path-001" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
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
