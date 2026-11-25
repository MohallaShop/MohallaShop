import React, { useState } from "react";
import type { Seller } from "@seller/types/seller";
import { updateSellerStore } from "@seller/lib/sellerApi";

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
    <div className="sellersellerstoresettings__container-001">
      {saveSuccess && (
        <div className="sellersellerstoresettings__layout-001 animate-fadeIn">
          <div className="sellersellerstoresettings__layout-002">
            <span>✓</span>
            <span>Store profile &amp; location changes saved successfully!</span>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="sellersellerstoresettings__layout-003 animate-fadeIn">
          <span>⚠️</span>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* ── CARD 1: STORE PROFILE (Image 5 Exact) ── */}
      <div className="sellersellerstoresettings__card-001">
        {/* Card Header with Save Changes Button */}
        <div className="sellersellerstoresettings__layout-004">
          <div>
            <h2 className="sellersellerstoresettings__heading-001">
              Store Profile
            </h2>
            <p className="sellersellerstoresettings__copy-001">
              Manage your store name, category, contact details, description and basic information.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleSaveAll()}
            disabled={isSaving}
            className="sellersellerstoresettings__action-button-001"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        {/* Form & Live Store Preview Grid (Image 5 exact layout) */}
        <div className="sellersellerstoresettings__grid-001">
          {/* Left Form: Col 8 */}
          <div className="sellersellerstoresettings__container-002">
            {/* Store Logo / Image Row */}
            <div>
              <label className="sellersellerstoresettings__field-label-001">
                Store Logo / Image
              </label>
              <div className="sellersellerstoresettings__layout-005">
                <div className="sellersellerstoresettings__container-003">
                  <img
                    src={logoUrl}
                    alt={displayName}
                    className="sellersellerstoresettings__image-001"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "/images/1542838132-92c53300491e.jpg";
                    }}
                  />
                </div>
                <div className="sellersellerstoresettings__container-004">
                  <div className="sellersellerstoresettings__layout-006">
                    <span>🔒</span>
                    <span>Locked (Admin Verified)</span>
                  </div>
                  <p className="sellersellerstoresettings__copy-002">
                    Store logo &amp; shop photo are locked to protect verified store identity. Contact Admin to request changes.
                  </p>
                </div>
              </div>
            </div>

            {/* 2-Column Inputs Grid */}
            <div className="sellersellerstoresettings__grid-002">
              {/* Store Name (Legal Business Name) */}
              <div>
                <label className="sellersellerstoresettings__field-label-002">
                  Store Name (Legal Business Name) <span className="sellersellerstoresettings__text-001">*</span>
                </label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="sellersellerstoresettings__form-field-001"
                  required
                />
              </div>

              {/* Shop Display Name */}
              <div>
                <label className="sellersellerstoresettings__field-label-002">
                  Shop Display Name (Customer-Facing) <span className="sellersellerstoresettings__text-001">*</span>
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="sellersellerstoresettings__form-field-001"
                  required
                />
              </div>

              {/* Business Category */}
              <div>
                <label className="sellersellerstoresettings__field-label-002">
                  Business Category <span className="sellersellerstoresettings__text-001">*</span>
                </label>
                <div className="sellersellerstoresettings__container-005">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="sellersellerstoresettings__form-field-002"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <svg className="sellersellerstoresettings__icon-001" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Contact Phone Number */}
              <div>
                <label className="sellersellerstoresettings__field-label-002">
                  Contact Phone Number <span className="sellersellerstoresettings__text-001">*</span>
                </label>
                <input
                  type="tel"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="sellersellerstoresettings__form-field-001"
                  required
                />
              </div>

              {/* Email Address */}
              <div className="sellersellerstoresettings__container-006">
                <label className="sellersellerstoresettings__field-label-002">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="sellersellerstoresettings__form-field-001"
                />
              </div>

              {/* Store Description & Bio */}
              <div className="sellersellerstoresettings__container-006">
                <label className="sellersellerstoresettings__field-label-002">
                  Store Description &amp; Bio
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={500}
                  className="sellersellerstoresettings__form-field-003"
                />
                <div className="sellersellerstoresettings__container-007">
                  {description.length}/500 characters
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Preview: Col 4 (Image 5 exact) */}
          <div className="sellersellerstoresettings__container-008">
            <div className="sellersellerstoresettings__container-009">
              <h3 className="sellersellerstoresettings__heading-002">Store Preview</h3>
              <p className="sellersellerstoresettings__copy-003">
                This is how your store appears to customers.
              </p>

              {/* Customer Facing Store Card Preview */}
              <div className="sellersellerstoresettings__card-002">
                <div className="sellersellerstoresettings__layout-007">
                  <div className="sellersellerstoresettings__container-010">
                    <img
                      src={logoUrl}
                      alt={displayName}
                      className="sellersellerstoresettings__image-001"
                    />
                  </div>
                  <div className="sellersellerstoresettings__container-011">
                    <h4 className="sellersellerstoresettings__heading-003">
                      {displayName}
                    </h4>
                    <div className="sellersellerstoresettings__layout-008">
                      <span className="sellersellerstoresettings__status-badge-001" />
                      <span className="sellersellerstoresettings__text-002">
                        {storeStatus === "open" ? "Open" : "Closed"}
                      </span>
                    </div>
                    <span className="sellersellerstoresettings__text-003">
                      {category}
                    </span>
                  </div>
                </div>

                <p className="sellersellerstoresettings__copy-004">
                  {description}
                </p>

                <div className="sellersellerstoresettings__container-012">
                  <div className="sellersellerstoresettings__layout-002">
                    <svg className="sellersellerstoresettings__icon-002" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>{contactNumber}</span>
                  </div>

                  <div className="sellersellerstoresettings__layout-002">
                    <svg className="sellersellerstoresettings__icon-002" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    <span>Service area: {serviceRadius}</span>
                  </div>

                  <div className="sellersellerstoresettings__layout-002">
                    <svg className="sellersellerstoresettings__icon-002" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
      <div className="sellersellerstoresettings__card-001">
        <div className="sellersellerstoresettings__container-013">
          <h2 className="sellersellerstoresettings__heading-001">
            Shop Location &amp; Address
          </h2>
          <p className="sellersellerstoresettings__copy-001">
            Set your store address and service area for customer delivery and pickup.
          </p>
        </div>

        <div className="sellersellerstoresettings__grid-001">
          {/* Left Form: Col 8 */}
          <div className="sellersellerstoresettings__container-014">
            <div className="sellersellerstoresettings__grid-003">
              {/* Address Line 1 */}
              <div className="sellersellerstoresettings__container-006">
                <label className="sellersellerstoresettings__field-label-002">
                  Address Line 1 <span className="sellersellerstoresettings__text-001">*</span>
                </label>
                <input
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="123, Main Market Road"
                  className="sellersellerstoresettings__form-field-001"
                  required
                />
              </div>

              {/* Address Line 2 */}
              <div className="sellersellerstoresettings__container-006">
                <label className="sellersellerstoresettings__field-label-002">
                  Address Line 2
                </label>
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="Shop number, building name (optional)"
                  className="sellersellerstoresettings__form-field-001"
                />
              </div>

              {/* Landmark */}
              <div>
                <label className="sellersellerstoresettings__field-label-002">
                  Landmark
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near Shiv Mandir"
                  className="sellersellerstoresettings__form-field-001"
                />
              </div>

              {/* City */}
              <div>
                <label className="sellersellerstoresettings__field-label-002">
                  City <span className="sellersellerstoresettings__text-001">*</span>
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bhopal"
                  className="sellersellerstoresettings__form-field-001"
                  required
                />
              </div>

              {/* State */}
              <div>
                <label className="sellersellerstoresettings__field-label-002">
                  State <span className="sellersellerstoresettings__text-001">*</span>
                </label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Madhya Pradesh"
                  className="sellersellerstoresettings__form-field-001"
                  required
                />
              </div>

              {/* PIN Code */}
              <div>
                <label className="sellersellerstoresettings__field-label-002">
                  PIN Code <span className="sellersellerstoresettings__text-001">*</span>
                </label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="462001"
                  className="sellersellerstoresettings__form-field-001"
                  required
                />
              </div>

              {/* Service Radius */}
              <div className="sellersellerstoresettings__container-006">
                <label className="sellersellerstoresettings__field-label-002">
                  Delivery &amp; Service Radius
                </label>
                <select
                  value={serviceRadius}
                  onChange={(e) => setServiceRadius(e.target.value)}
                  className="sellersellerstoresettings__form-field-004"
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
          <div className="sellersellerstoresettings__container-008">
            <h3 className="sellersellerstoresettings__heading-004">Location Preview</h3>
            <div className="sellersellerstoresettings__layout-009">
              {/* Soft styled street grid map graphic */}
              <svg viewBox="0 0 300 220" className="sellersellerstoresettings__icon-003">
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
              <div className="sellersellerstoresettings__card-003">
                <button
                  type="button"
                  className="sellersellerstoresettings__action-button-002"
                >
                  +
                </button>
                <button
                  type="button"
                  className="sellersellerstoresettings__action-button-003"
                >
                  −
                </button>
              </div>

              {/* Service Radius Pill Badge */}
              <div className="sellersellerstoresettings__pill-001">
                Radius: {serviceRadius}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
