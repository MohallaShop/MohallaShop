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
      text: "Hello! I am your delivery partner. I'm taking care of your order safely.",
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
          text: `Hello! Welcome to MohallaShop 24x7 Order Support. 👋\n\nHow can we help you with Order #${data.orderNumber} today? Please select an issue category below or message us directly:`,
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
      <div className="ordertrackingpage__container-001 animate-fade-in">
        <div className="ordertrackingpage__pill-001" />
        <h2 className="ordertrackingpage__heading-001">
          Connecting to satellite GPS order tracking...
        </h2>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="ordertrackingpage__container-002 animate-fade-in">
        <div className="ordertrackingpage__container-003">⚠️</div>
        <h2 className="ordertrackingpage__heading-002">Tracking Unavailable</h2>
        <p className="ordertrackingpage__copy-001">
          {error || "Could not retrieve live tracking details."}
        </p>
        <button
          onClick={onBack}
          className="ordertrackingpage__action-button-001"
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
    <div className="ordertrackingpage__container-004 animate-fade-in">
      {/* ─── TOAST NOTIFICATIONS ─────────────────────────────────────────── */}
      {actionNotice && (
        <div className="ordertrackingpage__layout-001 animate-fade-in">
          <span>✓</span>
          <span>{actionNotice}</span>
        </div>
      )}
      {tipNotice && (
        <div className="ordertrackingpage__layout-002 animate-fade-in">
          <span>❤️</span>
          <span>{tipNotice}</span>
        </div>
      )}

      {/* =================================================================== */}
      {/* 1. TOP ORDER STATUS & ETA: FULL-WIDTH TOP NAVBAR (DESKTOP & TABLET) */}
      {/* =================================================================== */}
      <header className="ordertrackingpage__header-001">
        <div className="ordertrackingpage__layout-003">
          {/* Back Button */}
          <button
            type="button"
            onClick={handleBack}
            className="ordertrackingpage__action-button-002"
            title="Go back"
            aria-label="Back"
          >
            <svg
              className="ordertrackingpage__icon-001"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Centered Compact Status & ETA */}
          <div className="ordertrackingpage__container-005">
            <div className="ordertrackingpage__container-006">
              {statusConfig.stage}
            </div>
            <h1 className="ordertrackingpage__heading-003">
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
      <main className="ordertrackingpage__main-001">
        <div className="ordertrackingpage__grid-001">
          {/* ─── LEFT COLUMN: Map & Live Tracking Status (lg:col-span-7 xl:col-span-8) ─── */}
          <div className="ordertrackingpage__container-007">
          {/* 2. FULL-SIZE OPENSTREETMAP (Square on mobile, reduced height) */}
          <div className="ordertrackingpage__container-008">
            <div ref={mapContainerRef} className="ordertrackingpage__container-009" />

            {/* Subtle Live GPS Overlay Badge */}
            <div className="ordertrackingpage__pill-002">
              <span className="ordertrackingpage__status-badge-001" />
              <span>Live GPS</span>
            </div>
          </div>

          {/* 3. PAYMENT STATUS PANEL (Square, flush against map bottom, full-width closed edges) */}
          <div className="ordertrackingpage__container-010">
            <div className="ordertrackingpage__layout-004">
              <div
                className={`ordertrackingpage__container-011 ${isOrderPaid
                    ? "ordertrackingpage__container-012"
                    : "ordertrackingpage__container-013"
                  } ordertrackingpage__layout-005`}
              >
                {isOrderPaid ? "✓" : "💳"}
              </div>
              <div className="ordertrackingpage__container-014">
                <h2 className="ordertrackingpage__heading-004">
                  {isOrderPaid
                    ? `Paid ₹${orderTotal} online via ${data.paymentMethod || "UPI"}`
                    : `Pay ₹${orderTotal} before or on delivery`}
                </h2>
                <p className="ordertrackingpage__copy-002">
                  {isOrderPaid
                    ? "Payment verified. No cash needed upon delivery."
                    : `Please keep a change of ₹${orderTotal} handy or avoid the hassle by paying online.`}
                </p>
              </div>
            </div>

            {/* Centered Pay Online Full Button for COD orders - Navigates directly to Payment Page */}
            {!isOrderPaid && (
              <div className="ordertrackingpage__layout-006">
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
                  className="ordertrackingpage__action-button-003"
                >
                  <span>💳</span>
                  <span>Pay Online</span>
                  <span className="ordertrackingpage__text-001">·</span>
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
            <div className="ordertrackingpage__container-015">
              <div className="ordertrackingpage__layout-007">
                <div className="ordertrackingpage__pill-003">
                  ⏳
                </div>
                <div className="ordertrackingpage__container-014">
                  <h3 className="ordertrackingpage__heading-005">
                    Order received by {data.shop?.name || "Merchant Store"}
                  </h3>
                  <p className="ordertrackingpage__copy-003">
                    Waiting for shopkeeper confirmation (~1–2 mins)
                  </p>
                </div>
              </div>
              <div className="ordertrackingpage__layout-008">
                <span className="ordertrackingpage__text-002">💬</span>
                <span className="ordertrackingpage__text-003">
                  &quot;Your order has reached the store. Shopkeeper will confirm and start packing soon.&quot;
                </span>
              </div>
            </div>
          ) : !isRiderAssigned ? (
            // STATE 2: SHOP CONFIRMED, SEARCHING FOR DELIVERY PARTNER (Square, Screen-Flush)
            <div className="ordertrackingpage__container-015">
              <div className="ordertrackingpage__layout-007">
                <div className="ordertrackingpage__pill-004">
                  <span className="ordertrackingpage__text-004">🛵</span>
                </div>
                <div className="ordertrackingpage__container-014">
                  <h3 className="ordertrackingpage__heading-005">
                    Finding your delivery partner
                  </h3>
                  <p className="ordertrackingpage__copy-003">
                    Assigning the fastest delivery partner near store...
                  </p>
                </div>
              </div>
              <div className="ordertrackingpage__layout-009">
                <span className="ordertrackingpage__text-002">💬</span>
                <span className="ordertrackingpage__text-003">
                  &quot;Store confirmed your order! Searching nearby delivery partner fleet for pickup...&quot;
                </span>
              </div>
            </div>
          ) : (
            // STATE 3: RIDER ASSIGNED WITH CALL & CHAT ACTIONS (Square, Screen-Flush)
            <div className="ordertrackingpage__container-016">
              <div className="ordertrackingpage__layout-010">
                <div className="ordertrackingpage__layout-011">
                  <div className="ordertrackingpage__pill-005">
                    🛵
                  </div>
                  <div className="ordertrackingpage__container-014">
                    <h3 className="ordertrackingpage__heading-005">
                      I&apos;m {data.rider.name.toUpperCase()}, your delivery partner
                    </h3>
                    <div className="ordertrackingpage__container-017">
                      {distanceText} · {data.rider.vehicle || "Motorcycle"}
                    </div>
                  </div>
                </div>

                {/* Direct Calling & Chat Actions */}
                <div className="ordertrackingpage__layout-012">
                  <a
                    href={`tel:${data.rider.phone || "+916263266817"}`}
                    className="ordertrackingpage__pill-006"
                    title="Call delivery partner"
                    aria-label="Call delivery partner"
                  >
                    📞
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsRiderChatOpen(true)}
                    className="ordertrackingpage__primary-button-001"
                    title="Chat with delivery partner"
                    aria-label="Chat with delivery partner"
                  >
                    💬
                  </button>
                </div>
              </div>

              {/* Rider Speech Status Bubble */}
              <div className="ordertrackingpage__layout-013">
                <span className="ordertrackingpage__text-005">💬</span>
                <span className="ordertrackingpage__text-003">
                  &quot;{statusConfig.riderStatusText}&quot;
                </span>
              </div>

              {/* Tipping Delight Section (Matching Reference Image) */}
              <div className="ordertrackingpage__container-018">
                <div className="ordertrackingpage__layout-014">
                  <div>
                    <span className="ordertrackingpage__text-006">
                      Delivering happiness at your doorstep!
                    </span>
                    <span className="ordertrackingpage__text-007">
                      Thank them by leaving a tip
                    </span>
                  </div>
                  <span className="ordertrackingpage__text-008">🛵</span>
                </div>

                {/* Tip Selectable Chips */}
                <div className="ordertrackingpage__layout-015">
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
                        className={`ordertrackingpage__action-button-004 ${isSelected
                            ? "ordertrackingpage__action-button-005"
                            : "ordertrackingpage__primary-button-002"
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
            <div className="ordertrackingpage__layout-016">
              <div className="ordertrackingpage__layout-011">
                <div className="ordertrackingpage__layout-017">
                  🔐
                </div>
                <div className="ordertrackingpage__container-019">
                  <div className="ordertrackingpage__container-020">
                    Doorstep Verification OTP
                  </div>
                  <p className="ordertrackingpage__copy-004">
                    Share this code with your delivery partner upon arrival.
                  </p>
                </div>
              </div>
              <div className="ordertrackingpage__card-001">
                {data.delivery_otp}
              </div>
            </div>
          )}

        </div>

        {/* ─── RIGHT COLUMN: Download Invoice, Need Help, Order Items & Bill (lg:col-span-5 xl:col-span-4) ─── */}
        <div className="ordertrackingpage__container-021">
          {/* 6a. DOWNLOAD TAX INVOICE (Unified 1-Line Row matching Need Help) */}
          <div className="ordertrackingpage__card-002">
            <div
              onClick={() => setShowInvoiceModal(true)}
              className="ordertrackingpage__layout-018"
            >
              <div className="ordertrackingpage__layout-019">
                <div className="ordertrackingpage__layout-020">
                  🧾
                </div>
                <div className="ordertrackingpage__container-014">
                  <h3 className="ordertrackingpage__heading-006">
                    Download Tax Invoice
                  </h3>
                  <p className="ordertrackingpage__copy-005">
                    Official store receipt with GST &amp; bill breakdown
                  </p>
                </div>
              </div>
              <span className="ordertrackingpage__text-009">
                Download →
              </span>
            </div>
          </div>

          {/* 6b. NEED HELP? SECTION (Clicking Opens Full Chatting Page) */}
          <div className="ordertrackingpage__card-002">
            <div
              onClick={() => setIsSupportChatOpen(true)}
              className="ordertrackingpage__layout-018"
            >
              <div className="ordertrackingpage__layout-019">
                <div className="ordertrackingpage__layout-021">
                  🎧
                </div>
                <div className="ordertrackingpage__container-014">
                  <h3 className="ordertrackingpage__heading-006">
                    Need help with this order?
                  </h3>
                  <p className="ordertrackingpage__copy-006">
                    Connect with customer care, report issues or call support
                  </p>
                </div>
              </div>
              <span className="ordertrackingpage__text-009">
                Get Help →
              </span>
            </div>
          </div>

          {/* 7. ORDER DETAILS & INVOICE BREAKDOWN (Always Visible) */}
          <div className="ordertrackingpage__card-002">
            <div className="ordertrackingpage__layout-022">
              <span className="ordertrackingpage__text-005">📦</span>
              <div className="ordertrackingpage__container-014">
                <h3 className="ordertrackingpage__heading-006">
                  Order Items &amp; Details
                </h3>
                <p className="ordertrackingpage__copy-006">
                  Order #{data.orderNumber} · {data.items?.length || 1} item(s) · ₹{orderTotal}
                </p>
              </div>
            </div>

            <div className="ordertrackingpage__container-022">
              {/* Items breakdown */}
              <div className="ordertrackingpage__container-023">
                {data.items && data.items.length > 0 ? (
                  data.items.map((it: any, idx: number) => (
                    <div
                      key={idx}
                      className="ordertrackingpage__layout-023"
                    >
                      <span className="ordertrackingpage__text-010">
                        {it.quantity}x {it.product_name}
                      </span>
                      <span className="ordertrackingpage__text-011">
                        ₹{Number(it.price) * Number(it.quantity)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="ordertrackingpage__container-024">
                    Daily grocery essentials packed fresh.
                  </div>
                )}

                {/* Total Amount directly under last order item */}
                <div className="ordertrackingpage__layout-024">
                  <span className="ordertrackingpage__text-012">Total Amount</span>
                  <span className="ordertrackingpage__text-013">₹{orderTotal}</span>
                </div>
              </div>

              {/* Store and Destination Info (Clean Address WITHOUT map location link) */}
              <div className="ordertrackingpage__container-025">
                <div className="ordertrackingpage__layout-025">
                  <span className="ordertrackingpage__text-002">🏪</span>
                  <div className="ordertrackingpage__container-019">
                    <span className="ordertrackingpage__text-014">
                      {data.shop?.name || "Merchant Store"}
                    </span>
                    <span className="ordertrackingpage__text-015">
                      {data.shop?.address || "Store dispatch point"}
                    </span>
                  </div>
                </div>

                <div className="ordertrackingpage__layout-025">
                  <span className="ordertrackingpage__text-016">🏠</span>
                  <div className="ordertrackingpage__container-019">
                    <span className="ordertrackingpage__text-017">
                      Your Delivery Address
                    </span>
                    <span className="ordertrackingpage__text-018">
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
        <div className="ordertrackingpage__overlay-001 animate-fade-in">
          <div className="ordertrackingpage__card-003 animate-scale-in">
            <div className="ordertrackingpage__layout-026">
              <div className="ordertrackingpage__layout-027">
                <span className="ordertrackingpage__text-019">⚠️</span>
                <h3 className="ordertrackingpage__heading-007">Cancel this Order?</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCancelConfirmOpen(false)}
                className="ordertrackingpage__action-button-006"
              >
                ✕
              </button>
            </div>

            <p className="ordertrackingpage__copy-007">
              Order #{data.orderNumber} will be cancelled immediately and your refund will be
              credited back to your original payment method.
            </p>

            <div className="ordertrackingpage__container-026">
              <label className="ordertrackingpage__field-label-001">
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
                  className={`ordertrackingpage__field-label-002 ${cancelReason === r
                      ? "ordertrackingpage__field-label-003"
                      : "ordertrackingpage__field-label-004"
                    }`}
                >
                  <input
                    type="radio"
                    name="order_cancel_reason"
                    checked={cancelReason === r}
                    onChange={() => setCancelReason(r)}
                    className="ordertrackingpage__form-field-001"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>

            <div className="ordertrackingpage__layout-028">
              <button
                type="button"
                onClick={() => setIsCancelConfirmOpen(false)}
                className="ordertrackingpage__action-button-007"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirmCancelOrder}
                disabled={isSubmittingSupport}
                className="ordertrackingpage__danger-button-001"
              >
                {isSubmittingSupport ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── RIDER CHAT MODAL ────────────────────────────────────────────── */}
      {isRiderChatOpen && (
        <div className="ordertrackingpage__overlay-001 animate-fade-in">
          <div className="ordertrackingpage__layout-029 animate-scale-in">
            <div className="ordertrackingpage__layout-030">
              <div className="ordertrackingpage__layout-007">
                <div className="ordertrackingpage__layout-031">
                  🛵
                </div>
                <div>
                  <div className="ordertrackingpage__layout-032">
                    <span>{data.rider?.name || "Delivery Partner"}</span>
                    <span className="ordertrackingpage__status-badge-002" />
                  </div>
                  <div className="ordertrackingpage__container-027">
                    Live Chat · {data.rider?.vehicle || "Motorcycle"}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRiderChatOpen(false)}
                className="ordertrackingpage__action-button-008"
              >
                ✕
              </button>
            </div>

            {/* Quick Action Chips */}
            <div className="ordertrackingpage__layout-033">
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
                  className="ordertrackingpage__action-button-009"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Messages Scroll Area */}
            <div className="ordertrackingpage__container-028">
              {riderMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`ordertrackingpage__layout-034 ${msg.sender === "user" ? "ordertrackingpage__container-029" : "ordertrackingpage__container-030"
                    }`}
                >
                  <div
                    className={`ordertrackingpage__container-031 ${msg.sender === "user"
                        ? "ordertrackingpage__container-032"
                        : "ordertrackingpage__card-004"
                      }`}
                  >
                    {msg.text}
                  </div>
                  <span className="ordertrackingpage__text-020">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Input Footer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendRiderMessage(riderChatInput);
              }}
              className="ordertrackingpage__form-001"
            >
              <input
                type="text"
                value={riderChatInput}
                onChange={(e) => setRiderChatInput(e.target.value)}
                placeholder="Type a message to rider..."
                className="ordertrackingpage__form-field-002"
              />
              <button
                type="submit"
                className="ordertrackingpage__action-button-010"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ─── FULL CUSTOMER CARE SUPPORT CHAT PAGE ───────────────────────── */}
      {isSupportChatOpen && (
        <div className="ordertrackingpage__overlay-002 animate-fade-in">
          {/* Header */}
          <div className="ordertrackingpage__layout-035">
            <div className="ordertrackingpage__layout-036">
              <button
                type="button"
                onClick={() => setIsSupportChatOpen(false)}
                className="ordertrackingpage__action-button-002"
                title="Back to tracking"
                aria-label="Back"
              >
                <svg
                  className="ordertrackingpage__icon-002"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div className="ordertrackingpage__container-019">
                <div className="ordertrackingpage__layout-037">
                  <span>MohallaShop 24x7 Support</span>
                  <span className="ordertrackingpage__status-badge-003" />
                </div>
                <div className="ordertrackingpage__container-033">
                  Order #{data.orderNumber} · ₹{orderTotal}
                </div>
              </div>
            </div>

            <div className="ordertrackingpage__layout-012">
              <button
                type="button"
                onClick={() => setIsSupportChatOpen(false)}
                className="ordertrackingpage__action-button-011"
                title="Close Support"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Chat Stream */}
          <div className="ordertrackingpage__container-034">
            <div className="ordertrackingpage__container-035">
              <span className="ordertrackingpage__status-badge-004">
                Order Support Session #{data.orderNumber}
              </span>
            </div>

            {supportChatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`ordertrackingpage__layout-034 ${msg.sender === "user" ? "ordertrackingpage__container-029" : "ordertrackingpage__container-030"
                  }`}
              >
                {msg.sender === "agent" && msg.agentName && (
                  <span className="ordertrackingpage__text-021">
                    <span>👤</span>
                    <span>{msg.agentName} (Support Care)</span>
                  </span>
                )}
                {msg.sender === "bot" && (
                  <span className="ordertrackingpage__text-022">
                    <span>🤖</span>
                    <span>MohallaShop Assistant</span>
                  </span>
                )}

                <div
                  className={`ordertrackingpage__container-036 ${msg.sender === "user"
                      ? "ordertrackingpage__container-037"
                      : "ordertrackingpage__card-005"
                    }`}
                >
                  {msg.text}

                  {/* Inline Chat with Agent Action Button */}
                  {msg.showChatWithAgentButton && (
                    <div className="ordertrackingpage__container-038">
                      <button
                        type="button"
                        onClick={handleConnectWithAgent}
                        disabled={isConnectingAgent}
                        className="ordertrackingpage__action-button-012"
                      >
                        <span>💬</span>
                        <span>{isConnectingAgent ? "Connecting to Support Agent..." : "Chat with Agent"}</span>
                      </button>
                    </div>
                  )}

                  {/* Inline Cancel Actions if requested */}
                  {msg.showCancelActions && (
                    <div className="ordertrackingpage__container-039">
                      <label className="ordertrackingpage__field-label-005">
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
                          className={`ordertrackingpage__field-label-006 ${cancelReason === r
                              ? "ordertrackingpage__field-label-003"
                              : "ordertrackingpage__field-label-004"
                            }`}
                        >
                          <input
                            type="radio"
                            name="chat_order_cancel_reason"
                            checked={cancelReason === r}
                            onChange={() => setCancelReason(r)}
                            className="ordertrackingpage__form-field-001"
                          />
                          <span>{r}</span>
                        </label>
                      ))}

                      <div className="ordertrackingpage__layout-038">
                        <button
                          type="button"
                          onClick={handleConfirmCancelOrder}
                          disabled={isSubmittingSupport}
                          className="ordertrackingpage__danger-button-002"
                        >
                          {isSubmittingSupport ? "Cancelling Order..." : "Confirm & Cancel Order"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <span className="ordertrackingpage__text-020">{msg.time}</span>
              </div>
            ))}

            {/* Interactive Issue Categories Selector in Chat */}
            <div className="ordertrackingpage__container-040">
              <span className="ordertrackingpage__text-023">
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
                    className="ordertrackingpage__card-006"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCategory(isCatSelected ? null : cat.category)
                      }
                      className="ordertrackingpage__primary-button-003"
                    >
                      <div className="ordertrackingpage__layout-027">
                        <span className="ordertrackingpage__text-024">{cat.icon}</span>
                        <span className="ordertrackingpage__text-025">
                          {cat.category}
                        </span>
                      </div>
                      <span className="ordertrackingpage__text-026">
                        {isCatSelected ? "▲" : "▼"}
                      </span>
                    </button>

                    {isCatSelected && (
                      <div className="ordertrackingpage__container-041 animate-fade-in">
                        {cat.subIssues.map((sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => handleSupportChatSelectIssue(cat.category, sub)}
                            disabled={isSubmittingSupport}
                            className={`ordertrackingpage__action-button-013 ${sub === "Cancel Order"
                                ? "ordertrackingpage__danger-button-003"
                                : "ordertrackingpage__primary-button-004"
                              }`}
                          >
                            <span>{sub}</span>
                            <span className="ordertrackingpage__text-027">Select →</span>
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
            className="ordertrackingpage__form-002"
          >
            <input
              type="text"
              value={supportChatInput}
              onChange={(e) => setSupportChatInput(e.target.value)}
              placeholder="Type your message to customer care..."
              className="ordertrackingpage__form-field-003"
            />
            <button
              type="submit"
              className="ordertrackingpage__action-button-014"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* ─── ONLINE PAYMENT MODAL (Pay COD Order via UPI) ────────────────── */}
      {isOnlinePaymentModalOpen && (
        <div className="ordertrackingpage__overlay-001 animate-fade-in">
          <div className="ordertrackingpage__card-007 animate-scale-in">
            <div className="ordertrackingpage__layout-026">
              <div className="ordertrackingpage__layout-039">
                <span className="ordertrackingpage__text-019">💳</span>
                <div>
                  <h3 className="ordertrackingpage__heading-008">
                    Pay ₹{orderTotal} Online
                  </h3>
                  <p className="ordertrackingpage__copy-008">
                    Order #{data.orderNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOnlinePaymentModalOpen(false)}
                className="ordertrackingpage__action-button-006"
              >
                ✕
              </button>
            </div>

            {/* Payment Tabs: UPI Apps or QR */}
            <div className="ordertrackingpage__layout-040">
              <button
                type="button"
                onClick={() => setPaymentTab("apps")}
                className={`ordertrackingpage__action-button-015 ${paymentTab === "apps"
                    ? "ordertrackingpage__action-button-016"
                    : "ordertrackingpage__action-button-017"
                  }`}
              >
                ⚡ UPI Apps
              </button>
              <button
                type="button"
                onClick={() => setPaymentTab("qr")}
                className={`ordertrackingpage__action-button-015 ${paymentTab === "qr"
                    ? "ordertrackingpage__action-button-016"
                    : "ordertrackingpage__action-button-017"
                  }`}
              >
                📱 Scan QR
              </button>
            </div>

            {paymentTab === "apps" ? (
              <div className="ordertrackingpage__container-042">
                <button
                  type="button"
                  onClick={() => handlePayOnlineSubmit("phonepe")}
                  disabled={isPayingOnline}
                  className="ordertrackingpage__primary-button-005"
                >
                  <div className="ordertrackingpage__layout-039">
                    <span className="ordertrackingpage__text-019">🟣</span>
                    <span className="ordertrackingpage__text-025">PhonePe</span>
                  </div>
                  <span className="ordertrackingpage__text-028">Pay ₹{orderTotal} →</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePayOnlineSubmit("gpay")}
                  disabled={isPayingOnline}
                  className="ordertrackingpage__action-button-018"
                >
                  <div className="ordertrackingpage__layout-039">
                    <span className="ordertrackingpage__text-019">🔵</span>
                    <span className="ordertrackingpage__text-025">Google Pay</span>
                  </div>
                  <span className="ordertrackingpage__text-029">Pay ₹{orderTotal} →</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePayOnlineSubmit("paytm")}
                  disabled={isPayingOnline}
                  className="ordertrackingpage__action-button-019"
                >
                  <div className="ordertrackingpage__layout-039">
                    <span className="ordertrackingpage__text-019">🔷</span>
                    <span className="ordertrackingpage__text-025">Paytm</span>
                  </div>
                  <span className="ordertrackingpage__text-030">Pay ₹{orderTotal} →</span>
                </button>
              </div>
            ) : (
              <div className="ordertrackingpage__container-043">
                <div className="ordertrackingpage__container-044">
                  <img
                    src={MERCHANT_UPI_CONFIG.qrImage}
                    alt="PhonePe QR Code"
                    className="ordertrackingpage__image-001"
                  />
                </div>
                <p className="ordertrackingpage__copy-009">
                  Scan with PhonePe, GPay, Paytm or any UPI App to pay ₹{orderTotal}
                </p>
              </div>
            )}

            {/* Instant Verification & Confirm Button */}
            <div className="ordertrackingpage__container-045">
              <button
                type="button"
                onClick={() => handlePayOnlineSubmit()}
                disabled={isPayingOnline}
                className="ordertrackingpage__success-button-001"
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
