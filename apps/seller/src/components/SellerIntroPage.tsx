
import React, { useState, useEffect, useRef } from "react";
import type { Seller } from "@/types/seller";
import { IconArrowRight } from "./SellerIcons";
import { AnimatedCounter } from "./AnimatedCounter";
import { sendSellerLoginOtp, verifySellerOtp, setStoredSeller, loginSellerWithPassword } from "@/lib/sellerApi";

interface SellerIntroPageProps {
  onStartRegistration: (prefillIdentifier?: string) => void;
  onLogin: () => void;
  onCheckStatus: () => void;
  onBackToStore?: () => void;
  onAuthSuccess?: (seller: Seller) => void;
  currentSeller?: Seller | null;
  onGoToDashboard?: () => void;
}

const CATEGORY_DETAILS: Record<
  string,
  {
    subtitle: string;
    shops: string[];
    popular: string[];
    benefits: string;
  }
> = {
  "Kirana & Grocery": {
    subtitle: "Local provision stores, ration shops & mini supermarkets",
    shops: ["Kirana Stores", "Supermarkets", "Grain & Spice Markets", "Provisions Stores"],
    popular: ["Atta & Rice (1kg-10kg)", "Edible Oils & Ghee", "Dal & Pulses", "Spices & Salt", "Sugar & Tea"],
    benefits: "0% commission on first 100 orders · Instant order sound alerts · Free packaging kit",
  },
  "Daily Essentials": {
    subtitle: "Snacks, beverages, household supplies & daily toiletries",
    shops: ["Convenience Stores", "Beverage Outlets", "Snack Corners", "Household Supply"],
    popular: ["Biscuits & Namkeen", "Soft Drinks & Juices", "Detergents & Cleaners", "Personal Hygiene", "Batteries & Bulbs"],
    benefits: "High daily repeat demand from neighboring apartments and families",
  },
  "Dairy & Bakery": {
    subtitle: "Fresh milk depots, curd & paneer units, bakeries & sweets",
    shops: ["Milk Booths", "Paneer & Dairy Depots", "Modern Bakeries", "Sweet & Farsan Shops"],
    popular: ["Amul & Fresh Milk", "Fresh Paneer & Curd", "Breads & Pav", "Rusk & Cookies", "Fresh Sweets"],
    benefits: "Dedicated morning (6 AM - 10 AM) and evening rush delivery support",
  },
  "Pharmacy & Care": {
    subtitle: "Licensed chemists, wellness outlets & baby care essentials",
    shops: ["Medical Stores", "Wellness Centers", "Baby Care Outlets", "Ayurvedic Stores"],
    popular: ["First Aid & Antiseptics", "OTC Healthcare & Relief", "Baby Diapers & Wipes", "Health Supplements"],
    benefits: "Priority urgent delivery support for patient home healthcare needs",
  },
};

