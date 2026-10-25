import React, { useState, useEffect } from "react";
import { sendSellerLoginOtp, verifySellerOtp, checkSellerStatus, loginSellerWithPassword } from "@/lib/sellerApi";
import type { Seller } from "@/types/seller";
import { IconClose, IconStore, IconAlertCircle } from "./SellerIcons";

interface SellerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (seller: Seller) => void;
  initialIdentifier?: string;
}

export const SellerAuthModal: React.FC<SellerAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialIdentifier = "",
}) => {
  const [identifier, setIdentifier] = useState(initialIdentifier || "");
  const [authMode, setAuthMode] = useState<"password" | "otp">("password");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"identifier" | "otp">("identifier");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(30);
  const [testOtp, setTestOtp] = useState<string | null>(null);
  const [sentToInfo, setSentToInfo] = useState<string>("");

  useEffect(() => {
    let timer: any;
    if (step === "otp" && countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  if (!isOpen) return null;

  const isEmail = identifier.includes("@");

  const getCleanIdentifier = () => {
    const raw = identifier.trim();
    if (raw.includes("@")) return raw.toLowerCase();
    return raw.replace(/\D/g, "").slice(-10);
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = getCleanIdentifier();
    if (!clean) {
      setErrorMessage("Please enter your mobile number or email.");
      return;
    }
    if (!password.trim()) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await loginSellerWithPassword(clean, password);
      if (res.success && res.seller) {
        onSuccess(res.seller);
        onClose();
      } else {
        setErrorMessage("Login failed. Please check credentials.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to log in.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = getCleanIdentifier();

    if (clean.includes("@")) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(clean)) {
        setErrorMessage("Please enter a valid email address.");
        return;
      }
    } else if (clean.length !== 10) {
      setErrorMessage("Please enter a valid email address or 10-digit mobile number.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await sendSellerLoginOtp(clean);
      if (res.success) {
        setStep("otp");
        setCountdown(30);
        const resolvedTarget = (res as any).deliveredEmail || (clean.includes("@") ? clean : `+91 ${clean}`);
        setSentToInfo(resolvedTarget);
        if ((res as any).testOtp) {
          setTestOtp((res as any).testOtp);
          setOtp((res as any).testOtp);
        } else {
          setTestOtp(null);
        }
      } else {
        setErrorMessage(res.message || "Failed to send OTP. Please try again.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Network error. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = getCleanIdentifier();
    const cleanOtp = otp.trim();

    if (!cleanOtp || cleanOtp.length < 4) {
      setErrorMessage("Please enter the 6-digit verification code.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await verifySellerOtp(clean, cleanOtp, "login");
      if (res.success && res.seller) {
        const statusRes = await checkSellerStatus(res.seller.id);
        const verifiedSeller = statusRes.seller || res.seller;
        onSuccess(verifiedSeller);
        onClose();
      } else {
        setErrorMessage((res as any).message || "Invalid OTP code. Please check and try again.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to verify OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetToIdentifier = () => {
    setStep("identifier");
    setOtp("");
    setTestOtp(null);
    setSentToInfo("");
    setErrorMessage(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-[440px] bg-white rounded-2xl shadow-xl border border-[#E2E8F0] overflow-hidden animate-in zoom-in-95 duration-150"
        style={{ width: "calc(100% - 24px)" }}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 pb-4 border-b border-[#F1F5F9] relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            <IconClose className="w-5 h-5" size={20} />
          </button>

          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#EDE9FE] border border-[#DDD6FE] mb-3">
            <IconStore className="w-3.5 h-3.5 text-[#5B21F5]" size={14} />
            <span className="text-xs font-semibold text-[#5B21F5] uppercase tracking-wider">
              Seller Partner Portal
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
            {step === "identifier" ? "Sign in to your seller store" : "Enter Verification Code"}
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            {step === "identifier"
              ? "Access orders, catalog inventory, KYC status, and daily payouts."
              : `Enter the 6-digit OTP code sent to ${getCleanIdentifier()}`}
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 pt-4">
          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 font-medium flex items-start gap-2">
              <IconAlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          {step === "identifier" ? (
            <div className="space-y-4">
              {/* Method Switcher */}
              <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold text-slate-600">
                <button
                  type="button"
                  onClick={() => { setAuthMode("password"); setErrorMessage(null); }}
                  className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${authMode === "password" ? "bg-white text-[#5B21F5] shadow-xs font-black" : "hover:text-slate-900"}`}
                >
                  Password Login
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode("otp"); setErrorMessage(null); }}
                  className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${authMode === "otp" ? "bg-white text-[#5B21F5] shadow-xs font-black" : "hover:text-slate-900"}`}
                >
                  Email OTP
                </button>
              </div>

              <form onSubmit={authMode === "password" ? handlePasswordLogin : handleSendOtp} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1.5">
                    Email Address or Mobile Number <span className="text-red-500">*</span>
                  </label>
                  <div className="flex rounded-xl border border-[#CBD5E1] focus-within:border-[#5B21F5] focus-within:ring-1 focus-within:ring-[#5B21F5]/20 transition-all overflow-hidden bg-white">
                    {!isEmail && identifier.length > 0 && !identifier.includes("@") && (
                      <span className="px-3 py-3 bg-[#F8FAFC] text-xs font-semibold text-[#475569] border-r border-[#CBD5E1] flex items-center select-none shrink-0">
                        +91
                      </span>
                    )}
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder="e.g. 9876543210 or store@mohallashop.in"
                      className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                      autoFocus
                    />
                  </div>
                </div>

                {authMode === "password" && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-[#334155]">
                        Password <span className="text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-[11px] text-[#5B21F5] hover:underline cursor-pointer"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] rounded-xl border border-[#CBD5E1] focus:border-[#5B21F5] focus:ring-1 focus:ring-[#5B21F5]/20 focus:outline-none transition-all"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || identifier.trim().length < 4}
                  className="w-full h-11 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4C1D95] text-white font-semibold text-sm transition-all cursor-pointer shadow-md shadow-[#5B21F5]/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? "Processing..." : (authMode === "password" ? "Sign In with Password" : "Send Verification Code")}
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {sentToInfo && (
                <div className="text-xs text-[#5B21F5] font-medium bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                  <span className="text-sm">📩</span>
                  <span className="truncate">Code sent to: <strong>{sentToInfo}</strong></span>
                </div>
              )}

              {testOtp && (
                <div className="text-[11px] text-[#15803D] font-semibold bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl px-3.5 py-2 flex items-center justify-between">
                  <span>Demo/Test Code: <code className="font-mono font-bold bg-[#DCFCE7] px-1.5 py-0.5 rounded text-xs">{testOtp}</code></span>
                  <button
                    type="button"
                    onClick={() => setOtp(testOtp)}
                    className="text-[#15803D] underline cursor-pointer hover:text-[#166534]"
                  >
                    Auto-filled
                  </button>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-[#334155] block mb-1.5">
                  6-Digit OTP Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, ""));
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="• • • • • •"
                  className="w-full h-12 px-4 text-center text-lg font-bold tracking-[0.35em] text-[#0F172A] rounded-xl border border-[#CBD5E1] focus:border-[#5B21F5] focus:ring-1 focus:ring-[#5B21F5]/20 focus:outline-none transition-all"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-0.5">
                <button
                  type="button"
                  onClick={handleResetToIdentifier}
                  className="text-[#64748B] hover:text-[#0F172A] hover:underline cursor-pointer"
                >
                  Change identifier
                </button>

                {countdown > 0 ? (
                  <span className="text-[#94A3B8]">Resend in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    disabled={isLoading}
                    className="text-[#5B21F5] font-semibold hover:underline cursor-pointer"
                  >
                    Resend Code
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length < 4}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4C1D95] text-white font-semibold text-sm transition-all cursor-pointer shadow-md shadow-[#5B21F5]/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? "Verifying..." : "Verify & Sign In"}
              </button>
            </form>
          )}

          <div className="mt-4 pt-4 border-t border-[#F1F5F9] text-center">
            <span className="text-xs text-[#64748B]">New to MohallaShop? </span>
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-[#5B21F5] font-semibold hover:underline cursor-pointer"
            >
              Start Free Registration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
