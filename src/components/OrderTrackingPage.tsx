import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { apiFetchTracking } from "@/lib/api";

type OrderTrackingPageProps = {
  orderId: number | string;
  onBack: () => void;
  onViewOrderDetails: (orderId: number | string) => void;
};

export default function OrderTrackingPage({
  orderId,
  onBack,
  onViewOrderDetails,
}: OrderTrackingPageProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await apiFetchTracking(orderId);
        setData(res);
      } catch (err: any) {
        setError(err.message || "Failed to load tracking data");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [orderId]);

  // Leaflet Map Initialization
  useEffect(() => {
    if (!data || !mapContainerRef.current) return;

    // Destroy existing map instance if any
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const shopLat = data.shop?.lat || 26.4952;
    const shopLng = data.shop?.lng || 77.9935;
    const custLat = data.customer?.lat || 26.4990;
    const custLng = data.customer?.lng || 77.9985;
    const riderLat = data.rider?.lat;
    const riderLng = data.rider?.lng;

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([shopLat, shopLng], 14);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    // Custom Icon helper
    const createCustomIcon = (emoji: string, bg: string) =>
      L.divIcon({
        className: "custom-map-marker",
        html: `<div style="background-color: ${bg}; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 4px 10px rgba(0,0,0,0.3); border: 2px solid #ffffff;">${emoji}</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -20],
      });

    const bounds = L.latLngBounds([[shopLat, shopLng], [custLat, custLng]]);

    // Shop Marker
    const shopMarker = L.marker([shopLat, shopLng], {
      icon: createCustomIcon("🏪", "#5B21F5"),
    }).addTo(map);
    shopMarker.bindPopup(`<b>${data.shop?.name || "Merchant Store"}</b><br/>Store Dispatch Point`);

    // Customer Marker
    const custMarker = L.marker([custLat, custLng], {
      icon: createCustomIcon("🏠", "#16A34A"),
    }).addTo(map);
    custMarker.bindPopup("<b>Delivery Address</b><br/>Your doorstep");

    const points: [number, number][] = [[shopLat, shopLng]];

    // Rider Marker if assigned and coordinates exist
    if (riderLat && riderLng) {
      bounds.extend([riderLat, riderLng]);
      points.push([riderLat, riderLng]);
      const riderMarker = L.marker([riderLat, riderLng], {
        icon: createCustomIcon("🛵", "#F59E0B"),
      }).addTo(map);
      riderMarker.bindPopup(`<b>${data.rider.name}</b><br/>${data.rider.vehicle || "Delivery Partner"}`);
    }

    points.push([custLat, custLng]);

    // Route Polyline
    L.polyline(points, {
      color: "#5B21F5",
      weight: 4,
      opacity: 0.8,
      dashArray: "8, 8",
    }).addTo(map);

    map.fitBounds(bounds, { padding: [50, 50] });
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [data]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="w-14 h-14 border-4 border-[#5B21F5] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h2 className="text-base font-bold text-[#1A1A2E]">Connecting to GPS satellite tracking...</h2>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-xl font-bold text-[#1A1A2E] mb-2">Tracking Unavailable</h2>
        <p className="text-xs text-[#7C6FA0] mb-6">{error || "Could not retrieve tracking details."}</p>
        <button
          onClick={onBack}
          className="px-6 py-2.5 bg-[#5B21F5] text-white text-xs font-bold rounded-xl"
        >
          ← Go Back
        </button>
      </div>
    );
  }

  const trackingSteps = [
    { key: "shop", label: "Shop", desc: "Order Accepted", done: true },
    {
      key: "prep",
      label: "Preparation",
      desc: "Items Packed",
      done: ["preparing", "ready", "rider_assigned", "picked_up", "out_for_delivery", "delivered"].includes(data.status),
    },
    {
      key: "assign",
      label: "Rider Assignment",
      desc: data.rider ? `${data.rider.name} Assigned` : "Finding Partner...",
      done: Boolean(data.rider) || ["rider_assigned", "picked_up", "out_for_delivery", "delivered"].includes(data.status),
    },
    {
      key: "pickup",
      label: "Store Pickup",
      desc: "Collected by Partner",
      done: ["picked_up", "out_for_delivery", "delivered"].includes(data.status),
    },
    {
      key: "delivery",
      label: "Out for Delivery",
      desc: "Heading your way",
      done: ["out_for_delivery", "delivered"].includes(data.status),
    },
    {
      key: "done",
      label: "Delivered",
      desc: "Doorstep drop-off",
      done: data.status === "delivered",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 animate-fade-in pb-28 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-[#E4E0F5]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 -ml-2 rounded-xl hover:bg-[#F0EEFF] text-[#1A1A2E] transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-5 h-5">
              <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#1A1A2E] font-display flex items-center gap-2">
              <span>Live Order Tracking</span>
              <span className="text-xs bg-[#DCFCE7] text-[#16A34A] px-2.5 py-0.5 rounded-full font-bold">
                ● Live
              </span>
            </h1>
            <p className="text-xs text-[#7C6FA0] mt-0.5">
              Order #{data.orderNumber} · Estimated Arrival:{" "}
              <span className="font-bold text-[#5B21F5]">{data.estimatedDelivery || "10–15 mins"}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onViewOrderDetails(orderId)}
          className="text-xs font-bold text-[#5B21F5] bg-[#EDE9FE] hover:bg-[#DDD6FE] px-3.5 py-2 rounded-xl transition-all cursor-pointer"
        >
          View Order Summary
        </button>
      </div>

      {/* OpenStreetMap Map Card */}
      <div className="bg-white rounded-3xl border border-[#E4E0F5] overflow-hidden shadow-sm">
        <div className="p-3 bg-[#FAF9FF] border-b border-[#E4E0F5] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-base">🗺️</span>
            <span className="font-bold text-[#1A1A2E]">OpenStreetMap Live Navigation</span>
          </div>
          <span className="text-[11px] text-[#7C6FA0]">Realtime GPS Coords</span>
        </div>

        {/* Map Canvas */}
        <div ref={mapContainerRef} className="w-full h-72 sm:h-96 z-0 bg-[#F1F5F9]" />

        {/* Status Below Map */}
        <div className="p-4 bg-white border-t border-[#E4E0F5]">
          {!data.rider ? (
            <div className="flex items-center gap-3 p-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl text-xs text-[#92400E]">
              <span className="text-xl animate-bounce">🛵</span>
              <div>
                <span className="font-bold block">Finding a delivery partner...</span>
                <span>Rider location will appear once the delivery partner starts the delivery.</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 p-3 bg-[#FAF9FF] border border-[#EDE9FE] rounded-2xl flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#EDE9FE] rounded-2xl flex items-center justify-center text-2xl">
                  🛵
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#5B21F5]">
                    Assigned Delivery Partner
                  </span>
                  <div className="text-sm font-bold text-[#1A1A2E]">{data.rider.name}</div>
                  <div className="text-xs text-[#7C6FA0]">
                    {data.rider.vehicle || "Motorcycle"} {data.rider.vehicleNo ? `• ${data.rider.vehicleNo}` : ""}
                  </div>
                </div>
              </div>

              {data.rider.phone && (
                <a
                  href={`tel:${data.rider.phone}`}
                  className="px-4 py-2 bg-[#16A34A] text-white text-xs font-bold rounded-xl shadow-xs hover:bg-[#15803D] transition-colors flex items-center gap-1.5"
                >
                  <span>📞</span>
                  <span>Call Rider</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tracking Flow Steps */}
      <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-4">
        <h2 className="text-xs font-bold text-[#7C6FA0] uppercase tracking-wider">
          Delivery Pipeline
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {trackingSteps.map((step, idx) => (
            <div
              key={step.key}
              className={`p-3 rounded-2xl border transition-all text-center ${
                step.done
                  ? "bg-[#FAF9FF] border-[#5B21F5]/30 text-[#1A1A2E]"
                  : "bg-white border-[#E4E0F5] text-[#94A3B8]"
              }`}
            >
              <div
                className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center text-xs font-bold mb-1.5 ${
                  step.done ? "bg-[#5B21F5] text-white shadow-xs" : "bg-[#F1F5F9] text-[#94A3B8]"
                }`}
              >
                {step.done ? "✓" : idx + 1}
              </div>
              <div className="text-xs font-bold truncate">{step.label}</div>
              <div className="text-[10px] text-[#7C6FA0] truncate mt-0.5">{step.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
