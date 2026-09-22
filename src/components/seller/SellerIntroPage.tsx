import React, { useState } from "react";
import type { Seller } from "@/types/seller";
import { loginSellerWithPassword, sendSellerLoginOtp, verifySellerOtp } from "@/lib/sellerApi";
import {
  IconArrowLeft,
  IconArrowRight,
  IconClose,
  IconMenu,
  IconStore,
  IconPackage,
  IconCategories,
  IconInventory,
  IconOrders,
  IconUsers,
  IconOffers,
  IconEarnings,
  IconAnalytics,
  IconDocuments,
  IconBell,
  IconSettings,
  IconHelpCircle,
  IconPhone,
  IconMail,
  IconMapPin,
  IconShieldCheck,
  IconCheckCircle2,
  IconClock,
  IconTrendingUp,
  IconPercent,
  IconBuilding,
  IconUserCheck,
  IconCheck,
  IconChevronDown,
} from "./SellerIcons";

interface SellerIntroPageProps {
  onStartRegistration: () => void;
  onLogin: () => void;
  onCheckStatus: () => void;
  onBackToStore: () => void;
  onAuthSuccess?: (seller: Seller) => void;
  currentSeller?: Seller | null;
  onGoToDashboard?: () => void;
}

export const SellerIntroPage: React.FC<SellerIntroPageProps> = ({
  onStartRegistration,
  onLogin,
  onCheckStatus,
  onBackToStore,
  onAuthSuccess,
  currentSeller,
  onGoToDashboard,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Interactive Get Started / Login State (matching Image 2)
  const [authIdentifier, setAuthIdentifier] = useState("");
  const [authMethod, setAuthMethod] = useState<"password" | "otp">("password");
  const [authPassword, setAuthPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authOtp, setAuthOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessMsg, setAuthSuccessMsg] = useState<string | null>(null);
  const [activeCategoryPill, setActiveCategoryPill] = useState("Kirana & Grocery");

  const handlePasswordLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!authIdentifier.trim()) {
      setAuthError("Please enter your mobile number, email, or store ID.");
      return;
    }
    if (!authPassword.trim()) {
      setAuthError("Please enter your password.");
      return;
    }

    setAuthLoading(true);
    setAuthError(null);
    setAuthSuccessMsg(null);

    try {
      const res = await loginSellerWithPassword(authIdentifier, authPassword);
      setAuthSuccessMsg("Login successful! Redirecting to merchant portal...");
      setTimeout(() => {
        if (onAuthSuccess) {
          onAuthSuccess(res.seller);
        } else {
          onLogin();
        }
      }, 400);
    } catch (err: any) {
      setAuthError(err.message || "Failed to sign in. Please verify credentials.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!authIdentifier.trim()) {
      setAuthError("Please enter your mobile number or registered email to receive OTP.");
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await sendSellerLoginOtp(authIdentifier);
      if (res.success) {
        setOtpSent(true);
        setAuthSuccessMsg(res.message || `OTP sent successfully. Please check your email.`);
        if (res.testOtp) {
          setAuthOtp(res.testOtp);
        }
      } else {
        setAuthError(res.message || "Failed to send OTP. Please check mobile/email.");
      }
    } catch (err: any) {
      setAuthError(err.message || "Failed to send OTP. Please check mobile/email.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!authOtp.trim()) {
      setAuthError("Please enter the 6-digit OTP received via email.");
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await verifySellerOtp(authIdentifier, authOtp, "login");
      setAuthSuccessMsg("OTP verified! Redirecting...");
      setTimeout(() => {
        if (onAuthSuccess) {
          onAuthSuccess(res.seller);
        } else {
          onLogin();
        }
      }, 400);
    } catch (err: any) {
      setAuthError(err.message || "Invalid OTP. Please check and try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const navLinks = [
    { label: "How It Works", id: "how-it-works" },
    { label: "Benefits", id: "benefits" },
    { label: "Eligibility", id: "eligibility" },
    { label: "Documents", id: "documents" },
    { label: "Registration Steps", id: "registration-steps" },
    { label: "What You Can Manage", id: "features" },
    { label: "FAQs", id: "faqs" },
  ];

  const quickBenefits = [
    {
      icon: <IconUsers className="w-5 h-5" size={20} />,
      title: "Reach Local Customers",
      desc: "Apni dukaan ko MohallaShop ke local customer network tak le jayein aur reach badhayein.",
    },
    {
      icon: <IconStore className="w-5 h-5" size={20} />,
      title: "Digital Store",
      desc: "Apne products, prices aur store information ko ek dedicated portal par asani se manage karein.",
    },
    {
      icon: <IconOrders className="w-5 h-5" size={20} />,
      title: "Easy Order Management",
      desc: "New orders turant dekhein, prepare karein aur unka processing status step-by-step manage karein.",
    },
    {
      icon: <IconEarnings className="w-5 h-5" size={20} />,
      title: "Sales & Earnings Overview",
      desc: "Apni daily sales, total orders aur net earnings ka clear, transparent breakdown dekhein.",
    },
  ];

  const whySellFeatures = [
    {
      icon: <IconStore className="w-5 h-5" size={20} />,
      title: "Online Store Presence",
      points: [
        "Apni dukaan ko digital storefront dein jahan local grahak products browse kar sakein.",
        "Store timings, contact details aur shop profile khud customize karein.",
      ],
    },
    {
      icon: <IconUsers className="w-5 h-5" size={20} />,
      title: "Local Customer Reach",
      points: [
        "Nearby aur neighborhood customers ko aapke products online discover karne ka mauka.",
        "Local customer base ke sath permanent digital relationship banayein.",
      ],
    },
    {
      icon: <IconPackage className="w-5 h-5" size={20} />,
      title: "Easy Product Management",
      points: [
        "Products add karein, images aur description upload karein.",
        "Selling price, MRP aur discount rates real-time mein update karein.",
      ],
    },
    {
      icon: <IconInventory className="w-5 h-5" size={20} />,
      title: "Inventory Management",
      points: [
        "Stock quantity real-time mein update aur track karein.",
        "Low-stock aur out-of-stock items ka timely alert payein taaki bikri na ruke.",
      ],
    },
    {
      icon: <IconOrders className="w-5 h-5" size={20} />,
      title: "Order Management",
      points: [
        "Naye orders aane par sound alert aur status notifications payein.",
        "Order accept karein, items prepare karein aur fulfillment mark karein.",
      ],
    },
    {
      icon: <IconEarnings className="w-5 h-5" size={20} />,
      title: "Sales & Earnings",
      points: [
        "Rozana ki total sales aur pending settlements ka live overview dekhein.",
        "Transparent payment history aur payout tracking system.",
      ],
    },
  ];

  const eligibleCategories = [
    "Local retail shop owners",
    "Kirana / General stores",
    "Grocery & Daily essentials stores",
    "Stationery & Book shops",
    "Household & Cleaning product stores",
    "Beauty & Personal care stores",
    "Electronics & Mobile accessories shops",
    "Clothing & Fashion stores",
    "Bakery & Packaged food sellers",
    "Other eligible neighborhood businesses",
  ];

  const basicRequirements = [
    "Active Indian mobile number for OTP verification",
    "Valid identity information (Aadhaar / PAN)",
    "Registered shop / trade name & business category",
    "Physical shop address in service area (Morena)",
    "Accurate shop location on map coordinates",
    "Category-specific information & business details",
    "Required business verification documents",
    "Valid bank account / UPI details for seller payouts",
    "Accurate product catalog & transparent pricing",
  ];

  const registrationSteps = [
    {
      step: "01",
      title: "Create Seller Account",
      desc: "Mobile number enter karein aur 6-digit OTP verify karein.",
      fields: ["Mobile Number", "OTP Verification"],
    },
    {
      step: "02",
      title: "Business / Shop Details",
      desc: "Apni dukaan ka official naam, category aur details dein.",
      fields: ["Shop Legal Name", "Display Name", "Business Category", "Shop Type"],
    },
    {
      step: "03",
      title: "Owner Details",
      desc: "Shop owner ka naam, email aur contact information provide karein.",
      fields: ["Owner Full Name", "Primary Phone", "Alternate Phone", "Email Address"],
    },
    {
      step: "04",
      title: "Shop Address & Location",
      desc: "Complete physical address aur accurate map pin set karein.",
      fields: ["Shop Number/Street", "Area/Mohalla", "Pincode", "City & State", "Map Coordinates"],
    },
    {
      step: "05",
      title: "Document Upload",
      desc: "Identity aur business verification ke liye zaroori documents upload karein.",
      fields: ["PAN Card", "Aadhaar Card", "Trade/Registration (if applicable)"],
    },
    {
      step: "06",
      title: "Bank & Payout Details",
      desc: "Sales payouts receive karne ke liye valid bank account ya UPI details dein.",
      fields: ["Account Holder Name", "Bank Account Number", "IFSC Code", "Bank Name / UPI ID"],
    },
    {
      step: "07",
      title: "Store Photos & Signboard",
      desc: "Shop entrance, name board aur shelf display ki photos upload karein.",
      fields: ["Shop Front Photo", "Inside Shelf Photo"],
    },
    {
      step: "08",
      title: "Store Setup",
      desc: "Dukaan ki daily opening and closing hours, weekly off aur store bio configure karein.",
      fields: ["Daily Opening Time", "Daily Closing Time", "Weekly Off Day", "Store Description"],
    },
    {
      step: "09",
      title: "Review & Submit",
      desc: "Sabhi bhari hui details dhyan se check karein aur application submit karein.",
      fields: ["Application Summary", "Terms & Conditions Agreement", "Submit Application"],
    },
  ];

  const appStatuses = [
    { name: "Draft", desc: "Application form in progress", color: "bg-slate-100 text-slate-700 border-slate-300" },
    { name: "Submitted", desc: "Form successfully submitted", color: "bg-blue-50 text-blue-700 border-blue-200" },
    { name: "Under Review", desc: "Verification team reviewing details", color: "bg-amber-50 text-amber-700 border-amber-200" },
    { name: "Documents Required", desc: "Additional document upload needed", color: "bg-purple-50 text-purple-700 border-purple-200" },
    { name: "Changes Requested", desc: "Corrections needed in details", color: "bg-orange-50 text-orange-700 border-orange-200" },
    { name: "Approved", desc: "Store approved & dashboard live", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    { name: "Rejected", desc: "Application did not meet criteria", color: "bg-red-50 text-red-700 border-red-200" },
    { name: "Suspended", desc: "Store temporarily on hold", color: "bg-gray-100 text-gray-700 border-gray-300" },
  ];

  const postApprovalJourney = [
    { step: "1", title: "Seller Dashboard Access", desc: "Apne verified mobile number se login karke full seller dashboard access karein." },
    { step: "2", title: "Store Profile Complete", desc: "Shop display banner, profile photo aur description review karke finalize karein." },
    { step: "3", title: "Products Add Karein", desc: "Apni dukan ke items catalog mein add karein images, MRP aur selling price ke sath." },
    { step: "4", title: "Inventory Set Karein", desc: "Har product ki available stock quantity set karein taaki out-of-stock na ho." },
    { step: "5", title: "Products Publish Karein", desc: "Items ko 'Published' mark karein taaki neighborhood customers unhe dekh sakein." },
    { step: "6", title: "Orders Receive & Manage", desc: "Grahakon ke new orders receive karein, pack karein aur status update karein." },
    { step: "7", title: "Sales & Earnings Track", desc: "Daily orders, payout balance aur bank settlement report monitor karein." },
  ];

  const manageFeatures = [
    { icon: <IconPackage className="w-5 h-5" size={20} />, title: "Products", desc: "Products add, edit, price update aur availability manage karein." },
    { icon: <IconInventory className="w-5 h-5" size={20} />, title: "Inventory", desc: "Stock quantities track karein aur low-stock alerts payein." },
    { icon: <IconOrders className="w-5 h-5" size={20} />, title: "Orders", desc: "Live incoming orders accept karein, pack karein aur update karein." },
    { icon: <IconUsers className="w-5 h-5" size={20} />, title: "Customers", desc: "Repeat buyers aur customer purchase order history dekhein." },
    { icon: <IconOffers className="w-5 h-5" size={20} />, title: "Offers", desc: "Promotional discounts aur discount coupons create karein." },
    { icon: <IconEarnings className="w-5 h-5" size={20} />, title: "Earnings", desc: "Payout details, settled sales aur bank transactions track karein." },
    { icon: <IconStore className="w-5 h-5" size={20} />, title: "Store Profile", desc: "Shop timings, store banner, status aur bio update karein." },
    { icon: <IconAnalytics className="w-5 h-5" size={20} />, title: "Analytics", desc: "Weekly & monthly sales trends aur top selling items analyze karein." },
    { icon: <IconDocuments className="w-5 h-5" size={20} />, title: "Documents", desc: "Submitted identity aur business verification documents manage karein." },
    { icon: <IconBell className="w-5 h-5" size={20} />, title: "Notifications", desc: "New orders, inventory alerts aur system notices real-time payein." },
    { icon: <IconSettings className="w-5 h-5" size={20} />, title: "Settings", desc: "Store preferences, security options aur account controls." },
  ];

  const faqs = [
    {
      q: "MohallaShop par seller kaun ban sakta hai?",
      a: "Koi bhi local shopkeeper, retail business owner ya merchant jo Morena aur aas-paas ke areas mein physical store chalate hain, MohallaShop par seller ban sakte hain. Kirana, grocery, stationery, household, cosmetics, electronics, apparel aur food items ke dukandar apply kar sakte hain.",
    },
    {
      q: "Seller registration ke liye kya documents chahiye?",
      a: "Basic documents mein Identity Proof (Aadhaar Card, PAN Card), Shop details, aur Bank account / UPI details zaroori hote hain. Aapke business category aur scale ke anusaar Trade License, GST certificate ya FSSAI license (food items ke liye) ki zaroorat pad sakti hai.",
    },
    {
      q: "Kya registration ke liye shop hona zaroori hai?",
      a: "Haan, MohallaShop neighborhood local business ecosystem par focus karta hai. Aapke paas ek physical shop ya identifiable operational business setup hona chahiye jahan se products dispatch ya handover kiye ja sakein.",
    },
    {
      q: "Kya mobile number verify karna hoga?",
      a: "Haan, registration ke samay aur har baar login karte samay aapke registered mobile number par ek 6-digit OTP aayega jise verify karna anivarya hai. Isse aapka account surakshit rehta hai.",
    },
    {
      q: "Seller verification kaise hoti hai?",
      a: "Aapke application submit karne ke baad, hamari local operations team aapke documents aur shop details verify karti hai. Zaroorat padne par team aapki shop location verify karne ke liye contact karti hai. Verification complete hote hi account activate ho jata hai.",
    },
    {
      q: "Registration complete hone ke baad kya hoga?",
      a: "Registration submit hone par aapko ek Application ID milti hai (jaise MS-2026-XXXX). Verification approval ke baad aap seller dashboard mein login kar sakte hain, apne products add kar sakte hain, stock set kar sakte hain aur dukan live kar sakte hain.",
    },
    {
      q: "Main apne products kaise add karunga?",
      a: "Seller portal ke 'Products Catalog' section se aap naye products add kar sakte hain. Product ka title, category, brand, MRP, selling price, unit/pack size aur photo add karke instantly publish kiya ja sakta hai.",
    },
    {
      q: "Main stock kaise update karunga?",
      a: "Seller portal ke 'Inventory' section mein aap har product ka available stock realtime dekh sakte hain. Quick buttons (+1, +5, +10) se ya edit modal mein manual audit reason select karke stock quantity update ki ja sakti hai.",
    },
    {
      q: "Main orders kahan manage karunga?",
      a: "Aapke seller dashboard ke 'Orders' tab mein sabhi new orders real-time audio alert ke sath show hote hain. Wahan se aap order accept kar sakte hain, prepare mark kar sakte hain aur ready kar sakte hain.",
    },
    {
      q: "Seller earnings kahan dekh sakta hoon?",
      a: "Seller portal ke 'Earnings' aur 'Dashboard' section mein aapki today's sales, total orders, completed payouts aur pending balance ka transparent record hamesha available rehta hai.",
    },
    {
      q: "Agar documents reject ho jayein to kya hoga?",
      a: "Agar koi document unclear ya invalid paya jata hai, to application status 'Changes Requested' ya 'Documents Required' ho jata hai. Aap portal mein login karke bataye gaye feedback ke according naye clear documents re-upload kar sakte hain.",
    },
    {
      q: "Kya registration details baad mein update kar sakte hain?",
      a: "Haan, account approve hone ke baad aap store timings, store description, bank details, aur product catalog ko seller portal ke 'Settings' aur 'My Store' sections se anytime update kar sakte hain.",
    },
    {
      q: "Applicable fees/commission kahan dekhenge?",
      a: "Applicable fees aur seller terms aapki business category aur current merchant policies ke according apply hoti hain. Registration ke relevant stage par aur seller agreement mein applicable terms clearly disclose kiye jate hain.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans antialiased selection:bg-[#EDE9FE] selection:text-[#4C1D95]">
      {/* ─── 1. TOP NAVBAR (DARK/BLACK ADMIN-STYLE AS IN REFERENCE IMAGE) ─── */}
      <header className="sticky top-0 z-50 bg-[#0B0F19] text-white border-b border-white/10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-3">
          {/* Brand: [ M Logo ] MohallaShop | Seller Partner */}
          <div className="flex items-center gap-3 min-w-0">
            {/* White rounded square with purple M logo */}
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-md shrink-0">
              <span className="text-[#5B21F5] font-black text-xl tracking-tight leading-none select-none">
                M
              </span>
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 leading-none">
                <span className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                  MohallaShop
                </span>
                <span className="text-white/30 text-sm font-light select-none">|</span>
                <span className="bg-[#5B21F5] text-white text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center whitespace-nowrap tracking-wide leading-none">
                  Seller Partner
                </span>
              </div>
              <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium tracking-tight mt-1 truncate">
                Local Merchant Onboarding Hub
              </span>
            </div>
          </div>

          {/* Desktop Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-xs font-semibold text-slate-300">
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
              className="hover:text-white transition-colors cursor-pointer py-1"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("benefits")}
              className="hover:text-white transition-colors cursor-pointer py-1"
            >
              Benefits
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("eligibility")}
              className="hover:text-white transition-colors cursor-pointer py-1"
            >
              Eligibility
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("documents")}
              className="hover:text-white transition-colors cursor-pointer py-1"
            >
              Documents
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("registration-steps")}
              className="hover:text-white transition-colors cursor-pointer py-1"
            >
              Registration Steps
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("faqs")}
              className="hover:text-white transition-colors cursor-pointer py-1"
            >
              FAQs
            </button>
            <button
              type="button"
              onClick={onCheckStatus}
              className="hover:text-white transition-colors cursor-pointer py-1"
            >
              Check Status
            </button>
          </nav>

          {/* Desktop Right CTAs: Sign In & Start Selling */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            {currentSeller?.status === "approved" && onGoToDashboard ? (
              <button
                type="button"
                onClick={onGoToDashboard}
                className="px-4 sm:px-5 py-2 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>Dashboard ({currentSeller.store_name || "Active"}) →</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("seller-login-card");
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth" });
                    const inp = el.querySelector("input");
                    if (inp) inp.focus();
                  } else {
                    onLogin();
                  }
                }}
                className="px-4 sm:px-5 py-2 rounded-full border border-white/20 hover:border-white/40 hover:bg-white/10 text-xs font-bold text-white transition-colors cursor-pointer shadow-2xs"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={onStartRegistration}
              className="px-4 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6C2BD9] to-[#5B21F5] hover:from-[#5B21B6] hover:to-[#4C1D95] text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-[#5B21F5]/25 flex items-center gap-1.5 active:scale-95"
            >
              <span>Start Selling</span>
              <IconArrowRight className="w-3.5 h-3.5" size={14} />
            </button>
          </div>

          {/* Mobile Right Controls: Sign In + Hamburger */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("seller-login-card");
                if (el) {
                  el.scrollIntoView({ behavior: "smooth" });
                  const inp = el.querySelector("input");
                  if (inp) inp.focus();
                } else {
                  onLogin();
                }
              }}
              className="px-3 py-1.5 rounded-full border border-white/20 hover:bg-white/10 text-xs font-bold text-white cursor-pointer"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <IconClose className="w-4 h-4" size={18} />
              ) : (
                <IconMenu className="w-4 h-4" size={18} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#0B0F19] px-4 py-4 space-y-3 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="grid grid-cols-1 gap-1 text-xs font-semibold text-slate-300">
              <button
                type="button"
                onClick={() => scrollToSection("how-it-works")}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-white/10 transition-colors"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("benefits")}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-white/10 transition-colors"
              >
                Benefits
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("eligibility")}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-white/10 transition-colors"
              >
                Eligibility
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("documents")}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-white/10 transition-colors"
              >
                Documents
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("registration-steps")}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-white/10 transition-colors"
              >
                Registration Steps
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("faqs")}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-white/10 transition-colors"
              >
                FAQs
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onCheckStatus();
                }}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-white/10 text-purple-300 font-semibold"
              >
                Check Status
              </button>
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onStartRegistration();
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#6C2BD9] to-[#5B21F5] text-white text-xs font-bold text-center flex items-center justify-center gap-1.5 shadow-lg shadow-purple-900/30"
              >
                <span>Start Selling</span>
                <IconArrowRight className="w-3.5 h-3.5" size={14} />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ─── 2. HERO SECTION (MATCHING EXACT REFERENCE IMAGE) ─── */}
      <section className="relative overflow-hidden bg-[#0A0E17] text-white py-12 sm:py-16 lg:py-20 border-b border-white/10">
        {/* Subtle ambient merchant photo overlay */}
        <div 
          className="absolute inset-0 opacity-20 bg-cover bg-center pointer-events-none mix-blend-luminosity"
          style={{
            backgroundImage: `radial-gradient(circle at 75% 35%, rgba(91, 33, 245, 0.3) 0%, transparent 65%), url('https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1600&q=80')`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0E17] via-[#0A0E17]/95 to-[#0A0E17]/85 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Content (7 cols on desktop) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Partner Tag: Purple circular icon + PARTNER WITH MOHALLASHOP! + purple underline */}
              <div className="inline-block">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#5B21F5] text-white flex items-center justify-center shadow-md">
                    <IconStore className="w-4 h-4 text-white" size={16} />
                  </div>
                  <span className="text-xs sm:text-sm font-black tracking-wider uppercase text-white">
                    PARTNER WITH MOHALLASHOP!
                  </span>
                </div>
                <div className="h-1 w-8 bg-[#5B21F5] rounded-full mt-1.5" />
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black text-white tracking-tight leading-[1.08]">
                Reach customers far <br />
                <span className="text-[#A855F7]">away</span> from you
              </h1>

              <p className="text-sm sm:text-base text-slate-300 font-medium max-w-lg leading-relaxed">
                Apne mohalle ki dukaan ab poore shahar ke mobile par. Receive verified neighborhood orders, manage live stock, and get instant payouts.
              </p>

              {/* Slider pagination dashes */}
              <div className="flex items-center gap-2 pt-1">
                <span className="w-8 h-1.5 bg-white rounded-full transition-all" />
                <span className="w-6 h-1.5 bg-white/30 rounded-full transition-all" />
              </div>

              {/* Category Pills */}
              <div className="pt-2">
                <div className="inline-flex flex-wrap items-center p-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10 gap-1.5">
                  {[
                    "Kirana & Grocery",
                    "Daily Essentials",
                    "Dairy & Bakery",
                    "Pharmacy & Care",
                  ].map((cat) => {
                    const isActive = activeCategoryPill === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategoryPill(cat)}
                        className={`px-4 sm:px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? "bg-white text-slate-900 shadow-md scale-102"
                            : "text-slate-300 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Card: Interactive "Get Started" Card (5 cols on desktop) */}
            <div className="lg:col-span-5" id="seller-login-card">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-900 border border-slate-100 max-w-md w-full ml-auto">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                      Get Started
                    </h2>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                      <span>Enter mobile number or store ID to continue</span>
                      <span className="cursor-help text-slate-400" title="Registered phone number, email, or Store ID">ⓘ</span>
                    </p>
                  </div>
                </div>

                {/* Auth Mode Switcher */}
                <div className="flex rounded-xl bg-slate-100 p-1 mb-4 text-xs font-bold text-slate-600">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMethod("password");
                      setAuthError(null);
                    }}
                    className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
                      authMethod === "password"
                        ? "bg-white text-[#5B21F5] shadow-xs font-black"
                        : "hover:text-slate-900"
                    }`}
                  >
                    Password Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMethod("otp");
                      setAuthError(null);
                    }}
                    className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
                      authMethod === "otp"
                        ? "bg-white text-[#5B21F5] shadow-xs font-black"
                        : "hover:text-slate-900"
                    }`}
                  >
                    Email OTP Login
                  </button>
                </div>

                {/* Form Body */}
                <form
                  onSubmit={authMethod === "password" ? handlePasswordLogin : (otpSent ? handleVerifyOtp : (e) => { e.preventDefault(); handleSendOtp(); })}
                  className="space-y-3.5"
                >
                  {/* Identifier Input */}
                  <div>
                    <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider block mb-1.5">
                      STORE ID / MOBILE NUMBER / EMAIL
                    </label>
                    <input
                      type="text"
                      value={authIdentifier}
                      onChange={(e) => setAuthIdentifier(e.target.value)}
                      placeholder="e.g. 6263266817 or store@mohallashop.in"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all placeholder:text-slate-400 placeholder:font-normal bg-white"
                    />
                  </div>

                  {/* Password Mode Fields */}
                  {authMethod === "password" && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                          PASSWORD
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all placeholder:text-slate-400 placeholder:font-normal bg-white"
                      />
                    </div>
                  )}

                  {/* Email OTP Mode Fields */}
                  {authMethod === "otp" && (
                    <div className="space-y-2">
                      {!otpSent ? (
                        <p className="text-xs text-slate-500">
                          A 6-digit verification OTP will be sent to the email associated with your store.
                        </p>
                      ) : (
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                              ENTER 6-DIGIT EMAIL OTP
                            </label>
                            <button
                              type="button"
                              onClick={handleSendOtp}
                              disabled={authLoading}
                              className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
                            >
                              Resend OTP
                            </button>
                          </div>
                          <input
                            type="text"
                            maxLength={6}
                            value={authOtp}
                            onChange={(e) => setAuthOtp(e.target.value.replace(/\D/g, ""))}
                            placeholder="e.g. 123456"
                            className="w-full h-11 px-4 rounded-xl border border-slate-200 text-center text-lg font-black tracking-widest text-slate-900 focus:outline-none focus:border-[#5B21F5] focus:ring-2 focus:ring-[#5B21F5]/15 transition-all bg-white"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Feedback Messages */}
                  {authError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                      ⚠️ {authError}
                    </div>
                  )}
                  {authSuccessMsg && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                      ✓ {authSuccessMsg}
                    </div>
                  )}

                  {/* Continue Button */}
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full h-12 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-sm transition-all shadow-md active:scale-98 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
                  >
                    {authLoading ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>{authMethod === "otp" && !otpSent ? "Send OTP via Email" : "Continue"}</span>
                    )}
                  </button>
                </form>

                {/* Terms text */}
                <p className="mt-3 text-[11px] text-center text-slate-500 leading-normal">
                  By logging in, I agree to MohallaShop's{" "}
                  <span className="text-slate-700 underline cursor-pointer">terms &amp; conditions</span>
                </p>

                {/* Bottom CTA to 9-step registration */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 text-center">
                  <button
                    type="button"
                    onClick={onStartRegistration}
                    className="text-xs font-bold text-[#5B21F5] hover:text-[#4C1D95] hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>New Seller? Register your store in 9 simple steps →</span>
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── 3. 3 EASY STEPS + DOCUMENTS CHECKLIST ─── */}
      <section id="how-it-works" className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            
            {/* Left Column: In just 3 easy steps */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  In just 3 easy steps
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                  Get your store ready &amp; live in 24hrs!
                </h2>
              </div>

              {/* 3 Step Timeline */}
              <div className="space-y-6 relative pl-6 border-l-2 border-slate-200 ml-2 mt-4">
                {/* Step 1 */}
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-[#5B21F5] ring-4 ring-purple-100" />
                  <div className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">
                    STEP 1
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    Login / Register using your phone number or email
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter your mobile number, verify secure OTP or enter password to start your merchant onboarding.
                  </p>
                </div>

                {/* Step 2 */}
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-[#5B21F5] ring-4 ring-purple-100" />
                  <div className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">
                    STEP 2
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    Enter shop details &amp; exact map location
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Fill store name, category, timings, and drop your exact door pin on our interactive map.
                  </p>
                </div>

                {/* Step 3 */}
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-[#5B21F5] ring-4 ring-purple-100" />
                  <div className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">
                    STEP 3
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    Complete KYC &amp; get verification approval
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Upload Aadhaar/PAN, bank passbook, and shop front photo. Once approved by admin, your digital store goes live!
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onStartRegistration}
                  className="px-5 py-2.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold transition-all shadow-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Start Seller Onboarding</span>
                  <IconArrowRight className="w-3.5 h-3.5" size={14} />
                </button>
              </div>
            </div>

            {/* Right Column: Handy Documents Checklist */}
            <div className="lg:col-span-6 bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200">
              <h3 className="text-sm sm:text-base font-bold text-slate-800 leading-snug">
                For an easy form filling process, you can keep these documents handy:
              </h3>

              <ul className="mt-5 space-y-3.5 text-xs sm:text-sm text-slate-700">
                <li className="flex items-center justify-between py-1.5 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#FF5200]" />
                    <span className="font-semibold">FSSAI License copy</span>
                    <span className="text-[11px] text-slate-500">(For grocery &amp; food shops)</span>
                  </div>
                  <a
                    href="https://foscos.fssai.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-[#FF5200] hover:underline"
                  >
                    Apply Here
                  </a>
                </li>

                <li className="flex items-center gap-2 py-1.5 border-b border-slate-200/80">
                  <span className="w-2 h-2 rounded-full bg-[#FF5200]" />
                  <span className="font-semibold">Your store product &amp; price list</span>
                </li>

                <li className="flex items-center gap-2 py-1.5 border-b border-slate-200/80">
                  <span className="w-2 h-2 rounded-full bg-[#FF5200]" />
                  <span className="font-semibold">Bank details (Account No., IFSC &amp; Passbook / Cheque photo)</span>
                </li>

                <li className="flex items-center justify-between py-1.5 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#FF5200]" />
                    <span className="font-semibold">GSTIN</span>
                    <span className="text-[11px] text-slate-500">(Optional for small neighborhood shops)</span>
                  </div>
                  <a
                    href="https://www.gst.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-[#FF5200] hover:underline"
                  >
                    Apply Here
                  </a>
                </li>

                <li className="flex items-center gap-2 py-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FF5200]" />
                  <span className="font-semibold">PAN card copy &amp; Aadhaar card copy</span>
                </li>
              </ul>

              <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>Verification SLA: Within 24-48 Hours</span>
                <span className="font-bold text-emerald-600 flex items-center gap-1">
                  ✓ Instant Verification
                </span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── 5. WHY SELL ON MOHALLASHOP? (6 Detailed Cards) ─── */}
      <section id="benefits" className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Platform Advantages
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-1.5">
              Why Sell on MohallaShop?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              MohallaShop local dukandaron ko digital tools provide karta hai taaki aap apni bikri aur grahakon ko transparent tareeqe se manage kar sakein.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {whySellFeatures.map((feat, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center mb-4">
                  {feat.icon}
                </div>
                <h3 className="font-bold text-base text-[#0F172A]">
                  {feat.title}
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-[#64748B] leading-relaxed">
                  {feat.points.map((pt, pidx) => (
                    <li key={pidx} className="flex items-start gap-2">
                      <span className="text-[#5B21F5] font-bold mt-0.5">✓</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 6. WHO CAN BECOME A MOHALLASHOP SELLER? & 7. BASIC REQUIREMENTS ─── */}
      <section id="eligibility" className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Eligibility & Scope
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-1.5">
              Who Can Become a MohallaShop Seller?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              MohallaShop sabhi local businesses aur neighborhood shops ke liye open hai jo sahi products aur reliable service provide karte hain.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Eligible Business Categories (7 cols) */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] shadow-2xs">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center">
                  <IconBuilding className="w-5 h-5" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#0F172A]">Eligible Business Types</h3>
                  <p className="text-xs text-[#64748B]">Neighborhood stores jo platform par sell kar sakte hain</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {eligibleCategories.map((cat, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-2.5 text-[#334155] font-medium"
                  >
                    <IconCheck className="w-4 h-4 text-[#5B21F5] shrink-0" size={16} />
                    <span>{cat}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 p-3.5 rounded-xl bg-[#FEF3C7]/60 border border-[#F59E0B]/30 text-xs text-[#92400E] leading-relaxed">
                <strong>Important Note:</strong> Final eligibility business type, documents and verification requirements ke according determine ki jayegi.
              </div>
            </div>

            {/* Basic Requirements Checklist (5 cols) */}
            <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] shadow-2xs">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center">
                  <IconUserCheck className="w-5 h-5" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#0F172A]">Basic Requirements</h3>
                  <p className="text-xs text-[#64748B]">Registration shuru karne se pehle zaroori baatein</p>
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-[#334155]">
                {basicRequirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <IconCheckCircle2 className="w-4 h-4 text-[#5B21F5] shrink-0 mt-0.5" size={16} />
                    <span className="leading-snug">{req}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 pt-4 border-t border-[#F1F5F9] text-[11px] text-[#64748B]">
                <em>Required information/documents may vary by business type.</em>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 8. DOCUMENTS REQUIRED ─── */}
      <section id="documents" className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Verification Compliance
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-1.5">
              Documents You May Need
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Registration ko smooth rakhne ke liye zaroori documents pehle se tayar rakhein.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Basic Documents Card */}
            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center">
                  <IconDocuments className="w-4 h-4" size={18} />
                </div>
                <h3 className="font-bold text-base text-[#0F172A]">Basic Documents (All Sellers)</h3>
              </div>
              <ul className="space-y-3 text-xs text-[#334155]">
                <li className="flex items-start gap-2">
                  <span className="text-[#5B21F5] font-bold">1.</span>
                  <div>
                    <strong>Identity Proof:</strong> Owner ka Aadhaar Card ya PAN Card.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#5B21F5] font-bold">2.</span>
                  <div>
                    <strong>Active Mobile Number:</strong> Jo OTP verification ke liye accessible ho.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#5B21F5] font-bold">3.</span>
                  <div>
                    <strong>Shop Information & Address:</strong> Clear physical address aur shop signboard ki photo.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#5B21F5] font-bold">4.</span>
                  <div>
                    <strong>Bank / Payout Details:</strong> Cancelled cheque, passbook photo ya UPI ID for payouts.
                  </div>
                </li>
              </ul>
            </div>

            {/* Category / Scale Dependent Documents */}
            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center">
                  <IconBuilding className="w-4 h-4" size={18} />
                </div>
                <h3 className="font-bold text-base text-[#0F172A]">Depending on Business Type</h3>
              </div>
              <ul className="space-y-3 text-xs text-[#334155]">
                <li className="flex items-start gap-2">
                  <span className="text-[#5B21F5] font-bold">1.</span>
                  <div>
                    <strong>Shop Address Proof:</strong> Electricity bill, rent agreement ya property tax receipt.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#5B21F5] font-bold">2.</span>
                  <div>
                    <strong>Business Registration Proof:</strong> Gumasta / Shop & Establishment Act registration (if available).
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#5B21F5] font-bold">3.</span>
                  <div>
                    <strong>GST Details:</strong> Jahan turnover ya tax regulations ke anusaar applicable ho.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#5B21F5] font-bold">4.</span>
                  <div>
                    <strong>Category-Specific Licenses:</strong> Jaise FSSAI registration packaged/fresh food sellers ke liye.
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 max-w-4xl mx-auto p-4 rounded-xl bg-[#F5F3FF] border border-[#5B21F5]/25 text-center">
            <p className="text-xs text-[#4C1D95] font-medium">
              Required documents may vary based on your business type and verification requirements.
            </p>
            <button
              type="button"
              onClick={onStartRegistration}
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
            >
              <span>View exact registration fields in application form</span>
              <IconArrowRight className="w-3.5 h-3.5" size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* ─── 9. REGISTRATION PROCESS (9 Steps Visual Timeline) & 10. REGISTRATION TIME ─── */}
      <section id="registration-steps" className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Step-By-Step Guide
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-1.5">
              How to Become a MohallaShop Seller?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Hamara 9-step guided registration wizard aapki dukaan ko aasani se onboard karne ke liye design kiya gaya hai.
            </p>
          </div>

          {/* 9-Steps Grid / Timeline */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {registrationSteps.map((s, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs hover:border-[#CBD5E1] transition-all relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-extrabold text-[#5B21F5] bg-[#EDE9FE] px-2.5 py-1 rounded-lg">
                      Step {s.step}
                    </span>
                    <span className="text-[11px] text-[#94A3B8] font-medium">Wizard Step {idx + 1} of 9</span>
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-[#0F172A]">
                    {s.title}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                    {s.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F1F5F9]">
                  <div className="text-[11px] font-semibold text-[#475569] mb-1.5">Information required:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {s.fields.map((f, fidx) => (
                      <span
                        key={fidx}
                        className="text-[10px] bg-[#F1F5F9] text-[#475569] px-2 py-0.5 rounded-md font-medium"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Status Indicators Breakdown */}
          <div className="mt-10 p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
            <h3 className="font-bold text-sm sm:text-base text-[#0F172A] mb-1">
              Application Status Tracking
            </h3>
            <p className="text-xs text-[#64748B] mb-4">
              Submit karne ke baad aap apne mobile OTP login se kisi bhi waqt live status dekh sakte hain:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {appStatuses.map((st, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border text-xs font-semibold ${st.color} flex flex-col justify-between`}
                >
                  <div>{st.name}</div>
                  <div className="text-[10px] font-normal opacity-85 mt-0.5">{st.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 11. Registration Time Card */}
          <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center shrink-0">
                  <IconClock className="w-5 h-5" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-[#0F172A]">
                    Registration Ke Liye Kitna Time Lagega?
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    Registration ka time aapke documents aur verification requirements par depend karega. Sahi aur clear details submit karne par hamari team jaldi review karti hai.
                  </p>
                </div>
              </div>

              <div className="shrink-0 w-full sm:w-auto text-center sm:text-right">
                <div className="text-xs font-bold text-[#5B21F5] bg-[#EDE9FE] px-3.5 py-1.5 rounded-xl inline-block">
                  Form → Verification → Approval
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 12. FEES / COMMISSION SECTION ─── */}
      <section className="py-12 sm:py-16 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center mx-auto mb-4">
              <IconPercent className="w-6 h-6" size={24} />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Fees & Seller Charges
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#475569] leading-relaxed max-w-2xl mx-auto">
              Applicable fees/commission business category aur current seller terms ke according apply ho sakti hain. Registration ke relevant stage par aur merchant terms mein applicable charges clearly show kiye jayenge.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#5B21F5] bg-white border border-[#5B21F5]/25 px-4 py-2 rounded-xl">
              <IconShieldCheck className="w-4 h-4" size={16} />
              <span>Transparent accounting · No hidden charges</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 13. WHAT HAPPENS AFTER APPROVAL? ─── */}
      <section id="how-it-works" className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Seller Roadmap
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-1.5">
              Seller Account Approve Hone Ke Baad
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Approval milte hi aapka seller portal live ho jata hai. Dekhein aapka journey aage kaise chalega:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {postApprovalJourney.map((j, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs hover:border-[#5B21F5]/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-8 h-8 rounded-lg bg-[#5B21F5] text-white font-extrabold flex items-center justify-center text-xs mb-3 shadow-2xs">
                    {j.step}
                  </div>
                  <h3 className="font-bold text-sm text-[#0F172A]">
                    {j.title}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                    {j.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 14. SELLER DASHBOARD PREVIEW ─── */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Live Interface
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-1.5">
              Seller Dashboard Preview
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Ek single clean portal jahan se aap dukan ka har aspect monitor aur control kar sakte hain.
            </p>
          </div>

          {/* Actual UI Mockup Container */}
          <div className="max-w-5xl mx-auto rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] p-4 sm:p-6 shadow-sm">
            {/* Mock Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center font-bold text-sm">
                  MS
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0F172A]">MohallaShop Seller Dashboard</div>
                  <div className="text-xs text-[#64748B]">Overview & Operations Portal</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs text-[#475569] font-medium">
                  Store Status: <strong className="text-[#5B21F5]">Open</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#EDE9FE] text-[#4C1D95] text-xs font-bold">
                  Live Mode
                </span>
              </div>
            </div>

            {/* 5 KPI Cards Mock */}
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
                <div className="text-[11px] text-[#64748B] font-medium">Today's Sales</div>
                <div className="text-lg font-extrabold text-[#0F172A] mt-1">₹3,450</div>
                <div className="text-[10px] text-[#5B21F5] font-semibold mt-0.5">↑ 12% from yesterday</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
                <div className="text-[11px] text-[#64748B] font-medium">Total Orders</div>
                <div className="text-lg font-extrabold text-[#0F172A] mt-1">19</div>
                <div className="text-[10px] text-[#64748B] mt-0.5">This week</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
                <div className="text-[11px] text-[#64748B] font-medium">Pending Orders</div>
                <div className="text-lg font-extrabold text-[#D97706] mt-1">2</div>
                <div className="text-[10px] text-[#D97706] font-semibold mt-0.5">Action needed</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
                <div className="text-[11px] text-[#64748B] font-medium">Low Stock Items</div>
                <div className="text-lg font-extrabold text-[#EF4444] mt-1">3</div>
                <div className="text-[10px] text-[#EF4444] font-semibold mt-0.5">Restock required</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] col-span-2 sm:col-span-1">
                <div className="text-[11px] text-[#64748B] font-medium">Available Payout</div>
                <div className="text-lg font-extrabold text-[#5B21F5] mt-1">₹8,920</div>
                <div className="text-[10px] text-[#5B21F5] font-semibold mt-0.5">Daily settlement</div>
              </div>
            </div>

            {/* Sales Trend & Recent Orders Row */}
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 p-4 rounded-xl bg-white border border-[#E2E8F0]">
                <div className="flex items-center justify-between text-xs font-bold text-[#0F172A] mb-3">
                  <span>Sales Trend (Last 7 Days)</span>
                  <span className="text-[#5B21F5] font-semibold flex items-center gap-1">
                    <IconTrendingUp className="w-3.5 h-3.5" size={14} /> Consistent Growth
                  </span>
                </div>
                <div className="h-28 flex items-end justify-between gap-2 pt-4 px-2">
                  {[45, 60, 50, 75, 80, 70, 95].map((height, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                      <div
                        className="w-full bg-[#5B21F5] rounded-t-md transition-all hover:opacity-85"
                        style={{ height: `${height}%` }}
                      />
                      <span className="text-[10px] text-[#94A3B8]">Day {i + 1}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 p-4 rounded-xl bg-white border border-[#E2E8F0]">
                <div className="text-xs font-bold text-[#0F172A] mb-2.5">Recent Orders</div>
                <div className="space-y-2 text-xs">
                  <div className="p-2 rounded-lg bg-[#F8FAFC] flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-[#0F172A]">#MS-2841</div>
                      <div className="text-[10px] text-[#64748B]">3 items · ₹510</div>
                    </div>
                    <span className="text-[10px] font-bold text-[#5B21F5] bg-[#EDE9FE] px-2 py-0.5 rounded">
                      Delivered
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-[#F8FAFC] flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-[#0F172A]">#MS-2842</div>
                      <div className="text-[10px] text-[#64748B]">1 item · ₹185</div>
                    </div>
                    <span className="text-[10px] font-bold text-[#D97706] bg-[#FEF3C7] px-2 py-0.5 rounded">
                      Preparing
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 15. SELLER CONTROL FEATURES (What You Can Manage) ─── */}
      <section id="features" className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Control & Flexibility
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-1.5">
              What You Can Manage
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              MohallaShop seller portal se aap apni dukan ke har function ko freely customize aur maintain kar sakte hain.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {manageFeatures.map((m, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs hover:border-[#5B21F5]/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center mb-3">
                    {m.icon}
                  </div>
                  <h3 className="font-bold text-sm text-[#0F172A]">
                    {m.title}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                    {m.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 16. FAQ SECTION (Accordion) ─── */}
      <section id="faqs" className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-10 sm:mb-14">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Frequently Asked Questions
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-1.5">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Seller banne se pehle dukandaron ke aksar pooche jane wale sawal aur unke jawab.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F1F5F9]/70 transition-colors"
                  >
                    <span className="font-bold text-xs sm:text-sm text-[#0F172A]">
                      {faq.q}
                    </span>
                    <span className={`text-[#64748B] transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180" : ""}`}>
                      <IconChevronDown className="w-4 h-4" size={16} />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 pt-1 text-xs sm:text-sm text-[#475569] leading-relaxed border-t border-[#E2E8F0]/60 bg-white">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 17. SUPPORT SECTION (Need Help?) ─── */}
      <section className="py-12 sm:py-16 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              Need Help?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1.5">
              Registration ya account related kisi bhi assistance ke liye hamari local team se sampark karein.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
              <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center mb-2.5">
                <IconPhone className="w-4 h-4" size={16} />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">Seller Helpline</h3>
              <p className="text-xs text-[#64748B] mt-1">Direct merchant call support</p>
              <a href="tel:+919826012345" className="text-xs font-bold text-[#5B21F5] mt-2 block hover:underline">
                +91 98260 12345
              </a>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
              <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center mb-2.5">
                <IconMail className="w-4 h-4" size={16} />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">Email Assistance</h3>
              <p className="text-xs text-[#64748B] mt-1">Official queries & documents</p>
              <a href="mailto:mohallamart01@gmail.com" className="text-xs font-bold text-[#5B21F5] mt-2 block hover:underline">
                mohallamart01@gmail.com
              </a>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
              <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center mb-2.5">
                <IconHelpCircle className="w-4 h-4" size={16} />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">Registration Guide</h3>
              <p className="text-xs text-[#64748B] mt-1">Step-by-step form walkthrough</p>
              <button
                type="button"
                onClick={onStartRegistration}
                className="text-xs font-bold text-[#5B21F5] mt-2 block hover:underline cursor-pointer"
              >
                Start Form Now →
              </button>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
              <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center mb-2.5">
                <IconMapPin className="w-4 h-4" size={16} />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">Local Morena Office</h3>
              <p className="text-xs text-[#64748B] mt-1">Station Road, Morena, M.P.</p>
              <span className="text-xs font-bold text-[#475569] mt-2 block">
                Mon - Sat: 9 AM - 8 PM
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 18. FINAL CTA ─── */}
      <section className="py-14 sm:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="p-8 sm:p-12 rounded-3xl bg-[#0F172A] text-white relative overflow-hidden shadow-lg">
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Apni Dukaan Ko MohallaShop Par Shuru Karein
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#94A3B8] max-w-xl mx-auto leading-relaxed">
                Seller registration complete karein aur apni store journey shuru karein. Hamari local team onboarding ke dauran har step par aapki madad karegi.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={onStartRegistration}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-sm transition-all cursor-pointer shadow-md flex items-center justify-center gap-2 active:scale-[0.99]"
                >
                  <span>Start Seller Registration</span>
                  <IconArrowRight className="w-4 h-4" size={16} />
                </button>

                <button
                  type="button"
                  onClick={onLogin}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#1E293B] hover:bg-[#334155] border border-[#334155] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Already Registered? Sign In
                </button>
              </div>

              <div className="mt-6 text-xs text-[#64748B]">
                No upfront registration fees · Verification required before activation
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 19. FOOTER ─── */}
      <footer className="bg-white py-10 sm:py-12 border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-[#F1F5F9]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center font-bold text-xs">
                <IconStore className="w-4 h-4" size={18} />
              </div>
              <div>
                <span className="font-extrabold text-sm text-[#0F172A] tracking-tight">MohallaShop</span>
                <span className="ml-2 text-xs text-[#5B21F5] font-bold">Seller Partner</span>
                <p className="text-[11px] text-[#64748B] mt-0.5">Empowering local merchants across Morena, M.P.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#64748B] font-medium">
              <button type="button" onClick={() => scrollToSection("how-it-works")} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                How It Works
              </button>
              <button type="button" onClick={() => scrollToSection("benefits")} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                Benefits
              </button>
              <button type="button" onClick={() => scrollToSection("eligibility")} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                Eligibility
              </button>
              <button type="button" onClick={() => scrollToSection("documents")} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                Documents
              </button>
              <button type="button" onClick={() => scrollToSection("faqs")} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                FAQs
              </button>
              <button type="button" onClick={onCheckStatus} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                Check Status
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8]">
            <div>
              © {new Date().getFullYear()} MohallaShop Seller Partner Network. All rights reserved.
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="hover:underline cursor-pointer">Terms of Service</span>
              <span className="hover:underline cursor-pointer">Privacy Policy</span>
              <span className="hover:underline cursor-pointer">Seller Guidelines</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SellerIntroPage;
