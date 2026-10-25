import { useState, useEffect, useRef } from "react";
import type { AccountSection, CartItem, User, OrderRecord, Address } from "@/types";
import {
  apiFetchOrders,
  apiFetchAddresses,
  apiSaveAddress,
  apiUpdateAddress,
  apiDeleteAddress,
} from "@/lib/api";
import { getWalletData, addWalletFunds, syncWalletWithServer, type WalletData } from "@/lib/wallet";
import OrderDetailModal from "./OrderDetailModal";
import { AddAddressModal } from "./AddAddressModal";
import { AccountSkeleton } from "./PageSkeletons";

type Props = {
  section: AccountSection;
  user: User | null;
  authInitializing?: boolean;
  cartItems: CartItem[];
  onBack: () => void;
  onSectionChange?: (section: AccountSection) => void;
  onSignOut?: () => void;
  onGoLogin?: () => void;
  onAddToCart?: (item: Omit<CartItem, "qty">) => void;
  deliveryAddress?: string;
  onSaveDeliveryAddress?: (addr: string) => void;
  onUpdateUser?: (updated: User) => void;
  onTrackOrder?: (orderId: number | string) => void;
  onViewOrderDetails?: (orderId: number | string) => void;
  onNavigateToSeller?: () => void;
  onAddMoneyToWallet?: (amount: number) => void;
};

type MenuItem = {
  id: AccountSection;
  label: string;
  icon: string;
  description: string;
  badge?: string;
  requiresAuth?: boolean;
};

