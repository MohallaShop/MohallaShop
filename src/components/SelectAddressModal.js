import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { formatAddressDisplay } from "@/lib/location";
export const SelectAddressModal = ({ isOpen, onClose, addresses, selectedAddressId, onSelectAddress, onAddNewAddress, onEditAddress, onDeleteAddress, }) => {
    if (!isOpen)
        return null;
    const getTagEmoji = (tag) => {
        switch ((tag || "Home").toLowerCase()) {
            case "work":
            case "office":
                return "🏢";
            case "hotel":
                return "🏨";
            case "other":
                return "👥";
            case "home":
            default:
                return "🏠";
        }
    };
    return (_jsxs("div", { className: "selectaddressmodal__overlay-001 animate-fade-in", children: [_jsx("div", { className: "selectaddressmodal__overlay-002", onClick: onClose }), _jsxs("div", { className: "selectaddressmodal__layout-001 animate-slide-up", children: [_jsxs("div", { className: "selectaddressmodal__layout-002", children: [_jsxs("div", { children: [_jsxs("h3", { className: "selectaddressmodal__heading-001", children: [_jsx("span", { children: "\uD83D\uDCCD" }), _jsx("span", { children: "Select delivery location" })] }), _jsx("p", { className: "selectaddressmodal__copy-001", children: "Choose from your saved addresses or add a new location" })] }), _jsx("button", { type: "button", onClick: onClose, className: "selectaddressmodal__action-button-001", "aria-label": "Close", children: "\u2715" })] }), _jsxs("div", { className: "selectaddressmodal__container-001", children: [_jsx("div", { children: _jsxs("button", { type: "button", onClick: onAddNewAddress, className: "selectaddressmodal__action-button-002", children: [_jsx("span", { className: "selectaddressmodal__status-badge-001", children: "+" }), _jsx("span", { children: "Add new address" })] }) }), _jsxs("div", { className: "selectaddressmodal__container-002", children: [_jsxs("div", { className: "selectaddressmodal__layout-003", children: [_jsx("span", { className: "selectaddressmodal__text-001", children: "Your saved addresses" }), _jsxs("span", { className: "selectaddressmodal__text-002", children: [addresses.length, " saved"] })] }), addresses.length === 0 ? (_jsxs("div", { className: "selectaddressmodal__container-003", children: [_jsx("div", { className: "selectaddressmodal__container-004", children: "\uD83C\uDFE0" }), _jsx("h4", { className: "selectaddressmodal__heading-002", children: "No saved addresses" }), _jsx("p", { className: "selectaddressmodal__copy-002", children: "You haven't added any delivery addresses yet. Add an address with exact doorstep map pin to start ordering." }), _jsxs("button", { type: "button", onClick: onAddNewAddress, className: "selectaddressmodal__action-button-003", children: [_jsx("span", { children: "+" }), _jsx("span", { children: "Add Your First Address" })] })] })) : (_jsx("div", { className: "selectaddressmodal__container-005", children: addresses.map((addr) => {
                                            const isSelected = selectedAddressId === addr.id;
                                            const displayTag = addr.tag || "Home";
                                            const fullAddress = formatAddressDisplay(addr);
                                            return (_jsxs("div", { onClick: () => onSelectAddress(addr), className: `selectaddressmodal__container-006 ${isSelected
                                                    ? "selectaddressmodal__container-007"
                                                    : "selectaddressmodal__container-008"}`, children: [_jsxs("div", { className: "selectaddressmodal__layout-004", children: [_jsxs("div", { className: "selectaddressmodal__layout-005", children: [_jsx("span", { className: "selectaddressmodal__text-003", children: getTagEmoji(displayTag) }), _jsx("span", { className: "selectaddressmodal__text-004", children: displayTag }), isSelected && (_jsx("span", { className: "selectaddressmodal__status-badge-002", children: "Delivering Here" }))] }), _jsxs("div", { className: "selectaddressmodal__layout-006", onClick: (e) => e.stopPropagation(), children: [_jsx("button", { type: "button", onClick: () => onEditAddress(addr), className: "selectaddressmodal__action-button-004", title: "Edit Address", children: "Edit" }), addr.id && (_jsx("button", { type: "button", onClick: () => {
                                                                            if (confirm(`Delete ${displayTag} address?`)) {
                                                                                onDeleteAddress(addr.id);
                                                                            }
                                                                        }, className: "selectaddressmodal__danger-button-001", title: "Delete Address", children: "Delete" }))] })] }), _jsx("p", { className: "selectaddressmodal__copy-003", children: fullAddress }), _jsxs("div", { className: "selectaddressmodal__layout-007", children: [_jsxs("div", { className: "selectaddressmodal__layout-006", children: [_jsx("span", { children: "\uD83D\uDC64" }), _jsx("span", { className: "selectaddressmodal__text-005", children: addr.receiver_name || addr.name || "Receiver" }), (addr.receiver_phone || addr.phone) && (_jsxs("span", { children: ["\u2022 Phone: ", addr.receiver_phone || addr.phone] }))] }), (addr.latitude || addr.longitude) && (_jsxs("span", { className: "selectaddressmodal__text-006", children: [_jsx("span", { children: "\uD83D\uDEF0\uFE0F" }), _jsx("span", { children: "GPS Pin Set" })] }))] })] }, addr.id));
                                        }) }))] })] })] })] }));
};
