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
    <div className="rider-minimum-height-screen rider-background-slate-950 rider-text-color-slate-100 rider-font-family--616e73 rider-selection-background-amber-400 rider-selection-text-color-slate-950 rider-overflow-x-hidden">
      {/* ──────────────────────────────────────────────────────────────────────────
          1. TOP NAVIGATION HEADER
      ────────────────────────────────────────────────────────────────────────── */}
      <header className="rider-position-sticky rider-inset-top-0 rider-stacking-order-40 rider-background-slate-950-90 rider-style-backdrop-blur-xl rider-border-bottom-width-default rider-style-border-purple-900-40 rider-padding-inline-4 rider-small-screen-padding-inline-6 rider-padding-block-3-5 rider-transition-all">
        <div className="rider-maximum-width-7xl rider-margin-inline-auto rider-display-flex rider-align-items-center rider-justify-content-between">
          {/* Logo & Branding */}
          <div className="rider-display-flex rider-align-items-center rider-gap-3">
            <div className="rider-width-10 rider-height-10 rider-border-radius--32786c rider-background-gradient-to-tr rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-text-color-slate-950 rider-display-flex rider-align-items-center rider-justify-content-center rider-box-shadow--2d6c67 rider-box-shadow--2f3230 rider-font-weight-black">
              <Bike className="rider-width-5 rider-height-5" />
            </div>
            <div>
              <div className="rider-display-flex rider-align-items-center rider-gap-2">
                <span className="rider-font-size--2d6c67 rider-small-screen-text-color-xl rider-font-weight-black rider-letter-spacing-tight rider-text-color-white rider-line-height-none">
                  Mohalla<span className="rider-text-color-amber-400">Rider</span>
                </span>
                <span className="rider-display-none rider-small-screen-display-inline-flex rider-background-purple-900-70 rider-text-color-purple-200 rider-border-width-default rider-style-border-purple-600-50 rider-font-size--70785d rider-font-weight-bold rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--756c6c rider-text-transform-uppercase rider-letter-spacing-wider">
                  Partner Fleet
                </span>
              </div>
              <p className="rider-font-size--70785d rider-text-color-purple-300-80 rider-font-weight-medium rider-display-flex rider-align-items-center rider-gap-1 rider-margin-top-0-5">
                <MapPin className="rider-width-3 rider-height-3 rider-text-color-amber-400" /> Morena, MP
              </p>
            </div>
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav className="rider-display-none rider-medium-screen-display-flex rider-align-items-center rider-gap-6 rider-font-size- rider-font-weight-semibold rider-text-color-purple-200-90">
            <a href="#benefits" className="rider-hover-text-color-amber-400 rider-transition-colors">
              Why MohallaShop
            </a>
            <a href="#how-to-join" className="rider-hover-text-color-amber-400 rider-transition-colors">
              How to Join
            </a>
            <a href="#testimonials" className="rider-hover-text-color-amber-400 rider-transition-colors">
              Rider Stories
            </a>
            <a href="#faqs" className="rider-hover-text-color-amber-400 rider-transition-colors">
              FAQs
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="rider-display-flex rider-align-items-center rider-gap-2-5">
            <button
              type="button"
              onClick={() => {
                setShowStatusModal(true);
                setStatusStep("phone");
                setStatusError(null);
              }}
              className="rider-padding-inline-3 rider-small-screen-padding-inline-4 rider-padding-block-2 rider-border-radius--2d786c rider-font-size- rider-font-weight-bold rider-text-color-purple-200 rider-hover-text-color-white rider-background-purple-950-60 rider-hover-background-purple-900-80 rider-border-width-default rider-style-border-purple-700-50 rider-transition-all rider-display-flex rider-align-items-center rider-gap-1-5"
            >
              <UserCheck className="rider-width-3-5 rider-height-3-5 rider-text-color-amber-400" />
              <span>Check Status</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode("signin");
                scrollToHeroForm();
              }}
              className="rider-padding-inline-3-5 rider-small-screen-padding-inline-4 rider-padding-block-2 rider-border-radius--2d786c rider-font-size- rider-font-weight-bold rider-text-color-slate-950 rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-hover-gradient-from-amber-300 rider-hover-gradient-to-amber-400 rider-box-shadow--2d6d64 rider-box-shadow--2f3230 rider-transition-all rider-display-flex rider-align-items-center rider-gap-1-5"
            >
              <span>Sign In</span>
              <ArrowRight className="rider-width-3-5 rider-height-3-5" />
            </button>

            {onBackToStore && (
              <button
                type="button"
                onClick={onBackToStore}
                className="rider-display-none rider-large-screen-display-flex rider-align-items-center rider-gap-1 rider-font-size- rider-text-color-purple-300 rider-hover-text-color-white rider-margin-left-1 rider-padding-inline-2-5 rider-padding-block-2 rider-hover-background-purple-900-40 rider-border-radius--2d786c rider-transition-all"
                title="Return to Customer Store"
              >
                <ArrowLeft className="rider-width-3-5 rider-height-3-5" />
                <span>Store</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. HERO SECTION WITH BLINKIT-INSPIRED RECRUITMENT LAYOUT
      ────────────────────────────────────────────────────────────────────────── */}
      <section className="rider-position-relative rider-padding-top-8 rider-small-screen-padding-top-14 rider-padding-bottom-16 rider-padding-inline-4 rider-small-screen-padding-inline-6 rider-overflow-hidden">
        {/* Background Ambient Glows */}
        <div className="rider-position-absolute rider-inset-top-0 rider-inset-left-1-4 rider-width-96 rider-height-96 rider-background-purple-600-15 rider-border-radius--756c6c rider-style-blur-3xl rider-pointer-events-none" />
        <div className="rider-position-absolute rider-inset-bottom-10 rider-inset-right-10 rider-width-96 rider-height-96 rider-background-amber-500-10 rider-border-radius--756c6c rider-style-blur-3xl rider-pointer-events-none" />

        <div className="rider-maximum-width-7xl rider-margin-inline-auto rider-display-grid rider-grid-columns-1 rider-large-screen-grid-columns-12 rider-gap-8 rider-large-screen-gap-12 rider-align-items-center rider-position-relative rider-stacking-order-10">
          {/* Left Column: Headline, Value Props & Hero Rider Image */}
          <div className="rider-large-screen-grid-column-span-7 rider-children-space-block-6">
            {/* Service Area Pill */}
            <div className="rider-display-inline-flex rider-align-items-center rider-gap-2 rider-padding-inline-3-5 rider-padding-block-1-5 rider-border-radius--756c6c rider-background-purple-950-80 rider-border-width-default rider-style-border-purple-600-40 rider-text-color-purple-200 rider-font-size- rider-font-weight-semibold rider-box-shadow--6e6572">
              <span className="rider-width-2 rider-height-2 rider-border-radius--756c6c rider-background-emerald-400 rider-animation-pulse" />
              <span>Active in Morena & Surrounding Neighborhoods</span>
            </div>

            {/* Main Conversion Headline */}
            <div className="rider-children-space-block-3">
              <h1 className="rider-font-size--33786c rider-small-screen-font-size- rider-medium-screen-font-size- rider-large-screen-font-size- rider-font-weight-black rider-text-color-white rider-letter-spacing-tight rider-line-height-1-1">
                Ride with <span className="rider-text-color-white">Mohalla</span>
                <span className="rider-text-color-amber-400">Shop</span>.
                <br />
                <span className="rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-via-amber-200 rider-gradient-to-purple-200 rider-background-clip-text rider-text-color-transparent">
                  Earn on Your Schedule.
                </span>
              </h1>
              <p className="rider-font-size--617365 rider-small-screen-font-size--2d6c67 rider-text-color-purple-200-90 rider-maximum-width-xl rider-font-weight-normal rider-line-height-relaxed">
                Join Morena&apos;s trusted local delivery fleet. Deliver orders within your own 3–5 km neighborhood with transparent daily UPI payouts and zero commission cuts.
              </p>
            </div>

            {/* Real Platform Metrics Pill */}
            <div className="rider-display-grid rider-grid-columns-2 rider-small-screen-grid-columns-4 rider-gap-3 rider-padding-top-2">
              <div className="rider-background-purple-950-60 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius--32786c rider-padding-3-5 rider-style-backdrop-blur-sm">
                <p className="rider-text-color-xl rider-small-screen-font-size--32786c rider-font-weight-black rider-text-color-amber-400">₹25–₹45</p>
                <p className="rider-font-size- rider-text-color-purple-200-70 rider-font-weight-medium">Per Delivery</p>
              </div>
              <div className="rider-background-purple-950-60 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius--32786c rider-padding-3-5 rider-style-backdrop-blur-sm">
                <p className="rider-text-color-xl rider-small-screen-font-size--32786c rider-font-weight-black rider-text-color-emerald-400">Daily</p>
                <p className="rider-font-size- rider-text-color-purple-200-70 rider-font-weight-medium">UPI Payouts</p>
              </div>
              <div className="rider-background-purple-950-60 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius--32786c rider-padding-3-5 rider-style-backdrop-blur-sm">
                <p className="rider-text-color-xl rider-small-screen-font-size--32786c rider-font-weight-black rider-text-color-sky-400">3–5 km</p>
                <p className="rider-font-size- rider-text-color-purple-200-70 rider-font-weight-medium">Short Trips</p>
              </div>
              <div className="rider-background-purple-950-60 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius--32786c rider-padding-3-5 rider-style-backdrop-blur-sm">
                <p className="rider-text-color-xl rider-small-screen-font-size--32786c rider-font-weight-black rider-text-color-purple-300">100%</p>
                <p className="rider-font-size- rider-text-color-purple-200-70 rider-font-weight-medium">Flexible Time</p>
              </div>
            </div>

            {/* Delivery Rider Photographic Showcase */}
            <div className="rider-position-relative rider-border-radius- rider-overflow-hidden rider-border-width-default rider-style-border-purple-700-40 rider-box-shadow- rider-background-slate-900 rider-interaction-group">
              <img
                src="/images/rider-hero.jpg"
                alt="MohallaShop Delivery Partner with delivery backpack and scooter"
                className="rider-width-full rider-height-64 rider-small-screen-height-80 rider-object-fit-cover rider-object-center rider-group-hover-transform-scale-102 rider-transition-transform rider-transition-duration-700"
                loading="eager"
              />
              <div className="rider-position-absolute rider-inset-0 rider-background-gradient-to-t rider-gradient-from-slate-950 rider-gradient-via-slate-950-30 rider-gradient-to-transparent" />

              {/* Floating Trust Pills */}
              <div className="rider-position-absolute rider-inset-bottom-4 rider-inset-left-4 rider-inset-right-4 rider-display-flex rider-flex-wrap rider-align-items-center rider-justify-content-between rider-gap-2 rider-font-size-">
                <div className="rider-display-inline-flex rider-align-items-center rider-gap-2 rider-background-slate-950-85 rider-style-backdrop-blur-md rider-border-width-default rider-style-border-amber-400-40 rider-padding-inline-3-5 rider-padding-block-2 rider-border-radius--2d786c rider-text-color-white rider-font-weight-semibold">
                  <ShieldCheck className="rider-width-4 rider-height-4 rider-text-color-amber-400" />
                  <span>Authorized Morena Delivery Partner Fleet</span>
                </div>
                <div className="rider-display-inline-flex rider-align-items-center rider-gap-1-5 rider-background-purple-950-80 rider-style-backdrop-blur-md rider-border-width-default rider-style-border-purple-500-30 rider-padding-inline-3 rider-padding-block-1-5 rider-border-radius--2d786c rider-text-color-purple-200 rider-font-weight-medium">
                  <Clock className="rider-width-3-5 rider-height-3-5 rider-text-color-emerald-400" />
                  <span>24–48h Fast Approval</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Registration / Verification Card */}
          <div className="rider-large-screen-grid-column-span-5" ref={heroFormRef}>
            <div className="rider-background-gradient-to-b rider-gradient-from-purple-950-80 rider-gradient-to-slate-950-95 rider-border-width-default rider-style-border-purple-500-40 rider-border-radius- rider-padding-6 rider-small-screen-padding-8 rider-box-shadow- rider-box-shadow--2f3630 rider-style-backdrop-blur-xl rider-position-relative">
              {/* Card Accent Top Banner */}
              <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-purple-800-40 rider-padding-bottom-4 rider-margin-bottom-5">
                <div>
                  <h2 className="rider-font-size--2d6c67 rider-small-screen-text-color-xl rider-font-weight-black rider-text-color-white">
                    {step === "otp"
                      ? "Verify Mobile Number"
                      : authMode === "register"
                      ? "Join as Delivery Partner"
                      : "Partner Sign In"}
                  </h2>
                  <p className="rider-font-size- rider-text-color-purple-200-80 rider-margin-top-0-5">
                    {step === "otp"
                      ? "Enter the 6-digit verification code sent to your phone"
                      : "Start earning in Morena in 3 easy steps"}
                  </p>
                </div>
                <div className="rider-width-10 rider-height-10 rider-border-radius--32786c rider-background-purple-900-60 rider-border-width-default rider-style-border-purple-600-50 rider-display-flex rider-align-items-center rider-justify-content-center rider-text-color-amber-400">
                  <Bike className="rider-width-5 rider-height-5" />
                </div>
              </div>

              {/* Mode Toggle (Apply vs Sign In) */}
              {step === "phone" && (
                <div className="rider-display-grid rider-grid-columns-2 rider-padding-1 rider-background-purple-950-80 rider-border-radius--2d786c rider-border-width-default rider-style-border-purple-800-50 rider-margin-bottom-5 rider-font-size- rider-font-weight-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setError(null);
                    }}
                    className={`rider-padding-block-2 rider-border-radius--2d6c67 rider-transition-all ${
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
                    className={`rider-padding-block-2 rider-border-radius--2d6c67 rider-transition-all ${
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
                <div className="rider-margin-bottom-5 rider-padding-3-5 rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-30 rider-border-radius--2d786c rider-display-flex rider-align-items-start rider-gap-2-5 rider-text-color-red-300 rider-font-size- rider-animation-shake">
                  <AlertCircle className="rider-width-4 rider-height-4 rider-text-color-red-400 rider-flex-shrink- rider-margin-top-0-5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Dev OTP Helper */}
              {devOtp && (
                <div className="rider-margin-bottom-4 rider-padding-2-5 rider-background-amber-500-10 rider-border-width-default rider-style-border-amber-500-30 rider-border-radius--2d786c rider-display-flex rider-align-items-center rider-justify-content-between rider-text-color-amber-300 rider-font-size-">
                  <span className="rider-display-flex rider-align-items-center rider-gap-1-5 rider-font-weight-medium">
                    <Sparkles className="rider-width-3-5 rider-height-3-5 rider-text-color-amber-400" /> Test OTP:
                  </span>
                  <code className="rider-font-family- rider-font-weight-bold rider-text-color-amber-400 rider-background-amber-950-70 rider-padding-inline-2-5 rider-padding-block-0-5 rider-border-radius--646564 rider-border-width-default rider-style-border-amber-500-40">
                    {devOtp}
                  </code>
                </div>
              )}

              {/* ── STEP 1: Phone & Name Input ── */}
              {step === "phone" ? (
                <form onSubmit={handleSendOtp} className="rider-children-space-block-4">
                  <div>
                    <label className="rider-display-block rider-font-size- rider-font-weight-bold rider-text-color-purple-200 rider-text-transform-uppercase rider-letter-spacing-wider rider-margin-bottom-2">
                      Mobile Number <span className="rider-text-color-amber-400">*</span>
                    </label>
                    <div className="rider-position-relative rider-display-flex rider-align-items-center">
                      <span className="rider-position-absolute rider-inset-left-3-5 rider-font-size--2d736d rider-font-weight-bold rider-text-color-purple-300 rider-display-flex rider-align-items-center rider-gap-1-5 rider-border-right-width-default rider-style-border-purple-700-60 rider-padding-right-2-5 rider-padding-block-1">
                        <span>🇮🇳</span> +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
                        placeholder="98765 43210"
                        className="rider-width-full rider-padding-left-24 rider-padding-right-4 rider-padding-block-3-5 rider-background-purple-950-50 rider-border-width-default rider-style-border-purple-700-50 rider-border-radius--2d786c rider-text-color-white rider-style-placeholder-purple-400-40 rider-focus-outline-none rider-focus-style-border-amber-400 rider-focus-ring-2 rider-focus-ring-amber-400-20 rider-font-size--617365 rider-font-weight-semibold rider-letter-spacing-wide rider-transition-all"
                        required
                        autoFocus
                      />
                    </div>
                    <p className="rider-font-size--70785d rider-text-color-purple-300-60 rider-margin-top-1">
                      We will send a 6-digit verification code via SMS
                    </p>
                  </div>

                  {authMode === "register" && (
                    <div>
                      <label className="rider-display-block rider-font-size- rider-font-weight-bold rider-text-color-purple-200 rider-text-transform-uppercase rider-letter-spacing-wider rider-margin-bottom-2">
                        Full Name <span className="rider-text-color-purple-400 rider-font-weight-normal rider-text-transform-lowercase">(optional for signup)</span>
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rahul Sharma"
                        className="rider-width-full rider-padding-inline-4 rider-padding-block-3 rider-background-purple-950-50 rider-border-width-default rider-style-border-purple-700-50 rider-border-radius--2d786c rider-text-color-white rider-style-placeholder-purple-400-40 rider-focus-outline-none rider-focus-style-border-amber-400 rider-focus-ring-2 rider-focus-ring-amber-400-20 rider-font-size--2d736d rider-transition-all"
                      />
                    </div>
                  )}

                  {authMode === "register" && (
                    <div className="rider-padding-top-1">
                      <label className="rider-display-flex rider-align-items-start rider-gap-2-5 rider-cursor-pointer rider-font-size- rider-text-color-purple-300-90 rider-line-height-tight">
                        <input
                          type="checkbox"
                          checked={termsAccepted}
                          onChange={(e) => setTermsAccepted(e.target.checked)}
                          className="rider-margin-top-0-5 rider-border-radius--646564 rider-style-border-purple-600 rider-text-color-amber-500 rider-focus-ring-amber-400 rider-background-purple-950"
                        />
                        <span>
                          I agree to MohallaShop&apos;s{" "}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setShowTermsModal(true);
                            }}
                            className="rider-text-color-amber-400 rider-hover-style-underline rider-font-weight-semibold"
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
                    className="rider-width-full rider-margin-top-2 rider-padding-block-3-5 rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-hover-gradient-from-amber-300 rider-hover-gradient-to-amber-400 rider-text-color-slate-950 rider-font-weight-bold rider-border-radius--2d786c rider-box-shadow--2d6c67 rider-box-shadow--2f3235 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-2 rider-font-size--2d736d rider-disabled-opacity-50 rider-disabled-cursor-not-allowed rider-transition-all rider-style-transform rider-active-transform-scale-0-99"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
                        <span>Sending OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Get OTP to Continue</span>
                        <ArrowRight className="rider-width-4 rider-height-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* ── STEP 2: OTP Verification ── */
                <form onSubmit={handleVerifyOtp} className="rider-children-space-block-4">
                  <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-padding-bottom-1 rider-background-purple-950-40 rider-padding-3 rider-border-radius--2d786c rider-border-width-default rider-style-border-purple-800-40">
                    <div>
                      <span className="rider-font-size--70785d rider-text-color-purple-300">Verification code sent to:</span>
                      <p className="rider-font-size--2d736d rider-font-weight-bold rider-text-color-white rider-letter-spacing-wider">+91 {phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep("phone")}
                      className="rider-font-size- rider-text-color-amber-400 rider-hover-style-underline rider-font-weight-semibold rider-padding-inline-2 rider-padding-block-1 rider-border-radius--646564 rider-background-purple-900-40"
                    >
                      Change Number
                    </button>
                  </div>

                  <div>
                    <label className="rider-display-block rider-font-size- rider-font-weight-bold rider-text-color-purple-200 rider-text-transform-uppercase rider-letter-spacing-wider rider-margin-bottom-2">
                      Enter 6-Digit OTP
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="· · · · · ·"
                      className="rider-width-full rider-padding-inline-4 rider-padding-block-3-5 rider-text-align- rider-letter-spacing-0-4em rider-font-family- rider-font-size--32786c rider-font-weight-black rider-background-purple-950-60 rider-border-width-default rider-style-border-purple-700-60 rider-border-radius--2d786c rider-text-color-white rider-style-placeholder-purple-400-30 rider-focus-outline-none rider-focus-style-border-amber-400 rider-focus-ring-2 rider-focus-ring-amber-400-20 rider-transition-all"
                      autoFocus
                      required
                    />
                  </div>

                  <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size- rider-text-color-purple-300 rider-padding-top-1">
                    {countdown > 0 ? (
                      <span>
                        Resend OTP in <strong className="rider-text-color-amber-400">{countdown}s</strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp()}
                        disabled={loading}
                        className="rider-text-color-amber-400 rider-hover-style-underline rider-font-weight-semibold"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otp.length < 4}
                    className="rider-width-full rider-margin-top-2 rider-padding-block-3-5 rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-hover-gradient-from-amber-300 rider-hover-gradient-to-amber-400 rider-text-color-slate-950 rider-font-weight-bold rider-border-radius--2d786c rider-box-shadow--2d6c67 rider-box-shadow--2f3235 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-2 rider-font-size--2d736d rider-disabled-opacity-50 rider-disabled-cursor-not-allowed rider-transition-all rider-style-transform rider-active-transform-scale-0-99"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
                        <span>Verifying Security Token...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify & Enter Dashboard</span>
                        <CheckCircle2 className="rider-width-4 rider-height-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Bottom Guarantee */}
              <div className="rider-margin-top-5 rider-padding-top-4 rider-border-top-width-default rider-style-border-purple-800-40 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-2 rider-font-size--70785d rider-text-color-purple-300-80">
                <Lock className="rider-width-3-5 rider-height-3-5 rider-text-color-emerald-400" />
                <span>Web-based secure onboarding. No third-party app download required.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          3. BENEFITS SECTION (BLINKIT-INSPIRED GRID)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="benefits" className="rider-padding-block-16 rider-small-screen-padding-block-20 rider-padding-inline-4 rider-small-screen-padding-inline-6 rider-background-slate-900-50 rider-border-top-width-default rider-style-border-purple-900-30">
        <div className="rider-maximum-width-7xl rider-margin-inline-auto rider-children-space-block-12">
          {/* Section Heading */}
          <div className="rider-text-align- rider-maximum-width-2xl rider-margin-inline-auto rider-children-space-block-3">
            <span className="rider-font-size- rider-font-weight-bold rider-text-color-amber-400 rider-text-transform-uppercase rider-letter-spacing-widest rider-background-amber-400-10 rider-border-width-default rider-style-border-amber-400-20 rider-padding-inline-3 rider-padding-block-1 rider-border-radius--756c6c">
              Partner Advantages
            </span>
            <h2 className="rider-font-size--32786c rider-small-screen-font-size--33786c rider-medium-screen-font-size--34786c rider-font-weight-black rider-text-color-white">
              Why Deliver with <span className="rider-text-color-amber-400">MohallaShop</span>?
            </h2>
            <p className="rider-font-size--2d736d rider-small-screen-font-size--617365 rider-text-color-purple-200-80">
              Designed for local delivery champions in Morena. Maximum earnings, flexible timings, and genuine partner respect.
            </p>
          </div>

          {/* 6 Benefit Cards */}
          <div className="rider-display-grid rider-grid-columns-1 rider-medium-screen-grid-columns-2 rider-large-screen-grid-columns-3 rider-gap-6">
            {/* 1. Transparent Earnings */}
            <div className="rider-background-gradient-to-br rider-gradient-from-purple-950-70 rider-gradient-to-slate-900-90 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-small-screen-padding-7 rider-box-shadow--2d786c rider-hover-style-border-amber-400-50 rider-transition-all rider-hover-negative-transform-translate-y-1 rider-interaction-group">
              <div className="rider-width-12 rider-height-12 rider-border-radius--32786c rider-background-amber-400-10 rider-border-width-default rider-style-border-amber-400-30 rider-text-color-amber-400 rider-display-flex rider-align-items-center rider-justify-content-center rider-margin-bottom-5 rider-group-hover-transform-scale-110 rider-transition-transform">
                <Wallet className="rider-width-6 rider-height-6" />
              </div>
              <h3 className="rider-font-size--2d6c67 rider-font-weight-black rider-text-color-white rider-margin-bottom-2">Transparent Per-Order Pay</h3>
              <p className="rider-font-size- rider-small-screen-font-size--2d736d rider-text-color-purple-200-80 rider-line-height-relaxed">
                Earn ₹25 to ₹45 per completed delivery based on distance and order volume. Zero hidden deductions or surprise cuts.
              </p>
              <div className="rider-margin-top-4 rider-padding-top-3 rider-border-top-width-default rider-style-border-purple-900-40 rider-font-size- rider-font-weight-bold rider-text-color-amber-400">
                100% of customer tips are yours
              </div>
            </div>

            {/* 2. Daily UPI Payouts */}
            <div className="rider-background-gradient-to-br rider-gradient-from-purple-950-70 rider-gradient-to-slate-900-90 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-small-screen-padding-7 rider-box-shadow--2d786c rider-hover-style-border-emerald-400-50 rider-transition-all rider-hover-negative-transform-translate-y-1 rider-interaction-group">
              <div className="rider-width-12 rider-height-12 rider-border-radius--32786c rider-background-emerald-400-10 rider-border-width-default rider-style-border-emerald-400-30 rider-text-color-emerald-400 rider-display-flex rider-align-items-center rider-justify-content-center rider-margin-bottom-5 rider-group-hover-transform-scale-110 rider-transition-transform">
                <Zap className="rider-width-6 rider-height-6" />
              </div>
              <h3 className="rider-font-size--2d6c67 rider-font-weight-black rider-text-color-white rider-margin-bottom-2">Daily Direct UPI Payouts</h3>
              <p className="rider-font-size- rider-small-screen-font-size--2d736d rider-text-color-purple-200-80 rider-line-height-relaxed">
                No waiting for weekly or monthly cycles. Your verified earnings are settled every evening directly into your PhonePe, Google Pay, Paytm, or bank account.
              </p>
              <div className="rider-margin-top-4 rider-padding-top-3 rider-border-top-width-default rider-style-border-purple-900-40 rider-font-size- rider-font-weight-bold rider-text-color-emerald-400">
                Zero processing fees
              </div>
            </div>

            {/* 3. Flexible Working Hours */}
            <div className="rider-background-gradient-to-br rider-gradient-from-purple-950-70 rider-gradient-to-slate-900-90 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-small-screen-padding-7 rider-box-shadow--2d786c rider-hover-style-border-sky-400-50 rider-transition-all rider-hover-negative-transform-translate-y-1 rider-interaction-group">
              <div className="rider-width-12 rider-height-12 rider-border-radius--32786c rider-background-sky-400-10 rider-border-width-default rider-style-border-sky-400-30 rider-text-color-sky-400 rider-display-flex rider-align-items-center rider-justify-content-center rider-margin-bottom-5 rider-group-hover-transform-scale-110 rider-transition-transform">
                <Clock className="rider-width-6 rider-height-6" />
              </div>
              <h3 className="rider-font-size--2d6c67 rider-font-weight-black rider-text-color-white rider-margin-bottom-2">100% Flexible Hours</h3>
              <p className="rider-font-size- rider-small-screen-font-size--2d736d rider-text-color-purple-200-80 rider-line-height-relaxed">
                Be your own boss. Log in whenever you want—morning grocery rushes, evening dinner times, or weekends. Simply toggle Online when ready.
              </p>
              <div className="rider-margin-top-4 rider-padding-top-3 rider-border-top-width-default rider-style-border-purple-900-40 rider-font-size- rider-font-weight-bold rider-text-color-sky-400">
                No compulsory shift hours
              </div>
            </div>

            {/* 4. Hyperlocal Neighborhood Deliveries */}
            <div className="rider-background-gradient-to-br rider-gradient-from-purple-950-70 rider-gradient-to-slate-900-90 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-small-screen-padding-7 rider-box-shadow--2d786c rider-hover-style-border-purple-400-50 rider-transition-all rider-hover-negative-transform-translate-y-1 rider-interaction-group">
              <div className="rider-width-12 rider-height-12 rider-border-radius--32786c rider-background-purple-400-10 rider-border-width-default rider-style-border-purple-400-30 rider-text-color-purple-300 rider-display-flex rider-align-items-center rider-justify-content-center rider-margin-bottom-5 rider-group-hover-transform-scale-110 rider-transition-transform">
                <Navigation className="rider-width-6 rider-height-6" />
              </div>
              <h3 className="rider-font-size--2d6c67 rider-font-weight-black rider-text-color-white rider-margin-bottom-2">Hyperlocal 3–5 km Routes</h3>
              <p className="rider-font-size- rider-small-screen-font-size--2d736d rider-text-color-purple-200-80 rider-line-height-relaxed">
                Deliver within familiar Morena localities like Station Road, Jiwaji Ganj, and MS Road. Short routes mean less fuel consumption and more trips.
              </p>
              <div className="rider-margin-top-4 rider-padding-top-3 rider-border-top-width-default rider-style-border-purple-900-40 rider-font-size- rider-font-weight-bold rider-text-color-purple-300">
                Low fuel expenditure
              </div>
            </div>

            {/* 5. Instant Sound & Order Alerts */}
            <div className="rider-background-gradient-to-br rider-gradient-from-purple-950-70 rider-gradient-to-slate-900-90 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-small-screen-padding-7 rider-box-shadow--2d786c rider-hover-style-border-amber-400-50 rider-transition-all rider-hover-negative-transform-translate-y-1 rider-interaction-group">
              <div className="rider-width-12 rider-height-12 rider-border-radius--32786c rider-background-amber-400-10 rider-border-width-default rider-style-border-amber-400-30 rider-text-color-amber-400 rider-display-flex rider-align-items-center rider-justify-content-center rider-margin-bottom-5 rider-group-hover-transform-scale-110 rider-transition-transform">
                <Sparkles className="rider-width-6 rider-height-6" />
              </div>
              <h3 className="rider-font-size--2d6c67 rider-font-weight-black rider-text-color-white rider-margin-bottom-2">Real-Time Dispatch & Alerts</h3>
              <p className="rider-font-size- rider-small-screen-font-size--2d736d rider-text-color-purple-200-80 rider-line-height-relaxed">
                Enjoy automated dispatch notifications with sound alerts. View pickup location, delivery address, and distance before accepting any order.
              </p>
              <div className="rider-margin-top-4 rider-padding-top-3 rider-border-top-width-default rider-style-border-purple-900-40 rider-font-size- rider-font-weight-bold rider-text-color-amber-400">
                Clean mobile browser app
              </div>
            </div>

            {/* 6. Local Partner Support */}
            <div className="rider-background-gradient-to-br rider-gradient-from-purple-950-70 rider-gradient-to-slate-900-90 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-small-screen-padding-7 rider-box-shadow--2d786c rider-hover-style-border-emerald-400-50 rider-transition-all rider-hover-negative-transform-translate-y-1 rider-interaction-group">
              <div className="rider-width-12 rider-height-12 rider-border-radius--32786c rider-background-emerald-400-10 rider-border-width-default rider-style-border-emerald-400-30 rider-text-color-emerald-400 rider-display-flex rider-align-items-center rider-justify-content-center rider-margin-bottom-5 rider-group-hover-transform-scale-110 rider-transition-transform">
                <Headphones className="rider-width-6 rider-height-6" />
              </div>
              <h3 className="rider-font-size--2d6c67 rider-font-weight-black rider-text-color-white rider-margin-bottom-2">Dedicated Local Support</h3>
              <p className="rider-font-size- rider-small-screen-font-size--2d736d rider-text-color-purple-200-80 rider-line-height-relaxed">
                Direct phone support and on-ground team in Morena to assist you with order pickups, customer address guidance, and payout queries.
              </p>
              <div className="rider-margin-top-4 rider-padding-top-3 rider-border-top-width-default rider-style-border-purple-900-40 rider-font-size- rider-font-weight-bold rider-text-color-emerald-400">
                Helpline: +91 91799 44321
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          4. HOW TO JOIN SECTION (4-STEP ROADMAP)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="how-to-join" className="rider-padding-block-16 rider-small-screen-padding-block-20 rider-padding-inline-4 rider-small-screen-padding-inline-6 rider-position-relative">
        <div className="rider-maximum-width-7xl rider-margin-inline-auto rider-children-space-block-12">
          {/* Section Heading */}
          <div className="rider-text-align- rider-maximum-width-2xl rider-margin-inline-auto rider-children-space-block-3">
            <span className="rider-font-size- rider-font-weight-bold rider-text-color-amber-400 rider-text-transform-uppercase rider-letter-spacing-widest rider-background-amber-400-10 rider-border-width-default rider-style-border-amber-400-20 rider-padding-inline-3 rider-padding-block-1 rider-border-radius--756c6c">
              Simple 4-Step Process
            </span>
            <h2 className="rider-font-size--32786c rider-small-screen-font-size--33786c rider-medium-screen-font-size--34786c rider-font-weight-black rider-text-color-white">
              How to Become a <span className="rider-text-color-amber-400">MohallaRider</span>
            </h2>
            <p className="rider-font-size--2d736d rider-small-screen-font-size--617365 rider-text-color-purple-200-80">
              Zero registration fee. Complete your application online in just 5 minutes.
            </p>
          </div>

          {/* 4 Steps Grid */}
          <div className="rider-display-grid rider-grid-columns-1 rider-medium-screen-grid-columns-2 rider-large-screen-grid-columns-4 rider-gap-6 rider-position-relative">
            {/* Step 1 */}
            <div className="rider-background-purple-950-40 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-position-relative">
              <span className="rider-font-size--33786c rider-font-weight-black rider-text-color-amber-400-30 rider-position-absolute rider-inset-top-4 rider-inset-right-5 rider-font-family-">01</span>
              <div className="rider-width-10 rider-height-10 rider-border-radius--2d786c rider-background-amber-400 rider-text-color-slate-950 rider-display-flex rider-align-items-center rider-justify-content-center rider-font-weight-black rider-margin-bottom-4">
                <Phone className="rider-width-5 rider-height-5" />
              </div>
              <h3 className="rider-font-size--617365 rider-font-weight-bold rider-text-color-white rider-margin-bottom-2">Verify Mobile Number</h3>
              <p className="rider-font-size- rider-text-color-purple-200-80 rider-line-height-relaxed">
                Enter your 10-digit phone number in the hero form and verify with a quick 6-digit SMS OTP.
              </p>
            </div>

            {/* Step 2 */}
            <div className="rider-background-purple-950-40 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-position-relative">
              <span className="rider-font-size--33786c rider-font-weight-black rider-text-color-amber-400-30 rider-position-absolute rider-inset-top-4 rider-inset-right-5 rider-font-family-">02</span>
              <div className="rider-width-10 rider-height-10 rider-border-radius--2d786c rider-background-purple-500 rider-text-color-white rider-display-flex rider-align-items-center rider-justify-content-center rider-font-weight-black rider-margin-bottom-4">
                <Bike className="rider-width-5 rider-height-5" />
              </div>
              <h3 className="rider-font-size--617365 rider-font-weight-bold rider-text-color-white rider-margin-bottom-2">Complete Profile</h3>
              <p className="rider-font-size- rider-text-color-purple-200-80 rider-line-height-relaxed">
                Provide your basic details, home locality in Morena, and select your vehicle (Bike, Scooter, Bicycle, or EV).
              </p>
            </div>

            {/* Step 3 */}
            <div className="rider-background-purple-950-40 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-position-relative">
              <span className="rider-font-size--33786c rider-font-weight-black rider-text-color-amber-400-30 rider-position-absolute rider-inset-top-4 rider-inset-right-5 rider-font-family-">03</span>
              <div className="rider-width-10 rider-height-10 rider-border-radius--2d786c rider-background-sky-500 rider-text-color-white rider-display-flex rider-align-items-center rider-justify-content-center rider-font-weight-black rider-margin-bottom-4">
                <FileText className="rider-width-5 rider-height-5" />
              </div>
              <h3 className="rider-font-size--617365 rider-font-weight-bold rider-text-color-white rider-margin-bottom-2">Upload KYC Documents</h3>
              <p className="rider-font-size- rider-text-color-purple-200-80 rider-line-height-relaxed">
                Upload photos of your Driving License, Vehicle RC, Aadhaar/PAN, and enter your UPI ID for daily payouts.
              </p>
            </div>

            {/* Step 4 */}
            <div className="rider-background-purple-950-40 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-position-relative">
              <span className="rider-font-size--33786c rider-font-weight-black rider-text-color-amber-400-30 rider-position-absolute rider-inset-top-4 rider-inset-right-5 rider-font-family-">04</span>
              <div className="rider-width-10 rider-height-10 rider-border-radius--2d786c rider-background-emerald-500 rider-text-color-slate-950 rider-display-flex rider-align-items-center rider-justify-content-center rider-font-weight-black rider-margin-bottom-4">
                <Check className="rider-width-5 rider-height-5" />
              </div>
              <h3 className="rider-font-size--617365 rider-font-weight-bold rider-text-color-white rider-margin-bottom-2">Get Approved & Deliver</h3>
              <p className="rider-font-size- rider-text-color-purple-200-80 rider-line-height-relaxed">
                Our Morena operations team reviews documents in 24–48 hours. Toggle online and start receiving orders.
              </p>
            </div>
          </div>

          {/* Quick CTA */}
          <div className="rider-text-align- rider-padding-top-4">
            <button
              type="button"
              onClick={scrollToHeroForm}
              className="rider-display-inline-flex rider-align-items-center rider-gap-2 rider-padding-inline-6 rider-padding-block-3-5 rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-hover-gradient-from-amber-300 rider-hover-gradient-to-amber-400 rider-text-color-slate-950 rider-font-weight-bold rider-border-radius--32786c rider-box-shadow--2d6c67 rider-box-shadow--2f3230 rider-font-size--2d736d rider-transition-all rider-style-transform rider-active-transform-scale-98"
            >
              <span>Start Your Partner Application</span>
              <ArrowRight className="rider-width-4 rider-height-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          5. RIDER TESTIMONIALS SECTION
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="testimonials" className="rider-padding-block-16 rider-small-screen-padding-block-20 rider-padding-inline-4 rider-small-screen-padding-inline-6 rider-background-slate-900-50 rider-border-top-width-default rider-style-border-purple-900-30">
        <div className="rider-maximum-width-7xl rider-margin-inline-auto rider-children-space-block-12">
          {/* Section Heading */}
          <div className="rider-text-align- rider-maximum-width-2xl rider-margin-inline-auto rider-children-space-block-3">
            <span className="rider-font-size- rider-font-weight-bold rider-text-color-amber-400 rider-text-transform-uppercase rider-letter-spacing-widest rider-background-amber-400-10 rider-border-width-default rider-style-border-amber-400-20 rider-padding-inline-3 rider-padding-block-1 rider-border-radius--756c6c">
              Real Partner Experiences
            </span>
            <h2 className="rider-font-size--32786c rider-small-screen-font-size--33786c rider-medium-screen-font-size--34786c rider-font-weight-black rider-text-color-white">
              Hear from Morena&apos;s <span className="rider-text-color-amber-400">MohallaRiders</span>
            </h2>
            <p className="rider-font-size--2d736d rider-small-screen-font-size--617365 rider-text-color-purple-200-80">
              Genuine stories from delivery partners working in Morena neighborhoods.
            </p>
          </div>

          {/* Testimonial Cards */}
          <div className="rider-display-grid rider-grid-columns-1 rider-medium-screen-grid-columns-3 rider-gap-6">
            {/* Testimonial 1 */}
            <div className="rider-background-gradient-to-b rider-gradient-from-purple-950-60 rider-gradient-to-slate-950-80 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-small-screen-padding-7 rider-box-shadow--2d6c67 rider-display-flex rider-flex-direction-column rider-justify-content-between">
              <div className="rider-children-space-block-4">
                <div className="rider-display-flex rider-align-items-center rider-gap-1 rider-text-color-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="rider-width-4 rider-height-4 rider-style-fill-amber-400 rider-text-color-amber-400" />
                  ))}
                </div>
                <p className="rider-font-size- rider-small-screen-font-size--2d736d rider-text-color-purple-200-90 rider-font-style-italic rider-line-height-relaxed">
                  &ldquo;MohallaShop ne mujhe apni college ki padhai ke sath earn karne ka best option diya hai. Subah classes aur sham ko 3–4 ghante delivery. Sabse achhi baat hai ki daily UPI payout directly account mein aa jata hai.&rdquo;
                </p>
              </div>
              <div className="rider-padding-top-6 rider-margin-top-6 rider-border-top-width-default rider-style-border-purple-900-40 rider-display-flex rider-align-items-center rider-gap-3">
                <div className="rider-width-10 rider-height-10 rider-border-radius--756c6c rider-background-gradient-to-tr rider-gradient-from-amber-400 rider-gradient-to-amber-600 rider-text-color-slate-950 rider-font-weight-bold rider-display-flex rider-align-items-center rider-justify-content-center rider-font-size--2d736d">
                  VS
                </div>
                <div>
                  <h4 className="rider-font-size--2d736d rider-font-weight-bold rider-text-color-white">Vikram Sharma</h4>
                  <p className="rider-font-size--70785d rider-text-color-purple-300-70">Station Road, Morena · Hero Splendor</p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="rider-background-gradient-to-b rider-gradient-from-purple-950-60 rider-gradient-to-slate-950-80 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-small-screen-padding-7 rider-box-shadow--2d6c67 rider-display-flex rider-flex-direction-column rider-justify-content-between">
              <div className="rider-children-space-block-4">
                <div className="rider-display-flex rider-align-items-center rider-gap-1 rider-text-color-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="rider-width-4 rider-height-4 rider-style-fill-amber-400 rider-text-color-amber-400" />
                  ))}
                </div>
                <p className="rider-font-size- rider-small-screen-font-size--2d736d rider-text-color-purple-200-90 rider-font-style-italic rider-line-height-relaxed">
                  &ldquo;Yahan delivery radius 3 se 4 km ke andar hi rehta hai. Jiwaji Ganj aur MS Road ke orders jaldi deliver ho jaate hain aur petrol bhi kam lagta hai. Payout transparent hai—per delivery exact hisaab rehta hai.&rdquo;
                </p>
              </div>
              <div className="rider-padding-top-6 rider-margin-top-6 rider-border-top-width-default rider-style-border-purple-900-40 rider-display-flex rider-align-items-center rider-gap-3">
                <div className="rider-width-10 rider-height-10 rider-border-radius--756c6c rider-background-gradient-to-tr rider-gradient-from-purple-400 rider-gradient-to-purple-600 rider-text-color-white rider-font-weight-bold rider-display-flex rider-align-items-center rider-justify-content-center rider-font-size--2d736d">
                  RK
                </div>
                <div>
                  <h4 className="rider-font-size--2d736d rider-font-weight-bold rider-text-color-white">Rohit Kushwah</h4>
                  <p className="rider-font-size--70785d rider-text-color-purple-300-70">Jiwaji Ganj, Morena · Honda Activa</p>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="rider-background-gradient-to-b rider-gradient-from-purple-950-60 rider-gradient-to-slate-950-80 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius- rider-padding-6 rider-small-screen-padding-7 rider-box-shadow--2d6c67 rider-display-flex rider-flex-direction-column rider-justify-content-between">
              <div className="rider-children-space-block-4">
                <div className="rider-display-flex rider-align-items-center rider-gap-1 rider-text-color-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="rider-width-4 rider-height-4 rider-style-fill-amber-400 rider-text-color-amber-400" />
                  ))}
                </div>
                <p className="rider-font-size- rider-small-screen-font-size--2d736d rider-text-color-purple-200-90 rider-font-style-italic rider-line-height-relaxed">
                  &ldquo;Main electric scooter chalata hoon, toh meri running cost lagbhag zero hai. MohallaShop team Morena mein hi baithti hai, isliye agar kabhi koi issue aaye toh phone par turant madad mil jaati hai.&rdquo;
                </p>
              </div>
              <div className="rider-padding-top-6 rider-margin-top-6 rider-border-top-width-default rider-style-border-purple-900-40 rider-display-flex rider-align-items-center rider-gap-3">
                <div className="rider-width-10 rider-height-10 rider-border-radius--756c6c rider-background-gradient-to-tr rider-gradient-from-emerald-400 rider-gradient-to-emerald-600 rider-text-color-slate-950 rider-font-weight-bold rider-display-flex rider-align-items-center rider-justify-content-center rider-font-size--2d736d">
                  DS
                </div>
                <div>
                  <h4 className="rider-font-size--2d736d rider-font-weight-bold rider-text-color-white">Deepak Singh</h4>
                  <p className="rider-font-size--70785d rider-text-color-purple-300-70">Ambah Road, Morena · Electric Scooter</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          6. FREQUENTLY ASKED QUESTIONS (ACCORDION)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="faqs" className="rider-padding-block-16 rider-small-screen-padding-block-20 rider-padding-inline-4 rider-small-screen-padding-inline-6 rider-position-relative">
        <div className="rider-maximum-width-4xl rider-margin-inline-auto rider-children-space-block-12">
          {/* Section Heading */}
          <div className="rider-text-align- rider-maximum-width-2xl rider-margin-inline-auto rider-children-space-block-3">
            <span className="rider-font-size- rider-font-weight-bold rider-text-color-amber-400 rider-text-transform-uppercase rider-letter-spacing-widest rider-background-amber-400-10 rider-border-width-default rider-style-border-amber-400-20 rider-padding-inline-3 rider-padding-block-1 rider-border-radius--756c6c">
              Got Questions?
            </span>
            <h2 className="rider-font-size--32786c rider-small-screen-font-size--33786c rider-medium-screen-font-size--34786c rider-font-weight-black rider-text-color-white">
              Frequently Asked <span className="rider-text-color-amber-400">Questions</span>
            </h2>
            <p className="rider-font-size--2d736d rider-small-screen-font-size--617365 rider-text-color-purple-200-80">
              Everything you need to know about joining and delivering with MohallaShop Rider.
            </p>
          </div>

          {/* Accordion List */}
          <div className="rider-children-space-block-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rider-background-purple-950-40 rider-border-width-default rider-style-border-purple-800-40 rider-border-radius--32786c rider-overflow-hidden rider-transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="rider-width-full rider-padding-inline-5 rider-small-screen-padding-inline-6 rider-padding-block-4 rider-small-screen-padding-block-5 rider-display-flex rider-align-items-center rider-justify-content-between rider-gap-4 rider-text-align--656674 rider-font-weight-bold rider-font-size--2d736d rider-small-screen-font-size--617365 rider-text-color-white rider-hover-text-color-amber-300 rider-transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className="rider-flex-shrink- rider-width-8 rider-height-8 rider-border-radius--2d786c rider-background-purple-900-50 rider-display-flex rider-align-items-center rider-justify-content-center rider-text-color-purple-300">
                      {isOpen ? <ChevronUp className="rider-width-4 rider-height-4" /> : <ChevronDown className="rider-width-4 rider-height-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="rider-padding-inline-5 rider-small-screen-padding-inline-6 rider-padding-bottom-5 rider-padding-top-1 rider-font-size- rider-small-screen-font-size--2d736d rider-text-color-purple-200-80 rider-line-height-relaxed rider-border-top-width-default rider-style-border-purple-900-30">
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
      <footer className="rider-background-slate-950 rider-border-top-width-default rider-style-border-purple-900-40 rider-padding-top-12 rider-padding-bottom-24 rider-small-screen-padding-bottom-12 rider-padding-inline-4 rider-small-screen-padding-inline-6 rider-font-size- rider-text-color-purple-300-70">
        <div className="rider-maximum-width-7xl rider-margin-inline-auto rider-display-grid rider-grid-columns-1 rider-medium-screen-grid-columns-4 rider-gap-8 rider-margin-bottom-10">
          {/* Brand info */}
          <div className="rider-children-space-block-3 rider-medium-screen-grid-column-span-2">
            <div className="rider-display-flex rider-align-items-center rider-gap-2-5">
              <div className="rider-width-9 rider-height-9 rider-border-radius--2d786c rider-background-gradient-to-tr rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-text-color-slate-950 rider-display-flex rider-align-items-center rider-justify-content-center rider-font-weight-black">
                <Bike className="rider-width-4 rider-height-4" />
              </div>
              <span className="rider-font-size--2d6c67 rider-font-weight-black rider-text-color-white rider-letter-spacing-tight">
                Mohalla<span className="rider-text-color-amber-400">Rider</span>
              </span>
            </div>
            <p className="rider-font-size- rider-text-color-purple-300-80 rider-maximum-width-sm rider-line-height-relaxed">
              Empowering local youth in Morena with dignified gig delivery opportunities, fair per-order compensation, and instant daily UPI settlements.
            </p>
            <div className="rider-display-flex rider-align-items-center rider-gap-2 rider-padding-top-2 rider-font-size--70785d rider-text-color-purple-300-60">
              <MapPin className="rider-width-3-5 rider-height-3-5 rider-text-color-amber-400" />
              <span>Operations Hub: Station Road / Jiwaji Ganj, Morena, Madhya Pradesh 476001</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="rider-children-space-block-2-5">
            <h4 className="rider-font-size- rider-font-weight-bold rider-text-transform-uppercase rider-letter-spacing-wider rider-text-color-white">Partner Links</h4>
            <ul className="rider-children-space-block-2 rider-font-size-">
              <li>
                <button
                  type="button"
                  onClick={scrollToHeroForm}
                  className="rider-hover-text-color-amber-400 rider-transition-colors"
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
                  className="rider-hover-text-color-amber-400 rider-transition-colors"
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
                  className="rider-hover-text-color-amber-400 rider-transition-colors"
                >
                  Existing Partner Sign In
                </button>
              </li>
              {onBackToStore && (
                <li>
                  <button
                    type="button"
                    onClick={onBackToStore}
                    className="rider-hover-text-color-amber-400 rider-transition-colors rider-display-flex rider-align-items-center rider-gap-1"
                  >
                    <span>Customer Shopping Store</span>
                    <ExternalLink className="rider-width-3 rider-height-3" />
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="rider-children-space-block-2-5">
            <h4 className="rider-font-size- rider-font-weight-bold rider-text-transform-uppercase rider-letter-spacing-wider rider-text-color-white">Support & Legal</h4>
            <ul className="rider-children-space-block-2 rider-font-size-">
              <li>
                <span className="rider-text-color-purple-300-90 rider-font-weight-medium">Partner Hotline:</span>{" "}
                <a href="tel:+919179944321" className="rider-text-color-amber-400 rider-hover-style-underline">
                  +91 91799 44321
                </a>
              </li>
              <li>
                <span className="rider-text-color-purple-300-90 rider-font-weight-medium">Partner Desk:</span>{" "}
                <a href="mailto:support@mohallashop.in" className="rider-text-color-amber-400 rider-hover-style-underline">
                  support@mohallashop.in
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(true)}
                  className="rider-hover-text-color-amber-400 rider-transition-colors"
                >
                  Partner Agreement & Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(true)}
                  className="rider-hover-text-color-amber-400 rider-transition-colors"
                >
                  Privacy Policy & Code of Conduct
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="rider-maximum-width-7xl rider-margin-inline-auto rider-padding-top-6 rider-border-top-width-default rider-style-border-purple-900-30 rider-display-flex rider-flex-direction-column rider-small-screen-flex-direction-row rider-align-items-center rider-justify-content-between rider-gap-3 rider-font-size--70785d">
          <p>© 2026 MohallaShop Hyperlocal Commerce. All rights reserved.</p>
          <div className="rider-display-flex rider-align-items-center rider-gap-4">
            <span>Morena, MP, India</span>
            <span>•</span>
            <span className="rider-text-color-emerald-400 rider-display-flex rider-align-items-center rider-gap-1">
              <span className="rider-width-1-5 rider-height-1-5 rider-border-radius--756c6c rider-background-emerald-400 rider-animation-pulse" /> Fleet Dispatch Active
            </span>
          </div>
        </div>
      </footer>

      {/* ──────────────────────────────────────────────────────────────────────────
          8. STICKY MOBILE CONVERSION BAR (APPEARS ON SMALL SCREENS)
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-large-screen-display-none rider-position-fixed rider-inset-bottom-0 rider-inset-left-0 rider-inset-right-0 rider-stacking-order-40 rider-background-slate-950-95 rider-style-backdrop-blur-xl rider-border-top-width-default rider-style-border-purple-800-40 rider-padding-3 rider-box-shadow-">
        <div className="rider-display-flex rider-align-items-center rider-gap-2 rider-maximum-width-md rider-margin-inline-auto">
          <button
            type="button"
            onClick={() => {
              setShowStatusModal(true);
              setStatusStep("phone");
            }}
            className="rider-flex-1 rider-padding-block-3 rider-padding-inline-3 rider-border-radius--2d786c rider-background-purple-950-80 rider-border-width-default rider-style-border-purple-700-60 rider-text-color-purple-200 rider-font-size- rider-font-weight-bold rider-hover-background-purple-900 rider-text-align-"
          >
            Check Status
          </button>
          <button
            type="button"
            onClick={scrollToHeroForm}
            className="rider-flex-2 rider-padding-block-3 rider-padding-inline-4 rider-border-radius--2d786c rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-text-color-slate-950 rider-font-size- rider-font-weight-bold rider-box-shadow--2d6c67 rider-box-shadow--2f3235 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5"
          >
            <span>Apply to Deliver</span>
            <ArrowRight className="rider-width-3-5 rider-height-3-5" />
          </button>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          9. MODAL: APPLICATION STATUS CHECK
      ────────────────────────────────────────────────────────────────────────── */}
      {showStatusModal && (
        <div className="rider-position-fixed rider-inset-0 rider-stacking-order-50 rider-background-slate-950-80 rider-style-backdrop-blur-md rider-display-flex rider-align-items-center rider-justify-content-center rider-padding-4">
          <div className="rider-width-full rider-maximum-width-md rider-background-gradient-to-b rider-gradient-from-purple-950 rider-gradient-to-slate-950 rider-border-width-default rider-style-border-purple-700-60 rider-border-radius- rider-padding-6 rider-box-shadow- rider-position-relative rider-animation-enter rider-animation-fade-in-enter rider-animation-scale-in-95 rider-transition-duration-200">
            <button
              type="button"
              onClick={() => {
                setShowStatusModal(false);
                setStatusRider(null);
              }}
              className="rider-position-absolute rider-inset-top-4 rider-inset-right-4 rider-padding-2 rider-text-color-purple-300 rider-hover-text-color-white rider-border-radius--2d786c rider-hover-background-purple-900-50"
            >
              <X className="rider-width-5 rider-height-5" />
            </button>

            <div className="rider-display-flex rider-align-items-center rider-gap-2-5 rider-margin-bottom-5">
              <div className="rider-width-10 rider-height-10 rider-border-radius--2d786c rider-background-amber-400 rider-text-color-slate-950 rider-display-flex rider-align-items-center rider-justify-content-center rider-font-weight-bold">
                <UserCheck className="rider-width-5 rider-height-5" />
              </div>
              <div>
                <h3 className="rider-font-size--617365 rider-font-weight-bold rider-text-color-white">Check Application Status</h3>
                <p className="rider-font-size- rider-text-color-purple-200-70">Verify your registered mobile number</p>
              </div>
            </div>

            {statusError && (
              <div className="rider-margin-bottom-4 rider-padding-3 rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-30 rider-border-radius--2d786c rider-display-flex rider-align-items-start rider-gap-2 rider-text-color-red-300 rider-font-size-">
                <AlertCircle className="rider-width-4 rider-height-4 rider-text-color-red-400 rider-flex-shrink- rider-margin-top-0-5" />
                <span>{statusError}</span>
              </div>
            )}

            {statusDevOtp && statusStep === "otp" && (
              <div className="rider-margin-bottom-4 rider-padding-2 rider-background-amber-500-10 rider-border-width-default rider-style-border-amber-500-30 rider-border-radius--2d786c rider-display-flex rider-align-items-center rider-justify-content-between rider-text-color-amber-300 rider-font-size-">
                <span>Test OTP:</span>
                <code className="rider-font-family- rider-font-weight-bold rider-text-color-amber-400">{statusDevOtp}</code>
              </div>
            )}

            {statusStep === "phone" && (
              <form onSubmit={handleStatusSendOtp} className="rider-children-space-block-4">
                <div>
                  <label className="rider-display-block rider-font-size- rider-font-weight-bold rider-text-color-purple-200 rider-text-transform-uppercase rider-letter-spacing-wider rider-margin-bottom-2">
                    Registered Mobile Number
                  </label>
                  <div className="rider-position-relative rider-display-flex rider-align-items-center">
                    <span className="rider-position-absolute rider-inset-left-3-5 rider-font-size--2d736d rider-font-weight-bold rider-text-color-purple-300 rider-display-flex rider-align-items-center rider-gap-1-5 rider-border-right-width-default rider-style-border-purple-700-60 rider-padding-right-2-5 rider-padding-block-1">
                      <span>🇮🇳</span> +91
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={statusPhone}
                      onChange={(e) => setStatusPhone(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="98765 43210"
                      className="rider-width-full rider-padding-left-24 rider-padding-right-4 rider-padding-block-3 rider-background-purple-950-60 rider-border-width-default rider-style-border-purple-700-50 rider-border-radius--2d786c rider-text-color-white rider-style-placeholder-purple-400-40 rider-font-size--617365 rider-font-weight-semibold rider-focus-outline-none rider-focus-style-border-amber-400"
                      autoFocus
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={statusLoading || statusPhone.length !== 10}
                  className="rider-width-full rider-padding-block-3 rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-text-color-slate-950 rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-box-shadow--2d6d64 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-disabled-opacity-50"
                >
                  {statusLoading ? (
                    <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
                  ) : (
                    <>
                      <span>Send Verification Code</span>
                      <ArrowRight className="rider-width-3-5 rider-height-3-5" />
                    </>
                  )}
                </button>
              </form>
            )}

            {statusStep === "otp" && (
              <form onSubmit={handleStatusVerifyOtp} className="rider-children-space-block-4">
                <div>
                  <label className="rider-display-block rider-font-size- rider-font-weight-bold rider-text-color-purple-200 rider-text-transform-uppercase rider-letter-spacing-wider rider-margin-bottom-2">
                    Enter OTP sent to +91 {statusPhone}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={statusOtp}
                    onChange={(e) => setStatusOtp(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="· · · · · ·"
                    className="rider-width-full rider-padding-inline-4 rider-padding-block-3 rider-text-align- rider-letter-spacing-0-4em rider-font-family- rider-text-color-xl rider-font-weight-bold rider-background-purple-950-60 rider-border-width-default rider-style-border-purple-700-50 rider-border-radius--2d786c rider-text-color-white rider-focus-outline-none rider-focus-style-border-amber-400"
                    autoFocus
                  />
                </div>

                <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size- rider-text-color-purple-300">
                  {statusCountdown > 0 ? (
                    <span>Resend in {statusCountdown}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStatusSendOtp()}
                      className="rider-text-color-amber-400 rider-hover-style-underline"
                    >
                      Resend Code
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStatusStep("phone")}
                    className="rider-text-color-purple-300 rider-hover-style-underline"
                  >
                    Change Number
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={statusLoading || statusOtp.length < 4}
                  className="rider-width-full rider-padding-block-3 rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-text-color-slate-950 rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-box-shadow--2d6d64 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-disabled-opacity-50"
                >
                  {statusLoading ? (
                    <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
                  ) : (
                    <>
                      <span>Check Application Verdict</span>
                      <CheckCircle2 className="rider-width-3-5 rider-height-3-5" />
                    </>
                  )}
                </button>
              </form>
            )}

            {statusStep === "result" && statusRider && (
              <div className="rider-children-space-block-4">
                {(() => {
                  const route = getRiderPortalRoute(statusRider);
                  if (route === "dashboard") {
                    return (
                      <div className="rider-padding-4 rider-background-emerald-500-10 rider-border-width-default rider-style-border-emerald-500-30 rider-border-radius--32786c rider-children-space-block-2">
                        <div className="rider-display-flex rider-align-items-center rider-gap-2 rider-text-color-emerald-400 rider-font-weight-bold rider-font-size--2d736d">
                          <CheckCircle2 className="rider-width-5 rider-height-5" />
                          <span>Application Approved & Active</span>
                        </div>
                        <p className="rider-font-size- rider-text-color-purple-200-80">
                          Welcome, {statusRider.name}! Your account is fully active and ready to accept deliveries in Morena.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="rider-width-full rider-margin-top-3 rider-padding-block-2-5 rider-background-emerald-500 rider-text-color-slate-950 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
                        >
                          Go to Rider Dashboard
                        </button>
                      </div>
                    );
                  }
                  if (route === "under_review") {
                    return (
                      <div className="rider-padding-4 rider-background-amber-500-10 rider-border-width-default rider-style-border-amber-500-30 rider-border-radius--32786c rider-children-space-block-2">
                        <div className="rider-display-flex rider-align-items-center rider-gap-2 rider-text-color-amber-400 rider-font-weight-bold rider-font-size--2d736d">
                          <Clock className="rider-width-5 rider-height-5" />
                          <span>Application Under Review</span>
                        </div>
                        <p className="rider-font-size- rider-text-color-purple-200-80">
                          Your KYC documents have been submitted and are being reviewed by the Morena operations desk. Verification takes 24–48 hours.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="rider-width-full rider-margin-top-3 rider-padding-block-2-5 rider-background-amber-400 rider-text-color-slate-950 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
                        >
                          View Application Details
                        </button>
                      </div>
                    );
                  }
                  if (route === "rejected") {
                    return (
                      <div className="rider-padding-4 rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-30 rider-border-radius--32786c rider-children-space-block-2">
                        <div className="rider-display-flex rider-align-items-center rider-gap-2 rider-text-color-red-400 rider-font-weight-bold rider-font-size--2d736d">
                          <AlertCircle className="rider-width-5 rider-height-5" />
                          <span>Action Required (Correction Needed)</span>
                        </div>
                        <p className="rider-font-size- rider-text-color-purple-200-80">
                          {statusRider.kyc_rejection_reason || "One or more submitted documents were unclear or expired. Please re-upload them."}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="rider-width-full rider-margin-top-3 rider-padding-block-2-5 rider-background-red-500 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
                        >
                          Correct Documents Now
                        </button>
                      </div>
                    );
                  }
                  if (route === "suspended") {
                    return (
                      <div className="rider-padding-4 rider-background-slate-800 rider-border-width-default rider-style-border-red-500-40 rider-border-radius--32786c rider-children-space-block-2">
                        <div className="rider-display-flex rider-align-items-center rider-gap-2 rider-text-color-red-400 rider-font-weight-bold rider-font-size--2d736d">
                          <AlertCircle className="rider-width-5 rider-height-5" />
                          <span>Partner Account Suspended</span>
                        </div>
                        <p className="rider-font-size- rider-text-color-slate-300">
                          This partner account is currently suspended. Please contact Morena fleet operations at +91 91799 44321.
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div className="rider-padding-4 rider-background-purple-950-60 rider-border-width-default rider-style-border-purple-700-50 rider-border-radius--32786c rider-children-space-block-2">
                      <div className="rider-display-flex rider-align-items-center rider-gap-2 rider-text-color-amber-400 rider-font-weight-bold rider-font-size--2d736d">
                        <FileText className="rider-width-5 rider-height-5" />
                        <span>Registration Incomplete</span>
                      </div>
                      <p className="rider-font-size- rider-text-color-purple-200-80">
                        You have started your registration. Continue from Step {statusRider.onboarding_step || 1} to finish verification.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setShowStatusModal(false);
                          onAuthenticated(statusRider);
                        }}
                        className="rider-width-full rider-margin-top-3 rider-padding-block-2-5 rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-text-color-slate-950 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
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
        <div className="rider-position-fixed rider-inset-0 rider-stacking-order-50 rider-background-slate-950-80 rider-style-backdrop-blur-md rider-display-flex rider-align-items-center rider-justify-content-center rider-padding-4">
          <div className="rider-width-full rider-maximum-width-lg rider-background-gradient-to-b rider-gradient-from-purple-950 rider-gradient-to-slate-950 rider-border-width-default rider-style-border-purple-700-60 rider-border-radius- rider-padding-6 rider-box-shadow- rider-position-relative rider-maximum-height-85vh rider-display-flex rider-flex-direction-column">
            <button
              type="button"
              onClick={() => setShowTermsModal(false)}
              className="rider-position-absolute rider-inset-top-4 rider-inset-right-4 rider-padding-2 rider-text-color-purple-300 rider-hover-text-color-white rider-border-radius--2d786c rider-hover-background-purple-900-50"
            >
              <X className="rider-width-5 rider-height-5" />
            </button>

            <div className="rider-display-flex rider-align-items-center rider-gap-2-5 rider-margin-bottom-4">
              <div className="rider-width-9 rider-height-9 rider-border-radius--2d786c rider-background-purple-800 rider-text-color-amber-400 rider-display-flex rider-align-items-center rider-justify-content-center rider-font-weight-bold">
                <ShieldCheck className="rider-width-5 rider-height-5" />
              </div>
              <div>
                <h3 className="rider-font-size--617365 rider-font-weight-bold rider-text-color-white">MohallaShop Delivery Partner Agreement</h3>
                <p className="rider-font-size- rider-text-color-purple-200-70">Guidelines & Partner Code of Conduct</p>
              </div>
            </div>

            <div className="rider-flex-1 rider-overflow-y-auto rider-children-space-block-3-5 rider-padding-right-2 rider-font-size- rider-text-color-purple-200-80 rider-line-height-relaxed rider-border-top-width-default rider-style-border-purple-900-40 rider-padding-top-4">
              <div>
                <h4 className="rider-font-weight-bold rider-text-color-white rider-margin-bottom-1">1. Independent Contractor Relationship</h4>
                <p>
                  As a MohallaShop Delivery Partner, you are an independent contractor choosing your own working hours. You have complete flexibility over when you log online and offline.
                </p>
              </div>
              <div>
                <h4 className="rider-font-weight-bold rider-text-color-white rider-margin-bottom-1">2. Transparent Payouts & Settlement</h4>
                <p>
                  Payouts are calculated per completed delivery (₹25 base + distance surge). Settlements are deposited daily via UPI directly to your linked account.
                </p>
              </div>
              <div>
                <h4 className="rider-font-weight-bold rider-text-color-white rider-margin-bottom-1">3. Road Safety & Traffic Adherence</h4>
                <p>
                  Partners operating motorized two-wheelers must wear a certified safety helmet, carry a valid driving license, and strictly respect local traffic laws in Morena.
                </p>
              </div>
              <div>
                <h4 className="rider-font-weight-bold rider-text-color-white rider-margin-bottom-1">4. Hygiene & Order Handling</h4>
                <p>
                  All grocery and food packets must be carried in an insulated or clean delivery carrier bag. Orders must not be tampered with or delayed intentionally.
                </p>
              </div>
              <div>
                <h4 className="rider-font-weight-bold rider-text-color-white rider-margin-bottom-1">5. Respectful Community Conduct</h4>
                <p>
                  MohallaShop is built on neighborhood trust. Partners agree to polite and courteous conduct with shopkeeper partners and local customers.
                </p>
              </div>
            </div>

            <div className="rider-padding-top-4 rider-margin-top-4 rider-border-top-width-default rider-style-border-purple-900-40 rider-display-flex rider-justify-content-end">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="rider-padding-inline-5 rider-padding-block-2-5 rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-text-color-slate-950 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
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
