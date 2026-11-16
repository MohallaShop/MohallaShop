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
            text: "Namaste! I am your delivery partner. I'm taking care of your order safely.",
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
        return (_jsxs("div", { className: "w-full max-w-lg mx-auto px-4 py-24 text-center animate-fade-in bg-[#F4F5F8] min-h-screen", children: [_jsx("div", { className: "w-12 h-12 border-4 border-[#5B21F5] border-t-transparent rounded-full animate-spin mx-auto mb-4" }), _jsx("h2", { className: "text-sm sm:text-base font-bold text-[#1A1A2E]", children: "Connecting to satellite GPS order tracking..." })] }));
    }
    if (error || !data) {
        return (_jsxs("div", { className: "w-full max-w-md mx-auto px-4 py-16 text-center animate-fade-in bg-[#F4F5F8] min-h-screen", children: [_jsx("div", { className: "text-4xl mb-4", children: "\u26A0\uFE0F" }), _jsx("h2", { className: "text-lg font-bold text-[#1A1A2E] mb-2", children: "Tracking Unavailable" }), _jsx("p", { className: "text-xs text-[#7C6FA0] mb-6", children: error || "Could not retrieve live tracking details." }), _jsx("button", { onClick: onBack, className: "px-6 py-2.5 bg-[#5B21F5] text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs", children: "\u2190 Go Back" })] }));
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
    return (_jsxs("div", { className: "w-full min-h-screen bg-[#F4F5F8] pt-[48px] sm:pt-[72px] lg:pt-[88px] pb-24 shadow-sm relative text-[#1A1A2E] animate-fade-in", children: [actionNotice && (_jsxs("div", { className: "fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-50 p-2.5 sm:p-3 rounded-2xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-xl animate-fade-in max-w-[90vw]", children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: actionNotice })] })), tipNotice && (_jsxs("div", { className: "fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-50 p-2.5 sm:p-3 rounded-2xl bg-[#5B21F5] text-white text-xs font-bold flex items-center gap-2 shadow-xl animate-fade-in max-w-[90vw]", children: [_jsx("span", { children: "\u2764\uFE0F" }), _jsx("span", { children: tipNotice })] })), _jsx("header", { className: "fixed top-0 left-0 right-0 w-full z-40 bg-[#180E38] sm:bg-gradient-to-r sm:from-[#180E38] sm:via-[#22124D] sm:to-[#180E38] text-white px-3 sm:px-8 py-1.5 sm:py-3.5 shadow-md select-none rounded-none border-b border-[#2A1B54]", children: _jsxs("div", { className: "w-full max-w-[1560px] mx-auto flex items-center justify-between gap-2", children: [_jsx("button", { type: "button", onClick: handleBack, className: "p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all cursor-pointer flex items-center justify-center shrink-0", title: "Go back", "aria-label": "Back", children: _jsx("svg", { className: "w-5 h-5 sm:w-6 sm:h-6", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2.5, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 19l-7-7 7-7" }) }) }), _jsxs("div", { className: "flex-1 text-center min-w-0 pr-4 sm:pr-0", children: [_jsx("div", { className: "text-[10px] sm:text-xs font-bold text-purple-300 uppercase tracking-wider truncate leading-tight", children: statusConfig.stage }), _jsx("h1", { className: "text-xs min-[360px]:text-sm sm:text-2xl font-black text-white tracking-tight leading-tight truncate pt-0.5", children: data.status === "out_for_delivery"
                                        ? `Arriving in ${data.estimatedDelivery || "5–10 minutes"}`
                                        : statusConfig.headline })] })] }) }), _jsx("main", { className: "w-full max-w-[1560px] mx-auto px-0 sm:px-6 lg:px-8 py-3 sm:py-6", children: _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-0 sm:gap-6 items-start", children: [_jsxs("div", { className: "lg:col-span-7 xl:col-span-8 space-y-0 sm:space-y-4", children: [_jsxs("div", { className: "w-full h-[210px] sm:h-[340px] lg:h-[420px] relative bg-[#E5E7EB] z-0 overflow-hidden rounded-none sm:rounded-2xl border-y sm:border border-slate-200/90 shadow-xs", children: [_jsx("div", { ref: mapContainerRef, className: "w-full h-full z-0" }), _jsxs("div", { className: "absolute top-3 right-3 z-[400] bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-[10px] font-black text-[#1A1A2E] shadow-sm border border-slate-200 flex items-center gap-1.5", children: [_jsx("span", { className: "w-2 h-2 rounded-full bg-emerald-500 animate-ping" }), _jsx("span", { children: "Live GPS" })] })] }), _jsxs("div", { className: "w-full bg-white p-4 rounded-none sm:rounded-2xl border-b border-x-0 sm:border border-slate-200/90 shadow-2xs mt-0", children: [_jsxs("div", { className: "flex items-start gap-3.5 min-w-0", children: [_jsx("div", { className: `w-10 h-10 rounded-xl ${isOrderPaid
                                                        ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                                        : "bg-purple-50 text-[#5B21F5] border border-purple-100"} flex items-center justify-center text-lg shrink-0`, children: isOrderPaid ? "✓" : "💳" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("h2", { className: "font-extrabold text-xs sm:text-sm text-[#1A1A2E] leading-snug", children: isOrderPaid
                                                                ? `Paid ₹${orderTotal} online via ${data.paymentMethod || "UPI"}`
                                                                : `Pay ₹${orderTotal} before or on delivery` }), _jsx("p", { className: "text-[11px] sm:text-xs text-[#7C6FA0] mt-0.5 leading-relaxed", children: isOrderPaid
                                                                ? "Payment verified. No cash needed upon delivery."
                                                                : `Please keep a change of ₹${orderTotal} handy or avoid the hassle by paying online.` })] })] }), !isOrderPaid && (_jsx("div", { className: "mt-3.5 pt-3 border-t border-slate-100 flex justify-center", children: _jsxs("button", { type: "button", onClick: () => {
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
                                                }, className: "w-full sm:w-auto sm:min-w-[280px] py-2.5 px-6 rounded-xl bg-gradient-to-r from-[#5B21F5] to-[#7938FF] hover:from-[#4E1AD8] hover:to-[#6C2DE8] active:scale-[0.98] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer", children: [_jsx("span", { children: "\uD83D\uDCB3" }), _jsx("span", { children: "Pay Online" }), _jsx("span", { className: "opacity-75", children: "\u00B7" }), _jsxs("span", { children: ["\u20B9", orderTotal] })] }) }))] }), !isShopConfirmed ? (
                                // STATE 1: SHOP CONFIRMATION PENDING (Square, Screen-Flush)
                                _jsxs("div", { className: "w-full bg-white px-4 py-4 border-b border-slate-200/90 shadow-2xs space-y-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-11 h-11 rounded-full bg-amber-50 border border-amber-200/60 flex items-center justify-center text-xl shrink-0", children: "\u23F3" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("h3", { className: "font-black text-xs sm:text-sm text-[#1A1A2E] truncate", children: ["Order received by ", data.shop?.name || "Merchant Store"] }), _jsx("p", { className: "text-[11px] text-[#7C6FA0] mt-0.5", children: "Waiting for shopkeeper confirmation (~1\u20132 mins)" })] })] }), _jsxs("div", { className: "p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/50 text-xs font-semibold text-amber-900 flex items-center gap-2", children: [_jsx("span", { className: "text-sm shrink-0", children: "\uD83D\uDCAC" }), _jsx("span", { className: "leading-relaxed", children: "\"Your order has reached the store. Shopkeeper will confirm and start packing soon.\"" })] })] })) : !isRiderAssigned ? (
                                // STATE 2: SHOP CONFIRMED, SEARCHING FOR DELIVERY PARTNER (Square, Screen-Flush)
                                _jsxs("div", { className: "w-full bg-white px-4 py-4 border-b border-slate-200/90 shadow-2xs space-y-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-11 h-11 rounded-full bg-purple-50 border border-purple-200/60 flex items-center justify-center text-xl shrink-0", children: _jsx("span", { className: "inline-block animate-bounce", children: "\uD83D\uDEF5" }) }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("h3", { className: "font-black text-xs sm:text-sm text-[#1A1A2E] truncate", children: "Finding your delivery partner" }), _jsx("p", { className: "text-[11px] text-[#7C6FA0] mt-0.5", children: "Assigning the fastest delivery partner near store..." })] })] }), _jsxs("div", { className: "p-2.5 rounded-xl bg-purple-50/70 border border-purple-200/50 text-xs font-semibold text-[#5B21F5] flex items-center gap-2", children: [_jsx("span", { className: "text-sm shrink-0", children: "\uD83D\uDCAC" }), _jsx("span", { className: "leading-relaxed", children: "\"Store confirmed your order! Searching nearby delivery partner fleet for pickup...\"" })] })] })) : (
                                // STATE 3: RIDER ASSIGNED WITH CALL & CHAT ACTIONS (Square, Screen-Flush)
                                _jsxs("div", { className: "w-full bg-white px-4 py-4 border-b border-slate-200/90 shadow-2xs space-y-3.5 transition-all", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [_jsx("div", { className: "w-11 h-11 rounded-full bg-gradient-to-tr from-purple-100 to-indigo-50 border border-purple-300/40 flex items-center justify-center text-2xl shrink-0", children: "\uD83D\uDEF5" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("h3", { className: "font-black text-xs sm:text-sm text-[#1A1A2E] truncate", children: ["I'm ", data.rider.name.toUpperCase(), ", your delivery partner"] }), _jsxs("div", { className: "text-[10px] sm:text-[11px] text-[#7C6FA0] mt-0.5", children: [distanceText, " \u00B7 ", data.rider.vehicle || "Motorcycle"] })] })] }), _jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [_jsx("a", { href: `tel:${data.rider.phone || "+916263266817"}`, className: "w-9 h-9 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center justify-center text-sm font-bold shadow-2xs transition-all cursor-pointer", title: "Call delivery partner", "aria-label": "Call delivery partner", children: "\uD83D\uDCDE" }), _jsx("button", { type: "button", onClick: () => setIsRiderChatOpen(true), className: "w-9 h-9 rounded-full bg-purple-50 hover:bg-purple-100 text-[#5B21F5] border border-purple-200 flex items-center justify-center text-sm font-bold shadow-2xs transition-all cursor-pointer", title: "Chat with delivery partner", "aria-label": "Chat with delivery partner", children: "\uD83D\uDCAC" })] })] }), _jsxs("div", { className: "p-2.5 rounded-xl bg-[#F0FDF4] border border-[#DCFCE7] text-xs font-semibold text-[#166534] flex items-center gap-2", children: [_jsx("span", { className: "text-base shrink-0", children: "\uD83D\uDCAC" }), _jsxs("span", { className: "leading-relaxed", children: ["\"", statusConfig.riderStatusText, "\""] })] }), _jsxs("div", { className: "pt-2 border-t border-slate-100 space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("span", { className: "text-xs font-extrabold text-[#1A1A2E] block", children: "Delivering happiness at your doorstep!" }), _jsx("span", { className: "text-[11px] text-[#7C6FA0] block", children: "Thank them by leaving a tip" })] }), _jsx("span", { className: "text-2xl", children: "\uD83D\uDEF5" })] }), _jsx("div", { className: "flex items-center gap-2 overflow-x-auto py-1", children: [
                                                        { label: "₹20", emoji: "😊", amount: 20 },
                                                        { label: "₹30", emoji: "😃", amount: 30 },
                                                        { label: "₹50", emoji: "🤩", amount: 50 },
                                                        { label: "Other", emoji: "🎁", amount: 100 },
                                                    ].map((chip) => {
                                                        const isSelected = selectedTip === chip.amount;
                                                        return (_jsxs("button", { type: "button", onClick: () => handleSelectTip(chip.amount), className: `px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${isSelected
                                                                ? "bg-[#5B21F5] text-white border-[#5B21F5] scale-105"
                                                                : "bg-[#FAF9FF] text-[#1A1A2E] border-slate-200 hover:border-purple-300"}`, children: [_jsx("span", { children: chip.emoji }), _jsx("span", { children: chip.label })] }, chip.label));
                                                    }) })] })] })), data.delivery_otp && data.status !== "delivered" && data.status !== "cancelled" && (_jsxs("div", { className: "mx-3 mt-2.5 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/60 shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex items-center justify-between gap-3", children: [_jsxs("div", { className: "flex items-center gap-3 min-w-0", children: [_jsx("div", { className: "w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-lg shrink-0", children: "\uD83D\uDD10" }), _jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "text-xs font-black text-amber-900", children: "Doorstep Verification OTP" }), _jsx("p", { className: "text-[11px] text-amber-700/90 mt-0.5", children: "Share this code with your delivery partner upon arrival." })] })] }), _jsx("div", { className: "px-3.5 py-1.5 bg-white rounded-xl border border-amber-300 shadow-2xs font-mono font-black text-lg text-[#5B21F5] tracking-widest shrink-0", children: data.delivery_otp })] }))] }), _jsxs("div", { className: "lg:col-span-5 xl:col-span-4 space-y-3 sm:space-y-4 px-3 sm:px-0 pt-3 sm:pt-0", children: [_jsx("div", { className: "rounded-2xl bg-white shadow-2xs border border-slate-200/90 overflow-hidden", children: _jsxs("div", { onClick: () => setShowInvoiceModal(true), className: "p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAF9FF] transition-colors", children: [_jsxs("div", { className: "flex items-center gap-3 min-w-0 flex-1", children: [_jsx("div", { className: "w-9 h-9 rounded-xl bg-purple-50 text-[#5B21F5] flex items-center justify-center text-lg font-bold shrink-0 border border-purple-100", children: "\uD83E\uDDFE" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("h3", { className: "font-extrabold text-xs sm:text-sm text-[#1A1A2E] truncate", children: "Download Tax Invoice" }), _jsx("p", { className: "text-[11px] text-[#7C6FA0] truncate mt-0.5", children: "Official store receipt with GST & bill breakdown" })] })] }), _jsx("span", { className: "text-xs font-bold text-[#5B21F5] bg-purple-50 border border-purple-100 px-2.5 py-1 rounded-lg shrink-0", children: "Download \u2192" })] }) }), _jsx("div", { className: "rounded-2xl bg-white shadow-2xs border border-slate-200/90 overflow-hidden", children: _jsxs("div", { onClick: () => setIsSupportChatOpen(true), className: "p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAF9FF] transition-colors", children: [_jsxs("div", { className: "flex items-center gap-3 min-w-0 flex-1", children: [_jsx("div", { className: "w-9 h-9 rounded-xl bg-purple-50 text-[#5B21F5] flex items-center justify-center text-lg font-bold shrink-0", children: "\uD83C\uDFA7" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("h3", { className: "font-extrabold text-xs sm:text-sm text-[#1A1A2E] truncate", children: "Need help with this order?" }), _jsx("p", { className: "text-[11px] text-[#7C6FA0] truncate", children: "Connect with customer care, report issues or call support" })] })] }), _jsx("span", { className: "text-xs font-bold text-[#5B21F5] bg-purple-50 border border-purple-100 px-2.5 py-1 rounded-lg shrink-0", children: "Get Help \u2192" })] }) }), _jsxs("div", { className: "rounded-2xl bg-white shadow-2xs border border-slate-200/90 overflow-hidden", children: [_jsxs("div", { className: "p-4 flex items-center gap-3 border-b border-[#F0EEFF]", children: [_jsx("span", { className: "text-base shrink-0", children: "\uD83D\uDCE6" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("h3", { className: "font-extrabold text-xs sm:text-sm text-[#1A1A2E] truncate", children: "Order Items & Details" }), _jsxs("p", { className: "text-[11px] text-[#7C6FA0] truncate", children: ["Order #", data.orderNumber, " \u00B7 ", data.items?.length || 1, " item(s) \u00B7 \u20B9", orderTotal] })] })] }), _jsxs("div", { className: "p-4 bg-[#FAF9FF] space-y-3 text-xs", children: [_jsxs("div", { className: "space-y-2 max-h-56 overflow-y-auto pr-1", children: [data.items && data.items.length > 0 ? (data.items.map((it, idx) => (_jsxs("div", { className: "flex items-center justify-between py-1 border-b border-gray-100 last:border-none", children: [_jsxs("span", { className: "text-[#1A1A2E] font-medium truncate max-w-[220px]", children: [it.quantity, "x ", it.product_name] }), _jsxs("span", { className: "font-bold text-[#0F172A] shrink-0", children: ["\u20B9", Number(it.price) * Number(it.quantity)] })] }, idx)))) : (_jsx("div", { className: "text-xs text-[#7C6FA0]", children: "Daily grocery essentials packed fresh." })), _jsxs("div", { className: "flex items-center justify-between pt-2.5 mt-2 border-t border-slate-200/90 font-bold text-xs sm:text-sm text-[#1A1A2E]", children: [_jsx("span", { className: "font-extrabold", children: "Total Amount" }), _jsxs("span", { className: "font-black text-[#5B21F5] text-sm sm:text-base", children: ["\u20B9", orderTotal] })] })] }), _jsxs("div", { className: "pt-2 border-t border-[#F0EEFF] space-y-2.5 text-xs", children: [_jsxs("div", { className: "flex items-start gap-2", children: [_jsx("span", { className: "text-sm shrink-0", children: "\uD83C\uDFEA" }), _jsxs("div", { className: "min-w-0", children: [_jsx("span", { className: "font-bold text-[#1A1A2E] block truncate", children: data.shop?.name || "Merchant Store" }), _jsx("span", { className: "text-[11px] text-[#7C6FA0] block truncate", children: data.shop?.address || "Store dispatch point" })] })] }), _jsxs("div", { className: "flex items-start gap-2", children: [_jsx("span", { className: "text-sm shrink-0 mt-0.5", children: "\uD83C\uDFE0" }), _jsxs("div", { className: "min-w-0", children: [_jsx("span", { className: "font-bold text-[#1A1A2E] block", children: "Your Delivery Address" }), _jsx("span", { className: "text-[11px] text-[#7C6FA0] block leading-relaxed mt-0.5", children: (() => {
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
                                                                            })() })] })] })] })] })] })] })] }) }), isCancelConfirmOpen && (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in", children: _jsxs("div", { className: "bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-red-200 space-y-4 animate-scale-in", children: [_jsxs("div", { className: "flex items-center justify-between pb-2 border-b border-gray-100", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-xl", children: "\u26A0\uFE0F" }), _jsx("h3", { className: "font-black text-sm text-red-600", children: "Cancel this Order?" })] }), _jsx("button", { type: "button", onClick: () => setIsCancelConfirmOpen(false), className: "w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center text-xs font-bold cursor-pointer", children: "\u2715" })] }), _jsxs("p", { className: "text-xs text-[#7C6FA0] leading-relaxed", children: ["Order #", data.orderNumber, " will be cancelled immediately and your refund will be credited back to your original payment method."] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "text-[11px] font-bold text-[#7C6FA0] uppercase tracking-wider block", children: "Select reason for cancellation:" }), [
                                    "Delivery is taking too long",
                                    "Placed order by mistake",
                                    "Want to change items or address",
                                    "Change of mind",
                                ].map((r) => (_jsxs("label", { className: `flex items-center gap-2 p-2 rounded-xl border text-xs cursor-pointer transition-colors ${cancelReason === r
                                        ? "border-[#5B21F5] bg-purple-50 text-[#5B21F5] font-bold"
                                        : "border-gray-200 bg-white text-[#1A1A2E]"}`, children: [_jsx("input", { type: "radio", name: "order_cancel_reason", checked: cancelReason === r, onChange: () => setCancelReason(r), className: "accent-[#5B21F5]" }), _jsx("span", { children: r })] }, r)))] }), _jsxs("div", { className: "flex items-center gap-2 pt-2", children: [_jsx("button", { type: "button", onClick: () => setIsCancelConfirmOpen(false), className: "flex-1 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#7C6FA0] hover:bg-gray-50 cursor-pointer", children: "Keep Order" }), _jsx("button", { type: "button", onClick: handleConfirmCancelOrder, disabled: isSubmittingSupport, className: "flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 transition-colors", children: isSubmittingSupport ? "Cancelling..." : "Confirm Cancel" })] })] }) })), isRiderChatOpen && (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in", children: _jsxs("div", { className: "bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl flex flex-col h-[500px] animate-scale-in", children: [_jsxs("div", { className: "p-4 bg-gradient-to-r from-[#170E38] via-[#24124F] to-[#170E38] text-white flex items-center justify-between shrink-0", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl font-bold", children: "\uD83D\uDEF5" }), _jsxs("div", { children: [_jsxs("div", { className: "font-bold text-sm flex items-center gap-1.5", children: [_jsx("span", { children: data.rider?.name || "Delivery Partner" }), _jsx("span", { className: "w-2 h-2 rounded-full bg-emerald-400" })] }), _jsxs("div", { className: "text-[11px] text-purple-200", children: ["Live Chat \u00B7 ", data.rider?.vehicle || "Motorcycle"] })] })] }), _jsx("button", { type: "button", onClick: () => setIsRiderChatOpen(false), className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white text-sm font-bold cursor-pointer", children: "\u2715" })] }), _jsx("div", { className: "p-2.5 bg-[#FAF9FF] border-b border-[#E4E0F5] overflow-x-auto flex gap-1.5 shrink-0", children: [
                                "Leave at door 🚪",
                                "Don't ring bell 🔕",
                                "Call when you reach 📞",
                                "I am outside 👍",
                            ].map((chip) => (_jsx("button", { type: "button", onClick: () => handleSendRiderMessage(chip), className: "px-2.5 py-1 bg-white hover:bg-[#EDE9FE] border border-[#DDD6FE] text-[#5B21F5] rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors shrink-0", children: chip }, chip))) }), _jsx("div", { className: "flex-1 p-4 overflow-y-auto space-y-3 bg-[#F8F7FF]", children: riderMessages.map((msg, i) => (_jsxs("div", { className: `flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`, children: [_jsx("div", { className: `max-w-[80%] px-3.5 py-2 rounded-2xl text-xs font-medium ${msg.sender === "user"
                                            ? "bg-[#5B21F5] text-white rounded-br-xs"
                                            : "bg-white text-[#1A1A2E] border border-[#E4E0F5] rounded-bl-xs shadow-2xs"}`, children: msg.text }), _jsx("span", { className: "text-[9px] text-[#7C6FA0] mt-0.5 px-1", children: msg.time })] }, i))) }), _jsxs("form", { onSubmit: (e) => {
                                e.preventDefault();
                                handleSendRiderMessage(riderChatInput);
                            }, className: "p-3 bg-white border-t border-[#E4E0F5] flex items-center gap-2 shrink-0", children: [_jsx("input", { type: "text", value: riderChatInput, onChange: (e) => setRiderChatInput(e.target.value), placeholder: "Type a message to rider...", className: "flex-1 px-3.5 py-2.5 text-xs bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl focus:outline-none focus:border-[#5B21F5]" }), _jsx("button", { type: "submit", className: "px-4 py-2.5 bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-colors", children: "Send" })] })] }) })), isSupportChatOpen && (_jsxs("div", { className: "fixed inset-0 z-50 bg-[#F4F5F8] flex flex-col max-w-lg mx-auto w-full h-full shadow-2xl animate-fade-in text-[#1A1A2E]", children: [_jsxs("div", { className: "bg-gradient-to-r from-[#170E38] via-[#24124F] to-[#170E38] text-white p-3.5 flex items-center justify-between shrink-0 shadow-md", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx("button", { type: "button", onClick: () => setIsSupportChatOpen(false), className: "p-1 -ml-1 text-white hover:opacity-80 active:scale-95 transition-all cursor-pointer flex items-center justify-center shrink-0", title: "Back to tracking", "aria-label": "Back", children: _jsx("svg", { className: "w-6 h-6", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2.5, children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 19l-7-7 7-7" }) }) }), _jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "font-extrabold text-sm flex items-center gap-1.5 truncate", children: [_jsx("span", { children: "MohallaShop 24x7 Support" }), _jsx("span", { className: "w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" })] }), _jsxs("div", { className: "text-[11px] text-purple-200 truncate", children: ["Order #", data.orderNumber, " \u00B7 \u20B9", orderTotal] })] })] }), _jsx("div", { className: "flex items-center gap-2 shrink-0", children: _jsx("button", { type: "button", onClick: () => setIsSupportChatOpen(false), className: "w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-xs font-bold cursor-pointer", title: "Close Support", children: "\u2715" }) })] }), _jsxs("div", { className: "flex-1 p-3.5 overflow-y-auto space-y-3 bg-[#F4F5F8]", children: [_jsx("div", { className: "text-center my-1", children: _jsxs("span", { className: "text-[10px] font-bold text-[#7C6FA0] bg-white/80 px-2.5 py-0.5 rounded-full border border-slate-200", children: ["Order Support Session #", data.orderNumber] }) }), supportChatMessages.map((msg) => (_jsxs("div", { className: `flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`, children: [msg.sender === "agent" && msg.agentName && (_jsxs("span", { className: "text-[10px] font-bold text-[#5B21F5] mb-0.5 px-1 flex items-center gap-1", children: [_jsx("span", { children: "\uD83D\uDC64" }), _jsxs("span", { children: [msg.agentName, " (Support Care)"] })] })), msg.sender === "bot" && (_jsxs("span", { className: "text-[10px] font-bold text-slate-500 mb-0.5 px-1 flex items-center gap-1", children: [_jsx("span", { children: "\uD83E\uDD16" }), _jsx("span", { children: "MohallaShop Assistant" })] })), _jsxs("div", { className: `max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${msg.sender === "user"
                                            ? "bg-[#5B21F5] text-white rounded-br-xs shadow-xs"
                                            : "bg-white text-[#1A1A2E] border border-slate-200 rounded-bl-xs shadow-2xs"}`, children: [msg.text, msg.showChatWithAgentButton && (_jsx("div", { className: "mt-2.5 pt-2 border-t border-slate-100", children: _jsxs("button", { type: "button", onClick: handleConnectWithAgent, disabled: isConnectingAgent, className: "w-full py-2.5 px-3 bg-gradient-to-r from-[#5B21F5] to-[#7C3AED] hover:from-[#4E1AD8] hover:to-[#6C2DE8] text-white rounded-xl text-xs font-bold shadow-md shadow-[#5B21F5]/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-60", children: [_jsx("span", { children: "\uD83D\uDCAC" }), _jsx("span", { children: isConnectingAgent ? "Connecting to Support Agent..." : "Chat with Agent" })] }) })), msg.showCancelActions && (_jsxs("div", { className: "mt-3 pt-2.5 border-t border-slate-200 space-y-2", children: [_jsx("label", { className: "text-[11px] font-bold text-slate-600 block", children: "Select reason for cancellation:" }), [
                                                        "Delivery is taking too long",
                                                        "Placed order by mistake",
                                                        "Want to change items or address",
                                                        "Change of mind",
                                                    ].map((r) => (_jsxs("label", { className: `flex items-center gap-2 p-1.5 rounded-lg border text-[11px] cursor-pointer transition-colors ${cancelReason === r
                                                            ? "border-[#5B21F5] bg-purple-50 text-[#5B21F5] font-bold"
                                                            : "border-gray-200 bg-white text-[#1A1A2E]"}`, children: [_jsx("input", { type: "radio", name: "chat_order_cancel_reason", checked: cancelReason === r, onChange: () => setCancelReason(r), className: "accent-[#5B21F5]" }), _jsx("span", { children: r })] }, r))), _jsx("div", { className: "flex items-center gap-2 pt-1", children: _jsx("button", { type: "button", onClick: handleConfirmCancelOrder, disabled: isSubmittingSupport, className: "w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 transition-colors", children: isSubmittingSupport ? "Cancelling Order..." : "Confirm & Cancel Order" }) })] }))] }), _jsx("span", { className: "text-[9px] text-[#7C6FA0] mt-0.5 px-1", children: msg.time })] }, msg.id))), _jsxs("div", { className: "pt-2 space-y-2", children: [_jsx("span", { className: "text-[11px] font-bold text-slate-600 block px-1", children: "Select your issue to proceed:" }), [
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
                                        return (_jsxs("div", { className: "rounded-xl border border-purple-200/60 bg-white overflow-hidden shadow-2xs", children: [_jsxs("button", { type: "button", onClick: () => setSelectedCategory(isCatSelected ? null : cat.category), className: "w-full p-2.5 flex items-center justify-between text-left hover:bg-purple-50/50 transition-colors cursor-pointer", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-base", children: cat.icon }), _jsx("span", { className: "text-xs font-bold text-[#1A1A2E]", children: cat.category })] }), _jsx("span", { className: "text-xs text-[#7C6FA0]", children: isCatSelected ? "▲" : "▼" })] }), isCatSelected && (_jsx("div", { className: "p-2.5 bg-slate-50/80 border-t border-slate-100 space-y-1.5 animate-fade-in", children: cat.subIssues.map((sub) => (_jsxs("button", { type: "button", onClick: () => handleSupportChatSelectIssue(cat.category, sub), disabled: isSubmittingSupport, className: `w-full p-2 rounded-lg text-left text-xs font-medium flex items-center justify-between transition-all cursor-pointer ${sub === "Cancel Order"
                                                            ? "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 font-bold"
                                                            : "bg-white text-[#1A1A2E] border border-slate-200 hover:border-purple-300"}`, children: [_jsx("span", { children: sub }), _jsx("span", { className: "text-[10px] text-slate-400", children: "Select \u2192" })] }, sub))) }))] }, cat.category));
                                    })] })] }), _jsxs("form", { onSubmit: (e) => {
                            e.preventDefault();
                            handleSendCustomSupportMessage(supportChatInput);
                        }, className: "p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0 shadow-lg", children: [_jsx("input", { type: "text", value: supportChatInput, onChange: (e) => setSupportChatInput(e.target.value), placeholder: "Type your message to customer care...", className: "flex-1 px-3.5 py-2.5 text-xs bg-[#FAF9FF] border border-slate-200 rounded-xl focus:outline-none focus:border-[#5B21F5]" }), _jsx("button", { type: "submit", className: "px-4 py-2.5 bg-[#5B21F5] hover:bg-[#4A17D4] text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs transition-colors shrink-0", children: "Send" })] })] })), isOnlinePaymentModalOpen && (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in", children: _jsxs("div", { className: "bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-purple-200 space-y-4 animate-scale-in text-[#1A1A2E]", children: [_jsxs("div", { className: "flex items-center justify-between pb-2 border-b border-gray-100", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("span", { className: "text-xl", children: "\uD83D\uDCB3" }), _jsxs("div", { children: [_jsxs("h3", { className: "font-extrabold text-sm text-[#1A1A2E]", children: ["Pay \u20B9", orderTotal, " Online"] }), _jsxs("p", { className: "text-[10px] text-[#7C6FA0]", children: ["Order #", data.orderNumber] })] })] }), _jsx("button", { type: "button", onClick: () => setIsOnlinePaymentModalOpen(false), className: "w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center text-xs font-bold cursor-pointer", children: "\u2715" })] }), _jsxs("div", { className: "flex rounded-xl bg-slate-100 p-1 text-xs font-bold", children: [_jsx("button", { type: "button", onClick: () => setPaymentTab("apps"), className: `flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${paymentTab === "apps"
                                        ? "bg-[#5B21F5] text-white shadow-2xs"
                                        : "text-slate-600 hover:text-black"}`, children: "\u26A1 UPI Apps" }), _jsx("button", { type: "button", onClick: () => setPaymentTab("qr"), className: `flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${paymentTab === "qr"
                                        ? "bg-[#5B21F5] text-white shadow-2xs"
                                        : "text-slate-600 hover:text-black"}`, children: "\uD83D\uDCF1 Scan QR" })] }), paymentTab === "apps" ? (_jsxs("div", { className: "space-y-2", children: [_jsxs("button", { type: "button", onClick: () => handlePayOnlineSubmit("phonepe"), disabled: isPayingOnline, className: "w-full p-2.5 rounded-xl border border-purple-200 hover:border-[#5B21F5] bg-purple-50/50 hover:bg-purple-50 flex items-center justify-between cursor-pointer transition-all", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("span", { className: "text-xl", children: "\uD83D\uDFE3" }), _jsx("span", { className: "text-xs font-bold text-[#1A1A2E]", children: "PhonePe" })] }), _jsxs("span", { className: "text-xs font-bold text-[#5B21F5]", children: ["Pay \u20B9", orderTotal, " \u2192"] })] }), _jsxs("button", { type: "button", onClick: () => handlePayOnlineSubmit("gpay"), disabled: isPayingOnline, className: "w-full p-2.5 rounded-xl border border-blue-200 hover:border-blue-500 bg-blue-50/50 hover:bg-blue-50 flex items-center justify-between cursor-pointer transition-all", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("span", { className: "text-xl", children: "\uD83D\uDD35" }), _jsx("span", { className: "text-xs font-bold text-[#1A1A2E]", children: "Google Pay" })] }), _jsxs("span", { className: "text-xs font-bold text-blue-600", children: ["Pay \u20B9", orderTotal, " \u2192"] })] }), _jsxs("button", { type: "button", onClick: () => handlePayOnlineSubmit("paytm"), disabled: isPayingOnline, className: "w-full p-2.5 rounded-xl border border-cyan-200 hover:border-cyan-500 bg-cyan-50/50 hover:bg-cyan-50 flex items-center justify-between cursor-pointer transition-all", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("span", { className: "text-xl", children: "\uD83D\uDD37" }), _jsx("span", { className: "text-xs font-bold text-[#1A1A2E]", children: "Paytm" })] }), _jsxs("span", { className: "text-xs font-bold text-cyan-700", children: ["Pay \u20B9", orderTotal, " \u2192"] })] })] })) : (_jsxs("div", { className: "text-center py-2 space-y-2", children: [_jsx("div", { className: "inline-block p-2 bg-white rounded-2xl border-2 border-[#5B21F5]/30 shadow-md", children: _jsx("img", { src: MERCHANT_UPI_CONFIG.qrImage, alt: "PhonePe QR Code", className: "w-44 h-44 object-contain mx-auto rounded-lg" }) }), _jsxs("p", { className: "text-[11px] text-[#7C6FA0]", children: ["Scan with PhonePe, GPay, Paytm or any UPI App to pay \u20B9", orderTotal] })] })), _jsx("div", { className: "pt-2 border-t border-slate-100", children: _jsx("button", { type: "button", onClick: () => handlePayOnlineSubmit(), disabled: isPayingOnline, className: "w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-600/25 cursor-pointer disabled:opacity-50 transition-all", children: isPayingOnline ? (_jsx("span", { children: "Verifying Payment..." })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "\u2713" }), _jsx("span", { children: "I Have Paid \u00B7 Confirm Payment" })] })) }) })] }) })), showInvoiceModal && data && (_jsx(OrderInvoiceGenerator, { order: {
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
