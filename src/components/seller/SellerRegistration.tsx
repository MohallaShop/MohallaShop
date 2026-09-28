import React, { useState, useEffect, useRef } from "react";
import type { Seller, SellerDocType } from "@/types/seller";
import { saveSellerApplication, submitSellerApplication, uploadSellerDocument } from "@/lib/sellerApi";
import { DocumentUploadCard } from "./DocumentUploadCard";
import { VoiceGuideButton } from "./VoiceGuideButton";
import { LocationPickerStep } from "./LocationPickerStep";
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconAlertCircle,
  IconStore,
  IconShieldCheck,
} from "./SellerIcons";

interface SellerRegistrationProps {
  initialSeller?: Seller | null;
  onSuccess: (seller: Seller) => void;
  onExit: () => void;
}

const STEPS = [
  { id: 1, title: "Basic Information", subtitle: "Owner & contact details", voice: "Enter your full legal name, mobile number, and email address." },
  { id: 2, title: "Shop Details", subtitle: "Name, category & type", voice: "Enter your store name and select business category like Grocery or Pharmacy." },
  { id: 3, title: "Location & Address", subtitle: "Map pin & exact address", voice: "Position the map marker at your storefront entrance and provide the address." },
  { id: 4, title: "Identity Verification", subtitle: "Aadhaar & PAN upload", voice: "Upload clear photos or scans of your Aadhaar card and PAN card." },
  { id: 5, title: "Business & Tax", subtitle: "GSTIN & FSSAI license", voice: "Upload your business registration, GSTIN, or FSSAI license certificate." },
  { id: 6, title: "Bank & Payouts", subtitle: "Account & UPI for payouts", voice: "Enter your bank account number, IFSC code, and settlement UPI ID." },
  { id: 7, title: "Store Operations", subtitle: "Timings & order settings", voice: "Configure your daily store opening hours, closing time, and weekly holidays." },
  { id: 8, title: "Store Photos", subtitle: "Shop front & branding", voice: "Upload a clear storefront photo with your signboard visible to customers." },
  { id: 9, title: "Review & Submit", subtitle: "Final agreement & submit", voice: "Review all details, accept merchant terms, and submit your application." },
];

