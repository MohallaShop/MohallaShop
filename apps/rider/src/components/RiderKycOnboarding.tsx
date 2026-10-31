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

  // Application decisions are made by the fleet admin only. No client-side approval.

  return (
    <div className="rider-width-full rider-padding-inline-4 rider-small-screen-padding-inline-8 rider-padding-block-6 rider-margin-inline-0">
      {/* Header Banner */}
      <div className="rider-text-align- rider-margin-bottom-5">
        <div className="rider-display-inline-flex rider-align-items-center rider-gap-1-5 rider-padding-inline-3 rider-padding-block-1 rider-border-radius--756c6c rider-background-purple-500-10 rider-text-color-purple-600 rider-dark-theme-text-color-purple-400 rider-font-size- rider-font-weight-bold rider-margin-bottom-1-5">
          <ShieldCheck className="rider-width-4 rider-height-4" />
          <span>Official Partner Registration</span>
        </div>
        <h2 className="rider-text-color-xl rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white">
          Delivery Partner Onboarding
        </h2>
        <p className="rider-font-size- rider-text-color-slate-500 rider-margin-top-0-5">
          Complete mandatory vehicle, identity & payout details to start deliveries
        </p>
      </div>

      {/* 5-Step Compact Indicator */}
      {currentStep <= 5 && (
        <div className="rider-margin-bottom-5 rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius--32786c rider-padding-2-5 rider-box-shadow--2d736d">
          <div className="rider-display-grid rider-grid-columns-5 rider-gap-1-5 rider-text-align-">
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
                  className={`rider-padding-block-1-5 rider-border-radius--2d786c rider-transition-all rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center ${
                    isDone
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold"
                      : isCurrent
                      ? "bg-purple-600 text-white font-extrabold shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                  }`}
                >
                  <span className="rider-font-size--70785d rider-line-height-tight">
                    {isDone ? "✓" : s.num}
                  </span>
                  <span className="rider-font-size--70785d rider-letter-spacing-tight">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <div className="rider-margin-bottom-4 rider-padding-3 rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-30 rider-border-radius--32786c rider-text-color-red-600 rider-dark-theme-text-color-red-400 rider-font-size- rider-display-flex rider-align-items-center rider-gap-2">
          <AlertTriangle className="rider-width-4 rider-height-4 rider-flex-shrink-" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="rider-margin-bottom-4 rider-padding-3 rider-background-emerald-500-10 rider-border-width-default rider-style-border-emerald-500-30 rider-border-radius--32786c rider-text-color-emerald-600 rider-dark-theme-text-color-emerald-400 rider-font-size- rider-display-flex rider-align-items-center rider-gap-2">
          <CheckCircle2 className="rider-width-4 rider-height-4 rider-flex-shrink-" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          STEP 1: PERSONAL & CONTACT DETAILS
      ────────────────────────────────────────────────────────────────────────── */}
      {currentStep === 1 && (
        <form onSubmit={handleSaveStep1} className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-box-shadow--2d736d rider-children-space-block-3-5">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2-5">
            <h3 className="rider-font-weight-bold rider-font-size--2d736d rider-text-color-slate-900 rider-dark-theme-text-color-white rider-display-flex rider-align-items-center rider-gap-2">
              <User className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
              1. Personal Details (व्यक्तिगत विवरण)
            </h3>
            <span className="rider-font-size--70785d rider-text-color-purple-600 rider-font-weight-semibold rider-background-purple-50 rider-dark-theme-background-purple-950 rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--756c6c">
              Step 1 of 5
            </span>
          </div>

          <div>
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
              Full Legal Name (as per Govt ID) <span className="rider-text-color-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Singh Tomar"
              className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size--2d736d rider-focus-outline-none rider-focus-style-border-purple-600"
            />
          </div>

          <div className="rider-display-grid rider-grid-columns-2 rider-gap-2-5">
            <div>
              <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                Father / Guardian Name <span className="rider-text-color-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder="Father's full name"
                className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size--2d736d rider-focus-outline-none rider-focus-style-border-purple-600"
              />
            </div>
            <div>
              <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                Date of Birth (DOB) <span className="rider-text-color-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size--2d736d rider-focus-outline-none rider-focus-style-border-purple-600"
              />
            </div>
          </div>

          <div className="rider-display-grid rider-grid-columns-2 rider-gap-2-5">
            <div>
              <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size--2d736d rider-focus-outline-none rider-focus-style-border-purple-600"
              >
                <option value="male">Male (पुरुष)</option>
                <option value="female">Female (महिला)</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                Blood Group (ब्लड ग्रुप)
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size--2d736d rider-focus-outline-none rider-focus-style-border-purple-600"
              >
                {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="rider-padding-3 rider-background-purple-50-60 rider-dark-theme-background-purple-950-20 rider-border-width-default rider-style-border-purple-200 rider-dark-theme-style-border-purple-900-40 rider-border-radius--32786c rider-children-space-block-2-5">
            <div className="rider-display-flex rider-align-items-center rider-gap-1-5 rider-font-size- rider-font-weight-bold rider-text-color-purple-700 rider-dark-theme-text-color-purple-300">
              <Heart className="rider-width-3-5 rider-height-3-5 rider-text-color-red-500 rider-style-fill-red-500" />
              <span>Emergency Contact Person (आपातकालीन संपर्क)</span>
            </div>
            <div className="rider-display-grid rider-grid-columns-2 rider-gap-2">
              <input
                type="text"
                required
                placeholder="Contact Name"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-focus-outline-none rider-focus-style-border-purple-600"
              />
              <select
                value={emergencyRelation}
                onChange={(e) => setEmergencyRelation(e.target.value)}
                className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-focus-outline-none rider-focus-style-border-purple-600"
              >
                <option value="Father">Father (पिताजी)</option>
                <option value="Mother">Mother (माताजी)</option>
                <option value="Spouse">Spouse (पत्नी/पति)</option>
                <option value="Brother">Brother (भाई)</option>
                <option value="Friend">Friend (दोस्त)</option>
              </select>
            </div>
            <div className="rider-position-relative">
              <span className="rider-position-absolute rider-inset-left-3 rider-inset-top-2-5 rider-font-size- rider-text-color-slate-400 rider-font-weight-bold">+91</span>
              <input
                type="tel"
                maxLength={10}
                required
                placeholder="10-digit Emergency Phone"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value.replace(/[^0-9]/g, ""))}
                className="rider-width-full rider-padding-left-11 rider-padding-right-3 rider-padding-block-2 rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-family- rider-focus-outline-none rider-focus-style-border-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
              Current Residential Address (स्थानीय पता) <span className="rider-text-color-red-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              value={currentAddress}
              onChange={(e) => setCurrentAddress(e.target.value)}
              placeholder="House/Plot no, Gali number, Mohalla, Landmark"
              className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-focus-outline-none rider-focus-style-border-purple-600 rider-style-resize-none"
            />
          </div>

          <div className="rider-display-grid rider-grid-columns-2 rider-gap-2-5">
            <div>
              <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                Operating City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-weight-bold"
              />
            </div>
            <div>
              <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                Pincode
              </label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ""))}
                className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-family-"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rider-width-full rider-padding-block-3 rider-background-purple-600 rider-hover-background-purple-700 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-box-shadow--2d6d64 rider-box-shadow--2f3230 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-2 rider-font-size- rider-transition-all rider-margin-top-2"
          >
            {loading ? (
              <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
            ) : (
              <>
                Next: Vehicle & Driving License <ArrowRight className="rider-width-4 rider-height-4" />
              </>
            )}
          </button>
        </form>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          STEP 2: VEHICLE & DRIVING LICENSE
      ────────────────────────────────────────────────────────────────────────── */}
      {currentStep === 2 && (
        <form onSubmit={handleSaveStep2} className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-box-shadow--2d736d rider-children-space-block-3-5">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2-5">
            <h3 className="rider-font-weight-bold rider-font-size--2d736d rider-text-color-slate-900 rider-dark-theme-text-color-white rider-display-flex rider-align-items-center rider-gap-2">
              <FileText className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
              2. Vehicle & Driving License (वाहन व लाइसेंस)
            </h3>
            <span className="rider-font-size--70785d rider-text-color-purple-600 rider-font-weight-semibold rider-background-purple-50 rider-dark-theme-background-purple-950 rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--756c6c">
              Step 2 of 5
            </span>
          </div>

          <div>
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1-5">
              Select Delivery Vehicle Type (डिलीवरी वाहन चुनें)
            </label>
            <div className="rider-display-grid rider-grid-columns-4 rider-gap-1-5">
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
                  className={`rider-padding-2 rider-border-radius--2d786c rider-border-width-default rider-text-align- rider-transition-all ${
                    vehicleType === v.id
                      ? "bg-purple-600 text-white border-purple-500 shadow-sm"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <span className="rider-font-size--617365 rider-display-block rider-margin-bottom-0-5">{v.icon}</span>
                  <span className="rider-font-size--70785d rider-font-weight-bold rider-display-block">{v.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
              Vehicle Registration Number (गाड़ी नंबर) <span className="rider-text-color-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
              placeholder="e.g. MP 06 AB 1234"
              className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-family- rider-font-weight-bold rider-text-transform-uppercase rider-letter-spacing-wider rider-focus-outline-none rider-focus-style-border-purple-600"
            />
          </div>

          {vehicleType !== "bicycle" && (
            <>
              <div className="rider-display-grid rider-grid-columns-2 rider-gap-2-5">
                <div>
                  <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                    Driving License No. <span className="rider-text-color-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={dlNumber}
                    onChange={(e) => setDlNumber(e.target.value.toUpperCase())}
                    placeholder="MP06 20220012345"
                    className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-family- rider-text-transform-uppercase rider-focus-outline-none rider-focus-style-border-purple-600"
                  />
                </div>
                <div>
                  <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                    DL Valid Till (वैधता)
                  </label>
                  <input
                    type="date"
                    value={dlExpiry}
                    onChange={(e) => setDlExpiry(e.target.value)}
                    className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-focus-outline-none rider-focus-style-border-purple-600"
                  />
                </div>
              </div>

              <div className="rider-display-grid rider-grid-columns-2 rider-gap-2-5">
                <div>
                  <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                    RC Smart Card No.
                  </label>
                  <input
                    type="text"
                    value={rcNumber}
                    onChange={(e) => setRcNumber(e.target.value.toUpperCase())}
                    placeholder="MP06RC1234"
                    className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-family- rider-text-transform-uppercase rider-focus-outline-none rider-focus-style-border-purple-600"
                  />
                </div>
                <div>
                  <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                    Vehicle Ownership
                  </label>
                  <select
                    value={vehicleOwnership}
                    onChange={(e) => setVehicleOwnership(e.target.value)}
                    className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-focus-outline-none rider-focus-style-border-purple-600"
                  >
                    <option value="Self">Self (खुद की गाड़ी)</option>
                    <option value="Family">Father / Family (परिवार की)</option>
                    <option value="Rented">Rented / Commercial</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="rider-display-flex rider-gap-2 rider-padding-top-2">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="rider-width-1-3 rider-padding-block-2-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rider-width-2-3 rider-padding-block-2-5 rider-background-purple-600 rider-hover-background-purple-700 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-box-shadow--2d6d64 rider-box-shadow--2f3230 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-font-size- rider-transition-all"
            >
              {loading ? (
                <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
              ) : (
                <>
                  Next: Document Uploads <ArrowRight className="rider-width-4 rider-height-4" />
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
        <form onSubmit={handleSaveStep3} className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-box-shadow--2d736d rider-children-space-block-3-5">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2-5">
            <h3 className="rider-font-weight-bold rider-font-size--2d736d rider-text-color-slate-900 rider-dark-theme-text-color-white rider-display-flex rider-align-items-center rider-gap-2">
              <Camera className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
              3. Document Uploads (दस्तावेज़ फोटो)
            </h3>
            <span className="rider-font-size--70785d rider-text-color-purple-600 rider-font-weight-semibold rider-background-purple-50 rider-dark-theme-background-purple-950 rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--756c6c">
              Step 3 of 5
            </span>
          </div>

          <div>
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
              PAN Card Number (पैन कार्ड नंबर)
            </label>
            <input
              type="text"
              maxLength={10}
              value={panNumber}
              onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
              placeholder="e.g. ABCDE1234F"
              className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-family- rider-font-weight-bold rider-text-transform-uppercase rider-letter-spacing-wider rider-focus-outline-none rider-focus-style-border-purple-600"
            />
            <p className="rider-font-size--70785d rider-text-color-slate-500 rider-margin-top-1">Needed for TDS and payout tax reporting.</p>
          </div>

          {/* 6 Document Upload Slots */}
          <div className="rider-display-grid rider-grid-columns-2 rider-gap-2-5 rider-padding-top-1">
            {/* Selfie */}
            <label className="rider-border-width-2 rider-style-border-dashed rider-style-border-slate-300 rider-dark-theme-style-border-slate-700 rider-hover-style-border-purple-500 rider-border-radius--32786c rider-padding-3 rider-text-align- rider-cursor-pointer rider-transition-all rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-gap-1 rider-background-slate-50-50 rider-dark-theme-background-slate-800-30">
              <Camera className={`rider-width-5 rider-height-5 ${docsUploaded.profile_photo ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="rider-font-size--70785d rider-font-weight-bold rider-text-color-slate-800 rider-dark-theme-text-color-slate-200">
                {docsUploaded.profile_photo ? "✓ Selfie Added" : "Live Selfie Photo"}
              </span>
              <span className="rider-font-size--70785d rider-text-color-slate-400">Clear face photo</span>
              <input
                type="file"
                accept="image/*"
                className="rider-display-none"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("profile_photo", e.target.files[0])}
              />
            </label>

            {/* Aadhaar Front */}
            <label className="rider-border-width-2 rider-style-border-dashed rider-style-border-slate-300 rider-dark-theme-style-border-slate-700 rider-hover-style-border-purple-500 rider-border-radius--32786c rider-padding-3 rider-text-align- rider-cursor-pointer rider-transition-all rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-gap-1 rider-background-slate-50-50 rider-dark-theme-background-slate-800-30">
              <Upload className={`rider-width-5 rider-height-5 ${docsUploaded.id_card_front ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="rider-font-size--70785d rider-font-weight-bold rider-text-color-slate-800 rider-dark-theme-text-color-slate-200">
                {docsUploaded.id_card_front ? "✓ Aadhaar Front" : "Aadhaar Card Front"}
              </span>
              <span className="rider-font-size--70785d rider-text-color-slate-400">Front side photo</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="rider-display-none"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("id_card_front", e.target.files[0])}
              />
            </label>

            {/* Aadhaar Back */}
            <label className="rider-border-width-2 rider-style-border-dashed rider-style-border-slate-300 rider-dark-theme-style-border-slate-700 rider-hover-style-border-purple-500 rider-border-radius--32786c rider-padding-3 rider-text-align- rider-cursor-pointer rider-transition-all rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-gap-1 rider-background-slate-50-50 rider-dark-theme-background-slate-800-30">
              <Upload className={`rider-width-5 rider-height-5 ${docsUploaded.id_card_back ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="rider-font-size--70785d rider-font-weight-bold rider-text-color-slate-800 rider-dark-theme-text-color-slate-200">
                {docsUploaded.id_card_back ? "✓ Aadhaar Back" : "Aadhaar Card Back"}
              </span>
              <span className="rider-font-size--70785d rider-text-color-slate-400">Back with address</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="rider-display-none"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("id_card_back", e.target.files[0])}
              />
            </label>

            {/* Driving License */}
            <label className="rider-border-width-2 rider-style-border-dashed rider-style-border-slate-300 rider-dark-theme-style-border-slate-700 rider-hover-style-border-purple-500 rider-border-radius--32786c rider-padding-3 rider-text-align- rider-cursor-pointer rider-transition-all rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-gap-1 rider-background-slate-50-50 rider-dark-theme-background-slate-800-30">
              <Upload className={`rider-width-5 rider-height-5 ${docsUploaded.driving_license ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="rider-font-size--70785d rider-font-weight-bold rider-text-color-slate-800 rider-dark-theme-text-color-slate-200">
                {docsUploaded.driving_license ? "✓ DL Photo" : "Driving License"}
              </span>
              <span className="rider-font-size--70785d rider-text-color-slate-400">Valid DL photo</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="rider-display-none"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("driving_license", e.target.files[0])}
              />
            </label>

            {/* Vehicle RC */}
            <label className="rider-border-width-2 rider-style-border-dashed rider-style-border-slate-300 rider-dark-theme-style-border-slate-700 rider-hover-style-border-purple-500 rider-border-radius--32786c rider-padding-3 rider-text-align- rider-cursor-pointer rider-transition-all rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-gap-1 rider-background-slate-50-50 rider-dark-theme-background-slate-800-30">
              <Upload className={`rider-width-5 rider-height-5 ${docsUploaded.rc_book ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="rider-font-size--70785d rider-font-weight-bold rider-text-color-slate-800 rider-dark-theme-text-color-slate-200">
                {docsUploaded.rc_book ? "✓ RC Uploaded" : "Vehicle RC Copy"}
              </span>
              <span className="rider-font-size--70785d rider-text-color-slate-400">Smart card / slip</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="rider-display-none"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("rc_book", e.target.files[0])}
              />
            </label>

            {/* PAN Card */}
            <label className="rider-border-width-2 rider-style-border-dashed rider-style-border-slate-300 rider-dark-theme-style-border-slate-700 rider-hover-style-border-purple-500 rider-border-radius--32786c rider-padding-3 rider-text-align- rider-cursor-pointer rider-transition-all rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-gap-1 rider-background-slate-50-50 rider-dark-theme-background-slate-800-30">
              <Upload className={`rider-width-5 rider-height-5 ${docsUploaded.pan_card ? "text-emerald-500" : "text-purple-600"}`} />
              <span className="rider-font-size--70785d rider-font-weight-bold rider-text-color-slate-800 rider-dark-theme-text-color-slate-200">
                {docsUploaded.pan_card ? "✓ PAN Uploaded" : "PAN Card Photo"}
              </span>
              <span className="rider-font-size--70785d rider-text-color-slate-400">Clear card photo</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="rider-display-none"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("pan_card", e.target.files[0])}
              />
            </label>
          </div>

          <div className="rider-display-flex rider-gap-2 rider-padding-top-2">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="rider-width-1-3 rider-padding-block-2-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rider-width-2-3 rider-padding-block-2-5 rider-background-purple-600 rider-hover-background-purple-700 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-box-shadow--2d6d64 rider-box-shadow--2f3230 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-font-size- rider-transition-all"
            >
              {loading ? (
                <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
              ) : (
                <>
                  Next: Payout Details <ArrowRight className="rider-width-4 rider-height-4" />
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
        <form onSubmit={handleSaveStep4} className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-box-shadow--2d736d rider-children-space-block-3-5">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2-5">
            <h3 className="rider-font-weight-bold rider-font-size--2d736d rider-text-color-slate-900 rider-dark-theme-text-color-white rider-display-flex rider-align-items-center rider-gap-2">
              <CreditCard className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
              4. Payout Accounts (दैनिक कमाई भुगतान)
            </h3>
            <span className="rider-font-size--70785d rider-text-color-purple-600 rider-font-weight-semibold rider-background-purple-50 rider-dark-theme-background-purple-950 rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--756c6c">
              Step 4 of 5
            </span>
          </div>

          <div>
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
              UPI ID (Google Pay, PhonePe, Paytm, BHIM)
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g. 9876543210@upi or yourname@okhdfcbank"
              className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-family- rider-font-weight-medium rider-focus-outline-none rider-focus-style-border-purple-600"
            />
            <p className="rider-font-size--70785d rider-text-color-slate-500 rider-margin-top-1">Recommended: instant withdrawal into your account.</p>
          </div>

          <div className="rider-position-relative rider-display-flex rider-padding-block-1 rider-align-items-center">
            <div className="rider-flex-grow rider-border-top-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800"></div>
            <span className="rider-flex-shrink rider-margin-inline-3 rider-font-size--70785d rider-font-weight-bold rider-text-color-slate-400 rider-text-transform-uppercase">Or Direct Bank Transfer</span>
            <div className="rider-flex-grow rider-border-top-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800"></div>
          </div>

          <div>
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
              Account Holder Name
            </label>
            <input
              type="text"
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="As per bank passbook"
              className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-focus-outline-none rider-focus-style-border-purple-600"
            />
          </div>

          <div>
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
              Bank Name
            </label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="State Bank of India, HDFC, Punjab National Bank..."
              className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-focus-outline-none rider-focus-style-border-purple-600"
            />
          </div>

          <div className="rider-display-grid rider-grid-columns-2 rider-gap-2-5">
            <div>
              <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                Account Number
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Account number"
                className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-family- rider-focus-outline-none rider-focus-style-border-purple-600"
              />
            </div>
            <div>
              <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
                Confirm Account No.
              </label>
              <input
                type="text"
                value={confirmAccountNumber}
                onChange={(e) => setConfirmAccountNumber(e.target.value)}
                placeholder="Re-enter account"
                className="rider-width-full rider-padding-inline-3 rider-padding-block-2 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-family- rider-focus-outline-none rider-focus-style-border-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1">
              Bank IFSC Code
            </label>
            <input
              type="text"
              maxLength={11}
              value={ifsc}
              onChange={(e) => setIfsc(e.target.value.toUpperCase())}
              placeholder="e.g. SBIN0001234"
              className="rider-width-full rider-padding-inline-3-5 rider-padding-block-2-5 rider-background-slate-50 rider-dark-theme-background-slate-800 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-border-radius--2d786c rider-font-size- rider-font-family- rider-font-weight-bold rider-text-transform-uppercase rider-focus-outline-none rider-focus-style-border-purple-600"
            />
          </div>

          <div className="rider-display-flex rider-gap-2 rider-padding-top-2">
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="rider-width-1-3 rider-padding-block-2-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rider-width-2-3 rider-padding-block-2-5 rider-background-purple-600 rider-hover-background-purple-700 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-box-shadow--2d6d64 rider-box-shadow--2f3230 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-font-size- rider-transition-all"
            >
              {loading ? (
                <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
              ) : (
                <>
                  Next: Gear & Safety Pledge <ArrowRight className="rider-width-4 rider-height-4" />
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
        <form onSubmit={handleSubmitFinalKyc} className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-box-shadow--2d736d rider-children-space-block-4">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2-5">
            <h3 className="rider-font-weight-bold rider-font-size--2d736d rider-text-color-slate-900 rider-dark-theme-text-color-white rider-display-flex rider-align-items-center rider-gap-2">
              <Shirt className="rider-width-4 rider-height-4 rider-text-color-purple-600" />
              5. Delivery Kit & Safety Code of Conduct
            </h3>
            <span className="rider-font-size--70785d rider-text-color-purple-600 rider-font-weight-semibold rider-background-purple-50 rider-dark-theme-background-purple-950 rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--756c6c">
              Final Step
            </span>
          </div>

          <div>
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1-5">
              MohallaRider Official T-Shirt Size
            </label>
            <div className="rider-display-grid rider-grid-columns-5 rider-gap-1-5">
              {["S", "M", "L", "XL", "XXL"].map((size) => (
                <button
                  type="button"
                  key={size}
                  onClick={() => setTshirtSize(size)}
                  className={`rider-padding-block-2 rider-border-radius--2d786c rider-border-width-default rider-text-align- rider-font-size- rider-font-weight-bold rider-transition-all ${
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
            <label className="rider-display-block rider-font-size- rider-font-weight-semibold rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-margin-bottom-1-5">
              Delivery Bag Type
            </label>
            <div className="rider-display-grid rider-grid-columns-2 rider-gap-2">
              <button
                type="button"
                onClick={() => setBagType("insulated_box")}
                className={`rider-padding-2-5 rider-border-radius--2d786c rider-border-width-default rider-text-align--656674 rider-font-size- rider-transition-all ${
                  bagType === "insulated_box"
                    ? "bg-purple-50 dark:bg-purple-950/40 border-purple-500 text-purple-700 dark:text-purple-300"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <p className="rider-font-weight-bold">Hot & Cold Insulated Box</p>
                <p className="rider-font-size--70785d rider-opacity-80 rider-margin-top-0-5">Best for grocery, milk & meals</p>
              </button>
              <button
                type="button"
                onClick={() => setBagType("standard_backpack")}
                className={`rider-padding-2-5 rider-border-radius--2d786c rider-border-width-default rider-text-align--656674 rider-font-size- rider-transition-all ${
                  bagType === "standard_backpack"
                    ? "bg-purple-50 dark:bg-purple-950/40 border-purple-500 text-purple-700 dark:text-purple-300"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <p className="rider-font-weight-bold">Ergonomic Backpack</p>
                <p className="rider-font-size--70785d rider-opacity-80 rider-margin-top-0-5">Compact & light for city alleys</p>
              </button>
            </div>
          </div>

          {/* Safety Pledges */}
          <div className="rider-children-space-block-2 rider-padding-top-1 rider-border-top-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800">
            <span className="rider-font-size- rider-font-weight-bold rider-text-color-slate-800 rider-dark-theme-text-color-slate-200 rider-display-block">
              Partner Safety & Service Pledge (सुरक्षा प्रतिज्ञा)
            </span>

            <label className="rider-display-flex rider-align-items-start rider-gap-2-5 rider-cursor-pointer rider-font-size- rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">
              <input
                type="checkbox"
                checked={safetyHelmetPledge}
                onChange={(e) => setSafetyHelmetPledge(e.target.checked)}
                className="rider-margin-top-0-5 rider-border-radius--646564 rider-style-border-slate-300 rider-text-color-purple-600 rider-focus-ring-purple-500"
              />
              <span>I pledge to wear an ISI-certified helmet and follow all road traffic rules at all times.</span>
            </label>

            <label className="rider-display-flex rider-align-items-start rider-gap-2-5 rider-cursor-pointer rider-font-size- rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">
              <input
                type="checkbox"
                checked={safetySpeedPledge}
                onChange={(e) => setSafetySpeedPledge(e.target.checked)}
                className="rider-margin-top-0-5 rider-border-radius--646564 rider-style-border-slate-300 rider-text-color-purple-600 rider-focus-ring-purple-500"
              />
              <span>I will adhere to the 40 km/h safe city speed limit in residential and commercial areas.</span>
            </label>

            <label className="rider-display-flex rider-align-items-start rider-gap-2-5 rider-cursor-pointer rider-font-size- rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">
              <input
                type="checkbox"
                checked={safetyHygienePledge}
                onChange={(e) => setSafetyHygienePledge(e.target.checked)}
                className="rider-margin-top-0-5 rider-border-radius--646564 rider-style-border-slate-300 rider-text-color-purple-600 rider-focus-ring-purple-500"
              />
              <span>I will ensure strict packaging hygiene, clean delivery bags, and polite customer handover.</span>
            </label>

            <label className="rider-display-flex rider-align-items-start rider-gap-2-5 rider-cursor-pointer rider-font-size- rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">
              <input
                type="checkbox"
                checked={partnerTermsPledge}
                onChange={(e) => setPartnerTermsPledge(e.target.checked)}
                className="rider-margin-top-0-5 rider-border-radius--646564 rider-style-border-slate-300 rider-text-color-purple-600 rider-focus-ring-purple-500"
              />
              <span>I confirm all provided documents and bank accounts are genuine and belong to me.</span>
            </label>
          </div>

          <div className="rider-display-flex rider-gap-2 rider-padding-top-2">
            <button
              type="button"
              onClick={() => setCurrentStep(4)}
              className="rider-width-1-3 rider-padding-block-3 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rider-width-2-3 rider-padding-block-3 rider-background-gradient-to-r rider-gradient-from-purple-600 rider-gradient-to-indigo-600 rider-hover-gradient-from-purple-500 rider-hover-gradient-to-indigo-500 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-box-shadow--2d6c67 rider-box-shadow--2f3235 rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-2 rider-font-size- rider-transition-all"
            >
              {loading ? (
                <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
              ) : (
                <>
                  Submit Application For Approval <CheckCircle2 className="rider-width-4 rider-height-4" />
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
        <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-text-align- rider-box-shadow--2d736d rider-children-space-block-4">
          {rider.kyc_status === "approved" ? (
            <div className="rider-padding-block-2 rider-children-space-block-3">
              <div className="rider-width-16 rider-height-16 rider-border-radius--756c6c rider-background-emerald-500-10 rider-border-width-2 rider-style-border-emerald-500-30 rider-text-color-emerald-500 rider-margin-inline-auto rider-display-flex rider-align-items-center rider-justify-content-center rider-animation-bounce">
                <CheckCircle2 className="rider-width-8 rider-height-8" />
              </div>
              <div>
                <span className="rider-background-emerald-100 rider-dark-theme-background-emerald-950 rider-text-color-emerald-700 rider-dark-theme-text-color-emerald-300 rider-font-size--70785d rider-font-weight-black rider-text-transform-uppercase rider-padding-inline-2-5 rider-padding-block-0-5 rider-border-radius--756c6c">
                  Verified Partner ID
                </span>
                <h3 className="rider-text-color-xl rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white rider-margin-top-1">
                  KYC Verification Approved!
                </h3>
                <p className="rider-font-size- rider-text-color-slate-500 rider-maximum-width-xs rider-margin-inline-auto rider-margin-top-1">
                  Congratulations! You are an active MohallaShop Delivery Partner. Toggle your duty online to start receiving nearby orders.
                </p>
              </div>

              <div className="rider-padding-3 rider-background-slate-50 rider-dark-theme-background-slate-800-60 rider-border-radius--32786c rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700-60 rider-font-size- rider-text-align--656674 rider-children-space-block-1-5">
                <div className="rider-display-flex rider-justify-content-between">
                  <span className="rider-text-color-slate-500">Partner ID:</span>
                  <span className="rider-font-family- rider-font-weight-bold rider-text-color-purple-600 rider-dark-theme-text-color-purple-400">
                    MHL-RDR-{String(rider.id).padStart(4, "0")}
                  </span>
                </div>
                <div className="rider-display-flex rider-justify-content-between">
                  <span className="rider-text-color-slate-500">Operating City:</span>
                  <span className="rider-font-weight-semibold rider-text-color-slate-800 rider-dark-theme-text-color-slate-200">{rider.city}</span>
                </div>
                <div className="rider-display-flex rider-justify-content-between">
                  <span className="rider-text-color-slate-500">Vehicle:</span>
                  <span className="rider-font-weight-semibold rider-text-color-slate-800 rider-dark-theme-text-color-slate-200">
                    {rider.vehicle_type.toUpperCase()} ({rider.vehicle_number || "Verified"})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onKycCompleted}
                className="rider-width-full rider-padding-block-3 rider-background-gradient-to-r rider-gradient-from-emerald-500 rider-gradient-to-teal-600 rider-hover-gradient-from-emerald-400 rider-hover-gradient-to-teal-500 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-box-shadow--2d6c67 rider-box-shadow--2f3235 rider-font-size- rider-transition-all"
              >
                Go to Partner Duty Dashboard →
              </button>
            </div>
          ) : rider.kyc_status === "rejected" ? (
            <div className="rider-padding-block-2 rider-children-space-block-3">
              <div className="rider-width-16 rider-height-16 rider-border-radius--756c6c rider-background-red-500-10 rider-border-width-2 rider-style-border-red-500-30 rider-text-color-red-500 rider-margin-inline-auto rider-display-flex rider-align-items-center rider-justify-content-center">
                <AlertTriangle className="rider-width-8 rider-height-8" />
              </div>
              <h3 className="rider-font-size--2d6c67 rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white">
                Verification Resubmission Needed
              </h3>
              <div className="rider-padding-3 rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-20 rider-border-radius--2d786c rider-text-align--656674 rider-font-size- rider-text-color-red-600 rider-dark-theme-text-color-red-400">
                <span className="rider-font-weight-bold rider-display-block rider-margin-bottom-1">Reason from Fleet Admin:</span>
                {rider.kyc_rejection_reason || "Document was blurry or driving license expired."}
              </div>
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="rider-width-full rider-padding-block-3 rider-background-purple-600 rider-hover-background-purple-500 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-box-shadow--2d6d64 rider-font-size- rider-transition-all"
              >
                Re-upload & Correct Documents
              </button>
            </div>
          ) : (
            <div className="rider-padding-block-2 rider-children-space-block-4">
              <div className="rider-width-16 rider-height-16 rider-border-radius--756c6c rider-background-amber-500-10 rider-border-width-2 rider-style-border-amber-500-30 rider-text-color-amber-500 rider-margin-inline-auto rider-display-flex rider-align-items-center rider-justify-content-center">
                <Clock className="rider-width-8 rider-height-8 rider-animation-pulse" />
              </div>
              <div>
                <span className="rider-background-amber-100 rider-dark-theme-background-amber-950 rider-text-color-amber-800 rider-dark-theme-text-color-amber-300 rider-font-size--70785d rider-font-weight-black rider-text-transform-uppercase rider-padding-inline-2-5 rider-padding-block-0-5 rider-border-radius--756c6c">
                  Under Fleet Review
                </span>
                <h3 className="rider-font-size--2d6c67 rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white rider-margin-top-1">
                  Application Under Verification
                </h3>
                <p className="rider-font-size- rider-text-color-slate-500 rider-maximum-width-xs rider-margin-inline-auto rider-margin-top-1">
                  Our fleet manager is verifying your DL, Aadhaar, and vehicle details. Average approval turnaround is <strong>1–2 hours</strong>.
                </p>
              </div>

              {/* 4-Stage Tracking Stepper */}
              <div className="rider-background-slate-50 rider-dark-theme-background-slate-800-60 rider-border-radius--32786c rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700-60 rider-padding-3 rider-text-align--656674 rider-children-space-block-2-5 rider-font-size-">
                <div className="rider-display-flex rider-align-items-center rider-gap-2-5 rider-text-color-emerald-600 rider-dark-theme-text-color-emerald-400 rider-font-weight-semibold">
                  <CheckCircle2 className="rider-width-4 rider-height-4 rider-flex-shrink-" />
                  <span>1. Application & Documents Submitted</span>
                </div>
                <div className="rider-display-flex rider-align-items-center rider-gap-2-5 rider-text-color-amber-600 rider-dark-theme-text-color-amber-400 rider-font-weight-semibold">
                  <RefreshCw className="rider-width-4 rider-height-4 rider-flex-shrink- rider-animation-spin" />
                  <span>2. Govt ID & Driving License Verification</span>
                </div>
                <div className="rider-display-flex rider-align-items-center rider-gap-2-5 rider-text-color-slate-400">
                  <span className="rider-width-4 rider-height-4 rider-border-radius--756c6c rider-border-width-default rider-style-border-slate-400 rider-display-flex rider-align-items-center rider-justify-content-center rider-font-size--70785d rider-flex-shrink- rider-font-weight-bold">3</span>
                  <span>3. Fleet Onboarding & Payout Setup</span>
                </div>
                <div className="rider-display-flex rider-align-items-center rider-gap-2-5 rider-text-color-slate-400">
                  <span className="rider-width-4 rider-height-4 rider-border-radius--756c6c rider-border-width-default rider-style-border-slate-400 rider-display-flex rider-align-items-center rider-justify-content-center rider-font-size--70785d rider-flex-shrink- rider-font-weight-bold">4</span>
                  <span>4. Account Activation & Order Dispatch Ready</span>
                </div>
              </div>

              {/* Status is driven by the fleet admin — riders can only refresh it */}
              <div className="rider-padding-top-1 rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size- rider-text-color-slate-500 rider-border-top-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800">
                <span className="rider-display-flex rider-align-items-center rider-gap-1">
                  <HelpCircle className="rider-width-3-5 rider-height-3-5" /> Need Help?
                </span>
                <a
                  href="tel:+919179945678"
                  className="rider-font-weight-bold rider-text-color-purple-600 rider-hover-style-underline rider-display-flex rider-align-items-center rider-gap-1"
                >
                  <Phone className="rider-width-3 rider-height-3" /> Call +91 91799 45678
                </a>
              </div>

              <button
                type="button"
                onClick={onKycCompleted}
                className="rider-width-full rider-padding-block-2-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-weight-semibold rider-border-radius--2d786c rider-font-size- rider-hover-background-slate-200 rider-transition-all"
              >
                Refresh Application Status
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default RiderKycOnboarding;
