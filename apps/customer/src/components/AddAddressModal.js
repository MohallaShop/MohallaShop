import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { DeliveryLocationMap } from "./DeliveryLocationMap";
import { getDetailedLocationFromCoords, searchAddressSuggestions, cleanDuplicateAddressText, } from "@/lib/location";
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
    const [landmark, setLandmark] = useState("");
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
    const watchIdRef = useRef(null);
    // Keyboard navigation & focus management refs
    const houseInputRef = useRef(null);
    const areaInputRef = useRef(null);
    const landmarkInputRef = useRef(null);
    const receiverNameInputRef = useRef(null);
    const receiverPhoneInputRef = useRef(null);
    const submitBtnRef = useRef(null);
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
            setContactType(editingAddress.receiver_name && user?.name && editingAddress.receiver_name !== user.name
                ? "someone_else"
                : "myself");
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
            setShowGoogleMapPicker(Boolean(existingMapLink || (editingAddress.latitude && editingAddress.longitude)));
            if (editingAddress.latitude && editingAddress.longitude) {
                setSelectedCoords({ lat: editingAddress.latitude, lon: editingAddress.longitude });
            }
        }
        else {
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
        if (!navigator.geolocation)
            return;
        if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
        }
        setIsDetectingGps(true);
        setFormError("");
        navigator.geolocation.getCurrentPosition(async (pos) => {
            setIsDetectingGps(false);
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            const accuracy = pos.coords.accuracy;
            setCurrentGps({ lat, lon, accuracy });
            setSelectedCoords({ lat, lon });
            if (accuracy > 100) {
                setGpsAccuracyNotice(`Location is approximate (±${Math.round(accuracy)}m). Pan map to fine-tune.`);
            }
            else {
                setGpsAccuracyNotice(`GPS Accuracy: ±${Math.round(accuracy)}m`);
            }
            // Reverse geocode
            try {
                const detailed = await getDetailedLocationFromCoords(lat, lon, accuracy);
                updateFormFromGeocode(detailed, false);
            }
            catch { }
        }, () => {
            setIsDetectingGps(false);
        }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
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
        catch { }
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
        catch {
            setSuggestions([]);
        }
        finally {
            setIsSearching(false);
        }
    };
    const handleSelectSuggestion = (sug) => {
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
        const payload = {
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
        }
        catch (err) {
            setFormError(err.message || "Failed to save address. Please try again.");
        }
        finally {
            setIsSubmitting(false);
        }
    };
    if (!isOpen)
        return null;
    const modalContent = (_jsx("div", { className: "fixed inset-0 z-[99999] w-full h-full h-[100dvh] bg-white flex flex-col overflow-hidden animate-fade-in", children: _jsxs("div", { className: "relative w-full h-full flex flex-col bg-white overflow-hidden", children: [_jsxs("div", { className: "px-3 sm:px-6 py-3.5 border-b border-[#E4E0F5] flex items-center justify-between bg-white sticky top-0 z-30 flex-shrink-0 shadow-xs", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("button", { type: "button", onClick: handleBackStep, className: "flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0EEFF] hover:bg-[#EDE9FE] text-[#5B21F5] font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-2xs", title: "Go back one step", children: "\u2190 Back" }), _jsx("div", { children: _jsx("h3", { className: "text-sm sm:text-base font-extrabold text-[#1A1A2E]", children: editingAddress
                                            ? "Edit delivery address"
                                            : "Add new delivery address" }) })] }), _jsx("button", { type: "button", onClick: onClose, className: "w-8 h-8 rounded-full bg-[#F4F1FF] hover:bg-[#EBE6FD] text-[#5B21F5] flex items-center justify-center font-bold text-sm transition-colors cursor-pointer shadow-xs", "aria-label": "Close", children: "\u2715" })] }), _jsx("div", { className: "flex-1 overflow-y-auto p-3 sm:p-6 bg-[#FAF9FF]", children: _jsx("div", { className: "max-w-4xl mx-auto w-full", children: _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "relative z-[500]", children: [_jsxs("div", { className: "relative flex items-center", children: [_jsx("span", { className: "absolute left-3.5 text-gray-400 text-sm pointer-events-none", children: "\uD83D\uDD0D" }), _jsx("input", { type: "text", value: searchQuery, onChange: (e) => handleSearchChange(e.target.value), onKeyDown: (e) => {
                                                        if (e.key === "Enter") {
                                                            e.preventDefault();
                                                            if (suggestions.length > 0) {
                                                                handleSelectSuggestion(suggestions[0]);
                                                            }
                                                            else {
                                                                e.target.blur();
                                                            }
                                                        }
                                                    }, placeholder: "Search for a new area, locality, street...", className: "w-full pl-10 pr-10 py-3 bg-white border border-[#D4CEF2] focus:border-[#5B21F5] focus:bg-white focus:outline-none rounded-2xl text-xs sm:text-sm text-[#1A1A2E] placeholder-gray-400 font-medium transition-all shadow-xs select-text", style: { userSelect: "text", WebkitUserSelect: "text" } }), searchQuery && (_jsx("button", { type: "button", onClick: () => {
                                                        setSearchQuery("");
                                                        setShowDropdown(false);
                                                    }, className: "absolute right-3 text-xs text-gray-400 hover:text-gray-600 cursor-pointer", children: "\u2715" }))] }), showDropdown && suggestions.length > 0 && (_jsx("div", { className: "absolute top-full left-0 right-0 mt-1.5 bg-white border border-[#E4E0F5] rounded-2xl shadow-xl overflow-hidden max-h-48 overflow-y-auto z-50 divide-y divide-[#F4F1FF]", children: suggestions.map((sug, i) => (_jsxs("div", { onClick: () => handleSelectSuggestion(sug), className: "p-3 hover:bg-[#F4F1FF] cursor-pointer transition-colors flex items-start gap-2.5 text-left", children: [_jsx("span", { className: "text-sm mt-0.5 text-[#5B21F5] flex-shrink-0", children: "\uD83D\uDCCD" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("p", { className: "text-xs font-bold text-[#1A1A2E] truncate", children: sug.title }), _jsx("p", { className: "text-[11px] text-[#7C6FA0] truncate", children: sug.subtitle })] })] }, i))) }))] }), _jsx("div", { className: "w-full rounded-2xl overflow-hidden border border-[#E4E0F5] shadow-xs", children: _jsx(DeliveryLocationMap, { currentGps: currentGps, deliveryLat: selectedCoords?.lat ?? null, deliveryLon: selectedCoords?.lon ?? null, locationTitle: detectedAddressTitle || "Move map to set doorstep", isDetecting: isDetectingGps, gpsAccuracyNotice: gpsAccuracyNotice, onLocationChange: handleMapCenterChange, onRecenterGps: handleDetectLiveLocation, heightClass: "h-72 sm:h-96" }) }), _jsxs("div", { className: "p-4 sm:p-5 bg-white border border-[#E4E0F5] rounded-2xl shadow-xs space-y-4", children: [_jsxs("div", { className: "flex items-start gap-3 p-3.5 bg-[#F8F5FF] border border-[#E8DFFF] rounded-xl", children: [_jsx("span", { className: "text-xl text-[#5B21F5] mt-0.5 flex-shrink-0", children: "\uD83D\uDCCD" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("p", { className: "text-xs sm:text-sm font-extrabold text-[#1A1A2E] leading-snug", children: detectedAddressTitle || "Selected doorstep location" }), _jsx("p", { className: "text-[11px] sm:text-xs text-[#7C6FA0] mt-0.5 leading-snug", children: detectedAddressSubtitle || "Position pin exactly where delivery partner should arrive" })] })] }), formError && (_jsxs("div", { className: "p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 animate-fade-in", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: formError })] })), _jsxs("form", { onSubmit: handleSubmit, onKeyDown: (e) => {
                                                // Prevent accidental submission when Enter is pressed in text/tel inputs
                                                if (e.key === "Enter" && e.target?.tagName === "INPUT") {
                                                    const inputType = e.target.type;
                                                    if (inputType !== "submit" && inputType !== "button") {
                                                        e.preventDefault();
                                                    }
                                                }
                                            }, className: "space-y-4 select-text", style: { userSelect: "text", WebkitUserSelect: "text" }, children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-[11px] sm:text-xs font-bold text-[#1A1A2E] mb-1.5", children: ["House / Flat / Floor No. & Building ", _jsx("span", { className: "text-rose-500", children: "*" })] }), _jsx("input", { ref: houseInputRef, type: "text", required: true, value: completeAddress, onChange: (e) => {
                                                                        setCompleteAddress(e.target.value);
                                                                        if (formError)
                                                                            setFormError("");
                                                                    }, onKeyDown: (e) => {
                                                                        if (e.key === "Enter") {
                                                                            e.preventDefault();
                                                                            areaInputRef.current?.focus();
                                                                        }
                                                                    }, enterKeyHint: "next", autoComplete: "address-line1", placeholder: "e.g. Flat 402, Shivam Enclave, 3rd Floor", className: "w-full px-3.5 py-2.5 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs sm:text-sm text-[#1A1A2E] font-medium focus:border-[#5B21F5] focus:bg-white focus:outline-none placeholder-gray-400 transition-all shadow-2xs select-text", style: { userSelect: "text", WebkitUserSelect: "text" } })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-[11px] sm:text-xs font-bold text-[#1A1A2E] mb-1.5", children: ["Area, Street, Locality ", _jsx("span", { className: "text-rose-500", children: "*" })] }), _jsx("input", { ref: areaInputRef, type: "text", required: true, value: areaStreet, onChange: (e) => {
                                                                        setAreaStreet(e.target.value);
                                                                        if (formError)
                                                                            setFormError("");
                                                                    }, onKeyDown: (e) => {
                                                                        if (e.key === "Enter") {
                                                                            e.preventDefault();
                                                                            landmarkInputRef.current?.focus();
                                                                        }
                                                                    }, enterKeyHint: "next", autoComplete: "address-level2", placeholder: "e.g. 20/649 Tranch Road, Dattpura", className: "w-full px-3.5 py-2.5 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs sm:text-sm text-[#1A1A2E] font-medium focus:border-[#5B21F5] focus:bg-white focus:outline-none placeholder-gray-400 transition-all shadow-2xs select-text", style: { userSelect: "text", WebkitUserSelect: "text" } })] })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-[11px] sm:text-xs font-bold text-[#5B5573] mb-1.5", children: ["Landmark ", _jsx("span", { className: "text-gray-400 text-[11px] font-normal", children: "(Optional)" })] }), _jsx("input", { ref: landmarkInputRef, type: "text", value: landmark, onChange: (e) => setLandmark(e.target.value), onKeyDown: (e) => {
                                                                if (e.key === "Enter") {
                                                                    e.preventDefault();
                                                                    receiverNameInputRef.current?.focus();
                                                                }
                                                            }, enterKeyHint: "next", placeholder: "e.g. Near Jain Temple, Opposite Water Tank", className: "w-full px-3.5 py-2.5 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs sm:text-sm text-[#1A1A2E] font-medium focus:border-[#5B21F5] focus:bg-white focus:outline-none placeholder-gray-400 transition-all shadow-2xs select-text", style: { userSelect: "text", WebkitUserSelect: "text" } })] }), _jsxs("div", { className: "space-y-1.5 pt-1", children: [_jsx("label", { className: "block text-[11px] font-bold text-[#1A1A2E] uppercase tracking-wider", children: "Save address as:" }), _jsx("div", { className: "flex items-center gap-2", children: [
                                                                { key: "Home", label: "Home", emoji: "🏠" },
                                                                { key: "Work", label: "Work / Office", emoji: "🏢" },
                                                                { key: "Other", label: "Other", emoji: "👥" },
                                                            ].map((t) => (_jsxs("button", { type: "button", onClick: () => setTag(t.key), className: `py-1.5 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${tag === t.key
                                                                    ? "border-[#5B21F5] bg-[#F4F1FF] text-[#5B21F5] shadow-2xs"
                                                                    : "border-[#D4CEF2] bg-white text-[#5B5573] hover:border-[#5B21F5]/40"}`, children: [_jsx("span", { children: t.emoji }), _jsx("span", { children: t.label })] }, t.key))) })] }), _jsxs("div", { className: "space-y-3 pt-2.5 border-t border-[#E4E0F5]", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("label", { className: "text-[11px] font-bold text-[#1A1A2E] uppercase tracking-wider", children: "Receiver Details:" }), _jsxs("div", { className: "flex items-center gap-3 text-xs font-semibold text-[#1A1A2E]", children: [_jsxs("label", { className: "flex items-center gap-1.5 cursor-pointer", children: [_jsx("input", { type: "radio", name: "receiverChoice", checked: contactType === "myself", onChange: () => {
                                                                                        setContactType("myself");
                                                                                        setReceiverName(user?.name || "");
                                                                                        setReceiverPhone(user?.mobile || "");
                                                                                    }, className: "accent-[#5B21F5] cursor-pointer" }), _jsx("span", { children: "Myself" })] }), _jsxs("label", { className: "flex items-center gap-1.5 cursor-pointer", children: [_jsx("input", { type: "radio", name: "receiverChoice", checked: contactType === "someone_else", onChange: () => {
                                                                                        setContactType("someone_else");
                                                                                        setReceiverName("");
                                                                                        setReceiverPhone("");
                                                                                    }, className: "accent-[#5B21F5] cursor-pointer" }), _jsx("span", { children: "Someone else" })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsxs("label", { className: "block text-[11px] font-bold text-[#1A1A2E] mb-1", children: ["Receiver's Name ", _jsx("span", { className: "text-rose-500", children: "*" })] }), _jsx("input", { ref: receiverNameInputRef, type: "text", required: true, value: receiverName, onChange: (e) => {
                                                                                setReceiverName(e.target.value);
                                                                                if (formError)
                                                                                    setFormError("");
                                                                            }, onKeyDown: (e) => {
                                                                                if (e.key === "Enter") {
                                                                                    e.preventDefault();
                                                                                    receiverPhoneInputRef.current?.focus();
                                                                                }
                                                                            }, enterKeyHint: "next", autoComplete: "name", placeholder: "Full name of person receiving order", className: "w-full px-3.5 py-2.5 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs sm:text-sm text-[#1A1A2E] font-medium focus:border-[#5B21F5] focus:bg-white focus:outline-none placeholder-gray-400 shadow-2xs select-text", style: { userSelect: "text", WebkitUserSelect: "text" } })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-[11px] font-bold text-[#1A1A2E] mb-1", children: ["Receiver's Contact Number ", _jsx("span", { className: "text-rose-500", children: "*" })] }), _jsx("input", { ref: receiverPhoneInputRef, type: "tel", required: true, maxLength: 10, value: receiverPhone, onChange: (e) => {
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
                                                                            }, enterKeyHint: "done", autoComplete: "tel", placeholder: "10-digit mobile number for rider", className: "w-full px-3.5 py-2.5 bg-[#FAF9FF] border border-[#D4CEF2] rounded-xl text-xs sm:text-sm text-[#1A1A2E] font-medium focus:border-[#5B21F5] focus:bg-white focus:outline-none placeholder-gray-400 shadow-2xs select-text", style: { userSelect: "text", WebkitUserSelect: "text" } })] })] }), _jsx("p", { className: "text-[10.5px] text-[#7C6FA0]", children: "\uD83D\uDCDE Delivery partner/rider will contact this number upon arrival." })] }), _jsx("div", { className: "pt-1", children: _jsxs("label", { className: "flex items-center gap-2 text-xs font-semibold text-[#1A1A2E] cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: isDefault, onChange: (e) => setIsDefault(e.target.checked), className: "w-4 h-4 rounded-md accent-[#5B21F5] cursor-pointer" }), _jsx("span", { children: "Make this my default delivery address" })] }) }), _jsx("button", { ref: submitBtnRef, type: "submit", disabled: isSubmitting, className: "w-full py-3.5 bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-[0.98] disabled:opacity-60 text-white font-extrabold text-sm rounded-xl shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2", children: isSubmitting ? (_jsxs(_Fragment, { children: [_jsx("div", { className: "w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" }), _jsx("span", { children: "Saving Address..." })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Save Address & Proceed" }), _jsx("span", { children: "\u2794" })] })) })] })] })] }) }) })] }) }));
    return typeof document !== "undefined" ? createPortal(modalContent, document.body) : modalContent;
};
