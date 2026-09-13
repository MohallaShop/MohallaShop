import { useState, useEffect } from "react";
import type { CartItem, User, Address } from "@/types";
import {
  apiFetchAddresses,
  apiSaveAddress,
  apiUpdateAddress,
  apiDeleteAddress,
} from "@/lib/api";
import DeliveryOptionsSelector, { DeliverySelection } from "./DeliveryOptionsSelector";

type CheckoutPageProps = {
  cartItems: CartItem[];
  user: User | null;
  onBackToCart: () => void;
  onProceedToPayment: (selectedAddress: Address, deliverySelection?: DeliverySelection) => void;
};

export default function CheckoutPage({
  cartItems,
  user,
  onBackToCart,
  onProceedToPayment,
}: CheckoutPageProps) {
  const [delivery, setDelivery] = useState<DeliverySelection>({
    type: "instant",
    dateType: "today",
    customDate: new Date().toISOString().split("T")[0],
    slot: "10:00 AM – 12:00 PM",
    effectiveDateLabel: "Today",
    effectiveTimeLabel: "10:00 AM – 12:00 PM",
    summaryLabel: "10–15 mins",
  });

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);

  // Address Form State
  const [formName, setFormName] = useState(user?.name || "");
  const [formPhone, setFormPhone] = useState(user?.mobile || "");
  const [formHouse, setFormHouse] = useState("");
  const [formStreet, setFormStreet] = useState("");
  const [formArea, setFormArea] = useState("");
  const [formCity, setFormCity] = useState("Morena");
  const [formState, setFormState] = useState("Madhya Pradesh");
  const [formPincode, setFormPincode] = useState("476001");
  const [formLandmark, setFormLandmark] = useState("");
  const [formTag, setFormTag] = useState("Home");
  const [formIsDefault, setFormIsDefault] = useState(false);

  // Dynamic calculations supporting Instant, Scheduled, and Self Pickup
  const isPickup = delivery.type === "pickup";
  const primaryShop = cartItems[0]?.shop || "Mohalla Kirana Store";
  const itemTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const deliveryFee = isPickup ? 0 : itemTotal >= 199 || itemTotal === 0 ? 0 : 40;
  const packagingFee = isPickup ? 0 : itemTotal > 0 ? 7 : 0;
  const platformFee = itemTotal > 0 ? 6 : 0;
  const totalPayable = itemTotal + deliveryFee + packagingFee + platformFee;
  const savings = cartItems.reduce((sum, item) => {
    const mrp = item.mrp || Math.round(item.price * 1.15);
    return sum + (mrp > item.price ? (mrp - item.price) * item.qty : 0);
  }, 0);

  // Fetch addresses on mount
  useEffect(() => {
    async function load() {
      if (!user?.id) {
        setAddresses([]);
        setLoadingAddresses(false);
        return;
      }
      setLoadingAddresses(true);
      try {
        const fetched = await apiFetchAddresses(user.id);
        setAddresses(fetched);
        if (fetched.length > 0) {
          const sorted = [...fetched].sort(
            (a, b) => (Number(b.is_default) || 0) - (Number(a.is_default) || 0)
          );
          const defaultAddr = sorted.find(
            (a) => Number(a.is_default) === 1 || Boolean(a.is_default) || Boolean(a.isDefault)
          );
          setSelectedAddressId(defaultAddr?.id || sorted[0].id || null);
        } else {
          setShowAddForm(true);
        }
      } catch (err) {
        console.error("Failed to load addresses:", err);
      } finally {
        setLoadingAddresses(false);
      }
    }
    load();
  }, [user]);

  const resetForm = () => {
    setFormName(user?.name || "");
    setFormPhone(user?.mobile || "");
    setFormHouse("");
    setFormStreet("");
    setFormArea("");
    setFormCity("Morena");
    setFormState("Madhya Pradesh");
    setFormPincode("476001");
    setFormLandmark("");
    setFormTag("Home");
    setFormIsDefault(false);
    setFormError("");
    setEditingAddressId(null);
  };

  const handleStartEdit = (addr: Address) => {
    setEditingAddressId(addr.id || null);
    setFormName(addr.name || user?.name || "");
    setFormPhone(addr.phone || user?.mobile || "");
    setFormHouse(addr.house || "");
    setFormStreet(addr.street || "");
    setFormArea(addr.area || "");
    setFormCity(addr.city || "Morena");
    setFormState(addr.state || "Madhya Pradesh");
    setFormPincode(addr.pincode || "476001");
    setFormLandmark(addr.landmark || "");
    setFormTag(addr.tag || "Home");
    setFormIsDefault(Boolean(addr.is_default || addr.isDefault));
    setShowAddForm(true);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formHouse.trim() || !formStreet.trim() || !formArea.trim()) {
      setFormError("Please fill in Flat/House, Street, and Area");
      return;
    }

    setSavingAddress(true);
    try {
      const addressData: Address = {
        name: formName.trim() || user?.name || "Customer",
        phone: formPhone.trim() || user?.mobile || "",
        house: formHouse.trim(),
        street: formStreet.trim(),
        area: formArea.trim(),
        city: formCity.trim() || "Morena",
        state: formState.trim() || "Madhya Pradesh",
        pincode: formPincode.trim() || "476001",
        landmark: formLandmark.trim(),
        tag: formTag,
        is_default: formIsDefault ? 1 : 0,
      };

      if (editingAddressId) {
        const updatedList = await apiUpdateAddress(editingAddressId, addressData, user?.id || undefined);
        setAddresses(updatedList);
        setSelectedAddressId(editingAddressId);
      } else {
        const res = await apiSaveAddress(addressData, user?.id || undefined);
        setAddresses(res.addresses);
        if (res.address?.id) {
          setSelectedAddressId(res.address.id);
        }
      }

      setShowAddForm(false);
      resetForm();
    } catch (err: any) {
      setFormError(err.message || "Failed to save address. Please try again.");
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id: number) => {
    if (!confirm("Are you sure you want to delete this address?")) return;
    try {
      const updated = await apiDeleteAddress(id, user?.id || undefined);
      setAddresses(updated);
      if (selectedAddressId === id) {
        setSelectedAddressId(updated[0]?.id || null);
      }
    } catch (err) {
      alert("Failed to delete address");
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      const updated = await apiUpdateAddress(id, { is_default: 1 }, user?.id || 1);
      setAddresses(updated);
      setSelectedAddressId(id);
    } catch (err) {
      alert("Failed to update default address");
    }
  };

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const handleProceed = () => {
    if (isPickup) {
      const pickupAddress: Address = selectedAddress || {
        id: 0,
        name: user?.name || "Self Pickup Customer",
        phone: user?.mobile || "9876543210",
        house: `Store Counter (${primaryShop})`,
        street: "Main Bazaar",
        area: "Civil Lines",
        city: "Morena",
        state: "Madhya Pradesh",
        pincode: "476001",
        tag: "Other",
        is_default: 0,
      };
      onProceedToPayment(pickupAddress, delivery);
      return;
    }

    if (!selectedAddress) {
      alert("Please select or add a delivery address to proceed");
      return;
    }
    onProceedToPayment(selectedAddress, delivery);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 animate-fade-in pb-28">
      {/* Checkout Navigation Bar */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E4E0F5] flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToCart}
            className="p-2 -ml-2 rounded-xl hover:bg-[#F0EEFF] text-[#1A1A2E] transition-colors cursor-pointer"
            title="Back to Cart"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-5 h-5">
              <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#1A1A2E] font-display">
              Checkout & Delivery Address
            </h1>
            <p className="text-xs text-[#7C6FA0] mt-0.5">
              Step 2 of 3: Choose delivery location
            </p>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="text-[#16A34A] flex items-center gap-1">✓ Cart</span>
          <span className="text-[#A198BD]">→</span>
          <span className="text-[#5B21F5] bg-[#EDE9FE] px-2.5 py-1 rounded-full">
            2. Address
          </span>
          <span className="text-[#A198BD]">→</span>
          <span className="text-[#7C6FA0]">3. Payment</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Delivery Options & Address Management */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. DELIVERY OPTIONS (Instant, Schedule with time slots, Self Pickup) */}
          <DeliveryOptionsSelector
            value={delivery}
            onChange={setDelivery}
            shopName={primaryShop}
          />

          {/* 2. Self Pickup Store Counter Notice (Shown when Self Pickup is selected) */}
          {isPickup && (
            <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-2xl p-5 shadow-xs space-y-2 animate-fade-in">
              <div className="flex items-center gap-2">
                <span className="text-xl">🏪</span>
                <div>
                  <h2 className="text-sm font-bold text-[#1E40AF] uppercase tracking-wider">
                    Store Self Pickup Active
                  </h2>
                  <p className="text-xs text-[#3B82F6]">
                    You can pick up your packed items directly from the store counter with zero delivery charges.
                  </p>
                </div>
              </div>
              <div className="p-3.5 bg-white border border-[#BFDBFE] rounded-xl text-xs space-y-1">
                <div className="font-bold text-[#1A1A2E] text-sm">{primaryShop}</div>
                <p className="text-[#475569] font-medium">Main Bazaar, Station Road, Morena, Madhya Pradesh - 476001</p>
                <p className="text-[#7C6FA0] text-[11px]">Store Hours: 08:00 AM – 10:00 PM • 📞 +91 98260 12345</p>
                <div className="pt-2 border-t border-[#F0EEFF] flex items-center gap-2 text-[#16A34A] font-bold text-[11px]">
                  <span>✓ Zero Delivery Fee</span>
                  <span>•</span>
                  <span>✓ Zero Packaging Fee</span>
                  <span>•</span>
                  <span>✓ Direct Counter Handover</span>
                </div>
              </div>
            </div>
          )}

          {/* 3. Address Section (Hidden when Self Pickup is active) */}
          {!isPickup && (
            <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">📍</span>
                  <h2 className="text-base font-bold text-[#1A1A2E]">
                    Select Delivery Address
                  </h2>
                </div>
              {!showAddForm && (
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowAddForm(true);
                  }}
                  className="text-xs font-bold text-[#5B21F5] bg-[#EDE9FE] hover:bg-[#DDD6FE] px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                >
                  <span>+</span>
                  <span>Add New Address</span>
                </button>
              )}
            </div>

            {/* Loading Addresses */}
            {loadingAddresses && (
              <div className="py-8 text-center text-xs text-[#7C6FA0]">
                Loading saved delivery addresses...
              </div>
            )}

            {/* List of Saved Addresses */}
            {!loadingAddresses && !showAddForm && (
              <div className="space-y-3">
                {addresses.length === 0 ? (
                  <div className="text-center py-6 border-2 border-dashed border-[#E4E0F5] rounded-xl p-4">
                    <p className="text-xs text-[#7C6FA0] mb-3">No saved addresses found.</p>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(true)}
                      className="bg-[#5B21F5] text-white text-xs font-bold px-4 py-2 rounded-xl"
                    >
                      + Add Delivery Address
                    </button>
                  </div>
                ) : (
                  addresses.map((addr) => {
                    const isSelected = addr.id === selectedAddressId;
                    const isDef = Boolean(addr.is_default || addr.isDefault);
                    return (
                      <div
                        key={addr.id}
                        onClick={() => addr.id && setSelectedAddressId(addr.id)}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer relative ${
                          isSelected
                            ? "border-[#5B21F5] bg-[#FAF9FF] shadow-xs"
                            : "border-[#E4E0F5] hover:border-[#5B21F5]/40 bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center ${
                                isSelected ? "border-[#5B21F5]" : "border-[#C4B8E8]"
                              }`}
                            >
                              {isSelected && (
                                <div className="w-2.5 h-2.5 rounded-full bg-[#5B21F5]" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-[#1A1A2E]">
                                  {addr.name || user?.name || "Customer"}
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B21F5]">
                                  {addr.tag === "Home" ? "🏠 Home" : addr.tag === "Work" ? "💼 Work" : "📍 Other"}
                                </span>
                                {isDef && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#16A34A]">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#475569] mt-1 font-medium leading-relaxed">
                                {addr.house}, {addr.street}, {addr.area}
                              </p>
                              <p className="text-[11px] text-[#7C6FA0]">
                                {addr.city}, {addr.state || "Madhya Pradesh"} - {addr.pincode || "476001"}
                                {addr.landmark ? ` (Near: ${addr.landmark})` : ""}
                              </p>
                              {addr.phone && (
                                <p className="text-[11px] text-[#7C6FA0] mt-0.5">
                                  📞 {addr.phone}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Actions: Edit, Delete, Set Default */}
                          <div
                            className="flex items-center gap-1.5 flex-shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {!isDef && addr.id && (
                              <button
                                type="button"
                                onClick={() => handleSetDefault(addr.id!)}
                                className="text-[10px] text-[#5B21F5] hover:underline font-bold px-2 py-1"
                              >
                                Set Default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleStartEdit(addr)}
                              className="text-xs p-1.5 text-[#5B21F5] hover:bg-[#EDE9FE] rounded-lg transition-colors"
                              title="Edit address"
                            >
                              ✏️
                            </button>
                            <button
                              type="button"
                              onClick={() => addr.id && handleDeleteAddress(addr.id)}
                              className="text-xs p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete address"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Add / Edit Address Form */}
            {showAddForm && (
              <form onSubmit={handleSaveAddress} className="space-y-3.5 pt-2 animate-slide-up">
                <div className="flex items-center justify-between border-b border-[#E4E0F5] pb-2">
                  <h3 className="text-sm font-bold text-[#1A1A2E]">
                    {editingAddressId ? "Edit Delivery Address" : "Add New Delivery Address"}
                  </h3>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(false);
                        resetForm();
                      }}
                      className="text-xs text-[#7C6FA0] hover:text-[#1A1A2E] font-bold"
                    >
                      ✕ Cancel
                    </button>
                  )}
                </div>

                {formError && (
                  <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
                    ⚠️ {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">
                      Recipient Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bhanu Pratap"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">
                      Flat / House No. / Building *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Flat 402, Shivam Enclave"
                      value={formHouse}
                      onChange={(e) => setFormHouse(e.target.value)}
                      className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">
                      Street / Colony Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Station Road"
                      value={formStreet}
                      onChange={(e) => setFormStreet(e.target.value)}
                      className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">
                      Area / Mohalla / Locality *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mahavirpura"
                      value={formArea}
                      onChange={(e) => setFormArea(e.target.value)}
                      className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">
                      Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Near Jain Temple"
                      value={formLandmark}
                      onChange={(e) => setFormLandmark(e.target.value)}
                      className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">City</label>
                    <input
                      type="text"
                      value={formCity}
                      onChange={(e) => setFormCity(e.target.value)}
                      className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">State</label>
                    <input
                      type="text"
                      value={formState}
                      onChange={(e) => setFormState(e.target.value)}
                      className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#1A1A2E] block mb-1">Pincode</label>
                    <input
                      type="text"
                      value={formPincode}
                      onChange={(e) => setFormPincode(e.target.value)}
                      className="w-full bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl px-3 py-2 text-xs outline-none focus:border-[#5B21F5]"
                    />
                  </div>
                </div>

                {/* Tag and Default Checkbox */}
                <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-[#1A1A2E]">Save As:</span>
                    {["Home", "Work", "Other"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setFormTag(t)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                          formTag === t
                            ? "bg-[#5B21F5] text-white border-[#5B21F5]"
                            : "bg-white text-[#7C6FA0] border-[#E4E0F5]"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center gap-2 text-xs font-bold text-[#1A1A2E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formIsDefault}
                      onChange={(e) => setFormIsDefault(e.target.checked)}
                      className="rounded accent-[#5B21F5]"
                    />
                    <span>Save as Default Address</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={savingAddress}
                  className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold py-2.5 rounded-xl shadow-md text-xs transition-all cursor-pointer disabled:opacity-70"
                >
                  {savingAddress ? "Saving to Database..." : "💾 Save & Use Address"}
                </button>
              </form>
            )}
          </div>
          )}

          {/* Order Items Review */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs">
            <h2 className="text-sm font-bold text-[#1A1A2E] uppercase tracking-wider mb-3">
              Order Items ({totalQty})
            </h2>
            <div className="divide-y divide-[#F0EEFF] max-h-60 overflow-y-auto pr-1">
              {cartItems.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-[#F0EEFF] flex items-center justify-center flex-shrink-0 text-sm">
                      {item.emoji || "🛍️"}
                    </span>
                    <div className="truncate">
                      <div className="font-bold text-[#1A1A2E] truncate">{item.name}</div>
                      <div className="text-[11px] text-[#7C6FA0]">{item.shop}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-[11px] text-[#7C6FA0]">
                      {item.qty} × ₹{item.price}
                    </span>
                    <div className="text-[11px] font-black text-[#5B21F5]">
                      ₹{item.price * item.qty}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Checkout Price Summary & Proceed Button */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#1A1A2E] uppercase tracking-wider">
              Checkout Summary
            </h2>

            {/* Delivery Mode Banner */}
            <div className="p-3 bg-[#FAF9FF] border border-[#EDE9FE] rounded-xl text-xs space-y-1">
              <div className="font-bold text-[#5B21F5] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span>{isPickup ? "🏪" : delivery.type === "schedule" ? "⏱️" : "⚡"}</span>
                  <span>{isPickup ? "Store Self Pickup" : delivery.type === "schedule" ? "Scheduled Delivery" : "Instant Delivery"}</span>
                </span>
                <span className="text-[10px] bg-[#EDE9FE] text-[#5B21F5] px-2 py-0.5 rounded-full font-bold uppercase">
                  {delivery.type}
                </span>
              </div>
              <p className="text-[#1A1A2E] font-medium text-[11px]">
                {delivery.summaryLabel}
              </p>
            </div>

            {/* Selected Address Preview or Pickup Notice */}
            <div className="p-3 bg-white border border-[#E4E0F5] rounded-xl text-xs space-y-0.5">
              <div className="font-bold text-[#5B21F5]">
                {isPickup ? "🏪 Pickup Point:" : "📍 Delivering to:"}
              </div>
              {isPickup ? (
                <>
                  <div className="font-bold text-[#1A1A2E]">{primaryShop}</div>
                  <p className="text-[#475569]">Main Bazaar, Station Road, Morena</p>
                  <p className="text-[#16A34A] font-semibold text-[10px]">Zero delivery charges • Direct counter pickup</p>
                </>
              ) : selectedAddress ? (
                <>
                  <div className="font-bold text-[#1A1A2E]">{selectedAddress.name || user?.name || "Customer"}</div>
                  <p className="text-[#475569] truncate">
                    {selectedAddress.house}, {selectedAddress.street}, {selectedAddress.area}
                  </p>
                  <p className="text-[#7C6FA0] text-[11px]">
                    {selectedAddress.city} - {selectedAddress.pincode}
                  </p>
                </>
              ) : (
                <p className="text-red-500 font-bold">Please select or add an address</p>
              )}
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#1A1A2E]">₹{itemTotal}</span>
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Delivery Partner Fee</span>
                {deliveryFee === 0 ? (
                  <span className="font-bold text-[#16A34A]">{isPickup ? "FREE (Self Pickup)" : "FREE"}</span>
                ) : (
                  <span className="font-semibold text-[#1A1A2E]">₹{deliveryFee}</span>
                )}
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Packaging & Safe Bag</span>
                {packagingFee === 0 ? (
                  <span className="font-bold text-[#16A34A]">FREE</span>
                ) : (
                  <span className="font-semibold text-[#1A1A2E]">₹{packagingFee}</span>
                )}
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Platform Support Fee</span>
                <span className="font-semibold text-[#1A1A2E]">₹{platformFee}</span>
              </div>

              {savings > 0 && (
                <div className="flex justify-between text-[#16A34A] font-bold bg-[#DCFCE7]/60 p-2 rounded-xl">
                  <span>Total Discount Savings</span>
                  <span>-₹{savings}</span>
                </div>
              )}

              <div className="h-px bg-[#E4E0F5] my-2" />

              <div className="flex justify-between items-center text-base sm:text-lg font-black text-[#1A1A2E] font-display">
                <span>Order Total</span>
                <span className="text-[#5B21F5]">₹{totalPayable}</span>
              </div>
            </div>

            {/* Proceed to Payment Button */}
            <button
              type="button"
              onClick={handleProceed}
              disabled={!isPickup && !selectedAddress}
              className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-green-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer text-sm disabled:opacity-50"
            >
              <span>Proceed to Payment</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <p className="text-[11px] text-[#7C6FA0] text-center">
              Next step: Choose payment method (COD, UPI, Card, Wallet)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
