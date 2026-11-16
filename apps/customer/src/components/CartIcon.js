import { jsx as _jsx } from "react/jsx-runtime";
export default function CartIcon({ className = "w-6 h-6", size, alt = "Cart", }) {
    return (_jsx("img", { src: "/cart-basket.png", alt: alt, className: `inline-block object-contain select-none transition-transform group-hover:scale-110 active:scale-95 ${className}`, style: size ? { width: size, height: size } : undefined, loading: "eager", draggable: false }));
}
