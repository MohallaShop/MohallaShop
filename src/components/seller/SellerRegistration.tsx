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
  IconPhone,
  IconClock,
  IconShieldCheck,
} from "./SellerIcons";

interface SellerRegistrationProps {
  initialSeller?: Seller | null;
  onSuccess: (seller: Seller) => void;
  onExit: () => void;
}

const STEPS = [
  { id: 1, title: "Basic Information", subtitle: "Owner & contact details", voice: "Apna poora naam, mobile number aur email darj karein." },
  { id: 2, title: "Shop Details", subtitle: "Name, category & type", voice: "Apni dukan ka naam aur category chunein jaise Grocery ya Pharmacy." },
  { id: 3, title: "Location & Address", subtitle: "Map pin & exact address", voice: "Map par marker ko apni dukan ke darwaze par rakhein aur pata likhein." },
  { id: 4, title: "Identity Verification", subtitle: "Aadhaar & PAN upload", voice: "Aadhaar card ki photo aur PAN card upload karein." },
  { id: 5, title: "Business & Tax", subtitle: "GSTIN & FSSAI license", voice: "Dukan ka GST ya FSSAI food license number aur certificate upload karein." },
  { id: 6, title: "Bank & Payouts", subtitle: "Account & UPI for payouts", voice: "Apna bank account number, IFSC code aur UPI ID bharein jisme payment aayegi." },
  { id: 7, title: "Store Operations", subtitle: "Timings & order settings", voice: "Dukan khulne aur band hone ka time aur weekly off set karein." },
  { id: 8, title: "Store Photos", subtitle: "Shop front & branding", voice: "Dukan ke front board ki saaf photo upload karein taaki grahak pehchan sakein." },
  { id: 9, title: "Review & Submit", subtitle: "Final agreement & submit", voice: "Saari jaankari check karein, terms accept karein aur form submit karein." },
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
    delivery_radius_km: initialSeller?.delivery_radius_km || 5.0,
    min_order_amount: initialSeller?.min_order_amount || 99,
    agreedToTerms: false,
  });

  // Uploaded docs mapping
  const [docs, setDocs] = useState<Record<string, { fileName: string; fileUrl: string }>>({});

  const debounceTimerRef = useRef<any>(null);

  const handleFieldChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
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
    setCurrentStep(stepNumber);
    saveSellerApplication({ ...formData, step_progress: stepNumber });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNext = () => {
    // Validations
    if (currentStep === 1 && !formData.full_name.trim()) {
      setErrorMessage("Please enter store owner's full name.");
      return;
    }
    if (currentStep === 2 && !formData.store_name.trim()) {
      setErrorMessage("Please enter shop name.");
      return;
    }
    if (currentStep === 3 && !formData.address.trim()) {
      setErrorMessage("Please enter your complete shop address.");
      return;
    }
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
        setErrorMessage(res.message || "Submission failed. Please try again.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit application.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStepObj = STEPS.find((s) => s.id === currentStep) || STEPS[0];
  const progressPercent = Math.round((currentStep / 9) * 100);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans antialiased">
      {/* ─── Responsive Header ─── */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
          {/* Top Row: Back Button + Title + Controls */}
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* Left: Back & Title */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] hover:bg-[#F1F5F9] text-xs font-semibold text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer shrink-0"
              >
                <IconArrowLeft className="w-3.5 h-3.5" size={14} />
                <span>Back</span>
              </button>

              <div className="h-4 w-px bg-[#E2E8F0] hidden sm:block" />

              <div className="min-w-0">
                <h1 className="text-xs sm:text-base font-bold text-[#0F172A] truncate">
                  <span className="hidden sm:inline">MohallaShop </span>Seller Registration
                </h1>
              </div>
            </div>

            {/* Right: Metadata + Voice Guide */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:flex flex-col text-right">
                <span className="text-[11px] font-mono font-semibold text-[#475569]">
                  App ID: MS-2026-8910
                </span>
                <span className="text-[10px] text-[#64748B]">
                  {isSaving ? "Saving..." : lastSavedTime}
                </span>
              </div>

              <VoiceGuideButton text={activeStepObj.voice} stepTitle={activeStepObj.title} />

              <button
                type="button"
                onClick={() => triggerAutoSave(formData)}
                className="hidden lg:inline-flex px-3 py-1.5 rounded-lg border border-[#CBD5E1] hover:bg-[#F8FAFC] text-xs font-medium text-[#475569] transition-colors cursor-pointer"
              >
                Save Draft
              </button>
            </div>
          </div>

          {/* Mobile Second Row: App ID & Save Status */}
          <div className="flex md:hidden items-center justify-between text-[11px] text-[#64748B] pt-2 border-t border-[#F1F5F9] mt-2">
            <span className="font-mono text-[#475569]">ID: MS-2026-8910</span>
            <span>{isSaving ? "Saving..." : lastSavedTime}</span>
          </div>
        </div>

        {/* Subtle Linear Progress Bar */}
        <div className="h-1 bg-[#F1F5F9] w-full">
          <div
            className="h-full bg-[#16A34A] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* ─── Main Content Layout ─── */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          {/* DESKTOP SIDEBAR (280px) — Hidden on mobile */}
          <aside className="hidden lg:block w-72 shrink-0 bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs sticky top-24">
            <div className="mb-3 pb-3 border-b border-[#F1F5F9]">
              <div className="flex items-center justify-between text-xs font-semibold text-[#64748B] mb-1.5">
                <span>Registration Progress</span>
                <span className="text-[#16A34A] font-bold">{progressPercent}%</span>
              </div>
              <div className="h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#16A34A] rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Stepper Navigation */}
            <nav className="space-y-1">
              {STEPS.map((step) => {
                const isCompleted = step.id < currentStep;
                const isActive = step.id === currentStep;

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => goToStep(step.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#DCFCE7] text-[#15803D] font-semibold"
                        : isCompleted
                        ? "text-[#334155] hover:bg-[#F8FAFC]"
                        : "text-[#94A3B8] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                        isActive
                          ? "bg-[#16A34A] text-white"
                          : isCompleted
                          ? "bg-[#DCFCE7] text-[#166534]"
                          : "bg-[#F1F5F9] text-[#64748B]"
                      }`}
                    >
                      {isCompleted ? <IconCheck className="w-3.5 h-3.5 text-[#166534]" size={14} /> : step.id}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate">{step.title}</div>
                      <div className="text-[10px] text-[#64748B] truncate">{step.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </nav>

            <div className="mt-5 pt-3.5 border-t border-[#F1F5F9] text-center">
              <span className="text-[11px] text-[#64748B]">Need assistance?</span>
              <a
                href="tel:+919826012345"
                className="block text-xs font-semibold text-[#16A34A] hover:underline mt-0.5"
              >
                Call Support: 98260 12345
              </a>
            </div>
          </aside>

          {/* MAIN FORM CARD (Responsive: max-w-3xl on desktop, full width on mobile) */}
          <main className="w-full lg:flex-1 bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6 md:p-8 shadow-xs">
            {/* Step Header */}
            <div className="pb-4 sm:pb-5 mb-5 sm:mb-6 border-b border-[#F1F5F9]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#16A34A] uppercase tracking-wider">
                  Step {currentStep} of 9
                </span>
                <span className="text-xs font-semibold text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded-full">
                  {progressPercent}% Complete
                </span>
              </div>

              <h2 className="text-lg sm:text-2xl font-bold text-[#0F172A] mt-1">
                {activeStepObj.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">{activeStepObj.subtitle}</p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="mb-5 p-3 sm:p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-600 font-medium flex items-center gap-2">
                <IconAlertCircle className="w-4 h-4 text-red-500 shrink-0" size={16} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* ─── STEP 1: Basic Information ─── */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    Store Owner Full Name (as per Aadhaar) <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    value={formData.full_name}
                    onChange={(e) => handleFieldChange("full_name", e.target.value)}
                    placeholder="e.g. Ramesh Chandra Sharma"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Registered Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      disabled
                      value={`+91 ${formData.mobile}`}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm bg-[#F8FAFC] text-[#64748B] select-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Alternate Mobile / Landline
                    </label>
                    <input
                      type="tel"
                      value={formData.alt_phone}
                      onChange={(e) => handleFieldChange("alt_phone", e.target.value.replace(/\D/g, ""))}
                      placeholder="Optional second number"
                      maxLength={10}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    Email Address (For weekly statements & GST invoices)
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleFieldChange("email", e.target.value)}
                    placeholder="e.g. rameshstore@gmail.com"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                  />
                </div>
              </div>
            )}

            {/* ─── STEP 2: Shop Details ─── */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    Shop / Firm Legal Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    value={formData.store_name}
                    onChange={(e) => handleFieldChange("store_name", e.target.value)}
                    placeholder="e.g. Ramesh Kirana & General Store"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    Shop Display Name (Shown on customer app)
                  </label>
                  <input
                    value={formData.display_name}
                    onChange={(e) => handleFieldChange("display_name", e.target.value)}
                    placeholder="e.g. Ramesh Kirana"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Primary Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleFieldChange("category", e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 bg-white transition-all"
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
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Year Established
                    </label>
                    <input
                      type="number"
                      value={formData.year_established}
                      onChange={(e) => handleFieldChange("year_established", e.target.value)}
                      placeholder="e.g. 2018"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    Store Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => handleFieldChange("description", e.target.value)}
                    placeholder="Short description of your store and specialities..."
                    className="w-full p-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all resize-none"
                  />
                </div>
              </div>
            )}

            {/* ─── STEP 3: Location & Address ─── */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <LocationPickerStep
                  initialLat={formData.lat}
                  initialLng={formData.lng}
                  onLocationSelect={(lat, lng, addr) => {
                    handleFieldChange("lat", lat);
                    handleFieldChange("lng", lng);
                    if (addr && !formData.address) {
                      handleFieldChange("address", addr);
                    }
                  }}
                />

                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    Complete Shop Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    value={formData.address}
                    onChange={(e) => handleFieldChange("address", e.target.value)}
                    placeholder="Shop No., Building Name, Street"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Area / Mohalla
                    </label>
                    <input
                      value={formData.area}
                      onChange={(e) => handleFieldChange("area", e.target.value)}
                      placeholder="e.g. Mahavirpura, Civil Lines"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Nearest Landmark
                    </label>
                    <input
                      value={formData.landmark}
                      onChange={(e) => handleFieldChange("landmark", e.target.value)}
                      placeholder="e.g. Near Jain Mandir"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">City</label>
                    <input
                      value={formData.city}
                      onChange={(e) => handleFieldChange("city", e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">State</label>
                    <input
                      value={formData.state}
                      onChange={(e) => handleFieldChange("state", e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">PIN Code</label>
                    <input
                      value={formData.pincode}
                      onChange={(e) => handleFieldChange("pincode", e.target.value.replace(/\D/g, ""))}
                      maxLength={6}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ─── STEP 4: Identity Verification ─── */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    Owner PAN Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    value={formData.pan_number}
                    onChange={(e) => handleFieldChange("pan_number", e.target.value.toUpperCase())}
                    placeholder="ABCDE1234F"
                    maxLength={10}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm font-mono uppercase text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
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

            {/* ─── STEP 5: Business & Tax ─── */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    GSTIN (GST Number)
                  </label>
                  <input
                    value={formData.gstin}
                    onChange={(e) => handleFieldChange("gstin", e.target.value.toUpperCase())}
                    placeholder="15-digit GSTIN (Optional for turnover under ₹40L)"
                    maxLength={15}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm font-mono uppercase text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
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
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    FSSAI License / Registration No. (For Food/Kirana)
                  </label>
                  <input
                    value={formData.fssai_number}
                    onChange={(e) => handleFieldChange("fssai_number", e.target.value)}
                    placeholder="14-digit FSSAI number"
                    maxLength={14}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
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

            {/* ─── STEP 6: Bank & Payout Details ─── */}
            {currentStep === 6 && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#F0FDF4] border border-[#16A34A]/20 text-xs text-[#166534] flex items-center gap-2">
                  <IconShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" size={16} />
                  <span>Daily order revenue is settled to this bank account every evening.</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Account Holder Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={formData.account_holder || formData.full_name}
                      onChange={(e) => handleFieldChange("account_holder", e.target.value)}
                      placeholder="Name as per bank passbook"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Bank Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={formData.bank_name}
                      onChange={(e) => handleFieldChange("bank_name", e.target.value)}
                      placeholder="e.g. State Bank of India"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Bank Account Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={formData.account_number}
                      onChange={(e) => handleFieldChange("account_number", e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter account number"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm font-mono text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      IFSC Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={formData.ifsc_code}
                      onChange={(e) => handleFieldChange("ifsc_code", e.target.value.toUpperCase())}
                      placeholder="e.g. SBIN0001234"
                      maxLength={11}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm uppercase font-mono text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#334155] block mb-1">
                    UPI ID (For instant digital payouts)
                  </label>
                  <input
                    value={formData.upi_id}
                    onChange={(e) => handleFieldChange("upi_id", e.target.value)}
                    placeholder="e.g. 9826011223@upi or store@okaxis"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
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

            {/* ─── STEP 7: Store Operations (NO DELIVERY MARKETING/RADIUS) ─── */}
            {currentStep === 7 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Daily Opening Time <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={formData.open_time}
                      onChange={(e) => handleFieldChange("open_time", e.target.value)}
                      placeholder="e.g. 07:30 AM"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Daily Closing Time <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={formData.close_time}
                      onChange={(e) => handleFieldChange("close_time", e.target.value)}
                      placeholder="e.g. 10:30 PM"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Weekly Off Day
                    </label>
                    <select
                      value={formData.weekly_off}
                      onChange={(e) => handleFieldChange("weekly_off", e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 bg-white transition-all"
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

                  <div>
                    <label className="text-xs font-semibold text-[#334155] block mb-1">
                      Minimum Order Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={formData.min_order_amount}
                      onChange={(e) => handleFieldChange("min_order_amount", Number(e.target.value))}
                      placeholder="99"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A]/20 transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ─── STEP 8: Store Photos ─── */}
            {currentStep === 8 && (
              <div className="space-y-4">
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

            {/* ─── STEP 9: Review & Submit ─── */}
            {currentStep === 9 && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5 text-xs text-[#334155]">
                  <h3 className="font-bold text-sm text-[#0F172A] border-b border-[#E2E8F0] pb-2">
                    Application Summary
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <span className="text-[#64748B]">Owner:</span>{" "}
                      <span className="font-semibold text-[#0F172A]">{formData.full_name || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Mobile:</span>{" "}
                      <span className="font-semibold text-[#0F172A]">+91 {formData.mobile}</span>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Shop Name:</span>{" "}
                      <span className="font-semibold text-[#0F172A]">{formData.store_name || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Category:</span>{" "}
                      <span className="font-semibold text-[#0F172A]">{formData.category}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[#64748B]">Address:</span>{" "}
                      <span className="font-semibold text-[#0F172A]">{formData.address || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Bank:</span>{" "}
                      <span className="font-semibold text-[#0F172A]">{formData.bank_name || "—"}</span>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Account:</span>{" "}
                      <span className="font-semibold font-mono text-[#0F172A]">{formData.account_number ? `••••${formData.account_number.slice(-4)}` : "—"}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#CBD5E1] bg-white">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formData.agreedToTerms}
                      onChange={(e) => handleFieldChange("agreedToTerms", e.target.checked)}
                      className="w-4 h-4 rounded text-[#16A34A] focus:ring-[#16A34A] mt-0.5"
                    />
                    <span className="text-xs text-[#334155] leading-relaxed">
                      I certify that all details submitted are accurate and I am authorized to operate this store.
                      I agree to the <b>MohallaShop Merchant Terms & Conditions</b> and daily payout policies.
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* ─── Form Footer Navigation ─── */}
            <div className="mt-8 pt-5 border-t border-[#F1F5F9] flex flex-col sm:flex-row items-center justify-between gap-3">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={() => goToStep(currentStep - 1)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#CBD5E1] hover:bg-[#F8FAFC] text-xs font-semibold text-[#475569] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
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
                className="w-full sm:w-auto min-w-[160px] h-11 px-6 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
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
