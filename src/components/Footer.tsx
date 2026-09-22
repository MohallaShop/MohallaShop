import React, { useState } from "react";
import type { User, View, AccountSection } from "@/types";
import logoImg from "@/imports/mohallashop.jpg";
import type { PolicyTab } from "./PolicyModal";

type FooterProps = {
  currentView: View;
  user: User | null;
  cartCount: number;
  deliveryAddress: string;
  onNavigate: (view: View, options?: any) => void;
  onAccountPage: (section: AccountSection) => void;
  onSignIn: () => void;
  onRegister: () => void;
  onSignOut: () => void;
  onOpenSearch: (query?: string) => void;
  onRequestLocation: () => void;
  onTrackActiveOrder: () => void;
  onOpenPolicy: (tab: PolicyTab) => void;
  onOpenPartnerPortal: (type: "merchant" | "delivery") => void;
};

export default function Footer({
  currentView,
  user,
  cartCount,
  deliveryAddress,
  onNavigate,
  onAccountPage,
  onSignIn,
  onRegister,
  onSignOut,
  onOpenSearch,
  onRequestLocation,
  onTrackActiveOrder,
  onOpenPolicy,
  onOpenPartnerPortal,
}: FooterProps) {
    // Mobile Collapsible Accordion State - compact by default on mobile
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    quick: false,
    support: false,
    merchant: false,
    delivery: false,
    account: false,
  });

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleCategoriesClick = () => {
    if (currentView === "home") {
      const el = document.getElementById("categories-section") || document.querySelector(".categories-container");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    onNavigate("home");
    setTimeout(() => {
      window.scrollTo({ top: 380, behavior: "smooth" });
    }, 100);
  };

  const handleDealsClick = () => {
    if (currentView === "home") {
      const el = document.getElementById("deals-section") || document.querySelector(".deals-container");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    onNavigate("home");
    setTimeout(() => {
      window.scrollTo({ top: 800, behavior: "smooth" });
    }, 100);
  };

  return (
    <footer
      className="bg-[#121224] text-[#A198BD] text-xs pt-6 sm:pt-10 pb-20 sm:pb-8 border-t border-[#232338] transition-all select-none print:hidden mt-auto mb-0"
      role="contentinfo"
      aria-label="MohallaMart Website Footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* COMPACT TOP BRAND & REGISTERED OFFICE BAR */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-[#232338]">
          {/* Brand Identity */}
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <img
                src={logoImg}
                alt="MohallaMart Logo"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-[#373554] shadow-xs"
              />
              <div>
                <span className="font-display font-black text-lg sm:text-xl text-white tracking-tight leading-none block">
                  Mohalla<span className="text-[#8B5CF6]">Mart</span>
                </span>
                <span className="text-[9px] sm:text-[10px] text-[#A198BD] font-semibold tracking-wide uppercase block">
                  Local Shops • Fast Delivery • Stronger Communities
                </span>
              </div>
            </div>
            <p className="text-[11px] sm:text-xs text-[#8F87A8] leading-tight max-w-lg hidden sm:block">
              Shop from trusted neighborhood stores around you and get your everyday essentials delivered quickly.
            </p>
          </div>

          {/* Registered Office & Quick Support Info - Consolidated in One Unified Block */}
          <div className="bg-[#181830] border border-[#2C294A] px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] sm:text-[11px] text-[#A198BD] shadow-xs">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[#8B5CF6]">📍</span>
              <span className="text-white font-medium">395, Singhal Basti, Nai Aabadi, Morena (M.P.)</span>
            </div>
            <span className="hidden md:inline text-[#3E3A68] select-none">•</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[#10B981]">📞</span>
              <a href="tel:+916263266817" className="text-white font-medium hover:text-[#A78BFA] transition-colors">
                +91 6263266817
              </a>
            </div>
            <span className="hidden md:inline text-[#3E3A68] select-none">•</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[#F59E0B]">✉️</span>
              <a href="mailto:Mohallashop2026@gmail.com" className="text-white font-medium hover:text-[#A78BFA] transition-colors">
                Mohallashop2026@gmail.com
              </a>
            </div>
          </div>
        </div>

        {/* MIDDLE MULTI-COLUMN LINK SECTIONS (Desktop: 5 Columns, Mobile: Accordion) */}
        <div className="py-4 sm:py-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-6 lg:gap-8 border-b border-[#232338]">
          
          {/* Col 1: Quick Links */}
          <div className="border-b sm:border-b-0 border-[#232338]/60 pb-2 sm:pb-0">
            <button
              type="button"
              onClick={() => toggleSection("quick")}
              className="w-full sm:pointer-events-none flex items-center justify-between py-2 sm:py-0 font-bold text-xs sm:text-sm text-white uppercase tracking-wider mb-0 sm:mb-3 cursor-pointer"
            >
              <span>Quick Links</span>
              <span className="sm:hidden text-xs text-[#8B5CF6] font-bold px-2 py-0.5 rounded-md bg-[#1D1B36]">
                {openSections.quick ? "▲" : "▼"}
              </span>
            </button>
            <div className={`space-y-1.5 sm:space-y-2.5 pt-2 sm:pt-0 ${openSections.quick ? "block" : "hidden sm:block"}`}>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate("home");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Home
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate("all-shops")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Nearby Shops & Kiranas
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={handleCategoriesClick}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Shop by Categories
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenSearch("")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Explore All Products
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={handleDealsClick}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Offers & Daily Deals
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate("cart")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left flex items-center gap-1.5"
                >
                  <span>My Cart</span>
                  {cartCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#5B21F5] text-white text-[10px] font-bold">
                      {cartCount}
                    </span>
                  )}
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={onTrackActiveOrder}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left text-[#A78BFA] font-medium"
                >
                  Track Live Order 🗺️
                </button>
              </div>
            </div>
          </div>

          {/* Col 2: Customer Support */}
          <div className="border-b sm:border-b-0 border-[#232338]/60 pb-2 sm:pb-0">
            <button
              type="button"
              onClick={() => toggleSection("support")}
              className="w-full sm:pointer-events-none flex items-center justify-between py-2 sm:py-0 font-bold text-xs sm:text-sm text-white uppercase tracking-wider mb-0 sm:mb-3 cursor-pointer"
            >
              <span>Customer Support</span>
              <span className="sm:hidden text-xs text-[#8B5CF6] font-bold px-2 py-0.5 rounded-md bg-[#1D1B36]">
                {openSections.support ? "▲" : "▼"}
              </span>
            </button>
            <div className={`space-y-1.5 sm:space-y-2.5 pt-2 sm:pt-0 ${openSections.support ? "block" : "hidden sm:block"}`}>
              <div>
                <button
                  type="button"
                  onClick={() => onAccountPage("help")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  24x7 Help & Support
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("contact")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Contact Us
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onAccountPage("faq")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Frequently Asked Questions
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("cancellation")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Cancellation Policy
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("refund")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Refund & Return Policy
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("delivery")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Hyperlocal Delivery Info
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("terms")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Terms & Conditions
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("privacy")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </div>
            </div>
          </div>

          {/* Col 3: For Shop Owners */}
          <div className="border-b sm:border-b-0 border-[#232338]/60 pb-2 sm:pb-0">
            <button
              type="button"
              onClick={() => toggleSection("merchant")}
              className="w-full sm:pointer-events-none flex items-center justify-between py-2 sm:py-0 font-bold text-xs sm:text-sm text-white uppercase tracking-wider mb-0 sm:mb-3 cursor-pointer"
            >
              <span>For Shop Owners</span>
              <span className="sm:hidden text-xs text-[#8B5CF6] font-bold px-2 py-0.5 rounded-md bg-[#1D1B36]">
                {openSections.merchant ? "▲" : "▼"}
              </span>
            </button>
            <div className={`space-y-1.5 sm:space-y-2.5 pt-2 sm:pt-0 ${openSections.merchant ? "block" : "hidden sm:block"}`}>
              <div>
                <button
                  type="button"
                  onClick={() => onAccountPage("seller")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left text-white font-semibold"
                >
                  🏪 Become a Partner (Dukan Register)
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPartnerPortal("merchant")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Merchant Dashboard
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPartnerPortal("merchant")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Manage Products & Inventory
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPartnerPortal("merchant")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Store Live Orders
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPartnerPortal("merchant")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Merchant Support & Guidelines
                </button>
              </div>
            </div>
          </div>

          {/* Col 4: Delivery Partners */}
          <div className="border-b sm:border-b-0 border-[#232338]/60 pb-2 sm:pb-0">
            <button
              type="button"
              onClick={() => toggleSection("delivery")}
              className="w-full sm:pointer-events-none flex items-center justify-between py-2 sm:py-0 font-bold text-xs sm:text-sm text-white uppercase tracking-wider mb-0 sm:mb-3 cursor-pointer"
            >
              <span>Delivery Partners</span>
              <span className="sm:hidden text-xs text-[#8B5CF6] font-bold px-2 py-0.5 rounded-md bg-[#1D1B36]">
                {openSections.delivery ? "▲" : "▼"}
              </span>
            </button>
            <div className={`space-y-1.5 sm:space-y-2.5 pt-2 sm:pt-0 ${openSections.delivery ? "block" : "hidden sm:block"}`}>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPartnerPortal("delivery")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left text-white font-semibold"
                >
                  🛵 Join Mohalla Delivery Fleet
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPartnerPortal("delivery")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Rider Dashboard & Shifts
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPartnerPortal("delivery")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Earnings & Per-Order Payouts
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("delivery")}
                  className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                >
                  Rider Safety & Delivery Terms
                </button>
              </div>
            </div>
          </div>

          {/* Col 5: Account Section (Authentication & Role Aware) */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("account")}
              className="w-full sm:pointer-events-none flex items-center justify-between py-2 sm:py-0 font-bold text-xs sm:text-sm text-white uppercase tracking-wider mb-0 sm:mb-3 cursor-pointer"
            >
              <span>{user ? `Account (${user.name.split(" ")[0]})` : "My Account"}</span>
              <span className="sm:hidden text-xs text-[#8B5CF6] font-bold px-2 py-0.5 rounded-md bg-[#1D1B36]">
                {openSections.account ? "▲" : "▼"}
              </span>
            </button>
            <div className={`space-y-1.5 sm:space-y-2.5 pt-2 sm:pt-0 ${openSections.account ? "block" : "hidden sm:block"}`}>
              {user ? (
                <>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("profile")}
                      className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                    >
                      Personal Profile
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("addresses")}
                      className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                    >
                      Saved Delivery Addresses
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("orders")}
                      className="hover:text-white hover:underline transition-colors cursor-pointer text-left font-semibold text-white"
                    >
                      My Orders & History
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("udhar")}
                      className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                    >
                      Digital Udhar Khata
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("wallet")}
                      className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                    >
                      MohallaMart Wallet
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("security")}
                      className="hover:text-white hover:underline transition-colors cursor-pointer text-left"
                    >
                      Account Security & Privacy
                    </button>
                  </div>
                  <div className="pt-2 border-t border-[#232338]">
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="text-red-400 hover:text-red-300 font-bold transition-colors cursor-pointer text-left flex items-center gap-1.5"
                    >
                      <span>🚪</span>
                      <span>Logout</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex gap-2 sm:block">
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="flex-1 sm:w-full px-3 py-1.5 sm:py-2 bg-[#5B21F5] hover:bg-[#6D28D9] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer text-center sm:mb-2"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={onRegister}
                      className="flex-1 sm:w-full px-3 py-1.5 sm:py-2 bg-[#1E1C38] hover:bg-[#2B284E] text-white font-bold text-xs rounded-xl border border-[#3E3A68] transition-colors cursor-pointer text-center"
                    >
                      Register
                    </button>
                  </div>
                  <div className="pt-1.5 text-[10px] sm:text-[11px] text-[#8F87A8] hidden sm:block">
                    Log in to track orders, save multiple addresses, and access instant store credit.
                  </div>
                </>
              )}
            </div>
          </div>

        </div>

        {/* BOTTOM LEGAL & COPYRIGHT BAR */}
        <div className="pt-4 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] sm:text-[11px] text-[#787291]">
          <div>
            © 2026 <b>MohallaMart Technologies Pvt. Ltd.</b> All rights reserved.
          </div>

          {/* Policy Links */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
            <button
              type="button"
              onClick={() => onOpenPolicy("privacy")}
              className="hover:text-white hover:underline transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenPolicy("terms")}
              className="hover:text-white hover:underline transition-colors cursor-pointer"
            >
              Terms & Conditions
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenPolicy("cancellation")}
              className="hover:text-white hover:underline transition-colors cursor-pointer"
            >
              Refund & Cancellation
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenPolicy("delivery")}
              className="hover:text-white hover:underline transition-colors cursor-pointer"
            >
              Delivery Terms
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
