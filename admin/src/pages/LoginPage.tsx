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
      return localStorage.getItem("mohallamart_admin_remember_user") || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return !!localStorage.getItem("mohallamart_admin_remember_user");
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
        localStorage.setItem("mohallamart_admin_remember_user", identifier.trim());
      } catch {}
    } else if (!rememberMe) {
      try {
        localStorage.removeItem("mohallamart_admin_remember_user");
      } catch {}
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
    <div className="min-h-screen w-full bg-[#050816] text-white flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden selection:bg-[#8B5CF6] selection:text-white">
      {/* ─── Ambient Glow & Abstract Curved Lines Background ─── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Deep blue/cyan ambient glow (top-right) */}
        <div className="absolute -top-32 -right-32 w-[520px] h-[520px] bg-[#0284C7]/20 rounded-full blur-[130px]" />

        {/* Vibrant purple/violet ambient glow (bottom-left) */}
        <div className="absolute -bottom-36 -left-36 w-[560px] h-[560px] bg-[#7C3AED]/22 rounded-full blur-[140px]" />

        {/* Center subtle glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#6366F1]/10 rounded-full blur-[150px]" />

        {/* Abstract Curved Gradient Light Lines (as in visual reference) */}
        <svg
          className="absolute inset-0 w-full h-full opacity-40 mix-blend-screen"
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
      <div className="w-full max-w-[400px] sm:max-w-[460px] md:max-w-[480px] z-10 relative">
        <div className="w-full p-1 min-[360px]:p-2 sm:p-9 md:p-10 transition-all duration-300 relative rounded-none sm:rounded-[28px] border-0 sm:border border-transparent sm:border-[rgba(139,92,246,0.28)] bg-transparent sm:bg-gradient-to-b sm:from-[rgba(16,24,52,0.7)] sm:to-[rgba(9,14,34,0.85)] sm:backdrop-blur-2xl shadow-none sm:shadow-[0_25px_65px_-15px_rgba(0,0,0,0.75),0_0_40px_-10px_rgba(139,92,246,0.18)]">
          {/* Card Header */}
          <div className="text-center flex flex-col items-center">
            {/* Logo App Icon */}
            <div
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-lg shadow-[#8B5CF6]/35 mb-3.5 transition-transform hover:scale-105 duration-200"
              style={{
                background: "linear-gradient(135deg, #A855F7 0%, #7C3AED 50%, #3B82F6 100%)",
                boxShadow: "0 10px 25px -5px rgba(139, 92, 246, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.4)",
              }}
            >
              <ShoppingCart className="w-7 h-7 sm:w-8 sm:h-8 text-white stroke-[2.2]" />
            </div>

            {/* Brand Title: MohallaShop */}
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-white flex items-center justify-center gap-0.5">
              <span>Mohalla</span>
              <span className="text-[#C084FC]">Shop</span>
            </h1>

            {/* Subtitle: SUPER ADMIN CONTROL CENTER */}
            <div className="text-[10px] sm:text-[11px] font-bold text-[#60A5FA] tracking-[0.24em] uppercase mt-1">
              Super Admin Control Center
            </div>

            {/* Subtle Divider Line with Center Dot */}
            <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#818CF8]/60 to-transparent mx-auto my-3 relative flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-[#818CF8] shadow-[0_0_8px_#818CF8]" />
            </div>

            {/* Description */}
            <p className="text-[11px] sm:text-xs text-slate-400 text-center max-w-[280px] sm:max-w-xs leading-relaxed">
              Sign in to access the super admin dashboard and manage the entire marketplace.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2 animate-fadeIn">
                <span className="shrink-0 text-sm">⚠️</span>
                <span className="flex-1 leading-snug">{error}</span>
              </div>
            )}

            {/* Forgot Password Notice */}
            {showForgotNotice && (
              <div className="p-3 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 text-xs text-purple-200 animate-fadeIn">
                <strong>Credential Recovery:</strong> Please contact primary Super Admin (
                <a
                  href="mailto:bhanupratapjonwar@gmail.com"
                  className="underline text-purple-300 font-semibold hover:text-white"
                >
                  bhanupratapjonwar@gmail.com
                </a>
                ) to reset master access credentials.
              </div>
            )}

            {/* Administrator Email / Username Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 tracking-wide">
                Administrator Email / Username
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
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
                  className="w-full pl-10 pr-3.5 py-3 text-xs sm:text-sm bg-[#080D21]/90 border border-slate-700/70 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] transition-all"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300 tracking-wide">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotNotice((prev) => !prev)}
                  className="text-xs font-semibold text-[#A855F7] hover:text-[#C084FC] transition-colors cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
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
                  className="w-full pl-10 pr-10 py-3 text-xs sm:text-sm bg-[#080D21]/90 border border-slate-700/70 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-[#080D21] border-slate-700 text-[#8B5CF6] focus:ring-[#8B5CF6] focus:ring-offset-0 accent-[#8B5CF6] cursor-pointer"
                />
                <span className="text-xs text-slate-300 font-medium">Remember me</span>
              </label>
            </div>

            {/* Primary Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-3 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#3B82F6] hover:from-[#7C3AED] hover:via-[#4F46E5] hover:to-[#2563EB] active:scale-[0.99] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#8B5CF6]/30 hover:shadow-[#8B5CF6]/45 disabled:opacity-50 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>

          {/* Footer inside card */}
          <div className="w-full h-[1px] bg-slate-800/80 my-5" />
          <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium tracking-wide">
            <span>© 2026 MohallaShop. All rights reserved.</span>
            <span>Version 1.0.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};
