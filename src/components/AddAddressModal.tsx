import React, { useState, useEffect, useRef } from "react";
import type { Address, User } from "@/types";
import { DeliveryLocationMap } from "./DeliveryLocationMap";
import {
  getDetailedLocationFromCoords,
  searchAddressSuggestions,
  type LocationSuggestion,
} from "@/lib/location";

interface AddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  editingAddress?: Address | null;
  onSaveAddress: (address: Address) => Promise<void>;
}

export const AddAddressModal: React.FC<AddAddressModalProps> = ({
  isOpen,
  onClose,
  user,
  editingAddress,
  onSaveAddress,
}) => {
  // Step 1 = "map", Step 2 = "details"
  const [step, setStep] = useState<"map" | "details">("map");

  // Coordinates
  const [currentGps, setCurrentGps] = useState<{ lat: number; lon: number; accuracy: number } | null>(null);
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsAccuracyNotice, setGpsAccuracyNotice] = useState("");

  // Search
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Address Details Form State
  const [detectedAddressTitle, setDetectedAddressTitle] = useState("");
  const [detectedAddressSubtitle, setDetectedAddressSubtitle] = useState("");
  const [city, setCity] = useState("");
  const [areaStreet, setAreaStreet] = useState("");
  const [completeAddress, setCompleteAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [pincode, setPincode] = useState("");
  const [state, setState] = useState("");
  const [contactType, setContactType] = useState<"myself" | "someone_else">("myself");
  const [receiverName, setReceiverName] = useState(user?.name || "");
  const [receiverPhone, setReceiverPhone] = useState(user?.mobile || "");
  const [tag, setTag] = useState<string>("Home");
  const [isDefault, setIsDefault] = useState(true);

  // Status
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  // Initialize or reset when modal opens
  useEffect(() => {
    if (!isOpen) {
      if (watchIdRef.current !== null) {
        navigator.geolocation?.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    if (editingAddress) {
      // Prefill for editing
      setStep("details");
      setReceiverName(editingAddress.receiver_name || editingAddress.name || user?.name || "");
      setReceiverPhone(editingAddress.receiver_phone || editingAddress.phone || user?.mobile || "");
      setCompleteAddress(editingAddress.complete_address || editingAddress.house || "");
      setAreaStreet([editingAddress.street, editingAddress.area].filter(Boolean).join(", ") || editingAddress.area || "");
      setCity(editingAddress.city || "");
      setState(editingAddress.state || "");
      setPincode(editingAddress.pincode || "");
      setLandmark(editingAddress.landmark || "");
      setTag(editingAddress.tag || "Home");
      setIsDefault(Boolean(editingAddress.is_default || editingAddress.isDefault));
      if (editingAddress.latitude && editingAddress.longitude) {
        setSelectedCoords({ lat: editingAddress.latitude, lon: editingAddress.longitude });
      }
    } else {
      // Fresh new address -> start with map
      setStep("map");
      setReceiverName(user?.name || "");
      setReceiverPhone(user?.mobile || "");
      setCompleteAddress("");
      setAreaStreet("");
      setCity("");
      setState("");
      setPincode("");
      setLandmark("");
      setTag("Home");
      setIsDefault(true);
      setFormError("");
      handleDetectLiveLocation();
    }
  }, [isOpen, editingAddress, user]);

  /**
   * Real Device GPS detection with maximumAge: 0
   */
  const handleDetectLiveLocation = () => {
    if (!navigator.geolocation) return;

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    setIsDetectingGps(true);
    setFormError("");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setIsDetectingGps(false);
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const accuracy = pos.coords.accuracy;

        setCurrentGps({ lat, lon, accuracy });
        setSelectedCoords({ lat, lon });

        if (accuracy > 100) {
          setGpsAccuracyNotice(`Location is approximate (±${Math.round(accuracy)}m). Pan map to fine-tune.`);
        } else {
          setGpsAccuracyNotice(`GPS Accuracy: ±${Math.round(accuracy)}m`);
        }

        // Reverse geocode
        try {
          const detailed = await getDetailedLocationFromCoords(lat, lon);
          updateFormFromGeocode(detailed);
        } catch {}
      },
      () => {
        setIsDetectingGps(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  /**
   * Update address form details when coordinates change
   */
  const updateFormFromGeocode = (detailed: LocationSuggestion) => {
    setDetectedAddressTitle(detailed.title);
    setDetectedAddressSubtitle(detailed.subtitle);
    if (detailed.city) setCity(detailed.city);
    if (detailed.state) setState(detailed.state);
    if (detailed.pincode) setPincode(detailed.pincode);

    const combinedAreaStreet = [detailed.street, detailed.area].filter(Boolean).join(", ") || detailed.title;
    setAreaStreet(combinedAreaStreet);

    if (detailed.subtitle.includes("Near ")) {
      const match = detailed.subtitle.match(/Near\s+([^,]+)/i);
      if (match && match[1]) {
        setLandmark((prev) => prev || match[1].trim());
      }
    }
  };

  /**
   * Map center changed by user dragging/panning
   */
  const handleMapCenterChange = async (lat: number, lon: number) => {
    setSelectedCoords({ lat, lon });
    try {
      const detailed = await getDetailedLocationFromCoords(lat, lon);
      updateFormFromGeocode(detailed);
    } catch {}
  };

  /**
   * Search suggestions for location
   */
  const handleSearchChange = async (query: string) => {
    setSearchQuery(query);
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    setIsSearching(true);
    try {
      const results = await searchAddressSuggestions(query);
      setSuggestions(results);
      setShowDropdown(true);
    } catch {
      setSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSuggestion = (sug: LocationSuggestion) => {
    setShowDropdown(false);
    setSearchQuery(sug.title);
    if (sug.lat && sug.lon) {
      setSelectedCoords({ lat: sug.lat, lon: sug.lon });
      updateFormFromGeocode(sug);
    }
  };

  /**
   * Submit and Save Address
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!completeAddress.trim()) {
      setFormError("Please enter your complete address (House/Flat No., Building name).");
      return;
    }
    if (!receiverName.trim()) {
      setFormError("Please enter receiver's name.");
      return;
    }
    if (!receiverPhone.trim() || receiverPhone.trim().length < 10) {
      setFormError("Please enter a valid 10-digit phone number.");
      return;
    }

    setIsSubmitting(true);

    const fullFormatted = [
      completeAddress.trim(),
      areaStreet.trim(),
      city.trim(),
      state.trim(),
      pincode.trim(),
    ]
      .filter(Boolean)
      .join(", ");

    const mapLink = selectedCoords
      ? `https://maps.google.com/?q=${selectedCoords.lat},${selectedCoords.lon}`
      : "";

    const payload: Address = {
      ...(editingAddress?.id ? { id: editingAddress.id } : {}),
      name: receiverName.trim(),
      phone: receiverPhone.trim(),
      receiver_name: receiverName.trim(),
      receiver_phone: receiverPhone.trim(),
      house: completeAddress.trim(),
      street: areaStreet.trim(),
      area: areaStreet.trim() || detectedAddressTitle || "Local Area",
      city: city.trim() || "Morena",
      state: state.trim() || "Madhya Pradesh",
      pincode: pincode.trim() || "476001",
      landmark: landmark.trim(),
      map_link: mapLink,
      maps_link: mapLink,
      latitude: selectedCoords?.lat ?? null,
      longitude: selectedCoords?.lon ?? null,
      complete_address: completeAddress.trim(),
      formatted_address: fullFormatted,
      tag,
      is_default: isDefault,
    };

    try {
      await onSaveAddress(payload);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "Failed to save address. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[650] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-xs animate-fade-in">
      {/* Backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Content */}
      <div className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden z-10 max-h-[92vh] flex flex-col animate-slide-up">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-[#E4E0F5] flex items-center justify-between bg-white sticky top-0 z-20">
          <div className="flex items-center gap-2">
            {step === "details" && !editingAddress && (
              <button
                type="button"
                onClick={() => setStep("map")}
                className="w-8 h-8 rounded-full bg-[#F4F1FF] hover:bg-[#EBE6FD] text-[#5B21F5] flex items-center justify-center font-bold text-sm transition-colors cursor-pointer mr-1"
                aria-label="Back to Map"
              >
                ←
              </button>
            )}
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#1A1A2E]">
                {step === "map"
                  ? "Add delivery location"
                  : editingAddress
                  ? "Edit address details"
                  : "Add address details"}
              </h3>
              <p className="text-xs text-[#7C6FA0]">
                {step === "map"
                  ? "Pinpoint your exact doorstep on the map"
                  : "Provide flat number and contact information"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F4F1FF] hover:bg-[#EBE6FD] text-[#5B21F5] flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          {/* ══════════════════════════════════════════════════════
              SCREEN 3: MAP / PIN SELECTION SCREEN
             ══════════════════════════════════════════════════════ */}
          {step === "map" && (
            <div className="space-y-3.5">
              {/* Search Bar */}
              <div className="relative z-[500]">
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-gray-400 text-sm pointer-events-none">
                    🔍
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search for a new area, locality, street..."
                    className="w-full pl-10 pr-10 py-2.5 bg-[#FAF9FF] border border-[#D4CEF2] focus:border-emerald-500 focus:bg-white focus:outline-none rounded-2xl text-xs sm:text-sm text-[#1A1A2E] placeholder-gray-400 font-medium transition-all shadow-xs"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setShowDropdown(false);
                      }}
                      className="absolute right-3 text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Suggestions Dropdown */}
                {showDropdown && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-[#E4E0F5] rounded-2xl shadow-xl overflow-hidden max-h-48 overflow-y-auto z-50 divide-y divide-[#F4F1FF]">
                    {suggestions.map((sug, i) => (
                      <div
                        key={i}
                        onClick={() => handleSelectSuggestion(sug)}
                        className="p-3 hover:bg-emerald-50/60 cursor-pointer transition-colors flex items-start gap-2.5 text-left"
                      >
                        <span className="text-sm mt-0.5 text-emerald-600 flex-shrink-0">📍</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#1A1A2E] truncate">{sug.title}</p>
                          <p className="text-[11px] text-[#7C6FA0] truncate">{sug.subtitle}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Real Google Map with Fixed Center Pin */}
              <div className="w-full">
                <DeliveryLocationMap
                  currentGps={currentGps}
                  deliveryLat={selectedCoords?.lat ?? null}
                  deliveryLon={selectedCoords?.lon ?? null}
                  locationTitle={detectedAddressTitle || "Move map to set doorstep"}
                  isDetecting={isDetectingGps}
                  gpsAccuracyNotice={gpsAccuracyNotice}
                  onLocationChange={handleMapCenterChange}
                  onRecenterGps={handleDetectLiveLocation}
                  heightClass="h-72 sm:h-80"
                />
              </div>

              {/* Detected Location Card & Proceed Button */}
              <div className="p-3.5 bg-emerald-50/60 border border-emerald-200 rounded-2xl flex flex-col gap-2.5">
                <div className="flex items-start gap-2.5">
                  <span className="text-lg text-emerald-600 mt-0.5 flex-shrink-0">📍</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-[#1A1A2E] leading-snug">
                      {detectedAddressTitle || "Selected doorstep location"}
                    </p>
                    <p className="text-[11px] text-[#7C6FA0] mt-0.5 leading-snug">
                      {detectedAddressSubtitle || "Position pin exactly where delivery partner should arrive"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep("details")}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-extrabold text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Update the pin & proceed</span>
                  <span>➔</span>
                </button>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              SCREEN 4: ADD ADDRESS DETAILS FORM
             ══════════════════════════════════════════════════════ */}
          {step === "details" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 animate-fade-in">
                  <span>⚠️</span>
                  <span>{formError}</span>
                </div>
              )}

              {/* Pre-filled Location Details Banner */}
              <div className="p-3 bg-[#FAF9FF] border border-[#E4E0F5] rounded-2xl flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base text-emerald-600 flex-shrink-0">📍</span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1A1A2E] truncate">
                      {detectedAddressTitle || areaStreet || "Selected Pin Location"}
                    </p>
                    <p className="text-[10.5px] text-[#7C6FA0] truncate">
                      {[city, state, pincode].filter(Boolean).join(", ")}
                    </p>
                  </div>
                </div>
                {!editingAddress && (
                  <button
                    type="button"
                    onClick={() => setStep("map")}
                    className="text-xs font-bold text-emerald-700 hover:underline flex-shrink-0 cursor-pointer"
                  >
                    Change Pin
                  </button>
                )}
              </div>

              {/* Section 1: Address Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#1A1A2E] uppercase tracking-wider">
                  Address details
                </h4>

                {/* City & Area/Street (Pre-filled from Map) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#7C6FA0] mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#D4CEF2] rounded-xl text-xs text-[#1A1A2E] font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#7C6FA0] mb-1">
                      Area, street
                    </label>
                    <input
                      type="text"
                      value={areaStreet}
                      onChange={(e) => setAreaStreet(e.target.value)}
                      placeholder="Area, Locality"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#D4CEF2] rounded-xl text-xs text-[#1A1A2E] font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Complete Address (Required Manual Input) */}
                <div>
                  <label className="block text-[11px] font-bold text-[#1A1A2E] mb-1">
                    Enter complete address*
                  </label>
                  <input
                    type="text"
                    required
                    value={completeAddress}
                    onChange={(e) => setCompleteAddress(e.target.value)}
                    placeholder="e.g. Flat 402, Shivam Enclave, 3rd Floor"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D4CEF2] rounded-xl text-xs text-[#1A1A2E] font-medium focus:border-emerald-500 focus:outline-none placeholder-gray-400"
                  />
                  <span className="text-[10px] text-[#7C6FA0] mt-0.5 block">
                    House/Flat/Block number, building name, or floor
                  </span>
                </div>

                {/* Landmark (Optional) */}
                <div>
                  <label className="block text-[11px] font-bold text-[#7C6FA0] mb-1">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g. Near Jain Temple, Opposite SBI ATM"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D4CEF2] rounded-xl text-xs text-[#1A1A2E] font-medium focus:border-emerald-500 focus:outline-none placeholder-gray-400"
                  />
                </div>
              </div>

              {/* Section 2: Contact Details */}
              <div className="space-y-3 pt-2 border-t border-[#E4E0F5]">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-[#1A1A2E] uppercase tracking-wider">
                    Contact details
                  </h4>

                  {/* Myself vs Someone else */}
                  <div className="flex items-center gap-3 text-xs font-medium text-[#1A1A2E]">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="contactType"
                        checked={contactType === "myself"}
                        onChange={() => {
                          setContactType("myself");
                          setReceiverName(user?.name || "");
                          setReceiverPhone(user?.mobile || "");
                        }}
                        className="accent-emerald-600"
                      />
                      <span>Myself</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="contactType"
                        checked={contactType === "someone_else"}
                        onChange={() => {
                          setContactType("someone_else");
                          setReceiverName("");
                          setReceiverPhone("");
                        }}
                        className="accent-emerald-600"
                      />
                      <span>Someone else</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#1A1A2E] mb-1">
                      Receiver's name*
                    </label>
                    <input
                      type="text"
                      required
                      value={receiverName}
                      onChange={(e) => setReceiverName(e.target.value)}
                      placeholder="Receiver's name"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#D4CEF2] rounded-xl text-xs text-[#1A1A2E] font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#1A1A2E] mb-1">
                      Receiver's phone number*
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={receiverPhone}
                      onChange={(e) => setReceiverPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#D4CEF2] rounded-xl text-xs text-[#1A1A2E] font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Save address as */}
              <div className="space-y-2.5 pt-2 border-t border-[#E4E0F5]">
                <label className="block text-xs font-bold text-[#1A1A2E] uppercase tracking-wider">
                  Save address as:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { key: "Home", label: "Home", emoji: "🏠" },
                    { key: "Work", label: "Work", emoji: "🏢" },
                    { key: "Hotel", label: "Hotel", emoji: "🏨" },
                    { key: "Other", label: "Other", emoji: "👥" },
                  ].map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setTag(t.key)}
                      className={`py-2 px-1 rounded-xl text-xs font-extrabold flex flex-col items-center gap-1 border-2 transition-all cursor-pointer ${
                        tag === t.key
                          ? "border-emerald-600 bg-emerald-50/80 text-emerald-800 shadow-xs"
                          : "border-[#E4E0F5] bg-white text-[#7C6FA0] hover:border-emerald-300"
                      }`}
                    >
                      <span className="text-base">{t.emoji}</span>
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>

                {/* Default Address Checkbox */}
                <label className="flex items-center gap-2 mt-2 text-xs font-semibold text-[#1A1A2E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    className="w-4 h-4 rounded-md accent-emerald-600 cursor-pointer"
                  />
                  <span>Make this my default delivery address</span>
                </label>
              </div>

              {/* Submit Button */}
              <div className="pt-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60 text-white font-extrabold text-sm rounded-xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving Address...</span>
                    </>
                  ) : (
                    <span>Save Address & Proceed</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
