import React, { useState } from "react";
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
} from "./seller/SellerIcons";

interface BecomeASellerPageProps {
  onStartRegistration: () => void;
  onLogin: () => void;
  onBackToStore: () => void;
}

export const BecomeASellerPage: React.FC<BecomeASellerPageProps> = ({
  onStartRegistration,
  onLogin,
  onBackToStore,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [productPolicyModalOpen, setProductPolicyModalOpen] = useState(false);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 76;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const navLinks = [
    { label: "Benefits", id: "benefits" },
    { label: "Eligibility", id: "eligibility" },
    { label: "Documents", id: "documents" },
    { label: "Registration Steps", id: "process" },
    { label: "Management", id: "management" },
    { label: "FAQs", id: "faqs" },
  ];

  const quickBenefits = [
    {
      icon: <IconUsers className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Reach Local Customers",
      desc: "Apni dukaan ko local mohalla customers ke liye digitally discoverable banayein.",
    },
    {
      icon: <IconStore className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Digital Storefront",
      desc: "Apne products, prices aur store information ko digitally ek platform par manage karein.",
    },
    {
      icon: <IconPackage className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Easy Product & Stock Control",
      desc: "Products, daily prices aur inventory availability ko real-time mein asani se manage karein.",
    },
    {
      icon: <IconEarnings className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Order & Earnings Overview",
      desc: "Orders status, daily revenue aur seller settlements ka clear aur transparent overview dekhein.",
    },
  ];

  const detailedBenefits = [
    {
      icon: <IconStore className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Digital Store Presence",
      desc: "Apni dukaan ka dedicated online profile banayein jise local mohalla customers asani se discover kar sakein.",
    },
    {
      icon: <IconUsers className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Local Customer Reach",
      desc: "Apne mohalle aur aas-paas ke verified buyers tak apni dukaan aur catalog ki reach badhayein.",
    },
    {
      icon: <IconPackage className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Product Management",
      desc: "Products ke naam, pictures, MRP, selling price aur pack sizes asani se add aur update karein.",
    },
    {
      icon: <IconInventory className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Inventory Control",
      desc: "Stock quantity track karein aur out-of-stock items ko ek single tap par unavailable mark karein.",
    },
    {
      icon: <IconOrders className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Order Processing",
      desc: "Naye orders turant dekhein, verify karein aur unka processing status step-by-step update karein.",
    },
    {
      icon: <IconEarnings className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Sales & Earnings Overview",
      desc: "Apni daily sales, total orders aur net bank settlements ka clear aur transparent record dekhein.",
    },
    {
      icon: <IconClock className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Store Profile Management",
      desc: "Apni dukaan ke timings, weekly off-days, open/closed status aur contact information control karein.",
    },
    {
      icon: <IconOffers className="w-5 h-5 text-[#5B21F5]" size={20} />,
      title: "Offers & Promotions",
      desc: "Apne store ke loyal customers ke liye special seasonal discounts aur store promotions create karein.",
    },
  ];

  const businessCategories = [
    { title: "Kirana & General Stores", desc: "Daily essentials, grains, pulses, spices & packaged goods" },
    { title: "Grocery & Provisions", desc: "Cooking oils, flour, rice, sugar, cleaning & personal care" },
    { title: "Stationery & Books", desc: "School supplies, notebooks, pens, office items & art materials" },
    { title: "Household & Cleaning Products", desc: "Detergents, floor cleaners, kitchen utility & organizers" },
    { title: "Beauty & Personal Care", desc: "Soaps, shampoos, skincare, oral hygiene & grooming items" },
    { title: "Clothing & Local Fashion", desc: "Daily wear, kids clothing, hosiery & seasonal accessories" },
    { title: "Electronics & Mobile Accessories", desc: "Cables, chargers, earphones, torch & small home electronics" },
    { title: "Bakery & Packaged Food", desc: "Biscuits, toasts, packaged snacks, namkeen & sweets" },
    { title: "Other Local Retail Businesses", desc: "Hardware, gifting, plastic items & other eligible retail categories" },
  ];

  const eligibilityCriteria = [
    { title: "Active Mobile Number", desc: "Valid Indian mobile number with SMS capability for OTP verification." },
    { title: "Business Owner Information", desc: "Identity proof and details of the sole proprietor or authorized owner." },
    { title: "Shop & Trade Details", desc: "Accurate registered trade name and customer-facing Shop Display Name." },
    { title: "Physical Shop Address", desc: "Complete verifiable shop address situated within the serviceable area." },
    { title: "Accurate Shop Location", desc: "Accurate shop map coordinates for neighborhood customer discovery." },
    { title: "Eligible Category Details", desc: "Products must belong to supported and permitted retail categories." },
    { title: "Verification Documents", desc: "Legible copies of required identity, address, and business certificates." },
    { title: "Valid Bank Account", desc: "Active bank account details for direct electronic payout settlements." },
    { title: "Accurate Product Information", desc: "Agreement to list genuine products with accurate prices and descriptions." },
  ];

  const documentCategories = [
    {
      title: "1. Basic Identification",
      items: [
        { label: "Mobile Number", note: "Verified via instant OTP during registration" },
        { label: "Owner Full Name & Contact", note: "Government ID name matching" },
        { label: "Shop Display Name & Address", note: "Customer-facing store name and physical address" },
      ],
    },
    {
      title: "2. Identity & Address Proof",
      items: [
        { label: "Aadhaar Card (Front & Back)", note: "Proprietor / owner identification (Required)" },
        { label: "PAN Card", note: "Proprietor or business PAN for tax & banking compliance (Required)" },
        { label: "Shop Front Photo", note: "Clear daylight photo showing signboard with shop name (Required)" },
      ],
    },
    {
      title: "3. Business-Specific Documents",
      items: [
        { label: "GSTIN Certificate", note: "Required where turnover exceeds threshold or for registered entities (Optional/Category-Specific)" },
        { label: "FSSAI License / Registration", note: "Mandatory for food, grocery and edible goods sellers (Required for food categories)" },
        { label: "Trade License / Gumasta", note: "Local municipal trade certificate where applicable (Optional)" },
      ],
    },
    {
      title: "4. Payout & Banking Verification",
      items: [
        { label: "Cancelled Cheque or Bank Passbook", note: "Clearly showing Account Number, IFSC Code & Account Holder Name (Required)" },
        { label: "Bank Account Details", note: "Must match proprietor or registered business legal entity name" },
      ],
    },
  ];

  const registrationSteps = [
    {
      step: "01",
      title: "Seller Account",
      desc: "Enter your 10-digit mobile number and verify via secure one-time password (OTP).",
    },
    {
      step: "02",
      title: "Business & Shop Details",
      desc: "Provide registered business name, customer-facing Shop Display Name, and primary category.",
    },
    {
      step: "03",
      title: "Owner Details",
      desc: "Enter proprietor full name, alternate contact, and primary email address.",
    },
    {
      step: "04",
      title: "Shop Address & Location",
      desc: "Provide shop street address, landmark, pincode, and confirm exact pin on map.",
    },
    {
      step: "05",
      title: "Category Information",
      desc: "Select primary business category and specify operating specifics.",
    },
    {
      step: "06",
      title: "Document Upload",
      desc: "Upload clear photos or PDFs of Aadhaar, PAN, Shop Front, and applicable food/tax licenses.",
    },
    {
      step: "07",
      title: "Bank & Payout Details",
      desc: "Enter bank account number, IFSC code, and upload a bank passbook or cancelled cheque.",
    },
    {
      step: "08",
      title: "Store Setup",
      desc: "Set your daily opening and closing hours, store description, and upload store signboard/logo.",
    },
    {
      step: "09",
      title: "Review & Submit",
      desc: "Verify all entered information, review seller terms, and submit application for verification.",
    },
  ];

  const verificationStatuses = [
    { name: "Draft", desc: "Application form in progress. Aap kisi bhi step par save karke continue kar sakte hain.", color: "bg-slate-100 text-slate-700 border-slate-300" },
    { name: "Submitted", desc: "Form successfully submit ho chuka hai aur verification queue mein receive ho gaya hai.", color: "bg-blue-50 text-blue-700 border-blue-200" },
    { name: "Under Review", desc: "MohallaShop compliance team aapke submitted details aur documents verify kar rahi hai.", color: "bg-amber-50 text-amber-700 border-amber-200" },
    { name: "Documents Required", desc: "Kisi document mein blurriness ya clarity issue hone par clear re-upload requested.", color: "bg-purple-50 text-purple-700 border-purple-200" },
    { name: "Changes Requested", desc: "Entered details (jaise IFSC ya shop name) mein correction required hone par alert.", color: "bg-orange-50 text-orange-700 border-orange-200" },
    { name: "Approved", desc: "Verification successful! Store activate ho chuka hai aur Seller Portal access live hai.", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    { name: "Rejected", desc: "Application eligibility criteria ya genuine compliance standard match na karne par notification.", color: "bg-red-50 text-red-700 border-red-200" },
    { name: "Suspended", desc: "Store operations compliance review ya merchant request par temporarily on hold.", color: "bg-gray-100 text-gray-700 border-gray-300" },
  ];

  const portalFeatures = [
    { icon: <IconPackage className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "Products Catalog", desc: "Add new items, set MRP, selling prices, unit descriptions and product photos." },
    { icon: <IconInventory className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "Inventory Management", desc: "Real-time stock control, quick in-stock / out-of-stock toggles and low stock alerts." },
    { icon: <IconOrders className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "Order Processing", desc: "View incoming orders, accept orders, prepare packages and track order lifecycle." },
    { icon: <IconUsers className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "Customer Insights", desc: "See repeat neighborhood customers, order frequencies and customer feedback." },
    { icon: <IconOffers className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "Store Offers", desc: "Create store coupons, percentage discounts and festive bundle offers." },
    { icon: <IconEarnings className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "Earnings & Payouts", desc: "Track daily sales, settled payments, pending balances and bank payout history." },
    { icon: <IconStore className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "My Store Settings", desc: "Update shop display name, store timings, weekly off-days and contact details." },
    { icon: <IconAnalytics className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "Sales Analytics", desc: "Visualize daily and monthly revenue trends, top-selling items and growth metrics." },
    { icon: <IconDocuments className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "Compliance Documents", desc: "View verification status of uploaded KYC, GST and FSSAI licenses in one place." },
    { icon: <IconBell className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "Store Notifications", desc: "Receive immediate operational alerts for new orders, low stock, and system updates." },
    { icon: <IconSettings className="w-5 h-5 text-[#5B21F5]" size={20} />, name: "Account Settings", desc: "Manage registered mobile number, password, notifications and team preferences." },
  ];

  const sellerResponsibilities = [
    { title: "Accurate Business Information", desc: "Dukaan ka genuine naam, sahi pata aur correct contact details provide karna." },
    { title: "Genuine Documentation", desc: "Apne valid, legal aur active identity aur business certificates submit karna." },
    { title: "Accurate Product & Pricing", desc: "Products ke genuine details, accurate expiry dates aur fair MRP/Selling prices maintain karna." },
    { title: "Stock Accuracy", desc: "Available inventory ko regularly update rakhna taaki customer orders cancel na hon." },
    { title: "Timely Order Handling", desc: "Orders ko promptly review karna aur agreed store standards ke mutabik pack karna." },
    { title: "Regulatory Compliance", desc: "Consumer protection rules, packaged commodity standards aur legal guidelines ka paalan karna." },
  ];

  const faqs = [
    {
      q: "MohallaShop par seller kaun ban sakta hai?",
      a: "Koi bhi local shopkeeper, general store owner, retailer ya small business owner jinki physical dukaan serviceable area mein sthit hai aur jinke paas valid business details hain, MohallaShop par seller ban sakte hain.",
    },
    {
      q: "Seller registration ke liye kya documents chahiye?",
      a: "Aadhaar Card, PAN Card, Shop Front photo (jispar signboard clearly dikhai de), aur Bank Passbook / Cancelled Cheque standard required documents hain. Food ya grocery sellers ke liye FSSAI license/registration aur registered businesses ke liye GST certificate applicable hota hai.",
    },
    {
      q: "Kya mobile OTP verification mandatory hai?",
      a: "Haan. Registration ke pehle step par aapke 10-digit mobile number par instant SMS OTP bheja jata hai. OTP verify karne ke baad hi aapka seller profile create hota hai.",
    },
    {
      q: "Kya shop/business information deni hogi?",
      a: "Haan. Aapko registered business name, customer-facing Shop Display Name, business category, shop address, aur accurate shop timings provide karni hoti hain.",
    },
    {
      q: "Kya exact shop location deni hogi?",
      a: "Haan. Pincode aur street address ke alawa interactive map par exact shop location pin karni hoti hai taaki aapke mohalle ke local customers aapki dukaan ko easily discover kar sakein.",
    },
    {
      q: "Kya registration ke beech mein save karke baad mein continue kar sakte hain?",
      a: "Haan. MohallaShop 9-step registration flow auto-save support karta hai. Aap jis step par bhi form chhodenge, baad mein usi registered mobile number se login karke continue kar sakte hain.",
    },
    {
      q: "Seller verification kitne stages mein hoti hai?",
      a: "Registration submit hone ke baad verification standard 3 stages mein hoti hai: 1. Application Received, 2. Document & Identity Verification by compliance team, 3. Merchant Portal & Catalog Activation.",
    },
    {
      q: "Documents reject ya unclear hone par kya hoga?",
      a: "Agar koi document blurred ya invalid hota hai, to status 'Documents Required' ya 'Changes Requested' show hota hai. Aap Seller Portal mein login karke sirf wahi document dubara clear photo ke saath upload kar sakte hain.",
    },
    {
      q: "Approval ke baad kya karna hoga?",
      a: "Approval ke baad aapka Seller Portal live ho jata hai. Aap login karke apne products add kar sakte hain, prices aur stock set kar sakte hain, aur orders receive karna shuru kar sakte hain.",
    },
    {
      q: "Products kaise add karenge?",
      a: "Seller Portal ke 'Products Catalog' section mein jakar aap master catalog se popular items choose kar sakte hain ya custom product name, price, photo aur description fill karke naya product add kar sakte hain.",
    },
    {
      q: "Inventory kaise manage karenge?",
      a: "Seller Portal ke 'Inventory' section mein har product ka current stock count dikhta hai. Aap quantity update kar sakte hain ya kisi item ko single-click mein Out of Stock mark kar sakte hain.",
    },
    {
      q: "Orders kahan manage honge?",
      a: "Aapke portal ke 'Orders' tab mein real-time incoming orders aate hain. Yahan se aap order details check karke use Accept kar sakte hain aur package ready kar sakte hain.",
    },
    {
      q: "Earnings aur payouts kahan dekhenge?",
      a: "Seller Portal ke 'Earnings' section mein aapka total gross order value, completed orders, pending payouts aur settled bank transfers ka transparent ledger transparently display hota hai.",
    },
    {
      q: "Applicable fees aur commission kahan dekhenge?",
      a: "Applicable charges aapke business category aur registered seller policies ke according apply hote hain. Registration process ke dauran aur Seller Agreement terms mein fee details clearly disclose kiye jate hain.",
    },
    {
      q: "Kya seller details baad mein update ki ja sakti hain?",
      a: "Haan. Seller Portal ke 'Settings' aur 'Store Profile' section se aap shop display name, contact phone, operating hours aur logo kabhi bhi update kar sakte hain. Bank details ya legal docs change karne par compliance verification apply hota hai.",
    },
    {
      q: "Seller support se kaise contact karein?",
      a: "Aap Seller Portal ke 'Help & Support' tab se direct ticket raise kar sakte hain, email support (Mohallashop2026@gmail.com) par sampark kar sakte hain, ya local partner helpline par call kar sakte hain.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans antialiased selection:bg-[#EDE9FE] selection:text-[#5B21F5]">
      {/* ─── 1. HEADER (Customer App Style) ─── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
          {/* Left: Back button + Brand */}
          <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#E2E8F0] hover:bg-[#F1F5F9] text-xs font-semibold text-[#475569] transition-colors cursor-pointer shrink-0"
              title="Return to MohallaShop Store"
            >
              <IconArrowLeft className="w-3.5 h-3.5" size={14} />
              <span className="hidden sm:inline">Store Home</span>
            </button>

            <div className="h-5 w-px bg-[#E2E8F0] hidden sm:block" />

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center shrink-0 shadow-2xs border border-[#5B21F5]/20 font-bold">
                <IconStore className="w-4 h-4 sm:w-5 sm:h-5" size={18} />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base sm:text-lg text-[#0F172A] tracking-tight leading-none">
                    MohallaShop
                  </span>
                  <span className="text-[11px] font-bold text-[#5B21F5] bg-[#EDE9FE] px-2 py-0.5 rounded-md border border-[#5B21F5]/20">
                    Seller Partner
                  </span>
                </div>
                <span className="text-[10px] text-[#64748B] hidden sm:block font-medium">
                  Local Merchant Onboarding Hub
                </span>
              </div>
            </div>
          </div>

          {/* Center Links (Desktop only) */}
          <nav className="hidden xl:flex items-center gap-6 text-xs font-semibold text-[#475569]">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className="hover:text-[#5B21F5] transition-colors cursor-pointer py-1"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Right CTAs */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onLogin}
              className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] hover:bg-[#F8FAFC] text-xs font-semibold text-[#334155] transition-colors cursor-pointer shadow-2xs"
            >
              Already a Seller? Sign In
            </button>

            <button
              type="button"
              onClick={onStartRegistration}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4C1D95] text-white text-xs font-semibold transition-all cursor-pointer shadow-md shadow-[#5B21F5]/25 flex items-center gap-1.5 active:scale-95"
            >
              <span>Start Registration</span>
              <IconArrowRight className="w-3.5 h-3.5" size={14} />
            </button>
          </div>

          {/* Mobile Right Controls: Sign In + Hamburger */}
          <div className="flex sm:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLogin}
              className="px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#334155] bg-white cursor-pointer"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg border border-[#E2E8F0] hover:bg-[#F1F5F9] text-[#0F172A] cursor-pointer"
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
          <div className="sm:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-3 shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
              Page Sections
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-medium text-[#334155]">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="w-full text-left py-2 px-3 rounded-lg hover:bg-[#F1F5F9] transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogin();
                }}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-[#F1F5F9] text-[#5B21F5] font-semibold"
              >
                Already a Seller? Sign In →
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onStartRegistration();
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] text-white text-xs font-semibold text-center flex items-center justify-center gap-1.5"
              >
                <span>Start Seller Registration</span>
                <IconArrowRight className="w-3.5 h-3.5" size={14} />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ─── 2. HERO SECTION ─── */}
      <section className="relative overflow-hidden bg-white border-b border-[#E2E8F0] py-10 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F5F3FF] border border-[#5B21F5]/25 text-[#5B21F5] text-xs font-semibold mb-2 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-[#5B21F5] animate-pulse" />
                <span>Become a MohallaShop Seller</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0F172A] tracking-tight leading-[1.15]">
                Apni Dukaan Ko MohallaShop Par Online Layen
              </h1>

              <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl font-normal">
                Apne local customers tak apni dukaan aur products ko digitally pahunchayein aur apni store activities ek jagah manage karein.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={onStartRegistration}
                  className="w-full sm:w-auto min-w-[220px] px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4C1D95] text-white font-semibold text-sm transition-all cursor-pointer shadow-md shadow-[#5B21F5]/25 hover:shadow-lg flex items-center justify-center gap-2 active:scale-[0.99]"
                >
                  <span>Start Seller Registration</span>
                  <IconArrowRight className="w-4 h-4" size={16} />
                </button>

                <button
                  type="button"
                  onClick={onLogin}
                  className="w-full sm:w-auto min-w-[190px] px-6 py-3.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#334155] font-semibold text-sm transition-colors cursor-pointer text-center"
                >
                  Already Registered? Sign In
                </button>
              </div>

              {/* Trust Indicators (Real Facts, No Fake Numbers) */}
              <div className="pt-4 border-t border-[#F1F5F9] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#64748B]">
                <div className="flex items-center gap-2">
                  <IconCheckCircle2 className="w-4 h-4 text-[#5B21F5] shrink-0" size={16} />
                  <span>Free Initial Registration</span>
                </div>
                <div className="flex items-center gap-2">
                  <IconCheckCircle2 className="w-4 h-4 text-[#5B21F5] shrink-0" size={16} />
                  <span>Dedicated Seller Hub</span>
                </div>
                <div className="flex items-center gap-2">
                  <IconCheckCircle2 className="w-4 h-4 text-[#5B21F5] shrink-0" size={16} />
                  <span>Direct Bank Settlements</span>
                </div>
              </div>
            </div>

            {/* Right Card Column: Operational Store Preview */}
            <div className="lg:col-span-5">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] shadow-sm">
                <div className="flex items-center justify-between pb-3.5 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center font-bold text-xs">
                      MS
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#0F172A]">Sharma General Store</div>
                      <div className="text-[10px] text-[#64748B]">Station Road, Morena · Active</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Store Open
                  </span>
                </div>

                {/* Dashboard Mock KPI Grid */}
                <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-white border border-[#E2E8F0]">
                    <div className="text-[10px] text-[#64748B] font-medium">Today's Sales</div>
                    <div className="text-base font-extrabold text-[#0F172A] mt-0.5">₹4,280</div>
                    <div className="text-[10px] text-[#5B21F5] font-semibold mt-0.5">8 orders received</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#E2E8F0]">
                    <div className="text-[10px] text-[#64748B] font-medium">Catalog Items</div>
                    <div className="text-base font-extrabold text-[#0F172A] mt-0.5">142</div>
                    <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">In Stock & Live</div>
                  </div>
                </div>

                {/* Active Order Item Preview */}
                <div className="mt-3 p-3 rounded-xl bg-white border border-[#E2E8F0]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#0F172A]">Order #MM-8942</span>
                    <span className="text-[10px] font-semibold text-[#D97706] bg-[#FEF3C7] px-2 py-0.5 rounded">
                      Preparing
                    </span>
                  </div>
                  <div className="text-[11px] text-[#475569] mt-1 truncate">
                    Atta (10kg), Mustard Oil (1L), Basmati Rice (5kg)
                  </div>
                  <div className="mt-2 pt-2 border-t border-[#F1F5F9] flex items-center justify-between text-[11px]">
                    <span className="text-[#64748B]">Total: ₹980</span>
                    <span className="font-semibold text-[#5B21F5]">Ready for Handover</span>
                  </div>
                </div>

                <div className="mt-3 text-center">
                  <span className="text-[10px] text-[#64748B]">
                    Merchant Dashboard preview • Real-time order & catalog control
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 3. QUICK BENEFITS ─── */}
      <section id="benefits" className="py-10 sm:py-12 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickBenefits.map((item, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs hover:border-[#5B21F5]/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center mb-3.5">
                    {item.icon}
                  </div>
                  <h2 className="font-bold text-sm text-[#0F172A]">{item.title}</h2>
                  <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 4. WHY BECOME A MOHALLASHOP SELLER? ─── */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Comprehensive Platform Features
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 tracking-tight">
              MohallaShop Par Seller Banne Ke Fayde
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              MohallaShop local merchants ko unke business operations digitalize karne ke liye complete self-serve tools provide karta hai.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {detailedBenefits.map((b, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center mb-4">
                  {b.icon}
                </div>
                <h3 className="font-bold text-sm text-[#0F172A]">{b.title}</h3>
                <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 5. WHO CAN BECOME A SELLER? ─── */}
      <section className="py-12 sm:py-16 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Eligible Business Types
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 tracking-tight">
              Kaun MohallaShop Par Seller Ban Sakta Hai?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Aapka business agar local retail ya consumer essentials se related hai, to aap apply kar sakte hain:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {businessCategories.map((c, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white border border-[#E2E8F0] shadow-2xs">
                <div className="font-bold text-xs sm:text-sm text-[#0F172A] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5B21F5]" />
                  <span>{c.title}</span>
                </div>
                <p className="text-xs text-[#64748B] mt-1 pl-3.5">{c.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 rounded-xl bg-[#F5F3FF] border border-[#5B21F5]/20 text-xs text-[#4C1D95]">
            <span className="font-bold">Important Note: </span>
            Final eligibility aapke business type, required information aur verification requirements par depend karti hai.
          </div>
        </div>
      </section>

      {/* ─── 6. BASIC ELIGIBILITY ─── */}
      <section id="eligibility" className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Minimum Requirements
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 tracking-tight">
              Basic Eligibility Criteria
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Registration shuru karne se pehle kripya yeh basic checklist confirm karein:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {eligibilityCriteria.map((item, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-[#0F172A]">
                  <IconCheck className="w-4 h-4 text-[#5B21F5] shrink-0" size={16} />
                  <span>{item.title}</span>
                </div>
                <p className="text-xs text-[#64748B] mt-1.5 pl-6">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 text-xs text-[#64748B]">
            * Requirements business type aur verification ke according vary kar sakti hain.
          </div>
        </div>
      </section>

      {/* ─── 7. REQUIRED DOCUMENTS ─── */}
      <section id="documents" className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Verification Checklist
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 tracking-tight">
              Registration Ke Liye Kaunse Documents Chahiye?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Required documents aapke business type aur verification process ke according change ho sakte hain. Har seller ke liye sabhi documents mandatory nahi hain.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {documentCategories.map((docCat, idx) => (
              <div key={idx} className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
                <h3 className="font-bold text-sm text-[#0F172A] pb-3 border-b border-[#F1F5F9]">
                  {docCat.title}
                </h3>
                <div className="mt-3.5 space-y-3">
                  {docCat.items.map((item, itemIdx) => (
                    <div key={itemIdx} className="text-xs">
                      <div className="font-semibold text-[#0F172A] flex items-center gap-2">
                        <IconCheckCircle2 className="w-3.5 h-3.5 text-[#5B21F5] shrink-0" size={14} />
                        <span>{item.label}</span>
                      </div>
                      <p className="text-[11px] text-[#64748B] mt-0.5 pl-5.5">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Document Upload Guidelines */}
          <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#0F172A] mb-2">
              Document Upload Guidelines
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-[#475569]">
              <div className="flex items-center gap-2">
                <span className="text-[#5B21F5] font-bold">1.</span>
                <span>Clear & readable photo / PDF</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#5B21F5] font-bold">2.</span>
                <span>Valid & unexpired certificate</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#5B21F5] font-bold">3.</span>
                <span>Matches registered owner details</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#5B21F5] font-bold">4.</span>
                <span>Supported: JPG, PNG, PDF (Max 5MB)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 8. COMPLETE REGISTRATION PROCESS ─── */}
      <section id="process" className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Step-by-Step Flow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 tracking-tight">
              MohallaShop Seller Registration Kaise Karein?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Hamara guided 9-step registration process simple aur structured hai. Aap progress ko beech mein save karke baad mein bhi continue kar sakte hain.
            </p>
          </div>

          {/* Desktop Timeline (Grid on sm+, Vertical with left line on mobile) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {registrationSteps.map((st) => (
              <div
                key={st.step}
                className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-8 h-8 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] text-white font-extrabold text-xs flex items-center justify-center shadow-xs">
                      {st.step}
                    </span>
                    <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                      Step {st.step}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#0F172A]">{st.title}</h3>
                  <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">{st.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Save & Resume Callout */}
          <div className="mt-6 p-4 rounded-xl bg-[#F5F3FF] border border-[#5B21F5]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="text-[#4C1D95]">
              <span className="font-bold">Auto-Save Support: </span>
              Registration ko beech mein save karke baad mein continue kiya ja sakta hai.
            </div>
            <button
              type="button"
              onClick={onStartRegistration}
              className="text-[#5B21F5] font-bold hover:underline self-start sm:self-auto cursor-pointer"
            >
              Start Your Application →
            </button>
          </div>
        </div>
      </section>

      {/* ─── 9. VERIFICATION PROCESS ─── */}
      <section className="py-12 sm:py-16 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Verification Lifecycle
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 tracking-tight">
              Registration Submit Karne Ke Baad Kya Hoga?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Application submit hone par compliance team details verify karti hai:
            </p>
          </div>

          {/* Lifecycle Flow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {verificationStatuses.map((v, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white border border-[#E2E8F0] shadow-2xs">
                <span className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold border mb-2 ${v.color}`}>
                  {v.name}
                </span>
                <p className="text-xs text-[#64748B] leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 10. WHAT SELLERS CAN MANAGE ─── */}
      <section id="management" className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10 text-left">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Control Center
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 tracking-tight">
              Seller Portal Mein Aap Kya Manage Kar Sakte Hain?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Approval milne ke baad aapko ek dedicated Merchant Control Center milta hai jisme ye sabhi tools available rehte hain:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {portalFeatures.map((f, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="flex items-center gap-2.5 mb-1.5">
                  <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center shrink-0">
                    {f.icon}
                  </div>
                  <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">{f.name}</h3>
                </div>
                <p className="text-xs text-[#64748B] pl-10.5 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 11. FEES, COMMISSIONS & PAYOUTS ─── */}
      <section className="py-12 sm:py-16 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Fees Box */}
            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
              <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
                Transparent Structure
              </span>
              <h3 className="text-xl font-bold text-[#0F172A] mt-1">
                Fees & Commercial Terms
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] mt-3 leading-relaxed">
                Applicable fees/commission business category aur current seller terms ke according apply hoti hai. Applicable charges registration aur seller agreement mein clearly disclose kiye jate hain.
              </p>
              <div className="mt-4 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#334155] space-y-1.5">
                <div className="font-semibold text-[#0F172A]">✓ No Hidden Charges</div>
                <div>All deductions & settlements are fully itemized in your portal ledger.</div>
              </div>
            </div>

            {/* Payout Information */}
            <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs">
              <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
                Banking Settlements
              </span>
              <h3 className="text-xl font-bold text-[#0F172A] mt-1">
                Payout Information
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] mt-3 leading-relaxed">
                Delivered orders ka net revenue calculate hoke aapke verified bank account mein standard business cycle ke according electronically transfer kiya jata hai.
              </p>
              <div className="mt-4 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#334155] space-y-1.5">
                <div className="font-semibold text-[#0F172A]">✓ Direct Bank Transfers</div>
                <div>Funds settled directly to your registered bank IFSC & account.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 12. SELLER RESPONSIBILITIES & GUIDELINES ─── */}
      <section className="py-12 sm:py-16 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 text-left">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Standards & Code of Conduct
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 tracking-tight">
              Seller Ki Responsibilities
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              Ek trustworthy customer experience ke liye sabhi registered merchants in guidelines ka paalan karte hain:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sellerResponsibilities.map((r, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="font-bold text-xs sm:text-sm text-[#0F172A] flex items-center gap-2">
                  <IconShieldCheck className="w-4 h-4 text-[#5B21F5] shrink-0" size={16} />
                  <span>{r.title}</span>
                </div>
                <p className="text-xs text-[#64748B] mt-1.5 pl-6 leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>

          {/* Legal Agreement Trigger Buttons */}
          <div className="mt-8 pt-6 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="text-[#64748B]">
              Please review all official policies before finalizing registration.
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setTermsModalOpen(true)}
                className="text-[#5B21F5] font-bold hover:underline cursor-pointer"
              >
                Read Full Seller Terms →
              </button>
              <button
                type="button"
                onClick={() => setProductPolicyModalOpen(true)}
                className="text-[#5B21F5] font-bold hover:underline cursor-pointer"
              >
                Product Guidelines →
              </button>
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(true)}
                className="text-[#5B21F5] font-bold hover:underline cursor-pointer"
              >
                Privacy & Data →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 13. FREQUENTLY ASKED QUESTIONS (16 Real FAQs) ─── */}
      <section id="faqs" className="py-12 sm:py-16 lg:py-20 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
              Got Questions?
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 tracking-tight">
              Frequently Asked Questions (FAQs)
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-2">
              MohallaShop seller onboarding, verification aur store management se jude sabhi aam sawaalon ke jawab:
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <IconChevronDown
                      className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#5B21F5]" : ""
                      }`}
                      size={16}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-xs text-[#475569] leading-relaxed border-t border-[#F1F5F9] pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 14. SUPPORT & HELP DESK ─── */}
      <section className="py-10 sm:py-14 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <span className="text-xs font-bold text-[#5B21F5] uppercase tracking-wider">
                Registration Assistance
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] mt-0.5">
                Need Help With Seller Registration?
              </h3>
              <p className="text-xs text-[#64748B] mt-1 max-w-md">
                Agar registration form bharne ya document upload mein koi problem ho, to hamari local onboarding team se sampark karein.
              </p>
            </div>

            <div className="space-y-2 text-xs font-semibold text-[#0F172A] shrink-0">
              <div className="flex items-center gap-2">
                <IconMail className="w-4 h-4 text-[#5B21F5]" size={16} />
                <span>Mohallashop2026@gmail.com</span>
              </div>
              <div className="flex items-center gap-2">
                <IconMapPin className="w-4 h-4 text-[#5B21F5]" size={16} />
                <span>Station Road / Singhal Basti, Morena</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 15. FINAL CTA ─── */}
      <section className="py-14 sm:py-20 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="p-8 sm:p-12 rounded-3xl bg-[#0F172A] text-white relative overflow-hidden shadow-xl">
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Ready to Bring Your Store Online?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#94A3B8] max-w-xl mx-auto leading-relaxed">
                Seller registration complete karein aur apni MohallaShop store journey shuru karein. Hamari local team har step par aapki madad karegi.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={onStartRegistration}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] hover:from-[#6D28D9] hover:to-[#4C1D95] text-white font-bold text-sm transition-all cursor-pointer shadow-lg shadow-[#5B21F5]/30 flex items-center justify-center gap-2 active:scale-[0.99]"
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
                No upfront registration fees · Verification required before catalog activation
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 16. FOOTER ─── */}
      <footer className="bg-white py-10 sm:py-12 border-t border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-[#F1F5F9]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center font-bold text-xs">
                <IconStore className="w-4 h-4" size={18} />
              </div>
              <div>
                <span className="font-extrabold text-sm text-[#0F172A] tracking-tight">MohallaShop</span>
                <span className="ml-2 text-xs text-[#5B21F5] font-bold">Seller Partner Network</span>
                <p className="text-[11px] text-[#64748B] mt-0.5">Empowering local merchants across Morena, M.P.</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#64748B] font-medium">
              <button type="button" onClick={() => scrollToSection("benefits")} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                Benefits
              </button>
              <button type="button" onClick={() => scrollToSection("eligibility")} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                Eligibility
              </button>
              <button type="button" onClick={() => scrollToSection("documents")} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                Documents
              </button>
              <button type="button" onClick={() => scrollToSection("process")} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                Process
              </button>
              <button type="button" onClick={() => scrollToSection("faqs")} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                FAQs
              </button>
              <button type="button" onClick={onLogin} className="hover:text-[#0F172A] transition-colors cursor-pointer">
                Sign In
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8]">
            <div>
              © {new Date().getFullYear()} MohallaShop Seller Partner Network. All rights reserved.
            </div>
            <div className="flex items-center gap-4 text-xs">
              <button type="button" onClick={() => setTermsModalOpen(true)} className="hover:underline cursor-pointer">
                Seller Terms
              </button>
              <button type="button" onClick={() => setPrivacyModalOpen(true)} className="hover:underline cursor-pointer">
                Privacy Policy
              </button>
              <button type="button" onClick={() => setProductPolicyModalOpen(true)} className="hover:underline cursor-pointer">
                Product Guidelines
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* ─── MODAL 1: SELLER TERMS & CONDITIONS ─── */}
      {termsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-[#CBD5E1] overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-5 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0F172A]">MohallaShop Seller Partner Terms</h3>
              <button
                type="button"
                onClick={() => setTermsModalOpen(false)}
                className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <IconClose className="w-5 h-5" size={20} />
              </button>
            </div>
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs text-[#475569] leading-relaxed">
              <p className="font-semibold text-[#0F172A]">
                Summary of Merchant Policies & Terms (Subject to final business & legal verification):
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong className="text-[#0F172A]">Accuracy of Details:</strong> Merchant warrants that all business information, address, and proprietor identity details submitted are true, authentic, and accurate.</li>
                <li><strong className="text-[#0F172A]">Product Quality & Genuine Stock:</strong> Merchant is solely responsible for genuine goods, unexpired stock, proper packaging, and accurate representation of MRP and selling price.</li>
                <li><strong className="text-[#0F172A]">Commercial Terms:</strong> Applicable commission, platform fees, and payment settlement terms are determined based on product categories and confirmed upon verification.</li>
                <li><strong className="text-[#0F172A]">Compliance with Local Laws:</strong> Merchant must hold active licenses required for their trade (e.g. FSSAI for food products, GSTIN where applicable).</li>
                <li><strong className="text-[#0F172A]">Prohibited Conduct:</strong> Listing prohibited, counterfeit, hazardous, or restricted items is strictly disallowed and may result in immediate suspension.</li>
                <li><strong className="text-[#0F172A]">Account Security:</strong> Merchant is responsible for maintaining confidentiality of OTPs and login credentials.</li>
              </ul>
            </div>
            <div className="p-4 border-t border-[#E2E8F0] flex justify-end">
              <button
                type="button"
                onClick={() => setTermsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: PRIVACY & DATA POLICY ─── */}
      {privacyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-[#CBD5E1] overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-5 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0F172A]">Merchant Privacy & Document Data Policy</h3>
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <IconClose className="w-5 h-5" size={20} />
              </button>
            </div>
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs text-[#475569] leading-relaxed">
              <p>
                MohallaShop values merchant privacy. All documents and personal identification submitted during registration are collected solely for:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Verifying seller identity and legal authorization to operate the shop.</li>
                <li>Direct payout routing to verified bank accounts.</li>
                <li>Fulfilling legal, statutory, and consumer protection requirements.</li>
                <li>Platform security, fraud prevention, and operational communication.</li>
              </ul>
              <p>
                Document scans (Aadhaar, PAN, Bank Cheques) are encrypted and accessible only by authorized compliance review officers.
              </p>
            </div>
            <div className="p-4 border-t border-[#E2E8F0] flex justify-end">
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 3: PRODUCT & CONTENT GUIDELINES ─── */}
      {productPolicyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-[#CBD5E1] overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-5 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0F172A]">Seller Product & Content Guidelines</h3>
              <button
                type="button"
                onClick={() => setProductPolicyModalOpen(false)}
                className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <IconClose className="w-5 h-5" size={20} />
              </button>
            </div>
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs text-[#475569] leading-relaxed">
              <p className="font-semibold text-[#0F172A]">Permitted Items:</p>
              <p>
                Packaged daily essentials, groceries, personal hygiene products, stationery, eligible fashion, household supplies, and packaged bakery items with clear manufacturing and expiry information.
              </p>
              <p className="font-semibold text-[#0F172A] pt-2">Restricted & Prohibited Items:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Expired, unsealed, or compromised consumable products.</li>
                <li>Counterfeit, duplicate, or unbranded knockoff goods claiming branded origin.</li>
                <li>Tobacco, alcohol, e-cigarettes, prescription medicines without appropriate regulatory authorization, and hazardous or inflammable chemicals.</li>
                <li>Any item prohibited by local, state, or central Indian laws.</li>
              </ul>
            </div>
            <div className="p-4 border-t border-[#E2E8F0] flex justify-end">
              <button
                type="button"
                onClick={() => setProductPolicyModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BecomeASellerPage;
