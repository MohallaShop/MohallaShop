
import React, { useState, useEffect, useRef } from "react";
import type { Seller } from "@seller/types/seller";
import { IconArrowRight } from "./SellerIcons";
import { AnimatedCounter } from "./AnimatedCounter";
import { sendSellerLoginOtp, verifySellerOtp, setStoredSeller, loginSellerWithPassword } from "@seller/lib/sellerApi";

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
    <div className="sellersellerintropage__layout-001">
      {/* ── TOP NAVBAR ── */}
      <header className="sellersellerintropage__header-001">
        <div className="sellersellerintropage__layout-002">
          {/* Brand: Customer Logo + MohallaShop */}
          <div className="sellersellerintropage__layout-003">
            <img
              src="/mohallashop.jpg"
              alt="MohallaShop"
              className="sellersellerintropage__image-001"
            />
            <div className="sellersellerintropage__layout-004">
              <span className="sellersellerintropage__text-001">
                MohallaShop
              </span>
            </div>
          </div>

          {/* Right Actions: Logged-in Profile vs Guest Actions */}
          <div className="sellersellerintropage__layout-005">
            {currentSeller ? (
              <div
                onClick={onGoToDashboard}
                className="sellersellerintropage__layout-006"
                title="Open Seller Dashboard"
              >
                <div className="sellersellerintropage__layout-007">
                  {currentSeller.logo_url ? (
                    <img src={currentSeller.logo_url} alt="" className="sellersellerintropage__image-002" />
                  ) : (
                    currentSeller.store_name?.[0]?.toUpperCase() || "B"
                  )}
                </div>
                <div className="sellersellerintropage__container-001">
                  <div className="sellersellerintropage__container-002">
                    {currentSeller.display_name || currentSeller.store_name || "Bhanu Kirana & Daily Needs"}
                  </div>
                  <div className="sellersellerintropage__container-003">
                    Store ID: MS00{currentSeller.shop_id || currentSeller.id || "124"} →
                  </div>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onCheckStatus}
                  className="sellersellerintropage__primary-button-001"
                >
                  Check Application Status
                </button>
                <button
                  type="button"
                  onClick={onLogin}
                  className="sellersellerintropage__action-button-001"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── MAIN HERO SECTION (COMPACT SPACING, TIGHT FIT) ── */}
      <main className="sellersellerintropage__main-001">
        {/* Hero Background Banner */}
        <section className="sellersellerintropage__section-001">
          <div className="sellersellerintropage__positioned-layer-001" />

          <div className="sellersellerintropage__grid-001">
            {/* Left Hero Content */}
            <div className="sellersellerintropage__container-004">
              <span className="sellersellerintropage__text-002">
                Partner with MohallaShop
              </span>
              <div className="sellersellerintropage__layout-008">
                <span>📍</span>
                <span>Hyperlocal Merchant Network · Morena &amp; Surrounding Areas</span>
              </div>

              <h1 className="sellersellerintropage__heading-001">
                Reach customers far <br className="sellersellerintropage__br-001" />
                away from you
              </h1>

              <p className="sellersellerintropage__copy-001">
                Connect your local store to MohallaShop and deliver groceries, medicines, and daily essentials to nearby families in minutes with 0% platform commission on eligible orders.
              </p>

              {/* Slider pagination dashes */}

              {/* Category Pills & Info */}
              <div className="sellersellerintropage__container-005">
                <div className="sellersellerintropage__layout-009">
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
                      className={`sellersellerintropage__action-button-002 ${activeCategoryPill === cat
                          ? "sellersellerintropage__action-button-003"
                          : "sellersellerintropage__primary-button-002"
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Interactive Category Details Box */}
                <div className="sellersellerintropage__container-006">
                  <div className="sellersellerintropage__layout-010">
                    <span className="sellersellerintropage__text-003">
                      <span>🏪</span>
                      <span>Eligible Shop Types for {activeCategoryPill}:</span>
                    </span>
                    <span className="sellersellerintropage__status-badge-001">
                      Instant Approval
                    </span>
                  </div>

                  <div className="sellersellerintropage__layout-011">
                    {activeCategory.shops.map((s, i) => (
                      <span
                        key={i}
                        className="sellersellerintropage__text-004"
                      >
                        ✓ {s}
                      </span>
                    ))}
                  </div>

                  <div className="sellersellerintropage__container-007">
                    <strong className="sellersellerintropage__strong-001">Top Demand: </strong>
                    {activeCategory.popular.join(" · ")}
                  </div>

                  <div className="sellersellerintropage__layout-012">
                    <span>✨</span>
                    <span>{activeCategory.benefits}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Hero Card: "Get Started" with INLINE OTP FLOW - Shifted slightly left */}
            <div className="sellersellerintropage__layout-013">
              <div className="sellersellerintropage__card-001">
                {step === "identifier" ? (
                  usePasswordMode ? (
                    /* ── PASSWORD LOGIN MODE ── */
                    <>
                      <div className="sellersellerintropage__layout-014">
                        <div>
                          <h3 className="sellersellerintropage__heading-002">
                            Sign In with Password
                          </h3>
                          <p className="sellersellerintropage__copy-002">
                            Enter your registered mobile or email and password
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setUsePasswordMode(false);
                            setError(null);
                          }}
                          className="sellersellerintropage__action-button-004"
                        >
                          Use OTP
                        </button>
                      </div>

                      {error && (
                        <div className="sellersellerintropage__container-008">
                          {error}
                        </div>
                      )}

                      <form onSubmit={handlePasswordLogin} className="sellersellerintropage__form-001">
                        <div>
                          <label className="sellersellerintropage__field-label-001">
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
                            className="sellersellerintropage__form-field-001"
                          />
                        </div>

                        <div>
                          <div className="sellersellerintropage__layout-015">
                            <label className="sellersellerintropage__field-label-002">
                              Password
                            </label>
                            <button
                              type="button"
                              onClick={() => setShowPassword((p) => !p)}
                              className="sellersellerintropage__action-button-005"
                            >
                              {showPassword ? "Hide" : "Show"}
                            </button>
                          </div>
                          <div className="sellersellerintropage__container-009">
                            <input
                              type={showPassword ? "text" : "password"}
                              value={password}
                              onChange={(e) => {
                                setPassword(e.target.value);
                                if (error) setError(null);
                              }}
                              placeholder="Enter your seller account password"
                              className="sellersellerintropage__form-field-001"
                            />
                          </div>
                        </div>

                        <div className="sellersellerintropage__layout-016">
                          <button
                            type="button"
                            onClick={() => {
                              setUsePasswordMode(false);
                              setError(null);
                            }}
                            className="sellersellerintropage__action-button-006"
                          >
                            ← Login with OTP instead
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={isLoggingInWithPassword}
                          className="sellersellerintropage__action-button-007"
                        >
                          {isLoggingInWithPassword ? (
                            <>
                              <span className="sellersellerintropage__status-badge-002" />
                              <span>Signing In...</span>
                            </>
                          ) : (
                            <>
                              <span>Sign In</span>
                              <IconArrowRight className="sellersellerintropage__iconarrowright-001" size={16} />
                            </>
                          )}
                        </button>

                        {/* Trust Highlights */}
                        <div className="sellersellerintropage__grid-002">
                          <div className="sellersellerintropage__container-010">⚡ 2-min setup</div>
                          <div className="sellersellerintropage__container-010">💰 0% commission</div>
                          <div className="sellersellerintropage__container-010">🛵 Fleet ready</div>
                        </div>
                      </form>
                    </>
                  ) : (
                    /* ── OTP LOGIN / GET STARTED MODE ── */
                    <>
                      <div className="sellersellerintropage__layout-014">
                        <div>
                          <h3 className="sellersellerintropage__heading-002">
                            Get Started
                          </h3>
                          <p className="sellersellerintropage__copy-002">
                            Enter your mobile number or email ID to continue
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowInfo((v) => !v)}
                          className="sellersellerintropage__action-button-008"
                          title="How seller sign in works"
                          aria-label="Sign in help"
                        >
                          i
                        </button>
                      </div>

                      {showInfo && (
                        <div className="sellersellerintropage__container-011">
                          New seller? Enter your mobile number or email — your account will be created instantly.
                          Existing seller? Sign in via OTP or <strong className="sellersellerintropage__strong-002">Use Password</strong>.
                        </div>
                      )}

                      {error && (
                        <div className="sellersellerintropage__container-008">
                          {error}
                        </div>
                      )}

                      <form onSubmit={handleSendOtp} className="sellersellerintropage__form-001">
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
                            className="sellersellerintropage__form-field-002"
                          />
                          <div className="sellersellerintropage__layout-017">
                            <span className="sellersellerintropage__text-005">Already have an account?</span>
                            <button
                              type="button"
                              onClick={() => {
                                setUsePasswordMode(true);
                                setError(null);
                              }}
                              className="sellersellerintropage__action-button-009"
                            >
                              Use Password →
                            </button>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isLoading}
                          className="sellersellerintropage__action-button-007"
                        >
                          {isLoading ? (
                            <>
                              <span className="sellersellerintropage__status-badge-002" />
                              <span>Sending OTP...</span>
                            </>
                          ) : (
                            <>
                              <span>Continue</span>
                              <IconArrowRight className="sellersellerintropage__iconarrowright-001" size={16} />
                            </>
                          )}
                        </button>

                        <p className="sellersellerintropage__copy-003">
                          By continuing, I agree to MohallaShop&apos;s{" "}
                          <span className="sellersellerintropage__text-006">
                            terms &amp; conditions
                          </span>
                        </p>

                        {/* Trust Highlights */}
                        <div className="sellersellerintropage__grid-002">
                          <div className="sellersellerintropage__container-010">⚡ 2-min setup</div>
                          <div className="sellersellerintropage__container-010">💰 0% commission</div>
                          <div className="sellersellerintropage__container-010">🛵 Fleet ready</div>
                        </div>
                      </form>
                    </>
                  )
                ) : (
                  /* ── INLINE OTP VERIFICATION STATE (Step 2 & 3) ── */
                  <div className="sellersellerintropage__container-012 animate-in fade-in">
                    <div className="sellersellerintropage__layout-018">
                      <div>
                        <h3 className="sellersellerintropage__heading-002">
                          Verify OTP
                        </h3>
                        <p className="sellersellerintropage__copy-002">
                          Enter 6-digit code sent to{" "}
                          <span className="sellersellerintropage__text-007">{maskedTarget}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleEditIdentifier}
                        className="sellersellerintropage__action-button-010"
                      >
                        <span>Change</span>
                        <span>✎</span>
                      </button>
                    </div>

                    {error && (
                      <div className="sellersellerintropage__container-013">
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleVerifyOtp} className="sellersellerintropage__form-002">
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
                          className="sellersellerintropage__form-field-003"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isVerifying || otp.length < 6}
                        className="sellersellerintropage__action-button-011"
                      >
                        {isVerifying ? (
                          <>
                            <span className="sellersellerintropage__status-badge-002" />
                            <span>Verifying Account...</span>
                          </>
                        ) : (
                          <>
                            <span>Verify OTP &amp; Continue</span>
                            <IconArrowRight className="sellersellerintropage__iconarrowright-001" size={16} />
                          </>
                        )}
                      </button>

                      {/* Resend Countdown Row */}
                      <div className="sellersellerintropage__layout-019">
                        <button
                          type="button"
                          onClick={handleEditIdentifier}
                          className="sellersellerintropage__action-button-012"
                        >
                          ← Back
                        </button>

                        <div>
                          {countdown > 0 ? (
                            <span className="sellersellerintropage__text-008">
                              Resend OTP in <strong className="sellersellerintropage__strong-003">{countdown}s</strong>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSendOtp()}
                              disabled={isLoading}
                              className="sellersellerintropage__action-button-005"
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
        <section className="sellersellerintropage__section-002">
          <div className="sellersellerintropage__container-014">
            <div className="sellersellerintropage__layout-020">
              <div className="sellersellerintropage__layout-021">
                <span className="sellersellerintropage__status-badge-003" />
                <h3 className="sellersellerintropage__heading-003">
                  Live Hyperlocal Network Across Morena &amp; Surrounding Areas
                </h3>
              </div>
              <span className="sellersellerintropage__text-009">
                Realtime ecosystem stats · Updated every 5 minutes
              </span>
            </div>

            <div className="sellersellerintropage__grid-003">
              {/* Metric 1 */}
              <div className="sellersellerintropage__container-015">
                <div className="sellersellerintropage__layout-022">
                  <span className="sellersellerintropage__text-010">
                    Registered Customers
                  </span>
                  <div className="sellersellerintropage__layout-023">
                    👥
                  </div>
                </div>
                <div className="sellersellerintropage__container-016">
                  <AnimatedCounter value={18420} suffix="+" duration={1500} />
                </div>
                <p className="sellersellerintropage__copy-004">
                  Active buyers ordering daily essentials
                </p>
              </div>

              {/* Metric 2 */}
              <div className="sellersellerintropage__container-017">
                <div className="sellersellerintropage__layout-022">
                  <span className="sellersellerintropage__text-011">
                    Registered Sellers
                  </span>
                  <div className="sellersellerintropage__layout-024">
                    🏪
                  </div>
                </div>
                <div className="sellersellerintropage__container-016">
                  <AnimatedCounter value={1280} suffix="+" duration={1500} />
                </div>
                <p className="sellersellerintropage__copy-004">
                  Kirana, dairy, bakery &amp; pharmacy stores
                </p>
              </div>

              {/* Metric 3 */}
              <div className="sellersellerintropage__container-018">
                <div className="sellersellerintropage__layout-022">
                  <span className="sellersellerintropage__text-012">
                    Delivery Riders
                  </span>
                  <div className="sellersellerintropage__layout-025">
                    🛵
                  </div>
                </div>
                <div className="sellersellerintropage__container-016">
                  <AnimatedCounter value={450} suffix="+" duration={1500} />
                </div>
                <p className="sellersellerintropage__copy-004">
                  On-ground fleet for 15-30 min delivery
                </p>
              </div>

              {/* Metric 4 */}
              <div className="sellersellerintropage__container-019">
                <div className="sellersellerintropage__layout-022">
                  <span className="sellersellerintropage__text-013">
                    Orders Delivered
                  </span>
                  <div className="sellersellerintropage__layout-026">
                    📦
                  </div>
                </div>
                <div className="sellersellerintropage__container-016">
                  <AnimatedCounter value={52600} suffix="+" duration={1500} />
                </div>
                <p className="sellersellerintropage__copy-004">
                  Fulfilled directly by neighborhood shops
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── LOWER SECTION: 3 Steps + Keep Documents Handy ── */}
        <section className="sellersellerintropage__section-003">
          <div className="sellersellerintropage__grid-004">
            {/* Left: 3 Steps */}
            <div className="sellersellerintropage__card-002">
              <div>
                <div className="sellersellerintropage__layout-027">
                  <span className="sellersellerintropage__text-014">
                    Fast Onboarding
                  </span>
                  <span className="sellersellerintropage__text-015">· Ready in 24 hrs</span>
                </div>
                <h2 className="sellersellerintropage__heading-004">
                  Get your store delivery-ready in 3 simple steps
                </h2>

                <div className="sellersellerintropage__container-020">
                  <div className="sellersellerintropage__layout-028">
                    <div className="sellersellerintropage__layout-029">
                      1
                    </div>
                    <div>
                      <h4 className="sellersellerintropage__heading-005">
                        Verify mobile number or email ID
                      </h4>
                      <p className="sellersellerintropage__copy-005">
                        Instant 6-digit OTP verification to secure and register your shop profile.
                      </p>
                    </div>
                  </div>

                  <div className="sellersellerintropage__layout-028">
                    <div className="sellersellerintropage__layout-029">
                      2
                    </div>
                    <div>
                      <h4 className="sellersellerintropage__heading-005">
                        Enter shop name, category &amp; address
                      </h4>
                      <p className="sellersellerintropage__copy-005">
                        Tell us your physical shop location and categories of products you sell.
                      </p>
                    </div>
                  </div>

                  <div className="sellersellerintropage__layout-028">
                    <div className="sellersellerintropage__layout-029">
                      3
                    </div>
                    <div>
                      <h4 className="sellersellerintropage__heading-005">
                        Add PAN &amp; bank payout details
                      </h4>
                      <p className="sellersellerintropage__copy-005">
                        Direct automated weekly bank settlements for all customer orders every 7 days.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Documents */}
            <div className="sellersellerintropage__card-003">
              <div>
                <div className="sellersellerintropage__layout-027">
                  <span className="sellersellerintropage__text-016">
                    Document Checklist
                  </span>
                </div>
                <h2 className="sellersellerintropage__heading-006">
                  Keep these documents handy
                </h2>
                <p className="sellersellerintropage__copy-006">
                  Fast merchant verification with standard identification:
                </p>

                <div className="sellersellerintropage__container-021">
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
                    <div key={idx} className="sellersellerintropage__layout-030">
                      <div className="sellersellerintropage__layout-031">
                        <span className="sellersellerintropage__text-017">📄</span>
                        <div className="sellersellerintropage__container-022">
                          <h4 className="sellersellerintropage__heading-007">{doc.title}</h4>
                          <p className="sellersellerintropage__copy-007">{doc.desc}</p>
                        </div>
                      </div>
                      <span className={`sellersellerintropage__status-badge-004 ${doc.badgeColor}`}>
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
        <section className="sellersellerintropage__section-004">
          <div className="sellersellerintropage__container-023">
            <div className="sellersellerintropage__container-024">
              <span className="sellersellerintropage__text-018">
                Why Choose MohallaShop
              </span>
              <h2 className="sellersellerintropage__heading-008">
                Everything you need to grow your offline store online
              </h2>
              <p className="sellersellerintropage__copy-008">
                Empowering neighborhood merchants with digital cataloging, local order dispatch, and transparent weekly payouts.
              </p>
            </div>

            <div className="sellersellerintropage__grid-005">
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
                  className="sellersellerintropage__container-025"
                >
                  <div className="sellersellerintropage__layout-032">
                    {feat.icon}
                  </div>
                  <h3 className="sellersellerintropage__heading-009">{feat.title}</h3>
                  <p className="sellersellerintropage__copy-009">{feat.desc}</p>
                </div>
              ))}
            </div>

            {/* Merchant Growth Stats Strip */}
            <div className="sellersellerintropage__grid-006">
              <div>
                <div className="sellersellerintropage__container-026">
                  <AnimatedCounter value={500} suffix="+" duration={1500} />
                </div>
                <div className="sellersellerintropage__container-027">Active Store Partners</div>
              </div>
              <div>
                <div className="sellersellerintropage__container-026">
                  <AnimatedCounter value={25000} suffix="+" duration={1500} />
                </div>
                <div className="sellersellerintropage__container-027">Monthly Orders</div>
              </div>
              <div>
                <div className="sellersellerintropage__container-026">
                  <AnimatedCounter value={99} suffix=".4%" duration={1500} />
                </div>
                <div className="sellersellerintropage__container-027">On-Time Dispatches</div>
              </div>
              <div>
                <div className="sellersellerintropage__container-026">4.8 ★</div>
                <div className="sellersellerintropage__container-027">Merchant Rating</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── RICH MODERN FOOTER ── */}
      <footer className="sellersellerintropage__footer-001">
        <div className="sellersellerintropage__container-023">
          <div className="sellersellerintropage__grid-007">
            {/* Col 1: Brand Info */}
            <div className="sellersellerintropage__container-028">
              <div className="sellersellerintropage__layout-005">
                <div className="sellersellerintropage__layout-033">
                  M
                </div>
                <div>
                  <span className="sellersellerintropage__text-019">MohallaShop</span>
                  <span className="sellersellerintropage__text-020">Merchant Network</span>
                </div>
              </div>
              <p className="sellersellerintropage__copy-010">
                Empowering Morena&apos;s neighborhood kiranas, pharmacies, dairies and retail stores to serve local customers with 15–30 minute quick deliveries.
              </p>
              <div className="sellersellerintropage__container-029">
                📍 Operating Hub: Civil Lines &amp; Station Road, Morena (M.P.) — 476001
              </div>
            </div>

            {/* Col 2: Merchant Portal Links */}
            <div>
              <h4 className="sellersellerintropage__heading-010">Merchant Hub</h4>
              <ul className="sellersellerintropage__ul-001">
                <li><span onClick={onLogin} className="sellersellerintropage__text-021">Seller Login</span></li>
                <li><span onClick={() => onStartRegistration()} className="sellersellerintropage__text-021">Register New Store</span></li>
                <li><span onClick={onCheckStatus} className="sellersellerintropage__text-021">Application Status</span></li>
                {currentSeller && (
                  <li><span onClick={onGoToDashboard} className="sellersellerintropage__text-022">Open Dashboard →</span></li>
                )}
              </ul>
            </div>

            {/* Col 3: Categories */}
            <div>
              <h4 className="sellersellerintropage__heading-010">Eligible Shops</h4>
              <ul className="sellersellerintropage__ul-001">
                <li><span className="sellersellerintropage__text-021">Kirana &amp; Grocery</span></li>
                <li><span className="sellersellerintropage__text-021">Dairy, Milk &amp; Bakery</span></li>
                <li><span className="sellersellerintropage__text-021">Medical &amp; Chemist</span></li>
                <li><span className="sellersellerintropage__text-021">Snacks &amp; Daily Needs</span></li>
              </ul>
            </div>

            {/* Col 4: Support & Help */}
            <div>
              <h4 className="sellersellerintropage__heading-010">Support &amp; Safety</h4>
              <ul className="sellersellerintropage__ul-001">
                <li><span className="sellersellerintropage__text-021">Seller Helpline: +91 98260 12345</span></li>
                <li><span className="sellersellerintropage__text-021">Email: support@mohallashop.in</span></li>
                <li><span className="sellersellerintropage__text-021">Weekly Payout Guidelines</span></li>
                <li><span className="sellersellerintropage__text-021">Terms &amp; Merchant Policies</span></li>
              </ul>
            </div>
          </div>

          <div className="sellersellerintropage__layout-034">
            <div>
              © {new Date().getFullYear()} MohallaShop Technologies Pvt. Ltd. All rights reserved.
            </div>
            <div className="sellersellerintropage__layout-035">
              <span className="sellersellerintropage__text-023">Privacy Policy</span>
              <span>·</span>
              <span className="sellersellerintropage__text-023">Terms of Service</span>
              <span>·</span>
              <span className="sellersellerintropage__text-023">Settlement Policy</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SellerIntroPage;

