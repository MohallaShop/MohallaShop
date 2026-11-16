import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { FileText, Upload, CheckCircle2, Clock, AlertTriangle, ArrowRight, User, CreditCard, RefreshCw, Camera, ShieldCheck, Phone, Heart, Shirt, HelpCircle, } from "lucide-react";
import { saveRiderKycDraft, uploadRiderDocument, submitRiderKyc } from "@/lib/riderApi";
export const RiderKycOnboarding = ({ rider, onUpdateRider, onKycCompleted, }) => {
    // Review/decision states open on step 6 so the rider sees the admin verdict first
    // (rejected riders need the reason before they can re-upload anything).
    const initialStep = rider.kyc_status === "approved" || rider.kyc_status === "under_review" || rider.kyc_status === "rejected"
        ? 6
        : Math.min(Math.max(rider.onboarding_step || 1, 1), 5);
    const [currentStep, setCurrentStep] = useState(initialStep);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);
    // ── Step 1: Personal Details ──
    const [name, setName] = useState(rider.name || "");
    const [email, setEmail] = useState(rider.email || "");
    const [phone] = useState(rider.phone || "");
    const [fatherName, setFatherName] = useState(rider.father_name || "");
    const [dob, setDob] = useState(rider.dob || "2000-01-01");
    const [gender, setGender] = useState(rider.gender || "male");
    const [bloodGroup, setBloodGroup] = useState(rider.blood_group || "O+");
    const [emergencyName, setEmergencyName] = useState(rider.emergency_contact_name || "");
    const [emergencyRelation, setEmergencyRelation] = useState(rider.emergency_contact_relation || "Father");
    const [emergencyPhone, setEmergencyPhone] = useState(rider.emergency_contact_phone || "");
    const [currentAddress, setCurrentAddress] = useState(rider.current_address || "");
    const [city, setCity] = useState(rider.city || "Morena");
    const [pincode, setPincode] = useState(rider.service_pincode || "476001");
    // ── Step 2: Vehicle & Driving License ──
    const [vehicleType, setVehicleType] = useState(rider.vehicle_type || "bike");
    const [vehicleNumber, setVehicleNumber] = useState(rider.vehicle_number || "");
    const [dlNumber, setDlNumber] = useState(rider.driving_license_number || "");
    const [dlExpiry, setDlExpiry] = useState(rider.dl_expiry_date || "2032-12-31");
    const [rcNumber, setRcNumber] = useState(rider.rc_number || "");
    const [vehicleOwnership, setVehicleOwnership] = useState("Self");
    // ── Step 3: Documents ──
    const [panNumber, setPanNumber] = useState(rider.pan_number || "");
    const [docsUploaded, setDocsUploaded] = useState({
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
    const [tshirtSize, setTshirtSize] = useState(rider.tshirt_size || "L");
    const [bagType, setBagType] = useState(rider.bag_type || "insulated_box");
    const [safetyHelmetPledge, setSafetyHelmetPledge] = useState(true);
    const [safetySpeedPledge, setSafetySpeedPledge] = useState(true);
    const [safetyHygienePledge, setSafetyHygienePledge] = useState(true);
    const [partnerTermsPledge, setPartnerTermsPledge] = useState(true);
    // Handle local file upload
    const handleFileUpload = (docType, file) => {
        if (file.size > 5 * 1024 * 1024) {
            setError("File size should not exceed 5MB.");
            return;
        }
        const reader = new FileReader();
        reader.onload = async () => {
            const base64Url = reader.result;
            setLoading(true);
            setError(null);
            try {
                const res = await uploadRiderDocument(docType, file.name, base64Url);
                if (res.success) {
                    setDocsUploaded((prev) => ({ ...prev, [docType]: true }));
                    setSuccessMsg(`${docType.replace(/_/g, " ").toUpperCase()} uploaded successfully!`);
                    setTimeout(() => setSuccessMsg(null), 3000);
                }
                else {
                    setError(res.error || "Upload failed. Please try again.");
                }
            }
            catch {
                setError("Error uploading document.");
            }
            finally {
                setLoading(false);
            }
        };
        reader.readAsDataURL(file);
    };
    // Step 1: Save Personal Info
    const handleSaveStep1 = async (e) => {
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
        }
        catch {
            setError("Failed to save personal info.");
        }
        finally {
            setLoading(false);
        }
    };
    // Step 2: Save Vehicle & License
    const handleSaveStep2 = async (e) => {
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
        }
        catch {
            setError("Failed to save vehicle details.");
        }
        finally {
            setLoading(false);
        }
    };
    // Step 3: Save Document Info
    const handleSaveStep3 = async (e) => {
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
        }
        catch {
            setError("Failed to save document details.");
        }
        finally {
            setLoading(false);
        }
    };
    // Step 4: Save Bank & Payout
    const handleSaveStep4 = async (e) => {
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
        }
        catch {
            setError("Failed to save payout info.");
        }
        finally {
            setLoading(false);
        }
    };
    // Step 5: Submit Complete KYC Application
    const handleSubmitFinalKyc = async (e) => {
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
            }
            else {
                setError(res.error || "Submission failed. Please check your details.");
            }
        }
        catch {
            setError("Network error submitting KYC.");
        }
        finally {
            setLoading(false);
        }
    };
    // Application decisions are made by the fleet admin only. No client-side approval.
    return (_jsxs("div", { className: "riderriderkyconboarding__container-001", children: [_jsxs("div", { className: "riderriderkyconboarding__container-002", children: [_jsxs("div", { className: "riderriderkyconboarding__pill-001", children: [_jsx(ShieldCheck, { className: "riderriderkyconboarding__shieldcheck-001" }), _jsx("span", { children: "Official Partner Registration" })] }), _jsx("h2", { className: "riderriderkyconboarding__heading-001", children: "Delivery Partner Onboarding" }), _jsx("p", { className: "riderriderkyconboarding__copy-001", children: "Complete mandatory vehicle, identity & payout details to start deliveries" })] }), currentStep <= 5 && (_jsx("div", { className: "riderriderkyconboarding__card-001", children: _jsx("div", { className: "riderriderkyconboarding__grid-001", children: [
                        { num: 1, label: "Personal" },
                        { num: 2, label: "Vehicle" },
                        { num: 3, label: "Docs" },
                        { num: 4, label: "Payout" },
                        { num: 5, label: "Kit & Sign" },
                    ].map((s) => {
                        const isDone = currentStep > s.num;
                        const isCurrent = currentStep === s.num;
                        return (_jsxs("button", { type: "button", onClick: () => {
                                if (isDone)
                                    setCurrentStep(s.num);
                            }, className: `riderriderkyconboarding__action-button-001 ${isDone
                                ? "riderriderkyconboarding__success-button-001"
                                : isCurrent
                                    ? "riderriderkyconboarding__primary-button-001"
                                    : "riderriderkyconboarding__action-button-002"}`, children: [_jsx("span", { className: "riderriderkyconboarding__text-001", children: isDone ? "✓" : s.num }), _jsx("span", { className: "riderriderkyconboarding__text-002", children: s.label })] }, s.num));
                    }) }) })), error && (_jsxs("div", { className: "riderriderkyconboarding__layout-001", children: [_jsx(AlertTriangle, { className: "riderriderkyconboarding__alerttriangle-001" }), _jsx("span", { children: error })] })), successMsg && (_jsxs("div", { className: "riderriderkyconboarding__layout-002", children: [_jsx(CheckCircle2, { className: "riderriderkyconboarding__checkcircle2-001" }), _jsx("span", { children: successMsg })] })), currentStep === 1 && (_jsxs("form", { onSubmit: handleSaveStep1, className: "riderriderkyconboarding__form-001", children: [_jsxs("div", { className: "riderriderkyconboarding__layout-003", children: [_jsxs("h3", { className: "riderriderkyconboarding__heading-002", children: [_jsx(User, { className: "riderriderkyconboarding__user-001" }), "1. Personal Details (\u0935\u094D\u092F\u0915\u094D\u0924\u093F\u0917\u0924 \u0935\u093F\u0935\u0930\u0923)"] }), _jsx("span", { className: "riderriderkyconboarding__status-badge-001", children: "Step 1 of 5" })] }), _jsxs("div", { children: [_jsxs("label", { className: "riderriderkyconboarding__field-label-001", children: ["Full Legal Name (as per Govt ID) ", _jsx("span", { className: "riderriderkyconboarding__text-003", children: "*" })] }), _jsx("input", { type: "text", required: true, value: name, onChange: (e) => setName(e.target.value), placeholder: "e.g. Ramesh Singh Tomar", className: "riderriderkyconboarding__form-field-001" })] }), _jsxs("div", { className: "riderriderkyconboarding__grid-002", children: [_jsxs("div", { children: [_jsxs("label", { className: "riderriderkyconboarding__field-label-001", children: ["Father / Guardian Name ", _jsx("span", { className: "riderriderkyconboarding__text-003", children: "*" })] }), _jsx("input", { type: "text", required: true, value: fatherName, onChange: (e) => setFatherName(e.target.value), placeholder: "Father's full name", className: "riderriderkyconboarding__form-field-001" })] }), _jsxs("div", { children: [_jsxs("label", { className: "riderriderkyconboarding__field-label-001", children: ["Date of Birth (DOB) ", _jsx("span", { className: "riderriderkyconboarding__text-003", children: "*" })] }), _jsx("input", { type: "date", required: true, value: dob, onChange: (e) => setDob(e.target.value), className: "riderriderkyconboarding__form-field-001" })] })] }), _jsxs("div", { className: "riderriderkyconboarding__grid-002", children: [_jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "Gender" }), _jsxs("select", { value: gender, onChange: (e) => setGender(e.target.value), className: "riderriderkyconboarding__form-field-002", children: [_jsx("option", { value: "male", children: "Male (\u092A\u0941\u0930\u0941\u0937)" }), _jsx("option", { value: "female", children: "Female (\u092E\u0939\u093F\u0932\u093E)" }), _jsx("option", { value: "other", children: "Other" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "Blood Group (\u092C\u094D\u0932\u0921 \u0917\u094D\u0930\u0941\u092A)" }), _jsx("select", { value: bloodGroup, onChange: (e) => setBloodGroup(e.target.value), className: "riderriderkyconboarding__form-field-002", children: ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (_jsx("option", { value: bg, children: bg }, bg))) })] })] }), _jsxs("div", { className: "riderriderkyconboarding__container-003", children: [_jsxs("div", { className: "riderriderkyconboarding__layout-004", children: [_jsx(Heart, { className: "riderriderkyconboarding__heart-001" }), _jsx("span", { children: "Emergency Contact Person (\u0906\u092A\u093E\u0924\u0915\u093E\u0932\u0940\u0928 \u0938\u0902\u092A\u0930\u094D\u0915)" })] }), _jsxs("div", { className: "riderriderkyconboarding__grid-003", children: [_jsx("input", { type: "text", required: true, placeholder: "Contact Name", value: emergencyName, onChange: (e) => setEmergencyName(e.target.value), className: "riderriderkyconboarding__form-field-003" }), _jsxs("select", { value: emergencyRelation, onChange: (e) => setEmergencyRelation(e.target.value), className: "riderriderkyconboarding__form-field-004", children: [_jsx("option", { value: "Father", children: "Father (\u092A\u093F\u0924\u093E\u091C\u0940)" }), _jsx("option", { value: "Mother", children: "Mother (\u092E\u093E\u0924\u093E\u091C\u0940)" }), _jsx("option", { value: "Spouse", children: "Spouse (\u092A\u0924\u094D\u0928\u0940/\u092A\u0924\u093F)" }), _jsx("option", { value: "Brother", children: "Brother (\u092D\u093E\u0908)" }), _jsx("option", { value: "Friend", children: "Friend (\u0926\u094B\u0938\u094D\u0924)" })] })] }), _jsxs("div", { className: "riderriderkyconboarding__container-004", children: [_jsx("span", { className: "riderriderkyconboarding__text-004", children: "+91" }), _jsx("input", { type: "tel", maxLength: 10, required: true, placeholder: "10-digit Emergency Phone", value: emergencyPhone, onChange: (e) => setEmergencyPhone(e.target.value.replace(/[^0-9]/g, "")), className: "riderriderkyconboarding__form-field-005" })] })] }), _jsxs("div", { children: [_jsxs("label", { className: "riderriderkyconboarding__field-label-001", children: ["Current Residential Address (\u0938\u094D\u0925\u093E\u0928\u0940\u092F \u092A\u0924\u093E) ", _jsx("span", { className: "riderriderkyconboarding__text-003", children: "*" })] }), _jsx("textarea", { rows: 2, required: true, value: currentAddress, onChange: (e) => setCurrentAddress(e.target.value), placeholder: "House/Plot no, Gali number, Mohalla, Landmark", className: "riderriderkyconboarding__form-field-006" })] }), _jsxs("div", { className: "riderriderkyconboarding__grid-002", children: [_jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "Operating City" }), _jsx("input", { type: "text", value: city, onChange: (e) => setCity(e.target.value), className: "riderriderkyconboarding__form-field-007" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "Pincode" }), _jsx("input", { type: "text", maxLength: 6, value: pincode, onChange: (e) => setPincode(e.target.value.replace(/[^0-9]/g, "")), className: "riderriderkyconboarding__form-field-008" })] })] }), _jsx("button", { type: "submit", disabled: loading, className: "riderriderkyconboarding__primary-button-002", children: loading ? (_jsx(RefreshCw, { className: "riderriderkyconboarding__refreshcw-001" })) : (_jsxs(_Fragment, { children: ["Next: Vehicle & Driving License ", _jsx(ArrowRight, { className: "riderriderkyconboarding__arrowright-001" })] })) })] })), currentStep === 2 && (_jsxs("form", { onSubmit: handleSaveStep2, className: "riderriderkyconboarding__form-001", children: [_jsxs("div", { className: "riderriderkyconboarding__layout-003", children: [_jsxs("h3", { className: "riderriderkyconboarding__heading-002", children: [_jsx(FileText, { className: "riderriderkyconboarding__filetext-001" }), "2. Vehicle & Driving License (\u0935\u093E\u0939\u0928 \u0935 \u0932\u093E\u0907\u0938\u0947\u0902\u0938)"] }), _jsx("span", { className: "riderriderkyconboarding__status-badge-001", children: "Step 2 of 5" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-002", children: "Select Delivery Vehicle Type (\u0921\u093F\u0932\u0940\u0935\u0930\u0940 \u0935\u093E\u0939\u0928 \u091A\u0941\u0928\u0947\u0902)" }), _jsx("div", { className: "riderriderkyconboarding__grid-004", children: [
                                    { id: "bike", label: "Motorcycle", icon: "🏍️" },
                                    { id: "scooter", label: "Scooter", icon: "🛵" },
                                    { id: "ev", label: "EV Bike", icon: "⚡" },
                                    { id: "bicycle", label: "Bicycle", icon: "🚲" },
                                ].map((v) => (_jsxs("button", { type: "button", onClick: () => setVehicleType(v.id), className: `riderriderkyconboarding__action-button-003 ${vehicleType === v.id
                                        ? "riderriderkyconboarding__primary-button-003"
                                        : "riderriderkyconboarding__action-button-004"}`, children: [_jsx("span", { className: "riderriderkyconboarding__text-005", children: v.icon }), _jsx("span", { className: "riderriderkyconboarding__text-006", children: v.label })] }, v.id))) })] }), _jsxs("div", { children: [_jsxs("label", { className: "riderriderkyconboarding__field-label-001", children: ["Vehicle Registration Number (\u0917\u093E\u0921\u093C\u0940 \u0928\u0902\u092C\u0930) ", _jsx("span", { className: "riderriderkyconboarding__text-003", children: "*" })] }), _jsx("input", { type: "text", required: true, value: vehicleNumber, onChange: (e) => setVehicleNumber(e.target.value.toUpperCase()), placeholder: "e.g. MP 06 AB 1234", className: "riderriderkyconboarding__form-field-009" })] }), vehicleType !== "bicycle" && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "riderriderkyconboarding__grid-002", children: [_jsxs("div", { children: [_jsxs("label", { className: "riderriderkyconboarding__field-label-001", children: ["Driving License No. ", _jsx("span", { className: "riderriderkyconboarding__text-003", children: "*" })] }), _jsx("input", { type: "text", required: true, value: dlNumber, onChange: (e) => setDlNumber(e.target.value.toUpperCase()), placeholder: "MP06 20220012345", className: "riderriderkyconboarding__form-field-010" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "DL Valid Till (\u0935\u0948\u0927\u0924\u093E)" }), _jsx("input", { type: "date", value: dlExpiry, onChange: (e) => setDlExpiry(e.target.value), className: "riderriderkyconboarding__form-field-011" })] })] }), _jsxs("div", { className: "riderriderkyconboarding__grid-002", children: [_jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "RC Smart Card No." }), _jsx("input", { type: "text", value: rcNumber, onChange: (e) => setRcNumber(e.target.value.toUpperCase()), placeholder: "MP06RC1234", className: "riderriderkyconboarding__form-field-010" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "Vehicle Ownership" }), _jsxs("select", { value: vehicleOwnership, onChange: (e) => setVehicleOwnership(e.target.value), className: "riderriderkyconboarding__form-field-012", children: [_jsx("option", { value: "Self", children: "Self (\u0916\u0941\u0926 \u0915\u0940 \u0917\u093E\u0921\u093C\u0940)" }), _jsx("option", { value: "Family", children: "Father / Family (\u092A\u0930\u093F\u0935\u093E\u0930 \u0915\u0940)" }), _jsx("option", { value: "Rented", children: "Rented / Commercial" })] })] })] })] })), _jsxs("div", { className: "riderriderkyconboarding__layout-005", children: [_jsx("button", { type: "button", onClick: () => setCurrentStep(1), className: "riderriderkyconboarding__action-button-005", children: "Back" }), _jsx("button", { type: "submit", disabled: loading, className: "riderriderkyconboarding__primary-button-004", children: loading ? (_jsx(RefreshCw, { className: "riderriderkyconboarding__refreshcw-001" })) : (_jsxs(_Fragment, { children: ["Next: Document Uploads ", _jsx(ArrowRight, { className: "riderriderkyconboarding__arrowright-001" })] })) })] })] })), currentStep === 3 && (_jsxs("form", { onSubmit: handleSaveStep3, className: "riderriderkyconboarding__form-001", children: [_jsxs("div", { className: "riderriderkyconboarding__layout-003", children: [_jsxs("h3", { className: "riderriderkyconboarding__heading-002", children: [_jsx(Camera, { className: "riderriderkyconboarding__camera-001" }), "3. Document Uploads (\u0926\u0938\u094D\u0924\u093E\u0935\u0947\u091C\u093C \u092B\u094B\u091F\u094B)"] }), _jsx("span", { className: "riderriderkyconboarding__status-badge-001", children: "Step 3 of 5" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "PAN Card Number (\u092A\u0948\u0928 \u0915\u093E\u0930\u094D\u0921 \u0928\u0902\u092C\u0930)" }), _jsx("input", { type: "text", maxLength: 10, value: panNumber, onChange: (e) => setPanNumber(e.target.value.toUpperCase()), placeholder: "e.g. ABCDE1234F", className: "riderriderkyconboarding__form-field-009" }), _jsx("p", { className: "riderriderkyconboarding__copy-002", children: "Needed for TDS and payout tax reporting." })] }), _jsxs("div", { className: "riderriderkyconboarding__grid-005", children: [_jsxs("label", { className: "riderriderkyconboarding__upload-area-001", children: [_jsx(Camera, { className: `riderriderkyconboarding__camera-002 ${docsUploaded.profile_photo ? "riderriderkyconboarding__camera-003" : "riderriderkyconboarding__camera-004"}` }), _jsx("span", { className: "riderriderkyconboarding__text-007", children: docsUploaded.profile_photo ? "✓ Selfie Added" : "Live Selfie Photo" }), _jsx("span", { className: "riderriderkyconboarding__text-008", children: "Clear face photo" }), _jsx("input", { type: "file", accept: "image/*", className: "riderriderkyconboarding__form-field-013", onChange: (e) => e.target.files?.[0] && handleFileUpload("profile_photo", e.target.files[0]) })] }), _jsxs("label", { className: "riderriderkyconboarding__upload-area-001", children: [_jsx(Upload, { className: `riderriderkyconboarding__upload-001 ${docsUploaded.id_card_front ? "riderriderkyconboarding__upload-002" : "riderriderkyconboarding__upload-003"}` }), _jsx("span", { className: "riderriderkyconboarding__text-007", children: docsUploaded.id_card_front ? "✓ Aadhaar Front" : "Aadhaar Card Front" }), _jsx("span", { className: "riderriderkyconboarding__text-008", children: "Front side photo" }), _jsx("input", { type: "file", accept: "image/*,application/pdf", className: "riderriderkyconboarding__form-field-013", onChange: (e) => e.target.files?.[0] && handleFileUpload("id_card_front", e.target.files[0]) })] }), _jsxs("label", { className: "riderriderkyconboarding__upload-area-001", children: [_jsx(Upload, { className: `riderriderkyconboarding__upload-001 ${docsUploaded.id_card_back ? "riderriderkyconboarding__upload-002" : "riderriderkyconboarding__upload-003"}` }), _jsx("span", { className: "riderriderkyconboarding__text-007", children: docsUploaded.id_card_back ? "✓ Aadhaar Back" : "Aadhaar Card Back" }), _jsx("span", { className: "riderriderkyconboarding__text-008", children: "Back with address" }), _jsx("input", { type: "file", accept: "image/*,application/pdf", className: "riderriderkyconboarding__form-field-013", onChange: (e) => e.target.files?.[0] && handleFileUpload("id_card_back", e.target.files[0]) })] }), _jsxs("label", { className: "riderriderkyconboarding__upload-area-001", children: [_jsx(Upload, { className: `riderriderkyconboarding__upload-001 ${docsUploaded.driving_license ? "riderriderkyconboarding__upload-002" : "riderriderkyconboarding__upload-003"}` }), _jsx("span", { className: "riderriderkyconboarding__text-007", children: docsUploaded.driving_license ? "✓ DL Photo" : "Driving License" }), _jsx("span", { className: "riderriderkyconboarding__text-008", children: "Valid DL photo" }), _jsx("input", { type: "file", accept: "image/*,application/pdf", className: "riderriderkyconboarding__form-field-013", onChange: (e) => e.target.files?.[0] && handleFileUpload("driving_license", e.target.files[0]) })] }), _jsxs("label", { className: "riderriderkyconboarding__upload-area-001", children: [_jsx(Upload, { className: `riderriderkyconboarding__upload-001 ${docsUploaded.rc_book ? "riderriderkyconboarding__upload-002" : "riderriderkyconboarding__upload-003"}` }), _jsx("span", { className: "riderriderkyconboarding__text-007", children: docsUploaded.rc_book ? "✓ RC Uploaded" : "Vehicle RC Copy" }), _jsx("span", { className: "riderriderkyconboarding__text-008", children: "Smart card / slip" }), _jsx("input", { type: "file", accept: "image/*,application/pdf", className: "riderriderkyconboarding__form-field-013", onChange: (e) => e.target.files?.[0] && handleFileUpload("rc_book", e.target.files[0]) })] }), _jsxs("label", { className: "riderriderkyconboarding__upload-area-001", children: [_jsx(Upload, { className: `riderriderkyconboarding__upload-001 ${docsUploaded.pan_card ? "riderriderkyconboarding__upload-002" : "riderriderkyconboarding__upload-003"}` }), _jsx("span", { className: "riderriderkyconboarding__text-007", children: docsUploaded.pan_card ? "✓ PAN Uploaded" : "PAN Card Photo" }), _jsx("span", { className: "riderriderkyconboarding__text-008", children: "Clear card photo" }), _jsx("input", { type: "file", accept: "image/*,application/pdf", className: "riderriderkyconboarding__form-field-013", onChange: (e) => e.target.files?.[0] && handleFileUpload("pan_card", e.target.files[0]) })] })] }), _jsxs("div", { className: "riderriderkyconboarding__layout-005", children: [_jsx("button", { type: "button", onClick: () => setCurrentStep(2), className: "riderriderkyconboarding__action-button-005", children: "Back" }), _jsx("button", { type: "submit", disabled: loading, className: "riderriderkyconboarding__primary-button-004", children: loading ? (_jsx(RefreshCw, { className: "riderriderkyconboarding__refreshcw-001" })) : (_jsxs(_Fragment, { children: ["Next: Payout Details ", _jsx(ArrowRight, { className: "riderriderkyconboarding__arrowright-001" })] })) })] })] })), currentStep === 4 && (_jsxs("form", { onSubmit: handleSaveStep4, className: "riderriderkyconboarding__form-001", children: [_jsxs("div", { className: "riderriderkyconboarding__layout-003", children: [_jsxs("h3", { className: "riderriderkyconboarding__heading-002", children: [_jsx(CreditCard, { className: "riderriderkyconboarding__creditcard-001" }), "4. Payout Accounts (\u0926\u0948\u0928\u093F\u0915 \u0915\u092E\u093E\u0908 \u092D\u0941\u0917\u0924\u093E\u0928)"] }), _jsx("span", { className: "riderriderkyconboarding__status-badge-001", children: "Step 4 of 5" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "UPI ID (Google Pay, PhonePe, Paytm, BHIM)" }), _jsx("input", { type: "text", value: upiId, onChange: (e) => setUpiId(e.target.value), placeholder: "e.g. 9876543210@upi or yourname@okhdfcbank", className: "riderriderkyconboarding__form-field-014" }), _jsx("p", { className: "riderriderkyconboarding__copy-002", children: "Recommended: instant withdrawal into your account." })] }), _jsxs("div", { className: "riderriderkyconboarding__layout-006", children: [_jsx("div", { className: "riderriderkyconboarding__container-005" }), _jsx("span", { className: "riderriderkyconboarding__text-009", children: "Or Direct Bank Transfer" }), _jsx("div", { className: "riderriderkyconboarding__container-005" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "Account Holder Name" }), _jsx("input", { type: "text", value: accountHolder, onChange: (e) => setAccountHolder(e.target.value), placeholder: "As per bank passbook", className: "riderriderkyconboarding__form-field-015" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "Bank Name" }), _jsx("input", { type: "text", value: bankName, onChange: (e) => setBankName(e.target.value), placeholder: "State Bank of India, HDFC, Punjab National Bank...", className: "riderriderkyconboarding__form-field-015" })] }), _jsxs("div", { className: "riderriderkyconboarding__grid-002", children: [_jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "Account Number" }), _jsx("input", { type: "text", value: accountNumber, onChange: (e) => setAccountNumber(e.target.value), placeholder: "Account number", className: "riderriderkyconboarding__form-field-016" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "Confirm Account No." }), _jsx("input", { type: "text", value: confirmAccountNumber, onChange: (e) => setConfirmAccountNumber(e.target.value), placeholder: "Re-enter account", className: "riderriderkyconboarding__form-field-016" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-001", children: "Bank IFSC Code" }), _jsx("input", { type: "text", maxLength: 11, value: ifsc, onChange: (e) => setIfsc(e.target.value.toUpperCase()), placeholder: "e.g. SBIN0001234", className: "riderriderkyconboarding__form-field-017" })] }), _jsxs("div", { className: "riderriderkyconboarding__layout-005", children: [_jsx("button", { type: "button", onClick: () => setCurrentStep(3), className: "riderriderkyconboarding__action-button-005", children: "Back" }), _jsx("button", { type: "submit", disabled: loading, className: "riderriderkyconboarding__primary-button-004", children: loading ? (_jsx(RefreshCw, { className: "riderriderkyconboarding__refreshcw-001" })) : (_jsxs(_Fragment, { children: ["Next: Gear & Safety Pledge ", _jsx(ArrowRight, { className: "riderriderkyconboarding__arrowright-001" })] })) })] })] })), currentStep === 5 && (_jsxs("form", { onSubmit: handleSubmitFinalKyc, className: "riderriderkyconboarding__form-002", children: [_jsxs("div", { className: "riderriderkyconboarding__layout-003", children: [_jsxs("h3", { className: "riderriderkyconboarding__heading-002", children: [_jsx(Shirt, { className: "riderriderkyconboarding__shirt-001" }), "5. Delivery Kit & Safety Code of Conduct"] }), _jsx("span", { className: "riderriderkyconboarding__status-badge-001", children: "Final Step" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-002", children: "MohallaRider Official T-Shirt Size" }), _jsx("div", { className: "riderriderkyconboarding__grid-006", children: ["S", "M", "L", "XL", "XXL"].map((size) => (_jsx("button", { type: "button", onClick: () => setTshirtSize(size), className: `riderriderkyconboarding__action-button-006 ${tshirtSize === size
                                        ? "riderriderkyconboarding__primary-button-003"
                                        : "riderriderkyconboarding__action-button-004"}`, children: size }, size))) })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderkyconboarding__field-label-002", children: "Delivery Bag Type" }), _jsxs("div", { className: "riderriderkyconboarding__grid-003", children: [_jsxs("button", { type: "button", onClick: () => setBagType("insulated_box"), className: `riderriderkyconboarding__action-button-007 ${bagType === "insulated_box"
                                            ? "riderriderkyconboarding__primary-button-005"
                                            : "riderriderkyconboarding__action-button-008"}`, children: [_jsx("p", { className: "riderriderkyconboarding__copy-003", children: "Hot & Cold Insulated Box" }), _jsx("p", { className: "riderriderkyconboarding__copy-004", children: "Best for grocery, milk & meals" })] }), _jsxs("button", { type: "button", onClick: () => setBagType("standard_backpack"), className: `riderriderkyconboarding__action-button-007 ${bagType === "standard_backpack"
                                            ? "riderriderkyconboarding__primary-button-005"
                                            : "riderriderkyconboarding__action-button-008"}`, children: [_jsx("p", { className: "riderriderkyconboarding__copy-003", children: "Ergonomic Backpack" }), _jsx("p", { className: "riderriderkyconboarding__copy-004", children: "Compact & light for city alleys" })] })] })] }), _jsxs("div", { className: "riderriderkyconboarding__container-006", children: [_jsx("span", { className: "riderriderkyconboarding__text-010", children: "Partner Safety & Service Pledge (\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u092A\u094D\u0930\u0924\u093F\u091C\u094D\u091E\u093E)" }), _jsxs("label", { className: "riderriderkyconboarding__field-label-003", children: [_jsx("input", { type: "checkbox", checked: safetyHelmetPledge, onChange: (e) => setSafetyHelmetPledge(e.target.checked), className: "riderriderkyconboarding__form-field-018" }), _jsx("span", { children: "I pledge to wear an ISI-certified helmet and follow all road traffic rules at all times." })] }), _jsxs("label", { className: "riderriderkyconboarding__field-label-003", children: [_jsx("input", { type: "checkbox", checked: safetySpeedPledge, onChange: (e) => setSafetySpeedPledge(e.target.checked), className: "riderriderkyconboarding__form-field-018" }), _jsx("span", { children: "I will adhere to the 40 km/h safe city speed limit in residential and commercial areas." })] }), _jsxs("label", { className: "riderriderkyconboarding__field-label-003", children: [_jsx("input", { type: "checkbox", checked: safetyHygienePledge, onChange: (e) => setSafetyHygienePledge(e.target.checked), className: "riderriderkyconboarding__form-field-018" }), _jsx("span", { children: "I will ensure strict packaging hygiene, clean delivery bags, and polite customer handover." })] }), _jsxs("label", { className: "riderriderkyconboarding__field-label-003", children: [_jsx("input", { type: "checkbox", checked: partnerTermsPledge, onChange: (e) => setPartnerTermsPledge(e.target.checked), className: "riderriderkyconboarding__form-field-018" }), _jsx("span", { children: "I confirm all provided documents and bank accounts are genuine and belong to me." })] })] }), _jsxs("div", { className: "riderriderkyconboarding__layout-005", children: [_jsx("button", { type: "button", onClick: () => setCurrentStep(4), className: "riderriderkyconboarding__action-button-009", children: "Back" }), _jsx("button", { type: "submit", disabled: loading, className: "riderriderkyconboarding__primary-button-006", children: loading ? (_jsx(RefreshCw, { className: "riderriderkyconboarding__refreshcw-001" })) : (_jsxs(_Fragment, { children: ["Submit Application For Approval ", _jsx(CheckCircle2, { className: "riderriderkyconboarding__checkcircle2-002" })] })) })] })] })), currentStep === 6 && (_jsx("div", { className: "riderriderkyconboarding__card-002", children: rider.kyc_status === "approved" ? (_jsxs("div", { className: "riderriderkyconboarding__container-007", children: [_jsx("div", { className: "riderriderkyconboarding__pill-002", children: _jsx(CheckCircle2, { className: "riderriderkyconboarding__checkcircle2-003" }) }), _jsxs("div", { children: [_jsx("span", { className: "riderriderkyconboarding__status-badge-002", children: "Verified Partner ID" }), _jsx("h3", { className: "riderriderkyconboarding__heading-003", children: "KYC Verification Approved!" }), _jsx("p", { className: "riderriderkyconboarding__copy-005", children: "Congratulations! You are an active MohallaShop Delivery Partner. Toggle your duty online to start receiving nearby orders." })] }), _jsxs("div", { className: "riderriderkyconboarding__container-008", children: [_jsxs("div", { className: "riderriderkyconboarding__layout-007", children: [_jsx("span", { className: "riderriderkyconboarding__text-011", children: "Partner ID:" }), _jsxs("span", { className: "riderriderkyconboarding__text-012", children: ["MHL-RDR-", String(rider.id).padStart(4, "0")] })] }), _jsxs("div", { className: "riderriderkyconboarding__layout-007", children: [_jsx("span", { className: "riderriderkyconboarding__text-011", children: "Operating City:" }), _jsx("span", { className: "riderriderkyconboarding__text-013", children: rider.city })] }), _jsxs("div", { className: "riderriderkyconboarding__layout-007", children: [_jsx("span", { className: "riderriderkyconboarding__text-011", children: "Vehicle:" }), _jsxs("span", { className: "riderriderkyconboarding__text-013", children: [rider.vehicle_type.toUpperCase(), " (", rider.vehicle_number || "Verified", ")"] })] })] }), _jsx("button", { type: "button", onClick: onKycCompleted, className: "riderriderkyconboarding__success-button-002", children: "Go to Partner Duty Dashboard \u2192" })] })) : rider.kyc_status === "rejected" ? (_jsxs("div", { className: "riderriderkyconboarding__container-007", children: [_jsx("div", { className: "riderriderkyconboarding__pill-003", children: _jsx(AlertTriangle, { className: "riderriderkyconboarding__alerttriangle-002" }) }), _jsx("h3", { className: "riderriderkyconboarding__heading-004", children: "Verification Resubmission Needed" }), _jsxs("div", { className: "riderriderkyconboarding__container-009", children: [_jsx("span", { className: "riderriderkyconboarding__text-014", children: "Reason from Fleet Admin:" }), rider.kyc_rejection_reason || "Document was blurry or driving license expired."] }), _jsx("button", { type: "button", onClick: () => setCurrentStep(1), className: "riderriderkyconboarding__primary-button-007", children: "Re-upload & Correct Documents" })] })) : (_jsxs("div", { className: "riderriderkyconboarding__container-010", children: [_jsx("div", { className: "riderriderkyconboarding__pill-004", children: _jsx(Clock, { className: "riderriderkyconboarding__clock-001" }) }), _jsxs("div", { children: [_jsx("span", { className: "riderriderkyconboarding__status-badge-003", children: "Under Fleet Review" }), _jsx("h3", { className: "riderriderkyconboarding__heading-005", children: "Application Under Verification" }), _jsxs("p", { className: "riderriderkyconboarding__copy-005", children: ["Our fleet manager is verifying your DL, Aadhaar, and vehicle details. Average approval turnaround is ", _jsx("strong", { children: "1\u20132 hours" }), "."] })] }), _jsxs("div", { className: "riderriderkyconboarding__container-011", children: [_jsxs("div", { className: "riderriderkyconboarding__layout-008", children: [_jsx(CheckCircle2, { className: "riderriderkyconboarding__checkcircle2-001" }), _jsx("span", { children: "1. Application & Documents Submitted" })] }), _jsxs("div", { className: "riderriderkyconboarding__layout-009", children: [_jsx(RefreshCw, { className: "riderriderkyconboarding__refreshcw-002" }), _jsx("span", { children: "2. Govt ID & Driving License Verification" })] }), _jsxs("div", { className: "riderriderkyconboarding__layout-010", children: [_jsx("span", { className: "riderriderkyconboarding__status-badge-004", children: "3" }), _jsx("span", { children: "3. Fleet Onboarding & Payout Setup" })] }), _jsxs("div", { className: "riderriderkyconboarding__layout-010", children: [_jsx("span", { className: "riderriderkyconboarding__status-badge-004", children: "4" }), _jsx("span", { children: "4. Account Activation & Order Dispatch Ready" })] })] }), _jsxs("div", { className: "riderriderkyconboarding__layout-011", children: [_jsxs("span", { className: "riderriderkyconboarding__text-015", children: [_jsx(HelpCircle, { className: "riderriderkyconboarding__helpcircle-001" }), " Need Help?"] }), _jsxs("a", { href: "tel:+919179945678", className: "riderriderkyconboarding__layout-012", children: [_jsx(Phone, { className: "riderriderkyconboarding__phone-001" }), " Call +91 91799 45678"] })] }), _jsx("button", { type: "button", onClick: onKycCompleted, className: "riderriderkyconboarding__action-button-010", children: "Refresh Application Status" })] })) }))] }));
};
export default RiderKycOnboarding;
