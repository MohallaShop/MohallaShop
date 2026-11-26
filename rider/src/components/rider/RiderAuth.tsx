import React, { useState, useEffect, useRef } from "react";
import {
  Bike,
  ShieldCheck,
  Phone,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
  Sparkles,
  MapPin,
  Clock,
  Wallet,
  ChevronDown,
  ChevronUp,
  X,
  FileText,
  Check,
  HelpCircle,
  Headphones,
  Zap,
  Navigation,
  Award,
  Star,
  UserCheck,
  Send,
  ExternalLink,
  ArrowLeft,
} from "lucide-react";
import { sendRiderOtp, verifyRiderOtp, getRiderPortalRoute, signInRiderPassword } from "@rider/lib/riderApi";
import type { Rider } from "@rider/types/rider";

export interface RiderAuthProps {
  onAuthenticated: (rider: Rider) => void;
  onBackToStore?: () => void;
}

export const RiderAuth: React.FC<RiderAuthProps> = ({
  onAuthenticated,
  onBackToStore,
}) => {
  // Form & Auth state
  const [authMode, setAuthMode] = useState<"register" | "signin">("register");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [usePassword, setUsePassword] = useState(false);
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [termsAccepted, setTermsAccepted] = useState(true);

  // Modals
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusPhone, setStatusPhone] = useState("");
  const [statusOtp, setStatusOtp] = useState("");
  const [statusStep, setStatusStep] = useState<"phone" | "otp" | "result">("phone");
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusRider, setStatusRider] = useState<Rider | null>(null);
  const [statusCountdown, setStatusCountdown] = useState(0);
  const [statusDevOtp, setStatusDevOtp] = useState<string | null>(null);

  const [showTermsModal, setShowTermsModal] = useState(false);

  // FAQ accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Ref to scroll to hero form
  const heroFormRef = useRef<HTMLDivElement>(null);

  // Countdown timer for hero OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Countdown timer for status OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (statusCountdown > 0) {
      timer = setTimeout(() => setStatusCountdown(statusCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [statusCountdown]);

  const scrollToHeroForm = () => {
    heroFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    const input = heroFormRef.current?.querySelector("input");
    if (input) {
      setTimeout(() => input.focus(), 400);
    }
  };

  // Handle Send OTP (Hero form)
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanPhone = phone.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanPhone);
    const numericOnly = cleanPhone.replace(/^\+91/, '').replace(/\D/g, '');
    const isMobile = numericOnly.length === 10;
    const passwordLogin = authMode === "signin" && usePassword;
    const isUsername = /^[a-z\d.+-]+$/i.test(cleanPhone);
    if (authMode === "register" && !isEmail) {
      setError("Enter your email address to register. Verification codes are sent by email.");
      return;
    }
    if (!isEmail && !isMobile && !(passwordLogin && isUsername)) {
      setError("Enter your Email ID or registered 10-digit mobile number.");
      return;
    }
    if (!termsAccepted && authMode === "register") {
      setError("Please accept the terms & partner agreement to continue.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      if (authMode === "signin" && usePassword) {
        const identifierToSend = isMobile ? numericOnly : cleanPhone.toLowerCase();
        const result = await signInRiderPassword(identifierToSend, password);
        if (result.success && result.rider) onAuthenticated(result.rider);
        else setError(result.error || "Invalid credentials. Please verify your mobile/email and password.");
        setLoading(false);
        return;
      }
      const res = await sendRiderOtp(cleanPhone);
      if (res.success) {
        setStep("otp");
        setCountdown(60);
        if (res.devOtp) {
          setDevOtp(res.devOtp);
          setOtp(res.devOtp);
        }
      } else {
        setError(res.error || res.message || "Failed to send OTP. Please try again.");
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Verify OTP (Hero form)
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = otp.trim();
    if (!cleanOtp) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await verifyRiderOtp(phone, cleanOtp, authMode === "register" ? name : undefined);
      if (res.success && res.rider) {
        onAuthenticated(res.rider);
      } else {
        setError(res.error || res.message || "Invalid OTP. Please try again.");
      }
    } catch {
      setError("Failed to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handle Status Check OTP Send
  const handleStatusSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanPhone = statusPhone.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanPhone) && !/^\d{10}$/.test(cleanPhone)) {
      setStatusError("Enter your email or registered 10-digit mobile number.");
      return;
    }

    setStatusError(null);
    setStatusLoading(true);
    try {
      const res = await sendRiderOtp(cleanPhone);
      if (res.success) {
        setStatusStep("otp");
        setStatusCountdown(60);
        if (res.devOtp) {
          setStatusDevOtp(res.devOtp);
          setStatusOtp(res.devOtp);
        }
      } else {
        setStatusError(res.error || res.message || "Failed to send OTP. Please try again.");
      }
    } catch {
      setStatusError("Network error. Please check your connection.");
    } finally {
      setStatusLoading(false);
    }
  };

  // Handle Status Check OTP Verify
  const handleStatusVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOtp = statusOtp.trim();
    if (!cleanOtp) {
      setStatusError("Please enter the 6-digit OTP.");
      return;
    }

    setStatusError(null);
    setStatusLoading(true);
    try {
      const res = await verifyRiderOtp(statusPhone, cleanOtp);
      if (res.success && res.rider) {
        setStatusRider(res.rider);
        setStatusStep("result");
      } else {
        setStatusError(res.error || res.message || "Invalid verification code.");
      }
    } catch {
      setStatusError("Failed to check status.");
    } finally {
      setStatusLoading(false);
    }
  };

  // FAQ content
  const faqs = [
    {
      q: "Who can become a MohallaShop Delivery Partner?",
      a: "Anyone aged 18 years or above with a valid smartphone (Android or iOS) and an active vehicle (Motorcycle, Scooter, Bicycle, or Electric Vehicle) can join our delivery fleet in Morena, MP.",
    },
    {
      q: "What documents are required for registration?",
      a: "You need: (1) Aadhaar Card or PAN Card for identity verification, (2) Driving License (for motorized 2-wheelers), (3) Vehicle RC book, and (4) Bank account details or UPI ID for direct daily payouts.",
    },
    {
      q: "How does the onboarding and registration process work?",
      a: "It takes under 5 minutes right here on our website: (1) Verify your email via OTP, (2) Fill personal and vehicle details, (3) Upload document photos, and (4) Our Morena operations team reviews and activates your account within 24–48 hours.",
    },
    {
      q: "How long does admin verification and approval take?",
      a: "Our local team in Morena processes applications daily. Once all required documents are clear and legible, verification is typically completed within 24 to 48 hours.",
    },
    {
      q: "How are delivery earnings calculated per order?",
      a: "Earnings are calculated transparently: ₹25 base pay per completed delivery plus distance surge (₹10 to ₹20) for trips beyond 3 km. You keep 100% of customer tips.",
    },
    {
      q: "When and how are partner payouts processed?",
      a: "Payouts are transferred daily directly via UPI (PhonePe, Google Pay, Paytm, or Bank IMPS). No waiting for weekly cycles or hidden administrative deductions.",
    },
    {
      q: "Can riders choose their own working hours and shifts?",
      a: "Yes! There are no mandatory shifts. Simply open your rider dashboard and toggle your status to 'Online' whenever you are free to deliver, and 'Offline' when you're done.",
    },
    {
      q: "How can riders contact local support in Morena?",
      a: "You can reach our partner helpline at +91 91799 44321 (10 AM to 8 PM) or email support@mohallashop.in. We also operate a local coordination desk in Jiwaji Ganj / Station Road, Morena.",
    },
    {
      q: "How can an existing rider sign in or resume registration?",
      a: "Just enter your registered 10-digit mobile number and click 'Get OTP'. Our system securely identifies your profile, automatically taking you directly to your active dashboard, incomplete step, or review status.",
    },
  ];

  return (
    <div className="riderriderauth__container-001 w-full min-h-screen">
      {/* ──────────────────────────────────────────────────────────────────────────
          1. TOP NAVIGATION HEADER
      ────────────────────────────────────────────────────────────────────────── */}
      <header className="riderriderauth__header-001 sticky top-0 z-50 w-full backdrop-blur-md bg-slate-900/95 border-b border-slate-800 shadow-md">
        <div className="riderriderauth__layout-001 w-full max-w-none px-4 sm:px-8 lg:px-12">
          {/* Logo & Branding */}
          <div className="riderriderauth__layout-002">
            <div className="flex items-center gap-3">
              <img
                src="/mohallashop.jpg"
                alt="MohallaShop Logo"
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-500/30 shadow-md shadow-emerald-950/40 shrink-0"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base tracking-tight text-white">
                    Mohalla<span className="text-emerald-400">Shop</span>
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-full tracking-wide uppercase">
                    Delivery Partner
                  </span>
                </div>
                <p className="text-xs text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-emerald-400" /> Morena, MP
                </p>
              </div>
            </div>
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav className="riderriderauth__navigation-001">
            <a href="#benefits" className="riderriderauth__a-001">
              Why MohallaShop
            </a>
            <a href="#how-to-join" className="riderriderauth__a-001">
              How to Join
            </a>
            <a href="#testimonials" className="riderriderauth__a-001">
              Rider Stories
            </a>
            <a href="#faqs" className="riderriderauth__a-001">
              FAQs
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="riderriderauth__layout-005">
            <button
              type="button"
              onClick={() => {
                setShowStatusModal(true);
                setStatusStep("phone");
                setStatusError(null);
              }}
              className="riderriderauth__primary-button-001"
            >
              <UserCheck className="riderriderauth__usercheck-001" />
              <span>Check Status</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode("signin");
                scrollToHeroForm();
              }}
              className="riderriderauth__action-button-001"
            >
              <span>Sign In</span>
              <ArrowRight className="riderriderauth__arrowright-001" />
            </button>

            {onBackToStore && (
              <button
                type="button"
                onClick={onBackToStore}
                className="riderriderauth__primary-button-002"
                title="Return to Customer Store"
              >
                <ArrowLeft className="riderriderauth__arrowleft-001" />
                <span>Store</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. HERO SECTION WITH BLINKIT-INSPIRED RECRUITMENT LAYOUT
      ────────────────────────────────────────────────────────────────────────── */}
      <section className="riderriderauth__section-001 w-full">
        {/* Background Ambient Glows */}
        <div className="riderriderauth__pill-001" />
        <div className="riderriderauth__pill-002" />

        <div className="riderriderauth__grid-001 w-full max-w-none px-4 sm:px-8 lg:px-12">
          {/* Left Column: Headline, Value Props & Hero Rider Image */}
          <div className="riderriderauth__container-002">
            {/* Service Area Pill */}
            <div className="riderriderauth__pill-003">
              <span className="riderriderauth__status-badge-002" />
              <span>Active in Morena & Surrounding Neighborhoods</span>
            </div>

            {/* Main Conversion Headline */}
            <div className="riderriderauth__container-003">
              <h1 className="riderriderauth__heading-001 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                Ride with <span className="riderriderauth__text-003">Mohalla</span>
                <span className="riderriderauth__text-002">Shop</span>.
                <br />
                <span className="riderriderauth__text-004">
                  Earn on Your Schedule.
                </span>
              </h1>
              <p className="riderriderauth__copy-002 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                Join Morena&apos;s trusted local delivery fleet. Deliver orders within your own 3–5 km neighborhood with transparent daily UPI payouts and zero commission cuts.
              </p>
            </div>

            {/* Real Platform Metrics Pill */}
            <div className="riderriderauth__grid-002">
              <div className="riderriderauth__container-004">
                <p className="riderriderauth__copy-003">₹25–₹45</p>
                <p className="riderriderauth__copy-004">Per Delivery</p>
              </div>
              <div className="riderriderauth__container-004">
                <p className="riderriderauth__copy-005">Daily</p>
                <p className="riderriderauth__copy-004">UPI Payouts</p>
              </div>
              <div className="riderriderauth__container-004">
                <p className="riderriderauth__copy-006">3–5 km</p>
                <p className="riderriderauth__copy-004">Short Trips</p>
              </div>
              <div className="riderriderauth__container-004">
                <p className="riderriderauth__copy-007">100%</p>
                <p className="riderriderauth__copy-004">Flexible Time</p>
              </div>
            </div>

            {/* Delivery Rider Photographic Showcase */}
            <div className="riderriderauth__container-005">
              <img
                src="/images/rider-hero.jpg"
                alt="MohallaShop Delivery Partner with delivery backpack and scooter"
                className="riderriderauth__image-001"
                loading="eager"
              />
              <div className="riderriderauth__positioned-layer-001" />

              {/* Floating Trust Pills */}
              <div className="riderriderauth__layout-006">
                <div className="riderriderauth__layout-007">
                  <ShieldCheck className="riderriderauth__shieldcheck-001" />
                  <span>Authorized Morena Delivery Partner Fleet</span>
                </div>
                <div className="riderriderauth__layout-008">
                  <Clock className="riderriderauth__clock-001" />
                  <span>24–48h Fast Approval</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Registration / Verification Card */}
          <div className="riderriderauth__container-006" ref={heroFormRef}>
            <div className="riderriderauth__container-007">
              {/* Card Accent Top Banner */}
              <div className="riderriderauth__layout-009">
                <div>
                  <h2 className="riderriderauth__heading-002">
                    {step === "otp"
                      ? "Verify Mobile Number"
                      : authMode === "register"
                      ? "Join as Delivery Partner"
                      : "Partner Sign In"}
                  </h2>
                  <p className="riderriderauth__copy-008">
                    {step === "otp"
                      ? "Enter the 6-digit code sent to your registered email"
                      : "Sign in or apply to deliver in Morena"}
                  </p>
                </div>
                <div className="riderriderauth__layout-010">
                  <Bike className="riderriderauth__bike-001" />
                </div>
              </div>

              {/* Mode Toggle (Apply vs Sign In) */}
              {step === "phone" && (
                <div className="riderriderauth__grid-003">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setError(null);
                    }}
                    className={`riderriderauth__action-button-002 ${
                      authMode === "register"
                        ? "riderriderauth__action-button-003"
                        : "riderriderauth__primary-button-003"
                    }`}
                  >
                    Apply Now
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("signin");
                      setError(null);
                    }}
                    className={`riderriderauth__action-button-002 ${
                      authMode === "signin"
                        ? "riderriderauth__action-button-003"
                        : "riderriderauth__primary-button-003"
                    }`}
                  >
                    Existing Partner
                  </button>
                </div>
              )}

              {/* Error Alert */}
              {error && (
                <div className="riderriderauth__layout-011 animate-shake">
                  <AlertCircle className="riderriderauth__alertcircle-001" />
                  <span>{error}</span>
                </div>
              )}

              {/* Dev OTP Helper */}
              {devOtp && (
                <div className="riderriderauth__layout-012">
                  <span className="riderriderauth__text-005">
                    <Sparkles className="riderriderauth__sparkles-001" /> Test OTP:
                  </span>
                  <code className="riderriderauth__code-001">
                    {devOtp}
                  </code>
                </div>
              )}

              {/* ── STEP 1: Phone & Name Input ── */}
              {step === "phone" ? (
                <form onSubmit={handleSendOtp} className="riderriderauth__form-001">
                  <div>
                    <label htmlFor="rider-identifier" className="riderriderauth__field-label-001">
                      {authMode === "register" ? "Email address" : usePassword ? "Mobile, email or email username" : "Mobile number or email"} <span className="riderriderauth__text-002">*</span>
                    </label>
                    <div className="riderriderauth__layout-013">
                      {!phone.includes("@") && /^\d*$/.test(phone.trim()) && phone.trim().length > 0 && (
                        <span className="riderriderauth__text-006">
                          +91
                        </span>
                      )}
                      <input
                        id="rider-identifier"
                        type="text"
                        autoComplete="username"
                        maxLength={254}
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder={authMode === "register" ? "Email address for verification" : usePassword ? "Mobile, email or email username" : "Registered mobile number or email"}
                        className="riderriderauth__form-field-001"
                        required
                        autoFocus
                      />
                    </div>
                    <p className="riderriderauth__copy-009">
                      {usePassword && authMode === "signin" ? "Use the password linked to your rider account" : "Verification codes are sent to your registered email"}
                    </p>
                  </div>

                  {authMode === "signin" && <div>
                    <button type="button" onClick={() => setUsePassword(!usePassword)} className="riderriderauth__action-button-004">
                      {usePassword ? "Use email verification code" : "Use password"}
                    </button>
                    {usePassword && <div>
                      <label htmlFor="rider-password" className="riderriderauth__field-label-001">Password</label>
                      <input id="rider-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="riderriderauth__form-field-002" />
                    </div>}
                  </div>}

                  {authMode === "register" && (
                    <div>
                      <label className="riderriderauth__field-label-001">
                        Full Name <span className="riderriderauth__text-007">(optional for signup)</span>
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rahul Sharma"
                        className="riderriderauth__form-field-002"
                      />
                    </div>
                  )}

                  {authMode === "register" && (
                    <div className="riderriderauth__container-008">
                      <label className="riderriderauth__field-label-002">
                        <input
                          type="checkbox"
                          checked={termsAccepted}
                          onChange={(e) => setTermsAccepted(e.target.checked)}
                          className="riderriderauth__form-field-003"
                        />
                        <span>
                          I agree to MohallaShop&apos;s{" "}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setShowTermsModal(true);
                            }}
                            className="riderriderauth__action-button-004"
                          >
                            Delivery Partner Terms
                          </button>{" "}
                          and Privacy Policy.
                        </span>
                      </label>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !phone.trim()}
                    className="riderriderauth__action-button-005"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="riderriderauth__refreshcw-001" />
                        <span>Please wait…</span>
                      </>
                    ) : (
                      <>
                        <span>{authMode === "signin" && usePassword ? "Sign in" : "Send verification code"}</span>
                        <ArrowRight className="riderriderauth__arrowright-002" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* ── STEP 2: OTP Verification ── */
                <form onSubmit={handleVerifyOtp} className="riderriderauth__form-001">
                  <div className="riderriderauth__layout-014">
                    <div>
                      <span className="riderriderauth__text-008">Verification code sent to:</span>
                      <p className="riderriderauth__copy-010">{phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep("phone")}
                      className="riderriderauth__primary-button-004"
                    >
                      Change Number
                    </button>
                  </div>

                  <div>
                    <label className="riderriderauth__field-label-001">
                      Enter 6-Digit OTP
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="· · · · · ·"
                      className="riderriderauth__form-field-004"
                      autoFocus
                      required
                    />
                  </div>

                  <div className="riderriderauth__layout-015">
                    {countdown > 0 ? (
                      <span>
                        Resend OTP in <strong className="riderriderauth__strong-001">{countdown}s</strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp()}
                        disabled={loading}
                        className="riderriderauth__action-button-004"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otp.length < 4}
                    className="riderriderauth__action-button-005"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="riderriderauth__refreshcw-001" />
                        <span>Verifying Security Token...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify & Enter Dashboard</span>
                        <CheckCircle2 className="riderriderauth__checkcircle2-001" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Bottom Guarantee */}
              <div className="riderriderauth__layout-016">
                <Lock className="riderriderauth__lock-001" />
                <span>Web-based secure onboarding. No third-party app download required.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          3. BENEFITS SECTION (BLINKIT-INSPIRED GRID)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="benefits" className="riderriderauth__section-002 w-full">
        <div className="riderriderauth__container-009 w-full max-w-none px-4 sm:px-8 lg:px-12">
          {/* Section Heading */}
          <div className="riderriderauth__container-010">
            <span className="riderriderauth__status-badge-003">
              Partner Advantages
            </span>
            <h2 className="riderriderauth__heading-003">
              Why Deliver with <span className="riderriderauth__text-002">MohallaShop</span>?
            </h2>
            <p className="riderriderauth__copy-011">
              Designed for local delivery champions in Morena. Maximum earnings, flexible timings, and genuine partner respect.
            </p>
          </div>

          {/* 6 Benefit Cards */}
          <div className="riderriderauth__grid-004">
            {/* 1. Transparent Earnings */}
            <div className="riderriderauth__container-011">
              <div className="riderriderauth__layout-017">
                <Wallet className="riderriderauth__wallet-001" />
              </div>
              <h3 className="riderriderauth__heading-004">Transparent Per-Order Pay</h3>
              <p className="riderriderauth__copy-012">
                Earn ₹25 to ₹45 per completed delivery based on distance and order volume. Zero hidden deductions or surprise cuts.
              </p>
              <div className="riderriderauth__container-012">
                100% of customer tips are yours
              </div>
            </div>

            {/* 2. Daily UPI Payouts */}
            <div className="riderriderauth__container-013">
              <div className="riderriderauth__layout-018">
                <Zap className="riderriderauth__zap-001" />
              </div>
              <h3 className="riderriderauth__heading-004">Daily Direct UPI Payouts</h3>
              <p className="riderriderauth__copy-012">
                No waiting for weekly or monthly cycles. Your verified earnings are settled every evening directly into your PhonePe, Google Pay, Paytm, or bank account.
              </p>
              <div className="riderriderauth__container-014">
                Zero processing fees
              </div>
            </div>

            {/* 3. Flexible Working Hours */}
            <div className="riderriderauth__container-015">
              <div className="riderriderauth__layout-019">
                <Clock className="riderriderauth__clock-002" />
              </div>
              <h3 className="riderriderauth__heading-004">100% Flexible Hours</h3>
              <p className="riderriderauth__copy-012">
                Be your own boss. Log in whenever you want—morning grocery rushes, evening dinner times, or weekends. Simply toggle Online when ready.
              </p>
              <div className="riderriderauth__container-016">
                No compulsory shift hours
              </div>
            </div>

            {/* 4. Hyperlocal Neighborhood Deliveries */}
            <div className="riderriderauth__container-017">
              <div className="riderriderauth__layout-020">
                <Navigation className="riderriderauth__navigation-002" />
              </div>
              <h3 className="riderriderauth__heading-004">Hyperlocal 3–5 km Routes</h3>
              <p className="riderriderauth__copy-012">
                Deliver within familiar Morena localities like Station Road, Jiwaji Ganj, and MS Road. Short routes mean less fuel consumption and more trips.
              </p>
              <div className="riderriderauth__container-018">
                Low fuel expenditure
              </div>
            </div>

            {/* 5. Instant Sound & Order Alerts */}
            <div className="riderriderauth__container-011">
              <div className="riderriderauth__layout-017">
                <Sparkles className="riderriderauth__sparkles-002" />
              </div>
              <h3 className="riderriderauth__heading-004">Real-Time Dispatch & Alerts</h3>
              <p className="riderriderauth__copy-012">
                Enjoy automated dispatch notifications with sound alerts. View pickup location, delivery address, and distance before accepting any order.
              </p>
              <div className="riderriderauth__container-012">
                Clean mobile browser app
              </div>
            </div>

            {/* 6. Local Partner Support */}
            <div className="riderriderauth__container-013">
              <div className="riderriderauth__layout-018">
                <Headphones className="riderriderauth__headphones-001" />
              </div>
              <h3 className="riderriderauth__heading-004">Dedicated Local Support</h3>
              <p className="riderriderauth__copy-012">
                Direct phone support and on-ground team in Morena to assist you with order pickups, customer address guidance, and payout queries.
              </p>
              <div className="riderriderauth__container-014">
                Helpline: +91 91799 44321
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          4. HOW TO JOIN SECTION (4-STEP ROADMAP)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="how-to-join" className="riderriderauth__section-003 w-full">
        <div className="riderriderauth__container-009 w-full max-w-none px-4 sm:px-8 lg:px-12">
          {/* Section Heading */}
          <div className="riderriderauth__container-010">
            <span className="riderriderauth__status-badge-003">
              Simple 4-Step Process
            </span>
            <h2 className="riderriderauth__heading-003">
              How to Become a <span className="riderriderauth__text-002">MohallaRider</span>
            </h2>
            <p className="riderriderauth__copy-011">
              Zero registration fee. Complete your application online in just 5 minutes.
            </p>
          </div>

          {/* 4 Steps Grid */}
          <div className="riderriderauth__grid-005">
            {/* Step 1 */}
            <div className="riderriderauth__container-019">
              <span className="riderriderauth__text-009">01</span>
              <div className="riderriderauth__layout-021">
                <Phone className="riderriderauth__phone-001" />
              </div>
              <h3 className="riderriderauth__heading-005">Verify Mobile Number</h3>
              <p className="riderriderauth__copy-013">
                Enter your email address in the hero form and verify with the 6-digit code sent to your inbox.
              </p>
            </div>

            {/* Step 2 */}
            <div className="riderriderauth__container-019">
              <span className="riderriderauth__text-009">02</span>
              <div className="riderriderauth__layout-022">
                <Bike className="riderriderauth__bike-001" />
              </div>
              <h3 className="riderriderauth__heading-005">Complete Profile</h3>
              <p className="riderriderauth__copy-013">
                Provide your basic details, home locality in Morena, and select your vehicle (Bike, Scooter, Bicycle, or EV).
              </p>
            </div>

            {/* Step 3 */}
            <div className="riderriderauth__container-019">
              <span className="riderriderauth__text-009">03</span>
              <div className="riderriderauth__layout-023">
                <FileText className="riderriderauth__filetext-001" />
              </div>
              <h3 className="riderriderauth__heading-005">Upload KYC Documents</h3>
              <p className="riderriderauth__copy-013">
                Upload photos of your Driving License, Vehicle RC, Aadhaar/PAN, and enter your UPI ID for daily payouts.
              </p>
            </div>

            {/* Step 4 */}
            <div className="riderriderauth__container-019">
              <span className="riderriderauth__text-009">04</span>
              <div className="riderriderauth__layout-024">
                <Check className="riderriderauth__check-001" />
              </div>
              <h3 className="riderriderauth__heading-005">Get Approved & Deliver</h3>
              <p className="riderriderauth__copy-013">
                Our Morena operations team reviews documents in 24–48 hours. Toggle online and start receiving orders.
              </p>
            </div>
          </div>

          {/* Quick CTA */}
          <div className="riderriderauth__container-020">
            <button
              type="button"
              onClick={scrollToHeroForm}
              className="riderriderauth__action-button-006"
            >
              <span>Start Your Partner Application</span>
              <ArrowRight className="riderriderauth__arrowright-002" />
            </button>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          5. RIDER TESTIMONIALS SECTION
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="testimonials" className="riderriderauth__section-002 w-full">
        <div className="riderriderauth__container-009 w-full max-w-none px-4 sm:px-8 lg:px-12">
          {/* Section Heading */}
          <div className="riderriderauth__container-010">
            <span className="riderriderauth__status-badge-003">
              Real Partner Experiences
            </span>
            <h2 className="riderriderauth__heading-003">
              Hear from Morena&apos;s <span className="riderriderauth__text-002">MohallaRiders</span>
            </h2>
            <p className="riderriderauth__copy-011">
              Genuine stories from delivery partners working in Morena neighborhoods.
            </p>
          </div>

          {/* Testimonial Cards */}
          <div className="riderriderauth__grid-006">
            {/* Testimonial 1 */}
            <div className="riderriderauth__layout-025">
              <div className="riderriderauth__container-021">
                <div className="riderriderauth__layout-026">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="riderriderauth__star-001" />
                  ))}
                </div>
                <p className="riderriderauth__copy-014">
                  &ldquo;MohallaShop ne mujhe apni college ki padhai ke sath earn karne ka best option diya hai. Subah classes aur sham ko 3–4 ghante delivery. Sabse achhi baat hai ki daily UPI payout directly account mein aa jata hai.&rdquo;
                </p>
              </div>
              <div className="riderriderauth__layout-027">
                <div className="riderriderauth__pill-004">
                  VS
                </div>
                <div>
                  <h4 className="riderriderauth__heading-006">Vikram Sharma</h4>
                  <p className="riderriderauth__copy-015">Station Road, Morena · Hero Splendor</p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="riderriderauth__layout-025">
              <div className="riderriderauth__container-021">
                <div className="riderriderauth__layout-026">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="riderriderauth__star-001" />
                  ))}
                </div>
                <p className="riderriderauth__copy-014">
                  &ldquo;Yahan delivery radius 3 se 4 km ke andar hi rehta hai. Jiwaji Ganj aur MS Road ke orders jaldi deliver ho jaate hain aur petrol bhi kam lagta hai. Payout transparent hai—per delivery exact hisaab rehta hai.&rdquo;
                </p>
              </div>
              <div className="riderriderauth__layout-027">
                <div className="riderriderauth__pill-005">
                  RK
                </div>
                <div>
                  <h4 className="riderriderauth__heading-006">Rohit Kushwah</h4>
                  <p className="riderriderauth__copy-015">Jiwaji Ganj, Morena · Honda Activa</p>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="riderriderauth__layout-025">
              <div className="riderriderauth__container-021">
                <div className="riderriderauth__layout-026">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="riderriderauth__star-001" />
                  ))}
                </div>
                <p className="riderriderauth__copy-014">
                  &ldquo;Main electric scooter chalata hoon, toh meri running cost lagbhag zero hai. MohallaShop team Morena mein hi baithti hai, isliye agar kabhi koi issue aaye toh phone par turant madad mil jaati hai.&rdquo;
                </p>
              </div>
              <div className="riderriderauth__layout-027">
                <div className="riderriderauth__pill-006">
                  DS
                </div>
                <div>
                  <h4 className="riderriderauth__heading-006">Deepak Singh</h4>
                  <p className="riderriderauth__copy-015">Ambah Road, Morena · Electric Scooter</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          6. FREQUENTLY ASKED QUESTIONS (ACCORDION)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="faqs" className="riderriderauth__section-003 w-full">
        <div className="riderriderauth__container-022 w-full max-w-none px-4 sm:px-8 lg:px-12">
          {/* Section Heading */}
          <div className="riderriderauth__container-010">
            <span className="riderriderauth__status-badge-003">
              Got Questions?
            </span>
            <h2 className="riderriderauth__heading-003">
              Frequently Asked <span className="riderriderauth__text-002">Questions</span>
            </h2>
            <p className="riderriderauth__copy-011">
              Everything you need to know about joining and delivering with MohallaShop Rider.
            </p>
          </div>

          {/* Accordion List */}
          <div className="riderriderauth__container-003">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="riderriderauth__container-023"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="riderriderauth__action-button-007"
                  >
                    <span>{faq.q}</span>
                    <span className="riderriderauth__text-010">
                      {isOpen ? <ChevronUp className="riderriderauth__chevronup-001" /> : <ChevronDown className="riderriderauth__chevrondown-001" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="riderriderauth__container-024">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          7. FOOTER
      ────────────────────────────────────────────────────────────────────────── */}
      <footer className="riderriderauth__footer-001 w-full">
        <div className="riderriderauth__grid-007 w-full max-w-none px-4 sm:px-8 lg:px-12">
          {/* Brand info */}
          <div className="riderriderauth__container-025">
            <div className="riderriderauth__layout-005">
              <img
                src="/mohallashop.jpg"
                alt="MohallaShop Logo"
                className="w-8 h-8 rounded-lg object-cover ring-1 ring-emerald-500/30 shrink-0"
              />
              <span className="riderriderauth__text-011">
                Mohalla<span className="riderriderauth__text-002">Shop</span> Rider
              </span>
            </div>
            <p className="riderriderauth__copy-016">
              Empowering local youth in Morena with dignified gig delivery opportunities, fair per-order compensation, and instant daily UPI settlements.
            </p>
            <div className="riderriderauth__layout-029">
              <MapPin className="riderriderauth__mappin-002" />
              <span>Operations Hub: Station Road / Jiwaji Ganj, Morena, Madhya Pradesh 476001</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="riderriderauth__container-026">
            <h4 className="riderriderauth__heading-007">Partner Links</h4>
            <ul className="riderriderauth__ul-001">
              <li>
                <button
                  type="button"
                  onClick={scrollToHeroForm}
                  className="riderriderauth__action-button-008"
                >
                  Join as Delivery Partner
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setShowStatusModal(true);
                    setStatusStep("phone");
                  }}
                  className="riderriderauth__action-button-008"
                >
                  Check Application Status
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("signin");
                    scrollToHeroForm();
                  }}
                  className="riderriderauth__action-button-008"
                >
                  Existing Partner Sign In
                </button>
              </li>
              {onBackToStore && (
                <li>
                  <button
                    type="button"
                    onClick={onBackToStore}
                    className="riderriderauth__action-button-009"
                  >
                    <span>Customer Shopping Store</span>
                    <ExternalLink className="riderriderauth__externallink-001" />
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="riderriderauth__container-026">
            <h4 className="riderriderauth__heading-007">Support & Legal</h4>
            <ul className="riderriderauth__ul-001">
              <li>
                <span className="riderriderauth__text-012">Partner Hotline:</span>{" "}
                <a href="tel:+919179944321" className="riderriderauth__a-002">
                  +91 91799 44321
                </a>
              </li>
              <li>
                <span className="riderriderauth__text-012">Partner Desk:</span>{" "}
                <a href="mailto:support@mohallashop.in" className="riderriderauth__a-002">
                  support@mohallashop.in
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(true)}
                  className="riderriderauth__action-button-008"
                >
                  Partner Agreement & Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(true)}
                  className="riderriderauth__action-button-008"
                >
                  Privacy Policy & Code of Conduct
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="riderriderauth__layout-030">
          <p>© 2026 MohallaShop Hyperlocal Commerce. All rights reserved.</p>
          <div className="riderriderauth__layout-031">
            <span>Morena, MP, India</span>
            <span>•</span>
            <span className="riderriderauth__text-013">
              <span className="riderriderauth__status-badge-004" /> Fleet Dispatch Active
            </span>
          </div>
        </div>
      </footer>

      {/* ──────────────────────────────────────────────────────────────────────────
          8. STICKY MOBILE CONVERSION BAR (APPEARS ON SMALL SCREENS)
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderauth__container-027">
        <div className="riderriderauth__layout-032">
          <button
            type="button"
            onClick={() => {
              setShowStatusModal(true);
              setStatusStep("phone");
            }}
            className="riderriderauth__primary-button-005"
          >
            Check Status
          </button>
          <button
            type="button"
            onClick={scrollToHeroForm}
            className="riderriderauth__action-button-010"
          >
            <span>Apply to Deliver</span>
            <ArrowRight className="riderriderauth__arrowright-001" />
          </button>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          9. MODAL: APPLICATION STATUS CHECK
      ────────────────────────────────────────────────────────────────────────── */}
      {showStatusModal && (
        <div className="riderriderauth__overlay-001">
          <div className="riderriderauth__container-028 animate-in fade-in zoom-in-95">
            <button
              type="button"
              onClick={() => {
                setShowStatusModal(false);
                setStatusRider(null);
              }}
              className="riderriderauth__primary-button-006"
            >
              <X className="riderriderauth__x-001" />
            </button>

            <div className="riderriderauth__layout-033">
              <div className="riderriderauth__layout-034">
                <UserCheck className="riderriderauth__usercheck-002" />
              </div>
              <div>
                <h3 className="riderriderauth__heading-008">Check Application Status</h3>
                <p className="riderriderauth__copy-017">Verify your registered mobile number</p>
              </div>
            </div>

            {statusError && (
              <div className="riderriderauth__layout-035">
                <AlertCircle className="riderriderauth__alertcircle-001" />
                <span>{statusError}</span>
              </div>
            )}

            {statusDevOtp && statusStep === "otp" && (
              <div className="riderriderauth__layout-036">
                <span>Test OTP:</span>
                <code className="riderriderauth__code-002">{statusDevOtp}</code>
              </div>
            )}

            {statusStep === "phone" && (
              <form onSubmit={handleStatusSendOtp} className="riderriderauth__form-001">
                <div>
                  <label className="riderriderauth__field-label-001">
                    Registered Mobile Number
                  </label>
                  <div className="riderriderauth__layout-013">
                    <span className="riderriderauth__text-006">
                      <span>🇮🇳</span> +91
                    </span>
                    <input
                      type="tel"
                      maxLength={254}
                      value={statusPhone}
                      onChange={(e) => setStatusPhone(e.target.value)}
                      placeholder="98765 43210"
                      className="riderriderauth__form-field-005"
                      autoFocus
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={statusLoading || statusPhone.length !== 10}
                  className="riderriderauth__action-button-011"
                >
                  {statusLoading ? (
                    <RefreshCw className="riderriderauth__refreshcw-001" />
                  ) : (
                    <>
                      <span>Send Verification Code</span>
                      <ArrowRight className="riderriderauth__arrowright-001" />
                    </>
                  )}
                </button>
              </form>
            )}

            {statusStep === "otp" && (
              <form onSubmit={handleStatusVerifyOtp} className="riderriderauth__form-001">
                <div>
                  <label className="riderriderauth__field-label-001">
                    Enter OTP sent to +91 {statusPhone}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={statusOtp}
                    onChange={(e) => setStatusOtp(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="· · · · · ·"
                    className="riderriderauth__form-field-006"
                    autoFocus
                  />
                </div>

                <div className="riderriderauth__layout-037">
                  {statusCountdown > 0 ? (
                    <span>Resend in {statusCountdown}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStatusSendOtp()}
                      className="riderriderauth__action-button-012"
                    >
                      Resend Code
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStatusStep("phone")}
                    className="riderriderauth__primary-button-007"
                  >
                    Change Number
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={statusLoading || statusOtp.length < 4}
                  className="riderriderauth__action-button-011"
                >
                  {statusLoading ? (
                    <RefreshCw className="riderriderauth__refreshcw-001" />
                  ) : (
                    <>
                      <span>Check Application Verdict</span>
                      <CheckCircle2 className="riderriderauth__checkcircle2-002" />
                    </>
                  )}
                </button>
              </form>
            )}

            {statusStep === "result" && statusRider && (
              <div className="riderriderauth__container-021">
                {(() => {
                  const route = getRiderPortalRoute(statusRider);
                  if (route === "dashboard") {
                    return (
                      <div className="riderriderauth__container-029">
                        <div className="riderriderauth__layout-038">
                          <CheckCircle2 className="riderriderauth__checkcircle2-003" />
                          <span>Application Approved & Active</span>
                        </div>
                        <p className="riderriderauth__copy-018">
                          Welcome, {statusRider.name}! Your account is fully active and ready to accept deliveries in Morena.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="riderriderauth__success-button-001"
                        >
                          Go to Rider Dashboard
                        </button>
                      </div>
                    );
                  }
                  if (route === "under_review") {
                    return (
                      <div className="riderriderauth__container-030">
                        <div className="riderriderauth__layout-039">
                          <Clock className="riderriderauth__clock-003" />
                          <span>Application Under Review</span>
                        </div>
                        <p className="riderriderauth__copy-018">
                          Your KYC documents have been submitted and are being reviewed by the Morena operations desk. Verification takes 24–48 hours.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="riderriderauth__action-button-013"
                        >
                          View Application Details
                        </button>
                      </div>
                    );
                  }
                  if (route === "rejected") {
                    return (
                      <div className="riderriderauth__container-031">
                        <div className="riderriderauth__layout-040">
                          <AlertCircle className="riderriderauth__alertcircle-002" />
                          <span>Action Required (Correction Needed)</span>
                        </div>
                        <p className="riderriderauth__copy-018">
                          {statusRider.kyc_rejection_reason || "One or more submitted documents were unclear or expired. Please re-upload them."}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="riderriderauth__danger-button-001"
                        >
                          Correct Documents Now
                        </button>
                      </div>
                    );
                  }
                  if (route === "suspended") {
                    return (
                      <div className="riderriderauth__container-032">
                        <div className="riderriderauth__layout-040">
                          <AlertCircle className="riderriderauth__alertcircle-002" />
                          <span>Partner Account Suspended</span>
                        </div>
                        <p className="riderriderauth__copy-019">
                          This partner account is currently suspended. Please contact Morena fleet operations at +91 91799 44321.
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div className="riderriderauth__container-033">
                      <div className="riderriderauth__layout-039">
                        <FileText className="riderriderauth__filetext-001" />
                        <span>Registration Incomplete</span>
                      </div>
                      <p className="riderriderauth__copy-018">
                        You have started your registration. Continue from Step {statusRider.onboarding_step || 1} to finish verification.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setShowStatusModal(false);
                          onAuthenticated(statusRider);
                        }}
                        className="riderriderauth__action-button-014"
                      >
                        Resume Registration
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          10. MODAL: PARTNER TERMS & CODE OF CONDUCT
      ────────────────────────────────────────────────────────────────────────── */}
      {showTermsModal && (
        <div className="riderriderauth__overlay-001">
          <div className="riderriderauth__layout-041">
            <button
              type="button"
              onClick={() => setShowTermsModal(false)}
              className="riderriderauth__primary-button-006"
            >
              <X className="riderriderauth__x-001" />
            </button>

            <div className="riderriderauth__layout-042">
              <div className="riderriderauth__layout-043">
                <ShieldCheck className="riderriderauth__shieldcheck-002" />
              </div>
              <div>
                <h3 className="riderriderauth__heading-008">MohallaShop Delivery Partner Agreement</h3>
                <p className="riderriderauth__copy-017">Guidelines & Partner Code of Conduct</p>
              </div>
            </div>

            <div className="riderriderauth__container-034">
              <div>
                <h4 className="riderriderauth__heading-009">1. Independent Contractor Relationship</h4>
                <p>
                  As a MohallaShop Delivery Partner, you are an independent contractor choosing your own working hours. You have complete flexibility over when you log online and offline.
                </p>
              </div>
              <div>
                <h4 className="riderriderauth__heading-009">2. Transparent Payouts & Settlement</h4>
                <p>
                  Payouts are calculated per completed delivery (₹25 base + distance surge). Settlements are deposited daily via UPI directly to your linked account.
                </p>
              </div>
              <div>
                <h4 className="riderriderauth__heading-009">3. Road Safety & Traffic Adherence</h4>
                <p>
                  Partners operating motorized two-wheelers must wear a certified safety helmet, carry a valid driving license, and strictly respect local traffic laws in Morena.
                </p>
              </div>
              <div>
                <h4 className="riderriderauth__heading-009">4. Hygiene & Order Handling</h4>
                <p>
                  All grocery and food packets must be carried in an insulated or clean delivery carrier bag. Orders must not be tampered with or delayed intentionally.
                </p>
              </div>
              <div>
                <h4 className="riderriderauth__heading-009">5. Respectful Community Conduct</h4>
                <p>
                  MohallaShop is built on neighborhood trust. Partners agree to polite and courteous conduct with shopkeeper partners and local customers.
                </p>
              </div>
            </div>

            <div className="riderriderauth__layout-044">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="riderriderauth__action-button-015"
              >
                I Understand & Agree
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiderAuth;
