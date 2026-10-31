import { useEffect, useRef, useState, useMemo } from "react";
import L from "leaflet";
import { apiFetchTracking, apiRequestOrderSupport, apiPayOrderOnline } from "@/lib/api";
import { buildUpiUri, MERCHANT_UPI_CONFIG } from "@/lib/upiUtils";
import OrderInvoiceGenerator from "./OrderInvoiceGenerator";

type OrderTrackingPageProps = {
  orderId: number | string;
  onBack: () => void;
  onViewOrderDetails: (orderId: number | string) => void;
  onPayOnline?: (orderInfo: {
    id: number | string;
    orderNumber: string;
    total: number;
    shopName?: string;
  }) => void;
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

function getBlinkitStatusConfig(status: string, riderName?: string) {
  const s = (status || "placed").toLowerCase();
  switch (s) {
    case "delivered":
      return {
        stage: "Order Delivered Fresh & Safe",
        headline: "Delivered at your doorstep 🎉",
        badge: "Delivered",
        riderStatusText: "Order handed over successfully. Enjoy your items!",
        stepIndex: 4,
      };
    case "out_for_delivery":
    case "picked_up":
      return {
        stage: "On the way to your doorstep",
        headline: "Arriving in 10–15 minutes",
        badge: "Out for Delivery",
        riderStatusText: `${riderName || "Your delivery partner"} is navigating to your doorstep with your order.`,
        stepIndex: 3,
      };
    case "ready":
    case "ready_for_pickup":
      return {
        stage: "Order packed & sealed hygienically",
        headline: "Arriving in 15–20 minutes",
        badge: "Packed & Ready",
        riderStatusText: `${riderName || "Delivery partner"} has reached the store and will pick up your order soon.`,
        stepIndex: 2,
      };
    case "preparing":
      return {
        stage: "Packing your order",
        headline: "Arriving in 15–20 minutes",
        badge: "Preparing",
        riderStatusText: "I've reached the store and will pick up your order soon.",
        stepIndex: 1,
      };
    case "seller_accepted":
    case "accepted":
    case "confirmed":
      return {
        stage: "Store confirmed your order",
        headline: "Arriving in 20–25 minutes",
        badge: "Confirmed",
        riderStatusText: "Merchant has accepted your order and preparing fresh items.",
        stepIndex: 1,
      };
    case "cancelled":
      return {
        stage: "Order Cancelled",
        headline: "Cancelled ❌",
        badge: "Cancelled",
        riderStatusText: "This order has been cancelled. Any prepaid amount will be refunded.",
        stepIndex: -1,
      };
    case "pending_seller_confirmation":
    case "placed":
    case "pending":
    default:
      return {
        stage: "Order Placed",
        headline: "Waiting for store confirmation",
        badge: "Order Placed",
        riderStatusText: "Your order has reached the store. Waiting for shopkeeper confirmation...",
        stepIndex: 0,
      };
  }
}

// Helper to read cached active order for instant zero-latency tracking
const getInitialTrackingData = (id: string | number) => {
  try {
    const active = typeof window !== "undefined" ? (window as any).__MOHALLA_ACTIVE_ORDER__ : null;
    let order =
      active && (String(active.id) === String(id) || active.order_number === String(id))
        ? active
        : null;
    if (!order && typeof localStorage !== "undefined") {
      const stored = localStorage.getItem("MohallShop.orders");
      if (stored) {
        const list = JSON.parse(stored);
        order = list.find((o: any) => String(o.id) === String(id) || o.order_number === String(id));
      }
    }
    if (order) {
      return {
        orderId: order.id,
        orderNumber: order.order_number || `MM-2026-${order.id}`,
        status: order.order_status || "placed",
        deliveryStatus: order.delivery_status || "doorstep",
        total: order.total || 0,
        paymentMethod: order.payment_method || "COD",
        paymentStatus: order.payment_status || "pending",
        createdAt: order.created_at || new Date().toISOString(),
        shop: {
          name: order.shop_name || "Mohalla Kirana",
          address: order.shop_address || "Local Partner Store",
          phone: order.shop_phone || "",
          lat: 26.4952,
          lng: 77.9935,
        },
        customer: {
          address: order.deliveryAddress || {},
          lat: 26.4990,
          lng: 77.9985,
        },
        rider: order.rider || {
          name: "Mohalla Partner",
          phone: "9876543210",
          lat: 26.4970,
          lng: 77.9960,
        },
        items: order.items || [],
        trackingTimeline: [],
      };
    }
  } catch {}
  return null;
};

export default function OrderTrackingPage({
  orderId,
  onBack,
  onViewOrderDetails,
  onPayOnline,
}: OrderTrackingPageProps) {
  const initialTrackData = useMemo(() => getInitialTrackingData(orderId), [orderId]);
  const [data, setData] = useState<any>(() => initialTrackData);
  const [loading, setLoading] = useState(() => !initialTrackData);
  const [error, setError] = useState("");
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  // Tipping delight feature
  const [selectedTip, setSelectedTip] = useState<number | null>(null);
  const [tipNotice, setTipNotice] = useState("");

  // Rider Chat States
  const [isRiderChatOpen, setIsRiderChatOpen] = useState(false);
  const [riderMessages, setRiderMessages] = useState<
    Array<{ sender: "rider" | "user"; text: string; time: string }>
  >([
    {
      sender: "rider",
      text: "Namaste! I am your delivery partner. I'm taking care of your order safely.",
      time: "Just now",
    },
  ]);
  const [riderChatInput, setRiderChatInput] = useState("");

  // Need Help & Full Support Chat State
  const [isSupportChatOpen, setIsSupportChatOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubIssue, setSelectedSubIssue] = useState<string | null>(null);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("Delivery is taking too long");
  const [isSubmittingSupport, setIsSubmittingSupport] = useState(false);
  const [isConnectingAgent, setIsConnectingAgent] = useState(false);
  const [supportSuccessData, setSupportSuccessData] = useState<any>(null);
  const [actionNotice, setActionNotice] = useState("");
  const [supportChatMessages, setSupportChatMessages] = useState<
    Array<{
      id: string;
      sender: "user" | "bot" | "agent";
      text: string;
      time: string;
      agentName?: string;
      showCancelActions?: boolean;
      showChatWithAgentButton?: boolean;
      callPhone?: string;
    }>
  >([]);
  const [supportChatInput, setSupportChatInput] = useState("");

  // Online Payment Modal State
  const [isOnlinePaymentModalOpen, setIsOnlinePaymentModalOpen] = useState(false);
  const [paymentTab, setPaymentTab] = useState<"apps" | "qr">("apps");
  const [isPayingOnline, setIsPayingOnline] = useState(false);

  // Leaflet Map Refs
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const shopMarkerRef = useRef<L.Marker | null>(null);
  const custMarkerRef = useRef<L.Marker | null>(null);
  const riderMarkerRef = useRef<L.Marker | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);

  // Fetch Tracking Details
  const fetchTrackingDetails = async () => {
    try {
      const res = await apiFetchTracking(orderId);
      setData(res);
      setError("");
      if (res.support && res.support.ticket) {
        setSupportSuccessData({
          ticket: res.support.ticket,
          agent: res.support.agent,
          message:
            res.support.ticket.resolution ||
            `Support agent ${res.support.agent?.name || "Pooja Sharma"} has been assigned.`,
        });
      }
    } catch (err: any) {
      console.error("Failed to load tracking:", err);
      if (!data) setError(err?.message || "Failed to load live tracking details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrackingDetails();
    const interval = setInterval(fetchTrackingDetails, 6000);
    return () => clearInterval(interval);
  }, [orderId]);

  // Leaflet Map Initialization and Smooth Marker Update
  useEffect(() => {
    if (!data || !mapContainerRef.current) return;

    const shopLat = Number(data.shop?.lat) || 26.4952;
    const shopLng = Number(data.shop?.lng) || 77.9935;
    const custLat = Number(data.customer?.lat) || 26.499;
    const custLng = Number(data.customer?.lng) || 77.9985;
    const riderLat = data.rider?.lat ? Number(data.rider.lat) : undefined;
    const riderLng = data.rider?.lng ? Number(data.rider.lng) : undefined;

    const createStoreIcon = () =>
      L.divIcon({
        className: "custom-store-pin",
        html: `
          <div style="position:relative; width:36px; height:36px; background:#ffffff; border:2.5px solid #5B21F5; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 3px 8px rgba(0,0,0,0.3);">
            <span style="font-size:17px;">🏪</span>
            <div style="position:absolute; bottom:-7px; left:13px; width:0; height:0; border-left:5px solid transparent; border-right:5px solid transparent; border-top:8px solid #5B21F5;"></div>
          </div>
        `,
        iconSize: [36, 44],
        iconAnchor: [18, 44],
      });

    const createHomeIcon = () =>
      L.divIcon({
        className: "custom-home-pin",
        html: `
          <div style="position:relative; width:36px; height:36px; background:#ffffff; border:2.5px solid #2563EB; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 3px 8px rgba(0,0,0,0.3);">
            <span style="font-size:17px;">🏠</span>
            <div style="position:absolute; bottom:-7px; left:13px; width:0; height:0; border-left:5px solid transparent; border-right:5px solid transparent; border-top:8px solid #2563EB;"></div>
          </div>
        `,
        iconSize: [36, 44],
        iconAnchor: [18, 44],
      });

    const createRiderIcon = () =>
      L.divIcon({
        className: "custom-rider-pin",
        html: `
          <div style="width:38px; height:38px; background:#1A1A2E; border:2.5px solid #A855F7; border-radius:50%; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 10px rgba(0,0,0,0.35);">
            <span style="font-size:19px;">🛵</span>
          </div>
        `,
        iconSize: [38, 38],
        iconAnchor: [19, 19],
      });

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false,
      }).setView([shopLat, shopLng], 14);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(map);

      shopMarkerRef.current = L.marker([shopLat, shopLng], {
        icon: createStoreIcon(),
      }).addTo(map);
      shopMarkerRef.current.bindPopup(`<b>${data.shop?.name || "Merchant Store"}</b><br/>Store Dispatch Point`);

      custMarkerRef.current = L.marker([custLat, custLng], {
        icon: createHomeIcon(),
      }).addTo(map);
      custMarkerRef.current.bindPopup("<b>Delivery Destination</b><br/>Your doorstep");

      const points: [number, number][] = [[shopLat, shopLng]];
      const bounds = L.latLngBounds([[shopLat, shopLng], [custLat, custLng]]);

      if (riderLat && riderLng) {
        bounds.extend([riderLat, riderLng]);
        points.push([riderLat, riderLng]);
        riderMarkerRef.current = L.marker([riderLat, riderLng], {
          icon: createRiderIcon(),
        }).addTo(map);
        riderMarkerRef.current.bindPopup(
          `<b>${data.rider?.name || "Delivery Partner"}</b><br/>${data.rider?.vehicle || "Rider"} • Live GPS`
        );
      }

      points.push([custLat, custLng]);

      polylineRef.current = L.polyline(points, {
        color: "#1A1A2E",
        weight: 3.5,
        opacity: 0.85,
        dashArray: "6, 8",
      }).addTo(map);

      map.fitBounds(bounds, { padding: [35, 35] });
      mapInstanceRef.current = map;

      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 150);
    } else {
      if (shopMarkerRef.current && shopLat && shopLng) {
        shopMarkerRef.current.setLatLng([shopLat, shopLng]);
      }
      if (custMarkerRef.current && custLat && custLng) {
        custMarkerRef.current.setLatLng([custLat, custLng]);
      }

      const points: [number, number][] = [[shopLat, shopLng]];
      if (riderLat && riderLng) {
        points.push([riderLat, riderLng]);
        if (riderMarkerRef.current) {
          riderMarkerRef.current.setLatLng([riderLat, riderLng]);
        } else {
          riderMarkerRef.current = L.marker([riderLat, riderLng], {
            icon: createRiderIcon(),
          }).addTo(mapInstanceRef.current);
          riderMarkerRef.current.bindPopup(
            `<b>${data.rider?.name || "Delivery Partner"}</b><br/>${data.rider?.vehicle || "Rider"} • Live GPS`
          );
        }
      }
      points.push([custLat, custLng]);

      if (polylineRef.current) {
        polylineRef.current.setLatLngs(points);
      }
    }
  }, [data]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const handleBack = () => {
    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.remove();
      } catch { }
      mapInstanceRef.current = null;
    }
    onBack();
  };

  const handleSelectTip = (amount: number) => {
    setSelectedTip(amount);
    setTipNotice(`Thank you! ₹${amount} tip added for ${data?.rider?.name || "your delivery partner"}.`);
    setTimeout(() => setTipNotice(""), 4000);
  };

  // Support Chat: Auto-welcome message
  useEffect(() => {
    if (data && supportChatMessages.length === 0) {
      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setSupportChatMessages([
        {
          id: "welcome-1",
          sender: "bot",
          text: `Namaste! Welcome to MohallaShop 24x7 Order Support. 👋\n\nHow can we help you with Order #${data.orderNumber} today? Please select an issue category below or message us directly:`,
          time: now,
        },
      ]);
    }
  }, [data, supportChatMessages.length]);

  const handleConnectWithAgent = () => {
    setIsConnectingAgent(true);
    const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const connId = `conn-${Date.now()}`;

    setSupportChatMessages((prev) => [
      ...prev.map((m) => ({ ...m, showChatWithAgentButton: false })),
      {
        id: `user-req-${Date.now()}`,
        sender: "user",
        text: "Connecting with live support agent...",
        time: timeNow,
      },
      {
        id: connId,
        sender: "bot",
        text: "🔄 Connecting you to an available support specialist... Please wait a moment.",
        time: timeNow,
      },
    ]);

    setTimeout(() => {
      setIsConnectingAgent(false);
      const ticketNum = `MM-SUP-${Math.floor(100000 + Math.random() * 900000)}`;
      const now2 = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setSupportChatMessages((prev) => [
        ...prev.filter((m) => m.id !== connId),
        {
          id: `agent-wait-${Date.now()}`,
          sender: "bot",
          text: `All our support specialists are currently assisting other customers.\n\nYour priority ticket (${ticketNum}) has been logged. An executive will join this chat shortly.\n\nPlease type your message or cancellation reason below so we can assist you right away.`,
          time: now2,
        },
      ]);
    }, 2400);
  };

  const handleSupportChatSelectIssue = async (category: string, subIssue: string) => {
    const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsgId = `user-${Date.now()}`;

    // Add user message to chat stream
    setSupportChatMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: "user",
        text: `${category} → ${subIssue}`,
        time: timeNow,
      },
    ]);

    setSelectedCategory(category);
    setSelectedSubIssue(subIssue);

    if (subIssue === "Cancel Order") {
      const currentStatus = (data?.status || "").toLowerCase();
      if (currentStatus === "out_for_delivery" || currentStatus === "delivered") {
        setTimeout(() => {
          setSupportChatMessages((prev) => [
            ...prev,
            {
              id: `bot-${Date.now()}`,
              sender: "bot",
              text: "⚠️ Order cannot be cancelled as it is already out for delivery or delivered. Our delivery partner will arrive at your address shortly.",
              time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            },
          ]);
        }, 500);
        return;
      }

      setTimeout(() => {
        setSupportChatMessages((prev) => [
          ...prev,
          {
            id: `bot-cancel-${Date.now()}`,
            sender: "bot",
            text: `We have received your cancellation request for Order #${data.orderNumber}. Active orders are already queued with the merchant. Please connect with our support specialist to proceed:`,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            showChatWithAgentButton: true,
          },
        ]);
      }, 500);
      return;
    }

    try {
      setIsSubmittingSupport(true);
      const res = await apiRequestOrderSupport(orderId, {
        category,
        subIssue,
        message: `Customer selected support inquiry: ${category} - ${subIssue}`,
        action: "inquiry",
      });
      setSupportSuccessData(res);

      setTimeout(() => {
        setSupportChatMessages((prev) => [
          ...prev,
          {
            id: `agent-${Date.now()}`,
            sender: "agent",
            agentName: res.agent?.name || "Support Executive",
            text: `Hello! I am ${res.agent?.name || "Pooja Sharma"} from MohallShop Customer Care. I have received your request regarding "${subIssue}" (Ticket #${res.ticket?.ticketNumber || "MM-SUP"}). We are resolving this immediately with the store.`,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            callPhone: res.agent?.phone || "+91 98260 12345",
          },
        ]);
      }, 600);
    } catch (err: any) {
      setTimeout(() => {
        setSupportChatMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: "bot",
            text: "Our customer care executives have been notified. You can also call us directly at +91 98260 12345.",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            callPhone: "+91 98260 12345",
          },
        ]);
      }, 500);
    } finally {
      setIsSubmittingSupport(false);
    }
  };

  const handleConfirmCancelOrder = async () => {
    try {
      setIsSubmittingSupport(true);
      const res = await apiRequestOrderSupport(orderId, {
        category: "Order-related queries",
        subIssue: "Cancel Order",
        message: `Customer cancelled order: ${cancelReason}`,
        action: "cancel_order",
        cancellationReason: cancelReason,
      });

      setIsCancelConfirmOpen(false);
      setSupportSuccessData(res);
      setActionNotice("Order has been cancelled successfully. Refund initiated.");
      setTimeout(() => setActionNotice(""), 6000);
      fetchTrackingDetails();

      const timeNow = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setSupportChatMessages((prev) => [
        ...prev.map((m) => ({ ...m, showCancelActions: false })),
        {
          id: `cancelled-${Date.now()}`,
          sender: "agent",
          agentName: res.agent?.name || "Support Officer",
          text: `✅ Order #${data.orderNumber} has been successfully cancelled.\nReason: "${cancelReason}".\nIf prepaid, refund has been initiated and will reflect in 24–48 hours.`,
          time: timeNow,
        },
      ]);
    } catch (err: any) {
      console.error("Cancellation error:", err);
      alert(err.message || "Unable to cancel order. Please connect with support.");
    } finally {
      setIsSubmittingSupport(false);
    }
  };

  const handleSendCustomSupportMessage = (text: string) => {
    if (!text.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setSupportChatMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        sender: "user",
        text,
        time: now,
      },
    ]);
    setSupportChatInput("");

    setTimeout(() => {
      setSupportChatMessages((prev) => [
        ...prev,
        {
          id: `agent-custom-${Date.now()}`,
          sender: "agent",
          agentName: supportSuccessData?.agent?.name || "Support Executive",
          text: `Thank you! I have noted: "${text}". We are actively coordinating to ensure your order #${data.orderNumber} is handled smoothly.`,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          callPhone: supportSuccessData?.agent?.phone || "+91 98260 12345",
        },
      ]);
    }, 900);
  };

  const handlePayOnlineSubmit = async (app?: "phonepe" | "gpay" | "paytm") => {
    if (app) {
      const uri = buildUpiUri({
        amount: data?.total || 139,
        app,
        note: `Order ${data?.orderNumber || ""}`,
      });
      window.location.href = uri;
    }

    try {
      setIsPayingOnline(true);
      const res = await apiPayOrderOnline(orderId, {
        paymentMethod: app ? `upi_${app}` : "upi",
        amount: data?.total || 139,
      });

      setIsOnlinePaymentModalOpen(false);
      setActionNotice(res.message || `Payment of ₹${data?.total || 139} verified! Order updated to Paid.`);
      setTimeout(() => setActionNotice(""), 5000);
      fetchTrackingDetails();
    } catch (err: any) {
      console.error("Pay online error:", err);
      alert(err.message || "Could not process online payment at this moment.");
    } finally {
      setIsPayingOnline(false);
    }
  };

  const handleSendRiderMessage = (text: string) => {
    if (!text.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setRiderMessages((prev) => [...prev, { sender: "user", text, time: now }]);
    setRiderChatInput("");

    setTimeout(() => {
      const replies = [
        "Ji sir, sure! I have noted your instructions.",
        "Got it! Reaching your gate soon. 👍",
        "Sure, I will call you upon doorstep arrival.",
        "Understood, thank you! Riding safely towards your location.",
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
    }, 1100);
  };

  const statusConfig = useMemo(
    () => getBlinkitStatusConfig(data?.status, data?.rider?.name),
    [data?.status, data?.rider?.name]
  );

  const distanceText = useMemo(
    () =>
      getDistanceStr(
        data?.rider?.lat,
        data?.rider?.lng,
        data?.customer?.lat,
        data?.customer?.lng
      ),
    [data?.rider?.lat, data?.rider?.lng, data?.customer?.lat, data?.customer?.lng]
  );

  if (loading) {
    return (
      <div className="w-full max-w-lg mx-auto px-4 py-24 text-center animate-fade-in bg-[#F4F5F8] min-h-screen">
        <div className="w-12 h-12 border-4 border-[#5B21F5] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h2 className="text-sm sm:text-base font-bold text-[#1A1A2E]">
          Connecting to satellite GPS order tracking...
        </h2>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-16 text-center animate-fade-in bg-[#F4F5F8] min-h-screen">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-lg font-bold text-[#1A1A2E] mb-2">Tracking Unavailable</h2>
        <p className="text-xs text-[#7C6FA0] mb-6">
          {error || "Could not retrieve live tracking details."}
        </p>
        <button
          onClick={onBack}
          className="px-6 py-2.5 bg-[#5B21F5] text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs"
        >
          ← Go Back
        </button>
      </div>
    );
  }

  // ACCURATE COD VS ONLINE PAYMENT DETECTION
  const methodLower = (data.paymentMethod || "").toLowerCase();
  const statusLower = (data.paymentStatus || "").toLowerCase();
  const isCod =
    methodLower.includes("cod") ||
    methodLower.includes("cash") ||
    methodLower.includes("delivery") ||
    statusLower === "pending" ||
    statusLower === "unpaid";
  const isOrderPaid = statusLower === "paid" && !isCod;
  const orderTotal = data.total || 139;

  // ACCURATE SHOP CONFIRMATION & RIDER ASSIGNMENT STATE
  const orderStatus = (data.status || "placed").toLowerCase();
  const isShopConfirmed =
    orderStatus === "confirmed" ||
    orderStatus === "accepted" ||
    orderStatus === "seller_accepted" ||
    orderStatus === "preparing" ||
    orderStatus === "ready" ||
    orderStatus === "ready_for_pickup" ||
    orderStatus === "out_for_delivery" ||
    orderStatus === "picked_up" ||
    orderStatus === "delivered";

  const isRiderAssigned =
    Boolean(
      data.rider &&
      data.rider.name &&
      data.rider.name.trim() !== "" &&
      data.rider.name.toLowerCase() !== "unassigned"
    ) && isShopConfirmed;

  return (
    <div className="w-full min-h-screen bg-[#F4F5F8] pt-[48px] sm:pt-[72px] lg:pt-[88px] pb-24 shadow-sm relative text-[#1A1A2E] animate-fade-in">
      {/* ─── TOAST NOTIFICATIONS ─────────────────────────────────────────── */}
      {actionNotice && (
        <div className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-50 p-2.5 sm:p-3 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-xl animate-fade-in max-w-[90vw]">
          <span>✓</span>
          <span>{actionNotice}</span>
        </div>
      )}
      {tipNotice && (
        <div className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-50 p-2.5 sm:p-3 rounded-2xl bg-[#5B21F5] text-white text-xs font-bold flex items-center gap-2 shadow-xl animate-fade-in max-w-[90vw]">
          <span>❤️</span>
          <span>{tipNotice}</span>
        </div>
      )}

      {/* =================================================================== */}
      {/* 1. TOP ORDER STATUS & ETA: FULL-WIDTH TOP NAVBAR (DESKTOP & TABLET) */}
      {/* =================================================================== */}
      <header className="fixed top-0 left-0 right-0 w-full z-40 bg-[#180E38] sm:bg-gradient-to-r sm:from-[#180E38] sm:via-[#22124D] sm:to-[#180E38] text-white px-3 sm:px-8 py-1.5 sm:py-3.5 shadow-md select-none rounded-none border-b border-[#2A1B54]">
        <div className="w-full max-w-[1560px] mx-auto flex items-center justify-between gap-2">
          {/* Back Button */}
          <button
            type="button"
            onClick={handleBack}
            className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all cursor-pointer flex items-center justify-center shrink-0"
            title="Go back"
            aria-label="Back"
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Centered Compact Status & ETA */}
          <div className="flex-1 text-center min-w-0 pr-4 sm:pr-0">
            <div className="text-[10px] sm:text-xs font-bold text-purple-300 uppercase tracking-wider truncate leading-tight">
              {statusConfig.stage}
            </div>
            <h1 className="text-xs min-[360px]:text-sm sm:text-2xl font-black text-white tracking-tight leading-tight truncate pt-0.5">
              {data.status === "out_for_delivery"
                ? `Arriving in ${data.estimatedDelivery || "5–10 minutes"}`
                : statusConfig.headline}
            </h1>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* RESPONSIVE DESKTOP TWO-COLUMN / MOBILE SINGLE-COLUMN GRID          */}
      {/* =================================================================== */}
      <main className="w-full max-w-[1560px] mx-auto px-0 sm:px-6 lg:px-8 py-3 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 sm:gap-6 items-start">
          {/* ─── LEFT COLUMN: Map & Live Tracking Status (lg:col-span-7 xl:col-span-8) ─── */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-0 sm:space-y-4">
          {/* 2. FULL-SIZE OPENSTREETMAP (Square on mobile, reduced height) */}
          <div className="w-full h-[210px] sm:h-[340px] lg:h-[420px] relative bg-[#E5E7EB] z-0 overflow-hidden rounded-none sm:rounded-2xl border-y sm:border border-slate-200/90 shadow-xs">
            <div ref={mapContainerRef} className="w-full h-full z-0" />

            {/* Subtle Live GPS Overlay Badge */}
            <div className="absolute top-3 right-3 z-[400] bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-[10px] font-black text-[#1A1A2E] shadow-sm border border-slate-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Live GPS</span>
            </div>
          </div>

          {/* 3. PAYMENT STATUS PANEL (Square, flush against map bottom, full-width closed edges) */}
          <div className="w-full bg-white p-4 rounded-none sm:rounded-2xl border-b border-x-0 sm:border border-slate-200/90 shadow-2xs mt-0">
            <div className="flex items-start gap-3.5 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl ${isOrderPaid
                    ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                    : "bg-purple-50 text-[#5B21F5] border border-purple-100"
                  } flex items-center justify-center text-lg shrink-0`}
              >
                {isOrderPaid ? "✓" : "💳"}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-extrabold text-xs sm:text-sm text-[#1A1A2E] leading-snug">
                  {isOrderPaid
                    ? `Paid ₹${orderTotal} online via ${data.paymentMethod || "UPI"}`
                    : `Pay ₹${orderTotal} before or on delivery`}
                </h2>
                <p className="text-[11px] sm:text-xs text-[#7C6FA0] mt-0.5 leading-relaxed">
                  {isOrderPaid
                    ? "Payment verified. No cash needed upon delivery."
                    : `Please keep a change of ₹${orderTotal} handy or avoid the hassle by paying online.`}
                </p>
              </div>
            </div>

            {/* Centered Pay Online Full Button for COD orders - Navigates directly to Payment Page */}
            {!isOrderPaid && (
              <div className="mt-3.5 pt-3 border-t border-slate-100 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    if (onPayOnline) {
                      onPayOnline({
                        id: orderId,
                        orderNumber: data.orderNumber || String(orderId),
                        total: orderTotal,
                        shopName: data.shop?.name || "Merchant Store",
                      });
                    } else {
                      setIsOnlinePaymentModalOpen(true);
                    }
                  }}
                  className="w-full sm:w-auto sm:min-w-[280px] py-2.5 px-6 rounded-xl bg-gradient-to-r from-[#5B21F5] to-[#7938FF] hover:from-[#4E1AD8] hover:to-[#6C2DE8] active:scale-[0.98] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer"
                >
                  <span>💳</span>
                  <span>Pay Online</span>
                  <span className="opacity-75">·</span>
                  <span>₹{orderTotal}</span>
                </button>
              </div>
            )}
          </div>

          {/* =================================================================== */}
          {/* 4. DELIVERY / PARTNER STATUS PANEL (Square, Screen-Flush Like #3)   */}
          {/*    - Before shop confirms: Shows waiting for confirmation           */}
          {/*    - After confirmed without rider: Shows finding rider             */}
          {/*    - When rider assigned: Shows rider name & call/chat              */}
          {/* =================================================================== */}
          {!isShopConfirmed ? (
            // STATE 1: SHOP CONFIRMATION PENDING (Square, Screen-Flush)
            <div className="w-full bg-white px-4 py-4 border-b border-slate-200/90 shadow-2xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-amber-50 border border-amber-200/60 flex items-center justify-center text-xl shrink-0">
                  ⏳
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-black text-xs sm:text-sm text-[#1A1A2E] truncate">
                    Order received by {data.shop?.name || "Merchant Store"}
                  </h3>
                  <p className="text-[11px] text-[#7C6FA0] mt-0.5">
                    Waiting for shopkeeper confirmation (~1–2 mins)
                  </p>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/50 text-xs font-semibold text-amber-900 flex items-center gap-2">
                <span className="text-sm shrink-0">💬</span>
                <span className="leading-relaxed">
                  &quot;Your order has reached the store. Shopkeeper will confirm and start packing soon.&quot;
                </span>
              </div>
            </div>
          ) : !isRiderAssigned ? (
            // STATE 2: SHOP CONFIRMED, SEARCHING FOR DELIVERY PARTNER (Square, Screen-Flush)
            <div className="w-full bg-white px-4 py-4 border-b border-slate-200/90 shadow-2xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-purple-50 border border-purple-200/60 flex items-center justify-center text-xl shrink-0">
                  <span className="inline-block animate-bounce">🛵</span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-black text-xs sm:text-sm text-[#1A1A2E] truncate">
                    Finding your delivery partner
                  </h3>
                  <p className="text-[11px] text-[#7C6FA0] mt-0.5">
                    Assigning the fastest delivery partner near store...
                  </p>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-200/50 text-xs font-semibold text-[#5B21F5] flex items-center gap-2">
                <span className="text-sm shrink-0">💬</span>
                <span className="leading-relaxed">
                  &quot;Store confirmed your order! Searching nearby delivery partner fleet for pickup...&quot;
                </span>
              </div>
            </div>
          ) : (
            // STATE 3: RIDER ASSIGNED WITH CALL & CHAT ACTIONS (Square, Screen-Flush)
            <div className="w-full bg-white px-4 py-4 border-b border-slate-200/90 shadow-2xs space-y-3.5 transition-all">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-purple-100 to-indigo-50 border border-purple-300/40 flex items-center justify-center text-2xl shrink-0">
                    🛵
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-black text-xs sm:text-sm text-[#1A1A2E] truncate">
                      I&apos;m {data.rider.name.toUpperCase()}, your delivery partner
                    </h3>
                    <div className="text-[10px] sm:text-[11px] text-[#7C6FA0] mt-0.5">
                      {distanceText} · {data.rider.vehicle || "Motorcycle"}
                    </div>
                  </div>
                </div>

                {/* Direct Calling & Chat Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`tel:${data.rider.phone || "+916263266817"}`}
                    className="w-9 h-9 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center text-sm font-bold shadow-2xs transition-all cursor-pointer"
                    title="Call delivery partner"
                    aria-label="Call delivery partner"
                  >
                    📞
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsRiderChatOpen(true)}
                    className="w-9 h-9 rounded-full bg-purple-50 hover:bg-purple-100 text-[#5B21F5] border border-purple-200 flex items-center justify-center text-sm font-bold shadow-2xs transition-all cursor-pointer"
                    title="Chat with delivery partner"
                    aria-label="Chat with delivery partner"
                  >
                    💬
                  </button>
                </div>
              </div>

              {/* Rider Speech Status Bubble */}
              <div className="p-2.5 rounded-xl bg-[#F0FDF4] border border-[#DCFCE7] text-xs font-semibold text-[#166534] flex items-center gap-2">
                <span className="text-base shrink-0">💬</span>
                <span className="leading-relaxed">
                  &quot;{statusConfig.riderStatusText}&quot;
                </span>
              </div>

              {/* Tipping Delight Section (Matching Reference Image) */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-extrabold text-[#1A1A2E] block">
                      Delivering happiness at your doorstep!
                    </span>
                    <span className="text-[11px] text-[#7C6FA0] block">
                      Thank them by leaving a tip
                    </span>
                  </div>
                  <span className="text-2xl">🛵</span>
                </div>

                {/* Tip Selectable Chips */}
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {[
                    { label: "₹20", emoji: "😊", amount: 20 },
                    { label: "₹30", emoji: "😃", amount: 30 },
                    { label: "₹50", emoji: "🤩", amount: 50 },
                    { label: "Other", emoji: "🎁", amount: 100 },
                  ].map((chip) => {
                    const isSelected = selectedTip === chip.amount;
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => handleSelectTip(chip.amount)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${isSelected
                            ? "bg-[#5B21F5] text-white border-[#5B21F5] scale-105"
                            : "bg-[#FAF9FF] text-[#1A1A2E] border-slate-200 hover:border-purple-300"
                          }`}
                      >
                        <span>{chip.emoji}</span>
                        <span>{chip.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* =================================================================== */}
          {/* 5. DOORSTEP VERIFICATION OTP CARD                                   */}
          {/* =================================================================== */}
          {data.delivery_otp && data.status !== "delivered" && data.status !== "cancelled" && (
            <div className="mx-3 mt-2.5 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/60 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-lg shrink-0">
                  🔐
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-amber-900">
                    Doorstep Verification OTP
                  </div>
                  <p className="text-[11px] text-amber-700/90 mt-0.5">
                    Share this code with your delivery partner upon arrival.
                  </p>
                </div>
              </div>
              <div className="px-3.5 py-1.5 bg-white rounded-xl border border-amber-300 shadow-2xs font-mono font-black text-lg text-[#5B21F5] tracking-widest shrink-0">
                {data.delivery_otp}
              </div>
            </div>
          )}

        </div>

        {/* ─── RIGHT COLUMN: Download Invoice, Need Help, Order Items & Bill (lg:col-span-5 xl:col-span-4) ─── */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-3 sm:space-y-4 px-3 sm:px-0 pt-3 sm:pt-0">
          {/* 6a. DOWNLOAD TAX INVOICE (Unified 1-Line Row matching Need Help) */}
          <div className="rounded-2xl bg-white shadow-2xs border border-slate-200/90 overflow-hidden">
            <div
              onClick={() => setShowInvoiceModal(true)}
              className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAF9FF] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#5B21F5] flex items-center justify-center text-lg font-bold shrink-0 border border-purple-100">
                  🧾
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-extrabold text-xs sm:text-sm text-[#1A1A2E] truncate">
                    Download Tax Invoice
                  </h3>
                  <p className="text-[11px] text-[#7C6FA0] truncate mt-0.5">
                    Official store receipt with GST &amp; bill breakdown
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#5B21F5] bg-purple-50 border border-purple-100 px-2.5 py-1 rounded-lg shrink-0">
                Download →
              </span>
            </div>
          </div>

          {/* 6b. NEED HELP? SECTION (Clicking Opens Full Chatting Page) */}
          <div className="rounded-2xl bg-white shadow-2xs border border-slate-200/90 overflow-hidden">
            <div
              onClick={() => setIsSupportChatOpen(true)}
              className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAF9FF] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-[#5B21F5] flex items-center justify-center text-lg font-bold shrink-0">
                  🎧
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-extrabold text-xs sm:text-sm text-[#1A1A2E] truncate">
                    Need help with this order?
                  </h3>
                  <p className="text-[11px] text-[#7C6FA0] truncate">
                    Connect with customer care, report issues or call support
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#5B21F5] bg-purple-50 border border-purple-100 px-2.5 py-1 rounded-lg shrink-0">
                Get Help →
              </span>
            </div>
          </div>

          {/* 7. ORDER DETAILS & INVOICE BREAKDOWN (Always Visible) */}
          <div className="rounded-2xl bg-white shadow-2xs border border-slate-200/90 overflow-hidden">
            <div className="p-4 flex items-center gap-3 border-b border-[#F0EEFF]">
              <span className="text-base shrink-0">📦</span>
              <div className="min-w-0 flex-1">
                <h3 className="font-extrabold text-xs sm:text-sm text-[#1A1A2E] truncate">
                  Order Items &amp; Details
                </h3>
                <p className="text-[11px] text-[#7C6FA0] truncate">
                  Order #{data.orderNumber} · {data.items?.length || 1} item(s) · ₹{orderTotal}
                </p>
              </div>
            </div>

            <div className="p-4 bg-[#FAF9FF] space-y-3 text-xs">
              {/* Items breakdown */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {data.items && data.items.length > 0 ? (
                  data.items.map((it: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between py-1 border-b border-gray-100 last:border-none"
                    >
                      <span className="text-[#1A1A2E] font-medium truncate max-w-[220px]">
                        {it.quantity}x {it.product_name}
                      </span>
                      <span className="font-bold text-[#0F172A] shrink-0">
                        ₹{Number(it.price) * Number(it.quantity)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-[#7C6FA0]">
                    Daily grocery essentials packed fresh.
                  </div>
                )}

                {/* Total Amount directly under last order item */}
                <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-slate-200/90 font-bold text-xs sm:text-sm text-[#1A1A2E]">
                  <span className="font-extrabold">Total Amount</span>
                  <span className="font-black text-[#5B21F5] text-sm sm:text-base">₹{orderTotal}</span>
                </div>
              </div>

              {/* Store and Destination Info (Clean Address WITHOUT map location link) */}
              <div className="pt-2 border-t border-[#F0EEFF] space-y-2.5 text-xs">
                <div className="flex items-start gap-2">
                  <span className="text-sm shrink-0">🏪</span>
                  <div className="min-w-0">
                    <span className="font-bold text-[#1A1A2E] block truncate">
                      {data.shop?.name || "Merchant Store"}
                    </span>
                    <span className="text-[11px] text-[#7C6FA0] block truncate">
                      {data.shop?.address || "Store dispatch point"}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <span className="text-sm shrink-0 mt-0.5">🏠</span>
                  <div className="min-w-0">
                    <span className="font-bold text-[#1A1A2E] block">
                      Your Delivery Address
                    </span>
                    <span className="text-[11px] text-[#7C6FA0] block leading-relaxed mt-0.5">
                      {(() => {
                        const raw = data.deliveryAddress || data.customer?.address || data.order?.deliveryAddress;
                        let addrStr = "395, Singhal Basti, Nai Aabadi, Morena (M.P.) – 476001";
                        if (typeof raw === "string") {
                          try {
                            const parsed = JSON.parse(raw);
                            if (typeof parsed === "object" && parsed !== null) {
                              const cleanLandmark = (parsed.landmark || "").replace(/\[Map:[^\]]*\]/gi, "").replace(/https?:\/\/[^\s]+/gi, "").trim();
                              const parts = [parsed.house, parsed.street, parsed.area, cleanLandmark ? `Near ${cleanLandmark}` : "", parsed.city, parsed.pincode].filter(Boolean);
                              if (parts.length > 0) addrStr = parts.join(", ");
                            }
                          } catch {
                            addrStr = raw === "Doorstep Delivery" ? "395, Singhal Basti, Nai Aabadi, Morena (M.P.) – 476001" : raw;
                          }
                        } else if (typeof raw === "object" && raw !== null) {
                          const cleanLandmark = (raw.landmark || "").replace(/\[Map:[^\]]*\]/gi, "").replace(/https?:\/\/[^\s]+/gi, "").trim();
                          const parts = [raw.house, raw.street, raw.area, cleanLandmark ? `Near ${cleanLandmark}` : "", raw.city, raw.pincode].filter(Boolean);
                          if (parts.length > 0) addrStr = parts.join(", ");
                          else if (raw.address) addrStr = raw.address;
                        }
                        // Strip any remaining map links/labels from display
                        return addrStr.replace(/\[Map:[^\]]*\]/gi, "").replace(/https?:\/\/[^\s]+/gi, "").trim();
                      })()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </main>

      {/* ─── CONFIRM CANCEL ORDER DIALOG MODAL ───────────────────────────── */}
      {isCancelConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-red-200 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <span className="text-xl">⚠️</span>
                <h3 className="font-black text-sm text-red-600">Cancel this Order?</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCancelConfirmOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#7C6FA0] leading-relaxed">
              Order #{data.orderNumber} will be cancelled immediately and your refund will be
              credited back to your original payment method.
            </p>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#7C6FA0] uppercase tracking-wider block">
                Select reason for cancellation:
              </label>
              {[
                "Delivery is taking too long",
                "Placed order by mistake",
                "Want to change items or address",
                "Change of mind",
              ].map((r) => (
                <label
                  key={r}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-colors ${cancelReason === r
                      ? "border-[#5B21F5] bg-purple-50 text-[#5B21F5] font-bold"
                      : "border-gray-200 bg-white text-[#1A1A2E]"
                    }`}
                >
                  <input
                    type="radio"
                    name="order_cancel_reason"
                    checked={cancelReason === r}
                    onChange={() => setCancelReason(r)}
                    className="accent-[#5B21F5]"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCancelConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#7C6FA0] hover:bg-gray-50 cursor-pointer"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirmCancelOrder}
                disabled={isSubmittingSupport}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 transition-colors"
              >
                {isSubmittingSupport ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── RIDER CHAT MODAL ────────────────────────────────────────────── */}
      {isRiderChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl flex flex-col h-[500px] animate-scale-in">
            <div className="p-4 bg-gradient-to-r from-[#170E38] via-[#24124F] to-[#170E38] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl font-bold">
                  🛵
                </div>
                <div>
                  <div className="font-bold text-sm flex items-center gap-1.5">
                    <span>{data.rider?.name || "Delivery Partner"}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  </div>
                  <div className="text-[11px] text-purple-200">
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
            <div className="p-2.5 bg-[#FAF9FF] border-b border-[#E4E0F5] overflow-x-auto flex gap-1.5 shrink-0">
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
                  className="px-2.5 py-1 bg-white hover:bg-[#EDE9FE] border border-[#DDD6FE] text-[#5B21F5] rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors shrink-0"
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
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"
                    }`}
                >
                  <div
                    className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-xs font-medium ${msg.sender === "user"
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
              className="p-3 bg-white border-t border-[#E4E0F5] flex items-center gap-2 shrink-0"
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

      {/* ─── FULL CUSTOMER CARE SUPPORT CHAT PAGE ───────────────────────── */}
      {isSupportChatOpen && (
        <div className="fixed inset-0 z-50 bg-[#F4F5F8] flex flex-col max-w-lg mx-auto w-full h-full shadow-2xl animate-fade-in text-[#1A1A2E]">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#170E38] via-[#24124F] to-[#170E38] text-white p-3.5 flex items-center justify-between shrink-0 shadow-md">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setIsSupportChatOpen(false)}
                className="p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all cursor-pointer flex items-center justify-center shrink-0"
                title="Back to tracking"
                aria-label="Back"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="min-w-0">
                <div className="font-extrabold text-sm flex items-center gap-1.5 truncate">
                  <span>MohallaShop 24x7 Support</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                </div>
                <div className="text-[11px] text-purple-200 truncate">
                  Order #{data.orderNumber} · ₹{orderTotal}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsSupportChatOpen(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-xs font-bold cursor-pointer"
                title="Close Support"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Chat Stream */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-[#F4F5F8]">
            <div className="text-center my-1">
              <span className="text-[10px] font-bold text-[#7C6FA0] bg-white/80 px-2.5 py-0.5 rounded-full border border-slate-200">
                Order Support Session #{data.orderNumber}
              </span>
            </div>

            {supportChatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"
                  }`}
              >
                {msg.sender === "agent" && msg.agentName && (
                  <span className="text-[10px] font-bold text-[#5B21F5] mb-0.5 px-1 flex items-center gap-1">
                    <span>👤</span>
                    <span>{msg.agentName} (Support Care)</span>
                  </span>
                )}
                {msg.sender === "bot" && (
                  <span className="text-[10px] font-bold text-slate-500 mb-0.5 px-1 flex items-center gap-1">
                    <span>🤖</span>
                    <span>MohallaShop Assistant</span>
                  </span>
                )}

                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${msg.sender === "user"
                      ? "bg-[#5B21F5] text-white rounded-br-xs shadow-xs"
                      : "bg-white text-[#1A1A2E] border border-slate-200 rounded-bl-xs shadow-2xs"
                    }`}
                >
                  {msg.text}

                  {/* Inline Chat with Agent Action Button */}
                  {msg.showChatWithAgentButton && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={handleConnectWithAgent}
                        disabled={isConnectingAgent}
                        className="w-full py-2.5 px-3 bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] hover:from-[#4E1AD8] hover:to-[#6C2DE8] text-white rounded-xl text-xs font-bold shadow-md shadow-[#5B21F5]/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-60"
                      >
                        <span>💬</span>
                        <span>{isConnectingAgent ? "Connecting to Support Agent..." : "Chat with Agent"}</span>
                      </button>
                    </div>
                  )}

                  {/* Inline Cancel Actions if requested */}
                  {msg.showCancelActions && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200 space-y-2">
                      <label className="text-[11px] font-bold text-slate-600 block">
                        Select reason for cancellation:
                      </label>
                      {[
                        "Delivery is taking too long",
                        "Placed order by mistake",
                        "Want to change items or address",
                        "Change of mind",
                      ].map((r) => (
                        <label
                          key={r}
                          className={`flex items-center gap-2 p-1.5 rounded-lg border text-[11px] cursor-pointer transition-colors ${cancelReason === r
                              ? "border-[#5B21F5] bg-purple-50 text-[#5B21F5] font-bold"
                              : "border-gray-200 bg-white text-[#1A1A2E]"
                            }`}
                        >
                          <input
                            type="radio"
                            name="chat_order_cancel_reason"
                            checked={cancelReason === r}
                            onChange={() => setCancelReason(r)}
                            className="accent-[#5B21F5]"
                          />
                          <span>{r}</span>
                        </label>
                      ))}

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleConfirmCancelOrder}
                          disabled={isSubmittingSupport}
                          className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 transition-colors"
                        >
                          {isSubmittingSupport ? "Cancelling Order..." : "Confirm & Cancel Order"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <span className="text-[9px] text-[#7C6FA0] mt-0.5 px-1">{msg.time}</span>
              </div>
            ))}

            {/* Interactive Issue Categories Selector in Chat */}
            <div className="pt-2 space-y-2">
              <span className="text-[11px] font-bold text-slate-600 block px-1">
                Select your issue to proceed:
              </span>

              {[
                {
                  category: "Order-related queries",
                  icon: "📦",
                  subIssues: [
                    "Cancel Order",
                    "Delay in preparation",
                    "Wrong items in order",
                    "Change instructions",
                  ],
                },
                {
                  category: "Payment and refund issues",
                  icon: "💳",
                  subIssues: [
                    "Double deduction during payment",
                    "Check refund status",
                    "Request tax invoice",
                  ],
                },
                {
                  category: "Delivery delay",
                  icon: "⏱️",
                  subIssues: [
                    "Rider is stuck or delayed",
                    "Rider location not updating",
                  ],
                },
                {
                  category: "Missing or incorrect items",
                  icon: "🛍️",
                  subIssues: [
                    "Missing item from parcel",
                    "Damaged packaging / seal broken",
                  ],
                },
                {
                  category: "Other issues",
                  icon: "❓",
                  subIssues: [
                    "Update delivery address / landmark",
                    "Speak to customer care manager",
                  ],
                },
              ].map((cat) => {
                const isCatSelected = selectedCategory === cat.category;
                return (
                  <div
                    key={cat.category}
                    className="rounded-xl border border-purple-200/60 bg-white overflow-hidden shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCategory(isCatSelected ? null : cat.category)
                      }
                      className="w-full p-2.5 flex items-center justify-between text-left hover:bg-purple-50/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">{cat.icon}</span>
                        <span className="text-xs font-bold text-[#1A1A2E]">
                          {cat.category}
                        </span>
                      </div>
                      <span className="text-xs text-[#7C6FA0]">
                        {isCatSelected ? "▲" : "▼"}
                      </span>
                    </button>

                    {isCatSelected && (
                      <div className="p-2.5 bg-slate-50/80 border-t border-slate-100 space-y-1.5 animate-fade-in">
                        {cat.subIssues.map((sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => handleSupportChatSelectIssue(cat.category, sub)}
                            disabled={isSubmittingSupport}
                            className={`w-full p-2 rounded-lg text-left text-xs font-medium flex items-center justify-between transition-all cursor-pointer ${sub === "Cancel Order"
                                ? "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 font-bold"
                                : "bg-white text-[#1A1A2E] border border-slate-200 hover:border-purple-300"
                              }`}
                          >
                            <span>{sub}</span>
                            <span className="text-[10px] text-slate-400">Select →</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Chat Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendCustomSupportMessage(supportChatInput);
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0 shadow-lg"
          >
            <input
              type="text"
              value={supportChatInput}
              onChange={(e) => setSupportChatInput(e.target.value)}
              placeholder="Type your message to customer care..."
              className="flex-1 px-3.5 py-2.5 text-xs bg-[#FAF9FF] border border-slate-200 rounded-xl focus:outline-none focus:border-[#5B21F5]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-colors shrink-0"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* ─── ONLINE PAYMENT MODAL (Pay COD Order via UPI) ────────────────── */}
      {isOnlinePaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-purple-200 space-y-4 animate-scale-in text-[#1A1A2E]">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">💳</span>
                <div>
                  <h3 className="font-extrabold text-sm text-[#1A1A2E]">
                    Pay ₹{orderTotal} Online
                  </h3>
                  <p className="text-[10px] text-[#7C6FA0]">
                    Order #{data.orderNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOnlinePaymentModalOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Payment Tabs: UPI Apps or QR */}
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setPaymentTab("apps")}
                className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${paymentTab === "apps"
                    ? "bg-[#5B21F5] text-white shadow-2xs"
                    : "text-slate-600 hover:text-black"
                  }`}
              >
                ⚡ UPI Apps
              </button>
              <button
                type="button"
                onClick={() => setPaymentTab("qr")}
                className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${paymentTab === "qr"
                    ? "bg-[#5B21F5] text-white shadow-2xs"
                    : "text-slate-600 hover:text-black"
                  }`}
              >
                📱 Scan QR
              </button>
            </div>

            {paymentTab === "apps" ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handlePayOnlineSubmit("phonepe")}
                  disabled={isPayingOnline}
                  className="w-full p-2.5 rounded-xl border border-purple-200 hover:border-[#5B21F5] bg-purple-50/50 hover:bg-purple-50 flex items-center justify-between cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">🟣</span>
                    <span className="text-xs font-bold text-[#1A1A2E]">PhonePe</span>
                  </div>
                  <span className="text-xs font-bold text-[#5B21F5]">Pay ₹{orderTotal} →</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePayOnlineSubmit("gpay")}
                  disabled={isPayingOnline}
                  className="w-full p-2.5 rounded-xl border border-blue-200 hover:border-blue-500 bg-blue-50/50 hover:bg-blue-50 flex items-center justify-between cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">🔵</span>
                    <span className="text-xs font-bold text-[#1A1A2E]">Google Pay</span>
                  </div>
                  <span className="text-xs font-bold text-blue-600">Pay ₹{orderTotal} →</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePayOnlineSubmit("paytm")}
                  disabled={isPayingOnline}
                  className="w-full p-2.5 rounded-xl border border-cyan-200 hover:border-cyan-500 bg-cyan-50/50 hover:bg-cyan-50 flex items-center justify-between cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">🔷</span>
                    <span className="text-xs font-bold text-[#1A1A2E]">Paytm</span>
                  </div>
                  <span className="text-xs font-bold text-cyan-700">Pay ₹{orderTotal} →</span>
                </button>
              </div>
            ) : (
              <div className="text-center py-2 space-y-2">
                <div className="inline-block p-2 bg-white rounded-2xl border-2 border-[#5B21F5]/30 shadow-md">
                  <img
                    src={MERCHANT_UPI_CONFIG.qrImage}
                    alt="PhonePe QR Code"
                    className="w-44 h-44 object-contain mx-auto rounded-lg"
                  />
                </div>
                <p className="text-[11px] text-[#7C6FA0]">
                  Scan with PhonePe, GPay, Paytm or any UPI App to pay ₹{orderTotal}
                </p>
              </div>
            )}

            {/* Instant Verification & Confirm Button */}
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handlePayOnlineSubmit()}
                disabled={isPayingOnline}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-600/25 cursor-pointer disabled:opacity-50 transition-all"
              >
                {isPayingOnline ? (
                  <span>Verifying Payment...</span>
                ) : (
                  <>
                    <span>✓</span>
                    <span>I Have Paid · Confirm Payment</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── DOWNLOAD / PRINT TAX INVOICE MODAL ─── */}
      {showInvoiceModal && data && (
        <OrderInvoiceGenerator
          order={{
            id: Number(orderId) || 1,
            order_number: data.orderNumber || String(orderId),
            created_at: data.createdAt || new Date().toISOString(),
            shop_name: data.shop?.name || "Merchant Store",
            shop_address: data.shop?.address || "Civil Lines, Morena",
            shop_phone: data.shop?.phone || "+91 98260 12345",
            items: data.items || [],
            items_total: data.itemsTotal || data.total || 0,
            delivery_fee: data.deliveryFee || 0,
            packaging_fee: 0,
            platform_fee: data.platformFee || 6,
            discount: data.discount || 0,
            total: orderTotal,
            payment_method: data.paymentMethod || "cod",
            payment_status: data.paymentStatus || (isOrderPaid ? "paid" : "pending"),
            order_status: data.status || "placed",
            deliveryAddress: data.deliveryAddress,
          } as any}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
}
