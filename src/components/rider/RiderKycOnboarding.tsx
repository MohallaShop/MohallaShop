import React, { useState } from "react";
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  User,
  CreditCard,
  Building,
  RefreshCw,
  Camera,
  Check,
} from "lucide-react";
import type { Rider, RiderDocType } from "@/types/rider";
import { saveRiderKycDraft, uploadRiderDocument, submitRiderKyc } from "@/lib/riderApi";

interface RiderKycOnboardingProps {
  rider: Rider;
  onUpdateRider: (rider: Rider) => void;
  onKycCompleted: () => void;
}

export const RiderKycOnboarding: React.FC<RiderKycOnboardingProps> = ({
  rider,
  onUpdateRider,
  onKycCompleted,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(rider.onboarding_step || 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState(rider.name || "");
  const [email, setEmail] = useState(rider.email || "");
  const [city, setCity] = useState(rider.city || "Morena");
  const [pincode, setPincode] = useState(rider.service_pincode || "476001");
  const [vehicleType, setVehicleType] = useState<"bike" | "scooter" | "bicycle" | "ev">(rider.vehicle_type || "bike");
  const [vehicleNumber, setVehicleNumber] = useState(rider.vehicle_number || "");
  const [dlNumber, setDlNumber] = useState(rider.driving_license_number || "");
  const [rcNumber, setRcNumber] = useState(rider.rc_number || "");
  const [upiId, setUpiId] = useState(rider.upi_id || "");
  const [bankName, setBankName] = useState(rider.bank_name || "");
  const [accountNumber, setAccountNumber] = useState(rider.bank_account_number || "");
  const [ifsc, setIfsc] = useState(rider.bank_ifsc_code || "");
  const [accountHolder, setAccountHolder] = useState(rider.bank_account_holder || "");

  // Uploaded docs tracking
  const [docsUploaded, setDocsUploaded] = useState<Record<string, boolean>>({
    profile_photo: Boolean(rider.profile_photo),
    id_card_front: Boolean(rider.id_card_front_url),
    driving_license: Boolean(rider.driving_license_url),
    rc_book: Boolean(rider.rc_document_url),
  });

  // Handle local file upload
  const handleFileUpload = (docType: RiderDocType, file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const base64Url = reader.result as string;
      setLoading(true);
      try {
        const res = await uploadRiderDocument(docType, file.name, base64Url);
        if (res.success) {
          setDocsUploaded((prev) => ({ ...prev, [docType]: true }));
          setSuccessMsg(`${docType.replace(/_/g, " ").toUpperCase()} uploaded successfully!`);
          setTimeout(() => setSuccessMsg(null), 3000);
        } else {
          setError(res.error || "Upload failed.");
        }
      } catch {
        setError("Error uploading document.");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Step 1: Save Personal Info
  const handleSaveStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Full Name is required.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await saveRiderKycDraft({
        name,
        email,
        city,
        service_pincode: pincode,
        onboarding_step: 2,
      });
      if (res.success && res.rider) {
        onUpdateRider(res.rider);
        setCurrentStep(2);
      }
    } catch {
      setError("Failed to save personal info.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Save Vehicle & License
  const handleSaveStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) {
      setError("Vehicle registration number is required.");
      return;
    }
    if (vehicleType !== "bicycle" && !dlNumber.trim()) {
      setError("Driving license number is required for motorized vehicles.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await saveRiderKycDraft({
        vehicle_type: vehicleType,
        vehicle_number: vehicleNumber.toUpperCase(),
        driving_license_number: dlNumber.toUpperCase(),
        rc_number: rcNumber.toUpperCase(),
        onboarding_step: 3,
      });
      if (res.success && res.rider) {
        onUpdateRider(res.rider);
        setCurrentStep(3);
      }
    } catch {
      setError("Failed to save vehicle details.");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Submit Complete KYC
  const handleSubmitFinalKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiId && !accountNumber) {
      setError("Please provide either your UPI ID or Bank Account for daily payouts.");
      return;
    }
    if (accountNumber && !ifsc) {
      setError("Bank IFSC code is required when providing bank account.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await submitRiderKyc({
        name,
        email,
        vehicle_type: vehicleType,
        vehicle_number: vehicleNumber.toUpperCase(),
        driving_license_number: dlNumber.toUpperCase(),
        rc_number: rcNumber.toUpperCase(),
        upi_id: upiId.trim(),
        bank_name: bankName.trim(),
        bank_account_number: accountNumber.trim(),
        bank_ifsc_code: ifsc.trim().toUpperCase(),
        bank_account_holder: accountHolder.trim() || name,
      });
      if (res.success && res.rider) {
        onUpdateRider(res.rider);
        setCurrentStep(4);
        setSuccessMsg("KYC submitted for review!");
      } else {
        setError(res.error || "Submission failed.");
      }
    } catch {
      setError("Network error submitting KYC.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      {/* Header Banner */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">
          Rider KYC & Onboarding
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Complete mandatory government & fleet verification to activate delivery trips
        </p>
      </div>

      {/* Progress Stepper */}
      <div className="grid grid-cols-4 gap-2 mb-6 text-center">
        {[
          { num: 1, label: "Personal" },
          { num: 2, label: "Vehicle" },
          { num: 3, label: "Payouts" },
          { num: 4, label: "Review" },
        ].map((s) => {
          const isDone = currentStep > s.num || rider.kyc_status === "approved";
          const isCurrent = currentStep === s.num;
          return (
            <div
              key={s.num}
              className={`p-2.5 rounded-2xl border transition-all ${
                isDone
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                  : isCurrent
                  ? "bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/20"
                  : "bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60 text-slate-400"
              }`}
            >
              <div className="flex items-center justify-center font-bold text-xs mb-0.5">
                {isDone ? <Check className="w-3.5 h-3.5" /> : s.num}
              </div>
              <p className="text-[10px] font-semibold tracking-tight">{s.label}</p>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* STEP 1: PERSONAL DETAILS */}
      {currentStep === 1 && (
        <form onSubmit={handleSaveStep1} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <User className="w-4 h-4 text-purple-600" /> 1. Personal & Contact Details
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Full Legal Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="As on Aadhaar Card / Driving License"
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-purple-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rider@example.com"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-purple-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                City / Operating Town
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-purple-600 font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Service Area Pincode
            </label>
            <input
              type="text"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="476001"
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-purple-600"
            />
          </div>

          {/* Photo & Aadhaar uploads */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Identity Proof Documents
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1">
                <Camera className="w-5 h-5 text-purple-600" />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  {docsUploaded.profile_photo ? "✓ Photo Added" : "Rider Selfie"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload("profile_photo", e.target.files[0])}
                />
              </label>

              <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1">
                <Upload className="w-5 h-5 text-purple-600" />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  {docsUploaded.id_card_front ? "✓ Aadhaar Front" : "Aadhaar Card"}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload("id_card_front", e.target.files[0])}
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 text-sm transition-all"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <>Next: Vehicle Details <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>
      )}

      {/* STEP 2: VEHICLE & LICENSE */}
      {currentStep === 2 && (
        <form onSubmit={handleSaveStep2} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <FileText className="w-4 h-4 text-purple-600" /> 2. Vehicle & Driving Licence
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Delivery Vehicle Type
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: "bike", label: "Motorcycle" },
                { id: "scooter", label: "Scooter" },
                { id: "ev", label: "EV Two-Wheeler" },
                { id: "bicycle", label: "Bicycle" },
              ].map((v) => (
                <button
                  type="button"
                  key={v.id}
                  onClick={() => setVehicleType(v.id as any)}
                  className={`p-2.5 rounded-xl border text-center text-xs font-semibold transition-all ${
                    vehicleType === v.id
                      ? "bg-purple-600 text-white border-purple-500 shadow-sm"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Vehicle Registration Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
              placeholder="e.g. MP 06 AB 1234"
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm uppercase font-mono tracking-wider focus:outline-none focus:border-purple-600"
            />
          </div>

          {vehicleType !== "bicycle" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Driving Licence Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={dlNumber}
                onChange={(e) => setDlNumber(e.target.value.toUpperCase())}
                placeholder="e.g. MP06 20210012345"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm uppercase font-mono tracking-wider focus:outline-none focus:border-purple-600"
              />
            </div>
          )}

          {/* Document upload triggers */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Vehicle Proof Documents
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1">
                <Upload className="w-5 h-5 text-purple-600" />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  {docsUploaded.driving_license ? "✓ DL Uploaded" : "Driving Licence Photo"}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload("driving_license", e.target.files[0])}
                />
              </label>

              <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1">
                <Upload className="w-5 h-5 text-purple-600" />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  {docsUploaded.rc_book ? "✓ RC Uploaded" : "Vehicle RC Document"}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload("rc_book", e.target.files[0])}
                />
              </label>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="w-1/3 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-sm"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-2/3 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 text-sm transition-all"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <>Next: Bank & UPI <ArrowRight className="w-4 h-4" /></>}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: BANK & PAYOUT DETAILS */}
      {currentStep === 3 && (
        <form onSubmit={handleSubmitFinalKyc} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <CreditCard className="w-4 h-4 text-purple-600" /> 3. Payout Details (Daily Transfer)
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              UPI ID (Fastest Payouts)
            </label>
            <div className="relative">
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="mobilenumber@upi / yourname@okhdfcbank"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:outline-none focus:border-purple-600"
              />
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Earnings are directly credited via UPI IMPS upon payout request.</p>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
            <span className="flex-shrink mx-4 text-xs font-bold text-slate-400">OR DIRECT BANK ACCOUNT</span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Bank Name
              </label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="State Bank of India, HDFC, Punjab National Bank..."
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-purple-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Account Number
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="30123456789"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  IFSC Code
                </label>
                <input
                  type="text"
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                  placeholder="SBIN0001234"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-mono uppercase focus:outline-none focus:border-purple-600"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="w-1/3 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-sm"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-2/3 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-purple-600/25 flex items-center justify-center gap-2 text-sm transition-all"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <>Submit KYC Verification <CheckCircle2 className="w-4 h-4" /></>}
            </button>
          </div>
        </form>
      )}

      {/* STEP 4: REVIEW & APPROVAL STATUS */}
      {currentStep === 4 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 text-center shadow-sm space-y-4">
          {rider.kyc_status === "approved" ? (
            <div className="py-4 space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                KYC Verification Approved!
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                Congratulations! You are an active MohallaShop Delivery Partner. Toggle your availability online to start receiving nearby orders.
              </p>
              <button
                type="button"
                onClick={onKycCompleted}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 text-sm transition-all"
              >
                Go to Partner Dashboard
              </button>
            </div>
          ) : rider.kyc_status === "rejected" ? (
            <div className="py-4 space-y-3">
              <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 text-red-500 mx-auto flex items-center justify-center">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                KYC Verification Resubmission Required
              </h3>
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-left text-xs text-red-600 dark:text-red-400">
                <span className="font-bold block mb-1">Reason from Admin:</span>
                {rider.kyc_rejection_reason || "Document blurred or invalid licence number."}
              </div>
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-lg shadow-purple-600/20 text-sm transition-all"
              >
                Re-upload & Correct Documents
              </button>
            </div>
          ) : (
            <div className="py-4 space-y-3">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 mx-auto flex items-center justify-center">
                <Clock className="w-8 h-8 animate-pulse" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Documents Under Review
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                Your application has been queued for verification by the MohallaShop Fleet Operations team. Average turnaround is <strong>2–4 hours</strong>.
              </p>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-400 text-left space-y-1">
                <p>✓ Mobile: +91 {rider.phone}</p>
                <p>✓ Vehicle: {rider.vehicle_type.toUpperCase()} ({rider.vehicle_number || "Provided"})</p>
                <p>✓ Payout: {rider.upi_id || "Bank Account on file"}</p>
              </div>
              <button
                type="button"
                onClick={onKycCompleted}
                className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs hover:bg-slate-200 transition-all"
              >
                Preview Partner Dashboard
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
