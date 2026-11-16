import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function HeaderLocation({ isLocating = false, deliveryTime = "15–25 min", deliveryAddress = "Select Location", onRequestLocation, }) {
    const displayEta = !deliveryTime || deliveryTime === "unavailable"
        ? "Delivery time unavailable"
        : deliveryTime.toLowerCase().startsWith("delivery in")
            ? deliveryTime
            : `Delivery in ${deliveryTime}`;
    return (_jsx("button", { type: "button", onClick: onRequestLocation, className: "header-location-btn headerlocation__action-button-001", title: "Click to select or change delivery location", "aria-label": "Change delivery location", children: _jsxs("div", { className: "headerlocation__layout-001", children: [_jsx("div", { className: "header-location-title headerlocation__layout-002", children: isLocating ? (_jsxs("span", { className: "header-location-pulse-wrap headerlocation__text-001", children: [_jsx("span", { className: "headerlocation__status-badge-001" }), "Locating GPS..."] })) : (_jsx("span", { children: displayEta })) }), _jsxs("div", { className: "header-location-sub headerlocation__layout-003", children: [_jsx("span", { className: "header-location-text headerlocation__text-002", children: isLocating ? "Detecting live location..." : deliveryAddress }), _jsx("span", { className: "header-location-arrow headerlocation__text-003", children: "\u25BE" })] })] }) }));
}
