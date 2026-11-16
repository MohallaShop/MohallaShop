import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Bike, Power, MapPin, TrendingUp, Wallet, Package, AlertCircle, ArrowRight, RefreshCw, Sparkles, Hexagon, Radio, CheckCircle2, } from "lucide-react";
import { toggleRiderOnline, triggerRiderSos, acceptDeliveryOffer, declineDeliveryOffer } from "@/lib/riderApi";
export const RiderDashboard = ({ rider, activeDelivery, offers, gpsStatus, onUpdateRider, onNavigateTab, onRefresh, }) => {
    const [togglingOnline, setTogglingOnline] = useState(false);
    const [toggleError, setToggleError] = useState(null);
    const [showOfflineConfirm, setShowOfflineConfirm] = useState(false);
    // Incoming offer pop-up state (Blinkit/Zomato dispatch experience)
    const [incomingOffer, setIncomingOffer] = useState(null);
    const [offerCountdown, setOfferCountdown] = useState(30);
    const [acceptingOffer, setAcceptingOffer] = useState(false);
    // Check for incoming offer when online and not in active trip
    useEffect(() => {
        if (rider.is_online && !activeDelivery && offers.length > 0 && !incomingOffer) {
            setIncomingOffer(offers[0]);
            setOfferCountdown(30);
        }
    }, [rider.is_online, activeDelivery, offers, incomingOffer]);
    // Countdown timer for incoming offer
    useEffect(() => {
        if (!incomingOffer)
            return;
        const interval = setInterval(() => {
            setOfferCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setIncomingOffer(null);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [incomingOffer]);
    const handleToggleOnline = async (targetOnline) => {
        setToggleError(null);
        if (targetOnline && rider.kyc_status !== "approved") {
            setToggleError(`Cannot go online. Your KYC is currently "${rider.kyc_status}". Complete verification to activate.`);
            return;
        }
        setTogglingOnline(true);
        try {
            const res = await toggleRiderOnline(targetOnline);
            if (res.success && res.is_online !== undefined) {
                onUpdateRider({ ...rider, is_online: res.is_online });
            }
            else {
                setToggleError(res.error || "Failed to update online status.");
            }
        }
        catch {
            setToggleError("Network error changing availability.");
        }
        finally {
            setTogglingOnline(false);
            setShowOfflineConfirm(false);
        }
    };
    const handleAcceptIncomingOffer = async () => {
        if (!incomingOffer)
            return;
        setAcceptingOffer(true);
        try {
            const res = await acceptDeliveryOffer(incomingOffer.orderId);
            if (res.success) {
                setIncomingOffer(null);
                onRefresh();
                onNavigateTab("active");
            }
            else {
                setToggleError(res.error || "Offer was accepted by another nearby rider.");
                setIncomingOffer(null);
                onRefresh();
            }
        }
        catch {
            setToggleError("Network error accepting offer.");
        }
        finally {
            setAcceptingOffer(false);
        }
    };
    const handleDeclineIncomingOffer = async () => {
        if (!incomingOffer)
            return;
        await declineDeliveryOffer(incomingOffer.orderId);
        setIncomingOffer(null);
    };
    const handleSos = async () => {
        if (confirm("Send urgent EMERGENCY SOS alert with your GPS coordinates to MohallaShop Control Room?")) {
            const res = await triggerRiderSos(gpsStatus.lat && gpsStatus.lng ? { latitude: gpsStatus.lat, longitude: gpsStatus.lng } : undefined);
            if (res.success) {
                alert("EMERGENCY SOS DISPATCHED! MohallaShop Fleet Control has received your location.");
            }
        }
    };
    // Safe H3 cell identifier display
    const currentHexCell = gpsStatus.h3Cell || rider.h3_index || "886194204ffffff";
    return (_jsxs("div", { className: "riderriderdashboard__container-001", children: [_jsxs("div", { className: `riderriderdashboard__container-002 ${rider.is_online
                    ? "riderriderdashboard__container-003"
                    : "riderriderdashboard__container-004"}`, children: [_jsxs("div", { className: "riderriderdashboard__layout-001", children: [_jsxs("div", { className: "riderriderdashboard__layout-002", children: [_jsx("span", { className: `riderriderdashboard__status-badge-001 ${rider.is_online ? "riderriderdashboard__text-001" : "riderriderdashboard__text-002"}` }), _jsxs("div", { children: [_jsx("p", { className: "riderriderdashboard__copy-001", children: rider.is_online ? "Duty Status: ONLINE" : "Duty Status: OFFLINE" }), _jsx("h2", { className: "riderriderdashboard__heading-001", children: rider.is_online ? "Receiving Nearby Orders" : "You are Currently Off-Duty" })] })] }), _jsxs("button", { type: "button", disabled: togglingOnline, onClick: () => {
                                    if (rider.is_online) {
                                        setShowOfflineConfirm(true);
                                    }
                                    else {
                                        handleToggleOnline(true);
                                    }
                                }, className: `riderriderdashboard__action-button-001 ${rider.is_online
                                    ? "riderriderdashboard__success-button-001"
                                    : "riderriderdashboard__action-button-002"}`, children: [togglingOnline ? (_jsx(RefreshCw, { className: "riderriderdashboard__refreshcw-001" })) : (_jsx(Power, { className: "riderriderdashboard__power-001" })), _jsx("span", { children: rider.is_online ? "Go Offline" : "Go Online" })] })] }), showOfflineConfirm && (_jsxs("div", { className: "riderriderdashboard__container-005", children: [_jsx("p", { className: "riderriderdashboard__copy-002", children: "\u26A0\uFE0F Warning: Going offline pauses incoming delivery alerts and daily bonus progress. Confirm?" }), _jsxs("div", { className: "riderriderdashboard__layout-003", children: [_jsx("button", { type: "button", onClick: () => setShowOfflineConfirm(false), className: "riderriderdashboard__action-button-003", children: "Stay Online" }), _jsx("button", { type: "button", onClick: () => handleToggleOnline(false), className: "riderriderdashboard__danger-button-001", children: "Yes, Go Offline" })] })] }))] }), toggleError && (_jsxs("div", { className: "riderriderdashboard__layout-004", children: [_jsx(AlertCircle, { className: "riderriderdashboard__alertcircle-001" }), _jsx("span", { children: toggleError })] })), _jsxs("div", { className: "riderriderdashboard__container-006", children: [_jsxs("div", { className: "riderriderdashboard__layout-005", children: [_jsxs("div", { className: "riderriderdashboard__layout-002", children: [_jsx("div", { className: "riderriderdashboard__layout-006", children: _jsx(Hexagon, { className: "riderriderdashboard__hexagon-001" }) }), _jsxs("div", { children: [_jsx("div", { className: "riderriderdashboard__layout-007", children: _jsx("span", { className: "riderriderdashboard__text-003", children: "Hex Finding Zone \u00B7 H3 Res-8" }) }), _jsxs("h3", { className: "riderriderdashboard__heading-002", children: [rider.city, " Service Cluster"] })] })] }), _jsx("div", { className: "riderriderdashboard__container-007", children: _jsxs("span", { className: "riderriderdashboard__status-badge-002", children: [_jsx(Radio, { className: "riderriderdashboard__radio-001" }), "Live Ping"] }) })] }), _jsxs("div", { className: "riderriderdashboard__grid-001", children: [_jsxs("div", { className: "riderriderdashboard__layout-007", children: [_jsx(MapPin, { className: "riderriderdashboard__mappin-001" }), _jsxs("span", { className: "riderriderdashboard__text-004", children: [gpsStatus.accuracy ? `GPS: ±${gpsStatus.accuracy}m` : "GPS: locating…", " (", rider.city, ")"] })] }), _jsxs("div", { className: "riderriderdashboard__layout-008", children: [_jsx("span", { children: "Cell:" }), _jsxs("code", { className: "riderriderdashboard__code-001", children: [currentHexCell.slice(0, 11), "\u2026"] })] })] })] }), activeDelivery && (_jsxs("div", { className: "riderriderdashboard__container-008", children: [_jsxs("div", { className: "riderriderdashboard__layout-001", children: [_jsxs("span", { className: "riderriderdashboard__status-badge-003", children: [_jsx(Bike, { className: "riderriderdashboard__bike-001" }), " Trip Active"] }), _jsxs("span", { className: "riderriderdashboard__text-005", children: ["#", activeDelivery.order_number] })] }), _jsxs("div", { children: [_jsx("h4", { className: "riderriderdashboard__heading-003", children: activeDelivery.status.replace(/_/g, " ") }), _jsx("p", { className: "riderriderdashboard__copy-003", children: activeDelivery.isPickupPhase
                                    ? `Collect from: ${activeDelivery.shop_name}`
                                    : `Delivering to: ${activeDelivery.customer_name}` })] }), _jsxs("button", { type: "button", onClick: () => onNavigateTab("active"), className: "riderriderdashboard__primary-button-001", children: ["Open Active Trip Screen ", _jsx(ArrowRight, { className: "riderriderdashboard__arrowright-001" })] })] })), _jsxs("div", { className: "riderriderdashboard__grid-002", children: [_jsxs("div", { className: "riderriderdashboard__card-001", children: [_jsxs("div", { className: "riderriderdashboard__layout-009", children: [_jsx("span", { className: "riderriderdashboard__text-006", children: "Today's Pay" }), _jsx("div", { className: "riderriderdashboard__pill-001", children: _jsx(TrendingUp, { className: "riderriderdashboard__trendingup-001" }) })] }), _jsxs("p", { className: "riderriderdashboard__copy-004", children: ["\u20B9", rider.today_earned || 0] }), _jsx("span", { className: "riderriderdashboard__text-007", children: rider.completed_orders_count > 0
                                    ? `₹${Math.round(rider.total_earned / rider.completed_orders_count)} avg / trip`
                                    : offers.length > 0
                                        ? `₹${Math.min(...offers.map((o) => o.payoutAmount))}–₹${Math.max(...offers.map((o) => o.payoutAmount))} / trip`
                                        : "No completed trips yet" })] }), _jsxs("div", { className: "riderriderdashboard__card-001", children: [_jsxs("div", { className: "riderriderdashboard__layout-009", children: [_jsx("span", { className: "riderriderdashboard__text-006", children: "Trips Done" }), _jsx("div", { className: "riderriderdashboard__pill-002", children: _jsx(Package, { className: "riderriderdashboard__package-001" }) })] }), _jsx("p", { className: "riderriderdashboard__copy-004", children: rider.completed_orders_count || 0 }), _jsxs("span", { className: "riderriderdashboard__text-008", children: ["\u2605 ", rider.rating.toFixed(2), " Rating"] })] }), _jsxs("div", { className: "riderriderdashboard__card-001", children: [_jsxs("div", { className: "riderriderdashboard__layout-009", children: [_jsx("span", { className: "riderriderdashboard__text-006", children: "Wallet" }), _jsx("div", { className: "riderriderdashboard__pill-003", children: _jsx(Wallet, { className: "riderriderdashboard__wallet-001" }) })] }), _jsxs("p", { className: "riderriderdashboard__copy-004", children: ["\u20B9", rider.wallet_balance || 0] }), _jsx("button", { type: "button", onClick: () => onNavigateTab("earnings"), className: "riderriderdashboard__primary-button-002", children: "Withdraw to UPI \u2192" })] }), _jsxs("div", { onClick: () => onNavigateTab("marketplace"), className: "riderriderdashboard__container-009", children: [_jsxs("div", { className: "riderriderdashboard__layout-009", children: [_jsx("span", { className: "riderriderdashboard__text-009", children: "Nearby Orders" }), _jsx("span", { className: "riderriderdashboard__status-badge-004", children: offers.length })] }), _jsx("p", { className: "riderriderdashboard__copy-004", children: offers.length > 0 ? `${offers.length} Ready` : "Scanning" }), _jsx("span", { className: "riderriderdashboard__text-010", children: "View available \u2192" })] })] }), _jsxs("div", { className: "riderriderdashboard__container-010", children: [_jsxs("div", { className: "riderriderdashboard__layout-009", children: [_jsxs("div", { className: "riderriderdashboard__layout-007", children: [_jsx(Sparkles, { className: "riderriderdashboard__sparkles-001" }), _jsx("span", { className: "riderriderdashboard__text-011", children: "Daily Target Bonus" })] }), _jsx("span", { className: "riderriderdashboard__text-012", children: "+\u20B9150 Extra" })] }), _jsx("p", { className: "riderriderdashboard__copy-005", children: "Complete 5 deliveries today to earn \u20B9150 daily cash incentive." }), _jsx("div", { className: "riderriderdashboard__pill-004", children: _jsx("div", { className: "riderriderdashboard__pill-005", style: { width: `${Math.min(100, (rider.completed_orders_count / 5) * 100)}%` } }) }), _jsxs("div", { className: "riderriderdashboard__layout-010", children: [_jsxs("span", { children: [Math.min(5, rider.completed_orders_count), " of 5 completed"] }), _jsxs("span", { children: [Math.max(0, 5 - rider.completed_orders_count), " more needed"] })] })] }), _jsx("div", { className: "riderriderdashboard__container-011", children: _jsxs("button", { type: "button", onClick: handleSos, className: "riderriderdashboard__danger-button-002", children: [_jsx(AlertCircle, { className: "riderriderdashboard__alertcircle-002" }), _jsx("span", { children: "Emergency Assistance / SOS Incident Broadcast" })] }) }), incomingOffer && (_jsx("div", { className: "riderriderdashboard__overlay-001 animate-fade-in", children: _jsxs("div", { className: "riderriderdashboard__container-012 animate-slide-up", children: [_jsxs("div", { className: "riderriderdashboard__layout-011", children: [_jsxs("div", { className: "riderriderdashboard__layout-012", children: [_jsx("span", { className: "riderriderdashboard__status-badge-005" }), _jsx("span", { className: "riderriderdashboard__text-013", children: "New Order Dispatch" })] }), _jsxs("div", { className: "riderriderdashboard__pill-006", children: [offerCountdown, "s"] })] }), _jsxs("div", { className: "riderriderdashboard__layout-001", children: [_jsxs("div", { children: [_jsx("span", { className: "riderriderdashboard__text-014", children: "Guaranteed Payout" }), _jsxs("span", { className: "riderriderdashboard__text-015", children: ["\u20B9", incomingOffer.payoutAmount] })] }), _jsxs("div", { className: "riderriderdashboard__container-007", children: [_jsxs("span", { className: "riderriderdashboard__text-016", children: ["#", incomingOffer.orderNumber] }), _jsxs("span", { className: "riderriderdashboard__text-014", children: [incomingOffer.paymentMethod.toUpperCase(), " \u00B7 \u20B9", incomingOffer.orderTotal] })] })] }), _jsxs("div", { className: "riderriderdashboard__container-013", children: [_jsxs("div", { className: "riderriderdashboard__layout-013", children: [_jsx("span", { className: "riderriderdashboard__status-badge-006" }), _jsxs("div", { children: [_jsx("p", { className: "riderriderdashboard__copy-006", children: incomingOffer.shopName }), _jsx("p", { className: "riderriderdashboard__copy-007", children: incomingOffer.shopAddress })] })] }), _jsxs("div", { className: "riderriderdashboard__layout-013", children: [_jsx("span", { className: "riderriderdashboard__status-badge-007" }), _jsxs("div", { children: [_jsx("p", { className: "riderriderdashboard__copy-006", children: incomingOffer.customerName }), _jsx("p", { className: "riderriderdashboard__copy-007", children: incomingOffer.customerAddress })] })] }), _jsxs("div", { className: "riderriderdashboard__layout-014", children: [_jsxs("span", { children: ["Trip: ", incomingOffer.totalDistanceKm, " km"] }), _jsxs("span", { children: ["Est Time: ~", incomingOffer.estTravelTimeMins, " mins"] })] })] }), _jsxs("div", { className: "riderriderdashboard__layout-015", children: [_jsx("button", { type: "button", onClick: handleDeclineIncomingOffer, className: "riderriderdashboard__action-button-004", children: "Decline" }), _jsx("button", { type: "button", disabled: acceptingOffer, onClick: handleAcceptIncomingOffer, className: "riderriderdashboard__success-button-002", children: acceptingOffer ? (_jsx(RefreshCw, { className: "riderriderdashboard__refreshcw-002" })) : (_jsxs(_Fragment, { children: [_jsx(CheckCircle2, { className: "riderriderdashboard__checkcircle2-001" }), _jsx("span", { children: "ACCEPT (\u0938\u094D\u0935\u0940\u0915\u093E\u0930 \u0915\u0930\u0947\u0902)" })] })) })] })] }) }))] }));
};
export default RiderDashboard;
