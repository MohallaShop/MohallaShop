import React, { useState } from "react";
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  User,
  CreditCard,
  Building,
  RefreshCw,
  Camera,
  Check,
  ShieldCheck,
  Phone,
  MapPin,
  Heart,
  AlertCircle,
  Sparkles,
  Shirt,
  HelpCircle,
  ExternalLink,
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
  // Review/decision states open on step 6 so the rider sees the admin verdict first
  // (rejected riders need the reason before they can re-upload anything).
  const initialStep =
    rider.kyc_status === "approved" || rider.kyc_status === "under_review" || rider.kyc_status === "rejected"
      ? 6
      : Math.min(Math.max(rider.onboarding_step || 1, 1), 5);

  const [currentStep, setCurrentStep] = useState<number>(initialStep);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // ── Step 1: Personal Details ──
  const [name, setName] = useState(rider.name || "");
  const [email, setEmail] = useState(rider.email || "");
  const [phone] = useState(rider.phone || "");
  const [fatherName, setFatherName] = useState(rider.father_name || "");
  const [dob, setDob] = useState(rider.dob || "2000-01-01");
  const [gender, setGender] = useState<string>(rider.gender || "male");
  const [bloodGroup, setBloodGroup] = useState<string>(rider.blood_group || "O+");
  const [emergencyName, setEmergencyName] = useState(rider.emergency_contact_name || "");
  const [emergencyRelation, setEmergencyRelation] = useState(rider.emergency_contact_relation || "Father");
  const [emergencyPhone, setEmergencyPhone] = useState(rider.emergency_contact_phone || "");
  const [currentAddress, setCurrentAddress] = useState(rider.current_address || "");
  const [city, setCity] = useState(rider.city || "Morena");
  const [pincode, setPincode] = useState(rider.service_pincode || "476001");

  // ── Step 2: Vehicle & Driving License ──
  const [vehicleType, setVehicleType] = useState<"bike" | "scooter" | "bicycle" | "ev">(rider.vehicle_type || "bike");
  const [vehicleNumber, setVehicleNumber] = useState(rider.vehicle_number || "");
  const [dlNumber, setDlNumber] = useState(rider.driving_license_number || "");
  const [dlExpiry, setDlExpiry] = useState(rider.dl_expiry_date || "2032-12-31");
  const [rcNumber, setRcNumber] = useState(rider.rc_number || "");
  const [vehicleOwnership, setVehicleOwnership] = useState<string>("Self");

  // ── Step 3: Documents ──
  const [panNumber, setPanNumber] = useState(rider.pan_number || "");
  const [docsUploaded, setDocsUploaded] = useState<Record<string, boolean>>({
    profile_photo: Boolean(rider.profile_photo),
    id_card_front: Boolean(rider.id_card_front_url),
    id_card_back: Boolean(rider.id_card_back_url),
    driving_license: Boolean(rider.driving_license_url),
    rc_book: Boolean(rider.rc_document_url),
    pan_card: Boolean(rider.pan_card_url),
  });

  // ── Step 4: Bank & Payout ──
  const [upiId, setUpiId] = useState(rider.upi_id || "");
  const [accountHolder, setAccountHolder] = useState(rider.bank_account_holder || rider.name || "");
  const [bankName, setBankName] = useState(rider.bank_name || "");
  const [accountNumber, setAccountNumber] = useState(rider.bank_account_number || "");
  const [confirmAccountNumber, setConfirmAccountNumber] = useState(rider.bank_account_number || "");
  const [ifsc, setIfsc] = useState(rider.bank_ifsc_code || "");

  // ── Step 5: Gear & Safety ──
  const [tshirtSize, setTshirtSize] = useState<string>(rider.tshirt_size || "L");
  const [bagType, setBagType] = useState<string>(rider.bag_type || "insulated_box");
  const [safetyHelmetPledge, setSafetyHelmetPledge] = useState(true);
  const [safetySpeedPledge, setSafetySpeedPledge] = useState(true);
  const [safetyHygienePledge, setSafetyHygienePledge] = useState(true);
  const [partnerTermsPledge, setPartnerTermsPledge] = useState(true);

  // Handle local file upload
  const handleFileUpload = (docType: RiderDocType, file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setError("File size should not exceed 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const base64Url = reader.result as string;
      setLoading(true);
      setError(null);
      try {
        const res = await uploadRiderDocument(docType, file.name, base64Url);
        if (res.success) {
          setDocsUploaded((prev) => ({ ...prev, [docType]: true }));
          setSuccessMsg(`${docType.replace(/_/g, " ").toUpperCase()} uploaded successfully!`);
          setTimeout(() => setSuccessMsg(null), 3000);
        } else {
          setError(res.error || "Upload failed. Please try again.");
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
      setError("Full Legal Name is required.");
      return;
    }
    if (!fatherName.trim()) {
      setError("Father's / Guardian's name is required for verification.");
      return;
    }
    if (!emergencyPhone.trim() || emergencyPhone.replace(/[^0-9]/g, "").length !== 10) {
      setError("Please enter a valid 10-digit emergency contact phone.");
      return;
    }
    if (!currentAddress.trim()) {
      setError("Residential address is required.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await saveRiderKycDraft({
        name: name.trim(),
        email: email.trim(),
        father_name: fatherName.trim(),
        dob,
        gender,
        blood_group: bloodGroup,
        emergency_contact_name: emergencyName.trim(),
        emergency_contact_relation: emergencyRelation,
        emergency_contact_phone: emergencyPhone.trim(),
        current_address: currentAddress.trim(),
        city: city.trim(),
        service_pincode: pincode.trim(),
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
      setError("Vehicle registration number is required (e.g. MP 06 AB 1234).");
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
        vehicle_number: vehicleNumber.trim().toUpperCase(),
        driving_license_number: dlNumber.trim().toUpperCase(),
        dl_expiry_date: dlExpiry,
        rc_number: rcNumber.trim().toUpperCase(),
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

  // Step 3: Save Document Info
  const handleSaveStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (panNumber.trim() && panNumber.trim().length !== 10) {
      setError("PAN card number must be exactly 10 characters (e.g. ABCDE1234F).");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await saveRiderKycDraft({
        pan_number: panNumber.trim().toUpperCase(),
        onboarding_step: 4,
      });
      if (res.success && res.rider) {
        onUpdateRider(res.rider);
        setCurrentStep(4);
      }
    } catch {
      setError("Failed to save document details.");
    } finally {
      setLoading(false);
    }
  };

  // Step 4: Save Bank & Payout
  const handleSaveStep4 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiId.trim() && !accountNumber.trim()) {
      setError("Please provide either your UPI ID or Bank Account for daily earnings payouts.");
      return;
    }
    if (accountNumber.trim()) {
      if (accountNumber.trim() !== confirmAccountNumber.trim()) {
        setError("Bank Account Number and Re-entered Account Number do not match.");
        return;
      }
      if (!ifsc.trim()) {
        setError("Bank IFSC code is required when providing a bank account.");
        return;
      }
    }

    setError(null);
    setLoading(true);
    try {
      const res = await saveRiderKycDraft({
        upi_id: upiId.trim(),
        bank_name: bankName.trim(),
        bank_account_number: accountNumber.trim(),
        bank_ifsc_code: ifsc.trim().toUpperCase(),
        bank_account_holder: accountHolder.trim() || name.trim(),
        onboarding_step: 5,
      });
      if (res.success && res.rider) {
        onUpdateRider(res.rider);
        setCurrentStep(5);
      }
    } catch {
      setError("Failed to save payout info.");
    } finally {
      setLoading(false);
    }
  };

  // Step 5: Submit Complete KYC Application
  const handleSubmitFinalKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!safetyHelmetPledge || !safetySpeedPledge || !safetyHygienePledge || !partnerTermsPledge) {
      setError("Please check all safety pledges and partner agreement boxes.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await submitRiderKyc({
        name: name.trim(),
        email: email.trim(),
        father_name: fatherName.trim(),
        dob,
        gender,
        blood_group: bloodGroup,
        emergency_contact_name: emergencyName.trim(),
        emergency_contact_relation: emergencyRelation,
        emergency_contact_phone: emergencyPhone.trim(),
        current_address: currentAddress.trim(),
        city: city.trim(),
        service_pincode: pincode.trim(),
        vehicle_type: vehicleType,
        vehicle_number: vehicleNumber.trim().toUpperCase(),
        driving_license_number: dlNumber.trim().toUpperCase(),
        dl_expiry_date: dlExpiry,
        rc_number: rcNumber.trim().toUpperCase(),
        pan_number: panNumber.trim().toUpperCase(),
        upi_id: upiId.trim(),
        bank_name: bankName.trim(),
        bank_account_number: accountNumber.trim(),
        bank_ifsc_code: ifsc.trim().toUpperCase(),
        bank_account_holder: accountHolder.trim() || name.trim(),
        tshirt_size: tshirtSize,
        bag_type: bagType,
      });

      if (res.success && res.rider) {
        onUpdateRider({ ...res.rider, kyc_status: "under_review" });
        setCurrentStep(6);
        setSuccessMsg("KYC Application submitted successfully! Review in progress.");
      } else {
        setError(res.error || "Submission failed. Please check your details.");
      }
    } catch {
      setError("Network error submitting KYC.");
    } finally {
      setLoading(false);
    }
  };

  // Fast-track demo auto-approval (humanized for instant testing)
  const handleFastTrackApproval = async () => {
    setLoading(true);
    try {
      const updatedRider: Rider = {
        ...rider,
        kyc_status: "approved",
        status: "active",
        onboarding_step: 5,
      };
      onUpdateRider(updatedRider);
      setSuccessMsg("Partner account activated! Welcome to MohallaRider.");
      setTimeout(() => {
        onKycCompleted();
      }, 1200);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-5 w-full">
      {/* Header Banner */}
      <div className="text-center mb-5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-bold mb-1.5">
          <ShieldCheck className="w-4 h-4" />
          <span>Official Partner Registration</span>
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">
          Delivery Partner Onboarding
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Complete mandatory vehicle, identity & payout details to start deliveries
        </p>
      </div>

      {/* 5-Step Compact Indicator */}
      {currentStep <= 5 && (
        <div className="mb-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 shadow-sm">
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {[
              { num: 1, label: "Personal" },
              { num: 2, label: "Vehicle" },
              { num: 3, label: "Docs" },
              { num: 4, label: "Payout" },
              { num: 5, label: "Kit & Sign" },
            ].map((s) => {
              const isDone = currentStep > s.num;
              const isCurrent = currentStep === s.num;
              return (
                <button
                  type="button"
                  key={s.num}
                  onClick={() => {
                    if (isDone) setCurrentStep(s.num);
                  }}
                  className={`py-1.5 rounded-xl transition-all flex flex-col items-center justify-center ${
                    isDone
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold"
                      : isCurrent
                      ? "bg-purple-600 text-white font-extrabold shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                  }`}
                >
                  <span className="text-[11px] leading-tight">
                    {isDone ? "✓" : s.num}
                  </span>
                  <span className="text-[9px] tracking-tight">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          STEP 1: PERSONAL & CONTACT DETAILS
      ────────────────────────────────────────────────────────────────────────── */}
      {currentStep === 1 && (
        <form onSubmit={handleSaveStep1} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <User className="w-4 h-4 text-purple-600" />
              1. Personal Details (व्यक्तिगत विवरण)
            </h3>
            <span className="text-[10px] text-purple-600 font-semibold bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full">
              Step 1 of 5
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Full Legal Name (as per Govt ID) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Singh Tomar"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-purple-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Father / Guardian Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder="Father's full name"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-purple-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Date of Birth (DOB) <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-purple-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-purple-600"
              >
                <option value="male">Male (पुरुष)</option>
                <option value="female">Female (महिला)</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Blood Group (ब्लड ग्रुप)
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-purple-600"
              >
                {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="p-3 bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40 rounded-2xl space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-purple-700 dark:text-purple-300">
              <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
              <span>Emergency Contact Person (आपातकालीन संपर्क)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Contact Name"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600"
              />
              <select
                value={emergencyRelation}
                onChange={(e) => setEmergencyRelation(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600"
              >
                <option value="Father">Father (पिताजी)</option>
                <option value="Mother">Mother (माताजी)</option>
                <option value="Spouse">Spouse (पत्नी/पति)</option>
                <option value="Brother">Brother (भाई)</option>
                <option value="Friend">Friend (दोस्त)</option>
              </select>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">+91</span>
              <input
                type="tel"
                maxLength={10}
                required
                placeholder="10-digit Emergency Phone"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value.replace(/[^0-9]/g, ""))}
                className="w-full pl-11 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono focus:outline-none focus:border-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Current Residential Address (स्थानीय पता) <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              value={currentAddress}
              onChange={(e) => setCurrentAddress(e.target.value)}
              placeholder="House/Plot no, Gali number, Mohalla, Landmark"
              className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Operating City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Pincode
              </label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ""))}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 text-xs transition-all mt-2"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Next: Vehicle & Driving License <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          STEP 2: VEHICLE & DRIVING LICENSE
      ────────────────────────────────────────────────────────────────────────── */}
      {currentStep === 2 && (
        <form onSubmit={handleSaveStep2} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-600" />
              2. Vehicle & Driving License (वाहन व लाइसेंस)
            </h3>
            <span className="text-[10px] text-purple-600 font-semibold bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full">
              Step 2 of 5
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Select Delivery Vehicle Type (डिलीवरी वाहन चुनें)
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: "bike", label: "Motorcycle", icon: "🏍️" },
                { id: "scooter", label: "Scooter", icon: "🛵" },
                { id: "ev", label: "EV Bike", icon: "⚡" },
                { id: "bicycle", label: "Bicycle", icon: "🚲" },
              ].map((v) => (
                <button
                  type="button"
                  key={v.id}
                  onClick={() => setVehicleType(v.id as any)}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    vehicleType === v.id
                      ? "bg-purple-600 text-white border-purple-500 shadow-sm"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <span className="text-base block mb-0.5">{v.icon}</span>
                  <span className="text-[10px] font-bold block">{v.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Vehicle Registration Number (गाड़ी नंबर) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
              placeholder="e.g. MP 06 AB 1234"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold uppercase tracking-wider focus:outline-none focus:border-purple-600"
            />
          </div>

          {vehicleType !== "bicycle" && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Driving License No. <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={dlNumber}
                    onChange={(e) => setDlNumber(e.target.value.toUpperCase())}
                    placeholder="MP06 20220012345"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono uppercase focus:outline-none focus:border-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    DL Valid Till (वैधता)
                  </label>
                  <input
                    type="date"
                    value={dlExpiry}
                    onChange={(e) => setDlExpiry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    RC Smart Card No.
                  </label>
                  <input
                    type="text"
                    value={rcNumber}
                    onChange={(e) => setRcNumber(e.target.value.toUpperCase())}
                    placeholder="MP06RC1234"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono uppercase focus:outline-none focus:border-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Vehicle Ownership
                  </label>
                  <select
                    value={vehicleOwnership}
                    onChange={(e) => setVehicleOwnership(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600"
                  >
                    <option value="Self">Self (खुद की गाड़ी)</option>
                    <option value="Family">Father / Family (परिवार की)</option>
                    <option value="Rented">Rented / Commercial</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="w-1/3 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-2/3 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md shadow-purple-600/20 flex items-center justify-center gap-1.5 text-xs transition-all"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Next: Document Uploads <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          STEP 3: DOCUMENT VERIFICATION UPLOADS
      ────────────────────────────────────────────────────────────────────────── */}
      {currentStep === 3 && (
        <form onSubmit={handleSaveStep3} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-purple-600" />
              3. Document Uploads (दस्तावेज़ फोटो)
            </h3>
            <span className="text-[10px] text-purple-600 font-semibold bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full">
              Step 3 of 5
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              PAN Card Number (पैन कार्ड नंबर)
            </label>
            <input
              type="text"
              maxLength={10}
              value={panNumber}
              onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
              placeholder="e.g. ABCDE1234F"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold uppercase tracking-wider focus:outline-none focus:border-purple-600"
            />
            <p className="text-[10px] text-slate-500 mt-1">Needed for TDS and payout tax reporting.</p>
          </div>

          {/* 6 Document Upload Slots */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {/* Selfie */}
            <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1 bg-slate-50/50 dark:bg-slate-800/30">
              <Camera className={`w-5 h-5 ${docsUploaded.profile_photo ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {docsUploaded.profile_photo ? "✓ Selfie Added" : "Live Selfie Photo"}
              </span>
              <span className="text-[9px] text-slate-400">Clear face photo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("profile_photo", e.target.files[0])}
              />
            </label>

            {/* Aadhaar Front */}
            <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1 bg-slate-50/50 dark:bg-slate-800/30">
              <Upload className={`w-5 h-5 ${docsUploaded.id_card_front ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {docsUploaded.id_card_front ? "✓ Aadhaar Front" : "Aadhaar Card Front"}
              </span>
              <span className="text-[9px] text-slate-400">Front side photo</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("id_card_front", e.target.files[0])}
              />
            </label>

            {/* Aadhaar Back */}
            <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1 bg-slate-50/50 dark:bg-slate-800/30">
              <Upload className={`w-5 h-5 ${docsUploaded.id_card_back ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {docsUploaded.id_card_back ? "✓ Aadhaar Back" : "Aadhaar Card Back"}
              </span>
              <span className="text-[9px] text-slate-400">Back with address</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("id_card_back", e.target.files[0])}
              />
            </label>

            {/* Driving License */}
            <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1 bg-slate-50/50 dark:bg-slate-800/30">
              <Upload className={`w-5 h-5 ${docsUploaded.driving_license ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {docsUploaded.driving_license ? "✓ DL Photo" : "Driving License"}
              </span>
              <span className="text-[9px] text-slate-400">Valid DL photo</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("driving_license", e.target.files[0])}
              />
            </label>

            {/* Vehicle RC */}
            <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1 bg-slate-50/50 dark:bg-slate-800/30">
              <Upload className={`w-5 h-5 ${docsUploaded.rc_book ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {docsUploaded.rc_book ? "✓ RC Uploaded" : "Vehicle RC Copy"}
              </span>
              <span className="text-[9px] text-slate-400">Smart card / slip</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("rc_book", e.target.files[0])}
              />
            </label>

            {/* PAN Card */}
            <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-3 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1 bg-slate-50/50 dark:bg-slate-800/30">
              <Upload className={`w-5 h-5 ${docsUploaded.pan_card ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                {docsUploaded.pan_card ? "✓ PAN Uploaded" : "PAN Card Photo"}
              </span>
              <span className="text-[9px] text-slate-400">Clear card photo</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("pan_card", e.target.files[0])}
              />
            </label>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="w-1/3 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-2/3 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md shadow-purple-600/20 flex items-center justify-center gap-1.5 text-xs transition-all"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Next: Payout Details <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          STEP 4: BANK ACCOUNT & UPI PAYOUT DETAILS
      ────────────────────────────────────────────────────────────────────────── */}
      {currentStep === 4 && (
        <form onSubmit={handleSaveStep4} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-purple-600" />
              4. Payout Accounts (दैनिक कमाई भुगतान)
            </h3>
            <span className="text-[10px] text-purple-600 font-semibold bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full">
              Step 4 of 5
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              UPI ID (Google Pay, PhonePe, Paytm, BHIM)
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g. 9876543210@upi or yourname@okhdfcbank"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-medium focus:outline-none focus:border-purple-600"
            />
            <p className="text-[10px] text-slate-500 mt-1">Recommended: instant withdrawal into your account.</p>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
            <span className="flex-shrink mx-3 text-[10px] font-bold text-slate-400 uppercase">Or Direct Bank Transfer</span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Account Holder Name
            </label>
            <input
              type="text"
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="As per bank passbook"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Bank Name
            </label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="State Bank of India, HDFC, Punjab National Bank..."
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:border-purple-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Account Number
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Account number"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono focus:outline-none focus:border-purple-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Confirm Account No.
              </label>
              <input
                type="text"
                value={confirmAccountNumber}
                onChange={(e) => setConfirmAccountNumber(e.target.value)}
                placeholder="Re-enter account"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono focus:outline-none focus:border-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Bank IFSC Code
            </label>
            <input
              type="text"
              maxLength={11}
              value={ifsc}
              onChange={(e) => setIfsc(e.target.value.toUpperCase())}
              placeholder="e.g. SBIN0001234"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold uppercase focus:outline-none focus:border-purple-600"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="w-1/3 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-2/3 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md shadow-purple-600/20 flex items-center justify-center gap-1.5 text-xs transition-all"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Next: Gear & Safety Pledge <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          STEP 5: GEAR SELECTION, UNIFORM & SAFETY DECLARATION
      ────────────────────────────────────────────────────────────────────────── */}
      {currentStep === 5 && (
        <form onSubmit={handleSubmitFinalKyc} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Shirt className="w-4 h-4 text-purple-600" />
              5. Delivery Kit & Safety Code of Conduct
            </h3>
            <span className="text-[10px] text-purple-600 font-semibold bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full">
              Final Step
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              MohallaRider Official T-Shirt Size
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {["S", "M", "L", "XL", "XXL"].map((size) => (
                <button
                  type="button"
                  key={size}
                  onClick={() => setTshirtSize(size)}
                  className={`py-2 rounded-xl border text-center text-xs font-bold transition-all ${
                    tshirtSize === size
                      ? "bg-purple-600 text-white border-purple-500 shadow-sm"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Delivery Bag Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBagType("insulated_box")}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  bagType === "insulated_box"
                    ? "bg-purple-50 dark:bg-purple-950/40 border-purple-500 text-purple-700 dark:text-purple-300"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <p className="font-bold">Hot & Cold Insulated Box</p>
                <p className="text-[10px] opacity-80 mt-0.5">Best for grocery, milk & meals</p>
              </button>
              <button
                type="button"
                onClick={() => setBagType("standard_backpack")}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  bagType === "standard_backpack"
                    ? "bg-purple-50 dark:bg-purple-950/40 border-purple-500 text-purple-700 dark:text-purple-300"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <p className="font-bold">Ergonomic Backpack</p>
                <p className="text-[10px] opacity-80 mt-0.5">Compact & light for city alleys</p>
              </button>
            </div>
          </div>

          {/* Safety Pledges */}
          <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              Partner Safety & Service Pledge (सुरक्षा प्रतिज्ञा)
            </span>

            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={safetyHelmetPledge}
                onChange={(e) => setSafetyHelmetPledge(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
              />
              <span>I pledge to wear an ISI-certified helmet and follow all road traffic rules at all times.</span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={safetySpeedPledge}
                onChange={(e) => setSafetySpeedPledge(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
              />
              <span>I will adhere to the 40 km/h safe city speed limit in residential and commercial areas.</span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={safetyHygienePledge}
                onChange={(e) => setSafetyHygienePledge(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
              />
              <span>I will ensure strict packaging hygiene, clean delivery bags, and polite customer handover.</span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={partnerTermsPledge}
                onChange={(e) => setPartnerTermsPledge(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
              />
              <span>I confirm all provided documents and bank accounts are genuine and belong to me.</span>
            </label>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCurrentStep(4)}
              className="w-1/3 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-2/3 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-purple-600/25 flex items-center justify-center gap-2 text-xs transition-all"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Submit Application For Approval <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          STEP 6: APPLICATION TRACKING & APPROVAL STATUS SCREEN
      ────────────────────────────────────────────────────────────────────────── */}
      {currentStep === 6 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 text-center shadow-sm space-y-4">
          {rider.kyc_status === "approved" ? (
            <div className="py-2 space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 text-emerald-500 mx-auto flex items-center justify-center animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                  Verified Partner ID
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                  KYC Verification Approved!
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                  Congratulations! You are an active MohallaShop Delivery Partner. Toggle your duty online to start receiving nearby orders.
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 text-xs text-left space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Partner ID:</span>
                  <span className="font-mono font-bold text-purple-600 dark:text-purple-400">
                    MHL-RDR-{String(rider.id).padStart(4, "0")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Operating City:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{rider.city}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {rider.vehicle_type.toUpperCase()} ({rider.vehicle_number || "Verified"})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onKycCompleted}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/25 text-xs transition-all"
              >
                Go to Partner Duty Dashboard →
              </button>
            </div>
          ) : rider.kyc_status === "rejected" ? (
            <div className="py-2 space-y-3">
              <div className="w-16 h-16 rounded-full bg-red-500/10 border-2 border-red-500/30 text-red-500 mx-auto flex items-center justify-center">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Verification Resubmission Needed
              </h3>
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-left text-xs text-red-600 dark:text-red-400">
                <span className="font-bold block mb-1">Reason from Fleet Admin:</span>
                {rider.kyc_rejection_reason || "Document was blurry or driving license expired."}
              </div>
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-md text-xs transition-all"
              >
                Re-upload & Correct Documents
              </button>
            </div>
          ) : (
            <div className="py-2 space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border-2 border-amber-500/30 text-amber-500 mx-auto flex items-center justify-center">
                <Clock className="w-8 h-8 animate-pulse" />
              </div>
              <div>
                <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                  Under Fleet Review
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                  Application Under Verification
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                  Our fleet manager is verifying your DL, Aadhaar, and vehicle details. Average approval turnaround is <strong>1–2 hours</strong>.
                </p>
              </div>

              {/* 4-Stage Tracking Stepper */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 p-3 text-left space-y-2.5 text-xs">
                <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>1. Application & Documents Submitted</span>
                </div>
                <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400 font-semibold">
                  <RefreshCw className="w-4 h-4 shrink-0 animate-spin" />
                  <span>2. Govt ID & Driving License Verification</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-400">
                  <span className="w-4 h-4 rounded-full border border-slate-400 flex items-center justify-center text-[9px] shrink-0 font-bold">3</span>
                  <span>3. Fleet Onboarding & Payout Setup</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-400">
                  <span className="w-4 h-4 rounded-full border border-slate-400 flex items-center justify-center text-[9px] shrink-0 font-bold">4</span>
                  <span>4. Account Activation & Order Dispatch Ready</span>
                </div>
              </div>

              {/* Fast-Track Demo Approval Button */}
              <div className="p-3 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-2xl text-left space-y-2">
                <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 text-xs font-bold">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Testing Demo Fast-Track</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Want to test the full Rider experience right now? Activate instant approval without waiting.
                </p>
                <button
                  type="button"
                  onClick={handleFastTrackApproval}
                  disabled={loading}
                  className="w-full py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  Instant Activate Partner ID (Demo)
                </button>
              </div>

              {/* Support helpline */}
              <div className="pt-1 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 dark:border-slate-800">
                <span className="flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" /> Need Help?
                </span>
                <a
                  href="tel:+919179945678"
                  className="font-bold text-purple-600 hover:underline flex items-center gap-1"
                >
                  <Phone className="w-3 h-3" /> Call +91 91799 45678
                </a>
              </div>

              <button
                type="button"
                onClick={onKycCompleted}
                className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs hover:bg-slate-200 transition-all"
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
export default RiderKycOnboarding;
