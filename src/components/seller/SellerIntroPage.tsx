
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
        } else if (!res.isNew && res.seller && (res.seller.status === "under_review" || res.seller.status === "submitted" || res.seller.status === "rejected")) {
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
    <div className="min-h-screen bg-white text-[#0F172A] font-sans antialiased flex flex-col justify-between w-full">
      {/* ── TOP NAVBAR ── */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#1E1B4B] via-[#2E1065] to-[#4C1D95] border-b border-purple-900/50 shadow-md">
        <div className="w-full max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand: Customer Logo + MohallaShop */}
          <div className="flex items-center gap-3 shrink-0">
            <img
              src="/mohallashop.jpg"
              alt="MohallaShop"
              className="w-9 h-9 rounded-full object-cover shadow-sm shrink-0 border border-white/20"
            />
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                MohallaShop
              </span>
            </div>
          </div>

          {/* Right Actions: Logged-in Profile vs Guest Actions */}
          <div className="flex items-center gap-3">
            {currentSeller ? (
              <div
                onClick={onGoToDashboard}
                className="bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl px-3 py-1.5 flex items-center gap-2.5 cursor-pointer transition-all shadow-xs group"
                title="Open Seller Dashboard"
              >
                <div className="w-8 h-8 rounded-lg bg-white text-[#4A148C] flex items-center justify-center font-black text-xs shrink-0 overflow-hidden shadow-xs">
                  {currentSeller.logo_url ? (
                    <img src={currentSeller.logo_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    currentSeller.store_name?.[0]?.toUpperCase() || "B"
                  )}
                </div>
                <div className="text-left">
                  <div className="text-xs font-extrabold text-white leading-tight truncate max-w-[140px] group-hover:text-purple-200 transition-colors">
                    {currentSeller.display_name || currentSeller.store_name || "Bhanu Kirana & Daily Needs"}
                  </div>
                  <div className="text-[10px] font-semibold text-purple-200">
                    Store ID: MS00{currentSeller.shop_id || currentSeller.id || "124"} →
                  </div>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onCheckStatus}
                  className="hidden sm:inline-block text-xs font-semibold text-purple-200 hover:text-white transition-colors cursor-pointer py-1.5 px-2"
                >
                  Check Application Status
                </button>
                <button
                  type="button"
                  onClick={onLogin}
                  className="px-4 py-2 rounded-xl border border-white/20 hover:border-white hover:bg-white/10 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── MAIN HERO SECTION (COMPACT SPACING, TIGHT FIT) ── */}
      <main className="flex-1 w-full">
        {/* Hero Background Banner */}
        <section className="relative bg-gradient-to-r from-[#1E1B4B] via-[#2E1065] to-[#4C1D95] text-white py-6 sm:py-8 lg:py-10 px-4 sm:px-6 lg:px-8 overflow-hidden w-full">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.3),transparent_50%)] pointer-events-none" />

          <div className="w-full max-w-[1480px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center relative z-10">
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-3">
              <span className="block text-[10px] sm:text-[11px] font-bold text-purple-300 uppercase tracking-wide">
                Partner with MohallaShop
              </span>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-purple-200 text-[11px] font-bold backdrop-blur-xs border border-white/10">
                <span>📍</span>
                <span>Hyperlocal Merchant Network · Morena &amp; Surrounding Areas</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                Reach customers far <br className="hidden sm:block" />
                away from you
              </h1>

              <p className="text-xs sm:text-sm text-purple-200/90 font-medium max-w-xl leading-relaxed">
                Connect your local store to MohallaShop and deliver groceries, medicines, and daily essentials to nearby families in minutes with 0% platform commission on eligible orders.
              </p>

              {/* Slider pagination dashes */}

              {/* Category Pills & Info */}
              <div className="pt-1 space-y-2.5">
                <div className="inline-flex flex-wrap items-center p-1 rounded-2xl bg-black/30 backdrop-blur-md border border-white/10 gap-1">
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
                      className={`px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${activeCategoryPill === cat
                          ? "bg-white text-slate-900 shadow-md scale-102"
                          : "text-purple-200 hover:text-white hover:bg-white/10"
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Interactive Category Details Box */}
                <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-white space-y-2 max-w-xl transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5 min-w-0">
                      <span>🏪</span>
                      <span>Eligible Shop Types for {activeCategoryPill}:</span>
                    </span>
                    <span className="text-[10px] text-purple-200 bg-white/10 px-2 py-0.5 rounded-full font-semibold whitespace-nowrap shrink-0">
                      Instant Approval
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {activeCategory.shops.map((s, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-lg bg-white/20 text-white font-semibold text-[11px] border border-white/10"
                      >
                        ✓ {s}
                      </span>
                    ))}
                  </div>

                  <div className="pt-0.5 text-[11px] text-purple-200 leading-snug">
                    <strong className="text-white">Top Demand: </strong>
                    {activeCategory.popular.join(" · ")}
                  </div>

                  <div className="text-[11px] text-emerald-300 font-bold flex items-center gap-1.5">
                    <span>✨</span>
                    <span>{activeCategory.benefits}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Hero Card: "Get Started" with INLINE OTP FLOW - Shifted slightly left */}
            <div className="lg:col-span-5 w-full flex justify-center lg:justify-start lg:pl-3">
              <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-100 text-slate-900 w-full max-w-md">
                {step === "identifier" ? (
                  usePasswordMode ? (
                    /* ── PASSWORD LOGIN MODE ── */
                    <>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-black text-slate-900 tracking-tight">
                            Sign In with Password
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Enter your registered mobile or email and password
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setUsePasswordMode(false);
                            setError(null);
                          }}
                          className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer pt-1"
                        >
                          Use OTP
                        </button>
                      </div>

                      {error && (
                        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold mt-2">
                          {error}
                        </div>
                      )}

                      <form onSubmit={handlePasswordLogin} className="space-y-3 mt-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">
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
                            className="w-full px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 focus:outline-none focus:border-[#5B21F5] bg-slate-50/50 hover:bg-white focus:bg-white text-slate-900 placeholder-slate-400 transition-all"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-slate-600">
                              Password
                            </label>
                            <button
                              type="button"
                              onClick={() => setShowPassword((p) => !p)}
                              className="text-[11px] font-bold text-[#5B21F5] hover:underline cursor-pointer"
                            >
                              {showPassword ? "Hide" : "Show"}
                            </button>
                          </div>
                          <div className="relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              value={password}
                              onChange={(e) => {
                                setPassword(e.target.value);
                                if (error) setError(null);
                              }}
                              placeholder="Enter your seller account password"
                              className="w-full px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 focus:outline-none focus:border-[#5B21F5] bg-slate-50/50 hover:bg-white focus:bg-white text-slate-900 placeholder-slate-400 transition-all"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setUsePasswordMode(false);
                              setError(null);
                            }}
                            className="text-[#5B21F5] font-semibold hover:underline cursor-pointer"
                          >
                            ← Login with OTP instead
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={isLoggingInWithPassword}
                          className="w-full py-3.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-black text-xs sm:text-sm shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                          {isLoggingInWithPassword ? (
                            <>
                              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Signing In...</span>
                            </>
                          ) : (
                            <>
                              <span>Sign In</span>
                              <IconArrowRight className="w-4 h-4" size={16} />
                            </>
                          )}
                        </button>

                        {/* Trust Highlights */}
                        <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-1.5 text-center text-[10px] text-slate-500 font-semibold">
                          <div className="p-1.5 rounded-lg bg-slate-50">⚡ 2-min setup</div>
                          <div className="p-1.5 rounded-lg bg-slate-50">💰 0% commission</div>
                          <div className="p-1.5 rounded-lg bg-slate-50">🛵 Fleet ready</div>
                        </div>
                      </form>
                    </>
                  ) : (
                    /* ── OTP LOGIN / GET STARTED MODE ── */
                    <>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-black text-slate-900 tracking-tight">
                            Get Started
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Enter your mobile number or email ID to continue
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowInfo((v) => !v)}
                          className="w-5 h-5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 text-xs font-bold flex items-center justify-center cursor-pointer shrink-0"
                          title="How seller sign in works"
                          aria-label="Sign in help"
                        >
                          i
                        </button>
                      </div>

                      {showInfo && (
                        <div className="mb-1 p-2.5 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] text-[11px] text-slate-600 leading-relaxed">
                          New seller? Enter your mobile number or email — your account will be created instantly.
                          Existing seller? Sign in via OTP or <strong className="text-[#5B21F5]">Use Password</strong>.
                        </div>
                      )}

                      {error && (
                        <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold mt-2">
                          {error}
                        </div>
                      )}

                      <form onSubmit={handleSendOtp} className="space-y-3 mt-3">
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
                            className="w-full px-4 py-3 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 focus:outline-none focus:border-[#5B21F5] bg-slate-50/50 hover:bg-white focus:bg-white text-slate-900 placeholder-slate-400 transition-all"
                          />
                          <div className="flex items-center justify-between pt-1.5 px-0.5">
                            <span className="text-[11px] text-slate-500">Already have an account?</span>
                            <button
                              type="button"
                              onClick={() => {
                                setUsePasswordMode(true);
                                setError(null);
                              }}
                              className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                            >
                              Use Password →
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isLoading}
                          className="w-full py-3.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-black text-xs sm:text-sm shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                          {isLoading ? (
                            <>
                              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Sending OTP...</span>
                            </>
                          ) : (
                            <>
                              <span>Continue</span>
                              <IconArrowRight className="w-4 h-4" size={16} />
                            </>
                          )}
                        </button>

                        <p className="text-[10px] text-slate-400 text-center leading-normal pt-0.5">
                          By continuing, I agree to MohallaShop&apos;s{" "}
                          <span className="text-[#5B21F5] font-semibold underline cursor-pointer">
                            terms &amp; conditions
                          </span>
                        </p>

                        {/* Trust Highlights */}
                        <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-1.5 text-center text-[10px] text-slate-500 font-semibold">
                          <div className="p-1.5 rounded-lg bg-slate-50">⚡ 2-min setup</div>
                          <div className="p-1.5 rounded-lg bg-slate-50">💰 0% commission</div>
                          <div className="p-1.5 rounded-lg bg-slate-50">🛵 Fleet ready</div>
                        </div>
                      </form>
                    </>
                  )
                ) : (
                  /* ── INLINE OTP VERIFICATION STATE (Step 2 & 3) ── */
                  <div className="space-y-3.5 animate-in fade-in duration-200">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">
                          Verify OTP
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Enter 6-digit code sent to{" "}
                          <span className="font-bold text-slate-800">{maskedTarget}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleEditIdentifier}
                        className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer flex items-center gap-1 pt-1"
                      >
                        <span>Change</span>
                        <span>✎</span>
                      </button>
                    </div>

                    {error && (
                      <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleVerifyOtp} className="space-y-3.5">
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
                          className="w-full px-4 py-3 text-center tracking-[0.4em] text-lg font-black rounded-xl border border-slate-200 focus:outline-none focus:border-[#5B21F5] bg-slate-50/50 hover:bg-white focus:bg-white text-slate-900 placeholder-slate-400 transition-all font-mono"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isVerifying || otp.length < 6}
                        className="w-full py-3.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-black text-xs sm:text-sm shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isVerifying ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Verifying Account...</span>
                          </>
                        ) : (
                          <>
                            <span>Verify OTP &amp; Continue</span>
                            <IconArrowRight className="w-4 h-4" size={16} />
                          </>
                        )}
                      </button>

                      {/* Resend Countdown Row */}
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-500 pt-1">
                        <button
                          type="button"
                          onClick={handleEditIdentifier}
                          className="hover:text-slate-800 transition-colors cursor-pointer text-[11px]"
                        >
                          ← Back
                        </button>

                        <div>
                          {countdown > 0 ? (
                            <span className="text-[11px] text-slate-400">
                              Resend OTP in <strong className="text-purple-700 font-bold">{countdown}s</strong>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSendOtp()}
                              disabled={isLoading}
                              className="text-[11px] font-bold text-[#5B21F5] hover:underline cursor-pointer"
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
        <section className="bg-white border-y border-slate-200/80 py-4 sm:py-5 px-4 sm:px-6 lg:px-8 w-full">
          <div className="w-full max-w-[1480px] mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 mb-3 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Live Hyperlocal Network Across Morena &amp; Surrounding Areas
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                Realtime ecosystem stats · Updated every 5 minutes
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {/* Metric 1 */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-50/60 to-white border border-purple-100/80 shadow-2xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">
                    Registered Customers
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-purple-100 text-[#5B21F5] flex items-center justify-center text-xs">
                    👥
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  <AnimatedCounter value={18420} suffix="+" duration={1500} />
                </div>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Active buyers ordering daily essentials
                </p>
              </div>

              {/* Metric 2 */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50/60 to-white border border-emerald-100/80 shadow-2xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wide">
                    Registered Sellers
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs">
                    🏪
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  <AnimatedCounter value={1280} suffix="+" duration={1500} />
                </div>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Kirana, dairy, bakery &amp; pharmacy stores
                </p>
              </div>

              {/* Metric 3 */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/60 to-white border border-amber-100/80 shadow-2xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wide">
                    Delivery Riders
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center text-xs">
                    🛵
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  <AnimatedCounter value={450} suffix="+" duration={1500} />
                </div>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  On-ground fleet for 15-30 min delivery
                </p>
              </div>

              {/* Metric 4 */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-blue-50/60 to-white border border-blue-100/80 shadow-2xs">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wide">
                    Orders Delivered
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
                    📦
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  <AnimatedCounter value={52600} suffix="+" duration={1500} />
                </div>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Fulfilled directly by neighborhood shops
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── LOWER SECTION: 3 Steps + Keep Documents Handy ── */}
        <section className="py-6 sm:py-7 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC] w-full border-b border-slate-200/60">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            {/* Left: 3 Steps */}
            <div className="md:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-md bg-purple-50 text-[#5B21F5] text-[10px] font-extrabold uppercase tracking-wide">
                    Fast Onboarding
                  </span>
                  <span className="text-xs font-semibold text-slate-400">· Ready in 24 hrs</span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight mb-3.5">
                  Get your store delivery-ready in 3 simple steps
                </h2>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
                    <div className="w-7 h-7 rounded-lg bg-[#5B21F5] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
                      1
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        Verify mobile number or email ID
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Instant 6-digit OTP verification to secure and register your shop profile.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
                    <div className="w-7 h-7 rounded-lg bg-[#5B21F5] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
                      2
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        Enter shop name, category &amp; address
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Tell us your physical shop location and categories of products you sell.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
                    <div className="w-7 h-7 rounded-lg bg-[#5B21F5] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
                      3
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        Add PAN &amp; bank payout details
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Direct automated weekly bank settlements for all customer orders every 7 days.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Documents */}
            <div className="md:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10px] font-extrabold uppercase tracking-wide">
                    Document Checklist
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight mb-1">
                  Keep these documents handy
                </h2>
                <p className="text-xs text-slate-500 mb-3">
                  Fast merchant verification with standard identification:
                </p>

                <div className="space-y-2">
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
                    <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50/80 border border-slate-100">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm shrink-0">📄</span>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">{doc.title}</h4>
                          <p className="text-[10px] text-slate-400 truncate">{doc.desc}</p>
                        </div>
                      </div>
                      <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full shrink-0 ml-2 ${doc.badgeColor}`}>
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
        <section className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 bg-white w-full border-t border-slate-100">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wide">
                Why Choose MohallaShop
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                Everything you need to grow your offline store online
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                Empowering neighborhood merchants with digital cataloging, local order dispatch, and transparent weekly payouts.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                  className="p-4 sm:p-5 rounded-2xl bg-[#FAFAFC] border border-slate-200/80 hover:border-[#5B21F5]/40 hover:bg-white hover:shadow-md transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    {feat.icon}
                  </div>
                  <h3 className="font-extrabold text-sm text-slate-900">{feat.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>

            {/* Merchant Growth Stats Strip */}
            <div className="mt-8 p-6 rounded-3xl bg-gradient-to-r from-[#1E1B4B] via-[#4A148C] to-[#5B21F5] text-white grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 text-center">
              <div>
                <div className="text-2xl sm:text-3xl font-black">
                  <AnimatedCounter value={500} suffix="+" duration={1500} />
                </div>
                <div className="text-xs text-purple-200 font-medium mt-1">Active Store Partners</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black">
                  <AnimatedCounter value={25000} suffix="+" duration={1500} />
                </div>
                <div className="text-xs text-purple-200 font-medium mt-1">Monthly Orders</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black">
                  <AnimatedCounter value={99} suffix=".4%" duration={1500} />
                </div>
                <div className="text-xs text-purple-200 font-medium mt-1">On-Time Dispatches</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-black">4.8 ★</div>
                <div className="text-xs text-purple-200 font-medium mt-1">Merchant Rating</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── RICH MODERN FOOTER ── */}
      <footer className="bg-slate-950 text-slate-400 py-10 px-4 sm:px-6 lg:px-8 border-t border-slate-800 text-xs w-full">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-8 border-b border-slate-800">
            {/* Col 1: Brand Info */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#5B21F5] flex items-center justify-center text-white font-black text-sm shadow-md">
                  M
                </div>
                <div>
                  <span className="font-extrabold text-base text-white tracking-tight">MohallaShop</span>
                  <span className="block text-[10px] text-purple-300 font-bold uppercase tracking-wider">Merchant Network</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Empowering Morena&apos;s neighborhood kiranas, pharmacies, dairies and retail stores to serve local customers with 15–30 minute quick deliveries.
              </p>
              <div className="text-[11px] text-slate-500 font-medium">
                📍 Operating Hub: Civil Lines &amp; Station Road, Morena (M.P.) — 476001
              </div>
            </div>

            {/* Col 2: Merchant Portal Links */}
            <div>
              <h4 className="text-xs font-black text-white uppercase tracking-wider mb-3">Merchant Hub</h4>
              <ul className="space-y-2">
                <li><span onClick={onLogin} className="hover:text-white cursor-pointer transition-colors">Seller Login</span></li>
                <li><span onClick={() => onStartRegistration()} className="hover:text-white cursor-pointer transition-colors">Register New Store</span></li>
                <li><span onClick={onCheckStatus} className="hover:text-white cursor-pointer transition-colors">Application Status</span></li>
                {currentSeller && (
                  <li><span onClick={onGoToDashboard} className="text-purple-400 hover:text-purple-300 font-bold cursor-pointer transition-colors">Open Dashboard →</span></li>
                )}
              </ul>
            </div>

            {/* Col 3: Categories */}
            <div>
              <h4 className="text-xs font-black text-white uppercase tracking-wider mb-3">Eligible Shops</h4>
              <ul className="space-y-2">
                <li><span className="hover:text-white cursor-pointer transition-colors">Kirana &amp; Grocery</span></li>
                <li><span className="hover:text-white cursor-pointer transition-colors">Dairy, Milk &amp; Bakery</span></li>
                <li><span className="hover:text-white cursor-pointer transition-colors">Medical &amp; Chemist</span></li>
                <li><span className="hover:text-white cursor-pointer transition-colors">Snacks &amp; Daily Needs</span></li>
              </ul>
            </div>

            {/* Col 4: Support & Help */}
            <div>
              <h4 className="text-xs font-black text-white uppercase tracking-wider mb-3">Support &amp; Safety</h4>
              <ul className="space-y-2">
                <li><span className="hover:text-white cursor-pointer transition-colors">Seller Helpline: +91 98260 12345</span></li>
                <li><span className="hover:text-white cursor-pointer transition-colors">Email: support@mohallashop.in</span></li>
                <li><span className="hover:text-white cursor-pointer transition-colors">Weekly Payout Guidelines</span></li>
                <li><span className="hover:text-white cursor-pointer transition-colors">Terms &amp; Merchant Policies</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <div>
              © {new Date().getFullYear()} MohallaShop Technologies Pvt. Ltd. All rights reserved.
            </div>
            <div className="flex items-center gap-4">
              <span className="hover:text-slate-300 cursor-pointer transition-colors">Privacy Policy</span>
              <span>·</span>
              <span className="hover:text-slate-300 cursor-pointer transition-colors">Terms of Service</span>
              <span>·</span>
              <span className="hover:text-slate-300 cursor-pointer transition-colors">Settlement Policy</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SellerIntroPage;

