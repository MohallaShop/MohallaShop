import React, { useState, useEffect } from "react";
import { sendSellerOtp, verifySellerOtp } from "@/lib/sellerApi";
import type { Seller } from "@/types/seller";
import { IconClose, IconStore, IconAlertCircle } from "./SellerIcons";

interface SellerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (seller: Seller) => void;
  initialMobile?: string;
}

export const SellerAuthModal: React.FC<SellerAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialMobile = "",
}) => {
  const [mobile, setMobile] = useState(initialMobile);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"mobile" | "otp">("mobile");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    let timer: any;
    if (step === "otp" && countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  if (!isOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = mobile.replace(/\D/g, "").slice(-10);
    if (clean.length !== 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await sendSellerOtp(clean);
      if (res.success) {
        setStep("otp");
        setCountdown(30);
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
    const cleanOtp = otp.trim();
    if (!cleanOtp || cleanOtp.length < 4) {
      setErrorMessage("Please enter the verification code.");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await verifySellerOtp(mobile, cleanOtp);
      if (res.success && res.seller) {
        onSuccess(res.seller);
        onClose();
      } else {
        setErrorMessage(res.message || "Invalid OTP. Please check and try again.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to verify OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetToMobile = () => {
    setStep("mobile");
    setOtp("");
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
            aria-label="Close"
          >
            <IconClose className="w-4 h-4" size={16} />
          </button>

          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-lg bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shrink-0">
              <IconStore className="w-4 h-4" size={16} />
            </div>
            <span className="text-xs font-semibold text-[#16A34A] uppercase tracking-wider">
              Seller Portal
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
            {step === "mobile" ? "Sign in to manage your store" : "Enter Verification Code"}
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            {step === "mobile"
              ? "Access orders, inventory and daily payouts."
              : `Enter the 6-digit OTP sent to +91 ${mobile}`}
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

          {step === "mobile" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#334155] block mb-1.5">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="flex rounded-xl border border-[#CBD5E1] focus-within:border-[#16A34A] focus-within:ring-1 focus-within:ring-[#16A34A]/20 transition-all overflow-hidden bg-white">
                  <span className="px-3.5 py-3 bg-[#F8FAFC] text-xs font-semibold text-[#475569] border-r border-[#CBD5E1] flex items-center select-none shrink-0">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value.replace(/\D/g, ""));
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-[#64748B] mt-1.5">
                  OTP will be sent to your registered mobile number.
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || mobile.length < 10}
                className="w-full h-11 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? "Sending OTP..." : "Continue"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#334155] block mb-1.5">
                  6-Digit OTP <span className="text-red-500">*</span>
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
                  className="w-full h-12 px-4 text-center text-lg font-bold tracking-[0.35em] text-[#0F172A] rounded-xl border border-[#CBD5E1] focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 focus:outline-none transition-all"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-between text-xs pt-0.5">
                <button
                  type="button"
                  onClick={handleResetToMobile}
                  className="text-[#64748B] hover:text-[#0F172A] hover:underline cursor-pointer"
                >
                  Change mobile number
                </button>

                {countdown > 0 ? (
                  <span className="text-[#94A3B8]">Resend in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isLoading}
                    className="text-[#16A34A] font-semibold hover:underline cursor-pointer"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || !otp.trim()}
                className="w-full h-11 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? "Verifying..." : "Verify & Continue"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerAuthModal;
