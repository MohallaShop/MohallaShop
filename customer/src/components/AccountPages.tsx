import { useState, useEffect, useRef } from "react";
import type { AccountSection, CartItem, User, OrderRecord, Address } from "@/types";
import {
  apiFetchOrders,
  apiFetchAddresses,
  apiSaveAddress,
  apiUpdateAddress,
  apiDeleteAddress,
} from "@/lib/api";
import { getWalletData, syncWalletWithServer, addWalletFunds, MAX_WALLET_TOPUP, type WalletData } from "@/lib/wallet";
import OrderDetailModal from "./OrderDetailModal";
import { AddAddressModal } from "./AddAddressModal";
import { AccountSkeleton } from "@shared/components/PageSkeletons";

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
  offers: { title: "Offers & Rewards", icon: "\uD83C\uDF81", subtitle: "Available coupons and rewards" },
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

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const orderOwner = useRef(user?.id);
  orderOwner.current = user?.id;
  const [selectedOrderModal, setSelectedOrderModal] = useState<OrderRecord | null>(null);

  const reloadOrders = () => {
    if (!user?.id) {
      return;
    }
    if (orders.length === 0) {
      setLoadingOrders(true);
    }
    const owner = user.id;
    setOrdersError("");
    apiFetchOrders(owner)
      .then((data) => {
        if (orderOwner.current === owner && Array.isArray(data)) {
          setOrders(data);
        }
      })
      .catch((err) => { if (orderOwner.current === owner) setOrdersError(err.message || "Could not load orders."); })
      .finally(() => setLoadingOrders(false));
  };

  useEffect(() => {
    if (activeSection === "orders") {
      reloadOrders();
    }
  }, [activeSection, user?.id]);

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
    const amt = parseFloat(walletAmountInput);
    if (isNaN(amt) || amt < 1) {
      setWalletTopupNotice({ text: "Please enter a valid amount between ₹1 and ₹5,000.", type: "error" });
      return;
    }
    if (amt > MAX_WALLET_TOPUP) {
      setWalletTopupNotice({ text: `Maximum ₹${MAX_WALLET_TOPUP.toLocaleString("en-IN")} can be added in a single transaction.`, type: "error" });
      return;
    }
    if (onAddMoneyToWallet) {
      onAddMoneyToWallet(amt);
    } else {
      try {
        addWalletFunds(user?.id, amt, walletPaymentMethod || "UPI");
        setWalletTopupNotice({ text: `₹${amt.toLocaleString("en-IN")} added successfully to your wallet!`, type: "success" });
      } catch (e: any) {
        setWalletTopupNotice({ text: e?.message || "Failed to add money.", type: "error" });
      }
    }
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
    <div className="accountpages__container-001 animate-in fade-in">
      {/* ============================================================ */}
      {/* 1. ROOT PROFILE VIEW: SHOWS CUSTOMER CARD + SETTINGS LIST   */}
      {/* ============================================================ */}
      {activeSection === "menu" ? (
        <div className="accountpages__container-002">
          {/* 1. PROFILE & QUICK STATS CARD */}
          {user ? (
            <div className="accountpages__card-001">
              <div className="accountpages__layout-001">
                <div className="accountpages__layout-002">
                  {/* Circular Avatar */}
                  <div className="accountpages__container-003">
                    <div className="accountpages__pill-001">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="accountpages__image-001"
                        />
                      ) : (
                        (user.name || user.email || "B").charAt(0).toUpperCase()
                      )}
                    </div>
                  </div>

                  {/* Name and Mobile */}
                  <div className="accountpages__container-004">
                    <h1 className="accountpages__heading-001">
                      {user.name || (user.email ? user.email.split("@")[0] : "Bhanu")}
                    </h1>
                    <div className="accountpages__layout-003">
                      <svg className="accountpages__icon-001" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
                        <line x1="12" x2="12.01" y1="18" y2="18" />
                      </svg>
                      <span className="accountpages__text-001">{user.mobile ? `+91 ${user.mobile}` : "+91 8889025716"}</span>
                    </div>
                  </div>
                </div>

                {/* Edit Profile Button */}
                <button
                  type="button"
                  onClick={() => handleSelectSection("profile")}
                  className="accountpages__action-button-001"
                >
                  <span>Edit Profile</span>
                  <svg className="accountpages__icon-002" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>

              {/* Quick Stats: 3 Cards in one row (Vertical stack layout - 100% visible, zero truncation) */}
              <div className="accountpages__grid-001">
                {/* 1. My Orders */}
                <button
                  type="button"
                  onClick={() => handleSelectSection("orders")}
                  className="accountpages__action-button-002"
                >
                  <div className="accountpages__layout-004">
                    <div className="accountpages__layout-005">
                      <svg className="accountpages__icon-003" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                      </svg>
                    </div>
                    <svg className="accountpages__icon-004" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                  <div className="accountpages__container-005">
                    <div className="accountpages__container-006">
                      My Orders
                    </div>
                    <div className="accountpages__container-007">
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
                  className="accountpages__action-button-002"
                >
                  <div className="accountpages__layout-004">
                    <div className="accountpages__layout-006">
                      <svg className="accountpages__icon-005" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                        <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                        <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
                      </svg>
                    </div>
                    <svg className="accountpages__icon-006" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                  <div className="accountpages__container-005">
                    <div className="accountpages__container-006">
                      Wallet Cash
                    </div>
                    <div className="accountpages__container-008">
                      ₹{walletData.balance.toFixed(2)}
                    </div>
                  </div>
                </button>

                {/* 3. Saved Basket */}
                <button
                  type="button"
                  onClick={() => handleSelectSection("basket")}
                  className="accountpages__action-button-002"
                >
                  <div className="accountpages__layout-004">
                    <div className="accountpages__layout-007">
                      <svg className="accountpages__icon-007" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                      </svg>
                    </div>
                    <svg className="accountpages__icon-008" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                  <div className="accountpages__container-005">
                    <div className="accountpages__container-006">
                      Saved Basket
                    </div>
                    <div className="accountpages__container-007">
                      {cartItems.length} Items
                    </div>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="accountpages__card-002">
              <h2 className="accountpages__heading-002">
                Sign in to View Your Account
              </h2>
              <p className="accountpages__copy-001">
                Track orders, check your MohallShop wallet balance, and manage delivery addresses.
              </p>
              {onGoLogin && (
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="accountpages__action-button-003"
                >
                  Login / Register Now →
                </button>
              )}
            </div>
          )}

          {/* 2. RESPONSIVE SECTIONS GRID: 1 column on mobile (< 1024px), 2 columns on desktop (>= 1024px) */}
          <div className="accountpages__container-009">
            {/* LEFT COLUMN (ON DESKTOP): YOUR ACCOUNT + SELL & REWARDS */}
            <div className="accountpages__container-010">
              {/* SECTION 1: YOUR ACCOUNT (Only visible when user is logged in) */}
              {user && (
                <div>
                  <div className="accountpages__layout-008">
                    <h2 className="accountpages__heading-003">
                      Your Account
                    </h2>
                    <span className="accountpages__text-002">
                      Manage your account details
                    </span>
                  </div>
                  <div className="accountpages__card-003">
                    {/* Row 1: Personal Details */}
                    <button
                      type="button"
                      onClick={() => handleSelectSection("profile")}
                      className="accountpages__action-button-004"
                    >
                      <div className="accountpages__layout-009">
                        <div className="accountpages__layout-010">
                          <svg className="accountpages__icon-009" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                          </svg>
                        </div>
                        <div className="accountpages__container-011">
                          <div className="accountpages__container-012">
                            Personal Details
                          </div>
                          <div className="accountpages__container-013">
                            Name, mobile number &amp; email
                          </div>
                        </div>
                      </div>
                      <svg
                        className="accountpages__icon-010"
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
                      className="accountpages__action-button-004"
                    >
                      <div className="accountpages__layout-009">
                        <div className="accountpages__layout-011">
                          <svg className="accountpages__icon-011" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
                          </svg>
                        </div>
                        <div className="accountpages__container-011">
                          <div className="accountpages__container-012">
                            Saved Delivery Addresses
                          </div>
                          <div className="accountpages__container-013">
                            Home, work &amp; saved locations
                          </div>
                        </div>
                      </div>
                      <svg
                        className="accountpages__icon-010"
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
                      className="accountpages__action-button-004"
                    >
                      <div className="accountpages__layout-009">
                        <div className="accountpages__layout-012">
                          <svg className="accountpages__icon-012" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                            <path d="m16.5 9.4-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                            <polyline points="3.29 7 12 12 20.71 7" />
                            <line x1="12" y1="22" x2="12" y2="12" />
                          </svg>
                        </div>
                        <div className="accountpages__container-011">
                          <div className="accountpages__container-012">
                            My Orders &amp; Tracking
                          </div>
                          <div className="accountpages__container-013">
                            Track current &amp; previous orders
                          </div>
                        </div>
                      </div>
                      <svg
                        className="accountpages__icon-010"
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
                      className="accountpages__action-button-004"
                    >
                      <div className="accountpages__layout-009">
                        <div className="accountpages__layout-013">
                          <svg className="accountpages__icon-013" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                            <rect width="20" height="14" x="2" y="5" rx="2" />
                            <line x1="2" x2="22" y1="10" y2="10" />
                          </svg>
                        </div>
                        <div className="accountpages__container-011">
                          <div className="accountpages__container-012">
                            Payments &amp; Wallet
                          </div>
                          <div className="accountpages__container-013">
                            Wallet balance, payment methods &amp; refunds
                          </div>
                        </div>
                      </div>
                      <svg
                        className="accountpages__icon-010"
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
                <div className="accountpages__layout-008">
                  <h2 className="accountpages__heading-003">
                    Sell &amp; Rewards
                  </h2>
                  <span className="accountpages__text-002">
                    Grow with MohallShop
                  </span>
                </div>
                <div className="accountpages__card-003">
                  {/* Row 1: Become a Seller */}
                  <button
                    type="button"
                    onClick={() => handleSelectSection("seller")}
                    className="accountpages__action-button-004"
                  >
                    <div className="accountpages__layout-009">
                      <div className="accountpages__layout-014">
                        <svg className="accountpages__icon-014" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
                          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                          <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
                          <path d="M2 7h20" />
                          <path d="M22 7a2 2 0 0 1-2 2 2.5 2.5 0 0 1-2-1 2.5 2.5 0 0 1-2 1 2.5 2.5 0 0 1-2-1 2.5 2.5 0 0 1-2 1 2.5 2.5 0 0 1-2-1 2.5 2.5 0 0 1-2 1 2.5 2.5 0 0 1-2-1 2 2 0 0 1-2-2" />
                        </svg>
                      </div>
                      <div className="accountpages__container-011">
                        <div className="accountpages__container-012">
                          Become a Seller
                        </div>
                        <div className="accountpages__container-013">
                          Start selling in your neighbourhood
                        </div>
                      </div>
                    </div>
                    <svg
                      className="accountpages__icon-010"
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
                    onClick={() => handleSelectSection("offers")}
                    className="accountpages__action-button-004"
                  >
                    <div className="accountpages__layout-009">
                      <div className="accountpages__layout-015">
                        <svg className="accountpages__icon-015" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 12 20 22 4 22 4 12" />
                          <rect width="20" height="5" x="2" y="7" rx="1" />
                          <line x1="12" y1="22" x2="12" y2="7" />
                          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                        </svg>
                      </div>
                      <div className="accountpages__container-011">
                        <div className="accountpages__container-012">
                          Offers &amp; Rewards
                        </div>
                        <div className="accountpages__container-013">
                          Coupons, cashback &amp; exclusive offers
                        </div>
                      </div>
                    </div>
                    <svg
                      className="accountpages__icon-010"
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
            <div className="accountpages__container-010">
              {/* SECTION 3: SUPPORT & SECURITY */}
              <div>
                <div className="accountpages__layout-008">
                  <h2 className="accountpages__heading-003">
                    {user ? "Support & Security" : "Support & Help"}
                  </h2>
                  <span className="accountpages__text-002">
                    {user ? "Get help and stay secure" : "Get help & browse policies"}
                  </span>
                </div>
                <div className="accountpages__card-003">
                  {/* Row 1: Security & Privacy (Only visible when logged in) */}
                  {user && (
                    <button
                      type="button"
                      onClick={() => handleSelectSection("security")}
                      className="accountpages__action-button-004"
                    >
                      <div className="accountpages__layout-009">
                        <div className="accountpages__layout-016">
                          <svg className="accountpages__icon-016" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
                          </svg>
                        </div>
                        <div className="accountpages__container-011">
                          <div className="accountpages__container-012">
                            Security &amp; Privacy
                          </div>
                          <div className="accountpages__container-013">
                            Password, devices &amp; account security
                          </div>
                        </div>
                      </div>
                      <svg
                        className="accountpages__icon-010"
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
                    className="accountpages__action-button-004"
                  >
                    <div className="accountpages__layout-009">
                      <div className="accountpages__layout-010">
                        <svg className="accountpages__icon-017" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
                        </svg>
                      </div>
                      <div className="accountpages__container-011">
                        <div className="accountpages__container-012">
                          Help &amp; Support
                        </div>
                        <div className="accountpages__container-013">
                          Help center, chat &amp; customer support
                        </div>
                      </div>
                    </div>
                    <svg
                      className="accountpages__icon-010"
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
                    className="accountpages__action-button-004"
                  >
                    <div className="accountpages__layout-009">
                      <div className="accountpages__layout-013">
                        <svg className="accountpages__icon-013" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
                        </svg>
                      </div>
                      <div className="accountpages__container-011">
                        <div className="accountpages__container-012">
                          FAQ &amp; Policies
                        </div>
                        <div className="accountpages__container-013">
                          FAQs, terms &amp; privacy policy
                        </div>
                      </div>
                    </div>
                    <svg
                      className="accountpages__icon-010"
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
                className="accountpages__card-004"
              >
                <div className="accountpages__layout-009">
                  <div className="accountpages__layout-017">
                    <svg className="accountpages__icon-018" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                    </svg>
                  </div>
                  <div className="accountpages__container-011">
                    <div className="accountpages__container-012">
                      About MohallShop
                    </div>
                    <div className="accountpages__container-013">
                      Version 1.0.0 • Made for local shopping ❤️
                    </div>
                  </div>
                </div>
                <svg
                  className="accountpages__icon-010"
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
                <div className="accountpages__container-014">
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="accountpages__danger-button-001"
                  >
                    <svg className="accountpages__icon-019" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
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
        <div className="accountpages__container-015">
          {!user ? (
            <div className="accountpages__card-005">
              <div className="accountpages__layout-018">
                🔒
              </div>
              <h2 className="accountpages__heading-004">
                Sign in to View Your Wallet
              </h2>
              <p className="accountpages__copy-002">
                Please log in to your account to view your balance and add wallet funds.
              </p>
              <button
                type="button"
                onClick={() => (onGoLogin ? onGoLogin() : setNotice("Please sign in"))}
                className="accountpages__action-button-005"
              >
                Sign In / Register
              </button>
            </div>
          ) : (
            <>
              {/* 1. WALLET INTRO CARD */}
              <div className="accountpages__card-006">
                <div className="accountpages__layout-019">
                  <div className="accountpages__layout-020">
                    👛
                  </div>
                  <div className="accountpages__container-004">
                    <h1 className="accountpages__heading-005">
                      MohallShop Wallet
                    </h1>
                    <p className="accountpages__copy-003">
                      Cashback, credits &amp; instant checkout balance
                    </p>
                  </div>
                </div>
                <svg
                  className="accountpages__icon-020"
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
              <div className="accountpages__container-016">
                <div className="accountpages__pill-002" />

                <div className="accountpages__layout-021">
                  <div className="accountpages__container-017">
                    <span className="accountpages__text-003">
                      Wallet Balance
                    </span>
                    <div className="accountpages__container-018">
                      ₹{walletData.balance.toFixed(2)}
                    </div>
                    <p className="accountpages__copy-004">
                      {walletData.balance > 0
                        ? "Available for instant 1-click checkout on all orders and exclusive offers."
                        : "Add money to enjoy instant checkout and exclusive offers."}
                    </p>
                  </div>

                  <div className="accountpages__layout-022">
                    <div className="accountpages__pill-003">
                      <span className="accountpages__status-badge-001">
                        ✓
                      </span>
                      <span>100% Usable</span>
                    </div>

                    <div className="accountpages__layout-023">
                      <svg className="accountpages__icon-021" viewBox="0 0 110 85" fill="none">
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
              <div className="accountpages__card-007">
                <div>
                  <h2 className="accountpages__heading-006">
                    Add Money to Wallet
                  </h2>
                  <p className="accountpages__copy-005">
                    Choose a quick amount or enter any custom amount
                  </p>
                </div>

                {/* 4 Quick Preset Amount Pills */}
                <div className="accountpages__grid-002">
                  {[100, 500, 2000, 5000].map((amt) => {
                    const isSelected = !isCustomAmount && walletAmountInput === String(amt);
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setWalletAmountInput(String(amt));
                          setIsCustomAmount(false);
                        }}
                        className={`accountpages__action-button-006 ${isSelected
                            ? "accountpages__action-button-007"
                            : "accountpages__action-button-008"
                          }`}
                      >
                        <span>₹{amt >= 1000 ? amt.toLocaleString("en-IN") : amt}</span>
                        {isSelected && (
                          <span className="accountpages__status-badge-002">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Amount Input Field */}
                <div className="accountpages__layout-024">
                  <div className="accountpages__layout-025">
                    ₹
                  </div>
                  <input
                    ref={customWalletInputRef}
                    type="number"
                    min="1"
                    max="5000"
                    step="1"
                    value={isCustomAmount ? walletAmountInput : ""}
                    placeholder={!isCustomAmount ? "Enter custom amount (Max ₹5,000)" : "Enter amount in ₹ (Max ₹5,000)"}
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
                    className="accountpages__form-field-001"
                  />
                  {isCustomAmount && walletAmountInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setWalletAmountInput("100");
                        setIsCustomAmount(false);
                      }}
                      className="accountpages__action-button-009"
                    >
                      ✕
                    </button>
                  )}
                </div>
                {parsedWalletAmt > 5000 && (
                  <p className="text-xs text-rose-600 font-medium mt-1">
                    ⚠️ Maximum limit is ₹5,000 per transaction.
                  </p>
                )}
              </div>

              {/* 4. MAIN CTA BUTTON */}
              <button
                type="button"
                onClick={handleAddWalletCash}
                disabled={parsedWalletAmt > 5000 || parsedWalletAmt < 1}
                className={`accountpages__action-button-010 ${parsedWalletAmt > 5000 || parsedWalletAmt < 1 ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <span className="accountpages__text-004">👛</span>
                <span>Add ₹{displayWalletAmount} to Wallet</span>
                <svg
                  className="accountpages__icon-022"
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
                  className={`accountpages__container-019 animate-slide-up ${walletTopupNotice.type === "success"
                      ? "accountpages__container-020"
                      : "accountpages__container-021"
                    }`}
                >
                  {walletTopupNotice.text}
                </div>
              )}

              {/* 6. COLLAPSIBLE RECENT TRANSACTIONS */}
              <div className="accountpages__card-008">
                <button
                  type="button"
                  onClick={() => setShowWalletTransactions(!showWalletTransactions)}
                  className="accountpages__action-button-011"
                >
                  <div className="accountpages__layout-026">
                    <span className="accountpages__text-005">📜</span>
                    <span className="accountpages__text-006">
                      Recent Transactions
                    </span>
                    <span className="accountpages__status-badge-003">
                      {walletData.transactions.length}
                    </span>
                  </div>
                  <span
                    className={`accountpages__text-007 ${showWalletTransactions ? "accountpages__text-008" : ""
                      }`}
                  >
                    ▼
                  </span>
                </button>

                {showWalletTransactions && (
                  <div className="accountpages__container-022">
                    {walletData.transactions.length === 0 ? (
                      <div className="accountpages__container-023">
                        No wallet transactions yet. Add money above to top up your MohallShop Wallet.
                      </div>
                    ) : (
                      walletData.transactions.map((tx) => (
                        <div
                          key={tx.id}
                          className="accountpages__layout-027"
                        >
                          <div className="accountpages__layout-028">
                            <div
                              className={`accountpages__layout-029 ${tx.type === "credit"
                                  ? "accountpages__container-024"
                                  : "accountpages__container-025"
                                }`}
                            >
                              {tx.type === "credit" ? "↓" : "↑"}
                            </div>
                            <div className="accountpages__container-004">
                              <div className="accountpages__container-026">
                                {tx.title}
                              </div>
                              <div className="accountpages__container-027">
                                {tx.date} • {tx.description}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`accountpages__text-009 ${tx.type === "credit" ? "accountpages__text-010" : "accountpages__text-011"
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
        <div className="accountpages__container-028">
          {/* Clean Modern Feature Page Header (No Clunky Outer Box-in-Box) */}
          <div className="accountpages__layout-030">
            <div className="accountpages__layout-031">
              <div className="accountpages__container-004">
                <div className="accountpages__layout-026">
                  <h1 className="accountpages__heading-007">
                    {info.title}
                  </h1>
                </div>
                <p className="accountpages__copy-006">
                  {info.subtitle}
                </p>
              </div>
            </div>

            {/* Header Right Actions */}
            <div className="accountpages__layout-032">
              {activeSection === "addresses" && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddr(null);
                    setIsAddModalOpen(true);
                  }}
                  className="accountpages__action-button-012"
                >
                  <span className="accountpages__text-012">+</span>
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
                      className="accountpages__action-button-013"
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
                      className="accountpages__action-button-014"
                    >
                      ✕ Cancel
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Clean Content Body (No Nested Outer Box) */}
          <div className="accountpages__container-029">
            {!user && activeSection !== "help" && activeSection !== "faq" && activeSection !== "seller" ? (
              <div className="accountpages__container-030">
                <div className="accountpages__layout-033">
                  🔒
                </div>
                <h3 className="accountpages__heading-008">
                  Sign in to View {info.title}
                </h3>
                <p className="accountpages__copy-002">
                  Please log in to your MohallShop account to access and manage your {info.title.toLowerCase()}.
                </p>
                {onGoLogin && (
                  <button
                    type="button"
                    onClick={onGoLogin}
                    className="accountpages__action-button-015"
                  >
                    Login / Register Now →
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* 1. PERSONAL DETAILS */}
                {activeSection === "profile" && (
                  <div className="accountpages__container-031">
                    {/* Profile Photo Display / Upload */}
                    <div className="accountpages__layout-034">
                      <div className="accountpages__layout-035">
                        {(isEditingProfile ? avatarInput : user?.avatar) ? (
                          <img
                            src={isEditingProfile ? avatarInput : user?.avatar}
                            alt="Profile Avatar"
                            className="accountpages__image-001"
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

                      <div className="accountpages__container-032">
                        <div className="accountpages__container-033">
                          Profile Photo
                        </div>
                        <div className="accountpages__container-034">
                          {isEditingProfile
                            ? "Upload personal photo (JPG, PNG under 3MB)"
                            : "Your profile picture displayed across MohallShop"}
                        </div>

                        {isEditingProfile && (
                          <div className="accountpages__layout-036">
                            <input
                              type="file"
                              ref={fileInputRef}
                              accept="image/*"
                              onChange={handlePhotoUpload}
                              className="accountpages__form-field-002"
                            />
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="accountpages__action-button-016"
                            >
                              📷 Change Photo
                            </button>
                            {avatarInput && (
                              <button
                                type="button"
                                onClick={() => setAvatarInput("")}
                                className="accountpages__danger-button-002"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        )}
                        {validationErrors.avatar && (
                          <p className="accountpages__copy-007">
                            ⚠ {validationErrors.avatar}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* VIEW MODE: Clean summary display */}
                    {!isEditingProfile ? (
                      <div className="accountpages__container-035">
                        {/* Grid 1: Basic Info */}
                        <div className="accountpages__grid-003">
                          {/* 1. Full Name */}
                          <div className="accountpages__card-009">
                            <div className="accountpages__container-036">
                              Full Name
                            </div>
                            <div className="accountpages__container-037">
                              <span>{user?.name || (user?.email ? user.email.split("@")[0] : "Not added")}</span>
                            </div>
                          </div>

                          {/* 2. Mobile Number */}
                          <div className="accountpages__card-009">
                            <div className="accountpages__layout-037">
                              <div className="accountpages__container-036">
                                Mobile Number (Primary)
                              </div>
                              <span className="accountpages__status-badge-004">
                                ✓ Verified
                              </span>
                            </div>
                            <div className="accountpages__container-038">
                              {user?.mobile ? (
                                <span>{user.mobile.startsWith("+91") ? user.mobile : `+91 ${user.mobile}`}</span>
                              ) : (
                                <span className="accountpages__text-013">Add mobile number</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Grid 2: Email & Alternate Phone */}
                        <div className="accountpages__grid-003">
                          {/* 3. Email */}
                          <div className="accountpages__card-009">
                            <div className="accountpages__container-036">
                              Email Address
                            </div>
                            <div className="accountpages__container-037">
                              <span className="accountpages__text-001">{user?.email || "No email added"}</span>
                            </div>
                          </div>

                          {/* 4. Alternate / WhatsApp Mobile */}
                          <div className="accountpages__card-009">
                            <div className="accountpages__container-036">
                              WhatsApp / Alternate Mobile
                            </div>
                            <div className="accountpages__container-038">
                              {user?.altPhone ? (
                                <span>{user.altPhone.startsWith("+91") ? user.altPhone : `+91 ${user.altPhone}`}</span>
                              ) : (
                                <span className="accountpages__text-013">Not added</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Grid 3: Gender & Date of Birth */}
                        <div className="accountpages__grid-003">
                          {/* 5. Gender */}
                          <div className="accountpages__card-009">
                            <div className="accountpages__container-036">
                              Gender
                            </div>
                            <div className="accountpages__container-038">
                              <span>{user?.gender || "Not specified"}</span>
                            </div>
                          </div>

                          {/* 6. Date of Birth */}
                          <div className="accountpages__card-009">
                            <div className="accountpages__container-036">
                              Date of Birth
                            </div>
                            <div className="accountpages__container-038">
                              <span>{user?.dob ? new Date(user.dob).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Not specified"}</span>
                            </div>
                          </div>
                        </div>

                        {/* Grid 4: Preferred Language & City */}
                        <div className="accountpages__grid-003">
                          {/* 7. Preferred Language */}
                          <div className="accountpages__card-009">
                            <div className="accountpages__container-036">
                              Preferred Language
                            </div>
                            <div className="accountpages__container-038">
                              <span>{user?.language || "English"}</span>
                            </div>
                          </div>

                          {/* 8. Current City / Locality */}
                          <div className="accountpages__card-009">
                            <div className="accountpages__container-036">
                              Current City / Locality
                            </div>
                            <div className="accountpages__container-037">
                              <span className="accountpages__text-001">{user?.city || (deliveryAddress ? deliveryAddress.split(",")[0] : "Bhopal, MP")}</span>
                            </div>
                          </div>
                        </div>

                        {/* Membership / Account Status Card */}
                        <div className="accountpages__layout-038">
                          <div>
                            <div className="accountpages__container-039">
                              Verified MohallShop Shopper
                            </div>
                            <div className="accountpages__container-040">
                              Standard Member • Account active & verified
                            </div>
                          </div>
                          <span className="accountpages__status-badge-005">
                            Active
                          </span>
                        </div>
                      </div>
                    ) : (
                      /* EDIT MODE WITH FORM & REAL-TIME VALIDATIONS */
                      <form onSubmit={handleSaveProfile} className="accountpages__form-001">
                        {/* Row 1: Full Name & Primary Mobile */}
                        <div className="accountpages__grid-004">
                          {/* Name Input */}
                          <div>
                            <label htmlFor="edit-profile-name" className="accountpages__field-label-001">
                              Full Name <span className="accountpages__text-014">*</span>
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
                              className={`accountpages__form-field-003 ${validationErrors.name
                                  ? "accountpages__form-field-004"
                                  : "accountpages__form-field-005"
                                }`}
                              placeholder="Enter your full name"
                            />
                            {validationErrors.name && (
                              <p className="accountpages__copy-008">
                                ⚠ {validationErrors.name}
                              </p>
                            )}
                          </div>

                          {/* Mobile Number Input */}
                          <div>
                            <label htmlFor="edit-profile-mobile" className="accountpages__field-label-001">
                              Primary Mobile Number <span className="accountpages__text-014">*</span>
                            </label>
                            <div className="accountpages__container-041">
                              <span className="accountpages__text-015">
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
                                className={`accountpages__form-field-006 ${validationErrors.mobile
                                    ? "accountpages__form-field-004"
                                    : "accountpages__form-field-005"
                                  }`}
                                placeholder="10-digit mobile number"
                              />
                            </div>
                            {validationErrors.mobile && (
                              <p className="accountpages__copy-008">
                                ⚠ {validationErrors.mobile}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Row 2: Email & WhatsApp/Alternate Mobile */}
                        <div className="accountpages__grid-004">
                          {/* Email ID */}
                          <div>
                            <label className="accountpages__field-label-002">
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
                              className={`accountpages__form-field-007 ${validationErrors.email
                                  ? "accountpages__form-field-004"
                                  : "accountpages__form-field-005"
                                }`}
                              placeholder="name@example.com"
                            />
                            {validationErrors.email && (
                              <p className="accountpages__copy-008">
                                ⚠ {validationErrors.email}
                              </p>
                            )}
                          </div>

                          {/* Alternate / WhatsApp Number */}
                          <div>
                            <label className="accountpages__field-label-002">
                              WhatsApp / Alternate Mobile (Optional)
                            </label>
                            <div className="accountpages__container-041">
                              <span className="accountpages__text-015">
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
                                className="accountpages__form-field-008"
                                placeholder="For delivery updates & alerts"
                              />
                            </div>
                            {validationErrors.altPhone && (
                              <p className="accountpages__copy-008">
                                ⚠ {validationErrors.altPhone}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Row 3: Gender & Date of Birth */}
                        <div className="accountpages__grid-004">
                          {/* Gender Selector */}
                          <div>
                            <label className="accountpages__field-label-003">
                              Gender
                            </label>
                            <div className="accountpages__grid-005">
                              {["Male", "Female", "Other"].map((g) => (
                                <button
                                  key={g}
                                  type="button"
                                  onClick={() => setGenderInput(g)}
                                  className={`accountpages__action-button-017 ${genderInput === g
                                      ? "accountpages__action-button-007"
                                      : "accountpages__action-button-018"
                                    }`}
                                >
                                  {g}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Date of Birth */}
                          <div>
                            <label className="accountpages__field-label-002">
                              Date of Birth
                            </label>
                            <input
                              type="date"
                              value={dobInput}
                              max={new Date().toISOString().split("T")[0]}
                              onChange={(e) => setDobInput(e.target.value)}
                              className="accountpages__form-field-009"
                            />
                          </div>
                        </div>

                        {/* Row 4: Preferred Language & City / Locality */}
                        <div className="accountpages__grid-004">
                          {/* Language Selector */}
                          <div>
                            <label className="accountpages__field-label-003">
                              Preferred Language
                            </label>
                            <div className="accountpages__grid-005">
                              {["English", "हिन्दी", "Hinglish"].map((lang) => (
                                <button
                                  key={lang}
                                  type="button"
                                  onClick={() => setLanguageInput(lang)}
                                  className={`accountpages__action-button-017 ${languageInput === lang
                                      ? "accountpages__action-button-007"
                                      : "accountpages__action-button-018"
                                    }`}
                                >
                                  {lang}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Current City / Locality */}
                          <div>
                            <label className="accountpages__field-label-002">
                              Current City / Locality
                            </label>
                            <input
                              type="text"
                              value={cityInput}
                              onChange={(e) => setCityInput(e.target.value)}
                              placeholder="e.g. Bhopal, Indore, Delhi NCR"
                              className="accountpages__form-field-010"
                            />
                          </div>
                        </div>

                        {/* Form Action Buttons */}
                        <div className="accountpages__layout-039">
                          <button
                            type="submit"
                            className="accountpages__action-button-019"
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
                            className="accountpages__action-button-020"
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
                  <div className="accountpages__container-042">
                    {addresses.length > 0 && (
                      <div className="accountpages__layout-040">
                        <span className="accountpages__text-016">Saved Locations ({addresses.length})</span>
                      </div>
                    )}

                    {notice && (
                      <div className="accountpages__layout-041 animate-fade-in">
                        <span>✓</span>
                        <span>{notice}</span>
                      </div>
                    )}

                    {loadingAddresses ? (
                      <div className="accountpages__card-010">
                        <div className="accountpages__pill-004" />
                        <div className="accountpages__container-043">Loading saved addresses...</div>
                      </div>
                    ) : addresses.length === 0 ? (
                      <div className="accountpages__card-011">
                        <div className="accountpages__layout-042">
                          📍
                        </div>
                        <h3 className="accountpages__heading-009">No Saved Addresses Yet</h3>
                        <p className="accountpages__copy-009">
                          Add your address using interactive map or live GPS for 15-minute instant delivery.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAddr(null);
                            setIsAddModalOpen(true);
                          }}
                          className="accountpages__action-button-021"
                        >
                          + Add Delivery Address
                        </button>
                      </div>
                    ) : (
                      /* List of Saved Addresses */
                      <div className="accountpages__container-044">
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
                              className={`accountpages__card-012 ${isDef
                                  ? "accountpages__container-045"
                                  : "accountpages__container-046"
                                }`}
                            >
                              <div className="accountpages__container-047">
                                <div className="accountpages__layout-043">
                                  <span className="accountpages__status-badge-006">
                                    {tagEmoji} {displayTag}
                                  </span>
                                  {isDef && (
                                    <span className="accountpages__status-badge-007">
                                      Default Delivery Address
                                    </span>
                                  )}
                                  {(addr.receiver_name || addr.name) && (
                                    <span className="accountpages__text-017">
                                      {addr.receiver_name || addr.name}
                                      {(addr.receiver_phone || addr.phone) ? ` (${addr.receiver_phone || addr.phone})` : ""}
                                    </span>
                                  )}
                                </div>
                                <div className="accountpages__container-048">
                                  {fullText}
                                </div>
                              </div>

                              <div className="accountpages__layout-044">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingAddr(addr);
                                    setIsAddModalOpen(true);
                                  }}
                                  className="accountpages__action-button-022"
                                  title="Edit address"
                                >
                                  <span>✏️</span>
                                  <span>Edit</span>
                                </button>
                                {!isDef && addr.id && (
                                  <button
                                    type="button"
                                    onClick={() => handleSetDefaultAddress(addr.id!)}
                                    className="accountpages__action-button-023"
                                  >
                                    Set as Default
                                  </button>
                                )}
                                {addr.id && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteAddress(addr.id!)}
                                    className="accountpages__danger-button-003"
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
                  <div className="accountpages__container-049">
                    <div className="accountpages__layout-045">
                      <div className="accountpages__container-004">
                        <h3 className="accountpages__heading-010">
                          Past Orders History ({orders.length})
                        </h3>
                        <p className="accountpages__copy-010">
                          Sorted newest first with complete status and tracking
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={reloadOrders}
                        className="accountpages__action-button-024"
                      >
                        <span>🔄</span>
                        <span>Refresh</span>
                      </button>
                    </div>

                    {ordersError && <p role="alert">{ordersError}</p>}
                    {loadingOrders ? (
                      <div className="accountpages__container-050">
                        Loading your order history from database...
                      </div>
                    ) : orders.length > 0 ? (
                      <div className="accountpages__container-035">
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
                              className="accountpages__card-013"
                            >
                              {/* Top Row: Order Number & Date (Left) + Status Pill (Right) */}
                              <div className="accountpages__layout-046">
                                <div className="accountpages__container-011">
                                  <div className="accountpages__layout-047">
                                    <span className="accountpages__text-018">📦</span>
                                    <span>Order #{orderNum}</span>
                                  </div>
                                  <div className="accountpages__container-051">
                                    Placed on {formattedDate}
                                  </div>
                                </div>

                                <span
                                  className={`accountpages__status-badge-008 ${statusConfig.bg}`}
                                >
                                  <span>{statusConfig.icon}</span>
                                  <span>{statusConfig.label}</span>
                                </span>
                              </div>

                              {/* Middle Row: Ordered Products with Price, Quantity, and Items Count */}
                              <div className="accountpages__container-052">
                                <div className="accountpages__layout-048">
                                  <span>
                                    Ordered Items ({totalItemCount || items.length || 1}{" "}
                                    {(totalItemCount || items.length || 1) === 1 ? "item" : "items"})
                                  </span>
                                </div>
                                <div className="accountpages__container-053">
                                  {items.length > 0 ? (
                                    items.slice(0, 4).map((it: any, idx: number) => {
                                      const itName = it.product_name || it.name || "Item";
                                      const itQty = Number(it.quantity || it.qty) || 1;
                                      const itPrice = Number(it.price || it.unit_price) || 0;
                                      const itTotal = (itPrice * itQty) || Number(it.total) || 0;
                                      return (
                                        <div
                                          key={idx}
                                          className="accountpages__layout-049"
                                        >
                                          <div className="accountpages__layout-050">
                                            <span className="accountpages__text-019">
                                              {itQty}x
                                            </span>
                                            <span
                                              className="accountpages__text-020"
                                              title={itName}
                                            >
                                              {itName}
                                            </span>
                                          </div>
                                          <span className="accountpages__text-021">
                                            ₹{itTotal || itPrice}
                                          </span>
                                        </div>
                                      );
                                    })
                                  ) : (
                                    <div className="accountpages__container-054">
                                      Grocery essentials
                                    </div>
                                  )}
                                  {items.length > 4 && (
                                    <div className="accountpages__container-055">
                                      +{items.length - 4} more{" "}
                                      {items.length - 4 === 1 ? "item" : "items"}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Bottom Row: Total Price + Payment on Left, Action Buttons on Right */}
                              <div className="accountpages__layout-051">
                                <div className="accountpages__container-004">
                                  <div className="accountpages__layout-052">
                                    <span>₹{order.total}</span>
                                  </div>
                                  <div className="accountpages__layout-053">
                                    <span className="accountpages__text-022">
                                      {order.payment_method || "UPI"}
                                    </span>
                                    <span>·</span>
                                    <span className="accountpages__text-023">
                                      {order.payment_status || "paid"}
                                    </span>
                                  </div>
                                </div>

                                <div className="accountpages__layout-054">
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
                                        className="accountpages__action-button-025"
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
                                    className="accountpages__action-button-026"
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
                      <div className="accountpages__container-056">
                        <div className="accountpages__container-057">📦</div>
                        <div className="accountpages__container-058">
                          No orders placed yet
                        </div>
                        <p className="accountpages__copy-011">
                          When you place an order with your local store, full order receipts and live GPS tracking will appear here.
                        </p>
                        <button
                          type="button"
                          onClick={onBack}
                          className="accountpages__action-button-027"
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
                      <div className="accountpages__container-059">
                        <div className="accountpages__container-060">
                          Items currently in your shopping basket:
                        </div>
                        {cartItems.map((item) => (
                          <div
                            key={item.name}
                            className="accountpages__layout-055"
                          >
                            <div>
                              <div className="accountpages__container-061">
                                {item.name}
                              </div>
                              <div className="accountpages__container-043">
                                Quantity: {item.qty}
                              </div>
                            </div>
                            <div className="accountpages__container-062">
                              ₹{item.price * item.qty}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="accountpages__container-063">
                        <div className="accountpages__container-064">🛍️</div>
                        <div className="accountpages__container-065">Your basket is empty</div>
                        <div className="accountpages__container-066">Save regular grocery items here for 1-click repeat orders.</div>
                      </div>
                    )}
                  </div>
                )}

                {activeSection === "offers" && (
                  <div className="accountpages__container-042">
                    <p className="font-semibold">Offers &amp; Rewards</p>
                    <p>No active rewards are available right now. Available checkout coupons appear in your cart.</p>
                  </div>
                )}
                {/* 6. MY FAVOURITES */}
                {activeSection === "favourites" && (
                  <div className="accountpages__container-042">
                    <div className="accountpages__container-067">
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
                        className="accountpages__layout-056"
                      >
                        <div className="accountpages__layout-057">
                          <span className="accountpages__text-024">
                            {item.emoji}
                          </span>
                          <div>
                            <div className="accountpages__container-061">
                              {item.name}
                            </div>
                            <div className="accountpages__container-043">
                              {item.shop} · <b className="accountpages__b-001">₹{item.price}</b>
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
                          className="accountpages__action-button-028"
                        >
                          ADD +
                        </button>
                      </div>
                    ))}
                    {notice && (
                      <div className="accountpages__container-068">
                        ✓ {notice}
                      </div>
                    )}
                  </div>
                )}

                {/* 7. DIGITAL UDHAR KHATA */}
                {activeSection === "udhar" && (
                  <div className="accountpages__container-069">
                    <div className="accountpages__container-070">📖</div>
                    <h3 className="accountpages__heading-011">
                      Your Digital Khata is Clear (₹0 Pending)
                    </h3>
                    <p className="accountpages__copy-012">
                      Credit records from your neighborhood kirana shops are transparently synced here. Currently there are no unpaid dues.
                    </p>
                    <div className="accountpages__container-071">
                      <div className="accountpages__layout-058">
                        <span>✓</span> Verified Local Credit Score: Good
                      </div>
                      <div className="accountpages__container-072">
                        You are eligible for 15-day monthly credit at participating kirana stores.
                      </div>
                    </div>
                  </div>
                )}



                {/* 9. BECOME A SELLER */}
                {activeSection === "seller" && (
                  <div className="accountpages__container-073">
                    <div className="accountpages__container-074">
                      <div className="accountpages__layout-059">
                        <div className="accountpages__layout-060">
                          🏪
                        </div>
                        <div>
                          <div className="accountpages__pill-005">
                            Official Seller Partner
                          </div>
                          <div className="accountpages__container-075">
                            Bring Your Store Online On MohallaShop
                          </div>
                          <p className="accountpages__copy-013">
                            Reach local customers, manage incoming orders seamlessly, and grow your neighborhood store digitally.
                          </p>
                        </div>
                      </div>

                      <div className="accountpages__grid-006">
                        <div className="accountpages__card-014">
                          <span className="accountpages__text-025">✓</span>
                          <span>Reach Local Neighborhood Customers</span>
                        </div>
                        <div className="accountpages__card-014">
                          <span className="accountpages__text-025">✓</span>
                          <span>Daily Direct Bank Settlements</span>
                        </div>
                        <div className="accountpages__card-014">
                          <span className="accountpages__text-025">✓</span>
                          <span>Real-time Stock & Price Control</span>
                        </div>
                        <div className="accountpages__card-014">
                          <span className="accountpages__text-025">✓</span>
                          <span>9-Step Simple Guided Registration</span>
                        </div>
                      </div>

                      <div className="accountpages__container-076">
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
                          className="accountpages__action-button-029"
                        >
                          <span>Open Seller Partner Page →</span>
                        </button>

                        <div className="accountpages__layout-061">
                          <span>Already registered? Sign in with Email OTP</span>
                          <a href="mailto:mohallashop2026@gmail.com" className="accountpages__a-001">
                            mohallashop2026@gmail.com
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 10. SECURITY & PRIVACY */}
                {activeSection === "security" && (
                  <div className="accountpages__container-077">
                    {/* Notification Banner */}
                    {notice && (
                      <div className="accountpages__container-078 animate-slide-up">
                        {notice}
                      </div>
                    )}

                    {/* GROUP 1: LOGIN & AUTHENTICATION */}
                    <div className="accountpages__card-015">
                      <div className="accountpages__layout-062">
                        <div className="accountpages__layout-026">
                          <span className="accountpages__text-026">🔐</span>
                          <h3 className="accountpages__heading-012">
                            Login &amp; Password
                          </h3>
                        </div>
                        <span className="accountpages__status-badge-009">
                          Protected
                        </span>
                      </div>

                      {/* Change Password Row */}
                      <div className="accountpages__container-079">
                        <button
                          type="button"
                          onClick={() => setShowPasswordChangeForm(!showPasswordChangeForm)}
                          className="accountpages__action-button-030"
                        >
                          <div className="accountpages__layout-028">
                            <div className="accountpages__layout-063">
                              🔑
                            </div>
                            <div className="accountpages__container-004">
                              <div className="accountpages__container-033">
                                Change Password
                              </div>
                              <div className="accountpages__container-080">
                                Update your login password and security credentials
                              </div>
                            </div>
                          </div>
                          <span className={`accountpages__text-027 ${showPasswordChangeForm ? "accountpages__text-008" : ""}`}>
                            ▼
                          </span>
                        </button>

                        {/* Expandable Password Form */}
                        {showPasswordChangeForm && (
                          <form onSubmit={handleSaveNewPassword} className="accountpages__form-002 animate-slide-up">
                            <div>
                              <label className="accountpages__field-label-004">
                                Current Password
                              </label>
                              <input
                                type={showPasswordsText ? "text" : "password"}
                                required
                                value={currentPasswordInput}
                                onChange={(e) => setCurrentPasswordInput(e.target.value)}
                                placeholder="Enter current password"
                                className="accountpages__form-field-011"
                              />
                            </div>
                            <div>
                              <label className="accountpages__field-label-004">
                                New Password (min 6 characters)
                              </label>
                              <input
                                type={showPasswordsText ? "text" : "password"}
                                required
                                minLength={6}
                                value={newPasswordInput}
                                onChange={(e) => setNewPasswordInput(e.target.value)}
                                placeholder="Enter new strong password"
                                className="accountpages__form-field-011"
                              />
                            </div>
                            <div>
                              <label className="accountpages__field-label-004">
                                Confirm New Password
                              </label>
                              <input
                                type={showPasswordsText ? "text" : "password"}
                                required
                                minLength={6}
                                value={confirmPasswordInput}
                                onChange={(e) => setConfirmPasswordInput(e.target.value)}
                                placeholder="Re-enter new password"
                                className="accountpages__form-field-011"
                              />
                            </div>
                            <div className="accountpages__layout-064">
                              <label className="accountpages__field-label-005">
                                <input
                                  type="checkbox"
                                  checked={showPasswordsText}
                                  onChange={(e) => setShowPasswordsText(e.target.checked)}
                                  className="accountpages__form-field-012"
                                />
                                <span>Show passwords</span>
                              </label>
                              <div className="accountpages__layout-026">
                                <button
                                  type="button"
                                  onClick={() => setShowPasswordChangeForm(false)}
                                  className="accountpages__action-button-031"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="accountpages__action-button-032"
                                >
                                  Save Password
                                </button>
                              </div>
                            </div>
                          </form>
                        )}
                      </div>

                      {/* Two-Step Verification (2FA) */}
                      <div className="accountpages__layout-065">
                        <div className="accountpages__layout-031">
                          <div className={`accountpages__layout-066 ${twoFactorEnabled
                              ? (twoFactorMethod === "whatsapp" ? "accountpages__container-024" : "accountpages__container-081")
                              : "accountpages__container-082"
                            }`}>
                            {twoFactorEnabled ? (twoFactorMethod === "whatsapp" ? "💬" : "✉️") : "🛡️"}
                          </div>
                          <div className="accountpages__container-004">
                            <div className="accountpages__layout-067">
                              <span className="accountpages__text-028">
                                Two-Step Verification (2FA)
                              </span>
                              <span className={`accountpages__status-badge-010 ${twoFactorEnabled
                                  ? (twoFactorMethod === "whatsapp" ? "accountpages__text-029" : "accountpages__text-030")
                                  : "accountpages__text-031"
                                }`}>
                                {twoFactorEnabled ? (twoFactorMethod === "whatsapp" ? "ON · WhatsApp" : "ON · SMS") : "OFF"}
                              </span>
                            </div>
                            <div className="accountpages__container-083">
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
                                className="accountpages__action-button-033"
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
                          className={`accountpages__action-button-034 ${twoFactorEnabled ? "accountpages__action-button-035" : "accountpages__action-button-036"
                            }`}
                        >
                          <div
                            className={`accountpages__pill-006 ${twoFactorEnabled ? "accountpages__container-084" : "accountpages__container-085"
                              }`}
                          />
                        </button>
                      </div>

                      {/* Biometric / Screen Lock */}
                      <div className="accountpages__layout-068">
                        <div className="accountpages__layout-028">
                          <div className="accountpages__layout-069">
                            👆
                          </div>
                          <div className="accountpages__container-004">
                            <div className="accountpages__container-033">
                              Biometric / Screen Lock
                            </div>
                            <div className="accountpages__container-086">
                              Unlock MohallShop using fingerprint, Face ID or device PIN
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={biometricEnabled}
                          onClick={handleToggleBiometric}
                          className={`accountpages__action-button-037 ${biometricEnabled ? "accountpages__action-button-035" : "accountpages__action-button-036"
                            }`}
                        >
                          <div
                            className={`accountpages__pill-006 ${biometricEnabled ? "accountpages__container-087" : "accountpages__container-085"
                              }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* GROUP 2: LOGIN ACTIVITY & ACTIVE DEVICES */}
                    <div className="accountpages__card-015">
                      <div className="accountpages__layout-062">
                        <div className="accountpages__layout-026">
                          <span className="accountpages__text-026">📱</span>
                          <h3 className="accountpages__heading-012">
                            Login Activity &amp; Devices
                          </h3>
                        </div>
                        <span className="accountpages__text-032">
                          {activeSessions.length} Active Sessions
                        </span>
                      </div>

                      <div className="accountpages__container-079">
                        {activeSessions.map((session) => (
                          <div
                            key={session.id}
                            className="accountpages__layout-070"
                          >
                            <div className="accountpages__layout-028">
                              <div className="accountpages__card-016">
                                {session.icon}
                              </div>
                              <div className="accountpages__container-004">
                                <div className="accountpages__layout-067">
                                  <span className="accountpages__text-033">
                                    {session.device}
                                  </span>
                                  {session.isCurrent && (
                                    <span className="accountpages__status-badge-011 py-0.2">
                                      <span className="accountpages__status-badge-012" />
                                      This Device
                                    </span>
                                  )}
                                </div>
                                <div className="accountpages__container-088">
                                  {session.location} • {session.time}
                                </div>
                              </div>
                            </div>
                            {!session.isCurrent && (
                              <button
                                type="button"
                                onClick={() => handleRevokeSession(session.id)}
                                className="accountpages__danger-button-004"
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
                          className="accountpages__primary-button-001"
                        >
                          <span>🚪</span>
                          <span>Sign Out of All Other Devices</span>
                        </button>
                      )}
                    </div>

                    {/* GROUP 3: PRIVACY & DATA PREFERENCES */}
                    <div className="accountpages__card-015">
                      <div className="accountpages__layout-071">
                        <span className="accountpages__text-026">👁️</span>
                        <h3 className="accountpages__heading-012">
                          Privacy &amp; Data Control
                        </h3>
                      </div>

                      {/* Personalized Offers Toggle */}
                      <div className="accountpages__layout-068">
                        <div className="accountpages__container-004">
                          <div className="accountpages__container-033">
                            Personalized Neighborhood Deals
                          </div>
                          <div className="accountpages__container-086">
                            Allow tailored discounts &amp; shop recommendations based on orders
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={personalizedOffers}
                          onClick={handleToggleOffers}
                          className={`accountpages__action-button-037 ${personalizedOffers ? "accountpages__action-button-035" : "accountpages__action-button-036"
                            }`}
                        >
                          <div
                            className={`accountpages__pill-006 ${personalizedOffers ? "accountpages__container-087" : "accountpages__container-085"
                              }`}
                          />
                        </button>
                      </div>

                      {/* Download My Account Data Button */}
                      <button
                        type="button"
                        onClick={handleDownloadMyData}
                        className="accountpages__action-button-030"
                      >
                        <div className="accountpages__layout-028">
                          <div className="accountpages__layout-072">
                            📥
                          </div>
                          <div className="accountpages__container-004">
                            <div className="accountpages__container-033">
                              Download My Account Data
                            </div>
                            <div className="accountpages__container-080">
                              Export your profile, addresses, orders and wallet activity (.JSON)
                            </div>
                          </div>
                        </div>
                        <span className="accountpages__text-034">
                          Export ↓
                        </span>
                      </button>
                    </div>

                    {/* GROUP 4: DANGER ZONE - DELETE ACCOUNT (Compact & Sleek) */}
                    <div className="accountpages__container-089">
                      <div className="accountpages__layout-073">
                        <span className="accountpages__text-005">⚠️</span>
                        <h4 className="accountpages__heading-013">
                          Danger Zone
                        </h4>
                      </div>
                      <div className="accountpages__layout-074">
                        <div className="accountpages__container-004">
                          <div className="accountpages__container-090">
                            Delete Account
                          </div>
                          <div className="accountpages__container-091">
                            Permanently erase profile, wallet cash &amp; orders
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowDeleteAccountModal(true)}
                          className="accountpages__danger-button-005"
                        >
                          Delete Account
                        </button>
                      </div>
                    </div>

                    {/* TWO-STEP VERIFICATION METHOD MODAL */}
                    {show2FAModal && (
                      <div className="accountpages__overlay-001 animate-fade-in">
                        <div className="accountpages__card-017 animate-scale-up">
                          {twoFactorStep === "select" ? (
                            <>
                              <div className="accountpages__layout-075">
                                <div className="accountpages__layout-076">
                                  <div className="accountpages__layout-077">
                                    🛡️
                                  </div>
                                  <div>
                                    <h3 className="accountpages__heading-014">
                                      Two-Step Verification
                                    </h3>
                                    <p className="accountpages__copy-014">
                                      Choose where to receive your login security OTP
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setShow2FAModal(false)}
                                  className="accountpages__action-button-038"
                                >
                                  ✕
                                </button>
                              </div>

                              <div className="accountpages__container-092">
                                {/* Option 1: WhatsApp */}
                                <div
                                  onClick={() => setSelectedMethodChoice("whatsapp")}
                                  className={`accountpages__layout-078 ${selectedMethodChoice === "whatsapp"
                                      ? "accountpages__container-093"
                                      : "accountpages__container-094"
                                    }`}
                                >
                                  <div className="accountpages__layout-019">
                                    <div className="accountpages__layout-079">
                                      💬
                                    </div>
                                    <div className="accountpages__container-004">
                                      <div className="accountpages__layout-073">
                                        <span className="accountpages__text-028">
                                          WhatsApp Message
                                        </span>
                                        <span className="accountpages__status-badge-013">
                                          Fastest
                                        </span>
                                      </div>
                                      <div className="accountpages__container-095">
                                        Instant 6-digit code via WhatsApp to +91 {user?.mobile || "8889025716"}
                                      </div>
                                    </div>
                                  </div>
                                  <div className={`accountpages__pill-007 ${selectedMethodChoice === "whatsapp"
                                      ? "accountpages__container-096"
                                      : "accountpages__container-097"
                                    }`}>
                                    {selectedMethodChoice === "whatsapp" && (
                                      <span className="accountpages__text-035">✓</span>
                                    )}
                                  </div>
                                </div>

                                {/* Option 2: SMS / Text */}
                                <div
                                  onClick={() => setSelectedMethodChoice("sms")}
                                  className={`accountpages__layout-078 ${selectedMethodChoice === "sms"
                                      ? "accountpages__container-098"
                                      : "accountpages__container-099"
                                    }`}
                                >
                                  <div className="accountpages__layout-019">
                                    <div className="accountpages__layout-080">
                                      ✉️
                                    </div>
                                    <div className="accountpages__container-004">
                                      <div className="accountpages__layout-073">
                                        <span className="accountpages__text-028">
                                          SMS Text Message
                                        </span>
                                        <span className="accountpages__status-badge-014">
                                          Cellular SMS
                                        </span>
                                      </div>
                                      <div className="accountpages__container-095">
                                        Standard network SMS code to +91 {user?.mobile || "8889025716"}
                                      </div>
                                    </div>
                                  </div>
                                  <div className={`accountpages__pill-007 ${selectedMethodChoice === "sms"
                                      ? "accountpages__container-100"
                                      : "accountpages__container-097"
                                    }`}>
                                    {selectedMethodChoice === "sms" && (
                                      <span className="accountpages__text-035">✓</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="accountpages__layout-081">
                                <button
                                  type="button"
                                  onClick={() => setShow2FAModal(false)}
                                  className="accountpages__action-button-039"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={handleProceedToOtp}
                                  className={`accountpages__action-button-040 ${selectedMethodChoice === "whatsapp"
                                      ? "accountpages__action-button-041"
                                      : "accountpages__action-button-042"
                                    }`}
                                >
                                  Continue with {selectedMethodChoice === "whatsapp" ? "WhatsApp" : "SMS"} →
                                </button>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="accountpages__layout-075">
                                <div className="accountpages__layout-076">
                                  <div className={`accountpages__layout-082 ${selectedMethodChoice === "whatsapp" ? "accountpages__container-101" : "accountpages__container-102"
                                    }`}>
                                    {selectedMethodChoice === "whatsapp" ? "💬" : "✉️"}
                                  </div>
                                  <div>
                                    <h3 className="accountpages__heading-014">
                                      Verify {selectedMethodChoice === "whatsapp" ? "WhatsApp OTP" : "SMS Code"}
                                    </h3>
                                    <p className="accountpages__copy-014">
                                      Code sent to +91 {user?.mobile || "8889025716"}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setShow2FAModal(false)}
                                  className="accountpages__action-button-038"
                                >
                                  ✕
                                </button>
                              </div>

                              <div className="accountpages__container-103">
                                <div className="accountpages__container-104">
                                  🔒 Demo Verification Code: <b className="accountpages__b-002">1234</b> (or any 4 digits)
                                </div>

                                <div>
                                  <label className="accountpages__field-label-006">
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
                                    className="accountpages__form-field-013"
                                  />
                                  {twoFactorOtpError && (
                                    <div className="accountpages__container-105">
                                      {twoFactorOtpError}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="accountpages__layout-081">
                                <button
                                  type="button"
                                  onClick={() => setTwoFactorStep("select")}
                                  className="accountpages__action-button-043"
                                >
                                  ← Back
                                </button>
                                <button
                                  type="button"
                                  disabled={twoFactorVerifying || twoFactorOtpCode.length < 4}
                                  onClick={handleVerifyAndEnable2FA}
                                  className={`accountpages__action-button-040 ${twoFactorOtpCode.length >= 4 && !twoFactorVerifying
                                      ? "accountpages__action-button-044"
                                      : "accountpages__action-button-045"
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
                      <div className="accountpages__overlay-002">
                        <div className="accountpages__card-018 animate-scale-up">
                          <div className="accountpages__layout-083">
                            ⚠️
                          </div>
                          <div className="accountpages__container-106">
                            <h4 className="accountpages__heading-015">
                              Delete Account Permanently?
                            </h4>
                            <p className="accountpages__copy-015">
                              This action cannot be undone. You will immediately lose access to your MohallShop wallet balance, saved addresses, and active orders.
                            </p>
                          </div>

                          <div className="accountpages__container-107">
                            <div>• Wallet balance will be forfeited</div>
                            <div>• All saved addresses will be deleted</div>
                            <div>• Past order invoices will no longer be accessible</div>
                          </div>

                          <div>
                            <label className="accountpages__field-label-004">
                              Type <span className="accountpages__text-036">DELETE</span> to confirm:
                            </label>
                            <input
                              type="text"
                              value={deleteConfirmInput}
                              onChange={(e) => setDeleteConfirmInput(e.target.value)}
                              placeholder="DELETE"
                              className="accountpages__form-field-014"
                            />
                          </div>

                          <div className="accountpages__layout-084">
                            <button
                              type="button"
                              onClick={() => {
                                setShowDeleteAccountModal(false);
                                setDeleteConfirmInput("");
                              }}
                              className="accountpages__action-button-039"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={deleteConfirmInput.trim().toUpperCase() !== "DELETE"}
                              onClick={handleConfirmDeleteAccount}
                              className={`accountpages__action-button-046 ${deleteConfirmInput.trim().toUpperCase() === "DELETE"
                                  ? "accountpages__danger-button-006"
                                  : "accountpages__danger-button-007"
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
                  <div className="accountpages__container-077">
                    {notice && (
                      <div className="accountpages__container-078 animate-slide-up">
                        {notice}
                      </div>
                    )}

                    {/* 24x7 Helpline Banner */}
                    <div className="accountpages__container-108">
                      <div className="accountpages__layout-076">
                        <div className="accountpages__layout-085">
                          🎧
                        </div>
                        <div className="accountpages__container-004">
                          <div className="accountpages__container-109">
                            24x7 MohallShop Customer Helpline
                          </div>
                          <div className="accountpages__container-034">
                            Instant support for orders, delivery, refunds &amp; store inquiries
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Contact Channels Grid */}
                    <div className="accountpages__grid-007">
                      {/* WhatsApp Support */}
                      <a
                        href="https://wa.me/916263266817?text=Hi%20MohallShop%2C%20I%20need%20assistance%20with%20my%20order."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="accountpages__card-019"
                      >
                        <div className="accountpages__layout-028">
                          <div className="accountpages__layout-086">
                            💬
                          </div>
                          <div className="accountpages__container-004">
                            <div className="accountpages__container-110">
                              WhatsApp Chat
                            </div>
                            <div className="accountpages__container-111">
                              +91 6263266817 • Fast reply
                            </div>
                          </div>
                        </div>
                        <span className="accountpages__text-037">
                          Chat →
                        </span>
                      </a>

                      {/* Direct Call */}
                      <a
                        href="tel:+916263266817"
                        className="accountpages__card-020"
                      >
                        <div className="accountpages__layout-028">
                          <div className="accountpages__layout-087">
                            📞
                          </div>
                          <div className="accountpages__container-004">
                            <div className="accountpages__container-110">
                              Toll-Free Call
                            </div>
                            <div className="accountpages__container-111">
                              1800-MOHALLA / 6263266817
                            </div>
                          </div>
                        </div>
                        <span className="accountpages__text-038">
                          Call →
                        </span>
                      </a>

                      {/* Email Support */}
                      <a
                        href="mailto:mohallashop2026@gmail.com?subject=MohallShop%20Support%20Request"
                        className="accountpages__card-021"
                      >
                        <div className="accountpages__layout-028">
                          <div className="accountpages__layout-088">
                            ✉️
                          </div>
                          <div className="accountpages__container-004">
                            <div className="accountpages__container-110">
                              Email Support
                            </div>
                            <div className="accountpages__container-027">
                              mohallashop2026@gmail.com
                            </div>
                          </div>
                        </div>
                        <span className="accountpages__text-039">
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
                        className="accountpages__action-button-047"
                      >
                        <div className="accountpages__layout-028">
                          <div className="accountpages__layout-089">
                            ⚡
                          </div>
                          <div className="accountpages__container-004">
                            <div className="accountpages__container-110">
                              In-App Live Chat
                            </div>
                            <div className="accountpages__container-111">
                              Average response &lt; 2 min
                            </div>
                          </div>
                        </div>
                        <span className="accountpages__text-038">
                          Start →
                        </span>
                      </button>
                    </div>

                    {/* Quick Topics */}
                    <div className="accountpages__card-022">
                      <div className="accountpages__container-033">
                        Frequently Asked Support Topics
                      </div>
                      <div className="accountpages__layout-090">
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
                            className="accountpages__action-button-048"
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
                  <div className="accountpages__container-112">
                    {faqs.map(([question, answer], index) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() =>
                          setExpandedFaq(expandedFaq === index ? null : index)
                        }
                        className="accountpages__action-button-049"
                      >
                        <div className="accountpages__layout-091">
                          <span>{question}</span>
                          <span className="accountpages__text-040">
                            {expandedFaq === index ? "−" : "+"}
                          </span>
                        </div>
                        {expandedFaq === index && (
                          <p className="accountpages__copy-016">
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
