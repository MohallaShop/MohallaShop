import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import { sendRiderOtp, verifyRiderOtp } from "@/lib/riderApi";
import type { Rider } from "@/types/rider";

interface RiderAuthProps {
  onAuthenticated: (rider: Rider) => void;
}

export const RiderAuth: React.FC<RiderAuthProps> = ({ onAuthenticated }) => {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [termsAccepted, setTermsAccepted] = useState(true);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    if (cleanPhone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!termsAccepted) {
      setError("Please accept the terms & partner agreement to continue.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await sendRiderOtp(cleanPhone);
      if (res.success) {
        setStep("otp");
        setCountdown(30);
        if (res.devOtp) {
          setDevOtp(res.devOtp);
          setOtp(res.devOtp); // prefill in dev for swift testing
        }
      } else {
        setError(res.error || "Failed to send OTP. Please try again.");
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await verifyRiderOtp(phone, otp, name);
      if (res.success && res.rider) {
        onAuthenticated(res.rider);
      } else {
        setError(res.error || "Invalid OTP. Please try again.");
      }
    } catch {
      setError("Failed to verify OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-900 via-purple-950 to-slate-950 text-white flex flex-col justify-between px-4 py-8">
      {/* Top Brand Header */}
      <div className="w-full max-w-md mx-auto pt-4 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-500 shadow-xl shadow-amber-500/20 mb-4 transform hover:scale-105 transition-transform">
          <Bike className="w-9 h-9 text-slate-950" />
        </div>
        <h1 className="text-2xl font-black tracking-tight text-white flex items-center justify-center gap-2">
          Mohalla<span className="text-amber-400">Rider</span>
          <span className="bg-purple-800 text-purple-200 text-xs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border border-purple-600/50">
            Partner Fleet
          </span>
        </h1>
        <p className="text-sm text-purple-200/80 mt-1">
          Deliver quick happiness in your neighbourhood. Paid per delivery, UPI payouts daily.
        </p>
      </div>

      {/* Auth Card */}
      <div className="w-full max-w-md mx-auto my-6 bg-slate-900/90 backdrop-blur-xl border border-purple-500/30 rounded-3xl p-6 shadow-2xl shadow-purple-950/50">
        {error && (
          <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3 text-red-300 text-xs animate-shake">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {devOtp && (
          <div className="mb-4 p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between text-amber-300 text-xs">
            <span className="flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Auto-Generated Test OTP:
            </span>
            <code className="font-mono font-bold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/40">
              {devOtp}
            </code>
          </div>
        )}

        {step === "phone" ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-purple-200 uppercase tracking-wider mb-2">
                Mobile Number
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
                  className="w-full pl-24 pr-4 py-3 bg-purple-950/50 border border-purple-700/50 rounded-xl text-white placeholder-purple-400/50 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-base font-medium tracking-wide transition-all"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 uppercase tracking-wider mb-2">
                Your Full Name <span className="text-purple-400 font-normal lowercase">(optional for new signup)</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full px-4 py-3 bg-purple-950/50 border border-purple-700/50 rounded-xl text-white placeholder-purple-400/50 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 text-sm transition-all"
              />
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-purple-300/90 leading-tight">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-purple-600 text-amber-500 focus:ring-amber-400 bg-purple-950"
                />
                <span>
                  I agree to MohallaShop Delivery Partner Terms, Code of Conduct and Privacy Policy.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || phone.length !== 10}
              className="w-full mt-4 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Sending Verification Code...
                </>
              ) : (
                <>
                  Get OTP to Continue
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex items-center justify-between pb-1">
              <div>
                <span className="text-xs text-purple-300">OTP sent to:</span>
                <p className="text-sm font-bold text-white tracking-wider">+91 {phone}</p>
              </div>
              <button
                type="button"
                onClick={() => setStep("phone")}
                className="text-xs text-amber-400 hover:underline font-semibold"
              >
                Change
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-purple-200 uppercase tracking-wider mb-2">
                Enter 6-Digit OTP
              </label>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="1 2 3 4 5 6"
                className="w-full px-4 py-3 text-center tracking-[0.4em] font-mono text-xl font-bold bg-purple-950/60 border border-purple-700/60 rounded-xl text-white placeholder-purple-400/40 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-between text-xs text-purple-300 pt-1">
              {countdown > 0 ? (
                <span>Resend OTP in <strong className="text-amber-400">{countdown}s</strong></span>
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
              className="w-full mt-4 py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify & Enter Dashboard
                  <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-purple-800/40 flex items-center justify-center gap-2 text-[11px] text-purple-300/70">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Authorized MohallaShop Partner Platform</span>
        </div>
      </div>

      {/* Bottom Highlights */}
      <div className="w-full max-w-md mx-auto grid grid-cols-3 gap-2 text-center text-xs text-purple-200/80">
        <div className="bg-purple-950/40 border border-purple-800/30 rounded-xl p-2.5">
          <p className="font-bold text-amber-400 text-sm">₹40–₹85</p>
          <p className="text-[10px] text-purple-300/70">Per Delivery</p>
        </div>
        <div className="bg-purple-950/40 border border-purple-800/30 rounded-xl p-2.5">
          <p className="font-bold text-emerald-400 text-sm">Daily</p>
          <p className="text-[10px] text-purple-300/70">UPI Payouts</p>
        </div>
        <div className="bg-purple-950/40 border border-purple-800/30 rounded-xl p-2.5">
          <p className="font-bold text-sky-400 text-sm">Flexible</p>
          <p className="text-[10px] text-purple-300/70">Work Hours</p>
        </div>
      </div>
    </div>
  );
};
