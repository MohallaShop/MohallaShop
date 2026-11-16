import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
// Web Audio API Ringtone / Chime Synthesizer
// Produces a realistic, pleasant chime tone without requiring external audio asset files
class ChimeSynthesizer {
    ctx = null;
    isPlaying = false;
    timer = null;
    initContext() {
        if (!this.ctx && typeof window !== "undefined") {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => { });
        }
    }
    // Play a 2-tone melodic doorbell/order ping
    playChime() {
        try {
            this.initContext();
            if (!this.ctx)
                return;
            const now = this.ctx.currentTime;
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain1 = this.ctx.createGain();
            const gain2 = this.ctx.createGain();
            // Tone 1: 587.33 Hz (D5)
            osc1.type = "sine";
            osc1.frequency.setValueAtTime(587.33, now);
            gain1.gain.setValueAtTime(0.28, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
            // Tone 2: 880.00 Hz (A5)
            osc2.type = "sine";
            osc2.frequency.setValueAtTime(880.0, now + 0.22);
            gain2.gain.setValueAtTime(0.32, now + 0.22);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
            osc1.connect(gain1);
            gain1.connect(this.ctx.destination);
            osc2.connect(gain2);
            gain2.connect(this.ctx.destination);
            osc1.start(now);
            osc1.stop(now + 0.6);
            osc2.start(now + 0.22);
            osc2.stop(now + 0.9);
        }
        catch (e) {
            console.warn("Audio chime error:", e);
        }
    }
    startRinging() {
        if (this.isPlaying)
            return;
        this.isPlaying = true;
        this.playChime();
        this.timer = setInterval(() => {
            this.playChime();
        }, 2400);
    }
    stopRinging() {
        this.isPlaying = false;
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
}
const chimeSynth = new ChimeSynthesizer();
export const OrderAlertManager = ({ orders, onViewOrder, shopName = "MohallaShop Store", shopLogo = "/images/1542838132-92c53300491e.jpg", }) => {
    // Screen 14: Incoming Full-Screen Ring Alert
    const [incomingAlert, setIncomingAlert] = useState(null);
    // Screen 13: Bottom-Sheet New Order Popup
    const [bottomSheetOrder, setBottomSheetOrder] = useState(null);
    // Track acknowledged order IDs to prevent duplicate ringing
    const acknowledgedOrdersRef = useRef(new Set());
    const initialLoadDoneRef = useRef(false);
    // Monitor incoming orders
    useEffect(() => {
        if (!orders || orders.length === 0)
            return;
        // On first load, record existing orders so we only alert for genuinely new ones
        if (!initialLoadDoneRef.current) {
            orders.forEach((o) => acknowledgedOrdersRef.current.add(o.id));
            initialLoadDoneRef.current = true;
            return;
        }
        // Check for genuinely new orders with status 'new' / 'pending'
        const newArrival = orders.find((o) => {
            if (acknowledgedOrdersRef.current.has(o.id))
                return false;
            const status = (o.order_status || o.status || "new").toLowerCase();
            return status === "new" || status === "pending" || status === "placed";
        });
        if (newArrival) {
            acknowledgedOrdersRef.current.add(newArrival.id);
            // Trigger Screen 14 (Full screen ring alert)
            setIncomingAlert(newArrival);
            chimeSynth.startRinging();
        }
    }, [orders]);
    // Clean up chime on unmount
    useEffect(() => {
        return () => {
            chimeSynth.stopRinging();
        };
    }, []);
    // Lock body scroll when alert is active
    useEffect(() => {
        if (incomingAlert || bottomSheetOrder) {
            document.body.style.overflow = "hidden";
        }
        else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [incomingAlert, bottomSheetOrder]);
    // Handle "View Order" from Screen 14 (Incoming Alert)
    const handleViewFromRingAlert = (order) => {
        chimeSynth.stopRinging();
        setIncomingAlert(null);
        onViewOrder(order);
    };
    // Handle "Ignore" from Screen 14 (Downgrades to compact Screen 13 bottom-sheet popup)
    const handleIgnoreRingAlert = (order) => {
        chimeSynth.stopRinging();
        setIncomingAlert(null);
        // Show Screen 13 bottom-sheet so seller still sees notification without ringing
        setBottomSheetOrder(order);
    };
    // Handle "View Order" from Screen 13 (Bottom Sheet)
    const handleViewFromBottomSheet = (order) => {
        setBottomSheetOrder(null);
        onViewOrder(order);
    };
    // Handle "Dismiss" (✕) from Screen 13 (Closes without altering order)
    const handleDismissBottomSheet = () => {
        setBottomSheetOrder(null);
    };
    // Parse items count & summary
    const getOrderSummary = (order) => {
        const rawItems = order.items;
        let itemsCount = 1;
        let summaryText = "Fresh Essentials";
        if (Array.isArray(rawItems) && rawItems.length > 0) {
            itemsCount = rawItems.reduce((acc, item) => acc + (item.quantity || item.qty || 1), 0);
            const firstTitle = rawItems[0]?.name || "Groceries";
            summaryText = rawItems.length > 1 ? `${firstTitle} + ${rawItems.length - 1} more items` : firstTitle;
        }
        const customer = order.customer_name || `Customer #${order.user_id || "78"}`;
        const orderNum = order.order_number || `#MS00${order.id || "125"}`;
        const total = Math.round(order.total || order.total_amount || 240);
        return { itemsCount, summaryText, customer, orderNum, total };
    };
    return (_jsxs(_Fragment, { children: [incomingAlert && (() => {
                const { itemsCount, summaryText, customer, orderNum, total } = getOrderSummary(incomingAlert);
                return (_jsxs("div", { className: "sellerorderalertmanager__overlay-001 animate-in fade-in", children: [_jsxs("div", { className: "sellerorderalertmanager__layout-001", children: [_jsxs("div", { className: "sellerorderalertmanager__layout-002", children: [_jsx("div", { className: "sellerorderalertmanager__layout-003", children: "M" }), _jsx("span", { className: "sellerorderalertmanager__text-001", children: "MohallaShop Merchant" })] }), _jsx("span", { className: "sellerorderalertmanager__status-badge-001", children: "LIVE ORDER" })] }), _jsxs("div", { className: "sellerorderalertmanager__layout-004", children: [_jsxs("div", { className: "sellerorderalertmanager__layout-005", children: [_jsx("div", { className: "sellerorderalertmanager__pill-001" }), _jsx("div", { className: "sellerorderalertmanager__pill-002" }), _jsx("div", { className: "sellerorderalertmanager__pill-003", children: _jsx("img", { src: shopLogo, alt: shopName, className: "sellerorderalertmanager__image-001" }) })] }), _jsxs("div", { children: [_jsx("h2", { className: "sellerorderalertmanager__heading-001", children: "New Order" }), _jsx("div", { className: "sellerorderalertmanager__container-001", children: orderNum }), _jsxs("div", { className: "sellerorderalertmanager__container-002", children: ["\u20B9", total, " \u2022 ", itemsCount, " ", itemsCount > 1 ? "Items" : "Item"] }), _jsxs("div", { className: "sellerorderalertmanager__container-003", children: ["From ", _jsx("strong", { className: "sellerorderalertmanager__strong-001", children: customer })] }), _jsx("div", { className: "sellerorderalertmanager__container-004", children: summaryText })] }), _jsx("div", { className: "sellerorderalertmanager__layout-006", children: [14, 24, 32, 18, 28, 36, 20, 32, 16, 26, 34, 18].map((h, i) => (_jsx("span", { style: { height: `${h}px` }, className: "sellerorderalertmanager__status-badge-002" }, i))) })] }), _jsxs("div", { className: "sellerorderalertmanager__layout-007", children: [_jsxs("div", { className: "sellerorderalertmanager__layout-008", children: [_jsx("button", { type: "button", onClick: () => handleIgnoreRingAlert(incomingAlert), className: "sellerorderalertmanager__danger-button-001", title: "Ignore Ringing", "aria-label": "Ignore", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.6, className: "sellerorderalertmanager__icon-001", children: _jsx("path", { d: "M18 6L6 18M6 6l12 12", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("span", { className: "sellerorderalertmanager__text-002", children: "Ignore" })] }), _jsxs("div", { className: "sellerorderalertmanager__layout-008", children: [_jsx("button", { type: "button", onClick: () => handleViewFromRingAlert(incomingAlert), className: "sellerorderalertmanager__success-button-001", title: "View Order", "aria-label": "View Order", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.8, className: "sellerorderalertmanager__icon-001", children: _jsx("path", { d: "M5 13l4 4L19 7", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("span", { className: "sellerorderalertmanager__text-003", children: "View Order" })] })] })] }));
            })(), bottomSheetOrder && !incomingAlert && (() => {
                const { itemsCount, customer, orderNum, total } = getOrderSummary(bottomSheetOrder);
                return (_jsx("div", { className: "sellerorderalertmanager__overlay-002 backdrop-blur-2xs animate-in fade-in", onClick: handleDismissBottomSheet, children: _jsxs("div", { className: "sellerorderalertmanager__card-001 animate-in slide-in-from-bottom", onClick: (e) => e.stopPropagation(), children: [_jsx("div", { className: "sellerorderalertmanager__pill-004" }), _jsx("button", { type: "button", onClick: handleDismissBottomSheet, className: "sellerorderalertmanager__action-button-001", title: "Dismiss", children: "\u2715" }), _jsx("div", { className: "sellerorderalertmanager__layout-009", children: "\uD83D\uDD14" }), _jsxs("div", { children: [_jsx("h3", { className: "sellerorderalertmanager__heading-002", children: "New Order Received!" }), _jsxs("div", { className: "sellerorderalertmanager__container-005", children: [orderNum, " \u2022 \u20B9", total] }), _jsxs("div", { className: "sellerorderalertmanager__container-006", children: [itemsCount, " ", itemsCount > 1 ? "Items" : "Item", " \u2022 From ", customer] })] }), _jsx("div", { className: "sellerorderalertmanager__container-007", children: _jsx("button", { type: "button", onClick: () => handleViewFromBottomSheet(bottomSheetOrder), className: "sellerorderalertmanager__action-button-002", children: "View Order" }) })] }) }));
            })()] }));
};
