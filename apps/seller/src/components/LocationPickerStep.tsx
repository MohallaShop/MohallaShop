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
    <div className="seller-spacing-space-y-5">
      {/* Map Card */}
      <div className="seller-surface-rounded-2xl seller-surface-border seller-color-border-e2e8f0 seller-layout-overflow-hidden seller-type-bg-white seller-surface-shadow-xs">
        <div className="seller-spacing-p-3 seller-type-bg-f8fafc seller-color-border-b seller-color-border-e2e8f0 seller-layout-flex seller-layout-flex-wrap seller-layout-items-center seller-layout-justify-between seller-spacing-gap-2">
          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
            <span className="seller-type-text-base">📍</span>
            <span className="seller-type-text-xs seller-type-font-semibold seller-color-text-1e1b4b">
              Drag marker to your exact shop entrance
            </span>
          </div>

          <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
            {/* Satellite / Road toggle */}
            <div className="seller-layout-flex seller-type-bg-white seller-surface-rounded-lg seller-surface-border seller-color-border-cbd5e1 seller-spacing-p-0-5 seller-color-text-11px seller-type-font-medium">
              <button
                type="button"
                onClick={() => setMapType("roadmap")}
                className={`seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-md seller-interaction-transition-colors ${
                  mapType === "roadmap" ? "seller-type-bg-5b21f5 seller-color-text-white seller-type-font-semibold" : "seller-color-text-64748b"
                }`}
              >
                Map
              </button>
              <button
                type="button"
                onClick={() => setMapType("satellite")}
                className={`seller-spacing-px-2 seller-spacing-py-0-5 seller-surface-rounded-md seller-interaction-transition-colors ${
                  mapType === "satellite" ? "seller-type-bg-5b21f5 seller-color-text-white seller-type-font-semibold" : "seller-color-text-64748b"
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
              className="seller-layout-inline-flex seller-layout-items-center seller-spacing-gap-1-5 seller-spacing-px-3 seller-spacing-py-1 seller-surface-rounded-lg seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-text-xs seller-type-font-medium seller-interaction-transition-colors seller-surface-shadow-xs seller-interaction-cursor-pointer seller-disabled-effect-opacity-50"
            >
              {isLocating ? (
                <>
                  <span className="seller-sizing-w-3 seller-sizing-h-3 seller-surface-border-2 seller-color-border-white seller-color-border-t-transparent seller-surface-rounded-full seller-interaction-animate-spin" />
                  Locating...
                </>
              ) : (
                <>
                  <svg className="seller-sizing-w-3-5 seller-sizing-h-3-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
        <div ref={mapContainerRef} className="seller-sizing-w-full seller-sizing-h-64 seller-sm-sizing-h-72 seller-layout-z-0 seller-layout-relative" />

        <div className="seller-spacing-px-3 seller-spacing-py-2 seller-type-bg-f8fafc seller-color-border-t seller-color-border-e2e8f0 seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-color-text-11px seller-color-text-64748b">
          <span>Coordinates: {currentLat.toFixed(5)}, {currentLng.toFixed(5)}</span>
          <span className="seller-color-text-16a34a seller-type-font-medium">✓ Store location verified</span>
        </div>
      </div>

      {gpsError && (
        <p className="seller-type-text-xs seller-color-text-amber-600 seller-type-bg-amber-50 seller-spacing-p-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-amber-200">
          ⚠️ {gpsError}
        </p>
      )}

      {/* Address Form Inputs */}
      <div className="seller-layout-grid seller-layout-grid-cols-1 seller-sm-layout-grid-cols-2 seller-spacing-gap-3-5">
        <div className="seller-sm-layout-col-span-2">
          <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
            Shop Number & Building / Landmark *
          </label>
          <input
            required
            value={address}
            onChange={(e) => onAddressChange("address", e.target.value)}
            placeholder="e.g. Shop No. 4, Ground Floor, Sharma Complex"
            className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-text-xs seller-sm-type-text-sm seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-white"
          />
        </div>

        <div>
          <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
            Street / Main Road *
          </label>
          <input
            required
            value={streetValue}
            onChange={(e) => onAddressChange("street", e.target.value)}
            placeholder="e.g. Station Road / Civil Lines"
            className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-text-xs seller-sm-type-text-sm seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-white"
          />
        </div>

        <div>
          <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
            Area / Mohalla / Colony *
          </label>
          <input
            required
            value={areaValue}
            onChange={(e) => onAddressChange("area", e.target.value)}
            placeholder="e.g. Mahavirpura / Duttpura"
            className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-text-xs seller-sm-type-text-sm seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-white"
          />
        </div>

        <div>
          <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">
            Nearby Landmark
          </label>
          <input
            value={landmarkValue}
            onChange={(e) => onAddressChange("landmark", e.target.value)}
            placeholder="e.g. Opposite District Hospital / Near SBI"
            className="seller-sizing-w-full seller-spacing-px-3-5 seller-spacing-py-2-5 seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-text-xs seller-sm-type-text-sm seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-white"
          />
        </div>

        <div className="seller-layout-grid seller-layout-grid-cols-2 seller-spacing-gap-2">
          <div>
            <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">City</label>
            <input
              value={city || "Morena"}
              onChange={(e) => onAddressChange("city", e.target.value)}
              className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-text-xs seller-sm-type-text-sm seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-f8fafc"
            />
          </div>
          <div>
            <label className="seller-type-text-xs seller-type-font-bold seller-color-text-1e1b4b seller-layout-block seller-spacing-mb-1">Pincode *</label>
            <input
              required
              maxLength={6}
              value={pincode || "476001"}
              onChange={(e) => onAddressChange("pincode", e.target.value)}
              className="seller-sizing-w-full seller-spacing-px-3 seller-spacing-py-2 seller-surface-rounded-xl seller-surface-border seller-color-border-cbd5e1 seller-type-text-xs seller-sm-type-text-sm seller-focus-surface-outline-none seller-focus-color-border-5b21f5 seller-type-bg-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
