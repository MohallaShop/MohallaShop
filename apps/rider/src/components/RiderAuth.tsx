import React, { useState, useEffect, useRef } from "react";
import {
  Bike,
  ShieldCheck,
  Phone,
  Mail,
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
  Headphones,
  Zap,
  Navigation,
  Star,
  UserCheck,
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
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [termsAccepted, setTermsAccepted] = useState(true);

  // Earnings Calculator state
  const [calcOrders, setCalcOrders] = useState<number>(15);

  // Status Modal state
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusPhone, setStatusPhone] = useState("");
  const [statusEmail, setStatusEmail] = useState("");
  const [statusOtp, setStatusOtp] = useState("");
  const [statusStep, setStatusStep] = useState<"phone" | "otp" | "result">("phone");
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusRider, setStatusRider] = useState<Rider | null>(null);
  const [statusCountdown, setStatusCountdown] = useState(0);
  const [statusDevOtp, setStatusDevOtp] = useState<string | null>(null);

  const [showTermsModal, setShowTermsModal] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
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
      setTimeout(() => input.focus(), 350);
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

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      setError("Please enter a valid email address so we can send your OTP message.");
      return;
    }

    if (!termsAccepted && authMode === "register") {
      setError("Please accept the delivery partner terms & agreement to continue.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await sendRiderOtp(cleanPhone, cleanEmail);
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
      setError("Please enter the 6-digit OTP sent to your email.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const cleanPhone = phone.replace(/[^0-9]/g, "");
      const cleanEmail = email.trim().toLowerCase();
      const res = await verifyRiderOtp(
        cleanPhone,
        cleanOtp,
        authMode === "register" ? name : undefined,
        cleanEmail
      );
      if (res.success && res.rider) {
        onAuthenticated(res.rider);
      } else {
        setError(res.error || res.message || "Invalid OTP code. Please try again.");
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

    const cleanEmail = statusEmail.trim().toLowerCase();
    if (statusEmail && (!cleanEmail.includes("@") || !cleanEmail.includes("."))) {
      setStatusError("Please enter a valid email address.");
      return;
    }

    setStatusError(null);
    setStatusLoading(true);
    try {
      const res = await sendRiderOtp(cleanPhone, cleanEmail || undefined);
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
      const cleanPhone = statusPhone.replace(/[^0-9]/g, "");
      const cleanEmail = statusEmail.trim().toLowerCase();
      const res = await verifyRiderOtp(cleanPhone, cleanOtp, undefined, cleanEmail || undefined);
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

  const faqs = [
    {
      q: "Who can become a MohallaShop Delivery Partner?",
      a: "Anyone aged 18 years or above with a smartphone and a vehicle (Motorcycle, Scooter, Bicycle, or Electric 2-Wheeler) can join our delivery fleet in Morena, MP.",
    },
    {
      q: "What documents are required for registration?",
      a: "You need: (1) Aadhaar Card or PAN Card, (2) Driving License (for motorized vehicles), (3) Vehicle RC book, and (4) Bank account details or UPI ID for direct daily payouts.",
    },
    {
      q: "How does OTP verification work for signup?",
      a: "When you enter your mobile number and email ID, our system immediately sends a 6-digit verification code directly to your email inbox. Simply enter this code to securely access the portal.",
    },
    {
      q: "How long does KYC approval take?",
      a: "Our local team in Morena processes applications daily. Once all required documents are submitted and clear, verification is typically completed within 24 to 48 hours.",
    },
    {
      q: "How are delivery earnings calculated per order?",
      a: "Earnings are calculated transparently: ₹25 base pay per completed delivery plus distance pay (₹10 to ₹20) for trips beyond 3 km. You keep 100% of all customer tips.",
    },
    {
      q: "When and how are partner payouts processed?",
      a: "Payouts are transferred daily directly via UPI (PhonePe, Google Pay, Paytm, or Bank IMPS). No waiting for weekly cycles or hidden administrative cuts.",
    },
    {
      q: "Can riders choose their own working hours and shifts?",
      a: "Yes! There are no mandatory shifts. Open your rider dashboard and toggle your status to 'Online' whenever you are free to deliver, and 'Offline' when you are done.",
    },
    {
      q: "How can riders contact local support in Morena?",
      a: "You can reach our partner helpline at +91 91799 44321 (10 AM to 8 PM) or email support@mohallashop.in. We also operate a local coordination desk in Station Road / Jiwaji Ganj, Morena.",
    },
  ];

  return (
    <div className="w-full min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* ──────────────────────────────────────────────────────────────────────────
          1. TOP NAVIGATION HEADER (Edge-to-Edge Full Width)
      ────────────────────────────────────────────────────────────────────────── */}
      <header className="w-full border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-8 py-3 flex items-center justify-between">
        {/* Logo & Branding */}
        <div className="flex items-center gap-3">
          <img
            src="/mohallashop.jpg"
            alt="MohallaShop Logo"
            className="w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-500/30 shadow-md shadow-emerald-950/40"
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
              <MapPin className="w-3 h-3 text-emerald-400" /> Morena & Surrounding Fleet
            </p>
          </div>
        </div>

        {/* Center Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
          <a href="#benefits" className="hover:text-emerald-400 transition-colors">
            Why MohallaShop
          </a>
          <a href="#calculator" className="hover:text-emerald-400 transition-colors">
            Earnings Calculator
          </a>
          <a href="#how-to-join" className="hover:text-emerald-400 transition-colors">
            How to Join
          </a>
          <a href="#faqs" className="hover:text-emerald-400 transition-colors">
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
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Check Status</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAuthMode("signin");
              scrollToHeroForm();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-md shadow-emerald-500/20 transition-colors"
          >
            <span>Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {onBackToStore && (
            <button
              type="button"
              onClick={onBackToStore}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Return to Customer Store"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Store</span>
            </button>
          )}
        </div>
      </header>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. HERO SECTION (Full-Width, Compact & Balanced Typography)
      ────────────────────────────────────────────────────────────────────────── */}
      <section className="w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 flex-1 relative overflow-hidden">
        {/* Subtle Ambient Glows */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
          {/* Left Column: Headlines, Metrics & Interactive Options (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Service Area Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Active in Morena & Surrounding Neighborhoods</span>
            </div>

            {/* Main Headline (Scaled down to crisp, balanced size) */}
            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Deliver with <span className="text-emerald-400">MohallaShop</span>.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                  Earn on Your Own Schedule.
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                Join Morena&apos;s trusted local delivery fleet. Deliver orders within your own 3–5 km neighborhood with transparent daily UPI payouts and zero commission cuts.
              </p>
            </div>

            {/* 4 Core Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <p className="text-lg sm:text-xl font-black text-emerald-400">₹25–₹45</p>
                <p className="text-[11px] text-slate-400">Per Delivery</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <p className="text-lg sm:text-xl font-black text-teal-400">Daily UPI</p>
                <p className="text-[11px] text-slate-400">Nightly Direct Payout</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <p className="text-lg sm:text-xl font-black text-cyan-400">3–5 km</p>
                <p className="text-[11px] text-slate-400">Local Neighborhood</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <p className="text-lg sm:text-xl font-black text-amber-400">100%</p>
                <p className="text-[11px] text-slate-400">Flexible Hours</p>
              </div>
            </div>

            {/* ── NEW OPTION: INTERACTIVE EARNINGS ESTIMATOR (Replaces delivery boy stock photo!) ── */}
            <div id="calculator" className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Wallet className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Partner Earnings Estimator</h3>
                    <p className="text-[11px] text-slate-400">Transparent daily & monthly projection</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-full">
                  100% Payout to You
                </span>
              </div>

              {/* Order Selection Pills */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Estimated Completed Deliveries / Day:</span>
                  <span className="font-extrabold text-emerald-400 text-sm">{calcOrders} Orders</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[8, 15, 25, 35].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setCalcOrders(count)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                        calcOrders === count
                          ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20"
                          : "bg-slate-800/60 text-slate-300 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600"
                      }`}
                    >
                      {count} Orders
                    </button>
                  ))}
                </div>
              </div>

              {/* Results Breakdown */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400">Daily Payout</span>
                  <p className="text-xl font-black text-emerald-400 mt-0.5">₹{calcOrders * 35}</p>
                  <span className="text-[10px] text-slate-500">Transferred nightly by 10 PM</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400">Monthly Potential</span>
                  <p className="text-xl font-black text-cyan-400 mt-0.5">₹{(calcOrders * 35 * 30).toLocaleString("en-IN")}</p>
                  <span className="text-[10px] text-slate-500">Based on 30 active days</span>
                </div>
              </div>

              {/* Perks Matrix */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-800/40 border border-slate-800/70">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>₹25–₹45 Base Pay</span>
                </div>
                <div className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-800/40 border border-slate-800/70">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>100% Tips Kept</span>
                </div>
                <div className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-800/40 border border-slate-800/70">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>0% Commission</span>
                </div>
              </div>
            </div>

            {/* Vehicle Options Supported */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-xs">
                  <Bike className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Bike / Scooter</p>
                  <p className="text-[10px] text-slate-400">Any 2-wheeler model</p>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Electric EV</p>
                  <p className="text-[10px] text-slate-400">Zero petrol cost</p>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold text-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Safety Cover</p>
                  <p className="text-[10px] text-slate-400">Accident assistance</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Registration & OTP Verification Form (5 cols) */}
          <div className="lg:col-span-5" ref={heroFormRef}>
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl backdrop-blur-xl relative">
              {/* Form Title & Top Banner */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-5">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {step === "otp"
                      ? "Verify Email & Mobile"
                      : authMode === "register"
                      ? "Join as Delivery Partner"
                      : "Partner Sign In"}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {step === "otp"
                      ? "Enter the 6-digit OTP sent to your email address"
                      : "Start earning in Morena with quick onboarding"}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Bike className="w-5 h-5" />
                </div>
              </div>

              {/* Mode Toggle (Apply vs Sign In) */}
              {step === "phone" && (
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl mb-4 border border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setError(null);
                    }}
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      authMode === "register"
                        ? "bg-emerald-500 text-slate-950 font-bold shadow"
                        : "text-slate-400 hover:text-white"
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
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      authMode === "signin"
                        ? "bg-emerald-500 text-slate-950 font-bold shadow"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Existing Partner
                  </button>
                </div>
              )}

              {/* Error Alert */}
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs flex items-center gap-2 mb-4 animate-shake">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Dev OTP Helper */}
              {devOtp && (
                <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs flex items-center justify-between mb-4">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Test OTP:
                  </span>
                  <code className="px-2 py-0.5 bg-slate-950 rounded font-mono font-bold text-white">
                    {devOtp}
                  </code>
                </div>
              )}

              {/* ── STEP 1: Phone, Email & Name Input ── */}
              {step === "phone" ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  {/* Name field (for register) */}
                  {authMode === "register" && (
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1">
                        Full Name <span className="text-slate-500 font-normal">(optional for signup)</span>
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rahul Sharma"
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  )}

                  {/* Mobile Number */}
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">
                      Mobile Number <span className="text-emerald-400">*</span>
                    </label>
                    <div className="flex items-center bg-slate-950 border border-slate-700 rounded-xl overflow-hidden focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500">
                      <span className="px-3 text-xs sm:text-sm text-slate-400 font-medium border-r border-slate-800 bg-slate-900/40">
                        🇮🇳 +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
                        placeholder="98765 43210"
                        className="w-full bg-transparent px-3 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
                        required
                        autoFocus
                      />
                    </div>
                  </div>

                  {/* Email Address (Key User Requirement: OTP sent to Email!) */}
                  <div>
                    <label className="text-xs font-semibold text-slate-300 flex items-center justify-between mb-1">
                      <span>
                        Email ID <span className="text-emerald-400">*</span>
                      </span>
                      <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                        <Mail className="w-3 h-3" /> OTP email par aayega
                      </span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="rider@gmail.com"
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                        required
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                      Security OTP code aapke isi Email ID par bhejenge.
                    </p>
                  </div>

                  {/* Terms acceptance */}
                  {authMode === "register" && (
                    <div className="pt-1">
                      <label className="flex items-start gap-2 text-xs text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={termsAccepted}
                          onChange={(e) => setTermsAccepted(e.target.checked)}
                          className="mt-0.5 rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
                        />
                        <span>
                          I agree to MohallaShop&apos;s{" "}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setShowTermsModal(true);
                            }}
                            className="text-emerald-400 underline hover:text-emerald-300"
                          >
                            Partner Terms
                          </button>{" "}
                          and Privacy Policy.
                        </span>
                      </label>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading || phone.length !== 10 || !email.includes("@")}
                    className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Sending Code to Email...</span>
                      </>
                    ) : (
                      <>
                        <span>Get OTP on Email</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* ── STEP 2: OTP Verification ── */
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  {/* Email message notification banner */}
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <div className="text-xs">
                      <p className="font-bold text-emerald-300">OTP Sent to Email Inbox</p>
                      <p className="text-slate-300 mt-0.5 leading-relaxed">
                        Verification code bhej diya gaya hai to <strong className="text-white">{email}</strong>. (Linked phone: +91 {phone})
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">
                      Enter 6-Digit OTP Code
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="· · · · · ·"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 text-center font-mono text-xl font-bold text-emerald-400 tracking-widest focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30"
                      autoFocus
                      required
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    {countdown > 0 ? (
                      <span>
                        Resend in <strong className="text-white font-mono">{countdown}s</strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendOtp()}
                        disabled={loading}
                        className="text-emerald-400 hover:text-emerald-300 font-semibold"
                      >
                        Resend OTP to Email
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setStep("phone")}
                      className="text-slate-400 hover:text-slate-300 underline"
                    >
                      Change Email / Mobile
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otp.length < 4}
                    className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Verifying Security Code...</span>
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
              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-slate-500" />
                <span>Web-based secure onboarding. No mandatory third-party app download.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          3. BENEFITS SECTION (Edge-to-Edge Full Width)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="benefits" className="w-full px-4 sm:px-8 lg:px-12 py-10 border-t border-slate-800/80 bg-slate-950/60">
        <div className="w-full space-y-8">
          {/* Section Heading */}
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-widest">
              Partner Advantages
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Why Deliver with <span className="text-emerald-400">MohallaShop</span>?
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Designed for local delivery champions in Morena. Maximum earnings, flexible timings, and partner dignity.
            </p>
          </div>

          {/* 6 Benefit Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Transparent Earnings */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Wallet className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Transparent Per-Order Pay</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Earn ₹25 to ₹45 per completed delivery based on distance. Zero hidden deductions or surprise cuts.
              </p>
              <div className="text-[10px] font-semibold text-emerald-400">
                100% of customer tips are yours
              </div>
            </div>

            {/* 2. Daily UPI Payouts */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
                <Zap className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Daily Direct UPI Payouts</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                No waiting for weekly cycles. Verified earnings are settled every evening directly into your PhonePe, Google Pay, or Paytm.
              </p>
              <div className="text-[10px] font-semibold text-teal-400">
                Zero payout processing fees
              </div>
            </div>

            {/* 3. Flexible Working Hours */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">100% Flexible Hours</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Be your own boss. Log in whenever you want—morning grocery hours, evening food rush, or weekends.
              </p>
              <div className="text-[10px] font-semibold text-cyan-400">
                No compulsory shift hours
              </div>
            </div>

            {/* 4. Hyperlocal Neighborhood Deliveries */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <Navigation className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Hyperlocal 3–5 km Routes</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Deliver within familiar Morena localities like Station Road, Jiwaji Ganj, and MS Road. Short trips mean low fuel cost.
              </p>
              <div className="text-[10px] font-semibold text-blue-400">
                Low petrol expenditure
              </div>
            </div>

            {/* 5. Real-Time Dispatch */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Real-Time Dispatch & Alerts</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Automated dispatch alerts with sound notifications. View pickup shop, customer delivery address, and distance before accepting.
              </p>
              <div className="text-[10px] font-semibold text-purple-400">
                Clean web portal application
              </div>
            </div>

            {/* 6. Local Partner Support */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Headphones className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Dedicated Local Support</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Direct phone support and on-ground team in Morena to assist you with order pickups, directions, and payout queries.
              </p>
              <div className="text-[10px] font-semibold text-amber-400">
                Helpline: +91 91799 44321
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          4. HOW TO JOIN SECTION (4-Step Roadmap)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="how-to-join" className="w-full px-4 sm:px-8 lg:px-12 py-10 border-t border-slate-800/80 bg-slate-900/30">
        <div className="w-full space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-widest">
              Simple 4-Step Process
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              How to Become a <span className="text-emerald-400">MohallaRider</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Zero registration fee. Complete your application online in just 5 minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2 relative">
              <span className="text-2xl font-black text-slate-700">01</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Verify Phone & Email</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Enter your mobile number and email ID in the hero form to receive your instant verification code.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2 relative">
              <span className="text-2xl font-black text-slate-700">02</span>
              <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center">
                <Bike className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Complete Profile</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Select your delivery locality in Morena and vehicle type (Bike, Scooter, Bicycle, or Electric 2W).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2 relative">
              <span className="text-2xl font-black text-slate-700">03</span>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Upload KYC Documents</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Upload photos of your Aadhaar/PAN, Driving License, Vehicle RC, and enter your UPI ID for daily payouts.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2 relative">
              <span className="text-2xl font-black text-slate-700">04</span>
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <Check className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Get Approved & Deliver</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Our Morena operations team reviews documents in 24 hours. Toggle online and start accepting orders!
              </p>
            </div>
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={scrollToHeroForm}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all"
            >
              <span>Start Your Partner Application</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          5. RIDER TESTIMONIALS SECTION
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="testimonials" className="w-full px-4 sm:px-8 lg:px-12 py-10 border-t border-slate-800/80 bg-slate-950/60">
        <div className="w-full space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-widest">
              Real Partner Experiences
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Hear from Morena&apos;s <span className="text-emerald-400">MohallaRiders</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Genuine stories from delivery partners delivering across Morena neighborhoods.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  &ldquo;MohallaShop ne mujhe college ki padhai ke sath earn karne ka best option diya hai. Sham ko 3–4 ghante delivery karta hoon. Daily UPI payout direct account mein aa jata hai.&rdquo;
                </p>
              </div>
              <div className="pt-2 border-t border-slate-800 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px] flex items-center justify-center">
                  VS
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Vikram Sharma</h4>
                  <p className="text-[10px] text-slate-400">Station Road, Morena · Hero Splendor</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  &ldquo;Delivery radius 3 se 4 km ke andar rehta hai. Jiwaji Ganj aur MS Road ke orders jaldi deliver hote hain aur petrol bhi kam lagta hai. Payout transparent hai.&rdquo;
                </p>
              </div>
              <div className="pt-2 border-t border-slate-800 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-cyan-500/20 text-cyan-400 font-bold text-[10px] flex items-center justify-center">
                  RK
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Rohit Kushwah</h4>
                  <p className="text-[10px] text-slate-400">Jiwaji Ganj, Morena · Honda Activa</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  &ldquo;Electric scooter chalata hoon toh running cost lagbhag zero hai. MohallaShop team Morena mein hi baithti hai, isliye help desk se turant response milta hai.&rdquo;
                </p>
              </div>
              <div className="pt-2 border-t border-slate-800 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-purple-500/20 text-purple-400 font-bold text-[10px] flex items-center justify-center">
                  DS
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Deepak Singh</h4>
                  <p className="text-[10px] text-slate-400">Ambah Road, Morena · Electric Scooter</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          6. FAQS SECTION (Accordion)
      ────────────────────────────────────────────────────────────────────────── */}
      <section id="faqs" className="w-full px-4 sm:px-8 lg:px-12 py-10 border-t border-slate-800/80 bg-slate-900/20">
        <div className="w-full max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-1.5">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-widest">
              Got Questions?
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Frequently Asked <span className="text-emerald-400">Questions</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Everything you need to know about joining and delivering with MohallaShop Rider.
            </p>
          </div>

          <div className="space-y-2.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-900/80 border border-slate-800/90 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-3.5 text-left flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className="text-slate-400 ml-2">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-3.5 pb-3.5 text-xs text-slate-400 leading-relaxed border-t border-slate-800/40 pt-2.5">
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
      <footer className="w-full px-4 sm:px-8 lg:px-12 py-8 border-t border-slate-800/80 bg-slate-950 text-slate-400 text-xs">
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-8 pb-6 border-b border-slate-800">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <img
                src="/mohallashop.jpg"
                alt="MohallaShop Logo"
                className="w-8 h-8 rounded-lg object-cover ring-1 ring-emerald-500/30"
              />
              <span className="font-extrabold text-sm text-white">
                Mohalla<span className="text-emerald-400">Shop</span> Rider
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Empowering local youth in Morena with dignified gig delivery opportunities, fair per-order pay, and instant daily UPI settlements.
            </p>
            <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Operations Hub: Station Road / Jiwaji Ganj, Morena, MP 476001</span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Partner Links</h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={scrollToHeroForm}
                  className="hover:text-emerald-400 transition-colors"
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
                  className="hover:text-emerald-400 transition-colors"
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
                  className="hover:text-emerald-400 transition-colors"
                >
                  Existing Partner Sign In
                </button>
              </li>
              {onBackToStore && (
                <li>
                  <button
                    type="button"
                    onClick={onBackToStore}
                    className="hover:text-emerald-400 transition-colors flex items-center gap-1"
                  >
                    <span>Customer Shopping Store</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Support & Legal</h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <span className="text-slate-300">Partner Helpline:</span>{" "}
                <a href="tel:+919179944321" className="text-emerald-400 hover:underline">
                  +91 91799 44321
                </a>
              </li>
              <li>
                <span className="text-slate-300">Partner Desk:</span>{" "}
                <a href="mailto:support@mohallashop.in" className="text-emerald-400 hover:underline">
                  support@mohallashop.in
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(true)}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Partner Agreement & Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowTermsModal(true)}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Privacy Policy & Code of Conduct
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <p>© 2026 MohallaShop Hyperlocal Commerce. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <span>Morena, MP, India</span>
            <span>•</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Fleet Dispatch Active
            </span>
          </div>
        </div>
      </footer>

      {/* ──────────────────────────────────────────────────────────────────────────
          8. MODAL: APPLICATION STATUS CHECK (Mobile & Email OTP)
      ────────────────────────────────────────────────────────────────────────── */}
      {showStatusModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 w-full max-w-md shadow-2xl relative">
            <button
              type="button"
              onClick={() => {
                setShowStatusModal(false);
                setStatusRider(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Check Application Status</h3>
                <p className="text-xs text-slate-400">Verify your registered details</p>
              </div>
            </div>

            {statusError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs flex items-center gap-2 mb-4">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{statusError}</span>
              </div>
            )}

            {statusDevOtp && statusStep === "otp" && (
              <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs flex items-center justify-between mb-4">
                <span>Test OTP:</span>
                <code className="px-2 py-0.5 bg-slate-950 rounded font-mono font-bold text-white">
                  {statusDevOtp}
                </code>
              </div>
            )}

            {statusStep === "phone" && (
              <form onSubmit={handleStatusSendOtp} className="space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Registered Mobile Number <span className="text-emerald-400">*</span>
                  </label>
                  <div className="flex items-center bg-slate-950 border border-slate-700 rounded-xl overflow-hidden focus-within:border-emerald-500">
                    <span className="px-3 text-xs text-slate-400 font-medium border-r border-slate-800 bg-slate-900/40">
                      🇮🇳 +91
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={statusPhone}
                      onChange={(e) => setStatusPhone(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="98765 43210"
                      className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
                      autoFocus
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Registered Email ID <span className="text-slate-500 font-normal">(optional, for email OTP)</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={statusEmail}
                      onChange={(e) => setStatusEmail(e.target.value)}
                      placeholder="rider@gmail.com"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={statusLoading || statusPhone.length !== 10}
                  className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {statusLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Send Verification Code</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {statusStep === "otp" && (
              <form onSubmit={handleStatusVerifyOtp} className="space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Enter OTP sent to +91 {statusPhone} {statusEmail ? `& ${statusEmail}` : ""}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={statusOtp}
                    onChange={(e) => setStatusOtp(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="· · · · · ·"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 text-center font-mono text-xl font-bold text-emerald-400 tracking-widest focus:outline-none focus:border-emerald-500"
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400">
                  {statusCountdown > 0 ? (
                    <span>Resend in {statusCountdown}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStatusSendOtp()}
                      className="text-emerald-400 hover:text-emerald-300 font-semibold"
                    >
                      Resend Code
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStatusStep("phone")}
                    className="text-slate-400 hover:text-slate-300 underline"
                  >
                    Change Details
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={statusLoading || statusOtp.length < 4}
                  className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {statusLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>Check Application Verdict</span>
                      <CheckCircle2 className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {statusStep === "result" && statusRider && (
              <div className="space-y-3 pt-2">
                {(() => {
                  const route = getRiderPortalRoute(statusRider);
                  if (route === "dashboard") {
                    return (
                      <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
                        <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                        <h4 className="text-sm font-bold text-emerald-300">Application Approved & Active</h4>
                        <p className="text-xs text-slate-300">
                          Welcome, {statusRider.name}! Your account is active and ready to deliver.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="w-full mt-2 py-2 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                        >
                          Go to Rider Dashboard
                        </button>
                      </div>
                    );
                  }
                  if (route === "under_review") {
                    return (
                      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center space-y-2">
                        <Clock className="w-8 h-8 text-amber-400 mx-auto" />
                        <h4 className="text-sm font-bold text-amber-300">Application Under Review</h4>
                        <p className="text-xs text-slate-300">
                          Your documents are being reviewed by Morena operations desk. Verification takes 24–48h.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="w-full mt-2 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700"
                        >
                          View Application Details
                        </button>
                      </div>
                    );
                  }
                  if (route === "rejected") {
                    return (
                      <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-center space-y-2">
                        <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
                        <h4 className="text-sm font-bold text-red-300">Correction Required</h4>
                        <p className="text-xs text-slate-300">
                          {statusRider.kyc_rejection_reason || "One or more documents were unclear. Please re-upload them."}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowStatusModal(false);
                            onAuthenticated(statusRider);
                          }}
                          className="w-full mt-2 py-2 px-3 rounded-lg bg-red-500 hover:bg-red-400 text-white font-bold text-xs"
                        >
                          Correct Documents Now
                        </button>
                      </div>
                    );
                  }
                  if (route === "suspended") {
                    return (
                      <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-center space-y-2">
                        <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
                        <h4 className="text-sm font-bold text-red-300">Account Suspended</h4>
                        <p className="text-xs text-slate-300">
                          This partner account is suspended. Please contact Morena fleet helpline at +91 91799 44321.
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-center space-y-2">
                      <FileText className="w-8 h-8 text-blue-400 mx-auto" />
                      <h4 className="text-sm font-bold text-blue-300">Registration Incomplete</h4>
                      <p className="text-xs text-slate-300">
                        Continue from Step {statusRider.onboarding_step || 1} to finish your verification.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setShowStatusModal(false);
                          onAuthenticated(statusRider);
                        }}
                        className="w-full mt-2 py-2 px-3 rounded-lg bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold text-xs"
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
          9. MODAL: PARTNER TERMS & AGREEMENT
      ────────────────────────────────────────────────────────────────────────── */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 w-full max-w-lg shadow-2xl relative max-h-[85vh] flex flex-col">
            <button
              type="button"
              onClick={() => setShowTermsModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Delivery Partner Agreement</h3>
                <p className="text-xs text-slate-400">Guidelines & Partner Code of Conduct</p>
              </div>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300 overflow-y-auto pr-1 flex-1 leading-relaxed">
              <div>
                <h4 className="font-bold text-white mb-0.5">1. Independent Contractor Relationship</h4>
                <p className="text-slate-400">
                  As a MohallaShop Delivery Partner, you are an independent contractor choosing your own working hours. You have complete flexibility over when you log online and offline.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-0.5">2. Transparent Payouts & Settlement</h4>
                <p className="text-slate-400">
                  Payouts are calculated per completed delivery (₹25 base + distance surge). Settlements are deposited daily via UPI directly to your linked account.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-0.5">3. Road Safety & Traffic Adherence</h4>
                <p className="text-slate-400">
                  Partners operating motorized two-wheelers must wear a certified safety helmet, carry a valid driving license, and strictly respect local traffic laws in Morena.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-0.5">4. Hygiene & Order Handling</h4>
                <p className="text-slate-400">
                  All grocery and food packets must be carried in an insulated or clean delivery carrier bag. Orders must not be tampered with or delayed intentionally.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-0.5">5. Respectful Community Conduct</h4>
                <p className="text-slate-400">
                  MohallaShop is built on neighborhood trust. Partners agree to polite and courteous conduct with shopkeeper partners and local customers.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 shrink-0">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="w-full py-2 px-4 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors"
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
