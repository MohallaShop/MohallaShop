import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { Address, User } from "@/types";
import { DeliveryLocationMap } from "./DeliveryLocationMap";
import {
  getDetailedLocationFromCoords,
  searchAddressSuggestions,
  cleanDuplicateAddressText,
  type LocationSuggestion,
} from "@/lib/location";

const parseGoogleMapsCoords = (text: string): { lat: number; lon: number } | null => {
  if (!text) return null;
  const atMatch = text.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lon = parseFloat(atMatch[2]);
    if (!isNaN(lat) && !isNaN(lon)) return { lat, lon };
  }
  const qMatch = text.match(/[?&](?:q|ll)=(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/);
  if (qMatch) {
    const lat = parseFloat(qMatch[1]);
    const lon = parseFloat(qMatch[2]);
    if (!isNaN(lat) && !isNaN(lon)) return { lat, lon };
  }
  const plainMatch = text.match(/(-?\d{1,2}\.\d+)[,\s]+(-?\d{1,3}\.\d+)/);
  if (plainMatch) {
    const lat = parseFloat(plainMatch[1]);
    const lon = parseFloat(plainMatch[2]);
    if (!isNaN(lat) && !isNaN(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      return { lat, lon };
    }
  }
  return null;
};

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
  const [googleMapLocation, setGoogleMapLocation] = useState("");
  const [showGoogleMapPicker, setShowGoogleMapPicker] = useState(false);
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

  // Keyboard navigation & focus management refs
  const houseInputRef = useRef<HTMLInputElement | null>(null);
  const areaInputRef = useRef<HTMLInputElement | null>(null);
  const landmarkInputRef = useRef<HTMLInputElement | null>(null);
  const receiverNameInputRef = useRef<HTMLInputElement | null>(null);
  const receiverPhoneInputRef = useRef<HTMLInputElement | null>(null);
  const submitBtnRef = useRef<HTMLButtonElement | null>(null);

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
      // Prefill for editing with deduplication
      setReceiverName(editingAddress.receiver_name || editingAddress.name || user?.name || "");
      setReceiverPhone(editingAddress.receiver_phone || editingAddress.phone || user?.mobile || "");
      setContactType(
        editingAddress.receiver_name && user?.name && editingAddress.receiver_name !== user.name
          ? "someone_else"
          : "myself"
      );

      // Clean house / complete address
      const cleanHouse = cleanDuplicateAddressText(editingAddress.complete_address || editingAddress.house || "");
      setCompleteAddress(cleanHouse);

      // Clean area and street without duplicating
      let rawArea = "";
      const s = (editingAddress.street || "").trim();
      const a = (editingAddress.area || "").trim();
      if (s && a) {
        if (s.toLowerCase() === a.toLowerCase() || s.toLowerCase().includes(a.toLowerCase())) {
          rawArea = s;
        } else if (a.toLowerCase().includes(s.toLowerCase())) {
          rawArea = a;
        } else {
          rawArea = `${s}, ${a}`;
        }
      } else {
        rawArea = a || s || "";
      }
      setAreaStreet(cleanDuplicateAddressText(rawArea));

      setCity(editingAddress.city || "");
      setState(editingAddress.state || "");
      setPincode(editingAddress.pincode || "");
      setLandmark(editingAddress.landmark || "");
      setTag(editingAddress.tag || "Home");
      setIsDefault(Boolean(editingAddress.is_default || editingAddress.isDefault));
      const existingMapLink = editingAddress.map_link || editingAddress.maps_link || "";
      setGoogleMapLocation(existingMapLink);
      setShowGoogleMapPicker(Boolean(existingMapLink || (editingAddress.latitude && editingAddress.longitude)));
      if (editingAddress.latitude && editingAddress.longitude) {
        setSelectedCoords({ lat: editingAddress.latitude, lon: editingAddress.longitude });
      }
    } else {
      // Fresh new address -> initialize form
      setReceiverName(user?.name || "");
      setReceiverPhone(user?.mobile || "");
      setCompleteAddress("");
      setAreaStreet("");
      setCity("");
      setState("");
      setPincode("");
      setLandmark("");
      setGoogleMapLocation("");
      setShowGoogleMapPicker(false);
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
          const detailed = await getDetailedLocationFromCoords(lat, lon, accuracy);
          updateFormFromGeocode(detailed, false);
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
  const updateFormFromGeocode = (detailed: LocationSuggestion, fillArea = false) => {
    setDetectedAddressTitle(detailed.title);
    setDetectedAddressSubtitle(detailed.subtitle);
    if (detailed.city) setCity(detailed.city);
    if (detailed.state) setState(detailed.state);
    if (detailed.pincode) setPincode(detailed.pincode);

    // Only set areaStreet if explicitly requested (e.g. user selected from search), NEVER on pin drag
    if (fillArea) {
      const combinedAreaStreet = [detailed.street, detailed.area].filter(Boolean).join(", ") || detailed.title;
      setAreaStreet(combinedAreaStreet);
    }
  };

  /**
   * Map center changed by user dragging/panning
   * User explicitly requested: Do NOT auto-fill area, street, locality when moving pin!
   */
  const handleMapCenterChange = async (lat: number, lon: number) => {
    setSelectedCoords({ lat, lon });
    try {
      const detailed = await getDetailedLocationFromCoords(lat, lon);
      updateFormFromGeocode(detailed, false);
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

  const handleBackStep = () => {
    onClose();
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
    if (!areaStreet.trim()) {
      setFormError("Please enter Area, Street, or Locality.");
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

    const cleanHouse = cleanDuplicateAddressText(completeAddress.trim());
    const cleanArea = cleanDuplicateAddressText(areaStreet.trim()) || detectedAddressTitle || "Local Area";

    const fullFormatted = [
      cleanHouse,
      cleanArea,
      city.trim() || "Morena",
      state.trim() || "Madhya Pradesh",
      pincode.trim() || "476001",
    ]
      .filter(Boolean)
      .join(", ");

    const mapLink = googleMapLocation.trim() || (selectedCoords
      ? `https://maps.google.com/?q=${selectedCoords.lat},${selectedCoords.lon}`
      : "");

    const payload: Address = {
      ...(editingAddress?.id ? { id: editingAddress.id } : {}),
      name: receiverName.trim(),
      phone: receiverPhone.trim(),
      receiver_name: receiverName.trim(),
      receiver_phone: receiverPhone.trim(),
      house: cleanHouse,
      complete_address: cleanHouse,
      street: cleanArea,
      area: cleanArea,
      city: city.trim() || "Morena",
      state: state.trim() || "Madhya Pradesh",
      pincode: pincode.trim() || "476001",
      landmark: landmark.trim(),
      map_link: mapLink,
      maps_link: mapLink,
      latitude: selectedCoords?.lat ?? null,
      longitude: selectedCoords?.lon ?? null,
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

  const modalContent = (
    <div className="addaddressmodal__overlay-001 animate-fade-in">
      {/* Full Window Modal Content */}
      <div className="addaddressmodal__layout-001">
        {/* Modal Header with Clear Back Button */}
        <div className="addaddressmodal__layout-002">
          <div className="addaddressmodal__layout-003">
            <button
              type="button"
              onClick={handleBackStep}
              className="addaddressmodal__action-button-001"
              title="Go back one step"
            >
              ← Back
            </button>
            <div>
              <h3 className="addaddressmodal__heading-001">
                {editingAddress
                  ? "Edit delivery address"
                  : "Add new delivery address"}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="addaddressmodal__action-button-002"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="addaddressmodal__container-001">
          <div className="addaddressmodal__container-002">
            <div className="addaddressmodal__container-003">
                {/* Search Bar */}
                <div className="addaddressmodal__container-004">
                  <div className="addaddressmodal__layout-004">
                    <span className="addaddressmodal__text-001">
                      🔍
                    </span>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (suggestions.length > 0) {
                            handleSelectSuggestion(suggestions[0]);
                          } else {
                            (e.target as HTMLInputElement).blur();
                          }
                        }
                      }}
                      placeholder="Search for a new area, locality, street..."
                      className="addaddressmodal__form-field-001"
                      style={{ userSelect: "text", WebkitUserSelect: "text" }}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setShowDropdown(false);
                        }}
                        className="addaddressmodal__action-button-003"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Suggestions Dropdown */}
                  {showDropdown && suggestions.length > 0 && (
                    <div className="addaddressmodal__card-001">
                      {suggestions.map((sug, i) => (
                        <div
                          key={i}
                          onClick={() => handleSelectSuggestion(sug)}
                          className="addaddressmodal__layout-005"
                        >
                          <span className="addaddressmodal__text-002">📍</span>
                          <div className="addaddressmodal__container-005">
                            <p className="addaddressmodal__copy-001">{sug.title}</p>
                            <p className="addaddressmodal__copy-002">{sug.subtitle}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Real Google Map with Fixed Center Pin */}
                <div className="addaddressmodal__container-006">
                  <DeliveryLocationMap
                    currentGps={currentGps}
                    deliveryLat={selectedCoords?.lat ?? null}
                    deliveryLon={selectedCoords?.lon ?? null}
                    locationTitle={detectedAddressTitle || "Move map to set doorstep"}
                    isDetecting={isDetectingGps}
                    gpsAccuracyNotice={gpsAccuracyNotice}
                    onLocationChange={handleMapCenterChange}
                    onRecenterGps={handleDetectLiveLocation}
                    heightClass="h-72 sm:h-96"
                  />
                </div>

                {/* Detected Location Card & House Number + Area Inputs */}
                <div className="addaddressmodal__card-002">
                  {/* Detected Location Card */}
                  <div className="addaddressmodal__layout-006">
                    <span className="addaddressmodal__text-003">📍</span>
                    <div className="addaddressmodal__container-005">
                      <p className="addaddressmodal__copy-003">
                        {detectedAddressTitle || "Selected doorstep location"}
                      </p>
                      <p className="addaddressmodal__copy-004">
                        {detectedAddressSubtitle || "Position pin exactly where delivery partner should arrive"}
                      </p>
                    </div>
                  </div>

                  {formError && (
                    <div className="addaddressmodal__layout-007 animate-fade-in">
                      <span>⚠️</span>
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Form Inputs Grid */}
                  <form
                    onSubmit={handleSubmit}
                    onKeyDown={(e) => {
                      // Prevent accidental submission when Enter is pressed in text/tel inputs
                      if (e.key === "Enter" && (e.target as HTMLElement)?.tagName === "INPUT") {
                        const inputType = (e.target as HTMLInputElement).type;
                        if (inputType !== "submit" && inputType !== "button") {
                          e.preventDefault();
                        }
                      }
                    }}
                    className="addaddressmodal__form-001"
                    style={{ userSelect: "text", WebkitUserSelect: "text" }}
                  >
                    {/* House Number and Area Inputs */}
                    <div className="addaddressmodal__grid-001">
                      {/* House / Flat No. */}
                      <div>
                        <label className="addaddressmodal__field-label-001">
                          House / Flat / Floor No. & Building <span className="addaddressmodal__text-004">*</span>
                        </label>
                        <input
                          ref={houseInputRef}
                          type="text"
                          required
                          value={completeAddress}
                          onChange={(e) => {
                            setCompleteAddress(e.target.value);
                            if (formError) setFormError("");
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              areaInputRef.current?.focus();
                            }
                          }}
                          enterKeyHint="next"
                          autoComplete="address-line1"
                          placeholder="e.g. Flat 402, Shivam Enclave, 3rd Floor"
                          className="addaddressmodal__form-field-002"
                          style={{ userSelect: "text", WebkitUserSelect: "text" }}
                        />
                      </div>

                      {/* Area / Locality / Street */}
                      <div>
                        <label className="addaddressmodal__field-label-001">
                          Area, Street, Locality <span className="addaddressmodal__text-004">*</span>
                        </label>
                        <input
                          ref={areaInputRef}
                          type="text"
                          required
                          value={areaStreet}
                          onChange={(e) => {
                            setAreaStreet(e.target.value);
                            if (formError) setFormError("");
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              landmarkInputRef.current?.focus();
                            }
                          }}
                          enterKeyHint="next"
                          autoComplete="address-level2"
                          placeholder="e.g. 20/649 Tranch Road, Dattpura"
                          className="addaddressmodal__form-field-002"
                          style={{ userSelect: "text", WebkitUserSelect: "text" }}
                        />
                      </div>
                    </div>

                    {/* Landmark (Optional) */}
                    <div>
                      <label className="addaddressmodal__field-label-002">
                        Landmark <span className="addaddressmodal__text-005">(Optional)</span>
                      </label>
                      <input
                        ref={landmarkInputRef}
                        type="text"
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            receiverNameInputRef.current?.focus();
                          }
                        }}
                        enterKeyHint="next"
                        placeholder="e.g. Near Jain Temple, Opposite Water Tank"
                        className="addaddressmodal__form-field-002"
                        style={{ userSelect: "text", WebkitUserSelect: "text" }}
                      />
                    </div>

                    {/* Save address as: Small compact option chips */}
                    <div className="addaddressmodal__container-007">
                      <label className="addaddressmodal__field-label-003">
                        Save address as:
                      </label>
                      <div className="addaddressmodal__layout-008">
                        {[
                          { key: "Home", label: "Home", emoji: "🏠" },
                          { key: "Work", label: "Work / Office", emoji: "🏢" },
                          { key: "Other", label: "Other", emoji: "👥" },
                        ].map((t) => (
                          <button
                            key={t.key}
                            type="button"
                            onClick={() => setTag(t.key)}
                            className={`addaddressmodal__action-button-004 ${
                              tag === t.key
                                ? "addaddressmodal__action-button-005"
                                : "addaddressmodal__action-button-006"
                            }`}
                          >
                            <span>{t.emoji}</span>
                            <span>{t.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Receiver Details (Myself or Someone Else) */}
                    <div className="addaddressmodal__container-008">
                      <div className="addaddressmodal__layout-009">
                        <label className="addaddressmodal__field-label-004">
                          Receiver Details:
                        </label>

                        {/* Myself vs Someone Else Radio Selector */}
                        <div className="addaddressmodal__layout-010">
                          <label className="addaddressmodal__field-label-005">
                            <input
                              type="radio"
                              name="receiverChoice"
                              checked={contactType === "myself"}
                              onChange={() => {
                                setContactType("myself");
                                setReceiverName(user?.name || "");
                                setReceiverPhone(user?.mobile || "");
                              }}
                              className="addaddressmodal__form-field-003"
                            />
                            <span>Myself</span>
                          </label>

                          <label className="addaddressmodal__field-label-005">
                            <input
                              type="radio"
                              name="receiverChoice"
                              checked={contactType === "someone_else"}
                              onChange={() => {
                                setContactType("someone_else");
                                setReceiverName("");
                                setReceiverPhone("");
                              }}
                              className="addaddressmodal__form-field-003"
                            />
                            <span>Someone else</span>
                          </label>
                        </div>
                      </div>

                      {/* Receiver Name and Phone Inputs */}
                      <div className="addaddressmodal__grid-002">
                        <div>
                          <label className="addaddressmodal__field-label-006">
                            Receiver's Name <span className="addaddressmodal__text-004">*</span>
                          </label>
                          <input
                            ref={receiverNameInputRef}
                            type="text"
                            required
                            value={receiverName}
                            onChange={(e) => {
                              setReceiverName(e.target.value);
                              if (formError) setFormError("");
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                receiverPhoneInputRef.current?.focus();
                              }
                            }}
                            enterKeyHint="next"
                            autoComplete="name"
                            placeholder="Full name of person receiving order"
                            className="addaddressmodal__form-field-004"
                            style={{ userSelect: "text", WebkitUserSelect: "text" }}
                          />
                        </div>

                        <div>
                          <label className="addaddressmodal__field-label-006">
                            Receiver's Contact Number <span className="addaddressmodal__text-004">*</span>
                          </label>
                          <input
                            ref={receiverPhoneInputRef}
                            type="tel"
                            required
                            maxLength={10}
                            value={receiverPhone}
                            onChange={(e) => {
                              setReceiverPhone(e.target.value.replace(/\D/g, ""));
                              if (formError) setFormError("");
                            }}
                            onPaste={(e) => {
                              e.preventDefault();
                              const pastedText = e.clipboardData.getData("text") || "";
                              let digits = pastedText.replace(/\D/g, "");
                              if (digits.length > 10) {
                                if (digits.startsWith("91") && digits.length === 12) {
                                  digits = digits.slice(2);
                                } else if (digits.startsWith("0") && digits.length === 11) {
                                  digits = digits.slice(1);
                                } else {
                                  digits = digits.slice(-10);
                                }
                              }
                              setReceiverPhone(digits.slice(0, 10));
                              if (formError) setFormError("");
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                submitBtnRef.current?.focus();
                              }
                            }}
                            enterKeyHint="done"
                            autoComplete="tel"
                            placeholder="10-digit mobile number for rider"
                            className="addaddressmodal__form-field-004"
                            style={{ userSelect: "text", WebkitUserSelect: "text" }}
                          />
                        </div>
                      </div>
                      <p className="addaddressmodal__copy-005">
                        📞 Delivery partner/rider will contact this number upon arrival.
                      </p>
                    </div>

                    {/* Default Address Checkbox */}
                    <div className="addaddressmodal__container-009">
                      <label className="addaddressmodal__field-label-007">
                        <input
                          type="checkbox"
                          checked={isDefault}
                          onChange={(e) => setIsDefault(e.target.checked)}
                          className="addaddressmodal__form-field-005"
                        />
                        <span>Make this my default delivery address</span>
                      </label>
                    </div>

                    {/* Submit Button */}
                    <button
                      ref={submitBtnRef}
                      type="submit"
                      disabled={isSubmitting}
                      className="addaddressmodal__action-button-007"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="addaddressmodal__pill-001" />
                          <span>Saving Address...</span>
                        </>
                      ) : (
                        <>
                          <span>Save Address & Proceed</span>
                          <span>➔</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );

  return typeof document !== "undefined" ? createPortal(modalContent, document.body) : modalContent;
};