export const SellerIntroPage: React.FC<SellerIntroPageProps> = ({
  onStartRegistration,
  onLogin,
  onCheckStatus,
  currentSeller,
  onGoToDashboard,
  onAuthSuccess,
}) => {
  const [identifier, setIdentifier] = useState("");
  const [step, setStep] = useState<"identifier" | "otp">("identifier");
  const [usePasswordMode, setUsePasswordMode] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingInWithPassword, setIsLoggingInWithPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [maskedTarget, setMaskedTarget] = useState("");
  const [activeCategoryPill, setActiveCategoryPill] = useState("Kirana & Grocery");
  const [showInfo, setShowInfo] = useState(false);
  const otpInputRef = useRef<HTMLInputElement>(null);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanId = identifier.trim();
    const cleanPass = password.trim();

    if (!cleanId) {
      setError("Please enter your registered mobile number or email address.");
      return;
    }
    if (!cleanPass) {
      setError("Please enter your account password.");
      return;
    }

    setIsLoggingInWithPassword(true);
    try {
      const res = await loginSellerWithPassword(cleanId, cleanPass);
      if (res.success && res.seller) {
        setStoredSeller(res.seller);
        if (onAuthSuccess) {
          onAuthSuccess(res.seller);
        } else if (onGoToDashboard) {
          onGoToDashboard();
        }
      } else {
        setError("Invalid login credentials. Please check and try again.");
      }
    } catch (err: any) {
      setError(err.message || "Login failed. Please verify your mobile/email and password.");
    } finally {
      setIsLoggingInWithPassword(false);
    }
  };

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    if (step === "otp" && otpInputRef.current) {
      otpInputRef.current.focus();
    }
  }, [step]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    const clean = identifier.trim();

    if (!clean) {
      setError("Please enter your registered mobile number or email address.");
      return;
    }

    const isEmail = clean.includes("@");
    if (isEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(clean)) {
        setError("Please enter a valid email address (e.g. store@gmail.com).");
        return;
      }
    } else {
      const digits = clean.replace(/\D/g, "").slice(-10);
      if (digits.length !== 10) {
        setError("Please enter a valid 10-digit Indian mobile number.");
        return;
      }
    }

    // Masked destination
    if (isEmail) {
      const parts = clean.split("@");
      const name = parts[0];
      const domain = parts[1] || "";
      setMaskedTarget(`${name.slice(0, 2)}*****@${domain}`);
    } else {
      const digits = clean.replace(/\D/g, "").slice(-10);
      setMaskedTarget(`+91 ${digits.slice(0, 4)}***${digits.slice(-3)}`);
    }

    setIsLoading(true);
    try {
      const res = await sendSellerLoginOtp(clean);
      if (res.success) {
        setStep("otp");
        setCountdown(60);
        setOtp("");
      } else {
        setError(res.message || "Failed to send verification code. Please try again.");
      }
    } catch (err: any) {
      setError(err.message || "Could not request OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    const cleanOtp = otp.trim();

    if (cleanOtp.length < 6) {
      setError("Please enter the complete 6-digit OTP code.");
      return;
    }

    setIsVerifying(true);
    try {
      const res = await verifySellerOtp(identifier.trim(), cleanOtp, "login");
      if (res.success) {
        if (!res.isNew && res.seller && res.seller.status === "approved") {
          // Case 1: Existing approved seller -> Dashboard
          setStoredSeller(res.seller);
          if (onAuthSuccess) {
            onAuthSuccess(res.seller);
          } else if (onGoToDashboard) {
            onGoToDashboard();
          }
        } else if (!res.isNew && res.seller && (res.seller.status === "under_review" || res.seller.status === "pending" || res.seller.status === "rejected")) {
          // Case 2 & 3: Pending/Under review/Rejected -> Application Status
          setStoredSeller(res.seller);
          if (onAuthSuccess) {
            onAuthSuccess(res.seller);
          } else {
            onCheckStatus();
          }
        } else {
          // Case 4: New seller or incomplete draft -> Registration Wizard
          if (res.seller) {
            setStoredSeller(res.seller);
          }
          if (onAuthSuccess && res.seller) {
            onAuthSuccess(res.seller);
          } else {
            onStartRegistration(res.verifiedIdentifier || identifier.trim());
          }
        }
      } else {
        setError("Invalid OTP code. Please check and try again.");
      }
    } catch (err: any) {
      setError(err.message || "Invalid or expired OTP. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleEditIdentifier = () => {
    setStep("identifier");
    setError(null);
    setOtp("");
  };

  const activeCategory = CATEGORY_DETAILS[activeCategoryPill] || CATEGORY_DETAILS["Kirana & Grocery"];

  // Keyboard khulne ke baad input ko visible area ke center me le aao (mobile)
  const keepInputInView = (e: React.FocusEvent<HTMLInputElement>) => {
    const el = e.currentTarget;
    window.setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 300);
  };

  return (
    <div className="seller-sizing-min-h-screen seller-type-bg-white seller-color-text-0f172a seller-type-font-sans seller-type-antialiased seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-sizing-w-full">
      {/* ── TOP NAVBAR ── */}
      <header className="seller-layout-sticky seller-layout-top-0 seller-layout-z-40 seller-type-bg-gradient-to-r seller-utility-from-1e1b4b seller-utility-via-2e1065 seller-utility-to-4c1d95 seller-color-border-b seller-color-border-purple-900-50 seller-surface-shadow-md">
        <div className="seller-sizing-w-full seller-sizing-max-w-1480px seller-spacing-mx-auto seller-spacing-px-4 seller-sm-spacing-px-6 seller-lg-spacing-px-8 seller-sizing-h-16 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-4">
          {/* Brand: Customer Logo + MohallaShop */}
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3 seller-layout-shrink-0">
            <img
              src="/mohallashop.jpg"
              alt="MohallaShop"
              className="seller-sizing-w-9 seller-sizing-h-9 seller-surface-rounded-full seller-layout-object-cover seller-surface-shadow-sm seller-layout-shrink-0 seller-surface-border seller-color-border-white-20"
            />
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-type-whitespace-nowrap">
              <span className="seller-type-font-extrabold seller-type-text-base seller-sm-type-text-lg seller-color-text-white seller-type-tracking-tight">
                MohallaShop
              </span>
            </div>
          </div>

          {/* Right Actions: Logged-in Profile vs Guest Actions */}
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
            {currentSeller ? (
              <div
                onClick={onGoToDashboard}
                className="seller-type-bg-white-10 seller-hover-type-bg-white-20 seller-surface-border seller-color-border-white-20 seller-surface-rounded-xl seller-spacing-px-3 seller-spacing-py-1-5 seller-layout-flex seller-layout-items-center seller-spacing-gap-2-5 seller-interaction-cursor-pointer seller-interaction-transition-all seller-surface-shadow-xs seller-interaction-group"
                title="Open Seller Dashboard"
              >
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-lg seller-type-bg-white seller-color-text-4a148c seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-black seller-type-text-xs seller-layout-shrink-0 seller-layout-overflow-hidden seller-surface-shadow-xs">
                  {currentSeller.logo_url ? (
                    <img src={currentSeller.logo_url} alt="" className="seller-sizing-w-full seller-sizing-h-full seller-layout-object-cover" />
                  ) : (
                    currentSeller.store_name?.[0]?.toUpperCase() || "B"
                  )}
                </div>
                <div className="seller-color-text-left">
                  <div className="seller-type-text-xs seller-type-font-extrabold seller-color-text-white seller-type-leading-tight seller-type-truncate seller-sizing-max-w-140px seller-group-hover-color-text-purple-200 seller-interaction-transition-colors">
                    {currentSeller.display_name || currentSeller.store_name || "Bhanu Kirana & Daily Needs"}
                  </div>
                  <div className="seller-color-text-10px seller-type-font-semibold seller-color-text-purple-200">
                    Store ID: MS00{currentSeller.shop_id || currentSeller.id || "124"} →
                  </div>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onCheckStatus}
                  className="seller-layout-hidden seller-sm-layout-inline-block seller-type-text-xs seller-type-font-semibold seller-color-text-purple-200 seller-hover-color-text-white seller-interaction-transition-colors seller-interaction-cursor-pointer seller-spacing-py-1-5 seller-spacing-px-2"
                >
                  Check Application Status
                </button>
                <button
                  type="button"
                  onClick={onLogin}
                  className="seller-spacing-px-4 seller-spacing-py-2 seller-surface-rounded-xl seller-surface-border seller-color-border-white-20 seller-hover-color-border-white seller-hover-type-bg-white-10 seller-type-text-xs seller-type-font-bold seller-color-text-white seller-interaction-transition-colors seller-interaction-cursor-pointer seller-type-whitespace-nowrap seller-layout-shrink-0"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── MAIN HERO SECTION (COMPACT SPACING, TIGHT FIT) ── */}
      <main className="seller-layout-flex-1 seller-sizing-w-full">
        {/* Hero Background Banner */}
        <section className="seller-layout-relative seller-type-bg-gradient-to-r seller-utility-from-1e1b4b seller-utility-via-2e1065 seller-utility-to-4c1d95 seller-color-text-white seller-spacing-py-6 seller-sm-spacing-py-8 seller-lg-spacing-py-10 seller-spacing-px-4 seller-sm-spacing-px-6 seller-lg-spacing-px-8 seller-layout-overflow-hidden seller-sizing-w-full">
          <div className="seller-layout-absolute seller-layout-inset-0 seller-type-bg-radial-gradient-circle-at-top-right-rgba-139-92-246-0-3-transparent-50 seller-interaction-pointer-events-none" />

          <div className="seller-sizing-w-full seller-sizing-max-w-1480px seller-spacing-mx-auto seller-layout-grid seller-layout-grid-cols-1 seller-lg-layout-grid-cols-12 seller-spacing-gap-6 seller-lg-spacing-gap-10 seller-layout-items-center seller-layout-relative seller-layout-z-10">
            {/* Left Hero Content */}
            <div className="seller-lg-layout-col-span-7 seller-spacing-space-y-3">
              <span className="seller-layout-block seller-color-text-10px seller-sm-color-text-11px seller-type-font-bold seller-color-text-purple-300 seller-type-uppercase seller-type-tracking-wide">
                Partner with MohallaShop
              </span>
              <div className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-lg seller-type-bg-white-10 seller-color-text-purple-200 seller-color-text-11px seller-type-font-bold seller-effect-backdrop-blur-xs seller-surface-border seller-color-border-white-10">
                <span>📍</span>
                <span>Hyperlocal Merchant Network · Morena &amp; Surrounding Areas</span>
              </div>

              <h1 className="seller-type-text-3xl seller-sm-type-text-4xl seller-lg-type-text-5xl seller-type-font-black seller-color-text-white seller-type-tracking-tight seller-type-leading-tight">
                Reach customers far <br className="seller-layout-hidden seller-sm-layout-block" />
                away from you
              </h1>

              <p className="seller-type-text-xs seller-sm-type-text-sm seller-color-text-purple-200-90 seller-type-font-medium seller-sizing-max-w-xl seller-type-leading-relaxed">
                Connect your local store to MohallaShop and deliver groceries, medicines, and daily essentials to nearby families in minutes with 0% platform commission on eligible orders.
              </p>

              {/* Slider pagination dashes */}

              {/* Category Pills & Info */}
              <div className="seller-spacing-pt-1 seller-spacing-space-y-2-5">
                <div className="seller-layout-inline-flex seller-layout-flex-wrap seller-layout-items-center seller-spacing-p-1 seller-surface-rounded-2xl seller-type-bg-black-30 seller-effect-backdrop-blur-md seller-surface-border seller-color-border-white-10 seller-spacing-gap-1">
                  {[
                    "Kirana & Grocery",
                    "Daily Essentials",
                    "Dairy & Bakery",
                    "Pharmacy & Care",
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategoryPill(cat)}
                      className={`seller-spacing-px-3-5 seller-sm-spacing-px-4 seller-spacing-py-1-5 seller-surface-rounded-xl seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-interaction-cursor-pointer seller-type-whitespace-nowrap ${activeCategoryPill === cat
                          ? "seller-type-bg-white seller-color-text-slate-900 seller-surface-shadow-md seller-interaction-scale-102"
                          : "seller-color-text-purple-200 seller-hover-color-text-white seller-hover-type-bg-white-10"
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Interactive Category Details Box */}
                <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-white-10 seller-effect-backdrop-blur-md seller-surface-border seller-color-border-white-15 seller-color-text-white seller-spacing-space-y-2 seller-sizing-max-w-xl seller-interaction-transition-all">
                  <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                    <span className="seller-type-text-xs seller-type-font-extrabold seller-color-text-amber-300 seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-sizing-min-w-0">
                      <span>🏪</span>
                      <span>Eligible Shop Types for {activeCategoryPill}:</span>
                    </span>
                    <span className="seller-color-text-10px seller-color-text-purple-200 seller-type-bg-white-10 seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-type-font-semibold seller-type-whitespace-nowrap seller-layout-shrink-0">
                      Instant Approval
                    </span>
                  </div>

                  <div className="seller-layout-flex seller-layout-flex-wrap seller-spacing-gap-1-5">
                    {activeCategory.shops.map((s, i) => (
                      <span
                        key={i}
                        className="seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-lg seller-type-bg-white-20 seller-color-text-white seller-type-font-semibold seller-color-text-11px seller-surface-border seller-color-border-white-10"
                      >
                        ✓ {s}
                      </span>
                    ))}
                  </div>

                  <div className="seller-spacing-pt-0-5 seller-color-text-11px seller-color-text-purple-200 seller-type-leading-snug">
                    <strong className="seller-color-text-white">Top Demand: </strong>
                    {activeCategory.popular.join(" · ")}
                  </div>

                  <div className="seller-color-text-11px seller-color-text-emerald-300 seller-type-font-bold seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5">
                    <span>✨</span>
                    <span>{activeCategory.benefits}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Hero Card: "Get Started" with INLINE OTP FLOW - Shifted slightly left */}
            <div className="seller-lg-layout-col-span-5 seller-sizing-w-full seller-layout-flex seller-layout-justify-center seller-lg-layout-justify-start seller-lg-spacing-pl-3">
              <div className="seller-type-bg-white seller-surface-rounded-3xl seller-spacing-p-6 seller-sm-spacing-p-7 seller-surface-shadow-2xl seller-surface-border seller-color-border-slate-100 seller-color-text-slate-900 seller-sizing-w-full seller-sizing-max-w-md">
                {step === "identifier" ? (
                  usePasswordMode ? (
                    /* ── PASSWORD LOGIN MODE ── */
                    <>
                      <div className="seller-layout-flex seller-layout-items-start seller-layout-justify-between seller-spacing-mb-2">
                        <div>
                          <h3 className="seller-color-text-xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight">
                            Sign In with Password
                          </h3>
                          <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-0-5">
                            Enter your registered mobile or email and password
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setUsePasswordMode(false);
                            setError(null);
                          }}
                          className="seller-type-text-xs seller-type-font-bold seller-color-text-5b21f5 seller-hover-utility-underline seller-interaction-cursor-pointer seller-spacing-pt-1"
                        >
                          Use OTP
                        </button>
                      </div>

                      {error && (
                        <div className="seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-rose-50 seller-surface-border seller-color-border-rose-200 seller-color-text-rose-700 seller-type-text-xs seller-type-font-semibold seller-spacing-mt-2">
                          {error}
                        </div>
                      )}

                      <form onSubmit={handlePasswordLogin} className="seller-spacing-space-y-3 seller-spacing-mt-3">
                        <div>
                          <label className="seller-color-text-11px seller-type-font-bold seller-color-text-slate-600 seller-layout-block seller-spacing-mb-1">
                            Mobile Number or Email
                          </label>
                          <input
                            type="text"
                            value={identifier}
                            onChange={(e) => {
                              setIdentifier(e.target.value);
                              if (error) setError(null);
                            }}
                            placeholder="Enter Mobile number or Email"
                            onFocus={keepInputInView}
                            className="seller-sizing-w-full seller-spacing-px-4 seller-spacing-py-2-5 seller-type-text-xs seller-sm-type-text-sm seller-type-font-semibold seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-slate-50-50 seller-hover-type-bg-white seller-focus-type-bg-white seller-color-text-slate-900 seller-color-placeholder-slate-400 seller-interaction-transition-all"
                          />
                        </div>

                        <div>
                          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-1">
                            <label className="seller-color-text-11px seller-type-font-bold seller-color-text-slate-600">
                              Password
                            </label>
                            <button
                              type="button"
                              onClick={() => setShowPassword((p) => !p)}
                              className="seller-color-text-11px seller-type-font-bold seller-color-text-5b21f5 seller-hover-utility-underline seller-interaction-cursor-pointer"
                            >
                              {showPassword ? "Hide" : "Show"}
                            </button>
                          </div>
                          <div className="seller-layout-relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              value={password}
                              onChange={(e) => {
                                setPassword(e.target.value);
                                if (error) setError(null);
                              }}
                              placeholder="Enter your seller account password"
                              className="seller-sizing-w-full seller-spacing-px-4 seller-spacing-py-2-5 seller-type-text-xs seller-sm-type-text-sm seller-type-font-semibold seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-slate-50-50 seller-hover-type-bg-white seller-focus-type-bg-white seller-color-text-slate-900 seller-color-placeholder-slate-400 seller-interaction-transition-all"
                            />
                          </div>
                        </div>

                        <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-type-text-xs seller-spacing-pt-0-5">
                          <button
                            type="button"
                            onClick={() => {
                              setUsePasswordMode(false);
                              setError(null);
                            }}
                            className="seller-color-text-5b21f5 seller-type-font-semibold seller-hover-utility-underline seller-interaction-cursor-pointer"
                          >
                            ← Login with OTP instead
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={isLoggingInWithPassword}
                          className="seller-sizing-w-full seller-spacing-py-3-5 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-black seller-type-text-xs seller-sm-type-text-sm seller-surface-shadow-md seller-surface-shadow-5b21f5-25 seller-interaction-transition-all seller-interaction-cursor-pointer seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-2 seller-disabled-effect-opacity-60"
                        >
                          {isLoggingInWithPassword ? (
                            <>
                              <span className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-border-2 seller-color-border-white-30 seller-color-border-t-white seller-surface-rounded-full seller-interaction-animate-spin" />
                              <span>Signing In...</span>
                            </>
                          ) : (
                            <>
                              <span>Sign In</span>
                              <IconArrowRight className="seller-sizing-w-4 seller-sizing-h-4" size={16} />
                            </>
                          )}
                        </button>

                        {/* Trust Highlights */}
                        <div className="seller-spacing-pt-2 seller-color-border-t seller-color-border-slate-100 seller-layout-grid seller-layout-grid-cols-3 seller-spacing-gap-1-5 seller-color-text-center seller-color-text-10px seller-color-text-slate-500 seller-type-font-semibold">
                          <div className="seller-spacing-p-1-5 seller-surface-rounded-lg seller-type-bg-slate-50">⚡ 2-min setup</div>
                          <div className="seller-spacing-p-1-5 seller-surface-rounded-lg seller-type-bg-slate-50">💰 0% commission</div>
                          <div className="seller-spacing-p-1-5 seller-surface-rounded-lg seller-type-bg-slate-50">🛵 Fleet ready</div>
                        </div>
                      </form>
                    </>
                  ) : (
                    /* ── OTP LOGIN / GET STARTED MODE ── */
                    <>
                      <div className="seller-layout-flex seller-layout-items-start seller-layout-justify-between seller-spacing-mb-2">
                        <div>
                          <h3 className="seller-color-text-xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight">
                            Get Started
                          </h3>
                          <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-0-5">
                            Enter your mobile number or email ID to continue
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowInfo((v) => !v)}
                          className="seller-sizing-w-5 seller-sizing-h-5 seller-surface-rounded-full seller-type-bg-slate-100 seller-hover-type-bg-slate-200 seller-color-text-slate-500 seller-type-text-xs seller-type-font-bold seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-interaction-cursor-pointer seller-layout-shrink-0"
                          title="How seller sign in works"
                          aria-label="Sign in help"
                        >
                          i
                        </button>
                      </div>

                      {showInfo && (
                        <div className="seller-spacing-mb-1 seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-f5f3ff seller-surface-border seller-color-border-ddd6fe seller-color-text-11px seller-color-text-slate-600 seller-type-leading-relaxed">
                          New seller? Enter your mobile number or email — your account will be created instantly.
                          Existing seller? Sign in via OTP or <strong className="seller-color-text-5b21f5">Use Password</strong>.
                        </div>
                      )}

                      {error && (
                        <div className="seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-rose-50 seller-surface-border seller-color-border-rose-200 seller-color-text-rose-700 seller-type-text-xs seller-type-font-semibold seller-spacing-mt-2">
                          {error}
                        </div>
                      )}

                      <form onSubmit={handleSendOtp} className="seller-spacing-space-y-3 seller-spacing-mt-3">
                        <div>
                          <input
                            type="text"
                            value={identifier}
                            onChange={(e) => {
                              setIdentifier(e.target.value);
                              if (error) setError(null);
                            }}
                            placeholder="Enter Mobile number or Email"
                            onFocus={keepInputInView}
                            className="seller-sizing-w-full seller-spacing-px-4 seller-spacing-py-3 seller-type-text-xs seller-sm-type-text-sm seller-type-font-semibold seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-slate-50-50 seller-hover-type-bg-white seller-focus-type-bg-white seller-color-text-slate-900 seller-color-placeholder-slate-400 seller-interaction-transition-all"
                          />
                          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pt-1-5 seller-spacing-px-0-5">
                            <span className="seller-color-text-11px seller-color-text-slate-500">Already have an account?</span>
                            <button
                              type="button"
                              onClick={() => {
                                setUsePasswordMode(true);
                                setError(null);
                              }}
                              className="seller-type-text-xs seller-type-font-bold seller-color-text-5b21f5 seller-hover-utility-underline seller-interaction-cursor-pointer"
                            >
                              Use Password →
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isLoading}
                          className="seller-sizing-w-full seller-spacing-py-3-5 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-black seller-type-text-xs seller-sm-type-text-sm seller-surface-shadow-md seller-surface-shadow-5b21f5-25 seller-interaction-transition-all seller-interaction-cursor-pointer seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-2 seller-disabled-effect-opacity-60"
                        >
                          {isLoading ? (
                            <>
                              <span className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-border-2 seller-color-border-white-30 seller-color-border-t-white seller-surface-rounded-full seller-interaction-animate-spin" />
                              <span>Sending OTP...</span>
                            </>
                          ) : (
                            <>
                              <span>Continue</span>
                              <IconArrowRight className="seller-sizing-w-4 seller-sizing-h-4" size={16} />
                            </>
                          )}
                        </button>

                        <p className="seller-color-text-10px seller-color-text-slate-400 seller-color-text-center seller-type-leading-normal seller-spacing-pt-0-5">
                          By continuing, I agree to MohallaShop&apos;s{" "}
                          <span className="seller-color-text-5b21f5 seller-type-font-semibold seller-utility-underline seller-interaction-cursor-pointer">
                            terms &amp; conditions
                          </span>
                        </p>

                        {/* Trust Highlights */}
                        <div className="seller-spacing-pt-2 seller-color-border-t seller-color-border-slate-100 seller-layout-grid seller-layout-grid-cols-3 seller-spacing-gap-1-5 seller-color-text-center seller-color-text-10px seller-color-text-slate-500 seller-type-font-semibold">
                          <div className="seller-spacing-p-1-5 seller-surface-rounded-lg seller-type-bg-slate-50">⚡ 2-min setup</div>
                          <div className="seller-spacing-p-1-5 seller-surface-rounded-lg seller-type-bg-slate-50">💰 0% commission</div>
                          <div className="seller-spacing-p-1-5 seller-surface-rounded-lg seller-type-bg-slate-50">🛵 Fleet ready</div>
                        </div>
                      </form>
                    </>
                  )
                ) : (
                  /* ── INLINE OTP VERIFICATION STATE (Step 2 & 3) ── */
                  <div className="seller-spacing-space-y-3-5 seller-animation-enter seller-animation-fade-in seller-interaction-duration-200">
                    <div className="seller-layout-flex seller-layout-items-start seller-layout-justify-between">
                      <div>
                        <h3 className="seller-color-text-xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight">
                          Verify OTP
                        </h3>
                        <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-0-5">
                          Enter 6-digit code sent to{" "}
                          <span className="seller-type-font-bold seller-color-text-slate-800">{maskedTarget}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleEditIdentifier}
                        className="seller-type-text-xs seller-type-font-bold seller-color-text-5b21f5 seller-hover-utility-underline seller-interaction-cursor-pointer seller-layout-flex seller-layout-items-center seller-spacing-gap-1 seller-spacing-pt-1"
                      >
                        <span>Change</span>
                        <span>✎</span>
                      </button>
                    </div>

                    {error && (
                      <div className="seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-rose-50 seller-surface-border seller-color-border-rose-200 seller-color-text-rose-700 seller-type-text-xs seller-type-font-semibold">
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleVerifyOtp} className="seller-spacing-space-y-3-5">
                      <div>
                        <input
                          ref={otpInputRef}
                          type="text"
                          maxLength={6}
                          value={otp}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                            setOtp(val);
                            if (error) setError(null);
                          }}
                          placeholder="• • • • • •"
                          className="seller-sizing-w-full seller-spacing-px-4 seller-spacing-py-3 seller-color-text-center seller-type-tracking-0-4em seller-type-text-lg seller-type-font-black seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-slate-50-50 seller-hover-type-bg-white seller-focus-type-bg-white seller-color-text-slate-900 seller-color-placeholder-slate-400 seller-interaction-transition-all seller-type-font-mono"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isVerifying || otp.length < 6}
                        className="seller-sizing-w-full seller-spacing-py-3-5 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-black seller-type-text-xs seller-sm-type-text-sm seller-surface-shadow-md seller-surface-shadow-5b21f5-25 seller-interaction-transition-all seller-interaction-cursor-pointer seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-2 seller-disabled-effect-opacity-50"
                      >
                        {isVerifying ? (
                          <>
                            <span className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-border-2 seller-color-border-white-30 seller-color-border-t-white seller-surface-rounded-full seller-interaction-animate-spin" />
                            <span>Verifying Account...</span>
                          </>
                        ) : (
                          <>
                            <span>Verify OTP &amp; Continue</span>
                            <IconArrowRight className="seller-sizing-w-4 seller-sizing-h-4" size={16} />
                          </>
                        )}
                      </button>

                      {/* Resend Countdown Row */}
                      <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-type-text-xs seller-type-font-semibold seller-color-text-slate-500 seller-spacing-pt-1">
                        <button
                          type="button"
                          onClick={handleEditIdentifier}
                          className="seller-hover-color-text-slate-800 seller-interaction-transition-colors seller-interaction-cursor-pointer seller-color-text-11px"
                        >
                          ← Back
                        </button>

                        <div>
                          {countdown > 0 ? (
                            <span className="seller-color-text-11px seller-color-text-slate-400">
                              Resend OTP in <strong className="seller-color-text-purple-700 seller-type-font-bold">{countdown}s</strong>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSendOtp()}
                              disabled={isLoading}
                              className="seller-color-text-11px seller-type-font-bold seller-color-text-5b21f5 seller-hover-utility-underline seller-interaction-cursor-pointer"
                            >
                              Resend OTP
                            </button>
                          )}
                        </div>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── LIVE NETWORK METRICS STRIP ── */}
        <section className="seller-type-bg-white seller-color-border-y seller-color-border-slate-200-80 seller-spacing-py-4 seller-sm-spacing-py-5 seller-spacing-px-4 seller-sm-spacing-px-6 seller-lg-spacing-px-8 seller-sizing-w-full">
          <div className="seller-sizing-w-full seller-sizing-max-w-1480px seller-spacing-mx-auto">
            <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-sm-layout-justify-between seller-spacing-gap-1-5 seller-spacing-mb-3 seller-spacing-pb-2-5 seller-color-border-b seller-color-border-slate-100">
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                <span className="seller-sizing-w-2-5 seller-sizing-h-2-5 seller-surface-rounded-full seller-type-bg-emerald-500 seller-interaction-animate-pulse" />
                <h3 className="seller-type-text-xs seller-type-font-black seller-type-uppercase seller-type-tracking-wider seller-color-text-slate-700">
                  Live Hyperlocal Network Across Morena &amp; Surrounding Areas
                </h3>
              </div>
              <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-400">
                Realtime ecosystem stats · Updated every 5 minutes
              </span>
            </div>

            <div className="seller-layout-grid seller-layout-grid-cols-2 seller-lg-layout-grid-cols-4 seller-spacing-gap-3 seller-sm-spacing-gap-4">
              {/* Metric 1 */}
              <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-gradient-to-br seller-utility-from-purple-50-60 seller-utility-to-white seller-surface-border seller-color-border-purple-100-80 seller-surface-shadow-2xs">
                <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-1-5">
                  <span className="seller-color-text-11px seller-type-font-bold seller-color-text-purple-700 seller-type-uppercase seller-type-tracking-wide">
                    Registered Customers
                  </span>
                  <div className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-lg seller-type-bg-purple-100 seller-color-text-5b21f5 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-xs">
                    👥
                  </div>
                </div>
                <div className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight">
                  <AnimatedCounter value={18420} suffix="+" duration={1500} />
                </div>
                <p className="seller-color-text-11px seller-color-text-slate-500 seller-type-font-medium seller-spacing-mt-0-5">
                  Active buyers ordering daily essentials
                </p>
              </div>

              {/* Metric 2 */}
              <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-gradient-to-br seller-utility-from-emerald-50-60 seller-utility-to-white seller-surface-border seller-color-border-emerald-100-80 seller-surface-shadow-2xs">
                <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-1-5">
                  <span className="seller-color-text-11px seller-type-font-bold seller-color-text-emerald-700 seller-type-uppercase seller-type-tracking-wide">
                    Registered Sellers
                  </span>
                  <div className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-lg seller-type-bg-emerald-100 seller-color-text-emerald-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-xs">
                    🏪
                  </div>
                </div>
                <div className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight">
                  <AnimatedCounter value={1280} suffix="+" duration={1500} />
                </div>
                <p className="seller-color-text-11px seller-color-text-slate-500 seller-type-font-medium seller-spacing-mt-0-5">
                  Kirana, dairy, bakery &amp; pharmacy stores
                </p>
              </div>

              {/* Metric 3 */}
              <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-gradient-to-br seller-utility-from-amber-50-60 seller-utility-to-white seller-surface-border seller-color-border-amber-100-80 seller-surface-shadow-2xs">
                <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-1-5">
                  <span className="seller-color-text-11px seller-type-font-bold seller-color-text-amber-700 seller-type-uppercase seller-type-tracking-wide">
                    Delivery Riders
                  </span>
                  <div className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-lg seller-type-bg-amber-100 seller-color-text-amber-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-xs">
                    🛵
                  </div>
                </div>
                <div className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight">
                  <AnimatedCounter value={450} suffix="+" duration={1500} />
                </div>
                <p className="seller-color-text-11px seller-color-text-slate-500 seller-type-font-medium seller-spacing-mt-0-5">
                  On-ground fleet for 15-30 min delivery
                </p>
              </div>

              {/* Metric 4 */}
              <div className="seller-spacing-p-3-5 seller-surface-rounded-2xl seller-type-bg-gradient-to-br seller-utility-from-blue-50-60 seller-utility-to-white seller-surface-border seller-color-border-blue-100-80 seller-surface-shadow-2xs">
                <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-mb-1-5">
                  <span className="seller-color-text-11px seller-type-font-bold seller-color-text-blue-700 seller-type-uppercase seller-type-tracking-wide">
                    Orders Delivered
                  </span>
                  <div className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-lg seller-type-bg-blue-100 seller-color-text-blue-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-xs">
                    📦
                  </div>
                </div>
                <div className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight">
                  <AnimatedCounter value={52600} suffix="+" duration={1500} />
                </div>
                <p className="seller-color-text-11px seller-color-text-slate-500 seller-type-font-medium seller-spacing-mt-0-5">
                  Fulfilled directly by neighborhood shops
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── LOWER SECTION: 3 Steps + Keep Documents Handy ── */}
        <section className="seller-spacing-py-6 seller-sm-spacing-py-7 seller-spacing-px-4 seller-sm-spacing-px-6 seller-lg-spacing-px-8 seller-type-bg-f8fafc seller-sizing-w-full seller-color-border-b seller-color-border-slate-200-60">
          <div className="seller-sizing-max-w-7xl seller-spacing-mx-auto seller-layout-grid seller-layout-grid-cols-1 seller-md-layout-grid-cols-12 seller-spacing-gap-5 seller-layout-items-stretch">
            {/* Left: 3 Steps */}
            <div className="seller-md-layout-col-span-7 seller-type-bg-white seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
              <div>
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-spacing-mb-1">
                  <span className="seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-md seller-type-bg-purple-50 seller-color-text-5b21f5 seller-color-text-10px seller-type-font-extrabold seller-type-uppercase seller-type-tracking-wide">
                    Fast Onboarding
                  </span>
                  <span className="seller-type-text-xs seller-type-font-semibold seller-color-text-slate-400">· Ready in 24 hrs</span>
                </div>
                <h2 className="seller-type-text-lg seller-sm-color-text-xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mb-3-5">
                  Get your store delivery-ready in 3 simple steps
                </h2>

                <div className="seller-spacing-space-y-3">
                  <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-3 seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-slate-50-70 seller-surface-border seller-color-border-slate-100">
                    <div className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-lg seller-type-bg-5b21f5 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-black seller-type-text-xs seller-layout-shrink-0 seller-surface-shadow-2xs">
                      1
                    </div>
                    <div>
                      <h4 className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">
                        Verify mobile number or email ID
                      </h4>
                      <p className="seller-color-text-11px seller-color-text-slate-500 seller-spacing-mt-0-5">
                        Instant 6-digit OTP verification to secure and register your shop profile.
                      </p>
                    </div>
                  </div>

                  <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-3 seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-slate-50-70 seller-surface-border seller-color-border-slate-100">
                    <div className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-lg seller-type-bg-5b21f5 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-black seller-type-text-xs seller-layout-shrink-0 seller-surface-shadow-2xs">
                      2
                    </div>
                    <div>
                      <h4 className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">
                        Enter shop name, category &amp; address
                      </h4>
                      <p className="seller-color-text-11px seller-color-text-slate-500 seller-spacing-mt-0-5">
                        Tell us your physical shop location and categories of products you sell.
                      </p>
                    </div>
                  </div>

                  <div className="seller-layout-flex seller-layout-items-start seller-spacing-gap-3 seller-spacing-p-2-5 seller-surface-rounded-xl seller-type-bg-slate-50-70 seller-surface-border seller-color-border-slate-100">
                    <div className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-lg seller-type-bg-5b21f5 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-black seller-type-text-xs seller-layout-shrink-0 seller-surface-shadow-2xs">
                      3
                    </div>
                    <div>
                      <h4 className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">
                        Add PAN &amp; bank payout details
                      </h4>
                      <p className="seller-color-text-11px seller-color-text-slate-500 seller-spacing-mt-0-5">
                        Direct automated weekly bank settlements for all customer orders every 7 days.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Documents */}
            <div className="seller-md-layout-col-span-5 seller-type-bg-white seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-layout-flex seller-layout-flex-col seller-layout-justify-between">
              <div>
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-spacing-mb-1">
                  <span className="seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-md seller-type-bg-amber-50 seller-color-text-amber-700 seller-color-text-10px seller-type-font-extrabold seller-type-uppercase seller-type-tracking-wide">
                    Document Checklist
                  </span>
                </div>
                <h2 className="seller-type-text-lg seller-sm-color-text-xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mb-1">
                  Keep these documents handy
                </h2>
                <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mb-3">
                  Fast merchant verification with standard identification:
                </p>

                <div className="seller-spacing-space-y-2">
                  {[
                    {
                      title: "PAN Card",
                      desc: "Personal or business PAN for tax & payouts.",
                      badge: "Mandatory",
                      badgeColor: "bg-purple-100 text-[#5B21F5]",
                    },
                    {
                      title: "Bank Account Details",
                      desc: "Passbook copy or cancelled cheque for earnings.",
                      badge: "Mandatory",
                      badgeColor: "bg-purple-100 text-[#5B21F5]",
                    },
                    {
                      title: "FSSAI Registration",
                      desc: "Required for food, grocery and packaged snacks.",
                      badge: "Food & Kirana",
                      badgeColor: "bg-amber-100 text-amber-700",
                    },
                    {
                      title: "Shop Front Photo",
                      desc: "Photo showing signboard and store entrance.",
                      badge: "Recommended",
                      badgeColor: "bg-emerald-100 text-emerald-700",
                    },
                  ].map((doc, idx) => (
                    <div key={idx} className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-p-2 seller-surface-rounded-xl seller-type-bg-slate-50-80 seller-surface-border seller-color-border-slate-100">
                      <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-sizing-min-w-0">
                        <span className="seller-type-text-sm seller-layout-shrink-0">📄</span>
                        <div className="seller-sizing-min-w-0">
                          <h4 className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900 seller-type-truncate">{doc.title}</h4>
                          <p className="seller-color-text-10px seller-color-text-slate-400 seller-type-truncate">{doc.desc}</p>
                        </div>
                      </div>
                      <span className={`seller-color-text-9-5px seller-type-font-bold seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-layout-shrink-0 seller-spacing-ml-2 ${doc.badgeColor}`}>
                        {doc.badge}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── WHY MOHALLASHOP PARTNER ── */}
        <section className="seller-spacing-py-8 seller-sm-spacing-py-10 seller-spacing-px-4 seller-sm-spacing-px-6 seller-lg-spacing-px-8 seller-type-bg-white seller-sizing-w-full seller-color-border-t seller-color-border-slate-100">
          <div className="seller-sizing-max-w-7xl seller-spacing-mx-auto">
            <div className="seller-color-text-center seller-sizing-max-w-2xl seller-spacing-mx-auto seller-spacing-mb-8">
              <span className="seller-type-text-xs seller-type-font-bold seller-color-text-5b21f5 seller-type-uppercase seller-type-tracking-wide">
                Why Choose MohallaShop
              </span>
              <h2 className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-1">
                Everything you need to grow your offline store online
              </h2>
              <p className="seller-type-text-xs seller-sm-type-text-sm seller-color-text-slate-500 seller-spacing-mt-1-5">
                Empowering neighborhood merchants with digital cataloging, local order dispatch, and transparent weekly payouts.
              </p>
            </div>

            <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-lg-layout-grid-cols-4 seller-spacing-gap-4">
              {[
                {
                  icon: "🚀",
                  title: "10-Minute Setup",
                  desc: "Start receiving neighborhood customer orders within minutes of registration approval.",
                },
                {
                  icon: "💰",
                  title: "0% Initial Commission",
                  desc: "Keep 100% of your earnings on qualifying introductory orders with zero hidden fees.",
                },
                {
                  icon: "🛵",
                  title: "Hyperlocal Delivery Fleet",
                  desc: "MohallaShop riders pick up and deliver from your shop in under 15-30 minutes.",
                },
                {
                  icon: "🏦",
                  title: "Guaranteed Weekly Settlements",
                  desc: "Direct bank transfers every 7 days with clear order-wise earnings breakdowns.",
                },
              ].map((feat, i) => (
                <div
                  key={i}
                  className="seller-spacing-p-4 seller-sm-spacing-p-5 seller-surface-rounded-2xl seller-type-bg-fafafc seller-surface-border seller-color-border-slate-200-80 seller-hover-color-border-5b21f5-40 seller-hover-type-bg-white seller-hover-surface-shadow-md seller-interaction-transition-all seller-interaction-group"
                >
                  <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-purple-100 seller-type-text-lg seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-mb-3 seller-group-hover-interaction-scale-110 seller-interaction-transition-transform">
                    {feat.icon}
                  </div>
                  <h3 className="seller-type-font-extrabold seller-type-text-sm seller-color-text-slate-900">{feat.title}</h3>
                  <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-1 seller-type-leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>

            {/* Merchant Growth Stats Strip */}
            <div className="seller-spacing-mt-8 seller-spacing-p-6 seller-surface-rounded-3xl seller-type-bg-gradient-to-r seller-utility-from-1e1b4b seller-utility-via-4a148c seller-utility-to-5b21f5 seller-color-text-white seller-layout-grid seller-layout-grid-cols-2 seller-sm-layout-grid-cols-4 seller-spacing-gap-4 seller-sm-spacing-gap-6 seller-color-text-center">
              <div>
                <div className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black">
                  <AnimatedCounter value={500} suffix="+" duration={1500} />
                </div>
                <div className="seller-type-text-xs seller-color-text-purple-200 seller-type-font-medium seller-spacing-mt-1">Active Store Partners</div>
              </div>
              <div>
                <div className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black">
                  <AnimatedCounter value={25000} suffix="+" duration={1500} />
                </div>
                <div className="seller-type-text-xs seller-color-text-purple-200 seller-type-font-medium seller-spacing-mt-1">Monthly Orders</div>
              </div>
              <div>
                <div className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black">
                  <AnimatedCounter value={99} suffix=".4%" duration={1500} />
                </div>
                <div className="seller-type-text-xs seller-color-text-purple-200 seller-type-font-medium seller-spacing-mt-1">On-Time Dispatches</div>
              </div>
              <div>
                <div className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black">4.8 ★</div>
                <div className="seller-type-text-xs seller-color-text-purple-200 seller-type-font-medium seller-spacing-mt-1">Merchant Rating</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── RICH MODERN FOOTER ── */}
      <footer className="seller-type-bg-slate-950 seller-color-text-slate-400 seller-spacing-py-10 seller-spacing-px-4 seller-sm-spacing-px-6 seller-lg-spacing-px-8 seller-color-border-t seller-color-border-slate-800 seller-type-text-xs seller-sizing-w-full">
        <div className="seller-sizing-max-w-7xl seller-spacing-mx-auto">
          <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-lg-layout-grid-cols-5 seller-spacing-gap-8 seller-spacing-pb-8 seller-color-border-b seller-color-border-slate-800">
            {/* Col 1: Brand Info */}
            <div className="seller-lg-layout-col-span-2 seller-spacing-space-y-3">
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
                <div className="seller-sizing-w-8 seller-sizing-h-8 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-color-text-white seller-type-font-black seller-type-text-sm seller-surface-shadow-md">
                  M
                </div>
                <div>
                  <span className="seller-type-font-extrabold seller-type-text-base seller-color-text-white seller-type-tracking-tight">MohallaShop</span>
                  <span className="seller-layout-block seller-color-text-10px seller-color-text-purple-300 seller-type-font-bold seller-type-uppercase seller-type-tracking-wider">Merchant Network</span>
                </div>
              </div>
              <p className="seller-type-text-xs seller-color-text-slate-400 seller-sizing-max-w-sm seller-type-leading-relaxed">
                Empowering Morena&apos;s neighborhood kiranas, pharmacies, dairies and retail stores to serve local customers with 15–30 minute quick deliveries.
              </p>
              <div className="seller-color-text-11px seller-color-text-slate-500 seller-type-font-medium">
                📍 Operating Hub: Civil Lines &amp; Station Road, Morena (M.P.) — 476001
              </div>
            </div>

            {/* Col 2: Merchant Portal Links */}
            <div>
              <h4 className="seller-type-text-xs seller-type-font-black seller-color-text-white seller-type-uppercase seller-type-tracking-wider seller-spacing-mb-3">Merchant Hub</h4>
              <ul className="seller-spacing-space-y-2">
                <li><span onClick={onLogin} className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Seller Login</span></li>
                <li><span onClick={() => onStartRegistration()} className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Register New Store</span></li>
                <li><span onClick={onCheckStatus} className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Application Status</span></li>
                {currentSeller && (
                  <li><span onClick={onGoToDashboard} className="seller-color-text-purple-400 seller-hover-color-text-purple-300 seller-type-font-bold seller-interaction-cursor-pointer seller-interaction-transition-colors">Open Dashboard →</span></li>
                )}
              </ul>
            </div>

            {/* Col 3: Categories */}
            <div>
              <h4 className="seller-type-text-xs seller-type-font-black seller-color-text-white seller-type-uppercase seller-type-tracking-wider seller-spacing-mb-3">Eligible Shops</h4>
              <ul className="seller-spacing-space-y-2">
                <li><span className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Kirana &amp; Grocery</span></li>
                <li><span className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Dairy, Milk &amp; Bakery</span></li>
                <li><span className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Medical &amp; Chemist</span></li>
                <li><span className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Snacks &amp; Daily Needs</span></li>
              </ul>
            </div>

            {/* Col 4: Support & Help */}
            <div>
              <h4 className="seller-type-text-xs seller-type-font-black seller-color-text-white seller-type-uppercase seller-type-tracking-wider seller-spacing-mb-3">Support &amp; Safety</h4>
              <ul className="seller-spacing-space-y-2">
                <li><span className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Seller Helpline: +91 98260 12345</span></li>
                <li><span className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Email: support@mohallashop.in</span></li>
                <li><span className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Weekly Payout Guidelines</span></li>
                <li><span className="seller-hover-color-text-white seller-interaction-cursor-pointer seller-interaction-transition-colors">Terms &amp; Merchant Policies</span></li>
              </ul>
            </div>
          </div>

          <div className="seller-spacing-pt-6 seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-layout-items-center seller-layout-justify-between seller-spacing-gap-3 seller-color-text-11px seller-color-text-slate-500">
            <div>
              © {new Date().getFullYear()} MohallaShop Technologies Pvt. Ltd. All rights reserved.
            </div>
            <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-4">
              <span className="seller-hover-color-text-slate-300 seller-interaction-cursor-pointer seller-interaction-transition-colors">Privacy Policy</span>
              <span>·</span>
              <span className="seller-hover-color-text-slate-300 seller-interaction-cursor-pointer seller-interaction-transition-colors">Terms of Service</span>
              <span>·</span>
              <span className="seller-hover-color-text-slate-300 seller-interaction-cursor-pointer seller-interaction-transition-colors">Settlement Policy</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SellerIntroPage;

