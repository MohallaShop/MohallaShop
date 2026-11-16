import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin, Search, LocateFixed, X } from "lucide-react";
import { DeliveryLocationMap } from "./DeliveryLocationMap";
import { getCurrentDevicePosition, getDetailedLocationFromCoords, getGeolocationErrorMessage, searchAddressSuggestions, } from "@/lib/location";
export default function LocationModal({ isOpen, onClose, initialLocation, onConfirmLocation, }) {
    const [query, setQuery] = useState("");
    const [coordinates, setCoordinates] = useState(null);
    const [location, setLocation] = useState(null);
    const [currentGps, setCurrentGps] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isLocating, setIsLocating] = useState(false);
    const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
    const [isChecking, setIsChecking] = useState(false);
    const [gpsError, setGpsError] = useState("");
    const [searchError, setSearchError] = useState("");
    const [confirmError, setConfirmError] = useState("");
    const [serviceability, setServiceability] = useState(null);
    const [gpsAccuracyNotice, setGpsAccuracyNotice] = useState("");
    const searchInputRef = useRef(null);
    const reverseTimerRef = useRef(null);
    const reverseRequestRef = useRef(0);
    useEffect(() => {
        if (!isOpen)
            return;
        const lat = initialLocation?.lat;
        const lon = initialLocation?.lon;
        const hasCoordinates = typeof lat === "number" &&
            Number.isFinite(lat) &&
            Math.abs(lat) <= 90 &&
            typeof lon === "number" &&
            Number.isFinite(lon) &&
            Math.abs(lon) <= 180;
        setCoordinates(hasCoordinates ? { lat, lon } : null);
        setLocation(hasCoordinates ? initialLocation : null);
        setQuery(hasCoordinates ? initialLocation?.title || "" : "");
        setSuggestions([]);
        setServiceability(null);
        setGpsError("");
        setSearchError("");
        setConfirmError("");
        setTimeout(() => searchInputRef.current?.focus(), 80);
    }, [isOpen, initialLocation]);
    useEffect(() => {
        if (!isOpen)
            return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKeyDown = (event) => {
            if (event.key === "Escape" && !isChecking)
                onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
            if (reverseTimerRef.current)
                clearTimeout(reverseTimerRef.current);
        };
    }, [isOpen, isChecking, onClose]);
    useEffect(() => {
        const search = query.trim();
        if (search.length < 3) {
            setSuggestions([]);
            setSearchError("");
            setIsSearching(false);
            return;
        }
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            setIsSearching(true);
            setSearchError("");
            try {
                const results = await searchAddressSuggestions(search, controller.signal);
                setSuggestions(results);
            }
            catch (error) {
                if (!controller.signal.aborted) {
                    setSuggestions([]);
                    setSearchError(error instanceof Error ? error.message : "Location search failed.");
                }
            }
            finally {
                if (!controller.signal.aborted)
                    setIsSearching(false);
            }
        }, 500);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query]);
    const detectLocation = useCallback(async () => {
        setIsLocating(true);
        setGpsError("");
        setConfirmError("");
        setServiceability(null);
        try {
            const position = await getCurrentDevicePosition();
            const point = {
                lat: position.coords.latitude,
                lon: position.coords.longitude,
            };
            setCurrentGps({ ...point, accuracy: position.coords.accuracy });
            setCoordinates(point);
            setLocation(null);
            setGpsAccuracyNotice(position.coords.accuracy > 150
                ? `Approximate position (±${Math.round(position.coords.accuracy)} m). Move the map pin to correct it.`
                : `Device reported ±${Math.round(position.coords.accuracy)} m accuracy. Confirm the pin before continuing.`);
            setIsReverseGeocoding(true);
            const resolved = await getDetailedLocationFromCoords(point.lat, point.lon, position.coords.accuracy);
            setLocation(resolved);
            setQuery(resolved.title);
        }
        catch (error) {
            setGpsError(getGeolocationErrorMessage(error));
        }
        finally {
            setIsLocating(false);
            setIsReverseGeocoding(false);
        }
    }, []);
    const handleMapLocationChange = useCallback((lat, lon) => {
        setCoordinates({ lat, lon });
        setLocation(null);
        setServiceability(null);
        setConfirmError("");
        setGpsError("");
        setIsReverseGeocoding(true);
        reverseRequestRef.current += 1;
        const requestId = reverseRequestRef.current;
        if (reverseTimerRef.current)
            clearTimeout(reverseTimerRef.current);
        reverseTimerRef.current = setTimeout(async () => {
            try {
                const resolved = await getDetailedLocationFromCoords(lat, lon);
                if (requestId === reverseRequestRef.current) {
                    setLocation(resolved);
                    setQuery(resolved.title);
                }
            }
            catch (error) {
                if (requestId === reverseRequestRef.current) {
                    setConfirmError(error instanceof Error ? error.message : "Could not resolve this map location.");
                }
            }
            finally {
                if (requestId === reverseRequestRef.current)
                    setIsReverseGeocoding(false);
            }
        }, 450);
    }, []);
    const handleSelectSuggestion = (suggestion) => {
        if (typeof suggestion.lat !== "number" || typeof suggestion.lon !== "number")
            return;
        setCoordinates({ lat: suggestion.lat, lon: suggestion.lon });
        setLocation(suggestion);
        setQuery(suggestion.title);
        setSuggestions([]);
        setServiceability(null);
        setConfirmError("");
        setGpsError("");
        setSearchError("");
    };
    const handleConfirm = async () => {
        if (!location || !coordinates) {
            setConfirmError("Search for a place or detect your location, then confirm the map pin.");
            return;
        }
        setIsChecking(true);
        setConfirmError("");
        setServiceability(null);
        try {
            const result = await onConfirmLocation({
                ...location,
                lat: coordinates.lat,
                lon: coordinates.lon,
            });
            setServiceability(result);
        }
        catch (error) {
            setConfirmError(error instanceof Error ? error.message : "Could not verify delivery availability.");
        }
        finally {
            setIsChecking(false);
        }
    };
    if (!isOpen)
        return null;
    return (_jsxs("div", { className: "fixed inset-0 z-[1000] flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-5", children: [_jsx("button", { type: "button", className: "absolute inset-0 cursor-default", "aria-label": "Close location picker", onClick: onClose }), _jsxs("section", { role: "dialog", "aria-modal": "true", "aria-labelledby": "delivery-location-title", className: "relative z-10 flex max-h-[96dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl", children: [_jsxs("header", { className: "flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6", children: [_jsxs("div", { children: [_jsx("h2", { id: "delivery-location-title", className: "text-lg font-semibold text-slate-900", children: "Choose your delivery location" }), _jsx("p", { className: "mt-1 text-sm text-slate-500", children: "Search or move the pin. GPS is only a starting point\u2014please confirm the address." })] }), _jsx("button", { type: "button", onClick: onClose, className: "rounded-full p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-600", "aria-label": "Close", children: _jsx(X, { size: 20 }) })] }), _jsxs("div", { className: "space-y-4 overflow-y-auto p-4 sm:p-6", children: [_jsxs("div", { className: "relative", children: [_jsx("label", { htmlFor: "location-search", className: "sr-only", children: "Search address, locality, landmark or PIN code" }), _jsx(Search, { size: 18, className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400", "aria-hidden": "true" }), _jsx("input", { ref: searchInputRef, id: "location-search", type: "search", value: query, onChange: (event) => {
                                            setQuery(event.target.value);
                                            setLocation(null);
                                            setServiceability(null);
                                            setConfirmError("");
                                        }, placeholder: "Search street, locality, landmark or PIN code", autoComplete: "street-address", "aria-autocomplete": "list", "aria-expanded": suggestions.length > 0, className: "w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100" }), isSearching && (_jsx("span", { className: "absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500", role: "status", children: "Searching\u2026" })), suggestions.length > 0 && (_jsx("ul", { role: "listbox", className: "absolute inset-x-0 top-full z-[600] mt-1 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl", children: suggestions.map((suggestion, index) => (_jsx("li", { role: "option", "aria-selected": "false", children: _jsxs("button", { type: "button", onClick: () => handleSelectSuggestion(suggestion), className: "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-violet-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-600", children: [_jsx(MapPin, { size: 17, className: "mt-0.5 shrink-0 text-violet-700", "aria-hidden": "true" }), _jsxs("span", { className: "min-w-0", children: [_jsx("span", { className: "block truncate text-sm font-medium text-slate-900", children: suggestion.title }), _jsx("span", { className: "mt-0.5 block text-xs text-slate-500", children: suggestion.subtitle || suggestion.fullAddress })] })] }) }, `${suggestion.lat},${suggestion.lon},${index}`))) }))] }), searchError && _jsx("p", { className: "text-sm text-rose-700", role: "alert", children: searchError }), query.trim().length >= 3 && !isSearching && !searchError && suggestions.length === 0 && (_jsx("p", { className: "text-sm text-slate-500", children: "No live matches. Try a nearby street, locality, landmark or PIN code." })), _jsxs("button", { type: "button", onClick: detectLocation, disabled: isLocating, className: "flex w-full items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-left text-sm font-medium text-violet-900 transition hover:bg-violet-100 disabled:cursor-wait disabled:opacity-70", children: [_jsx(LocateFixed, { size: 19, "aria-hidden": "true" }), _jsx("span", { className: "flex-1", children: isLocating ? "Detecting device location…" : "Use my current location" }), isLocating && _jsx("span", { className: "size-4 animate-spin rounded-full border-2 border-violet-700 border-t-transparent", "aria-hidden": "true" })] }), gpsError && _jsx("p", { className: "text-sm text-rose-700", role: "alert", children: gpsError }), _jsx(DeliveryLocationMap, { currentGps: currentGps, deliveryLat: coordinates?.lat ?? null, deliveryLon: coordinates?.lon ?? null, locationTitle: location?.area || location?.title, isDetecting: isLocating, gpsAccuracyNotice: gpsAccuracyNotice, onLocationChange: handleMapLocationChange, onRecenterGps: detectLocation, heightClass: "h-64 sm:h-80" }), _jsx("div", { className: "min-h-12 rounded-xl bg-slate-50 px-4 py-3", "aria-live": "polite", children: isReverseGeocoding ? (_jsxs("div", { className: "flex items-center gap-3 text-sm text-slate-600", children: [_jsx("span", { className: "size-4 animate-spin rounded-full border-2 border-violet-600 border-t-transparent", "aria-hidden": "true" }), "Resolving the address for this pin\u2026"] })) : location ? (_jsxs(_Fragment, { children: [_jsx("p", { className: "text-sm font-semibold text-slate-900", children: location.area || location.title }), _jsx("p", { className: "mt-0.5 text-xs text-slate-600", children: [location.street, location.city, location.state, location.pincode].filter(Boolean).join(", ") }), location.fullAddress && _jsx("p", { className: "mt-1 text-xs text-slate-500", children: location.fullAddress })] })) : (_jsx("p", { className: "text-sm text-slate-600", children: "Search for a place or use your current location to resolve an address." })) }), confirmError && _jsx("p", { className: "text-sm text-rose-700", role: "alert", children: confirmError }), serviceability && (_jsxs("div", { className: `rounded-xl border px-4 py-3 text-sm ${serviceability.serviceable
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                    : "border-amber-200 bg-amber-50 text-amber-900"}`, role: "status", children: [_jsx("p", { className: "font-semibold", children: serviceability.message }), serviceability.serviceable && serviceability.estimatedTime && (_jsxs("p", { className: "mt-1", children: ["Estimated delivery: ", serviceability.estimatedTime] }))] }))] }), _jsxs("footer", { className: "flex gap-3 border-t border-slate-100 bg-white px-4 py-4 sm:px-6", children: [_jsx("button", { type: "button", onClick: onClose, className: "flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50", children: serviceability ? "Done" : "Cancel" }), _jsxs("button", { type: "button", onClick: handleConfirm, disabled: !location || isReverseGeocoding || isChecking, className: "flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300", children: [isChecking && _jsx("span", { className: "size-4 animate-spin rounded-full border-2 border-white border-t-transparent", "aria-hidden": "true" }), isChecking ? "Checking availability…" : "Confirm location"] })] })] })] }));
}
