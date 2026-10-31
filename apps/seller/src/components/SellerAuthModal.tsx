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
      className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-50 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-p-3 seller-sm-spacing-p-4 seller-type-bg-black-50 seller-effect-backdrop-blur-xs seller-animation-enter seller-animation-fade-in seller-interaction-duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="seller-sizing-w-full seller-sizing-max-w-440px seller-type-bg-white seller-surface-rounded-2xl seller-surface-shadow-xl seller-surface-border seller-color-border-e2e8f0 seller-layout-overflow-hidden seller-animation-enter seller-animation-zoom-in seller-interaction-duration-150"
        style={{ width: "calc(100% - 24px)" }}
      >
        {/* Modal Header */}
        <div className="seller-spacing-p-5 seller-sm-spacing-p-6 seller-spacing-pb-4 seller-color-border-b seller-color-border-f1f5f9 seller-layout-relative">
          <button
            type="button"
            onClick={onClose}
            className="seller-layout-absolute seller-layout-top-4 seller-layout-right-4 seller-spacing-p-1-5 seller-surface-rounded-lg seller-color-text-64748b seller-hover-color-text-0f172a seller-hover-type-bg-f1f5f9 seller-interaction-transition-colors seller-interaction-cursor-pointer"
          >
            <IconClose className="seller-sizing-w-5 seller-sizing-h-5" size={20} />
          </button>

          <div className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-2 seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-full seller-type-bg-ede9fe seller-surface-border seller-color-border-ddd6fe seller-spacing-mb-3">
            <IconStore className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-color-text-5b21f5" size={14} />
            <span className="seller-type-text-xs seller-type-font-semibold seller-color-text-5b21f5 seller-type-uppercase seller-type-tracking-wider">
              Seller Partner Portal
            </span>
          </div>

          <h2 className="seller-type-text-lg seller-sm-color-text-xl seller-type-font-bold seller-color-text-0f172a">
            {step === "identifier" ? "Sign in to your seller store" : "Enter Verification Code"}
          </h2>
          <p className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5">
            {step === "identifier"
              ? "Access orders, catalog inventory, KYC status, and daily payouts."
              : `Enter the 6-digit OTP code sent to ${getCleanIdentifier()}`}
          </p>
        </div>

        {/* Modal Body */}
        <div className="seller-spacing-p-5 seller-sm-spacing-p-6 seller-spacing-pt-4">
          {errorMessage && (
            <div className="seller-spacing-mb-4 seller-spacing-p-3 seller-surface-rounded-xl seller-type-bg-red-50 seller-surface-border seller-color-border-red-200 seller-type-text-xs seller-color-text-red-600 seller-type-font-medium seller-layout-flex seller-layout-items-start seller-spacing-gap-2">
              <IconAlertCircle className="seller-sizing-w-4 seller-sizing-h-4 seller-color-text-red-500 seller-layout-shrink-0 seller-spacing-mt-0-5" size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          {step === "identifier" ? (
            <div className="seller-spacing-space-y-4">
              {/* Method Switcher */}
              <div className="seller-layout-flex seller-surface-rounded-xl seller-type-bg-slate-100 seller-spacing-p-1 seller-type-text-xs seller-type-font-bold seller-color-text-slate-600">
                <button
                  type="button"
                  onClick={() => { setAuthMode("password"); setErrorMessage(null); }}
                  className={`seller-layout-flex-1 seller-spacing-py-1-5 seller-surface-rounded-lg seller-interaction-transition-all seller-interaction-cursor-pointer ${authMode === "password" ? "seller-type-bg-white seller-color-text-5b21f5 seller-surface-shadow-xs seller-type-font-black" : "seller-hover-color-text-slate-900"}`}
                >
                  Password Login
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode("otp"); setErrorMessage(null); }}
                  className={`seller-layout-flex-1 seller-spacing-py-1-5 seller-surface-rounded-lg seller-interaction-transition-all seller-interaction-cursor-pointer ${authMode === "otp" ? "seller-type-bg-white seller-color-text-5b21f5 seller-surface-shadow-xs seller-type-font-black" : "seller-hover-color-text-slate-900"}`}
                >
                  Email OTP
                </button>
              </div>

              <form onSubmit={authMode === "password" ? handlePasswordLogin : handleSendOtp} className="seller-spacing-space-y-4">
                <div>
                  <label className="seller-type-text-xs seller-type-font-semibold seller-color-text-334155 seller-layout-block seller-spacing-mb-1-5">
                    Email Address or Mobile Number <span className="seller-color-text-red-500">*</span>
                  </label>
                  <div className="seller-layout-flex seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-within-color-border-5b21f5 seller-focus-within-surface-ring-1 seller-focus-within-surface-ring-5b21f5-20 seller-interaction-transition-all seller-layout-overflow-hidden seller-type-bg-white">
                    {!isEmail && identifier.length > 0 && !identifier.includes("@") && (
                      <span className="seller-spacing-px-3 seller-spacing-py-3 seller-type-bg-f8fafc seller-type-text-xs seller-type-font-semibold seller-color-text-475569 seller-color-border-r seller-color-border-cbd5e1 seller-layout-flex seller-layout-items-center seller-interaction-select-none seller-layout-shrink-0">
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
                      className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-type-text-sm seller-color-text-0f172a seller-placeholder-color-text-94a3b8 seller-focus-surface-outline-none"
                      autoFocus
                    />
                  </div>
                </div>

                {authMode === "password" && (
                  <div>
                    <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-1-5">
                      <label className="seller-type-text-xs seller-type-font-semibold seller-color-text-334155">
                        Password <span className="seller-color-text-red-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="seller-color-text-11px seller-color-text-5b21f5 seller-hover-utility-underline seller-interaction-cursor-pointer"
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
                      className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-type-text-sm seller-color-text-0f172a seller-placeholder-color-text-94a3b8 seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-color-border-5b21f5 seller-focus-surface-ring-1 seller-focus-surface-ring-5b21f5-20 seller-focus-surface-outline-none seller-interaction-transition-all"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || identifier.trim().length < 4}
                  className="seller-sizing-w-full seller-sizing-h-11 seller-surface-rounded-xl seller-type-bg-gradient-to-r seller-utility-from-7c3aed seller-utility-to-5b21f5 seller-hover-utility-from-6d28d9 seller-hover-utility-to-4c1d95 seller-color-text-white seller-type-font-semibold seller-type-text-sm seller-interaction-transition-all seller-interaction-cursor-pointer seller-surface-shadow-md seller-surface-shadow-5b21f5-20 seller-disabled-effect-opacity-50 seller-disabled-interaction-cursor-not-allowed seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-2"
                >
                  {isLoading ? "Processing..." : (authMode === "password" ? "Sign In with Password" : "Send Verification Code")}
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleVerifyOtp} className="seller-spacing-space-y-4">
              {sentToInfo && (
                <div className="seller-type-text-xs seller-color-text-5b21f5 seller-type-font-medium seller-type-bg-f5f3ff seller-surface-border seller-color-border-ddd6fe seller-surface-rounded-xl seller-spacing-px-3-5 seller-spacing-py-2-5 seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                  <span className="seller-type-text-sm">📩</span>
                  <span className="seller-type-truncate">Code sent to: <strong>{sentToInfo}</strong></span>
                </div>
              )}

              {testOtp && (
                <div className="seller-color-text-11px seller-color-text-15803d seller-type-font-semibold seller-type-bg-f0fdf4 seller-surface-border seller-color-border-bbf7d0 seller-surface-rounded-xl seller-spacing-px-3-5 seller-spacing-py-2 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                  <span>Demo/Test Code: <code className="seller-type-font-mono seller-type-font-bold seller-type-bg-dcfce7 seller-spacing-px-1-5 seller-spacing-py-0-5 seller-surface-rounded seller-type-text-xs">{testOtp}</code></span>
                  <button
                    type="button"
                    onClick={() => setOtp(testOtp)}
                    className="seller-color-text-15803d seller-utility-underline seller-interaction-cursor-pointer seller-hover-color-text-166534"
                  >
                    Auto-filled
                  </button>
                </div>
              )}

              <div>
                <label className="seller-type-text-xs seller-type-font-semibold seller-color-text-334155 seller-layout-block seller-spacing-mb-1-5">
                  6-Digit OTP Code <span className="seller-color-text-red-500">*</span>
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
                  className="seller-sizing-w-full seller-sizing-h-12 seller-spacing-px-4 seller-color-text-center seller-type-text-lg seller-type-font-bold seller-type-tracking-0-35em seller-color-text-0f172a seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-focus-color-border-5b21f5 seller-focus-surface-ring-1 seller-focus-surface-ring-5b21f5-20 seller-focus-surface-outline-none seller-interaction-transition-all"
                  autoFocus
                />
              </div>

              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-type-text-xs seller-spacing-pt-0-5">
                <button
                  type="button"
                  onClick={handleResetToIdentifier}
                  className="seller-color-text-64748b seller-hover-color-text-0f172a seller-hover-utility-underline seller-interaction-cursor-pointer"
                >
                  Change identifier
                </button>

                {countdown > 0 ? (
                  <span className="seller-color-text-94a3b8">Resend in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    disabled={isLoading}
                    className="seller-color-text-5b21f5 seller-type-font-semibold seller-hover-utility-underline seller-interaction-cursor-pointer"
                  >
                    Resend Code
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length < 4}
                className="seller-sizing-w-full seller-sizing-h-11 seller-surface-rounded-xl seller-type-bg-gradient-to-r seller-utility-from-7c3aed seller-utility-to-5b21f5 seller-hover-utility-from-6d28d9 seller-hover-utility-to-4c1d95 seller-color-text-white seller-type-font-semibold seller-type-text-sm seller-interaction-transition-all seller-interaction-cursor-pointer seller-surface-shadow-md seller-surface-shadow-5b21f5-20 seller-disabled-effect-opacity-50 seller-disabled-interaction-cursor-not-allowed seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-2"
              >
                {isLoading ? "Verifying..." : "Verify & Sign In"}
              </button>
            </form>
          )}

          <div className="seller-spacing-mt-4 seller-spacing-pt-4 seller-color-border-t seller-color-border-f1f5f9 seller-color-text-center">
            <span className="seller-type-text-xs seller-color-text-64748b">New to MohallaShop? </span>
            <button
              type="button"
              onClick={onClose}
              className="seller-type-text-xs seller-color-text-5b21f5 seller-type-font-semibold seller-hover-utility-underline seller-interaction-cursor-pointer"
            >
              Start Free Registration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
