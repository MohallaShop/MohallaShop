import React, { useState, useEffect } from "react";
import { sendSellerLoginOtp, verifySellerOtp, checkSellerStatus, loginSellerWithPassword } from "@seller/lib/sellerApi";
import type { Seller } from "@seller/types/seller";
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
      className="sellersellerauthmodal__overlay-001 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="sellersellerauthmodal__card-001 animate-in zoom-in-95"
        style={{ width: "calc(100% - 24px)" }}
      >
        {/* Modal Header */}
        <div className="sellersellerauthmodal__container-001">
          <button
            type="button"
            onClick={onClose}
            className="sellersellerauthmodal__action-button-001"
          >
            <IconClose className="sellersellerauthmodal__iconclose-001" size={20} />
          </button>

          <div className="sellersellerauthmodal__pill-001">
            <IconStore className="sellersellerauthmodal__iconstore-001" size={14} />
            <span className="sellersellerauthmodal__text-001">
              Seller Partner Portal
            </span>
          </div>

          <h2 className="sellersellerauthmodal__heading-001">
            {step === "identifier" ? "Sign in to your seller store" : "Enter Verification Code"}
          </h2>
          <p className="sellersellerauthmodal__copy-001">
            {step === "identifier"
              ? "Access orders, catalog inventory, KYC status, and daily payouts."
              : `Enter the 6-digit OTP code sent to ${getCleanIdentifier()}`}
          </p>
        </div>

        {/* Modal Body */}
        <div className="sellersellerauthmodal__container-002">
          {errorMessage && (
            <div className="sellersellerauthmodal__layout-001">
              <IconAlertCircle className="sellersellerauthmodal__iconalertcircle-001" size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          {step === "identifier" ? (
            <div className="sellersellerauthmodal__container-003">
              {/* Method Switcher */}
              <div className="sellersellerauthmodal__layout-002">
                <button
                  type="button"
                  onClick={() => { setAuthMode("password"); setErrorMessage(null); }}
                  className={`sellersellerauthmodal__action-button-002 ${authMode === "password" ? "sellersellerauthmodal__action-button-003" : "sellersellerauthmodal__action-button-004"}`}
                >
                  Password Login
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode("otp"); setErrorMessage(null); }}
                  className={`sellersellerauthmodal__action-button-002 ${authMode === "otp" ? "sellersellerauthmodal__action-button-003" : "sellersellerauthmodal__action-button-004"}`}
                >
                  Email OTP
                </button>
              </div>

              <form onSubmit={authMode === "password" ? handlePasswordLogin : handleSendOtp} className="sellersellerauthmodal__form-001">
                <div>
                  <label className="sellersellerauthmodal__field-label-001">
                    Email Address or Mobile Number <span className="sellersellerauthmodal__text-002">*</span>
                  </label>
                  <div className="sellersellerauthmodal__card-002">
                    {!isEmail && identifier.length > 0 && !identifier.includes("@") && (
                      <span className="sellersellerauthmodal__text-003">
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
                      className="sellersellerauthmodal__form-field-001"
                      autoFocus
                    />
                  </div>
                </div>

                {authMode === "password" && (
                  <div>
                    <div className="sellersellerauthmodal__layout-003">
                      <label className="sellersellerauthmodal__field-label-002">
                        Password <span className="sellersellerauthmodal__text-002">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="sellersellerauthmodal__action-button-005"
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
                      className="sellersellerauthmodal__form-field-002"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || identifier.trim().length < 4}
                  className="sellersellerauthmodal__action-button-006"
                >
                  {isLoading ? "Processing..." : (authMode === "password" ? "Sign In with Password" : "Send Verification Code")}
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleVerifyOtp} className="sellersellerauthmodal__form-001">
              {sentToInfo && (
                <div className="sellersellerauthmodal__layout-004">
                  <span className="sellersellerauthmodal__text-004">📩</span>
                  <span className="sellersellerauthmodal__text-005">Code sent to: <strong>{sentToInfo}</strong></span>
                </div>
              )}

              {testOtp && (
                <div className="sellersellerauthmodal__layout-005">
                  <span>Demo/Test Code: <code className="sellersellerauthmodal__code-001">{testOtp}</code></span>
                  <button
                    type="button"
                    onClick={() => setOtp(testOtp)}
                    className="sellersellerauthmodal__action-button-007"
                  >
                    Auto-filled
                  </button>
                </div>
              )}

              <div>
                <label className="sellersellerauthmodal__field-label-001">
                  6-Digit OTP Code <span className="sellersellerauthmodal__text-002">*</span>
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
                  className="sellersellerauthmodal__form-field-003"
                  autoFocus
                />
              </div>

              <div className="sellersellerauthmodal__layout-006">
                <button
                  type="button"
                  onClick={handleResetToIdentifier}
                  className="sellersellerauthmodal__action-button-008"
                >
                  Change identifier
                </button>

                {countdown > 0 ? (
                  <span className="sellersellerauthmodal__text-006">Resend in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    disabled={isLoading}
                    className="sellersellerauthmodal__action-button-009"
                  >
                    Resend Code
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length < 4}
                className="sellersellerauthmodal__action-button-006"
              >
                {isLoading ? "Verifying..." : "Verify & Sign In"}
              </button>
            </form>
          )}

          <div className="sellersellerauthmodal__container-004">
            <span className="sellersellerauthmodal__text-007">New to MohallaShop? </span>
            <button
              type="button"
              onClick={onClose}
              className="sellersellerauthmodal__action-button-010"
            >
              Start Free Registration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
