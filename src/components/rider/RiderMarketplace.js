import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { Coins, RefreshCw, AlertCircle, ArrowRight, Hexagon, } from "lucide-react";
import { acceptDeliveryOffer, declineDeliveryOffer } from "@/lib/riderApi";
export const RiderMarketplace = ({ rider, offers, onOrderAccepted, onRefresh, }) => {
    const [acceptingId, setAcceptingId] = useState(null);
    const [error, setError] = useState(null);
    const [declinedIds, setDeclinedIds] = useState([]);
    const [filterMode, setFilterMode] = useState("all");
    const handleAccept = async (orderId) => {
        setError(null);
        setAcceptingId(orderId);
        try {
            const res = await acceptDeliveryOffer(orderId);
            if (res.success) {
                onOrderAccepted(orderId);
            }
            else {
                setError(res.error || "This delivery offer was just accepted by another partner.");
                onRefresh();
            }
        }
        catch {
            setError("Network conflict. Please try again.");
        }
        finally {
            setAcceptingId(null);
        }
    };
    const handleDecline = async (orderId) => {
        setDeclinedIds((prev) => [...prev, orderId]);
        await declineDeliveryOffer(orderId);
    };
    let visibleOffers = offers.filter((o) => !declinedIds.includes(o.id));
    if (filterMode === "high_payout") {
        visibleOffers = [...visibleOffers].sort((a, b) => b.payoutAmount - a.payoutAmount);
    }
    else if (filterMode === "nearby") {
        visibleOffers = [...visibleOffers].sort((a, b) => a.totalDistanceKm - b.totalDistanceKm);
    }
    return (_jsxs("div", { className: "riderridermarketplace__container-001", children: [_jsxs("div", { className: "riderridermarketplace__layout-001", children: [_jsxs("div", { children: [_jsx("span", { className: "riderridermarketplace__text-001", children: "Delivery Marketplace" }), _jsxs("h2", { className: "riderridermarketplace__heading-001", children: ["Available Orders (", visibleOffers.length, ")"] })] }), _jsxs("button", { type: "button", onClick: onRefresh, className: "riderridermarketplace__action-button-001", children: [_jsx(RefreshCw, { className: "riderridermarketplace__refreshcw-001" }), "Refresh"] })] }), error && (_jsxs("div", { className: "riderridermarketplace__layout-002", children: [_jsx(AlertCircle, { className: "riderridermarketplace__alertcircle-001" }), _jsx("span", { children: error })] })), !rider.is_online && (_jsx("div", { className: "riderridermarketplace__layout-003", children: _jsx("span", { children: "You are currently OFFLINE. Switch online on Dashboard to auto-receive dispatches." }) })), _jsx("div", { className: "riderridermarketplace__grid-001", children: [
                    { id: "all", label: "All Orders" },
                    { id: "high_payout", label: "Highest Pay" },
                    { id: "nearby", label: "Nearest Store" },
                ].map((f) => (_jsx("button", { type: "button", onClick: () => setFilterMode(f.id), className: `riderridermarketplace__action-button-002 ${filterMode === f.id
                        ? "riderridermarketplace__primary-button-001"
                        : "riderridermarketplace__action-button-003"}`, children: f.label }, f.id))) }), visibleOffers.length === 0 ? (_jsxs("div", { className: "riderridermarketplace__card-001", children: [_jsxs("div", { className: "riderridermarketplace__layout-004", children: [_jsx("div", { className: "riderridermarketplace__positioned-layer-001" }), _jsx("div", { className: "riderridermarketplace__pill-001", children: _jsx(Hexagon, { className: "riderridermarketplace__hexagon-001" }) })] }), _jsxs("div", { children: [_jsx("h3", { className: "riderridermarketplace__heading-002", children: "Scanning Sector for Customer Orders" }), _jsx("p", { className: "riderridermarketplace__copy-001", children: "Active in Morena Commercial Zone. When customers checkout on MohallaShop, instant delivery offers will appear here!" })] }), _jsxs("button", { type: "button", onClick: onRefresh, className: "riderridermarketplace__primary-button-002", children: [_jsx(RefreshCw, { className: "riderridermarketplace__refreshcw-001" }), "Scan for New Orders"] })] })) : (_jsx("div", { className: "riderridermarketplace__container-002", children: visibleOffers.map((offer) => {
                    const isAccepting = acceptingId === offer.id;
                    return (_jsxs("div", { className: "riderridermarketplace__card-002", children: [_jsxs("div", { className: "riderridermarketplace__layout-001", children: [_jsxs("div", { className: "riderridermarketplace__layout-005", children: [_jsx(Coins, { className: "riderridermarketplace__coins-001" }), _jsxs("span", { children: ["\u20B9", offer.payoutAmount, " Payout"] })] }), _jsxs("div", { className: "riderridermarketplace__container-003", children: [_jsxs("span", { className: "riderridermarketplace__text-002", children: ["#", offer.orderNumber] }), _jsxs("span", { className: "riderridermarketplace__text-003", children: ["\u20B9", offer.orderTotal, " (", offer.paymentMethod.toUpperCase(), ")"] })] })] }), _jsxs("div", { className: "riderridermarketplace__container-004", children: [_jsxs("div", { className: "riderridermarketplace__layout-006", children: [_jsx("span", { className: "riderridermarketplace__status-badge-001" }), _jsxs("div", { className: "riderridermarketplace__container-005", children: [_jsx("p", { className: "riderridermarketplace__copy-002", children: offer.shopName }), _jsx("p", { className: "riderridermarketplace__copy-003", children: offer.shopAddress })] }), _jsxs("span", { className: "riderridermarketplace__text-004", children: [offer.pickupDistanceKm, " km"] })] }), _jsxs("div", { className: "riderridermarketplace__layout-006", children: [_jsx("span", { className: "riderridermarketplace__status-badge-002" }), _jsxs("div", { className: "riderridermarketplace__container-005", children: [_jsx("p", { className: "riderridermarketplace__copy-002", children: offer.customerName }), _jsx("p", { className: "riderridermarketplace__copy-003", children: offer.customerAddress })] }), _jsxs("span", { className: "riderridermarketplace__text-004", children: [offer.deliveryDistanceKm, " km"] })] })] }), _jsxs("div", { className: "riderridermarketplace__layout-007", children: [_jsxs("div", { className: "riderridermarketplace__layout-008", children: [_jsxs("span", { children: ["Trip: ", offer.totalDistanceKm, " km"] }), _jsx("span", { children: "\u2022" }), _jsxs("span", { children: ["~", offer.estTravelTimeMins, " mins"] })] }), _jsxs("div", { className: "riderridermarketplace__layout-009", children: [_jsx("button", { type: "button", onClick: () => handleDecline(offer.id), className: "riderridermarketplace__action-button-004", children: "Decline" }), _jsx("button", { type: "button", disabled: isAccepting, onClick: () => handleAccept(offer.id), className: "riderridermarketplace__success-button-001", children: isAccepting ? (_jsx(RefreshCw, { className: "riderridermarketplace__refreshcw-002" })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Accept" }), _jsx(ArrowRight, { className: "riderridermarketplace__arrowright-001" })] })) })] })] })] }, offer.id));
                }) }))] }));
};
export default RiderMarketplace;
