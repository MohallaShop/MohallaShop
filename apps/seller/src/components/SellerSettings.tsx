import React, { useState } from "react";
import type { Seller } from "@/types/seller";
import { updateSellerStore } from "@/lib/sellerApi";
import { SellerStoreSettings } from "./SellerStoreSettings";

interface SellerSettingsProps {
  seller: Seller;
  initialSubTab?: "store" | "owner" | "staff" | "bank" | "hours" | "notifications" | "security";
  onRefresh?: () => void;
  onLogout?: () => void;
  onNavigateTab?: (tab: string) => void;
  onUpdated?: (updated: Seller) => void;
}

interface StaffMember {
  id: string;
  name: string;
  phone: string;
  role: "OWNER" | "MANAGER" | "ORDER_STAFF" | "INVENTORY_STAFF";
  status: "active" | "invited" | "suspended";
  lastActive: string;
}

export const SellerSettings: React.FC<SellerSettingsProps> = ({
  seller,
  initialSubTab = "store",
  onRefresh = () => {},
  onLogout = () => {},
  onNavigateTab = () => {},
  onUpdated,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    "store" | "owner" | "staff" | "bank" | "hours" | "notifications" | "security"
  >(initialSubTab as any);

  // Staff & Permissions State
  const [staffList, setStaffList] = useState<StaffMember[]>([
    {
      id: "STF-01",
      name: seller.full_name || "Store Owner",
      phone: seller.mobile || "6263266817",
      role: "OWNER",
      status: "active",
      lastActive: "Just now",
    },
    {
      id: "STF-02",
      name: "Ramesh Sharma",
      phone: "9826012345",
      role: "MANAGER",
      status: "active",
      lastActive: "Today, 11:30 AM",
    },
  ]);

  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffPhone, setNewStaffPhone] = useState("");
  const [newStaffRole, setNewStaffRole] = useState<StaffMember["role"]>("ORDER_STAFF");
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffPhone.trim()) return;
    const newMember: StaffMember = {
      id: `STF-0${staffList.length + 1}`,
      name: newStaffName.trim(),
      phone: newStaffPhone.trim(),
      role: newStaffRole,
      status: "active",
      lastActive: "Invited today",
    };
    setStaffList([...staffList, newMember]);
    setNewStaffName("");
    setNewStaffPhone("");
    setShowAddStaffModal(false);
    setSaveMessage("New staff member added with role permissions!");
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handleToggleStaffStatus = (id: string) => {
    setStaffList(
      staffList.map((s) => {
        if (s.id === id && s.role !== "OWNER") {
          return { ...s, status: s.status === "active" ? "suspended" : "active" };
        }
        return s;
      })
    );
  };

  // Owner form
  const [fullName, setFullName] = useState(seller.full_name || "Bhanu Pratap");
  const [mobile] = useState(seller.mobile || "6263266817");
  const [email, setEmail] = useState(seller.email || "bhanu.kirana@gmail.com");

  // Bank payout form
  const [bankName, setBankName] = useState(seller.bank_name || "State Bank of India");
  const [accountNumber, setAccountNumber] = useState(seller.account_number || "•••• •••• •••• 4589");
  const [ifscCode, setIfscCode] = useState(seller.ifsc_code || "SBIN0001234");
  const [accountHolder, setAccountHolder] = useState(
    seller.account_holder || seller.full_name || "Bhanu Pratap"
  );
  const [upiId, setUpiId] = useState(seller.upi_id || "bhanu@sbi");

  // Business Hours Schedule
  const [businessHours, setBusinessHours] = useState([
    { day: "Monday", open: "08:00 AM", close: "10:00 PM", isOpen: true },
    { day: "Tuesday", open: "08:00 AM", close: "10:00 PM", isOpen: true },
    { day: "Wednesday", open: "08:00 AM", close: "10:00 PM", isOpen: true },
    { day: "Thursday", open: "08:00 AM", close: "10:00 PM", isOpen: true },
    { day: "Friday", open: "08:00 AM", close: "10:00 PM", isOpen: true },
    { day: "Saturday", open: "08:00 AM", close: "10:00 PM", isOpen: true },
    { day: "Sunday", open: "08:00 AM", close: "10:00 PM", isOpen: true },
  ]);

  // Notifications
  const [orderWhatsapp, setOrderWhatsapp] = useState(true);
  const [stockAlerts, setStockAlerts] = useState(true);
  const [dailySummary, setDailySummary] = useState(true);

  // Security & Authentication State
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [alertOnNewLogin, setAlertOnNewLogin] = useState(true);
  const [alertOnBankChange, setAlertOnBankChange] = useState(true);
  const [mobileExpandedSection, setMobileExpandedSection] = useState<string | null>("profile");

  const [activeSessions, setActiveSessions] = useState([
    {
      id: "SES-01",
      device: "Windows PC (Current)",
      browser: "Chrome 124.0",
      ip: "152.58.12.98",
      location: "Dhanbad, Jharkhand",
      lastActive: "Active Now",
      isCurrent: true,
    },
    {
      id: "SES-02",
      device: "Android Smartphone",
      browser: "MohallaShop Seller App v2.4",
      ip: "106.213.84.12",
      location: "Dhanbad, Jharkhand",
      lastActive: "2 hours ago",
      isCurrent: false,
    },
    {
      id: "SES-03",
      device: "iPhone 13",
      browser: "Safari 17.2",
      ip: "157.34.192.4",
      location: "Ranchi, Jharkhand",
      lastActive: "Yesterday, 6:45 PM",
      isCurrent: false,
    },
  ]);

  const handleRevokeSession = (id: string) => {
    setActiveSessions((prev) => prev.filter((s) => s.id !== id));
    setSaveMessage("Device session revoked successfully!");
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      setPasswordStatus("Please enter your current password.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordStatus("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus("New passwords do not match.");
      return;
    }
    setPasswordStatus("Password changed successfully!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setTimeout(() => setPasswordStatus(null), 3500);
  };

  // Status
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const handleSaveSubTab = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);

    try {
      await updateSellerStore(seller.id, {
        full_name: fullName.trim(),
        email: email.trim(),
        bank_name: bankName.trim(),
        account_number: accountNumber.trim(),
        ifsc_code: ifscCode.trim().toUpperCase(),
        account_holder: accountHolder.trim(),
        upi_id: upiId.trim(),
      } as any);

      setSaveMessage("Settings saved successfully!");
      onRefresh();
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err) {
      console.warn("Save settings failed:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const activeStaffCount = staffList.filter((s) => s.status === "active").length;

  return (
    <div className="seller-sizing-w-full seller-sizing-max-w-1560px seller-spacing-space-y-4 seller-color-text-0f172a seller-type-font-sans">
      {saveMessage && (
        <div className="seller-spacing-p-3 seller-surface-rounded-xl seller-type-bg-purple-50 seller-surface-border seller-color-border-purple-200 seller-type-text-xs seller-type-font-semibold seller-color-text-4c1d95 seller-surface-shadow-2xs seller-animation-fade-in-36626c">
          ✓ {saveMessage}
        </div>
      )}

      {/* ── DESKTOP & TABLET VIEW (UNCHANGED HIERARCHY, STRICT ISOLATION >= 768px) ── */}
      <div className="seller-layout-hidden seller-md-layout-block seller-spacing-space-y-4">
        {/* ── 1. HEADER (Image 5 Exact) ── */}
        <div>
          <h1 className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black seller-color-text-0f172a seller-type-tracking-tight">
            Store &amp; Account Settings
          </h1>
          <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-0-5">
            Configure your shop profile, business details, bank account, staff access and more.
          </p>
        </div>

        {/* ── 2. 5 COMPACT SUMMARY CARDS (Image 5 Exact) ── */}
      <div className="seller-layout-grid seller-layout-grid-cols-2 seller-sm-layout-grid-cols-3 seller-lg-layout-grid-cols-5 seller-spacing-gap-3-5">
        {/* Card 1: Store Status */}
        <div
          onClick={() => setActiveSubTab("store")}
          className={`seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-interaction-transition-all seller-interaction-cursor-pointer seller-surface-shadow-2xs seller-hover-surface-shadow-xs seller-layout-flex seller-layout-items-center seller-spacing-gap-3-5 ${
            activeSubTab === "store" ? "seller-color-border-emerald-500 seller-surface-ring-2 seller-surface-ring-emerald-500-10 seller-type-bg-emerald-50-15" : "seller-color-border-slate-200-80 seller-hover-color-border-emerald-300"
          }`}
          title="Store Status"
        >
          <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-dcfce7 seller-color-text-emerald-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-lg seller-layout-shrink-0">
            <svg className="seller-sizing-w-5 seller-sizing-h-5 seller-color-text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div className="seller-sizing-min-w-0">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
              Store Status
            </span>
            <div className="seller-type-text-lg seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              Open
            </div>
            <div className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600 seller-layout-flex seller-layout-items-center seller-spacing-gap-1 seller-spacing-mt-0-5">
              <span className="seller-sizing-w-1-5 seller-sizing-h-1-5 seller-surface-rounded-full seller-type-bg-emerald-500" />
              <span>Accepting orders</span>
            </div>
          </div>
        </div>

        {/* Card 2: Business Category */}
        <div
          onClick={() => setActiveSubTab("store")}
          className="seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-hover-surface-shadow-xs seller-layout-flex seller-layout-items-center seller-spacing-gap-3-5 seller-interaction-cursor-pointer seller-hover-color-border-blue-300 seller-interaction-transition-all"
          title="Business Category"
        >
          <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-eff6ff seller-color-text-2563eb seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-lg seller-layout-shrink-0">
            <svg className="seller-sizing-w-5 seller-sizing-h-5 seller-color-text-2563eb" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="seller-sizing-min-w-0">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
              Business Category
            </span>
            <div className="seller-type-text-base seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-type-truncate seller-spacing-mt-0-5">
              {seller.category || "Grocery & Staples"}
            </div>
            <div className="seller-color-text-10px seller-type-font-medium seller-color-text-slate-500 seller-spacing-mt-0-5">
              Main category
            </div>
          </div>
        </div>

        {/* Card 3: Operating Hours */}
        <div
          onClick={() => setActiveSubTab("hours")}
          className={`seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-interaction-transition-all seller-interaction-cursor-pointer seller-surface-shadow-2xs seller-hover-surface-shadow-xs seller-layout-flex seller-layout-items-center seller-spacing-gap-3-5 ${
            activeSubTab === "hours" ? "seller-color-border-amber-500 seller-surface-ring-2 seller-surface-ring-amber-500-10 seller-type-bg-amber-50-15" : "seller-color-border-slate-200-80 seller-hover-color-border-amber-300"
          }`}
          title="Operating Hours"
        >
          <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-fef3c7 seller-color-text-amber-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-lg seller-layout-shrink-0">
            <svg className="seller-sizing-w-5 seller-sizing-h-5 seller-color-text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" strokeWidth="2" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 7v5l3 3" />
            </svg>
          </div>
          <div className="seller-sizing-min-w-0">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
              Operating Hours
            </span>
            <div className="seller-type-text-sm seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-type-truncate seller-spacing-mt-0-5">
              8:00 AM - 10:00 PM
            </div>
            <div className="seller-color-text-10px seller-type-font-medium seller-color-text-slate-500 seller-spacing-mt-0-5">
              Everyday
            </div>
          </div>
        </div>

        {/* Card 4: Service Area */}
        <div
          onClick={() => setActiveSubTab("store")}
          className="seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs seller-hover-surface-shadow-xs seller-layout-flex seller-layout-items-center seller-spacing-gap-3-5 seller-interaction-cursor-pointer seller-hover-color-border-rose-300 seller-interaction-transition-all"
          title="Service Area"
        >
          <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-ffe4e6 seller-color-text-rose-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-lg seller-layout-shrink-0">
            <svg className="seller-sizing-w-5 seller-sizing-h-5 seller-color-text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div className="seller-sizing-min-w-0">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
              Service Area
            </span>
            <div className="seller-type-text-lg seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              3 km
            </div>
            <div className="seller-color-text-10px seller-type-font-medium seller-color-text-slate-500 seller-spacing-mt-0-5">
              Delivery &amp; pickup
            </div>
          </div>
        </div>

        {/* Card 5: Staff Members */}
        <div
          onClick={() => setActiveSubTab("staff")}
          className={`seller-type-bg-white seller-spacing-p-3-5 seller-sm-spacing-p-4 seller-surface-rounded-2xl seller-surface-border seller-interaction-transition-all seller-interaction-cursor-pointer seller-surface-shadow-2xs seller-hover-surface-shadow-xs seller-layout-flex seller-layout-items-center seller-spacing-gap-3-5 ${
            activeSubTab === "staff" ? "seller-color-border-purple-500 seller-surface-ring-2 seller-surface-ring-purple-500-10 seller-type-bg-purple-50-15" : "seller-color-border-slate-200-80 seller-hover-color-border-purple-300"
          }`}
          title="Staff Members"
        >
          <div className="seller-sizing-w-10 seller-sizing-h-10 seller-surface-rounded-xl seller-type-bg-ede9fe seller-color-text-7c3aed seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-lg seller-layout-shrink-0">
            <svg className="seller-sizing-w-5 seller-sizing-h-5 seller-color-text-7c3aed" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="seller-sizing-min-w-0">
            <span className="seller-color-text-11px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">
              Staff Members
            </span>
            <div className="seller-type-text-lg seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">
              {activeStaffCount}
            </div>
            <div className="seller-color-text-10px seller-type-font-medium seller-color-text-slate-500 seller-spacing-mt-0-5">
              Active accounts
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. HORIZONTAL SETTINGS NAVIGATION TABS (Image 5 Exact) ── */}
      <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2 seller-layout-overflow-x-auto seller-spacing-pb-1 seller-utility-scrollbar-none seller-spacing-pt-1">
        {[
          {
            id: "store",
            label: "Store Profile",
            icon: (
              <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            ),
          },
          {
            id: "owner",
            label: "Owner Profile",
            icon: (
              <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            ),
          },
          {
            id: "staff",
            label: "Staff & Permissions",
            icon: (
              <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            ),
          },
          {
            id: "bank",
            label: "Bank & Payouts",
            icon: (
              <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
              </svg>
            ),
          },
          {
            id: "hours",
            label: "Business Hours",
            icon: (
              <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" strokeWidth="2" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 7v5l3 3" />
              </svg>
            ),
          },
          {
            id: "notifications",
            label: "Notifications",
            icon: (
              <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            ),
          },
          {
            id: "security",
            label: "Security",
            icon: (
              <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            ),
          },
        ].map((tab) => {
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-text-xs seller-type-font-bold seller-type-whitespace-nowrap seller-interaction-transition-all seller-interaction-cursor-pointer ${
                isActive
                  ? "seller-type-bg-5b21f5 seller-color-text-white seller-surface-shadow-2xs"
                  : "seller-type-bg-white seller-color-text-slate-600 seller-hover-color-text-slate-900 seller-hover-type-bg-slate-50 seller-surface-border seller-color-border-slate-200-90"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── 4. TAB CONTENTS ── */}

      {/* SUB TAB 1: STORE PROFILE (Image 5 exact) */}
      {activeSubTab === "store" && (
        <SellerStoreSettings
          seller={seller}
          onRefresh={onRefresh}
          onUpdated={onUpdated}
        />
      )}

      {/* SUB TAB 2: OWNER PROFILE */}
      {activeSubTab === "owner" && (
        <form onSubmit={handleSaveSubTab} className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-2xs seller-spacing-space-y-4">
          <div className="seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div>
              <h2 className="seller-type-text-base seller-type-font-bold seller-color-text-slate-900">Owner Profile</h2>
              <p className="seller-type-text-xs seller-color-text-slate-500">Official contact and personal information of the merchant owner</p>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="seller-spacing-px-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-surface-shadow-xs seller-interaction-cursor-pointer seller-disabled-effect-opacity-60"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>

          <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-spacing-gap-4 seller-spacing-pt-1">
            <div>
              <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">Owner Full Name *</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-font-medium"
              />
            </div>

            <div>
              <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">Mobile Number (Verified)</label>
              <input
                type="tel"
                value={mobile}
                disabled
                className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-slate-50 seller-color-text-slate-500 seller-interaction-cursor-not-allowed seller-type-font-medium"
              />
              <span className="seller-color-text-10px seller-color-text-slate-400 seller-spacing-mt-0-5 seller-layout-block">Used for OTP logins and customer alerts</span>
            </div>

            <div className="seller-sm-layout-col-span-2">
              <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="bhanu.kirana@gmail.com"
                className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-font-medium"
              />
            </div>
          </div>
        </form>
      )}

      {/* SUB TAB 3: STAFF & PERMISSIONS */}
      {activeSubTab === "staff" && (
        <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-2xs seller-spacing-space-y-4">
          <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-color-border-b seller-color-border-slate-100 seller-spacing-pb-3">
            <div>
              <h2 className="seller-type-text-base seller-type-font-bold seller-color-text-slate-900">Staff Members &amp; Permissions</h2>
              <p className="seller-type-text-xs seller-color-text-slate-500">Manage team access for billing, order fulfillment, and stock updates</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddStaffModal(true)}
              className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-surface-shadow-xs seller-interaction-cursor-pointer"
            >
              <span>+ Invite Staff</span>
            </button>
          </div>

          <div className="seller-layout-overflow-x-auto">
            <table className="seller-sizing-w-full seller-color-text-left seller-type-text-xs seller-color-border-collapse">
              <thead>
                <tr className="seller-color-border-b seller-color-border-slate-100 seller-color-text-slate-500 seller-type-font-bold seller-type-bg-slate-50-50">
                  <th className="seller-spacing-py-2-5 seller-spacing-px-3">Name</th>
                  <th className="seller-spacing-py-2-5 seller-spacing-px-3">Phone</th>
                  <th className="seller-spacing-py-2-5 seller-spacing-px-3">Role</th>
                  <th className="seller-spacing-py-2-5 seller-spacing-px-3">Status</th>
                  <th className="seller-spacing-py-2-5 seller-spacing-px-3 seller-color-text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="seller-surface-divide-y seller-surface-divide-slate-100">
                {staffList.map((s) => (
                  <tr key={s.id} className="seller-hover-type-bg-slate-50-60">
                    <td className="seller-spacing-py-3 seller-spacing-px-3 seller-type-font-bold seller-color-text-slate-900">{s.name}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-3 seller-color-text-slate-600 seller-type-font-mono seller-color-text-11px">{s.phone}</td>
                    <td className="seller-spacing-py-3 seller-spacing-px-3">
                      <span className="seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold seller-type-bg-purple-50 seller-color-text-5b21f5 seller-surface-border seller-color-border-purple-200">
                        {s.role}
                      </span>
                    </td>
                    <td className="seller-spacing-py-3 seller-spacing-px-3">
                      <span className={`seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold ${
                        s.status === "active" ? "seller-type-bg-emerald-50 seller-color-text-emerald-700" : "seller-type-bg-slate-100 seller-color-text-slate-600"
                      }`}>
                        {s.status === "active" ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="seller-spacing-py-3 seller-spacing-px-3 seller-color-text-right">
                      {s.role !== "OWNER" && (
                        <button
                          type="button"
                          onClick={() => handleToggleStaffStatus(s.id)}
                          className="seller-color-text-11px seller-type-font-bold seller-color-text-purple-700 seller-hover-utility-underline seller-interaction-cursor-pointer"
                        >
                          {s.status === "active" ? "Suspend" : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB TAB 4: BANK & PAYOUTS */}
      {activeSubTab === "bank" && (
        <form onSubmit={handleSaveSubTab} className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-2xs seller-spacing-space-y-4">
          <div className="seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div>
              <h2 className="seller-type-text-base seller-type-font-bold seller-color-text-slate-900">Bank &amp; Payout Settings</h2>
              <p className="seller-type-text-xs seller-color-text-slate-500">Automated bank account settlement details for earnings</p>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="seller-spacing-px-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-surface-shadow-xs seller-interaction-cursor-pointer seller-disabled-effect-opacity-60"
            >
              {isSaving ? "Saving..." : "Save Bank Info"}
            </button>
          </div>

          <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-spacing-gap-4 seller-spacing-pt-1">
            <div>
              <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">Bank Name *</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-font-medium"
                required
              />
            </div>

            <div>
              <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">Account Holder Name *</label>
              <input
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-font-medium"
                required
              />
            </div>

            <div>
              <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">Bank Account Number *</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-font-mono seller-type-text-xs"
                required
              />
            </div>

            <div>
              <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">IFSC Code *</label>
              <input
                type="text"
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-font-mono seller-type-uppercase seller-type-text-xs"
                required
              />
            </div>

            <div className="seller-sm-layout-col-span-2">
              <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">Primary Settlement UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="bhanu@sbi"
                className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-font-mono seller-type-text-xs"
              />
            </div>
          </div>
        </form>
      )}

      {/* SUB TAB 5: BUSINESS HOURS */}
      {activeSubTab === "hours" && (
        <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-2xs seller-spacing-space-y-4">
          <div className="seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <div>
              <h2 className="seller-type-text-base seller-type-font-bold seller-color-text-slate-900">Weekly Business Hours</h2>
              <p className="seller-type-text-xs seller-color-text-slate-500">Configure your store opening and closing times for each day of the week</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSaveMessage("Business hours updated!");
                setTimeout(() => setSaveMessage(null), 3000);
              }}
              className="seller-spacing-px-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-surface-shadow-xs seller-interaction-cursor-pointer"
            >
              Save Hours
            </button>
          </div>

          <div className="seller-surface-divide-y seller-surface-divide-slate-100">
            {businessHours.map((h, idx) => (
              <div key={h.day} className="seller-spacing-py-2-5 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-4 seller-type-text-xs">
                <span className="seller-type-font-bold seller-color-text-slate-800 seller-sizing-w-28">{h.day}</span>
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                  <input
                    type="text"
                    value={h.open}
                    onChange={(e) => {
                      const updated = [...businessHours];
                      updated[idx].open = e.target.value;
                      setBusinessHours(updated);
                    }}
                    disabled={!h.isOpen}
                    className="seller-spacing-px-2-5 seller-spacing-py-1 seller-type-text-xs seller-surface-rounded-lg seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-disabled-effect-opacity-40 seller-sizing-w-24 seller-color-text-center seller-type-font-medium"
                  />
                  <span className="seller-color-text-slate-400">to</span>
                  <input
                    type="text"
                    value={h.close}
                    onChange={(e) => {
                      const updated = [...businessHours];
                      updated[idx].close = e.target.value;
                      setBusinessHours(updated);
                    }}
                    disabled={!h.isOpen}
                    className="seller-spacing-px-2-5 seller-spacing-py-1 seller-type-text-xs seller-surface-rounded-lg seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-disabled-effect-opacity-40 seller-sizing-w-24 seller-color-text-center seller-type-font-medium"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const updated = [...businessHours];
                    updated[idx].isOpen = !updated[idx].isOpen;
                    setBusinessHours(updated);
                  }}
                  className={`seller-spacing-px-3 seller-spacing-py-1 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold seller-interaction-cursor-pointer seller-interaction-transition-colors ${
                    h.isOpen ? "seller-type-bg-emerald-50 seller-color-text-emerald-700 seller-surface-border seller-color-border-emerald-200" : "seller-type-bg-rose-50 seller-color-text-rose-700 seller-surface-border seller-color-border-rose-200"
                  }`}
                >
                  {h.isOpen ? "Open" : "Closed"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB TAB 6: NOTIFICATIONS */}
      {activeSubTab === "notifications" && (
        <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-2xs seller-spacing-space-y-4">
          <div className="seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100">
            <h2 className="seller-type-text-base seller-type-font-bold seller-color-text-slate-900">Notification Preferences</h2>
            <p className="seller-type-text-xs seller-color-text-slate-500">Choose how and when you receive order alerts and inventory reminders</p>
          </div>

          <div className="seller-spacing-space-y-3 seller-spacing-pt-1">
            <label className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-p-3 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-slate-50-50 seller-interaction-cursor-pointer">
              <div>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">WhatsApp Order Alerts</div>
                <div className="seller-color-text-11px seller-color-text-slate-500">Receive instant WhatsApp alerts as soon as customer places an order</div>
              </div>
              <input
                type="checkbox"
                checked={orderWhatsapp}
                onChange={(e) => setOrderWhatsapp(e.target.checked)}
                className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-rounded seller-color-border-slate-300 seller-color-text-5b21f5 seller-focus-surface-ring-5b21f5 seller-interaction-cursor-pointer"
              />
            </label>

            <label className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-p-3 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-slate-50-50 seller-interaction-cursor-pointer">
              <div>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">Low Stock Push Alerts</div>
                <div className="seller-color-text-11px seller-color-text-slate-500">Get notified when any product stock drops below 10 units</div>
              </div>
              <input
                type="checkbox"
                checked={stockAlerts}
                onChange={(e) => setStockAlerts(e.target.checked)}
                className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-rounded seller-color-border-slate-300 seller-color-text-5b21f5 seller-focus-surface-ring-5b21f5 seller-interaction-cursor-pointer"
              />
            </label>

            <label className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-p-3 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-slate-50-50 seller-interaction-cursor-pointer">
              <div>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">Daily Sales Summary Email</div>
                <div className="seller-color-text-11px seller-color-text-slate-500">Receive nightly summary of total orders, revenue and payouts</div>
              </div>
              <input
                type="checkbox"
                checked={dailySummary}
                onChange={(e) => setDailySummary(e.target.checked)}
                className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-rounded seller-color-border-slate-300 seller-color-text-5b21f5 seller-focus-surface-ring-5b21f5 seller-interaction-cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}

      {/* SUB TAB 7: SECURITY */}
      {activeSubTab === "security" && (
        <div className="seller-spacing-space-y-4">
          {/* Card 1: Two-Factor Authentication (2FA) */}
          <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-2xs">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100">
              <div>
                <h2 className="seller-type-text-base seller-type-font-bold seller-color-text-slate-900 seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                  <span>Two-Factor Authentication (2FA)</span>
                  <span className="seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-10px seller-type-font-bold seller-type-bg-emerald-50 seller-color-text-emerald-700">
                    Recommended
                  </span>
                </h2>
                <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-0-5">
                  Protect your merchant payouts and store records with SMS OTP verification on sign in.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsTwoFactorEnabled(!isTwoFactorEnabled);
                  setSaveMessage(isTwoFactorEnabled ? "2FA has been disabled" : "2FA enabled for login!");
                  setTimeout(() => setSaveMessage(null), 3000);
                }}
                className={`seller-layout-relative seller-layout-inline-flex seller-sizing-h-6 seller-sizing-w-11 seller-layout-shrink-0 seller-interaction-cursor-pointer seller-surface-rounded-full seller-surface-border-2 seller-color-border-transparent seller-interaction-transition-colors seller-interaction-duration-200 seller-interaction-ease-in-out seller-focus-surface-outline-hidden ${
                  isTwoFactorEnabled ? "seller-type-bg-5b21f5" : "seller-type-bg-slate-300"
                }`}
                title="Toggle 2FA"
              >
                <span
                  className={`seller-interaction-pointer-events-none seller-layout-inline-block seller-sizing-h-5 seller-sizing-w-5 seller-surface-rounded-full seller-type-bg-white seller-surface-shadow-md seller-interaction-transform seller-surface-ring-0 seller-interaction-transition seller-interaction-duration-200 seller-interaction-ease-in-out ${
                    isTwoFactorEnabled ? "seller-interaction-translate-x-5" : "seller-interaction-translate-x-0"
                  }`}
                />
              </button>
            </div>
            <div className="seller-spacing-pt-3 seller-type-text-xs seller-color-text-slate-600 seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
              <span className="seller-color-text-emerald-500 seller-type-font-bold">✓</span>
              <span>
                Active status: {isTwoFactorEnabled ? "OTP is required for all new devices" : "Only mobile password required"}
              </span>
            </div>
          </div>

          {/* Card 2: Change Password */}
          <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-2xs">
            <div className="seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100">
              <h2 className="seller-type-text-base seller-type-font-bold seller-color-text-slate-900">Change Merchant Password</h2>
              <p className="seller-type-text-xs seller-color-text-slate-500">Ensure your password is strong and updated periodically</p>
            </div>

            {passwordStatus && (
              <div
                className={`seller-spacing-mt-3 seller-spacing-p-3 seller-surface-rounded-xl seller-type-text-xs seller-type-font-semibold ${
                  passwordStatus.includes("successfully")
                    ? "seller-type-bg-emerald-50 seller-color-text-emerald-800 seller-surface-border seller-color-border-emerald-200"
                    : "seller-type-bg-rose-50 seller-color-text-rose-800 seller-surface-border seller-color-border-rose-200"
                }`}
              >
                {passwordStatus}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="seller-spacing-mt-4 seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-3 seller-spacing-gap-3-5">
              <div>
                <label className="seller-layout-block seller-type-text-xs seller-type-font-bold seller-color-text-slate-700 seller-spacing-mb-1">Current Password *</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-focus-surface-outline-hidden seller-focus-color-border-5b21f5 seller-type-bg-white seller-type-font-medium"
                />
              </div>
              <div>
                <label className="seller-layout-block seller-type-text-xs seller-type-font-bold seller-color-text-slate-700 seller-spacing-mb-1">New Password *</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-focus-surface-outline-hidden seller-focus-color-border-5b21f5 seller-type-bg-white seller-type-font-medium"
                />
              </div>
              <div>
                <label className="seller-layout-block seller-type-text-xs seller-type-font-bold seller-color-text-slate-700 seller-spacing-mb-1">Confirm New Password *</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-focus-surface-outline-hidden seller-focus-color-border-5b21f5 seller-type-bg-white seller-type-font-medium"
                />
              </div>
              <div className="seller-sm-layout-col-span-3 seller-layout-flex seller-layout-justify-end seller-spacing-pt-1">
                <button
                  type="submit"
                  className="seller-spacing-px-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-surface-shadow-xs seller-interaction-cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>

          {/* Card 3: Active Login Sessions */}
          <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-2xs seller-spacing-space-y-4">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100">
              <div>
                <h2 className="seller-type-text-base seller-type-font-bold seller-color-text-slate-900">Active Login Sessions ({activeSessions.length})</h2>
                <p className="seller-type-text-xs seller-color-text-slate-500">Devices currently signed into your MohallaShop store account</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveSessions(activeSessions.filter((s) => s.isCurrent));
                  setSaveMessage("Logged out of all other devices!");
                  setTimeout(() => setSaveMessage(null), 3000);
                }}
                className="seller-spacing-px-3 seller-spacing-py-1-5 seller-surface-rounded-lg seller-surface-border seller-color-border-rose-200 seller-color-text-rose-700 seller-hover-type-bg-rose-50 seller-color-text-11px seller-type-font-bold seller-interaction-transition-colors seller-interaction-cursor-pointer"
              >
                Revoke All Others
              </button>
            </div>

            <div className="seller-surface-divide-y seller-surface-divide-slate-100">
              {activeSessions.map((session) => (
                <div key={session.id} className="seller-spacing-py-3 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-gap-4">
                  <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3 seller-sizing-min-w-0">
                    <div className="seller-sizing-w-9 seller-sizing-h-9 seller-surface-rounded-xl seller-type-bg-slate-100 seller-color-text-slate-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-font-bold seller-type-text-sm seller-layout-shrink-0">
                      {session.device.includes("Phone") ? "📱" : "💻"}
                    </div>
                    <div className="seller-sizing-min-w-0">
                      <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                        <span className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">{session.device}</span>
                        {session.isCurrent && (
                          <span className="seller-spacing-px-2 seller-spacing-py-0-2 seller-surface-rounded-full seller-color-text-9px seller-type-font-black seller-type-bg-emerald-50 seller-color-text-emerald-700 seller-surface-border seller-color-border-emerald-200">
                            Current Device
                          </span>
                        )}
                      </div>
                      <div className="seller-color-text-11px seller-color-text-slate-500 seller-spacing-mt-0-5 seller-type-truncate">
                        {session.browser} · IP: {session.ip} · {session.location} · <span className="seller-type-font-medium seller-color-text-slate-700">{session.lastActive}</span>
                      </div>
                    </div>
                  </div>

                  {!session.isCurrent && (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(session.id)}
                      className="seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-lg seller-surface-border seller-color-border-slate-200 seller-color-text-slate-600 seller-hover-color-text-rose-600 seller-hover-color-border-rose-200 seller-type-text-xs seller-type-font-semibold seller-interaction-cursor-pointer seller-layout-shrink-0 seller-interaction-transition-colors"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="seller-spacing-pt-2 seller-layout-flex seller-layout-justify-between seller-layout-items-center seller-color-border-t seller-color-border-slate-100">
              <span className="seller-color-text-11px seller-color-text-slate-400">
                Suspect unauthorized activity? Change your password immediately.
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="seller-spacing-px-4 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-rose-50 seller-hover-type-bg-rose-100 seller-color-text-rose-700 seller-surface-border seller-color-border-rose-200 seller-type-text-xs seller-type-font-bold seller-interaction-transition-colors seller-interaction-cursor-pointer"
              >
                Sign Out of All Sessions
              </button>
            </div>
          </div>

          {/* Card 4: Security Alerts */}
          <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-spacing-p-5 seller-sm-spacing-p-6 seller-surface-shadow-2xs seller-spacing-space-y-3">
            <div className="seller-spacing-pb-2 seller-color-border-b seller-color-border-slate-100">
              <h2 className="seller-type-text-base seller-type-font-bold seller-color-text-slate-900">Security Alert Notifications</h2>
              <p className="seller-type-text-xs seller-color-text-slate-500">Stay informed about critical actions taken on your shop account</p>
            </div>

            <label className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-p-3 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-slate-50-50 seller-interaction-cursor-pointer">
              <div>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">New Device Login Alerts</div>
                <div className="seller-color-text-11px seller-color-text-slate-500">Send WhatsApp &amp; SMS alert whenever an unfamiliar browser logs in</div>
              </div>
              <input
                type="checkbox"
                checked={alertOnNewLogin}
                onChange={(e) => setAlertOnNewLogin(e.target.checked)}
                className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-rounded seller-color-border-slate-300 seller-color-text-5b21f5 seller-focus-surface-ring-5b21f5 seller-interaction-cursor-pointer"
              />
            </label>

            <label className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-p-3 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-slate-50-50 seller-interaction-cursor-pointer">
              <div>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">Payout Details Change Alert</div>
                <div className="seller-color-text-11px seller-color-text-slate-500">Immediate high-priority alert if bank account or UPI ID is updated</div>
              </div>
              <input
                type="checkbox"
                checked={alertOnBankChange}
                onChange={(e) => setAlertOnBankChange(e.target.checked)}
                className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-rounded seller-color-border-slate-300 seller-color-text-5b21f5 seller-focus-surface-ring-5b21f5 seller-interaction-cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}
      </div>

      {/* ── MOBILE-ONLY SETTINGS VIEW (STRICTLY SCOPED TO < 768px, md:hidden) ── */}
      <div className="seller-layout-block seller-md-layout-hidden seller-spacing-space-y-4">
        {/* Mobile Header */}
        <div>
          <h1 className="seller-color-text-xl seller-type-font-black seller-color-text-0f172a seller-type-tracking-tight">
            Store &amp; Account Settings
          </h1>
          <p className="seller-color-text-11px seller-color-text-slate-500 seller-spacing-mt-0-5">
            Manage shop profile, payouts and security
          </p>
        </div>

        {/* 4 Compact Summary Cards in 2-Column Grid */}
        <div className="seller-layout-grid seller-layout-grid-cols-2 seller-spacing-gap-2-5">
          {/* Card 1: Store Status */}
          <div className="seller-type-bg-white seller-spacing-p-3 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs">
            <span className="seller-color-text-10px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">Store Status</span>
            <div className="seller-type-text-base seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">Open</div>
            <div className="seller-color-text-9px seller-type-font-bold seller-color-text-emerald-600 seller-layout-flex seller-layout-items-center seller-spacing-gap-1 seller-spacing-mt-0-5">
              <span className="seller-sizing-w-1-5 seller-sizing-h-1-5 seller-surface-rounded-full seller-type-bg-emerald-500 seller-interaction-animate-pulse" />
              <span>Accepting orders</span>
            </div>
          </div>

          {/* Card 2: Business Category */}
          <div className="seller-type-bg-white seller-spacing-p-3 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs">
            <span className="seller-color-text-10px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">Category</span>
            <div className="seller-type-text-xs seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-type-truncate seller-spacing-mt-0-5">
              {seller.category || "Grocery & Staples"}
            </div>
            <div className="seller-color-text-9px seller-color-text-slate-400 seller-spacing-mt-0-5">Primary Trade</div>
          </div>

          {/* Card 3: Operating Hours */}
          <div className="seller-type-bg-white seller-spacing-p-3 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs">
            <span className="seller-color-text-10px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">Hours</span>
            <div className="seller-type-text-xs seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">8:00 AM - 10:00 PM</div>
            <div className="seller-color-text-9px seller-color-text-slate-400 seller-spacing-mt-0-5">Everyday open</div>
          </div>

          {/* Card 4: Service Radius */}
          <div className="seller-type-bg-white seller-spacing-p-3 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80 seller-surface-shadow-2xs">
            <span className="seller-color-text-10px seller-type-font-semibold seller-color-text-slate-500 seller-layout-block seller-type-leading-tight">Service Area</span>
            <div className="seller-type-text-base seller-type-font-black seller-color-text-slate-900 seller-type-tracking-tight seller-spacing-mt-0-5">3 km</div>
            <div className="seller-color-text-9px seller-color-text-slate-400 seller-spacing-mt-0-5">Delivery &amp; Pickup</div>
          </div>
        </div>

        {/* ── CARD GROUP 1: STORE & HOURS ── */}
        <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-layout-overflow-hidden">
          <div className="seller-spacing-p-3-5 seller-type-bg-slate-50-70 seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <span className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900 seller-type-uppercase seller-type-tracking-wide">
              Store Profile &amp; Hours
            </span>
          </div>

          <div className="seller-surface-divide-y seller-surface-divide-slate-100">
            <div
              onClick={() => setMobileExpandedSection(mobileExpandedSection === "profile" ? null : "profile")}
              className="seller-spacing-p-3-5 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-interaction-cursor-pointer seller-hover-type-bg-slate-50-50"
            >
              <div>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">
                  {seller.display_name || seller.store_name || "Store Profile"}
                </div>
                <div className="seller-color-text-11px seller-color-text-slate-500 seller-spacing-mt-0-5">
                  {seller.mobile || "6263266817"} · {seller.category || "Grocery & Staples"}
                </div>
              </div>
              <span className="seller-color-text-slate-400 seller-type-text-sm seller-type-font-bold">
                {mobileExpandedSection === "profile" ? "▲" : "▼"}
              </span>
            </div>

            {mobileExpandedSection === "profile" && (
              <div className="seller-spacing-p-3-5 seller-type-bg-slate-50-40 seller-type-text-xs seller-spacing-space-y-2-5">
                <div>
                  <span className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-400 seller-type-uppercase">Owner Name</span>
                  <div className="seller-type-font-semibold seller-color-text-slate-800">{seller.full_name || "Bhanu Pratap"}</div>
                </div>
                <div>
                  <span className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-400 seller-type-uppercase">Store Address</span>
                  <div className="seller-type-font-semibold seller-color-text-slate-800">{seller.address || "Main Market, Station Road, Morena"}</div>
                </div>
                <div>
                  <span className="seller-color-text-10px seller-type-font-bold seller-color-text-slate-400 seller-type-uppercase">UPI Payout ID</span>
                  <div className="seller-type-font-semibold seller-color-text-slate-800">{upiId}</div>
                </div>
              </div>
            )}

            <div
              onClick={() => setMobileExpandedSection(mobileExpandedSection === "hours" ? null : "hours")}
              className="seller-spacing-p-3-5 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-interaction-cursor-pointer seller-hover-type-bg-slate-50-50"
            >
              <div>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">Weekly Schedule</div>
                <div className="seller-color-text-11px seller-color-text-slate-500 seller-spacing-mt-0-5">8:00 AM to 10:00 PM (Monday - Sunday)</div>
              </div>
              <span className="seller-color-text-slate-400 seller-type-text-sm seller-type-font-bold">
                {mobileExpandedSection === "hours" ? "▲" : "▼"}
              </span>
            </div>

            {mobileExpandedSection === "hours" && (
              <div className="seller-spacing-p-3-5 seller-type-bg-slate-50-40 seller-type-text-xs seller-spacing-space-y-2">
                {businessHours.map((h) => (
                  <div key={h.day} className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-py-1 seller-color-border-b seller-color-border-slate-100 seller-last-surface-border-0">
                    <span className="seller-type-font-semibold seller-color-text-slate-700">{h.day}</span>
                    <span className="seller-color-text-slate-500">{h.open} - {h.close}</span>
                    <span className="seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-9px seller-type-font-bold seller-type-bg-emerald-50 seller-color-text-emerald-700">Open</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── CARD GROUP 2: BANK & PAYOUTS ── */}
        <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-layout-overflow-hidden">
          <div className="seller-spacing-p-3-5 seller-type-bg-slate-50-70 seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <span className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900 seller-type-uppercase seller-type-tracking-wide">
              Bank &amp; Settlement Account
            </span>
          </div>

          <div className="seller-spacing-p-3-5 seller-spacing-space-y-2 seller-type-text-xs">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
              <span className="seller-color-text-slate-500">Bank Name</span>
              <span className="seller-type-font-bold seller-color-text-slate-800">{bankName}</span>
            </div>
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
              <span className="seller-color-text-slate-500">Account Number</span>
              <span className="seller-type-font-bold seller-color-text-slate-800">{accountNumber}</span>
            </div>
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
              <span className="seller-color-text-slate-500">IFSC Code</span>
              <span className="seller-type-font-bold seller-color-text-slate-800">{ifscCode}</span>
            </div>
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between">
              <span className="seller-color-text-slate-500">Settlement Cycle</span>
              <span className="seller-type-font-bold seller-color-text-emerald-700">Weekly (Every Wednesday)</span>
            </div>
          </div>
        </div>

        {/* ── CARD GROUP 3: STAFF MEMBERS ── */}
        <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-layout-overflow-hidden">
          <div className="seller-spacing-p-3-5 seller-type-bg-slate-50-70 seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <span className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900 seller-type-uppercase seller-type-tracking-wide">
              Staff &amp; Permissions ({activeStaffCount})
            </span>
            <button
              type="button"
              onClick={() => setShowAddStaffModal(true)}
              className="seller-color-text-5b21f5 seller-type-text-xs seller-type-font-bold seller-interaction-cursor-pointer"
            >
              + Add Staff
            </button>
          </div>

          <div className="seller-surface-divide-y seller-surface-divide-slate-100">
            {staffList.map((staff) => (
              <div key={staff.id} className="seller-spacing-p-3-5 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
                <div>
                  <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">{staff.name}</div>
                  <div className="seller-color-text-11px seller-color-text-slate-500 seller-spacing-mt-0-5">{staff.role} · {staff.phone}</div>
                </div>
                <span className={`seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-9px seller-type-font-bold ${
                  staff.status === "active" ? "seller-type-bg-emerald-50 seller-color-text-emerald-700" : "seller-type-bg-slate-100 seller-color-text-slate-600"
                }`}>
                  {staff.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── CARD GROUP 4: SECURITY & SESSIONS ── */}
        <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-layout-overflow-hidden">
          <div className="seller-spacing-p-3-5 seller-type-bg-slate-50-70 seller-color-border-b seller-color-border-slate-100 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
            <span className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900 seller-type-uppercase seller-type-tracking-wide">
              Security &amp; Login
            </span>
          </div>

          <div className="seller-surface-divide-y seller-surface-divide-slate-100">
            {/* 2FA Toggle */}
            <div className="seller-spacing-p-3-5 seller-layout-flex seller-layout-items-center seller-layout-justify-between">
              <div>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">Two-Factor Authentication</div>
                <div className="seller-color-text-11px seller-color-text-slate-500">Require OTP on sign-in</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsTwoFactorEnabled(!isTwoFactorEnabled);
                  setSaveMessage(isTwoFactorEnabled ? "2FA disabled" : "2FA enabled!");
                  setTimeout(() => setSaveMessage(null), 3000);
                }}
                className={`seller-layout-relative seller-layout-inline-flex seller-sizing-h-5 seller-sizing-w-10 seller-layout-shrink-0 seller-interaction-cursor-pointer seller-surface-rounded-full seller-surface-border-2 seller-color-border-transparent seller-interaction-transition-colors seller-interaction-duration-200 seller-interaction-ease-in-out ${
                  isTwoFactorEnabled ? "seller-type-bg-5b21f5" : "seller-type-bg-slate-300"
                }`}
              >
                <span
                  className={`seller-interaction-pointer-events-none seller-layout-inline-block seller-sizing-h-4 seller-sizing-w-4 seller-surface-rounded-full seller-type-bg-white seller-surface-shadow-md seller-interaction-transform seller-surface-ring-0 seller-interaction-transition seller-interaction-duration-200 seller-interaction-ease-in-out ${
                    isTwoFactorEnabled ? "seller-interaction-translate-x-5" : "seller-interaction-translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Change Password Expander */}
            <div className="seller-spacing-p-3-5">
              <div
                onClick={() => setMobileExpandedSection(mobileExpandedSection === "password" ? null : "password")}
                className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-interaction-cursor-pointer"
              >
                <div>
                  <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">Change Password</div>
                  <div className="seller-color-text-11px seller-color-text-slate-500">Update merchant portal access code</div>
                </div>
                <span className="seller-color-text-slate-400 seller-type-text-sm seller-type-font-bold">
                  {mobileExpandedSection === "password" ? "▲" : "▼"}
                </span>
              </div>

              {mobileExpandedSection === "password" && (
                <form onSubmit={handleUpdatePassword} className="seller-spacing-mt-3 seller-spacing-space-y-2-5 seller-spacing-pt-2 seller-color-border-t seller-color-border-slate-100">
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current Password"
                    className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white"
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New Password (min 6 chars)"
                    className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white"
                  />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm New Password"
                    className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white"
                  />
                  <button
                    type="submit"
                    className="seller-sizing-w-full seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-color-text-white seller-type-text-xs seller-type-font-bold seller-surface-shadow-xs seller-interaction-cursor-pointer"
                  >
                    Save New Password
                  </button>
                </form>
              )}
            </div>

            {/* Active Sessions List */}
            <div className="seller-spacing-p-3-5 seller-spacing-space-y-2">
              <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">Active Login Devices ({activeSessions.length})</div>
              {activeSessions.map((session) => (
                <div key={session.id} className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-type-text-xs seller-spacing-py-1 seller-color-border-b seller-color-border-slate-100 seller-last-surface-border-0">
                  <div className="seller-sizing-min-w-0">
                    <div className="seller-type-font-semibold seller-color-text-slate-800 seller-type-truncate">{session.device}</div>
                    <div className="seller-color-text-10px seller-color-text-slate-400 seller-type-truncate">{session.location} · {session.lastActive}</div>
                  </div>
                  {session.isCurrent ? (
                    <span className="seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-full seller-color-text-9px seller-type-font-bold seller-type-bg-emerald-50 seller-color-text-emerald-700">
                      This Device
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(session.id)}
                      className="seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded seller-color-text-10px seller-type-font-bold seller-color-text-rose-600 seller-surface-border seller-color-border-rose-200 seller-interaction-cursor-pointer"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── CARD GROUP 5: NOTIFICATIONS ── */}
        <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-layout-overflow-hidden">
          <div className="seller-spacing-p-3-5 seller-type-bg-slate-50-70 seller-color-border-b seller-color-border-slate-100">
            <span className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900 seller-type-uppercase seller-type-tracking-wide">
              Alert Preferences
            </span>
          </div>

          <div className="seller-surface-divide-y seller-surface-divide-slate-100 seller-spacing-p-3-5 seller-spacing-space-y-3">
            <label className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-interaction-cursor-pointer">
              <div>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">WhatsApp Order Alerts</div>
                <div className="seller-color-text-11px seller-color-text-slate-500">Instant ping for new customer orders</div>
              </div>
              <input
                type="checkbox"
                checked={orderWhatsapp}
                onChange={(e) => setOrderWhatsapp(e.target.checked)}
                className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-rounded seller-color-text-5b21f5 seller-interaction-cursor-pointer"
              />
            </label>

            <label className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-interaction-cursor-pointer seller-spacing-pt-3">
              <div>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">Low Stock Push Alerts</div>
                <div className="seller-color-text-11px seller-color-text-slate-500">Notification when inventory &lt; 10 units</div>
              </div>
              <input
                type="checkbox"
                checked={stockAlerts}
                onChange={(e) => setStockAlerts(e.target.checked)}
                className="seller-sizing-w-4 seller-sizing-h-4 seller-surface-rounded seller-color-text-5b21f5 seller-interaction-cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* ── CARD GROUP 6: DANGER ZONE / SIGN OUT ── */}
        <div className="seller-spacing-pt-2">
          <button
            type="button"
            onClick={onLogout}
            className="seller-sizing-w-full seller-spacing-py-3 seller-surface-rounded-2xl seller-type-bg-rose-50 seller-hover-type-bg-rose-100 seller-color-text-rose-700 seller-surface-border seller-color-border-rose-200 seller-type-text-xs seller-type-font-bold seller-interaction-transition-colors seller-interaction-cursor-pointer seller-color-text-center"
          >
            Sign Out of Store
          </button>
        </div>
      </div>

      {/* Add Staff Modal */}
      {showAddStaffModal && (
        <div className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-50 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-p-4 seller-type-bg-black-60 seller-effect-backdrop-blur-xs seller-animation-fade-in-36626c">
          <div className="seller-type-bg-white seller-surface-rounded-3xl seller-sizing-w-full seller-sizing-max-w-md seller-surface-shadow-2xl seller-surface-border seller-color-border-slate-200 seller-spacing-p-6 seller-spacing-space-y-4">
            <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-spacing-pb-3 seller-color-border-b seller-color-border-slate-100">
              <h3 className="seller-type-font-bold seller-type-text-sm seller-color-text-slate-900">Invite New Staff Member</h3>
              <button
                type="button"
                onClick={() => setShowAddStaffModal(false)}
                className="seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-full seller-type-bg-slate-100 seller-hover-type-bg-slate-200 seller-type-text-xs seller-type-font-bold seller-color-text-slate-600 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-interaction-cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="seller-spacing-space-y-3-5 seller-type-text-xs">
              <div>
                <label className="seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">Full Name *</label>
                <input
                  type="text"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="e.g. Rahul Singh"
                  required
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-300 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                />
              </div>

              <div>
                <label className="seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  value={newStaffPhone}
                  onChange={(e) => setNewStaffPhone(e.target.value)}
                  placeholder="9876543210"
                  required
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-300 seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                />
              </div>

              <div>
                <label className="seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">Assigned Role</label>
                <select
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as any)}
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-300 seller-type-bg-white seller-focus-surface-outline-none seller-focus-color-border-5b21f5"
                >
                  <option value="MANAGER">Store Manager (Orders + Inventory)</option>
                  <option value="ORDER_STAFF">Order Staff (Fulfill &amp; Dispatch)</option>
                  <option value="INVENTORY_STAFF">Inventory Staff (Stock updates only)</option>
                </select>
              </div>

              <div className="seller-spacing-pt-2 seller-layout-flex seller-layout-justify-end seller-spacing-gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddStaffModal(false)}
                  className="seller-spacing-px-4 seller-spacing-py-2 seller-color-text-slate-600 seller-type-font-semibold seller-interaction-cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="seller-spacing-px-5 seller-spacing-py-2 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-bold seller-surface-shadow-xs seller-interaction-cursor-pointer"
                >
                  Add Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
