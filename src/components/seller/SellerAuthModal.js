import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { sendSellerLoginOtp, verifySellerOtp, checkSellerStatus, loginSellerWithPassword } from "@/lib/sellerApi";
import { IconClose, IconStore, IconAlertCircle } from "./SellerIcons";
export const SellerAuthModal = ({ isOpen, onClose, onSuccess, initialIdentifier = "", }) => {
    const [identifier, setIdentifier] = useState(initialIdentifier || "");
    const [authMode, setAuthMode] = useState("password");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [otp, setOtp] = useState("");
    const [step, setStep] = useState("identifier");
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const [countdown, setCountdown] = useState(30);
    const [testOtp, setTestOtp] = useState(null);
    const [sentToInfo, setSentToInfo] = useState("");
    useEffect(() => {
        let timer;
        if (step === "otp" && countdown > 0) {
            timer = setInterval(() => setCountdown((c) => c - 1), 1000);
        }
        return () => clearInterval(timer);
    }, [step, countdown]);
    if (!isOpen)
        return null;
    const isEmail = identifier.includes("@");
    const getCleanIdentifier = () => {
        const raw = identifier.trim();
        if (raw.includes("@"))
            return raw.toLowerCase();
        return raw.replace(/\D/g, "").slice(-10);
    };
    const handlePasswordLogin = async (e) => {
        e.preventDefault();
        const clean = getCleanIdentifier();
        if (!clean) {
            setErrorMessage("Please enter your mobile number or email.");
            return;
        }
        if (!password.trim()) {
            setErrorMessage("Please enter your password.");
            return;
        }
        setIsLoading(true);
        setErrorMessage(null);
        try {
            const res = await loginSellerWithPassword(clean, password);
            if (res.success && res.seller) {
                onSuccess(res.seller);
                onClose();
            }
            else {
                setErrorMessage("Login failed. Please check credentials.");
            }
        }
        catch (err) {
            setErrorMessage(err.message || "Failed to log in.");
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleSendOtp = async (e) => {
        if (e)
            e.preventDefault();
        const clean = getCleanIdentifier();
        if (clean.includes("@")) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(clean)) {
                setErrorMessage("Please enter a valid email address.");
                return;
            }
        }
        else if (clean.length !== 10) {
            setErrorMessage("Please enter a valid email address or 10-digit mobile number.");
            return;
        }
        setIsLoading(true);
        setErrorMessage(null);
        try {
            const res = await sendSellerLoginOtp(clean);
            if (res.success) {
                setStep("otp");
                setCountdown(30);
                const resolvedTarget = res.deliveredEmail || (clean.includes("@") ? clean : `+91 ${clean}`);
                setSentToInfo(resolvedTarget);
                if (res.testOtp) {
                    setTestOtp(res.testOtp);
                    setOtp(res.testOtp);
                }
                else {
                    setTestOtp(null);
                }
            }
            else {
                setErrorMessage(res.message || "Failed to send OTP. Please try again.");
            }
        }
        catch (err) {
            setErrorMessage(err.message || "Network error. Please check your connection.");
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        const clean = getCleanIdentifier();
        const cleanOtp = otp.trim();
        if (!cleanOtp || cleanOtp.length < 4) {
            setErrorMessage("Please enter the 6-digit verification code.");
            return;
        }
        setIsLoading(true);
        setErrorMessage(null);
        try {
            const res = await verifySellerOtp(clean, cleanOtp, "login");
            if (res.success && res.seller) {
                const statusRes = await checkSellerStatus(res.seller.id);
                const verifiedSeller = statusRes.seller || res.seller;
                onSuccess(verifiedSeller);
                onClose();
            }
            else {
                setErrorMessage(res.message || "Invalid OTP code. Please check and try again.");
            }
        }
        catch (err) {
            setErrorMessage(err.message || "Failed to verify OTP.");
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleResetToIdentifier = () => {
        setStep("identifier");
        setOtp("");
        setTestOtp(null);
        setSentToInfo("");
        setErrorMessage(null);
    };
    return (_jsx("div", { className: "sellersellerauthmodal__overlay-001 animate-in fade-in", onClick: (e) => {
            if (e.target === e.currentTarget)
                onClose();
        }, children: _jsxs("div", { className: "sellersellerauthmodal__card-001 animate-in zoom-in-95", style: { width: "calc(100% - 24px)" }, children: [_jsxs("div", { className: "sellersellerauthmodal__container-001", children: [_jsx("button", { type: "button", onClick: onClose, className: "sellersellerauthmodal__action-button-001", children: _jsx(IconClose, { className: "sellersellerauthmodal__iconclose-001", size: 20 }) }), _jsxs("div", { className: "sellersellerauthmodal__pill-001", children: [_jsx(IconStore, { className: "sellersellerauthmodal__iconstore-001", size: 14 }), _jsx("span", { className: "sellersellerauthmodal__text-001", children: "Seller Partner Portal" })] }), _jsx("h2", { className: "sellersellerauthmodal__heading-001", children: step === "identifier" ? "Sign in to your seller store" : "Enter Verification Code" }), _jsx("p", { className: "sellersellerauthmodal__copy-001", children: step === "identifier"
                                ? "Access orders, catalog inventory, KYC status, and daily payouts."
                                : `Enter the 6-digit OTP code sent to ${getCleanIdentifier()}` })] }), _jsxs("div", { className: "sellersellerauthmodal__container-002", children: [errorMessage && (_jsxs("div", { className: "sellersellerauthmodal__layout-001", children: [_jsx(IconAlertCircle, { className: "sellersellerauthmodal__iconalertcircle-001", size: 16 }), _jsx("span", { children: errorMessage })] })), step === "identifier" ? (_jsxs("div", { className: "sellersellerauthmodal__container-003", children: [_jsxs("div", { className: "sellersellerauthmodal__layout-002", children: [_jsx("button", { type: "button", onClick: () => { setAuthMode("password"); setErrorMessage(null); }, className: `sellersellerauthmodal__action-button-002 ${authMode === "password" ? "sellersellerauthmodal__action-button-003" : "sellersellerauthmodal__action-button-004"}`, children: "Password Login" }), _jsx("button", { type: "button", onClick: () => { setAuthMode("otp"); setErrorMessage(null); }, className: `sellersellerauthmodal__action-button-002 ${authMode === "otp" ? "sellersellerauthmodal__action-button-003" : "sellersellerauthmodal__action-button-004"}`, children: "Email OTP" })] }), _jsxs("form", { onSubmit: authMode === "password" ? handlePasswordLogin : handleSendOtp, className: "sellersellerauthmodal__form-001", children: [_jsxs("div", { children: [_jsxs("label", { className: "sellersellerauthmodal__field-label-001", children: ["Email Address or Mobile Number ", _jsx("span", { className: "sellersellerauthmodal__text-002", children: "*" })] }), _jsxs("div", { className: "sellersellerauthmodal__card-002", children: [!isEmail && identifier.length > 0 && !identifier.includes("@") && (_jsx("span", { className: "sellersellerauthmodal__text-003", children: "+91" })), _jsx("input", { type: "text", required: true, value: identifier, onChange: (e) => {
                                                                setIdentifier(e.target.value);
                                                                if (errorMessage)
                                                                    setErrorMessage(null);
                                                            }, placeholder: "e.g. 9876543210 or store@mohallashop.in", className: "sellersellerauthmodal__form-field-001", autoFocus: true })] })] }), authMode === "password" && (_jsxs("div", { children: [_jsxs("div", { className: "sellersellerauthmodal__layout-003", children: [_jsxs("label", { className: "sellersellerauthmodal__field-label-002", children: ["Password ", _jsx("span", { className: "sellersellerauthmodal__text-002", children: "*" })] }), _jsx("button", { type: "button", onClick: () => setShowPassword(!showPassword), className: "sellersellerauthmodal__action-button-005", children: showPassword ? "Hide" : "Show" })] }), _jsx("input", { type: showPassword ? "text" : "password", required: true, value: password, onChange: (e) => {
                                                        setPassword(e.target.value);
                                                        if (errorMessage)
                                                            setErrorMessage(null);
                                                    }, placeholder: "Enter your password", className: "sellersellerauthmodal__form-field-002" })] })), _jsx("button", { type: "submit", disabled: isLoading || identifier.trim().length < 4, className: "sellersellerauthmodal__action-button-006", children: isLoading ? "Processing..." : (authMode === "password" ? "Sign In with Password" : "Send Verification Code") })] })] })) : (_jsxs("form", { onSubmit: handleVerifyOtp, className: "sellersellerauthmodal__form-001", children: [sentToInfo && (_jsxs("div", { className: "sellersellerauthmodal__layout-004", children: [_jsx("span", { className: "sellersellerauthmodal__text-004", children: "\uD83D\uDCE9" }), _jsxs("span", { className: "sellersellerauthmodal__text-005", children: ["Code sent to: ", _jsx("strong", { children: sentToInfo })] })] })), testOtp && (_jsxs("div", { className: "sellersellerauthmodal__layout-005", children: [_jsxs("span", { children: ["Demo/Test Code: ", _jsx("code", { className: "sellersellerauthmodal__code-001", children: testOtp })] }), _jsx("button", { type: "button", onClick: () => setOtp(testOtp), className: "sellersellerauthmodal__action-button-007", children: "Auto-filled" })] })), _jsxs("div", { children: [_jsxs("label", { className: "sellersellerauthmodal__field-label-001", children: ["6-Digit OTP Code ", _jsx("span", { className: "sellersellerauthmodal__text-002", children: "*" })] }), _jsx("input", { type: "text", required: true, maxLength: 6, value: otp, onChange: (e) => {
                                                setOtp(e.target.value.replace(/\D/g, ""));
                                                if (errorMessage)
                                                    setErrorMessage(null);
                                            }, placeholder: "\u2022 \u2022 \u2022 \u2022 \u2022 \u2022", className: "sellersellerauthmodal__form-field-003", autoFocus: true })] }), _jsxs("div", { className: "sellersellerauthmodal__layout-006", children: [_jsx("button", { type: "button", onClick: handleResetToIdentifier, className: "sellersellerauthmodal__action-button-008", children: "Change identifier" }), countdown > 0 ? (_jsxs("span", { className: "sellersellerauthmodal__text-006", children: ["Resend in ", countdown, "s"] })) : (_jsx("button", { type: "button", onClick: () => handleSendOtp(), disabled: isLoading, className: "sellersellerauthmodal__action-button-009", children: "Resend Code" }))] }), _jsx("button", { type: "submit", disabled: isLoading || otp.length < 4, className: "sellersellerauthmodal__action-button-006", children: isLoading ? "Verifying..." : "Verify & Sign In" })] })), _jsxs("div", { className: "sellersellerauthmodal__container-004", children: [_jsx("span", { className: "sellersellerauthmodal__text-007", children: "New to MohallaShop? " }), _jsx("button", { type: "button", onClick: onClose, className: "sellersellerauthmodal__action-button-010", children: "Start Free Registration" })] })] })] }) }));
};
