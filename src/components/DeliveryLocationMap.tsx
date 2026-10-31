import React, { useEffect, useRef, useState, useCallback } from "react";
import L from "leaflet";

interface DeliveryLocationMapProps {
  currentGps: { lat: number; lon: number; accuracy: number } | null;
  deliveryLat: number | null;
  deliveryLon: number | null;
  locationTitle?: string;
  isDetecting: boolean;
  gpsAccuracyNotice?: string;
  onLocationChange: (lat: number, lon: number) => void;
  onRecenterGps: () => void;
  heightClass?: string;
}

export const DeliveryLocationMap: React.FC<DeliveryLocationMapProps> = ({
  currentGps,
  deliveryLat,
  deliveryLon,
  locationTitle,
  isDetecting,
  gpsAccuracyNotice,
  onLocationChange,
  onRecenterGps,
  heightClass = "h-72 sm:h-80",
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const gpsMarkerRef = useRef<L.Marker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const [mapType, setMapType] = useState<"satellite" | "roadmap">("satellite");
  const debounceTimerRef = useRef<any>(null);
  const isProgrammaticMoveRef = useRef(false);

  // Helper to get Google tile layer URL with POIs (hotels, restaurants) hidden
  const getTileUrl = (type: "satellite" | "roadmap") => {
    if (type === "satellite") {
      // Google Hybrid Satellite Imagery with POIs (hotels, restaurants) disabled
      return "https://mt{s}.google.com/vt/lyrs=y&apistyle=s.t:3|p.v:off&x={x}&y={y}&z={z}";
    }
    // Google Roadmap with POIs disabled
    return "https://mt{s}.google.com/vt/lyrs=m&apistyle=s.t:3|p.v:off&x={x}&y={y}&z={z}";
  };

  const initialLat = deliveryLat ?? currentGps?.lat ?? 26.5083;
  const initialLon = deliveryLon ?? currentGps?.lon ?? 77.9968;

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    if ((mapContainerRef.current as any)._leaflet_id) {
      delete (mapContainerRef.current as any)._leaflet_id;
    }

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLon],
      zoom: 18,
      zoomControl: false,
      attributionControl: false,
    });

    // Google Hybrid Satellite Tiles
    const tileLayer = L.tileLayer(getTileUrl("satellite"), {
      subdomains: ["0", "1", "2", "3"],
      maxZoom: 20,
      attribution: "© Google Maps",
    }).addTo(map);

    tileLayerRef.current = tileLayer;

    // Zoom control at bottom right
    L.control.zoom({ position: "bottomright" }).addTo(map);

    // Blue dot icon for actual GPS location
    const blueDotIcon = L.divIcon({
      className: "google-gps-blue-dot",
      html: `
        <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; pointer-events: none;">
          <div style="position: absolute; width: 32px; height: 32px; background: rgba(37, 99, 235, 0.4); border-radius: 50%; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="width: 14px; height: 14px; background: #2563EB; border: 2.5px solid #FFFFFF; border-radius: 50%; box-shadow: 0 2px 8px rgba(0,0,0,0.55); position: relative; z-index: 10;"></div>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });

    if (currentGps) {
      gpsMarkerRef.current = L.marker([currentGps.lat, currentGps.lon], {
        icon: blueDotIcon,
        interactive: false,
        zIndexOffset: 500,
      }).addTo(map);

      if (currentGps.accuracy > 0) {
        accuracyCircleRef.current = L.circle([currentGps.lat, currentGps.lon], {
          radius: Math.min(currentGps.accuracy, 250),
          color: "#3B82F6",
          fillColor: "#3B82F6",
          fillOpacity: 0.12,
          weight: 1,
        }).addTo(map);
      }
    }

    // Center pin sync: As map moves, map center becomes the delivery coordinates
    const handleMove = () => {
      if (isProgrammaticMoveRef.current) return;
      const center = map.getCenter();
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        onLocationChange(center.lat, center.lng);
      }, 250);
    };

    map.on("move", handleMove);
    map.on("moveend", handleMove);

    mapInstanceRef.current = map;

    // Staggered size invalidation to ensure tiles fill container
    const t1 = setTimeout(() => map.invalidateSize(), 80);
    const t2 = setTimeout(() => map.invalidateSize(), 300);
    const t3 = setTimeout(() => map.invalidateSize(), 650);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      map.off("move", handleMove);
      map.off("moveend", handleMove);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      if (mapContainerRef.current) {
        delete (mapContainerRef.current as any)._leaflet_id;
      }
    };
  }, []);

  // Update Tile Layer when mapType changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
    }
    const newLayer = L.tileLayer(getTileUrl(mapType), {
      subdomains: ["0", "1", "2", "3"],
      maxZoom: 20,
      attribution: "© Google Maps",
    }).addTo(mapInstanceRef.current);

    tileLayerRef.current = newLayer;
    mapInstanceRef.current.invalidateSize();
  }, [mapType]);

  // Sync GPS Blue Dot when device GPS updates
  useEffect(() => {
    if (!mapInstanceRef.current || !currentGps) return;

    if (gpsMarkerRef.current) {
      gpsMarkerRef.current.setLatLng([currentGps.lat, currentGps.lon]);
    } else {
      const blueDotIcon = L.divIcon({
        className: "google-gps-blue-dot",
        html: `
          <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; pointer-events: none;">
            <div style="position: absolute; width: 32px; height: 32px; background: rgba(37, 99, 235, 0.4); border-radius: 50%; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="width: 14px; height: 14px; background: #2563EB; border: 2.5px solid #FFFFFF; border-radius: 50%; box-shadow: 0 2px 8px rgba(0,0,0,0.55); position: relative; z-index: 10;"></div>
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      gpsMarkerRef.current = L.marker([currentGps.lat, currentGps.lon], {
        icon: blueDotIcon,
        interactive: false,
        zIndexOffset: 500,
      }).addTo(mapInstanceRef.current);
    }

    if (accuracyCircleRef.current) {
      accuracyCircleRef.current.setLatLng([currentGps.lat, currentGps.lon]);
      accuracyCircleRef.current.setRadius(Math.min(currentGps.accuracy, 250));
    }
  }, [currentGps]);

  // Pan map center when deliveryLat / deliveryLon changes externally (e.g. search result chosen or GPS recenter)
  useEffect(() => {
    if (!mapInstanceRef.current || deliveryLat === null || deliveryLon === null) return;

    const center = mapInstanceRef.current.getCenter();
    const dist = Math.hypot(center.lat - deliveryLat, center.lng - deliveryLon);
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (dist > 0.0001) {
      isProgrammaticMoveRef.current = true;
      mapInstanceRef.current.setView([deliveryLat, deliveryLon], 18, { animate: true });
      timer = setTimeout(() => {
        isProgrammaticMoveRef.current = false;
      }, 500);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [deliveryLat, deliveryLon]);

  const toggleMapType = () => {
    setMapType((prev) => (prev === "satellite" ? "roadmap" : "satellite"));
  };

  const handleUseCurrentLocation = () => {
    onRecenterGps();
    if (currentGps && mapInstanceRef.current) {
      isProgrammaticMoveRef.current = true;
      mapInstanceRef.current.setView([currentGps.lat, currentGps.lon], 18, { animate: true });
      setTimeout(() => {
        isProgrammaticMoveRef.current = false;
        onLocationChange(currentGps.lat, currentGps.lon);
      }, 500);
    }
  };

  return (
    <div className="deliverylocationmap__container-001">
      {/* Top Floating Controls */}
      <div className="deliverylocationmap__layout-001">
        {/* Current Location Button */}
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={isDetecting}
          className="deliverylocationmap__action-button-001"
          title="Move map to your live GPS position"
        >
          <span>{isDetecting ? "⏳" : "🎯"}</span>
          <span className="deliverylocationmap__text-001">My Location</span>
        </button>
      </div>

      {/* Map Canvas */}
      <div
        ref={mapContainerRef}
        className={`deliverylocationmap__container-002 ${heightClass} deliverylocationmap__container-003`}
      />

      {/* ─── FIXED CENTER DELIVERY PIN & BADGE ─── */}
      <div className="deliverylocationmap__positioned-layer-001">
        {/* Speech Bubble: "Your order will be delivered here" */}
        <div className="deliverylocationmap__pill-001">
          <span className="deliverylocationmap__text-002">●</span>
          <span>Your order will be delivered here</span>
        </div>

        {/* Center Pin Icon */}
        <div className="deliverylocationmap__layout-002">
          <svg
            width="38"
            height="46"
            viewBox="0 0 38 46"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="deliverylocationmap__icon-001"
          >
            <path
              d="M19 0C8.50659 0 0 8.50659 0 19C0 29.8 19 46 19 46C19 46 38 29.8 38 19C38 8.50659 29.4934 0 19 0Z"
              fill="#059669"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <circle cx="19" cy="18" r="7" fill="#FFFFFF" />
            <circle cx="19" cy="18" r="3.5" fill="#059669" />
          </svg>
          {/* Ground Contact Pulse / Shadow */}
          <div className="deliverylocationmap__pill-002" />
        </div>
      </div>

      {/* Detecting Overlay when GPS is first acquiring */}
      {isDetecting && (
        <div className="deliverylocationmap__positioned-layer-002 animate-fade-in">
          <div className="deliverylocationmap__pill-003" />
          <span className="deliverylocationmap__text-003">Acquiring High-Accuracy GPS...</span>
          <span className="deliverylocationmap__text-004">Connecting directly to device satellite</span>
        </div>
      )}

      {/* Bottom Floating Info Helper */}
      <div className="deliverylocationmap__layout-003">
        <div className="deliverylocationmap__layout-004">
          <span>👆</span>
          <span>Pan or zoom map to position pin on your doorstep</span>
        </div>

        {gpsAccuracyNotice && (
          <div className="deliverylocationmap__container-004">
            <span>📡</span>
            <span>{gpsAccuracyNotice}</span>
          </div>
        )}
      </div>
    </div>
  );
};
