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
import type { Rider, RiderDocType } from "@rider/types/rider";
import { saveRiderKycDraft, uploadRiderFile, submitRiderKyc } from "@rider/lib/riderApi";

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
  const [dob, setDob] = useState(rider.dob || "");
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
  const [dlExpiry, setDlExpiry] = useState(rider.dl_expiry_date || "");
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
  const handleFileUpload = async (docType: RiderDocType, file: File) => {
    if (file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
      setError("Choose a JPG, PNG or PDF up to 5MB.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await uploadRiderFile(docType, file);
      if (res.success) {
        setDocsUploaded(prev => ({ ...prev, [docType]: true }));
        setSuccessMsg("Document uploaded");
      } else setError(res.error || "Upload failed. Please retry.");
    } catch { setError("Upload failed. Check your connection and retry."); }
    finally { setLoading(false); }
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
      } else setError(res.error || "Could not save details. Please retry.");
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
      } else setError(res.error || "Could not save details. Please retry.");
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
      } else setError(res.error || "Could not save details. Please retry.");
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
      } else setError(res.error || "Could not save details. Please retry.");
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
    <div className="riderriderkyconboarding__container-001">
      {/* Header Banner */}
      <div className="riderriderkyconboarding__container-002">
        <div className="riderriderkyconboarding__pill-001">
          <ShieldCheck className="riderriderkyconboarding__shieldcheck-001" />
          <span>Official Partner Registration</span>
        </div>
        <h2 className="riderriderkyconboarding__heading-001">
          Delivery Partner Onboarding
        </h2>
        <p className="riderriderkyconboarding__copy-001">
          Complete mandatory vehicle, identity & payout details to start deliveries
        </p>
      </div>

      {/* 5-Step Compact Indicator */}
      {currentStep <= 5 && (
        <div className="riderriderkyconboarding__card-001">
          <div className="riderriderkyconboarding__grid-001">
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
                  className={`riderriderkyconboarding__action-button-001 ${
                    isDone
                      ? "riderriderkyconboarding__success-button-001"
                      : isCurrent
                      ? "riderriderkyconboarding__primary-button-001"
                      : "riderriderkyconboarding__action-button-002"
                  }`}
                >
                  <span className="riderriderkyconboarding__text-001">
                    {isDone ? "✓" : s.num}
                  </span>
                  <span className="riderriderkyconboarding__text-002">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <div className="riderriderkyconboarding__layout-001">
          <AlertTriangle className="riderriderkyconboarding__alerttriangle-001" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="riderriderkyconboarding__layout-002">
          <CheckCircle2 className="riderriderkyconboarding__checkcircle2-001" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          STEP 1: PERSONAL & CONTACT DETAILS
      ────────────────────────────────────────────────────────────────────────── */}
      {currentStep === 1 && (
        <form onSubmit={handleSaveStep1} className="riderriderkyconboarding__form-001">
          <div className="riderriderkyconboarding__layout-003">
            <h3 className="riderriderkyconboarding__heading-002">
              <User className="riderriderkyconboarding__user-001" />
              1. Personal Details (व्यक्तिगत विवरण)
            </h3>
            <span className="riderriderkyconboarding__status-badge-001">
              Step 1 of 5
            </span>
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-001">
              Full Legal Name (as per Govt ID) <span className="riderriderkyconboarding__text-003">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Singh Tomar"
              className="riderriderkyconboarding__form-field-001"
            />
          </div>

          <div className="riderriderkyconboarding__grid-002">
            <div>
              <label className="riderriderkyconboarding__field-label-001">
                Father / Guardian Name <span className="riderriderkyconboarding__text-003">*</span>
              </label>
              <input
                type="text"
                required
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder="Father's full name"
                className="riderriderkyconboarding__form-field-001"
              />
            </div>
            <div>
              <label className="riderriderkyconboarding__field-label-001">
                Date of Birth (DOB) <span className="riderriderkyconboarding__text-003">*</span>
              </label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="riderriderkyconboarding__form-field-001"
              />
            </div>
          </div>

          <div className="riderriderkyconboarding__grid-002">
            <div>
              <label className="riderriderkyconboarding__field-label-001">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="riderriderkyconboarding__form-field-002"
              >
                <option value="male">Male (पुरुष)</option>
                <option value="female">Female (महिला)</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="riderriderkyconboarding__field-label-001">
                Blood Group (ब्लड ग्रुप)
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="riderriderkyconboarding__form-field-002"
              >
                {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="riderriderkyconboarding__container-003">
            <div className="riderriderkyconboarding__layout-004">
              <Heart className="riderriderkyconboarding__heart-001" />
              <span>Emergency Contact Person (आपातकालीन संपर्क)</span>
            </div>
            <div className="riderriderkyconboarding__grid-003">
              <input
                type="text"
                required
                placeholder="Contact Name"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                className="riderriderkyconboarding__form-field-003"
              />
              <select
                value={emergencyRelation}
                onChange={(e) => setEmergencyRelation(e.target.value)}
                className="riderriderkyconboarding__form-field-004"
              >
                <option value="Father">Father (पिताजी)</option>
                <option value="Mother">Mother (माताजी)</option>
                <option value="Spouse">Spouse (पत्नी/पति)</option>
                <option value="Brother">Brother (भाई)</option>
                <option value="Friend">Friend (दोस्त)</option>
              </select>
            </div>
            <div className="riderriderkyconboarding__container-004">
              <span className="riderriderkyconboarding__text-004">+91</span>
              <input
                type="tel"
                maxLength={10}
                required
                placeholder="10-digit Emergency Phone"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value.replace(/[^0-9]/g, ""))}
                className="riderriderkyconboarding__form-field-005"
              />
            </div>
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-001">
              Current Residential Address (स्थानीय पता) <span className="riderriderkyconboarding__text-003">*</span>
            </label>
            <textarea
              rows={2}
              required
              value={currentAddress}
              onChange={(e) => setCurrentAddress(e.target.value)}
              placeholder="House/Plot no, Gali number, Mohalla, Landmark"
              className="riderriderkyconboarding__form-field-006"
            />
          </div>

          <div className="riderriderkyconboarding__grid-002">
            <div>
              <label className="riderriderkyconboarding__field-label-001">
                Operating City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="riderriderkyconboarding__form-field-007"
              />
            </div>
            <div>
              <label className="riderriderkyconboarding__field-label-001">
                Pincode
              </label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/[^0-9]/g, ""))}
                className="riderriderkyconboarding__form-field-008"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="riderriderkyconboarding__primary-button-002"
          >
            {loading ? (
              <RefreshCw className="riderriderkyconboarding__refreshcw-001" />
            ) : (
              <>
                Next: Vehicle & Driving License <ArrowRight className="riderriderkyconboarding__arrowright-001" />
              </>
            )}
          </button>
        </form>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          STEP 2: VEHICLE & DRIVING LICENSE
      ────────────────────────────────────────────────────────────────────────── */}
      {currentStep === 2 && (
        <form onSubmit={handleSaveStep2} className="riderriderkyconboarding__form-001">
          <div className="riderriderkyconboarding__layout-003">
            <h3 className="riderriderkyconboarding__heading-002">
              <FileText className="riderriderkyconboarding__filetext-001" />
              2. Vehicle & Driving License (वाहन व लाइसेंस)
            </h3>
            <span className="riderriderkyconboarding__status-badge-001">
              Step 2 of 5
            </span>
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-002">
              Select Delivery Vehicle Type (डिलीवरी वाहन चुनें)
            </label>
            <div className="riderriderkyconboarding__grid-004">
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
                  className={`riderriderkyconboarding__action-button-003 ${
                    vehicleType === v.id
                      ? "riderriderkyconboarding__primary-button-003"
                      : "riderriderkyconboarding__action-button-004"
                  }`}
                >
                  <span className="riderriderkyconboarding__text-005">{v.icon}</span>
                  <span className="riderriderkyconboarding__text-006">{v.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-001">
              Vehicle Registration Number (गाड़ी नंबर) <span className="riderriderkyconboarding__text-003">*</span>
            </label>
            <input
              type="text"
              required
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
              placeholder="e.g. MP 06 AB 1234"
              className="riderriderkyconboarding__form-field-009"
            />
          </div>

          {vehicleType !== "bicycle" && (
            <>
              <div className="riderriderkyconboarding__grid-002">
                <div>
                  <label className="riderriderkyconboarding__field-label-001">
                    Driving License No. <span className="riderriderkyconboarding__text-003">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={dlNumber}
                    onChange={(e) => setDlNumber(e.target.value.toUpperCase())}
                    placeholder="MP06 20220012345"
                    className="riderriderkyconboarding__form-field-010"
                  />
                </div>
                <div>
                  <label className="riderriderkyconboarding__field-label-001">
                    DL Valid Till (वैधता)
                  </label>
                  <input
                    type="date"
                    value={dlExpiry}
                    onChange={(e) => setDlExpiry(e.target.value)}
                    className="riderriderkyconboarding__form-field-011"
                  />
                </div>
              </div>

              <div className="riderriderkyconboarding__grid-002">
                <div>
                  <label className="riderriderkyconboarding__field-label-001">
                    RC Smart Card No.
                  </label>
                  <input
                    type="text"
                    value={rcNumber}
                    onChange={(e) => setRcNumber(e.target.value.toUpperCase())}
                    placeholder="MP06RC1234"
                    className="riderriderkyconboarding__form-field-010"
                  />
                </div>
                <div>
                  <label className="riderriderkyconboarding__field-label-001">
                    Vehicle Ownership
                  </label>
                  <select
                    value={vehicleOwnership}
                    onChange={(e) => setVehicleOwnership(e.target.value)}
                    className="riderriderkyconboarding__form-field-012"
                  >
                    <option value="Self">Self (खुद की गाड़ी)</option>
                    <option value="Family">Father / Family (परिवार की)</option>
                    <option value="Rented">Rented / Commercial</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="riderriderkyconboarding__layout-005">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="riderriderkyconboarding__action-button-005"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="riderriderkyconboarding__primary-button-004"
            >
              {loading ? (
                <RefreshCw className="riderriderkyconboarding__refreshcw-001" />
              ) : (
                <>
                  Next: Document Uploads <ArrowRight className="riderriderkyconboarding__arrowright-001" />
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
        <form onSubmit={handleSaveStep3} className="riderriderkyconboarding__form-001">
          <div className="riderriderkyconboarding__layout-003">
            <h3 className="riderriderkyconboarding__heading-002">
              <Camera className="riderriderkyconboarding__camera-001" />
              3. Document Uploads (दस्तावेज़ फोटो)
            </h3>
            <span className="riderriderkyconboarding__status-badge-001">
              Step 3 of 5
            </span>
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-001">
              PAN Card Number (पैन कार्ड नंबर)
            </label>
            <input
              type="text"
              maxLength={10}
              value={panNumber}
              onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
              placeholder="e.g. ABCDE1234F"
              className="riderriderkyconboarding__form-field-009"
            />
            <p className="riderriderkyconboarding__copy-002">Needed for TDS and payout tax reporting.</p>
          </div>

          {/* 6 Document Upload Slots */}
          <div className="riderriderkyconboarding__grid-005">
            {/* Selfie */}
            <label className="riderriderkyconboarding__upload-area-001">
              <Camera className={`riderriderkyconboarding__camera-002 ${docsUploaded.profile_photo ? "riderriderkyconboarding__camera-003" : "riderriderkyconboarding__camera-004"}`} />
              <span className="riderriderkyconboarding__text-007">
                {docsUploaded.profile_photo ? "✓ Selfie Added" : "Live Selfie Photo"}
              </span>
              <span className="riderriderkyconboarding__text-008">Clear face photo</span>
              <input
                type="file"
                accept="image/*"
                className="riderriderkyconboarding__form-field-013"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("profile_photo", e.target.files[0])}
              />
            </label>

            {/* Aadhaar Front */}
            <label className="riderriderkyconboarding__upload-area-001">
              <Upload className={`riderriderkyconboarding__upload-001 ${docsUploaded.id_card_front ? "riderriderkyconboarding__upload-002" : "riderriderkyconboarding__upload-003"}`} />
              <span className="riderriderkyconboarding__text-007">
                {docsUploaded.id_card_front ? "✓ Aadhaar Front" : "Aadhaar Card Front"}
              </span>
              <span className="riderriderkyconboarding__text-008">Front side photo</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="riderriderkyconboarding__form-field-013"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("id_card_front", e.target.files[0])}
              />
            </label>

            {/* Aadhaar Back */}
            <label className="riderriderkyconboarding__upload-area-001">
              <Upload className={`riderriderkyconboarding__upload-001 ${docsUploaded.id_card_back ? "riderriderkyconboarding__upload-002" : "riderriderkyconboarding__upload-003"}`} />
              <span className="riderriderkyconboarding__text-007">
                {docsUploaded.id_card_back ? "✓ Aadhaar Back" : "Aadhaar Card Back"}
              </span>
              <span className="riderriderkyconboarding__text-008">Back with address</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="riderriderkyconboarding__form-field-013"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("id_card_back", e.target.files[0])}
              />
            </label>

            {/* Driving License */}
            <label className="riderriderkyconboarding__upload-area-001">
              <Upload className={`riderriderkyconboarding__upload-001 ${docsUploaded.driving_license ? "riderriderkyconboarding__upload-002" : "riderriderkyconboarding__upload-003"}`} />
              <span className="riderriderkyconboarding__text-007">
                {docsUploaded.driving_license ? "✓ DL Photo" : "Driving License"}
              </span>
              <span className="riderriderkyconboarding__text-008">Valid DL photo</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="riderriderkyconboarding__form-field-013"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("driving_license", e.target.files[0])}
              />
            </label>

            {/* Vehicle RC */}
            <label className="riderriderkyconboarding__upload-area-001">
              <Upload className={`riderriderkyconboarding__upload-001 ${docsUploaded.rc_book ? "riderriderkyconboarding__upload-002" : "riderriderkyconboarding__upload-003"}`} />
              <span className="riderriderkyconboarding__text-007">
                {docsUploaded.rc_book ? "✓ RC Uploaded" : "Vehicle RC Copy"}
              </span>
              <span className="riderriderkyconboarding__text-008">Smart card / slip</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="riderriderkyconboarding__form-field-013"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("rc_book", e.target.files[0])}
              />
            </label>

            {/* PAN Card */}
            <label className="riderriderkyconboarding__upload-area-001">
              <Upload className={`riderriderkyconboarding__upload-001 ${docsUploaded.pan_card ? "riderriderkyconboarding__upload-002" : "riderriderkyconboarding__upload-003"}`} />
              <span className="riderriderkyconboarding__text-007">
                {docsUploaded.pan_card ? "✓ PAN Uploaded" : "PAN Card Photo"}
              </span>
              <span className="riderriderkyconboarding__text-008">Clear card photo</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="riderriderkyconboarding__form-field-013"
                onChange={(e) => e.target.files?.[0] && handleFileUpload("pan_card", e.target.files[0])}
              />
            </label>
          </div>

          <div className="riderriderkyconboarding__layout-005">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="riderriderkyconboarding__action-button-005"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="riderriderkyconboarding__primary-button-004"
            >
              {loading ? (
                <RefreshCw className="riderriderkyconboarding__refreshcw-001" />
              ) : (
                <>
                  Next: Payout Details <ArrowRight className="riderriderkyconboarding__arrowright-001" />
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
        <form onSubmit={handleSaveStep4} className="riderriderkyconboarding__form-001">
          <div className="riderriderkyconboarding__layout-003">
            <h3 className="riderriderkyconboarding__heading-002">
              <CreditCard className="riderriderkyconboarding__creditcard-001" />
              4. Payout Accounts (दैनिक कमाई भुगतान)
            </h3>
            <span className="riderriderkyconboarding__status-badge-001">
              Step 4 of 5
            </span>
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-001">
              UPI ID (Google Pay, PhonePe, Paytm, BHIM)
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g. 9876543210@upi or yourname@okhdfcbank"
              className="riderriderkyconboarding__form-field-014"
            />
            <p className="riderriderkyconboarding__copy-002">Recommended: instant withdrawal into your account.</p>
          </div>

          <div className="riderriderkyconboarding__layout-006">
            <div className="riderriderkyconboarding__container-005"></div>
            <span className="riderriderkyconboarding__text-009">Or Direct Bank Transfer</span>
            <div className="riderriderkyconboarding__container-005"></div>
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-001">
              Account Holder Name
            </label>
            <input
              type="text"
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="As per bank passbook"
              className="riderriderkyconboarding__form-field-015"
            />
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-001">
              Bank Name
            </label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="State Bank of India, HDFC, Punjab National Bank..."
              className="riderriderkyconboarding__form-field-015"
            />
          </div>

          <div className="riderriderkyconboarding__grid-002">
            <div>
              <label className="riderriderkyconboarding__field-label-001">
                Account Number
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Account number"
                className="riderriderkyconboarding__form-field-016"
              />
            </div>
            <div>
              <label className="riderriderkyconboarding__field-label-001">
                Confirm Account No.
              </label>
              <input
                type="text"
                value={confirmAccountNumber}
                onChange={(e) => setConfirmAccountNumber(e.target.value)}
                placeholder="Re-enter account"
                className="riderriderkyconboarding__form-field-016"
              />
            </div>
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-001">
              Bank IFSC Code
            </label>
            <input
              type="text"
              maxLength={11}
              value={ifsc}
              onChange={(e) => setIfsc(e.target.value.toUpperCase())}
              placeholder="e.g. SBIN0001234"
              className="riderriderkyconboarding__form-field-017"
            />
          </div>

          <div className="riderriderkyconboarding__layout-005">
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="riderriderkyconboarding__action-button-005"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="riderriderkyconboarding__primary-button-004"
            >
              {loading ? (
                <RefreshCw className="riderriderkyconboarding__refreshcw-001" />
              ) : (
                <>
                  Next: Gear & Safety Pledge <ArrowRight className="riderriderkyconboarding__arrowright-001" />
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
        <form onSubmit={handleSubmitFinalKyc} className="riderriderkyconboarding__form-002">
          <div className="riderriderkyconboarding__layout-003">
            <h3 className="riderriderkyconboarding__heading-002">
              <Shirt className="riderriderkyconboarding__shirt-001" />
              5. Delivery Kit & Safety Code of Conduct
            </h3>
            <span className="riderriderkyconboarding__status-badge-001">
              Final Step
            </span>
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-002">
              MohallaRider Official T-Shirt Size
            </label>
            <div className="riderriderkyconboarding__grid-006">
              {["S", "M", "L", "XL", "XXL"].map((size) => (
                <button
                  type="button"
                  key={size}
                  onClick={() => setTshirtSize(size)}
                  className={`riderriderkyconboarding__action-button-006 ${
                    tshirtSize === size
                      ? "riderriderkyconboarding__primary-button-003"
                      : "riderriderkyconboarding__action-button-004"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="riderriderkyconboarding__field-label-002">
              Delivery Bag Type
            </label>
            <div className="riderriderkyconboarding__grid-003">
              <button
                type="button"
                onClick={() => setBagType("insulated_box")}
                className={`riderriderkyconboarding__action-button-007 ${
                  bagType === "insulated_box"
                    ? "riderriderkyconboarding__primary-button-005"
                    : "riderriderkyconboarding__action-button-008"
                }`}
              >
                <p className="riderriderkyconboarding__copy-003">Hot & Cold Insulated Box</p>
                <p className="riderriderkyconboarding__copy-004">Best for grocery, milk & meals</p>
              </button>
              <button
                type="button"
                onClick={() => setBagType("standard_backpack")}
                className={`riderriderkyconboarding__action-button-007 ${
                  bagType === "standard_backpack"
                    ? "riderriderkyconboarding__primary-button-005"
                    : "riderriderkyconboarding__action-button-008"
                }`}
              >
                <p className="riderriderkyconboarding__copy-003">Ergonomic Backpack</p>
                <p className="riderriderkyconboarding__copy-004">Compact & light for city alleys</p>
              </button>
            </div>
          </div>

          {/* Safety Pledges */}
          <div className="riderriderkyconboarding__container-006">
            <span className="riderriderkyconboarding__text-010">
              Partner Safety & Service Pledge (सुरक्षा प्रतिज्ञा)
            </span>

            <label className="riderriderkyconboarding__field-label-003">
              <input
                type="checkbox"
                checked={safetyHelmetPledge}
                onChange={(e) => setSafetyHelmetPledge(e.target.checked)}
                className="riderriderkyconboarding__form-field-018"
              />
              <span>I pledge to wear an ISI-certified helmet and follow all road traffic rules at all times.</span>
            </label>

            <label className="riderriderkyconboarding__field-label-003">
              <input
                type="checkbox"
                checked={safetySpeedPledge}
                onChange={(e) => setSafetySpeedPledge(e.target.checked)}
                className="riderriderkyconboarding__form-field-018"
              />
              <span>I will adhere to the 40 km/h safe city speed limit in residential and commercial areas.</span>
            </label>

            <label className="riderriderkyconboarding__field-label-003">
              <input
                type="checkbox"
                checked={safetyHygienePledge}
                onChange={(e) => setSafetyHygienePledge(e.target.checked)}
                className="riderriderkyconboarding__form-field-018"
              />
              <span>I will ensure strict packaging hygiene, clean delivery bags, and polite customer handover.</span>
            </label>

            <label className="riderriderkyconboarding__field-label-003">
              <input
                type="checkbox"
                checked={partnerTermsPledge}
                onChange={(e) => setPartnerTermsPledge(e.target.checked)}
                className="riderriderkyconboarding__form-field-018"
              />
              <span>I confirm all provided documents and bank accounts are genuine and belong to me.</span>
            </label>
          </div>

          <div className="riderriderkyconboarding__layout-005">
            <button
              type="button"
              onClick={() => setCurrentStep(4)}
              className="riderriderkyconboarding__action-button-009"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="riderriderkyconboarding__primary-button-006"
            >
              {loading ? (
                <RefreshCw className="riderriderkyconboarding__refreshcw-001" />
              ) : (
                <>
                  Submit Application For Approval <CheckCircle2 className="riderriderkyconboarding__checkcircle2-002" />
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
        <div className="riderriderkyconboarding__card-002">
          {rider.kyc_status === "approved" ? (
            <div className="riderriderkyconboarding__container-007">
              <div className="riderriderkyconboarding__pill-002">
                <CheckCircle2 className="riderriderkyconboarding__checkcircle2-003" />
              </div>
              <div>
                <span className="riderriderkyconboarding__status-badge-002">
                  Verified Partner ID
                </span>
                <h3 className="riderriderkyconboarding__heading-003">
                  KYC Verification Approved!
                </h3>
                <p className="riderriderkyconboarding__copy-005">
                  Congratulations! You are an active MohallaShop Delivery Partner. Toggle your duty online to start receiving nearby orders.
                </p>
              </div>

              <div className="riderriderkyconboarding__container-008">
                <div className="riderriderkyconboarding__layout-007">
                  <span className="riderriderkyconboarding__text-011">Partner ID:</span>
                  <span className="riderriderkyconboarding__text-012">
                    MHL-RDR-{String(rider.id).padStart(4, "0")}
                  </span>
                </div>
                <div className="riderriderkyconboarding__layout-007">
                  <span className="riderriderkyconboarding__text-011">Operating City:</span>
                  <span className="riderriderkyconboarding__text-013">{rider.city}</span>
                </div>
                <div className="riderriderkyconboarding__layout-007">
                  <span className="riderriderkyconboarding__text-011">Vehicle:</span>
                  <span className="riderriderkyconboarding__text-013">
                    {rider.vehicle_type.toUpperCase()} ({rider.vehicle_number || "Verified"})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onKycCompleted}
                className="riderriderkyconboarding__success-button-002"
              >
                Go to Partner Duty Dashboard →
              </button>
            </div>
          ) : rider.kyc_status === "rejected" ? (
            <div className="riderriderkyconboarding__container-007">
              <div className="riderriderkyconboarding__pill-003">
                <AlertTriangle className="riderriderkyconboarding__alerttriangle-002" />
              </div>
              <h3 className="riderriderkyconboarding__heading-004">
                Verification Resubmission Needed
              </h3>
              <div className="riderriderkyconboarding__container-009">
                <span className="riderriderkyconboarding__text-014">Reason from Fleet Admin:</span>
                {rider.kyc_rejection_reason || "Document was blurry or driving license expired."}
              </div>
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="riderriderkyconboarding__primary-button-007"
              >
                Re-upload & Correct Documents
              </button>
            </div>
          ) : (
            <div className="riderriderkyconboarding__container-010">
              <div className="riderriderkyconboarding__pill-004">
                <Clock className="riderriderkyconboarding__clock-001" />
              </div>
              <div>
                <span className="riderriderkyconboarding__status-badge-003">
                  Under Fleet Review
                </span>
                <h3 className="riderriderkyconboarding__heading-005">
                  Application Under Verification
                </h3>
                <p className="riderriderkyconboarding__copy-005">
                  Our fleet manager is verifying your DL, Aadhaar, and vehicle details. Average approval turnaround is <strong>1–2 hours</strong>.
                </p>
              </div>

              {/* 4-Stage Tracking Stepper */}
              <div className="riderriderkyconboarding__container-011">
                <div className="riderriderkyconboarding__layout-008">
                  <CheckCircle2 className="riderriderkyconboarding__checkcircle2-001" />
                  <span>1. Application & Documents Submitted</span>
                </div>
                <div className="riderriderkyconboarding__layout-009">
                  <RefreshCw className="riderriderkyconboarding__refreshcw-002" />
                  <span>2. Govt ID & Driving License Verification</span>
                </div>
                <div className="riderriderkyconboarding__layout-010">
                  <span className="riderriderkyconboarding__status-badge-004">3</span>
                  <span>3. Fleet Onboarding & Payout Setup</span>
                </div>
                <div className="riderriderkyconboarding__layout-010">
                  <span className="riderriderkyconboarding__status-badge-004">4</span>
                  <span>4. Account Activation & Order Dispatch Ready</span>
                </div>
              </div>

              {/* Status is driven by the fleet admin — riders can only refresh it */}
              <div className="riderriderkyconboarding__layout-011">
                <span className="riderriderkyconboarding__text-015">
                  <HelpCircle className="riderriderkyconboarding__helpcircle-001" /> Need Help?
                </span>
                <a
                  href="tel:+919179945678"
                  className="riderriderkyconboarding__layout-012"
                >
                  <Phone className="riderriderkyconboarding__phone-001" /> Call +91 91799 45678
                </a>
              </div>

              <button
                type="button"
                onClick={onKycCompleted}
                className="riderriderkyconboarding__action-button-010"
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
