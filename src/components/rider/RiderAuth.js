import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
import { Bike, ShieldCheck, Phone, ArrowRight, RefreshCw, AlertCircle, CheckCircle2, Lock, Sparkles, MapPin, Clock, Wallet, ChevronDown, ChevronUp, X, FileText, Check, Headphones, Zap, Navigation, Star, UserCheck, ExternalLink, ArrowLeft, } from "lucide-react";
import { sendRiderOtp, verifyRiderOtp, getRiderPortalRoute } from "@/lib/riderApi";
export const RiderAuth = ({ onAuthenticated, onBackToStore, }) => {
    // Form & Auth state
    const [authMode, setAuthMode] = useState("register");
    const [step, setStep] = useState("phone");
    const [phone, setPhone] = useState("");
    const [name, setName] = useState("");
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [devOtp, setDevOtp] = useState(null);
    const [countdown, setCountdown] = useState(0);
    const [termsAccepted, setTermsAccepted] = useState(true);
    // Modals
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [statusPhone, setStatusPhone] = useState("");
    const [statusOtp, setStatusOtp] = useState("");
    const [statusStep, setStatusStep] = useState("phone");
    const [statusLoading, setStatusLoading] = useState(false);
    const [statusError, setStatusError] = useState(null);
    const [statusRider, setStatusRider] = useState(null);
    const [statusCountdown, setStatusCountdown] = useState(0);
    const [statusDevOtp, setStatusDevOtp] = useState(null);
    const [showTermsModal, setShowTermsModal] = useState(false);
    // FAQ accordion state
    const [openFaqIndex, setOpenFaqIndex] = useState(0);
    // Ref to scroll to hero form
    const heroFormRef = useRef(null);
    // Countdown timer for hero OTP
    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [countdown]);
    // Countdown timer for status OTP
    useEffect(() => {
        let timer;
        if (statusCountdown > 0) {
            timer = setTimeout(() => setStatusCountdown(statusCountdown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [statusCountdown]);
    const scrollToHeroForm = () => {
        heroFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        const input = heroFormRef.current?.querySelector("input");
        if (input) {
            setTimeout(() => input.focus(), 400);
        }
    };
    // Handle Send OTP (Hero form)
    const handleSendOtp = async (e) => {
        if (e)
            e.preventDefault();
        const cleanPhone = phone.replace(/[^0-9]/g, "");
        if (cleanPhone.length !== 10) {
            setError("Please enter a valid 10-digit mobile number.");
            return;
        }
        if (!termsAccepted && authMode === "register") {
            setError("Please accept the terms & partner agreement to continue.");
            return;
        }
        setError(null);
        setLoading(true);
        try {
            const res = await sendRiderOtp(cleanPhone);
            if (res.success) {
                setStep("otp");
                setCountdown(60);
                if (res.devOtp) {
                    setDevOtp(res.devOtp);
                    setOtp(res.devOtp);
                }
            }
            else {
                setError(res.error || res.message || "Failed to send OTP. Please try again.");
            }
        }
        catch {
            setError("Network error. Please check your connection.");
        }
        finally {
            setLoading(false);
        }
    };
    // Handle Verify OTP (Hero form)
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        const cleanOtp = otp.trim();
        if (!cleanOtp) {
            setError("Please enter the 6-digit OTP.");
            return;
        }
        setError(null);
        setLoading(true);
        try {
            const res = await verifyRiderOtp(phone, cleanOtp, authMode === "register" ? name : undefined);
            if (res.success && res.rider) {
                onAuthenticated(res.rider);
            }
            else {
                setError(res.error || res.message || "Invalid OTP. Please try again.");
            }
        }
        catch {
            setError("Failed to verify OTP. Please try again.");
        }
        finally {
            setLoading(false);
        }
    };
    // Handle Status Check OTP Send
    const handleStatusSendOtp = async (e) => {
        if (e)
            e.preventDefault();
        const cleanPhone = statusPhone.replace(/[^0-9]/g, "");
        if (cleanPhone.length !== 10) {
            setStatusError("Please enter a valid 10-digit mobile number.");
            return;
        }
        setStatusError(null);
        setStatusLoading(true);
        try {
            const res = await sendRiderOtp(cleanPhone);
            if (res.success) {
                setStatusStep("otp");
                setStatusCountdown(60);
                if (res.devOtp) {
                    setStatusDevOtp(res.devOtp);
                    setStatusOtp(res.devOtp);
                }
            }
            else {
                setStatusError(res.error || res.message || "Failed to send OTP. Please try again.");
            }
        }
        catch {
            setStatusError("Network error. Please check your connection.");
        }
        finally {
            setStatusLoading(false);
        }
    };
    // Handle Status Check OTP Verify
    const handleStatusVerifyOtp = async (e) => {
        e.preventDefault();
        const cleanOtp = statusOtp.trim();
        if (!cleanOtp) {
            setStatusError("Please enter the 6-digit OTP.");
            return;
        }
        setStatusError(null);
        setStatusLoading(true);
        try {
            const res = await verifyRiderOtp(statusPhone, cleanOtp);
            if (res.success && res.rider) {
                setStatusRider(res.rider);
                setStatusStep("result");
            }
            else {
                setStatusError(res.error || res.message || "Invalid verification code.");
            }
        }
        catch {
            setStatusError("Failed to check status.");
        }
        finally {
            setStatusLoading(false);
        }
    };
    // FAQ content
    const faqs = [
        {
            q: "Who can become a MohallaShop Delivery Partner?",
            a: "Anyone aged 18 years or above with a valid smartphone (Android or iOS) and an active vehicle (Motorcycle, Scooter, Bicycle, or Electric Vehicle) can join our delivery fleet in Morena, MP.",
        },
        {
            q: "What documents are required for registration?",
            a: "You need: (1) Aadhaar Card or PAN Card for identity verification, (2) Driving License (for motorized 2-wheelers), (3) Vehicle RC book, and (4) Bank account details or UPI ID for direct daily payouts.",
        },
        {
            q: "How does the onboarding and registration process work?",
            a: "It takes under 5 minutes right here on our website: (1) Verify your phone via OTP, (2) Fill personal and vehicle details, (3) Upload document photos, and (4) Our Morena operations team reviews and activates your account within 24–48 hours.",
        },
        {
            q: "How long does admin verification and approval take?",
            a: "Our local team in Morena processes applications daily. Once all required documents are clear and legible, verification is typically completed within 24 to 48 hours.",
        },
        {
            q: "How are delivery earnings calculated per order?",
            a: "Earnings are calculated transparently: ₹25 base pay per completed delivery plus distance surge (₹10 to ₹20) for trips beyond 3 km. You keep 100% of customer tips.",
        },
        {
            q: "When and how are partner payouts processed?",
            a: "Payouts are transferred daily directly via UPI (PhonePe, Google Pay, Paytm, or Bank IMPS). No waiting for weekly cycles or hidden administrative deductions.",
        },
        {
            q: "Can riders choose their own working hours and shifts?",
            a: "Yes! There are no mandatory shifts. Simply open your rider dashboard and toggle your status to 'Online' whenever you are free to deliver, and 'Offline' when you're done.",
        },
        {
            q: "How can riders contact local support in Morena?",
            a: "You can reach our partner helpline at +91 91799 44321 (10 AM to 8 PM) or email support@mohallashop.in. We also operate a local coordination desk in Jiwaji Ganj / Station Road, Morena.",
        },
        {
            q: "How can an existing rider sign in or resume registration?",
            a: "Just enter your registered 10-digit mobile number and click 'Get OTP'. Our system securely identifies your profile, automatically taking you directly to your active dashboard, incomplete step, or review status.",
        },
    ];
    return (_jsxs("div", { className: "riderriderauth__container-001 w-full min-h-screen", children: [_jsx("header", { className: "riderriderauth__header-001 sticky top-0 z-50 w-full backdrop-blur-md bg-slate-900/95 border-b border-slate-800 shadow-md", children: _jsxs("div", { className: "riderriderauth__layout-001 w-full max-w-none px-4 sm:px-8 lg:px-12", children: [_jsx("div", { className: "riderriderauth__layout-002", children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("img", { src: "/mohallashop.jpg", alt: "MohallaShop Logo", className: "w-10 h-10 rounded-xl object-cover ring-2 ring-emerald-500/30 shadow-md shadow-emerald-950/40 shrink-0" }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "font-extrabold text-base tracking-tight text-white", children: ["Mohalla", _jsx("span", { className: "text-emerald-400", children: "Shop" })] }), _jsx("span", { className: "px-2 py-0.5 text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-full tracking-wide uppercase", children: "Delivery Partner" })] }), _jsxs("p", { className: "text-xs text-slate-400 flex items-center gap-1", children: [_jsx(MapPin, { className: "w-3 h-3 text-emerald-400" }), " Morena, MP"] })] })] }) }), _jsxs("nav", { className: "riderriderauth__navigation-001", children: [_jsx("a", { href: "#benefits", className: "riderriderauth__a-001", children: "Why MohallaShop" }), _jsx("a", { href: "#how-to-join", className: "riderriderauth__a-001", children: "How to Join" }), _jsx("a", { href: "#testimonials", className: "riderriderauth__a-001", children: "Rider Stories" }), _jsx("a", { href: "#faqs", className: "riderriderauth__a-001", children: "FAQs" })] }), _jsxs("div", { className: "riderriderauth__layout-005", children: [_jsxs("button", { type: "button", onClick: () => {
                                        setShowStatusModal(true);
                                        setStatusStep("phone");
                                        setStatusError(null);
                                    }, className: "riderriderauth__primary-button-001", children: [_jsx(UserCheck, { className: "riderriderauth__usercheck-001" }), _jsx("span", { children: "Check Status" })] }), _jsxs("button", { type: "button", onClick: () => {
                                        setAuthMode("signin");
                                        scrollToHeroForm();
                                    }, className: "riderriderauth__action-button-001", children: [_jsx("span", { children: "Sign In" }), _jsx(ArrowRight, { className: "riderriderauth__arrowright-001" })] }), onBackToStore && (_jsxs("button", { type: "button", onClick: onBackToStore, className: "riderriderauth__primary-button-002", title: "Return to Customer Store", children: [_jsx(ArrowLeft, { className: "riderriderauth__arrowleft-001" }), _jsx("span", { children: "Store" })] }))] })] }) }), _jsxs("section", { className: "riderriderauth__section-001 w-full", children: [_jsx("div", { className: "riderriderauth__pill-001" }), _jsx("div", { className: "riderriderauth__pill-002" }), _jsxs("div", { className: "riderriderauth__grid-001 w-full max-w-none px-4 sm:px-8 lg:px-12", children: [_jsxs("div", { className: "riderriderauth__container-002", children: [_jsxs("div", { className: "riderriderauth__pill-003", children: [_jsx("span", { className: "riderriderauth__status-badge-002" }), _jsx("span", { children: "Active in Morena & Surrounding Neighborhoods" })] }), _jsxs("div", { className: "riderriderauth__container-003", children: [_jsxs("h1", { className: "riderriderauth__heading-001 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight", children: ["Ride with ", _jsx("span", { className: "riderriderauth__text-003", children: "Mohalla" }), _jsx("span", { className: "riderriderauth__text-002", children: "Shop" }), ".", _jsx("br", {}), _jsx("span", { className: "riderriderauth__text-004", children: "Earn on Your Schedule." })] }), _jsx("p", { className: "riderriderauth__copy-002 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl", children: "Join Morena's trusted local delivery fleet. Deliver orders within your own 3\u20135 km neighborhood with transparent daily UPI payouts and zero commission cuts." })] }), _jsxs("div", { className: "riderriderauth__grid-002", children: [_jsxs("div", { className: "riderriderauth__container-004", children: [_jsx("p", { className: "riderriderauth__copy-003", children: "\u20B925\u2013\u20B945" }), _jsx("p", { className: "riderriderauth__copy-004", children: "Per Delivery" })] }), _jsxs("div", { className: "riderriderauth__container-004", children: [_jsx("p", { className: "riderriderauth__copy-005", children: "Daily" }), _jsx("p", { className: "riderriderauth__copy-004", children: "UPI Payouts" })] }), _jsxs("div", { className: "riderriderauth__container-004", children: [_jsx("p", { className: "riderriderauth__copy-006", children: "3\u20135 km" }), _jsx("p", { className: "riderriderauth__copy-004", children: "Short Trips" })] }), _jsxs("div", { className: "riderriderauth__container-004", children: [_jsx("p", { className: "riderriderauth__copy-007", children: "100%" }), _jsx("p", { className: "riderriderauth__copy-004", children: "Flexible Time" })] })] }), _jsxs("div", { className: "riderriderauth__container-005", children: [_jsx("img", { src: "/images/rider-hero.jpg", alt: "MohallaShop Delivery Partner with delivery backpack and scooter", className: "riderriderauth__image-001", loading: "eager" }), _jsx("div", { className: "riderriderauth__positioned-layer-001" }), _jsxs("div", { className: "riderriderauth__layout-006", children: [_jsxs("div", { className: "riderriderauth__layout-007", children: [_jsx(ShieldCheck, { className: "riderriderauth__shieldcheck-001" }), _jsx("span", { children: "Authorized Morena Delivery Partner Fleet" })] }), _jsxs("div", { className: "riderriderauth__layout-008", children: [_jsx(Clock, { className: "riderriderauth__clock-001" }), _jsx("span", { children: "24\u201348h Fast Approval" })] })] })] })] }), _jsx("div", { className: "riderriderauth__container-006", ref: heroFormRef, children: _jsxs("div", { className: "riderriderauth__container-007", children: [_jsxs("div", { className: "riderriderauth__layout-009", children: [_jsxs("div", { children: [_jsx("h2", { className: "riderriderauth__heading-002", children: step === "otp"
                                                                ? "Verify Mobile Number"
                                                                : authMode === "register"
                                                                    ? "Join as Delivery Partner"
                                                                    : "Partner Sign In" }), _jsx("p", { className: "riderriderauth__copy-008", children: step === "otp"
                                                                ? "Enter the 6-digit verification code sent to your phone"
                                                                : "Start earning in Morena in 3 easy steps" })] }), _jsx("div", { className: "riderriderauth__layout-010", children: _jsx(Bike, { className: "riderriderauth__bike-001" }) })] }), step === "phone" && (_jsxs("div", { className: "riderriderauth__grid-003", children: [_jsx("button", { type: "button", onClick: () => {
                                                        setAuthMode("register");
                                                        setError(null);
                                                    }, className: `riderriderauth__action-button-002 ${authMode === "register"
                                                        ? "riderriderauth__action-button-003"
                                                        : "riderriderauth__primary-button-003"}`, children: "Apply Now" }), _jsx("button", { type: "button", onClick: () => {
                                                        setAuthMode("signin");
                                                        setError(null);
                                                    }, className: `riderriderauth__action-button-002 ${authMode === "signin"
                                                        ? "riderriderauth__action-button-003"
                                                        : "riderriderauth__primary-button-003"}`, children: "Existing Partner" })] })), error && (_jsxs("div", { className: "riderriderauth__layout-011 animate-shake", children: [_jsx(AlertCircle, { className: "riderriderauth__alertcircle-001" }), _jsx("span", { children: error })] })), devOtp && (_jsxs("div", { className: "riderriderauth__layout-012", children: [_jsxs("span", { className: "riderriderauth__text-005", children: [_jsx(Sparkles, { className: "riderriderauth__sparkles-001" }), " Test OTP:"] }), _jsx("code", { className: "riderriderauth__code-001", children: devOtp })] })), step === "phone" ? (_jsxs("form", { onSubmit: handleSendOtp, className: "riderriderauth__form-001", children: [_jsxs("div", { children: [_jsxs("label", { className: "riderriderauth__field-label-001", children: ["Mobile Number ", _jsx("span", { className: "riderriderauth__text-002", children: "*" })] }), _jsxs("div", { className: "riderriderauth__layout-013", children: [_jsxs("span", { className: "riderriderauth__text-006", children: [_jsx("span", { children: "\uD83C\uDDEE\uD83C\uDDF3" }), " +91"] }), _jsx("input", { type: "tel", maxLength: 10, value: phone, onChange: (e) => setPhone(e.target.value.replace(/[^0-9]/g, "")), placeholder: "98765 43210", className: "riderriderauth__form-field-001", required: true, autoFocus: true })] }), _jsx("p", { className: "riderriderauth__copy-009", children: "We will send a 6-digit verification code via SMS" })] }), authMode === "register" && (_jsxs("div", { children: [_jsxs("label", { className: "riderriderauth__field-label-001", children: ["Full Name ", _jsx("span", { className: "riderriderauth__text-007", children: "(optional for signup)" })] }), _jsx("input", { type: "text", value: name, onChange: (e) => setName(e.target.value), placeholder: "e.g. Rahul Sharma", className: "riderriderauth__form-field-002" })] })), authMode === "register" && (_jsx("div", { className: "riderriderauth__container-008", children: _jsxs("label", { className: "riderriderauth__field-label-002", children: [_jsx("input", { type: "checkbox", checked: termsAccepted, onChange: (e) => setTermsAccepted(e.target.checked), className: "riderriderauth__form-field-003" }), _jsxs("span", { children: ["I agree to MohallaShop's", " ", _jsx("button", { type: "button", onClick: (e) => {
                                                                            e.preventDefault();
                                                                            setShowTermsModal(true);
                                                                        }, className: "riderriderauth__action-button-004", children: "Delivery Partner Terms" }), " ", "and Privacy Policy."] })] }) })), _jsx("button", { type: "submit", disabled: loading || phone.length !== 10, className: "riderriderauth__action-button-005", children: loading ? (_jsxs(_Fragment, { children: [_jsx(RefreshCw, { className: "riderriderauth__refreshcw-001" }), _jsx("span", { children: "Sending OTP..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Get OTP to Continue" }), _jsx(ArrowRight, { className: "riderriderauth__arrowright-002" })] })) })] })) : (
                                        /* ── STEP 2: OTP Verification ── */
                                        _jsxs("form", { onSubmit: handleVerifyOtp, className: "riderriderauth__form-001", children: [_jsxs("div", { className: "riderriderauth__layout-014", children: [_jsxs("div", { children: [_jsx("span", { className: "riderriderauth__text-008", children: "Verification code sent to:" }), _jsxs("p", { className: "riderriderauth__copy-010", children: ["+91 ", phone] })] }), _jsx("button", { type: "button", onClick: () => setStep("phone"), className: "riderriderauth__primary-button-004", children: "Change Number" })] }), _jsxs("div", { children: [_jsx("label", { className: "riderriderauth__field-label-001", children: "Enter 6-Digit OTP" }), _jsx("input", { type: "text", maxLength: 6, value: otp, onChange: (e) => setOtp(e.target.value.replace(/[^0-9]/g, "")), placeholder: "\u00B7 \u00B7 \u00B7 \u00B7 \u00B7 \u00B7", className: "riderriderauth__form-field-004", autoFocus: true, required: true })] }), _jsx("div", { className: "riderriderauth__layout-015", children: countdown > 0 ? (_jsxs("span", { children: ["Resend OTP in ", _jsxs("strong", { className: "riderriderauth__strong-001", children: [countdown, "s"] })] })) : (_jsx("button", { type: "button", onClick: () => handleSendOtp(), disabled: loading, className: "riderriderauth__action-button-004", children: "Resend OTP" })) }), _jsx("button", { type: "submit", disabled: loading || otp.length < 4, className: "riderriderauth__action-button-005", children: loading ? (_jsxs(_Fragment, { children: [_jsx(RefreshCw, { className: "riderriderauth__refreshcw-001" }), _jsx("span", { children: "Verifying Security Token..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Verify & Enter Dashboard" }), _jsx(CheckCircle2, { className: "riderriderauth__checkcircle2-001" })] })) })] })), _jsxs("div", { className: "riderriderauth__layout-016", children: [_jsx(Lock, { className: "riderriderauth__lock-001" }), _jsx("span", { children: "Web-based secure onboarding. No third-party app download required." })] })] }) })] })] }), _jsx("section", { id: "benefits", className: "riderriderauth__section-002 w-full", children: _jsxs("div", { className: "riderriderauth__container-009 w-full max-w-none px-4 sm:px-8 lg:px-12", children: [_jsxs("div", { className: "riderriderauth__container-010", children: [_jsx("span", { className: "riderriderauth__status-badge-003", children: "Partner Advantages" }), _jsxs("h2", { className: "riderriderauth__heading-003", children: ["Why Deliver with ", _jsx("span", { className: "riderriderauth__text-002", children: "MohallaShop" }), "?"] }), _jsx("p", { className: "riderriderauth__copy-011", children: "Designed for local delivery champions in Morena. Maximum earnings, flexible timings, and genuine partner respect." })] }), _jsxs("div", { className: "riderriderauth__grid-004", children: [_jsxs("div", { className: "riderriderauth__container-011", children: [_jsx("div", { className: "riderriderauth__layout-017", children: _jsx(Wallet, { className: "riderriderauth__wallet-001" }) }), _jsx("h3", { className: "riderriderauth__heading-004", children: "Transparent Per-Order Pay" }), _jsx("p", { className: "riderriderauth__copy-012", children: "Earn \u20B925 to \u20B945 per completed delivery based on distance and order volume. Zero hidden deductions or surprise cuts." }), _jsx("div", { className: "riderriderauth__container-012", children: "100% of customer tips are yours" })] }), _jsxs("div", { className: "riderriderauth__container-013", children: [_jsx("div", { className: "riderriderauth__layout-018", children: _jsx(Zap, { className: "riderriderauth__zap-001" }) }), _jsx("h3", { className: "riderriderauth__heading-004", children: "Daily Direct UPI Payouts" }), _jsx("p", { className: "riderriderauth__copy-012", children: "No waiting for weekly or monthly cycles. Your verified earnings are settled every evening directly into your PhonePe, Google Pay, Paytm, or bank account." }), _jsx("div", { className: "riderriderauth__container-014", children: "Zero processing fees" })] }), _jsxs("div", { className: "riderriderauth__container-015", children: [_jsx("div", { className: "riderriderauth__layout-019", children: _jsx(Clock, { className: "riderriderauth__clock-002" }) }), _jsx("h3", { className: "riderriderauth__heading-004", children: "100% Flexible Hours" }), _jsx("p", { className: "riderriderauth__copy-012", children: "Be your own boss. Log in whenever you want\u2014morning grocery rushes, evening dinner times, or weekends. Simply toggle Online when ready." }), _jsx("div", { className: "riderriderauth__container-016", children: "No compulsory shift hours" })] }), _jsxs("div", { className: "riderriderauth__container-017", children: [_jsx("div", { className: "riderriderauth__layout-020", children: _jsx(Navigation, { className: "riderriderauth__navigation-002" }) }), _jsx("h3", { className: "riderriderauth__heading-004", children: "Hyperlocal 3\u20135 km Routes" }), _jsx("p", { className: "riderriderauth__copy-012", children: "Deliver within familiar Morena localities like Station Road, Jiwaji Ganj, and MS Road. Short routes mean less fuel consumption and more trips." }), _jsx("div", { className: "riderriderauth__container-018", children: "Low fuel expenditure" })] }), _jsxs("div", { className: "riderriderauth__container-011", children: [_jsx("div", { className: "riderriderauth__layout-017", children: _jsx(Sparkles, { className: "riderriderauth__sparkles-002" }) }), _jsx("h3", { className: "riderriderauth__heading-004", children: "Real-Time Dispatch & Alerts" }), _jsx("p", { className: "riderriderauth__copy-012", children: "Enjoy automated dispatch notifications with sound alerts. View pickup location, delivery address, and distance before accepting any order." }), _jsx("div", { className: "riderriderauth__container-012", children: "Clean mobile browser app" })] }), _jsxs("div", { className: "riderriderauth__container-013", children: [_jsx("div", { className: "riderriderauth__layout-018", children: _jsx(Headphones, { className: "riderriderauth__headphones-001" }) }), _jsx("h3", { className: "riderriderauth__heading-004", children: "Dedicated Local Support" }), _jsx("p", { className: "riderriderauth__copy-012", children: "Direct phone support and on-ground team in Morena to assist you with order pickups, customer address guidance, and payout queries." }), _jsx("div", { className: "riderriderauth__container-014", children: "Helpline: +91 91799 44321" })] })] })] }) }), _jsx("section", { id: "how-to-join", className: "riderriderauth__section-003 w-full", children: _jsxs("div", { className: "riderriderauth__container-009 w-full max-w-none px-4 sm:px-8 lg:px-12", children: [_jsxs("div", { className: "riderriderauth__container-010", children: [_jsx("span", { className: "riderriderauth__status-badge-003", children: "Simple 4-Step Process" }), _jsxs("h2", { className: "riderriderauth__heading-003", children: ["How to Become a ", _jsx("span", { className: "riderriderauth__text-002", children: "MohallaRider" })] }), _jsx("p", { className: "riderriderauth__copy-011", children: "Zero registration fee. Complete your application online in just 5 minutes." })] }), _jsxs("div", { className: "riderriderauth__grid-005", children: [_jsxs("div", { className: "riderriderauth__container-019", children: [_jsx("span", { className: "riderriderauth__text-009", children: "01" }), _jsx("div", { className: "riderriderauth__layout-021", children: _jsx(Phone, { className: "riderriderauth__phone-001" }) }), _jsx("h3", { className: "riderriderauth__heading-005", children: "Verify Mobile Number" }), _jsx("p", { className: "riderriderauth__copy-013", children: "Enter your 10-digit phone number in the hero form and verify with a quick 6-digit SMS OTP." })] }), _jsxs("div", { className: "riderriderauth__container-019", children: [_jsx("span", { className: "riderriderauth__text-009", children: "02" }), _jsx("div", { className: "riderriderauth__layout-022", children: _jsx(Bike, { className: "riderriderauth__bike-001" }) }), _jsx("h3", { className: "riderriderauth__heading-005", children: "Complete Profile" }), _jsx("p", { className: "riderriderauth__copy-013", children: "Provide your basic details, home locality in Morena, and select your vehicle (Bike, Scooter, Bicycle, or EV)." })] }), _jsxs("div", { className: "riderriderauth__container-019", children: [_jsx("span", { className: "riderriderauth__text-009", children: "03" }), _jsx("div", { className: "riderriderauth__layout-023", children: _jsx(FileText, { className: "riderriderauth__filetext-001" }) }), _jsx("h3", { className: "riderriderauth__heading-005", children: "Upload KYC Documents" }), _jsx("p", { className: "riderriderauth__copy-013", children: "Upload photos of your Driving License, Vehicle RC, Aadhaar/PAN, and enter your UPI ID for daily payouts." })] }), _jsxs("div", { className: "riderriderauth__container-019", children: [_jsx("span", { className: "riderriderauth__text-009", children: "04" }), _jsx("div", { className: "riderriderauth__layout-024", children: _jsx(Check, { className: "riderriderauth__check-001" }) }), _jsx("h3", { className: "riderriderauth__heading-005", children: "Get Approved & Deliver" }), _jsx("p", { className: "riderriderauth__copy-013", children: "Our Morena operations team reviews documents in 24\u201348 hours. Toggle online and start receiving orders." })] })] }), _jsx("div", { className: "riderriderauth__container-020", children: _jsxs("button", { type: "button", onClick: scrollToHeroForm, className: "riderriderauth__action-button-006", children: [_jsx("span", { children: "Start Your Partner Application" }), _jsx(ArrowRight, { className: "riderriderauth__arrowright-002" })] }) })] }) }), _jsx("section", { id: "testimonials", className: "riderriderauth__section-002 w-full", children: _jsxs("div", { className: "riderriderauth__container-009 w-full max-w-none px-4 sm:px-8 lg:px-12", children: [_jsxs("div", { className: "riderriderauth__container-010", children: [_jsx("span", { className: "riderriderauth__status-badge-003", children: "Real Partner Experiences" }), _jsxs("h2", { className: "riderriderauth__heading-003", children: ["Hear from Morena's ", _jsx("span", { className: "riderriderauth__text-002", children: "MohallaRiders" })] }), _jsx("p", { className: "riderriderauth__copy-011", children: "Genuine stories from delivery partners working in Morena neighborhoods." })] }), _jsxs("div", { className: "riderriderauth__grid-006", children: [_jsxs("div", { className: "riderriderauth__layout-025", children: [_jsxs("div", { className: "riderriderauth__container-021", children: [_jsx("div", { className: "riderriderauth__layout-026", children: [...Array(5)].map((_, i) => (_jsx(Star, { className: "riderriderauth__star-001" }, i))) }), _jsx("p", { className: "riderriderauth__copy-014", children: "\u201CMohallaShop ne mujhe apni college ki padhai ke sath earn karne ka best option diya hai. Subah classes aur sham ko 3\u20134 ghante delivery. Sabse achhi baat hai ki daily UPI payout directly account mein aa jata hai.\u201D" })] }), _jsxs("div", { className: "riderriderauth__layout-027", children: [_jsx("div", { className: "riderriderauth__pill-004", children: "VS" }), _jsxs("div", { children: [_jsx("h4", { className: "riderriderauth__heading-006", children: "Vikram Sharma" }), _jsx("p", { className: "riderriderauth__copy-015", children: "Station Road, Morena \u00B7 Hero Splendor" })] })] })] }), _jsxs("div", { className: "riderriderauth__layout-025", children: [_jsxs("div", { className: "riderriderauth__container-021", children: [_jsx("div", { className: "riderriderauth__layout-026", children: [...Array(5)].map((_, i) => (_jsx(Star, { className: "riderriderauth__star-001" }, i))) }), _jsx("p", { className: "riderriderauth__copy-014", children: "\u201CYahan delivery radius 3 se 4 km ke andar hi rehta hai. Jiwaji Ganj aur MS Road ke orders jaldi deliver ho jaate hain aur petrol bhi kam lagta hai. Payout transparent hai\u2014per delivery exact hisaab rehta hai.\u201D" })] }), _jsxs("div", { className: "riderriderauth__layout-027", children: [_jsx("div", { className: "riderriderauth__pill-005", children: "RK" }), _jsxs("div", { children: [_jsx("h4", { className: "riderriderauth__heading-006", children: "Rohit Kushwah" }), _jsx("p", { className: "riderriderauth__copy-015", children: "Jiwaji Ganj, Morena \u00B7 Honda Activa" })] })] })] }), _jsxs("div", { className: "riderriderauth__layout-025", children: [_jsxs("div", { className: "riderriderauth__container-021", children: [_jsx("div", { className: "riderriderauth__layout-026", children: [...Array(5)].map((_, i) => (_jsx(Star, { className: "riderriderauth__star-001" }, i))) }), _jsx("p", { className: "riderriderauth__copy-014", children: "\u201CMain electric scooter chalata hoon, toh meri running cost lagbhag zero hai. MohallaShop team Morena mein hi baithti hai, isliye agar kabhi koi issue aaye toh phone par turant madad mil jaati hai.\u201D" })] }), _jsxs("div", { className: "riderriderauth__layout-027", children: [_jsx("div", { className: "riderriderauth__pill-006", children: "DS" }), _jsxs("div", { children: [_jsx("h4", { className: "riderriderauth__heading-006", children: "Deepak Singh" }), _jsx("p", { className: "riderriderauth__copy-015", children: "Ambah Road, Morena \u00B7 Electric Scooter" })] })] })] })] })] }) }), _jsx("section", { id: "faqs", className: "riderriderauth__section-003 w-full", children: _jsxs("div", { className: "riderriderauth__container-022 w-full max-w-none px-4 sm:px-8 lg:px-12", children: [_jsxs("div", { className: "riderriderauth__container-010", children: [_jsx("span", { className: "riderriderauth__status-badge-003", children: "Got Questions?" }), _jsxs("h2", { className: "riderriderauth__heading-003", children: ["Frequently Asked ", _jsx("span", { className: "riderriderauth__text-002", children: "Questions" })] }), _jsx("p", { className: "riderriderauth__copy-011", children: "Everything you need to know about joining and delivering with MohallaShop Rider." })] }), _jsx("div", { className: "riderriderauth__container-003", children: faqs.map((faq, idx) => {
                                const isOpen = openFaqIndex === idx;
                                return (_jsxs("div", { className: "riderriderauth__container-023", children: [_jsxs("button", { type: "button", onClick: () => setOpenFaqIndex(isOpen ? null : idx), className: "riderriderauth__action-button-007", children: [_jsx("span", { children: faq.q }), _jsx("span", { className: "riderriderauth__text-010", children: isOpen ? _jsx(ChevronUp, { className: "riderriderauth__chevronup-001" }) : _jsx(ChevronDown, { className: "riderriderauth__chevrondown-001" }) })] }), isOpen && (_jsx("div", { className: "riderriderauth__container-024", children: faq.a }))] }, idx));
                            }) })] }) }), _jsxs("footer", { className: "riderriderauth__footer-001 w-full", children: [_jsxs("div", { className: "riderriderauth__grid-007 w-full max-w-none px-4 sm:px-8 lg:px-12", children: [_jsxs("div", { className: "riderriderauth__container-025", children: [_jsxs("div", { className: "riderriderauth__layout-005", children: [_jsx("img", { src: "/mohallashop.jpg", alt: "MohallaShop Logo", className: "w-8 h-8 rounded-lg object-cover ring-1 ring-emerald-500/30 shrink-0" }), _jsxs("span", { className: "riderriderauth__text-011", children: ["Mohalla", _jsx("span", { className: "riderriderauth__text-002", children: "Shop" }), " Rider"] })] }), _jsx("p", { className: "riderriderauth__copy-016", children: "Empowering local youth in Morena with dignified gig delivery opportunities, fair per-order compensation, and instant daily UPI settlements." }), _jsxs("div", { className: "riderriderauth__layout-029", children: [_jsx(MapPin, { className: "riderriderauth__mappin-002" }), _jsx("span", { children: "Operations Hub: Station Road / Jiwaji Ganj, Morena, Madhya Pradesh 476001" })] })] }), _jsxs("div", { className: "riderriderauth__container-026", children: [_jsx("h4", { className: "riderriderauth__heading-007", children: "Partner Links" }), _jsxs("ul", { className: "riderriderauth__ul-001", children: [_jsx("li", { children: _jsx("button", { type: "button", onClick: scrollToHeroForm, className: "riderriderauth__action-button-008", children: "Join as Delivery Partner" }) }), _jsx("li", { children: _jsx("button", { type: "button", onClick: () => {
                                                        setShowStatusModal(true);
                                                        setStatusStep("phone");
                                                    }, className: "riderriderauth__action-button-008", children: "Check Application Status" }) }), _jsx("li", { children: _jsx("button", { type: "button", onClick: () => {
                                                        setAuthMode("signin");
                                                        scrollToHeroForm();
                                                    }, className: "riderriderauth__action-button-008", children: "Existing Partner Sign In" }) }), onBackToStore && (_jsx("li", { children: _jsxs("button", { type: "button", onClick: onBackToStore, className: "riderriderauth__action-button-009", children: [_jsx("span", { children: "Customer Shopping Store" }), _jsx(ExternalLink, { className: "riderriderauth__externallink-001" })] }) }))] })] }), _jsxs("div", { className: "riderriderauth__container-026", children: [_jsx("h4", { className: "riderriderauth__heading-007", children: "Support & Legal" }), _jsxs("ul", { className: "riderriderauth__ul-001", children: [_jsxs("li", { children: [_jsx("span", { className: "riderriderauth__text-012", children: "Partner Hotline:" }), " ", _jsx("a", { href: "tel:+919179944321", className: "riderriderauth__a-002", children: "+91 91799 44321" })] }), _jsxs("li", { children: [_jsx("span", { className: "riderriderauth__text-012", children: "Partner Desk:" }), " ", _jsx("a", { href: "mailto:support@mohallashop.in", className: "riderriderauth__a-002", children: "support@mohallashop.in" })] }), _jsx("li", { children: _jsx("button", { type: "button", onClick: () => setShowTermsModal(true), className: "riderriderauth__action-button-008", children: "Partner Agreement & Terms" }) }), _jsx("li", { children: _jsx("button", { type: "button", onClick: () => setShowTermsModal(true), className: "riderriderauth__action-button-008", children: "Privacy Policy & Code of Conduct" }) })] })] })] }), _jsxs("div", { className: "riderriderauth__layout-030", children: [_jsx("p", { children: "\u00A9 2026 MohallaShop Hyperlocal Commerce. All rights reserved." }), _jsxs("div", { className: "riderriderauth__layout-031", children: [_jsx("span", { children: "Morena, MP, India" }), _jsx("span", { children: "\u2022" }), _jsxs("span", { className: "riderriderauth__text-013", children: [_jsx("span", { className: "riderriderauth__status-badge-004" }), " Fleet Dispatch Active"] })] })] })] }), _jsx("div", { className: "riderriderauth__container-027", children: _jsxs("div", { className: "riderriderauth__layout-032", children: [_jsx("button", { type: "button", onClick: () => {
                                setShowStatusModal(true);
                                setStatusStep("phone");
                            }, className: "riderriderauth__primary-button-005", children: "Check Status" }), _jsxs("button", { type: "button", onClick: scrollToHeroForm, className: "riderriderauth__action-button-010", children: [_jsx("span", { children: "Apply to Deliver" }), _jsx(ArrowRight, { className: "riderriderauth__arrowright-001" })] })] }) }), showStatusModal && (_jsx("div", { className: "riderriderauth__overlay-001", children: _jsxs("div", { className: "riderriderauth__container-028 animate-in fade-in zoom-in-95", children: [_jsx("button", { type: "button", onClick: () => {
                                setShowStatusModal(false);
                                setStatusRider(null);
                            }, className: "riderriderauth__primary-button-006", children: _jsx(X, { className: "riderriderauth__x-001" }) }), _jsxs("div", { className: "riderriderauth__layout-033", children: [_jsx("div", { className: "riderriderauth__layout-034", children: _jsx(UserCheck, { className: "riderriderauth__usercheck-002" }) }), _jsxs("div", { children: [_jsx("h3", { className: "riderriderauth__heading-008", children: "Check Application Status" }), _jsx("p", { className: "riderriderauth__copy-017", children: "Verify your registered mobile number" })] })] }), statusError && (_jsxs("div", { className: "riderriderauth__layout-035", children: [_jsx(AlertCircle, { className: "riderriderauth__alertcircle-001" }), _jsx("span", { children: statusError })] })), statusDevOtp && statusStep === "otp" && (_jsxs("div", { className: "riderriderauth__layout-036", children: [_jsx("span", { children: "Test OTP:" }), _jsx("code", { className: "riderriderauth__code-002", children: statusDevOtp })] })), statusStep === "phone" && (_jsxs("form", { onSubmit: handleStatusSendOtp, className: "riderriderauth__form-001", children: [_jsxs("div", { children: [_jsx("label", { className: "riderriderauth__field-label-001", children: "Registered Mobile Number" }), _jsxs("div", { className: "riderriderauth__layout-013", children: [_jsxs("span", { className: "riderriderauth__text-006", children: [_jsx("span", { children: "\uD83C\uDDEE\uD83C\uDDF3" }), " +91"] }), _jsx("input", { type: "tel", maxLength: 10, value: statusPhone, onChange: (e) => setStatusPhone(e.target.value.replace(/[^0-9]/g, "")), placeholder: "98765 43210", className: "riderriderauth__form-field-005", autoFocus: true })] })] }), _jsx("button", { type: "submit", disabled: statusLoading || statusPhone.length !== 10, className: "riderriderauth__action-button-011", children: statusLoading ? (_jsx(RefreshCw, { className: "riderriderauth__refreshcw-001" })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Send Verification Code" }), _jsx(ArrowRight, { className: "riderriderauth__arrowright-001" })] })) })] })), statusStep === "otp" && (_jsxs("form", { onSubmit: handleStatusVerifyOtp, className: "riderriderauth__form-001", children: [_jsxs("div", { children: [_jsxs("label", { className: "riderriderauth__field-label-001", children: ["Enter OTP sent to +91 ", statusPhone] }), _jsx("input", { type: "text", maxLength: 6, value: statusOtp, onChange: (e) => setStatusOtp(e.target.value.replace(/[^0-9]/g, "")), placeholder: "\u00B7 \u00B7 \u00B7 \u00B7 \u00B7 \u00B7", className: "riderriderauth__form-field-006", autoFocus: true })] }), _jsxs("div", { className: "riderriderauth__layout-037", children: [statusCountdown > 0 ? (_jsxs("span", { children: ["Resend in ", statusCountdown, "s"] })) : (_jsx("button", { type: "button", onClick: () => handleStatusSendOtp(), className: "riderriderauth__action-button-012", children: "Resend Code" })), _jsx("button", { type: "button", onClick: () => setStatusStep("phone"), className: "riderriderauth__primary-button-007", children: "Change Number" })] }), _jsx("button", { type: "submit", disabled: statusLoading || statusOtp.length < 4, className: "riderriderauth__action-button-011", children: statusLoading ? (_jsx(RefreshCw, { className: "riderriderauth__refreshcw-001" })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Check Application Verdict" }), _jsx(CheckCircle2, { className: "riderriderauth__checkcircle2-002" })] })) })] })), statusStep === "result" && statusRider && (_jsx("div", { className: "riderriderauth__container-021", children: (() => {
                                const route = getRiderPortalRoute(statusRider);
                                if (route === "dashboard") {
                                    return (_jsxs("div", { className: "riderriderauth__container-029", children: [_jsxs("div", { className: "riderriderauth__layout-038", children: [_jsx(CheckCircle2, { className: "riderriderauth__checkcircle2-003" }), _jsx("span", { children: "Application Approved & Active" })] }), _jsxs("p", { className: "riderriderauth__copy-018", children: ["Welcome, ", statusRider.name, "! Your account is fully active and ready to accept deliveries in Morena."] }), _jsx("button", { type: "button", onClick: () => {
                                                    setShowStatusModal(false);
                                                    onAuthenticated(statusRider);
                                                }, className: "riderriderauth__success-button-001", children: "Go to Rider Dashboard" })] }));
                                }
                                if (route === "under_review") {
                                    return (_jsxs("div", { className: "riderriderauth__container-030", children: [_jsxs("div", { className: "riderriderauth__layout-039", children: [_jsx(Clock, { className: "riderriderauth__clock-003" }), _jsx("span", { children: "Application Under Review" })] }), _jsx("p", { className: "riderriderauth__copy-018", children: "Your KYC documents have been submitted and are being reviewed by the Morena operations desk. Verification takes 24\u201348 hours." }), _jsx("button", { type: "button", onClick: () => {
                                                    setShowStatusModal(false);
                                                    onAuthenticated(statusRider);
                                                }, className: "riderriderauth__action-button-013", children: "View Application Details" })] }));
                                }
                                if (route === "rejected") {
                                    return (_jsxs("div", { className: "riderriderauth__container-031", children: [_jsxs("div", { className: "riderriderauth__layout-040", children: [_jsx(AlertCircle, { className: "riderriderauth__alertcircle-002" }), _jsx("span", { children: "Action Required (Correction Needed)" })] }), _jsx("p", { className: "riderriderauth__copy-018", children: statusRider.kyc_rejection_reason || "One or more submitted documents were unclear or expired. Please re-upload them." }), _jsx("button", { type: "button", onClick: () => {
                                                    setShowStatusModal(false);
                                                    onAuthenticated(statusRider);
                                                }, className: "riderriderauth__danger-button-001", children: "Correct Documents Now" })] }));
                                }
                                if (route === "suspended") {
                                    return (_jsxs("div", { className: "riderriderauth__container-032", children: [_jsxs("div", { className: "riderriderauth__layout-040", children: [_jsx(AlertCircle, { className: "riderriderauth__alertcircle-002" }), _jsx("span", { children: "Partner Account Suspended" })] }), _jsx("p", { className: "riderriderauth__copy-019", children: "This partner account is currently suspended. Please contact Morena fleet operations at +91 91799 44321." })] }));
                                }
                                return (_jsxs("div", { className: "riderriderauth__container-033", children: [_jsxs("div", { className: "riderriderauth__layout-039", children: [_jsx(FileText, { className: "riderriderauth__filetext-001" }), _jsx("span", { children: "Registration Incomplete" })] }), _jsxs("p", { className: "riderriderauth__copy-018", children: ["You have started your registration. Continue from Step ", statusRider.onboarding_step || 1, " to finish verification."] }), _jsx("button", { type: "button", onClick: () => {
                                                setShowStatusModal(false);
                                                onAuthenticated(statusRider);
                                            }, className: "riderriderauth__action-button-014", children: "Resume Registration" })] }));
                            })() }))] }) })), showTermsModal && (_jsx("div", { className: "riderriderauth__overlay-001", children: _jsxs("div", { className: "riderriderauth__layout-041", children: [_jsx("button", { type: "button", onClick: () => setShowTermsModal(false), className: "riderriderauth__primary-button-006", children: _jsx(X, { className: "riderriderauth__x-001" }) }), _jsxs("div", { className: "riderriderauth__layout-042", children: [_jsx("div", { className: "riderriderauth__layout-043", children: _jsx(ShieldCheck, { className: "riderriderauth__shieldcheck-002" }) }), _jsxs("div", { children: [_jsx("h3", { className: "riderriderauth__heading-008", children: "MohallaShop Delivery Partner Agreement" }), _jsx("p", { className: "riderriderauth__copy-017", children: "Guidelines & Partner Code of Conduct" })] })] }), _jsxs("div", { className: "riderriderauth__container-034", children: [_jsxs("div", { children: [_jsx("h4", { className: "riderriderauth__heading-009", children: "1. Independent Contractor Relationship" }), _jsx("p", { children: "As a MohallaShop Delivery Partner, you are an independent contractor choosing your own working hours. You have complete flexibility over when you log online and offline." })] }), _jsxs("div", { children: [_jsx("h4", { className: "riderriderauth__heading-009", children: "2. Transparent Payouts & Settlement" }), _jsx("p", { children: "Payouts are calculated per completed delivery (\u20B925 base + distance surge). Settlements are deposited daily via UPI directly to your linked account." })] }), _jsxs("div", { children: [_jsx("h4", { className: "riderriderauth__heading-009", children: "3. Road Safety & Traffic Adherence" }), _jsx("p", { children: "Partners operating motorized two-wheelers must wear a certified safety helmet, carry a valid driving license, and strictly respect local traffic laws in Morena." })] }), _jsxs("div", { children: [_jsx("h4", { className: "riderriderauth__heading-009", children: "4. Hygiene & Order Handling" }), _jsx("p", { children: "All grocery and food packets must be carried in an insulated or clean delivery carrier bag. Orders must not be tampered with or delayed intentionally." })] }), _jsxs("div", { children: [_jsx("h4", { className: "riderriderauth__heading-009", children: "5. Respectful Community Conduct" }), _jsx("p", { children: "MohallaShop is built on neighborhood trust. Partners agree to polite and courteous conduct with shopkeeper partners and local customers." })] })] }), _jsx("div", { className: "riderriderauth__layout-044", children: _jsx("button", { type: "button", onClick: () => setShowTermsModal(false), className: "riderriderauth__action-button-015", children: "I Understand & Agree" }) })] }) }))] }));
};
export default RiderAuth;
