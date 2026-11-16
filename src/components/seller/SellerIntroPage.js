import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
import { IconArrowRight } from "./SellerIcons";
import { AnimatedCounter } from "./AnimatedCounter";
import { sendSellerLoginOtp, verifySellerOtp, setStoredSeller, loginSellerWithPassword } from "@/lib/sellerApi";
const CATEGORY_DETAILS = {
    "Kirana & Grocery": {
        subtitle: "Local provision stores, ration shops & mini supermarkets",
        shops: ["Kirana Stores", "Supermarkets", "Grain & Spice Markets", "Provisions Stores"],
        popular: ["Atta & Rice (1kg-10kg)", "Edible Oils & Ghee", "Dal & Pulses", "Spices & Salt", "Sugar & Tea"],
        benefits: "0% commission on first 100 orders · Instant order sound alerts · Free packaging kit",
    },
    "Daily Essentials": {
        subtitle: "Snacks, beverages, household supplies & daily toiletries",
        shops: ["Convenience Stores", "Beverage Outlets", "Snack Corners", "Household Supply"],
        popular: ["Biscuits & Namkeen", "Soft Drinks & Juices", "Detergents & Cleaners", "Personal Hygiene", "Batteries & Bulbs"],
        benefits: "High daily repeat demand from neighboring apartments and families",
    },
    "Dairy & Bakery": {
        subtitle: "Fresh milk depots, curd & paneer units, bakeries & sweets",
        shops: ["Milk Booths", "Paneer & Dairy Depots", "Modern Bakeries", "Sweet & Farsan Shops"],
        popular: ["Amul & Fresh Milk", "Fresh Paneer & Curd", "Breads & Pav", "Rusk & Cookies", "Fresh Sweets"],
        benefits: "Dedicated morning (6 AM - 10 AM) and evening rush delivery support",
    },
    "Pharmacy & Care": {
        subtitle: "Licensed chemists, wellness outlets & baby care essentials",
        shops: ["Medical Stores", "Wellness Centers", "Baby Care Outlets", "Ayurvedic Stores"],
        popular: ["First Aid & Antiseptics", "OTC Healthcare & Relief", "Baby Diapers & Wipes", "Health Supplements"],
        benefits: "Priority urgent delivery support for patient home healthcare needs",
    },
};
export const SellerIntroPage = ({ onStartRegistration, onLogin, onCheckStatus, currentSeller, onGoToDashboard, onAuthSuccess, }) => {
    const [identifier, setIdentifier] = useState("");
    const [step, setStep] = useState("identifier");
    const [usePasswordMode, setUsePasswordMode] = useState(false);
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoggingInWithPassword, setIsLoggingInWithPassword] = useState(false);
    const [otp, setOtp] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [error, setError] = useState(null);
    const [maskedTarget, setMaskedTarget] = useState("");
    const [activeCategoryPill, setActiveCategoryPill] = useState("Kirana & Grocery");
    const [showInfo, setShowInfo] = useState(false);
    const otpInputRef = useRef(null);
    const handlePasswordLogin = async (e) => {
        e.preventDefault();
        setError(null);
        const cleanId = identifier.trim();
        const cleanPass = password.trim();
        if (!cleanId) {
            setError("Please enter your registered mobile number or email address.");
            return;
        }
        if (!cleanPass) {
            setError("Please enter your account password.");
            return;
        }
        setIsLoggingInWithPassword(true);
        try {
            const res = await loginSellerWithPassword(cleanId, cleanPass);
            if (res.success && res.seller) {
                setStoredSeller(res.seller);
                if (onAuthSuccess) {
                    onAuthSuccess(res.seller);
                }
                else if (onGoToDashboard) {
                    onGoToDashboard();
                }
            }
            else {
                setError("Invalid login credentials. Please check and try again.");
            }
        }
        catch (err) {
            setError(err.message || "Login failed. Please verify your mobile/email and password.");
        }
        finally {
            setIsLoggingInWithPassword(false);
        }
    };
    useEffect(() => {
        if (countdown <= 0)
            return;
        const timer = setInterval(() => {
            setCountdown((c) => (c > 0 ? c - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [countdown]);
    useEffect(() => {
        if (step === "otp" && otpInputRef.current) {
            otpInputRef.current.focus();
        }
    }, [step]);
    const handleSendOtp = async (e) => {
        if (e)
            e.preventDefault();
        setError(null);
        const clean = identifier.trim();
        if (!clean) {
            setError("Please enter your registered mobile number or email address.");
            return;
        }
        const isEmail = clean.includes("@");
        if (isEmail) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(clean)) {
                setError("Please enter a valid email address (e.g. store@gmail.com).");
                return;
            }
        }
        else {
            const digits = clean.replace(/\D/g, "").slice(-10);
            if (digits.length !== 10) {
                setError("Please enter a valid 10-digit Indian mobile number.");
                return;
            }
        }
        // Masked destination
        if (isEmail) {
            const parts = clean.split("@");
            const name = parts[0];
            const domain = parts[1] || "";
            setMaskedTarget(`${name.slice(0, 2)}*****@${domain}`);
        }
        else {
            const digits = clean.replace(/\D/g, "").slice(-10);
            setMaskedTarget(`+91 ${digits.slice(0, 4)}***${digits.slice(-3)}`);
        }
        setIsLoading(true);
        try {
            const res = await sendSellerLoginOtp(clean);
            if (res.success) {
                setStep("otp");
                setCountdown(60);
                setOtp("");
            }
            else {
                setError(res.message || "Failed to send verification code. Please try again.");
            }
        }
        catch (err) {
            setError(err.message || "Could not request OTP. Please try again.");
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleVerifyOtp = async (e) => {
        if (e)
            e.preventDefault();
        setError(null);
        const cleanOtp = otp.trim();
        if (cleanOtp.length < 6) {
            setError("Please enter the complete 6-digit OTP code.");
            return;
        }
        setIsVerifying(true);
        try {
            const res = await verifySellerOtp(identifier.trim(), cleanOtp, "login");
            if (res.success) {
                if (!res.isNew && res.seller && res.seller.status === "approved") {
                    // Case 1: Existing approved seller -> Dashboard
                    setStoredSeller(res.seller);
                    if (onAuthSuccess) {
                        onAuthSuccess(res.seller);
                    }
                    else if (onGoToDashboard) {
                        onGoToDashboard();
                    }
                }
                else if (!res.isNew && res.seller && (res.seller.status === "under_review" || res.seller.status === "submitted" || res.seller.status === "rejected")) {
                    // Case 2 & 3: Pending/Under review/Rejected -> Application Status
                    setStoredSeller(res.seller);
                    if (onAuthSuccess) {
                        onAuthSuccess(res.seller);
                    }
                    else {
                        onCheckStatus();
                    }
                }
                else {
                    // Case 4: New seller or incomplete draft -> Registration Wizard
                    if (res.seller) {
                        setStoredSeller(res.seller);
                    }
                    if (onAuthSuccess && res.seller) {
                        onAuthSuccess(res.seller);
                    }
                    else {
                        onStartRegistration(res.verifiedIdentifier || identifier.trim());
                    }
                }
            }
            else {
                setError("Invalid OTP code. Please check and try again.");
            }
        }
        catch (err) {
            setError(err.message || "Invalid or expired OTP. Please try again.");
        }
        finally {
            setIsVerifying(false);
        }
    };
    const handleEditIdentifier = () => {
        setStep("identifier");
        setError(null);
        setOtp("");
    };
    const activeCategory = CATEGORY_DETAILS[activeCategoryPill] || CATEGORY_DETAILS["Kirana & Grocery"];
    // Keyboard khulne ke baad input ko visible area ke center me le aao (mobile)
    const keepInputInView = (e) => {
        const el = e.currentTarget;
        window.setTimeout(() => el.scrollIntoView({ block: "center", behavior: "smooth" }), 300);
    };
    return (_jsxs("div", { className: "sellersellerintropage__layout-001", children: [_jsx("header", { className: "sellersellerintropage__header-001", children: _jsxs("div", { className: "sellersellerintropage__layout-002", children: [_jsxs("div", { className: "sellersellerintropage__layout-003", children: [_jsx("img", { src: "/mohallashop.jpg", alt: "MohallaShop", className: "sellersellerintropage__image-001" }), _jsx("div", { className: "sellersellerintropage__layout-004", children: _jsx("span", { className: "sellersellerintropage__text-001", children: "MohallaShop" }) })] }), _jsx("div", { className: "sellersellerintropage__layout-005", children: currentSeller ? (_jsxs("div", { onClick: onGoToDashboard, className: "sellersellerintropage__layout-006", title: "Open Seller Dashboard", children: [_jsx("div", { className: "sellersellerintropage__layout-007", children: currentSeller.logo_url ? (_jsx("img", { src: currentSeller.logo_url, alt: "", className: "sellersellerintropage__image-002" })) : (currentSeller.store_name?.[0]?.toUpperCase() || "B") }), _jsxs("div", { className: "sellersellerintropage__container-001", children: [_jsx("div", { className: "sellersellerintropage__container-002", children: currentSeller.display_name || currentSeller.store_name || "Bhanu Kirana & Daily Needs" }), _jsxs("div", { className: "sellersellerintropage__container-003", children: ["Store ID: MS00", currentSeller.shop_id || currentSeller.id || "124", " \u2192"] })] })] })) : (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", onClick: onCheckStatus, className: "sellersellerintropage__primary-button-001", children: "Check Application Status" }), _jsx("button", { type: "button", onClick: onLogin, className: "sellersellerintropage__action-button-001", children: "Sign In" })] })) })] }) }), _jsxs("main", { className: "sellersellerintropage__main-001", children: [_jsxs("section", { className: "sellersellerintropage__section-001", children: [_jsx("div", { className: "sellersellerintropage__positioned-layer-001" }), _jsxs("div", { className: "sellersellerintropage__grid-001", children: [_jsxs("div", { className: "sellersellerintropage__container-004", children: [_jsx("span", { className: "sellersellerintropage__text-002", children: "Partner with MohallaShop" }), _jsxs("div", { className: "sellersellerintropage__layout-008", children: [_jsx("span", { children: "\uD83D\uDCCD" }), _jsx("span", { children: "Hyperlocal Merchant Network \u00B7 Morena & Surrounding Areas" })] }), _jsxs("h1", { className: "sellersellerintropage__heading-001", children: ["Reach customers far ", _jsx("br", { className: "sellersellerintropage__br-001" }), "away from you"] }), _jsx("p", { className: "sellersellerintropage__copy-001", children: "Connect your local store to MohallaShop and deliver groceries, medicines, and daily essentials to nearby families in minutes with 0% platform commission on eligible orders." }), _jsxs("div", { className: "sellersellerintropage__container-005", children: [_jsx("div", { className: "sellersellerintropage__layout-009", children: [
                                                            "Kirana & Grocery",
                                                            "Daily Essentials",
                                                            "Dairy & Bakery",
                                                            "Pharmacy & Care",
                                                        ].map((cat) => (_jsx("button", { type: "button", onClick: () => setActiveCategoryPill(cat), className: `sellersellerintropage__action-button-002 ${activeCategoryPill === cat
                                                                ? "sellersellerintropage__action-button-003"
                                                                : "sellersellerintropage__primary-button-002"}`, children: cat }, cat))) }), _jsxs("div", { className: "sellersellerintropage__container-006", children: [_jsxs("div", { className: "sellersellerintropage__layout-010", children: [_jsxs("span", { className: "sellersellerintropage__text-003", children: [_jsx("span", { children: "\uD83C\uDFEA" }), _jsxs("span", { children: ["Eligible Shop Types for ", activeCategoryPill, ":"] })] }), _jsx("span", { className: "sellersellerintropage__status-badge-001", children: "Instant Approval" })] }), _jsx("div", { className: "sellersellerintropage__layout-011", children: activeCategory.shops.map((s, i) => (_jsxs("span", { className: "sellersellerintropage__text-004", children: ["\u2713 ", s] }, i))) }), _jsxs("div", { className: "sellersellerintropage__container-007", children: [_jsx("strong", { className: "sellersellerintropage__strong-001", children: "Top Demand: " }), activeCategory.popular.join(" · ")] }), _jsxs("div", { className: "sellersellerintropage__layout-012", children: [_jsx("span", { children: "\u2728" }), _jsx("span", { children: activeCategory.benefits })] })] })] })] }), _jsx("div", { className: "sellersellerintropage__layout-013", children: _jsx("div", { className: "sellersellerintropage__card-001", children: step === "identifier" ? (usePasswordMode ? (
                                            /* ── PASSWORD LOGIN MODE ── */
                                            _jsxs(_Fragment, { children: [_jsxs("div", { className: "sellersellerintropage__layout-014", children: [_jsxs("div", { children: [_jsx("h3", { className: "sellersellerintropage__heading-002", children: "Sign In with Password" }), _jsx("p", { className: "sellersellerintropage__copy-002", children: "Enter your registered mobile or email and password" })] }), _jsx("button", { type: "button", onClick: () => {
                                                                    setUsePasswordMode(false);
                                                                    setError(null);
                                                                }, className: "sellersellerintropage__action-button-004", children: "Use OTP" })] }), error && (_jsx("div", { className: "sellersellerintropage__container-008", children: error })), _jsxs("form", { onSubmit: handlePasswordLogin, className: "sellersellerintropage__form-001", children: [_jsxs("div", { children: [_jsx("label", { className: "sellersellerintropage__field-label-001", children: "Mobile Number or Email" }), _jsx("input", { type: "text", value: identifier, onChange: (e) => {
                                                                            setIdentifier(e.target.value);
                                                                            if (error)
                                                                                setError(null);
                                                                        }, placeholder: "Enter Mobile number or Email", onFocus: keepInputInView, className: "sellersellerintropage__form-field-001" })] }), _jsxs("div", { children: [_jsxs("div", { className: "sellersellerintropage__layout-015", children: [_jsx("label", { className: "sellersellerintropage__field-label-002", children: "Password" }), _jsx("button", { type: "button", onClick: () => setShowPassword((p) => !p), className: "sellersellerintropage__action-button-005", children: showPassword ? "Hide" : "Show" })] }), _jsx("div", { className: "sellersellerintropage__container-009", children: _jsx("input", { type: showPassword ? "text" : "password", value: password, onChange: (e) => {
                                                                                setPassword(e.target.value);
                                                                                if (error)
                                                                                    setError(null);
                                                                            }, placeholder: "Enter your seller account password", className: "sellersellerintropage__form-field-001" }) })] }), _jsx("div", { className: "sellersellerintropage__layout-016", children: _jsx("button", { type: "button", onClick: () => {
                                                                        setUsePasswordMode(false);
                                                                        setError(null);
                                                                    }, className: "sellersellerintropage__action-button-006", children: "\u2190 Login with OTP instead" }) }), _jsx("button", { type: "submit", disabled: isLoggingInWithPassword, className: "sellersellerintropage__action-button-007", children: isLoggingInWithPassword ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "sellersellerintropage__status-badge-002" }), _jsx("span", { children: "Signing In..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Sign In" }), _jsx(IconArrowRight, { className: "sellersellerintropage__iconarrowright-001", size: 16 })] })) }), _jsxs("div", { className: "sellersellerintropage__grid-002", children: [_jsx("div", { className: "sellersellerintropage__container-010", children: "\u26A1 2-min setup" }), _jsx("div", { className: "sellersellerintropage__container-010", children: "\uD83D\uDCB0 0% commission" }), _jsx("div", { className: "sellersellerintropage__container-010", children: "\uD83D\uDEF5 Fleet ready" })] })] })] })) : (
                                            /* ── OTP LOGIN / GET STARTED MODE ── */
                                            _jsxs(_Fragment, { children: [_jsxs("div", { className: "sellersellerintropage__layout-014", children: [_jsxs("div", { children: [_jsx("h3", { className: "sellersellerintropage__heading-002", children: "Get Started" }), _jsx("p", { className: "sellersellerintropage__copy-002", children: "Enter your mobile number or email ID to continue" })] }), _jsx("button", { type: "button", onClick: () => setShowInfo((v) => !v), className: "sellersellerintropage__action-button-008", title: "How seller sign in works", "aria-label": "Sign in help", children: "i" })] }), showInfo && (_jsxs("div", { className: "sellersellerintropage__container-011", children: ["New seller? Enter your mobile number or email \u2014 your account will be created instantly. Existing seller? Sign in via OTP or ", _jsx("strong", { className: "sellersellerintropage__strong-002", children: "Use Password" }), "."] })), error && (_jsx("div", { className: "sellersellerintropage__container-008", children: error })), _jsxs("form", { onSubmit: handleSendOtp, className: "sellersellerintropage__form-001", children: [_jsxs("div", { children: [_jsx("input", { type: "text", value: identifier, onChange: (e) => {
                                                                            setIdentifier(e.target.value);
                                                                            if (error)
                                                                                setError(null);
                                                                        }, placeholder: "Enter Mobile number or Email", onFocus: keepInputInView, className: "sellersellerintropage__form-field-002" }), _jsxs("div", { className: "sellersellerintropage__layout-017", children: [_jsx("span", { className: "sellersellerintropage__text-005", children: "Already have an account?" }), _jsx("button", { type: "button", onClick: () => {
                                                                                    setUsePasswordMode(true);
                                                                                    setError(null);
                                                                                }, className: "sellersellerintropage__action-button-009", children: "Use Password \u2192" })] })] }), _jsx("button", { type: "submit", disabled: isLoading, className: "sellersellerintropage__action-button-007", children: isLoading ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "sellersellerintropage__status-badge-002" }), _jsx("span", { children: "Sending OTP..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Continue" }), _jsx(IconArrowRight, { className: "sellersellerintropage__iconarrowright-001", size: 16 })] })) }), _jsxs("p", { className: "sellersellerintropage__copy-003", children: ["By continuing, I agree to MohallaShop's", " ", _jsx("span", { className: "sellersellerintropage__text-006", children: "terms & conditions" })] }), _jsxs("div", { className: "sellersellerintropage__grid-002", children: [_jsx("div", { className: "sellersellerintropage__container-010", children: "\u26A1 2-min setup" }), _jsx("div", { className: "sellersellerintropage__container-010", children: "\uD83D\uDCB0 0% commission" }), _jsx("div", { className: "sellersellerintropage__container-010", children: "\uD83D\uDEF5 Fleet ready" })] })] })] }))) : (
                                            /* ── INLINE OTP VERIFICATION STATE (Step 2 & 3) ── */
                                            _jsxs("div", { className: "sellersellerintropage__container-012 animate-in fade-in", children: [_jsxs("div", { className: "sellersellerintropage__layout-018", children: [_jsxs("div", { children: [_jsx("h3", { className: "sellersellerintropage__heading-002", children: "Verify OTP" }), _jsxs("p", { className: "sellersellerintropage__copy-002", children: ["Enter 6-digit code sent to", " ", _jsx("span", { className: "sellersellerintropage__text-007", children: maskedTarget })] })] }), _jsxs("button", { type: "button", onClick: handleEditIdentifier, className: "sellersellerintropage__action-button-010", children: [_jsx("span", { children: "Change" }), _jsx("span", { children: "\u270E" })] })] }), error && (_jsx("div", { className: "sellersellerintropage__container-013", children: error })), _jsxs("form", { onSubmit: handleVerifyOtp, className: "sellersellerintropage__form-002", children: [_jsx("div", { children: _jsx("input", { ref: otpInputRef, type: "text", maxLength: 6, value: otp, onChange: (e) => {
                                                                        const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                                                                        setOtp(val);
                                                                        if (error)
                                                                            setError(null);
                                                                    }, placeholder: "\u2022 \u2022 \u2022 \u2022 \u2022 \u2022", className: "sellersellerintropage__form-field-003" }) }), _jsx("button", { type: "submit", disabled: isVerifying || otp.length < 6, className: "sellersellerintropage__action-button-011", children: isVerifying ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "sellersellerintropage__status-badge-002" }), _jsx("span", { children: "Verifying Account..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Verify OTP & Continue" }), _jsx(IconArrowRight, { className: "sellersellerintropage__iconarrowright-001", size: 16 })] })) }), _jsxs("div", { className: "sellersellerintropage__layout-019", children: [_jsx("button", { type: "button", onClick: handleEditIdentifier, className: "sellersellerintropage__action-button-012", children: "\u2190 Back" }), _jsx("div", { children: countdown > 0 ? (_jsxs("span", { className: "sellersellerintropage__text-008", children: ["Resend OTP in ", _jsxs("strong", { className: "sellersellerintropage__strong-003", children: [countdown, "s"] })] })) : (_jsx("button", { type: "button", onClick: () => handleSendOtp(), disabled: isLoading, className: "sellersellerintropage__action-button-005", children: "Resend OTP" })) })] })] })] })) }) })] })] }), _jsx("section", { className: "sellersellerintropage__section-002", children: _jsxs("div", { className: "sellersellerintropage__container-014", children: [_jsxs("div", { className: "sellersellerintropage__layout-020", children: [_jsxs("div", { className: "sellersellerintropage__layout-021", children: [_jsx("span", { className: "sellersellerintropage__status-badge-003" }), _jsx("h3", { className: "sellersellerintropage__heading-003", children: "Live Hyperlocal Network Across Morena & Surrounding Areas" })] }), _jsx("span", { className: "sellersellerintropage__text-009", children: "Realtime ecosystem stats \u00B7 Updated every 5 minutes" })] }), _jsxs("div", { className: "sellersellerintropage__grid-003", children: [_jsxs("div", { className: "sellersellerintropage__container-015", children: [_jsxs("div", { className: "sellersellerintropage__layout-022", children: [_jsx("span", { className: "sellersellerintropage__text-010", children: "Registered Customers" }), _jsx("div", { className: "sellersellerintropage__layout-023", children: "\uD83D\uDC65" })] }), _jsx("div", { className: "sellersellerintropage__container-016", children: _jsx(AnimatedCounter, { value: 18420, suffix: "+", duration: 1500 }) }), _jsx("p", { className: "sellersellerintropage__copy-004", children: "Active buyers ordering daily essentials" })] }), _jsxs("div", { className: "sellersellerintropage__container-017", children: [_jsxs("div", { className: "sellersellerintropage__layout-022", children: [_jsx("span", { className: "sellersellerintropage__text-011", children: "Registered Sellers" }), _jsx("div", { className: "sellersellerintropage__layout-024", children: "\uD83C\uDFEA" })] }), _jsx("div", { className: "sellersellerintropage__container-016", children: _jsx(AnimatedCounter, { value: 1280, suffix: "+", duration: 1500 }) }), _jsx("p", { className: "sellersellerintropage__copy-004", children: "Kirana, dairy, bakery & pharmacy stores" })] }), _jsxs("div", { className: "sellersellerintropage__container-018", children: [_jsxs("div", { className: "sellersellerintropage__layout-022", children: [_jsx("span", { className: "sellersellerintropage__text-012", children: "Delivery Riders" }), _jsx("div", { className: "sellersellerintropage__layout-025", children: "\uD83D\uDEF5" })] }), _jsx("div", { className: "sellersellerintropage__container-016", children: _jsx(AnimatedCounter, { value: 450, suffix: "+", duration: 1500 }) }), _jsx("p", { className: "sellersellerintropage__copy-004", children: "On-ground fleet for 15-30 min delivery" })] }), _jsxs("div", { className: "sellersellerintropage__container-019", children: [_jsxs("div", { className: "sellersellerintropage__layout-022", children: [_jsx("span", { className: "sellersellerintropage__text-013", children: "Orders Delivered" }), _jsx("div", { className: "sellersellerintropage__layout-026", children: "\uD83D\uDCE6" })] }), _jsx("div", { className: "sellersellerintropage__container-016", children: _jsx(AnimatedCounter, { value: 52600, suffix: "+", duration: 1500 }) }), _jsx("p", { className: "sellersellerintropage__copy-004", children: "Fulfilled directly by neighborhood shops" })] })] })] }) }), _jsx("section", { className: "sellersellerintropage__section-003", children: _jsxs("div", { className: "sellersellerintropage__grid-004", children: [_jsx("div", { className: "sellersellerintropage__card-002", children: _jsxs("div", { children: [_jsxs("div", { className: "sellersellerintropage__layout-027", children: [_jsx("span", { className: "sellersellerintropage__text-014", children: "Fast Onboarding" }), _jsx("span", { className: "sellersellerintropage__text-015", children: "\u00B7 Ready in 24 hrs" })] }), _jsx("h2", { className: "sellersellerintropage__heading-004", children: "Get your store delivery-ready in 3 simple steps" }), _jsxs("div", { className: "sellersellerintropage__container-020", children: [_jsxs("div", { className: "sellersellerintropage__layout-028", children: [_jsx("div", { className: "sellersellerintropage__layout-029", children: "1" }), _jsxs("div", { children: [_jsx("h4", { className: "sellersellerintropage__heading-005", children: "Verify mobile number or email ID" }), _jsx("p", { className: "sellersellerintropage__copy-005", children: "Instant 6-digit OTP verification to secure and register your shop profile." })] })] }), _jsxs("div", { className: "sellersellerintropage__layout-028", children: [_jsx("div", { className: "sellersellerintropage__layout-029", children: "2" }), _jsxs("div", { children: [_jsx("h4", { className: "sellersellerintropage__heading-005", children: "Enter shop name, category & address" }), _jsx("p", { className: "sellersellerintropage__copy-005", children: "Tell us your physical shop location and categories of products you sell." })] })] }), _jsxs("div", { className: "sellersellerintropage__layout-028", children: [_jsx("div", { className: "sellersellerintropage__layout-029", children: "3" }), _jsxs("div", { children: [_jsx("h4", { className: "sellersellerintropage__heading-005", children: "Add PAN & bank payout details" }), _jsx("p", { className: "sellersellerintropage__copy-005", children: "Direct automated weekly bank settlements for all customer orders every 7 days." })] })] })] })] }) }), _jsx("div", { className: "sellersellerintropage__card-003", children: _jsxs("div", { children: [_jsx("div", { className: "sellersellerintropage__layout-027", children: _jsx("span", { className: "sellersellerintropage__text-016", children: "Document Checklist" }) }), _jsx("h2", { className: "sellersellerintropage__heading-006", children: "Keep these documents handy" }), _jsx("p", { className: "sellersellerintropage__copy-006", children: "Fast merchant verification with standard identification:" }), _jsx("div", { className: "sellersellerintropage__container-021", children: [
                                                    {
                                                        title: "PAN Card",
                                                        desc: "Personal or business PAN for tax & payouts.",
                                                        badge: "Mandatory",
                                                        badgeColor: "bg-purple-100 text-[#5B21F5]",
                                                    },
                                                    {
                                                        title: "Bank Account Details",
                                                        desc: "Passbook copy or cancelled cheque for earnings.",
                                                        badge: "Mandatory",
                                                        badgeColor: "bg-purple-100 text-[#5B21F5]",
                                                    },
                                                    {
                                                        title: "FSSAI Registration",
                                                        desc: "Required for food, grocery and packaged snacks.",
                                                        badge: "Food & Kirana",
                                                        badgeColor: "bg-amber-100 text-amber-700",
                                                    },
                                                    {
                                                        title: "Shop Front Photo",
                                                        desc: "Photo showing signboard and store entrance.",
                                                        badge: "Recommended",
                                                        badgeColor: "bg-emerald-100 text-emerald-700",
                                                    },
                                                ].map((doc, idx) => (_jsxs("div", { className: "sellersellerintropage__layout-030", children: [_jsxs("div", { className: "sellersellerintropage__layout-031", children: [_jsx("span", { className: "sellersellerintropage__text-017", children: "\uD83D\uDCC4" }), _jsxs("div", { className: "sellersellerintropage__container-022", children: [_jsx("h4", { className: "sellersellerintropage__heading-007", children: doc.title }), _jsx("p", { className: "sellersellerintropage__copy-007", children: doc.desc })] })] }), _jsx("span", { className: `sellersellerintropage__status-badge-004 ${doc.badgeColor}`, children: doc.badge })] }, idx))) })] }) })] }) }), _jsx("section", { className: "sellersellerintropage__section-004", children: _jsxs("div", { className: "sellersellerintropage__container-023", children: [_jsxs("div", { className: "sellersellerintropage__container-024", children: [_jsx("span", { className: "sellersellerintropage__text-018", children: "Why Choose MohallaShop" }), _jsx("h2", { className: "sellersellerintropage__heading-008", children: "Everything you need to grow your offline store online" }), _jsx("p", { className: "sellersellerintropage__copy-008", children: "Empowering neighborhood merchants with digital cataloging, local order dispatch, and transparent weekly payouts." })] }), _jsx("div", { className: "sellersellerintropage__grid-005", children: [
                                        {
                                            icon: "🚀",
                                            title: "10-Minute Setup",
                                            desc: "Start receiving neighborhood customer orders within minutes of registration approval.",
                                        },
                                        {
                                            icon: "💰",
                                            title: "0% Initial Commission",
                                            desc: "Keep 100% of your earnings on qualifying introductory orders with zero hidden fees.",
                                        },
                                        {
                                            icon: "🛵",
                                            title: "Hyperlocal Delivery Fleet",
                                            desc: "MohallaShop riders pick up and deliver from your shop in under 15-30 minutes.",
                                        },
                                        {
                                            icon: "🏦",
                                            title: "Guaranteed Weekly Settlements",
                                            desc: "Direct bank transfers every 7 days with clear order-wise earnings breakdowns.",
                                        },
                                    ].map((feat, i) => (_jsxs("div", { className: "sellersellerintropage__container-025", children: [_jsx("div", { className: "sellersellerintropage__layout-032", children: feat.icon }), _jsx("h3", { className: "sellersellerintropage__heading-009", children: feat.title }), _jsx("p", { className: "sellersellerintropage__copy-009", children: feat.desc })] }, i))) }), _jsxs("div", { className: "sellersellerintropage__grid-006", children: [_jsxs("div", { children: [_jsx("div", { className: "sellersellerintropage__container-026", children: _jsx(AnimatedCounter, { value: 500, suffix: "+", duration: 1500 }) }), _jsx("div", { className: "sellersellerintropage__container-027", children: "Active Store Partners" })] }), _jsxs("div", { children: [_jsx("div", { className: "sellersellerintropage__container-026", children: _jsx(AnimatedCounter, { value: 25000, suffix: "+", duration: 1500 }) }), _jsx("div", { className: "sellersellerintropage__container-027", children: "Monthly Orders" })] }), _jsxs("div", { children: [_jsx("div", { className: "sellersellerintropage__container-026", children: _jsx(AnimatedCounter, { value: 99, suffix: ".4%", duration: 1500 }) }), _jsx("div", { className: "sellersellerintropage__container-027", children: "On-Time Dispatches" })] }), _jsxs("div", { children: [_jsx("div", { className: "sellersellerintropage__container-026", children: "4.8 \u2605" }), _jsx("div", { className: "sellersellerintropage__container-027", children: "Merchant Rating" })] })] })] }) })] }), _jsx("footer", { className: "sellersellerintropage__footer-001", children: _jsxs("div", { className: "sellersellerintropage__container-023", children: [_jsxs("div", { className: "sellersellerintropage__grid-007", children: [_jsxs("div", { className: "sellersellerintropage__container-028", children: [_jsxs("div", { className: "sellersellerintropage__layout-005", children: [_jsx("div", { className: "sellersellerintropage__layout-033", children: "M" }), _jsxs("div", { children: [_jsx("span", { className: "sellersellerintropage__text-019", children: "MohallaShop" }), _jsx("span", { className: "sellersellerintropage__text-020", children: "Merchant Network" })] })] }), _jsx("p", { className: "sellersellerintropage__copy-010", children: "Empowering Morena's neighborhood kiranas, pharmacies, dairies and retail stores to serve local customers with 15\u201330 minute quick deliveries." }), _jsx("div", { className: "sellersellerintropage__container-029", children: "\uD83D\uDCCD Operating Hub: Civil Lines & Station Road, Morena (M.P.) \u2014 476001" })] }), _jsxs("div", { children: [_jsx("h4", { className: "sellersellerintropage__heading-010", children: "Merchant Hub" }), _jsxs("ul", { className: "sellersellerintropage__ul-001", children: [_jsx("li", { children: _jsx("span", { onClick: onLogin, className: "sellersellerintropage__text-021", children: "Seller Login" }) }), _jsx("li", { children: _jsx("span", { onClick: () => onStartRegistration(), className: "sellersellerintropage__text-021", children: "Register New Store" }) }), _jsx("li", { children: _jsx("span", { onClick: onCheckStatus, className: "sellersellerintropage__text-021", children: "Application Status" }) }), currentSeller && (_jsx("li", { children: _jsx("span", { onClick: onGoToDashboard, className: "sellersellerintropage__text-022", children: "Open Dashboard \u2192" }) }))] })] }), _jsxs("div", { children: [_jsx("h4", { className: "sellersellerintropage__heading-010", children: "Eligible Shops" }), _jsxs("ul", { className: "sellersellerintropage__ul-001", children: [_jsx("li", { children: _jsx("span", { className: "sellersellerintropage__text-021", children: "Kirana & Grocery" }) }), _jsx("li", { children: _jsx("span", { className: "sellersellerintropage__text-021", children: "Dairy, Milk & Bakery" }) }), _jsx("li", { children: _jsx("span", { className: "sellersellerintropage__text-021", children: "Medical & Chemist" }) }), _jsx("li", { children: _jsx("span", { className: "sellersellerintropage__text-021", children: "Snacks & Daily Needs" }) })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "sellersellerintropage__heading-010", children: "Support & Safety" }), _jsxs("ul", { className: "sellersellerintropage__ul-001", children: [_jsx("li", { children: _jsx("span", { className: "sellersellerintropage__text-021", children: "Seller Helpline: +91 98260 12345" }) }), _jsx("li", { children: _jsx("span", { className: "sellersellerintropage__text-021", children: "Email: support@mohallashop.in" }) }), _jsx("li", { children: _jsx("span", { className: "sellersellerintropage__text-021", children: "Weekly Payout Guidelines" }) }), _jsx("li", { children: _jsx("span", { className: "sellersellerintropage__text-021", children: "Terms & Merchant Policies" }) })] })] })] }), _jsxs("div", { className: "sellersellerintropage__layout-034", children: [_jsxs("div", { children: ["\u00A9 ", new Date().getFullYear(), " MohallaShop Technologies Pvt. Ltd. All rights reserved."] }), _jsxs("div", { className: "sellersellerintropage__layout-035", children: [_jsx("span", { className: "sellersellerintropage__text-023", children: "Privacy Policy" }), _jsx("span", { children: "\u00B7" }), _jsx("span", { className: "sellersellerintropage__text-023", children: "Terms of Service" }), _jsx("span", { children: "\u00B7" }), _jsx("span", { className: "sellersellerintropage__text-023", children: "Settlement Policy" })] })] })] }) })] }));
};
export default SellerIntroPage;
