import React, { useState } from "react";
import type { Seller } from "@seller/types/seller";
import { updateSellerStore } from "@seller/lib/sellerApi";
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
    <div className="sellersellersettings__container-001">
      {saveMessage && (
        <div className="sellersellersettings__container-002 animate-fadeIn">
          ✓ {saveMessage}
        </div>
      )}

      {/* ── DESKTOP & TABLET VIEW (UNCHANGED HIERARCHY, STRICT ISOLATION >= 768px) ── */}
      <div className="sellersellersettings__container-003">
        {/* ── 1. HEADER (Image 5 Exact) ── */}
        <div>
          <h1 className="sellersellersettings__heading-001">
            Store &amp; Account Settings
          </h1>
          <p className="sellersellersettings__copy-001">
            Configure your shop profile, business details, bank account, staff access and more.
          </p>
        </div>

        {/* ── 2. 5 COMPACT SUMMARY CARDS (Image 5 Exact) ── */}
      <div className="sellersellersettings__grid-001">
        {/* Card 1: Store Status */}
        <div
          onClick={() => setActiveSubTab("store")}
          className={`sellersellersettings__card-001 ${
            activeSubTab === "store" ? "sellersellersettings__container-004" : "sellersellersettings__container-005"
          }`}
          title="Store Status"
        >
          <div className="sellersellersettings__layout-001">
            <svg className="sellersellersettings__icon-001" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div className="sellersellersettings__container-006">
            <span className="sellersellersettings__text-001">
              Store Status
            </span>
            <div className="sellersellersettings__container-007">
              Open
            </div>
            <div className="sellersellersettings__layout-002">
              <span className="sellersellersettings__status-badge-001" />
              <span>Accepting orders</span>
            </div>
          </div>
        </div>

        {/* Card 2: Business Category */}
        <div
          onClick={() => setActiveSubTab("store")}
          className="sellersellersettings__card-002"
          title="Business Category"
        >
          <div className="sellersellersettings__layout-003">
            <svg className="sellersellersettings__icon-002" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="sellersellersettings__container-006">
            <span className="sellersellersettings__text-001">
              Business Category
            </span>
            <div className="sellersellersettings__container-008">
              {seller.category || "Grocery & Staples"}
            </div>
            <div className="sellersellersettings__container-009">
              Main category
            </div>
          </div>
        </div>

        {/* Card 3: Operating Hours */}
        <div
          onClick={() => setActiveSubTab("hours")}
          className={`sellersellersettings__card-001 ${
            activeSubTab === "hours" ? "sellersellersettings__container-010" : "sellersellersettings__container-011"
          }`}
          title="Operating Hours"
        >
          <div className="sellersellersettings__layout-004">
            <svg className="sellersellersettings__icon-003" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" strokeWidth="2" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 7v5l3 3" />
            </svg>
          </div>
          <div className="sellersellersettings__container-006">
            <span className="sellersellersettings__text-001">
              Operating Hours
            </span>
            <div className="sellersellersettings__container-012">
              8:00 AM - 10:00 PM
            </div>
            <div className="sellersellersettings__container-009">
              Everyday
            </div>
          </div>
        </div>

        {/* Card 4: Service Area */}
        <div
          onClick={() => setActiveSubTab("store")}
          className="sellersellersettings__card-003"
          title="Service Area"
        >
          <div className="sellersellersettings__layout-005">
            <svg className="sellersellersettings__icon-004" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div className="sellersellersettings__container-006">
            <span className="sellersellersettings__text-001">
              Service Area
            </span>
            <div className="sellersellersettings__container-007">
              3 km
            </div>
            <div className="sellersellersettings__container-009">
              Delivery &amp; pickup
            </div>
          </div>
        </div>

        {/* Card 5: Staff Members */}
        <div
          onClick={() => setActiveSubTab("staff")}
          className={`sellersellersettings__card-001 ${
            activeSubTab === "staff" ? "sellersellersettings__container-013" : "sellersellersettings__container-014"
          }`}
          title="Staff Members"
        >
          <div className="sellersellersettings__layout-006">
            <svg className="sellersellersettings__icon-005" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div className="sellersellersettings__container-006">
            <span className="sellersellersettings__text-001">
              Staff Members
            </span>
            <div className="sellersellersettings__container-007">
              {activeStaffCount}
            </div>
            <div className="sellersellersettings__container-009">
              Active accounts
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. HORIZONTAL SETTINGS NAVIGATION TABS (Image 5 Exact) ── */}
      <div className="sellersellersettings__layout-007">
        {[
          {
            id: "store",
            label: "Store Profile",
            icon: (
              <svg className="sellersellersettings__icon-006" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            ),
          },
          {
            id: "owner",
            label: "Owner Profile",
            icon: (
              <svg className="sellersellersettings__icon-006" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            ),
          },
          {
            id: "staff",
            label: "Staff & Permissions",
            icon: (
              <svg className="sellersellersettings__icon-006" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            ),
          },
          {
            id: "bank",
            label: "Bank & Payouts",
            icon: (
              <svg className="sellersellersettings__icon-006" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
              </svg>
            ),
          },
          {
            id: "hours",
            label: "Business Hours",
            icon: (
              <svg className="sellersellersettings__icon-006" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" strokeWidth="2" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 7v5l3 3" />
              </svg>
            ),
          },
          {
            id: "notifications",
            label: "Notifications",
            icon: (
              <svg className="sellersellersettings__icon-006" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            ),
          },
          {
            id: "security",
            label: "Security",
            icon: (
              <svg className="sellersellersettings__icon-006" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              className={`sellersellersettings__action-button-001 ${
                isActive
                  ? "sellersellersettings__action-button-002"
                  : "sellersellersettings__action-button-003"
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
        <form onSubmit={handleSaveSubTab} className="sellersellersettings__form-001">
          <div className="sellersellersettings__layout-008">
            <div>
              <h2 className="sellersellersettings__heading-002">Owner Profile</h2>
              <p className="sellersellersettings__copy-002">Official contact and personal information of the merchant owner</p>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="sellersellersettings__action-button-004"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>

          <div className="sellersellersettings__grid-002">
            <div>
              <label className="sellersellersettings__field-label-001">Owner Full Name *</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="sellersellersettings__form-field-001"
              />
            </div>

            <div>
              <label className="sellersellersettings__field-label-001">Mobile Number (Verified)</label>
              <input
                type="tel"
                value={mobile}
                disabled
                className="sellersellersettings__form-field-002"
              />
              <span className="sellersellersettings__text-002">Used for OTP logins and customer alerts</span>
            </div>

            <div className="sellersellersettings__container-015">
              <label className="sellersellersettings__field-label-001">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="bhanu.kirana@gmail.com"
                className="sellersellersettings__form-field-001"
              />
            </div>
          </div>
        </form>
      )}

      {/* SUB TAB 3: STAFF & PERMISSIONS */}
      {activeSubTab === "staff" && (
        <div className="sellersellersettings__card-004">
          <div className="sellersellersettings__layout-009">
            <div>
              <h2 className="sellersellersettings__heading-002">Staff Members &amp; Permissions</h2>
              <p className="sellersellersettings__copy-002">Manage team access for billing, order fulfillment, and stock updates</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddStaffModal(true)}
              className="sellersellersettings__action-button-005"
            >
              <span>+ Invite Staff</span>
            </button>
          </div>

          <div className="sellersellersettings__container-016">
            <table className="sellersellersettings__table-001">
              <thead>
                <tr className="sellersellersettings__tr-001">
                  <th className="sellersellersettings__th-001">Name</th>
                  <th className="sellersellersettings__th-001">Phone</th>
                  <th className="sellersellersettings__th-001">Role</th>
                  <th className="sellersellersettings__th-001">Status</th>
                  <th className="sellersellersettings__th-002">Actions</th>
                </tr>
              </thead>
              <tbody className="sellersellersettings__tbody-001">
                {staffList.map((s) => (
                  <tr key={s.id} className="sellersellersettings__tr-002">
                    <td className="sellersellersettings__td-001">{s.name}</td>
                    <td className="sellersellersettings__td-002">{s.phone}</td>
                    <td className="sellersellersettings__td-003">
                      <span className="sellersellersettings__status-badge-002">
                        {s.role}
                      </span>
                    </td>
                    <td className="sellersellersettings__td-003">
                      <span className={`sellersellersettings__status-badge-003 ${
                        s.status === "active" ? "sellersellersettings__text-003" : "sellersellersettings__text-004"
                      }`}>
                        {s.status === "active" ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="sellersellersettings__td-004">
                      {s.role !== "OWNER" && (
                        <button
                          type="button"
                          onClick={() => handleToggleStaffStatus(s.id)}
                          className="sellersellersettings__primary-button-001"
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
        <form onSubmit={handleSaveSubTab} className="sellersellersettings__form-001">
          <div className="sellersellersettings__layout-008">
            <div>
              <h2 className="sellersellersettings__heading-002">Bank &amp; Payout Settings</h2>
              <p className="sellersellersettings__copy-002">Automated bank account settlement details for earnings</p>
            </div>
            <button
              type="submit"
              disabled={isSaving}
              className="sellersellersettings__action-button-004"
            >
              {isSaving ? "Saving..." : "Save Bank Info"}
            </button>
          </div>

          <div className="sellersellersettings__grid-002">
            <div>
              <label className="sellersellersettings__field-label-001">Bank Name *</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="sellersellersettings__form-field-001"
                required
              />
            </div>

            <div>
              <label className="sellersellersettings__field-label-001">Account Holder Name *</label>
              <input
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                className="sellersellersettings__form-field-001"
                required
              />
            </div>

            <div>
              <label className="sellersellersettings__field-label-001">Bank Account Number *</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="sellersellersettings__form-field-003"
                required
              />
            </div>

            <div>
              <label className="sellersellersettings__field-label-001">IFSC Code *</label>
              <input
                type="text"
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                className="sellersellersettings__form-field-004"
                required
              />
            </div>

            <div className="sellersellersettings__container-015">
              <label className="sellersellersettings__field-label-001">Primary Settlement UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="bhanu@sbi"
                className="sellersellersettings__form-field-003"
              />
            </div>
          </div>
        </form>
      )}

      {/* SUB TAB 5: BUSINESS HOURS */}
      {activeSubTab === "hours" && (
        <div className="sellersellersettings__card-004">
          <div className="sellersellersettings__layout-008">
            <div>
              <h2 className="sellersellersettings__heading-002">Weekly Business Hours</h2>
              <p className="sellersellersettings__copy-002">Configure your store opening and closing times for each day of the week</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSaveMessage("Business hours updated!");
                setTimeout(() => setSaveMessage(null), 3000);
              }}
              className="sellersellersettings__action-button-006"
            >
              Save Hours
            </button>
          </div>

          <div className="sellersellersettings__container-017">
            {businessHours.map((h, idx) => (
              <div key={h.day} className="sellersellersettings__layout-010">
                <span className="sellersellersettings__text-005">{h.day}</span>
                <div className="sellersellersettings__layout-011">
                  <input
                    type="text"
                    value={h.open}
                    onChange={(e) => {
                      const updated = [...businessHours];
                      updated[idx].open = e.target.value;
                      setBusinessHours(updated);
                    }}
                    disabled={!h.isOpen}
                    className="sellersellersettings__form-field-005"
                  />
                  <span className="sellersellersettings__text-006">to</span>
                  <input
                    type="text"
                    value={h.close}
                    onChange={(e) => {
                      const updated = [...businessHours];
                      updated[idx].close = e.target.value;
                      setBusinessHours(updated);
                    }}
                    disabled={!h.isOpen}
                    className="sellersellersettings__form-field-005"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const updated = [...businessHours];
                    updated[idx].isOpen = !updated[idx].isOpen;
                    setBusinessHours(updated);
                  }}
                  className={`sellersellersettings__action-button-007 ${
                    h.isOpen ? "sellersellersettings__success-button-001" : "sellersellersettings__danger-button-001"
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
        <div className="sellersellersettings__card-004">
          <div className="sellersellersettings__container-018">
            <h2 className="sellersellersettings__heading-002">Notification Preferences</h2>
            <p className="sellersellersettings__copy-002">Choose how and when you receive order alerts and inventory reminders</p>
          </div>

          <div className="sellersellersettings__container-019">
            <label className="sellersellersettings__field-label-002">
              <div>
                <div className="sellersellersettings__container-020">WhatsApp Order Alerts</div>
                <div className="sellersellersettings__container-021">Receive instant WhatsApp alerts as soon as customer places an order</div>
              </div>
              <input
                type="checkbox"
                checked={orderWhatsapp}
                onChange={(e) => setOrderWhatsapp(e.target.checked)}
                className="sellersellersettings__form-field-006"
              />
            </label>

            <label className="sellersellersettings__field-label-002">
              <div>
                <div className="sellersellersettings__container-020">Low Stock Push Alerts</div>
                <div className="sellersellersettings__container-021">Get notified when any product stock drops below 10 units</div>
              </div>
              <input
                type="checkbox"
                checked={stockAlerts}
                onChange={(e) => setStockAlerts(e.target.checked)}
                className="sellersellersettings__form-field-006"
              />
            </label>

            <label className="sellersellersettings__field-label-002">
              <div>
                <div className="sellersellersettings__container-020">Daily Sales Summary Email</div>
                <div className="sellersellersettings__container-021">Receive nightly summary of total orders, revenue and payouts</div>
              </div>
              <input
                type="checkbox"
                checked={dailySummary}
                onChange={(e) => setDailySummary(e.target.checked)}
                className="sellersellersettings__form-field-006"
              />
            </label>
          </div>
        </div>
      )}

      {/* SUB TAB 7: SECURITY */}
      {activeSubTab === "security" && (
        <div className="sellersellersettings__container-022">
          {/* Card 1: Two-Factor Authentication (2FA) */}
          <div className="sellersellersettings__card-005">
            <div className="sellersellersettings__layout-012">
              <div>
                <h2 className="sellersellersettings__heading-003">
                  <span>Two-Factor Authentication (2FA)</span>
                  <span className="sellersellersettings__status-badge-004">
                    Recommended
                  </span>
                </h2>
                <p className="sellersellersettings__copy-001">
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
                className={`sellersellersettings__action-button-008 ${
                  isTwoFactorEnabled ? "sellersellersettings__action-button-009" : "sellersellersettings__action-button-010"
                }`}
                title="Toggle 2FA"
              >
                <span
                  className={`sellersellersettings__status-badge-005 ${
                    isTwoFactorEnabled ? "sellersellersettings__text-007" : "sellersellersettings__text-008"
                  }`}
                />
              </button>
            </div>
            <div className="sellersellersettings__layout-013">
              <span className="sellersellersettings__text-009">✓</span>
              <span>
                Active status: {isTwoFactorEnabled ? "OTP is required for all new devices" : "Only mobile password required"}
              </span>
            </div>
          </div>

          {/* Card 2: Change Password */}
          <div className="sellersellersettings__card-005">
            <div className="sellersellersettings__container-018">
              <h2 className="sellersellersettings__heading-002">Change Merchant Password</h2>
              <p className="sellersellersettings__copy-002">Ensure your password is strong and updated periodically</p>
            </div>

            {passwordStatus && (
              <div
                className={`sellersellersettings__container-023 ${
                  passwordStatus.includes("successfully")
                    ? "sellersellersettings__container-024"
                    : "sellersellersettings__container-025"
                }`}
              >
                {passwordStatus}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="sellersellersettings__form-002">
              <div>
                <label className="sellersellersettings__field-label-003">Current Password *</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="sellersellersettings__form-field-007"
                />
              </div>
              <div>
                <label className="sellersellersettings__field-label-003">New Password *</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="sellersellersettings__form-field-007"
                />
              </div>
              <div>
                <label className="sellersellersettings__field-label-003">Confirm New Password *</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="sellersellersettings__form-field-007"
                />
              </div>
              <div className="sellersellersettings__layout-014">
                <button
                  type="submit"
                  className="sellersellersettings__action-button-006"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>

          {/* Card 3: Active Login Sessions */}
          <div className="sellersellersettings__card-004">
            <div className="sellersellersettings__layout-012">
              <div>
                <h2 className="sellersellersettings__heading-002">Active Login Sessions ({activeSessions.length})</h2>
                <p className="sellersellersettings__copy-002">Devices currently signed into your MohallaShop store account</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveSessions(activeSessions.filter((s) => s.isCurrent));
                  setSaveMessage("Logged out of all other devices!");
                  setTimeout(() => setSaveMessage(null), 3000);
                }}
                className="sellersellersettings__danger-button-002"
              >
                Revoke All Others
              </button>
            </div>

            <div className="sellersellersettings__container-017">
              {activeSessions.map((session) => (
                <div key={session.id} className="sellersellersettings__layout-015">
                  <div className="sellersellersettings__layout-016">
                    <div className="sellersellersettings__layout-017">
                      {session.device.includes("Phone") ? "📱" : "💻"}
                    </div>
                    <div className="sellersellersettings__container-006">
                      <div className="sellersellersettings__layout-011">
                        <span className="sellersellersettings__text-010">{session.device}</span>
                        {session.isCurrent && (
                          <span className="sellersellersettings__status-badge-006 py-0.2">
                            Current Device
                          </span>
                        )}
                      </div>
                      <div className="sellersellersettings__container-026">
                        {session.browser} · IP: {session.ip} · {session.location} · <span className="sellersellersettings__text-011">{session.lastActive}</span>
                      </div>
                    </div>
                  </div>

                  {!session.isCurrent && (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(session.id)}
                      className="sellersellersettings__danger-button-003"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="sellersellersettings__layout-018">
              <span className="sellersellersettings__text-012">
                Suspect unauthorized activity? Change your password immediately.
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="sellersellersettings__danger-button-004"
              >
                Sign Out of All Sessions
              </button>
            </div>
          </div>

          {/* Card 4: Security Alerts */}
          <div className="sellersellersettings__card-006">
            <div className="sellersellersettings__container-027">
              <h2 className="sellersellersettings__heading-002">Security Alert Notifications</h2>
              <p className="sellersellersettings__copy-002">Stay informed about critical actions taken on your shop account</p>
            </div>

            <label className="sellersellersettings__field-label-002">
              <div>
                <div className="sellersellersettings__container-020">New Device Login Alerts</div>
                <div className="sellersellersettings__container-021">Send WhatsApp &amp; SMS alert whenever an unfamiliar browser logs in</div>
              </div>
              <input
                type="checkbox"
                checked={alertOnNewLogin}
                onChange={(e) => setAlertOnNewLogin(e.target.checked)}
                className="sellersellersettings__form-field-006"
              />
            </label>

            <label className="sellersellersettings__field-label-002">
              <div>
                <div className="sellersellersettings__container-020">Payout Details Change Alert</div>
                <div className="sellersellersettings__container-021">Immediate high-priority alert if bank account or UPI ID is updated</div>
              </div>
              <input
                type="checkbox"
                checked={alertOnBankChange}
                onChange={(e) => setAlertOnBankChange(e.target.checked)}
                className="sellersellersettings__form-field-006"
              />
            </label>
          </div>
        </div>
      )}
      </div>

      {/* ── MOBILE-ONLY SETTINGS VIEW (STRICTLY SCOPED TO < 768px, md:hidden) ── */}
      <div className="sellersellersettings__container-028">
        {/* Mobile Header */}
        <div>
          <h1 className="sellersellersettings__heading-004">
            Store &amp; Account Settings
          </h1>
          <p className="sellersellersettings__copy-003">
            Manage shop profile, payouts and security
          </p>
        </div>

        {/* 4 Compact Summary Cards in 2-Column Grid */}
        <div className="sellersellersettings__grid-003">
          {/* Card 1: Store Status */}
          <div className="sellersellersettings__card-007">
            <span className="sellersellersettings__text-013">Store Status</span>
            <div className="sellersellersettings__container-029">Open</div>
            <div className="sellersellersettings__layout-019">
              <span className="sellersellersettings__status-badge-007" />
              <span>Accepting orders</span>
            </div>
          </div>

          {/* Card 2: Business Category */}
          <div className="sellersellersettings__card-007">
            <span className="sellersellersettings__text-013">Category</span>
            <div className="sellersellersettings__container-030">
              {seller.category || "Grocery & Staples"}
            </div>
            <div className="sellersellersettings__container-031">Primary Trade</div>
          </div>

          {/* Card 3: Operating Hours */}
          <div className="sellersellersettings__card-007">
            <span className="sellersellersettings__text-013">Hours</span>
            <div className="sellersellersettings__container-032">8:00 AM - 10:00 PM</div>
            <div className="sellersellersettings__container-031">Everyday open</div>
          </div>

          {/* Card 4: Service Radius */}
          <div className="sellersellersettings__card-007">
            <span className="sellersellersettings__text-013">Service Area</span>
            <div className="sellersellersettings__container-029">3 km</div>
            <div className="sellersellersettings__container-031">Delivery &amp; Pickup</div>
          </div>
        </div>

        {/* ── CARD GROUP 1: STORE & HOURS ── */}
        <div className="sellersellersettings__card-008">
          <div className="sellersellersettings__layout-020">
            <span className="sellersellersettings__text-014">
              Store Profile &amp; Hours
            </span>
          </div>

          <div className="sellersellersettings__container-017">
            <div
              onClick={() => setMobileExpandedSection(mobileExpandedSection === "profile" ? null : "profile")}
              className="sellersellersettings__layout-021"
            >
              <div>
                <div className="sellersellersettings__container-020">
                  {seller.display_name || seller.store_name || "Store Profile"}
                </div>
                <div className="sellersellersettings__container-033">
                  {seller.mobile || "6263266817"} · {seller.category || "Grocery & Staples"}
                </div>
              </div>
              <span className="sellersellersettings__text-015">
                {mobileExpandedSection === "profile" ? "▲" : "▼"}
              </span>
            </div>

            {mobileExpandedSection === "profile" && (
              <div className="sellersellersettings__container-034">
                <div>
                  <span className="sellersellersettings__text-016">Owner Name</span>
                  <div className="sellersellersettings__container-035">{seller.full_name || "Bhanu Pratap"}</div>
                </div>
                <div>
                  <span className="sellersellersettings__text-016">Store Address</span>
                  <div className="sellersellersettings__container-035">{seller.address || "Main Market, Station Road, Morena"}</div>
                </div>
                <div>
                  <span className="sellersellersettings__text-016">UPI Payout ID</span>
                  <div className="sellersellersettings__container-035">{upiId}</div>
                </div>
              </div>
            )}

            <div
              onClick={() => setMobileExpandedSection(mobileExpandedSection === "hours" ? null : "hours")}
              className="sellersellersettings__layout-021"
            >
              <div>
                <div className="sellersellersettings__container-020">Weekly Schedule</div>
                <div className="sellersellersettings__container-033">8:00 AM to 10:00 PM (Monday - Sunday)</div>
              </div>
              <span className="sellersellersettings__text-015">
                {mobileExpandedSection === "hours" ? "▲" : "▼"}
              </span>
            </div>

            {mobileExpandedSection === "hours" && (
              <div className="sellersellersettings__container-036">
                {businessHours.map((h) => (
                  <div key={h.day} className="sellersellersettings__layout-022">
                    <span className="sellersellersettings__text-017">{h.day}</span>
                    <span className="sellersellersettings__text-018">{h.open} - {h.close}</span>
                    <span className="sellersellersettings__status-badge-008">Open</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── CARD GROUP 2: BANK & PAYOUTS ── */}
        <div className="sellersellersettings__card-008">
          <div className="sellersellersettings__layout-020">
            <span className="sellersellersettings__text-014">
              Bank &amp; Settlement Account
            </span>
          </div>

          <div className="sellersellersettings__container-037">
            <div className="sellersellersettings__layout-023">
              <span className="sellersellersettings__text-018">Bank Name</span>
              <span className="sellersellersettings__text-019">{bankName}</span>
            </div>
            <div className="sellersellersettings__layout-023">
              <span className="sellersellersettings__text-018">Account Number</span>
              <span className="sellersellersettings__text-019">{accountNumber}</span>
            </div>
            <div className="sellersellersettings__layout-023">
              <span className="sellersellersettings__text-018">IFSC Code</span>
              <span className="sellersellersettings__text-019">{ifscCode}</span>
            </div>
            <div className="sellersellersettings__layout-023">
              <span className="sellersellersettings__text-018">Settlement Cycle</span>
              <span className="sellersellersettings__text-020">Weekly (Every Wednesday)</span>
            </div>
          </div>
        </div>

        {/* ── CARD GROUP 3: STAFF MEMBERS ── */}
        <div className="sellersellersettings__card-008">
          <div className="sellersellersettings__layout-020">
            <span className="sellersellersettings__text-014">
              Staff &amp; Permissions ({activeStaffCount})
            </span>
            <button
              type="button"
              onClick={() => setShowAddStaffModal(true)}
              className="sellersellersettings__action-button-011"
            >
              + Add Staff
            </button>
          </div>

          <div className="sellersellersettings__container-017">
            {staffList.map((staff) => (
              <div key={staff.id} className="sellersellersettings__layout-024">
                <div>
                  <div className="sellersellersettings__container-020">{staff.name}</div>
                  <div className="sellersellersettings__container-033">{staff.role} · {staff.phone}</div>
                </div>
                <span className={`sellersellersettings__status-badge-009 ${
                  staff.status === "active" ? "sellersellersettings__text-003" : "sellersellersettings__text-004"
                }`}>
                  {staff.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── CARD GROUP 4: SECURITY & SESSIONS ── */}
        <div className="sellersellersettings__card-008">
          <div className="sellersellersettings__layout-020">
            <span className="sellersellersettings__text-014">
              Security &amp; Login
            </span>
          </div>

          <div className="sellersellersettings__container-017">
            {/* 2FA Toggle */}
            <div className="sellersellersettings__layout-024">
              <div>
                <div className="sellersellersettings__container-020">Two-Factor Authentication</div>
                <div className="sellersellersettings__container-021">Require OTP on sign-in</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsTwoFactorEnabled(!isTwoFactorEnabled);
                  setSaveMessage(isTwoFactorEnabled ? "2FA disabled" : "2FA enabled!");
                  setTimeout(() => setSaveMessage(null), 3000);
                }}
                className={`sellersellersettings__action-button-012 ${
                  isTwoFactorEnabled ? "sellersellersettings__action-button-009" : "sellersellersettings__action-button-010"
                }`}
              >
                <span
                  className={`sellersellersettings__status-badge-010 ${
                    isTwoFactorEnabled ? "sellersellersettings__text-007" : "sellersellersettings__text-008"
                  }`}
                />
              </button>
            </div>

            {/* Change Password Expander */}
            <div className="sellersellersettings__container-038">
              <div
                onClick={() => setMobileExpandedSection(mobileExpandedSection === "password" ? null : "password")}
                className="sellersellersettings__layout-025"
              >
                <div>
                  <div className="sellersellersettings__container-020">Change Password</div>
                  <div className="sellersellersettings__container-021">Update merchant portal access code</div>
                </div>
                <span className="sellersellersettings__text-015">
                  {mobileExpandedSection === "password" ? "▲" : "▼"}
                </span>
              </div>

              {mobileExpandedSection === "password" && (
                <form onSubmit={handleUpdatePassword} className="sellersellersettings__form-003">
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current Password"
                    className="sellersellersettings__form-field-008"
                  />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New Password (min 6 chars)"
                    className="sellersellersettings__form-field-008"
                  />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm New Password"
                    className="sellersellersettings__form-field-008"
                  />
                  <button
                    type="submit"
                    className="sellersellersettings__action-button-013"
                  >
                    Save New Password
                  </button>
                </form>
              )}
            </div>

            {/* Active Sessions List */}
            <div className="sellersellersettings__container-039">
              <div className="sellersellersettings__container-020">Active Login Devices ({activeSessions.length})</div>
              {activeSessions.map((session) => (
                <div key={session.id} className="sellersellersettings__layout-026">
                  <div className="sellersellersettings__container-006">
                    <div className="sellersellersettings__container-040">{session.device}</div>
                    <div className="sellersellersettings__container-041">{session.location} · {session.lastActive}</div>
                  </div>
                  {session.isCurrent ? (
                    <span className="sellersellersettings__status-badge-008">
                      This Device
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRevokeSession(session.id)}
                      className="sellersellersettings__danger-button-005"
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
        <div className="sellersellersettings__card-008">
          <div className="sellersellersettings__container-042">
            <span className="sellersellersettings__text-014">
              Alert Preferences
            </span>
          </div>

          <div className="sellersellersettings__container-043">
            <label className="sellersellersettings__field-label-004">
              <div>
                <div className="sellersellersettings__container-020">WhatsApp Order Alerts</div>
                <div className="sellersellersettings__container-021">Instant ping for new customer orders</div>
              </div>
              <input
                type="checkbox"
                checked={orderWhatsapp}
                onChange={(e) => setOrderWhatsapp(e.target.checked)}
                className="sellersellersettings__form-field-009"
              />
            </label>

            <label className="sellersellersettings__field-label-005">
              <div>
                <div className="sellersellersettings__container-020">Low Stock Push Alerts</div>
                <div className="sellersellersettings__container-021">Notification when inventory &lt; 10 units</div>
              </div>
              <input
                type="checkbox"
                checked={stockAlerts}
                onChange={(e) => setStockAlerts(e.target.checked)}
                className="sellersellersettings__form-field-009"
              />
            </label>
          </div>
        </div>

        {/* ── CARD GROUP 6: DANGER ZONE / SIGN OUT ── */}
        <div className="sellersellersettings__container-044">
          <button
            type="button"
            onClick={onLogout}
            className="sellersellersettings__danger-button-006"
          >
            Sign Out of Store
          </button>
        </div>
      </div>

      {/* Add Staff Modal */}
      {showAddStaffModal && (
        <div className="sellersellersettings__overlay-001 animate-fadeIn">
          <div className="sellersellersettings__card-009">
            <div className="sellersellersettings__layout-012">
              <h3 className="sellersellersettings__heading-005">Invite New Staff Member</h3>
              <button
                type="button"
                onClick={() => setShowAddStaffModal(false)}
                className="sellersellersettings__action-button-014"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="sellersellersettings__form-004">
              <div>
                <label className="sellersellersettings__field-label-006">Full Name *</label>
                <input
                  type="text"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="e.g. Rahul Singh"
                  required
                  className="sellersellersettings__form-field-010"
                />
              </div>

              <div>
                <label className="sellersellersettings__field-label-006">Mobile Number *</label>
                <input
                  type="tel"
                  value={newStaffPhone}
                  onChange={(e) => setNewStaffPhone(e.target.value)}
                  placeholder="9876543210"
                  required
                  className="sellersellersettings__form-field-010"
                />
              </div>

              <div>
                <label className="sellersellersettings__field-label-006">Assigned Role</label>
                <select
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as any)}
                  className="sellersellersettings__form-field-011"
                >
                  <option value="MANAGER">Store Manager (Orders + Inventory)</option>
                  <option value="ORDER_STAFF">Order Staff (Fulfill &amp; Dispatch)</option>
                  <option value="INVENTORY_STAFF">Inventory Staff (Stock updates only)</option>
                </select>
              </div>

              <div className="sellersellersettings__layout-027">
                <button
                  type="button"
                  onClick={() => setShowAddStaffModal(false)}
                  className="sellersellersettings__action-button-015"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="sellersellersettings__action-button-016"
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
