import React, { useEffect, useRef } from "react";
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
  const onLocationChangeRef = useRef(onLocationChange);
  const isProgrammaticMoveRef = useRef(false);
  const hasCenter =
    (deliveryLat !== null && deliveryLon !== null) || currentGps !== null;

  onLocationChangeRef.current = onLocationChange;

  useEffect(() => {
    if (!hasCenter || !mapContainerRef.current) return;

    const lat = deliveryLat ?? currentGps?.lat;
    const lon = deliveryLon ?? currentGps?.lon;
    if (lat === undefined || lon === undefined) return;

    const map = L.map(mapContainerRef.current, {
      center: [lat, lon],
      zoom: 17,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    L.control.zoom({ position: "bottomright" }).addTo(map);

    const gpsIcon = L.divIcon({
      className: "google-gps-blue-dot",
      html: '<span style="display:block;width:14px;height:14px;border:3px solid white;border-radius:50%;background:#2563eb;box-shadow:0 1px 5px #333"></span>',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    if (currentGps) {
      gpsMarkerRef.current = L.marker([currentGps.lat, currentGps.lon], {
        icon: gpsIcon,
        interactive: false,
        zIndexOffset: 500,
      }).addTo(map);
      if (currentGps.accuracy > 0) {
        accuracyCircleRef.current = L.circle([currentGps.lat, currentGps.lon], {
          radius: Math.min(currentGps.accuracy, 500),
          color: "#2563eb",
          fillColor: "#3b82f6",
          fillOpacity: 0.12,
          weight: 1,
        }).addTo(map);
      }
    }

    map.on("moveend", () => {
      if (isProgrammaticMoveRef.current) return;
      const center = map.getCenter();
      onLocationChangeRef.current(center.lat, center.lng);
    });
    mapInstanceRef.current = map;

    const resizeTimer = setTimeout(() => map.invalidateSize(), 100);
    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      gpsMarkerRef.current = null;
      accuracyCircleRef.current = null;
    };
  }, [hasCenter]);

  useEffect(() => {
    if (!mapInstanceRef.current || deliveryLat === null || deliveryLon === null) return;
    const map = mapInstanceRef.current;
    const center = map.getCenter();
    if (Math.abs(center.lat - deliveryLat) < 0.00001 && Math.abs(center.lng - deliveryLon) < 0.00001) return;

    isProgrammaticMoveRef.current = true;
    map.once("moveend", () => {
      isProgrammaticMoveRef.current = false;
    });
    map.setView([deliveryLat, deliveryLon], map.getZoom(), { animate: true });
  }, [deliveryLat, deliveryLon]);

  useEffect(() => {
    if (!mapInstanceRef.current || !currentGps) return;
    if (gpsMarkerRef.current) {
      gpsMarkerRef.current.setLatLng([currentGps.lat, currentGps.lon]);
    }
    if (accuracyCircleRef.current) {
      accuracyCircleRef.current
        .setLatLng([currentGps.lat, currentGps.lon])
        .setRadius(Math.min(currentGps.accuracy, 500));
    }
  }, [currentGps]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      <div
        ref={mapContainerRef}
        className={`${heightClass} w-full`}
        aria-label="Map for choosing a delivery location"
      />
      {!hasCenter && (
        <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-slate-600">
          Search for an address or use your current location to place the map pin.
        </div>
      )}
      {hasCenter && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <div className="mb-2 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow">
            {locationTitle || "Delivery pin"}
          </div>
          <div className="-mt-2 text-3xl leading-none text-violet-700 drop-shadow" aria-hidden="true">
            📍
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={onRecenterGps}
        disabled={isDetecting}
        className="absolute right-3 top-3 z-[500] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow disabled:opacity-60"
        aria-label="Locate me on the map"
      >
        {isDetecting ? "Locating…" : "Locate me"}
      </button>
      {isDetecting && (
        <div className="absolute inset-x-0 bottom-3 z-[500] mx-auto w-fit rounded-full bg-white/95 px-4 py-2 text-sm text-slate-700 shadow">
          Waiting for device location…
        </div>
      )}
      {gpsAccuracyNotice && (
        <p className="absolute bottom-3 left-3 z-[500] max-w-[70%] rounded-lg bg-white/95 px-3 py-2 text-xs text-slate-700 shadow">
          {gpsAccuracyNotice}
        </p>
      )}
    </div>
  );
};