export const SellerRegistration: React.FC<SellerRegistrationProps> = ({
  initialSeller,
  onSuccess,
  onExit,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(initialSeller?.step_progress || 1);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string>("Saved just now");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    id: initialSeller?.id || 0,
    mobile: initialSeller?.mobile || "",
    full_name: initialSeller?.full_name || "",
    email: initialSeller?.email || "",
    alt_phone: "",
    store_name: initialSeller?.store_name || "",
    display_name: (initialSeller as any)?.display_name || "",
    category: initialSeller?.category || "Grocery",
    description: initialSeller?.description || "",
    year_established: (initialSeller as any)?.year_established || "2023",
    address: initialSeller?.address || "",
    street: (initialSeller as any)?.street || "",
    area: (initialSeller as any)?.area || "",
    landmark: (initialSeller as any)?.landmark || "",
    city: initialSeller?.city || "Morena",
    state: initialSeller?.state || "Madhya Pradesh",
    pincode: initialSeller?.pincode || "476001",
    lat: initialSeller?.lat || 26.4952,
    lng: initialSeller?.lng || 77.9935,
    pan_number: initialSeller?.pan_number || "",
    gstin: initialSeller?.gstin || "",
    fssai_number: initialSeller?.fssai_number || "",
    bank_name: initialSeller?.bank_name || "",
    account_number: initialSeller?.account_number || "",
    ifsc_code: initialSeller?.ifsc_code || "",
    account_holder: initialSeller?.account_holder || "",
    upi_id: initialSeller?.upi_id || "",
    open_time: initialSeller?.open_time || "08:00 AM",
    close_time: initialSeller?.close_time || "10:00 PM",
    weekly_off: (initialSeller as any)?.weekly_off || "None",
    agreedToTerms: false,
  });

  // Uploaded docs mapping
  const [docs, setDocs] = useState<Record<string, { fileName: string; fileUrl: string }>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const debounceTimerRef = useRef<any>(null);

  type SellerApplicationData = Record<string, any>;

  // Pure validation function for each step
  const validateStep = (
    stepNumber: number,
    data: SellerApplicationData,
    documents: Record<string, { fileName: string; fileUrl: string }>
  ): { isValid: boolean; errors: Record<string, string>; message?: string } => {
    const errors: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!data.full_name || !data.full_name.trim()) {
        errors.full_name = "Store owner's full name is required.";
      } else if (data.full_name.trim().length < 2) {
        errors.full_name = "Please enter a valid full name (at least 2 characters).";
      }

      const cleanMobile = (data.mobile || "").replace(/\D/g, "");
      if (!cleanMobile) {
        errors.mobile = "Registered mobile number is required.";
      } else if (cleanMobile.length !== 10) {
        errors.mobile = "Please enter a valid 10-digit mobile number.";
      }

      const emailTrim = (data.email || "").trim();
      if (!emailTrim) {
        errors.email = "Email address is required.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
        errors.email = "Please enter a valid email address.";
      }

      const firstKey = Object.keys(errors)[0];
      return {
        isValid: Object.keys(errors).length === 0,
        errors,
        message: firstKey ? errors[firstKey] : undefined,
      };
    }

    if (stepNumber === 2) {
      if (!data.store_name || !data.store_name.trim()) {
        errors.store_name = "Shop or firm legal name is required.";
      } else if (data.store_name.trim().length < 2) {
        errors.store_name = "Please enter a valid store name.";
      }

      if (!data.category || !data.category.trim()) {
        errors.category = "Please select a primary category.";
      }

      const firstKey = Object.keys(errors)[0];
      return {
        isValid: Object.keys(errors).length === 0,
        errors,
        message: firstKey ? errors[firstKey] : undefined,
      };
    }

    if (stepNumber === 3) {
      if (!data.address || !data.address.trim()) {
        errors.address = "Complete shop address is required.";
      } else if (data.address.trim().length < 5) {
        errors.address = "Please enter a detailed shop address (min 5 characters).";
      }

      const cleanPin = (data.pincode || "").replace(/\D/g, "");
      if (!cleanPin || cleanPin.length !== 6) {
        errors.pincode = "Please enter a valid 6-digit PIN code.";
      }

      const firstKey = Object.keys(errors)[0];
      return {
        isValid: Object.keys(errors).length === 0,
        errors,
        message: firstKey ? errors[firstKey] : undefined,
      };
    }

    if (stepNumber === 4) {
      const cleanPan = (data.pan_number || "").trim().toUpperCase();
      if (!cleanPan) {
        errors.pan_number = "PAN number is required.";
      } else if (cleanPan.length < 10) {
        errors.pan_number = "Please enter a valid 10-character PAN number.";
      }

      if (!documents.pan?.fileUrl) {
        errors.pan_doc = "Please upload a photo of your PAN card.";
      }
      if (!documents.aadhaar_front?.fileUrl) {
        errors.aadhaar_front = "Please upload Aadhaar card (front).";
      }
      if (!documents.aadhaar_back?.fileUrl) {
        errors.aadhaar_back = "Please upload Aadhaar card (back).";
      }

      const firstKey = Object.keys(errors)[0];
      return {
        isValid: Object.keys(errors).length === 0,
        errors,
        message: firstKey ? errors[firstKey] : undefined,
      };
    }

    if (stepNumber === 5) {
      if (data.gstin && data.gstin.trim() && data.gstin.trim().length !== 15) {
        errors.gstin = "GSTIN must be 15 characters if provided.";
      }
      if (data.fssai_number && data.fssai_number.trim() && data.fssai_number.trim().length !== 14) {
        errors.fssai_number = "FSSAI registration number must be 14 digits if provided.";
      }
      const firstKey = Object.keys(errors)[0];
      return {
        isValid: Object.keys(errors).length === 0,
        errors,
        message: firstKey ? errors[firstKey] : undefined,
      };
    }

    if (stepNumber === 6) {
      if (!data.bank_name || !data.bank_name.trim()) {
        errors.bank_name = "Bank name is required.";
      }
      const cleanAcc = (data.account_number || "").replace(/\D/g, "");
      if (!cleanAcc || cleanAcc.length < 8) {
        errors.account_number = "Please enter a valid bank account number.";
      }
      const cleanIfsc = (data.ifsc_code || "").trim().toUpperCase();
      if (!cleanIfsc || cleanIfsc.length < 11) {
        errors.ifsc_code = "Please enter a valid 11-character IFSC code.";
      }
      const firstKey = Object.keys(errors)[0];
      return {
        isValid: Object.keys(errors).length === 0,
        errors,
        message: firstKey ? errors[firstKey] : undefined,
      };
    }

    if (stepNumber === 7) {
      if (!data.open_time || !data.open_time.trim()) {
        errors.open_time = "Daily opening time is required.";
      }
      if (!data.close_time || !data.close_time.trim()) {
        errors.close_time = "Daily closing time is required.";
      }
      const firstKey = Object.keys(errors)[0];
      return {
        isValid: Object.keys(errors).length === 0,
        errors,
        message: firstKey ? errors[firstKey] : undefined,
      };
    }

    if (stepNumber === 8) {
      if (!documents.shop_front?.fileUrl) {
        errors.shop_front = "Shop front photo with signboard is required.";
      }
      const firstKey = Object.keys(errors)[0];
      return {
        isValid: Object.keys(errors).length === 0,
        errors,
        message: firstKey ? errors[firstKey] : undefined,
      };
    }

    if (stepNumber === 9) {
      if (!data.agreedToTerms) {
        errors.agreedToTerms = "Please accept the seller terms and conditions.";
      }
      const firstKey = Object.keys(errors)[0];
      return {
        isValid: Object.keys(errors).length === 0,
        errors,
        message: firstKey ? errors[firstKey] : undefined,
      };
    }

    return { isValid: true, errors: {} };
  };

  const isStepComplete = (stepId: number): boolean => {
    return validateStep(stepId, formData, docs).isValid;
  };

  const handleFieldChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    triggerAutoSave({ [field]: value });
  };

  const triggerAutoSave = (updatedData: any) => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(async () => {
      setIsSaving(true);
      try {
        await saveSellerApplication({ ...formData, ...updatedData, step_progress: currentStep });
        setLastSavedTime("Saved just now");
      } catch (err) {
        console.warn("Auto-save error:", err);
      } finally {
        setIsSaving(false);
      }
    }, 1000);
  };

  const handleDocUpload = async (docType: SellerDocType, fileName: string, fileUrl: string) => {
    setDocs((prev) => ({ ...prev, [docType]: { fileName, fileUrl } }));
    setFieldErrors((prev) => {
      if (!prev[docType]) return prev;
      const next = { ...prev };
      delete next[docType];
      return next;
    });
    try {
      await uploadSellerDocument(formData.id, docType, fileName, fileUrl);
      setLastSavedTime("Saved just now");
    } catch (err) {
      console.warn("Doc upload failed:", err);
    }
  };

  const handleDocRemove = (docType: SellerDocType) => {
    setDocs((prev) => {
      const next = { ...prev };
      delete next[docType];
      return next;
    });
  };

  const goToStep = (stepNumber: number) => {
    if (stepNumber < 1 || stepNumber > 9) return;

    // When advancing forward, verify that all previous steps from currentStep up to stepNumber-1 are valid
    if (stepNumber > currentStep) {
      for (let s = currentStep; s < stepNumber; s++) {
        const v = validateStep(s, formData, docs);
        if (!v.isValid) {
          if (s === currentStep) {
            setFieldErrors(v.errors);
            setErrorMessage(v.message || `Please complete Step ${s} before proceeding.`);
          } else {
            setErrorMessage(`Please complete Step ${s} before proceeding to Step ${stepNumber}.`);
          }
          return;
        }
      }
    }

    setFieldErrors({});
    setErrorMessage(null);
    setCurrentStep(stepNumber);
    saveSellerApplication({ ...formData, step_progress: stepNumber });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNext = () => {
    const v = validateStep(currentStep, formData, docs);
    if (!v.isValid) {
      setFieldErrors(v.errors);
      setErrorMessage(v.message || "Please complete all required fields before proceeding.");
      return;
    }
    setFieldErrors({});
    setErrorMessage(null);

    if (currentStep < 9) {
      goToStep(currentStep + 1);
    } else {
      handleSubmitFinal();
    }
  };

  const handleSubmitFinal = async () => {
    if (!formData.agreedToTerms) {
      setErrorMessage("Please accept the seller terms and conditions.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await saveSellerApplication({ ...formData, step_progress: 9 });
      const res = await submitSellerApplication(formData.id);
      if (res.success && res.seller) {
        onSuccess(res.seller);
      } else {
        setErrorMessage((res as any).message || "Submission failed. Please try again.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit application.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStepObj = STEPS.find((s) => s.id === currentStep) || STEPS[0];
  const completedCount = STEPS.filter((s) => isStepComplete(s.id)).length;
  const progressPercent = Math.round((completedCount / STEPS.length) * 100);

  const appId = `MS-2026-${(formData.id || 8910).toString().padStart(4, "0")}`;

  const copyAppId = () => {
    navigator.clipboard?.writeText(appId);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FD] text-[#0F172A] font-sans antialiased flex flex-col lg:flex-row">
      {/* ─────────────────────────────────────────────────────────────
          1. PERMANENT DESKTOP LEFT SIDEBAR (Always Open, 320–340px)
         ───────────────────────────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-[320px] xl:w-[340px] h-screen sticky top-0 bg-gradient-to-b from-[#4A148C] via-[#351070] to-[#240A50] text-white p-6 shadow-2xl shrink-0 z-30 select-none overflow-y-auto">
        {/* Brand Header */}
        <div className="flex items-center gap-3 pb-6 border-b border-white/10 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-white text-[#4A148C] flex items-center justify-center font-black text-lg shrink-0 shadow-md shadow-purple-950/30">
            M
          </div>
          <div className="truncate">
            <div className="text-[15px] font-extrabold text-white tracking-tight leading-tight">
              MohallaShop
            </div>
            <div className="text-[10px] text-purple-200 font-bold tracking-widest uppercase mt-0.5">
              SELLER PORTAL
            </div>
          </div>
        </div>

        {/* Section Heading */}
        <div className="mt-6 mb-3 px-2">
          <span className="text-[11px] font-extrabold text-purple-200/80 tracking-wider uppercase">
            ONBOARDING
          </span>
        </div>

        {/* All 9 Steps (Vertical connector line) */}
        <nav className="flex-1 space-y-1 relative">
          {STEPS.map((s, idx) => {
            const isActive = currentStep === s.id;
            const isCompleted = isStepComplete(s.id);
            const isLast = idx === STEPS.length - 1;

            return (
              <div key={s.id} className="relative">
                {/* Vertical connector line */}
                {!isLast && (
                  <div
                    className={`absolute left-[23px] top-[36px] w-[2px] h-[calc(100%-8px)] transition-colors z-0 ${
                      isCompleted ? "bg-[#A855F7]" : "bg-white/15"
                    }`}
                  />
                )}

                <button
                  type="button"
                  onClick={() => goToStep(s.id)}
                  className={`w-full flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl text-left transition-all duration-150 cursor-pointer relative z-10 ${
                    isActive
                      ? "bg-white text-[#4A148C] shadow-lg shadow-purple-950/20 font-bold"
                      : "text-white/90 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {/* Step Number Circle */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shrink-0 transition-transform ${
                      isActive
                        ? "bg-[#5B21F5] text-white shadow-xs"
                        : isCompleted
                        ? "bg-[#10B981] text-white font-bold"
                        : "bg-white/10 text-white/90 border border-white/20"
                    }`}
                  >
                    {isCompleted ? <IconCheck className="w-3.5 h-3.5" size={14} /> : s.id}
                  </div>

                  {/* Step Title & Subtitle */}
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-extrabold truncate leading-snug ${
                        isActive ? "text-[#4A148C]" : "text-white"
                      }`}
                    >
                      {s.title}
                    </div>
                    <div
                      className={`text-[10px] truncate leading-tight mt-0.5 ${
                        isActive ? "text-[#6B46C1] font-medium" : "text-purple-200/70"
                      }`}
                    >
                      {s.subtitle}
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </nav>

        {/* Support Card at Sidebar Bottom */}
        <div className="mt-auto pt-4 border-t border-white/10 shrink-0">
          <a
            href="mailto:mohallashop2026@gmail.com"
            className="flex items-center gap-3 p-3 rounded-2xl bg-white/10 hover:bg-white/15 transition-colors border border-white/10 text-white group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 18v-6a9 9 0 0 1 18 0v6M3 18a3 3 0 0 0 3 3h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H4M21 18a3 3 0 0 1-3 3h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
                />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white leading-tight">Need assistance?</div>
              <div className="text-[10px] text-purple-200 truncate mt-0.5">Contact seller support</div>
            </div>
            <span className="text-purple-200 group-hover:translate-x-0.5 transition-transform text-sm font-bold">
              ›
            </span>
          </a>
        </div>
      </aside>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN CONTENT COLUMN
         ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top White Header (No seller avatar / profile) */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-2xs">
          {/* Left Title */}
          <div className="flex items-center gap-3">
            {/* Mobile menu logo indicator */}
            <div className="lg:hidden w-8 h-8 rounded-lg bg-[#5B21F5] text-white flex items-center justify-center font-black text-sm shrink-0">
              M
            </div>
            <h1 className="text-xs sm:text-sm md:text-base font-extrabold text-[#0F172A] tracking-tight">
              MohallaShop Seller Registration
            </h1>
          </div>

          {/* Right Controls: App ID + Voice Guide + Save Draft */}
          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            {/* App ID & Auto-save Status */}
            <div className="hidden sm:flex flex-col text-right">
              <div className="flex items-center gap-1 justify-end text-[11px] font-mono font-bold text-slate-700">
                <span>App ID: {appId}</span>
                <button
                  type="button"
                  onClick={copyAppId}
                  title="Copy Application ID"
                  className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                  </svg>
                </button>
              </div>
              <span className="text-[10px] text-slate-400 leading-none mt-0.5">
                {isSaving ? "Saving..." : lastSavedTime}
              </span>
            </div>

            {/* Voice Guide */}
            <VoiceGuideButton text={activeStepObj.voice} stepTitle={activeStepObj.title} />

            {/* Save Draft */}
            <button
              type="button"
              onClick={() => triggerAutoSave(formData)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer shadow-2xs"
            >
              <svg className="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              <span className="hidden sm:inline">Save Draft</span>
            </button>
          </div>
        </header>

        {/* Mobile Horizontal Stepper Strip (< lg) */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2.5 overflow-x-auto">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-extrabold text-[#5B21F5] uppercase tracking-wider shrink-0">
              Step {currentStep}/9
            </span>
            <span className="text-slate-400 font-bold">·</span>
            <span className="font-bold text-slate-800 truncate">{activeStepObj.title}</span>
            <span className="ml-auto text-[10px] bg-purple-50 text-[#5B21F5] font-extrabold px-2 py-0.5 rounded-full border border-purple-100 shrink-0">
              {progressPercent}% Complete
            </span>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            3. BACK ROW (Natural Alignment, No Excessive Whitespace)
           ───────────────────────────────────────────────────────────── */}
        <div className="px-4 sm:px-8 lg:px-12 pt-5 pb-3 flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-2xs"
          >
            <IconArrowLeft className="w-3.5 h-3.5" size={14} />
            <span>Back</span>
          </button>

          <span className="text-sm sm:text-base font-bold text-slate-800 tracking-tight">
            MohallaShop Seller Registration
          </span>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            4. MAIN FORM CARD (Dashboard White Card)
           ───────────────────────────────────────────────────────────── */}
        <div className="px-4 sm:px-8 lg:px-12 pb-12 flex-1">
          <main className="w-full bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-8 md:p-10 shadow-xs max-w-5xl">
            {/* Card Header: Step X of 9 & % Badge */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-black text-[#5B21F5] uppercase tracking-wider">
                STEP {currentStep} OF 9
              </span>
              <span className="text-xs font-extrabold text-[#5B21F5] bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
                {progressPercent}% Complete
              </span>
            </div>

            {/* Step Title & Subtitle */}
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1.5">
              {activeStepObj.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">{activeStepObj.subtitle}</p>

            {/* Thin Divider */}
            <hr className="border-slate-100 my-5 sm:my-6" />

            {/* Error Banner */}
            {errorMessage && (
              <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-600 font-semibold flex items-center gap-2.5">
                <IconAlertCircle className="w-4 h-4 text-rose-500 shrink-0" size={16} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 1: Basic Information (Matching Reference Image 2)
               ══════════════════════════════════════════════════════════ */}
            {currentStep === 1 && (
              <div className="space-y-5">
                {/* Store Owner Full Name */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Store Owner Full Name (as per Aadhaar) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </span>
                    <input
                      required
                      value={formData.full_name}
                      onChange={(e) => handleFieldChange("full_name", e.target.value)}
                      placeholder="e.g. Ramesh Chandra Sharma"
                      className={`w-full h-12 pl-11 pr-4 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all bg-white ${
                        fieldErrors.full_name
                          ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                          : "border-slate-200 focus:border-[#5B21F5] focus:ring-[#5B21F5]/15"
                      }`}
                    />
                  </div>
                  {fieldErrors.full_name && (
                    <p className="text-[11px] text-rose-500 font-semibold mt-1">{fieldErrors.full_name}</p>
                  )}
                </div>

                {/* Mobile Row (2 Columns) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  {/* Registered Mobile Number */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Registered Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <div className={`flex rounded-xl border focus-within:ring-2 transition-all overflow-hidden bg-white ${
                      fieldErrors.mobile
                        ? "border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/15"
                        : "border-slate-200 focus-within:border-[#5B21F5] focus-within:ring-[#5B21F5]/15"
                    }`}>
                      <span className="px-3.5 py-3 bg-slate-50 text-xs font-extrabold text-slate-700 border-r border-slate-200 flex items-center select-none shrink-0">
                        +91
                      </span>
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                        </span>
                        <input
                          value={formData.mobile}
                          onChange={(e) => handleFieldChange("mobile", e.target.value.replace(/\D/g, ""))}
                          placeholder="Enter 10 digit mobile number"
                          maxLength={10}
                          className="w-full h-12 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                        />
                      </div>
                    </div>
                    {fieldErrors.mobile && (
                      <p className="text-[11px] text-rose-500 font-semibold mt-1">{fieldErrors.mobile}</p>
                    )}
                  </div>

                  {/* Alternate Mobile / Landline */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Alternate Mobile / Landline
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </span>
                      <input
                        type="tel"
                        value={formData.alt_phone}
                        onChange={(e) => handleFieldChange("alt_phone", e.target.value.replace(/\D/g, ""))}
                        placeholder="Optional second number"
                        maxLength={10}
                        className="w-full h-12 pl-11 pr-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Email Address (For weekly statements & GST invoices) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </span>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      placeholder="e.g. rameshstore@gmail.com"
                      className={`w-full h-12 pl-11 pr-4 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all bg-white ${
                        fieldErrors.email
                          ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                          : "border-slate-200 focus:border-[#5B21F5] focus:ring-[#5B21F5]/15"
                      }`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="text-[11px] text-rose-500 font-semibold mt-1">{fieldErrors.email}</p>
                  )}
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 2: Shop Details
               ══════════════════════════════════════════════════════════ */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Shop / Firm Legal Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    required
                    value={formData.store_name}
                    onChange={(e) => handleFieldChange("store_name", e.target.value)}
                    placeholder="e.g. Ramesh Kirana & General Store"
                    className={`w-full h-12 px-4 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                      fieldErrors.store_name
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                        : "border-slate-200 focus:border-[#5B21F5] focus:ring-[#5B21F5]/15"
                    }`}
                  />
                  {fieldErrors.store_name && (
                    <p className="text-[11px] text-rose-500 font-semibold mt-1">{fieldErrors.store_name}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Shop Display Name (Shown on customer app)
                  </label>
                  <input
                    value={formData.display_name}
                    onChange={(e) => handleFieldChange("display_name", e.target.value)}
                    placeholder="e.g. Ramesh Kirana"
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Primary Category <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleFieldChange("category", e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 bg-white transition-all cursor-pointer"
                    >
                      <option value="Grocery">Grocery & Kirana</option>
                      <option value="Atta & Flours">Atta, Rice & Flours</option>
                      <option value="Dairy & Bread">Dairy, Milk & Bakery</option>
                      <option value="Oil & Ghee">Cooking Oil & Ghee</option>
                      <option value="Packaged Food">Snacks & Packaged Food</option>
                      <option value="Beverages">Tea, Coffee & Cold Drinks</option>
                      <option value="Personal Care">Personal Care & Hygiene</option>
                      <option value="Household">Household & Cleaning</option>
                      <option value="Pharmacy">Medicines & Healthcare</option>
                      <option value="Stationery">Stationery & General</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Year Established
                    </label>
                    <input
                      type="number"
                      value={formData.year_established}
                      onChange={(e) => handleFieldChange("year_established", e.target.value)}
                      placeholder="e.g. 2018"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Store Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => handleFieldChange("description", e.target.value)}
                    placeholder="Short description of your store and specialities..."
                    className="w-full p-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all resize-none"
                  />
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 3: Location & Address
               ══════════════════════════════════════════════════════════ */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <LocationPickerStep
                  lat={Number(formData.lat) || 26.4952}
                  lng={Number(formData.lng) || 77.9935}
                  address={formData.address || ""}
                  city={formData.city || "Morena"}
                  pincode={formData.pincode || "476001"}
                  onLocationChange={(newLat: number, newLng: number) => {
                    handleFieldChange("lat", newLat);
                    handleFieldChange("lng", newLng);
                  }}
                  onAddressChange={(field: string, val: string) => {
                    handleFieldChange(field, val);
                  }}
                />

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Complete Shop Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    required
                    value={formData.address}
                    onChange={(e) => handleFieldChange("address", e.target.value)}
                    placeholder="Shop No., Building Name, Street"
                    className={`w-full h-12 px-4 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                      fieldErrors.address
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                        : "border-slate-200 focus:border-[#5B21F5] focus:ring-[#5B21F5]/15"
                    }`}
                  />
                  {fieldErrors.address && (
                    <p className="text-[11px] text-rose-500 font-semibold mt-1">{fieldErrors.address}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Area / Mohalla
                    </label>
                    <input
                      value={formData.area}
                      onChange={(e) => handleFieldChange("area", e.target.value)}
                      placeholder="e.g. Mahavirpura, Civil Lines"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Nearest Landmark
                    </label>
                    <input
                      value={formData.landmark}
                      onChange={(e) => handleFieldChange("landmark", e.target.value)}
                      placeholder="e.g. Near Jain Mandir"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">City</label>
                    <input
                      value={formData.city}
                      onChange={(e) => handleFieldChange("city", e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">State</label>
                    <input
                      value={formData.state}
                      onChange={(e) => handleFieldChange("state", e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">PIN Code</label>
                    <input
                      value={formData.pincode}
                      onChange={(e) => handleFieldChange("pincode", e.target.value.replace(/\D/g, ""))}
                      maxLength={6}
                      className={`w-full h-12 px-4 rounded-xl border text-sm text-slate-900 focus:outline-none focus:ring-2 transition-all font-mono ${
                        fieldErrors.pincode
                          ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                          : "border-slate-200 focus:border-[#5B21F5] focus:ring-[#5B21F5]/15"
                      }`}
                    />
                    {fieldErrors.pincode && (
                      <p className="text-[11px] text-rose-500 font-semibold mt-1">{fieldErrors.pincode}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 4: Identity Verification
               ══════════════════════════════════════════════════════════ */}
            {currentStep === 4 && (
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Owner PAN Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    value={formData.pan_number}
                    onChange={(e) => handleFieldChange("pan_number", e.target.value.toUpperCase())}
                    placeholder="ABCDE1234F"
                    maxLength={10}
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm font-mono uppercase text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                  />
                </div>

                <DocumentUploadCard
                  docType="pan"
                  title="Owner PAN Card (Front Photo) *"
                  description="Clear photo or scanned copy of the owner's PAN card."
                  required={true}
                  infoTooltip="Accepted: JPG, PNG, PDF (Max 5MB). Used for identity and KYC compliance."
                  currentFileName={docs.pan?.fileName}
                  currentUrl={docs.pan?.fileUrl}
                  onUpload={handleDocUpload}
                  onRemove={handleDocRemove}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <DocumentUploadCard
                    docType="aadhaar_front"
                    title="Aadhaar Card (Front) *"
                    description="Front side photo of owner's Aadhaar card."
                    required={true}
                    infoTooltip="Accepted: JPG, PNG, PDF (Max 5MB)."
                    currentFileName={docs.aadhaar_front?.fileName}
                    currentUrl={docs.aadhaar_front?.fileUrl}
                    onUpload={handleDocUpload}
                    onRemove={handleDocRemove}
                  />

                  <DocumentUploadCard
                    docType="aadhaar_back"
                    title="Aadhaar Card (Back) *"
                    description="Back side photo showing address."
                    required={true}
                    infoTooltip="Accepted: JPG, PNG, PDF (Max 5MB)."
                    currentFileName={docs.aadhaar_back?.fileName}
                    currentUrl={docs.aadhaar_back?.fileUrl}
                    onUpload={handleDocUpload}
                    onRemove={handleDocRemove}
                  />
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 5: Business & Tax
               ══════════════════════════════════════════════════════════ */}
            {currentStep === 5 && (
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    GSTIN (GST Number)
                  </label>
                  <input
                    value={formData.gstin}
                    onChange={(e) => handleFieldChange("gstin", e.target.value.toUpperCase())}
                    placeholder="15-digit GSTIN (Optional for turnover under ₹40L)"
                    maxLength={15}
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm font-mono uppercase text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                  />
                </div>

                <DocumentUploadCard
                  docType="gst_cert"
                  title="GST Certificate (Optional)"
                  description="Upload GST registration certificate if registered."
                  required={false}
                  infoTooltip="Accepted: PDF, JPG, PNG (Max 5MB)."
                  currentFileName={docs.gst_cert?.fileName}
                  currentUrl={docs.gst_cert?.fileUrl}
                  onUpload={handleDocUpload}
                  onRemove={handleDocRemove}
                />

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    FSSAI License / Registration No. (For Food/Kirana)
                  </label>
                  <input
                    value={formData.fssai_number}
                    onChange={(e) => handleFieldChange("fssai_number", e.target.value)}
                    placeholder="14-digit FSSAI number"
                    maxLength={14}
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                  />
                </div>

                <DocumentUploadCard
                  docType="fssai_cert"
                  title="FSSAI / Shop Registration Certificate"
                  description="Upload copy of FSSAI food license or Municipal Gumasta license."
                  required={false}
                  infoTooltip="Accepted: JPG, PNG, PDF (Max 5MB)."
                  currentFileName={docs.fssai_cert?.fileName}
                  currentUrl={docs.fssai_cert?.fileUrl}
                  onUpload={handleDocUpload}
                  onRemove={handleDocRemove}
                />
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 6: Bank & Payout Details
               ══════════════════════════════════════════════════════════ */}
            {currentStep === 6 && (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 text-xs text-[#4A148C] font-semibold flex items-center gap-2.5">
                  <IconShieldCheck className="w-4 h-4 text-[#5B21F5] shrink-0" size={16} />
                  <span>Daily order revenue is settled to this bank account every evening.</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Account Holder Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      value={formData.account_holder || formData.full_name}
                      onChange={(e) => handleFieldChange("account_holder", e.target.value)}
                      placeholder="Name as per bank passbook"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Bank Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      value={formData.bank_name}
                      onChange={(e) => handleFieldChange("bank_name", e.target.value)}
                      placeholder="e.g. State Bank of India"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Bank Account Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      value={formData.account_number}
                      onChange={(e) => handleFieldChange("account_number", e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter account number"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      IFSC Code <span className="text-rose-500">*</span>
                    </label>
                    <input
                      value={formData.ifsc_code}
                      onChange={(e) => handleFieldChange("ifsc_code", e.target.value.toUpperCase())}
                      placeholder="e.g. SBIN0001234"
                      maxLength={11}
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm uppercase font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    UPI ID (For instant digital payouts)
                  </label>
                  <input
                    value={formData.upi_id}
                    onChange={(e) => handleFieldChange("upi_id", e.target.value)}
                    placeholder="e.g. 9826011223@upi or store@okaxis"
                    className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                  />
                </div>

                <DocumentUploadCard
                  docType="cancelled_cheque"
                  title="Cancelled Cheque or Bank Passbook Photo"
                  description="Front page showing account holder, account number & IFSC."
                  required={false}
                  infoTooltip="Accepted: JPG, PNG, PDF (Max 5MB). Accelerates bank approval."
                  currentFileName={docs.cancelled_cheque?.fileName}
                  currentUrl={docs.cancelled_cheque?.fileUrl}
                  onUpload={handleDocUpload}
                  onRemove={handleDocRemove}
                />
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 7: Store Operations
               ══════════════════════════════════════════════════════════ */}
            {currentStep === 7 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Daily Opening Time <span className="text-rose-500">*</span>
                    </label>
                    <input
                      value={formData.open_time}
                      onChange={(e) => handleFieldChange("open_time", e.target.value)}
                      placeholder="e.g. 07:30 AM"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Daily Closing Time <span className="text-rose-500">*</span>
                    </label>
                    <input
                      value={formData.close_time}
                      onChange={(e) => handleFieldChange("close_time", e.target.value)}
                      placeholder="e.g. 10:30 PM"
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      Weekly Off Day
                    </label>
                    <select
                      value={formData.weekly_off}
                      onChange={(e) => handleFieldChange("weekly_off", e.target.value)}
                      className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 bg-white transition-all cursor-pointer"
                    >
                      <option value="None">Open all 7 days (No weekly off)</option>
                      <option value="Sunday">Sunday</option>
                      <option value="Monday">Monday</option>
                      <option value="Tuesday">Tuesday</option>
                      <option value="Wednesday">Wednesday</option>
                      <option value="Thursday">Thursday</option>
                      <option value="Friday">Friday</option>
                      <option value="Saturday">Saturday</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 8: Store Photos
               ══════════════════════════════════════════════════════════ */}
            {currentStep === 8 && (
              <div className="space-y-5">
                <DocumentUploadCard
                  docType="shop_front"
                  title="Shop Front Photo (With Name Board) *"
                  description="Take a clear photo of your store entrance showing shop name board."
                  required={true}
                  infoTooltip="Accepted: JPG, PNG (Max 5MB). Helps local customers easily recognize your store."
                  currentFileName={docs.shop_front?.fileName}
                  currentUrl={docs.shop_front?.fileUrl}
                  onUpload={handleDocUpload}
                  onRemove={handleDocRemove}
                />

                <DocumentUploadCard
                  docType="shop_inside"
                  title="Inside Store / Shelf Photo"
                  description="Photo of grocery racks or display shelves."
                  required={false}
                  infoTooltip="Accepted: JPG, PNG (Max 5MB)."
                  currentFileName={docs.shop_inside?.fileName}
                  currentUrl={docs.shop_inside?.fileUrl}
                  onUpload={handleDocUpload}
                  onRemove={handleDocRemove}
                />
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 9: Review & Submit
               ══════════════════════════════════════════════════════════ */}
            {currentStep === 9 && (
              <div className="space-y-5">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs text-slate-700">
                  <h3 className="font-extrabold text-sm text-slate-900 border-b border-slate-200 pb-2.5">
                    Application Summary
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Owner Name</span>
                      <span className="font-bold text-slate-900 text-sm">{formData.full_name || "-"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Mobile</span>
                      <span className="font-bold text-slate-900 text-sm font-mono">+91 {formData.mobile}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Shop Name</span>
                      <span className="font-bold text-slate-900 text-sm">{formData.store_name || "-"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Category</span>
                      <span className="font-bold text-slate-900 text-sm">{formData.category}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Address</span>
                      <span className="font-semibold text-slate-900 text-xs">{formData.address || "-"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Bank Name</span>
                      <span className="font-bold text-slate-900 text-sm">{formData.bank_name || "-"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Account</span>
                      <span className="font-bold font-mono text-slate-900 text-sm">
                        {formData.account_number ? `••••${formData.account_number.slice(-4)}` : "-"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-white">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formData.agreedToTerms}
                      onChange={(e) => handleFieldChange("agreedToTerms", e.target.checked)}
                      className="w-4 h-4 rounded text-[#5B21F5] focus:ring-[#5B21F5] mt-0.5"
                    />
                    <span className="text-xs text-slate-600 leading-relaxed font-medium">
                      I certify that all details submitted are accurate and I am authorized to operate this store.
                      I agree to the <b className="text-slate-900">MohallaShop Merchant Terms & Conditions</b> and daily payout policies.
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* ─────────────────────────────────────────────────────────────
                5. PRIMARY BUTTON (Bottom-Right "Save & Continue →")
               ───────────────────────────────────────────────────────────── */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(currentStep - 1)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <IconArrowLeft className="w-3.5 h-3.5" size={14} />
                  <span>Previous</span>
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}

              <button
                type="button"
                onClick={handleNext}
                disabled={isSubmitting}
                className="w-full sm:w-auto min-w-[180px] h-12 px-8 rounded-xl bg-gradient-to-r from-[#6C2BD9] to-[#5B21F5] hover:from-[#5B21B6] hover:to-[#4C1D95] text-white text-sm font-bold transition-all cursor-pointer shadow-md shadow-[#6C2BD9]/25 hover:shadow-lg active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5"
              >
                {isSubmitting ? (
                  <span>Submitting...</span>
                ) : currentStep === 9 ? (
                  <>
                    <span>Submit Registration</span>
                    <IconCheck className="w-4 h-4 text-white" size={16} />
                  </>
                ) : (
                  <>
                    <span>Save & Continue</span>
                    <IconArrowRight className="w-4 h-4 text-white" size={16} />
                  </>
                )}
              </button>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default SellerRegistration;
