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
    <div className="admin-login-page__layout-94b0924">
      {/* ─── Ambient Glow & Abstract Curved Lines Background ─── */}
      <div className="admin-login-page__section-921fac8">
        {/* Deep blue/cyan ambient glow (top-right) */}
        <div className="admin-login-page__badge-02b50dc" />

        {/* Vibrant purple/violet ambient glow (bottom-left) */}
        <div className="admin-login-page__badge-2d8267c" />

        {/* Center subtle glow */}
        <div className="admin-login-page__badge-5c8dd7c" />

        {/* Abstract Curved Gradient Light Lines (as in visual reference) */}
        <svg
          className="admin-login-page__icon-949874c"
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
      <div className="admin-login-page__section-cdf5c9a">
        <div className="admin-login-page__panel-ff7fd6d">
          {/* Card Header */}
          <div className="admin-login-page__layout-9ba391e">
            {/* Logo App Icon */}
            <div
              className="admin-login-page__layout-47850c5"
              style={{
                background: "linear-gradient(135deg, #A855F7 0%, #7C3AED 50%, #3B82F6 100%)",
                boxShadow: "0 10px 25px -5px rgba(139, 92, 246, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.4)",
              }}
            >
              <ShoppingCart className="admin-login-page__shoppingcart-bafcedc" />
            </div>

            {/* Brand Title: MohallaShop */}
            <h1 className="admin-login-page__heading-eef4971">
              <span>Mohalla</span>
              <span className="admin-login-page__text-b29e5d8">Shop</span>
            </h1>

            {/* Subtitle: SUPER ADMIN CONTROL CENTER */}
            <div className="admin-login-page__section-89d94bd">
              Super Admin Control Center
            </div>

            {/* Subtle Divider Line with Center Dot */}
            <div className="admin-login-page__layout-f958725">
              <div className="admin-login-page__badge-7903606" />
            </div>

            {/* Description */}
            <p className="admin-login-page__body-text-a70be83">
              Sign in to access the super admin dashboard and manage the entire marketplace.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="admin-login-page__form-ae14191">
            {/* Error Message */}
            {error && (
              <div className="admin-login-page__layout-ff9b9d2 ">
                <span className="admin-login-page__text-637a840">⚠️</span>
                <span className="admin-login-page__text-69b7c9f">{error}</span>
              </div>
            )}

            {/* Forgot Password Notice */}
            {showForgotNotice && (
              <div className="admin-login-page__panel-3649082 ">
                <strong>Credential Recovery:</strong> Please contact primary Super Admin (
                <a
                  href="mailto:bhanupratapjonwar@gmail.com"
                  className="admin-login-page__link-aa6e3e8"
                >
                  bhanupratapjonwar@gmail.com
                </a>
                ) to reset master access credentials.
              </div>
            )}

            {/* Administrator Email / Username Input */}
            <div>
              <label className="admin-login-page__field-label-58a9b10">
                Administrator Email / Username
              </label>
              <div className="admin-login-page__layout-b86a625">
                <Mail className="admin-login-page__mail-b89128f" />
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
                  className="admin-login-page__field-a42871f"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <div className="admin-login-page__layout-a94aee7">
                <label className="admin-login-page__field-label-946e635">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotNotice((prev) => !prev)}
                  className="admin-login-page__action-c71101d"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="admin-login-page__layout-b86a625">
                <Lock className="admin-login-page__lock-12e8f30" />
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
                  className="admin-login-page__field-1b90fa6"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="admin-login-page__action-2d7f55d"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="admin-login-page__eyeoff-a7c8a75" /> : <Eye className="admin-login-page__eye-0afef4f" />}
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="admin-login-page__layout-bc6ca8c">
              <label className="admin-login-page__field-label-b16921c">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="admin-login-page__field-c9304e4"
                />
                <span className="admin-login-page__text-d2642e1">Remember me</span>
              </label>
            </div>

            {/* Primary Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="admin-login-page__action-dcd8107"
            >
              {loading ? (
                <>
                  <span className="admin-login-page__badge-45ad255" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="admin-login-page__arrowright-a29adde" />
                </>
              )}
            </button>
          </form>

          {/* Footer inside card */}
          <div className="admin-login-page__section-3664f79" />
          <div className="admin-login-page__layout-2855673">
            <span>© 2026 MohallaShop. All rights reserved.</span>
            <span>Version 1.0.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};
