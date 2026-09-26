import React, { useState } from "react";
import type { Seller } from "@/types/seller";
import { updateSellerStore } from "@/lib/sellerApi";

interface SellerSettingsProps {
  seller: Seller;
  onRefresh?: () => void;
  onLogout?: () => void;
  onNavigateTab?: (tab: string) => void;
  onUpdated?: (updated: Seller) => void;
}

export const SellerSettings: React.FC<SellerSettingsProps> = ({
  seller,
  onRefresh = () => {},
  onLogout = () => {},
  onNavigateTab = () => {},
  onUpdated,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<"account" | "payout" | "notifications" | "security">("account");

  // Account form
  const [fullName, setFullName] = useState(seller.full_name || "");
  const [mobile, setMobile] = useState(seller.mobile || "");
  const [email, setEmail] = useState(seller.email || "");

  // Bank payout form
  const [bankName, setBankName] = useState(seller.bank_name || "State Bank of India");
  const [accountNumber, setAccountNumber] = useState(seller.account_number || "");
  const [ifscCode, setIfscCode] = useState(seller.ifsc_code || "");
  const [accountHolder, setAccountHolder] = useState(seller.account_holder || seller.full_name || "");
  const [upiId, setUpiId] = useState(seller.upi_id || "");

  // Notification preferences
  const [orderWhatsapp, setOrderWhatsapp] = useState(true);
  const [stockAlerts, setStockAlerts] = useState(true);
  const [dailySummary, setDailySummary] = useState(true);

  // Status
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);

    try {
      await updateSellerStore(seller.id, {
        full_name: fullName.trim(),
        email: email.trim() || undefined,
        bank_name: bankName.trim(),
        account_number: accountNumber.trim(),
        ifsc_code: ifscCode.trim().toUpperCase(),
        account_holder: accountHolder.trim(),
        upi_id: upiId.trim(),
      } as any);

      setSaveMessage("Settings saved successfully!");
      onRefresh();
      setTimeout(() => setSaveMessage(null), 3500);
    } catch (err) {
      console.warn("Save settings failed:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold font-display text-[#1E1B4B]">Seller Account & Portal Settings</h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          Manage personal contact info, bank accounts for daily payouts, notifications, and security.
        </p>
      </div>

      {saveMessage && (
        <div className="p-3.5 rounded-2xl bg-[#EDE9FE] border border-[#5B21F5]/30 text-xs font-semibold text-[#4C1D95]">
          ✓ {saveMessage}
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: "account", label: "👤 Owner Account" },
          { id: "payout", label: "🏦 Bank & Payouts" },
          { id: "notifications", label: "🔔 Alerts & Preferences" },
          { id: "security", label: "🛡️ Login & Security" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeSubTab === tab.id
                ? "bg-[#5B21F5] text-white shadow-2xs"
                : "bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* SUB TAB 1: OWNER ACCOUNT */}
        {activeSubTab === "account" && (
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-sm text-[#1E1B4B]">Owner Personal Information</h3>
              <p className="text-xs text-[#64748B]">Primary contact for official store communications</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Owner Full Name *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Mobile Number (Verified)</label>
                <input
                  type="tel"
                  value={mobile}
                  disabled
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] cursor-not-allowed font-medium"
                />
                <span className="text-[10px] text-[#64748B] mt-0.5 block">Used for OTP logins and customer alerts</span>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                />
              </div>
            </div>

            {/* Link to My Store */}
            <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between">
              <span className="text-xs text-[#64748B]">Looking to update store name, timings or location?</span>
              <button
                type="button"
                onClick={() => onNavigateTab("store")}
                className="text-xs font-bold text-[#5B21F5] hover:underline cursor-pointer"
              >
                Go to My Store →
              </button>
            </div>
          </div>
        )}

        {/* SUB TAB 2: BANK & PAYOUTS */}
        {activeSubTab === "payout" && (
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <div>
                <h3 className="font-bold text-sm text-[#1E1B4B]">Bank Account for Daily Payouts</h3>
                <p className="text-xs text-[#64748B]">Automated NEFT and UPI settlements every morning</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#4C1D95] font-bold text-[10px]">
                Active Payouts
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Bank Name</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. State Bank of India, HDFC Bank"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Account Holder Name</label>
                <input
                  type="text"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="Name as printed in passbook"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Account Number</label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="987654321000"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5] font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">IFSC Code</label>
                <input
                  type="text"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value)}
                  placeholder="SBIN0001234"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5] font-mono uppercase"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#1E1B4B] block mb-1">UPI ID for Direct Payout (Optional)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. mobile@upi, store@okaxis"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
                />
              </div>
            </div>
          </div>
        )}

        {/* SUB TAB 3: NOTIFICATIONS */}
        {activeSubTab === "notifications" && (
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-sm text-[#1E1B4B]">Alerts & Notification Preferences</h3>
              <p className="text-xs text-[#64748B]">Choose how you want to be notified of orders and low stock</p>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#1E1B4B]">Instant WhatsApp Order Alerts</div>
                  <div className="text-[11px] text-[#64748B]">Receive order items and customer name on WhatsApp</div>
                </div>
                <input
                  type="checkbox"
                  checked={orderWhatsapp}
                  onChange={(e) => setOrderWhatsapp(e.target.checked)}
                  className="w-4 h-4 text-[#5B21F5] rounded-sm cursor-pointer accent-[#5B21F5]"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#1E1B4B]">Low Stock Warning Reminders</div>
                  <div className="text-[11px] text-[#64748B]">Get alerted when inventory drops below 10 units</div>
                </div>
                <input
                  type="checkbox"
                  checked={stockAlerts}
                  onChange={(e) => setStockAlerts(e.target.checked)}
                  className="w-4 h-4 text-[#5B21F5] rounded-sm cursor-pointer accent-[#5B21F5]"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#1E1B4B]">Daily Sales & Settlement Summary</div>
                  <div className="text-[11px] text-[#64748B]">End of day revenue report via SMS and portal</div>
                </div>
                <input
                  type="checkbox"
                  checked={dailySummary}
                  onChange={(e) => setDailySummary(e.target.checked)}
                  className="w-4 h-4 text-[#5B21F5] rounded-sm cursor-pointer accent-[#5B21F5]"
                />
              </div>
            </div>
          </div>
        )}

        {/* SUB TAB 4: SECURITY */}
        {activeSubTab === "security" && (
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-sm text-[#1E1B4B]">Security & Device Sessions</h3>
              <p className="text-xs text-[#64748B]">Manage active seller portal login sessions</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-[#1E1B4B]">Active Session: Current Browser</div>
                <span className="px-2 py-0.5 rounded-full bg-[#EDE9FE] text-[#4C1D95] font-bold text-[10px]">
                  Online Now
                </span>
              </div>
              <div className="text-[11px] text-[#64748B]">
                Registered Mobile: +91 {seller.mobile} · Verified with OTP
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onLogout}
                className="px-5 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors cursor-pointer flex items-center gap-2"
              >
                <span>🚪</span> Sign Out of Seller Portal
              </button>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-8 py-3 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-xs shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSaving ? "Saving Settings..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};
