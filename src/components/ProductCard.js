import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import AddToCartButton from "./AddToCartButton";
import ProductCardImage from "./ProductCardImage";
import ShopInfoPill from "./ShopInfoPill";
export default function ProductCard({ product, cartQty, onAdd, onRemove, onImageClick, onProductClick, }) {
    const handleProductOpen = () => {
        if (onProductClick) {
            onProductClick(product);
        }
        else if (onImageClick) {
            onImageClick();
        }
    };
    return (_jsxs("div", { className: "product-card productcard__container-001", children: [_jsxs("div", { onClick: handleProductOpen, className: "productcard__container-002", children: [_jsx(ProductCardImage, { src: product.img, alt: product.name, emoji: product.emoji, badge: product.off }), product.shop && _jsx(ShopInfoPill, { shopName: product.shop })] }), _jsxs("div", { className: "product-body", children: [_jsxs("div", { onClick: handleProductOpen, className: "productcard__container-003", children: [product.qty ? _jsx("div", { className: "product-qty-label", children: product.qty }) : null, _jsx("div", { className: "product-title productcard__container-004", children: product.name }), _jsxs("div", { className: "product-price-row productcard__layout-001", children: [_jsxs("span", { className: "product-price productcard__text-001", children: ["\u20B9", product.price] }), product.mrp && product.mrp > product.price && (_jsxs("span", { className: "productcard__text-002", children: ["\u20B9", product.mrp] }))] })] }), _jsx("div", { className: "product-actions", children: _jsx(AddToCartButton, { cartQty: cartQty, onAdd: (e) => onAdd({ name: product.name, price: product.price, shop: product.shop, emoji: product.emoji, img: product.img, mrp: product.mrp, unit: product.unit || product.qty, sizes: product.sizes, colors: product.colors }, e), onRemove: () => onRemove(product.name) }) })] })] }));
}
