import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { DeliveryLocationMap } from "./DeliveryLocationMap";
import { getCurrentDevicePosition, getGeolocationErrorMessage, getDetailedLocationFromCoords, searchAddressSuggestions, cleanDuplicateAddressText, } from "@/lib/location";
const parseGoogleMapsCoords = (text) => {
    if (!text)
        return null;
    const atMatch = text.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/);
    if (atMatch) {
        const lat = parseFloat(atMatch[1]);
        const lon = parseFloat(atMatch[2]);
        if (!isNaN(lat) && !isNaN(lon))
            return { lat, lon };
    }
    const qMatch = text.match(/[?&](?:q|ll)=(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/);
    if (qMatch) {
        const lat = parseFloat(qMatch[1]);
        const lon = parseFloat(qMatch[2]);
        if (!isNaN(lat) && !isNaN(lon))
            return { lat, lon };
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
export const AddAddressModal = ({ isOpen, onClose, user, editingAddress, onSaveAddress, }) => {
    // Coordinates
    const [currentGps, setCurrentGps] = useState(null);
    const [selectedCoords, setSelectedCoords] = useState(null);
    const [isDetectingGps, setIsDetectingGps] = useState(false);
    const [gpsAccuracyNotice, setGpsAccuracyNotice] = useState("");
    // Search
    const [searchQuery, setSearchQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    // Address Details Form State
    const [detectedAddressTitle, setDetectedAddressTitle] = useState("");
    const [detectedAddressSubtitle, setDetectedAddressSubtitle] = useState("");
    const [city, setCity] = useState("");
    const [areaStreet, setAreaStreet] = useState("");
    const [completeAddress, setCompleteAddress] = useState("");
    const [apartment, setApartment] = useState("");
    const [floor, setFloor] = useState("");
    const [landmark, setLandmark] = useState("");
    const [deliveryInstructions, setDeliveryInstructions] = useState("");
    const [googleMapLocation, setGoogleMapLocation] = useState("");
    const [showGoogleMapPicker, setShowGoogleMapPicker] = useState(false);
    const [pincode, setPincode] = useState("");
    const [state, setState] = useState("");
    const [contactType, setContactType] = useState("myself");
    const [receiverName, setReceiverName] = useState(user?.name || "");
    const [receiverPhone, setReceiverPhone] = useState(user?.mobile || "");
    const [tag, setTag] = useState("Home");
    const [isDefault, setIsDefault] = useState(true);
    // Status
    const [formError, setFormError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Keyboard navigation & focus management refs
    const houseInputRef = useRef(null);
    const areaInputRef = useRef(null);
    const landmarkInputRef = useRef(null);
    const receiverNameInputRef = useRef(null);
    const receiverPhoneInputRef = useRef(null);
    const submitBtnRef = useRef(null);
    // Initialize or reset when modal opens
    useEffect(() => {
        if (!isOpen)
            return;
        if (editingAddress) {
            // Prefill for editing with deduplication
            setReceiverName(editingAddress.receiver_name || editingAddress.name || user?.name || "");
            setReceiverPhone(editingAddress.receiver_phone || editingAddress.phone || user?.mobile || "");
            setContactType(editingAddress.receiver_name && user?.name && editingAddress.receiver_name !== user.name
                ? "someone_else"
                : "myself");
            // Clean house / complete address
            const cleanHouse = cleanDuplicateAddressText(editingAddress.complete_address || editingAddress.house || "");
            setCompleteAddress(cleanHouse);
            setApartment(editingAddress.apartment || "");
            setFloor(editingAddress.floor || "");
            setDeliveryInstructions(editingAddress.delivery_instructions || "");
            // Clean area and street without duplicating
            let rawArea = "";
            const s = (editingAddress.street || "").trim();
            const a = (editingAddress.area || "").trim();
            if (s && a) {
                if (s.toLowerCase() === a.toLowerCase() || s.toLowerCase().includes(a.toLowerCase())) {
                    rawArea = s;
                }
                else if (a.toLowerCase().includes(s.toLowerCase())) {
                    rawArea = a;
                }
                else {
                    rawArea = `${s}, ${a}`;
                }
            }
            else {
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
            setShowGoogleMapPicker(Boolean(existingMapLink || (editingAddress.latitude != null && editingAddress.longitude != null)));
            if (editingAddress.latitude != null && editingAddress.longitude != null) {
                setSelectedCoords({ lat: editingAddress.latitude, lon: editingAddress.longitude });
            }
        }
        else {
            // Fresh new address -> initialize form
            setReceiverName(user?.name || "");
            setReceiverPhone(user?.mobile || "");
            setCompleteAddress("");
            setApartment("");
            setFloor("");
            setAreaStreet("");
            setCity("");
            setState("");
            setPincode("");
            setLandmark("");
            setDeliveryInstructions("");
            setCurrentGps(null);
            setSelectedCoords(null);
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
    const handleDetectLiveLocation = async () => {
        setIsDetectingGps(true);
        setFormError("");
        try {
            const position = await getCurrentDevicePosition();
            const { latitude: lat, longitude: lon, accuracy } = position.coords;
            setCurrentGps({ lat, lon, accuracy });
            setSelectedCoords({ lat, lon });
            setShowGoogleMapPicker(true);
            setGpsAccuracyNotice(accuracy > 150
                ? `Approximate position (±${Math.round(accuracy)} m). Pan the map to correct the pin.`
                : `Device reported ±${Math.round(accuracy)} m accuracy. Confirm the pin before saving.`);
            const detailed = await getDetailedLocationFromCoords(lat, lon, accuracy);
            updateFormFromGeocode(detailed, false);
            setFormError("");
        }
        catch (error) {
            setFormError(getGeolocationErrorMessage(error));
        }
        finally {
            setIsDetectingGps(false);
        }
    };
    /**
     * Update address form details when coordinates change
     */
    const updateFormFromGeocode = (detailed, fillArea = false) => {
        setDetectedAddressTitle(detailed.title);
        setDetectedAddressSubtitle(detailed.subtitle);
        if (detailed.city)
            setCity(detailed.city);
        if (detailed.state)
            setState(detailed.state);
        if (detailed.pincode)
            setPincode(detailed.pincode);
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
    const handleMapCenterChange = async (lat, lon) => {
        setSelectedCoords({ lat, lon });
        try {
            const detailed = await getDetailedLocationFromCoords(lat, lon);
            updateFormFromGeocode(detailed, false);
        }
        catch (error) {
            setFormError(error instanceof Error ? error.message : "Could not resolve this map location.");
        }
    };
    /**
     * Search suggestions for location
     */
    const handleSearchChange = async (query) => {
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
        }
        catch (error) {
            setSuggestions([]);
            setFormError(error instanceof Error ? error.message : "Location search failed.");
        }
        finally {
            setIsSearching(false);
        }
    };
    const handleSelectSuggestion = (sug) => {
        setShowDropdown(false);
        setSearchQuery(sug.title);
        if (typeof sug.lat === "number" && typeof sug.lon === "number") {
            setSelectedCoords({ lat: sug.lat, lon: sug.lon });
            setShowGoogleMapPicker(true);
            updateFormFromGeocode(sug);
        }
    };
    const handleBackStep = () => {
        onClose();
    };
    /**
     * Submit and Save Address
     */
    const handleSubmit = async (e) => {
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
        if (!city.trim() || !state.trim() || !/^\d{6}$/.test(pincode.trim())) {
            setFormError("Enter the city, state, and a valid 6-digit PIN code.");
            return;
        }
        if (!selectedCoords) {
            setFormError("Search for a place or set the delivery pin on the map.");
            return;
        }
        if (!receiverName.trim()) {
            setFormError("Please enter receiver's name.");
            return;
        }
        if (!/^[6-9]\d{9}$/.test(receiverPhone.trim())) {
            setFormError("Please enter a valid 10-digit phone number.");
            return;
        }
        setIsSubmitting(true);
        const cleanHouse = cleanDuplicateAddressText(completeAddress.trim());
        const cleanArea = cleanDuplicateAddressText(areaStreet.trim()) || detectedAddressTitle || "Local Area";
        const formattedHouse = [
            cleanHouse,
            apartment.trim(),
            floor.trim(),
        ]
            .filter(Boolean)
            .join(", ");
        const fullFormatted = [
            formattedHouse,
            cleanArea,
            city.trim(),
            state.trim(),
            pincode.trim(),
        ]
            .filter(Boolean)
            .join(", ");
        const mapLink = googleMapLocation.trim() || (selectedCoords
            ? `https://maps.google.com/?q=${selectedCoords.lat},${selectedCoords.lon}`
            : "");
        const payload = {
            ...(editingAddress?.id ? { id: editingAddress.id } : {}),
            name: receiverName.trim(),
            phone: receiverPhone.trim(),
            receiver_name: receiverName.trim(),
            receiver_phone: receiverPhone.trim(),
            house: cleanHouse,
            apartment: apartment.trim(),
            floor: floor.trim(),
            complete_address: formattedHouse,
            street: cleanArea,
            area: cleanArea,
            city: city.trim(),
            state: state.trim(),
            pincode: pincode.trim(),
            landmark: landmark.trim(),
            delivery_instructions: deliveryInstructions.trim(),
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
        }
        catch (err) {
            setFormError(err instanceof Error ? err.message : "Failed to save address. Please try again.");
        }
        finally {
            setIsSubmitting(false);
        }
    };
    if (!isOpen)
        return null;
    const modalContent = (_jsx("div", { className: "addaddressmodal__overlay-001 animate-fade-in", children: _jsxs("div", { className: "addaddressmodal__layout-001", children: [_jsxs("div", { className: "addaddressmodal__layout-002", children: [_jsxs("div", { className: "addaddressmodal__layout-003", children: [_jsx("button", { type: "button", onClick: handleBackStep, className: "addaddressmodal__action-button-001", title: "Go back one step", children: "\u2190 Back" }), _jsx("div", { children: _jsx("h3", { className: "addaddressmodal__heading-001", children: editingAddress
                                            ? "Edit delivery address"
                                            : "Add new delivery address" }) })] }), _jsx("button", { type: "button", onClick: onClose, className: "addaddressmodal__action-button-002", "aria-label": "Close", children: "\u2715" })] }), _jsx("div", { className: "addaddressmodal__container-001", children: _jsx("div", { className: "addaddressmodal__container-002", children: _jsxs("div", { className: "addaddressmodal__container-003", children: [_jsxs("div", { className: "addaddressmodal__container-004", children: [_jsxs("div", { className: "addaddressmodal__layout-004", children: [_jsx("span", { className: "addaddressmodal__text-001", children: "\uD83D\uDD0D" }), _jsx("input", { type: "text", value: searchQuery, onChange: (e) => handleSearchChange(e.target.value), onKeyDown: (e) => {
                                                        if (e.key === "Enter") {
                                                            e.preventDefault();
                                                            if (suggestions.length > 0) {
                                                                handleSelectSuggestion(suggestions[0]);
                                                            }
                                                            else {
                                                                e.target.blur();
                                                            }
                                                        }
                                                    }, placeholder: "Search for a new area, locality, street...", className: "addaddressmodal__form-field-001", style: { userSelect: "text", WebkitUserSelect: "text" } }), searchQuery && (_jsx("button", { type: "button", onClick: () => {
                                                        setSearchQuery("");
                                                        setShowDropdown(false);
                                                    }, className: "addaddressmodal__action-button-003", children: "\u2715" }))] }), showDropdown && suggestions.length > 0 && (_jsx("div", { className: "addaddressmodal__card-001", children: suggestions.map((sug, i) => (_jsxs("div", { onClick: () => handleSelectSuggestion(sug), className: "addaddressmodal__layout-005", children: [_jsx("span", { className: "addaddressmodal__text-002", children: "\uD83D\uDCCD" }), _jsxs("div", { className: "addaddressmodal__container-005", children: [_jsx("p", { className: "addaddressmodal__copy-001", children: sug.title }), _jsx("p", { className: "addaddressmodal__copy-002", children: sug.subtitle })] })] }, i))) }))] }), _jsx("div", { className: "addaddressmodal__container-006", children: _jsx(DeliveryLocationMap, { currentGps: currentGps, deliveryLat: selectedCoords?.lat ?? null, deliveryLon: selectedCoords?.lon ?? null, locationTitle: detectedAddressTitle || "Move map to set doorstep", isDetecting: isDetectingGps, gpsAccuracyNotice: gpsAccuracyNotice, onLocationChange: handleMapCenterChange, onRecenterGps: handleDetectLiveLocation, heightClass: "h-72 sm:h-96" }) }), _jsxs("div", { className: "addaddressmodal__card-002", children: [_jsxs("div", { className: "addaddressmodal__layout-006", children: [_jsx("span", { className: "addaddressmodal__text-003", children: "\uD83D\uDCCD" }), _jsxs("div", { className: "addaddressmodal__container-005", children: [_jsx("p", { className: "addaddressmodal__copy-003", children: detectedAddressTitle || "Selected doorstep location" }), _jsx("p", { className: "addaddressmodal__copy-004", children: detectedAddressSubtitle || "Position pin exactly where delivery partner should arrive" })] })] }), formError && (_jsxs("div", { className: "addaddressmodal__layout-007 animate-fade-in", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: formError })] })), _jsxs("form", { onSubmit: handleSubmit, onKeyDown: (e) => {
                                                // Prevent accidental submission when Enter is pressed in text/tel inputs
                                                if (e.key === "Enter" && e.target?.tagName === "INPUT") {
                                                    const inputType = e.target.type;
                                                    if (inputType !== "submit" && inputType !== "button") {
                                                        e.preventDefault();
                                                    }
                                                }
                                            }, className: "addaddressmodal__form-001", style: { userSelect: "text", WebkitUserSelect: "text" }, children: [_jsxs("div", { className: "addaddressmodal__grid-001", children: [_jsxs("div", { children: [_jsxs("label", { htmlFor: "address-house", className: "addaddressmodal__field-label-001", children: ["House / Flat / Floor No. & Building ", _jsx("span", { className: "addaddressmodal__text-004", children: "*" })] }), _jsx("input", { id: "address-house", ref: houseInputRef, type: "text", required: true, value: completeAddress, onChange: (e) => {
                                                                        setCompleteAddress(e.target.value);
                                                                        if (formError)
                                                                            setFormError("");
                                                                    }, onKeyDown: (e) => {
                                                                        if (e.key === "Enter") {
                                                                            e.preventDefault();
                                                                            areaInputRef.current?.focus();
                                                                        }
                                                                    }, enterKeyHint: "next", autoComplete: "address-line1", placeholder: "House, flat or building number", className: "addaddressmodal__form-field-002", style: { userSelect: "text", WebkitUserSelect: "text" } })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "address-area", className: "addaddressmodal__field-label-001", children: ["Area, Street, Locality ", _jsx("span", { className: "addaddressmodal__text-004", children: "*" })] }), _jsx("input", { id: "address-area", ref: areaInputRef, type: "text", required: true, value: areaStreet, onChange: (e) => {
                                                                        setAreaStreet(e.target.value);
                                                                        if (formError)
                                                                            setFormError("");
                                                                    }, onKeyDown: (e) => {
                                                                        if (e.key === "Enter") {
                                                                            e.preventDefault();
                                                                            landmarkInputRef.current?.focus();
                                                                        }
                                                                    }, enterKeyHint: "next", autoComplete: "address-level2", placeholder: "Street and area", className: "addaddressmodal__form-field-002", style: { userSelect: "text", WebkitUserSelect: "text" } })] })] }), _jsxs("div", { className: "addaddressmodal__grid-001", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "address-apartment", className: "addaddressmodal__field-label-001", children: "Apartment / Society" }), _jsx("input", { id: "address-apartment", type: "text", value: apartment, onChange: (e) => setApartment(e.target.value), autoComplete: "address-line2", placeholder: "Apartment or society name", className: "addaddressmodal__form-field-002" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "address-floor", className: "addaddressmodal__field-label-001", children: "Floor" }), _jsx("input", { id: "address-floor", type: "text", value: floor, onChange: (e) => setFloor(e.target.value), placeholder: "Floor or level", className: "addaddressmodal__form-field-002" })] })] }), _jsxs("div", { className: "addaddressmodal__grid-001", children: [_jsxs("div", { children: [_jsxs("label", { htmlFor: "address-city", className: "addaddressmodal__field-label-001", children: ["City ", _jsx("span", { className: "addaddressmodal__text-004", children: "*" })] }), _jsx("input", { id: "address-city", type: "text", required: true, value: city, onChange: (e) => setCity(e.target.value), autoComplete: "address-level2", placeholder: "City", className: "addaddressmodal__form-field-002" })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "address-state", className: "addaddressmodal__field-label-001", children: ["State ", _jsx("span", { className: "addaddressmodal__text-004", children: "*" })] }), _jsx("input", { id: "address-state", type: "text", required: true, value: state, onChange: (e) => setState(e.target.value), autoComplete: "address-level1", placeholder: "State", className: "addaddressmodal__form-field-002" })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "address-pincode", className: "addaddressmodal__field-label-001", children: ["PIN code ", _jsx("span", { className: "addaddressmodal__text-004", children: "*" })] }), _jsx("input", { id: "address-pincode", type: "text", inputMode: "numeric", autoComplete: "postal-code", maxLength: 6, pattern: "[0-9]{6}", required: true, value: pincode, onChange: (e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6)), placeholder: "6-digit PIN", className: "addaddressmodal__form-field-002" })] })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "address-landmark", className: "addaddressmodal__field-label-002", children: ["Landmark ", _jsx("span", { className: "addaddressmodal__text-005", children: "(Optional)" })] }), _jsx("input", { id: "address-landmark", ref: landmarkInputRef, type: "text", value: landmark, onChange: (e) => setLandmark(e.target.value), onKeyDown: (e) => {
                                                                if (e.key === "Enter") {
                                                                    e.preventDefault();
                                                                    receiverNameInputRef.current?.focus();
                                                                }
                                                            }, enterKeyHint: "next", placeholder: "Nearby landmark", className: "addaddressmodal__form-field-002", style: { userSelect: "text", WebkitUserSelect: "text" } })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "address-instructions", className: "addaddressmodal__field-label-002", children: ["Additional delivery instructions ", _jsx("span", { className: "addaddressmodal__text-005", children: "(Optional)" })] }), _jsx("textarea", { id: "address-instructions", value: deliveryInstructions, onChange: (e) => setDeliveryInstructions(e.target.value), maxLength: 300, rows: 2, placeholder: "Gate, entry or drop-off instructions", className: "addaddressmodal__form-field-002" })] }), _jsxs("div", { className: "addaddressmodal__container-007", children: [_jsx("label", { className: "addaddressmodal__field-label-003", children: "Save address as:" }), _jsx("div", { className: "addaddressmodal__layout-008", children: [
                                                                { key: "Home", label: "Home", emoji: "🏠" },
                                                                { key: "Work", label: "Work / Office", emoji: "🏢" },
                                                                { key: "Other", label: "Other", emoji: "👥" },
                                                            ].map((t) => (_jsxs("button", { type: "button", onClick: () => setTag(t.key), className: `addaddressmodal__action-button-004 ${tag === t.key
                                                                    ? "addaddressmodal__action-button-005"
                                                                    : "addaddressmodal__action-button-006"}`, children: [_jsx("span", { children: t.emoji }), _jsx("span", { children: t.label })] }, t.key))) })] }), _jsxs("div", { className: "addaddressmodal__container-008", children: [_jsxs("div", { className: "addaddressmodal__layout-009", children: [_jsx("label", { className: "addaddressmodal__field-label-004", children: "Receiver Details:" }), _jsxs("div", { className: "addaddressmodal__layout-010", children: [_jsxs("label", { className: "addaddressmodal__field-label-005", children: [_jsx("input", { type: "radio", name: "receiverChoice", checked: contactType === "myself", onChange: () => {
                                                                                        setContactType("myself");
                                                                                        setReceiverName(user?.name || "");
                                                                                        setReceiverPhone(user?.mobile || "");
                                                                                    }, className: "addaddressmodal__form-field-003" }), _jsx("span", { children: "Myself" })] }), _jsxs("label", { className: "addaddressmodal__field-label-005", children: [_jsx("input", { type: "radio", name: "receiverChoice", checked: contactType === "someone_else", onChange: () => {
                                                                                        setContactType("someone_else");
                                                                                        setReceiverName("");
                                                                                        setReceiverPhone("");
                                                                                    }, className: "addaddressmodal__form-field-003" }), _jsx("span", { children: "Someone else" })] })] })] }), _jsxs("div", { className: "addaddressmodal__grid-002", children: [_jsxs("div", { children: [_jsxs("label", { htmlFor: "address-receiver-name", className: "addaddressmodal__field-label-006", children: ["Receiver's Name ", _jsx("span", { className: "addaddressmodal__text-004", children: "*" })] }), _jsx("input", { id: "address-receiver-name", ref: receiverNameInputRef, type: "text", required: true, value: receiverName, onChange: (e) => {
                                                                                setReceiverName(e.target.value);
                                                                                if (formError)
                                                                                    setFormError("");
                                                                            }, onKeyDown: (e) => {
                                                                                if (e.key === "Enter") {
                                                                                    e.preventDefault();
                                                                                    receiverPhoneInputRef.current?.focus();
                                                                                }
                                                                            }, enterKeyHint: "next", autoComplete: "name", placeholder: "Full name of person receiving order", className: "addaddressmodal__form-field-004", style: { userSelect: "text", WebkitUserSelect: "text" } })] }), _jsxs("div", { children: [_jsxs("label", { htmlFor: "address-receiver-phone", className: "addaddressmodal__field-label-006", children: ["Receiver's Contact Number ", _jsx("span", { className: "addaddressmodal__text-004", children: "*" })] }), _jsx("input", { id: "address-receiver-phone", ref: receiverPhoneInputRef, type: "tel", required: true, maxLength: 10, value: receiverPhone, onChange: (e) => {
                                                                                setReceiverPhone(e.target.value.replace(/\D/g, ""));
                                                                                if (formError)
                                                                                    setFormError("");
                                                                            }, onPaste: (e) => {
                                                                                e.preventDefault();
                                                                                const pastedText = e.clipboardData.getData("text") || "";
                                                                                let digits = pastedText.replace(/\D/g, "");
                                                                                if (digits.length > 10) {
                                                                                    if (digits.startsWith("91") && digits.length === 12) {
                                                                                        digits = digits.slice(2);
                                                                                    }
                                                                                    else if (digits.startsWith("0") && digits.length === 11) {
                                                                                        digits = digits.slice(1);
                                                                                    }
                                                                                    else {
                                                                                        digits = digits.slice(-10);
                                                                                    }
                                                                                }
                                                                                setReceiverPhone(digits.slice(0, 10));
                                                                                if (formError)
                                                                                    setFormError("");
                                                                            }, onKeyDown: (e) => {
                                                                                if (e.key === "Enter") {
                                                                                    e.preventDefault();
                                                                                    submitBtnRef.current?.focus();
                                                                                }
                                                                            }, enterKeyHint: "done", autoComplete: "tel", placeholder: "10-digit mobile number for rider", className: "addaddressmodal__form-field-004", style: { userSelect: "text", WebkitUserSelect: "text" } })] })] }), _jsx("p", { className: "addaddressmodal__copy-005", children: "\uD83D\uDCDE Delivery partner/rider will contact this number upon arrival." })] }), _jsx("div", { className: "addaddressmodal__container-009", children: _jsxs("label", { className: "addaddressmodal__field-label-007", children: [_jsx("input", { type: "checkbox", checked: isDefault, onChange: (e) => setIsDefault(e.target.checked), className: "addaddressmodal__form-field-005" }), _jsx("span", { children: "Make this my default delivery address" })] }) }), _jsx("button", { ref: submitBtnRef, type: "submit", disabled: isSubmitting, className: "addaddressmodal__action-button-007", children: isSubmitting ? (_jsxs(_Fragment, { children: [_jsx("div", { className: "addaddressmodal__pill-001" }), _jsx("span", { children: "Saving Address..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Save Address & Proceed" }), _jsx("span", { children: "\u2794" })] })) })] })] })] }) }) })] }) }));
    return typeof document !== "undefined" ? createPortal(modalContent, document.body) : modalContent;
};
