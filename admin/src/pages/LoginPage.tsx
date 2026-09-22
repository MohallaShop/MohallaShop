import React, { useState } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/ToastContext";

export interface LoginPageProps {
  onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const { login } = useAdminAuth();
  const { toast } = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForgotNotice, setShowForgotNotice] = useState(false);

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
      setError(err.message || "Invalid administrator credentials. Access denied.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen bg-[#F8F7FF] flex flex-col justify-center items-center p-4 selection:bg-[#5B21F5] selection:text-white">
      {/* Centered Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-[#5B21F5]/5 border border-[#E4E0F5] overflow-hidden">
        {/* Brand Header Banner */}
        <div className="p-6 sm:p-8 bg-gradient-to-b from-[#FAF8FF] to-white border-b border-[#E4E0F5] text-center">
          <div className="w-12 h-12 rounded-xl bg-[#5B21F5] text-white font-black text-xl flex items-center justify-center mx-auto mb-3 shadow-md shadow-[#5B21F5]/25">
            M
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[#1E1B4B]">MohallaShop</h2>
          <div className="text-xs font-bold text-[#5B21F5] uppercase tracking-widest mt-1">
            Admin Control Center
          </div>
          <p className="text-xs text-[#64748B] mt-1.5">
            Authorized administrator access only
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8">
          <div className="mb-6">
            <h3 className="text-sm font-bold text-[#1E1B4B]">Sign in to Control Center</h3>
            <p className="text-xs text-[#64748B] mt-1">
              Internal governance & operations gateway. All actions are audited.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {showForgotNotice && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#F8F7FF] border border-[#DDD6FE] text-xs text-[#5B21F5]">
              <strong>Credential Recovery:</strong> Please contact the primary Super Administrator to reset your internal access credentials.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5 uppercase tracking-wider">
                Administrator Email / Username
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (error) setError("");
                }}
                placeholder="bhanujonwar"
                required
                autoComplete="username"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7FF] border border-[#E4E0F5] rounded-xl text-[#1E1B4B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B21F5] focus:border-[#5B21F5] transition-all font-medium placeholder-[#94A3B8]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#1E1B4B] uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotNotice((prev) => !prev)}
                  className="text-xs font-semibold text-[#5B21F5] hover:text-[#4C1D95] transition-colors cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                placeholder="••••••••••••"
                required
                autoComplete="current-password"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F7FF] border border-[#E4E0F5] rounded-xl text-[#1E1B4B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B21F5] focus:border-[#5B21F5] transition-all font-medium placeholder-[#94A3B8]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 bg-[#5B21F5] hover:bg-[#4C1D95] active:bg-[#3B1480] disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Verifying Authorization...</span>
                </>
              ) : (
                <span>Sign In to Control Center</span>
              )}
            </button>
          </form>

          {/* Secure Audit Notice */}
          <div className="mt-6 pt-5 border-t border-[#F1F0FA] text-center">
            <p className="text-xs text-[#64748B] leading-relaxed">
              Authorized administrators only.
              <br />
              Administrative actions are audited.
            </p>
            <div className="mt-2 text-[11px] text-[#94A3B8] font-mono">
              MohallaShop Security Gateway · v1.0.0
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
