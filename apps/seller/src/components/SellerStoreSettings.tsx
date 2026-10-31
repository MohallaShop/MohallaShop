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

export const SellerStoreSettings: React.FC<SellerStoreSettingsProps> = ({
  seller,
  onRefresh = () => {},
  onUpdated,
}) => {
  // Store status
  const [storeStatus, setStoreStatus] = useState<"open" | "closed" | "temporarily_closed">(
    seller.is_open === 0 ? "closed" : "open"
  );

  // Form Fields (Image 5 exact)
  const [storeName, setStoreName] = useState(
    seller.store_name || "Bhanu Kirana & Daily Needs"
  );
  const [displayName, setDisplayName] = useState(
    seller.display_name || seller.store_name || "Bhanu Kirana & Daily Needs"
  );
  const [category, setCategory] = useState(seller.category || "Grocery & Staples");
  const [contactNumber, setContactNumber] = useState(seller.mobile || "6263266817");
  const [email, setEmail] = useState(seller.email || "bhanu.kirana@gmail.com");
  const [description, setDescription] = useState(
    seller.description ||
      "Your neighborhood store for daily needs, groceries and household essentials. Fresh products, best quality and fast delivery."
  );
  const [logoUrl, setLogoUrl] = useState(
    seller.logo_url || "/images/1578916171728-46686eac8d58.jpg"
  );

  // Location Fields (Image 5 exact)
  const [addressLine1, setAddressLine1] = useState(
    seller.address || "123, Main Market Road"
  );
  const [addressLine2, setAddressLine2] = useState("");
  const [landmark, setLandmark] = useState("Near Shiv Mandir");
  const [city, setCity] = useState(seller.city || "Bhopal");
  const [state, setState] = useState(seller.state || "Madhya Pradesh");
  const [pincode, setPincode] = useState(seller.pincode || "462001");
  const [serviceRadius, setServiceRadius] = useState("3 km");

  // State
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSaveAll = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);

    try {
      const updated = await updateSellerStore(seller.id, {
        store_name: storeName.trim(),
        display_name: displayName.trim(),
        category,
        description: description.trim(),
        mobile: contactNumber.trim(),
        email: email.trim(),
        address: `${addressLine1}${addressLine2 ? `, ${addressLine2}` : ""}`,
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        logo_url: logoUrl,
        is_open: storeStatus === "open" ? 1 : 0,
      } as any);

      setSaveSuccess(true);
      if (onUpdated && updated) onUpdated(updated as Seller);
      onRefresh();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setErrorMessage("Failed to save changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="seller-spacing-space-y-4 seller-sizing-w-full">
      {saveSuccess && (
        <div className="seller-spacing-p-3 seller-surface-rounded-xl seller-type-bg-emerald-50 seller-surface-border seller-color-border-emerald-200 seller-type-text-xs seller-type-font-semibold seller-color-text-emerald-800 seller-animation-fade-in-36626c seller-layout-flex seller-layout-items-center seller-layout-justify-between">
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
            <span>✓</span>
            <span>Store profile &amp; location changes saved successfully!</span>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="seller-spacing-p-3 seller-surface-rounded-xl seller-type-bg-rose-50 seller-surface-border seller-color-border-rose-200 seller-type-text-xs seller-type-font-semibold seller-color-text-rose-800 seller-animation-fade-in-36626c seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
          <span>⚠️</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* ── CARD 1: STORE PROFILE (Image 5 Exact) ── */}
      <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-spacing-p-5 seller-sm-spacing-p-6">
        {/* Card Header with Save Changes Button */}
        <div className="seller-layout-flex seller-layout-flex-col seller-sm-layout-flex-row seller-sm-layout-items-center seller-layout-justify-between seller-spacing-gap-3 seller-spacing-pb-4 seller-color-border-b seller-color-border-slate-100">
          <div>
            <h2 className="seller-type-text-base seller-sm-type-text-lg seller-type-font-bold seller-color-text-slate-900 seller-type-tracking-tight">
              Store Profile
            </h2>
            <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-0-5">
              Manage your store name, category, contact details, description and basic information.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleSaveAll()}
            disabled={isSaving}
            className="seller-spacing-px-5 seller-spacing-py-2-5 seller-surface-rounded-xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-text-xs seller-type-font-bold seller-interaction-transition-all seller-surface-shadow-xs seller-interaction-cursor-pointer seller-disabled-effect-opacity-60 seller-layout-shrink-0"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        {/* Form & Live Store Preview Grid (Image 5 exact layout) */}
        <div className="seller-layout-grid seller-layout-grid-cols-1 seller-lg-layout-grid-cols-12 seller-spacing-gap-6 seller-spacing-pt-5">
          {/* Left Form: Col 8 */}
          <div className="seller-lg-layout-col-span-8 seller-spacing-space-y-4">
            {/* Store Logo / Image Row */}
            <div>
              <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-2">
                Store Logo / Image
              </label>
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-4">
                <div className="seller-sizing-w-20 seller-sizing-h-20 seller-sm-sizing-w-24 seller-sm-sizing-h-24 seller-surface-rounded-2xl seller-layout-overflow-hidden seller-type-bg-slate-100 seller-surface-border seller-color-border-slate-200 seller-layout-shrink-0">
                  <img
                    src={logoUrl}
                    alt={displayName}
                    className="seller-sizing-w-full seller-sizing-h-full seller-layout-object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "/images/1542838132-92c53300491e.jpg";
                    }}
                  />
                </div>
                <div className="seller-spacing-space-y-1-5">
                  <div className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-3 seller-spacing-py-1-5 seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-slate-50 seller-color-text-slate-600 seller-type-text-xs seller-type-font-semibold seller-surface-shadow-2xs">
                    <span>🔒</span>
                    <span>Locked (Admin Verified)</span>
                  </div>
                  <p className="seller-color-text-11px seller-color-text-slate-400 seller-type-leading-tight">
                    Store logo &amp; shop photo are locked to protect verified store identity. Contact Admin to request changes.
                  </p>
                </div>
              </div>
            </div>

            {/* 2-Column Inputs Grid */}
            <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-spacing-gap-3-5 seller-spacing-pt-1">
              {/* Store Name (Legal Business Name) */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  Store Name (Legal Business Name) <span className="seller-color-text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                  required
                />
              </div>

              {/* Shop Display Name */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  Shop Display Name (Customer-Facing) <span className="seller-color-text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                  required
                />
              </div>

              {/* Business Category */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  Business Category <span className="seller-color-text-rose-500">*</span>
                </label>
                <div className="seller-layout-relative">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="seller-sizing-w-full seller-utility-appearance-none seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium seller-interaction-cursor-pointer"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-color-text-slate-400 seller-layout-absolute seller-layout-right-3 seller-layout-top-1-2 seller-utility-translate-y-1-2 seller-interaction-pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Contact Phone Number */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  Contact Phone Number <span className="seller-color-text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                  required
                />
              </div>

              {/* Email Address */}
              <div className="seller-sm-layout-col-span-2">
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                />
              </div>

              {/* Store Description & Bio */}
              <div className="seller-sm-layout-col-span-2">
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  Store Description &amp; Bio
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={500}
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                />
                <div className="seller-color-text-right seller-color-text-10px seller-color-text-slate-400 seller-spacing-mt-1">
                  {description.length}/500 characters
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Preview: Col 4 (Image 5 exact) */}
          <div className="seller-lg-layout-col-span-4">
            <div className="seller-type-bg-slate-50-60 seller-spacing-p-3 seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-80">
              <h3 className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900">Store Preview</h3>
              <p className="seller-color-text-10px seller-color-text-slate-500 seller-spacing-mb-3">
                This is how your store appears to customers.
              </p>

              {/* Customer Facing Store Card Preview */}
              <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-sm seller-spacing-p-3-5 seller-spacing-space-y-3">
                <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-3">
                  <div className="seller-sizing-w-14 seller-sizing-h-14 seller-surface-rounded-xl seller-layout-overflow-hidden seller-type-bg-slate-100 seller-surface-border seller-color-border-slate-200 seller-layout-shrink-0">
                    <img
                      src={logoUrl}
                      alt={displayName}
                      className="seller-sizing-w-full seller-sizing-h-full seller-layout-object-cover"
                    />
                  </div>
                  <div className="seller-sizing-min-w-0">
                    <h4 className="seller-type-text-xs seller-type-font-black seller-color-text-slate-900 seller-type-truncate">
                      {displayName}
                    </h4>
                    <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-mt-0-5">
                      <span className="seller-sizing-w-2 seller-sizing-h-2 seller-surface-rounded-full seller-type-bg-emerald-500" />
                      <span className="seller-color-text-10px seller-type-font-bold seller-color-text-emerald-600">
                        {storeStatus === "open" ? "Open" : "Closed"}
                      </span>
                    </div>
                    <span className="seller-color-text-10px seller-color-text-slate-500 seller-type-font-medium seller-layout-block seller-type-truncate">
                      {category}
                    </span>
                  </div>
                </div>

                <p className="seller-color-text-11px seller-color-text-slate-600 seller-type-leading-relaxed seller-utility-line-clamp-3">
                  {description}
                </p>

                <div className="seller-spacing-pt-2 seller-color-border-t seller-color-border-slate-100 seller-spacing-space-y-1-5 seller-color-text-11px seller-color-text-slate-600">
                  <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                    <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-color-text-5b21f5 seller-layout-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>{contactNumber}</span>
                  </div>

                  <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                    <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-color-text-5b21f5 seller-layout-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    <span>Service area: {serviceRadius}</span>
                  </div>

                  <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                    <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5 seller-color-text-5b21f5 seller-layout-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="9" strokeWidth="2" />
                      <path strokeLinecap="round" strokeWidth="2" d="M12 7v5l3 3" />
                    </svg>
                    <span>8:00 AM - 10:00 PM (Everyday)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CARD 2: SHOP LOCATION & ADDRESS (Image 5 Exact) ── */}
      <div className="seller-type-bg-white seller-surface-rounded-2xl seller-surface-border seller-color-border-slate-200-90 seller-surface-shadow-2xs seller-spacing-p-5 seller-sm-spacing-p-6">
        <div className="seller-spacing-pb-4 seller-color-border-b seller-color-border-slate-100">
          <h2 className="seller-type-text-base seller-sm-type-text-lg seller-type-font-bold seller-color-text-slate-900 seller-type-tracking-tight">
            Shop Location &amp; Address
          </h2>
          <p className="seller-type-text-xs seller-color-text-slate-500 seller-spacing-mt-0-5">
            Set your store address and service area for customer delivery and pickup.
          </p>
        </div>

        <div className="seller-layout-grid seller-layout-grid-cols-1 seller-lg-layout-grid-cols-12 seller-spacing-gap-6 seller-spacing-pt-5">
          {/* Left Form: Col 8 */}
          <div className="seller-lg-layout-col-span-8 seller-spacing-space-y-3-5">
            <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-spacing-gap-3-5">
              {/* Address Line 1 */}
              <div className="seller-sm-layout-col-span-2">
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  Address Line 1 <span className="seller-color-text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="123, Main Market Road"
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                  required
                />
              </div>

              {/* Address Line 2 */}
              <div className="seller-sm-layout-col-span-2">
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  Address Line 2
                </label>
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="Shop number, building name (optional)"
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                />
              </div>

              {/* Landmark */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  Landmark
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near Shiv Mandir"
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                />
              </div>

              {/* City */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  City <span className="seller-color-text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bhopal"
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                  required
                />
              </div>

              {/* State */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  State <span className="seller-color-text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Madhya Pradesh"
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                  required
                />
              </div>

              {/* PIN Code */}
              <div>
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  PIN Code <span className="seller-color-text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="462001"
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium"
                  required
                />
              </div>

              {/* Service Radius */}
              <div className="seller-sm-layout-col-span-2">
                <label className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-800 seller-layout-block seller-spacing-mb-1">
                  Delivery &amp; Service Radius
                </label>
                <select
                  value={serviceRadius}
                  onChange={(e) => setServiceRadius(e.target.value)}
                  className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2 seller-type-text-xs seller-surface-rounded-xl seller-surface-border seller-color-border-slate-200 seller-type-bg-white seller-hover-color-border-slate-300 seller-focus-color-border-5b21f5 seller-focus-surface-outline-none seller-interaction-transition-colors seller-color-text-slate-900 seller-type-font-medium seller-interaction-cursor-pointer"
                >
                  <option value="1 km">1 km (Instant 15-min delivery)</option>
                  <option value="2 km">2 km (Standard neighborhood)</option>
                  <option value="3 km">3 km (Recommended area)</option>
                  <option value="5 km">5 km (Extended delivery)</option>
                  <option value="8 km">8 km (City wide)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Location Preview: Col 4 (Image 5 exact Map preview graphic) */}
          <div className="seller-lg-layout-col-span-4">
            <h3 className="seller-type-text-xs seller-type-font-bold seller-color-text-slate-900 seller-spacing-mb-2">Location Preview</h3>
            <div className="seller-layout-relative seller-sizing-h-56 seller-surface-rounded-2xl seller-layout-overflow-hidden seller-surface-border seller-color-border-slate-200 seller-type-bg-slate-100 seller-surface-shadow-2xs seller-layout-flex seller-layout-items-center seller-layout-justify-center">
              {/* Soft styled street grid map graphic */}
              <svg viewBox="0 0 300 220" className="seller-sizing-w-full seller-sizing-h-full seller-layout-object-cover">
                {/* Background terrain */}
                <rect width="300" height="220" fill="#F1F5F9" />
                <rect x="20" y="20" width="80" height="70" rx="6" fill="#E2E8F0" opacity="0.6" />
                <rect x="120" y="10" width="90" height="50" rx="6" fill="#DCFCE7" opacity="0.5" />
                <rect x="30" y="110" width="100" height="90" rx="6" fill="#E2E8F0" opacity="0.6" />
                <rect x="190" y="90" width="95" height="110" rx="6" fill="#E0F2FE" opacity="0.4" />

                {/* Roads */}
                <path d="M 0 85 L 300 85" stroke="#FFFFFF" strokeWidth="8" />
                <path d="M 150 0 L 150 220" stroke="#FFFFFF" strokeWidth="10" />
                <path d="M 0 170 L 300 170" stroke="#FFFFFF" strokeWidth="6" />
                <path d="M 80 0 L 80 220" stroke="#FFFFFF" strokeWidth="5" />
                <path d="M 230 0 L 230 220" stroke="#FFFFFF" strokeWidth="5" />

                {/* Service Area Radar Circle (matching purple overlay in Image 5) */}
                <circle cx="150" cy="110" r="75" fill="#5B21F5" fillOpacity="0.12" stroke="#5B21F5" strokeWidth="1.5" strokeDasharray="3 3" />
                <circle cx="150" cy="110" r="45" fill="#5B21F5" fillOpacity="0.18" />

                {/* Center Store Pin */}
                <g transform="translate(142, 94)">
                  <path
                    d="M8 0C3.58 0 0 3.58 0 8c0 5.25 8 13 8 13s8-7.75 8-13c0-4.42-3.58-8-8-8z"
                    fill="#5B21F5"
                  />
                  <circle cx="8" cy="8" r="3" fill="#FFFFFF" />
                </g>
              </svg>

              {/* Map Zoom Controls on bottom-right */}
              <div className="seller-layout-absolute seller-layout-right-2-5 seller-layout-bottom-2-5 seller-layout-flex seller-layout-flex-col seller-type-bg-white seller-surface-rounded-lg seller-surface-shadow-md seller-surface-border seller-color-border-slate-200 seller-layout-overflow-hidden seller-type-text-xs seller-type-font-bold seller-color-text-slate-700">
                <button
                  type="button"
                  className="seller-sizing-w-7 seller-sizing-h-7 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-hover-type-bg-slate-50 seller-interaction-transition-colors seller-interaction-cursor-pointer seller-color-border-b seller-color-border-slate-100"
                >
                  +
                </button>
                <button
                  type="button"
                  className="seller-sizing-w-7 seller-sizing-h-7 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-hover-type-bg-slate-50 seller-interaction-transition-colors seller-interaction-cursor-pointer"
                >
                  −
                </button>
              </div>

              {/* Service Radius Pill Badge */}
              <div className="seller-layout-absolute seller-layout-top-2-5 seller-layout-left-2-5 seller-spacing-px-2-5 seller-spacing-py-1 seller-surface-rounded-full seller-type-bg-white-95 seller-effect-backdrop-blur-xs seller-color-text-10px seller-type-font-bold seller-color-text-5b21f5 seller-surface-shadow-xs seller-surface-border seller-color-border-purple-100">
                Radius: {serviceRadius}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
