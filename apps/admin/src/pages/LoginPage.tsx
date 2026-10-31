import React, { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff, ShoppingCart, ArrowRight } from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/ToastContext";

export interface LoginPageProps {
  onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const { login } = useAdminAuth();
  const { toast } = useToast();

  const [identifier, setIdentifier] = useState(() => {
    try {
      return localStorage.getItem("MohallShop_admin_remember_user") || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return !!localStorage.getItem("MohallShop_admin_remember_user");
    } catch {
      return false;
    }
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForgotNotice, setShowForgotNotice] = useState(false);

  useEffect(() => {
    if (rememberMe && identifier.trim()) {
      try {
        localStorage.setItem("MohallShop_admin_remember_user", identifier.trim());
      } catch { }
    } else if (!rememberMe) {
      try {
        localStorage.removeItem("MohallShop_admin_remember_user");
      } catch { }
    }
  }, [rememberMe, identifier]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError("Please enter your administrator email or username and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await login(identifier.trim(), password);
      toast.success("Welcome back! Signed into MohallaShop Control Center.");
      onLoginSuccess();
    } catch (err: any) {
      setError(
        err.message ||
        "Invalid administrator credentials. Please check your email/username and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-min-height-screen-79334 admin-width-full-6da6a admin-background-050816-7e673 admin-text-color-white-72a4c admin-display-flex-60fbb admin-flex-col-8ddde admin-justify-content-center-86843 admin-align-items-center-3960f admin-padding-inline-4-f0fae admin-padding-block-8-a1f61 admin-relative-d8997 admin-overflow-hidden-2cd02 admin-selection-bg-8b5cf6-4b93a admin-selection-text-white-da0f2">
      {/* ─── Ambient Glow & Abstract Curved Lines Background ─── */}
      <div className="admin-absolute-da4db admin-inset-0-7b7df admin-pointer-events-none-a4326 admin-overflow-hidden-2cd02">
        {/* Deep blue/cyan ambient glow (top-right) */}
        <div className="admin-absolute-da4db admin-top-32-e0f78 admin-right-32-fa553 admin-width-520px-c7910 admin-height-520px-14ed7 admin-background-0284c7-20-d6699 admin-border-radius-full-ac204 admin-blur-130px-ce891" />

        {/* Vibrant purple/violet ambient glow (bottom-left) */}
        <div className="admin-absolute-da4db admin-bottom-36-45234 admin-left-36-c49c5 admin-width-560px-11863 admin-height-560px-bb62c admin-background-7c3aed-22-11bc7 admin-border-radius-full-ac204 admin-blur-140px-f8664" />

        {/* Center subtle glow */}
        <div className="admin-absolute-da4db admin-top-1-2-d694b admin-left-1-2-e6327 admin-translate-x-1-2-efaa0 admin-translate-y-1-2-36b38 admin-width-600px-c1f17 admin-height-600px-3a83b admin-background-6366f1-10-dd86a admin-border-radius-full-ac204 admin-blur-150px-5f752" />

        {/* Abstract Curved Gradient Light Lines (as in visual reference) */}
        <svg
          className="admin-absolute-da4db admin-inset-0-7b7df admin-width-full-6da6a admin-height-full-668b2 admin-opacity-40-2a2db admin-mix-blend-screen-b2780"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          viewBox="0 0 1440 900"
          fill="none"
        >
          <path
            d="M-100,750 C300,680 500,250 850,200 C1200,150 1400,450 1600,400"
            stroke="url(#blueArc)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M-50,850 C250,780 400,320 800,280 C1200,240 1350,550 1550,500"
            stroke="url(#purpleArc)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M200,-100 C450,250 850,200 1150,550 C1350,780 1550,850 1650,950"
            stroke="url(#cyanArc)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="purpleArc" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0" />
              <stop offset="50%" stopColor="#C084FC" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="blueArc" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
              <stop offset="50%" stopColor="#60A5FA" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="cyanArc" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818CF8" stopOpacity="0" />
              <stop offset="50%" stopColor="#A855F7" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* ─── Super Admin Login Container: Direct background on Mobile (no box), sleek glassmorphism card on Desktop (matching reference 2) ─── */}
      <div className="admin-width-full-6da6a admin-max-width-400px-7b17b admin-sm-max-w-460px-d7437 admin-md-max-w-480px-e1fbb admin-z-10-23681 admin-relative-d8997">
        <div className="admin-width-full-6da6a admin-padding-1-eb6a3 admin-min-360px-p-2-0dc15 admin-sm-p-9-304ab admin-md-p-10-42217 admin-transition-all-0fe7d admin-duration-300-78905 admin-relative-d8997 admin-border-radius-none-0c5e9 admin-sm-rounded-28px-1b9e0 admin-border-0-119b2 admin-sm-border-cbe9c admin-border-transparent-521fa admin-sm-border-rgba-139-92-246-0-28-94818 admin-background-transparent-7f19c admin-sm-bg-gradient-to-b-8b2de admin-sm-from-rgba-16-24-52-0-7-f5fa5 admin-sm-to-rgba-9-14-34-0-85-72452 admin-sm-backdrop-blur-2xl-240ac admin-box-shadow-none-ad47d admin-sm-shadow-0-25px-65px-15px-rgba-0-0-0-0--4a4a5">
          {/* Card Header */}
          <div className="admin-text-color-center-ca6bf admin-display-flex-60fbb admin-flex-col-8ddde admin-align-items-center-3960f">
            {/* Logo App Icon */}
            <div
              className="admin-width-14-7e74e admin-height-14-73a13 admin-sm-w-16-4b8ad admin-sm-h-16-28e27 admin-border-radius-2xl-68f2d admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-box-shadow-lg-06bbb admin-box-shadow-8b5cf6-35-3943f admin-margin-bottom-3-5-72418 admin-transition-transform-eadef admin-hover-scale-105-d6983 admin-duration-200-625a4"
              style={{
                background: "linear-gradient(135deg, #A855F7 0%, #7C3AED 50%, #3B82F6 100%)",
                boxShadow: "0 10px 25px -5px rgba(139, 92, 246, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.4)",
              }}
            >
              <ShoppingCart className="admin-width-7-cbbf9 admin-height-7-d0a52 admin-sm-w-8-eace7 admin-sm-h-8-4a01f admin-text-color-white-72a4c admin-stroke-2-2-891ae" />
            </div>

            {/* Brand Title: MohallaShop */}
            <h1 className="admin-font-size-2xl-3febe admin-sm-text-28px-89de1 admin-font-extrabold-0ce2a admin-tracking-tight-1d7f2 admin-text-color-white-72a4c admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-gap-0-5-a3899">
              <span>Mohalla</span>
              <span className="admin-font-size-c084fc-d0d17">Shop</span>
            </h1>

            {/* Subtitle: SUPER ADMIN CONTROL CENTER */}
            <div className="admin-font-size-10px-1dc57 admin-sm-text-11px-82a41 admin-font-bold-69450 admin-font-size-60a5fa-00ebe admin-tracking-0-24em-a9933 admin-uppercase-117ec admin-margin-top-1-b6b02">
              Super Admin Control Center
            </div>

            {/* Subtle Divider Line with Center Dot */}
            <div className="admin-width-24-69da7 admin-height-1px-559fc admin-background-gradient-to-r-6ae7d admin-from-transparent-bbb26 admin-via-818cf8-60-cb917 admin-to-transparent-0fe2b admin-margin-inline-auto-0e12d admin-margin-block-3-f9ff4 admin-relative-d8997 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843">
              <div className="admin-width-1-5-c696a admin-height-1-5-095ac admin-border-radius-full-ac204 admin-background-818cf8-49ad7 admin-box-shadow-0-0-8px-818cf8-43e34" />
            </div>

            {/* Description */}
            <p className="admin-font-size-11px-d058c admin-sm-text-xs-87ca8 admin-text-color-slate-400-8d44c admin-text-color-center-ca6bf admin-max-width-280px-dd644 admin-sm-max-w-xs-0ab0c admin-leading-relaxed-6b189">
              Sign in to access the super admin dashboard and manage the entire marketplace.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="admin-margin-top-6-31f25 admin-vertical-space-4-3e7ce">
            {/* Error Message */}
            {error && (
              <div className="admin-padding-3-eb6e8 admin-border-radius-xl-a217b admin-background-rose-950-40-015dc admin-border-ca6bc admin-border-rose-500-30-e9a64 admin-font-size-xs-35909 admin-text-color-rose-300-f554f admin-display-flex-60fbb admin-align-items-start-60541 admin-gap-2-77a2a animate-fadeIn">
                <span className="admin-shrink-0-012fb admin-font-size-sm-fc747">⚠️</span>
                <span className="admin-flex-1-36e57 admin-leading-snug-e25ca">{error}</span>
              </div>
            )}

            {/* Forgot Password Notice */}
            {showForgotNotice && (
              <div className="admin-padding-3-eb6e8 admin-border-radius-xl-a217b admin-background-8b5cf6-15-f52fc admin-border-ca6bc admin-border-8b5cf6-35-a7cae admin-font-size-xs-35909 admin-text-color-purple-200-345a3 animate-fadeIn">
                <strong>Credential Recovery:</strong> Please contact primary Super Admin (
                <a
                  href="mailto:bhanupratapjonwar@gmail.com"
                  className="admin-underline-c82b6 admin-text-color-purple-300-af79f admin-font-semibold-e83a7 admin-hover-text-white-b5a12"
                >
                  bhanupratapjonwar@gmail.com
                </a>
                ) to reset master access credentials.
              </div>
            )}

            {/* Administrator Email / Username Input */}
            <div>
              <label className="admin-display-block-0214b admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-300-02d45 admin-margin-bottom-1-5-d7c13 admin-tracking-wide-8baf1">
                Administrator Email / Username
              </label>
              <div className="admin-relative-d8997 admin-display-flex-60fbb admin-align-items-center-3960f">
                <Mail className="admin-width-4-dc797 admin-height-4-11e59 admin-text-color-slate-400-8d44c admin-absolute-da4db admin-left-3-5-6155d admin-pointer-events-none-a4326" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Enter your email or username"
                  required
                  autoComplete="username"
                  className="admin-width-full-6da6a admin-padding-left-10-e6038 admin-padding-right-3-5-0d258 admin-padding-block-3-1b2d5 admin-font-size-xs-35909 admin-sm-text-sm-e2327 admin-background-080d21-90-8e13f admin-border-ca6bc admin-border-slate-700-70-bdbe3 admin-border-radius-xl-a217b admin-text-color-white-72a4c admin-placeholder-slate-500-64f4f admin-focus-outline-none-55d04 admin-focus-border-8b5cf6-44326 admin-focus-ring-1-0f3af admin-focus-ring-8b5cf6-4c77b admin-transition-all-0fe7d"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-margin-bottom-1-5-d7c13">
                <label className="admin-display-block-0214b admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-text-color-slate-300-02d45 admin-tracking-wide-8baf1">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotNotice((prev) => !prev)}
                  className="admin-font-size-xs-35909 admin-font-semibold-e83a7 admin-font-size-a855f7-6c3d7 admin-hover-text-c084fc-66798 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="admin-relative-d8997 admin-display-flex-60fbb admin-align-items-center-3960f">
                <Lock className="admin-width-4-dc797 admin-height-4-11e59 admin-text-color-slate-400-8d44c admin-absolute-da4db admin-left-3-5-6155d admin-pointer-events-none-a4326" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="admin-width-full-6da6a admin-padding-left-10-e6038 admin-padding-right-10-b7003 admin-padding-block-3-1b2d5 admin-font-size-xs-35909 admin-sm-text-sm-e2327 admin-background-080d21-90-8e13f admin-border-ca6bc admin-border-slate-700-70-bdbe3 admin-border-radius-xl-a217b admin-text-color-white-72a4c admin-placeholder-slate-500-64f4f admin-focus-outline-none-55d04 admin-focus-border-8b5cf6-44326 admin-focus-ring-1-0f3af admin-focus-ring-8b5cf6-4c77b admin-transition-all-0fe7d"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="admin-absolute-da4db admin-right-3-5-1ecdc admin-text-color-slate-400-8d44c admin-hover-text-slate-200-0d5d1 admin-transition-colors-ceb69 admin-cursor-pointer-34516"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="admin-width-4-dc797 admin-height-4-11e59" /> : <Eye className="admin-width-4-dc797 admin-height-4-11e59" />}
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-padding-top-0-5-087ea">
              <label className="admin-display-flex-60fbb admin-align-items-center-3960f admin-gap-2-77a2a admin-cursor-pointer-34516 admin-select-none-7f691">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="admin-width-4-dc797 admin-height-4-11e59 admin-border-radius-07389 admin-background-080d21-cb09a admin-border-slate-700-bdf29 admin-font-size-8b5cf6-21b5c admin-focus-ring-8b5cf6-4c77b admin-focus-ring-offset-0-91930 admin-accent-8b5cf6-b55f0 admin-cursor-pointer-34516"
                />
                <span className="admin-font-size-xs-35909 admin-text-color-slate-300-02d45 admin-font-medium-2689f">Remember me</span>
              </label>
            </div>

            {/* Primary Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="admin-width-full-6da6a admin-margin-top-3-eccd1 admin-padding-block-3-5-69e76 admin-padding-inline-4-f0fae admin-border-radius-xl-a217b admin-background-gradient-to-r-6ae7d admin-from-8b5cf6-a1250 admin-via-6366f1-1c2da admin-to-3b82f6-1e04c admin-hover-from-7c3aed-7b2ba admin-hover-via-4f46e5-50865 admin-hover-to-2563eb-481d5 admin-active-scale-0-99-7b186 admin-text-color-white-72a4c admin-font-bold-69450 admin-font-size-sm-fc747 admin-sm-text-base-9bcf4 admin-box-shadow-lg-06bbb admin-box-shadow-8b5cf6-30-f547c admin-hover-shadow-8b5cf6-45-b8d8b admin-disabled-opacity-50-b29d8 admin-transition-all-0fe7d admin-duration-200-625a4 admin-cursor-pointer-34516 admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-center-86843 admin-gap-2-77a2a"
            >
              {loading ? (
                <>
                  <span className="admin-width-4-dc797 admin-height-4-11e59 admin-border-2-65935 admin-border-white-30-0f9b8 admin-border-t-white-9fd93 admin-border-radius-full-ac204 admin-animate-spin-afbdd" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="admin-width-4-dc797 admin-height-4-11e59 admin-stroke-2-5-292e1" />
                </>
              )}
            </button>
          </form>

          {/* Footer inside card */}
          <div className="admin-width-full-6da6a admin-height-1px-559fc admin-background-slate-800-80-4f603 admin-margin-block-5-2611c" />
          <div className="admin-display-flex-60fbb admin-align-items-center-3960f admin-justify-content-between-8ef22 admin-font-size-10px-1dc57 admin-text-color-slate-500-30426 admin-font-medium-2689f admin-tracking-wide-8baf1">
            <span>© 2026 MohallaShop. All rights reserved.</span>
            <span>Version 1.0.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};
