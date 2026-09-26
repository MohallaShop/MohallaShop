import React, { useState, type ReactNode } from "react";
import { apiVerifySitePassword } from "@/lib/api";
import ownerProfileImg from "@/imports/owner_profile.jpg";

interface SitePasswordGateProps {
  children: ReactNode;
}

const STORAGE_KEY = "mohallamart_site_access";
const REQUIRED_PASSWORD = import.meta.env.VITE_SITE_PASSWORD;

export default function SitePasswordGate({ children }: SitePasswordGateProps) {
  const isLocalhost =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname.endsWith(".localhost"));

  const isDev = Boolean(import.meta.env.DEV || isLocalhost);

  // If VITE_SITE_PASSWORD is not configured, or if running in local dev,
  // pass through directly without flashing or blocking
  const isGateConfigured = Boolean(
    !isDev &&
      REQUIRED_PASSWORD &&
      typeof REQUIRED_PASSWORD === "string" &&
      REQUIRED_PASSWORD.trim().length > 0
  );

  // Check if session already has valid site access for the current browser session
  const [isAuthorized, setIsAuthorized] = useState<boolean>(() => {
    if (!isGateConfigured) return true;
    try {
      return sessionStorage.getItem(STORAGE_KEY) === "granted";
    } catch {
      return false;
    }
  });

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  // If gate is not configured or already unlocked for this session, render website directly
  if (!isGateConfigured || isAuthorized) {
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
      if (REQUIRED_PASSWORD && cleanPassword === REQUIRED_PASSWORD) {
        try {
          sessionStorage.setItem(STORAGE_KEY, "granted");
        } catch {
          // Fallback if sessionStorage is restricted
        }
        setIsAuthorized(true);
        return;
      }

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
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#0F0C20] relative overflow-hidden font-sans antialiased select-none">
      {/* MohallaMart Ambient Brand Background Glows */}
      <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-[#5B21F5]/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />

      {/* Main Card Container */}
      <div className="relative z-10 w-full max-w-sm bg-[rgba(26,20,56,0.88)] backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-[#7C6FA0]/25 p-6 sm:p-8 shadow-2xl text-center space-y-6">
        {/* Owner Profile Section */}
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-b from-[#7C3AED] to-[#5B21F5] shadow-lg shadow-[#5B21F5]/30 mb-3.5">
            <img
              src={ownerProfileImg}
              alt="Bhanu Pratap Jonwar"
              className="w-full h-full rounded-full object-cover object-[center_18%]"
            />
          </div>
          <h2 className="text-lg sm:text-xl font-bold font-display text-white tracking-wide">
            Bhanu Pratap Jonwar
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <input
              id="site-access-password"
              type="password"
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
              className={`w-full px-3.5 py-3 text-sm rounded-xl bg-[#0F0C20]/80 text-white placeholder-[#7C6FA0] border outline-none transition-all ${
                error
                  ? "border-rose-500 focus:border-rose-500 ring-1 ring-rose-500/30"
                  : "border-[#7C6FA0]/30 focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/30"
              }`}
            />

            {error && (
              <p
                role="alert"
                className="text-xs font-semibold text-rose-400 mt-2 text-center animate-fade-in"
              >
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            className="w-full py-3 px-4 rounded-xl font-display font-extrabold text-sm text-white bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4A17D4] active:scale-[0.99] transition-all duration-150 cursor-pointer shadow-lg shadow-[#5B21F5]/30 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isVerifying ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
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
