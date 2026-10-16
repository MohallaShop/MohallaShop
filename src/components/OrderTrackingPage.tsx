import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { apiFetchTracking, apiCancelOrder } from "@/lib/api";

type OrderTrackingPageProps = {
  orderId: number | string;
  onBack: () => void;
  onViewOrderDetails: (orderId: number | string) => void;
};

function getDistanceStr(lat1?: number, lon1?: number, lat2?: number, lon2?: number): string {
  if (!lat1 || !lon1 || !lat2 || !lon2) return "1.1 km away";
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  if (d < 1) return `${Math.max(120, Math.round(d * 1000))} meters away`;
  return `${d.toFixed(1)} km away`;
}

function getFoodStatusConfig(status: string, riderName?: string) {
  switch (status) {
    case "delivered":
      return {
        title: "Order Delivered Fresh & Safe! 🎉",
        desc: "Food & daily essentials safely handed over at your doorstep. Enjoy your meal!",
        badge: "Delivered",
        badgeBg: "bg-emerald-100 text-emerald-800 border-emerald-300",
        icon: "🎉",
        iconContainerBg: "bg-emerald-50 border-emerald-200",
        animationClass: "animate-bounce",
        stepIndex: 4,
      };
    case "out_for_delivery":
    case "picked_up":
      return {
        title: "Food & Items Out for Delivery! 🛵💨",
        desc: `${riderName || "Your delivery partner"} has collected your freshly packed items and is speeding towards your Mohalla!`,
        badge: "Out for Delivery",
        badgeBg: "bg-purple-100 text-[#5B21F5] border-purple-300",
        icon: "🛵",
        iconContainerBg: "bg-[#F0EEFF] border-[#DDD6FE]",
        animationClass: "animate-float",
        stepIndex: 3,
      };
    case "ready":
    case "ready_for_pickup":
      return {
        title: "Order Ready for Pickup 🥡",
        desc: "Items sealed in hygienic tamper-proof bag and waiting for rider pickup at merchant store.",
        badge: "Packed & Ready",
        badgeBg: "bg-purple-100 text-purple-800 border-purple-300",
        icon: "🥡",
        iconContainerBg: "bg-purple-50 border-purple-200",
        animationClass: "animate-pulse",
        stepIndex: 2,
      };
    case "preparing":
      return {
        title: "Preparing your order 🍲",
        desc: "Merchant accepted your order. Fresh ingredients and items are being packed under strict hygiene.",
        badge: "Preparing",
        badgeBg: "bg-amber-100 text-amber-800 border-amber-300",
        icon: "🍲",
        iconContainerBg: "bg-amber-50 border-amber-200",
        animationClass: "animate-bounce",
        stepIndex: 1,
      };
    case "seller_accepted":
    case "accepted":
      return {
        title: "Order Accepted 🛍️",
        desc: "Shopkeeper has confirmed your order and started preparing items.",
        badge: "Order Accepted",
        badgeBg: "bg-blue-100 text-blue-800 border-blue-300",
        icon: "🛍️",
        iconContainerBg: "bg-blue-50 border-blue-200",
        animationClass: "animate-bounce",
        stepIndex: 1,
      };
    case "seller_rejected":
      return {
        title: "Order Rejected ❌",
        desc: "The store was unable to fulfill your order. Any prepaid amount has been refunded to your MohallaMart Wallet.",
        badge: "Order Rejected",
        badgeBg: "bg-red-100 text-red-700 border-red-300",
        icon: "❌",
        iconContainerBg: "bg-red-50 border-red-200",
        animationClass: "",
        stepIndex: -1,
      };
    case "cancelled":
      return {
        title: "Order Cancelled ❌",
        desc: "This order has been cancelled. Any online payment will be refunded within 24 hours.",
        badge: "Cancelled",
        badgeBg: "bg-red-100 text-red-700 border-red-300",
        icon: "❌",
        iconContainerBg: "bg-red-50 border-red-200",
        animationClass: "",
        stepIndex: -1,
      };
    case "pending_seller_confirmation":
    case "placed":
    case "pending":
    default:
      return {
        title: "Waiting for seller confirmation ⏳",
        desc: "Your order has reached the store. Waiting for shopkeeper confirmation...",
        badge: "Pending Confirmation",
        badgeBg: "bg-amber-100 text-amber-800 border-amber-300",
        icon: "⏳",
        iconContainerBg: "bg-amber-50 border-amber-200",
        animationClass: "animate-pulse",
        stepIndex: 0,
      };
  }
}

