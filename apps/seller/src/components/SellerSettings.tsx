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
    <div className="w-full max-w-[1560px] space-y-4 text-[#0F172A] font-sans">
      {saveMessage && (
        <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs font-semibold text-[#4C1D95] shadow-2xs animate-fadeIn">
          ✓ {saveMessage}
        </div>
      )}

      {/* ── DESKTOP & TABLET VIEW (UNCHANGED HIERARCHY, STRICT ISOLATION >= 768px) ── */}
      <div className="hidden md:block space-y-4">
        {/* ── 1. HEADER (Image 5 Exact) ── */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
            Store &amp; Account Settings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure your shop profile, business details, bank account, staff access and more.
          </p>
        </div>

        {/* ── 2. 5 COMPACT SUMMARY CARDS (Image 5 Exact) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Store Status */}
        <div
          onClick={() => setActiveSubTab("store")}
          className={`bg-white p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:shadow-xs flex items-center gap-3.5 ${
            activeSubTab === "store" ? "border-emerald-500 ring-2 ring-emerald-500/10 bg-emerald-50/15" : "border-slate-200/80 hover:border-emerald-300"
          }`}
          title="Store Status"
        >
          <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-emerald-600 flex items-center justify-center text-lg shrink-0">
            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 block leading-tight">
              Store Status
            </span>
            <div className="text-lg font-black text-slate-900 tracking-tight mt-0.5">
              Open
            </div>
            <div className="text-[10px] font-bold text-emerald-600 flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Accepting orders</span>
            </div>
          </div>
        </div>

        {/* Card 2: Business Category */}
        <div
          onClick={() => setActiveSubTab("store")}
          className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-blue-300 transition-all"
          title="Business Category"
        >
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center text-lg shrink-0">
            <svg className="w-5 h-5 text-[#2563EB]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 block leading-tight">
              Business Category
            </span>
            <div className="text-base font-black text-slate-900 tracking-tight truncate mt-0.5">
              {seller.category || "Grocery & Staples"}
            </div>
            <div className="text-[10px] font-medium text-slate-500 mt-0.5">
              Main category
            </div>
          </div>
        </div>

        {/* Card 3: Operating Hours */}
        <div
          onClick={() => setActiveSubTab("hours")}
          className={`bg-white p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:shadow-xs flex items-center gap-3.5 ${
            activeSubTab === "hours" ? "border-amber-500 ring-2 ring-amber-500/10 bg-amber-50/15" : "border-slate-200/80 hover:border-amber-300"
          }`}
          title="Operating Hours"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-amber-600 flex items-center justify-center text-lg shrink-0">
            <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" strokeWidth="2" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 7v5l3 3" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 block leading-tight">
              Operating Hours
            </span>
            <div className="text-sm font-black text-slate-900 tracking-tight truncate mt-0.5">
              8:00 AM - 10:00 PM
            </div>
            <div className="text-[10px] font-medium text-slate-500 mt-0.5">
              Everyday
            </div>
          </div>
        </div>

        {/* Card 4: Service Area */}
        <div
          onClick={() => setActiveSubTab("store")}
          className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-xs flex items-center gap-3.5 cursor-pointer hover:border-rose-300 transition-all"
          title="Service Area"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FFE4E6] text-rose-600 flex items-center justify-center text-lg shrink-0">
            <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 block leading-tight">
              Service Area
            </span>
            <div className="text-lg font-black text-slate-900 tracking-tight mt-0.5">
              3 km
            </div>
            <div className="text-[10px] font-medium text-slate-500 mt-0.5">
              Delivery &amp; pickup
            </div>
          </div>
        </div>

        {/* Card 5: Staff Members */}
        <div
          onClick={() => setActiveSubTab("staff")}
          className={`bg-white p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer shadow-2xs hover:shadow-xs flex items-center gap-3.5 ${
            activeSubTab === "staff" ? "border-purple-500 ring-2 ring-purple-500/10 bg-purple-50/15" : "border-slate-200/80 hover:border-purple-300"
          }`}
          title="Staff Members"
        >
          <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#7C3AED] flex items-center justify-center text-lg shrink-0">
            <svg className="w-5 h-5 text-[#7C3AED]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-slate-500 block leading-tight">
              Staff Members
            </span>
            <div className="text-lg font-black text-slate-900 tracking-tight mt-0.5">
              {activeStaffCount}
            </div>
            <div className="text-[10px] font-medium text-slate-500 mt-0.5">
              Active accounts
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. HORIZONTAL SETTINGS NAVIGATION TABS (Image 5 Exact) ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-1">
        {[
          {
            id: "store",
            label: "Store Profile",
            icon: (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            ),
          },
          {
            id: "owner",
            label: "Owner Profile",
            icon: (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            ),
          },
          {
            id: "staff",
            label: "Staff & Permissions",
            icon: (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            ),
          },
          {
            id: "bank",
            label: "Bank & Payouts",
            icon: (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
              </svg>
            ),
          },
          {
            id: "hours",
            label: "Business Hours",
            icon: (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" strokeWidth="2" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 7v5l3 3" />
              </svg>
            ),
          },
          {
            id: "notifications",
            label: "Notifications",
            icon: (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            ),
          },
          {
            id: "security",
            label: "Security",
            icon: (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-[#5B21F5] text-white shadow-2xs"
                  : "bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200/90"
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
        <form onSubmit={handleSaveSubTab} className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Owner Profile</h2>
              <p className="text-xs text-slate-500">Official contact and personal information of the merchant owner</p>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">Owner Full Name *</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5B21F5] font-medium"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">Mobile Number (Verified)</label>
              <input
                type="tel"
                value={mobile}
                disabled
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed font-medium"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Used for OTP logins and customer alerts</span>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-800 block mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="bhanu.kirana@gmail.com"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5B21F5] font-medium"
              />
            </div>
          </div>
        </form>
      )}

      {/* SUB TAB 3: STAFF & PERMISSIONS */}
      {activeSubTab === "staff" && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Staff Members &amp; Permissions</h2>
              <p className="text-xs text-slate-500">Manage team access for billing, order fulfillment, and stock updates</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddStaffModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <span>+ Invite Staff</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 font-bold bg-slate-50/50">
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Phone</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staffList.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-3 font-bold text-slate-900">{s.name}</td>
                    <td className="py-3 px-3 text-slate-600 font-mono text-[11px]">{s.phone}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-[#5B21F5] border border-purple-200">
                        {s.role}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        s.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                      }`}>
                        {s.status === "active" ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {s.role !== "OWNER" && (
                        <button
                          type="button"
                          onClick={() => handleToggleStaffStatus(s.id)}
                          className="text-[11px] font-bold text-purple-700 hover:underline cursor-pointer"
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
        <form onSubmit={handleSaveSubTab} className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Bank &amp; Payout Settings</h2>
              <p className="text-xs text-slate-500">Automated bank account settlement details for earnings</p>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save Bank Info"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">Bank Name *</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5B21F5] font-medium"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">Account Holder Name *</label>
              <input
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5B21F5] font-medium"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">Bank Account Number *</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5B21F5] font-mono text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-800 block mb-1">IFSC Code *</label>
              <input
                type="text"
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5B21F5] font-mono uppercase text-xs"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-800 block mb-1">Primary Settlement UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="bhanu@sbi"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5B21F5] font-mono text-xs"
              />
            </div>
          </div>
        </form>
      )}

      {/* SUB TAB 5: BUSINESS HOURS */}
      {activeSubTab === "hours" && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Weekly Business Hours</h2>
              <p className="text-xs text-slate-500">Configure your store opening and closing times for each day of the week</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSaveMessage("Business hours updated!");
                setTimeout(() => setSaveMessage(null), 3000);
              }}
              className="px-5 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              Save Hours
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {businessHours.map((h, idx) => (
              <div key={h.day} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                <span className="font-bold text-slate-800 w-28">{h.day}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={h.open}
                    onChange={(e) => {
                      const updated = [...businessHours];
                      updated[idx].open = e.target.value;
                      setBusinessHours(updated);
                    }}
                    disabled={!h.isOpen}
                    className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white disabled:opacity-40 w-24 text-center font-medium"
                  />
                  <span className="text-slate-400">to</span>
                  <input
                    type="text"
                    value={h.close}
                    onChange={(e) => {
                      const updated = [...businessHours];
                      updated[idx].close = e.target.value;
                      setBusinessHours(updated);
                    }}
                    disabled={!h.isOpen}
                    className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white disabled:opacity-40 w-24 text-center font-medium"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const updated = [...businessHours];
                    updated[idx].isOpen = !updated[idx].isOpen;
                    setBusinessHours(updated);
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                    h.isOpen ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"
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
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Notification Preferences</h2>
            <p className="text-xs text-slate-500">Choose how and when you receive order alerts and inventory reminders</p>
          </div>

          <div className="space-y-3 pt-1">
            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-900">WhatsApp Order Alerts</div>
                <div className="text-[11px] text-slate-500">Receive instant WhatsApp alerts as soon as customer places an order</div>
              </div>
              <input
                type="checkbox"
                checked={orderWhatsapp}
                onChange={(e) => setOrderWhatsapp(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#5B21F5] focus:ring-[#5B21F5] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-900">Low Stock Push Alerts</div>
                <div className="text-[11px] text-slate-500">Get notified when any product stock drops below 10 units</div>
              </div>
              <input
                type="checkbox"
                checked={stockAlerts}
                onChange={(e) => setStockAlerts(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#5B21F5] focus:ring-[#5B21F5] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-900">Daily Sales Summary Email</div>
                <div className="text-[11px] text-slate-500">Receive nightly summary of total orders, revenue and payouts</div>
              </div>
              <input
                type="checkbox"
                checked={dailySummary}
                onChange={(e) => setDailySummary(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#5B21F5] focus:ring-[#5B21F5] cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}

      {/* SUB TAB 7: SECURITY */}
      {activeSubTab === "security" && (
        <div className="space-y-4">
          {/* Card 1: Two-Factor Authentication (2FA) */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>Two-Factor Authentication (2FA)</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                    Recommended
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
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
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                  isTwoFactorEnabled ? "bg-[#5B21F5]" : "bg-slate-300"
                }`}
                title="Toggle 2FA"
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-md transform ring-0 transition duration-200 ease-in-out ${
                    isTwoFactorEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
            <div className="pt-3 text-xs text-slate-600 flex items-center gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>
                Active status: {isTwoFactorEnabled ? "OTP is required for all new devices" : "Only mobile password required"}
              </span>
            </div>
          </div>

          {/* Card 2: Change Password */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs">
            <div className="pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Change Merchant Password</h2>
              <p className="text-xs text-slate-500">Ensure your password is strong and updated periodically</p>
            </div>

            {passwordStatus && (
              <div
                className={`mt-3 p-3 rounded-xl text-xs font-semibold ${
                  passwordStatus.includes("successfully")
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-rose-50 text-rose-800 border border-rose-200"
                }`}
              >
                {passwordStatus}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Current Password *</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#5B21F5] bg-white font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">New Password *</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#5B21F5] bg-white font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password *</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#5B21F5] bg-white font-medium"
                />
              </div>
              <div className="sm:col-span-3 flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>

          {/* Card 3: Active Login Sessions */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Active Login Sessions ({activeSessions.length})</h2>
                <p className="text-xs text-slate-500">Devices currently signed into your MohallaShop store account</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveSessions(activeSessions.filter((s) => s.isCurrent));
                  setSaveMessage("Logged out of all other devices!");
                  setTimeout(() => setSaveMessage(null), 3000);
                }}
                className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-[11px] font-bold transition-colors cursor-pointer"
              >
                Revoke All Others
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {activeSessions.map((session) => (
                <div key={session.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-sm shrink-0">
                      {session.device.includes("Phone") ? "📱" : "💻"}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{session.device}</span>
                        {session.isCurrent && (
                          <span className="px-2 py-0.2 rounded-full text-[9px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Current Device
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {session.browser} · IP: {session.ip} · {session.location} · <span className="font-medium text-slate-700">{session.lastActive}</span>
                      </div>
                    </div>
                  </div>

                  {!session.isCurrent && (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(session.id)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 text-xs font-semibold cursor-pointer shrink-0 transition-colors"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-between items-center border-t border-slate-100">
              <span className="text-[11px] text-slate-400">
                Suspect unauthorized activity? Change your password immediately.
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
              >
                Sign Out of All Sessions
              </button>
            </div>
          </div>

          {/* Card 4: Security Alerts */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-3">
            <div className="pb-2 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Security Alert Notifications</h2>
              <p className="text-xs text-slate-500">Stay informed about critical actions taken on your shop account</p>
            </div>

            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-900">New Device Login Alerts</div>
                <div className="text-[11px] text-slate-500">Send WhatsApp &amp; SMS alert whenever an unfamiliar browser logs in</div>
              </div>
              <input
                type="checkbox"
                checked={alertOnNewLogin}
                onChange={(e) => setAlertOnNewLogin(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#5B21F5] focus:ring-[#5B21F5] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-900">Payout Details Change Alert</div>
                <div className="text-[11px] text-slate-500">Immediate high-priority alert if bank account or UPI ID is updated</div>
              </div>
              <input
                type="checkbox"
                checked={alertOnBankChange}
                onChange={(e) => setAlertOnBankChange(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#5B21F5] focus:ring-[#5B21F5] cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}
      </div>

      {/* ── MOBILE-ONLY SETTINGS VIEW (STRICTLY SCOPED TO < 768px, md:hidden) ── */}
      <div className="block md:hidden space-y-4">
        {/* Mobile Header */}
        <div>
          <h1 className="text-xl font-black text-[#0F172A] tracking-tight">
            Store &amp; Account Settings
          </h1>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Manage shop profile, payouts and security
          </p>
        </div>

        {/* 4 Compact Summary Cards in 2-Column Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Card 1: Store Status */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
            <span className="text-[10px] font-semibold text-slate-500 block leading-tight">Store Status</span>
            <div className="text-base font-black text-slate-900 tracking-tight mt-0.5">Open</div>
            <div className="text-[9px] font-bold text-emerald-600 flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Accepting orders</span>
            </div>
          </div>

          {/* Card 2: Business Category */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
            <span className="text-[10px] font-semibold text-slate-500 block leading-tight">Category</span>
            <div className="text-xs font-black text-slate-900 tracking-tight truncate mt-0.5">
              {seller.category || "Grocery & Staples"}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">Primary Trade</div>
          </div>

          {/* Card 3: Operating Hours */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
            <span className="text-[10px] font-semibold text-slate-500 block leading-tight">Hours</span>
            <div className="text-xs font-black text-slate-900 tracking-tight mt-0.5">8:00 AM - 10:00 PM</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Everyday open</div>
          </div>

          {/* Card 4: Service Radius */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
            <span className="text-[10px] font-semibold text-slate-500 block leading-tight">Service Area</span>
            <div className="text-base font-black text-slate-900 tracking-tight mt-0.5">3 km</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Delivery &amp; Pickup</div>
          </div>
        </div>

        {/* ── CARD GROUP 1: STORE & HOURS ── */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-3.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Store Profile &amp; Hours
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            <div
              onClick={() => setMobileExpandedSection(mobileExpandedSection === "profile" ? null : "profile")}
              className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-50/50"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {seller.display_name || seller.store_name || "Store Profile"}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {seller.mobile || "6263266817"} · {seller.category || "Grocery & Staples"}
                </div>
              </div>
              <span className="text-slate-400 text-sm font-bold">
                {mobileExpandedSection === "profile" ? "▲" : "▼"}
              </span>
            </div>

            {mobileExpandedSection === "profile" && (
              <div className="p-3.5 bg-slate-50/40 text-xs space-y-2.5">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Owner Name</span>
                  <div className="font-semibold text-slate-800">{seller.full_name || "Bhanu Pratap"}</div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Store Address</span>
                  <div className="font-semibold text-slate-800">{seller.address || "Main Market, Station Road, Morena"}</div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">UPI Payout ID</span>
                  <div className="font-semibold text-slate-800">{upiId}</div>
                </div>
              </div>
            )}

            <div
              onClick={() => setMobileExpandedSection(mobileExpandedSection === "hours" ? null : "hours")}
              className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-50/50"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">Weekly Schedule</div>
                <div className="text-[11px] text-slate-500 mt-0.5">8:00 AM to 10:00 PM (Monday - Sunday)</div>
              </div>
              <span className="text-slate-400 text-sm font-bold">
                {mobileExpandedSection === "hours" ? "▲" : "▼"}
              </span>
            </div>

            {mobileExpandedSection === "hours" && (
              <div className="p-3.5 bg-slate-50/40 text-xs space-y-2">
                {businessHours.map((h) => (
                  <div key={h.day} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                    <span className="font-semibold text-slate-700">{h.day}</span>
                    <span className="text-slate-500">{h.open} - {h.close}</span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700">Open</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── CARD GROUP 2: BANK & PAYOUTS ── */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-3.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Bank &amp; Settlement Account
            </span>
          </div>

          <div className="p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Bank Name</span>
              <span className="font-bold text-slate-800">{bankName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Account Number</span>
              <span className="font-bold text-slate-800">{accountNumber}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">IFSC Code</span>
              <span className="font-bold text-slate-800">{ifscCode}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Settlement Cycle</span>
              <span className="font-bold text-emerald-700">Weekly (Every Wednesday)</span>
            </div>
          </div>
        </div>

        {/* ── CARD GROUP 3: STAFF MEMBERS ── */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-3.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Staff &amp; Permissions ({activeStaffCount})
            </span>
            <button
              type="button"
              onClick={() => setShowAddStaffModal(true)}
              className="text-[#5B21F5] text-xs font-bold cursor-pointer"
            >
              + Add Staff
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {staffList.map((staff) => (
              <div key={staff.id} className="p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900">{staff.name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{staff.role} · {staff.phone}</div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                  staff.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                }`}>
                  {staff.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── CARD GROUP 4: SECURITY & SESSIONS ── */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-3.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Security &amp; Login
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {/* 2FA Toggle */}
            <div className="p-3.5 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-900">Two-Factor Authentication</div>
                <div className="text-[11px] text-slate-500">Require OTP on sign-in</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsTwoFactorEnabled(!isTwoFactorEnabled);
                  setSaveMessage(isTwoFactorEnabled ? "2FA disabled" : "2FA enabled!");
                  setTimeout(() => setSaveMessage(null), 3000);
                }}
                className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                  isTwoFactorEnabled ? "bg-[#5B21F5]" : "bg-slate-300"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-md transform ring-0 transition duration-200 ease-in-out ${
                    isTwoFactorEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Change Password Expander */}
            <div className="p-3.5">
              <div
                onClick={() => setMobileExpandedSection(mobileExpandedSection === "password" ? null : "password")}
                className="flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900">Change Password</div>
                  <div className="text-[11px] text-slate-500">Update merchant portal access code</div>
                </div>
                <span className="text-slate-400 text-sm font-bold">
                  {mobileExpandedSection === "password" ? "▲" : "▼"}
                </span>
              </div>

              {mobileExpandedSection === "password" && (
                <form onSubmit={handleUpdatePassword} className="mt-3 space-y-2.5 pt-2 border-t border-slate-100">
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current Password"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New Password (min 6 chars)"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm New Password"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-[#5B21F5] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    Save New Password
                  </button>
                </form>
              )}
            </div>

            {/* Active Sessions List */}
            <div className="p-3.5 space-y-2">
              <div className="text-xs font-bold text-slate-900">Active Login Devices ({activeSessions.length})</div>
              {activeSessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-0">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-800 truncate">{session.device}</div>
                    <div className="text-[10px] text-slate-400 truncate">{session.location} · {session.lastActive}</div>
                  </div>
                  {session.isCurrent ? (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700">
                      This Device
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(session.id)}
                      className="px-2 py-0.5 rounded text-[10px] font-bold text-rose-600 border border-rose-200 cursor-pointer"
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
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-3.5 bg-slate-50/70 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Alert Preferences
            </span>
          </div>

          <div className="divide-y divide-slate-100 p-3.5 space-y-3">
            <label className="flex items-center justify-between cursor-pointer">
              <div>
                <div className="text-xs font-bold text-slate-900">WhatsApp Order Alerts</div>
                <div className="text-[11px] text-slate-500">Instant ping for new customer orders</div>
              </div>
              <input
                type="checkbox"
                checked={orderWhatsapp}
                onChange={(e) => setOrderWhatsapp(e.target.checked)}
                className="w-4 h-4 rounded text-[#5B21F5] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer pt-3">
              <div>
                <div className="text-xs font-bold text-slate-900">Low Stock Push Alerts</div>
                <div className="text-[11px] text-slate-500">Notification when inventory &lt; 10 units</div>
              </div>
              <input
                type="checkbox"
                checked={stockAlerts}
                onChange={(e) => setStockAlerts(e.target.checked)}
                className="w-4 h-4 rounded text-[#5B21F5] cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* ── CARD GROUP 6: DANGER ZONE / SIGN OUT ── */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onLogout}
            className="w-full py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors cursor-pointer text-center"
          >
            Sign Out of Store
          </button>
        </div>
      </div>

      {/* Add Staff Modal */}
      {showAddStaffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">Invite New Staff Member</h3>
              <button
                type="button"
                onClick={() => setShowAddStaffModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-800 block mb-1">Full Name *</label>
                <input
                  type="text"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="e.g. Rahul Singh"
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-[#5B21F5]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  value={newStaffPhone}
                  onChange={(e) => setNewStaffPhone(e.target.value)}
                  placeholder="9876543210"
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-[#5B21F5]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Assigned Role</label>
                <select
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as any)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:border-[#5B21F5]"
                >
                  <option value="MANAGER">Store Manager (Orders + Inventory)</option>
                  <option value="ORDER_STAFF">Order Staff (Fulfill &amp; Dispatch)</option>
                  <option value="INVENTORY_STAFF">Inventory Staff (Stock updates only)</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddStaffModal(false)}
                  className="px-4 py-2 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold shadow-xs cursor-pointer"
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
