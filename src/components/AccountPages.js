import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
import { apiFetchOrders, apiFetchAddresses, apiSaveAddress, apiUpdateAddress, apiDeleteAddress, } from "@/lib/api";
import { getWalletData, addWalletFunds, syncWalletWithServer } from "@/lib/wallet";
import OrderDetailModal from "./OrderDetailModal";
import { AddAddressModal } from "./AddAddressModal";
import { AccountSkeleton } from "./PageSkeletons";
const MENU_ITEMS = [
    {
        id: "profile",
        label: "Personal Details",
        icon: "👤",
        description: "Full name, registered mobile number and email",
        requiresAuth: true,
    },
    {
        id: "addresses",
        label: "Saved Delivery Addresses",
        icon: "📍",
        description: "Home, work, mohalla and landmark delivery locations",
        requiresAuth: true,
    },
    {
        id: "orders",
        label: "My Orders & Tracking",
        icon: "📦",
        description: "Track live deliveries and view previous orders history",
        requiresAuth: true,
    },
    {
        id: "seller",
        label: "Become a Seller",
        icon: "🏪",
        description: "List your local neighborhood store on MohallShop",
        requiresAuth: false,
    },
    {
        id: "security",
        label: "Security & Privacy",
        icon: "🛡️",
        description: "Manage login password and active device sessions",
        requiresAuth: true,
    },
    {
        id: "help",
        label: "Help & Support",
        icon: "🎧",
        description: "24x7 Customer helpline, WhatsApp and live chat support",
        requiresAuth: false,
    },
    {
        id: "faq",
        label: "FAQ & Policies",
        icon: "❓",
        description: "Answers to delivery timing, payments, and refunds",
        requiresAuth: false,
    },
];
const pageInfo = {
    menu: {
        title: "Account & Profile Settings",
        icon: "👤",
        subtitle: "Manage your personal details, orders and settings",
    },
    profile: {
        title: "Personal Details",
        icon: "👤",
        subtitle: "Manage your personal and contact details",
    },
    addresses: {
        title: "Saved Delivery Addresses",
        icon: "📍",
        subtitle: "Manage your home, work and local delivery locations",
    },
    orders: {
        title: "My Orders & Tracking",
        icon: "📦",
        subtitle: "Track live status and order history",
    },
    udhar: {
        title: "Digital Udhar Khata",
        icon: "📖",
        subtitle: "Local shop credit records and dues ledger",
    },
    basket: {
        title: "Saved Ration Basket",
        icon: "🛍️",
        subtitle: "Your quick monthly ration and saved cart items",
    },
    security: {
        title: "Security & Privacy",
        icon: "🛡️",
        subtitle: "Password management and login sessions",
    },
    help: {
        title: "Help & Support",
        icon: "🎧",
        subtitle: "Contact MohallShop 24x7 helpline & chat",
    },
    faq: {
        title: "FAQ & Policies",
        icon: "❓",
        subtitle: "Instant answers for common customer questions",
    },
    wallet: {
        title: "MohallShop Wallet",
        icon: "👛",
        subtitle: "Cashback, credits & instant checkout balance",
    },
    seller: {
        title: "Become a Seller",
        icon: "🏪",
        subtitle: "List your local neighborhood store on MohallShop",
    },
    refer: {
        title: "Refer & Earn",
        icon: "🎁",
        subtitle: "Invite friends and earn rewards on MohallShop",
    },
    favourites: {
        title: "My Favourites",
        icon: "❤️",
        subtitle: "Quick reorder your regular daily essentials",
    },
};
export default function AccountPages({ section, user, authInitializing = false, cartItems, onBack, onSectionChange, onSignOut, onGoLogin, onAddToCart, deliveryAddress, onSaveDeliveryAddress, onUpdateUser, onTrackOrder, onViewOrderDetails, onNavigateToSeller, onAddMoneyToWallet, }) {
    const [activeSection, setActiveSection] = useState(section || "menu");
    // Keep internal activeSection synchronized with external section prop
    useEffect(() => {
        if (section) {
            setActiveSection(section);
        }
    }, [section]);
    if (authInitializing && !user) {
        return _jsx(AccountSkeleton, {});
    }
    const handleSelectSection = (sec) => {
        const item = MENU_ITEMS.find((m) => m.id === sec);
        if (!user && (item?.requiresAuth || sec === "profile" || sec === "addresses" || sec === "orders" || sec === "security" || sec === "wallet" || sec === "udhar" || sec === "basket" || sec === "favourites")) {
            onGoLogin?.();
            return;
        }
        if (sec === "seller") {
            if (typeof window !== "undefined" && window.innerWidth >= 768) {
                window.open("/seller", "_blank");
                return;
            }
            if (onNavigateToSeller) {
                onNavigateToSeller();
                return;
            }
        }
        setActiveSection(sec);
        onSectionChange?.(sec);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };
    // Profile View & Edit States
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [nameInput, setNameInput] = useState(user?.name || "");
    const [mobileInput, setMobileInput] = useState(user?.mobile || "");
    const [emailInput, setEmailInput] = useState(user?.email || "");
    const [avatarInput, setAvatarInput] = useState(user?.avatar || "");
    const [genderInput, setGenderInput] = useState(user?.gender || "Male");
    const [dobInput, setDobInput] = useState(user?.dob || "");
    const [altPhoneInput, setAltPhoneInput] = useState(user?.altPhone || "");
    const [languageInput, setLanguageInput] = useState(user?.language || "English");
    const [cityInput, setCityInput] = useState(user?.city || "");
    // Sync inputs whenever user prop changes
    useEffect(() => {
        if (user) {
            setNameInput(user.name || "");
            setMobileInput(user.mobile || "");
            setEmailInput(user.email || "");
            setAvatarInput(user.avatar || "");
            setGenderInput(user.gender || "Male");
            setDobInput(user.dob || "");
            setAltPhoneInput(user.altPhone || "");
            setLanguageInput(user.language || "English");
            setCityInput(user.city || "");
        }
        else {
            setNameInput("");
            setMobileInput("");
            setEmailInput("");
            setAvatarInput("");
            setGenderInput("Male");
            setDobInput("");
            setAltPhoneInput("");
            setLanguageInput("English");
            setCityInput("");
            setOrders([]);
            setActiveSection("menu");
        }
    }, [user]);
    const [orders, setOrders] = useState(() => {
        try {
            const cached = localStorage.getItem("MohallShop.orders_cache");
            return cached ? JSON.parse(cached) : [];
        }
        catch {
            return [];
        }
    });
    const [loadingOrders, setLoadingOrders] = useState(() => {
        try {
            const cached = localStorage.getItem("MohallShop.orders_cache");
            return !cached;
        }
        catch {
            return false;
        }
    });
    const [selectedOrderModal, setSelectedOrderModal] = useState(null);
    const reloadOrders = () => {
        if (!user?.id) {
            return;
        }
        if (orders.length === 0) {
            setLoadingOrders(true);
        }
        apiFetchOrders(user.id)
            .then((data) => {
            if (Array.isArray(data)) {
                setOrders(data);
                try {
                    localStorage.setItem("MohallShop.orders_cache", JSON.stringify(data));
                }
                catch { }
            }
        })
            .catch((err) => console.error("Error loading orders:", err))
            .finally(() => setLoadingOrders(false));
    };
    useEffect(() => {
        if (activeSection === "orders") {
            reloadOrders();
        }
    }, [activeSection, user]);
    // Form Validation Errors
    const [validationErrors, setValidationErrors] = useState({});
    const fileInputRef = useRef(null);
    const [expandedFaq, setExpandedFaq] = useState(null);
    const [notice, setNotice] = useState("");
    // Real Isolated Wallet State (Defaults to ₹0.00 for new/registered users)
    const [walletData, setWalletData] = useState(() => getWalletData(user?.id));
    const [walletAmountInput, setWalletAmountInput] = useState("100");
    const [isCustomAmount, setIsCustomAmount] = useState(false);
    const [walletPaymentMethod, setWalletPaymentMethod] = useState("UPI");
    const [walletTopupNotice, setWalletTopupNotice] = useState(null);
    const [showWalletTransactions, setShowWalletTransactions] = useState(false);
    const customWalletInputRef = useRef(null);
    useEffect(() => {
        const syncWallet = () => {
            setWalletData(getWalletData(user?.id));
            syncWalletWithServer(user?.id).then((fresh) => {
                if (fresh)
                    setWalletData(fresh);
            });
        };
        syncWallet();
        window.addEventListener("MohallShop:wallet_updated", syncWallet);
        return () => window.removeEventListener("MohallShop:wallet_updated", syncWallet);
    }, [user]);
    const handleAddWalletCash = () => {
        const num = parseFloat(walletAmountInput.trim());
        if (isNaN(num) || num <= 0) {
            setWalletTopupNotice({ text: "Please enter a valid amount greater than ₹0", type: "error" });
            return;
        }
        const updated = addWalletFunds(user?.id, num, walletPaymentMethod);
        setWalletData(updated);
        setWalletTopupNotice({
            text: `✓ ₹${num.toFixed(2)} added to your MohallShop Wallet successfully!`,
            type: "success",
        });
        setTimeout(() => {
            setWalletTopupNotice(null);
        }, 4000);
    };
    const parsedWalletAmt = parseFloat(walletAmountInput);
    const displayWalletAmount = !isNaN(parsedWalletAmt) && parsedWalletAmt > 0
        ? (Number.isInteger(parsedWalletAmt)
            ? parsedWalletAmt.toLocaleString("en-IN")
            : parsedWalletAmt.toFixed(2))
        : "100";
    // Security & Privacy State
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(() => {
        try {
            const stored = localStorage.getItem(`MohallShop.2fa_${user?.id}`);
            return stored !== null ? stored === "true" : true;
        }
        catch {
            return true;
        }
    });
    const [twoFactorMethod, setTwoFactorMethod] = useState(() => {
        try {
            const stored = localStorage.getItem(`MohallShop.2fa_method_${user?.id}`);
            return stored === "sms" ? "sms" : "whatsapp";
        }
        catch {
            return "whatsapp";
        }
    });
    const [show2FAModal, setShow2FAModal] = useState(false);
    const [selectedMethodChoice, setSelectedMethodChoice] = useState("whatsapp");
    const [twoFactorStep, setTwoFactorStep] = useState("select");
    const [twoFactorOtpCode, setTwoFactorOtpCode] = useState("");
    const [twoFactorOtpError, setTwoFactorOtpError] = useState("");
    const [twoFactorVerifying, setTwoFactorVerifying] = useState(false);
    const [biometricEnabled, setBiometricEnabled] = useState(() => {
        try {
            return localStorage.getItem(`MohallShop.biometric_${user?.id}`) === "true";
        }
        catch {
            return false;
        }
    });
    const [personalizedOffers, setPersonalizedOffers] = useState(() => {
        try {
            const stored = localStorage.getItem(`MohallShop.privacy_offers_${user?.id}`);
            return stored !== "false";
        }
        catch {
            return true;
        }
    });
    const [showPasswordChangeForm, setShowPasswordChangeForm] = useState(false);
    const [currentPasswordInput, setCurrentPasswordInput] = useState("");
    const [newPasswordInput, setNewPasswordInput] = useState("");
    const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
    const [showPasswordsText, setShowPasswordsText] = useState(false);
    const [activeSessions, setActiveSessions] = useState([
        {
            id: "sess_curr",
            device: typeof navigator !== "undefined" && /Mobi|Android/i.test(navigator.userAgent) ? "Android Mobile • Chrome App" : "Windows PC • Chrome Browser",
            location: "Morena, MP, India",
            time: "Active now",
            isCurrent: true,
            icon: "💻",
        },
        {
            id: "sess_2",
            device: "Samsung Galaxy M34 • Mobile App",
            location: "Morena, MP, India",
            time: "Last active 2 hours ago",
            isCurrent: false,
            icon: "📱",
        },
        {
            id: "sess_3",
            device: "OnePlus 11 • Mobile Web",
            location: "Gwalior, MP, India",
            time: "Last active 3 days ago",
            isCurrent: false,
            icon: "📱",
        },
    ]);
    const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
    const [deleteConfirmInput, setDeleteConfirmInput] = useState("");
    const handleOpen2FAModal = () => {
        setSelectedMethodChoice(twoFactorMethod || "whatsapp");
        setTwoFactorStep("select");
        setTwoFactorOtpCode("");
        setTwoFactorOtpError("");
        setShow2FAModal(true);
    };
    const handleProceedToOtp = () => {
        setTwoFactorStep("verify");
        setTwoFactorOtpCode("");
        setTwoFactorOtpError("");
    };
    const handleVerifyAndEnable2FA = () => {
        if (!twoFactorOtpCode || twoFactorOtpCode.trim().length < 4) {
            setTwoFactorOtpError("Please enter the 4-digit verification code");
            return;
        }
        setTwoFactorVerifying(true);
        setTimeout(() => {
            setTwoFactorVerifying(false);
            setTwoFactorEnabled(true);
            setTwoFactorMethod(selectedMethodChoice);
            try {
                localStorage.setItem(`MohallShop.2fa_${user?.id}`, "true");
                localStorage.setItem(`MohallShop.2fa_method_${user?.id}`, selectedMethodChoice);
            }
            catch { }
            setShow2FAModal(false);
            setNotice(selectedMethodChoice === "whatsapp"
                ? `✓ Two-Step Verification enabled via WhatsApp (+91 ${user?.mobile || "8889025716"})`
                : `✓ Two-Step Verification enabled via SMS Text (+91 ${user?.mobile || "8889025716"})`);
            setTimeout(() => setNotice(""), 4000);
        }, 600);
    };
    const handleToggle2FA = () => {
        if (twoFactorEnabled) {
            setTwoFactorEnabled(false);
            try {
                localStorage.setItem(`MohallShop.2fa_${user?.id}`, "false");
            }
            catch { }
            setNotice("Two-Step Verification disabled.");
            setTimeout(() => setNotice(""), 3500);
        }
        else {
            handleOpen2FAModal();
        }
    };
    const handleToggleBiometric = () => {
        const nextVal = !biometricEnabled;
        setBiometricEnabled(nextVal);
        try {
            localStorage.setItem(`MohallShop.biometric_${user?.id}`, String(nextVal));
        }
        catch { }
        setNotice(nextVal
            ? "✓ Biometric / Screen Lock access enabled for this device."
            : "Biometric / Screen Lock access disabled.");
        setTimeout(() => setNotice(""), 3500);
    };
    const handleToggleOffers = () => {
        const nextVal = !personalizedOffers;
        setPersonalizedOffers(nextVal);
        try {
            localStorage.setItem(`MohallShop.privacy_offers_${user?.id}`, String(nextVal));
        }
        catch { }
        setNotice(nextVal
            ? "✓ Hyperlocal deal recommendations enabled."
            : "Personalized deals and data sharing disabled.");
        setTimeout(() => setNotice(""), 3500);
    };
    const handleSaveNewPassword = (e) => {
        e.preventDefault();
        if (!newPasswordInput || newPasswordInput.length < 6) {
            setNotice("New password must be at least 6 characters long.");
            setTimeout(() => setNotice(""), 3500);
            return;
        }
        if (newPasswordInput !== confirmPasswordInput) {
            setNotice("New password and confirm password do not match.");
            setTimeout(() => setNotice(""), 3500);
            return;
        }
        if (user && onUpdateUser) {
            onUpdateUser({ ...user });
        }
        setCurrentPasswordInput("");
        setNewPasswordInput("");
        setConfirmPasswordInput("");
        setShowPasswordChangeForm(false);
        setNotice("✓ Login password updated successfully!");
        setTimeout(() => setNotice(""), 4000);
    };
    const handleRevokeSession = (sessionId) => {
        setActiveSessions((prev) => prev.filter((s) => s.id !== sessionId));
        setNotice("✓ Session revoked successfully.");
        setTimeout(() => setNotice(""), 3500);
    };
    const handleSignOutOtherDevices = () => {
        setActiveSessions((prev) => prev.filter((s) => s.isCurrent));
        setNotice("✓ All other device sessions have been safely terminated.");
        setTimeout(() => setNotice(""), 3500);
    };
    const handleDownloadMyData = () => {
        const exportData = {
            exportDate: new Date().toISOString(),
            account: {
                id: user?.id,
                name: user?.name,
                email: user?.email,
                mobile: user?.mobile,
            },
            wallet: walletData,
            addresses: addresses,
            ordersCount: orders.length,
            orders: orders.map((o) => ({
                id: o.id,
                order_number: o.order_number,
                total: o.total,
                status: o.order_status,
                created_at: o.created_at,
            })),
            securitySettings: {
                twoFactorEnabled,
                biometricEnabled,
                personalizedOffers,
            },
        };
        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `MohallShop_account_data_${user?.id || "user"}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setNotice("✓ Your MohallShop account data has been downloaded.");
        setTimeout(() => setNotice(""), 4000);
    };
    const handleConfirmDeleteAccount = () => {
        if (deleteConfirmInput.trim().toUpperCase() !== "DELETE") {
            setNotice("Please type DELETE to confirm account deletion.");
            setTimeout(() => setNotice(""), 3500);
            return;
        }
        try {
            localStorage.removeItem("MohallShop.current_user");
            localStorage.removeItem("MohallShop.auth_token");
            if (user?.id) {
                localStorage.removeItem(`MohallShop.wallet_${user.id}`);
                localStorage.removeItem(`MohallShop.2fa_${user.id}`);
            }
        }
        catch { }
        setShowDeleteAccountModal(false);
        setNotice("Your account has been deleted. Logging you out...");
        setTimeout(() => {
            if (onSignOut) {
                onSignOut();
            }
            else {
                window.location.reload();
            }
        }, 1200);
    };
    // Photo Upload Handler
    const handlePhotoUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        if (file.size > 3 * 1024 * 1024) {
            setValidationErrors((prev) => ({
                ...prev,
                avatar: "Photo size must be less than 3MB",
            }));
            return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === "string") {
                setAvatarInput(reader.result);
                setValidationErrors((prev) => {
                    const next = { ...prev };
                    delete next.avatar;
                    return next;
                });
            }
        };
        reader.readAsDataURL(file);
    };
    // Form Validation Function
    const validateProfileForm = () => {
        const errs = {};
        // 1. Name Validation
        const trimmedName = nameInput.trim();
        if (!trimmedName) {
            errs.name = "Full name is required";
        }
        else if (trimmedName.length < 2) {
            errs.name = "Name must be at least 2 characters";
        }
        else if (!/^[a-zA-Z\s.]+$/.test(trimmedName)) {
            errs.name = "Name should contain only alphabets and spaces";
        }
        // 2. Mobile Number Validation
        const cleanMobile = mobileInput.trim().replace(/\D/g, "");
        if (!cleanMobile) {
            errs.mobile = "Mobile number is required";
        }
        else if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
            errs.mobile = "Enter a valid 10-digit mobile number (e.g. 9876543210)";
        }
        // 3. Email Validation
        const trimmedEmail = emailInput.trim();
        if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            errs.email = "Enter a valid email address (e.g. user@example.com)";
        }
        // 4. Alternate Phone Validation (Optional)
        const cleanAltMobile = altPhoneInput.trim().replace(/\D/g, "");
        if (cleanAltMobile && !/^[6-9]\d{9}$/.test(cleanAltMobile)) {
            errs.altPhone = "Enter a valid 10-digit alternate mobile number";
        }
        setValidationErrors(errs);
        return Object.keys(errs).length === 0;
    };
    // Save Profile Handler
    const handleSaveProfile = (e) => {
        e.preventDefault();
        if (!validateProfileForm())
            return;
        const updatedUser = {
            ...user,
            id: user?.id,
            name: nameInput.trim() || (emailInput ? emailInput.split("@")[0] : "Customer"),
            mobile: mobileInput.trim().replace(/\D/g, ""),
            email: emailInput.trim() || user?.email,
            avatar: avatarInput || undefined,
            gender: genderInput,
            dob: dobInput,
            altPhone: altPhoneInput.trim().replace(/\D/g, ""),
            language: languageInput,
            city: cityInput.trim(),
        };
        onUpdateUser?.(updatedUser);
        setIsEditingProfile(false);
        setValidationErrors({});
        setNotice("Personal details updated successfully!");
        setTimeout(() => setNotice(""), 3500);
    };
    // Saved Addresses State (Synchronized with Supabase & AddAddressModal)
    const [addresses, setAddresses] = useState([]);
    const [loadingAddresses, setLoadingAddresses] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingAddr, setEditingAddr] = useState(null);
    const loadAddresses = async () => {
        if (!user?.id) {
            try {
                const stored = localStorage.getItem("MohallShop_saved_addresses");
                if (stored) {
                    const parsed = JSON.parse(stored);
                    if (Array.isArray(parsed))
                        setAddresses(parsed);
                }
            }
            catch { }
            return;
        }
        setLoadingAddresses(true);
        try {
            const list = await apiFetchAddresses(user.id);
            if (list && list.length > 0) {
                setAddresses(list);
                localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(list));
            }
            else {
                const stored = localStorage.getItem("MohallShop_saved_addresses");
                if (stored) {
                    const parsed = JSON.parse(stored);
                    if (Array.isArray(parsed) && parsed.length > 0)
                        setAddresses(parsed);
                }
            }
        }
        catch (err) {
            console.warn("Could not fetch addresses from API, using cached:", err);
            try {
                const stored = localStorage.getItem("MohallShop_saved_addresses");
                if (stored)
                    setAddresses(JSON.parse(stored));
            }
            catch { }
        }
        finally {
            setLoadingAddresses(false);
        }
    };
    useEffect(() => {
        loadAddresses();
    }, [user, activeSection]);
    const handleSaveAddress = async (addr) => {
        try {
            let updatedList = [];
            if (addr.id) {
                updatedList = await apiUpdateAddress(addr.id, addr, user?.id);
            }
            else {
                const res = await apiSaveAddress(addr, user?.id);
                updatedList = res.addresses || [];
            }
            setAddresses(updatedList);
            try {
                localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(updatedList));
            }
            catch { }
            const formatted = addr.complete_address ||
                addr.formatted_address ||
                `${addr.house}, ${addr.area}, ${addr.city}`;
            onSaveDeliveryAddress?.(formatted);
            setNotice("Address saved successfully!");
            setIsAddModalOpen(false);
            setEditingAddr(null);
            setTimeout(() => setNotice(""), 3500);
        }
        catch (err) {
            console.warn("apiSaveAddress fallback to local:", err);
            const newEntry = {
                ...addr,
                id: addr.id || Date.now(),
                isDefault: addr.isDefault ?? false,
            };
            setAddresses((prev) => {
                const next = addr.id
                    ? prev.map((a) => (a.id === addr.id ? newEntry : a))
                    : [...prev, newEntry];
                try {
                    localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(next));
                }
                catch { }
                return next;
            });
            const formatted = addr.complete_address ||
                addr.formatted_address ||
                `${addr.house}, ${addr.area}, ${addr.city}`;
            onSaveDeliveryAddress?.(formatted);
            setNotice("Address saved successfully!");
            setIsAddModalOpen(false);
            setEditingAddr(null);
            setTimeout(() => setNotice(""), 3500);
        }
    };
    const handleSetDefaultAddress = async (addrId) => {
        try {
            if (user?.id) {
                const updated = await apiUpdateAddress(addrId, { is_default: 1, isDefault: true }, user.id);
                setAddresses(updated);
                try {
                    localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(updated));
                }
                catch { }
            }
            else {
                setAddresses((prev) => {
                    const next = prev.map((a) => ({
                        ...a,
                        isDefault: String(a.id) === String(addrId),
                        is_default: String(a.id) === String(addrId) ? 1 : 0,
                    }));
                    try {
                        localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(next));
                    }
                    catch { }
                    return next;
                });
            }
            const selected = addresses.find((a) => String(a.id) === String(addrId));
            if (selected) {
                const formatted = selected.complete_address ||
                    selected.formatted_address ||
                    `${selected.house}, ${selected.area}, ${selected.city}`;
                onSaveDeliveryAddress?.(formatted);
            }
            setNotice("Default delivery address updated!");
            setTimeout(() => setNotice(""), 3000);
        }
        catch (err) {
            console.error("Failed to set default address:", err);
        }
    };
    const handleDeleteAddress = async (addrId) => {
        try {
            if (user?.id) {
                const updated = await apiDeleteAddress(addrId, user.id);
                setAddresses(updated);
                try {
                    localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(updated));
                }
                catch { }
            }
            else {
                setAddresses((prev) => {
                    const next = prev.filter((a) => String(a.id) !== String(addrId));
                    try {
                        localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(next));
                    }
                    catch { }
                    return next;
                });
            }
            setNotice("Address removed.");
            setTimeout(() => setNotice(""), 3000);
        }
        catch (err) {
            console.error("Failed to delete address:", err);
        }
    };
    const info = pageInfo[activeSection] || pageInfo.profile;
    const faqs = [
        [
            "How long does delivery take?",
            "Most orders from your local mohalla shops arrive within 15–30 minutes directly at your doorstep.",
        ],
        [
            "How can I cancel an order?",
            "Go to My Orders, select the current order, and click Cancel before the local shop dispatches the rider.",
        ],
        [
            "What payment methods are supported?",
            "Cash on Delivery (COD), UPI (GPay, PhonePe, Paytm), Cards, Net Banking, and MohallShop Wallet Balance.",
        ],
        [
            "How does the Digital Udhar Khata work?",
            "Registered customers with verified neighborhood shops can purchase groceries on local credit (Udhar) and settle weekly/monthly.",
        ],
    ];
    return (_jsxs("div", { className: "accountpages__container-001 animate-in fade-in", children: [activeSection === "menu" ? (_jsxs("div", { className: "accountpages__container-002", children: [user ? (_jsxs("div", { className: "accountpages__card-001", children: [_jsxs("div", { className: "accountpages__layout-001", children: [_jsxs("div", { className: "accountpages__layout-002", children: [_jsx("div", { className: "accountpages__container-003", children: _jsx("div", { className: "accountpages__pill-001", children: user.avatar ? (_jsx("img", { src: user.avatar, alt: user.name, className: "accountpages__image-001" })) : ((user.name || user.email || "B").charAt(0).toUpperCase()) }) }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("h1", { className: "accountpages__heading-001", children: user.name || (user.email ? user.email.split("@")[0] : "Bhanu") }), _jsxs("div", { className: "accountpages__layout-003", children: [_jsxs("svg", { className: "accountpages__icon-001", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("rect", { width: "14", height: "20", x: "5", y: "2", rx: "2", ry: "2" }), _jsx("line", { x1: "12", x2: "12.01", y1: "18", y2: "18" })] }), _jsx("span", { className: "accountpages__text-001", children: user.mobile ? `+91 ${user.mobile}` : "+91 8889025716" })] })] })] }), _jsxs("button", { type: "button", onClick: () => handleSelectSection("profile"), className: "accountpages__action-button-001", children: [_jsx("span", { children: "Edit Profile" }), _jsx("svg", { className: "accountpages__icon-002", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] })] }), _jsxs("div", { className: "accountpages__grid-001", children: [_jsxs("button", { type: "button", onClick: () => handleSelectSection("orders"), className: "accountpages__action-button-002", children: [_jsxs("div", { className: "accountpages__layout-004", children: [_jsx("div", { className: "accountpages__layout-005", children: _jsxs("svg", { className: "accountpages__icon-003", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" }), _jsx("line", { x1: "3", y1: "6", x2: "21", y2: "6" }), _jsx("path", { d: "M16 10a4 4 0 0 1-8 0" })] }) }), _jsx("svg", { className: "accountpages__icon-004", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] }), _jsxs("div", { className: "accountpages__container-005", children: [_jsx("div", { className: "accountpages__container-006", children: "My Orders" }), _jsx("div", { className: "accountpages__container-007", children: orders.filter((o) => (o.order_status || "placed").toLowerCase() !== "delivered" && (o.order_status || "placed").toLowerCase() !== "cancelled").length > 0
                                                            ? `${orders.filter((o) => (o.order_status || "placed").toLowerCase() !== "delivered" && (o.order_status || "placed").toLowerCase() !== "cancelled").length} Active`
                                                            : "0 Active" })] })] }), _jsxs("button", { type: "button", onClick: () => handleSelectSection("wallet"), className: "accountpages__action-button-002", children: [_jsxs("div", { className: "accountpages__layout-004", children: [_jsx("div", { className: "accountpages__layout-006", children: _jsxs("svg", { className: "accountpages__icon-005", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M21 12V7H5a2 2 0 0 1 0-4h14v4" }), _jsx("path", { d: "M3 5v14a2 2 0 0 0 2 2h16v-5" }), _jsx("path", { d: "M18 12a2 2 0 0 0 0 4h4v-4Z" })] }) }), _jsx("svg", { className: "accountpages__icon-006", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] }), _jsxs("div", { className: "accountpages__container-005", children: [_jsx("div", { className: "accountpages__container-006", children: "Wallet Cash" }), _jsxs("div", { className: "accountpages__container-008", children: ["\u20B9", walletData.balance.toFixed(2)] })] })] }), _jsxs("button", { type: "button", onClick: () => handleSelectSection("basket"), className: "accountpages__action-button-002", children: [_jsxs("div", { className: "accountpages__layout-004", children: [_jsx("div", { className: "accountpages__layout-007", children: _jsx("svg", { className: "accountpages__icon-007", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("path", { d: "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" }) }) }), _jsx("svg", { className: "accountpages__icon-008", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] }), _jsxs("div", { className: "accountpages__container-005", children: [_jsx("div", { className: "accountpages__container-006", children: "Saved Basket" }), _jsxs("div", { className: "accountpages__container-007", children: [cartItems.length, " Items"] })] })] })] })] })) : (_jsxs("div", { className: "accountpages__card-002", children: [_jsx("h2", { className: "accountpages__heading-002", children: "Sign in to View Your Account" }), _jsx("p", { className: "accountpages__copy-001", children: "Track orders, check your MohallShop wallet balance, and manage delivery addresses." }), onGoLogin && (_jsx("button", { type: "button", onClick: onGoLogin, className: "accountpages__action-button-003", children: "Login / Register Now \u2192" }))] })), _jsxs("div", { className: "accountpages__container-009", children: [_jsxs("div", { className: "accountpages__container-010", children: [user && (_jsxs("div", { children: [_jsxs("div", { className: "accountpages__layout-008", children: [_jsx("h2", { className: "accountpages__heading-003", children: "Your Account" }), _jsx("span", { className: "accountpages__text-002", children: "Manage your account details" })] }), _jsxs("div", { className: "accountpages__card-003", children: [_jsxs("button", { type: "button", onClick: () => handleSelectSection("profile"), className: "accountpages__action-button-004", children: [_jsxs("div", { className: "accountpages__layout-009", children: [_jsx("div", { className: "accountpages__layout-010", children: _jsx("svg", { className: "accountpages__icon-009", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" }) }) }), _jsxs("div", { className: "accountpages__container-011", children: [_jsx("div", { className: "accountpages__container-012", children: "Personal Details" }), _jsx("div", { className: "accountpages__container-013", children: "Name, mobile number & email" })] })] }), _jsx("svg", { className: "accountpages__icon-010", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] }), _jsxs("button", { type: "button", onClick: () => handleSelectSection("addresses"), className: "accountpages__action-button-004", children: [_jsxs("div", { className: "accountpages__layout-009", children: [_jsx("div", { className: "accountpages__layout-011", children: _jsx("svg", { className: "accountpages__icon-011", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" }) }) }), _jsxs("div", { className: "accountpages__container-011", children: [_jsx("div", { className: "accountpages__container-012", children: "Saved Delivery Addresses" }), _jsx("div", { className: "accountpages__container-013", children: "Home, work & saved locations" })] })] }), _jsx("svg", { className: "accountpages__icon-010", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] }), _jsxs("button", { type: "button", onClick: () => handleSelectSection("orders"), className: "accountpages__action-button-004", children: [_jsxs("div", { className: "accountpages__layout-009", children: [_jsx("div", { className: "accountpages__layout-012", children: _jsxs("svg", { className: "accountpages__icon-012", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "m16.5 9.4-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" }), _jsx("polyline", { points: "3.29 7 12 12 20.71 7" }), _jsx("line", { x1: "12", y1: "22", x2: "12", y2: "12" })] }) }), _jsxs("div", { className: "accountpages__container-011", children: [_jsx("div", { className: "accountpages__container-012", children: "My Orders & Tracking" }), _jsx("div", { className: "accountpages__container-013", children: "Track current & previous orders" })] })] }), _jsx("svg", { className: "accountpages__icon-010", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] }), _jsxs("button", { type: "button", onClick: () => handleSelectSection("wallet"), className: "accountpages__action-button-004", children: [_jsxs("div", { className: "accountpages__layout-009", children: [_jsx("div", { className: "accountpages__layout-013", children: _jsxs("svg", { className: "accountpages__icon-013", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("rect", { width: "20", height: "14", x: "2", y: "5", rx: "2" }), _jsx("line", { x1: "2", x2: "22", y1: "10", y2: "10" })] }) }), _jsxs("div", { className: "accountpages__container-011", children: [_jsx("div", { className: "accountpages__container-012", children: "Payments & Wallet" }), _jsx("div", { className: "accountpages__container-013", children: "Wallet balance, payment methods & refunds" })] })] }), _jsx("svg", { className: "accountpages__icon-010", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] })] })] })), _jsxs("div", { children: [_jsxs("div", { className: "accountpages__layout-008", children: [_jsx("h2", { className: "accountpages__heading-003", children: "Sell & Rewards" }), _jsx("span", { className: "accountpages__text-002", children: "Grow with MohallShop" })] }), _jsxs("div", { className: "accountpages__card-003", children: [_jsxs("button", { type: "button", onClick: () => handleSelectSection("seller"), className: "accountpages__action-button-004", children: [_jsxs("div", { className: "accountpages__layout-009", children: [_jsx("div", { className: "accountpages__layout-014", children: _jsxs("svg", { className: "accountpages__icon-014", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" }), _jsx("path", { d: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" }), _jsx("path", { d: "M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" }), _jsx("path", { d: "M2 7h20" }), _jsx("path", { d: "M22 7a2 2 0 0 1-2 2 2.5 2.5 0 0 1-2-1 2.5 2.5 0 0 1-2 1 2.5 2.5 0 0 1-2-1 2.5 2.5 0 0 1-2 1 2.5 2.5 0 0 1-2-1 2.5 2.5 0 0 1-2 1 2.5 2.5 0 0 1-2-1 2 2 0 0 1-2-2" })] }) }), _jsxs("div", { className: "accountpages__container-011", children: [_jsx("div", { className: "accountpages__container-012", children: "Become a Seller" }), _jsx("div", { className: "accountpages__container-013", children: "Start selling in your neighbourhood" })] })] }), _jsx("svg", { className: "accountpages__icon-010", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] }), _jsxs("button", { type: "button", onClick: () => handleSelectSection("favourites"), className: "accountpages__action-button-004", children: [_jsxs("div", { className: "accountpages__layout-009", children: [_jsx("div", { className: "accountpages__layout-015", children: _jsxs("svg", { className: "accountpages__icon-015", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("polyline", { points: "20 12 20 22 4 22 4 12" }), _jsx("rect", { width: "20", height: "5", x: "2", y: "7", rx: "1" }), _jsx("line", { x1: "12", y1: "22", x2: "12", y2: "7" }), _jsx("path", { d: "M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" }), _jsx("path", { d: "M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" })] }) }), _jsxs("div", { className: "accountpages__container-011", children: [_jsx("div", { className: "accountpages__container-012", children: "Offers & Rewards" }), _jsx("div", { className: "accountpages__container-013", children: "Coupons, cashback & exclusive offers" })] })] }), _jsx("svg", { className: "accountpages__icon-010", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] })] })] })] }), _jsxs("div", { className: "accountpages__container-010", children: [_jsxs("div", { children: [_jsxs("div", { className: "accountpages__layout-008", children: [_jsx("h2", { className: "accountpages__heading-003", children: user ? "Support & Security" : "Support & Help" }), _jsx("span", { className: "accountpages__text-002", children: user ? "Get help and stay secure" : "Get help & browse policies" })] }), _jsxs("div", { className: "accountpages__card-003", children: [user && (_jsxs("button", { type: "button", onClick: () => handleSelectSection("security"), className: "accountpages__action-button-004", children: [_jsxs("div", { className: "accountpages__layout-009", children: [_jsx("div", { className: "accountpages__layout-016", children: _jsx("svg", { className: "accountpages__icon-016", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" }) }) }), _jsxs("div", { className: "accountpages__container-011", children: [_jsx("div", { className: "accountpages__container-012", children: "Security & Privacy" }), _jsx("div", { className: "accountpages__container-013", children: "Password, devices & account security" })] })] }), _jsx("svg", { className: "accountpages__icon-010", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] })), _jsxs("button", { type: "button", onClick: () => handleSelectSection("help"), className: "accountpages__action-button-004", children: [_jsxs("div", { className: "accountpages__layout-009", children: [_jsx("div", { className: "accountpages__layout-010", children: _jsx("svg", { className: "accountpages__icon-017", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("path", { d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" }) }) }), _jsxs("div", { className: "accountpages__container-011", children: [_jsx("div", { className: "accountpages__container-012", children: "Help & Support" }), _jsx("div", { className: "accountpages__container-013", children: "Help center, chat & customer support" })] })] }), _jsx("svg", { className: "accountpages__icon-010", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] }), _jsxs("button", { type: "button", onClick: () => handleSelectSection("faq"), className: "accountpages__action-button-004", children: [_jsxs("div", { className: "accountpages__layout-009", children: [_jsx("div", { className: "accountpages__layout-013", children: _jsx("svg", { className: "accountpages__icon-013", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" }) }) }), _jsxs("div", { className: "accountpages__container-011", children: [_jsx("div", { className: "accountpages__container-012", children: "FAQ & Policies" }), _jsx("div", { className: "accountpages__container-013", children: "FAQs, terms & privacy policy" })] })] }), _jsx("svg", { className: "accountpages__icon-010", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] })] })] }), _jsxs("div", { onClick: () => handleSelectSection("faq"), className: "accountpages__card-004", children: [_jsxs("div", { className: "accountpages__layout-009", children: [_jsx("div", { className: "accountpages__layout-017", children: _jsx("svg", { className: "accountpages__icon-018", viewBox: "0 0 24 24", fill: "currentColor", children: _jsx("path", { d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" }) }) }), _jsxs("div", { className: "accountpages__container-011", children: [_jsx("div", { className: "accountpages__container-012", children: "About MohallShop" }), _jsx("div", { className: "accountpages__container-013", children: "Version 1.0.0 \u2022 Made for local shopping \u2764\uFE0F" })] })] }), _jsx("svg", { className: "accountpages__icon-010", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] }), user && onSignOut && (_jsx("div", { className: "accountpages__container-014", children: _jsxs("button", { type: "button", onClick: onSignOut, className: "accountpages__danger-button-001", children: [_jsxs("svg", { className: "accountpages__icon-019", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }), _jsx("polyline", { points: "16 17 21 12 16 7" }), _jsx("line", { x1: "21", y1: "12", x2: "9", y2: "12" })] }), _jsx("span", { children: "Sign Out" })] }) }))] })] })] })) : activeSection === "wallet" ? (
            /* ============================================================ */
            /* COMPACT MohallShop WALLET VIEW (1:1 Reference Match)        */
            /* ============================================================ */
            _jsx("div", { className: "accountpages__container-015", children: !user ? (_jsxs("div", { className: "accountpages__card-005", children: [_jsx("div", { className: "accountpages__layout-018", children: "\uD83D\uDD12" }), _jsx("h2", { className: "accountpages__heading-004", children: "Sign in to View Your Wallet" }), _jsx("p", { className: "accountpages__copy-002", children: "Please log in to your account to view your balance and add wallet funds." }), _jsx("button", { type: "button", onClick: () => (onGoLogin ? onGoLogin() : setNotice("Please sign in")), className: "accountpages__action-button-005", children: "Sign In / Register" })] })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "accountpages__card-006", children: [_jsxs("div", { className: "accountpages__layout-019", children: [_jsx("div", { className: "accountpages__layout-020", children: "\uD83D\uDC5B" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("h1", { className: "accountpages__heading-005", children: "MohallShop Wallet" }), _jsx("p", { className: "accountpages__copy-003", children: "Cashback, credits & instant checkout balance" })] })] }), _jsx("svg", { className: "accountpages__icon-020", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("polyline", { points: "9 18 15 12 9 6" }) })] }), _jsxs("div", { className: "accountpages__container-016", children: [_jsx("div", { className: "accountpages__pill-002" }), _jsxs("div", { className: "accountpages__layout-021", children: [_jsxs("div", { className: "accountpages__container-017", children: [_jsx("span", { className: "accountpages__text-003", children: "Wallet Balance" }), _jsxs("div", { className: "accountpages__container-018", children: ["\u20B9", walletData.balance.toFixed(2)] }), _jsx("p", { className: "accountpages__copy-004", children: walletData.balance > 0
                                                        ? "Available for instant 1-click checkout on all orders and exclusive offers."
                                                        : "Add money to enjoy instant checkout and exclusive offers." })] }), _jsxs("div", { className: "accountpages__layout-022", children: [_jsxs("div", { className: "accountpages__pill-003", children: [_jsx("span", { className: "accountpages__status-badge-001", children: "\u2713" }), _jsx("span", { children: "100% Usable" })] }), _jsx("div", { className: "accountpages__layout-023", children: _jsxs("svg", { className: "accountpages__icon-021", viewBox: "0 0 110 85", fill: "none", children: [_jsx("path", { d: "M22 28L23.5 22L25 28L31 29.5L25 31L23.5 37L22 31L16 29.5L22 28Z", fill: "white", opacity: "0.95" }), _jsx("path", { d: "M38 14L39 10L40 14L44 15L40 16L39 20L38 16L34 15L38 14Z", fill: "#FDE047", opacity: "0.9" }), _jsx("circle", { cx: "56", cy: "24", r: "14", fill: "#F59E0B" }), _jsx("circle", { cx: "56", cy: "24", r: "12", fill: "#FBBF24" }), _jsx("text", { x: "56", y: "29", textAnchor: "middle", fill: "#B45309", fontSize: "13", fontWeight: "900", fontFamily: "sans-serif", children: "\u20B9" }), _jsx("circle", { cx: "70", cy: "27", r: "13", fill: "#D97706" }), _jsx("circle", { cx: "70", cy: "27", r: "11", fill: "#FCD34D" }), _jsx("text", { x: "70", y: "32", textAnchor: "middle", fill: "#92400E", fontSize: "12", fontWeight: "900", fontFamily: "sans-serif", children: "\u20B9" }), _jsx("ellipse", { cx: "65", cy: "80", rx: "34", ry: "4", fill: "#3B0764", opacity: "0.35" }), _jsx("rect", { x: "28", y: "34", width: "74", height: "44", rx: "12", fill: "url(#walletGrad)", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.15))" }), _jsx("path", { d: "M28 42C28 37.5817 31.5817 34 36 34H94C98.4183 34 102 37.5817 102 42V45C102 45 90 48 65 48C40 48 28 45 28 45V42Z", fill: "#C4B5FD" }), _jsx("text", { x: "65", y: "65", textAnchor: "middle", fill: "#5B21F5", fontSize: "22", fontWeight: "900", fontFamily: "sans-serif", children: "\u20B9" }), _jsx("circle", { cx: "94", cy: "56", r: "3", fill: "#EDE9FE" }), _jsx("defs", { children: _jsxs("linearGradient", { id: "walletGrad", x1: "28", y1: "34", x2: "102", y2: "78", gradientUnits: "userSpaceOnUse", children: [_jsx("stop", { stopColor: "#E9D5FF" }), _jsx("stop", { offset: "1", stopColor: "#C4B5FD" })] }) })] }) })] })] })] }), _jsxs("div", { className: "accountpages__card-007", children: [_jsxs("div", { children: [_jsx("h2", { className: "accountpages__heading-006", children: "Add Money to Wallet" }), _jsx("p", { className: "accountpages__copy-005", children: "Choose a quick amount or enter any custom amount" })] }), _jsx("div", { className: "accountpages__grid-002", children: [100, 200, 500, 1000].map((amt) => {
                                        const isSelected = !isCustomAmount && walletAmountInput === String(amt);
                                        return (_jsxs("button", { type: "button", onClick: () => {
                                                setWalletAmountInput(String(amt));
                                                setIsCustomAmount(false);
                                            }, className: `accountpages__action-button-006 ${isSelected
                                                ? "accountpages__action-button-007"
                                                : "accountpages__action-button-008"}`, children: [_jsxs("span", { children: ["\u20B9", amt >= 1000 ? "1,000" : amt] }), isSelected && (_jsx("span", { className: "accountpages__status-badge-002", children: "\u2713" }))] }, amt));
                                    }) }), _jsxs("div", { className: "accountpages__layout-024", children: [_jsx("div", { className: "accountpages__layout-025", children: "\u20B9" }), _jsx("input", { ref: customWalletInputRef, type: "number", min: "1", step: "1", value: isCustomAmount ? walletAmountInput : "", placeholder: !isCustomAmount ? "Enter custom amount" : "Enter amount in ₹", onChange: (e) => {
                                                const val = e.target.value;
                                                setWalletAmountInput(val);
                                                setIsCustomAmount(true);
                                            }, onFocus: () => {
                                                if (!isCustomAmount) {
                                                    setIsCustomAmount(true);
                                                }
                                            }, className: "accountpages__form-field-001" }), isCustomAmount && walletAmountInput && (_jsx("button", { type: "button", onClick: () => {
                                                setWalletAmountInput("100");
                                                setIsCustomAmount(false);
                                            }, className: "accountpages__action-button-009", children: "\u2715" }))] })] }), _jsxs("button", { type: "button", onClick: () => {
                                const num = parseFloat(walletAmountInput.trim());
                                if (isNaN(num) || num <= 0) {
                                    setWalletTopupNotice({ text: "Please enter a valid amount greater than ₹0", type: "error" });
                                    return;
                                }
                                if (onAddMoneyToWallet) {
                                    onAddMoneyToWallet(num);
                                }
                                else {
                                    handleAddWalletCash();
                                }
                            }, className: "accountpages__action-button-010", children: [_jsx("span", { className: "accountpages__text-004", children: "\uD83D\uDC5B" }), _jsxs("span", { children: ["Add \u20B9", displayWalletAmount, " to Wallet"] }), _jsxs("svg", { className: "accountpages__icon-022", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("line", { x1: "5", y1: "12", x2: "19", y2: "12" }), _jsx("polyline", { points: "12 5 19 12 12 19" })] })] }), walletTopupNotice && (_jsx("div", { className: `accountpages__container-019 animate-slide-up ${walletTopupNotice.type === "success"
                                ? "accountpages__container-020"
                                : "accountpages__container-021"}`, children: walletTopupNotice.text })), _jsxs("div", { className: "accountpages__card-008", children: [_jsxs("button", { type: "button", onClick: () => setShowWalletTransactions(!showWalletTransactions), className: "accountpages__action-button-011", children: [_jsxs("div", { className: "accountpages__layout-026", children: [_jsx("span", { className: "accountpages__text-005", children: "\uD83D\uDCDC" }), _jsx("span", { className: "accountpages__text-006", children: "Recent Transactions" }), _jsx("span", { className: "accountpages__status-badge-003", children: walletData.transactions.length })] }), _jsx("span", { className: `accountpages__text-007 ${showWalletTransactions ? "accountpages__text-008" : ""}`, children: "\u25BC" })] }), showWalletTransactions && (_jsx("div", { className: "accountpages__container-022", children: walletData.transactions.length === 0 ? (_jsx("div", { className: "accountpages__container-023", children: "No wallet transactions yet. Add money above to top up your MohallShop Wallet." })) : (walletData.transactions.map((tx) => (_jsxs("div", { className: "accountpages__layout-027", children: [_jsxs("div", { className: "accountpages__layout-028", children: [_jsx("div", { className: `accountpages__layout-029 ${tx.type === "credit"
                                                            ? "accountpages__container-024"
                                                            : "accountpages__container-025"}`, children: tx.type === "credit" ? "↓" : "↑" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-026", children: tx.title }), _jsxs("div", { className: "accountpages__container-027", children: [tx.date, " \u2022 ", tx.description] })] })] }), _jsxs("span", { className: `accountpages__text-009 ${tx.type === "credit" ? "accountpages__text-010" : "accountpages__text-011"}`, children: [tx.type === "credit" ? "+" : "-", "\u20B9", tx.amount.toFixed(2)] })] }, tx.id)))) }))] })] })) })) : (
            /* ============================================================ */
            /* 2. DEDICATED SEPARATE FEATURE PAGE WITH BACK BUTTON          */
            /* ============================================================ */
            _jsxs("div", { className: "accountpages__container-028", children: [_jsxs("div", { className: "accountpages__layout-030", children: [_jsx("div", { className: "accountpages__layout-031", children: _jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__layout-026", children: _jsx("h1", { className: "accountpages__heading-007", children: info.title }) }), _jsx("p", { className: "accountpages__copy-006", children: info.subtitle })] }) }), _jsxs("div", { className: "accountpages__layout-032", children: [activeSection === "addresses" && (_jsxs("button", { type: "button", onClick: () => {
                                            setEditingAddr(null);
                                            setIsAddModalOpen(true);
                                        }, className: "accountpages__action-button-012", children: [_jsx("span", { className: "accountpages__text-012", children: "+" }), _jsx("span", { children: "Add New Address" })] })), activeSection === "profile" && user && (_jsx("div", { children: !isEditingProfile ? (_jsx("button", { type: "button", onClick: () => {
                                                setIsEditingProfile(true);
                                                setNameInput(user?.name || "");
                                                setMobileInput(user?.mobile ? user.mobile.replace(/^\+91/, "").trim() : "");
                                                setEmailInput(user?.email || "");
                                                setAvatarInput(user?.avatar || "");
                                                setGenderInput(user?.gender || "Male");
                                                setDobInput(user?.dob || "");
                                                setAltPhoneInput(user?.altPhone || "");
                                                setLanguageInput(user?.language || "English");
                                                setCityInput(user?.city || "");
                                                setValidationErrors({});
                                            }, className: "accountpages__action-button-013", children: _jsx("span", { children: "Edit Profile" }) })) : (_jsx("button", { type: "button", onClick: () => {
                                                setIsEditingProfile(false);
                                                setValidationErrors({});
                                            }, className: "accountpages__action-button-014", children: "\u2715 Cancel" })) }))] })] }), _jsx("div", { className: "accountpages__container-029", children: !user && activeSection !== "help" && activeSection !== "faq" && activeSection !== "seller" ? (_jsxs("div", { className: "accountpages__container-030", children: [_jsx("div", { className: "accountpages__layout-033", children: "\uD83D\uDD12" }), _jsxs("h3", { className: "accountpages__heading-008", children: ["Sign in to View ", info.title] }), _jsxs("p", { className: "accountpages__copy-002", children: ["Please log in to your MohallShop account to access and manage your ", info.title.toLowerCase(), "."] }), onGoLogin && (_jsx("button", { type: "button", onClick: onGoLogin, className: "accountpages__action-button-015", children: "Login / Register Now \u2192" }))] })) : (_jsxs(_Fragment, { children: [activeSection === "profile" && (_jsxs("div", { className: "accountpages__container-031", children: [_jsxs("div", { className: "accountpages__layout-034", children: [_jsx("div", { className: "accountpages__layout-035", children: (isEditingProfile ? avatarInput : user?.avatar) ? (_jsx("img", { src: isEditingProfile ? avatarInput : user?.avatar, alt: "Profile Avatar", className: "accountpages__image-001" })) : (_jsx("span", { children: nameInput
                                                            ? nameInput.charAt(0).toUpperCase()
                                                            : user?.name
                                                                ? user.name.charAt(0).toUpperCase()
                                                                : "B" })) }), _jsxs("div", { className: "accountpages__container-032", children: [_jsx("div", { className: "accountpages__container-033", children: "Profile Photo" }), _jsx("div", { className: "accountpages__container-034", children: isEditingProfile
                                                                ? "Upload personal photo (JPG, PNG under 3MB)"
                                                                : "Your profile picture displayed across MohallShop" }), isEditingProfile && (_jsxs("div", { className: "accountpages__layout-036", children: [_jsx("input", { type: "file", ref: fileInputRef, accept: "image/*", onChange: handlePhotoUpload, className: "accountpages__form-field-002" }), _jsx("button", { type: "button", onClick: () => fileInputRef.current?.click(), className: "accountpages__action-button-016", children: "\uD83D\uDCF7 Change Photo" }), avatarInput && (_jsx("button", { type: "button", onClick: () => setAvatarInput(""), className: "accountpages__danger-button-002", children: "Remove" }))] })), validationErrors.avatar && (_jsxs("p", { className: "accountpages__copy-007", children: ["\u26A0 ", validationErrors.avatar] }))] })] }), !isEditingProfile ? (_jsxs("div", { className: "accountpages__container-035", children: [_jsxs("div", { className: "accountpages__grid-003", children: [_jsxs("div", { className: "accountpages__card-009", children: [_jsx("div", { className: "accountpages__container-036", children: "Full Name" }), _jsx("div", { className: "accountpages__container-037", children: _jsx("span", { children: user?.name || (user?.email ? user.email.split("@")[0] : "Not added") }) })] }), _jsxs("div", { className: "accountpages__card-009", children: [_jsxs("div", { className: "accountpages__layout-037", children: [_jsx("div", { className: "accountpages__container-036", children: "Mobile Number (Primary)" }), _jsx("span", { className: "accountpages__status-badge-004", children: "\u2713 Verified" })] }), _jsx("div", { className: "accountpages__container-038", children: user?.mobile ? (_jsx("span", { children: user.mobile.startsWith("+91") ? user.mobile : `+91 ${user.mobile}` })) : (_jsx("span", { className: "accountpages__text-013", children: "Add mobile number" })) })] })] }), _jsxs("div", { className: "accountpages__grid-003", children: [_jsxs("div", { className: "accountpages__card-009", children: [_jsx("div", { className: "accountpages__container-036", children: "Email Address" }), _jsx("div", { className: "accountpages__container-037", children: _jsx("span", { className: "accountpages__text-001", children: user?.email || "No email added" }) })] }), _jsxs("div", { className: "accountpages__card-009", children: [_jsx("div", { className: "accountpages__container-036", children: "WhatsApp / Alternate Mobile" }), _jsx("div", { className: "accountpages__container-038", children: user?.altPhone ? (_jsx("span", { children: user.altPhone.startsWith("+91") ? user.altPhone : `+91 ${user.altPhone}` })) : (_jsx("span", { className: "accountpages__text-013", children: "Not added" })) })] })] }), _jsxs("div", { className: "accountpages__grid-003", children: [_jsxs("div", { className: "accountpages__card-009", children: [_jsx("div", { className: "accountpages__container-036", children: "Gender" }), _jsx("div", { className: "accountpages__container-038", children: _jsx("span", { children: user?.gender || "Not specified" }) })] }), _jsxs("div", { className: "accountpages__card-009", children: [_jsx("div", { className: "accountpages__container-036", children: "Date of Birth" }), _jsx("div", { className: "accountpages__container-038", children: _jsx("span", { children: user?.dob ? new Date(user.dob).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Not specified" }) })] })] }), _jsxs("div", { className: "accountpages__grid-003", children: [_jsxs("div", { className: "accountpages__card-009", children: [_jsx("div", { className: "accountpages__container-036", children: "Preferred Language" }), _jsx("div", { className: "accountpages__container-038", children: _jsx("span", { children: user?.language || "English" }) })] }), _jsxs("div", { className: "accountpages__card-009", children: [_jsx("div", { className: "accountpages__container-036", children: "Current City / Locality" }), _jsx("div", { className: "accountpages__container-037", children: _jsx("span", { className: "accountpages__text-001", children: user?.city || (deliveryAddress ? deliveryAddress.split(",")[0] : "Bhopal, MP") }) })] })] }), _jsxs("div", { className: "accountpages__layout-038", children: [_jsxs("div", { children: [_jsx("div", { className: "accountpages__container-039", children: "Verified MohallShop Shopper" }), _jsx("div", { className: "accountpages__container-040", children: "Standard Member \u2022 Account active & verified" })] }), _jsx("span", { className: "accountpages__status-badge-005", children: "Active" })] })] })) : (
                                        /* EDIT MODE WITH FORM & REAL-TIME VALIDATIONS */
                                        _jsxs("form", { onSubmit: handleSaveProfile, className: "accountpages__form-001", children: [_jsxs("div", { className: "accountpages__grid-004", children: [_jsxs("div", { children: [_jsxs("label", { htmlFor: "edit-profile-name", className: "accountpages__field-label-001", children: ["Full Name ", _jsx("span", { className: "accountpages__text-014", children: "*" })] }), _jsx("input", { id: "edit-profile-name", type: "text", value: nameInput, onChange: (e) => {
                                                                        setNameInput(e.target.value);
                                                                        if (validationErrors.name) {
                                                                            setValidationErrors((prev) => {
                                                                                const next = { ...prev };
                                                                                delete next.name;
                                                                                return next;
                                                                            });
                                                                        }
                                                                    }, className: `accountpages__form-field-003 ${validationErrors.name
                                                                        ? "accountpages__form-field-004"
                                                                        : "accountpages__form-field-005"}`, placeholder: "Enter your full name" }), validationErrors.name && (_jsxs("p", { className: "accountpages__copy-008", children: ["\u26A0 ", validationErrors.name] }))] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "edit-profile-mobile", className: "accountpages__field-label-001", children: ["Primary Mobile Number ", _jsx("span", { className: "accountpages__text-014", children: "*" })] }), _jsxs("div", { className: "accountpages__container-041", children: [_jsx("span", { className: "accountpages__text-015", children: "+91" }), _jsx("input", { id: "edit-profile-mobile", type: "tel", maxLength: 10, value: mobileInput, onChange: (e) => {
                                                                                setMobileInput(e.target.value.replace(/\D/g, "").slice(0, 10));
                                                                                if (validationErrors.mobile) {
                                                                                    setValidationErrors((prev) => {
                                                                                        const next = { ...prev };
                                                                                        delete next.mobile;
                                                                                        return next;
                                                                                    });
                                                                                }
                                                                            }, className: `accountpages__form-field-006 ${validationErrors.mobile
                                                                                ? "accountpages__form-field-004"
                                                                                : "accountpages__form-field-005"}`, placeholder: "10-digit mobile number" })] }), validationErrors.mobile && (_jsxs("p", { className: "accountpages__copy-008", children: ["\u26A0 ", validationErrors.mobile] }))] })] }), _jsxs("div", { className: "accountpages__grid-004", children: [_jsxs("div", { children: [_jsx("label", { className: "accountpages__field-label-002", children: "Email Address" }), _jsx("input", { type: "email", value: emailInput, onChange: (e) => {
                                                                        setEmailInput(e.target.value);
                                                                        if (validationErrors.email) {
                                                                            setValidationErrors((prev) => {
                                                                                const next = { ...prev };
                                                                                delete next.email;
                                                                                return next;
                                                                            });
                                                                        }
                                                                    }, className: `accountpages__form-field-007 ${validationErrors.email
                                                                        ? "accountpages__form-field-004"
                                                                        : "accountpages__form-field-005"}`, placeholder: "name@example.com" }), validationErrors.email && (_jsxs("p", { className: "accountpages__copy-008", children: ["\u26A0 ", validationErrors.email] }))] }), _jsxs("div", { children: [_jsx("label", { className: "accountpages__field-label-002", children: "WhatsApp / Alternate Mobile (Optional)" }), _jsxs("div", { className: "accountpages__container-041", children: [_jsx("span", { className: "accountpages__text-015", children: "+91" }), _jsx("input", { type: "tel", maxLength: 10, value: altPhoneInput, onChange: (e) => {
                                                                                setAltPhoneInput(e.target.value.replace(/\D/g, "").slice(0, 10));
                                                                                if (validationErrors.altPhone) {
                                                                                    setValidationErrors((prev) => {
                                                                                        const next = { ...prev };
                                                                                        delete next.altPhone;
                                                                                        return next;
                                                                                    });
                                                                                }
                                                                            }, className: "accountpages__form-field-008", placeholder: "For delivery updates & alerts" })] }), validationErrors.altPhone && (_jsxs("p", { className: "accountpages__copy-008", children: ["\u26A0 ", validationErrors.altPhone] }))] })] }), _jsxs("div", { className: "accountpages__grid-004", children: [_jsxs("div", { children: [_jsx("label", { className: "accountpages__field-label-003", children: "Gender" }), _jsx("div", { className: "accountpages__grid-005", children: ["Male", "Female", "Other"].map((g) => (_jsx("button", { type: "button", onClick: () => setGenderInput(g), className: `accountpages__action-button-017 ${genderInput === g
                                                                            ? "accountpages__action-button-007"
                                                                            : "accountpages__action-button-018"}`, children: g }, g))) })] }), _jsxs("div", { children: [_jsx("label", { className: "accountpages__field-label-002", children: "Date of Birth" }), _jsx("input", { type: "date", value: dobInput, max: new Date().toISOString().split("T")[0], onChange: (e) => setDobInput(e.target.value), className: "accountpages__form-field-009" })] })] }), _jsxs("div", { className: "accountpages__grid-004", children: [_jsxs("div", { children: [_jsx("label", { className: "accountpages__field-label-003", children: "Preferred Language" }), _jsx("div", { className: "accountpages__grid-005", children: ["English", "हिन्दी", "Hinglish"].map((lang) => (_jsx("button", { type: "button", onClick: () => setLanguageInput(lang), className: `accountpages__action-button-017 ${languageInput === lang
                                                                            ? "accountpages__action-button-007"
                                                                            : "accountpages__action-button-018"}`, children: lang }, lang))) })] }), _jsxs("div", { children: [_jsx("label", { className: "accountpages__field-label-002", children: "Current City / Locality" }), _jsx("input", { type: "text", value: cityInput, onChange: (e) => setCityInput(e.target.value), placeholder: "e.g. Bhopal, Indore, Delhi NCR", className: "accountpages__form-field-010" })] })] }), _jsxs("div", { className: "accountpages__layout-039", children: [_jsxs("button", { type: "submit", className: "accountpages__action-button-019", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: "Save Changes" })] }), _jsx("button", { type: "button", onClick: () => {
                                                                setIsEditingProfile(false);
                                                                setValidationErrors({});
                                                            }, className: "accountpages__action-button-020", children: "Cancel" })] })] }))] })), activeSection === "addresses" && (_jsxs("div", { className: "accountpages__container-042", children: [addresses.length > 0 && (_jsx("div", { className: "accountpages__layout-040", children: _jsxs("span", { className: "accountpages__text-016", children: ["Saved Locations (", addresses.length, ")"] }) })), notice && (_jsxs("div", { className: "accountpages__layout-041 animate-fade-in", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: notice })] })), loadingAddresses ? (_jsxs("div", { className: "accountpages__card-010", children: [_jsx("div", { className: "accountpages__pill-004" }), _jsx("div", { className: "accountpages__container-043", children: "Loading saved addresses..." })] })) : addresses.length === 0 ? (_jsxs("div", { className: "accountpages__card-011", children: [_jsx("div", { className: "accountpages__layout-042", children: "\uD83D\uDCCD" }), _jsx("h3", { className: "accountpages__heading-009", children: "No Saved Addresses Yet" }), _jsx("p", { className: "accountpages__copy-009", children: "Add your address using interactive map or live GPS for 15-minute instant delivery." }), _jsx("button", { type: "button", onClick: () => {
                                                        setEditingAddr(null);
                                                        setIsAddModalOpen(true);
                                                    }, className: "accountpages__action-button-021", children: "+ Add Delivery Address" })] })) : (
                                        /* List of Saved Addresses */
                                        _jsx("div", { className: "accountpages__container-044", children: addresses.map((addr) => {
                                                const isDef = Boolean(addr.is_default || addr.isDefault);
                                                const displayTag = addr.tag || "Home";
                                                const tagEmoji = displayTag === "Work" ? "💼" : displayTag === "Other" ? "📍" : "🏠";
                                                const fullText = addr.complete_address ||
                                                    addr.formatted_address ||
                                                    `${addr.house || ""}${addr.street ? `, ${addr.street}` : ""}${addr.area ? `, ${addr.area}` : ""}${addr.city ? `, ${addr.city}` : ""}${addr.pincode ? ` - ${addr.pincode}` : ""}`.replace(/^,\s*/, "");
                                                return (_jsxs("div", { className: `accountpages__card-012 ${isDef
                                                        ? "accountpages__container-045"
                                                        : "accountpages__container-046"}`, children: [_jsxs("div", { className: "accountpages__container-047", children: [_jsxs("div", { className: "accountpages__layout-043", children: [_jsxs("span", { className: "accountpages__status-badge-006", children: [tagEmoji, " ", displayTag] }), isDef && (_jsx("span", { className: "accountpages__status-badge-007", children: "Default Delivery Address" })), (addr.receiver_name || addr.name) && (_jsxs("span", { className: "accountpages__text-017", children: [addr.receiver_name || addr.name, (addr.receiver_phone || addr.phone) ? ` (${addr.receiver_phone || addr.phone})` : ""] }))] }), _jsx("div", { className: "accountpages__container-048", children: fullText })] }), _jsxs("div", { className: "accountpages__layout-044", children: [_jsxs("button", { type: "button", onClick: () => {
                                                                        setEditingAddr(addr);
                                                                        setIsAddModalOpen(true);
                                                                    }, className: "accountpages__action-button-022", title: "Edit address", children: [_jsx("span", { children: "\u270F\uFE0F" }), _jsx("span", { children: "Edit" })] }), !isDef && addr.id && (_jsx("button", { type: "button", onClick: () => handleSetDefaultAddress(addr.id), className: "accountpages__action-button-023", children: "Set as Default" })), addr.id && (_jsx("button", { type: "button", onClick: () => handleDeleteAddress(addr.id), className: "accountpages__danger-button-003", title: "Delete address", children: "\uD83D\uDDD1\uFE0F" }))] })] }, addr.id || Math.random()));
                                            }) }))] })), activeSection === "orders" && (_jsxs("div", { className: "accountpages__container-049", children: [_jsxs("div", { className: "accountpages__layout-045", children: [_jsxs("div", { className: "accountpages__container-004", children: [_jsxs("h3", { className: "accountpages__heading-010", children: ["Past Orders History (", orders.length, ")"] }), _jsx("p", { className: "accountpages__copy-010", children: "Sorted newest first with complete status and tracking" })] }), _jsxs("button", { type: "button", onClick: reloadOrders, className: "accountpages__action-button-024", children: [_jsx("span", { children: "\uD83D\uDD04" }), _jsx("span", { children: "Refresh" })] })] }), loadingOrders ? (_jsx("div", { className: "accountpages__container-050", children: "Loading your order history from database..." })) : orders.length > 0 ? (_jsx("div", { className: "accountpages__container-035", children: orders.map((order) => {
                                                const items = Array.isArray(order.items) ? order.items : [];
                                                const totalItemCount = items.reduce((acc, it) => acc + (Number(it.quantity || it.qty) || 1), 0);
                                                const orderNum = order.order_number || `MM-2026-${order.id}`;
                                                const formattedDate = (() => {
                                                    try {
                                                        const d = new Date(order.created_at);
                                                        if (isNaN(d.getTime()))
                                                            return String(order.created_at);
                                                        return (d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) +
                                                            ", " +
                                                            d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }));
                                                    }
                                                    catch {
                                                        return String(order.created_at);
                                                    }
                                                })();
                                                const statusConfig = (() => {
                                                    const s = (order.order_status || "placed").toLowerCase();
                                                    if (s === "delivered") {
                                                        return { bg: "bg-[#DCFCE7] text-[#16A34A] border-emerald-200", icon: "✓", label: "Delivered" };
                                                    }
                                                    if (s === "cancelled") {
                                                        return { bg: "bg-red-50 text-red-600 border-red-200", icon: "✕", label: "Cancelled" };
                                                    }
                                                    if (s === "out_for_delivery" || s === "out for delivery") {
                                                        return { bg: "bg-[#EFF6FF] text-[#2563EB] border-blue-200", icon: "🚴", label: "On the way" };
                                                    }
                                                    if (s === "ready" || s === "preparing") {
                                                        return { bg: "bg-[#FEF3C7] text-[#D97706] border-amber-200", icon: "⏳", label: "Packing" };
                                                    }
                                                    return { bg: "bg-[#EDE9FE] text-[#5B21F5] border-[#DDD6FE]", icon: "⚡", label: "Placed" };
                                                })();
                                                return (_jsxs("div", { className: "accountpages__card-013", children: [_jsxs("div", { className: "accountpages__layout-046", children: [_jsxs("div", { className: "accountpages__container-011", children: [_jsxs("div", { className: "accountpages__layout-047", children: [_jsx("span", { className: "accountpages__text-018", children: "\uD83D\uDCE6" }), _jsxs("span", { children: ["Order #", orderNum] })] }), _jsxs("div", { className: "accountpages__container-051", children: ["Placed on ", formattedDate] })] }), _jsxs("span", { className: `accountpages__status-badge-008 ${statusConfig.bg}`, children: [_jsx("span", { children: statusConfig.icon }), _jsx("span", { children: statusConfig.label })] })] }), _jsxs("div", { className: "accountpages__container-052", children: [_jsx("div", { className: "accountpages__layout-048", children: _jsxs("span", { children: ["Ordered Items (", totalItemCount || items.length || 1, " ", (totalItemCount || items.length || 1) === 1 ? "item" : "items", ")"] }) }), _jsxs("div", { className: "accountpages__container-053", children: [items.length > 0 ? (items.slice(0, 4).map((it, idx) => {
                                                                            const itName = it.product_name || it.name || "Item";
                                                                            const itQty = Number(it.quantity || it.qty) || 1;
                                                                            const itPrice = Number(it.price || it.unit_price) || 0;
                                                                            const itTotal = (itPrice * itQty) || Number(it.total) || 0;
                                                                            return (_jsxs("div", { className: "accountpages__layout-049", children: [_jsxs("div", { className: "accountpages__layout-050", children: [_jsxs("span", { className: "accountpages__text-019", children: [itQty, "x"] }), _jsx("span", { className: "accountpages__text-020", title: itName, children: itName })] }), _jsxs("span", { className: "accountpages__text-021", children: ["\u20B9", itTotal || itPrice] })] }, idx));
                                                                        })) : (_jsx("div", { className: "accountpages__container-054", children: "Grocery essentials" })), items.length > 4 && (_jsxs("div", { className: "accountpages__container-055", children: ["+", items.length - 4, " more", " ", items.length - 4 === 1 ? "item" : "items"] }))] })] }), _jsxs("div", { className: "accountpages__layout-051", children: [_jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__layout-052", children: _jsxs("span", { children: ["\u20B9", order.total] }) }), _jsxs("div", { className: "accountpages__layout-053", children: [_jsx("span", { className: "accountpages__text-022", children: order.payment_method || "UPI" }), _jsx("span", { children: "\u00B7" }), _jsx("span", { className: "accountpages__text-023", children: order.payment_status || "paid" })] })] }), _jsxs("div", { className: "accountpages__layout-054", children: [onTrackOrder &&
                                                                            (order.order_status || "").toLowerCase() !== "delivered" &&
                                                                            (order.order_status || "").toLowerCase() !== "cancelled" && (_jsxs("button", { type: "button", onClick: () => {
                                                                                try {
                                                                                    window.__MOHALLA_ACTIVE_ORDER__ = order;
                                                                                }
                                                                                catch { }
                                                                                onTrackOrder(order.id);
                                                                            }, className: "accountpages__action-button-025", children: [_jsx("span", { children: "\uD83D\uDDFA\uFE0F" }), _jsx("span", { children: "Track" })] })), _jsxs("button", { type: "button", onClick: () => {
                                                                                try {
                                                                                    window.__MOHALLA_ACTIVE_ORDER__ = order;
                                                                                }
                                                                                catch { }
                                                                                if (onViewOrderDetails) {
                                                                                    onViewOrderDetails(order.id);
                                                                                }
                                                                                else {
                                                                                    setSelectedOrderModal(order);
                                                                                }
                                                                            }, className: "accountpages__action-button-026", children: [_jsx("span", { children: "View Details" }), _jsx("span", { children: "\u2192" })] })] })] })] }, order.id));
                                            }) })) : (_jsxs("div", { className: "accountpages__container-056", children: [_jsx("div", { className: "accountpages__container-057", children: "\uD83D\uDCE6" }), _jsx("div", { className: "accountpages__container-058", children: "No orders placed yet" }), _jsx("p", { className: "accountpages__copy-011", children: "When you place an order with your local store, full order receipts and live GPS tracking will appear here." }), _jsx("button", { type: "button", onClick: onBack, className: "accountpages__action-button-027", children: "Browse Local Shops Now \u2192" })] })), selectedOrderModal && (_jsx(OrderDetailModal, { order: selectedOrderModal, onClose: () => setSelectedOrderModal(null), onTrackOrder: (id) => {
                                                setSelectedOrderModal(null);
                                                if (onTrackOrder)
                                                    onTrackOrder(id);
                                            }, onOrderUpdated: reloadOrders }))] })), activeSection === "basket" && (_jsx("div", { children: cartItems.length ? (_jsxs("div", { className: "accountpages__container-059", children: [_jsx("div", { className: "accountpages__container-060", children: "Items currently in your shopping basket:" }), cartItems.map((item) => (_jsxs("div", { className: "accountpages__layout-055", children: [_jsxs("div", { children: [_jsx("div", { className: "accountpages__container-061", children: item.name }), _jsxs("div", { className: "accountpages__container-043", children: ["Quantity: ", item.qty] })] }), _jsxs("div", { className: "accountpages__container-062", children: ["\u20B9", item.price * item.qty] })] }, item.name)))] })) : (_jsxs("div", { className: "accountpages__container-063", children: [_jsx("div", { className: "accountpages__container-064", children: "\uD83D\uDECD\uFE0F" }), _jsx("div", { className: "accountpages__container-065", children: "Your basket is empty" }), _jsx("div", { className: "accountpages__container-066", children: "Save regular grocery items here for 1-click repeat orders." })] })) })), activeSection === "favourites" && (_jsxs("div", { className: "accountpages__container-042", children: [_jsx("div", { className: "accountpages__container-067", children: "Your favorite and daily essential items:" }), [
                                            {
                                                name: "Amul Taaza Fresh Toned Milk 1L",
                                                price: 54,
                                                shop: "Gupta Dairy",
                                                emoji: "🥛",
                                            },
                                            {
                                                name: "Aashirvaad Shudh Chakki Atta 5kg",
                                                price: 245,
                                                shop: "Ramesh Kirana Store",
                                                emoji: "🌾",
                                            },
                                            {
                                                name: "Tata Salt Vacuum Evaporated 1kg",
                                                price: 28,
                                                shop: "Ramesh Kirana Store",
                                                emoji: "🧂",
                                            },
                                            {
                                                name: "Farm Fresh Desi Tomatoes 1kg",
                                                price: 38,
                                                shop: "Sharma Sabzi Bhandar",
                                                emoji: "🍅",
                                            },
                                        ].map((item) => (_jsxs("div", { className: "accountpages__layout-056", children: [_jsxs("div", { className: "accountpages__layout-057", children: [_jsx("span", { className: "accountpages__text-024", children: item.emoji }), _jsxs("div", { children: [_jsx("div", { className: "accountpages__container-061", children: item.name }), _jsxs("div", { className: "accountpages__container-043", children: [item.shop, " \u00B7 ", _jsxs("b", { className: "accountpages__b-001", children: ["\u20B9", item.price] })] })] })] }), _jsx("button", { type: "button", onClick: () => {
                                                        onAddToCart?.({
                                                            name: item.name,
                                                            price: item.price,
                                                            shop: item.shop || "Mohalla Store",
                                                            emoji: item.emoji || "🛍️",
                                                            img: "",
                                                        });
                                                        setNotice(`Added "${item.name}" to cart!`);
                                                        setTimeout(() => setNotice(""), 3000);
                                                    }, className: "accountpages__action-button-028", children: "ADD +" })] }, item.name))), notice && (_jsxs("div", { className: "accountpages__container-068", children: ["\u2713 ", notice] }))] })), activeSection === "udhar" && (_jsxs("div", { className: "accountpages__container-069", children: [_jsx("div", { className: "accountpages__container-070", children: "\uD83D\uDCD6" }), _jsx("h3", { className: "accountpages__heading-011", children: "Your Digital Khata is Clear (\u20B90 Pending)" }), _jsx("p", { className: "accountpages__copy-012", children: "Credit records from your neighborhood kirana shops are transparently synced here. Currently there are no unpaid dues." }), _jsxs("div", { className: "accountpages__container-071", children: [_jsxs("div", { className: "accountpages__layout-058", children: [_jsx("span", { children: "\u2713" }), " Verified Local Credit Score: Good"] }), _jsx("div", { className: "accountpages__container-072", children: "You are eligible for 15-day monthly credit at participating kirana stores." })] })] })), activeSection === "seller" && (_jsx("div", { className: "accountpages__container-073", children: _jsxs("div", { className: "accountpages__container-074", children: [_jsxs("div", { className: "accountpages__layout-059", children: [_jsx("div", { className: "accountpages__layout-060", children: "\uD83C\uDFEA" }), _jsxs("div", { children: [_jsx("div", { className: "accountpages__pill-005", children: "Official Seller Partner" }), _jsx("div", { className: "accountpages__container-075", children: "Bring Your Store Online On MohallaShop" }), _jsx("p", { className: "accountpages__copy-013", children: "Reach local customers, manage incoming orders seamlessly, and grow your neighborhood store digitally." })] })] }), _jsxs("div", { className: "accountpages__grid-006", children: [_jsxs("div", { className: "accountpages__card-014", children: [_jsx("span", { className: "accountpages__text-025", children: "\u2713" }), _jsx("span", { children: "Reach Local Neighborhood Customers" })] }), _jsxs("div", { className: "accountpages__card-014", children: [_jsx("span", { className: "accountpages__text-025", children: "\u2713" }), _jsx("span", { children: "Daily Direct Bank Settlements" })] }), _jsxs("div", { className: "accountpages__card-014", children: [_jsx("span", { className: "accountpages__text-025", children: "\u2713" }), _jsx("span", { children: "Real-time Stock & Price Control" })] }), _jsxs("div", { className: "accountpages__card-014", children: [_jsx("span", { className: "accountpages__text-025", children: "\u2713" }), _jsx("span", { children: "9-Step Simple Guided Registration" })] })] }), _jsxs("div", { className: "accountpages__container-076", children: [_jsx("button", { type: "button", onClick: () => {
                                                            if (typeof window !== "undefined" && window.innerWidth >= 768) {
                                                                window.open("/seller", "_blank");
                                                                return;
                                                            }
                                                            if (onNavigateToSeller) {
                                                                onNavigateToSeller();
                                                            }
                                                            else {
                                                                window.location.pathname = "/seller";
                                                            }
                                                        }, className: "accountpages__action-button-029", children: _jsx("span", { children: "Open Seller Partner Page \u2192" }) }), _jsxs("div", { className: "accountpages__layout-061", children: [_jsx("span", { children: "Already registered? Sign in with Email OTP" }), _jsx("a", { href: "mailto:mohallashop2026@gmail.com", className: "accountpages__a-001", children: "mohallashop2026@gmail.com" })] })] })] }) })), activeSection === "security" && (_jsxs("div", { className: "accountpages__container-077", children: [notice && (_jsx("div", { className: "accountpages__container-078 animate-slide-up", children: notice })), _jsxs("div", { className: "accountpages__card-015", children: [_jsxs("div", { className: "accountpages__layout-062", children: [_jsxs("div", { className: "accountpages__layout-026", children: [_jsx("span", { className: "accountpages__text-026", children: "\uD83D\uDD10" }), _jsx("h3", { className: "accountpages__heading-012", children: "Login & Password" })] }), _jsx("span", { className: "accountpages__status-badge-009", children: "Protected" })] }), _jsxs("div", { className: "accountpages__container-079", children: [_jsxs("button", { type: "button", onClick: () => setShowPasswordChangeForm(!showPasswordChangeForm), className: "accountpages__action-button-030", children: [_jsxs("div", { className: "accountpages__layout-028", children: [_jsx("div", { className: "accountpages__layout-063", children: "\uD83D\uDD11" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-033", children: "Change Password" }), _jsx("div", { className: "accountpages__container-080", children: "Update your login password and security credentials" })] })] }), _jsx("span", { className: `accountpages__text-027 ${showPasswordChangeForm ? "accountpages__text-008" : ""}`, children: "\u25BC" })] }), showPasswordChangeForm && (_jsxs("form", { onSubmit: handleSaveNewPassword, className: "accountpages__form-002 animate-slide-up", children: [_jsxs("div", { children: [_jsx("label", { className: "accountpages__field-label-004", children: "Current Password" }), _jsx("input", { type: showPasswordsText ? "text" : "password", required: true, value: currentPasswordInput, onChange: (e) => setCurrentPasswordInput(e.target.value), placeholder: "Enter current password", className: "accountpages__form-field-011" })] }), _jsxs("div", { children: [_jsx("label", { className: "accountpages__field-label-004", children: "New Password (min 6 characters)" }), _jsx("input", { type: showPasswordsText ? "text" : "password", required: true, minLength: 6, value: newPasswordInput, onChange: (e) => setNewPasswordInput(e.target.value), placeholder: "Enter new strong password", className: "accountpages__form-field-011" })] }), _jsxs("div", { children: [_jsx("label", { className: "accountpages__field-label-004", children: "Confirm New Password" }), _jsx("input", { type: showPasswordsText ? "text" : "password", required: true, minLength: 6, value: confirmPasswordInput, onChange: (e) => setConfirmPasswordInput(e.target.value), placeholder: "Re-enter new password", className: "accountpages__form-field-011" })] }), _jsxs("div", { className: "accountpages__layout-064", children: [_jsxs("label", { className: "accountpages__field-label-005", children: [_jsx("input", { type: "checkbox", checked: showPasswordsText, onChange: (e) => setShowPasswordsText(e.target.checked), className: "accountpages__form-field-012" }), _jsx("span", { children: "Show passwords" })] }), _jsxs("div", { className: "accountpages__layout-026", children: [_jsx("button", { type: "button", onClick: () => setShowPasswordChangeForm(false), className: "accountpages__action-button-031", children: "Cancel" }), _jsx("button", { type: "submit", className: "accountpages__action-button-032", children: "Save Password" })] })] })] }))] }), _jsxs("div", { className: "accountpages__layout-065", children: [_jsxs("div", { className: "accountpages__layout-031", children: [_jsx("div", { className: `accountpages__layout-066 ${twoFactorEnabled
                                                                        ? (twoFactorMethod === "whatsapp" ? "accountpages__container-024" : "accountpages__container-081")
                                                                        : "accountpages__container-082"}`, children: twoFactorEnabled ? (twoFactorMethod === "whatsapp" ? "💬" : "✉️") : "🛡️" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsxs("div", { className: "accountpages__layout-067", children: [_jsx("span", { className: "accountpages__text-028", children: "Two-Step Verification (2FA)" }), _jsx("span", { className: `accountpages__status-badge-010 ${twoFactorEnabled
                                                                                        ? (twoFactorMethod === "whatsapp" ? "accountpages__text-029" : "accountpages__text-030")
                                                                                        : "accountpages__text-031"}`, children: twoFactorEnabled ? (twoFactorMethod === "whatsapp" ? "ON · WhatsApp" : "ON · SMS") : "OFF" })] }), _jsx("div", { className: "accountpages__container-083", children: twoFactorEnabled
                                                                                ? (twoFactorMethod === "whatsapp"
                                                                                    ? `Protected via WhatsApp OTP verification (+91 ${user?.mobile || "8889025716"})`
                                                                                    : `Protected via SMS Text OTP verification (+91 ${user?.mobile || "8889025716"})`)
                                                                                : "Require WhatsApp or SMS OTP verification on every new login" }), twoFactorEnabled && (_jsx("button", { type: "button", onClick: handleOpen2FAModal, className: "accountpages__action-button-033", children: "Change Method (WhatsApp / SMS) \u2192" }))] })] }), _jsx("button", { type: "button", role: "switch", "aria-checked": twoFactorEnabled, onClick: handleToggle2FA, className: `accountpages__action-button-034 ${twoFactorEnabled ? "accountpages__action-button-035" : "accountpages__action-button-036"}`, children: _jsx("div", { className: `accountpages__pill-006 ${twoFactorEnabled ? "accountpages__container-084" : "accountpages__container-085"}` }) })] }), _jsxs("div", { className: "accountpages__layout-068", children: [_jsxs("div", { className: "accountpages__layout-028", children: [_jsx("div", { className: "accountpages__layout-069", children: "\uD83D\uDC46" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-033", children: "Biometric / Screen Lock" }), _jsx("div", { className: "accountpages__container-086", children: "Unlock MohallShop using fingerprint, Face ID or device PIN" })] })] }), _jsx("button", { type: "button", role: "switch", "aria-checked": biometricEnabled, onClick: handleToggleBiometric, className: `accountpages__action-button-037 ${biometricEnabled ? "accountpages__action-button-035" : "accountpages__action-button-036"}`, children: _jsx("div", { className: `accountpages__pill-006 ${biometricEnabled ? "accountpages__container-087" : "accountpages__container-085"}` }) })] })] }), _jsxs("div", { className: "accountpages__card-015", children: [_jsxs("div", { className: "accountpages__layout-062", children: [_jsxs("div", { className: "accountpages__layout-026", children: [_jsx("span", { className: "accountpages__text-026", children: "\uD83D\uDCF1" }), _jsx("h3", { className: "accountpages__heading-012", children: "Login Activity & Devices" })] }), _jsxs("span", { className: "accountpages__text-032", children: [activeSessions.length, " Active Sessions"] })] }), _jsx("div", { className: "accountpages__container-079", children: activeSessions.map((session) => (_jsxs("div", { className: "accountpages__layout-070", children: [_jsxs("div", { className: "accountpages__layout-028", children: [_jsx("div", { className: "accountpages__card-016", children: session.icon }), _jsxs("div", { className: "accountpages__container-004", children: [_jsxs("div", { className: "accountpages__layout-067", children: [_jsx("span", { className: "accountpages__text-033", children: session.device }), session.isCurrent && (_jsxs("span", { className: "accountpages__status-badge-011 py-0.2", children: [_jsx("span", { className: "accountpages__status-badge-012" }), "This Device"] }))] }), _jsxs("div", { className: "accountpages__container-088", children: [session.location, " \u2022 ", session.time] })] })] }), !session.isCurrent && (_jsx("button", { type: "button", onClick: () => handleRevokeSession(session.id), className: "accountpages__danger-button-004", children: "Revoke" }))] }, session.id))) }), activeSessions.length > 1 && (_jsxs("button", { type: "button", onClick: handleSignOutOtherDevices, className: "accountpages__primary-button-001", children: [_jsx("span", { children: "\uD83D\uDEAA" }), _jsx("span", { children: "Sign Out of All Other Devices" })] }))] }), _jsxs("div", { className: "accountpages__card-015", children: [_jsxs("div", { className: "accountpages__layout-071", children: [_jsx("span", { className: "accountpages__text-026", children: "\uD83D\uDC41\uFE0F" }), _jsx("h3", { className: "accountpages__heading-012", children: "Privacy & Data Control" })] }), _jsxs("div", { className: "accountpages__layout-068", children: [_jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-033", children: "Personalized Neighborhood Deals" }), _jsx("div", { className: "accountpages__container-086", children: "Allow tailored discounts & shop recommendations based on orders" })] }), _jsx("button", { type: "button", role: "switch", "aria-checked": personalizedOffers, onClick: handleToggleOffers, className: `accountpages__action-button-037 ${personalizedOffers ? "accountpages__action-button-035" : "accountpages__action-button-036"}`, children: _jsx("div", { className: `accountpages__pill-006 ${personalizedOffers ? "accountpages__container-087" : "accountpages__container-085"}` }) })] }), _jsxs("button", { type: "button", onClick: handleDownloadMyData, className: "accountpages__action-button-030", children: [_jsxs("div", { className: "accountpages__layout-028", children: [_jsx("div", { className: "accountpages__layout-072", children: "\uD83D\uDCE5" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-033", children: "Download My Account Data" }), _jsx("div", { className: "accountpages__container-080", children: "Export your profile, addresses, orders and wallet activity (.JSON)" })] })] }), _jsx("span", { className: "accountpages__text-034", children: "Export \u2193" })] })] }), _jsxs("div", { className: "accountpages__container-089", children: [_jsxs("div", { className: "accountpages__layout-073", children: [_jsx("span", { className: "accountpages__text-005", children: "\u26A0\uFE0F" }), _jsx("h4", { className: "accountpages__heading-013", children: "Danger Zone" })] }), _jsxs("div", { className: "accountpages__layout-074", children: [_jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-090", children: "Delete Account" }), _jsx("div", { className: "accountpages__container-091", children: "Permanently erase profile, wallet cash & orders" })] }), _jsx("button", { type: "button", onClick: () => setShowDeleteAccountModal(true), className: "accountpages__danger-button-005", children: "Delete Account" })] })] }), show2FAModal && (_jsx("div", { className: "accountpages__overlay-001 animate-fade-in", children: _jsx("div", { className: "accountpages__card-017 animate-scale-up", children: twoFactorStep === "select" ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "accountpages__layout-075", children: [_jsxs("div", { className: "accountpages__layout-076", children: [_jsx("div", { className: "accountpages__layout-077", children: "\uD83D\uDEE1\uFE0F" }), _jsxs("div", { children: [_jsx("h3", { className: "accountpages__heading-014", children: "Two-Step Verification" }), _jsx("p", { className: "accountpages__copy-014", children: "Choose where to receive your login security OTP" })] })] }), _jsx("button", { type: "button", onClick: () => setShow2FAModal(false), className: "accountpages__action-button-038", children: "\u2715" })] }), _jsxs("div", { className: "accountpages__container-092", children: [_jsxs("div", { onClick: () => setSelectedMethodChoice("whatsapp"), className: `accountpages__layout-078 ${selectedMethodChoice === "whatsapp"
                                                                        ? "accountpages__container-093"
                                                                        : "accountpages__container-094"}`, children: [_jsxs("div", { className: "accountpages__layout-019", children: [_jsx("div", { className: "accountpages__layout-079", children: "\uD83D\uDCAC" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsxs("div", { className: "accountpages__layout-073", children: [_jsx("span", { className: "accountpages__text-028", children: "WhatsApp Message" }), _jsx("span", { className: "accountpages__status-badge-013", children: "Fastest" })] }), _jsxs("div", { className: "accountpages__container-095", children: ["Instant 6-digit code via WhatsApp to +91 ", user?.mobile || "8889025716"] })] })] }), _jsx("div", { className: `accountpages__pill-007 ${selectedMethodChoice === "whatsapp"
                                                                                ? "accountpages__container-096"
                                                                                : "accountpages__container-097"}`, children: selectedMethodChoice === "whatsapp" && (_jsx("span", { className: "accountpages__text-035", children: "\u2713" })) })] }), _jsxs("div", { onClick: () => setSelectedMethodChoice("sms"), className: `accountpages__layout-078 ${selectedMethodChoice === "sms"
                                                                        ? "accountpages__container-098"
                                                                        : "accountpages__container-099"}`, children: [_jsxs("div", { className: "accountpages__layout-019", children: [_jsx("div", { className: "accountpages__layout-080", children: "\u2709\uFE0F" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsxs("div", { className: "accountpages__layout-073", children: [_jsx("span", { className: "accountpages__text-028", children: "SMS Text Message" }), _jsx("span", { className: "accountpages__status-badge-014", children: "Cellular SMS" })] }), _jsxs("div", { className: "accountpages__container-095", children: ["Standard network SMS code to +91 ", user?.mobile || "8889025716"] })] })] }), _jsx("div", { className: `accountpages__pill-007 ${selectedMethodChoice === "sms"
                                                                                ? "accountpages__container-100"
                                                                                : "accountpages__container-097"}`, children: selectedMethodChoice === "sms" && (_jsx("span", { className: "accountpages__text-035", children: "\u2713" })) })] })] }), _jsxs("div", { className: "accountpages__layout-081", children: [_jsx("button", { type: "button", onClick: () => setShow2FAModal(false), className: "accountpages__action-button-039", children: "Cancel" }), _jsxs("button", { type: "button", onClick: handleProceedToOtp, className: `accountpages__action-button-040 ${selectedMethodChoice === "whatsapp"
                                                                        ? "accountpages__action-button-041"
                                                                        : "accountpages__action-button-042"}`, children: ["Continue with ", selectedMethodChoice === "whatsapp" ? "WhatsApp" : "SMS", " \u2192"] })] })] })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "accountpages__layout-075", children: [_jsxs("div", { className: "accountpages__layout-076", children: [_jsx("div", { className: `accountpages__layout-082 ${selectedMethodChoice === "whatsapp" ? "accountpages__container-101" : "accountpages__container-102"}`, children: selectedMethodChoice === "whatsapp" ? "💬" : "✉️" }), _jsxs("div", { children: [_jsxs("h3", { className: "accountpages__heading-014", children: ["Verify ", selectedMethodChoice === "whatsapp" ? "WhatsApp OTP" : "SMS Code"] }), _jsxs("p", { className: "accountpages__copy-014", children: ["Code sent to +91 ", user?.mobile || "8889025716"] })] })] }), _jsx("button", { type: "button", onClick: () => setShow2FAModal(false), className: "accountpages__action-button-038", children: "\u2715" })] }), _jsxs("div", { className: "accountpages__container-103", children: [_jsxs("div", { className: "accountpages__container-104", children: ["\uD83D\uDD12 Demo Verification Code: ", _jsx("b", { className: "accountpages__b-002", children: "1234" }), " (or any 4 digits)"] }), _jsxs("div", { children: [_jsx("label", { className: "accountpages__field-label-006", children: "Enter 4-Digit Code" }), _jsx("input", { type: "text", maxLength: 6, autoFocus: true, value: twoFactorOtpCode, onChange: (e) => {
                                                                                setTwoFactorOtpCode(e.target.value.replace(/\D/g, ""));
                                                                                setTwoFactorOtpError("");
                                                                            }, placeholder: "\u2022 \u2022 \u2022 \u2022", className: "accountpages__form-field-013" }), twoFactorOtpError && (_jsx("div", { className: "accountpages__container-105", children: twoFactorOtpError }))] })] }), _jsxs("div", { className: "accountpages__layout-081", children: [_jsx("button", { type: "button", onClick: () => setTwoFactorStep("select"), className: "accountpages__action-button-043", children: "\u2190 Back" }), _jsx("button", { type: "button", disabled: twoFactorVerifying || twoFactorOtpCode.length < 4, onClick: handleVerifyAndEnable2FA, className: `accountpages__action-button-040 ${twoFactorOtpCode.length >= 4 && !twoFactorVerifying
                                                                        ? "accountpages__action-button-044"
                                                                        : "accountpages__action-button-045"}`, children: twoFactorVerifying ? "Verifying..." : "Verify & Enable 2FA ✓" })] })] })) }) })), showDeleteAccountModal && (_jsx("div", { className: "accountpages__overlay-002", children: _jsxs("div", { className: "accountpages__card-018 animate-scale-up", children: [_jsx("div", { className: "accountpages__layout-083", children: "\u26A0\uFE0F" }), _jsxs("div", { className: "accountpages__container-106", children: [_jsx("h4", { className: "accountpages__heading-015", children: "Delete Account Permanently?" }), _jsx("p", { className: "accountpages__copy-015", children: "This action cannot be undone. You will immediately lose access to your MohallShop wallet balance, saved addresses, and active orders." })] }), _jsxs("div", { className: "accountpages__container-107", children: [_jsx("div", { children: "\u2022 Wallet balance will be forfeited" }), _jsx("div", { children: "\u2022 All saved addresses will be deleted" }), _jsx("div", { children: "\u2022 Past order invoices will no longer be accessible" })] }), _jsxs("div", { children: [_jsxs("label", { className: "accountpages__field-label-004", children: ["Type ", _jsx("span", { className: "accountpages__text-036", children: "DELETE" }), " to confirm:"] }), _jsx("input", { type: "text", value: deleteConfirmInput, onChange: (e) => setDeleteConfirmInput(e.target.value), placeholder: "DELETE", className: "accountpages__form-field-014" })] }), _jsxs("div", { className: "accountpages__layout-084", children: [_jsx("button", { type: "button", onClick: () => {
                                                                    setShowDeleteAccountModal(false);
                                                                    setDeleteConfirmInput("");
                                                                }, className: "accountpages__action-button-039", children: "Cancel" }), _jsx("button", { type: "button", disabled: deleteConfirmInput.trim().toUpperCase() !== "DELETE", onClick: handleConfirmDeleteAccount, className: `accountpages__action-button-046 ${deleteConfirmInput.trim().toUpperCase() === "DELETE"
                                                                    ? "accountpages__danger-button-006"
                                                                    : "accountpages__danger-button-007"}`, children: "Delete Permanently" })] })] }) }))] })), activeSection === "help" && (_jsxs("div", { className: "accountpages__container-077", children: [notice && (_jsx("div", { className: "accountpages__container-078 animate-slide-up", children: notice })), _jsx("div", { className: "accountpages__container-108", children: _jsxs("div", { className: "accountpages__layout-076", children: [_jsx("div", { className: "accountpages__layout-085", children: "\uD83C\uDFA7" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-109", children: "24x7 MohallShop Customer Helpline" }), _jsx("div", { className: "accountpages__container-034", children: "Instant support for orders, delivery, refunds & store inquiries" })] })] }) }), _jsxs("div", { className: "accountpages__grid-007", children: [_jsxs("a", { href: "https://wa.me/916263266817?text=Hi%20MohallShop%2C%20I%20need%20assistance%20with%20my%20order.", target: "_blank", rel: "noopener noreferrer", className: "accountpages__card-019", children: [_jsxs("div", { className: "accountpages__layout-028", children: [_jsx("div", { className: "accountpages__layout-086", children: "\uD83D\uDCAC" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-110", children: "WhatsApp Chat" }), _jsx("div", { className: "accountpages__container-111", children: "+91 6263266817 \u2022 Fast reply" })] })] }), _jsx("span", { className: "accountpages__text-037", children: "Chat \u2192" })] }), _jsxs("a", { href: "tel:+916263266817", className: "accountpages__card-020", children: [_jsxs("div", { className: "accountpages__layout-028", children: [_jsx("div", { className: "accountpages__layout-087", children: "\uD83D\uDCDE" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-110", children: "Toll-Free Call" }), _jsx("div", { className: "accountpages__container-111", children: "1800-MOHALLA / 6263266817" })] })] }), _jsx("span", { className: "accountpages__text-038", children: "Call \u2192" })] }), _jsxs("a", { href: "mailto:mohallashop2026@gmail.com?subject=MohallShop%20Support%20Request", className: "accountpages__card-021", children: [_jsxs("div", { className: "accountpages__layout-028", children: [_jsx("div", { className: "accountpages__layout-088", children: "\u2709\uFE0F" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-110", children: "Email Support" }), _jsx("div", { className: "accountpages__container-027", children: "mohallashop2026@gmail.com" })] })] }), _jsx("span", { className: "accountpages__text-039", children: "Email \u2192" })] }), _jsxs("button", { type: "button", onClick: () => {
                                                        setNotice("Connecting you to a MohallShop neighborhood support representative...");
                                                        setTimeout(() => setNotice(""), 4500);
                                                    }, className: "accountpages__action-button-047", children: [_jsxs("div", { className: "accountpages__layout-028", children: [_jsx("div", { className: "accountpages__layout-089", children: "\u26A1" }), _jsxs("div", { className: "accountpages__container-004", children: [_jsx("div", { className: "accountpages__container-110", children: "In-App Live Chat" }), _jsx("div", { className: "accountpages__container-111", children: "Average response < 2 min" })] })] }), _jsx("span", { className: "accountpages__text-038", children: "Start \u2192" })] })] }), _jsxs("div", { className: "accountpages__card-022", children: [_jsx("div", { className: "accountpages__container-033", children: "Frequently Asked Support Topics" }), _jsx("div", { className: "accountpages__layout-090", children: [
                                                        "Order delivery status",
                                                        "Cancel active order",
                                                        "Refund to MohallShop Wallet",
                                                        "Change delivery address",
                                                        "Damaged / wrong items",
                                                        "Store contact info",
                                                    ].map((topic) => (_jsx("button", { type: "button", onClick: () => {
                                                            setNotice(`Help guidance for "${topic}": Please contact helpline or initiate WhatsApp chat.`);
                                                            setTimeout(() => setNotice(""), 4000);
                                                        }, className: "accountpages__action-button-048", children: topic }, topic))) })] })] })), activeSection === "faq" && (_jsx("div", { className: "accountpages__container-112", children: faqs.map(([question, answer], index) => (_jsxs("button", { type: "button", onClick: () => setExpandedFaq(expandedFaq === index ? null : index), className: "accountpages__action-button-049", children: [_jsxs("div", { className: "accountpages__layout-091", children: [_jsx("span", { children: question }), _jsx("span", { className: "accountpages__text-040", children: expandedFaq === index ? "−" : "+" })] }), expandedFaq === index && (_jsx("p", { className: "accountpages__copy-016", children: answer }))] }, question))) }))] })) })] })), _jsx(AddAddressModal, { isOpen: isAddModalOpen, onClose: () => {
                    setIsAddModalOpen(false);
                    setEditingAddr(null);
                }, user: user, editingAddress: editingAddr, onSaveAddress: handleSaveAddress })] }));
}
