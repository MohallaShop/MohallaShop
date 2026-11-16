import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useRef, useState, useMemo } from "react";
import L from "leaflet";
import { apiFetchTracking, apiRequestOrderSupport, apiPayOrderOnline } from "@/lib/api";
import { buildUpiUri, MERCHANT_UPI_CONFIG } from "@/lib/upiUtils";
import OrderInvoiceGenerator from "./OrderInvoiceGenerator";
function getDistanceStr(lat1, lon1, lat2, lon2) {
    if (!lat1 || !lon1 || !lat2 || !lon2)
        return "1.1 km away";
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;
    if (d < 1)
        return `${Math.max(120, Math.round(d * 1000))} meters away`;
    return `${d.toFixed(1)} km away`;
}
function getBlinkitStatusConfig(status, riderName) {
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
const getInitialTrackingData = (id) => {
    try {
        const active = typeof window !== "undefined" ? window.__MOHALLA_ACTIVE_ORDER__ : null;
        let order = active && (String(active.id) === String(id) || active.order_number === String(id))
            ? active
            : null;
        if (!order && typeof localStorage !== "undefined") {
            const stored = localStorage.getItem("MohallShop.orders");
            if (stored) {
                const list = JSON.parse(stored);
                order = list.find((o) => String(o.id) === String(id) || o.order_number === String(id));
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
    }
    catch { }
    return null;
};
export default function OrderTrackingPage({ orderId, onBack, onViewOrderDetails, onPayOnline, }) {
    const initialTrackData = useMemo(() => getInitialTrackingData(orderId), [orderId]);
    const [data, setData] = useState(() => initialTrackData);
    const [loading, setLoading] = useState(() => !initialTrackData);
    const [error, setError] = useState("");
    const [showInvoiceModal, setShowInvoiceModal] = useState(false);
    // Tipping delight feature
    const [selectedTip, setSelectedTip] = useState(null);
    const [tipNotice, setTipNotice] = useState("");
    // Rider Chat States
    const [isRiderChatOpen, setIsRiderChatOpen] = useState(false);
    const [riderMessages, setRiderMessages] = useState([
        {
            sender: "rider",
            text: "Hello! I am your delivery partner. I'm taking care of your order safely.",
            time: "Just now",
        },
    ]);
    const [riderChatInput, setRiderChatInput] = useState("");
    // Need Help & Full Support Chat State
    const [isSupportChatOpen, setIsSupportChatOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedSubIssue, setSelectedSubIssue] = useState(null);
    const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
    const [cancelReason, setCancelReason] = useState("Delivery is taking too long");
    const [isSubmittingSupport, setIsSubmittingSupport] = useState(false);
    const [isConnectingAgent, setIsConnectingAgent] = useState(false);
    const [supportSuccessData, setSupportSuccessData] = useState(null);
    const [actionNotice, setActionNotice] = useState("");
    const [supportChatMessages, setSupportChatMessages] = useState([]);
    const [supportChatInput, setSupportChatInput] = useState("");
    // Online Payment Modal State
    const [isOnlinePaymentModalOpen, setIsOnlinePaymentModalOpen] = useState(false);
    const [paymentTab, setPaymentTab] = useState("apps");
    const [isPayingOnline, setIsPayingOnline] = useState(false);
    // Leaflet Map Refs
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const shopMarkerRef = useRef(null);
    const custMarkerRef = useRef(null);
    const riderMarkerRef = useRef(null);
    const polylineRef = useRef(null);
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
                    message: res.support.ticket.resolution ||
                        `Support agent ${res.support.agent?.name || "Pooja Sharma"} has been assigned.`,
                });
            }
        }
        catch (err) {
            console.error("Failed to load tracking:", err);
            if (!data)
                setError(err?.message || "Failed to load live tracking details.");
        }
        finally {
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
        if (!data || !mapContainerRef.current)
            return;
        const shopLat = Number(data.shop?.lat) || 26.4952;
        const shopLng = Number(data.shop?.lng) || 77.9935;
        const custLat = Number(data.customer?.lat) || 26.499;
        const custLng = Number(data.customer?.lng) || 77.9985;
        const riderLat = data.rider?.lat ? Number(data.rider.lat) : undefined;
        const riderLng = data.rider?.lng ? Number(data.rider.lng) : undefined;
        const createStoreIcon = () => L.divIcon({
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
        const createHomeIcon = () => L.divIcon({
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
        const createRiderIcon = () => L.divIcon({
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
            const points = [[shopLat, shopLng]];
            const bounds = L.latLngBounds([[shopLat, shopLng], [custLat, custLng]]);
            if (riderLat && riderLng) {
                bounds.extend([riderLat, riderLng]);
                points.push([riderLat, riderLng]);
                riderMarkerRef.current = L.marker([riderLat, riderLng], {
                    icon: createRiderIcon(),
                }).addTo(map);
                riderMarkerRef.current.bindPopup(`<b>${data.rider?.name || "Delivery Partner"}</b><br/>${data.rider?.vehicle || "Rider"} • Live GPS`);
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
        }
        else {
            if (shopMarkerRef.current && shopLat && shopLng) {
                shopMarkerRef.current.setLatLng([shopLat, shopLng]);
            }
            if (custMarkerRef.current && custLat && custLng) {
                custMarkerRef.current.setLatLng([custLat, custLng]);
            }
            const points = [[shopLat, shopLng]];
            if (riderLat && riderLng) {
                points.push([riderLat, riderLng]);
                if (riderMarkerRef.current) {
                    riderMarkerRef.current.setLatLng([riderLat, riderLng]);
                }
                else {
                    riderMarkerRef.current = L.marker([riderLat, riderLng], {
                        icon: createRiderIcon(),
                    }).addTo(mapInstanceRef.current);
                    riderMarkerRef.current.bindPopup(`<b>${data.rider?.name || "Delivery Partner"}</b><br/>${data.rider?.vehicle || "Rider"} • Live GPS`);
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
            }
            catch { }
            mapInstanceRef.current = null;
        }
        onBack();
    };
    const handleSelectTip = (amount) => {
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
    const handleSupportChatSelectIssue = async (category, subIssue) => {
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
        }
        catch (err) {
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
        }
        finally {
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
        }
        catch (err) {
            console.error("Cancellation error:", err);
            alert(err.message || "Unable to cancel order. Please connect with support.");
        }
        finally {
            setIsSubmittingSupport(false);
        }
    };
    const handleSendCustomSupportMessage = (text) => {
        if (!text.trim())
            return;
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
    const handlePayOnlineSubmit = async (app) => {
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
        }
        catch (err) {
            console.error("Pay online error:", err);
            alert(err.message || "Could not process online payment at this moment.");
        }
        finally {
            setIsPayingOnline(false);
        }
    };
    const handleSendRiderMessage = (text) => {
        if (!text.trim())
            return;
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
    const statusConfig = useMemo(() => getBlinkitStatusConfig(data?.status, data?.rider?.name), [data?.status, data?.rider?.name]);
    const distanceText = useMemo(() => getDistanceStr(data?.rider?.lat, data?.rider?.lng, data?.customer?.lat, data?.customer?.lng), [data?.rider?.lat, data?.rider?.lng, data?.customer?.lat, data?.customer?.lng]);
    if (loading) {
        return (_jsxs("div", { className: "ordertrackingpage__container-001 animate-fade-in", children: [_jsx("div", { className: "ordertrackingpage__pill-001" }), _jsx("h2", { className: "ordertrackingpage__heading-001", children: "Connecting to satellite GPS order tracking..." })] }));
    }
    if (error || !data) {
        return (_jsxs("div", { className: "ordertrackingpage__container-002 animate-fade-in", children: [_jsx("div", { className: "ordertrackingpage__container-003", children: "\u26A0\uFE0F" }), _jsx("h2", { className: "ordertrackingpage__heading-002", children: "Tracking Unavailable" }), _jsx("p", { className: "ordertrackingpage__copy-001", children: error || "Could not retrieve live tracking details." }), _jsx("button", { onClick: onBack, className: "ordertrackingpage__action-button-001", children: "\u2190 Go Back" })] }));
    }
    // ACCURATE COD VS ONLINE PAYMENT DETECTION
    const methodLower = (data.paymentMethod || "").toLowerCase();
    const statusLower = (data.paymentStatus || "").toLowerCase();
    const isCod = methodLower.includes("cod") ||
        methodLower.includes("cash") ||
        methodLower.includes("delivery") ||
        statusLower === "pending" ||
        statusLower === "unpaid";
    const isOrderPaid = statusLower === "paid" && !isCod;
    const orderTotal = data.total || 139;
    // ACCURATE SHOP CONFIRMATION & RIDER ASSIGNMENT STATE
    const orderStatus = (data.status || "placed").toLowerCase();
    const isShopConfirmed = orderStatus === "confirmed" ||
        orderStatus === "accepted" ||
        orderStatus === "seller_accepted" ||
        orderStatus === "preparing" ||
        orderStatus === "ready" ||
        orderStatus === "ready_for_pickup" ||
        orderStatus === "out_for_delivery" ||
        orderStatus === "picked_up" ||
        orderStatus === "delivered";
    const isRiderAssigned = Boolean(data.rider &&
        data.rider.name &&
        data.rider.name.trim() !== "" &&
        data.rider.name.toLowerCase() !== "unassigned") && isShopConfirmed;
    return (_jsxs("div", { className: "ordertrackingpage__container-004 animate-fade-in", children: [actionNotice && (_jsxs("div", { className: "ordertrackingpage__layout-001 animate-fade-in", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: actionNotice })] })), tipNotice && (_jsxs("div", { className: "ordertrackingpage__layout-002 animate-fade-in", children: [_jsx("span", { children: "\u2764\uFE0F" }), _jsx("span", { children: tipNotice })] })), _jsx("header", { className: "ordertrackingpage__header-001", children: _jsxs("div", { className: "ordertrackingpage__layout-003", children: [_jsx("button", { type: "button", onClick: handleBack, className: "ordertrackingpage__action-button-002", title: "Go back", "aria-label": "Back", children: _jsx("svg", { className: "ordertrackingpage__icon-001", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2.5, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 19l-7-7 7-7" }) }) }), _jsxs("div", { className: "ordertrackingpage__container-005", children: [_jsx("div", { className: "ordertrackingpage__container-006", children: statusConfig.stage }), _jsx("h1", { className: "ordertrackingpage__heading-003", children: data.status === "out_for_delivery"
                                        ? `Arriving in ${data.estimatedDelivery || "5–10 minutes"}`
                                        : statusConfig.headline })] })] }) }), _jsx("main", { className: "ordertrackingpage__main-001", children: _jsxs("div", { className: "ordertrackingpage__grid-001", children: [_jsxs("div", { className: "ordertrackingpage__container-007", children: [_jsxs("div", { className: "ordertrackingpage__container-008", children: [_jsx("div", { ref: mapContainerRef, className: "ordertrackingpage__container-009" }), _jsxs("div", { className: "ordertrackingpage__pill-002", children: [_jsx("span", { className: "ordertrackingpage__status-badge-001" }), _jsx("span", { children: "Live GPS" })] })] }), _jsxs("div", { className: "ordertrackingpage__container-010", children: [_jsxs("div", { className: "ordertrackingpage__layout-004", children: [_jsx("div", { className: `ordertrackingpage__container-011 ${isOrderPaid
                                                        ? "ordertrackingpage__container-012"
                                                        : "ordertrackingpage__container-013"} ordertrackingpage__layout-005`, children: isOrderPaid ? "✓" : "💳" }), _jsxs("div", { className: "ordertrackingpage__container-014", children: [_jsx("h2", { className: "ordertrackingpage__heading-004", children: isOrderPaid
                                                                ? `Paid ₹${orderTotal} online via ${data.paymentMethod || "UPI"}`
                                                                : `Pay ₹${orderTotal} before or on delivery` }), _jsx("p", { className: "ordertrackingpage__copy-002", children: isOrderPaid
                                                                ? "Payment verified. No cash needed upon delivery."
                                                                : `Please keep a change of ₹${orderTotal} handy or avoid the hassle by paying online.` })] })] }), !isOrderPaid && (_jsx("div", { className: "ordertrackingpage__layout-006", children: _jsxs("button", { type: "button", onClick: () => {
                                                    if (onPayOnline) {
                                                        onPayOnline({
                                                            id: orderId,
                                                            orderNumber: data.orderNumber || String(orderId),
                                                            total: orderTotal,
                                                            shopName: data.shop?.name || "Merchant Store",
                                                        });
                                                    }
                                                    else {
                                                        setIsOnlinePaymentModalOpen(true);
                                                    }
                                                }, className: "ordertrackingpage__action-button-003", children: [_jsx("span", { children: "\uD83D\uDCB3" }), _jsx("span", { children: "Pay Online" }), _jsx("span", { className: "ordertrackingpage__text-001", children: "\u00B7" }), _jsxs("span", { children: ["\u20B9", orderTotal] })] }) }))] }), !isShopConfirmed ? (
                                // STATE 1: SHOP CONFIRMATION PENDING (Square, Screen-Flush)
                                _jsxs("div", { className: "ordertrackingpage__container-015", children: [_jsxs("div", { className: "ordertrackingpage__layout-007", children: [_jsx("div", { className: "ordertrackingpage__pill-003", children: "\u23F3" }), _jsxs("div", { className: "ordertrackingpage__container-014", children: [_jsxs("h3", { className: "ordertrackingpage__heading-005", children: ["Order received by ", data.shop?.name || "Merchant Store"] }), _jsx("p", { className: "ordertrackingpage__copy-003", children: "Waiting for shopkeeper confirmation (~1\u20132 mins)" })] })] }), _jsxs("div", { className: "ordertrackingpage__layout-008", children: [_jsx("span", { className: "ordertrackingpage__text-002", children: "\uD83D\uDCAC" }), _jsx("span", { className: "ordertrackingpage__text-003", children: "\"Your order has reached the store. Shopkeeper will confirm and start packing soon.\"" })] })] })) : !isRiderAssigned ? (
                                // STATE 2: SHOP CONFIRMED, SEARCHING FOR DELIVERY PARTNER (Square, Screen-Flush)
                                _jsxs("div", { className: "ordertrackingpage__container-015", children: [_jsxs("div", { className: "ordertrackingpage__layout-007", children: [_jsx("div", { className: "ordertrackingpage__pill-004", children: _jsx("span", { className: "ordertrackingpage__text-004", children: "\uD83D\uDEF5" }) }), _jsxs("div", { className: "ordertrackingpage__container-014", children: [_jsx("h3", { className: "ordertrackingpage__heading-005", children: "Finding your delivery partner" }), _jsx("p", { className: "ordertrackingpage__copy-003", children: "Assigning the fastest delivery partner near store..." })] })] }), _jsxs("div", { className: "ordertrackingpage__layout-009", children: [_jsx("span", { className: "ordertrackingpage__text-002", children: "\uD83D\uDCAC" }), _jsx("span", { className: "ordertrackingpage__text-003", children: "\"Store confirmed your order! Searching nearby delivery partner fleet for pickup...\"" })] })] })) : (
                                // STATE 3: RIDER ASSIGNED WITH CALL & CHAT ACTIONS (Square, Screen-Flush)
                                _jsxs("div", { className: "ordertrackingpage__container-016", children: [_jsxs("div", { className: "ordertrackingpage__layout-010", children: [_jsxs("div", { className: "ordertrackingpage__layout-011", children: [_jsx("div", { className: "ordertrackingpage__pill-005", children: "\uD83D\uDEF5" }), _jsxs("div", { className: "ordertrackingpage__container-014", children: [_jsxs("h3", { className: "ordertrackingpage__heading-005", children: ["I'm ", data.rider.name.toUpperCase(), ", your delivery partner"] }), _jsxs("div", { className: "ordertrackingpage__container-017", children: [distanceText, " \u00B7 ", data.rider.vehicle || "Motorcycle"] })] })] }), _jsxs("div", { className: "ordertrackingpage__layout-012", children: [_jsx("a", { href: `tel:${data.rider.phone || "+916263266817"}`, className: "ordertrackingpage__pill-006", title: "Call delivery partner", "aria-label": "Call delivery partner", children: "\uD83D\uDCDE" }), _jsx("button", { type: "button", onClick: () => setIsRiderChatOpen(true), className: "ordertrackingpage__primary-button-001", title: "Chat with delivery partner", "aria-label": "Chat with delivery partner", children: "\uD83D\uDCAC" })] })] }), _jsxs("div", { className: "ordertrackingpage__layout-013", children: [_jsx("span", { className: "ordertrackingpage__text-005", children: "\uD83D\uDCAC" }), _jsxs("span", { className: "ordertrackingpage__text-003", children: ["\"", statusConfig.riderStatusText, "\""] })] }), _jsxs("div", { className: "ordertrackingpage__container-018", children: [_jsxs("div", { className: "ordertrackingpage__layout-014", children: [_jsxs("div", { children: [_jsx("span", { className: "ordertrackingpage__text-006", children: "Delivering happiness at your doorstep!" }), _jsx("span", { className: "ordertrackingpage__text-007", children: "Thank them by leaving a tip" })] }), _jsx("span", { className: "ordertrackingpage__text-008", children: "\uD83D\uDEF5" })] }), _jsx("div", { className: "ordertrackingpage__layout-015", children: [
                                                        { label: "₹20", emoji: "😊", amount: 20 },
                                                        { label: "₹30", emoji: "😃", amount: 30 },
                                                        { label: "₹50", emoji: "🤩", amount: 50 },
                                                        { label: "Other", emoji: "🎁", amount: 100 },
                                                    ].map((chip) => {
                                                        const isSelected = selectedTip === chip.amount;
                                                        return (_jsxs("button", { type: "button", onClick: () => handleSelectTip(chip.amount), className: `ordertrackingpage__action-button-004 ${isSelected
                                                                ? "ordertrackingpage__action-button-005"
                                                                : "ordertrackingpage__primary-button-002"}`, children: [_jsx("span", { children: chip.emoji }), _jsx("span", { children: chip.label })] }, chip.label));
                                                    }) })] })] })), data.delivery_otp && data.status !== "delivered" && data.status !== "cancelled" && (_jsxs("div", { className: "ordertrackingpage__layout-016", children: [_jsxs("div", { className: "ordertrackingpage__layout-011", children: [_jsx("div", { className: "ordertrackingpage__layout-017", children: "\uD83D\uDD10" }), _jsxs("div", { className: "ordertrackingpage__container-019", children: [_jsx("div", { className: "ordertrackingpage__container-020", children: "Doorstep Verification OTP" }), _jsx("p", { className: "ordertrackingpage__copy-004", children: "Share this code with your delivery partner upon arrival." })] })] }), _jsx("div", { className: "ordertrackingpage__card-001", children: data.delivery_otp })] }))] }), _jsxs("div", { className: "ordertrackingpage__container-021", children: [_jsx("div", { className: "ordertrackingpage__card-002", children: _jsxs("div", { onClick: () => setShowInvoiceModal(true), className: "ordertrackingpage__layout-018", children: [_jsxs("div", { className: "ordertrackingpage__layout-019", children: [_jsx("div", { className: "ordertrackingpage__layout-020", children: "\uD83E\uDDFE" }), _jsxs("div", { className: "ordertrackingpage__container-014", children: [_jsx("h3", { className: "ordertrackingpage__heading-006", children: "Download Tax Invoice" }), _jsx("p", { className: "ordertrackingpage__copy-005", children: "Official store receipt with GST & bill breakdown" })] })] }), _jsx("span", { className: "ordertrackingpage__text-009", children: "Download \u2192" })] }) }), _jsx("div", { className: "ordertrackingpage__card-002", children: _jsxs("div", { onClick: () => setIsSupportChatOpen(true), className: "ordertrackingpage__layout-018", children: [_jsxs("div", { className: "ordertrackingpage__layout-019", children: [_jsx("div", { className: "ordertrackingpage__layout-021", children: "\uD83C\uDFA7" }), _jsxs("div", { className: "ordertrackingpage__container-014", children: [_jsx("h3", { className: "ordertrackingpage__heading-006", children: "Need help with this order?" }), _jsx("p", { className: "ordertrackingpage__copy-006", children: "Connect with customer care, report issues or call support" })] })] }), _jsx("span", { className: "ordertrackingpage__text-009", children: "Get Help \u2192" })] }) }), _jsxs("div", { className: "ordertrackingpage__card-002", children: [_jsxs("div", { className: "ordertrackingpage__layout-022", children: [_jsx("span", { className: "ordertrackingpage__text-005", children: "\uD83D\uDCE6" }), _jsxs("div", { className: "ordertrackingpage__container-014", children: [_jsx("h3", { className: "ordertrackingpage__heading-006", children: "Order Items & Details" }), _jsxs("p", { className: "ordertrackingpage__copy-006", children: ["Order #", data.orderNumber, " \u00B7 ", data.items?.length || 1, " item(s) \u00B7 \u20B9", orderTotal] })] })] }), _jsxs("div", { className: "ordertrackingpage__container-022", children: [_jsxs("div", { className: "ordertrackingpage__container-023", children: [data.items && data.items.length > 0 ? (data.items.map((it, idx) => (_jsxs("div", { className: "ordertrackingpage__layout-023", children: [_jsxs("span", { className: "ordertrackingpage__text-010", children: [it.quantity, "x ", it.product_name] }), _jsxs("span", { className: "ordertrackingpage__text-011", children: ["\u20B9", Number(it.price) * Number(it.quantity)] })] }, idx)))) : (_jsx("div", { className: "ordertrackingpage__container-024", children: "Daily grocery essentials packed fresh." })), _jsxs("div", { className: "ordertrackingpage__layout-024", children: [_jsx("span", { className: "ordertrackingpage__text-012", children: "Total Amount" }), _jsxs("span", { className: "ordertrackingpage__text-013", children: ["\u20B9", orderTotal] })] })] }), _jsxs("div", { className: "ordertrackingpage__container-025", children: [_jsxs("div", { className: "ordertrackingpage__layout-025", children: [_jsx("span", { className: "ordertrackingpage__text-002", children: "\uD83C\uDFEA" }), _jsxs("div", { className: "ordertrackingpage__container-019", children: [_jsx("span", { className: "ordertrackingpage__text-014", children: data.shop?.name || "Merchant Store" }), _jsx("span", { className: "ordertrackingpage__text-015", children: data.shop?.address || "Store dispatch point" })] })] }), _jsxs("div", { className: "ordertrackingpage__layout-025", children: [_jsx("span", { className: "ordertrackingpage__text-016", children: "\uD83C\uDFE0" }), _jsxs("div", { className: "ordertrackingpage__container-019", children: [_jsx("span", { className: "ordertrackingpage__text-017", children: "Your Delivery Address" }), _jsx("span", { className: "ordertrackingpage__text-018", children: (() => {
                                                                                const raw = data.deliveryAddress || data.customer?.address || data.order?.deliveryAddress;
                                                                                let addrStr = "395, Singhal Basti, Nai Aabadi, Morena (M.P.) – 476001";
                                                                                if (typeof raw === "string") {
                                                                                    try {
                                                                                        const parsed = JSON.parse(raw);
                                                                                        if (typeof parsed === "object" && parsed !== null) {
                                                                                            const cleanLandmark = (parsed.landmark || "").replace(/\[Map:[^\]]*\]/gi, "").replace(/https?:\/\/[^\s]+/gi, "").trim();
                                                                                            const parts = [parsed.house, parsed.street, parsed.area, cleanLandmark ? `Near ${cleanLandmark}` : "", parsed.city, parsed.pincode].filter(Boolean);
                                                                                            if (parts.length > 0)
                                                                                                addrStr = parts.join(", ");
                                                                                        }
                                                                                    }
                                                                                    catch {
                                                                                        addrStr = raw === "Doorstep Delivery" ? "395, Singhal Basti, Nai Aabadi, Morena (M.P.) – 476001" : raw;
                                                                                    }
                                                                                }
                                                                                else if (typeof raw === "object" && raw !== null) {
                                                                                    const cleanLandmark = (raw.landmark || "").replace(/\[Map:[^\]]*\]/gi, "").replace(/https?:\/\/[^\s]+/gi, "").trim();
                                                                                    const parts = [raw.house, raw.street, raw.area, cleanLandmark ? `Near ${cleanLandmark}` : "", raw.city, raw.pincode].filter(Boolean);
                                                                                    if (parts.length > 0)
                                                                                        addrStr = parts.join(", ");
                                                                                    else if (raw.address)
                                                                                        addrStr = raw.address;
                                                                                }
                                                                                // Strip any remaining map links/labels from display
                                                                                return addrStr.replace(/\[Map:[^\]]*\]/gi, "").replace(/https?:\/\/[^\s]+/gi, "").trim();
                                                                            })() })] })] })] })] })] })] })] }) }), isCancelConfirmOpen && (_jsx("div", { className: "ordertrackingpage__overlay-001 animate-fade-in", children: _jsxs("div", { className: "ordertrackingpage__card-003 animate-scale-in", children: [_jsxs("div", { className: "ordertrackingpage__layout-026", children: [_jsxs("div", { className: "ordertrackingpage__layout-027", children: [_jsx("span", { className: "ordertrackingpage__text-019", children: "\u26A0\uFE0F" }), _jsx("h3", { className: "ordertrackingpage__heading-007", children: "Cancel this Order?" })] }), _jsx("button", { type: "button", onClick: () => setIsCancelConfirmOpen(false), className: "ordertrackingpage__action-button-006", children: "\u2715" })] }), _jsxs("p", { className: "ordertrackingpage__copy-007", children: ["Order #", data.orderNumber, " will be cancelled immediately and your refund will be credited back to your original payment method."] }), _jsxs("div", { className: "ordertrackingpage__container-026", children: [_jsx("label", { className: "ordertrackingpage__field-label-001", children: "Select reason for cancellation:" }), [
                                    "Delivery is taking too long",
                                    "Placed order by mistake",
                                    "Want to change items or address",
                                    "Change of mind",
                                ].map((r) => (_jsxs("label", { className: `ordertrackingpage__field-label-002 ${cancelReason === r
                                        ? "ordertrackingpage__field-label-003"
                                        : "ordertrackingpage__field-label-004"}`, children: [_jsx("input", { type: "radio", name: "order_cancel_reason", checked: cancelReason === r, onChange: () => setCancelReason(r), className: "ordertrackingpage__form-field-001" }), _jsx("span", { children: r })] }, r)))] }), _jsxs("div", { className: "ordertrackingpage__layout-028", children: [_jsx("button", { type: "button", onClick: () => setIsCancelConfirmOpen(false), className: "ordertrackingpage__action-button-007", children: "Keep Order" }), _jsx("button", { type: "button", onClick: handleConfirmCancelOrder, disabled: isSubmittingSupport, className: "ordertrackingpage__danger-button-001", children: isSubmittingSupport ? "Cancelling..." : "Confirm Cancel" })] })] }) })), isRiderChatOpen && (_jsx("div", { className: "ordertrackingpage__overlay-001 animate-fade-in", children: _jsxs("div", { className: "ordertrackingpage__layout-029 animate-scale-in", children: [_jsxs("div", { className: "ordertrackingpage__layout-030", children: [_jsxs("div", { className: "ordertrackingpage__layout-007", children: [_jsx("div", { className: "ordertrackingpage__layout-031", children: "\uD83D\uDEF5" }), _jsxs("div", { children: [_jsxs("div", { className: "ordertrackingpage__layout-032", children: [_jsx("span", { children: data.rider?.name || "Delivery Partner" }), _jsx("span", { className: "ordertrackingpage__status-badge-002" })] }), _jsxs("div", { className: "ordertrackingpage__container-027", children: ["Live Chat \u00B7 ", data.rider?.vehicle || "Motorcycle"] })] })] }), _jsx("button", { type: "button", onClick: () => setIsRiderChatOpen(false), className: "ordertrackingpage__action-button-008", children: "\u2715" })] }), _jsx("div", { className: "ordertrackingpage__layout-033", children: [
                                "Leave at door 🚪",
                                "Don't ring bell 🔕",
                                "Call when you reach 📞",
                                "I am outside 👍",
                            ].map((chip) => (_jsx("button", { type: "button", onClick: () => handleSendRiderMessage(chip), className: "ordertrackingpage__action-button-009", children: chip }, chip))) }), _jsx("div", { className: "ordertrackingpage__container-028", children: riderMessages.map((msg, i) => (_jsxs("div", { className: `ordertrackingpage__layout-034 ${msg.sender === "user" ? "ordertrackingpage__container-029" : "ordertrackingpage__container-030"}`, children: [_jsx("div", { className: `ordertrackingpage__container-031 ${msg.sender === "user"
                                            ? "ordertrackingpage__container-032"
                                            : "ordertrackingpage__card-004"}`, children: msg.text }), _jsx("span", { className: "ordertrackingpage__text-020", children: msg.time })] }, i))) }), _jsxs("form", { onSubmit: (e) => {
                                e.preventDefault();
                                handleSendRiderMessage(riderChatInput);
                            }, className: "ordertrackingpage__form-001", children: [_jsx("input", { type: "text", value: riderChatInput, onChange: (e) => setRiderChatInput(e.target.value), placeholder: "Type a message to rider...", className: "ordertrackingpage__form-field-002" }), _jsx("button", { type: "submit", className: "ordertrackingpage__action-button-010", children: "Send" })] })] }) })), isSupportChatOpen && (_jsxs("div", { className: "ordertrackingpage__overlay-002 animate-fade-in", children: [_jsxs("div", { className: "ordertrackingpage__layout-035", children: [_jsxs("div", { className: "ordertrackingpage__layout-036", children: [_jsx("button", { type: "button", onClick: () => setIsSupportChatOpen(false), className: "ordertrackingpage__action-button-002", title: "Back to tracking", "aria-label": "Back", children: _jsx("svg", { className: "ordertrackingpage__icon-002", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2.5, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 19l-7-7 7-7" }) }) }), _jsxs("div", { className: "ordertrackingpage__container-019", children: [_jsxs("div", { className: "ordertrackingpage__layout-037", children: [_jsx("span", { children: "MohallaShop 24x7 Support" }), _jsx("span", { className: "ordertrackingpage__status-badge-003" })] }), _jsxs("div", { className: "ordertrackingpage__container-033", children: ["Order #", data.orderNumber, " \u00B7 \u20B9", orderTotal] })] })] }), _jsx("div", { className: "ordertrackingpage__layout-012", children: _jsx("button", { type: "button", onClick: () => setIsSupportChatOpen(false), className: "ordertrackingpage__action-button-011", title: "Close Support", children: "\u2715" }) })] }), _jsxs("div", { className: "ordertrackingpage__container-034", children: [_jsx("div", { className: "ordertrackingpage__container-035", children: _jsxs("span", { className: "ordertrackingpage__status-badge-004", children: ["Order Support Session #", data.orderNumber] }) }), supportChatMessages.map((msg) => (_jsxs("div", { className: `ordertrackingpage__layout-034 ${msg.sender === "user" ? "ordertrackingpage__container-029" : "ordertrackingpage__container-030"}`, children: [msg.sender === "agent" && msg.agentName && (_jsxs("span", { className: "ordertrackingpage__text-021", children: [_jsx("span", { children: "\uD83D\uDC64" }), _jsxs("span", { children: [msg.agentName, " (Support Care)"] })] })), msg.sender === "bot" && (_jsxs("span", { className: "ordertrackingpage__text-022", children: [_jsx("span", { children: "\uD83E\uDD16" }), _jsx("span", { children: "MohallaShop Assistant" })] })), _jsxs("div", { className: `ordertrackingpage__container-036 ${msg.sender === "user"
                                            ? "ordertrackingpage__container-037"
                                            : "ordertrackingpage__card-005"}`, children: [msg.text, msg.showChatWithAgentButton && (_jsx("div", { className: "ordertrackingpage__container-038", children: _jsxs("button", { type: "button", onClick: handleConnectWithAgent, disabled: isConnectingAgent, className: "ordertrackingpage__action-button-012", children: [_jsx("span", { children: "\uD83D\uDCAC" }), _jsx("span", { children: isConnectingAgent ? "Connecting to Support Agent..." : "Chat with Agent" })] }) })), msg.showCancelActions && (_jsxs("div", { className: "ordertrackingpage__container-039", children: [_jsx("label", { className: "ordertrackingpage__field-label-005", children: "Select reason for cancellation:" }), [
                                                        "Delivery is taking too long",
                                                        "Placed order by mistake",
                                                        "Want to change items or address",
                                                        "Change of mind",
                                                    ].map((r) => (_jsxs("label", { className: `ordertrackingpage__field-label-006 ${cancelReason === r
                                                            ? "ordertrackingpage__field-label-003"
                                                            : "ordertrackingpage__field-label-004"}`, children: [_jsx("input", { type: "radio", name: "chat_order_cancel_reason", checked: cancelReason === r, onChange: () => setCancelReason(r), className: "ordertrackingpage__form-field-001" }), _jsx("span", { children: r })] }, r))), _jsx("div", { className: "ordertrackingpage__layout-038", children: _jsx("button", { type: "button", onClick: handleConfirmCancelOrder, disabled: isSubmittingSupport, className: "ordertrackingpage__danger-button-002", children: isSubmittingSupport ? "Cancelling Order..." : "Confirm & Cancel Order" }) })] }))] }), _jsx("span", { className: "ordertrackingpage__text-020", children: msg.time })] }, msg.id))), _jsxs("div", { className: "ordertrackingpage__container-040", children: [_jsx("span", { className: "ordertrackingpage__text-023", children: "Select your issue to proceed:" }), [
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
                                        return (_jsxs("div", { className: "ordertrackingpage__card-006", children: [_jsxs("button", { type: "button", onClick: () => setSelectedCategory(isCatSelected ? null : cat.category), className: "ordertrackingpage__primary-button-003", children: [_jsxs("div", { className: "ordertrackingpage__layout-027", children: [_jsx("span", { className: "ordertrackingpage__text-024", children: cat.icon }), _jsx("span", { className: "ordertrackingpage__text-025", children: cat.category })] }), _jsx("span", { className: "ordertrackingpage__text-026", children: isCatSelected ? "▲" : "▼" })] }), isCatSelected && (_jsx("div", { className: "ordertrackingpage__container-041 animate-fade-in", children: cat.subIssues.map((sub) => (_jsxs("button", { type: "button", onClick: () => handleSupportChatSelectIssue(cat.category, sub), disabled: isSubmittingSupport, className: `ordertrackingpage__action-button-013 ${sub === "Cancel Order"
                                                            ? "ordertrackingpage__danger-button-003"
                                                            : "ordertrackingpage__primary-button-004"}`, children: [_jsx("span", { children: sub }), _jsx("span", { className: "ordertrackingpage__text-027", children: "Select \u2192" })] }, sub))) }))] }, cat.category));
                                    })] })] }), _jsxs("form", { onSubmit: (e) => {
                            e.preventDefault();
                            handleSendCustomSupportMessage(supportChatInput);
                        }, className: "ordertrackingpage__form-002", children: [_jsx("input", { type: "text", value: supportChatInput, onChange: (e) => setSupportChatInput(e.target.value), placeholder: "Type your message to customer care...", className: "ordertrackingpage__form-field-003" }), _jsx("button", { type: "submit", className: "ordertrackingpage__action-button-014", children: "Send" })] })] })), isOnlinePaymentModalOpen && (_jsx("div", { className: "ordertrackingpage__overlay-001 animate-fade-in", children: _jsxs("div", { className: "ordertrackingpage__card-007 animate-scale-in", children: [_jsxs("div", { className: "ordertrackingpage__layout-026", children: [_jsxs("div", { className: "ordertrackingpage__layout-039", children: [_jsx("span", { className: "ordertrackingpage__text-019", children: "\uD83D\uDCB3" }), _jsxs("div", { children: [_jsxs("h3", { className: "ordertrackingpage__heading-008", children: ["Pay \u20B9", orderTotal, " Online"] }), _jsxs("p", { className: "ordertrackingpage__copy-008", children: ["Order #", data.orderNumber] })] })] }), _jsx("button", { type: "button", onClick: () => setIsOnlinePaymentModalOpen(false), className: "ordertrackingpage__action-button-006", children: "\u2715" })] }), _jsxs("div", { className: "ordertrackingpage__layout-040", children: [_jsx("button", { type: "button", onClick: () => setPaymentTab("apps"), className: `ordertrackingpage__action-button-015 ${paymentTab === "apps"
                                        ? "ordertrackingpage__action-button-016"
                                        : "ordertrackingpage__action-button-017"}`, children: "\u26A1 UPI Apps" }), _jsx("button", { type: "button", onClick: () => setPaymentTab("qr"), className: `ordertrackingpage__action-button-015 ${paymentTab === "qr"
                                        ? "ordertrackingpage__action-button-016"
                                        : "ordertrackingpage__action-button-017"}`, children: "\uD83D\uDCF1 Scan QR" })] }), paymentTab === "apps" ? (_jsxs("div", { className: "ordertrackingpage__container-042", children: [_jsxs("button", { type: "button", onClick: () => handlePayOnlineSubmit("phonepe"), disabled: isPayingOnline, className: "ordertrackingpage__primary-button-005", children: [_jsxs("div", { className: "ordertrackingpage__layout-039", children: [_jsx("span", { className: "ordertrackingpage__text-019", children: "\uD83D\uDFE3" }), _jsx("span", { className: "ordertrackingpage__text-025", children: "PhonePe" })] }), _jsxs("span", { className: "ordertrackingpage__text-028", children: ["Pay \u20B9", orderTotal, " \u2192"] })] }), _jsxs("button", { type: "button", onClick: () => handlePayOnlineSubmit("gpay"), disabled: isPayingOnline, className: "ordertrackingpage__action-button-018", children: [_jsxs("div", { className: "ordertrackingpage__layout-039", children: [_jsx("span", { className: "ordertrackingpage__text-019", children: "\uD83D\uDD35" }), _jsx("span", { className: "ordertrackingpage__text-025", children: "Google Pay" })] }), _jsxs("span", { className: "ordertrackingpage__text-029", children: ["Pay \u20B9", orderTotal, " \u2192"] })] }), _jsxs("button", { type: "button", onClick: () => handlePayOnlineSubmit("paytm"), disabled: isPayingOnline, className: "ordertrackingpage__action-button-019", children: [_jsxs("div", { className: "ordertrackingpage__layout-039", children: [_jsx("span", { className: "ordertrackingpage__text-019", children: "\uD83D\uDD37" }), _jsx("span", { className: "ordertrackingpage__text-025", children: "Paytm" })] }), _jsxs("span", { className: "ordertrackingpage__text-030", children: ["Pay \u20B9", orderTotal, " \u2192"] })] })] })) : (_jsxs("div", { className: "ordertrackingpage__container-043", children: [_jsx("div", { className: "ordertrackingpage__container-044", children: _jsx("img", { src: MERCHANT_UPI_CONFIG.qrImage, alt: "PhonePe QR Code", className: "ordertrackingpage__image-001" }) }), _jsxs("p", { className: "ordertrackingpage__copy-009", children: ["Scan with PhonePe, GPay, Paytm or any UPI App to pay \u20B9", orderTotal] })] })), _jsx("div", { className: "ordertrackingpage__container-045", children: _jsx("button", { type: "button", onClick: () => handlePayOnlineSubmit(), disabled: isPayingOnline, className: "ordertrackingpage__success-button-001", children: isPayingOnline ? (_jsx("span", { children: "Verifying Payment..." })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: "I Have Paid \u00B7 Confirm Payment" })] })) }) })] }) })), showInvoiceModal && data && (_jsx(OrderInvoiceGenerator, { order: {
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
                }, onClose: () => setShowInvoiceModal(false) }))] }));
}
