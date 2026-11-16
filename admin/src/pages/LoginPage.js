import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff, ShoppingCart, ArrowRight } from "lucide-react";
import { useAdminAuth } from "../context/AdminAuthContext";
import { useToast } from "../context/ToastContext";
export const LoginPage = ({ onLoginSuccess }) => {
    const { login } = useAdminAuth();
    const { toast } = useToast();
    const [identifier, setIdentifier] = useState(() => {
        try {
            return localStorage.getItem("MohallShop_admin_remember_user") || "";
        }
        catch {
            return "";
        }
    });
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(() => {
        try {
            return !!localStorage.getItem("MohallShop_admin_remember_user");
        }
        catch {
            return false;
        }
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showForgotNotice, setShowForgotNotice] = useState(false);
    useEffect(() => {
        if (rememberMe && identifier.trim()) {
            try {
                localStorage.setItem("MohallShop_admin_remember_user", identifier.trim());
            }
            catch { }
        }
        else if (!rememberMe) {
            try {
                localStorage.removeItem("MohallShop_admin_remember_user");
            }
            catch { }
        }
    }, [rememberMe, identifier]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!identifier.trim() || !password) {
            setError("Please enter your administrator email or username and password.");
            return;
        }
        setLoading(true);
        setError("");
        try {
            await login(identifier.trim(), password);
            toast.success("Welcome back! Signed into MohallaShop Control Center.");
            onLoginSuccess();
        }
        catch (err) {
            setError(err.message ||
                "Invalid administrator credentials. Please check your email/username and password.");
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs("div", { className: "admin-login-page__layout-94b0924", children: [_jsxs("div", { className: "admin-login-page__section-921fac8", children: [_jsx("div", { className: "admin-login-page__badge-02b50dc" }), _jsx("div", { className: "admin-login-page__badge-2d8267c" }), _jsx("div", { className: "admin-login-page__badge-5c8dd7c" }), _jsxs("svg", { className: "admin-login-page__icon-949874c", xmlns: "http://www.w3.org/2000/svg", preserveAspectRatio: "none", viewBox: "0 0 1440 900", fill: "none", children: [_jsx("path", { d: "M-100,750 C300,680 500,250 850,200 C1200,150 1400,450 1600,400", stroke: "url(#blueArc)", strokeWidth: "1.5", strokeLinecap: "round" }), _jsx("path", { d: "M-50,850 C250,780 400,320 800,280 C1200,240 1350,550 1550,500", stroke: "url(#purpleArc)", strokeWidth: "2", strokeLinecap: "round" }), _jsx("path", { d: "M200,-100 C450,250 850,200 1150,550 C1350,780 1550,850 1650,950", stroke: "url(#cyanArc)", strokeWidth: "1.5", strokeLinecap: "round" }), _jsxs("defs", { children: [_jsxs("linearGradient", { id: "purpleArc", x1: "0%", y1: "100%", x2: "100%", y2: "0%", children: [_jsx("stop", { offset: "0%", stopColor: "#A855F7", stopOpacity: "0" }), _jsx("stop", { offset: "50%", stopColor: "#C084FC", stopOpacity: "0.8" }), _jsx("stop", { offset: "100%", stopColor: "#6366F1", stopOpacity: "0" })] }), _jsxs("linearGradient", { id: "blueArc", x1: "0%", y1: "100%", x2: "100%", y2: "0%", children: [_jsx("stop", { offset: "0%", stopColor: "#38BDF8", stopOpacity: "0" }), _jsx("stop", { offset: "50%", stopColor: "#60A5FA", stopOpacity: "0.75" }), _jsx("stop", { offset: "100%", stopColor: "#818CF8", stopOpacity: "0" })] }), _jsxs("linearGradient", { id: "cyanArc", x1: "0%", y1: "0%", x2: "100%", y2: "100%", children: [_jsx("stop", { offset: "0%", stopColor: "#818CF8", stopOpacity: "0" }), _jsx("stop", { offset: "50%", stopColor: "#A855F7", stopOpacity: "0.6" }), _jsx("stop", { offset: "100%", stopColor: "#38BDF8", stopOpacity: "0" })] })] })] })] }), _jsx("div", { className: "admin-login-page__section-cdf5c9a", children: _jsxs("div", { className: "admin-login-page__panel-ff7fd6d", children: [_jsxs("div", { className: "admin-login-page__layout-9ba391e", children: [_jsx("div", { className: "admin-login-page__layout-47850c5", style: {
                                        background: "linear-gradient(135deg, #A855F7 0%, #7C3AED 50%, #3B82F6 100%)",
                                        boxShadow: "0 10px 25px -5px rgba(139, 92, 246, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.4)",
                                    }, children: _jsx(ShoppingCart, { className: "admin-login-page__shoppingcart-bafcedc" }) }), _jsxs("h1", { className: "admin-login-page__heading-eef4971", children: [_jsx("span", { children: "Mohalla" }), _jsx("span", { className: "admin-login-page__text-b29e5d8", children: "Shop" })] }), _jsx("div", { className: "admin-login-page__section-89d94bd", children: "Super Admin Control Center" }), _jsx("div", { className: "admin-login-page__layout-f958725", children: _jsx("div", { className: "admin-login-page__badge-7903606" }) }), _jsx("p", { className: "admin-login-page__body-text-a70be83", children: "Sign in to access the super admin dashboard and manage the entire marketplace." })] }), _jsxs("form", { onSubmit: handleSubmit, className: "admin-login-page__form-ae14191", children: [error && (_jsxs("div", { className: "admin-login-page__layout-ff9b9d2 ", children: [_jsx("span", { className: "admin-login-page__text-637a840", children: "\u26A0\uFE0F" }), _jsx("span", { className: "admin-login-page__text-69b7c9f", children: error })] })), showForgotNotice && (_jsxs("div", { className: "admin-login-page__panel-3649082 ", children: [_jsx("strong", { children: "Credential Recovery:" }), " Please contact primary Super Admin (", _jsx("a", { href: "mailto:bhanupratapjonwar@gmail.com", className: "admin-login-page__link-aa6e3e8", children: "bhanupratapjonwar@gmail.com" }), ") to reset master access credentials."] })), _jsxs("div", { children: [_jsx("label", { className: "admin-login-page__field-label-58a9b10", children: "Administrator Email / Username" }), _jsxs("div", { className: "admin-login-page__layout-b86a625", children: [_jsx(Mail, { className: "admin-login-page__mail-b89128f" }), _jsx("input", { type: "text", value: identifier, onChange: (e) => {
                                                        setIdentifier(e.target.value);
                                                        if (error)
                                                            setError("");
                                                    }, placeholder: "Enter your email or username", required: true, autoComplete: "username", className: "admin-login-page__field-a42871f" })] })] }), _jsxs("div", { children: [_jsxs("div", { className: "admin-login-page__layout-a94aee7", children: [_jsx("label", { className: "admin-login-page__field-label-946e635", children: "Password" }), _jsx("button", { type: "button", onClick: () => setShowForgotNotice((prev) => !prev), className: "admin-login-page__action-c71101d", children: "Forgot Password?" })] }), _jsxs("div", { className: "admin-login-page__layout-b86a625", children: [_jsx(Lock, { className: "admin-login-page__lock-12e8f30" }), _jsx("input", { type: showPassword ? "text" : "password", value: password, onChange: (e) => {
                                                        setPassword(e.target.value);
                                                        if (error)
                                                            setError("");
                                                    }, placeholder: "Enter your password", required: true, autoComplete: "current-password", className: "admin-login-page__field-1b90fa6" }), _jsx("button", { type: "button", onClick: () => setShowPassword((prev) => !prev), className: "admin-login-page__action-2d7f55d", "aria-label": showPassword ? "Hide password" : "Show password", children: showPassword ? _jsx(EyeOff, { className: "admin-login-page__eyeoff-a7c8a75" }) : _jsx(Eye, { className: "admin-login-page__eye-0afef4f" }) })] })] }), _jsx("div", { className: "admin-login-page__layout-bc6ca8c", children: _jsxs("label", { className: "admin-login-page__field-label-b16921c", children: [_jsx("input", { type: "checkbox", checked: rememberMe, onChange: (e) => setRememberMe(e.target.checked), className: "admin-login-page__field-c9304e4" }), _jsx("span", { className: "admin-login-page__text-d2642e1", children: "Remember me" })] }) }), _jsx("button", { type: "submit", disabled: loading, className: "admin-login-page__action-dcd8107", children: loading ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "admin-login-page__badge-45ad255" }), _jsx("span", { children: "Signing in..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Sign In to Dashboard" }), _jsx(ArrowRight, { className: "admin-login-page__arrowright-a29adde" })] })) })] }), _jsx("div", { className: "admin-login-page__section-3664f79" }), _jsxs("div", { className: "admin-login-page__layout-2855673", children: [_jsx("span", { children: "\u00A9 2026 MohallaShop. All rights reserved." }), _jsx("span", { children: "Version 1.0.0" })] })] }) })] }));
};
