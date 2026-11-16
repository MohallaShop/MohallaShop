import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
export default function ProductCardImage({ src, alt, emoji, badge, }) {
    const [hasError, setHasError] = useState(false);
    return (_jsxs("div", { className: "product-image-box", children: [!hasError && src ? (_jsx("img", { src: src, alt: alt, loading: "lazy", onError: () => setHasError(true) })) : (_jsxs("div", { className: "product-fallback-box", children: [_jsx("span", { className: "product-fallback-emoji productcardimage__text-001", children: emoji || "🛍️" }), _jsx("span", { className: "product-fallback-name", children: alt })] })), badge && _jsx("span", { className: "product-badge", children: badge })] }));
}