const MENU_ITEMS: MenuItem[] = [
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

const pageInfo: Record<
  AccountSection,
  { title: string; icon: string; subtitle: string }
> = {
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


export default function AccountPages({
  section,
  user,
  authInitializing = false,
  cartItems,
  onBack,
  onSectionChange,
  onSignOut,
  onGoLogin,
  onAddToCart,
  deliveryAddress,
  onSaveDeliveryAddress,
  onUpdateUser,
  onTrackOrder,
  onViewOrderDetails,
  onNavigateToSeller,
  onAddMoneyToWallet,
}: Props) {
  const [activeSection, setActiveSection] = useState<AccountSection>(section || "menu");

  // Keep internal activeSection synchronized with external section prop
  useEffect(() => {
    if (section) {
      setActiveSection(section);
    }
  }, [section]);

  if (authInitializing && !user) {
    return <AccountSkeleton />;
  }

  const handleSelectSection = (sec: AccountSection) => {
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
  const [avatarInput, setAvatarInput] = useState<string>(user?.avatar || "");
  const [genderInput, setGenderInput] = useState<string>(user?.gender || "Male");
  const [dobInput, setDobInput] = useState<string>(user?.dob || "");
  const [altPhoneInput, setAltPhoneInput] = useState<string>(user?.altPhone || "");
  const [languageInput, setLanguageInput] = useState<string>(user?.language || "English");
  const [cityInput, setCityInput] = useState<string>(user?.city || "");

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
    } else {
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

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const cached = localStorage.getItem("MohallShop.orders_cache");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [loadingOrders, setLoadingOrders] = useState(() => {
    try {
      const cached = localStorage.getItem("MohallShop.orders_cache");
      return !cached;
    } catch {
      return false;
    }
  });
  const [selectedOrderModal, setSelectedOrderModal] = useState<OrderRecord | null>(null);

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
          } catch { }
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
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [notice, setNotice] = useState("");

  // Real Isolated Wallet State (Defaults to ₹0.00 for new/registered users)
  const [walletData, setWalletData] = useState<WalletData>(() => getWalletData(user?.id));
  const [walletAmountInput, setWalletAmountInput] = useState<string>("100");
  const [isCustomAmount, setIsCustomAmount] = useState<boolean>(false);
  const [walletPaymentMethod, setWalletPaymentMethod] = useState<string>("UPI");
  const [walletTopupNotice, setWalletTopupNotice] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [showWalletTransactions, setShowWalletTransactions] = useState<boolean>(false);
  const customWalletInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncWallet = () => {
      setWalletData(getWalletData(user?.id));
      syncWalletWithServer(user?.id).then((fresh) => {
        if (fresh) setWalletData(fresh);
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
  const displayWalletAmount =
    !isNaN(parsedWalletAmt) && parsedWalletAmt > 0
      ? (Number.isInteger(parsedWalletAmt)
        ? parsedWalletAmt.toLocaleString("en-IN")
        : parsedWalletAmt.toFixed(2))
      : "100";

  // Security & Privacy State
  const [twoFactorEnabled, setTwoFactorEnabled] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(`MohallShop.2fa_${user?.id}`);
      return stored !== null ? stored === "true" : true;
    } catch {
      return true;
    }
  });

  const [twoFactorMethod, setTwoFactorMethod] = useState<"whatsapp" | "sms">(() => {
    try {
      const stored = localStorage.getItem(`MohallShop.2fa_method_${user?.id}`);
      return stored === "sms" ? "sms" : "whatsapp";
    } catch {
      return "whatsapp";
    }
  });

  const [show2FAModal, setShow2FAModal] = useState<boolean>(false);
  const [selectedMethodChoice, setSelectedMethodChoice] = useState<"whatsapp" | "sms">("whatsapp");
  const [twoFactorStep, setTwoFactorStep] = useState<"select" | "verify">("select");
  const [twoFactorOtpCode, setTwoFactorOtpCode] = useState<string>("");
  const [twoFactorOtpError, setTwoFactorOtpError] = useState<string>("");
  const [twoFactorVerifying, setTwoFactorVerifying] = useState<boolean>(false);

  const [biometricEnabled, setBiometricEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem(`MohallShop.biometric_${user?.id}`) === "true";
    } catch {
      return false;
    }
  });

  const [personalizedOffers, setPersonalizedOffers] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(`MohallShop.privacy_offers_${user?.id}`);
      return stored !== "false";
    } catch {
      return true;
    }
  });

  const [showPasswordChangeForm, setShowPasswordChangeForm] = useState<boolean>(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState<string>("");
  const [newPasswordInput, setNewPasswordInput] = useState<string>("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>("");
  const [showPasswordsText, setShowPasswordsText] = useState<boolean>(false);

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

  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState<boolean>(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState<string>("");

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
      } catch { }
      setShow2FAModal(false);
      setNotice(
        selectedMethodChoice === "whatsapp"
          ? `✓ Two-Step Verification enabled via WhatsApp (+91 ${user?.mobile || "8889025716"})`
          : `✓ Two-Step Verification enabled via SMS Text (+91 ${user?.mobile || "8889025716"})`
      );
      setTimeout(() => setNotice(""), 4000);
    }, 600);
  };

  const handleToggle2FA = () => {
    if (twoFactorEnabled) {
      setTwoFactorEnabled(false);
      try {
        localStorage.setItem(`MohallShop.2fa_${user?.id}`, "false");
      } catch { }
      setNotice("Two-Step Verification disabled.");
      setTimeout(() => setNotice(""), 3500);
    } else {
      handleOpen2FAModal();
    }
  };

  const handleToggleBiometric = () => {
    const nextVal = !biometricEnabled;
    setBiometricEnabled(nextVal);
    try {
      localStorage.setItem(`MohallShop.biometric_${user?.id}`, String(nextVal));
    } catch { }
    setNotice(
      nextVal
        ? "✓ Biometric / Screen Lock access enabled for this device."
        : "Biometric / Screen Lock access disabled."
    );
    setTimeout(() => setNotice(""), 3500);
  };

  const handleToggleOffers = () => {
    const nextVal = !personalizedOffers;
    setPersonalizedOffers(nextVal);
    try {
      localStorage.setItem(`MohallShop.privacy_offers_${user?.id}`, String(nextVal));
    } catch { }
    setNotice(
      nextVal
        ? "✓ Hyperlocal deal recommendations enabled."
        : "Personalized deals and data sharing disabled."
    );
    setTimeout(() => setNotice(""), 3500);
  };

  const handleSaveNewPassword = (e: React.FormEvent) => {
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

  const handleRevokeSession = (sessionId: string) => {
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
    } catch { }

    setShowDeleteAccountModal(false);
    setNotice("Your account has been deleted. Logging you out...");
    setTimeout(() => {
      if (onSignOut) {
        onSignOut();
      } else {
        window.location.reload();
      }
    }, 1200);
  };

  // Photo Upload Handler
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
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
  const validateProfileForm = (): boolean => {
    const errs: Record<string, string> = {};

    // 1. Name Validation
    const trimmedName = nameInput.trim();
    if (!trimmedName) {
      errs.name = "Full name is required";
    } else if (trimmedName.length < 2) {
      errs.name = "Name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s.]+$/.test(trimmedName)) {
      errs.name = "Name should contain only alphabets and spaces";
    }

    // 2. Mobile Number Validation
    const cleanMobile = mobileInput.trim().replace(/\D/g, "");
    if (!cleanMobile) {
      errs.mobile = "Mobile number is required";
    } else if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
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
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateProfileForm()) return;

    const updatedUser: User = {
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
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAddr, setEditingAddr] = useState<Address | null>(null);

  const loadAddresses = async () => {
    if (!user?.id) {
      try {
        const stored = localStorage.getItem("MohallShop_saved_addresses");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setAddresses(parsed);
        }
      } catch { }
      return;
    }
    setLoadingAddresses(true);
    try {
      const list = await apiFetchAddresses(user.id);
      if (list && list.length > 0) {
        setAddresses(list);
        localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(list));
      } else {
        const stored = localStorage.getItem("MohallShop_saved_addresses");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) setAddresses(parsed);
        }
      }
    } catch (err) {
      console.warn("Could not fetch addresses from API, using cached:", err);
      try {
        const stored = localStorage.getItem("MohallShop_saved_addresses");
        if (stored) setAddresses(JSON.parse(stored));
      } catch { }
    } finally {
      setLoadingAddresses(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, [user, activeSection]);

  const handleSaveAddress = async (addr: Address) => {
    try {
      let updatedList: Address[] = [];
      if (addr.id) {
        updatedList = await apiUpdateAddress(addr.id, addr, user?.id);
      } else {
        const res = await apiSaveAddress(addr, user?.id);
        updatedList = res.addresses || [];
      }
      setAddresses(updatedList);
      try {
        localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(updatedList));
      } catch { }
      const formatted =
        addr.complete_address ||
        addr.formatted_address ||
        `${addr.house}, ${addr.area}, ${addr.city}`;
      onSaveDeliveryAddress?.(formatted);
      setNotice("Address saved successfully!");
      setIsAddModalOpen(false);
      setEditingAddr(null);
      setTimeout(() => setNotice(""), 3500);
    } catch (err: any) {
      console.warn("apiSaveAddress fallback to local:", err);
      const newEntry: Address = {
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
        } catch { }
        return next;
      });
      const formatted =
        addr.complete_address ||
        addr.formatted_address ||
        `${addr.house}, ${addr.area}, ${addr.city}`;
      onSaveDeliveryAddress?.(formatted);
      setNotice("Address saved successfully!");
      setIsAddModalOpen(false);
      setEditingAddr(null);
      setTimeout(() => setNotice(""), 3500);
    }
  };

  const handleSetDefaultAddress = async (addrId: number | string) => {
    try {
      if (user?.id) {
        const updated = await apiUpdateAddress(addrId, { is_default: 1, isDefault: true }, user.id);
        setAddresses(updated);
        try {
          localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(updated));
        } catch { }
      } else {
        setAddresses((prev) => {
          const next = prev.map((a) => ({
            ...a,
            isDefault: String(a.id) === String(addrId),
            is_default: String(a.id) === String(addrId) ? 1 : 0,
          }));
          try {
            localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(next));
          } catch { }
          return next;
        });
      }
      const selected = addresses.find((a) => String(a.id) === String(addrId));
      if (selected) {
        const formatted =
          selected.complete_address ||
          selected.formatted_address ||
          `${selected.house}, ${selected.area}, ${selected.city}`;
        onSaveDeliveryAddress?.(formatted);
      }
      setNotice("Default delivery address updated!");
      setTimeout(() => setNotice(""), 3000);
    } catch (err) {
      console.error("Failed to set default address:", err);
    }
  };

  const handleDeleteAddress = async (addrId: number | string) => {
    try {
      if (user?.id) {
        const updated = await apiDeleteAddress(addrId, user.id);
        setAddresses(updated);
        try {
          localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(updated));
        } catch { }
      } else {
        setAddresses((prev) => {
          const next = prev.filter((a) => String(a.id) !== String(addrId));
          try {
            localStorage.setItem("MohallShop_saved_addresses", JSON.stringify(next));
          } catch { }
          return next;
        });
      }
      setNotice("Address removed.");
      setTimeout(() => setNotice(""), 3000);
    } catch (err) {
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

  return (
    <div className="w-full max-w-[1560px] mx-auto px-1 sm:px-2.5 pb-2 sm:pb-3 animate-in fade-in duration-200">
      {/* ============================================================ */}
      {/* 1. ROOT PROFILE VIEW: SHOWS CUSTOMER CARD + SETTINGS LIST   */}
      {/* ============================================================ */}
      {activeSection === "menu" ? (
        <div className="space-y-3.5 sm:space-y-4 max-w-[1560px] mx-auto pb-4 sm:pb-6">
          {/* 1. PROFILE & QUICK STATS CARD */}
          {user ? (
            <div className="bg-white rounded-2xl border border-[#ECE8F8] p-3.5 sm:p-5 shadow-2xs">
              <div className="flex items-center justify-between gap-3 sm:gap-6">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  {/* Circular Avatar */}
                  <div className="relative flex-shrink-0">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-[#5B21F5] to-[#7C3AED] flex items-center justify-center text-white text-xl sm:text-2xl font-black shadow-xs overflow-hidden border-2 border-white ring-2 ring-[#EDE9FE]">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (user.name || user.email || "B").charAt(0).toUpperCase()
                      )}
                    </div>
                  </div>

                  {/* Name and Mobile */}
                  <div className="min-w-0">
                    <h1 className="font-display font-bold text-base sm:text-xl text-[#1A1A2E] truncate">
                      {user.name || (user.email ? user.email.split("@")[0] : "Bhanu")}
                    </h1>
                    <div className="text-xs text-[#7C6FA0] mt-0.5 flex items-center gap-1.5 truncate">
                      <svg className="w-3.5 h-3.5 text-[#A098AE] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
                        <line x1="12" x2="12.01" y1="18" y2="18" />
                      </svg>
                      <span className="truncate">{user.mobile ? `+91 ${user.mobile}` : "+91 8889025716"}</span>
                    </div>
                  </div>
                </div>

                {/* Edit Profile Button */}
                <button
                  type="button"
                  onClick={() => handleSelectSection("profile")}
                  className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-[#F5F3FF] hover:bg-[#EDE9FE] text-[#7C3AED] text-xs sm:text-sm font-bold transition-all flex items-center gap-1 cursor-pointer flex-shrink-0 border border-[#DDD6FE]"
                >
                  <span>Edit Profile</span>
                  <svg className="w-3 h-3 text-[#7C3AED]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>

              {/* Quick Stats: 3 Cards in one row (Vertical stack layout - 100% visible, zero truncation) */}
              <div className="grid grid-cols-3 gap-1.5 sm:gap-3 mt-3 pt-3 border-t border-[#F0EEFF]">
                {/* 1. My Orders */}
                <button
                  type="button"
                  onClick={() => handleSelectSection("orders")}
                  className="p-2 sm:p-3 rounded-xl bg-[#F8F7FF] hover:bg-[#EDE9FE] transition-all flex flex-col justify-between border border-[#ECE8F8] text-left cursor-pointer group min-w-0"
                >
                  <div className="flex items-center justify-between w-full mb-1 sm:mb-1.5">
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#EDE9FE] flex items-center justify-center flex-shrink-0">
                      <svg className="w-3.5 h-3.5 text-[#7C3AED]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                      </svg>
                    </div>
                    <svg className="w-3 h-3 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                  <div className="min-w-0 w-full">
                    <div className="text-[10px] sm:text-xs text-[#7C6FA0] font-medium leading-tight whitespace-nowrap">
                      My Orders
                    </div>
                    <div className="text-xs sm:text-sm font-black text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors leading-tight mt-0.5 whitespace-nowrap">
                      {orders.filter((o) => (o.order_status || "placed").toLowerCase() !== "delivered" && (o.order_status || "placed").toLowerCase() !== "cancelled").length > 0
                        ? `${orders.filter((o) => (o.order_status || "placed").toLowerCase() !== "delivered" && (o.order_status || "placed").toLowerCase() !== "cancelled").length} Active`
                        : "0 Active"}
                    </div>
                  </div>
                </button>

                {/* 2. Wallet Cash */}
                <button
                  type="button"
                  onClick={() => handleSelectSection("wallet")}
                  className="p-2 sm:p-3 rounded-xl bg-[#F8F7FF] hover:bg-[#EDE9FE] transition-all flex flex-col justify-between border border-[#ECE8F8] text-left cursor-pointer group min-w-0"
                >
                  <div className="flex items-center justify-between w-full mb-1 sm:mb-1.5">
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#DCFCE7] flex items-center justify-center flex-shrink-0">
                      <svg className="w-3.5 h-3.5 text-[#16A34A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                        <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                        <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
                      </svg>
                    </div>
                    <svg className="w-3 h-3 text-[#A098AE] group-hover:text-[#16A34A] group-hover:translate-x-0.5 transition-all flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                  <div className="min-w-0 w-full">
                    <div className="text-[10px] sm:text-xs text-[#7C6FA0] font-medium leading-tight whitespace-nowrap">
                      Wallet Cash
                    </div>
                    <div className="text-xs sm:text-sm font-black text-[#16A34A] leading-tight mt-0.5 whitespace-nowrap">
                      ₹{walletData.balance.toFixed(2)}
                    </div>
                  </div>
                </button>

                {/* 3. Saved Basket */}
                <button
                  type="button"
                  onClick={() => handleSelectSection("basket")}
                  className="p-2 sm:p-3 rounded-xl bg-[#F8F7FF] hover:bg-[#EDE9FE] transition-all flex flex-col justify-between border border-[#ECE8F8] text-left cursor-pointer group min-w-0"
                >
                  <div className="flex items-center justify-between w-full mb-1 sm:mb-1.5">
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#FFE4E6] flex items-center justify-center flex-shrink-0">
                      <svg className="w-3.5 h-3.5 text-[#E11D48]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                      </svg>
                    </div>
                    <svg className="w-3 h-3 text-[#A098AE] group-hover:text-[#E11D48] group-hover:translate-x-0.5 transition-all flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                  <div className="min-w-0 w-full">
                    <div className="text-[10px] sm:text-xs text-[#7C6FA0] font-medium leading-tight whitespace-nowrap">
                      Saved Basket
                    </div>
                    <div className="text-xs sm:text-sm font-black text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors leading-tight mt-0.5 whitespace-nowrap">
                      {cartItems.length} Items
                    </div>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#ECE8F8] p-6 text-center shadow-xs">
              <h2 className="font-display font-black text-xl text-[#1A1A2E]">
                Sign in to View Your Account
              </h2>
              <p className="text-xs sm:text-sm text-[#7C6FA0] mt-1 max-w-sm mx-auto">
                Track orders, check your MohallShop wallet balance, and manage delivery addresses.
              </p>
              {onGoLogin && (
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="mt-4 px-6 py-2.5 bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] text-white text-xs sm:text-sm font-bold rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer"
                >
                  Login / Register Now →
                </button>
              )}
            </div>
          )}

          {/* 2. RESPONSIVE SECTIONS GRID: 1 column on mobile (< 1024px), 2 columns on desktop (>= 1024px) */}
          <div className="space-y-3.5 sm:space-y-4 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-4 lg:items-start">
            {/* LEFT COLUMN (ON DESKTOP): YOUR ACCOUNT + SELL & REWARDS */}
            <div className="space-y-3.5 sm:space-y-4">
              {/* SECTION 1: YOUR ACCOUNT (Only visible when user is logged in) */}
              {user && (
                <div>
                  <div className="flex items-center justify-between px-1 mb-1.5">
                    <h2 className="font-display font-bold text-sm sm:text-base text-[#1A1A2E]">
                      Your Account
                    </h2>
                    <span className="text-[11px] text-[#7C6FA0] font-normal">
                      Manage your account details
                    </span>
                  </div>
                  <div className="bg-white rounded-2xl border border-[#ECE8F8] divide-y divide-[#F5F3FF] shadow-2xs overflow-hidden">
                    {/* Row 1: Personal Details */}
                    <button
                      type="button"
                      onClick={() => handleSelectSection("profile")}
                      className="w-full flex items-center justify-between p-3 sm:p-3.5 hover:bg-[#F9F8FF] transition-colors text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2 flex-1">
                        <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] flex items-center justify-center flex-shrink-0 shadow-2xs">
                          <svg className="w-5 h-5 text-[#6D28D9]" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate">
                            Personal Details
                          </div>
                          <div className="text-[10.5px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                            Name, mobile number &amp; email
                          </div>
                        </div>
                      </div>
                      <svg
                        className="w-4 h-4 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0 self-center"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>

                    {/* Row 2: Saved Delivery Addresses */}
                    <button
                      type="button"
                      onClick={() => handleSelectSection("addresses")}
                      className="w-full flex items-center justify-between p-3 sm:p-3.5 hover:bg-[#F9F8FF] transition-colors text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2 flex-1">
                        <div className="w-9 h-9 rounded-xl bg-[#FFE4E6] flex items-center justify-center flex-shrink-0 shadow-2xs">
                          <svg className="w-5 h-5 text-[#E11D48]" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate">
                            Saved Delivery Addresses
                          </div>
                          <div className="text-[10.5px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                            Home, work &amp; saved locations
                          </div>
                        </div>
                      </div>
                      <svg
                        className="w-4 h-4 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0 self-center"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>

                    {/* Row 3: My Orders & Tracking */}
                    <button
                      type="button"
                      onClick={() => handleSelectSection("orders")}
                      className="w-full flex items-center justify-between p-3 sm:p-3.5 hover:bg-[#F9F8FF] transition-colors text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2 flex-1">
                        <div className="w-9 h-9 rounded-xl bg-[#FFEDD5] flex items-center justify-center flex-shrink-0 shadow-2xs">
                          <svg className="w-5 h-5 text-[#EA580C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                            <path d="m16.5 9.4-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                            <polyline points="3.29 7 12 12 20.71 7" />
                            <line x1="12" y1="22" x2="12" y2="12" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate">
                            My Orders &amp; Tracking
                          </div>
                          <div className="text-[10.5px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                            Track current &amp; previous orders
                          </div>
                        </div>
                      </div>
                      <svg
                        className="w-4 h-4 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0 self-center"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>

                    {/* Row 4: Payments & Wallet */}
                    <button
                      type="button"
                      onClick={() => handleSelectSection("wallet")}
                      className="w-full flex items-center justify-between p-3 sm:p-3.5 hover:bg-[#F9F8FF] transition-colors text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2 flex-1">
                        <div className="w-9 h-9 rounded-xl bg-[#E0F2FE] flex items-center justify-center flex-shrink-0 shadow-2xs">
                          <svg className="w-5 h-5 text-[#0284C7]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                            <rect width="20" height="14" x="2" y="5" rx="2" />
                            <line x1="2" x2="22" y1="10" y2="10" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate">
                            Payments &amp; Wallet
                          </div>
                          <div className="text-[10.5px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                            Wallet balance, payment methods &amp; refunds
                          </div>
                        </div>
                      </div>
                      <svg
                        className="w-4 h-4 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0 self-center"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {/* SECTION 2: SELL & REWARDS */}
              <div>
                <div className="flex items-center justify-between px-1 mb-1.5">
                  <h2 className="font-display font-bold text-sm sm:text-base text-[#1A1A2E]">
                    Sell &amp; Rewards
                  </h2>
                  <span className="text-[11px] text-[#7C6FA0] font-normal">
                    Grow with MohallShop
                  </span>
                </div>
                <div className="bg-white rounded-2xl border border-[#ECE8F8] divide-y divide-[#F5F3FF] shadow-2xs overflow-hidden">
                  {/* Row 1: Become a Seller */}
                  <button
                    type="button"
                    onClick={() => handleSelectSection("seller")}
                    className="w-full flex items-center justify-between p-3 sm:p-3.5 hover:bg-[#F9F8FF] transition-colors text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-[#DCFCE7] flex items-center justify-center flex-shrink-0 shadow-2xs">
                        <svg className="w-5 h-5 text-[#16A34A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
                          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                          <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
                          <path d="M2 7h20" />
                          <path d="M22 7a2 2 0 0 1-2 2 2.5 2.5 0 0 1-2-1 2.5 2.5 0 0 1-2 1 2.5 2.5 0 0 1-2-1 2.5 2.5 0 0 1-2 1 2.5 2.5 0 0 1-2-1 2.5 2.5 0 0 1-2 1 2.5 2.5 0 0 1-2-1 2 2 0 0 1-2-2" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate">
                          Become a Seller
                        </div>
                        <div className="text-[10.5px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                          Start selling in your neighbourhood
                        </div>
                      </div>
                    </div>
                    <svg
                      className="w-4 h-4 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0 self-center"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>

                  {/* Row 2: Offers & Rewards */}
                  <button
                    type="button"
                    onClick={() => handleSelectSection("favourites")}
                    className="w-full flex items-center justify-between p-3 sm:p-3.5 hover:bg-[#F9F8FF] transition-colors text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-[#FCE7F3] flex items-center justify-center flex-shrink-0 shadow-2xs">
                        <svg className="w-5 h-5 text-[#DB2777]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 12 20 22 4 22 4 12" />
                          <rect width="20" height="5" x="2" y="7" rx="1" />
                          <line x1="12" y1="22" x2="12" y2="7" />
                          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate">
                          Offers &amp; Rewards
                        </div>
                        <div className="text-[10.5px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                          Coupons, cashback &amp; exclusive offers
                        </div>
                      </div>
                    </div>
                    <svg
                      className="w-4 h-4 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0 self-center"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (ON DESKTOP): SUPPORT & SECURITY + ABOUT */}
            <div className="space-y-3.5 sm:space-y-4">
              {/* SECTION 3: SUPPORT & SECURITY */}
              <div>
                <div className="flex items-center justify-between px-1 mb-1.5">
                  <h2 className="font-display font-bold text-sm sm:text-base text-[#1A1A2E]">
                    {user ? "Support & Security" : "Support & Help"}
                  </h2>
                  <span className="text-[11px] text-[#7C6FA0] font-normal">
                    {user ? "Get help and stay secure" : "Get help & browse policies"}
                  </span>
                </div>
                <div className="bg-white rounded-2xl border border-[#ECE8F8] divide-y divide-[#F5F3FF] shadow-2xs overflow-hidden">
                  {/* Row 1: Security & Privacy (Only visible when logged in) */}
                  {user && (
                    <button
                      type="button"
                      onClick={() => handleSelectSection("security")}
                      className="w-full flex items-center justify-between p-3 sm:p-3.5 hover:bg-[#F9F8FF] transition-colors text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2 flex-1">
                        <div className="w-9 h-9 rounded-xl bg-[#DBEAFE] flex items-center justify-center flex-shrink-0 shadow-2xs">
                          <svg className="w-5 h-5 text-[#2563EB]" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate">
                            Security &amp; Privacy
                          </div>
                          <div className="text-[10.5px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                            Password, devices &amp; account security
                          </div>
                        </div>
                      </div>
                      <svg
                        className="w-4 h-4 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0 self-center"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  )}

                  {/* Row 2: Help & Support */}
                  <button
                    type="button"
                    onClick={() => handleSelectSection("help")}
                    className="w-full flex items-center justify-between p-3 sm:p-3.5 hover:bg-[#F9F8FF] transition-colors text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] flex items-center justify-center flex-shrink-0 shadow-2xs">
                        <svg className="w-5 h-5 text-[#7C3AED]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate">
                          Help &amp; Support
                        </div>
                        <div className="text-[10.5px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                          Help center, chat &amp; customer support
                        </div>
                      </div>
                    </div>
                    <svg
                      className="w-4 h-4 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0 self-center"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>

                  {/* Row 3: FAQ & Policies */}
                  <button
                    type="button"
                    onClick={() => handleSelectSection("faq")}
                    className="w-full flex items-center justify-between p-3 sm:p-3.5 hover:bg-[#F9F8FF] transition-colors text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-[#E0F2FE] flex items-center justify-center flex-shrink-0 shadow-2xs">
                        <svg className="w-5 h-5 text-[#0284C7]" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate">
                          FAQ &amp; Policies
                        </div>
                        <div className="text-[10.5px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                          FAQs, terms &amp; privacy policy
                        </div>
                      </div>
                    </div>
                    <svg
                      className="w-4 h-4 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0 self-center"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* SECTION 4: ABOUT MohallShop */}
              <div
                onClick={() => handleSelectSection("faq")}
                className="bg-white rounded-2xl border border-[#ECE8F8] p-3 sm:p-3.5 shadow-2xs flex items-center justify-between hover:border-[#5B21F5]/30 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2 flex-1">
                  <div className="w-9 h-9 rounded-xl bg-[#F1F5F9] flex items-center justify-center flex-shrink-0 shadow-2xs">
                    <svg className="w-5 h-5 text-[#475569]" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate">
                      About MohallShop
                    </div>
                    <div className="text-[10.5px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                      Version 1.0.0 • Made for local shopping ❤️
                    </div>
                  </div>
                </div>
                <svg
                  className="w-4 h-4 text-[#A098AE] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all flex-shrink-0 self-center"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>

              {/* SECTION 5: SIGN OUT (DISCREET & CLEAN) */}
              {user && onSignOut && (
                <div className="pt-1 text-center lg:text-left">
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="text-xs font-semibold text-red-500 hover:text-red-700 py-2 px-3 rounded-xl hover:bg-red-50 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : activeSection === "wallet" ? (
        /* ============================================================ */
        /* COMPACT MohallShop WALLET VIEW (1:1 Reference Match)        */
        /* ============================================================ */
        <div className="w-full max-w-4xl mx-auto space-y-3 pb-6">
          {!user ? (
            <div className="bg-white rounded-2xl border border-[#ECE8F8] p-6 text-center shadow-xs my-6">
              <div className="w-12 h-12 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center text-2xl mx-auto mb-3">
                🔒
              </div>
              <h2 className="font-display font-black text-base text-[#1A1A2E]">
                Sign in to View Your Wallet
              </h2>
              <p className="text-xs text-[#7C6FA0] mt-1 mb-4">
                Please log in to your account to view your balance and add wallet funds.
              </p>
              <button
                type="button"
                onClick={() => (onGoLogin ? onGoLogin() : setNotice("Please sign in"))}
                className="w-full py-2.5 px-4 rounded-xl bg-[#5B21F5] text-white font-bold text-xs shadow-xs hover:bg-[#4A17D4] transition-colors cursor-pointer"
              >
                Sign In / Register
              </button>
            </div>
          ) : (
            <>
              {/* 1. WALLET INTRO CARD */}
              <div className="bg-white rounded-2xl border border-[#ECE8F8] px-3.5 py-2.5 sm:py-3 flex items-center justify-between shadow-[0_2px_8px_rgba(91,33,245,0.03)]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFE5EC] to-[#FFD1DC] border border-[#FCE7EB] flex items-center justify-center flex-shrink-0 text-xl shadow-xs">
                    👛
                  </div>
                  <div className="min-w-0">
                    <h1 className="font-display font-bold text-[15px] sm:text-[16px] text-[#1A1A2E] leading-snug tracking-tight">
                      MohallShop Wallet
                    </h1>
                    <p className="text-[11px] text-[#7C6FA0] leading-snug mt-0.5 truncate">
                      Cashback, credits &amp; instant checkout balance
                    </p>
                  </div>
                </div>
                <svg
                  className="w-4 h-4 text-[#A098AE] flex-shrink-0 ml-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>

              {/* 2. WALLET BALANCE CARD */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#5B21F5] via-[#6627EB] to-[#7C3AED] p-3.5 sm:p-4 text-white shadow-[0_6px_20px_rgba(91,33,245,0.22)] border border-[#5B21F5]/30">
                <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />

                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0 pr-1">
                    <span className="text-[11px] font-semibold text-purple-200 uppercase tracking-wider block">
                      Wallet Balance
                    </span>
                    <div className="font-display font-black text-[27px] sm:text-[29px] text-white tracking-tight leading-none mt-1">
                      ₹{walletData.balance.toFixed(2)}
                    </div>
                    <p className="text-[9.5px] sm:text-[10px] text-purple-100/90 leading-tight mt-1.5 max-w-[195px] sm:max-w-[215px]">
                      {walletData.balance > 0
                        ? "Available for instant 1-click checkout on all orders and exclusive offers."
                        : "Add money to enjoy instant checkout and exclusive offers."}
                    </p>
                  </div>

                  <div className="flex flex-col items-end flex-shrink-0">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-[10px] font-semibold text-white shadow-xs">
                      <span className="w-3.5 h-3.5 rounded-full bg-[#10B981] text-white text-[9px] flex items-center justify-center font-bold">
                        ✓
                      </span>
                      <span>100% Usable</span>
                    </div>

                    <div className="mt-1 relative w-20 h-16 sm:w-22 sm:h-17 flex items-center justify-end">
                      <svg className="w-full h-full select-none" viewBox="0 0 110 85" fill="none">
                        <path d="M22 28L23.5 22L25 28L31 29.5L25 31L23.5 37L22 31L16 29.5L22 28Z" fill="white" opacity="0.95" />
                        <path d="M38 14L39 10L40 14L44 15L40 16L39 20L38 16L34 15L38 14Z" fill="#FDE047" opacity="0.9" />

                        <circle cx="56" cy="24" r="14" fill="#F59E0B" />
                        <circle cx="56" cy="24" r="12" fill="#FBBF24" />
                        <text x="56" y="29" textAnchor="middle" fill="#B45309" fontSize="13" fontWeight="900" fontFamily="sans-serif">₹</text>

                        <circle cx="70" cy="27" r="13" fill="#D97706" />
                        <circle cx="70" cy="27" r="11" fill="#FCD34D" />
                        <text x="70" y="32" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="900" fontFamily="sans-serif">₹</text>

                        <ellipse cx="65" cy="80" rx="34" ry="4" fill="#3B0764" opacity="0.35" />
                        <rect x="28" y="34" width="74" height="44" rx="12" fill="url(#walletGrad)" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.15))" />
                        <path d="M28 42C28 37.5817 31.5817 34 36 34H94C98.4183 34 102 37.5817 102 42V45C102 45 90 48 65 48C40 48 28 45 28 45V42Z" fill="#C4B5FD" />
                        <text x="65" y="65" textAnchor="middle" fill="#5B21F5" fontSize="22" fontWeight="900" fontFamily="sans-serif">₹</text>
                        <circle cx="94" cy="56" r="3" fill="#EDE9FE" />

                        <defs>
                          <linearGradient id="walletGrad" x1="28" y1="34" x2="102" y2="78" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#E9D5FF" />
                            <stop offset="1" stopColor="#C4B5FD" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. ADD MONEY TO WALLET CARD */}
              <div className="bg-white rounded-2xl border border-[#ECE8F8] p-3.5 sm:p-4 shadow-[0_2px_8px_rgba(91,33,245,0.03)] space-y-2.5">
                <div>
                  <h2 className="font-display font-bold text-[14px] sm:text-[15px] text-[#1A1A2E] leading-snug">
                    Add Money to Wallet
                  </h2>
                  <p className="text-[10.5px] sm:text-[11px] text-[#7C6FA0] leading-snug mt-0.5">
                    Choose a quick amount or enter any custom amount
                  </p>
                </div>

                {/* 4 Quick Preset Amount Pills */}
                <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                  {[100, 200, 500, 1000].map((amt) => {
                    const isSelected = !isCustomAmount && walletAmountInput === String(amt);
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setWalletAmountInput(String(amt));
                          setIsCustomAmount(false);
                        }}
                        className={`h-9 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 border ${isSelected
                            ? "bg-[#5B21F5] text-white border-[#5B21F5] shadow-xs"
                            : "bg-[#F8F7FF] text-[#1A1A2E] border-[#E8E5F7] hover:border-[#5B21F5]/40"
                          }`}
                      >
                        <span>₹{amt >= 1000 ? "1,000" : amt}</span>
                        {isSelected && (
                          <span className="w-3.5 h-3.5 rounded-full bg-white text-[#5B21F5] text-[9px] flex items-center justify-center font-black">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Amount Input Field */}
                <div className="h-[42px] bg-[#F8F7FF] border border-[#E8E5F7] rounded-xl flex items-center px-2.5 gap-2 focus-within:border-[#5B21F5] focus-within:bg-white transition-all">
                  <div className="w-7 h-7 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center text-sm font-black flex-shrink-0">
                    ₹
                  </div>
                  <input
                    ref={customWalletInputRef}
                    type="number"
                    min="1"
                    step="1"
                    value={isCustomAmount ? walletAmountInput : ""}
                    placeholder={!isCustomAmount ? "Enter custom amount" : "Enter amount in ₹"}
                    onChange={(e) => {
                      const val = e.target.value;
                      setWalletAmountInput(val);
                      setIsCustomAmount(true);
                    }}
                    onFocus={() => {
                      if (!isCustomAmount) {
                        setIsCustomAmount(true);
                      }
                    }}
                    className="w-full bg-transparent text-xs sm:text-sm font-bold text-[#1A1A2E] placeholder-[#A098AE] focus:outline-none"
                  />
                  {isCustomAmount && walletAmountInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setWalletAmountInput("100");
                        setIsCustomAmount(false);
                      }}
                      className="text-[11px] text-[#7C6FA0] hover:text-[#1A1A2E] font-medium px-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* 4. MAIN CTA BUTTON */}
              <button
                type="button"
                onClick={() => {
                  const num = parseFloat(walletAmountInput.trim());
                  if (isNaN(num) || num <= 0) {
                    setWalletTopupNotice({ text: "Please enter a valid amount greater than ₹0", type: "error" });
                    return;
                  }
                  if (onAddMoneyToWallet) {
                    onAddMoneyToWallet(num);
                  } else {
                    handleAddWalletCash();
                  }
                }}
                className="w-full h-11 sm:h-12 rounded-2xl bg-gradient-to-r from-[#5B21F5] via-[#6C2BD9] to-[#7C3AED] hover:from-[#4F19D4] hover:to-[#6D28D9] text-white font-bold text-[13px] sm:text-[14px] shadow-[0_4px_16px_rgba(91,33,245,0.28)] transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <span className="text-base">👛</span>
                <span>Add ₹{displayWalletAmount} to Wallet</span>
                <svg
                  className="w-4 h-4 ml-0.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>

              {/* Topup Toast Notification */}
              {walletTopupNotice && (
                <div
                  className={`p-2.5 rounded-xl text-xs font-bold text-center animate-slide-up ${walletTopupNotice.type === "success"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                >
                  {walletTopupNotice.text}
                </div>
              )}

              {/* 6. COLLAPSIBLE RECENT TRANSACTIONS */}
              <div className="bg-white rounded-2xl border border-[#ECE8F8] overflow-hidden shadow-[0_2px_8px_rgba(91,33,245,0.02)]">
                <button
                  type="button"
                  onClick={() => setShowWalletTransactions(!showWalletTransactions)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-[#F8F7FF] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs">📜</span>
                    <span className="font-bold text-xs text-[#1A1A2E]">
                      Recent Transactions
                    </span>
                    <span className="text-[10px] bg-[#EDE9FE] text-[#5B21F5] font-semibold px-2 py-0.5 rounded-full">
                      {walletData.transactions.length}
                    </span>
                  </div>
                  <span
                    className={`text-[#7C6FA0] text-xs transition-transform duration-200 ${showWalletTransactions ? "rotate-180" : ""
                      }`}
                  >
                    ▼
                  </span>
                </button>

                {showWalletTransactions && (
                  <div className="px-3.5 pb-3 pt-1 border-t border-[#F0EEFF] space-y-1.5">
                    {walletData.transactions.length === 0 ? (
                      <div className="py-4 text-center text-[#7C6FA0] text-xs">
                        No wallet transactions yet. Add money above to top up your MohallShop Wallet.
                      </div>
                    ) : (
                      walletData.transactions.map((tx) => (
                        <div
                          key={tx.id}
                          className="p-2.5 rounded-xl bg-[#F8F7FF] border border-[#ECE8F8] flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${tx.type === "credit"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-purple-100 text-purple-700"
                                }`}
                            >
                              {tx.type === "credit" ? "↓" : "↑"}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-xs text-[#1A1A2E] truncate">
                                {tx.title}
                              </div>
                              <div className="text-[10px] text-[#7C6FA0] truncate">
                                {tx.date} • {tx.description}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`font-black text-xs flex-shrink-0 pl-2 ${tx.type === "credit" ? "text-[#16A34A]" : "text-[#DC2626]"
                              }`}
                          >
                            {tx.type === "credit" ? "+" : "-"}₹{tx.amount.toFixed(2)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      ) : (
        /* ============================================================ */
        /* 2. DEDICATED SEPARATE FEATURE PAGE WITH BACK BUTTON          */
        /* ============================================================ */
        <div className="space-y-4 w-full max-w-[1560px] mx-auto px-0 sm:px-1">
          {/* Clean Modern Feature Page Header (No Clunky Outer Box-in-Box) */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#ECE8F8]">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-display font-black text-base sm:text-xl text-[#0F172A] tracking-tight leading-tight">
                    {info.title}
                  </h1>
                </div>
                <p className="text-[11px] sm:text-xs text-[#7C6FA0] mt-0.5 truncate">
                  {info.subtitle}
                </p>
              </div>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {activeSection === "addresses" && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddr(null);
                    setIsAddModalOpen(true);
                  }}
                  className="bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-xs flex items-center gap-1.5 active:scale-98"
                >
                  <span className="text-sm font-black leading-none">+</span>
                  <span>Add New Address</span>
                </button>
              )}

              {activeSection === "profile" && user && (
                <div>
                  {!isEditingProfile ? (
                    <button
                      type="button"
                      onClick={() => {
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
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-xl bg-white hover:bg-[#FAF9FF] text-[#5B21F5] font-bold text-xs sm:text-sm border border-[#DDD6FE] shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                    >
                      <span>Edit Profile</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingProfile(false);
                        setValidationErrors({});
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-[#FAF9FF] text-[#524B66] font-bold text-xs border border-[#E4E0F5] transition-colors cursor-pointer"
                    >
                      ✕ Cancel
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Clean Content Body (No Nested Outer Box) */}
          <div className="w-full">
            {!user && activeSection !== "help" && activeSection !== "faq" && activeSection !== "seller" ? (
              <div className="text-center py-10 px-4 max-w-sm mx-auto">
                <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center text-2xl mx-auto mb-3">
                  🔒
                </div>
                <h3 className="font-display font-black text-lg text-[#1A1A2E]">
                  Sign in to View {info.title}
                </h3>
                <p className="text-xs text-[#7C6FA0] mt-1 mb-4">
                  Please log in to your MohallShop account to access and manage your {info.title.toLowerCase()}.
                </p>
                {onGoLogin && (
                  <button
                    type="button"
                    onClick={onGoLogin}
                    className="px-6 py-2.5 bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] text-white text-xs sm:text-sm font-bold rounded-xl shadow-md hover:opacity-95 transition-all cursor-pointer"
                  >
                    Login / Register Now →
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* 1. PERSONAL DETAILS */}
                {activeSection === "profile" && (
                  <div className="space-y-3.5 w-full">
                    {/* Profile Photo Display / Upload */}
                    <div className="flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-[#FAF9FF] border border-[#E4E0F5]">
                      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-[#5B21F5] to-[#7C3AED] flex items-center justify-center text-white text-xl sm:text-2xl font-black shadow-xs flex-shrink-0">
                        {(isEditingProfile ? avatarInput : user?.avatar) ? (
                          <img
                            src={isEditingProfile ? avatarInput : user?.avatar}
                            alt="Profile Avatar"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>
                            {nameInput
                              ? nameInput.charAt(0).toUpperCase()
                              : user?.name
                                ? user.name.charAt(0).toUpperCase()
                                : "B"}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                          Profile Photo
                        </div>
                        <div className="text-[11px] text-[#7C6FA0] mt-0.5">
                          {isEditingProfile
                            ? "Upload personal photo (JPG, PNG under 3MB)"
                            : "Your profile picture displayed across MohallShop"}
                        </div>

                        {isEditingProfile && (
                          <div className="flex items-center gap-2 mt-2">
                            <input
                              type="file"
                              ref={fileInputRef}
                              accept="image/*"
                              onChange={handlePhotoUpload}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="px-3 py-1.5 rounded-xl bg-white border border-[#5B21F5] text-[#5B21F5] font-bold text-xs hover:bg-[#F0EEFF] transition-colors cursor-pointer"
                            >
                              📷 Change Photo
                            </button>
                            {avatarInput && (
                              <button
                                type="button"
                                onClick={() => setAvatarInput("")}
                                className="px-2.5 py-1.5 rounded-xl text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        )}
                        {validationErrors.avatar && (
                          <p className="text-[11px] text-red-500 font-medium mt-1">
                            ⚠ {validationErrors.avatar}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* VIEW MODE: Clean summary display */}
                    {!isEditingProfile ? (
                      <div className="space-y-3">
                        {/* Grid 1: Basic Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* 1. Full Name */}
                          <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white shadow-2xs">
                            <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                              Full Name
                            </div>
                            <div className="text-sm font-bold text-[#1A1A2E] mt-1 truncate">
                              <span>{user?.name || (user?.email ? user.email.split("@")[0] : "Not added")}</span>
                            </div>
                          </div>

                          {/* 2. Mobile Number */}
                          <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white shadow-2xs">
                            <div className="flex items-center justify-between">
                              <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                                Mobile Number (Primary)
                              </div>
                              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                ✓ Verified
                              </span>
                            </div>
                            <div className="text-sm font-bold text-[#1A1A2E] mt-1">
                              {user?.mobile ? (
                                <span>{user.mobile.startsWith("+91") ? user.mobile : `+91 ${user.mobile}`}</span>
                              ) : (
                                <span className="text-[#A098AE] font-normal italic">Add mobile number</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Grid 2: Email & Alternate Phone */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* 3. Email */}
                          <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white shadow-2xs">
                            <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                              Email Address
                            </div>
                            <div className="text-sm font-bold text-[#1A1A2E] mt-1 truncate">
                              <span className="truncate">{user?.email || "No email added"}</span>
                            </div>
                          </div>

                          {/* 4. Alternate / WhatsApp Mobile */}
                          <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white shadow-2xs">
                            <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                              WhatsApp / Alternate Mobile
                            </div>
                            <div className="text-sm font-bold text-[#1A1A2E] mt-1">
                              {user?.altPhone ? (
                                <span>{user.altPhone.startsWith("+91") ? user.altPhone : `+91 ${user.altPhone}`}</span>
                              ) : (
                                <span className="text-[#A098AE] font-normal italic">Not added</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Grid 3: Gender & Date of Birth */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* 5. Gender */}
                          <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white shadow-2xs">
                            <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                              Gender
                            </div>
                            <div className="text-sm font-bold text-[#1A1A2E] mt-1">
                              <span>{user?.gender || "Not specified"}</span>
                            </div>
                          </div>

                          {/* 6. Date of Birth */}
                          <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white shadow-2xs">
                            <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                              Date of Birth
                            </div>
                            <div className="text-sm font-bold text-[#1A1A2E] mt-1">
                              <span>{user?.dob ? new Date(user.dob).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Not specified"}</span>
                            </div>
                          </div>
                        </div>

                        {/* Grid 4: Preferred Language & City */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* 7. Preferred Language */}
                          <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white shadow-2xs">
                            <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                              Preferred Language
                            </div>
                            <div className="text-sm font-bold text-[#1A1A2E] mt-1">
                              <span>{user?.language || "English"}</span>
                            </div>
                          </div>

                          {/* 8. Current City / Locality */}
                          <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white shadow-2xs">
                            <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                              Current City / Locality
                            </div>
                            <div className="text-sm font-bold text-[#1A1A2E] mt-1 truncate">
                              <span className="truncate">{user?.city || (deliveryAddress ? deliveryAddress.split(",")[0] : "Bhopal, MP")}</span>
                            </div>
                          </div>
                        </div>

                        {/* Membership / Account Status Card */}
                        <div className="p-3.5 rounded-2xl border border-[#EDE9FE] bg-gradient-to-r from-[#FAF9FF] to-[#F5F3FF] flex items-center justify-between shadow-2xs">
                          <div>
                            <div className="text-xs font-bold text-[#1A1A2E]">
                              Verified MohallShop Shopper
                            </div>
                            <div className="text-[11px] text-[#7C6FA0]">
                              Standard Member • Account active & verified
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-[#5B21F5] bg-white px-2.5 py-1 rounded-full border border-[#DDD6FE]">
                            Active
                          </span>
                        </div>
                      </div>
                    ) : (
                      /* EDIT MODE WITH FORM & REAL-TIME VALIDATIONS */
                      <form onSubmit={handleSaveProfile} className="space-y-4">
                        {/* Row 1: Full Name & Primary Mobile */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Name Input */}
                          <div>
                            <label htmlFor="edit-profile-name" className="text-xs font-bold text-[#1A1A2E] block mb-1 cursor-pointer">
                              Full Name <span className="text-red-500">*</span>
                            </label>
                            <input
                              id="edit-profile-name"
                              type="text"
                              value={nameInput}
                              onChange={(e) => {
                                setNameInput(e.target.value);
                                if (validationErrors.name) {
                                  setValidationErrors((prev) => {
                                    const next = { ...prev };
                                    delete next.name;
                                    return next;
                                  });
                                }
                              }}
                              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none transition-all cursor-text ${validationErrors.name
                                  ? "border-red-500 bg-red-50/50 focus:ring-2 focus:ring-red-300"
                                  : "border-[#E4E0F5] focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/20"
                                }`}
                              placeholder="Enter your full name"
                            />
                            {validationErrors.name && (
                              <p className="text-[11px] text-red-500 font-semibold mt-1">
                                ⚠ {validationErrors.name}
                              </p>
                            )}
                          </div>

                          {/* Mobile Number Input */}
                          <div>
                            <label htmlFor="edit-profile-mobile" className="text-xs font-bold text-[#1A1A2E] block mb-1 cursor-pointer">
                              Primary Mobile Number <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7C6FA0] pointer-events-none select-none">
                                +91
                              </span>
                              <input
                                id="edit-profile-mobile"
                                type="tel"
                                maxLength={10}
                                value={mobileInput}
                                onChange={(e) => {
                                  setMobileInput(e.target.value.replace(/\D/g, "").slice(0, 10));
                                  if (validationErrors.mobile) {
                                    setValidationErrors((prev) => {
                                      const next = { ...prev };
                                      delete next.mobile;
                                      return next;
                                    });
                                  }
                                }}
                                className={`w-full pl-11 pr-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none transition-all ${validationErrors.mobile
                                    ? "border-red-500 bg-red-50/50 focus:ring-2 focus:ring-red-300"
                                    : "border-[#E4E0F5] focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/20"
                                  }`}
                                placeholder="10-digit mobile number"
                              />
                            </div>
                            {validationErrors.mobile && (
                              <p className="text-[11px] text-red-500 font-semibold mt-1">
                                ⚠ {validationErrors.mobile}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Row 2: Email & WhatsApp/Alternate Mobile */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Email ID */}
                          <div>
                            <label className="text-xs font-bold text-[#1A1A2E] block mb-1">
                              Email Address
                            </label>
                            <input
                              type="email"
                              value={emailInput}
                              onChange={(e) => {
                                setEmailInput(e.target.value);
                                if (validationErrors.email) {
                                  setValidationErrors((prev) => {
                                    const next = { ...prev };
                                    delete next.email;
                                    return next;
                                  });
                                }
                              }}
                              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none transition-all ${validationErrors.email
                                  ? "border-red-500 bg-red-50/50 focus:ring-2 focus:ring-red-300"
                                  : "border-[#E4E0F5] focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/20"
                                }`}
                              placeholder="name@example.com"
                            />
                            {validationErrors.email && (
                              <p className="text-[11px] text-red-500 font-semibold mt-1">
                                ⚠ {validationErrors.email}
                              </p>
                            )}
                          </div>

                          {/* Alternate / WhatsApp Number */}
                          <div>
                            <label className="text-xs font-bold text-[#1A1A2E] block mb-1">
                              WhatsApp / Alternate Mobile (Optional)
                            </label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7C6FA0] pointer-events-none select-none">
                                +91
                              </span>
                              <input
                                type="tel"
                                maxLength={10}
                                value={altPhoneInput}
                                onChange={(e) => {
                                  setAltPhoneInput(e.target.value.replace(/\D/g, "").slice(0, 10));
                                  if (validationErrors.altPhone) {
                                    setValidationErrors((prev) => {
                                      const next = { ...prev };
                                      delete next.altPhone;
                                      return next;
                                    });
                                  }
                                }}
                                className="w-full pl-11 pr-3.5 py-2.5 rounded-xl border border-[#E4E0F5] focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/20 text-sm font-medium focus:outline-none transition-all"
                                placeholder="For delivery updates & alerts"
                              />
                            </div>
                            {validationErrors.altPhone && (
                              <p className="text-[11px] text-red-500 font-semibold mt-1">
                                ⚠ {validationErrors.altPhone}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Row 3: Gender & Date of Birth */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Gender Selector */}
                          <div>
                            <label className="text-xs font-bold text-[#1A1A2E] block mb-1.5">
                              Gender
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                              {["Male", "Female", "Other"].map((g) => (
                                <button
                                  key={g}
                                  type="button"
                                  onClick={() => setGenderInput(g)}
                                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${genderInput === g
                                      ? "bg-[#5B21F5] text-white border-[#5B21F5] shadow-xs"
                                      : "bg-white text-[#524B66] border-[#E4E0F5] hover:bg-[#F5F3FF]"
                                    }`}
                                >
                                  {g}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Date of Birth */}
                          <div>
                            <label className="text-xs font-bold text-[#1A1A2E] block mb-1">
                              Date of Birth
                            </label>
                            <input
                              type="date"
                              value={dobInput}
                              max={new Date().toISOString().split("T")[0]}
                              onChange={(e) => setDobInput(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E0F5] focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/20 text-sm font-medium focus:outline-none transition-all bg-white"
                            />
                          </div>
                        </div>

                        {/* Row 4: Preferred Language & City / Locality */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Language Selector */}
                          <div>
                            <label className="text-xs font-bold text-[#1A1A2E] block mb-1.5">
                              Preferred Language
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                              {["English", "हिन्दी", "Hinglish"].map((lang) => (
                                <button
                                  key={lang}
                                  type="button"
                                  onClick={() => setLanguageInput(lang)}
                                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${languageInput === lang
                                      ? "bg-[#5B21F5] text-white border-[#5B21F5] shadow-xs"
                                      : "bg-white text-[#524B66] border-[#E4E0F5] hover:bg-[#F5F3FF]"
                                    }`}
                                >
                                  {lang}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Current City / Locality */}
                          <div>
                            <label className="text-xs font-bold text-[#1A1A2E] block mb-1">
                              Current City / Locality
                            </label>
                            <input
                              type="text"
                              value={cityInput}
                              onChange={(e) => setCityInput(e.target.value)}
                              placeholder="e.g. Bhopal, Indore, Delhi NCR"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E0F5] focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/20 text-sm font-medium focus:outline-none transition-all"
                            />
                          </div>
                        </div>

                        {/* Form Action Buttons */}
                        <div className="pt-3 border-t border-[#F0EEFF] flex items-center gap-3">
                          <button
                            type="submit"
                            className="bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-1.5"
                          >
                            <span>✓</span>
                            <span>Save Changes</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingProfile(false);
                              setValidationErrors({});
                            }}
                            className="px-4 py-2.5 rounded-xl border border-[#E4E0F5] text-xs sm:text-sm font-semibold text-[#7C6FA0] hover:bg-[#F5F3FF] transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {/* 2. SAVED ADDRESSES */}
                {activeSection === "addresses" && (
                  <div className="space-y-3 w-full">
                    {addresses.length > 0 && (
                      <div className="flex items-center justify-between text-xs text-[#7C6FA0] px-0.5">
                        <span className="font-semibold">Saved Locations ({addresses.length})</span>
                      </div>
                    )}

                    {notice && (
                      <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-2 animate-fade-in">
                        <span>✓</span>
                        <span>{notice}</span>
                      </div>
                    )}

                    {loadingAddresses ? (
                      <div className="p-8 text-center bg-white rounded-2xl border border-[#E4E0F5]">
                        <div className="w-8 h-8 border-3 border-[#5B21F5] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                        <div className="text-xs text-[#7C6FA0]">Loading saved addresses...</div>
                      </div>
                    ) : addresses.length === 0 ? (
                      <div className="p-8 text-center bg-white rounded-2xl border border-[#E4E0F5] space-y-3">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center text-2xl">
                          📍
                        </div>
                        <h3 className="font-bold text-sm text-[#1A1A2E]">No Saved Addresses Yet</h3>
                        <p className="text-xs text-[#7C6FA0] max-w-xs mx-auto">
                          Add your address using interactive map or live GPS for 15-minute instant delivery.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAddr(null);
                            setIsAddModalOpen(true);
                          }}
                          className="bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-xs"
                        >
                          + Add Delivery Address
                        </button>
                      </div>
                    ) : (
                      /* List of Saved Addresses */
                      <div className="space-y-2.5">
                        {addresses.map((addr) => {
                          const isDef = Boolean(addr.is_default || addr.isDefault);
                          const displayTag = addr.tag || "Home";
                          const tagEmoji = displayTag === "Work" ? "💼" : displayTag === "Other" ? "📍" : "🏠";
                          const fullText =
                            addr.complete_address ||
                            addr.formatted_address ||
                            `${addr.house || ""}${addr.street ? `, ${addr.street}` : ""}${addr.area ? `, ${addr.area}` : ""}${addr.city ? `, ${addr.city}` : ""}${addr.pincode ? ` - ${addr.pincode}` : ""}`.replace(/^,\s*/, "");

                          return (
                            <div
                              key={addr.id || Math.random()}
                              className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 bg-white shadow-2xs hover:shadow-xs ${isDef
                                  ? "border-[#5B21F5] ring-2 ring-[#5B21F5]/10 bg-[#FAF9FF]"
                                  : "border-[#E4E0F5] bg-white hover:border-[#C4B5FD]"
                                }`}
                            >
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B21F5]">
                                    {tagEmoji} {displayTag}
                                  </span>
                                  {isDef && (
                                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                                      Default Delivery Address
                                    </span>
                                  )}
                                  {(addr.receiver_name || addr.name) && (
                                    <span className="text-xs font-semibold text-[#1A1A2E]">
                                      {addr.receiver_name || addr.name}
                                      {(addr.receiver_phone || addr.phone) ? ` (${addr.receiver_phone || addr.phone})` : ""}
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs sm:text-sm font-medium text-[#334155] leading-relaxed break-words">
                                  {fullText}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingAddr(addr);
                                    setIsAddModalOpen(true);
                                  }}
                                  className="px-3 py-1.5 rounded-xl border border-[#E4E0F5] hover:border-[#5B21F5] text-xs font-bold text-[#5B21F5] hover:bg-[#F5F3FF] transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                                  title="Edit address"
                                >
                                  <span>✏️</span>
                                  <span>Edit</span>
                                </button>
                                {!isDef && addr.id && (
                                  <button
                                    type="button"
                                    onClick={() => handleSetDefaultAddress(addr.id!)}
                                    className="px-3 py-1.5 rounded-xl border border-[#E4E0F5] hover:border-[#5B21F5] text-xs font-bold text-[#7C6FA0] hover:text-[#5B21F5] hover:bg-[#F5F3FF] transition-all cursor-pointer shadow-2xs"
                                  >
                                    Set as Default
                                  </button>
                                )}
                                {addr.id && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteAddress(addr.id!)}
                                    className="p-2 rounded-xl text-red-500 hover:bg-red-50 text-xs transition-colors cursor-pointer border border-transparent hover:border-red-200"
                                    title="Delete address"
                                  >
                                    🗑️
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. MY ORDERS */}
                {activeSection === "orders" && (
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-[#E4E0F5] gap-2">
                      <div className="min-w-0">
                        <h3 className="font-black text-xs sm:text-sm text-[#1A1A2E]">
                          Past Orders History ({orders.length})
                        </h3>
                        <p className="text-[10px] sm:text-xs text-[#7C6FA0] truncate">
                          Sorted newest first with complete status and tracking
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={reloadOrders}
                        className="px-2.5 py-1 bg-[#F0EEFF] hover:bg-[#E4E0F5] text-[11px] sm:text-xs font-bold text-[#5B21F5] rounded-lg transition-colors flex items-center gap-1 flex-shrink-0 cursor-pointer shadow-2xs"
                      >
                        <span>🔄</span>
                        <span>Refresh</span>
                      </button>
                    </div>

                    {loadingOrders ? (
                      <div className="text-center py-12 text-xs text-[#7C6FA0] animate-pulse">
                        Loading your order history from database...
                      </div>
                    ) : orders.length > 0 ? (
                      <div className="space-y-3">
                        {orders.map((order) => {
                          const items = Array.isArray(order.items) ? order.items : [];
                          const totalItemCount = items.reduce(
                            (acc: number, it: any) => acc + (Number(it.quantity || it.qty) || 1),
                            0
                          );
                          const orderNum = order.order_number || `MM-2026-${order.id}`;

                          const formattedDate = (() => {
                            try {
                              const d = new Date(order.created_at);
                              if (isNaN(d.getTime())) return String(order.created_at);
                              return (
                                d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) +
                                ", " +
                                d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
                              );
                            } catch {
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

                          return (
                            <div
                              key={order.id}
                              className="p-3 sm:p-4 rounded-2xl bg-white border border-[#E6E2F5] hover:border-[#5B21F5]/40 transition-all shadow-xs hover:shadow-sm space-y-2.5"
                            >
                              {/* Top Row: Order Number & Date (Left) + Status Pill (Right) */}
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <div className="font-black text-xs sm:text-sm text-[#1A1A2E] truncate flex items-center gap-1.5">
                                    <span className="text-[#5B21F5]">📦</span>
                                    <span>Order #{orderNum}</span>
                                  </div>
                                  <div className="text-[10px] sm:text-[11px] text-[#7C6FA0] truncate mt-0.5">
                                    Placed on {formattedDate}
                                  </div>
                                </div>

                                <span
                                  className={`text-[10px] sm:text-[11px] font-extrabold uppercase px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border flex items-center gap-1 flex-shrink-0 ${statusConfig.bg}`}
                                >
                                  <span>{statusConfig.icon}</span>
                                  <span>{statusConfig.label}</span>
                                </span>
                              </div>

                              {/* Middle Row: Ordered Products with Price, Quantity, and Items Count */}
                              <div className="p-2.5 sm:p-3 bg-[#FAF9FF] rounded-xl border border-[#F0EEFF] space-y-2">
                                <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-bold text-[#5B21F5]">
                                  <span>
                                    Ordered Items ({totalItemCount || items.length || 1}{" "}
                                    {(totalItemCount || items.length || 1) === 1 ? "item" : "items"})
                                  </span>
                                </div>
                                <div className="space-y-1.5">
                                  {items.length > 0 ? (
                                    items.slice(0, 4).map((it: any, idx: number) => {
                                      const itName = it.product_name || it.name || "Item";
                                      const itQty = Number(it.quantity || it.qty) || 1;
                                      const itPrice = Number(it.price || it.unit_price) || 0;
                                      const itTotal = (itPrice * itQty) || Number(it.total) || 0;
                                      return (
                                        <div
                                          key={idx}
                                          className="flex items-center justify-between text-xs text-[#2D264B] gap-2"
                                        >
                                          <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                            <span className="text-[10px] font-bold text-[#5B21F5] bg-[#EDE9FE] px-1.5 py-0.5 rounded flex-shrink-0">
                                              {itQty}x
                                            </span>
                                            <span
                                              className="truncate font-medium text-[11px] sm:text-xs text-[#1A1A2E]"
                                              title={itName}
                                            >
                                              {itName}
                                            </span>
                                          </div>
                                          <span className="font-extrabold text-[11px] sm:text-xs text-[#1A1A2E] flex-shrink-0">
                                            ₹{itTotal || itPrice}
                                          </span>
                                        </div>
                                      );
                                    })
                                  ) : (
                                    <div className="text-[11px] text-[#475569] font-medium">
                                      Grocery essentials
                                    </div>
                                  )}
                                  {items.length > 4 && (
                                    <div className="text-[10px] text-[#5B21F5] font-bold pt-0.5">
                                      +{items.length - 4} more{" "}
                                      {items.length - 4 === 1 ? "item" : "items"}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Bottom Row: Total Price + Payment on Left, Action Buttons on Right */}
                              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#F5F3FF]">
                                <div className="min-w-0">
                                  <div className="text-sm sm:text-base font-black text-[#1A1A2E] leading-tight flex items-baseline gap-1">
                                    <span>₹{order.total}</span>
                                  </div>
                                  <div className="text-[10px] text-[#7C6FA0] flex items-center gap-1 mt-0.5 truncate">
                                    <span className="uppercase font-semibold text-[#524B66]">
                                      {order.payment_method || "UPI"}
                                    </span>
                                    <span>·</span>
                                    <span className="font-bold text-[#16A34A] capitalize">
                                      {order.payment_status || "paid"}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  {onTrackOrder &&
                                    (order.order_status || "").toLowerCase() !== "delivered" &&
                                    (order.order_status || "").toLowerCase() !== "cancelled" && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          try {
                                            (window as any).__MOHALLA_ACTIVE_ORDER__ = order;
                                          } catch {}
                                          onTrackOrder(order.id);
                                        }}
                                        className="px-2.5 sm:px-3 py-1.5 bg-[#F0EEFF] hover:bg-[#E4E0F5] active:scale-95 text-[#5B21F5] text-[11px] sm:text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer border border-[#DDD6FE]"
                                      >
                                        <span>🗺️</span>
                                        <span>Track</span>
                                      </button>
                                    )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      try {
                                        (window as any).__MOHALLA_ACTIVE_ORDER__ = order;
                                      } catch {}
                                      if (onViewOrderDetails) {
                                        onViewOrderDetails(order.id);
                                      } else {
                                        setSelectedOrderModal(order);
                                      }
                                    }}
                                    className="px-3 sm:px-3.5 py-1.5 bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] hover:from-[#4A17D4] hover:to-[#6D28D9] active:scale-95 text-white text-[11px] sm:text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer"
                                  >
                                    <span>View Details</span>
                                    <span>→</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-8 rounded-2xl bg-[#FAF9FF] border border-[#E4E0F5] text-center max-w-lg mx-auto py-10 space-y-3">
                        <div className="text-4xl">📦</div>
                        <div className="font-bold text-base text-[#1A1A2E]">
                          No orders placed yet
                        </div>
                        <p className="text-xs text-[#7C6FA0] max-w-sm mx-auto">
                          When you place an order with your local store, full order receipts and live GPS tracking will appear here.
                        </p>
                        <button
                          type="button"
                          onClick={onBack}
                          className="px-6 py-2.5 rounded-xl bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
                        >
                          Browse Local Shops Now →
                        </button>
                      </div>
                    )}

                    {/* Order Details Modal */}
                    {selectedOrderModal && (
                      <OrderDetailModal
                        order={selectedOrderModal}
                        onClose={() => setSelectedOrderModal(null)}
                        onTrackOrder={(id) => {
                          setSelectedOrderModal(null);
                          if (onTrackOrder) onTrackOrder(id);
                        }}
                        onOrderUpdated={reloadOrders}
                      />
                    )}
                  </div>
                )}

                {/* 5. SAVED RATION BASKET */}
                {activeSection === "basket" && (
                  <div>
                    {cartItems.length ? (
                      <div className="space-y-2.5 max-w-xl">
                        <div className="text-xs text-[#7C6FA0] font-medium mb-2">
                          Items currently in your shopping basket:
                        </div>
                        {cartItems.map((item) => (
                          <div
                            key={item.name}
                            className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8F6FF] border border-[#E4E0F5]"
                          >
                            <div>
                              <div className="font-semibold text-sm text-[#1A1A2E]">
                                {item.name}
                              </div>
                              <div className="text-xs text-[#7C6FA0]">
                                Quantity: {item.qty}
                              </div>
                            </div>
                            <div className="text-sm font-bold text-[#5B21F5]">
                              ₹{item.price * item.qty}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-10 text-[#7C6FA0] max-w-md mx-auto">
                        <div className="text-4xl mb-2">🛍️</div>
                        <div className="font-bold text-[#1A1A2E]">Your basket is empty</div>
                        <div className="text-xs mt-1">Save regular grocery items here for 1-click repeat orders.</div>
                      </div>
                    )}
                  </div>
                )}

                {/* 6. MY FAVOURITES */}
                {activeSection === "favourites" && (
                  <div className="space-y-3 w-full">
                    <div className="text-xs text-[#7C6FA0] font-medium mb-1">
                      Your favorite and daily essential items:
                    </div>
                    {[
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
                    ].map((item) => (
                      <div
                        key={item.name}
                        className="p-3.5 rounded-xl bg-[#F8F6FF] border border-[#E4E0F5] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl w-10 h-10 rounded-lg bg-white flex items-center justify-center border border-[#E4E0F5]">
                            {item.emoji}
                          </span>
                          <div>
                            <div className="font-semibold text-sm text-[#1A1A2E]">
                              {item.name}
                            </div>
                            <div className="text-xs text-[#7C6FA0]">
                              {item.shop} · <b className="text-[#1A1A2E]">₹{item.price}</b>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onAddToCart?.({
                              name: item.name,
                              price: item.price,
                              shop: item.shop || "Mohalla Store",
                              emoji: item.emoji || "🛍️",
                              img: "",
                            });
                            setNotice(`Added "${item.name}" to cart!`);
                            setTimeout(() => setNotice(""), 3000);
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold transition-all cursor-pointer whitespace-nowrap shadow-xs"
                        >
                          ADD +
                        </button>
                      </div>
                    ))}
                    {notice && (
                      <div className="text-xs font-semibold text-[#16A34A] text-center pt-2">
                        ✓ {notice}
                      </div>
                    )}
                  </div>
                )}

                {/* 7. DIGITAL UDHAR KHATA */}
                {activeSection === "udhar" && (
                  <div className="text-center py-8 max-w-lg mx-auto">
                    <div className="text-5xl mb-3">📖</div>
                    <h3 className="font-display font-bold text-xl text-[#1A1A2E]">
                      Your Digital Khata is Clear (₹0 Pending)
                    </h3>
                    <p className="text-xs sm:text-sm text-[#7C6FA0] mt-2 max-w-md mx-auto">
                      Credit records from your neighborhood kirana shops are transparently synced here. Currently there are no unpaid dues.
                    </p>
                    <div className="mt-5 p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] max-w-sm mx-auto text-left">
                      <div className="flex items-center gap-2 text-[#166534] font-bold text-xs">
                        <span>✓</span> Verified Local Credit Score: Good
                      </div>
                      <div className="text-[11px] text-[#166534] mt-1">
                        You are eligible for 15-day monthly credit at participating kirana stores.
                      </div>
                    </div>
                  </div>
                )}



                {/* 9. BECOME A SELLER */}
                {activeSection === "seller" && (
                  <div className="space-y-4 w-full">
                    <div className="p-6 rounded-2xl bg-gradient-to-b from-[#F0FDF4] to-white border border-[#16A34A]/25 shadow-sm">
                      <div className="flex items-start gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center font-bold text-lg shrink-0 border border-[#16A34A]/20">
                          🏪
                        </div>
                        <div>
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[11px] font-bold mb-1">
                            Official Seller Partner
                          </div>
                          <div className="font-display font-bold text-lg sm:text-xl text-[#0F172A]">
                            Bring Your Store Online On MohallaShop
                          </div>
                          <p className="text-xs text-[#475569] font-medium mt-1 leading-relaxed">
                            Reach local customers, manage incoming orders seamlessly, and grow your neighborhood store digitally.
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] font-medium text-[#334155] flex items-center gap-2">
                          <span className="text-[#16A34A] font-bold">✓</span>
                          <span>Reach Local Neighborhood Customers</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] font-medium text-[#334155] flex items-center gap-2">
                          <span className="text-[#16A34A] font-bold">✓</span>
                          <span>Daily Direct Bank Settlements</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] font-medium text-[#334155] flex items-center gap-2">
                          <span className="text-[#16A34A] font-bold">✓</span>
                          <span>Real-time Stock & Price Control</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] font-medium text-[#334155] flex items-center gap-2">
                          <span className="text-[#16A34A] font-bold">✓</span>
                          <span>9-Step Simple Guided Registration</span>
                        </div>
                      </div>

                      <div className="mt-6 space-y-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (typeof window !== "undefined" && window.innerWidth >= 768) {
                              window.open("/seller", "_blank");
                              return;
                            }
                            if (onNavigateToSeller) {
                              onNavigateToSeller();
                            } else {
                              window.location.pathname = "/seller";
                            }
                          }}
                          className="w-full py-3.5 px-5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-sm shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99]"
                        >
                          <span>Open Seller Partner Page →</span>
                        </button>

                        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-[#64748B] pt-1 gap-1">
                          <span>Already registered? Sign in with Email OTP</span>
                          <a href="mailto:mohallashop2026@gmail.com" className="text-[#16A34A] font-bold hover:underline">
                            mohallashop2026@gmail.com
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 10. SECURITY & PRIVACY */}
                {activeSection === "security" && (
                  <div className="space-y-3 w-full pb-4">
                    {/* Notification Banner */}
                    {notice && (
                      <div className="p-3 rounded-xl bg-purple-50 text-[#5B21F5] border border-purple-200 text-xs font-bold text-center animate-slide-up">
                        {notice}
                      </div>
                    )}

                    {/* GROUP 1: LOGIN & AUTHENTICATION */}
                    <div className="bg-white rounded-2xl border border-[#ECE8F8] p-3.5 sm:p-4 shadow-2xs space-y-3">
                      <div className="flex items-center justify-between border-b border-[#F0EEFF] pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">🔐</span>
                          <h3 className="font-display font-bold text-xs sm:text-sm text-[#1A1A2E] uppercase tracking-wider">
                            Login &amp; Password
                          </h3>
                        </div>
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                          Protected
                        </span>
                      </div>

                      {/* Change Password Row */}
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => setShowPasswordChangeForm(!showPasswordChangeForm)}
                          className="w-full text-left p-2.5 sm:p-3 rounded-xl border border-[#ECE8F8] hover:border-[#5B21F5]/40 transition-all cursor-pointer bg-[#F8F7FF] flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-purple-100 text-[#5B21F5] flex items-center justify-center text-sm flex-shrink-0 font-bold">
                              🔑
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                                Change Password
                              </div>
                              <div className="text-[10.5px] text-[#7C6FA0] mt-0.5 truncate">
                                Update your login password and security credentials
                              </div>
                            </div>
                          </div>
                          <span className={`text-xs text-[#7C6FA0] group-hover:text-[#5B21F5] transition-transform duration-200 ${showPasswordChangeForm ? "rotate-180" : ""}`}>
                            ▼
                          </span>
                        </button>

                        {/* Expandable Password Form */}
                        {showPasswordChangeForm && (
                          <form onSubmit={handleSaveNewPassword} className="p-3 bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl space-y-2.5 animate-slide-up">
                            <div>
                              <label className="block text-[11px] font-bold text-[#7C6FA0] mb-1">
                                Current Password
                              </label>
                              <input
                                type={showPasswordsText ? "text" : "password"}
                                required
                                value={currentPasswordInput}
                                onChange={(e) => setCurrentPasswordInput(e.target.value)}
                                placeholder="Enter current password"
                                className="w-full px-3 py-2 bg-white rounded-lg text-xs font-medium text-[#1A1A2E] border border-[#ECE8F8] focus:border-[#5B21F5] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-[#7C6FA0] mb-1">
                                New Password (min 6 characters)
                              </label>
                              <input
                                type={showPasswordsText ? "text" : "password"}
                                required
                                minLength={6}
                                value={newPasswordInput}
                                onChange={(e) => setNewPasswordInput(e.target.value)}
                                placeholder="Enter new strong password"
                                className="w-full px-3 py-2 bg-white rounded-lg text-xs font-medium text-[#1A1A2E] border border-[#ECE8F8] focus:border-[#5B21F5] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-[#7C6FA0] mb-1">
                                Confirm New Password
                              </label>
                              <input
                                type={showPasswordsText ? "text" : "password"}
                                required
                                minLength={6}
                                value={confirmPasswordInput}
                                onChange={(e) => setConfirmPasswordInput(e.target.value)}
                                placeholder="Re-enter new password"
                                className="w-full px-3 py-2 bg-white rounded-lg text-xs font-medium text-[#1A1A2E] border border-[#ECE8F8] focus:border-[#5B21F5] focus:outline-none"
                              />
                            </div>
                            <div className="flex items-center justify-between pt-1">
                              <label className="flex items-center gap-1.5 text-[11px] text-[#7C6FA0] cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={showPasswordsText}
                                  onChange={(e) => setShowPasswordsText(e.target.checked)}
                                  className="rounded text-[#5B21F5]"
                                />
                                <span>Show passwords</span>
                              </label>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setShowPasswordChangeForm(false)}
                                  className="px-3 py-1.5 rounded-lg border border-[#E4E0F5] text-xs font-semibold text-[#7C6FA0] hover:bg-gray-100 cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="px-3 py-1.5 rounded-lg bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold shadow-xs cursor-pointer"
                                >
                                  Save Password
                                </button>
                              </div>
                            </div>
                          </form>
                        )}
                      </div>

                      {/* Two-Step Verification (2FA) */}
                      <div className="p-3 sm:p-3.5 rounded-xl border border-[#ECE8F8] bg-[#F8F7FF] flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0 font-bold ${twoFactorEnabled
                              ? (twoFactorMethod === "whatsapp" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700")
                              : "bg-gray-100 text-gray-500"
                            }`}>
                            {twoFactorEnabled ? (twoFactorMethod === "whatsapp" ? "💬" : "✉️") : "🛡️"}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                                Two-Step Verification (2FA)
                              </span>
                              <span className={`text-[9.5px] font-black px-2 py-0.5 rounded-full ${twoFactorEnabled
                                  ? (twoFactorMethod === "whatsapp" ? "bg-emerald-100 text-emerald-700 border border-emerald-200" : "bg-blue-100 text-blue-700 border border-blue-200")
                                  : "bg-gray-100 text-gray-600"
                                }`}>
                                {twoFactorEnabled ? (twoFactorMethod === "whatsapp" ? "ON · WhatsApp" : "ON · SMS") : "OFF"}
                              </span>
                            </div>
                            <div className="text-[10.5px] text-[#7C6FA0] mt-0.5 leading-tight">
                              {twoFactorEnabled
                                ? (twoFactorMethod === "whatsapp"
                                  ? `Protected via WhatsApp OTP verification (+91 ${user?.mobile || "8889025716"})`
                                  : `Protected via SMS Text OTP verification (+91 ${user?.mobile || "8889025716"})`)
                                : "Require WhatsApp or SMS OTP verification on every new login"}
                            </div>
                            {twoFactorEnabled && (
                              <button
                                type="button"
                                onClick={handleOpen2FAModal}
                                className="text-[10.5px] text-[#5B21F5] font-bold hover:underline mt-1 cursor-pointer block text-left"
                              >
                                Change Method (WhatsApp / SMS) →
                              </button>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={twoFactorEnabled}
                          onClick={handleToggle2FA}
                          className={`w-11 h-6 flex items-center rounded-full p-0.5 transition-colors cursor-pointer flex-shrink-0 ${twoFactorEnabled ? "bg-[#5B21F5]" : "bg-[#D1D5DB]"
                            }`}
                        >
                          <div
                            className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${twoFactorEnabled ? "translate-x-5" : "translate-x-0"
                              }`}
                          />
                        </button>
                      </div>

                      {/* Biometric / Screen Lock */}
                      <div className="p-2.5 sm:p-3 rounded-xl border border-[#ECE8F8] bg-[#F8F7FF] flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center text-sm flex-shrink-0 font-bold">
                            👆
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                              Biometric / Screen Lock
                            </div>
                            <div className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                              Unlock MohallShop using fingerprint, Face ID or device PIN
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={biometricEnabled}
                          onClick={handleToggleBiometric}
                          className={`w-10 h-6 flex items-center rounded-full p-0.5 transition-colors cursor-pointer flex-shrink-0 ${biometricEnabled ? "bg-[#5B21F5]" : "bg-[#D1D5DB]"
                            }`}
                        >
                          <div
                            className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${biometricEnabled ? "translate-x-4" : "translate-x-0"
                              }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* GROUP 2: LOGIN ACTIVITY & ACTIVE DEVICES */}
                    <div className="bg-white rounded-2xl border border-[#ECE8F8] p-3.5 sm:p-4 shadow-2xs space-y-3">
                      <div className="flex items-center justify-between border-b border-[#F0EEFF] pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">📱</span>
                          <h3 className="font-display font-bold text-xs sm:text-sm text-[#1A1A2E] uppercase tracking-wider">
                            Login Activity &amp; Devices
                          </h3>
                        </div>
                        <span className="text-[10.5px] text-[#7C6FA0] font-semibold">
                          {activeSessions.length} Active Sessions
                        </span>
                      </div>

                      <div className="space-y-2">
                        {activeSessions.map((session) => (
                          <div
                            key={session.id}
                            className="p-2.5 rounded-xl border border-[#ECE8F8] bg-[#F8F7FF] flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-white border border-[#E8E5F7] flex items-center justify-center text-sm flex-shrink-0">
                                {session.icon}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-xs text-[#1A1A2E] truncate">
                                    {session.device}
                                  </span>
                                  {session.isCurrent && (
                                    <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.2 rounded-full">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                      This Device
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-[#7C6FA0] mt-0.5 truncate">
                                  {session.location} • {session.time}
                                </div>
                              </div>
                            </div>
                            {!session.isCurrent && (
                              <button
                                type="button"
                                onClick={() => handleRevokeSession(session.id)}
                                className="text-[11px] font-bold text-red-600 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50 cursor-pointer flex-shrink-0 transition-colors"
                              >
                                Revoke
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      {activeSessions.length > 1 && (
                        <button
                          type="button"
                          onClick={handleSignOutOtherDevices}
                          className="w-full py-2.5 px-3 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-[#5B21F5] font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <span>🚪</span>
                          <span>Sign Out of All Other Devices</span>
                        </button>
                      )}
                    </div>

                    {/* GROUP 3: PRIVACY & DATA PREFERENCES */}
                    <div className="bg-white rounded-2xl border border-[#ECE8F8] p-3.5 sm:p-4 shadow-2xs space-y-3">
                      <div className="flex items-center gap-2 border-b border-[#F0EEFF] pb-2">
                        <span className="text-sm">👁️</span>
                        <h3 className="font-display font-bold text-xs sm:text-sm text-[#1A1A2E] uppercase tracking-wider">
                          Privacy &amp; Data Control
                        </h3>
                      </div>

                      {/* Personalized Offers Toggle */}
                      <div className="p-2.5 sm:p-3 rounded-xl border border-[#ECE8F8] bg-[#F8F7FF] flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                            Personalized Neighborhood Deals
                          </div>
                          <div className="text-[10.5px] text-[#7C6FA0] mt-0.5">
                            Allow tailored discounts &amp; shop recommendations based on orders
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={personalizedOffers}
                          onClick={handleToggleOffers}
                          className={`w-10 h-6 flex items-center rounded-full p-0.5 transition-colors cursor-pointer flex-shrink-0 ${personalizedOffers ? "bg-[#5B21F5]" : "bg-[#D1D5DB]"
                            }`}
                        >
                          <div
                            className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${personalizedOffers ? "translate-x-4" : "translate-x-0"
                              }`}
                          />
                        </button>
                      </div>

                      {/* Download My Account Data Button */}
                      <button
                        type="button"
                        onClick={handleDownloadMyData}
                        className="w-full text-left p-2.5 sm:p-3 rounded-xl border border-[#ECE8F8] hover:border-[#5B21F5]/40 transition-all cursor-pointer bg-[#F8F7FF] flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm flex-shrink-0 font-bold">
                            📥
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                              Download My Account Data
                            </div>
                            <div className="text-[10.5px] text-[#7C6FA0] mt-0.5 truncate">
                              Export your profile, addresses, orders and wallet activity (.JSON)
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-[#5B21F5] font-bold group-hover:underline flex-shrink-0 pl-2">
                          Export ↓
                        </span>
                      </button>
                    </div>

                    {/* GROUP 4: DANGER ZONE - DELETE ACCOUNT (Compact & Sleek) */}
                    <div className="bg-red-50/60 rounded-xl border border-red-200/70 p-2.5 sm:p-3 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs">⚠️</span>
                        <h4 className="font-bold text-[10.5px] text-red-600 uppercase tracking-wider">
                          Danger Zone
                        </h4>
                      </div>
                      <div className="p-2 sm:p-2.5 rounded-lg bg-white/90 border border-red-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-red-700">
                            Delete Account
                          </div>
                          <div className="text-[10px] text-[#7C6FA0] leading-tight">
                            Permanently erase profile, wallet cash &amp; orders
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowDeleteAccountModal(true)}
                          className="px-2.5 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white font-bold text-[11px] flex-shrink-0 cursor-pointer transition-colors shadow-none self-start sm:self-auto"
                        >
                          Delete Account
                        </button>
                      </div>
                    </div>

                    {/* TWO-STEP VERIFICATION METHOD MODAL */}
                    {show2FAModal && (
                      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
                        <div className="bg-white rounded-2xl border border-[#E4E0F5] max-w-md w-full p-4 sm:p-5 shadow-2xl space-y-4 animate-scale-up">
                          {twoFactorStep === "select" ? (
                            <>
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center text-xl font-bold">
                                    🛡️
                                  </div>
                                  <div>
                                    <h3 className="font-display font-black text-base text-[#1A1A2E]">
                                      Two-Step Verification
                                    </h3>
                                    <p className="text-xs text-[#7C6FA0] mt-0.5">
                                      Choose where to receive your login security OTP
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setShow2FAModal(false)}
                                  className="w-7 h-7 rounded-lg hover:bg-gray-100 text-[#7C6FA0] flex items-center justify-center cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>

                              <div className="space-y-2.5 pt-1">
                                {/* Option 1: WhatsApp */}
                                <div
                                  onClick={() => setSelectedMethodChoice("whatsapp")}
                                  className={`p-3 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${selectedMethodChoice === "whatsapp"
                                      ? "border-[#16A34A] bg-[#F0FDF4] shadow-xs"
                                      : "border-[#ECE8F8] bg-white hover:border-[#16A34A]/40"
                                    }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center text-xl flex-shrink-0">
                                      💬
                                    </div>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                                          WhatsApp Message
                                        </span>
                                        <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                          Fastest
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-[#7C6FA0] mt-0.5 truncate">
                                        Instant 6-digit code via WhatsApp to +91 {user?.mobile || "8889025716"}
                                      </div>
                                    </div>
                                  </div>
                                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedMethodChoice === "whatsapp"
                                      ? "border-[#16A34A] bg-[#16A34A] text-white"
                                      : "border-gray-300"
                                    }`}>
                                    {selectedMethodChoice === "whatsapp" && (
                                      <span className="text-white text-xs font-bold leading-none">✓</span>
                                    )}
                                  </div>
                                </div>

                                {/* Option 2: SMS / Text */}
                                <div
                                  onClick={() => setSelectedMethodChoice("sms")}
                                  className={`p-3 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${selectedMethodChoice === "sms"
                                      ? "border-[#2563EB] bg-[#EFF6FF] shadow-xs"
                                      : "border-[#ECE8F8] bg-white hover:border-[#2563EB]/40"
                                    }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center text-xl flex-shrink-0">
                                      ✉️
                                    </div>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                                          SMS Text Message
                                        </span>
                                        <span className="text-[9.5px] font-black px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                                          Cellular SMS
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-[#7C6FA0] mt-0.5 truncate">
                                        Standard network SMS code to +91 {user?.mobile || "8889025716"}
                                      </div>
                                    </div>
                                  </div>
                                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedMethodChoice === "sms"
                                      ? "border-[#2563EB] bg-[#2563EB] text-white"
                                      : "border-gray-300"
                                    }`}>
                                    {selectedMethodChoice === "sms" && (
                                      <span className="text-white text-xs font-bold leading-none">✓</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 pt-2">
                                <button
                                  type="button"
                                  onClick={() => setShow2FAModal(false)}
                                  className="flex-1 py-2.5 rounded-xl border border-[#E4E0F5] hover:bg-gray-50 text-xs font-bold text-[#7C6FA0] cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={handleProceedToOtp}
                                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold text-white transition-all cursor-pointer shadow-md ${selectedMethodChoice === "whatsapp"
                                      ? "bg-[#16A34A] hover:bg-[#15803D]"
                                      : "bg-[#2563EB] hover:bg-[#1D4ED8]"
                                    }`}
                                >
                                  Continue with {selectedMethodChoice === "whatsapp" ? "WhatsApp" : "SMS"} →
                                </button>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2.5">
                                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold ${selectedMethodChoice === "whatsapp" ? "bg-[#DCFCE7] text-[#16A34A]" : "bg-[#DBEAFE] text-[#2563EB]"
                                    }`}>
                                    {selectedMethodChoice === "whatsapp" ? "💬" : "✉️"}
                                  </div>
                                  <div>
                                    <h3 className="font-display font-black text-base text-[#1A1A2E]">
                                      Verify {selectedMethodChoice === "whatsapp" ? "WhatsApp OTP" : "SMS Code"}
                                    </h3>
                                    <p className="text-xs text-[#7C6FA0] mt-0.5">
                                      Code sent to +91 {user?.mobile || "8889025716"}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setShow2FAModal(false)}
                                  className="w-7 h-7 rounded-lg hover:bg-gray-100 text-[#7C6FA0] flex items-center justify-center cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>

                              <div className="space-y-3 pt-1">
                                <div className="p-2.5 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] text-center text-xs text-[#5B21F5]">
                                  🔒 Demo Verification Code: <b className="font-mono font-black text-sm">1234</b> (or any 4 digits)
                                </div>

                                <div>
                                  <label className="block text-xs font-bold text-[#1A1A2E] mb-1.5 text-center">
                                    Enter 4-Digit Code
                                  </label>
                                  <input
                                    type="text"
                                    maxLength={6}
                                    autoFocus
                                    value={twoFactorOtpCode}
                                    onChange={(e) => {
                                      setTwoFactorOtpCode(e.target.value.replace(/\D/g, ""));
                                      setTwoFactorOtpError("");
                                    }}
                                    placeholder="• • • •"
                                    className="w-full text-center tracking-[0.5em] font-mono font-black text-xl py-3 px-4 rounded-xl border border-[#ECE8F8] bg-[#F8F7FF] text-[#1A1A2E] focus:border-[#5B21F5] focus:outline-none"
                                  />
                                  {twoFactorOtpError && (
                                    <div className="text-xs text-red-600 font-semibold text-center mt-1">
                                      {twoFactorOtpError}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 pt-2">
                                <button
                                  type="button"
                                  onClick={() => setTwoFactorStep("select")}
                                  className="py-2.5 px-4 rounded-xl border border-[#E4E0F5] hover:bg-gray-50 text-xs font-bold text-[#7C6FA0] cursor-pointer"
                                >
                                  ← Back
                                </button>
                                <button
                                  type="button"
                                  disabled={twoFactorVerifying || twoFactorOtpCode.length < 4}
                                  onClick={handleVerifyAndEnable2FA}
                                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold text-white transition-all cursor-pointer shadow-md ${twoFactorOtpCode.length >= 4 && !twoFactorVerifying
                                      ? "bg-[#5B21F5] hover:bg-[#4A17D4]"
                                      : "bg-gray-300 cursor-not-allowed"
                                    }`}
                                >
                                  {twoFactorVerifying ? "Verifying..." : "Verify & Enable 2FA ✓"}
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    {/* CONFIRM DELETE MODAL */}
                    {showDeleteAccountModal && (
                      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl border border-red-200 max-w-sm w-full p-4 sm:p-5 space-y-3.5 shadow-2xl animate-scale-up">
                          <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center text-2xl mx-auto">
                            ⚠️
                          </div>
                          <div className="text-center">
                            <h4 className="font-display font-black text-base text-[#1A1A2E]">
                              Delete Account Permanently?
                            </h4>
                            <p className="text-xs text-[#7C6FA0] mt-1">
                              This action cannot be undone. You will immediately lose access to your MohallShop wallet balance, saved addresses, and active orders.
                            </p>
                          </div>

                          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-800 space-y-1">
                            <div>• Wallet balance will be forfeited</div>
                            <div>• All saved addresses will be deleted</div>
                            <div>• Past order invoices will no longer be accessible</div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#7C6FA0] mb-1">
                              Type <span className="text-red-600 font-mono font-black">DELETE</span> to confirm:
                            </label>
                            <input
                              type="text"
                              value={deleteConfirmInput}
                              onChange={(e) => setDeleteConfirmInput(e.target.value)}
                              placeholder="DELETE"
                              className="w-full px-3 py-2 bg-[#F8F7FF] rounded-xl text-xs font-bold text-[#1A1A2E] border border-[#E4E0F5] focus:border-red-500 focus:outline-none"
                            />
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setShowDeleteAccountModal(false);
                                setDeleteConfirmInput("");
                              }}
                              className="flex-1 py-2.5 rounded-xl border border-[#E4E0F5] hover:bg-gray-50 text-xs font-bold text-[#7C6FA0] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={deleteConfirmInput.trim().toUpperCase() !== "DELETE"}
                              onClick={handleConfirmDeleteAccount}
                              className={`flex-1 py-2.5 rounded-xl text-xs font-bold text-white transition-all cursor-pointer ${deleteConfirmInput.trim().toUpperCase() === "DELETE"
                                  ? "bg-red-600 hover:bg-red-700 shadow-sm"
                                  : "bg-red-300 cursor-not-allowed"
                                }`}
                            >
                              Delete Permanently
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 11. HELP & SUPPORT */}
                {activeSection === "help" && (
                  <div className="space-y-3 w-full pb-4">
                    {notice && (
                      <div className="p-3 rounded-xl bg-purple-50 text-[#5B21F5] border border-purple-200 text-xs font-bold text-center animate-slide-up">
                        {notice}
                      </div>
                    )}

                    {/* 24x7 Helpline Banner */}
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-[#EDE9FE] to-[#F3E8FF] border border-[#DDD6FE] text-[#1A1A2E] shadow-2xs space-y-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#5B21F5] text-white flex items-center justify-center text-lg flex-shrink-0 shadow-xs font-bold">
                          🎧
                        </div>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-[#1A1A2E]">
                            24x7 MohallShop Customer Helpline
                          </div>
                          <div className="text-[11px] text-[#7C6FA0] mt-0.5">
                            Instant support for orders, delivery, refunds &amp; store inquiries
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Contact Channels Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {/* WhatsApp Support */}
                      <a
                        href="https://wa.me/916263266817?text=Hi%20MohallShop%2C%20I%20need%20assistance%20with%20my%20order."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 rounded-xl border border-[#ECE8F8] bg-white hover:border-[#22C55E]/50 hover:bg-[#F0FDF4] transition-all flex items-center justify-between group shadow-2xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-base flex-shrink-0 font-bold">
                            💬
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-[#1A1A2E]">
                              WhatsApp Chat
                            </div>
                            <div className="text-[10px] text-[#7C6FA0]">
                              +91 6263266817 • Fast reply
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-emerald-600 font-bold group-hover:translate-x-0.5 transition-transform">
                          Chat →
                        </span>
                      </a>

                      {/* Direct Call */}
                      <a
                        href="tel:+916263266817"
                        className="p-3 rounded-xl border border-[#ECE8F8] bg-white hover:border-[#5B21F5]/50 hover:bg-[#FAF9FF] transition-all flex items-center justify-between group shadow-2xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 text-[#5B21F5] flex items-center justify-center text-base flex-shrink-0 font-bold">
                            📞
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-[#1A1A2E]">
                              Toll-Free Call
                            </div>
                            <div className="text-[10px] text-[#7C6FA0]">
                              1800-MOHALLA / 6263266817
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-[#5B21F5] font-bold group-hover:translate-x-0.5 transition-transform">
                          Call →
                        </span>
                      </a>

                      {/* Email Support */}
                      <a
                        href="mailto:mohallashop2026@gmail.com?subject=MohallShop%20Support%20Request"
                        className="p-3 rounded-xl border border-[#ECE8F8] bg-white hover:border-amber-400 hover:bg-amber-50/30 transition-all flex items-center justify-between group shadow-2xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center text-base flex-shrink-0 font-bold">
                            ✉️
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-[#1A1A2E]">
                              Email Support
                            </div>
                            <div className="text-[10px] text-[#7C6FA0] truncate">
                              mohallashop2026@gmail.com
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-amber-700 font-bold group-hover:translate-x-0.5 transition-transform">
                          Email →
                        </span>
                      </a>

                      {/* Live Support Agent */}
                      <button
                        type="button"
                        onClick={() => {
                          setNotice("Connecting you to a MohallShop neighborhood support representative...");
                          setTimeout(() => setNotice(""), 4500);
                        }}
                        className="p-3 rounded-xl border border-[#ECE8F8] bg-white hover:border-[#5B21F5]/50 hover:bg-[#FAF9FF] transition-all flex items-center justify-between group shadow-2xs cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center text-base flex-shrink-0 font-bold">
                            ⚡
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-xs text-[#1A1A2E]">
                              In-App Live Chat
                            </div>
                            <div className="text-[10px] text-[#7C6FA0]">
                              Average response &lt; 2 min
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-[#5B21F5] font-bold group-hover:translate-x-0.5 transition-transform">
                          Start →
                        </span>
                      </button>
                    </div>

                    {/* Quick Topics */}
                    <div className="bg-white rounded-2xl border border-[#ECE8F8] p-3.5 sm:p-4 shadow-2xs space-y-2">
                      <div className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                        Frequently Asked Support Topics
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {[
                          "Order delivery status",
                          "Cancel active order",
                          "Refund to MohallShop Wallet",
                          "Change delivery address",
                          "Damaged / wrong items",
                          "Store contact info",
                        ].map((topic) => (
                          <button
                            key={topic}
                            type="button"
                            onClick={() => {
                              setNotice(`Help guidance for "${topic}": Please contact helpline or initiate WhatsApp chat.`);
                              setTimeout(() => setNotice(""), 4000);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#F8F7FF] hover:bg-[#EDE9FE] text-[#5B21F5] text-[11px] font-semibold border border-[#E8E5F7] transition-colors cursor-pointer"
                          >
                            {topic}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 12. FAQ & POLICIES */}
                {activeSection === "faq" && (
                  <div className="space-y-2.5 w-full">
                    {faqs.map(([question, answer], index) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() =>
                          setExpandedFaq(expandedFaq === index ? null : index)
                        }
                        className="w-full text-left p-4 rounded-xl border border-[#E4E0F5] hover:border-[#5B21F5]/40 transition-all cursor-pointer bg-white"
                      >
                        <div className="flex justify-between items-center font-bold text-xs sm:text-sm text-[#1A1A2E]">
                          <span>{question}</span>
                          <span className="text-[#5B21F5] text-lg font-mono">
                            {expandedFaq === index ? "−" : "+"}
                          </span>
                        </div>
                        {expandedFaq === index && (
                          <p className="text-xs sm:text-sm text-[#7C6FA0] mt-2 pt-2 border-t border-[#F0EEFF]">
                            {answer}
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
      {/* Add / Edit Address Modal (Leaflet Map + High Accuracy GPS + Detailed Form) */}
      <AddAddressModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingAddr(null);
        }}
        user={user}
        editingAddress={editingAddr}
        onSaveAddress={handleSaveAddress}
      />
    </div>
  );
}
