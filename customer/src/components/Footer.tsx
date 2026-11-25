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
      className="footer__footer-001"
      role="contentinfo"
      aria-label="MohallaShop Website Footer"
    >
      <div className="footer__container-001">
        {/* COMPACT TOP BRAND & REGISTERED OFFICE BAR */}
        <div className="footer__layout-001">
          {/* Brand Identity */}
          <div className="footer__container-002">
            <div className="footer__layout-002">
              <img
                src={logoImg}
                alt="MohallaShop Logo"
                className="footer__image-001"
              />
              <div>
                <span className="footer__text-001">
                  Mohalla<span className="footer__text-002">Shop</span>
                </span>
                <span className="footer__text-003">
                  Local Shops • Fast Delivery • Stronger Communities
                </span>
              </div>
            </div>
            <p className="footer__copy-001">
              Shop from trusted neighborhood stores around you and get your everyday essentials delivered quickly.
            </p>
          </div>

          {/* Registered Office & Quick Support Info - Consolidated in One Unified Block */}
          <div className="footer__layout-003">
            <div className="footer__layout-004">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="footer__icon-001">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="footer__text-004">395, Singhal Basti, Nai Aabadi, Morena (M.P.)</span>
            </div>
            <span className="footer__text-005">•</span>
            <div className="footer__layout-004">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="footer__icon-001">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <a href="tel:+916263266817" className="footer__a-001">
                +91 6263266817
              </a>
            </div>
            <span className="footer__text-005">•</span>
            <div className="footer__layout-004">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="footer__icon-002">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <a href="mailto:Mohallashop2026@gmail.com" className="footer__a-001">
                Mohallashop2026@gmail.com
              </a>
            </div>
          </div>
        </div>

        {/* MIDDLE MULTI-COLUMN LINK SECTIONS (Desktop: 5 Columns, Mobile: Accordion) */}
        <div className="footer__grid-001">
          
          {/* Col 1: Quick Links */}
          <div className="footer__container-003">
            <button
              type="button"
              onClick={() => toggleSection("quick")}
              className="footer__action-button-001"
            >
              <span>Quick Links</span>
              <span className="footer__text-006">
                {openSections.quick ? "▲" : "▼"}
              </span>
            </button>
            <div className={`footer__container-004 ${openSections.quick ? "footer__container-005" : "footer__container-006"}`}>
              <div>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("home");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="footer__a-002"
                >
                  Home
                </a>
              </div>
              <div>
                <a
                  href="/all-shops"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("all-shops");
                  }}
                  className="footer__a-002"
                >
                  Nearby Shops & Kiranas
                </a>
              </div>
              <div>
                <a
                  href="/categories"
                  onClick={(e) => {
                    e.preventDefault();
                    handleCategoriesClick();
                  }}
                  className="footer__a-002"
                >
                  Shop by Categories
                </a>
              </div>
              <div>
                <a
                  href="/products"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("products");
                  }}
                  className="footer__a-002"
                >
                  Explore All Products
                </a>
              </div>
              <div>
                <a
                  href="/combo-offers"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("combo-offers");
                  }}
                  className="footer__a-002"
                >
                  Offers & Daily Deals
                </a>
              </div>
              <div>
                <a
                  href="/cart"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("cart");
                  }}
                  className="footer__layout-005"
                >
                  <span>My Cart</span>
                  {cartCount > 0 && (
                    <span className="footer__text-007 py-0.2">
                      {cartCount}
                    </span>
                  )}
                </a>
              </div>
              <div>
                <button
                  type="button"
                  onClick={onTrackActiveOrder}
                  className="footer__action-button-002"
                >
                  Track Live Order
                </button>
              </div>
            </div>
          </div>

          {/* Col 2: Customer Support */}
          <div className="footer__container-003">
            <button
              type="button"
              onClick={() => toggleSection("support")}
              className="footer__action-button-001"
            >
              <span>Customer Support</span>
              <span className="footer__text-006">
                {openSections.support ? "▲" : "▼"}
              </span>
            </button>
            <div className={`footer__container-004 ${openSections.support ? "footer__container-005" : "footer__container-006"}`}>
              <div>
                <button
                  type="button"
                  onClick={() => onAccountPage("help")}
                  className="footer__action-button-003"
                >
                  24x7 Help & Support
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("contact")}
                  className="footer__action-button-003"
                >
                  Contact Us
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onAccountPage("faq")}
                  className="footer__action-button-003"
                >
                  Frequently Asked Questions
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("cancellation")}
                  className="footer__action-button-003"
                >
                  Cancellation Policy
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("refund")}
                  className="footer__action-button-003"
                >
                  Refund & Return Policy
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("delivery")}
                  className="footer__action-button-003"
                >
                  Hyperlocal Delivery Info
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("terms")}
                  className="footer__action-button-003"
                >
                  Terms & Conditions
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("privacy")}
                  className="footer__action-button-003"
                >
                  Privacy Policy
                </button>
              </div>
            </div>
          </div>

          {/* Col 3: For Shop Owners */}
          <div className="footer__container-003">
            <button
              type="button"
              onClick={() => toggleSection("merchant")}
              className="footer__action-button-001"
            >
              <span>For Shop Owners</span>
              <span className="footer__text-006">
                {openSections.merchant ? "▲" : "▼"}
              </span>
            </button>
            <div className={`footer__container-004 ${openSections.merchant ? "footer__container-005" : "footer__container-006"}`}>
              <div>
                <a
                  href="https://seller.mohallashop.in/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("seller");
                  }}
                  className="footer__a-003"
                >
                  Become a Partner (Register Store)
                </a>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate("seller")}
                  className="footer__action-button-003"
                >
                  Merchant Dashboard
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate("seller")}
                  className="footer__action-button-003"
                >
                  Manage Products & Inventory
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate("seller")}
                  className="footer__action-button-003"
                >
                  Store Live Orders
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate("seller")}
                  className="footer__action-button-003"
                >
                  Merchant Support & Guidelines
                </button>
              </div>
            </div>
          </div>

          {/* Col 4: Delivery Partners */}
          <div className="footer__container-003">
            <button
              type="button"
              onClick={() => toggleSection("delivery")}
              className="footer__action-button-001"
            >
              <span>Delivery Partners</span>
              <span className="footer__text-006">
                {openSections.delivery ? "▲" : "▼"}
              </span>
            </button>
            <div className={`footer__container-004 ${openSections.delivery ? "footer__container-005" : "footer__container-006"}`}>
              <div>
                <a
                  href="https://partner.mohallashop.in/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("rider");
                  }}
                  className="footer__a-003"
                >
                  Join Mohalla Delivery Fleet (Rider App)
                </a>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate("rider")}
                  className="footer__action-button-003"
                >
                  Rider Dashboard & Shifts
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate("rider")}
                  className="footer__action-button-003"
                >
                  Earnings & Per-Order Payouts
                </button>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPolicy("delivery")}
                  className="footer__action-button-003"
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
              className="footer__action-button-001"
            >
              <span>{user ? `Account (${user.name.split(" ")[0]})` : "My Account"}</span>
              <span className="footer__text-006">
                {openSections.account ? "▲" : "▼"}
              </span>
            </button>
            <div className={`footer__container-004 ${openSections.account ? "footer__container-005" : "footer__container-006"}`}>
              {user ? (
                <>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("profile")}
                      className="footer__action-button-003"
                    >
                      Personal Profile
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("addresses")}
                      className="footer__action-button-003"
                    >
                      Saved Delivery Addresses
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("orders")}
                      className="footer__action-button-004"
                    >
                      My Orders & History
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("udhar")}
                      className="footer__action-button-003"
                    >
                      Digital Udhar Khata
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("wallet")}
                      className="footer__action-button-003"
                    >
                      MohallaShop Wallet
                    </button>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onAccountPage("security")}
                      className="footer__action-button-003"
                    >
                      Account Security & Privacy
                    </button>
                  </div>
                  <div className="footer__container-007">
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="footer__danger-button-001"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="footer__icon-003">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      <span>Logout</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="footer__layout-006">
                    <button
                      type="button"
                      onClick={() => onSignIn()}
                      className="footer__action-button-005"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={onRegister}
                      className="footer__action-button-006"
                    >
                      Register
                    </button>
                  </div>
                  <div className="footer__container-008">
                    Log in to track orders, save multiple addresses, and access instant store credit.
                  </div>
                </>
              )}
            </div>
          </div>

        </div>

        {/* BOTTOM LEGAL & COPYRIGHT BAR */}
        <div className="footer__layout-007">
          <div>
            © 2026 <b>MohallaShop Technologies</b> All rights reserved.
          </div>

          {/* Policy Links */}
          <div className="footer__layout-008">
            <button
              type="button"
              onClick={() => onOpenPolicy("privacy")}
              className="footer__action-button-007"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenPolicy("terms")}
              className="footer__action-button-007"
            >
              Terms & Conditions
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenPolicy("cookie")}
              className="footer__action-button-007"
            >
              Cookie Policy
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenPolicy("cancellation")}
              className="footer__action-button-007"
            >
              Refund & Cancellation
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onOpenPolicy("delivery")}
              className="footer__action-button-007"
            >
              Delivery Terms
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
