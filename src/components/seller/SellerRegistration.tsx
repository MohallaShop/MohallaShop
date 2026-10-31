import React, { useState, useEffect, useRef } from "react";
import type { Seller } from "@/types/seller";
import {
  saveSellerApplication,
  submitSellerApplication,
  uploadSellerDocument,
  getStoredRegistrationSession,
  setStoredRegistrationSession,
  verifyRegistrationSession,
  sendSellerRegistrationOtp,
  verifySellerOtp,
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

const SHOP_TYPES = [
  { id: "retail", title: "Retail Kirana / Store", desc: "Standard neighborhood storefront" },
  { id: "supermarket", title: "Supermarket / Mart", desc: "Multi-aisle self-service outlet" },
  { id: "wholesale", title: "Wholesale Depot", desc: "Bulk grocery & FMCG trader" },
  { id: "home", title: "Home-based / Cloud Shop", desc: "Operating from home or residential unit" },
];

const FOOD_CATEGORIES = new Set([
  "Grocery & Staples",
  "Daily Kirana",
  "Fruits & Vegetables",
  "Dairy & Fresh Bakery",
  "Sweets & Snacks",
  "General Store",
]);

const BUSINESS_ENTITY_TYPES = [
  { value: "sole_proprietorship", label: "Sole proprietorship" },
  { value: "partnership", label: "Partnership firm" },
  { value: "llp", label: "Limited liability partnership (LLP)" },
  { value: "private_limited", label: "Private limited company" },
  { value: "other", label: "Other registered entity" },
] as const;

export const SellerRegistration: React.FC<SellerRegistrationProps> = ({
  initialSeller,
  initialIdentifier = "",
  onSuccess,
  onExit,
}) => {
  // Step 1: Shop & Owner Details, Step 2: Documents & Payout, Step 3: Review & Submit
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Retrieve stored verified registration session if any
  const [regSession, setRegSession] = useState(() => getStoredRegistrationSession());

  // Form State
  const [formData, setFormData] = useState({
    id: initialSeller?.id || regSession?.sellerId || 0,
    full_name: initialSeller?.full_name || "",
    store_name: initialSeller?.store_name || "",
    category: initialSeller?.category || "Grocery & Staples",
    shop_type: (initialSeller as any)?.shop_type || "retail",
    business_entity_type: initialSeller?.business_entity_type || "sole_proprietorship",
    business_legal_name: initialSeller?.business_legal_name || "",
    address: initialSeller?.address || "",
    area: (initialSeller as any)?.area || "",
    city: initialSeller?.city || "Morena",
    state: initialSeller?.state || "Madhya Pradesh",
    pincode: initialSeller?.pincode || "476001",
    // Bound Verified Identity
    email:
      initialSeller?.email ||
      regSession?.verifiedEmail ||
      (initialIdentifier.includes("@") ? initialIdentifier : ""),
    mobile:
      initialSeller?.mobile ||
      regSession?.verifiedMobile ||
      (!initialIdentifier.includes("@") ? initialIdentifier.replace(/\D/g, "").slice(-10) : ""),
    whatsappType: "same", // "same" | "different"
    whatsappNumber: "",
    // Step 2: Documents & Tax
    pan_number: initialSeller?.pan_number || "",
    panDocUrl: "",
    hasGstin: Boolean(initialSeller?.gstin),
    gstin: initialSeller?.gstin || "",
    fssai_number: initialSeller?.fssai_number || "",
    drug_license_number: initialSeller?.drug_license_number || "",
    local_license_number: initialSeller?.local_license_number || "",
    storePhotoUrl: "",
    // Step 2: Payout
    payoutType: (initialSeller?.upi_id && !initialSeller?.account_number) ? "upi" : "bank",
    bank_name: initialSeller?.bank_name || "State Bank of India",
    account_number: initialSeller?.account_number || "",
    confirm_account_number: initialSeller?.account_number || "",
    ifsc_code: initialSeller?.ifsc_code || "",
    account_holder: initialSeller?.account_holder || initialSeller?.full_name || "",
    upi_id: initialSeller?.upi_id || "",
    // Step 3: Consent
    agreedToTerms: false,
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSeller, setSubmittedSeller] = useState<Seller | null>(null);

  // Re-verification Modal State (in case user wants to change number or session expired)
  const [showReverifyModal, setShowReverifyModal] = useState(false);
  const [reverifyIdentifier, setReverifyIdentifier] = useState("");
  const [reverifyStep, setReverifyStep] = useState<"identifier" | "otp">("identifier");
  const [reverifyOtp, setReverifyOtp] = useState("");
  const [reverifyLoading, setReverifyLoading] = useState(false);
  const [reverifyError, setReverifyError] = useState<string | null>(null);
  const [reverifyCountdown, setReverifyCountdown] = useState(0);
  const workspaceRef = useRef<HTMLElement>(null);

  // Sync session on mount and ensure identity fields are populated
  useEffect(() => {
    const active = getStoredRegistrationSession();
    if (active) {
      setRegSession(active);
      setFormData((prev) => ({
        ...prev,
        mobile: prev.mobile || active.verifiedMobile || "",
        email: prev.email || active.verifiedEmail || "",
        id: prev.id || active.sellerId || 0,
      }));
    }
  }, []);

  // Re-verify Countdown Timer
  useEffect(() => {
    if (reverifyCountdown <= 0) return;
    const timer = setInterval(() => {
      setReverifyCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [reverifyCountdown]);

  // Validation for Step 1
  const validateStep1 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.full_name.trim()) errs.full_name = "Owner's full name is required";
    if (!formData.store_name.trim()) errs.store_name = "Shop name is required";
    if (!formData.category) errs.category = "Please select a shop category";
    if (!formData.address.trim()) errs.address = "Shop physical address is required";
    if (!/^\d{6}$/.test(formData.pincode.trim())) {
      errs.pincode = "Enter a valid 6-digit PIN code (e.g. 476001)";
    }
    if (!formData.mobile.trim() && !formData.email.trim()) {
      errs.mobile = "Verified mobile number or email is required";
    }
    if (formData.whatsappType === "different" && !formData.whatsappNumber.trim()) {
      errs.whatsappNumber = "Enter your alternate WhatsApp number";
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Validation for Step 2
  const validateStep2 = (): boolean => {
    const errs: Record<string, string> = {};
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    const cleanPan = formData.pan_number.trim().toUpperCase();

    if (
      formData.business_entity_type !== "sole_proprietorship" &&
      !formData.business_legal_name.trim()
    ) {
      errs.business_legal_name = "Registered legal business name is required";
    }

    if (!cleanPan) {
      errs.pan_number = "PAN number is required for business verification";
    } else if (!panRegex.test(cleanPan)) {
      errs.pan_number = "Enter a valid 10-character PAN (e.g. ABCDE1234F)";
    }

    if (formData.hasGstin && !formData.gstin.trim()) {
      errs.gstin = "Enter your GSTIN if your business is GST registered";
    } else if (formData.hasGstin) {
      const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
      if (!gstinRegex.test(formData.gstin.trim().toUpperCase())) {
        errs.gstin = "Enter a valid 15-character GSTIN (e.g. 23AAAAA0000A1Z5)";
      }
    }

    if (FOOD_CATEGORIES.has(formData.category)) {
      if (!/^\d{14}$/.test(formData.fssai_number.trim())) {
        errs.fssai_number = "Enter the 14-digit FSSAI registration or licence number";
      }
    }

    if (formData.category === "Pharmacy & Medical" && !formData.drug_license_number.trim()) {
      errs.drug_license_number = "Retail drug licence number is required for pharmacies";
    }

    if (formData.payoutType === "bank") {
      if (!formData.bank_name.trim()) errs.bank_name = "Bank name is required";
      if (!formData.account_number.trim()) errs.account_number = "Account number is required";
      if (formData.account_number.trim() !== formData.confirm_account_number.trim()) {
        errs.confirm_account_number = "Account numbers do not match";
      }
      const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
      const cleanIfsc = formData.ifsc_code.trim().toUpperCase();
      if (!cleanIfsc || !ifscRegex.test(cleanIfsc)) {
        errs.ifsc_code = "Enter a valid 11-character IFSC code (e.g. SBIN0001234)";
      }
      if (!formData.account_holder.trim()) errs.account_holder = "Account holder name is required";
    } else {
      if (!formData.upi_id.trim() || !formData.upi_id.includes("@")) {
        errs.upi_id = "Please enter a valid UPI ID (e.g. merchant@okhdfcbank)";
      }
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Auto-Save Draft to Backend
  const autoSaveDraft = async () => {
    setIsAutoSaving(true);
    try {
      const payload: Partial<Seller> = {
        id: formData.id || undefined,
        full_name: formData.full_name.trim(),
        store_name: formData.store_name.trim(),
        category: formData.category,
        business_entity_type: formData.business_entity_type,
        business_legal_name:
          formData.business_entity_type === "sole_proprietorship"
            ? ""
            : formData.business_legal_name.trim(),
        address: `${formData.address.trim()}${formData.area ? `, ${formData.area.trim()}` : ""}`,
        city: formData.city.trim() || "Morena",
        state: formData.state.trim() || "Madhya Pradesh",
        pincode: formData.pincode.trim(),
        mobile: formData.mobile.trim(),
        email: formData.email.trim() || undefined,
        pan_number: formData.pan_number.trim().toUpperCase() || undefined,
        gstin: formData.hasGstin ? formData.gstin.trim().toUpperCase() : undefined,
        fssai_number: formData.fssai_number.trim() || undefined,
        drug_license_number: formData.drug_license_number.trim() || undefined,
        local_license_number: formData.local_license_number.trim() || undefined,
        bank_name: formData.payoutType === "bank" ? formData.bank_name.trim() : "UPI Linked",
        account_number: formData.payoutType === "bank" ? formData.account_number.trim() : undefined,
        ifsc_code: formData.payoutType === "bank" ? formData.ifsc_code.trim().toUpperCase() : undefined,
        account_holder: formData.payoutType === "bank" ? formData.account_holder.trim() : formData.full_name.trim(),
        upi_id: formData.payoutType === "upi" ? formData.upi_id.trim() : undefined,
        step_progress: currentStep,
      };

      const res = await saveSellerApplication(payload);
      if (res?.seller?.id && !formData.id) {
        setFormData((prev) => ({ ...prev, id: res.seller.id }));
      }
    } catch (err: any) {
      if (err.message && err.message.includes("session expired")) {
        setShowReverifyModal(true);
      }
      console.warn("Auto-save notice:", err.message);
    } finally {
      setIsAutoSaving(false);
    }
  };

  // Navigation handlers
  const scrollToTop = () => {
    if (window.innerWidth >= 1024) {
      workspaceRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleProceedToStep2 = async () => {
    if (!validateStep1()) {
      scrollToTop();
      return;
    }
    await autoSaveDraft();
    setCurrentStep(2);
    scrollToTop();
  };

  const handleProceedToStep3 = async () => {
    if (!validateStep2()) {
      scrollToTop();
      return;
    }
    await autoSaveDraft();
    setCurrentStep(3);
    scrollToTop();
  };

  // Step 3: Final Submission
  const handleSubmitApplication = async () => {
    if (!formData.agreedToTerms) {
      setSubmitError("Please accept the merchant partner terms and conditions to proceed.");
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
        business_entity_type: formData.business_entity_type,
        business_legal_name:
          formData.business_entity_type === "sole_proprietorship"
            ? ""
            : formData.business_legal_name.trim(),
        address: `${formData.address.trim()}${formData.area ? `, ${formData.area.trim()}` : ""}`,
        city: formData.city.trim() || "Morena",
        state: formData.state.trim() || "Madhya Pradesh",
        pincode: formData.pincode.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile.trim(),
        pan_number: formData.pan_number.trim().toUpperCase(),
        gstin: formData.hasGstin ? formData.gstin.trim() : "",
        fssai_number: formData.fssai_number.trim(),
        drug_license_number: formData.drug_license_number.trim(),
        local_license_number: formData.local_license_number.trim(),
        bank_name: formData.payoutType === "bank" ? formData.bank_name.trim() : "UPI Linked",
        account_number: formData.payoutType === "bank" ? formData.account_number.trim() : "",
        ifsc_code: formData.payoutType === "bank" ? formData.ifsc_code.trim().toUpperCase() : "",
        account_holder: formData.payoutType === "bank" ? formData.account_holder.trim() : formData.full_name.trim(),
        upi_id: formData.payoutType === "upi" ? formData.upi_id.trim() : "",
        step_progress: 9,
      };

      const saved = await saveSellerApplication(payload);
      const sellerId = saved?.seller?.id || formData.id || 1;
      const res = await submitSellerApplication(sellerId);

      if (res.success && res.seller) {
        setSubmittedSeller(res.seller);
        onSuccess(res.seller);
      } else {
        throw new Error("Application submission could not be completed. Please review all fields.");
      }
    } catch (err: any) {
      if (err.message && err.message.includes("session expired")) {
        setShowReverifyModal(true);
        setSubmitError("Your verification session expired. Please verify OTP to complete registration.");
      } else {
        setSubmitError(err.message || "Failed to submit application. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Document Upload Handlers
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

  // Re-verification OTP Handlers
  const handleSendReverifyOtp = async () => {
    setReverifyError(null);
    const clean = reverifyIdentifier.trim();
    if (!clean) {
      setReverifyError("Please enter your 10-digit mobile number or email.");
      return;
    }

    setReverifyLoading(true);
    try {
      const res = await sendSellerRegistrationOtp(clean);
      if (res.success) {
        setReverifyStep("otp");
        setReverifyCountdown(60);
        if (res.testOtp) setReverifyOtp(res.testOtp);
      } else {
        setReverifyError(res.message || "Failed to send verification code.");
      }
    } catch (err: any) {
      setReverifyError(err.message || "Failed to send verification code.");
    } finally {
      setReverifyLoading(false);
    }
  };

  const handleConfirmReverifyOtp = async () => {
    setReverifyError(null);
    const cleanOtp = reverifyOtp.trim();
    if (cleanOtp.length < 4) {
      setReverifyError("Please enter the complete OTP code.");
      return;
    }

    setReverifyLoading(true);
    try {
      const res = await verifySellerOtp(reverifyIdentifier.trim(), cleanOtp, "register");
      if (res.success) {
        const isEmail = reverifyIdentifier.includes("@");
        setFormData((prev) => ({
          ...prev,
          mobile: isEmail ? prev.mobile : reverifyIdentifier.replace(/\D/g, "").slice(-10),
          email: isEmail ? reverifyIdentifier.trim().toLowerCase() : prev.email,
        }));
        if (res.registrationToken) {
          setRegSession({
            token: res.registrationToken,
            verifiedMobile: isEmail ? undefined : reverifyIdentifier.replace(/\D/g, "").slice(-10),
            verifiedEmail: isEmail ? reverifyIdentifier.trim().toLowerCase() : undefined,
            verifiedIdentifier: reverifyIdentifier.trim(),
            sellerId: res.seller?.id || formData.id,
            expiresAt: res.expiresAt || (Date.now() + 30 * 60 * 1000),
          });
        }
        setShowReverifyModal(false);
        setReverifyStep("identifier");
        setReverifyOtp("");
      } else {
        setReverifyError("Invalid verification code. Please check and try again.");
      }
    } catch (err: any) {
      setReverifyError(err.message || "Verification failed. Please try again.");
    } finally {
      setReverifyLoading(false);
    }
  };

  // Step Completion Checks
  const isStep1Done = Boolean(
    formData.full_name.trim() &&
    formData.store_name.trim() &&
    formData.category &&
    formData.address.trim() &&
    /^\d{6}$/.test(formData.pincode.trim()) &&
    (formData.mobile.trim() || formData.email.trim())
  );

  const isStep2Done = Boolean(
    /^[A-Z]{5}\d{4}[A-Z]$/.test(formData.pan_number.trim().toUpperCase()) &&
    (formData.business_entity_type === "sole_proprietorship" ||
      formData.business_legal_name.trim()) &&
    (!FOOD_CATEGORIES.has(formData.category) || /^\d{14}$/.test(formData.fssai_number.trim())) &&
    (formData.category !== "Pharmacy & Medical" || formData.drug_license_number.trim()) &&
    (!formData.hasGstin ||
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(
        formData.gstin.trim().toUpperCase()
      )) &&
    (formData.payoutType === "bank"
      ? formData.bank_name.trim() &&
        formData.account_number.trim() &&
        formData.account_number === formData.confirm_account_number &&
        formData.ifsc_code.trim().length === 11 &&
        formData.account_holder.trim()
      : formData.upi_id.trim() && formData.upi_id.includes("@"))
  );

  const isStep3Done = Boolean(formData.agreedToTerms);

  const stepsList = [
    {
      step: 1 as const,
      title: "1. Shop & Owner Details",
      desc: "Store name, category & location",
      done: isStep1Done,
    },
    {
      step: 2 as const,
      title: "2. Documents & Payout Details",
      desc: "PAN, Bank / UPI for settlements",
      done: isStep2Done,
    },
    {
      step: 3 as const,
      title: "3. Review & Submit Application",
      desc: "Merchant terms & final verification",
      done: isStep3Done,
    },
  ];

  // ─── FINAL SUBMISSION SUCCESS SCREEN ───
  if (submittedSeller) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] py-12 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl text-center space-y-4 animate-in fade-in duration-200">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-3xl mx-auto shadow-inner">
            ✓
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Application Submitted Successfully!
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Thank you, <strong className="text-slate-800">{formData.full_name}</strong>. Your shop{" "}
            <strong className="text-[#5B21F5]">{formData.store_name}</strong> has been registered.
            Our compliance team is reviewing your details and will verify your store within 24 hours.
          </p>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1">
            <div className="text-slate-500 font-medium">Application Reference ID:</div>
            <div className="font-mono font-black text-slate-900 text-sm">
              #MS-REG-{formData.pincode}-{formData.id || Math.floor(1000 + Math.random() * 9000)}
            </div>
            <div className="text-[10px] text-emerald-600 font-bold pt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Status: Under Verification (KYC Queue)
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onSuccess(submittedSeller)}
              className="w-full py-3 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer"
            >
              Track Application Status →
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Back to MohallaShop
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="seller-registration-shell min-h-screen w-full bg-[#F8FAFC] text-[#0F172A] font-sans antialiased flex flex-col lg:flex-row overflow-x-hidden">
      {/* ── DESKTOP FULL-HEIGHT SIDEBAR (lg:flex) ── */}
      <aside className="seller-registration-sidebar hidden lg:flex w-80 xl:w-88 min-h-screen bg-gradient-to-b from-[#0B0F19] via-[#111827] to-[#1E1B4B] text-white p-6 sm:p-8 flex-col justify-between shrink-0 border-r border-slate-800 shadow-2xl lg:sticky lg:top-0 lg:h-screen">
        <div className="space-y-6">
          {/* MohallaShop Branding */}
          <div className="flex items-center gap-3">
            <img
              src="/mohallashop.jpg"
              alt="MohallaShop"
              className="w-10 h-10 rounded-2xl object-cover border border-white/20 shadow-md shrink-0"
            />
            <div>
              <span className="font-black text-base text-white tracking-tight block">
                MohallaShop
              </span>
              <span className="text-[11px] text-purple-300 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Seller Onboarding Portal
              </span>
            </div>
          </div>

          {/* Registration Progress Indicator */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs font-bold text-white mb-2">
              <span>Registration Progress</span>
              <span className="text-purple-300 font-extrabold">{Math.round((currentStep / 3) * 100)}%</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 transition-all duration-300 rounded-full"
                style={{ width: `${(currentStep / 3) * 100}%` }}
              ></div>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 font-medium">
              <span>Step {currentStep} of 3</span>
              <span className="text-slate-300">
                {currentStep === 1
                  ? "Shop Details"
                  : currentStep === 2
                  ? "Docs & Payout"
                  : "Review & Submit"}
              </span>
            </div>
          </div>

          {/* 3 Step Stepper Navigation */}
          <nav className="space-y-2.5">
            {stepsList.map((s) => {
              const isActive = currentStep === s.step;
              const isDone = s.done;

              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => {
                    // Allow navigating to completed or active steps
                    if (s.step === 1) setCurrentStep(1);
                    else if (s.step === 2 && isStep1Done) setCurrentStep(2);
                    else if (s.step === 3 && isStep1Done && isStep2Done) setCurrentStep(3);
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                    isActive
                      ? "border-purple-400/80 bg-white text-slate-900 shadow-lg scale-[1.01]"
                      : isDone
                      ? "border-emerald-500/30 bg-emerald-950/20 hover:bg-emerald-950/30 text-white"
                      : "border-white/10 bg-white/5 hover:bg-white/10 text-white/80"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-all ${
                      isActive
                        ? "bg-[#5B21F5] text-white shadow-sm"
                        : isDone
                        ? "bg-emerald-500 text-white shadow-sm"
                        : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {isDone ? "✓" : s.step}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4
                        className={`text-xs font-bold truncate ${
                          isActive ? "text-[#5B21F5]" : isDone ? "text-white" : "text-slate-200"
                        }`}
                      >
                        {s.title}
                      </h4>
                      {isDone ? (
                        <span className="text-[9px] font-bold text-emerald-300 bg-emerald-900/60 border border-emerald-500/40 px-1.5 py-0.5 rounded-md shrink-0">
                          Done
                        </span>
                      ) : isActive ? (
                        <span className="text-[9px] font-bold text-[#5B21F5] bg-purple-100 px-1.5 py-0.5 rounded-md shrink-0">
                          Active
                        </span>
                      ) : (
                        <span className="text-[9px] font-medium text-slate-400 shrink-0">
                          Pending
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[10px] mt-0.5 leading-snug ${
                        isActive ? "text-slate-600" : "text-slate-400"
                      }`}
                    >
                      {s.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Verified Identity Badge in Sidebar */}
          {(formData.mobile || formData.email) && (
            <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-emerald-400 text-base">🛡️</span>
                <div className="truncate">
                  <div className="text-[10px] text-emerald-300 font-semibold uppercase tracking-wide">
                    Verified Identity
                  </div>
                  <div className="font-mono text-xs font-bold text-white truncate">
                    {formData.mobile ? `+91 ${formData.mobile}` : formData.email}
                  </div>
                </div>
              </div>
              <span className="text-[9px] font-extrabold text-emerald-400 bg-emerald-900/60 border border-emerald-500/30 px-2 py-0.5 rounded-full shrink-0">
                OTP Verified
              </span>
            </div>
          )}
        </div>

        {/* Support & Assistance Card at bottom */}
        <div className="pt-6 border-t border-white/10 space-y-3">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-white space-y-2 backdrop-blur-xs">
            <div className="flex items-center gap-2 font-bold text-xs text-white">
              <span>💬</span>
              <span>Need Registration Help?</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-snug">
              Call merchant support at <strong className="text-white">+91 91799 44321</strong> or WhatsApp us for instant doorstep onboarding assistance in Morena.
            </p>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="w-full py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            ← Exit to Seller Home
          </button>
        </div>
      </aside>

      {/* ── MOBILE COMPACT TOP STEPPER (lg:hidden) ── */}
      <header className="lg:hidden w-full bg-white border-b border-slate-200 p-4 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (currentStep > 1) setCurrentStep((prev) => (prev - 1) as any);
                else onExit();
              }}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold cursor-pointer"
              title="Back"
            >
              ← Back
            </button>
            <div className="flex items-center gap-2">
              <img
                src="/mohallashop.jpg"
                alt="MohallaShop"
                className="w-7 h-7 rounded-lg object-cover"
              />
              <div>
                <span className="font-extrabold text-xs text-slate-900 block leading-tight">
                  Seller Registration
                </span>
                <span className="text-[10px] text-purple-600 font-bold">
                  Step {currentStep} of 3: {currentStep === 1 ? "Shop Details" : currentStep === 2 ? "Documents" : "Review"}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
          >
            Exit
          </button>
        </div>

        {/* Mobile Horizontal Progress Bar */}
        <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#5B21F5] to-purple-500 transition-all duration-300 rounded-full"
            style={{ width: `${(currentStep / 3) * 100}%` }}
          ></div>
        </div>
      </header>

      {/* ── MAIN REGISTRATION WORKSPACE ── */}
      <main ref={workspaceRef} className="seller-registration-workspace flex-1 w-full p-4 sm:p-6 lg:p-10 flex flex-col justify-between max-w-4xl mx-auto">
        <div className="w-full space-y-6">
          {/* Header Bar */}
          <div className="hidden lg:flex items-center justify-between border-b border-slate-200/80 pb-4">
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                {currentStep === 1 && "Step 1: Shop & Owner Details"}
                {currentStep === 2 && "Step 2: Documents & Payout Details"}
                {currentStep === 3 && "Step 3: Review & Submit Application"}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentStep === 1 && "Provide your store name, category, and physical address"}
                {currentStep === 2 && "Add your business PAN and bank account for instant daily settlements"}
                {currentStep === 3 && "Review all provided details and submit your application for KYC approval"}
              </p>
            </div>
            {isAutoSaving && (
              <span className="text-[11px] text-purple-600 font-bold flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                Auto-saving draft...
              </span>
            )}
          </div>

          {/* ── STEP 1: SHOP & OWNER DETAILS ── */}
          {currentStep === 1 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* 1. Verified Identity Card (Read-only with badge) */}
              <div className="bg-gradient-to-r from-emerald-50/80 via-teal-50/40 to-white rounded-3xl border border-emerald-200/90 p-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-sm">
                      ✓
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-xs text-emerald-950">
                          Verified Business Contact
                        </h3>
                        <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span>✓</span> Verified via OTP
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-700 mt-0.5 leading-snug">
                        Your mobile number and email are securely verified by OTP and bound to this application.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setReverifyIdentifier(formData.mobile || formData.email || "");
                      setShowReverifyModal(true);
                    }}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-900 underline self-start sm:self-center cursor-pointer shrink-0"
                  >
                    Change Number / Re-verify
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-3 border-t border-emerald-200/60">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Verified Mobile Number
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        readOnly
                        value={formData.mobile ? `+91 ${formData.mobile}` : "Not provided"}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-mono font-bold cursor-not-allowed"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600 text-xs font-bold">
                        🔒 Verified
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Verified Email Address
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        readOnly
                        value={formData.email || "store@mohallashop.in"}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-mono font-bold cursor-not-allowed"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600 text-xs font-bold">
                        🔒 Verified
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Basic Shop & Owner Information */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">🏪</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Store Profile</h3>
                    <p className="text-[11px] text-slate-500">Shop details shown to local customers</p>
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
                      Shop / Store Name *
                    </label>
                    <input
                      type="text"
                      value={formData.store_name}
                      onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
                      placeholder="e.g. Sharma Kirana & Daily Provision"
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
                      Business Category *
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
                    {fieldErrors.category && (
                      <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.category}</p>
                    )}
                  </div>

                  {/* Shop Type Selection */}
                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1.5">
                      Shop Type
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SHOP_TYPES.map((st) => (
                        <div
                          key={st.id}
                          onClick={() => setFormData({ ...formData, shop_type: st.id })}
                          className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                            formData.shop_type === st.id
                              ? "border-[#5B21F5] bg-purple-50/50 shadow-2xs"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900">{st.title}</span>
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                formData.shop_type === st.id
                                  ? "border-[#5B21F5] bg-[#5B21F5] text-white text-[10px]"
                                  : "border-slate-300"
                              }`}
                            >
                              {formData.shop_type === st.id && "✓"}
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-0.5">{st.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Physical Address Fields */}
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <label className="text-xs font-bold text-slate-800 block">
                      Shop Physical Address *
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Shop No., Market / Building Name, Street / Road"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                        fieldErrors.address ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                      }`}
                    />
                    {fieldErrors.address && (
                      <p className="text-[10px] text-rose-600">{fieldErrors.address}</p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <input
                          type="text"
                          value={formData.area}
                          onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                          placeholder="Area / Landmark (e.g. Station Road)"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          placeholder="City (Morena)"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          value={formData.pincode}
                          maxLength={6}
                          onChange={(e) =>
                            setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, "") })
                          }
                          placeholder="PIN Code (476001)"
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                            fieldErrors.pincode ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                          }`}
                        />
                        {fieldErrors.pincode && (
                          <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.pincode}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. WhatsApp Updates Configuration */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">💬</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">WhatsApp Order Alerts</h3>
                    <p className="text-[11px] text-slate-500">
                      Receive customer orders and daily payout summaries on WhatsApp
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                    <input
                      type="radio"
                      name="whatsappType"
                      checked={formData.whatsappType === "same"}
                      onChange={() => setFormData({ ...formData, whatsappType: "same" })}
                      className="text-[#5B21F5] focus:ring-[#5B21F5]"
                    />
                    <span>Same as verified mobile number ({formData.mobile ? `+91 ${formData.mobile}` : "Registered number"})</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                    <input
                      type="radio"
                      name="whatsappType"
                      checked={formData.whatsappType === "different"}
                      onChange={() => setFormData({ ...formData, whatsappType: "different" })}
                      className="text-[#5B21F5] focus:ring-[#5B21F5]"
                    />
                    <span>Use alternate WhatsApp number</span>
                  </label>

                  {formData.whatsappType === "different" && (
                    <div className="pt-2 pl-6">
                      <input
                        type="tel"
                        maxLength={10}
                        value={formData.whatsappNumber}
                        onChange={(e) =>
                          setFormData({ ...formData, whatsappNumber: e.target.value.replace(/\D/g, "") })
                        }
                        placeholder="10-digit WhatsApp number"
                        className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                      />
                      {fieldErrors.whatsappNumber && (
                        <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.whatsappNumber}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Action Button */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleProceedToStep2}
                  className="px-8 py-3.5 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center gap-2"
                >
                  <span>Continue to Documents & Payout</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2: DOCUMENTS & PAYOUT DETAILS ── */}
          {currentStep === 2 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* 1. Tax & Business Verification Documents */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">📄</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Business KYC Documents</h3>
                    <p className="text-[11px] text-slate-500">Business identity and applicable licence details</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      Business constitution *
                    </label>
                    <select
                      value={formData.business_entity_type}
                      onChange={(e) => {
                        const entity = BUSINESS_ENTITY_TYPES.find(
                          (option) => option.value === e.target.value
                        );
                        if (entity) {
                          setFormData((previous) => ({
                            ...previous,
                            business_entity_type: entity.value,
                          }));
                        }
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                    >
                      {BUSINESS_ENTITY_TYPES.map((entity) => (
                        <option key={entity.value} value={entity.value}>
                          {entity.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {formData.business_entity_type !== "sole_proprietorship" && (
                    <div>
                      <label className="text-xs font-bold text-slate-800 block mb-1">
                        Registered legal business name *
                      </label>
                      <input
                        type="text"
                        maxLength={150}
                        value={formData.business_legal_name}
                        onChange={(e) =>
                          setFormData({ ...formData, business_legal_name: e.target.value })
                        }
                        placeholder="Name as shown on PAN / incorporation records"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                          fieldErrors.business_legal_name
                            ? "border-rose-400 bg-rose-50/30"
                            : "border-slate-200"
                        }`}
                      />
                      {fieldErrors.business_legal_name && (
                        <p className="text-[10px] text-rose-600 mt-1">
                          {fieldErrors.business_legal_name}
                        </p>
                      )}
                    </div>
                  )}

                  {/* PAN Card Number */}
                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      {formData.business_entity_type === "sole_proprietorship"
                        ? "Owner PAN Card Number *"
                        : "Business PAN Card Number *"}
                    </label>
                    <input
                      type="text"
                      maxLength={10}
                      value={formData.pan_number}
                      onChange={(e) =>
                        setFormData({ ...formData, pan_number: e.target.value.toUpperCase() })
                      }
                      placeholder="e.g. ABCDE1234F"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                        fieldErrors.pan_number ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                      }`}
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Use the proprietor&apos;s PAN for a sole proprietorship; otherwise use the
                      entity&apos;s PAN.
                    </p>
                    {fieldErrors.pan_number && (
                      <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.pan_number}</p>
                    )}
                  </div>

                  {/* PAN Card File Upload */}
                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      Upload PAN Card Image / PDF (Optional for instant draft)
                    </label>
                    <div className="p-4 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 hover:bg-slate-50 text-center transition-all">
                      {formData.panDocUrl ? (
                        <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="text-emerald-600 font-bold">✓</span>
                            <span className="font-medium text-slate-700">PAN Document Attached</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, panDocUrl: "" })}
                            className="text-rose-600 font-bold hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <label className="cursor-pointer block">
                          <span className="text-xl block mb-1">📎</span>
                          <span className="text-xs font-bold text-[#5B21F5] hover:underline">
                            Click to upload PAN card
                          </span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            JPG, PNG, or PDF up to 5MB
                          </span>
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleDocUpload("pan", file);
                            }}
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* GSTIN Optional Checkbox */}
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={formData.hasGstin}
                        onChange={(e) => setFormData({ ...formData, hasGstin: e.target.checked })}
                        className="rounded text-[#5B21F5] focus:ring-[#5B21F5]"
                      />
                      <span>My business is GST registered or required to register</span>
                    </label>
                    <p className="text-[10px] text-slate-400">
                      GST registration depends on turnover, activity and other legal conditions.
                      Enter a GSTIN only if registered or required to register.
                    </p>

                    {formData.hasGstin && (
                      <div className="pl-6 pt-1">
                        <input
                          type="text"
                          maxLength={15}
                          value={formData.gstin}
                          onChange={(e) =>
                            setFormData({ ...formData, gstin: e.target.value.toUpperCase() })
                          }
                          placeholder="e.g. 23AAAAA0000A1Z5"
                          className={`w-full px-3.5 py-2 rounded-xl border text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                            fieldErrors.gstin ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                          }`}
                        />
                        {fieldErrors.gstin && (
                          <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.gstin}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* FSSAI Registration for food / grocery */}
                  {FOOD_CATEGORIES.has(formData.category) && (
                    <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      FSSAI Registration / Licence Number *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={14}
                      value={formData.fssai_number}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          fssai_number: e.target.value.replace(/\D/g, "").slice(0, 14),
                        })
                      }
                      placeholder="e.g. 10020051000123"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                        fieldErrors.fssai_number
                          ? "border-rose-400 bg-rose-50/30"
                          : "border-slate-200"
                      }`}
                    />
                    {fieldErrors.fssai_number && (
                      <p className="text-[10px] text-rose-600 mt-1">
                        {fieldErrors.fssai_number}
                      </p>
                    )}
                    <p className="text-[10px] text-slate-400 mt-1">
                      Required for food businesses. The applicable FSSAI registration or licence
                      type depends on your business.
                    </p>
                    </div>
                  )}

                  {formData.category === "Pharmacy & Medical" && (
                    <div>
                      <label className="text-xs font-bold text-slate-800 block mb-1">
                        Retail drug licence number *
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={formData.drug_license_number}
                        onChange={(e) =>
                          setFormData({ ...formData, drug_license_number: e.target.value })
                        }
                        placeholder="Enter the licence number issued to your pharmacy"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                          fieldErrors.drug_license_number
                            ? "border-rose-400 bg-rose-50/30"
                            : "border-slate-200"
                        }`}
                      />
                      {fieldErrors.drug_license_number && (
                        <p className="text-[10px] text-rose-600 mt-1">
                          {fieldErrors.drug_license_number}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      State / local trade or Shops & Establishments licence (if applicable)
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={formData.local_license_number}
                      onChange={(e) =>
                        setFormData({ ...formData, local_license_number: e.target.value })
                      }
                      placeholder="Registration or licence number"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Local requirements differ by state and municipality. Provide this if your
                      business is required to hold one.
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Payout Details (Bank vs UPI) */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">💳</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Payout & Settlement Method</h3>
                    <p className="text-[11px] text-slate-500">
                      Where customer order earnings will be deposited daily
                    </p>
                  </div>
                </div>

                {/* Toggle Payout Method */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, payoutType: "bank" })}
                    className={`p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      formData.payoutType === "bank"
                        ? "border-[#5B21F5] bg-purple-50 text-[#5B21F5] shadow-xs"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>🏦</span>
                    <span>Bank Account (NEFT / IMPS)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, payoutType: "upi" })}
                    className={`p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      formData.payoutType === "upi"
                        ? "border-[#5B21F5] bg-purple-50 text-[#5B21F5] shadow-xs"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>⚡</span>
                    <span>Instant UPI Settlement</span>
                  </button>
                </div>

                {/* Bank Account Fields */}
                {formData.payoutType === "bank" && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1">
                          Bank Name *
                        </label>
                        <input
                          type="text"
                          value={formData.bank_name}
                          onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                          placeholder="e.g. State Bank of India, HDFC Bank"
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                            fieldErrors.bank_name ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                          }`}
                        />
                        {fieldErrors.bank_name && (
                          <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.bank_name}</p>
                        )}
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1">
                          Account Holder Name *
                        </label>
                        <input
                          type="text"
                          value={formData.account_holder}
                          onChange={(e) =>
                            setFormData({ ...formData, account_holder: e.target.value })
                          }
                          placeholder="Name as per bank passbook"
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                            fieldErrors.account_holder
                              ? "border-rose-400 bg-rose-50/30"
                              : "border-slate-200"
                          }`}
                        />
                        {fieldErrors.account_holder && (
                          <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.account_holder}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1">
                          Account Number *
                        </label>
                        <input
                          type="password"
                          value={formData.account_number}
                          onChange={(e) =>
                            setFormData({ ...formData, account_number: e.target.value.replace(/\D/g, "") })
                          }
                          placeholder="Enter bank account number"
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                            fieldErrors.account_number
                              ? "border-rose-400 bg-rose-50/30"
                              : "border-slate-200"
                          }`}
                        />
                        {fieldErrors.account_number && (
                          <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.account_number}</p>
                        )}
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1">
                          Confirm Account Number *
                        </label>
                        <input
                          type="text"
                          value={formData.confirm_account_number}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              confirm_account_number: e.target.value.replace(/\D/g, ""),
                            })
                          }
                          placeholder="Re-enter bank account number"
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                            fieldErrors.confirm_account_number
                              ? "border-rose-400 bg-rose-50/30"
                              : "border-slate-200"
                          }`}
                        />
                        {fieldErrors.confirm_account_number && (
                          <p className="text-[10px] text-rose-600 mt-1">
                            {fieldErrors.confirm_account_number}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-800 block mb-1">
                        Bank IFSC Code *
                      </label>
                      <input
                        type="text"
                        maxLength={11}
                        value={formData.ifsc_code}
                        onChange={(e) =>
                          setFormData({ ...formData, ifsc_code: e.target.value.toUpperCase() })
                        }
                        placeholder="e.g. SBIN0001234"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                          fieldErrors.ifsc_code ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                        }`}
                      />
                      {fieldErrors.ifsc_code && (
                        <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.ifsc_code}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Instant UPI Fields */}
                {formData.payoutType === "upi" && (
                  <div className="space-y-3 pt-2">
                    <label className="text-xs font-bold text-slate-800 block">
                      Merchant UPI ID (VPA) *
                    </label>
                    <input
                      type="text"
                      value={formData.upi_id}
                      onChange={(e) => setFormData({ ...formData, upi_id: e.target.value.toLowerCase() })}
                      placeholder="e.g. merchantstore@okhdfcbank"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                        fieldErrors.upi_id ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                      }`}
                    />
                    {fieldErrors.upi_id && (
                      <p className="text-[10px] text-rose-600">{fieldErrors.upi_id}</p>
                    )}
                    <p className="text-[10px] text-slate-400">
                      Settlements will be transferred instantly after each completed order batch.
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  ← Back to Shop Details
                </button>
                <button
                  type="button"
                  onClick={handleProceedToStep3}
                  className="px-8 py-3.5 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center gap-2"
                >
                  <span>Continue to Review & Submit</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: REVIEW & SUBMIT APPLICATION ── */}
          {currentStep === 3 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {submitError && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-bold flex items-center gap-2">
                  <span>⚠️</span>
                  <span>{submitError}</span>
                </div>
              )}

              {/* Card 1: Shop & Owner Summary */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🏪</span>
                    <h3 className="font-black text-sm text-slate-900">1. Shop & Owner Summary</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                  >
                    Edit Section
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Owner Name
                    </span>
                    <span className="font-bold text-slate-800">{formData.full_name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Shop Name
                    </span>
                    <span className="font-bold text-slate-800">{formData.store_name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Category & Type
                    </span>
                    <span className="font-bold text-slate-800">
                      {formData.category} · {formData.shop_type.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Business constitution
                    </span>
                    <span className="font-bold text-slate-800">
                      {BUSINESS_ENTITY_TYPES.find(
                        (entity) => entity.value === formData.business_entity_type
                      )?.label}
                      {formData.business_entity_type !== "sole_proprietorship" &&
                      formData.business_legal_name
                        ? ` · ${formData.business_legal_name}`
                        : ""}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Shop Address
                    </span>
                    <span className="font-bold text-slate-800">
                      {formData.address}, {formData.area ? `${formData.area}, ` : ""}{formData.city} - {formData.pincode}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 2: Verified Contact Information */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🛡️</span>
                    <h3 className="font-black text-sm text-slate-900">2. Verified Contact Details</h3>
                  </div>
                  <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full">
                    ✓ OTP Verified
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Verified Mobile
                    </span>
                    <span className="font-mono font-bold text-slate-800">
                      {formData.mobile ? `+91 ${formData.mobile}` : "Not registered"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Verified Email
                    </span>
                    <span className="font-mono font-bold text-slate-800">
                      {formData.email || "store@mohallashop.in"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 3: Tax & Payout Details */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💳</span>
                    <h3 className="font-black text-sm text-slate-900">3. Documents & Payout Summary</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                  >
                    Edit Section
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      PAN Card Number
                    </span>
                    <span className="font-mono font-bold text-slate-800">{formData.pan_number}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      GSTIN Status
                    </span>
                    <span className="font-mono font-bold text-slate-800">
                      {formData.hasGstin ? formData.gstin : "Not Applicable (Unregistered)"}
                    </span>
                  </div>
                  {FOOD_CATEGORIES.has(formData.category) && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">
                        FSSAI Registration / Licence
                      </span>
                      <span className="font-mono font-bold text-slate-800">
                        {formData.fssai_number}
                      </span>
                    </div>
                  )}
                  {formData.category === "Pharmacy & Medical" && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">
                        Retail drug licence
                      </span>
                      <span className="font-mono font-bold text-slate-800">
                        {formData.drug_license_number}
                      </span>
                    </div>
                  )}
                  {formData.local_license_number && (
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">
                        Local trade / establishment licence
                      </span>
                      <span className="font-mono font-bold text-slate-800">
                        {formData.local_license_number}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Payout Method
                    </span>
                    <span className="font-bold text-slate-800">
                      {formData.payoutType === "bank" ? "Direct Bank Account (NEFT)" : "Instant UPI"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Settlement Destination
                    </span>
                    <span className="font-mono font-bold text-slate-800">
                      {formData.payoutType === "bank"
                        ? `${formData.bank_name} (A/C: ••••${formData.account_number.slice(-4)})`
                        : formData.upi_id}
                    </span>
                  </div>
                </div>
              </div>

              {/* Merchant Terms Acceptance Agreement */}
              <div className="p-5 rounded-3xl bg-purple-50/60 border border-purple-200 space-y-3">
                <label className="flex items-start gap-3 cursor-pointer text-xs font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={formData.agreedToTerms}
                    onChange={(e) => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                    className="mt-0.5 rounded text-[#5B21F5] focus:ring-[#5B21F5]"
                  />
                  <span className="leading-relaxed">
                    I solemnly confirm that all information provided is accurate and authentic. I agree to the{" "}
                    <strong className="text-[#5B21F5]">MohallaShop Merchant Agreement</strong>, the{" "}
                    <strong className="text-[#5B21F5]">0% Commission Policy</strong> on eligible orders, and the{" "}
                    <strong className="text-[#5B21F5]">Hyperlocal Delivery Code of Conduct</strong>.
                  </span>
                </label>
              </div>

              {/* Bottom Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  ← Back to Documents
                </button>

                <button
                  type="button"
                  disabled={isSubmitting || !formData.agreedToTerms}
                  onClick={handleSubmitApplication}
                  className="px-8 py-3.5 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-black text-xs shadow-lg shadow-[#5B21F5]/30 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <span className="animate-spin text-sm">⏳</span>
                      <span>Submitting Application...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Application for Approval</span>
                      <span>🚀</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ── RE-VERIFICATION MODAL (In case session expires or user wants to change number) ── */}
      {showReverifyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-sm text-slate-900">
                {reverifyStep === "identifier" ? "Re-verify Mobile / Email" : "Enter Verification Code"}
              </h3>
              <button
                type="button"
                onClick={() => setShowReverifyModal(false)}
                className="text-slate-400 hover:text-slate-700 text-base font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {reverifyError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                ⚠️ {reverifyError}
              </div>
            )}

            {reverifyStep === "identifier" ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Enter the 10-digit mobile number or email you wish to verify for your seller account.
                </p>
                <input
                  type="text"
                  value={reverifyIdentifier}
                  onChange={(e) => setReverifyIdentifier(e.target.value)}
                  placeholder="Mobile number or Email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                />
                <button
                  type="button"
                  disabled={reverifyLoading || !reverifyIdentifier.trim()}
                  onClick={handleSendReverifyOtp}
                  className="w-full py-3 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {reverifyLoading ? "Sending OTP..." : "Send Verification Code →"}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Enter the 6-digit verification code sent to <strong>{reverifyIdentifier}</strong>
                </p>
                <input
                  type="text"
                  maxLength={6}
                  value={reverifyOtp}
                  onChange={(e) => setReverifyOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="6-digit OTP code"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-center font-mono text-sm font-bold tracking-widest text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                />
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{reverifyCountdown > 0 ? `Resend in ${reverifyCountdown}s` : ""}</span>
                  {reverifyCountdown <= 0 && (
                    <button
                      type="button"
                      onClick={handleSendReverifyOtp}
                      className="text-[#5B21F5] font-bold hover:underline"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  disabled={reverifyLoading || reverifyOtp.length < 4}
                  onClick={handleConfirmReverifyOtp}
                  className="w-full py-3 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                >
                  {reverifyLoading ? "Verifying..." : "Confirm & Update Identity ✓"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
