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

  // Helper to get Google tile layer URL
  const getTileUrl = (type: "satellite" | "roadmap") => {
    if (type === "satellite") {
      // Google Hybrid: Real Satellite Imagery + Streets + Labels
      return "https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}";
    }
    // Google Roadmap: Clean Street View
    return "https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}";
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
    if (dist > 0.0001) {
      isProgrammaticMoveRef.current = true;
      mapInstanceRef.current.setView([deliveryLat, deliveryLon], 18, { animate: true });
      setTimeout(() => {
        isProgrammaticMoveRef.current = false;
      }, 500);
    }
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
    <div className="relative w-full rounded-2xl overflow-hidden border border-[#E4E0F5] shadow-sm bg-[#1A1A2E]">
      {/* Top Floating Controls */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-[400] flex items-center justify-between pointer-events-none gap-2">
        {/* Location Status Badge */}
        <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-md border border-[#E4E0F5] text-xs font-bold text-[#1A1A2E] flex items-center gap-1.5 pointer-events-auto max-w-[65%] truncate">
          <span className="text-emerald-600 flex-shrink-0">📍</span>
          <span className="truncate">
            {isDetecting ? "Acquiring GPS location..." : locationTitle || "Move map to set pin"}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {/* Satellite Toggle */}
          <button
            type="button"
            onClick={toggleMapType}
            className="bg-white/95 hover:bg-emerald-50 text-[#1A1A2E] text-xs font-bold px-2.5 py-1.5 rounded-xl shadow-md border border-[#E4E0F5] flex items-center gap-1 transition-all cursor-pointer"
            title="Toggle between Satellite and Street map"
          >
            <span>{mapType === "satellite" ? "🛰️" : "🗺️"}</span>
            <span className="hidden sm:inline">{mapType === "satellite" ? "Satellite" : "Roads"}</span>
          </button>

          {/* Current Location Button */}
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isDetecting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
            title="Move map to your live GPS position"
          >
            <span>{isDetecting ? "⏳" : "🎯"}</span>
            <span className="whitespace-nowrap">My Location</span>
          </button>
        </div>
      </div>

      {/* Map Canvas */}
      <div
        ref={mapContainerRef}
        className={`w-full ${heightClass} z-0 outline-none cursor-grab active:cursor-grabbing`}
      />

      {/* ─── FIXED CENTER DELIVERY PIN & BADGE ─── */}
      <div className="absolute inset-0 z-[450] pointer-events-none flex flex-col items-center justify-center">
        {/* Speech Bubble: "Your order will be delivered here" */}
        <div className="mb-2 px-3 py-1 bg-[#1A1A2E]/95 text-white rounded-full text-[11px] font-bold shadow-lg border border-white/20 flex items-center gap-1.5 animate-bounce">
          <span className="text-emerald-400 text-xs">●</span>
          <span>Your order will be delivered here</span>
        </div>

        {/* Center Pin Icon */}
        <div className="relative flex flex-col items-center">
          <div className="w-9 h-9 bg-emerald-600 border-[3px] border-white rounded-full rounded-br-none -rotate-45 shadow-2xl flex items-center justify-center transition-transform transform -translate-y-1">
            <div className="w-3 h-3 bg-white rounded-full rotate-45" />
          </div>
          {/* Ground Contact Pulse / Shadow */}
          <div className="w-4 h-1.5 bg-black/40 rounded-full blur-[1px] -mt-0.5" />
        </div>
      </div>

      {/* Detecting Overlay when GPS is first acquiring */}
      {isDetecting && (
        <div className="absolute inset-0 z-[480] bg-black/40 backdrop-blur-xs flex flex-col items-center justify-center text-white pointer-events-none animate-fade-in">
          <div className="w-9 h-9 border-3 border-emerald-400 border-t-transparent rounded-full animate-spin mb-2" />
          <span className="text-xs font-bold tracking-wide">Acquiring High-Accuracy GPS...</span>
          <span className="text-[10px] text-white/80 mt-0.5">Connecting directly to device satellite</span>
        </div>
      )}

      {/* Bottom Floating Info Helper */}
      <div className="absolute bottom-2.5 left-2.5 right-2.5 z-[400] flex items-center justify-between pointer-events-none gap-2">
        <div className="bg-[#1A1A2E]/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg text-[10.5px] font-medium flex items-center gap-1.5 shadow-sm border border-white/10">
          <span>👆</span>
          <span>Pan or zoom map to position pin on your doorstep</span>
        </div>

        {gpsAccuracyNotice && (
          <div className="bg-white/95 text-[#1A1A2E] px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-sm border border-[#E4E0F5] hidden sm:flex items-center gap-1">
            <span>📡</span>
            <span>{gpsAccuracyNotice}</span>
          </div>
        )}
      </div>
    </div>
  );
};
