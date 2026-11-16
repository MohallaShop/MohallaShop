import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function AddToCartButton({ cartQty, onAdd, onRemove, className = "", size = "md", iconOnly = false, }) {
    const handleAddClick = (e) => {
        e.stopPropagation();
        onAdd(e);
    };
    const sizeClasses = size === "sm"
        ? "addtocartbutton__container-001"
        : "addtocartbutton__container-002";
    // STATE 2: STEPPER (Item in cart, user can adjust quantity)
    if (cartQty > 0) {
        return (_jsxs("div", { className: `addtocartbutton__pill-001 ${sizeClasses} ${className}`, children: [_jsx("button", { type: "button", onClick: (e) => {
                        e.stopPropagation();
                        onRemove();
                    }, className: "addtocartbutton__action-button-001", "aria-label": "Decrease quantity", children: "\u2212" }), _jsx("span", { className: "stepper-count addtocartbutton__text-001", children: cartQty }), _jsx("button", { type: "button", onClick: (e) => {
                        e.stopPropagation();
                        onAdd(e);
                    }, className: "addtocartbutton__action-button-001", "aria-label": "Increase quantity", children: "+" })] }));
    }
    // STATE 1: DEFAULT "+ Add" (Purple pill styling matching Back button theme)
    return (_jsxs("button", { type: "button", onClick: handleAddClick, className: `btn-add-morph btn-add-morph-default addtocartbutton__action-button-002 ${sizeClasses} ${className}`, "aria-label": "Add to Cart", children: [_jsx("span", { className: "addtocartbutton__text-002", children: "+" }), !iconOnly && _jsx("span", { className: "addtocartbutton__text-003", children: "Add" })] }));
}
