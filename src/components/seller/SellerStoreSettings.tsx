import React, { useState } from "react";
import type { Seller } from "@/types/seller";
import { updateSellerStore } from "@/lib/sellerApi";

interface SellerStoreSettingsProps {
  seller: Seller;
  onRefresh?: () => void;
  onUpdated?: (updated: Seller) => void;
}

const CATEGORIES = [
  "Grocery & Staples",
  "Daily Kirana",
  "Fruits & Vegetables",
  "Dairy & Fresh Bakery",
  "Pharmacy & Medical",
  "Household & Cleaning",
  "Sweets & Snacks",
];

const WEEKLY_OFFS = ["None (Open 7 Days)", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const SellerStoreSettings: React.FC<SellerStoreSettingsProps> = ({
  seller,
  onRefresh = () => {},
  onUpdated,
}) => {
  // Status
  const [storeStatus, setStoreStatus] = useState<"open" | "closed" | "temporarily_closed">(
    seller.is_open === 0 ? "closed" : "open"
  );
  const [autoAccept, setAutoAccept] = useState(Boolean(seller.auto_accept !== 0));

  // Basic Info
  const [storeName, setStoreName] = useState(seller.store_name || "");
  const [displayName, setDisplayName] = useState(seller.display_name || "");
  const [category, setCategory] = useState(seller.category || "Grocery & Staples");
  const [contactNumber, setContactNumber] = useState(seller.mobile || "");
  const [description, setDescription] = useState(seller.description || "");
  const [logoUrl, setLogoUrl] = useState(seller.logo_url || "");
  const [coverUrl, setCoverUrl] = useState(seller.cover_url || "");

  // Address
  const [address, setAddress] = useState(seller.address || "");
  const [city, setCity] = useState(seller.city || "Morena");
  const [state, setState] = useState(seller.state || "Madhya Pradesh");
  const [pincode, setPincode] = useState(seller.pincode || "476001");
  const [lat, setLat] = useState(seller.lat ? String(seller.lat) : "26.4952");
  const [lng, setLng] = useState(seller.lng ? String(seller.lng) : "77.9935");

  // Timings
  const [openTime, setOpenTime] = useState(seller.open_time || "08:00 AM");
  const [closeTime, setCloseTime] = useState(seller.close_time || "10:00 PM");
  const [weeklyOff, setWeeklyOff] = useState(seller.weekly_off || "None (Open 7 Days)");

  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      await updateSellerStore(seller.id, {
        store_name: storeName.trim(),
        display_name: displayName.trim() || undefined,
        category,
        description: description.trim(),
        mobile: contactNumber.trim(),
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        lat: Number(lat) || 26.4952,
        lng: Number(lng) || 77.9935,
        open_time: openTime,
        close_time: closeTime,
        weekly_off: weeklyOff,
        is_open: storeStatus === "open" ? 1 : 0,
        auto_accept: autoAccept ? 1 : 0,
      } as any);

      setMessage("Store settings & profile updated successfully!");
      onRefresh();
    } catch (err: any) {
      setMessage("Failed to update settings. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusQuickChange = async (newStatus: "open" | "closed" | "temporarily_closed") => {
    setStoreStatus(newStatus);
    try {
      await updateSellerStore(seller.id, { is_open: newStatus === "open" ? 1 : 0 });
      onRefresh();
    } catch (err) {
      console.warn("Toggle store status failed:", err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold font-display text-[#1E1B4B]">
          My Store & Business Profile
        </h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          Manage legal business name, customer-facing display name, timings, address and live status.
        </p>
      </div>

      {message && (
        <div className="p-3.5 rounded-2xl bg-[#EDE9FE] border border-[#5B21F5]/30 text-xs font-semibold text-[#4C1D95]">
          ✓ {message}
        </div>
      )}

      {/* Live Store Status Switcher Card */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="font-bold text-sm text-[#1E1B4B]">Live Store Operating Status</h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => handleStatusQuickChange("open")}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              storeStatus === "open"
                ? "border-[#5B21F5] bg-[#EDE9FE]/40 ring-2 ring-[#5B21F5]"
                : "border-[#E2E8F0] hover:bg-[#F8FAFC]"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5B21F5] animate-pulse" />
              <span className="font-bold text-xs text-[#1E1B4B]">OPEN</span>
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">Accepting orders and active in customer app</p>
          </button>

          <button
            type="button"
            onClick={() => handleStatusQuickChange("closed")}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              storeStatus === "closed"
                ? "border-red-500 bg-red-50 ring-2 ring-red-500"
                : "border-[#E2E8F0] hover:bg-[#F8FAFC]"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="font-bold text-xs text-[#1E1B4B]">CLOSED</span>
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">Closed for the day or after business hours</p>
          </button>

          <button
            type="button"
            onClick={() => handleStatusQuickChange("temporarily_closed")}
            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              storeStatus === "temporarily_closed"
                ? "border-amber-500 bg-amber-50 ring-2 ring-amber-500"
                : "border-[#E2E8F0] hover:bg-[#F8FAFC]"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="font-bold text-xs text-[#1E1B4B]">PAUSED / BREAK</span>
            </div>
            <p className="text-[11px] text-[#64748B] mt-1">Taking a 30-min break or restocking</p>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Store Names & Branding */}
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="border-b border-[#F1F5F9] pb-3">
            <h3 className="font-bold text-sm text-[#1E1B4B]">Store Identity & Names</h3>
            <p className="text-[11px] text-[#64748B]">Separate legal business name from customer-facing display name</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Legal Registered Business Name *
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g. Ramesh Kirana & General Store"
                required
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
              <span className="text-[10px] text-[#64748B] mt-0.5 block">
                Official name for invoices and tax documents
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Shop Display Name (Customer-Facing) *
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Ramesh Kirana"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5] font-semibold text-[#5B21F5]"
              />
              <span className="text-[10px] text-[#64748B] mt-0.5 block">
                Short name shown on compact product cards to local buyers
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Business Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Contact Phone Number
              </label>
              <input
                type="tel"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="98260..."
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Store Description & Neighborhood Story
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Serving Civil Lines families with fresh groceries and staples since 2018..."
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Physical Address & Map Pin */}
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="border-b border-[#F1F5F9] pb-3">
            <h3 className="font-bold text-sm text-[#1E1B4B]">Shop Location & Address</h3>
            <p className="text-[11px] text-[#64748B]">Physical storefront coordinates for accurate local order routing</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
                Complete Street Address *
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Shop No. 4, Civil Lines Main Road, Near Head Post Office"
                required
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Pincode</label>
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">GPS Latitude</label>
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">GPS Longitude</label>
              <input
                type="text"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Operating Timings */}
        <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="border-b border-[#F1F5F9] pb-3">
            <h3 className="font-bold text-sm text-[#1E1B4B]">Operating Timings & Weekly Off</h3>
            <p className="text-[11px] text-[#64748B]">Set when customers can place orders with your store</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Opening Time</label>
              <input
                type="text"
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
                placeholder="08:00 AM"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Closing Time</label>
              <input
                type="text"
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
                placeholder="10:00 PM"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#CBD5E1] focus:outline-none focus:border-[#5B21F5]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Weekly Off Day</label>
              <select
                value={weeklyOff}
                onChange={(e) => setWeeklyOff(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:border-[#5B21F5]"
              >
                {WEEKLY_OFFS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-8 py-3 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-bold text-sm shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSaving ? "Saving Changes..." : "Save Store Details"}
          </button>
        </div>
      </form>
    </div>
  );
};
