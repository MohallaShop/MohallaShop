import { jsx as _jsx } from "react/jsx-runtime";
export default function CartIcon({ className = "w-6 h-6", size, alt = "Cart", }) {
    return (_jsx("img", { src: "/cart-basket.png", alt: alt, className: `carticon__image-001 ${className}`, style: size ? { width: size, height: size } : undefined, loading: "eager", draggable: false }));
}
