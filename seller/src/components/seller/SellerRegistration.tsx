import React, { useState, useEffect, useRef } from "react";
import type { Seller } from "@seller/types/seller";
import {
  saveSellerApplication,
  submitSellerApplication,
  uploadSellerDocument,
  getStoredRegistrationSession,
  sendSellerRegistrationOtp,
  verifySellerOtp,
} from "@seller/lib/sellerApi";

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
  // 5-Step Streamlined Workflow
  const [currentStep, setCurrentStep] = useState<number>(1);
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
    email:
      initialSeller?.email ||
      regSession?.verifiedEmail ||
      (initialIdentifier.includes("@") ? initialIdentifier : ""),
    mobile:
      initialSeller?.mobile ||
      regSession?.verifiedMobile ||
      (!initialIdentifier.includes("@") ? initialIdentifier.replace(/\D/g, "").slice(-10) : ""),
    whatsappType: "same",
    whatsappNumber: "",
    pan_number: initialSeller?.pan_number || "",
    panDocUrl: "",
    hasGstin: Boolean(initialSeller?.gstin),
    gstin: initialSeller?.gstin || "",
    fssai_number: initialSeller?.fssai_number || "",
    drug_license_number: initialSeller?.drug_license_number || "",
    local_license_number: initialSeller?.local_license_number || "",
    storePhotoUrl: "",
    payoutType: (initialSeller?.upi_id && !initialSeller?.account_number) ? "upi" : "bank",
    bank_name: initialSeller?.bank_name || "State Bank of India",
    account_number: initialSeller?.account_number || "",
    confirm_account_number: initialSeller?.account_number || "",
    ifsc_code: initialSeller?.ifsc_code || "",
    account_holder: initialSeller?.account_holder || initialSeller?.full_name || "",
    upi_id: initialSeller?.upi_id || "",
    opening_time: "08:00 AM",
    closing_time: "10:00 PM",
    instant_delivery: true,
    agreedToTerms: false,
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSeller, setSubmittedSeller] = useState<Seller | null>(null);
  const [showSupportModal, setShowSupportModal] = useState(false);

  // Re-verification Modal State
  const [showReverifyModal, setShowReverifyModal] = useState(false);
  const [reverifyIdentifier, setReverifyIdentifier] = useState("");
  const [reverifyStep, setReverifyStep] = useState<"identifier" | "otp">("identifier");
  const [reverifyOtp, setReverifyOtp] = useState("");
  const [reverifyLoading, setReverifyLoading] = useState(false);
  const [reverifyError, setReverifyError] = useState<string | null>(null);
  const [reverifyCountdown, setReverifyCountdown] = useState(0);
  const workspaceRef = useRef<HTMLElement>(null);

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

  useEffect(() => {
    if (reverifyCountdown <= 0) return;
    const timer = setInterval(() => {
      setReverifyCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [reverifyCountdown]);

  const scrollToTop = () => {
    if (window.innerWidth >= 1024) {
      workspaceRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Step Mandatory Completion Checkers (Only turn green when mandatory fields are filled)
  const isStep1Done = Boolean(
    formData.full_name.trim().length >= 2 &&
    (formData.mobile.trim().length >= 10 || formData.email.trim().includes("@")) &&
    (formData.whatsappType !== "different" || formData.whatsappNumber.trim().length >= 10)
  );

  const isStep2Done = Boolean(
    formData.store_name.trim().length >= 2 &&
    Boolean(formData.category) &&
    Boolean(formData.shop_type) &&
    Boolean(formData.opening_time.trim()) &&
    Boolean(formData.closing_time.trim())
  );

  const isStep3Done = Boolean(
    formData.address.trim().length >= 3 &&
    /^\d{6}$/.test(formData.pincode.trim()) &&
    formData.city.trim().length > 0 &&
    formData.state.trim().length > 0
  );

  const isStep4Done = Boolean(
    /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.pan_number.trim().toUpperCase()) &&
    (formData.business_entity_type === "sole_proprietorship" || formData.business_legal_name.trim().length > 0) &&
    (!formData.hasGstin || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gstin.trim().toUpperCase())) &&
    (!FOOD_CATEGORIES.has(formData.category) || /^\d{14}$/.test(formData.fssai_number.trim())) &&
    (formData.category !== "Pharmacy & Medical" || formData.drug_license_number.trim().length > 0) &&
    (formData.payoutType === "bank"
      ? Boolean(
          formData.bank_name.trim().length > 0 &&
          formData.account_number.trim().length >= 8 &&
          formData.account_number.trim() === formData.confirm_account_number.trim() &&
          /^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifsc_code.trim().toUpperCase()) &&
          formData.account_holder.trim().length > 0
        )
      : Boolean(formData.upi_id.trim().includes("@") && formData.upi_id.trim().length >= 5))
  );

  const isStep5Done = Boolean(
    formData.agreedToTerms &&
    isStep1Done &&
    isStep2Done &&
    isStep3Done &&
    isStep4Done
  );

  // 5 Streamlined Options matching User Request
  const stepsList = [
    {
      step: 1,
      title: "Basic & Owner Details",
      desc: "Owner name & verified contact",
      done: isStep1Done,
    },
    {
      step: 2,
      title: "Store Profile & Operations",
      desc: "Category, timings & storefront photo",
      done: isStep2Done,
    },
    {
      step: 3,
      title: "Store Location & Address",
      desc: "Pickup address, area & PIN code",
      done: isStep3Done,
    },
    {
      step: 4,
      title: "KYC, Tax & Bank Payouts",
      desc: "PAN, licenses & settlement account",
      done: isStep4Done,
    },
    {
      step: 5,
      title: "Review & Final Submit",
      desc: "Merchant agreement & verification",
      done: isStep5Done,
    },
  ];

  // Calculate overall completed progress percentage
  const completedStepsCount = [isStep1Done, isStep2Done, isStep3Done, isStep4Done, isStep5Done].filter(Boolean).length;
  const progressPercent = Math.round((completedStepsCount / 5) * 100);

  // Validation function per step
  const validateStep = (stepNumber: number): boolean => {
    const errs: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!formData.full_name.trim()) errs.full_name = "Owner's full name is required";
      if (!formData.mobile.trim() && !formData.email.trim()) {
        errs.mobile = "Verified mobile number or email is required";
      }
      if (formData.whatsappType === "different" && !formData.whatsappNumber.trim()) {
        errs.whatsappNumber = "Enter your alternate WhatsApp number";
      }
    } else if (stepNumber === 2) {
      if (!formData.store_name.trim()) errs.store_name = "Shop name is required";
      if (!formData.category) errs.category = "Please select a shop category";
      if (!formData.opening_time.trim()) errs.opening_time = "Opening time is required";
      if (!formData.closing_time.trim()) errs.closing_time = "Closing time is required";
    } else if (stepNumber === 3) {
      if (!formData.address.trim()) errs.address = "Shop physical address is required";
      if (!/^\d{6}$/.test(formData.pincode.trim())) {
        errs.pincode = "Enter a valid 6-digit PIN code (e.g. 476001)";
      }
      if (!formData.city.trim()) errs.city = "City name is required";
    } else if (stepNumber === 4) {
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      const cleanPan = formData.pan_number.trim().toUpperCase();
      if (!cleanPan) {
        errs.pan_number = "PAN number is required for business verification";
      } else if (!panRegex.test(cleanPan)) {
        errs.pan_number = "Enter a valid 10-character PAN (e.g. ABCDE1234F)";
      }

      if (
        formData.business_entity_type !== "sole_proprietorship" &&
        !formData.business_legal_name.trim()
      ) {
        errs.business_legal_name = "Registered legal business name is required";
      }

      if (formData.hasGstin) {
        const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
        if (!formData.gstin.trim()) {
          errs.gstin = "Enter your GSTIN if registered";
        } else if (!gstinRegex.test(formData.gstin.trim().toUpperCase())) {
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
    } else if (stepNumber === 5) {
      if (!formData.agreedToTerms) {
        errs.agreedToTerms = "Please accept the merchant partner terms and conditions to proceed.";
      }
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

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

  const goToStep = async (nextStep: number) => {
    if (nextStep > currentStep) {
      if (!validateStep(currentStep)) {
        scrollToTop();
        return;
      }
      await autoSaveDraft();
    }
    setCurrentStep(nextStep);
    scrollToTop();
  };

  // Submit Final Application
  const handleSubmitApplication = async () => {
    if (!validateStep(5)) {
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
        step_progress: 5,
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

  // Submission Success Screen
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
      {/* ── DESKTOP 5-STEP SIDEBAR (WITH LOGO & TOP DETAILS, NO VERTICAL LINE) ── */}
      <aside
        className="seller-registration-sidebar hidden lg:flex w-80 xl:w-88 min-h-screen text-white p-6 sm:p-7 flex-col justify-between shrink-0 shadow-2xl lg:sticky lg:top-0 lg:h-screen overflow-y-auto"
        style={{
          background: "linear-gradient(180deg, #2e0854 0%, #240645 50%, #1a0333 100%)",
        }}
      >
        <div className="space-y-5">
          {/* MohallaShop Branding & Logo */}
          <div className="flex items-center justify-between pb-1 border-b border-white/10">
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
                <span className="text-[11px] text-purple-300 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  Seller Onboarding Portal
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onExit}
              className="text-[11px] font-semibold text-purple-300 hover:text-white transition-colors cursor-pointer"
            >
              Exit
            </button>
          </div>

          {/* Registration Progress Indicator */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-white">
              <span>Registration Progress</span>
              <span className="text-purple-300 font-extrabold">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-purple-200/80 pt-0.5 font-medium">
              <span>Step {currentStep} of 5</span>
              <span className="text-purple-300 truncate font-semibold ml-2">
                {stepsList[currentStep - 1]?.title}
              </span>
            </div>
          </div>

          {/* Verified Contact Card in Sidebar */}
          {(formData.mobile || formData.email) && (
            <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-emerald-400 text-sm">🛡️</span>
                <div className="truncate">
                  <div className="text-[9px] text-emerald-300 font-semibold uppercase tracking-wide">
                    Verified Contact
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

          {/* 5-Step List Navigation (NO VERTICAL LINE, TURNS GREEN ONLY WHEN MANDATORY COMPLETED) */}
          <nav className="space-y-2 py-1">
            {stepsList.map((s) => {
              const isActive = currentStep === s.step;
              const isDone = s.done;

              // Active step: White pill card
              if (isActive) {
                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => goToStep(s.step)}
                    className="w-full text-left p-3 rounded-2xl bg-white text-slate-900 shadow-xl flex items-center gap-3 transition-all cursor-pointer border border-white"
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0 shadow-sm ${
                        isDone ? "bg-[#10b981] text-white" : "bg-[#5B21F5] text-white"
                      }`}
                    >
                      {isDone ? "✓" : s.step}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-black text-[#2e0854] truncate">
                          {s.title}
                        </h4>
                        {isDone ? (
                          <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md shrink-0">
                            Filled
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded-md shrink-0">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-purple-700 font-medium truncate mt-0.5">
                        {s.desc}
                      </p>
                    </div>
                  </button>
                );
              }

              // Completed step: GREEN badge only when all mandatory fields are valid
              if (isDone) {
                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => goToStep(s.step)}
                    className="w-full text-left p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 flex items-center gap-3 transition-all cursor-pointer group"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#10b981] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm">
                      ✓
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-bold text-white group-hover:text-purple-100 truncate">
                          {s.title}
                        </h4>
                        <span className="text-[9px] font-bold text-emerald-300 bg-emerald-900/60 border border-emerald-500/40 px-1.5 py-0.5 rounded-md shrink-0">
                          Complete
                        </span>
                      </div>
                      <p className="text-[10px] text-purple-200/70 truncate mt-0.5">
                        {s.desc}
                      </p>
                    </div>
                  </button>
                );
              }

              // Inactive/Pending step: NOT green (shows step number)
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => goToStep(s.step)}
                  className="w-full text-left p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 flex items-center gap-3 transition-all cursor-pointer group"
                >
                  <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {s.step}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="text-xs font-bold text-white/90 group-hover:text-white truncate">
                        {s.title}
                      </h4>
                      <span className="text-[9px] font-medium text-slate-400 shrink-0">
                        Pending
                      </span>
                    </div>
                    <p className="text-[10px] text-purple-200/60 truncate mt-0.5">
                      {s.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Assistance Widget at bottom */}
        <div className="pt-4 mt-auto border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => setShowSupportModal(true)}
            className="w-full p-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-white flex items-center justify-between gap-3 transition-all cursor-pointer text-left"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-sm shrink-0">
                🎧
              </div>
              <div>
                <div className="font-extrabold text-xs text-white">Need assistance?</div>
                <div className="text-[10px] text-purple-200">Contact seller support</div>
              </div>
            </div>
            <span className="text-purple-300 text-lg font-bold pr-1">›</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="w-full py-2 rounded-xl text-purple-300 hover:text-white text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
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
                if (currentStep > 1) setCurrentStep((prev) => prev - 1);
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
                  Step {currentStep} of 5: {stepsList[currentStep - 1]?.title}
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
            style={{ width: `${(currentStep / 5) * 100}%` }}
          />
        </div>
      </header>

      {/* ── MAIN REGISTRATION WORKSPACE ── */}
      <main
        ref={workspaceRef}
        className="seller-registration-workspace flex-1 w-full p-4 sm:p-6 lg:p-8 flex flex-col justify-between"
      >
        <div className="w-full space-y-6">
          {/* Header Bar with Details, Save Status and Support */}
          <div className="hidden lg:flex items-center justify-between border-b border-slate-200/80 pb-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                <span>Seller Onboarding</span>
                <span>•</span>
                <span className="font-mono text-purple-600">Draft #MS-REG-{formData.pincode || "476001"}</span>
              </div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Step {currentStep} of 5: {stepsList[currentStep - 1]?.title}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {stepsList[currentStep - 1]?.desc}
              </p>
            </div>

            <div className="flex items-center gap-4">
              {isAutoSaving ? (
                <span className="text-[11px] text-purple-600 font-bold flex items-center gap-1.5 animate-pulse bg-purple-50 px-3 py-1.5 rounded-full border border-purple-200">
                  <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                  Auto-saving draft...
                </span>
              ) : (
                <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Draft Saved
                </span>
              )}
              <button
                type="button"
                onClick={() => setShowSupportModal(true)}
                className="text-xs font-bold text-[#5B21F5] hover:text-[#4C1D95] bg-[#5B21F5]/10 hover:bg-[#5B21F5]/15 px-3 py-1.5 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>📞</span>
                <span>Support</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                Exit
              </button>
            </div>
          </div>

          {/* ── STEP 1: BASIC & OWNER DETAILS ── */}
          {currentStep === 1 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Verified Identity Card */}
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

              {/* Owner Information */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">👤</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Owner & Contact Information</h3>
                    <p className="text-[11px] text-slate-500">Legal proprietor or authorized signatory details</p>
                  </div>
                </div>

                <div className="space-y-4">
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

                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      WhatsApp Order Notifications
                    </label>
                    <div className="flex gap-4 mb-2 text-xs">
                      <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                        <input
                          type="radio"
                          name="whatsappType"
                          value="same"
                          checked={formData.whatsappType === "same"}
                          onChange={() => setFormData({ ...formData, whatsappType: "same" })}
                        />
                        Same as registered mobile number
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                        <input
                          type="radio"
                          name="whatsappType"
                          value="different"
                          checked={formData.whatsappType === "different"}
                          onChange={() => setFormData({ ...formData, whatsappType: "different" })}
                        />
                        Use a different number
                      </label>
                    </div>
                    {formData.whatsappType === "different" && (
                      <input
                        type="text"
                        value={formData.whatsappNumber}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            whatsappNumber: e.target.value.replace(/\D/g, "").slice(0, 10),
                          })
                        }
                        placeholder="Enter 10-digit WhatsApp number"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                      />
                    )}
                    {fieldErrors.whatsappNumber && (
                      <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.whatsappNumber}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="px-8 py-3.5 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center gap-2"
                >
                  <span>Continue to Store Profile & Operations</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2: STORE PROFILE & OPERATIONS ── */}
          {currentStep === 2 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Store Profile */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">🏪</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Shop Profile & Categorization</h3>
                    <p className="text-[11px] text-slate-500">Details displayed to nearby customers on MohallaShop</p>
                  </div>
                </div>

                <div className="space-y-4">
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
                </div>
              </div>

              {/* Operating Timings & Preferences */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">⏰</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Operating Timings & Delivery Options</h3>
                    <p className="text-[11px] text-slate-500">Configure your daily store hours and instant delivery preference</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      Store Opening Time *
                    </label>
                    <input
                      type="text"
                      value={formData.opening_time}
                      onChange={(e) => setFormData({ ...formData, opening_time: e.target.value })}
                      placeholder="08:00 AM"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                    />
                    {fieldErrors.opening_time && (
                      <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.opening_time}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      Store Closing Time *
                    </label>
                    <input
                      type="text"
                      value={formData.closing_time}
                      onChange={(e) => setFormData({ ...formData, closing_time: e.target.value })}
                      placeholder="10:00 PM"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                    />
                    {fieldErrors.closing_time && (
                      <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.closing_time}</p>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 flex items-center justify-between gap-3 mt-2">
                  <div>
                    <div className="text-xs font-bold text-purple-950">
                      ⚡ 30-Minute Instant Delivery Enabled
                    </div>
                    <div className="text-[11px] text-purple-700 mt-0.5">
                      Nearby riders will be dispatched automatically once you pack and mark an order ready.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.instant_delivery}
                    onChange={(e) => setFormData({ ...formData, instant_delivery: e.target.checked })}
                    className="w-5 h-5 rounded text-[#5B21F5] cursor-pointer"
                  />
                </div>
              </div>

              {/* Storefront Photo Upload */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">📸</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Shop Front / Signboard Photo</h3>
                    <p className="text-[11px] text-slate-500">Helps delivery riders and customers locate your store easily</p>
                  </div>
                </div>

                <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 hover:bg-slate-50 text-center transition-all">
                  {formData.storePhotoUrl ? (
                    <div className="space-y-3">
                      <img
                        src={formData.storePhotoUrl}
                        alt="Storefront Preview"
                        className="w-48 h-32 object-cover rounded-2xl mx-auto border border-slate-200 shadow-sm"
                      />
                      <div className="flex items-center justify-center gap-3">
                        <span className="text-xs font-bold text-emerald-600">✓ Photo Attached</span>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, storePhotoUrl: "" })}
                          className="text-xs text-rose-600 font-bold hover:underline"
                        >
                          Change Photo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="cursor-pointer block">
                      <span className="text-3xl block mb-2">🏪</span>
                      <span className="text-xs font-bold text-[#5B21F5] hover:underline">
                        Upload Shop Front / Signboard Photo
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-1">
                        High resolution JPG or PNG showing shop signage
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
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  ← Back to Basic Information
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="px-8 py-3.5 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center gap-2"
                >
                  <span>Continue to Store Location & Address</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: STORE LOCATION & ADDRESS ── */}
          {currentStep === 3 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">📍</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Physical Store Pickup Address</h3>
                    <p className="text-[11px] text-slate-500">Address where riders will pick up local customer deliveries</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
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
                      <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.address}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        Area / Landmark
                      </label>
                      <input
                        type="text"
                        value={formData.area}
                        onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                        placeholder="e.g. Station Road, Mahavirpura"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        City *
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        placeholder="City (Morena)"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                      />
                      {fieldErrors.city && (
                        <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.city}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">
                        PIN Code *
                      </label>
                      <input
                        type="text"
                        value={formData.pincode}
                        maxLength={6}
                        onChange={(e) =>
                          setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, "") })
                        }
                        placeholder="476001"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                          fieldErrors.pincode ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                        }`}
                      />
                      {fieldErrors.pincode && (
                        <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.pincode}</p>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3 mt-2 text-xs text-slate-600">
                    <span className="text-xl shrink-0">🛵</span>
                    <div>
                      <div className="font-bold text-slate-800">Hyperlocal Coverage Notice</div>
                      <div className="text-[11px] text-slate-500">
                        Deliveries from this store will be served to customers within 10 km radius of {formData.city || "Morena"} ({formData.pincode || "476001"}).
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  ← Back to Store Profile
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(4)}
                  className="px-8 py-3.5 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center gap-2"
                >
                  <span>Continue to KYC, Tax & Bank Payouts</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 4: KYC, TAX & BANK PAYOUTS ── */}
          {currentStep === 4 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Business Entity & PAN Details */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">🪪</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Business Constitution & PAN Verification</h3>
                    <p className="text-[11px] text-slate-500">Government identity and business entity compliance</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      Business Constitution *
                    </label>
                    <select
                      value={formData.business_entity_type}
                      onChange={(e) =>
                        setFormData({ ...formData, business_entity_type: e.target.value as any })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                    >
                      {BUSINESS_ENTITY_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {formData.business_entity_type !== "sole_proprietorship" && (
                    <div>
                      <label className="text-xs font-bold text-slate-800 block mb-1">
                        Registered Legal Entity Name *
                      </label>
                      <input
                        type="text"
                        value={formData.business_legal_name}
                        onChange={(e) =>
                          setFormData({ ...formData, business_legal_name: e.target.value })
                        }
                        placeholder="e.g. Sharma FMCG Ventures Pvt Ltd"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                          fieldErrors.business_legal_name ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                        }`}
                      />
                      {fieldErrors.business_legal_name && (
                        <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.business_legal_name}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      PAN Card Number *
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
                      Proprietor PAN for sole proprietorship; otherwise entity PAN.
                    </p>
                    {fieldErrors.pan_number && (
                      <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.pan_number}</p>
                    )}
                  </div>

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
                </div>
              </div>

              {/* Tax & Licenses */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">📄</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Tax & Category Licenses</h3>
                    <p className="text-[11px] text-slate-500">GSTIN registration and statutory compliance licences</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* GSTIN Toggle */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
                      <input
                        type="checkbox"
                        checked={formData.hasGstin}
                        onChange={(e) => setFormData({ ...formData, hasGstin: e.target.checked })}
                        className="rounded text-[#5B21F5] focus:ring-[#5B21F5]"
                      />
                      <span>My business is GST registered</span>
                    </label>

                    {formData.hasGstin && (
                      <div className="pt-1">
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
                          fieldErrors.fssai_number ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                        }`}
                      />
                      {fieldErrors.fssai_number && (
                        <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.fssai_number}</p>
                      )}
                    </div>
                  )}

                  {formData.category === "Pharmacy & Medical" && (
                    <div>
                      <label className="text-xs font-bold text-slate-800 block mb-1">
                        Retail Drug Licence Number *
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={formData.drug_license_number}
                        onChange={(e) =>
                          setFormData({ ...formData, drug_license_number: e.target.value })
                        }
                        placeholder="Enter the pharmacy drug licence number"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5] ${
                          fieldErrors.drug_license_number ? "border-rose-400 bg-rose-50/30" : "border-slate-200"
                        }`}
                      />
                      {fieldErrors.drug_license_number && (
                        <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.drug_license_number}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      State / Local Trade Licence (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={formData.local_license_number}
                      onChange={(e) =>
                        setFormData({ ...formData, local_license_number: e.target.value })
                      }
                      placeholder="Registration or licence number (if applicable)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                </div>
              </div>

              {/* Settlement Payout Method */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xl">💳</span>
                  <div>
                    <h3 className="font-black text-sm text-slate-900">Payout & Settlement Method</h3>
                    <p className="text-[11px] text-slate-500">
                      Where customer order earnings will be deposited directly
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, payoutType: "bank" })}
                    className={`p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      formData.payoutType === "bank"
                        ? "border-[#5B21F5] bg-purple-50 text-[#5B21F5]"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>🏦</span>
                    <span>Direct Bank Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, payoutType: "upi" })}
                    className={`p-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      formData.payoutType === "upi"
                        ? "border-[#5B21F5] bg-purple-50 text-[#5B21F5]"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>⚡</span>
                    <span>Instant UPI</span>
                  </button>
                </div>

                {formData.payoutType === "bank" ? (
                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="text-xs font-bold text-slate-800 block mb-1">
                        Bank Name *
                      </label>
                      <input
                        type="text"
                        value={formData.bank_name}
                        onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                        placeholder="e.g. State Bank of India"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                      />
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
                          placeholder="Enter account number"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#5B21F5]"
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
                          placeholder="Re-enter account number"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                        />
                        {fieldErrors.confirm_account_number && (
                          <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.confirm_account_number}</p>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                        />
                        {fieldErrors.ifsc_code && (
                          <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.ifsc_code}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-800 block mb-1">
                          Account Holder Name *
                        </label>
                        <input
                          type="text"
                          value={formData.account_holder}
                          onChange={(e) => setFormData({ ...formData, account_holder: e.target.value })}
                          placeholder="Name as per passbook"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                        />
                        {fieldErrors.account_holder && (
                          <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.account_holder}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="text-xs font-bold text-slate-800 block mb-1">
                        Merchant UPI ID (VPA) *
                      </label>
                      <input
                        type="text"
                        value={formData.upi_id}
                        onChange={(e) => setFormData({ ...formData, upi_id: e.target.value.toLowerCase() })}
                        placeholder="e.g. merchantstore@okhdfcbank"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                      />
                      {fieldErrors.upi_id && (
                        <p className="text-[10px] text-rose-600 mt-1">{fieldErrors.upi_id}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  ← Back to Location & Address
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(5)}
                  className="px-8 py-3.5 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center gap-2"
                >
                  <span>Continue to Review & Submit</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 5: REVIEW & FINAL SUBMIT ── */}
          {currentStep === 5 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {submitError && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-bold flex items-center gap-2">
                  <span>⚠️</span>
                  <span>{submitError}</span>
                </div>
              )}

              {/* Review Summary */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">📋</span>
                    <h3 className="font-black text-sm text-slate-900">Application Review Summary</h3>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-full">
                    5 of 5 Sections Prepared
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      1. Owner & Shop
                    </span>
                    <span className="font-bold text-slate-800 block mt-0.5">{formData.full_name}</span>
                    <span className="text-slate-600 text-[11px] block">{formData.store_name} ({formData.category})</span>
                    <span className="text-[10px] text-purple-600 font-semibold block mt-1">
                      Type: {SHOP_TYPES.find((s) => s.id === formData.shop_type)?.title || formData.shop_type}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      2. Verified Contact
                    </span>
                    <span className="font-mono font-bold text-slate-800 block mt-0.5">
                      +91 {formData.mobile}
                    </span>
                    <span className="text-slate-600 text-[11px] block">{formData.email || "No email"}</span>
                    <span className="text-[10px] text-emerald-600 font-semibold block mt-1">
                      WhatsApp: {formData.whatsappType === "same" ? "Same as mobile" : formData.whatsappNumber}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      3. Store Location
                    </span>
                    <span className="font-bold text-slate-800 block mt-0.5">
                      {formData.address}
                    </span>
                    <span className="text-slate-600 text-[11px] block">{formData.city} - {formData.pincode}</span>
                    <span className="text-[10px] text-slate-500 font-semibold block mt-1">
                      State: {formData.state}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      4. KYC & Business
                    </span>
                    <span className="font-mono font-bold text-slate-800 block mt-0.5">
                      PAN: {formData.pan_number || "Pending"}
                    </span>
                    <span className="text-slate-600 text-[11px] block">
                      GSTIN: {formData.hasGstin ? formData.gstin : "Unregistered"}
                    </span>
                    {FOOD_CATEGORIES.has(formData.category) && (
                      <span className="text-[10px] text-slate-600 font-mono block mt-1">
                        FSSAI: {formData.fssai_number}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      5. Payout Details
                    </span>
                    <span className="font-bold text-slate-800 block mt-0.5">
                      {formData.payoutType === "bank" ? "Direct Bank Account" : "Instant UPI"}
                    </span>
                    <span className="font-mono text-slate-600 text-[11px] block">
                      {formData.payoutType === "bank"
                        ? `${formData.bank_name} (•••${formData.account_number.slice(-4)})`
                        : formData.upi_id}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      Operations & Timings
                    </span>
                    <span className="font-bold text-slate-800 block mt-0.5">
                      {formData.opening_time} – {formData.closing_time}
                    </span>
                    <span className="text-emerald-600 font-bold text-[11px] block">
                      Instant Delivery: {formData.instant_delivery ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Terms Agreement */}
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
                {fieldErrors.agreedToTerms && (
                  <p className="text-[10px] text-rose-600 font-bold">{fieldErrors.agreedToTerms}</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => goToStep(4)}
                  className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  ← Back to KYC & Payouts
                </button>
                <button
                  type="button"
                  disabled={isSubmitting || !formData.agreedToTerms}
                  onClick={handleSubmitApplication}
                  className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#5B21F5] to-purple-600 hover:from-[#4C1D95] hover:to-purple-700 text-white font-extrabold text-xs shadow-lg shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <span>Submitting Application...</span>
                  ) : (
                    <>
                      <span>Submit Merchant Application</span>
                      <span>✓</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ── SELLER ASSISTANCE MODAL ── */}
      {showSupportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎧</span>
                <h3 className="font-black text-sm text-slate-900">Merchant Support</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Our merchant onboarding team in Morena is ready to assist you at every step of registration.
            </p>
            <div className="space-y-2 text-xs">
              <a
                href="tel:+919179944321"
                className="p-3 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900 font-bold flex items-center gap-3 hover:bg-purple-100 transition-colors"
              >
                <span>📞</span>
                <span>Call Helpline: +91 91799 44321</span>
              </a>
              <a
                href="https://wa.me/919179944321?text=Hello%20MohallaShop%20Team%2C%20I%20need%20help%20with%20seller%20registration"
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold flex items-center gap-3 hover:bg-emerald-100 transition-colors"
              >
                <span>💬</span>
                <span>WhatsApp Onboarding Support</span>
              </a>
            </div>
            <button
              type="button"
              onClick={() => setShowSupportModal(false)}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ── RE-VERIFICATION MODAL ── */}
      {showReverifyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-sm text-slate-900">
                {reverifyStep === "identifier" ? "Re-verify Business Contact" : "Enter Verification Code"}
              </h3>
              <button
                type="button"
                onClick={() => setShowReverifyModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {reverifyError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {reverifyError}
              </div>
            )}

            {reverifyStep === "identifier" ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Enter your 10-digit mobile number or email to receive a verification code.
                </p>
                <input
                  type="text"
                  value={reverifyIdentifier}
                  onChange={(e) => setReverifyIdentifier(e.target.value)}
                  placeholder="Mobile number or email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                />
                <button
                  type="button"
                  disabled={reverifyLoading}
                  onClick={handleSendReverifyOtp}
                  className="w-full py-3 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold shadow-sm transition-all"
                >
                  {reverifyLoading ? "Sending OTP..." : "Send Verification Code"}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Enter the 4-digit OTP sent to <strong className="text-slate-800">{reverifyIdentifier}</strong>.
                </p>
                <input
                  type="text"
                  maxLength={6}
                  value={reverifyOtp}
                  onChange={(e) => setReverifyOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter OTP"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-center font-mono font-bold tracking-widest text-slate-900 focus:outline-none focus:border-[#5B21F5]"
                />
                <button
                  type="button"
                  disabled={reverifyLoading}
                  onClick={handleConfirmReverifyOtp}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all"
                >
                  {reverifyLoading ? "Verifying..." : "Confirm & Save Contact"}
                </button>
                <div className="text-center pt-1">
                  {reverifyCountdown > 0 ? (
                    <span className="text-[11px] text-slate-400">Resend OTP in {reverifyCountdown}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendReverifyOtp}
                      className="text-[11px] font-bold text-[#5B21F5] hover:underline"
                    >
                      Resend Code
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