export default function OrderTrackingPage({
  orderId,
  onBack,
  onViewOrderDetails,
}: OrderTrackingPageProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modals & Chat States
  const [isRiderChatOpen, setIsRiderChatOpen] = useState(false);
  const [riderMessages, setRiderMessages] = useState<
    Array<{ sender: "rider" | "user"; text: string; time: string }>
  >([
    {
      sender: "rider",
      text: "Namaste! I have received your order details and am heading towards you safely.",
      time: "Just now",
    },
  ]);
  const [riderChatInput, setRiderChatInput] = useState("");

  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("Delivery is taking too long");
  const [isCancelling, setIsCancelling] = useState(false);
  const [actionNotice, setActionNotice] = useState("");

  const [isSupportChatOpen, setIsSupportChatOpen] = useState(false);
  const [supportMessages, setSupportMessages] = useState<
    Array<{ sender: "bot" | "user"; text: string; time: string }>
  >([
    {
      sender: "bot",
      text: "Hello! Welcome to MohallaMart 24x7 Customer Support. How can we help you with your order today?",
      time: "Just now",
    },
  ]);
  const [supportChatInput, setSupportChatInput] = useState("");

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const fetchTrackingDetails = async () => {
    try {
      const res = await apiFetchTracking(orderId);
      setData(res);
    } catch (err: any) {
      setError(err.message || "Failed to load tracking data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchTrackingDetails();

    let es: EventSource | null = null;
    try {
      es = new EventSource("/api/events");
      es.addEventListener("order_update", (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (
            String(payload.orderId) === String(orderId) ||
            String(payload.orderNumber) === String(orderId)
          ) {
            fetchTrackingDetails();
          }
        } catch {}
      });
    } catch {}

    const interval = setInterval(() => {
      fetchTrackingDetails();
    }, 3000);

    return () => {
      if (es) es.close();
      clearInterval(interval);
    };
  }, [orderId]);

  // Leaflet Map Initialization
  useEffect(() => {
    if (!data || !mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const shopLat = data.shop?.lat || 26.4952;
    const shopLng = data.shop?.lng || 77.9935;
    const custLat = data.customer?.lat || 26.499;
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

    const createCustomIcon = (emoji: string, bg: string) =>
      L.divIcon({
        className: "custom-map-marker",
        html: `<div style="background-color: ${bg}; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 19px; box-shadow: 0 4px 12px rgba(0,0,0,0.25); border: 2.5px solid #ffffff;">${emoji}</div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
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

    // Rider Marker
    if (riderLat && riderLng) {
      bounds.extend([riderLat, riderLng]);
      points.push([riderLat, riderLng]);
      const riderMarker = L.marker([riderLat, riderLng], {
        icon: createCustomIcon("🛵", "#F59E0B"),
      }).addTo(map);
      riderMarker.bindPopup(
        `<b>${data.rider.name}</b><br/>${data.rider.vehicle || "Delivery Partner"} • Live on GPS`
      );
    }

    points.push([custLat, custLng]);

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

  // Handle Cancel Order
  const handleCancelOrderSubmit = async () => {
    setIsCancelling(true);
    try {
      await apiCancelOrder(orderId, cancelReason);
      setActionNotice("Order cancelled successfully. Refund initiated.");
      setIsCancelConfirmOpen(false);
      setIsHelpModalOpen(false);
      await fetchTrackingDetails();
      setTimeout(() => setActionNotice(""), 4000);
    } catch (err: any) {
      alert(err.message || "Could not cancel order.");
    } finally {
      setIsCancelling(false);
    }
  };

  // Send message to rider
  const handleSendRiderMessage = (text: string) => {
    if (!text.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setRiderMessages((prev) => [...prev, { sender: "user", text, time: now }]);
    setRiderChatInput("");

    // Automated realistic response from rider
    setTimeout(() => {
      const replies = [
        "Ji sir, sure! I have noted your instruction.",
        "Got it! I am just 2 streets away, reaching soon. 👍",
        "Sure, I will call you as soon as I arrive at your gate.",
        "Understood, thank you! Reaching safely in 5 mins.",
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      setRiderMessages((prev) => [
        ...prev,
        {
          sender: "rider",
          text: randomReply,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }, 1200);
  };

  // Send message to Support
  const handleSendSupportMessage = (text: string) => {
    if (!text.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setSupportMessages((prev) => [...prev, { sender: "user", text, time: now }]);
    setSupportChatInput("");

    setTimeout(() => {
      let reply =
        "Thank you for contacting MohallaMart! We have logged your query and our executive is monitoring your live delivery route.";
      const lower = text.toLowerCase();
      if (lower.includes("cancel")) {
        reply =
          "To cancel your order, you can use the 'Cancel Order' option in the Help menu, or our agent will process it for you if eligible.";
      } else if (lower.includes("delay") || lower.includes("where") || lower.includes("late")) {
        reply =
          "Your order is progressing on priority. Our delivery partner is navigating through the fastest route in your Mohalla.";
      } else if (lower.includes("address") || lower.includes("change")) {
        reply =
          "If you need to update the landmark or house number, please share the exact details here or call your assigned rider directly!";
      }

      setSupportMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }, 1100);
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="w-14 h-14 border-4 border-[#5B21F5] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h2 className="text-base font-bold text-[#1A1A2E]">
          Connecting to GPS satellite tracking...
        </h2>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center animate-fade-in">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-xl font-bold text-[#1A1A2E] mb-2">Tracking Unavailable</h2>
        <p className="text-xs text-[#7C6FA0] mb-6">
          {error || "Could not retrieve tracking details."}
        </p>
        <button
          onClick={onBack}
          className="px-6 py-2.5 bg-[#5B21F5] text-white text-xs font-bold rounded-xl cursor-pointer"
        >
          ← Go Back
        </button>
      </div>
    );
  }

  const foodStatus = getFoodStatusConfig(data.status, data.rider?.name);
  const distanceText = getDistanceStr(
    data.rider?.lat,
    data.rider?.lng,
    data.customer?.lat,
    data.customer?.lng
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 animate-fade-in pb-28 space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-[#E4E0F5]">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#1A1A2E] font-display flex items-center gap-2">
              <span>Live Order Tracking</span>
              <span className="text-xs bg-[#DCFCE7] text-[#16A34A] px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-ping" />
                Live
              </span>
            </h1>
            <p className="text-xs text-[#7C6FA0] mt-0.5">
              Order #{data.orderNumber} · Estimated Arrival:{" "}
              <span className="font-bold text-[#5B21F5]">
                {data.estimatedDelivery || "10–15 mins"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Need Help Button */}
          <button
            type="button"
            onClick={() => setIsHelpModalOpen(true)}
            className="text-xs font-bold text-[#DC2626] bg-red-50 hover:bg-red-100 border border-red-200 px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95"
          >
            <span>❓</span>
            <span>Need Help?</span>
          </button>

          <button
            type="button"
            onClick={() => onViewOrderDetails(orderId)}
            className="text-xs font-bold text-[#5B21F5] bg-[#EDE9FE] hover:bg-[#DDD6FE] px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-2xs"
          >
            View Order Summary
          </button>
        </div>
      </div>

      {actionNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-2 animate-fade-in shadow-xs">
          <span>✓</span>
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Map Card */}
      <div className="bg-white rounded-3xl border border-[#E4E0F5] overflow-hidden shadow-sm">
        <div className="p-3 bg-[#FAF9FF] border-b border-[#E4E0F5] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-base">🗺️</span>
            <span className="font-bold text-[#1A1A2E]">OpenStreetMap Live GPS Navigation</span>
          </div>
          <span className="text-[11px] text-[#7C6FA0] font-medium">Realtime Coordinates</span>
        </div>

        {/* Map Canvas */}
        <div ref={mapContainerRef} className="w-full h-72 sm:h-96 z-0 bg-[#F1F5F9]" />
      </div>

      {/* FOOD STATUS WITH ANIMATED ICON (Between Map & Rider Details) */}
      <div className="bg-gradient-to-r from-[#FAF9FF] to-[#F5F3FF] rounded-3xl border-2 border-[#5B21F5]/20 p-5 sm:p-6 shadow-sm relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            {/* Animated Food Icon Box */}
            <div
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 flex items-center justify-center text-3xl sm:text-4xl shadow-md flex-shrink-0 relative ${foodStatus.iconContainerBg}`}
            >
              <span className={`inline-block ${foodStatus.animationClass}`}>
                {foodStatus.icon}
              </span>
              {data.status !== "delivered" && data.status !== "cancelled" && (
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#5B21F5] opacity-75" />
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#5B21F5]" />
                </span>
              )}
            </div>

            {/* Status Information */}
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border shadow-2xs ${foodStatus.badgeBg}`}
                >
                  {foodStatus.badge}
                </span>
                <span className="text-[11px] text-[#7C6FA0] font-semibold">
                  Estimated:{" "}
                  <b className="text-[#1A1A2E]">{data.estimatedDelivery || "10–15 mins"}</b>
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-[#1A1A2E] font-display leading-snug">
                {foodStatus.title}
              </h2>
              <p className="text-xs text-[#7C6FA0] leading-relaxed max-w-xl">
                {foodStatus.desc}
              </p>
            </div>
          </div>

          {/* Micro Kitchen/Delivery Pulse Indicator */}
          {data.status !== "delivered" && data.status !== "cancelled" && (
            <div className="self-start sm:self-center flex-shrink-0 bg-white/80 border border-[#E4E0F5] px-3.5 py-2 rounded-2xl shadow-2xs">
              <div className="text-[10px] uppercase font-bold text-[#7C6FA0] tracking-wider">
                Kitchen Hygiene
              </div>
              <div className="text-xs font-bold text-emerald-600 flex items-center gap-1 mt-0.5">
                <span>🛡️</span>
                <span>100% Mohalla Verified</span>
              </div>
            </div>
          )}
        </div>

        {/* 4-Step Animated Pipeline Progress Bar */}
        {data.status !== "cancelled" && (
          <div className="mt-5 pt-4 border-t border-[#E4E0F5]/80">
            <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
              {[
                { label: "Order Accepted", icon: "✓" },
                { label: "Kitchen Packing", icon: "🍲" },
                { label: "On The Way", icon: "🛵" },
                { label: "Doorstep Delivery", icon: "🏠" },
              ].map((step, idx) => {
                const isPassed = foodStatus.stepIndex >= idx;
                const isCurrent = foodStatus.stepIndex === idx;
                return (
                  <div key={step.label} className="space-y-1.5">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        isPassed
                          ? "bg-[#5B21F5] shadow-xs"
                          : "bg-[#E4E0F5]"
                      } ${isCurrent ? "animate-pulse" : ""}`}
                    />
                    <div
                      className={`text-[10px] sm:text-xs font-bold truncate ${
                        isPassed ? "text-[#5B21F5]" : "text-[#94A3B8]"
                      }`}
                    >
                      {step.icon} {step.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* DELIVERY OTP SECURITY CARD (Show if OTP is available and order is active) */}
      {data.delivery_otp && data.status !== "delivered" && data.status !== "cancelled" && (
        <div className="bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-indigo-500/10 border-2 border-amber-400/40 rounded-3xl p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-600 flex items-center justify-center text-2xl font-bold flex-shrink-0">
                🔐
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                    Delivery Verification OTP
                  </span>
                  <span className="text-xs text-[#7C6FA0] font-medium">Do not share before arrival</span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-[#1A1A2E] mt-0.5">
                  Share this 4-digit code with your rider
                </h3>
                <p className="text-xs text-[#7C6FA0]">
                  Your delivery partner will ask for this code when handing over your order at your doorstep.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-white px-5 py-3 rounded-2xl border-2 border-[#5B21F5]/30 shadow-sm flex-shrink-0">
              <span className="text-2xl sm:text-3xl font-black tracking-widest text-[#5B21F5] font-mono">
                {data.delivery_otp}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* RIDER INFORMATION CARD (Replacing old 6-step pipeline) */}
      <div className="bg-white rounded-3xl border border-[#E4E0F5] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#F0EEFF] pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">🛵</span>
            <h2 className="font-display font-black text-sm sm:text-base text-[#1A1A2E]">
              Mohalla Delivery Partner
            </h2>
          </div>
          {data.rider && (
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Live GPS Signal Active
            </span>
          )}
        </div>

        {!data.rider ? (
          /* Searching for rider radar card */
          <div className="p-6 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-amber-100 border-2 border-amber-300 text-amber-600 flex items-center justify-center text-2xl mx-auto animate-bounce">
              🔍
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-[#92400E]">
                Assigning Nearby Delivery Partner...
              </h3>
              <p className="text-xs text-amber-700 max-w-sm mx-auto">
                Connecting with top-rated delivery partners within 2 km of the store. Live location
                and contact details will appear here in ~2 minutes.
              </p>
            </div>
          </div>
        ) : (
          /* Rider is assigned: Live location, Name, Vehicle, Call, Chat */
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF9FF] border border-[#EDE9FE]">
              {/* Rider Info Left */}
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#5B21F5] to-[#7C3AED] text-white flex items-center justify-center text-2xl shadow-md flex-shrink-0 font-black">
                  {data.rider.name ? data.rider.name.charAt(0).toUpperCase() : "R"}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-base text-[#1A1A2E] truncate">
                      {data.rider.name}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
                      <span>★</span>
                      <span>4.9</span>
                    </span>
                  </div>
                  <div className="text-xs text-[#7C6FA0] mt-0.5">
                    {data.rider.vehicle || "Motorcycle"}{" "}
                    {data.rider.vehicleNo ? `• ${data.rider.vehicleNo}` : ""}
                  </div>
                  <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 mt-1">
                    <span>📍</span>
                    <span>Live Location: {distanceText} • Approaching your street</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons Right: Call & Chat */}
              <div className="flex items-center gap-2.5 flex-shrink-0 self-end md:self-center">
                {data.rider.phone && (
                  <a
                    href={`tel:${data.rider.phone}`}
                    className="px-4 py-2.5 bg-[#16A34A] hover:bg-[#15803D] active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>📞</span>
                    <span>Call Rider</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setIsRiderChatOpen(true)}
                  className="px-4 py-2.5 bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>💬</span>
                  <span>Chat with Rider</span>
                </button>
              </div>
            </div>

            {/* Quick Delivery Instructions Chip Strip */}
            <div className="p-3 bg-[#F8F7FF] rounded-xl border border-[#EDE9FE] flex items-center justify-between flex-wrap gap-2 text-xs">
              <span className="text-[#7C6FA0] font-medium flex items-center gap-1">
                <span>💡</span>
                <span>Quick Tip: Want rider to leave bag at door?</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsRiderChatOpen(true);
                  handleSendRiderMessage("Please leave order at the door 🚪");
                }}
                className="text-[#5B21F5] font-bold hover:underline cursor-pointer"
              >
                Send &quot;Leave at door&quot; →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* HELP & SUPPORT SECTION (Cancel order, live support chat, helpline) */}
      <div className="bg-white rounded-3xl border border-[#E4E0F5] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-display font-black text-sm sm:text-base text-[#1A1A2E]">
              Order Help & Support
            </h2>
            <p className="text-xs text-[#7C6FA0]">
              Instant assistance, order cancellation and 24x7 customer care
            </p>
          </div>
          <span className="text-xs font-bold text-[#5B21F5] bg-[#EDE9FE] px-2.5 py-1 rounded-full">
            24x7 Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* 1. Cancel Order Card */}
          <button
            type="button"
            onClick={() => setIsCancelConfirmOpen(true)}
            disabled={data.status === "delivered" || data.status === "cancelled"}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              data.status === "delivered" || data.status === "cancelled"
                ? "opacity-50 cursor-not-allowed bg-gray-50 border-gray-200"
                : "bg-red-50/50 hover:bg-red-50 border-red-200 hover:border-red-300"
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center text-lg mb-2">
              🚫
            </div>
            <div className="font-bold text-xs sm:text-sm text-red-700">Cancel Order</div>
            <div className="text-[11px] text-red-600/80 mt-0.5">
              {data.status === "cancelled"
                ? "Order is already cancelled"
                : data.status === "delivered"
                ? "Delivered orders cannot be cancelled"
                : "Cancel active order with instant refund"}
            </div>
          </button>

          {/* 2. Customer Care Chat */}
          <button
            type="button"
            onClick={() => setIsSupportChatOpen(true)}
            className="p-4 rounded-2xl bg-[#FAF9FF] hover:bg-[#F3E8FF] border border-[#DDD6FE] text-left transition-all cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#5B21F5] flex items-center justify-center text-lg mb-2">
              💬
            </div>
            <div className="font-bold text-xs sm:text-sm text-[#1A1A2E]">Live Chat Support</div>
            <div className="text-[11px] text-[#7C6FA0] mt-0.5">
              Chat with customer care about delivery issues & queries
            </div>
          </button>

          {/* 3. Call Helpline */}
          <a
            href="tel:+916263266817"
            className="p-4 rounded-2xl bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-200 text-left transition-all cursor-pointer block"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg mb-2">
              📞
            </div>
            <div className="font-bold text-xs sm:text-sm text-emerald-800">Call Support Helpline</div>
            <div className="text-[11px] text-emerald-700/80 mt-0.5">
              Dial +91 6263266817 for immediate assistance
            </div>
          </a>
        </div>
      </div>

      {/* ─── MODAL 1: CHAT WITH RIDER ────────────────────────────────────────── */}
      {isRiderChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl flex flex-col h-[520px] animate-scale-in">
            {/* Modal Header */}
            <div className="p-4 bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl font-bold">
                  🛵
                </div>
                <div>
                  <div className="font-bold text-sm flex items-center gap-1.5">
                    <span>{data.rider?.name || "Delivery Partner"}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-[11px] text-white/80">
                    Live Chat · {data.rider?.vehicle || "Motorcycle"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRiderChatOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Quick Action Chips */}
            <div className="p-2.5 bg-[#FAF9FF] border-b border-[#E4E0F5] overflow-x-auto flex gap-1.5 flex-shrink-0">
              {[
                "Leave at door 🚪",
                "Don't ring bell 🔕",
                "Call when you reach 📞",
                "I am outside 👍",
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSendRiderMessage(chip)}
                  className="px-2.5 py-1 bg-white hover:bg-[#EDE9FE] border border-[#DDD6FE] text-[#5B21F5] rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors flex-shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F8F7FF]">
              {riderMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${
                    msg.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-xs font-medium ${
                      msg.sender === "user"
                        ? "bg-[#5B21F5] text-white rounded-br-xs"
                        : "bg-white text-[#1A1A2E] border border-[#E4E0F5] rounded-bl-xs shadow-2xs"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-[#7C6FA0] mt-0.5 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Input Footer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendRiderMessage(riderChatInput);
              }}
              className="p-3 bg-white border-t border-[#E4E0F5] flex items-center gap-2 flex-shrink-0"
            >
              <input
                type="text"
                value={riderChatInput}
                onChange={(e) => setRiderChatInput(e.target.value)}
                placeholder="Type a message to rider..."
                className="flex-1 px-3.5 py-2.5 text-xs bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl focus:outline-none focus:border-[#5B21F5]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-colors"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: CANCEL ORDER REASON DIALOG ──────────────────────────────── */}
      {isCancelConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-scale-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-red-600 font-bold text-base">
                <span className="text-2xl">🚫</span>
                <span>Cancel Order #{data.orderNumber}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsCancelConfirmOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#7C6FA0] leading-relaxed">
              Are you sure you want to cancel this order? Once cancelled, the items will not be
              dispatched and online payments will be refunded to your source payment method.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#1A1A2E] block">
                Please select a reason for cancellation:
              </label>
              {[
                "Delivery is taking too long",
                "Placed order by mistake",
                "Want to change items or delivery address",
                "Forgot to apply coupon code",
                "Other reason",
              ].map((r) => (
                <label
                  key={r}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                    cancelReason === r
                      ? "border-[#5B21F5] bg-[#F5F3FF] font-bold text-[#5B21F5]"
                      : "border-[#E4E0F5] hover:bg-gray-50 text-[#1A1A2E]"
                  }`}
                >
                  <input
                    type="radio"
                    name="cancel_reason"
                    checked={cancelReason === r}
                    onChange={() => setCancelReason(r)}
                    className="accent-[#5B21F5]"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsCancelConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#E4E0F5] text-xs font-bold text-[#7C6FA0] hover:bg-gray-50 cursor-pointer"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleCancelOrderSubmit}
                disabled={isCancelling}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer shadow-xs transition-all disabled:opacity-50"
              >
                {isCancelling ? "Cancelling..." : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 3: LIVE SUPPORT CHAT ──────────────────────────────────────── */}
      {isSupportChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl flex flex-col h-[520px] animate-scale-in">
            {/* Modal Header */}
            <div className="p-4 bg-[#1A1A2E] text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#5B21F5] flex items-center justify-center text-xl font-bold">
                  🛡️
                </div>
                <div>
                  <div className="font-bold text-sm flex items-center gap-1.5">
                    <span>MohallaMart Support</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-md font-bold">
                      Online
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-300">
                    Order #{data.orderNumber} Assistance
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSupportChatOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Support Preset Query Chips */}
            <div className="p-2.5 bg-[#FAF9FF] border-b border-[#E4E0F5] overflow-x-auto flex gap-1.5 flex-shrink-0">
              {[
                "Where is my order?",
                "Rider not moving",
                "Change address",
                "Refund question",
              ].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSendSupportMessage(chip)}
                  className="px-2.5 py-1 bg-white hover:bg-[#EDE9FE] border border-[#DDD6FE] text-[#5B21F5] rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors flex-shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Support Messages List */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F8F7FF]">
              {supportMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${
                    msg.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-[#5B21F5] text-white rounded-br-xs font-medium"
                        : "bg-white text-[#1A1A2E] border border-[#E4E0F5] rounded-bl-xs shadow-2xs font-normal"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-[#7C6FA0] mt-0.5 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Support Input Footer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendSupportMessage(supportChatInput);
              }}
              className="p-3 bg-white border-t border-[#E4E0F5] flex items-center gap-2 flex-shrink-0"
            >
              <input
                type="text"
                value={supportChatInput}
                onChange={(e) => setSupportChatInput(e.target.value)}
                placeholder="Ask support anything about your order..."
                className="flex-1 px-3.5 py-2.5 text-xs bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl focus:outline-none focus:border-[#5B21F5]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-colors"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 4: GENERAL HELP SHEET ─────────────────────────────────────── */}
      {isHelpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-[#F0EEFF] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">❓</span>
                <h3 className="font-display font-black text-base text-[#1A1A2E]">
                  How can we help you?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsHelpModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsHelpModalOpen(false);
                  setIsCancelConfirmOpen(true);
                }}
                disabled={data.status === "delivered" || data.status === "cancelled"}
                className="w-full p-3.5 rounded-2xl border border-red-200 bg-red-50/50 hover:bg-red-50 flex items-center justify-between text-left transition-colors cursor-pointer disabled:opacity-50"
              >
                <div>
                  <div className="font-bold text-xs sm:text-sm text-red-600">
                    Cancel this Order
                  </div>
                  <div className="text-[11px] text-red-500/80 mt-0.5">
                    Change mind or want to modify items
                  </div>
                </div>
                <span className="text-red-500 font-bold text-lg">→</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsHelpModalOpen(false);
                  setIsSupportChatOpen(true);
                }}
                className="w-full p-3.5 rounded-2xl border border-[#DDD6FE] bg-[#FAF9FF] hover:bg-[#F3E8FF] flex items-center justify-between text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="font-bold text-xs sm:text-sm text-[#1A1A2E]">
                    Chat with Customer Care
                  </div>
                  <div className="text-[11px] text-[#7C6FA0] mt-0.5">
                    Instant resolution for delivery queries
                  </div>
                </div>
                <span className="text-[#5B21F5] font-bold text-lg">→</span>
              </button>

              <a
                href="tel:+916263266817"
                className="w-full p-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 flex items-center justify-between text-left transition-colors cursor-pointer block"
              >
                <div>
                  <div className="font-bold text-xs sm:text-sm text-emerald-800">
                    Call 24x7 Helpline
                  </div>
                  <div className="text-[11px] text-emerald-700 mt-0.5">
                    Speak directly with a support manager (+91 6263266817)
                  </div>
                </div>
                <span className="text-emerald-600 font-bold text-lg">→</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
