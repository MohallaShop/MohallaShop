import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin, Search, LocateFixed, X } from "lucide-react";
import { DeliveryLocationMap } from "./DeliveryLocationMap";
import {
  getCurrentDevicePosition,
  getDetailedLocationFromCoords,
  getGeolocationErrorMessage,
  searchAddressSuggestions,
  type LocationSuggestion,
} from "@/lib/location";
import type { DeliveryServiceabilityResult } from "@/lib/api";

type LocationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  initialLocation: LocationSuggestion | null;
  onConfirmLocation: (
    location: LocationSuggestion,
  ) => Promise<DeliveryServiceabilityResult>;
};

export default function LocationModal({
  isOpen,
  onClose,
  initialLocation,
  onConfirmLocation,
}: LocationModalProps) {
  const [query, setQuery] = useState("");
  const [coordinates, setCoordinates] = useState<{ lat: number; lon: number } | null>(null);
  const [location, setLocation] = useState<LocationSuggestion | null>(null);
  const [currentGps, setCurrentGps] = useState<{ lat: number; lon: number; accuracy: number } | null>(null);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [gpsError, setGpsError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [serviceability, setServiceability] = useState<DeliveryServiceabilityResult | null>(null);
  const [gpsAccuracyNotice, setGpsAccuracyNotice] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const reverseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reverseRequestRef = useRef(0);

  useEffect(() => {
    if (!isOpen) return;
    const lat = initialLocation?.lat;
    const lon = initialLocation?.lon;
    const hasCoordinates =
      typeof lat === "number" &&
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
    const timer = setTimeout(() => searchInputRef.current?.focus(), 80);
    return () => { clearTimeout(timer); reverseRequestRef.current++; if (reverseTimerRef.current) clearTimeout(reverseTimerRef.current); };
  }, [isOpen, initialLocation]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isChecking) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (reverseTimerRef.current) clearTimeout(reverseTimerRef.current);
    };
  }, [isOpen, isChecking, onClose]);

  useEffect(() => {
    if (!isOpen || query === location?.title) return;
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
      } catch (error) {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setSearchError(error instanceof Error ? error.message : "Location search failed.");
        }
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen, location?.title]);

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
      setGpsAccuracyNotice(
        position.coords.accuracy > 150
          ? `Approximate position (±${Math.round(position.coords.accuracy)} m). Move the map pin to correct it.`
          : `Device reported ±${Math.round(position.coords.accuracy)} m accuracy. Confirm the pin before continuing.`,
      );
      setIsReverseGeocoding(true);
      const resolved = await getDetailedLocationFromCoords(
        point.lat,
        point.lon,
        position.coords.accuracy,
      );
      setLocation(resolved);
      setQuery(resolved.title);
    } catch (error) {
      setGpsError(getGeolocationErrorMessage(error));
    } finally {
      setIsLocating(false);
      setIsReverseGeocoding(false);
    }
  }, []);

  const handleMapLocationChange = useCallback((lat: number, lon: number) => {
    setCoordinates({ lat, lon });
    setLocation(null);
    setServiceability(null);
    setConfirmError("");
    setGpsError("");
    setIsReverseGeocoding(true);
    reverseRequestRef.current += 1;
    const requestId = reverseRequestRef.current;
    if (reverseTimerRef.current) clearTimeout(reverseTimerRef.current);
    reverseTimerRef.current = setTimeout(async () => {
      try {
        const resolved = await getDetailedLocationFromCoords(lat, lon);
        if (requestId === reverseRequestRef.current) {
          setLocation(resolved);
          setQuery(resolved.title);
        }
      } catch (error) {
        if (requestId === reverseRequestRef.current) {
          setConfirmError(error instanceof Error ? error.message : "Could not resolve this map location.");
        }
      } finally {
        if (requestId === reverseRequestRef.current) setIsReverseGeocoding(false);
      }
    }, 450);
  }, []);

  const handleSelectSuggestion = (suggestion: LocationSuggestion) => {
    if (typeof suggestion.lat !== "number" || typeof suggestion.lon !== "number") return;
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
    } catch (error) {
      setConfirmError(error instanceof Error ? error.message : "Could not verify delivery availability.");
    } finally {
      setIsChecking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Close location picker"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="delivery-location-title"
        className="relative z-10 flex max-h-[96dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 id="delivery-location-title" className="text-lg font-semibold text-slate-900">
              Choose your delivery location
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Search or move the pin. GPS is only a starting point—please confirm the address.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-600"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </header>

        <div className="space-y-4 overflow-y-auto p-4 sm:p-6">
          <div className="relative">
            <label htmlFor="location-search" className="sr-only">Search address, locality, landmark or PIN code</label>
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              ref={searchInputRef}
              id="location-search"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setLocation(null);
                setServiceability(null);
                setConfirmError("");
              }}
              placeholder="Search street, locality, landmark or PIN code"
              autoComplete="street-address"
              aria-autocomplete="list"
              aria-expanded={suggestions.length > 0}
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
            />
            {isSearching && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500" role="status">
                Searching…
              </span>
            )}
            {suggestions.length > 0 && (
              <ul
                role="listbox"
                className="absolute inset-x-0 top-full z-[600] mt-1 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl"
              >
                {suggestions.map((suggestion, index) => (
                  <li key={`${suggestion.lat},${suggestion.lon},${index}`} role="option" aria-selected="false">
                    <button
                      type="button"
                      onClick={() => handleSelectSuggestion(suggestion)}
                      className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-violet-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-600"
                    >
                      <MapPin size={17} className="mt-0.5 shrink-0 text-violet-700" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-slate-900">{suggestion.title}</span>
                        <span className="mt-0.5 block text-xs text-slate-500">{suggestion.subtitle || suggestion.fullAddress}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {searchError && <p className="text-sm text-rose-700" role="alert">{searchError}</p>}
          {query.trim().length >= 3 && !isSearching && !searchError && suggestions.length === 0 && (
            <p className="text-sm text-slate-500">No live matches. Try a nearby street, locality, landmark or PIN code.</p>
          )}

          <button
            type="button"
            onClick={detectLocation}
            disabled={isLocating}
            className="flex w-full items-center gap-3 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-left text-sm font-medium text-violet-900 transition hover:bg-violet-100 disabled:cursor-wait disabled:opacity-70"
          >
            <LocateFixed size={19} aria-hidden="true" />
            <span className="flex-1">{isLocating ? "Detecting device location…" : "Use my current location"}</span>
            {isLocating && <span className="size-4 animate-spin rounded-full border-2 border-violet-700 border-t-transparent" aria-hidden="true" />}
          </button>
          {gpsError && <p className="text-sm text-rose-700" role="alert">{gpsError}</p>}

          <DeliveryLocationMap
            currentGps={currentGps}
            deliveryLat={coordinates?.lat ?? null}
            deliveryLon={coordinates?.lon ?? null}
            locationTitle={location?.area || location?.title}
            isDetecting={isLocating}
            gpsAccuracyNotice={gpsAccuracyNotice}
            onLocationChange={handleMapLocationChange}
            onRecenterGps={detectLocation}
            heightClass="h-64 sm:h-80"
          />

          <div className="min-h-12 rounded-xl bg-slate-50 px-4 py-3" aria-live="polite">
            {isReverseGeocoding ? (
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <span className="size-4 animate-spin rounded-full border-2 border-violet-600 border-t-transparent" aria-hidden="true" />
                Resolving the address for this pin…
              </div>
            ) : location ? (
              <>
                <p className="text-sm font-semibold text-slate-900">{location.area || location.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {[location.street, location.city, location.state, location.pincode].filter(Boolean).join(", ")}
                </p>
                {location.fullAddress && <p className="mt-1 text-xs text-slate-500">{location.fullAddress}</p>}
              </>
            ) : (
              <p className="text-sm text-slate-600">Search for a place or use your current location to resolve an address.</p>
            )}
          </div>

          {confirmError && <p className="text-sm text-rose-700" role="alert">{confirmError}</p>}
          {serviceability && (
            <div
              className={`rounded-xl border px-4 py-3 text-sm ${
                serviceability.serviceable
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
              role="status"
            >
              <p className="font-semibold">{serviceability.message}</p>
              {serviceability.serviceable && serviceability.estimatedTime && (
                <p className="mt-1">Estimated delivery: {serviceability.estimatedTime}</p>
              )}
            </div>
          )}
        </div>

        <footer className="flex gap-3 border-t border-slate-100 bg-white px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {serviceability ? "Done" : "Cancel"}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!location || isReverseGeocoding || isChecking}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isChecking && <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />}
            {isChecking ? "Checking availability…" : "Confirm location"}
          </button>
        </footer>
      </section>
    </div>
  );
}
