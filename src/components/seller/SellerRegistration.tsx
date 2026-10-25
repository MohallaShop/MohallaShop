import React, { useState, useEffect, useRef } from "react";
import type { Seller } from "@/types/seller";
import {
  sendSellerRegistrationOtp,
  verifySellerOtp,
  saveSellerApplication,
  submitSellerApplication,
  uploadSellerDocument,
} from "@/lib/sellerApi";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconAlertCircle,
  IconStore,
  IconShieldCheck,
  IconCheckCircle2,
} from "./SellerIcons";

interface SellerRegistrationProps {
  initialSeller?: Seller | null;
  initialIdentifier?: string;
  onSuccess: (seller: Seller) => void;
  onExit: () => void;
}

const CATEGORIES = [
  "Grocery & Staples",
  "Daily Kirana",
  "Fruits & Vegetables",
  "Dairy & Fresh Bakery",
  "Pharmacy & Medical",
  "Household & Cleaning",
  "Sweets & Snacks",
  "General Store",
];

export const SellerRegistration: React.FC<SellerRegistrationProps> = ({
  initialSeller,
  initialIdentifier = "",
  onSuccess,
  onExit,
}) => {
  // 4 Steps: 1. Phone/OTP, 2. Shop & Owner, 3. Docs & Payout, 4. Review & Submit
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [showWelcomeRoadmap, setShowWelcomeRoadmap] = useState(false);

  // Step 1: Auth Identifier & OTP State
  const [identifier, setIdentifier] = useState(
    initialIdentifier || initialSeller?.mobile || initialSeller?.email || ""
  );
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isPhoneVerified, setIsPhoneVerified] = useState(Boolean(initialSeller?.id));

  // Form Data for Steps 2, 3, 4
  const [formData, setFormData] = useState({
    id: initialSeller?.id || 0,
    full_name: initialSeller?.full_name || "",
    store_name: initialSeller?.store_name || "",
    category: initialSeller?.category || "Grocery & Staples",
    address: initialSeller?.address || "",
    area: (initialSeller as any)?.area || "",
    city: initialSeller?.city || "Morena",
    state: initialSeller?.state || "Madhya Pradesh",
    pincode: initialSeller?.pincode || "476001",
    email: initialSeller?.email || (initialIdentifier.includes("@") ? initialIdentifier : ""),
    mobile: initialSeller?.mobile || (!initialIdentifier.includes("@") ? initialIdentifier : ""),
    whatsappType: "same", // "same" | "different"
    whatsappNumber: "",
    // Step 3: Docs & Tax
    pan_number: initialSeller?.pan_number || "",
    panDocUrl: "",
    hasGstin: false,
    gstin: initialSeller?.gstin || "",
    fssai_number: initialSeller?.fssai_number || "",
    storePhotoUrl: "",
    // Step 3: Payout
    payoutType: "bank", // "bank" | "upi"
    bank_name: initialSeller?.bank_name || "State Bank of India",
    account_number: initialSeller?.account_number || "",
    confirm_account_number: initialSeller?.account_number || "",
    ifsc_code: initialSeller?.ifsc_code || "",
    account_holder: initialSeller?.account_holder || initialSeller?.full_name || "",
    upi_id: initialSeller?.upi_id || "",
    // Step 4: Consent
    agreedToTerms: false,
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSeller, setSubmittedSeller] = useState<Seller | null>(null);

  // Timer countdown
  useEffect(() => {
    if (otpTimer <= 0) return;
    const interval = setInterval(() => {
      setOtpTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [otpTimer]);

  // Send OTP
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAuthError(null);
    setOtpMessage(null);

    const clean = identifier.trim();
    if (!clean) {
      setAuthError("Please enter your mobile number or email address.");
      return;
    }

    const isEmail = clean.includes("@");
    if (!isEmail) {
      const digits = clean.replace(/\D/g, "");
      if (digits.length < 10) {
        setAuthError("Please enter a valid 10-digit Indian mobile number.");
        return;
      }
    }

    setIsSendingOtp(true);
    try {
      const res = await sendSellerRegistrationOtp(clean);
      if (res.success) {
        setOtpSent(true);
        setOtpTimer(60);
        setOtpMessage(res.message || `Verification code sent to ${clean}`);
        if (res.testOtp) {
          setOtp(res.testOtp);
        }
        if (isEmail) {
          setFormData((prev) => ({ ...prev, email: clean }));
        } else {
          setFormData((prev) => ({ ...prev, mobile: clean.replace(/\D/g, "").slice(-10) }));
        }
      } else {
        setAuthError(res.message || "Failed to send verification code. Please try again.");
      }
    } catch (err: any) {
      setAuthError(err.message || "Error sending verification code.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAuthError(null);

    const cleanOtp = otp.trim();
    if (cleanOtp.length < 4) {
      setAuthError("Please enter the 6-digit verification code received.");
      return;
    }

    setIsVerifying(true);
    try {
      const res = await verifySellerOtp(identifier.trim(), cleanOtp, "register");
      if (res.success) {
        setIsPhoneVerified(true);
        if (res.seller) {
          const s = res.seller;
          setFormData((prev) => ({
            ...prev,
            id: s.id,
            mobile: s.mobile || prev.mobile,
            email: s.email || prev.email,
            full_name: s.full_name || prev.full_name,
            store_name: s.store_name || prev.store_name,
          }));
        }
        // Show Image 5: Post-OTP Welcome & 4-Step Roadmap
        setShowWelcomeRoadmap(true);
      } else {
        setAuthError("Invalid verification code. Please check and try again.");
      }
    } catch (err: any) {
      setAuthError(err.message || "Verification failed. Please check the OTP.");
    } finally {
      setIsVerifying(false);
    }
  };

  // Validation for Step 2
  const validateStep2 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.full_name.trim()) errs.full_name = "Owner's full name is required";
    if (!formData.store_name.trim()) errs.store_name = "Shop name is required";
    if (!formData.category) errs.category = "Please select a business category";
    if (!formData.address.trim()) errs.address = "Shop address is required";
    if (!formData.pincode.trim() || formData.pincode.length !== 6) errs.pincode = "Enter a valid 6-digit PIN code";
    if (!formData.mobile.trim()) errs.mobile = "Mobile number is required";
    if (formData.whatsappType === "different" && !formData.whatsappNumber.trim()) {
      errs.whatsappNumber = "Enter your alternate WhatsApp number";
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Validation for Step 3
  const validateStep3 = (): boolean => {
    const errs: Record<string, string> = {};
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!formData.pan_number.trim()) {
      errs.pan_number = "PAN number is required for merchant verification";
    } else if (!panRegex.test(formData.pan_number.trim().toUpperCase())) {
      errs.pan_number = "Please enter a valid 10-character PAN (e.g. ABCDE1234F)";
    }

    if (formData.payoutType === "bank") {
      if (!formData.bank_name.trim()) errs.bank_name = "Bank name is required";
      if (!formData.account_number.trim()) errs.account_number = "Account number is required";
      if (formData.account_number !== formData.confirm_account_number) {
        errs.confirm_account_number = "Account numbers do not match";
      }
      if (!formData.ifsc_code.trim() || formData.ifsc_code.length !== 11) {
        errs.ifsc_code = "Enter a valid 11-character IFSC code (e.g. SBIN0001234)";
      }
      if (!formData.account_holder.trim()) errs.account_holder = "Account holder name is required";
    } else {
      if (!formData.upi_id.trim() || !formData.upi_id.includes("@")) {
        errs.upi_id = "Please enter a valid UPI ID (e.g. name@okaxis)";
      }
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Step 4: Final Submission
  const handleSubmitApplication = async () => {
    if (!formData.agreedToTerms) {
      setSubmitError("Please accept the terms and conditions to proceed.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload: Partial<Seller> = {
        id: formData.id || undefined,
        full_name: formData.full_name.trim(),
        store_name: formData.store_name.trim(),
        display_name: formData.store_name.trim(),
        category: formData.category,
        address: `${formData.address.trim()}${formData.area ? `, ${formData.area.trim()}` : ""}`,
        city: formData.city.trim() || "Morena",
        state: formData.state.trim() || "Madhya Pradesh",
        pincode: formData.pincode.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile.trim(),
        pan_number: formData.pan_number.trim().toUpperCase(),
        gstin: formData.hasGstin ? formData.gstin.trim() : "",
        fssai_number: formData.fssai_number.trim(),
        bank_name: formData.payoutType === "bank" ? formData.bank_name.trim() : "UPI Linked",
        account_number: formData.payoutType === "bank" ? formData.account_number.trim() : "",
        ifsc_code: formData.payoutType === "bank" ? formData.ifsc_code.trim().toUpperCase() : "",
        account_holder: formData.payoutType === "bank" ? formData.account_holder.trim() : formData.full_name.trim(),
        upi_id: formData.payoutType === "upi" ? formData.upi_id.trim() : formData.upi_id.trim(),
      };

      const saved = await saveSellerApplication(payload);
      const sellerId = saved?.seller?.id || formData.id || 1;
      const res = await submitSellerApplication(sellerId);
      if (res.success && res.seller) {
        setSubmittedSeller(res.seller);
        onSuccess(res.seller);
      } else {
        throw new Error("Submission could not be completed. Please check all details.");
      }
    } catch (err: any) {
      setSubmitError(err.message || "Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Photo/Doc Upload
  const handleDocUpload = async (docType: string, file: File) => {
    const localUrl = URL.createObjectURL(file);
    try {
      const res = await uploadSellerDocument(
        formData.id || 1,
        docType as any,
        file.name,
        localUrl,
        file
      );
      if (res.success && res.document) {
        if (docType === "pan") {
          setFormData((prev) => ({ ...prev, panDocUrl: res.document?.file_url || localUrl }));
        } else if (docType === "storefront") {
          setFormData((prev) => ({ ...prev, storePhotoUrl: res.document?.file_url || localUrl }));
        }
      }
    } catch (e) {
      console.warn("Upload fallback notice:", e);
      if (docType === "pan") {
        setFormData((prev) => ({ ...prev, panDocUrl: localUrl }));
      } else {
        setFormData((prev) => ({ ...prev, storePhotoUrl: localUrl }));
      }
    }
  };

  // ─── POST-OTP WELCOME ROADMAP (IMAGE 5 1:1 REPRODUCTION) ───
  if (showWelcomeRoadmap) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] py-6 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="w-full max-w-5xl bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Benefits & Hero Graphic */}
          <div className="lg:col-span-7 p-6 sm:p-10 bg-gradient-to-br from-[#EDE5FF]/60 via-[#F3EEFF]/40 to-white flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200">
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-[#6C2BD9] mb-2 flex items-center gap-1.5">
                <span>🏪 KIRANA · MEDICAL · GENERAL STORE · AND MORE</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                Apni dukaan ko <br />
                <span className="text-[#6C2BD9]">online laayein.</span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed font-medium">
                MohallaShop par apni shop register karein aur apne aas-paas ke customers tak pahunchein.
                Apne products, prices aur offers khud manage karein.
              </p>

              {/* 0% Commission Badge */}
              <div className="mt-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                <div className="text-2xl font-black text-emerald-600 shrink-0">0%</div>
                <div>
                  <h4 className="text-xs font-bold text-emerald-950">Commission*</h4>
                  <p className="text-[10px] text-emerald-700 leading-tight mt-0.5">
                    MohallaShop par eligible orders par platform commission 0% hai.
                  </p>
                </div>
              </div>

              {/* 5 Features List */}
              <div className="mt-5 space-y-2.5">
                {[
                  { icon: "👥", title: "Apne aas-paas ke customers tak pahunchein", desc: "Aapki area ke customers aapki shop se direct order kar sakte hain." },
                  { icon: "📦", title: "Products aur prices khud manage karein", desc: "Naye products add karein, stock update karein, offers lagayein." },
                  { icon: "📋", title: "Orders aur stock ek hi jagah sambhalein", desc: "New orders, stock status aur delivery ka poora control." },
                  { icon: "📢", title: "Apni shop ke offers customers ko dikhaayein", desc: "Festive offers, combo deals aur discounts aasaani se promote karein." },
                  { icon: "📊", title: "Sales aur payouts ka status check karein", desc: "Har order ki earning aur bank transfer ka status dekhein." },
                ].map((f, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs">
                    <span className="text-sm shrink-0 mt-0.5">{f.icon}</span>
                    <div>
                      <div className="font-bold text-slate-900">{f.title}</div>
                      <div className="text-[10px] text-slate-500">{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Store Categories preview at bottom */}
            <div className="mt-6 pt-4 border-t border-purple-100">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block mb-2">
                Kaun si shops register kar sakte hain?
              </span>
              <div className="flex flex-wrap gap-2 text-[10px] font-semibold text-slate-700">
                <span className="px-2 py-1 rounded-lg bg-white border border-purple-100 shadow-2xs">🍎 Kirana Store</span>
                <span className="px-2 py-1 rounded-lg bg-white border border-purple-100 shadow-2xs">💊 Medical Store</span>
                <span className="px-2 py-1 rounded-lg bg-white border border-purple-100 shadow-2xs">🧴 General Store</span>
                <span className="px-2 py-1 rounded-lg bg-white border border-purple-100 shadow-2xs">🥦 Fruits & Veg</span>
                <span className="px-2 py-1 rounded-lg bg-white border border-purple-100 shadow-2xs">🥖 Bakery</span>
              </div>
            </div>
          </div>

          {/* Right Column: 4-Step Checklist & Action Button */}
          <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between bg-white">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Chaliye, aapki shop shuru karte hain.
              </h2>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Bas 4 steps mein registration complete karein.
              </p>

              {/* 4 Steps Vertical Stepper Roadmap */}
              <div className="mt-8 space-y-6 relative">
                {/* Connecting line */}
                <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-slate-200 -z-0" />

                {/* Step 1 */}
                <div className="relative z-10 flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-full bg-[#6C2BD9] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                    ✓
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">1. Mobile number verify karein</h4>
                    <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                      ✓ Successfully verified ({identifier})
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="relative z-10 flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 border border-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                    2
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">2. Shop ki details bharein</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Shop name, address aur category ki jankari dein.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="relative z-10 flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 border border-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                    3
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">3. Zaroori documents aur payout details add karein</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      ID proofs, bank details aur jo bhi document applicable ho.
                    </p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="relative z-10 flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 border border-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                    4
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">4. Details check karke submit karein</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Sab kuch ek baar check karein aur registration submit karein.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-8 pt-6 border-t border-slate-100 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setShowWelcomeRoadmap(false);
                  setCurrentStep(2);
                }}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-sm shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Continue</span>
                <span>→</span>
              </button>

              <div className="text-center text-[10px] text-slate-400 font-medium flex items-center justify-center gap-1.5">
                <span>🔒</span>
                <span>Aapki details secure tarike se handle ki jayengi.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── FINAL SUBMISSION SUCCESS SCREEN ───
  if (submittedSeller) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] py-12 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl mx-auto">
            ✓
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Application Submitted Successfully!
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Thank you, <strong className="text-slate-800">{formData.full_name}</strong>. Your shop{" "}
            <strong className="text-[#5B21F5]">{formData.store_name}</strong> has been registered.
            Our team is reviewing your documents and will approve your store within 24 hours.
          </p>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1">
            <div className="text-slate-500">Application Reference ID:</div>
            <div className="font-mono font-bold text-slate-900 text-sm">
              #MS-REG-{formData.pincode}-{formData.id || Math.floor(1000 + Math.random() * 9000)}
            </div>
            <div className="text-[10px] text-emerald-600 font-semibold pt-1">
              ● Status: Under Verification
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onSuccess(submittedSeller)}
              className="w-full py-3 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              Go to Application Status →
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Back to MohallaShop
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isStep1Done = Boolean(isPhoneVerified || initialSeller?.id);
  const isStep2Done = Boolean(
    formData.full_name.trim() &&
    formData.store_name.trim() &&
    formData.category &&
    formData.address.trim() &&
    formData.pincode.trim().length === 6 &&
    formData.mobile.trim().length >= 10
  );
  const isStep3Done = Boolean(
    formData.pan_number.trim().length === 10 &&
    (formData.payoutType === "bank"
      ? formData.bank_name.trim() &&
        formData.account_number.trim() &&
        formData.account_number === formData.confirm_account_number &&
        formData.ifsc_code.trim().length === 11 &&
        formData.account_holder.trim()
      : formData.upi_id.trim() && formData.upi_id.includes("@"))
  );
  const isStep4Done = Boolean(formData.agreedToTerms);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans antialiased py-6 px-3 sm:px-6 lg:px-8 w-full">
      {/* ── TOP HEADER (FULL WIDTH) ── */}
      <div className="w-full mb-6">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (currentStep > 1) setCurrentStep((prev) => prev - 1);
                else onExit();
              }}
              className="p-2 rounded-xl border border-slate-200 hover:bg-white text-slate-600 transition-colors cursor-pointer text-xs font-bold"
              title="Back"
            >
              ← Back
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#5B21F5] text-white flex items-center justify-center font-black text-sm">
                M
              </div>
              <div>
                <span className="font-black text-sm text-slate-900 tracking-tight block">
                  MohallaShop Seller Registration
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  Hyperlocal Store Onboarding Portal
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="text-xs font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            Exit Registration
          </button>
        </div>
      </div>

      {/* ── TWO-COLUMN WORKSPACE: LEFT STEPPER SIDEBAR + RIGHT FORM ── */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR: 4 STEPS (Blue Theme) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
          <div className="bg-gradient-to-b from-[#1E3A8A] via-[#1D4ED8] to-[#172554] rounded-3xl border border-blue-500/30 p-5 shadow-xl text-white space-y-4">
            <div className="flex items-center justify-between border-b border-blue-400/20 pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-white">Registration Steps</h3>
                <p className="text-[10px] text-blue-200">Complete all 4 sections to launch</p>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold backdrop-blur-xs">
                Step {currentStep} of 4
              </span>
            </div>

            {/* Stepper items */}
            <nav className="space-y-2">
              {[
                {
                  step: 1,
                  title: "1. Phone / Email Verification",
                  desc: "OTP verified owner account",
                  done: isStep1Done,
                },
                {
                  step: 2,
                  title: "2. Shop & Owner Details",
                  desc: "Store name, category & location",
                  done: isStep2Done,
                },
                {
                  step: 3,
                  title: "3. Documents & Payout Details",
                  desc: "PAN & Bank / UPI for settlements",
                  done: isStep3Done,
                },
                {
                  step: 4,
                  title: "4. Review & Submit Application",
                  desc: "Merchant terms & final verification",
                  done: isStep4Done,
                },
              ].map((s) => {
                const isActive = currentStep === s.step;
                const isDone = s.done;

                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setCurrentStep(s.step)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isActive
                        ? "border-white bg-white text-slate-900 shadow-md"
                        : isDone
                        ? "border-white/20 bg-white/10 hover:bg-white/15 text-white backdrop-blur-xs"
                        : "border-white/10 bg-white/5 hover:bg-white/10 text-white/90"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-all ${
                        isActive
                          ? "bg-[#1D4ED8] text-white shadow-2xs"
                          : isDone
                          ? "bg-emerald-500 text-white shadow-2xs"
                          : "bg-white/15 text-blue-100"
                      }`}
                    >
                      {isDone ? "✓" : s.step}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4
                          className={`text-xs font-bold truncate ${
                            isActive
                              ? "text-[#1E3A8A]"
                              : isDone
                              ? "text-white"
                              : "text-white"
                          }`}
                        >
                          {s.title}
                        </h4>
                        {isDone ? (
                          <span className="text-[9px] font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 px-1.5 py-0.5 rounded-md shrink-0">
                            Done
                          </span>
                        ) : isActive ? (
                          <span className="text-[9px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded-md shrink-0">
                            Active
                          </span>
                        ) : (
                          <span className="text-[9px] font-medium text-blue-200/70 shrink-0">
                            Pending
                          </span>
                        )}
                      </div>
                      <p className={`text-[10px] mt-0.5 leading-snug ${isActive ? "text-slate-600" : "text-blue-200"}`}>
                        {s.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </nav>

            {/* Assistance card in sidebar */}
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 text-white space-y-1.5 text-xs backdrop-blur-xs">
              <div className="flex items-center gap-1.5 font-bold text-white">
                <span>💬</span>
                <span>Need registration help?</span>
              </div>
              <p className="text-[11px] text-blue-100 leading-snug">
                Call seller support at <strong className="text-white font-bold">+91 91799 44321</strong> or WhatsApp us for instant doorstep onboarding assistance.
              </p>
            </div>
          </div>
        </aside>

        {/* RIGHT WORKSPACE: ACTIVE STEP FORM (Col 8, Full Width) */}
        <main className="lg:col-span-8 w-full space-y-4">
          {/* ── STEP 1: MOBILE NUMBER & OTP ── */}
          {currentStep === 1 && (
            <div className="w-full bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 animate-in fade-in duration-150">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#5B21F5] flex items-center justify-center text-xl font-black mx-auto mb-3">
              📱
            </div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Verify Your Phone / Email
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              We&apos;ll send a 6-digit verification code to register your store
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              ⚠️ {authError}
            </div>
          )}

          {otpMessage && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-medium">
              ✓ {otpMessage}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1.5">
                  Mobile Number or Email ID *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter 10-digit mobile or email address"
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:outline-none focus:border-[#5B21F5] text-xs font-semibold text-slate-900 placeholder-slate-400 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSendingOtp || !identifier.trim()}
                className="w-full py-3.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSendingOtp ? "Sending OTP..." : "Get OTP →"}
              </button>

              <div className="text-center text-[10px] text-slate-400 font-medium">
                By continuing, you agree to MohallaShop&apos;s Merchant Terms &amp; Conditions
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-800">
                    Enter 6-Digit OTP *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp("");
                    }}
                    className="text-[11px] font-bold text-[#5B21F5] hover:underline cursor-pointer"
                  >
                    Edit {identifier}
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit OTP"
                  autoFocus
                  required
                  className="w-full px-4 py-3 text-center text-lg tracking-widest font-black rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white focus:bg-white focus:outline-none focus:border-[#5B21F5] text-slate-900 transition-all"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  {otpTimer > 0 ? `Resend code in ${otpTimer}s` : "Didn't receive code?"}
                </span>
                <button
                  type="button"
                  disabled={otpTimer > 0 || isSendingOtp}
                  onClick={() => handleSendOtp()}
                  className="font-bold text-[#5B21F5] hover:underline disabled:opacity-40 cursor-pointer"
                >
                  Resend OTP
                </button>
              </div>

              <button
                type="submit"
                disabled={isVerifying || otp.length < 4}
                className="w-full py-3.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {isVerifying ? "Verifying..." : "Verify & Continue →"}
              </button>
            </form>
          )}
        </div>
      )}

      {/* ── STEP 2: SHOP & OWNER DETAILS (MATCHING SWIGGY SCREEN 3 & 4) ── */}
      {currentStep === 2 && (
        <div className="w-full space-y-4 animate-in fade-in duration-150">
          {/* Section 1: Basic Details (Image 3) */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="text-xl">🏪</span>
              <div>
                <h3 className="font-black text-sm text-slate-900">Basic Details</h3>
                <p className="text-[11px] text-slate-500">Shop name, category and business address</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Owner's Full Name */}
              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Owner&apos;s Full Name *
                </label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="e.g. Ramesh Kumar Sharma"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                    fieldErrors.full_name ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                  }`}
                />
                {fieldErrors.full_name && (
                  <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.full_name}</p>
                )}
              </div>

              {/* Shop Name */}
              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Shop Name *
                </label>
                <input
                  type="text"
                  value={formData.store_name}
                  onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
                  placeholder="e.g. Sharma Kirana & General Store"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                    fieldErrors.store_name ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                  }`}
                />
                {fieldErrors.store_name && (
                  <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.store_name}</p>
                )}
              </div>

              {/* Business Category Selection */}
              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1.5">
                  Shop Category *
                </label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: cat })}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        formData.category === cat
                          ? "bg-[#5B21F5] text-white shadow-2xs"
                          : "bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Address Fields */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <label className="text-xs font-bold text-slate-800 block">
                  Shop Physical Address *
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Shop No., Market / Building Name, Street"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                    fieldErrors.address ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                  }`}
                />

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    placeholder="Area / Landmark"
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                  />
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="City (Morena)"
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                  />
                  <input
                    type="text"
                    value={formData.pincode}
                    maxLength={6}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, "") })}
                    placeholder="PIN Code (476001)"
                    className={`px-3.5 py-2 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                      fieldErrors.pincode ? "border-rose-400" : "border-slate-200"
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Owner Contact Details (Image 4) */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-black text-sm text-slate-900">Owner Contact Details</h3>
              <p className="text-[11px] text-slate-500">
                To get updates on orders, customer inquiries, and daily earnings
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. store@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  You will receive merchant notifications on this ID
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Mobile Number *
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    ✓ Verified
                  </span>
                </div>
              </div>

              {/* WhatsApp Preferences Radio (Image 4) */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <span className="text-[11px] font-semibold text-slate-600 block">
                  Provide your WhatsApp number to get insights on ratings, orders, etc:
                </span>
                <div className="flex flex-col sm:flex-row gap-3">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-800">
                    <input
                      type="radio"
                      name="whatsappOption"
                      checked={formData.whatsappType === "same"}
                      onChange={() => setFormData({ ...formData, whatsappType: "same" })}
                      className="accent-[#5B21F5]"
                    />
                    <span>My WhatsApp number is same as above</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-800">
                    <input
                      type="radio"
                      name="whatsappOption"
                      checked={formData.whatsappType === "different"}
                      onChange={() => setFormData({ ...formData, whatsappType: "different" })}
                      className="accent-[#5B21F5]"
                    />
                    <span>I have a different WhatsApp number</span>
                  </label>
                </div>

                {formData.whatsappType === "different" && (
                  <div className="pt-2">
                    <input
                      type="tel"
                      value={formData.whatsappNumber}
                      onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                      placeholder="Enter WhatsApp mobile number"
                      className="w-full sm:w-80 px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-white cursor-pointer"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (validateStep2()) {
                  setCurrentStep(3);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="px-8 py-3 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer"
            >
              Continue to Documents &amp; Payout →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 3: DOCUMENTS & PAYOUT DETAILS ── */}
      {currentStep === 3 && (
        <div className="w-full space-y-4 animate-in fade-in duration-150">
          {/* Card 1: Identity & Legal Docs */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-black text-sm text-slate-900">Identity &amp; Business Documents</h3>
              <p className="text-[11px] text-slate-500">Government ID &amp; optional store verification proof</p>
            </div>

            <div className="space-y-4">
              {/* PAN Number & Upload */}
              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Permanent Account Number (PAN) *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    maxLength={10}
                    value={formData.pan_number}
                    onChange={(e) => setFormData({ ...formData, pan_number: e.target.value.toUpperCase() })}
                    placeholder="e.g. ABCDE1234F"
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#5B21F5] uppercase ${
                      fieldErrors.pan_number ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                    }`}
                  />

                  {/* PAN Card Upload */}
                  <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-purple-300 bg-purple-50/50 hover:bg-purple-50 text-xs font-bold text-[#5B21F5] cursor-pointer transition-colors truncate">
                    <span>📷</span>
                    <span>{formData.panDocUrl ? "✓ PAN Photo Uploaded" : "Upload PAN Card Photo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleDocUpload("pan", file);
                      }}
                    />
                  </label>
                </div>
                {fieldErrors.pan_number && (
                  <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.pan_number}</p>
                )}
              </div>

              {/* GSTIN & FSSAI (Optional) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">
                    GSTIN Number (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase(), hasGstin: true })}
                    placeholder="15-digit GSTIN (if registered)"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs uppercase text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">
                    FSSAI Number (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={14}
                    value={formData.fssai_number}
                    onChange={(e) => setFormData({ ...formData, fssai_number: e.target.value })}
                    placeholder="14-digit FSSAI License"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>
              </div>

              {/* Storefront Photo Upload */}
              <div className="pt-2">
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Storefront Photo (Signboard Visible)
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl border border-dashed border-slate-300 hover:border-[#5B21F5] bg-slate-50 cursor-pointer transition-colors">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <span>🏬</span>
                    <span>
                      {formData.storePhotoUrl ? "✓ Storefront Photo Attached" : "Click to take photo or upload storefront image"}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-[#5B21F5]">
                    Browse
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleDocUpload("storefront", file);
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Card 2: Bank Payout Settlement Details */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-sm text-slate-900">Daily Payout Settlement</h3>
                <p className="text-[11px] text-slate-500">Your store earnings are transferred daily</p>
              </div>

              {/* Payout Type Toggle */}
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, payoutType: "bank" })}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    formData.payoutType === "bank" ? "bg-white text-[#5B21F5] shadow-xs" : "text-slate-500"
                  }`}
                >
                  Bank Account
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, payoutType: "upi" })}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    formData.payoutType === "upi" ? "bg-white text-[#5B21F5] shadow-xs" : "text-slate-500"
                  }`}
                >
                  UPI ID
                </button>
              </div>
            </div>

            {formData.payoutType === "bank" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">Bank Name *</label>
                  <input
                    type="text"
                    value={formData.bank_name}
                    onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                    placeholder="e.g. State Bank of India, HDFC"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">Account Holder Name *</label>
                  <input
                    type="text"
                    value={formData.account_holder}
                    onChange={(e) => setFormData({ ...formData, account_holder: e.target.value })}
                    placeholder="Name printed on passbook"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">Bank Account Number *</label>
                  <input
                    type="password"
                    value={formData.account_number}
                    onChange={(e) => setFormData({ ...formData, account_number: e.target.value })}
                    placeholder="Account number"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">Confirm Account Number *</label>
                  <input
                    type="text"
                    value={formData.confirm_account_number}
                    onChange={(e) => setFormData({ ...formData, confirm_account_number: e.target.value })}
                    placeholder="Re-enter account number"
                    className={`w-full px-3.5 py-2 text-xs rounded-xl border text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                      fieldErrors.confirm_account_number ? "border-rose-400" : "border-slate-200"
                    }`}
                  />
                  {fieldErrors.confirm_account_number && (
                    <p className="text-[10px] text-rose-600 mt-0.5">{fieldErrors.confirm_account_number}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-800 block mb-1">IFSC Code *</label>
                  <input
                    type="text"
                    maxLength={11}
                    value={formData.ifsc_code}
                    onChange={(e) => setFormData({ ...formData, ifsc_code: e.target.value.toUpperCase() })}
                    placeholder="e.g. SBIN0001234"
                    className="w-full sm:w-64 px-3.5 py-2 text-xs font-mono uppercase rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                  />
                  {fieldErrors.ifsc_code && (
                    <p className="text-[10px] text-rose-600 mt-0.5">{fieldErrors.ifsc_code}</p>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Settlement UPI ID *
                </label>
                <input
                  type="text"
                  value={formData.upi_id}
                  onChange={(e) => setFormData({ ...formData, upi_id: e.target.value })}
                  placeholder="e.g. 9826011223@paytm or store@okaxis"
                  className="w-full sm:w-96 px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                />
                {fieldErrors.upi_id && (
                  <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.upi_id}</p>
                )}
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Daily earnings will be credited directly to your UPI-linked bank account
                </span>
              </div>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-white cursor-pointer"
            >
              ← Back to Step 2
            </button>
            <button
              type="button"
              onClick={() => {
                if (validateStep3()) {
                  setCurrentStep(4);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="px-8 py-3 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer"
            >
              Review &amp; Submit Application →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP 4: REVIEW & SUBMIT ── */}
      {currentStep === 4 && (
        <div className="w-full space-y-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Review Your Store Registration
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Please verify all details before submitting for merchant review
              </p>
            </div>

            {submitError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                ⚠️ {submitError}
              </div>
            )}

            {/* Summary Cards with Edit buttons */}
            <div className="space-y-3">
              {/* Card 1: Owner & Contact */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">
                    1. Owner &amp; Contact Details
                  </div>
                  <div className="text-sm font-bold text-slate-900">{formData.full_name}</div>
                  <div className="text-xs text-slate-600">
                    Phone: +91 {formData.mobile} · Email: {formData.email || "Not specified"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                >
                  Edit
                </button>
              </div>

              {/* Card 2: Shop & Location */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">
                    2. Shop &amp; Location Details
                  </div>
                  <div className="text-sm font-bold text-slate-900">{formData.store_name}</div>
                  <div className="text-xs text-slate-600">
                    Category: <strong className="text-slate-800">{formData.category}</strong>
                  </div>
                  <div className="text-xs text-slate-600">
                    Address: {formData.address}{formData.area ? `, ${formData.area}` : ""}, {formData.city} - {formData.pincode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                >
                  Edit
                </button>
              </div>

              {/* Card 3: Documents & PAN */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">
                    3. Identity &amp; Tax Documents
                  </div>
                  <div className="text-xs text-slate-800">
                    PAN: <span className="font-mono font-bold">{formData.pan_number}</span> ·{" "}
                    {formData.panDocUrl ? "Photo attached ✓" : "Photo pending"}
                  </div>
                  {formData.gstin && (
                    <div className="text-xs text-slate-600">GSTIN: {formData.gstin}</div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                >
                  Edit
                </button>
              </div>

              {/* Card 4: Daily Settlement Details */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">
                    4. Payout Settlement Details
                  </div>
                  {formData.payoutType === "bank" ? (
                    <div className="text-xs text-slate-800">
                      Bank: <strong>{formData.bank_name}</strong> · A/C: ••••{formData.account_number.slice(-4)} · IFSC: {formData.ifsc_code}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-800">
                      UPI ID: <strong>{formData.upi_id}</strong>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                >
                  Edit
                </button>
              </div>
            </div>

            {/* Terms and conditions agreement checkbox */}
            <div className="pt-3 border-t border-slate-100">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreedToTerms}
                  onChange={(e) => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                  className="mt-0.5 w-4 h-4 rounded text-[#5B21F5] accent-[#5B21F5] cursor-pointer"
                />
                <span className="text-xs text-slate-600 leading-relaxed">
                  I hereby confirm that all entered details and documents are authentic. I agree to the{" "}
                  <strong className="text-[#5B21F5]">MohallaShop Merchant Agreement</strong> and allow daily payout settlements to my registered bank / UPI account.
                </span>
              </label>
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-white cursor-pointer"
              >
                ← Back
              </button>

              <button
                type="button"
                disabled={isSubmitting || !formData.agreedToTerms}
                onClick={handleSubmitApplication}
                className="flex-1 sm:flex-initial px-8 py-3.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-black text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Submitting Application..." : "Submit Registration Application →"}
              </button>
            </div>
          </div>
        </div>
      )}
        </main>
      </div>
    </div>
  );
};

export default SellerRegistration;
