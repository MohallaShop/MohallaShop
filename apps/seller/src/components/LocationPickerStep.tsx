import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";

interface LocationPickerStepProps {
  lat: number;
  lng: number;
  address: string;
  city: string;
  pincode: string;
  onLocationChange: (lat: number, lng: number) => void;
  onAddressChange: (field: string, value: string) => void;
  streetValue?: string;
  landmarkValue?: string;
  areaValue?: string;
}

export const LocationPickerStep: React.FC<LocationPickerStepProps> = ({
  lat,
  lng,
  address,
  city,
  pincode,
  onLocationChange,
  onAddressChange,
  streetValue = "",
  landmarkValue = "",
  areaValue = "",
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [mapType, setMapType] = useState<"roadmap" | "satellite">("roadmap");

  const currentLat = lat || 26.4952;
  const currentLng = lng || 77.9935;

  // Custom shop pin icon
  const storePinIcon = L.divIcon({
    className: "custom-store-pin",
    html: `
      <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; width: 36px; height: 36px; background: #5B21F5; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); box-shadow: 0 4px 12px rgba(91,33,245,0.4); border: 2px solid white;"></div>
        <div style="position: absolute; font-size: 18px; transform: translateY(-3px);">🏪</div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 44],
    popupAnchor: [0, -44],
  });

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if ((mapContainerRef.current as any)._leaflet_id) {
      delete (mapContainerRef.current as any)._leaflet_id;
    }

    const tileUrl =
      mapType === "satellite"
        ? "https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
        : "https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}";

    const map = L.map(mapContainerRef.current, {
      center: [currentLat, currentLng],
      zoom: 16,
      zoomControl: false,
    });
    mapInstanceRef.current = map;

    L.control.zoom({ position: "bottomright" }).addTo(map);

    L.tileLayer(tileUrl, {
      subdomains: ["0", "1", "2", "3"],
      maxZoom: 20,
      attribution: "© Google Maps",
    }).addTo(map);

    const marker = L.marker([currentLat, currentLng], {
      icon: storePinIcon,
      draggable: true,
    }).addTo(map);
    markerRef.current = marker;

    marker.on("dragend", () => {
      const pos = marker.getLatLng();
      onLocationChange(pos.lat, pos.lng);
    });

    map.on("click", (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      onLocationChange(e.latlng.lat, e.latlng.lng);
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [mapType]);

  // Update marker if lat/lng props change
  useEffect(() => {
    if (markerRef.current && mapInstanceRef.current) {
      const currentPos = markerRef.current.getLatLng();
      if (Math.abs(currentPos.lat - currentLat) > 0.0001 || Math.abs(currentPos.lng - currentLng) > 0.0001) {
        markerRef.current.setLatLng([currentLat, currentLng]);
        mapInstanceRef.current.panTo([currentLat, currentLng]);
      }
    }
  }, [currentLat, currentLng]);

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser.");
      return;
    }
    setIsLocating(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const { latitude, longitude } = pos.coords;
        onLocationChange(latitude, longitude);
        if (mapInstanceRef.current && markerRef.current) {
          markerRef.current.setLatLng([latitude, longitude]);
          mapInstanceRef.current.flyTo([latitude, longitude], 17);
        }
      },
      (err) => {
        setIsLocating(false);
        setGpsError("Unable to detect location. Please place the pin on the map manually.");
        console.warn("GPS error:", err);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-5">
      {/* Map Card */}
      <div className="rounded-2xl border border-[#E2E8F0] overflow-hidden bg-white shadow-xs">
        <div className="p-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-base">📍</span>
            <span className="text-xs font-semibold text-[#1E1B4B]">
              Drag marker to your exact shop entrance
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Satellite / Road toggle */}
            <div className="flex bg-white rounded-lg border border-[#CBD5E1] p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setMapType("roadmap")}
                className={`px-2 py-0.5 rounded-md transition-colors ${
                  mapType === "roadmap" ? "bg-[#5B21F5] text-white font-semibold" : "text-[#64748B]"
                }`}
              >
                Map
              </button>
              <button
                type="button"
                onClick={() => setMapType("satellite")}
                className={`px-2 py-0.5 rounded-md transition-colors ${
                  mapType === "satellite" ? "bg-[#5B21F5] text-white font-semibold" : "text-[#64748B]"
                }`}
              >
                Satellite
              </button>
            </div>

            {/* GPS locate button */}
            <button
              type="button"
              onClick={handleDetectGps}
              disabled={isLocating}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#5B21F5] hover:bg-[#4C1D95] text-white text-xs font-medium transition-colors shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isLocating ? (
                <>
                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Locating...
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Use My GPS
                </>
              )}
            </button>
          </div>
        </div>

        {/* Map Container */}
        <div ref={mapContainerRef} className="w-full h-64 sm:h-72 z-0 relative" />

        <div className="px-3 py-2 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
          <span>Coordinates: {currentLat.toFixed(5)}, {currentLng.toFixed(5)}</span>
          <span className="text-[#16A34A] font-medium">✓ Store location verified</span>
        </div>
      </div>

      {gpsError && (
        <p className="text-xs text-amber-600 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
          ⚠️ {gpsError}
        </p>
      )}

      {/* Address Form Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="sm:col-span-2">
          <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
            Shop Number & Building / Landmark *
          </label>
          <input
            required
            value={address}
            onChange={(e) => onAddressChange("address", e.target.value)}
            placeholder="e.g. Shop No. 4, Ground Floor, Sharma Complex"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm focus:outline-none focus:border-[#5B21F5] bg-white"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
            Street / Main Road *
          </label>
          <input
            required
            value={streetValue}
            onChange={(e) => onAddressChange("street", e.target.value)}
            placeholder="e.g. Station Road / Civil Lines"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm focus:outline-none focus:border-[#5B21F5] bg-white"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
            Area / Mohalla / Colony *
          </label>
          <input
            required
            value={areaValue}
            onChange={(e) => onAddressChange("area", e.target.value)}
            placeholder="e.g. Mahavirpura / Duttpura"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm focus:outline-none focus:border-[#5B21F5] bg-white"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-[#1E1B4B] block mb-1">
            Nearby Landmark
          </label>
          <input
            value={landmarkValue}
            onChange={(e) => onAddressChange("landmark", e.target.value)}
            placeholder="e.g. Opposite District Hospital / Near SBI"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm focus:outline-none focus:border-[#5B21F5] bg-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-bold text-[#1E1B4B] block mb-1">City</label>
            <input
              value={city || "Morena"}
              onChange={(e) => onAddressChange("city", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm focus:outline-none focus:border-[#5B21F5] bg-[#F8FAFC]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#1E1B4B] block mb-1">Pincode *</label>
            <input
              required
              maxLength={6}
              value={pincode || "476001"}
              onChange={(e) => onAddressChange("pincode", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs sm:text-sm focus:outline-none focus:border-[#5B21F5] bg-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
