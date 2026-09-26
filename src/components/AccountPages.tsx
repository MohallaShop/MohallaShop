import { useState, useEffect, useRef } from "react";
import type { AccountSection, CartItem, User, OrderRecord, Address } from "@/types";
import {
  apiFetchOrders,
  apiFetchAddresses,
  apiSaveAddress,
  apiUpdateAddress,
  apiDeleteAddress,
} from "@/lib/api";
import { getWalletData, addWalletFunds, type WalletData } from "@/lib/wallet";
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
  onNavigateToSeller?: () => void;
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
    description: "List your local neighborhood store on MohallaMart",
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
    subtitle: "Update your name, mobile, email and personal info",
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
    subtitle: "Contact MohallaMart 24x7 helpline & chat",
  },
  faq: {
    title: "FAQ & Policies",
    icon: "❓",
    subtitle: "Instant answers for common customer questions",
  },
  wallet: {
    title: "MohallaMart Wallet",
    icon: "👛",
    subtitle: "Cashback, credits & instant checkout balance",
  },
  seller: {
    title: "Become a Seller",
    icon: "🏪",
    subtitle: "List your local neighborhood store on MohallaMart",
  },
  refer: {
    title: "Refer & Earn",
    icon: "🎁",
    subtitle: "Invite friends and earn rewards on MohallaMart",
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
  onNavigateToSeller,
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

  // Sync inputs whenever user prop changes
  useEffect(() => {
    if (user) {
      setNameInput(user.name || "");
      setMobileInput(user.mobile || "");
      setEmailInput(user.email || "");
      setAvatarInput(user.avatar || "");
    } else {
      setNameInput("");
      setMobileInput("");
      setEmailInput("");
      setAvatarInput("");
      setOrders([]);
    }
  }, [user]);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrderModal, setSelectedOrderModal] = useState<OrderRecord | null>(null);

  const reloadOrders = () => {
    if (!user?.id) {
      setOrders([]);
      return;
    }
    setLoadingOrders(true);
    apiFetchOrders(user.id)
      .then((data) => setOrders(data || []))
      .catch((err) => console.error("Error loading orders:", err))
      .finally(() => setLoadingOrders(false));
  };

  useEffect(() => {
    if (activeSection === "orders") {
      reloadOrders();
    }
  }, [activeSection, user]);
  
  // Change Password States
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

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
  const customWalletInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncWallet = () => {
      setWalletData(getWalletData(user?.id));
    };
    syncWallet();
    window.addEventListener("mohallamart:wallet_updated", syncWallet);
    return () => window.removeEventListener("mohallamart:wallet_updated", syncWallet);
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
      text: `✓ ₹${num.toFixed(2)} added to your MohallaMart Wallet successfully!`,
      type: "success",
    });
    setTimeout(() => {
      setWalletTopupNotice(null);
    }, 4000);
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
    if (cleanMobile && !/^[6-9]\d{9}$/.test(cleanMobile)) {
      errs.mobile = "Enter a valid 10-digit mobile number (e.g. 9876543210)";
    }

    // 3. Email Validation
    const trimmedEmail = emailInput.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = "Enter a valid email address (e.g. user@example.com)";
    }

    // 4. Password Validation (if change password section is opened or filled)
    if (showPasswordChange || oldPassword || newPassword || confirmPassword) {
      if (!oldPassword.trim()) {
        errs.oldPassword = "Old/current password is required";
      }
      if (!newPassword) {
        errs.newPassword = "New password is required";
      } else if (newPassword.length < 6) {
        errs.newPassword = "New password must be at least 6 characters";
      }
      if (!confirmPassword) {
        errs.confirmPassword = "Confirm password is required";
      } else if (confirmPassword !== newPassword) {
        errs.confirmPassword = "Passwords do not match";
      }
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
    };

    onUpdateUser?.(updatedUser);
    setIsEditingProfile(false);
    setShowPasswordChange(false);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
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
        const stored = localStorage.getItem("mohallamart_saved_addresses");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setAddresses(parsed);
        }
      } catch {}
      return;
    }
    setLoadingAddresses(true);
    try {
      const list = await apiFetchAddresses(user.id);
      if (list && list.length > 0) {
        setAddresses(list);
        localStorage.setItem("mohallamart_saved_addresses", JSON.stringify(list));
      } else {
        const stored = localStorage.getItem("mohallamart_saved_addresses");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) setAddresses(parsed);
        }
      }
    } catch (err) {
      console.warn("Could not fetch addresses from API, using cached:", err);
      try {
        const stored = localStorage.getItem("mohallamart_saved_addresses");
        if (stored) setAddresses(JSON.parse(stored));
      } catch {}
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
        localStorage.setItem("mohallamart_saved_addresses", JSON.stringify(updatedList));
      } catch {}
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
          localStorage.setItem("mohallamart_saved_addresses", JSON.stringify(next));
        } catch {}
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
          localStorage.setItem("mohallamart_saved_addresses", JSON.stringify(updated));
        } catch {}
      } else {
        setAddresses((prev) => {
          const next = prev.map((a) => ({
            ...a,
            isDefault: String(a.id) === String(addrId),
            is_default: String(a.id) === String(addrId) ? 1 : 0,
          }));
          try {
            localStorage.setItem("mohallamart_saved_addresses", JSON.stringify(next));
          } catch {}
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
          localStorage.setItem("mohallamart_saved_addresses", JSON.stringify(updated));
        } catch {}
      } else {
        setAddresses((prev) => {
          const next = prev.filter((a) => String(a.id) !== String(addrId));
          try {
            localStorage.setItem("mohallamart_saved_addresses", JSON.stringify(next));
          } catch {}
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
      "Cash on Delivery (COD), UPI (GPay, PhonePe, Paytm), Cards, Net Banking, and MohallaMart Wallet Balance.",
    ],
    [
      "How does the Digital Udhar Khata work?",
      "Registered customers with verified neighborhood shops can purchase groceries on local credit (Udhar) and settle weekly/monthly.",
    ],
  ];

  return (
    <div className="max-w-4xl mx-auto pb-2 sm:pb-3 animate-in fade-in duration-200">
      {/* ============================================================ */}
      {/* 1. ROOT PROFILE VIEW: SHOWS CUSTOMER CARD + SETTINGS LIST   */}
      {/* ============================================================ */}
      {activeSection === "menu" ? (
        <div className="space-y-4">
          {/* CUSTOMER IDENTITY CARD (NO LOGOUT BUTTON IN HEADER) */}
          {user ? (
            <div className="bg-white rounded-2xl border border-[#E4E0F5] p-4 sm:p-5 shadow-xs">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#5B21F5] to-[#7C3AED] flex items-center justify-center text-white text-2xl font-black shadow-md flex-shrink-0 overflow-hidden">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (user.name || user.email || "C").charAt(0).toUpperCase()
                  )}
                </div>
                <div>
                  <h1 className="font-display font-black text-[#1A1A2E] text-lg sm:text-2xl">
                    {user.name || (user.email ? user.email.split("@")[0] : "Customer")}
                  </h1>
                  <div className="text-xs sm:text-sm text-[#7C6FA0] mt-0.5 flex items-center gap-2">
                    {user.mobile ? (
                      <span>📱 +91 {user.mobile}</span>
                    ) : (
                      <span className="italic text-[#A098AE]">📱 No mobile number added</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Stats Grid */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4 pt-4 border-t border-[#F0EEFF]">
                <button
                  type="button"
                  onClick={() => handleSelectSection("orders")}
                  className="p-2.5 sm:p-3 rounded-xl bg-[#F8F7FF] hover:bg-[#EDE9FE] transition-all text-left group cursor-pointer"
                >
                  <div className="text-[10px] sm:text-xs text-[#1A1A2E] font-bold">
                    My Orders
                  </div>
                  <div className="text-sm sm:text-base font-black text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors mt-0.5">
                    0 Active
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectSection("wallet")}
                  className="p-2.5 sm:p-3 rounded-xl bg-[#F8F7FF] hover:bg-[#EDE9FE] transition-all text-left group cursor-pointer"
                >
                  <div className="text-[10px] sm:text-xs text-[#1A1A2E] font-bold">
                    Wallet Cash
                  </div>
                  <div className="text-sm sm:text-base font-black text-[#16A34A] mt-0.5">
                    ₹{walletData.balance.toFixed(2)}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectSection("basket")}
                  className="p-2.5 sm:p-3 rounded-xl bg-[#F8F7FF] hover:bg-[#EDE9FE] transition-all text-left group cursor-pointer"
                >
                  <div className="text-[10px] sm:text-xs text-[#1A1A2E] font-bold">
                    Saved Ration Basket
                  </div>
                  <div className="text-sm sm:text-base font-black text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors mt-0.5">
                    {cartItems.length} Items
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E4E0F5] p-6 text-center shadow-xs">
              <h2 className="font-display font-black text-xl text-[#1A1A2E]">
                Sign in to View Your Account
              </h2>
              <p className="text-xs sm:text-sm text-[#7C6FA0] mt-1 max-w-sm mx-auto">
                Track orders, check your MohallaMart wallet balance, and manage delivery addresses.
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

          {/* PROFILE SETTINGS / MORE SERVICES VERTICAL LIST */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] overflow-hidden shadow-xs">
            <div className="px-4 py-3 bg-[#FAF9FF] border-b border-[#E4E0F5]">
              <h2 className="text-xs font-bold text-[#7C6FA0] uppercase tracking-wider">
                {user ? "Profile Menu & Settings" : "More Services & Support"}
              </h2>
            </div>

            <div className="divide-y divide-[#F0EEFF]">
              {MENU_ITEMS.filter((item) => (user ? true : !item.requiresAuth)).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className="w-full flex items-center justify-between p-3.5 sm:p-4 hover:bg-[#F9F8FF] transition-colors text-left cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors flex items-center gap-2">
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#EDE9FE] text-[#5B21F5]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#7C6FA0] truncate mt-0.5">
                      {item.description}
                    </div>
                  </div>
                  <span className="text-[#A198BD] group-hover:text-[#5B21F5] group-hover:translate-x-1 transition-all flex-shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                </button>
              ))}

              {/* LOGOUT - VERY LAST FEATURE AT THE BOTTOM OF SCROLL */}
              {user && onSignOut && (
                <div className="p-3 sm:p-4 bg-[#FFF8F8] border-t border-red-100">
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="w-full flex items-center justify-between p-3.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 transition-colors text-left cursor-pointer group"
                  >
                    <div>
                      <div className="font-bold text-sm text-red-600">
                        Logout
                      </div>
                      <div className="text-xs text-red-400 mt-0.5">
                        Sign out of your MohallaMart session
                      </div>
                    </div>
                    <span className="text-red-400 group-hover:text-red-600 group-hover:translate-x-1 transition-all flex-shrink-0">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ============================================================ */
        /* 2. DEDICATED SEPARATE FEATURE PAGE WITH BACK BUTTON          */
        /* ============================================================ */
        <div className="space-y-4">
          <div className="text-xs text-[#7C6FA0] font-medium hidden sm:flex items-center justify-between">
            <div>
              Account / <span className="font-bold text-[#1A1A2E]">{info.title}</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E4E0F5] overflow-hidden shadow-xs">
            {/* Feature Header */}
            <div className="bg-gradient-to-r from-[#F0EEFF] to-[#FFF3EC] px-4 py-3.5 sm:px-6 sm:py-5 flex items-center gap-3 sm:gap-3.5 border-b border-[#E4E0F5]">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white flex items-center justify-center text-xl sm:text-2xl shadow-xs flex-shrink-0">
                {info.icon}
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-black text-[#1A1A2E] text-base sm:text-xl truncate">
                  {info.title}
                </h2>
                <p className="text-[11px] sm:text-sm text-[#7C6FA0] mt-0.5 truncate">
                  {info.subtitle}
                </p>
              </div>
            </div>

            {/* Feature Content Body */}
            <div className="p-3 sm:p-6">
              {!user && activeSection !== "help" && activeSection !== "faq" && activeSection !== "seller" ? (
                <div className="text-center py-10 px-4 max-w-sm mx-auto">
                  <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center text-2xl mx-auto mb-3">
                    🔒
                  </div>
                  <h3 className="font-display font-black text-lg text-[#1A1A2E]">
                    Sign in to View {info.title}
                  </h3>
                  <p className="text-xs text-[#7C6FA0] mt-1 mb-4">
                    Please log in to your MohallaMart account to access and manage your {info.title.toLowerCase()}.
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
                <div className="space-y-4 max-w-2xl">
                  {/* Top Bar inside Personal Details with Edit Option at Top Right */}
                  <div className="flex items-center justify-between border-b border-[#F0EEFF] pb-3">
                    <div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#1A1A2E]">
                        Personal Information
                      </h3>
                      <p className="text-xs text-[#7C6FA0]">
                        Manage your photo, name, contact info and security credentials
                      </p>
                    </div>

                    {!isEditingProfile ? (
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingProfile(true);
                          setNameInput(user?.name || "");
                          setMobileInput(user?.mobile ? user.mobile.replace(/^\+91/, "").trim() : "");
                          setEmailInput(user?.email || "");
                          setAvatarInput(user?.avatar || "");
                          setValidationErrors({});
                        }}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#5B21F5] font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-2xs"
                      >
                        <span>✏️</span>
                        <span>Edit Profile</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingProfile(false);
                          setShowPasswordChange(false);
                          setValidationErrors({});
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F0EEFF] hover:bg-[#E4E0F5] text-[#524B66] font-bold text-xs transition-colors cursor-pointer"
                      >
                        ✕ Cancel
                      </button>
                    )}
                  </div>

                  {/* Profile Photo Display / Upload */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#FAF9FF] border border-[#E4E0F5]">
                    <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-[#5B21F5] to-[#7C3AED] flex items-center justify-center text-white text-2xl sm:text-3xl font-black shadow-sm flex-shrink-0">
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
                          ? "Upload your personal avatar photo (JPG, PNG under 3MB)"
                          : "Your profile picture displayed across MohallaMart"}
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
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white">
                          <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                            Full Name
                          </div>
                          <div className="text-sm font-bold text-[#1A1A2E] mt-1 flex items-center gap-1.5">
                            <span>👤</span>
                            <span>{user?.name || (user?.email ? user.email.split("@")[0] : "Not added")}</span>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white">
                          <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                            Mobile Number
                          </div>
                          <div className="text-sm font-bold text-[#1A1A2E] mt-1 flex items-center gap-1.5">
                            <span>📱</span>
                            {user?.mobile ? (
                              <span>{user.mobile.startsWith("+91") ? user.mobile : `+91 ${user.mobile}`}</span>
                            ) : (
                              <span className="text-[#A098AE] font-normal italic">Add mobile number</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white">
                          <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                            Email Address
                          </div>
                          <div className="text-sm font-bold text-[#1A1A2E] mt-1 flex items-center gap-1.5">
                            <span>✉️</span>
                            <span>{user?.email || "No email"}</span>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-2xl border border-[#E4E0F5] bg-white">
                          <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider">
                            Password & Security
                          </div>
                          <div className="text-sm font-bold text-[#1A1A2E] mt-1 flex items-center gap-1.5">
                            <span>🔒</span>
                            <span>•••••••• (Protected)</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* EDIT MODE WITH FORM & REAL-TIME VALIDATIONS */
                    <form onSubmit={handleSaveProfile} className="space-y-4">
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
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none transition-all cursor-text ${
                              validationErrors.name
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
                            Mobile Number <span className="text-red-500">*</span>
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
                              className={`w-full pl-11 pr-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none transition-all ${
                                validationErrors.mobile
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
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none transition-all ${
                            validationErrors.email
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

                      {/* CHANGE PASSWORD FEATURE */}
                      <div className="p-4 rounded-2xl border border-[#E4E0F5] bg-[#FAF9FF] space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-base">🔒</span>
                            <div>
                              <div className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                                Change Password
                              </div>
                              <div className="text-[11px] text-[#7C6FA0]">
                                Update your account security credentials
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setShowPasswordChange((v) => !v);
                              setValidationErrors((prev) => {
                                const next = { ...prev };
                                delete next.oldPassword;
                                delete next.newPassword;
                                delete next.confirmPassword;
                                return next;
                              });
                            }}
                            className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                          >
                            {showPasswordChange ? "✕ Cancel Password Change" : "+ Change Password"}
                          </button>
                        </div>

                        {showPasswordChange && (
                          <div className="pt-2 border-t border-[#E4E0F5] space-y-3 animate-in fade-in duration-200">
                            {/* Current Password */}
                            <div>
                              <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">
                                Current Password <span className="text-red-500">*</span>
                              </label>
                              <div className="relative">
                                <input
                                  type={showOldPass ? "text" : "password"}
                                  value={oldPassword}
                                  onChange={(e) => {
                                    setOldPassword(e.target.value);
                                    if (validationErrors.oldPassword) {
                                      setValidationErrors((prev) => {
                                        const next = { ...prev };
                                        delete next.oldPassword;
                                        return next;
                                      });
                                    }
                                  }}
                                  placeholder="Enter your current password"
                                  className={`w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none ${
                                    validationErrors.oldPassword
                                      ? "border-red-500"
                                      : "border-[#E4E0F5] focus:border-[#5B21F5]"
                                  }`}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowOldPass((v) => !v)}
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#7C6FA0] hover:text-[#1A1A2E]"
                                >
                                  {showOldPass ? "🙈" : "👁️"}
                                </button>
                              </div>
                              {validationErrors.oldPassword && (
                                <p className="text-[10px] text-red-500 font-semibold mt-0.5">
                                  ⚠ {validationErrors.oldPassword}
                                </p>
                              )}
                            </div>

                            {/* New Password & Confirm Password */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">
                                  New Password (Min 6 chars) <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                  <input
                                    type={showNewPass ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => {
                                      setNewPassword(e.target.value);
                                      if (validationErrors.newPassword) {
                                        setValidationErrors((prev) => {
                                          const next = { ...prev };
                                          delete next.newPassword;
                                          return next;
                                        });
                                      }
                                    }}
                                    placeholder="Min 6 characters"
                                    className={`w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none ${
                                      validationErrors.newPassword
                                        ? "border-red-500"
                                        : "border-[#E4E0F5] focus:border-[#5B21F5]"
                                    }`}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowNewPass((v) => !v)}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#7C6FA0] hover:text-[#1A1A2E]"
                                  >
                                    {showNewPass ? "🙈" : "👁️"}
                                  </button>
                                </div>
                                {validationErrors.newPassword && (
                                  <p className="text-[10px] text-red-500 font-semibold mt-0.5">
                                    ⚠ {validationErrors.newPassword}
                                  </p>
                                )}
                              </div>

                              <div>
                                <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">
                                  Confirm New Password <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                  <input
                                    type={showConfirmPass ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => {
                                      setConfirmPassword(e.target.value);
                                      if (validationErrors.confirmPassword) {
                                        setValidationErrors((prev) => {
                                          const next = { ...prev };
                                          delete next.confirmPassword;
                                          return next;
                                        });
                                      }
                                    }}
                                    placeholder="Re-enter new password"
                                    className={`w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none ${
                                      validationErrors.confirmPassword
                                        ? "border-red-500"
                                        : "border-[#E4E0F5] focus:border-[#5B21F5]"
                                    }`}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowConfirmPass((v) => !v)}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#7C6FA0] hover:text-[#1A1A2E]"
                                  >
                                    {showConfirmPass ? "🙈" : "👁️"}
                                  </button>
                                </div>
                                {validationErrors.confirmPassword && (
                                  <p className="text-[10px] text-red-500 font-semibold mt-0.5">
                                    ⚠ {validationErrors.confirmPassword}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Form Action Buttons */}
                      <div className="pt-2 flex items-center gap-3">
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
                            setShowPasswordChange(false);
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
                <div className="space-y-4 max-w-2xl">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-[#1A1A2E]">
                        Delivery Addresses
                      </h2>
                      <p className="text-xs text-[#7C6FA0]">
                        Manage your home, work and local Mohalla delivery locations
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAddr(null);
                        setIsAddModalOpen(true);
                      }}
                      className="bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-md shadow-[#5B21F5]/20 flex items-center gap-1.5 active:scale-98"
                    >
                      <span>+</span>
                      <span>Add New Address</span>
                    </button>
                  </div>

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
                            className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              isDef
                                ? "border-[#5B21F5] bg-[#FAF9FF] shadow-xs"
                                : "border-[#E4E0F5] bg-white hover:border-[#C4B5FD]"
                            }`}
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B21F5]">
                                  {tagEmoji} {displayTag}
                                </span>
                                {isDef && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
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
                              <div className="text-xs sm:text-sm font-medium text-[#1A1A2E] leading-relaxed break-words">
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
                                className="px-2.5 py-1.5 rounded-lg border border-[#E4E0F5] hover:border-[#5B21F5] text-[11px] font-bold text-[#5B21F5] hover:bg-[#F5F3FF] transition-all cursor-pointer flex items-center gap-1"
                                title="Edit address"
                              >
                                <span>✏️</span>
                                <span>Edit</span>
                              </button>
                              {!isDef && addr.id && (
                                <button
                                  type="button"
                                  onClick={() => handleSetDefaultAddress(addr.id!)}
                                  className="px-2.5 py-1.5 rounded-lg border border-[#E4E0F5] hover:border-[#5B21F5] text-[11px] font-bold text-[#7C6FA0] hover:text-[#5B21F5] hover:bg-[#F5F3FF] transition-all cursor-pointer"
                                >
                                  Set as Default
                                </button>
                              )}
                              {addr.id && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAddress(addr.id!)}
                                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 text-xs transition-colors cursor-pointer"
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
                        const items = order.items || [];
                        const itemSummary = items
                          .slice(0, 3)
                          .map((it: any) => `${it.quantity || it.qty || 1}x ${it.product_name || it.name}`)
                          .join(", ");
                        const moreCount = items.length > 3 ? items.length - 3 : 0;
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
                            {/* Top Row: Shop Info (Left) + Status Pill (Right) - Clean single row on mobile */}
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#EDE9FE] to-[#F5F3FF] border border-[#DDD6FE] text-[#5B21F5] flex items-center justify-center text-base sm:text-lg flex-shrink-0 shadow-2xs">
                                  🏪
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="font-black text-xs sm:text-sm text-[#1A1A2E] truncate">
                                    {order.shop_name || "Mohalla Kirana"}
                                  </div>
                                  <div className="text-[10px] sm:text-[11px] text-[#7C6FA0] truncate mt-0.5">
                                    #{orderNum} · {formattedDate}
                                  </div>
                                </div>
                              </div>

                              <span
                                className={`text-[10px] sm:text-[11px] font-extrabold uppercase px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border flex items-center gap-1 flex-shrink-0 ${statusConfig.bg}`}
                              >
                                <span>{statusConfig.icon}</span>
                                <span>{statusConfig.label}</span>
                              </span>
                            </div>

                            {/* Middle Row: Items preview strip */}
                            <div className="p-2 sm:p-2.5 bg-[#FAF9FF] rounded-xl border border-[#F0EEFF] flex items-center gap-2">
                              <span className="text-[9.5px] sm:text-[10px] font-bold text-[#5B21F5] bg-white px-2 py-0.5 rounded-lg border border-[#EDE9FE] flex-shrink-0 shadow-2xs">
                                {items.length || 1} {(items.length || 1) === 1 ? "item" : "items"}
                              </span>
                              <div className="text-[11px] sm:text-xs text-[#475569] font-medium truncate flex-1 min-w-0">
                                {itemSummary || "Grocery essentials"}
                                {moreCount > 0 && (
                                  <span className="text-[#5B21F5] font-bold"> +{moreCount} more</span>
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
                                {onTrackOrder && (
                                  <button
                                    type="button"
                                    onClick={() => onTrackOrder(order.id)}
                                    className="px-2.5 sm:px-3 py-1.5 bg-[#F0EEFF] hover:bg-[#E4E0F5] active:scale-95 text-[#5B21F5] text-[11px] sm:text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer border border-[#DDD6FE]"
                                  >
                                    <span>🗺️</span>
                                    <span>Track</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrderModal(order)}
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

              {/* 4. MOHALLAMART WALLET */}
              {activeSection === "wallet" && (
                <div className="space-y-5 max-w-xl">
                  {/* Balance Card */}
                  <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#5B21F5] to-[#7C3AED] text-white shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold tracking-wider uppercase opacity-90">
                        MohallaMart Available Balance
                      </span>
                      <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full font-bold">
                        ✓ 100% Usable
                      </span>
                    </div>
                    <div className="text-3xl sm:text-4xl font-black mt-2 font-display">
                      ₹{walletData.balance.toFixed(2)}
                    </div>
                    <div className="text-xs opacity-90 mt-2">
                      {walletData.balance > 0
                        ? "Available for instant 1-click checkout on all orders"
                        : "Your wallet balance is ₹0.00. Add money below to enjoy instant 1-click checkout."}
                    </div>
                  </div>

                  {/* Add Money Card */}
                  <div className="p-4 sm:p-5 rounded-2xl border border-[#E4E0F5] bg-white space-y-4 shadow-2xs">
                    <div>
                      <div className="font-bold text-sm text-[#1A1A2E]">
                        Add Money to Wallet (Instant 1-Click Checkout)
                      </div>
                      <div className="text-xs text-[#7C6FA0] mt-0.5">
                        Choose a quick amount or enter any custom amount below:
                      </div>
                    </div>

                    {/* Quick Presets + Other Option */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {[100, 200, 500].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            setWalletAmountInput(String(amt));
                            setIsCustomAmount(false);
                          }}
                          className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                            !isCustomAmount && walletAmountInput === String(amt)
                              ? "bg-[#5B21F5] text-white border-[#5B21F5] shadow-xs"
                              : "bg-[#F8F7FF] text-[#1A1A2E] border-[#E4E0F5] hover:border-[#5B21F5]"
                          }`}
                        >
                          +₹{amt}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomAmount(true);
                          setWalletAmountInput("");
                          setTimeout(() => customWalletInputRef.current?.focus(), 60);
                        }}
                        className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          isCustomAmount
                            ? "bg-[#5B21F5] text-white border-[#5B21F5] shadow-xs"
                            : "bg-[#F8F7FF] text-[#1A1A2E] border-[#E4E0F5] hover:border-[#5B21F5]"
                        }`}
                      >
                        Other / Custom Amount
                      </button>
                    </div>

                    {/* Input Field for typing random amount */}
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-black text-base sm:text-lg text-[#5B21F5]">
                        ₹
                      </span>
                      <input
                        ref={customWalletInputRef}
                        type="number"
                        min="1"
                        step="1"
                        value={walletAmountInput}
                        onChange={(e) => {
                          setWalletAmountInput(e.target.value);
                          if (![100, 200, 500].includes(Number(e.target.value))) {
                            setIsCustomAmount(true);
                          }
                        }}
                        placeholder="Enter amount (e.g. 100, 250, 500, 1000)"
                        className="w-full pl-8 pr-4 py-2.5 sm:py-3 bg-[#F8F7FF] rounded-xl text-sm font-bold text-[#1A1A2E] border border-[#E4E0F5] focus:bg-white focus:border-[#5B21F5] focus:outline-none transition-all"
                      />
                    </div>

                    {/* Payment Method Selector */}
                    <div>
                      <label className="text-[11px] font-bold text-[#7C6FA0] block mb-1.5 uppercase tracking-wider">
                        Payment Method
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: "UPI", label: "⚡ UPI / QR", sub: "GPay, PhonePe, Paytm" },
                          { id: "Card", label: "💳 Card", sub: "Debit / Credit" },
                          { id: "NetBanking", label: "🏦 Net Banking", sub: "All Banks" },
                        ].map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setWalletPaymentMethod(m.id)}
                            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                              walletPaymentMethod === m.id
                                ? "bg-[#EDE9FE] border-[#5B21F5] text-[#5B21F5]"
                                : "bg-[#F8F7FF] border-[#E4E0F5] text-[#1A1A2E] hover:border-[#5B21F5]/40"
                            }`}
                          >
                            <div className="text-xs font-bold">{m.label}</div>
                            <div className="text-[10px] text-[#7C6FA0] truncate mt-0.5">{m.sub}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      type="button"
                      onClick={handleAddWalletCash}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] hover:from-[#4A17D4] hover:to-[#6D28D9] text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>👛</span>
                      <span>
                        Add ₹{parseFloat(walletAmountInput) > 0 ? parseFloat(walletAmountInput).toFixed(2) : "0.00"} to Wallet
                      </span>
                    </button>

                    {/* Notification / Toast */}
                    {walletTopupNotice && (
                      <div
                        className={`p-3 rounded-xl text-xs font-bold text-center animate-slide-up ${
                          walletTopupNotice.type === "success"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {walletTopupNotice.text}
                      </div>
                    )}
                  </div>

                  {/* Transaction History */}
                  <div>
                    <div className="font-bold text-sm text-[#1A1A2E] mb-3 flex items-center justify-between">
                      <span>Recent Wallet Transactions</span>
                      <span className="text-xs text-[#7C6FA0] font-normal">
                        {walletData.transactions.length} total
                      </span>
                    </div>

                    {walletData.transactions.length === 0 ? (
                      <div className="p-8 text-center rounded-2xl bg-white border border-[#E4E0F5] text-[#7C6FA0] shadow-2xs">
                        <div className="text-3xl mb-2">💳</div>
                        <div className="text-sm font-bold text-[#1A1A2E]">
                          No wallet transactions yet
                        </div>
                        <div className="text-xs text-[#7C6FA0] mt-1">
                          Add money above to top up your MohallaMart Wallet.
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {walletData.transactions.map((tx) => (
                          <div
                            key={tx.id}
                            className="p-3.5 rounded-xl bg-white border border-[#E4E0F5] flex items-center justify-between shadow-2xs hover:border-[#5B21F5]/30 transition-all"
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                                  tx.type === "credit"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-purple-100 text-purple-700"
                                }`}
                              >
                                {tx.type === "credit" ? "↓" : "↑"}
                              </div>
                              <div>
                                <div className="font-semibold text-xs sm:text-sm text-[#1A1A2E]">
                                  {tx.title}
                                </div>
                                <div className="text-[11px] text-[#7C6FA0] mt-0.5">
                                  {tx.date} • {tx.description}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`font-black text-xs sm:text-sm ${
                                tx.type === "credit"
                                  ? "text-[#16A34A]"
                                  : "text-[#DC2626]"
                              }`}
                            >
                              {tx.type === "credit" ? "+" : "-"}₹{tx.amount.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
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
                <div className="space-y-3 max-w-xl">
                  <div className="text-xs text-[#7C6FA0] font-medium mb-1">
                    Aapke pasandeeda aur daily essentials items:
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
                <div className="space-y-4 max-w-xl">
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
                          Apni Dukaan Ko MohallaShop Par Online Layen
                        </div>
                        <p className="text-xs text-[#475569] font-medium mt-1 leading-relaxed">
                          Apne local customers tak apne products pahunchayein, orders manage karein aur apni dukaan ko digitally grow karein.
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
                <div className="space-y-3 max-w-md">
                  <button
                    type="button"
                    onClick={() =>
                      setNotice("Password verification link has been sent to your registered mobile number.")
                    }
                    className="w-full text-left p-4 rounded-xl border border-[#E4E0F5] hover:border-[#5B21F5] transition-all cursor-pointer bg-[#FAF9FF]"
                  >
                    <div className="font-bold text-sm text-[#1A1A2E]">Change Password</div>
                    <div className="text-xs text-[#7C6FA0] mt-0.5">
                      Update your account login password
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setNotice("All other device sessions have been safely terminated.")
                    }
                    className="w-full text-left p-4 rounded-xl border border-[#E4E0F5] hover:border-[#5B21F5] transition-all cursor-pointer bg-[#FAF9FF]"
                  >
                    <div className="font-bold text-sm text-[#1A1A2E]">Sign Out of Other Devices</div>
                    <div className="text-xs text-[#7C6FA0] mt-0.5">
                      Revoke active sessions on other phones/browsers
                    </div>
                  </button>

                  {notice && (
                    <p className="text-xs font-bold text-[#5B21F5] pt-1">{notice}</p>
                  )}
                </div>
              )}

              {/* 11. HELP & SUPPORT */}
              {activeSection === "help" && (
                <div className="space-y-4 max-w-md">
                  <div className="p-4 rounded-xl bg-[#F0EEFF] border border-[#5B21F5]/20">
                    <div className="font-bold text-sm text-[#5B21F5]">
                      24x7 Mohalla Helpline & Support
                    </div>
                    <div className="text-xs text-[#1A1A2E] mt-1">
                      Call: <b>1800-MOHALLA (Toll Free)</b> or chat with our neighborhood support team.
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setNotice("Connecting you to MohallaMart customer support agent...")
                    }
                    className="w-full p-3.5 rounded-xl bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold text-sm transition-all cursor-pointer shadow-xs"
                  >
                    {notice || "Start Live Chat Support →"}
                  </button>
                </div>
              )}

              {/* 12. FAQ & POLICIES */}
              {activeSection === "faq" && (
                <div className="space-y-2.5 max-w-2xl">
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
