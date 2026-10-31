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
import { sendRiderOtp, verifyRiderOtp, getRiderPortalRoute } from "@/lib/riderApi";
import type { Rider } from "@/types/rider";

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
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    if (cleanPhone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!termsAccepted && authMode === "register") {
      setError("Please accept the terms & partner agreement to continue.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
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
    const cleanPhone = statusPhone.replace(/[^0-9]/g, "");
    if (cleanPhone.length !== 10) {
      setStatusError("Please enter a valid 10-digit mobile number.");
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
      a: "It takes under 5 minutes right here on our website: (1) Verify your phone via OTP, (2) Fill personal and vehicle details, (3) Upload document photos, and (4) Our Morena operations team reviews and activates your account within 24–48 hours.",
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
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-400 selection:text-slate-950 overflow-x-hidden">
      {/* ──────────────────────────────────────────────────────────────────────────
          1. TOP NAVIGATION HEADER
      ────────────────────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-purple-900/40 px-4 sm:px-6 py-3.5 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20 font-black">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg sm:text-xl font-black tracking-tight text-white leading-none">
                  Mohalla<span className="text-amber-400">Rider</span>
                </span>
                <span className="hidden sm:inline-flex bg-purple-900/70 text-purple-200 border border-purple-600/50 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Partner Fleet
                </span>
              </div>
              <p className="text-[11px] text-purple-300/80 font-medium flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-amber-400" /> Morena, MP
              </p>
            </div>
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-purple-200/90">
            <a href="#benefits" className="hover:text-amber-400 transition-colors">
              Why MohallaShop
            </a>
            <a href="#how-to-join" className="hover:text-amber-400 transition-colors">
              How to Join
            </a>
            <a href="#testimonials" className="hover:text-amber-400 transition-colors">
              Rider Stories
            </a>
            <a href="#faqs" className="hover:text-amber-400 transition-colors">
              FAQs
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setShowStatusModal(true);
                setStatusStep("phone");
                setStatusError(null);
              }}
              className="px-3 sm:px-4 py-2 rounded-xl text-xs font-bold text-purple-200 hover:text-white bg-purple-950/60 hover:bg-purple-900/80 border border-purple-700/50 transition-all flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Check Status</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode("signin");
                scrollToHeroForm();
              }}
              className="px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-md shadow-amber-500/20 transition-all flex items-center gap-1.5"
            >
              <span>Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {onBackToStore && (
              <button
                type="button"
                onClick={onBackToStore}
                className="hidden lg:flex items-center gap-1 text-xs text-purple-300 hover:text-white ml-1 px-2.5 py-2 hover:bg-purple-900/40 rounded-xl transition-all"
                title="Return to Customer Store"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Store</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. HERO SECTION WITH BLINKIT-INSPIRED RECRUITMENT LAYOUT
      ────────────────────────────────────────────────────────────────────────── */}
      <section className="relative pt-8 sm:pt-14 pb-16 px-4 sm:px-6 overflow-hidden">
        {/* Background Ambient Glows */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
          {/* Left Column: Headline, Value Props & Hero Rider Image */}
          <div className="lg:col-span-7 space-y-6">
            {/* Service Area Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-950/80 border border-purple-600/40 text-purple-200 text-xs font-semibold shadow-inner">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Active in Morena & Surrounding Neighborhoods</span>
            </div>

            {/* Main Conversion Headline */}
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
                Ride with <span className="text-white">Mohalla</span>
                <span className="text-amber-400">Shop</span>.
                <br />
                <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-purple-200 bg-clip-text text-transparent">
                  Earn on Your Schedule.
                </span>
              </h1>
              <p className="text-base sm:text-lg text-purple-200/90 max-w-xl font-normal leading-relaxed">
                Join Morena&apos;s trusted local delivery fleet. Deliver orders within your own 3–5 km neighborhood with transparent daily UPI payouts and zero commission cuts.
              </p>
            </div>

            {/* Real Platform Metrics Pill */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-purple-950/60 border border-purple-800/40 rounded-2xl p-3.5 backdrop-blur-sm">
                <p className="text-xl sm:text-2xl font-black text-amber-400">₹25–₹45</p>
                <p className="text-xs text-purple-200/70 font-medium">Per Delivery</p>
              </div>
              <div className="bg-purple-950/60 border border-purple-800/40 rounded-2xl p-3.5 backdrop-blur-sm">
                <p className="text-xl sm:text-2xl font-black text-emerald-400">Daily</p>
                <p className="text-xs text-purple-200/70 font-medium">UPI Payouts</p>
              </div>
              <div className="bg-purple-950/60 border border-purple-800/40 rounded-2xl p-3.5 backdrop-blur-sm">
                <p className="text-xl sm:text-2xl font-black text-sky-400">3–5 km</p>
                <p className="text-xs text-purple-200/70 font-medium">Short Trips</p>
              </div>
              <div className="bg-purple-950/60 border border-purple-800/40 rounded-2xl p-3.5 backdrop-blur-sm">
                <p className="text-xl sm:text-2xl font-black text-purple-300">100%</p>
                <p className="text-xs text-purple-200/70 font-medium">Flexible Time</p>
              </div>
            </div>

            {/* Delivery Rider Photographic Showcase */}
            <div className="relative rounded-3xl overflow-hidden border border-purple-700/40 shadow-2xl bg-slate-900 group">
              <img
                src="/images/rider-hero.jpg"
                alt="MohallaShop Delivery Partner with delivery backpack and scooter"
                className="w-full h-64 sm:h-80 object-cover object-center group-hover:scale-102 transition-transform duration-700"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

              {/* Floating Trust Pills */}
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="inline-flex items-center gap-2 bg-slate-950/85 backdrop-blur-md border border-amber-400/40 px-3.5 py-2 rounded-xl text-white font-semibold">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Authorized Morena Delivery Partner Fleet</span>
                </div>
                <div className="inline-flex items-center gap-1.5 bg-purple-950/80 backdrop-blur-md border border-purple-500/30 px-3 py-1.5 rounded-xl text-purple-200 font-medium">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>24–48h Fast Approval</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Registration / Verification Card */}
          <div className="lg:col-span-5" ref={heroFormRef}>
            <div className="bg-gradient-to-b from-purple-950/80 to-slate-950/95 border border-purple-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-purple-950/60 backdrop-blur-xl relative">
              {/* Card Accent Top Banner */}
              <div className="flex items-center justify-between border-b border-purple-800/40 pb-4 mb-5">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-white">
                    {step === "otp"
                      ? "Verify Mobile Number"
                      : authMode === "register"
                      ? "Join as Delivery Partner"
                      : "Partner Sign In"}
                  </h2>
                  <p className="text-xs text-purple-200/80 mt-0.5">
                    {step === "otp"
                      ? "Enter the 6-digit verification code sent to your phone"
                      : "Start earning in Morena in 3 easy steps"}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-purple-900/60 border border-purple-600/50 flex items-center justify-center text-amber-400">
                  <Bike className="w-5 h-5" />
                </div>
              </div>

              {/* Mode Toggle (Apply vs Sign In) */}
              {step === "phone" && (
                <div className="grid grid-cols-2 p-1 bg-purple-950/80 rounded-xl border border-purple-800/50 mb-5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setError(null);
                    }}
                    className={`py-2 rounded-lg transition-all ${
                      authMode === "register"
                        ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-md"
                        : "text-purple-300 hover:text-white"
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
                    className={`py-2 rounded-lg transition-all ${
                      authMode === "signin"
                        ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-md"
                        : "text-purple-300 hover:text-white"
                    }`}
                  >
                    Existing Partner
                  </button>
                </div>
              )}

              {/* Error Alert */}
              {error && (
                <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2.5 text-red-300 text-xs animate-shake">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Dev OTP Helper */}
              {devOtp && (
                <div className="mb-4 p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between text-amber-300 text-xs">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Test OTP:
                  </span>
                  <code className="font-mono font-bold text-amber-400 bg-amber-950/70 px-2.5 py-0.5 rounded border border-amber-500/40">
                    {devOtp}
                  </code>
                </div>
              )}

              {/* ── STEP 1: Phone & Name Input ── */}
              {step === "phone" ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-purple-200 uppercase tracking-wider mb-2">
                      Mobile Number <span className="text-amber-400">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-sm font-bold text-purple-300 flex items-center gap-1.5 border-r border-purple-700/60 pr-2.5 py-1">
                        <span>🇮🇳</span> +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
                        placeholder="98765 43210"
                        className="w-full pl-24 pr-4 py-3.5 bg-purple-950/50 border border-purple-700/50 rounded-xl text-white placeholder-purple-400/40 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-base font-semibold tracking-wide transition-all"
                        required
                        autoFocus
                      />
                    </div>
                    <p className="text-[11px] text-purple-300/60 mt-1">
                      We will send a 6-digit verification code via SMS
                    </p>
                  </div>

                  {authMode === "register" && (
                    <div>
                      <label className="block text-xs font-bold text-purple-200 uppercase tracking-wider mb-2">
                        Full Name <span className="text-purple-400 font-normal lowercase">(optional for signup)</span>
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rahul Sharma"
                        className="w-full px-4 py-3 bg-purple-950/50 border border-purple-700/50 rounded-xl text-white placeholder-purple-400/40 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-sm transition-all"
                      />
                    </div>
                  )}

                  {authMode === "register" && (
                    <div className="pt-1">
                      <label className="flex items-start gap-2.5 cursor-pointer text-xs text-purple-300/90 leading-tight">
                        <input
                          type="checkbox"
                          checked={termsAccepted}
                          onChange={(e) => setTermsAccepted(e.target.checked)}
                          className="mt-0.5 rounded border-purple-600 text-amber-500 focus:ring-amber-400 bg-purple-950"
                        />
                        <span>
                          I agree to MohallaShop&apos;s{" "}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setShowTermsModal(true);
                            }}
                            className="text-amber-400 hover:underline font-semibold"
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
                    disabled={loading || phone.length !== 10}
                    className="w-full mt-2 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-[0.99]"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Sending OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Get OTP to Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* ── STEP 2: OTP Verification ── */
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="flex items-center justify-between pb-1 bg-purple-950/40 p-3 rounded-xl border border-purple-800/40">
                    <div>
                      <span className="text-[11px] text-purple-300">Verification code sent to:</span>
                      <p className="text-sm font-bold text-white tracking-wider">+91 {phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep("phone")}
                      className="text-xs text-amber-400 hover:underline font-semibold px-2 py-1 rounded bg-purple-900/40"
                    >
                      Change Number
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-purple-200 uppercase tracking-wider mb-2">
                      Enter 6-Digit OTP
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="· · · · · ·"
                      className="w-full px-4 py-3.5 text-center tracking-[0.4em] font-mono text-2xl font-black bg-purple-950/60 border border-purple-700/60 rounded-xl text-white placeholder-purple-400/30 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
                      autoFocus
                      required
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-purple-300 pt-1">
                    {countdown > 0 ? (
                      <span>
                        Resend OTP in <strong className="text-amber-400">{countdown}s</strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp()}
                        disabled={loading}
                        className="text-amber-400 hover:underline font-semibold"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otp.length < 4}
                    className="w-full mt-2 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-[0.99]"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Verifying Security Token...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify & Enter Dashboard</span>
                        <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Bottom Guarantee */}
              <div className="mt-5 pt-4 border-t border-purple-800/40 flex items-center justify-center gap-2 text-[11px] text-purple-300/80">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Web-based secure onboarding. No third-party app download required.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          3. BENEFITS SECTION (BLINKIT-INSPIRED GRID)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="benefits" className="py-16 sm:py-20 px-4 sm:px-6 bg-slate-900/50 border-t border-purple-900/30">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Section Heading */}
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-400/10 border border-amber-400/20 px-3 py-1 rounded-full">
              Partner Advantages
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">
              Why Deliver with <span className="text-amber-400">MohallaShop</span>?
            </h2>
            <p className="text-sm sm:text-base text-purple-200/80">
              Designed for local delivery champions in Morena. Maximum earnings, flexible timings, and genuine partner respect.
            </p>
          </div>

          {/* 6 Benefit Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 1. Transparent Earnings */}
            <div className="bg-gradient-to-br from-purple-950/70 to-slate-900/90 border border-purple-800/40 rounded-3xl p-6 sm:p-7 shadow-xl hover:border-amber-400/50 transition-all hover:-translate-y-1 group">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/30 text-amber-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Wallet className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white mb-2">Transparent Per-Order Pay</h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                Earn ₹25 to ₹45 per completed delivery based on distance and order volume. Zero hidden deductions or surprise cuts.
              </p>
              <div className="mt-4 pt-3 border-t border-purple-900/40 text-xs font-bold text-amber-400">
                100% of customer tips are yours
              </div>
            </div>

            {/* 2. Daily UPI Payouts */}
            <div className="bg-gradient-to-br from-purple-950/70 to-slate-900/90 border border-purple-800/40 rounded-3xl p-6 sm:p-7 shadow-xl hover:border-emerald-400/50 transition-all hover:-translate-y-1 group">
              <div className="w-12 h-12 rounded-2xl bg-emerald-400/10 border border-emerald-400/30 text-emerald-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white mb-2">Daily Direct UPI Payouts</h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                No waiting for weekly or monthly cycles. Your verified earnings are settled every evening directly into your PhonePe, Google Pay, Paytm, or bank account.
              </p>
              <div className="mt-4 pt-3 border-t border-purple-900/40 text-xs font-bold text-emerald-400">
                Zero processing fees
              </div>
            </div>

            {/* 3. Flexible Working Hours */}
            <div className="bg-gradient-to-br from-purple-950/70 to-slate-900/90 border border-purple-800/40 rounded-3xl p-6 sm:p-7 shadow-xl hover:border-sky-400/50 transition-all hover:-translate-y-1 group">
              <div className="w-12 h-12 rounded-2xl bg-sky-400/10 border border-sky-400/30 text-sky-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white mb-2">100% Flexible Hours</h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                Be your own boss. Log in whenever you want—morning grocery rushes, evening dinner times, or weekends. Simply toggle Online when ready.
              </p>
              <div className="mt-4 pt-3 border-t border-purple-900/40 text-xs font-bold text-sky-400">
                No compulsory shift hours
              </div>
            </div>

            {/* 4. Hyperlocal Neighborhood Deliveries */}
            <div className="bg-gradient-to-br from-purple-950/70 to-slate-900/90 border border-purple-800/40 rounded-3xl p-6 sm:p-7 shadow-xl hover:border-purple-400/50 transition-all hover:-translate-y-1 group">
              <div className="w-12 h-12 rounded-2xl bg-purple-400/10 border border-purple-400/30 text-purple-300 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Navigation className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white mb-2">Hyperlocal 3–5 km Routes</h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                Deliver within familiar Morena localities like Station Road, Jiwaji Ganj, and MS Road. Short routes mean less fuel consumption and more trips.
              </p>
              <div className="mt-4 pt-3 border-t border-purple-900/40 text-xs font-bold text-purple-300">
                Low fuel expenditure
              </div>
            </div>

            {/* 5. Instant Sound & Order Alerts */}
            <div className="bg-gradient-to-br from-purple-950/70 to-slate-900/90 border border-purple-800/40 rounded-3xl p-6 sm:p-7 shadow-xl hover:border-amber-400/50 transition-all hover:-translate-y-1 group">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/30 text-amber-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white mb-2">Real-Time Dispatch & Alerts</h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                Enjoy automated dispatch notifications with sound alerts. View pickup location, delivery address, and distance before accepting any order.
              </p>
              <div className="mt-4 pt-3 border-t border-purple-900/40 text-xs font-bold text-amber-400">
                Clean mobile browser app
              </div>
            </div>

            {/* 6. Local Partner Support */}
            <div className="bg-gradient-to-br from-purple-950/70 to-slate-900/90 border border-purple-800/40 rounded-3xl p-6 sm:p-7 shadow-xl hover:border-emerald-400/50 transition-all hover:-translate-y-1 group">
              <div className="w-12 h-12 rounded-2xl bg-emerald-400/10 border border-emerald-400/30 text-emerald-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Headphones className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white mb-2">Dedicated Local Support</h3>
              <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed">
                Direct phone support and on-ground team in Morena to assist you with order pickups, customer address guidance, and payout queries.
              </p>
              <div className="mt-4 pt-3 border-t border-purple-900/40 text-xs font-bold text-emerald-400">
                Helpline: +91 91799 44321
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          4. HOW TO JOIN SECTION (4-STEP ROADMAP)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="how-to-join" className="py-16 sm:py-20 px-4 sm:px-6 relative">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Section Heading */}
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-400/10 border border-amber-400/20 px-3 py-1 rounded-full">
              Simple 4-Step Process
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">
              How to Become a <span className="text-amber-400">MohallaRider</span>
            </h2>
            <p className="text-sm sm:text-base text-purple-200/80">
              Zero registration fee. Complete your application online in just 5 minutes.
            </p>
          </div>

          {/* 4 Steps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {/* Step 1 */}
            <div className="bg-purple-950/40 border border-purple-800/40 rounded-3xl p-6 relative">
              <span className="text-3xl font-black text-amber-400/30 absolute top-4 right-5 font-mono">01</span>
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black mb-4">
                <Phone className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Verify Mobile Number</h3>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                Enter your 10-digit phone number in the hero form and verify with a quick 6-digit SMS OTP.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-purple-950/40 border border-purple-800/40 rounded-3xl p-6 relative">
              <span className="text-3xl font-black text-amber-400/30 absolute top-4 right-5 font-mono">02</span>
              <div className="w-10 h-10 rounded-xl bg-purple-500 text-white flex items-center justify-center font-black mb-4">
                <Bike className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Complete Profile</h3>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                Provide your basic details, home locality in Morena, and select your vehicle (Bike, Scooter, Bicycle, or EV).
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-purple-950/40 border border-purple-800/40 rounded-3xl p-6 relative">
              <span className="text-3xl font-black text-amber-400/30 absolute top-4 right-5 font-mono">03</span>
              <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center font-black mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Upload KYC Documents</h3>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                Upload photos of your Driving License, Vehicle RC, Aadhaar/PAN, and enter your UPI ID for daily payouts.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-purple-950/40 border border-purple-800/40 rounded-3xl p-6 relative">
              <span className="text-3xl font-black text-amber-400/30 absolute top-4 right-5 font-mono">04</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black mb-4">
                <Check className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Get Approved & Deliver</h3>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                Our Morena operations team reviews documents in 24–48 hours. Toggle online and start receiving orders.
              </p>
            </div>
          </div>

          {/* Quick CTA */}
          <div className="text-center pt-4">
            <button
              type="button"
              onClick={scrollToHeroForm}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold rounded-2xl shadow-lg shadow-amber-500/20 text-sm transition-all transform active:scale-98"
            >
              <span>Start Your Partner Application</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          5. RIDER TESTIMONIALS SECTION
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="testimonials" className="py-16 sm:py-20 px-4 sm:px-6 bg-slate-900/50 border-t border-purple-900/30">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Section Heading */}
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-400/10 border border-amber-400/20 px-3 py-1 rounded-full">
              Real Partner Experiences
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">
              Hear from Morena&apos;s <span className="text-amber-400">MohallaRiders</span>
            </h2>
            <p className="text-sm sm:text-base text-purple-200/80">
              Genuine stories from delivery partners working in Morena neighborhoods.
            </p>
          </div>

          {/* Testimonial Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Testimonial 1 */}
            <div className="bg-gradient-to-b from-purple-950/60 to-slate-950/80 border border-purple-800/40 rounded-3xl p-6 sm:p-7 shadow-lg flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-purple-200/90 italic leading-relaxed">
                  &ldquo;MohallaShop ne mujhe apni college ki padhai ke sath earn karne ka best option diya hai. Subah classes aur sham ko 3–4 ghante delivery. Sabse achhi baat hai ki daily UPI payout directly account mein aa jata hai.&rdquo;
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-purple-900/40 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-400 to-amber-600 text-slate-950 font-bold flex items-center justify-center text-sm">
                  VS
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Vikram Sharma</h4>
                  <p className="text-[11px] text-purple-300/70">Station Road, Morena · Hero Splendor</p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-gradient-to-b from-purple-950/60 to-slate-950/80 border border-purple-800/40 rounded-3xl p-6 sm:p-7 shadow-lg flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-purple-200/90 italic leading-relaxed">
                  &ldquo;Yahan delivery radius 3 se 4 km ke andar hi rehta hai. Jiwaji Ganj aur MS Road ke orders jaldi deliver ho jaate hain aur petrol bhi kam lagta hai. Payout transparent hai—per delivery exact hisaab rehta hai.&rdquo;
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-purple-900/40 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-400 to-purple-600 text-white font-bold flex items-center justify-center text-sm">
                  RK
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Rohit Kushwah</h4>
                  <p className="text-[11px] text-purple-300/70">Jiwaji Ganj, Morena · Honda Activa</p>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-gradient-to-b from-purple-950/60 to-slate-950/80 border border-purple-800/40 rounded-3xl p-6 sm:p-7 shadow-lg flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-purple-200/90 italic leading-relaxed">
                  &ldquo;Main electric scooter chalata hoon, toh meri running cost lagbhag zero hai. MohallaShop team Morena mein hi baithti hai, isliye agar kabhi koi issue aaye toh phone par turant madad mil jaati hai.&rdquo;
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-purple-900/40 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-400 to-emerald-600 text-slate-950 font-bold flex items-center justify-center text-sm">
                  DS
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Deepak Singh</h4>
                  <p className="text-[11px] text-purple-300/70">Ambah Road, Morena · Electric Scooter</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          6. FREQUENTLY ASKED QUESTIONS (ACCORDION)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="faqs" className="py-16 sm:py-20 px-4 sm:px-6 relative">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Section Heading */}
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest bg-amber-400/10 border border-amber-400/20 px-3 py-1 rounded-full">
              Got Questions?
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white">
              Frequently Asked <span className="text-amber-400">Questions</span>
            </h2>
            <p className="text-sm sm:text-base text-purple-200/80">
              Everything you need to know about joining and delivering with MohallaShop Rider.
            </p>
          </div>

          {/* Accordion List */}
          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-purple-950/40 border border-purple-800/40 rounded-2xl overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-white hover:text-amber-300 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className="shrink-0 w-8 h-8 rounded-xl bg-purple-900/50 flex items-center justify-center text-purple-300">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm text-purple-200/80 leading-relaxed border-t border-purple-900/30">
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
      <footer className="bg-slate-950 border-t border-purple-900/40 pt-12 pb-24 sm:pb-12 px-4 sm:px-6 text-xs text-purple-300/70">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand info */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center font-black">
                <Bike className="w-4 h-4" />
              </div>
              <span className="text-lg font-black text-white tracking-tight">
                Mohalla<span className="text-amber-400">Rider</span>
              </span>
            </div>
            <p className="text-xs text-purple-300/80 max-w-sm leading-relaxed">
              Empowering local youth in Morena with dignified gig delivery opportunities, fair per-order compensation, and instant daily UPI settlements.
            </p>
            <div className="flex items-center gap-2 pt-2 text-[11px] text-purple-300/60">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Operations Hub: Station Road / Jiwaji Ganj, Morena, Madhya Pradesh 476001</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Partner Links</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={scrollToHeroForm}
                  className="hover:text-amber-400 transition-colors"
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
                  className="hover:text-amber-400 transition-colors"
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
                  className="hover:text-amber-400 transition-colors"
                >
                  Existing Partner Sign In
                </button>
              </li>
              {onBackToStore && (
                <li>
                  <button
                    type="button"
                    onClick={onBackToStore}
                    className="hover:text-amber-400 transition-colors flex items-center gap-1"
                  >
                    <span>Customer Shopping Store</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Support & Legal</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <span className="text-purple-300/90 font-medium">Partner Hotline:</span>{" "}
                <a href="tel:+919179944321" className="text-amber-400 hover:underline">
                  +91 91799 44321
                </a>
              </li>
              <li>
                <span className="text-purple-300/90 font-medium">Partner Desk:</span>{" "}
                <a href="mailto:support@mohallashop.in" className="text-amber-400 hover:underline">
                  support@mohallashop.in
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(true)}
                  className="hover:text-amber-400 transition-colors"
                >
                  Partner Agreement & Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(true)}
                  className="hover:text-amber-400 transition-colors"
                >
                  Privacy Policy & Code of Conduct
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 border-t border-purple-900/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
          <p>© 2026 MohallaShop Hyperlocal Commerce. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Morena, MP, India</span>
            <span>•</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Fleet Dispatch Active
            </span>
          </div>
        </div>
      </footer>

      {/* ──────────────────────────────────────────────────────────────────────────
          8. STICKY MOBILE CONVERSION BAR (APPEARS ON SMALL SCREENS)
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-xl border-t border-purple-800/40 p-3 shadow-2xl">
        <div className="flex items-center gap-2 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => {
              setShowStatusModal(true);
              setStatusStep("phone");
            }}
            className="flex-1 py-3 px-3 rounded-xl bg-purple-950/80 border border-purple-700/60 text-purple-200 text-xs font-bold hover:bg-purple-900 text-center"
          >
            Check Status
          </button>
          <button
            type="button"
            onClick={scrollToHeroForm}
            className="flex-[2] py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-xs font-bold shadow-lg shadow-amber-500/25 flex items-center justify-center gap-1.5"
          >
            <span>Apply to Deliver</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          9. MODAL: APPLICATION STATUS CHECK
      ────────────────────────────────────────────────────────────────────────── */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-gradient-to-b from-purple-950 to-slate-950 border border-purple-700/60 rounded-3xl p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => {
                setShowStatusModal(false);
                setStatusRider(null);
              }}
              className="absolute top-4 right-4 p-2 text-purple-300 hover:text-white rounded-xl hover:bg-purple-900/50"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Check Application Status</h3>
                <p className="text-xs text-purple-200/70">Verify your registered mobile number</p>
              </div>
            </div>

            {statusError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2 text-red-300 text-xs">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{statusError}</span>
              </div>
            )}

            {statusDevOtp && statusStep === "otp" && (
              <div className="mb-4 p-2 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between text-amber-300 text-xs">
                <span>Test OTP:</span>
                <code className="font-mono font-bold text-amber-400">{statusDevOtp}</code>
              </div>
            )}

            {statusStep === "phone" && (
              <form onSubmit={handleStatusSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-purple-200 uppercase tracking-wider mb-2">
                    Registered Mobile Number
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-sm font-bold text-purple-300 flex items-center gap-1.5 border-r border-purple-700/60 pr-2.5 py-1">
                      <span>🇮🇳</span> +91
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={statusPhone}
                      onChange={(e) => setStatusPhone(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="98765 43210"
                      className="w-full pl-24 pr-4 py-3 bg-purple-950/60 border border-purple-700/50 rounded-xl text-white placeholder-purple-400/40 text-base font-semibold focus:outline-none focus:border-amber-400"
                      autoFocus
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={statusLoading || statusPhone.length !== 10}
                  className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {statusLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Send Verification Code</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            )}

            {statusStep === "otp" && (
              <form onSubmit={handleStatusVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-purple-200 uppercase tracking-wider mb-2">
                    Enter OTP sent to +91 {statusPhone}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={statusOtp}
                    onChange={(e) => setStatusOtp(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="· · · · · ·"
                    className="w-full px-4 py-3 text-center tracking-[0.4em] font-mono text-xl font-bold bg-purple-950/60 border border-purple-700/50 rounded-xl text-white focus:outline-none focus:border-amber-400"
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-purple-300">
                  {statusCountdown > 0 ? (
                    <span>Resend in {statusCountdown}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStatusSendOtp()}
                      className="text-amber-400 hover:underline"
                    >
                      Resend Code
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStatusStep("phone")}
                    className="text-purple-300 hover:underline"
                  >
                    Change Number
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={statusLoading || statusOtp.length < 4}
                  className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {statusLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Check Application Verdict</span>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            )}

            {statusStep === "result" && statusRider && (
              <div className="space-y-4">
                {(() => {
                  const route = getRiderPortalRoute(statusRider);
                  if (route === "dashboard") {
                    return (
                      <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl space-y-2">
                        <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                          <CheckCircle2 className="w-5 h-5" />
                          <span>Application Approved & Active</span>
                        </div>
                        <p className="text-xs text-purple-200/80">
                          Welcome, {statusRider.name}! Your account is fully active and ready to accept deliveries in Morena.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="w-full mt-3 py-2.5 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs"
                        >
                          Go to Rider Dashboard
                        </button>
                      </div>
                    );
                  }
                  if (route === "under_review") {
                    return (
                      <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl space-y-2">
                        <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                          <Clock className="w-5 h-5" />
                          <span>Application Under Review</span>
                        </div>
                        <p className="text-xs text-purple-200/80">
                          Your KYC documents have been submitted and are being reviewed by the Morena operations desk. Verification takes 24–48 hours.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="w-full mt-3 py-2.5 bg-amber-400 text-slate-950 font-bold rounded-xl text-xs"
                        >
                          View Application Details
                        </button>
                      </div>
                    );
                  }
                  if (route === "rejected") {
                    return (
                      <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl space-y-2">
                        <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                          <AlertCircle className="w-5 h-5" />
                          <span>Action Required (Correction Needed)</span>
                        </div>
                        <p className="text-xs text-purple-200/80">
                          {statusRider.kyc_rejection_reason || "One or more submitted documents were unclear or expired. Please re-upload them."}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="w-full mt-3 py-2.5 bg-red-500 text-white font-bold rounded-xl text-xs"
                        >
                          Correct Documents Now
                        </button>
                      </div>
                    );
                  }
                  if (route === "suspended") {
                    return (
                      <div className="p-4 bg-slate-800 border border-red-500/40 rounded-2xl space-y-2">
                        <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                          <AlertCircle className="w-5 h-5" />
                          <span>Partner Account Suspended</span>
                        </div>
                        <p className="text-xs text-slate-300">
                          This partner account is currently suspended. Please contact Morena fleet operations at +91 91799 44321.
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div className="p-4 bg-purple-950/60 border border-purple-700/50 rounded-2xl space-y-2">
                      <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                        <FileText className="w-5 h-5" />
                        <span>Registration Incomplete</span>
                      </div>
                      <p className="text-xs text-purple-200/80">
                        You have started your registration. Continue from Step {statusRider.onboarding_step || 1} to finish verification.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setShowStatusModal(false);
                          onAuthenticated(statusRider);
                        }}
                        className="w-full mt-3 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold rounded-xl text-xs"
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
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-gradient-to-b from-purple-950 to-slate-950 border border-purple-700/60 rounded-3xl p-6 shadow-2xl relative max-h-[85vh] flex flex-col">
            <button
              type="button"
              onClick={() => setShowTermsModal(false)}
              className="absolute top-4 right-4 p-2 text-purple-300 hover:text-white rounded-xl hover:bg-purple-900/50"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-purple-800 text-amber-400 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">MohallaShop Delivery Partner Agreement</h3>
                <p className="text-xs text-purple-200/70">Guidelines & Partner Code of Conduct</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3.5 pr-2 text-xs text-purple-200/80 leading-relaxed border-t border-purple-900/40 pt-4">
              <div>
                <h4 className="font-bold text-white mb-1">1. Independent Contractor Relationship</h4>
                <p>
                  As a MohallaShop Delivery Partner, you are an independent contractor choosing your own working hours. You have complete flexibility over when you log online and offline.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">2. Transparent Payouts & Settlement</h4>
                <p>
                  Payouts are calculated per completed delivery (₹25 base + distance surge). Settlements are deposited daily via UPI directly to your linked account.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">3. Road Safety & Traffic Adherence</h4>
                <p>
                  Partners operating motorized two-wheelers must wear a certified safety helmet, carry a valid driving license, and strictly respect local traffic laws in Morena.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">4. Hygiene & Order Handling</h4>
                <p>
                  All grocery and food packets must be carried in an insulated or clean delivery carrier bag. Orders must not be tampered with or delayed intentionally.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-1">5. Respectful Community Conduct</h4>
                <p>
                  MohallaShop is built on neighborhood trust. Partners agree to polite and courteous conduct with shopkeeper partners and local customers.
                </p>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-purple-900/40 flex justify-end">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold rounded-xl text-xs"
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
