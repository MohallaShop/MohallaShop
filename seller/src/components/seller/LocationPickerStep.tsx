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
    <div className="sellerlocationpickerstep__container-001">
      {/* Map Card */}
      <div className="sellerlocationpickerstep__card-001">
        <div className="sellerlocationpickerstep__layout-001">
          <div className="sellerlocationpickerstep__layout-002">
            <span className="sellerlocationpickerstep__text-001">📍</span>
            <span className="sellerlocationpickerstep__text-002">
              Drag marker to your exact shop entrance
            </span>
          </div>

          <div className="sellerlocationpickerstep__layout-002">
            {/* Satellite / Road toggle */}
            <div className="sellerlocationpickerstep__card-002">
              <button
                type="button"
                onClick={() => setMapType("roadmap")}
                className={`sellerlocationpickerstep__action-button-001 ${
                  mapType === "roadmap" ? "sellerlocationpickerstep__action-button-002" : "sellerlocationpickerstep__action-button-003"
                }`}
              >
                Map
              </button>
              <button
                type="button"
                onClick={() => setMapType("satellite")}
                className={`sellerlocationpickerstep__action-button-001 ${
                  mapType === "satellite" ? "sellerlocationpickerstep__action-button-002" : "sellerlocationpickerstep__action-button-003"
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
              className="sellerlocationpickerstep__action-button-004"
            >
              {isLocating ? (
                <>
                  <span className="sellerlocationpickerstep__status-badge-001" />
                  Locating...
                </>
              ) : (
                <>
                  <svg className="sellerlocationpickerstep__icon-001" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
        <div ref={mapContainerRef} className="sellerlocationpickerstep__container-002" />

        <div className="sellerlocationpickerstep__layout-003">
          <span>Coordinates: {currentLat.toFixed(5)}, {currentLng.toFixed(5)}</span>
          <span className="sellerlocationpickerstep__text-003">✓ Store location verified</span>
        </div>
      </div>

      {gpsError && (
        <p className="sellerlocationpickerstep__copy-001">
          ⚠️ {gpsError}
        </p>
      )}

      {/* Address Form Inputs */}
      <div className="sellerlocationpickerstep__grid-001">
        <div className="sellerlocationpickerstep__container-003">
          <label className="sellerlocationpickerstep__field-label-001">
            Shop Number & Building / Landmark *
          </label>
          <input
            required
            value={address}
            onChange={(e) => onAddressChange("address", e.target.value)}
            placeholder="e.g. Shop No. 4, Ground Floor, Sharma Complex"
            className="sellerlocationpickerstep__form-field-001"
          />
        </div>

        <div>
          <label className="sellerlocationpickerstep__field-label-001">
            Street / Main Road *
          </label>
          <input
            required
            value={streetValue}
            onChange={(e) => onAddressChange("street", e.target.value)}
            placeholder="e.g. Station Road / Civil Lines"
            className="sellerlocationpickerstep__form-field-001"
          />
        </div>

        <div>
          <label className="sellerlocationpickerstep__field-label-001">
            Area / Mohalla / Colony *
          </label>
          <input
            required
            value={areaValue}
            onChange={(e) => onAddressChange("area", e.target.value)}
            placeholder="e.g. Mahavirpura / Duttpura"
            className="sellerlocationpickerstep__form-field-001"
          />
        </div>

        <div>
          <label className="sellerlocationpickerstep__field-label-001">
            Nearby Landmark
          </label>
          <input
            value={landmarkValue}
            onChange={(e) => onAddressChange("landmark", e.target.value)}
            placeholder="e.g. Opposite District Hospital / Near SBI"
            className="sellerlocationpickerstep__form-field-001"
          />
        </div>

        <div className="sellerlocationpickerstep__grid-002">
          <div>
            <label className="sellerlocationpickerstep__field-label-001">City</label>
            <input
              value={city || "Morena"}
              onChange={(e) => onAddressChange("city", e.target.value)}
              className="sellerlocationpickerstep__form-field-002"
            />
          </div>
          <div>
            <label className="sellerlocationpickerstep__field-label-001">Pincode *</label>
            <input
              required
              maxLength={6}
              value={pincode || "476001"}
              onChange={(e) => onAddressChange("pincode", e.target.value)}
              className="sellerlocationpickerstep__form-field-003"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
