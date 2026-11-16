import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useRef, useEffect, useState } from "react";
import logoImg from "@/imports/mohallashop.jpg";
import HeaderLocation from "@/components/HeaderLocation";
import HeaderSearchBar from "@/components/HeaderSearchBar";
import HeaderActions from "@/components/HeaderActions";
import BackButton from "@/components/BackButton";
import CategoryNavigation from "@/components/CategoryNavigation";
import VoiceSearchModal from "@/components/VoiceSearchModal";
const LOGO_STYLE = {};
export default function Header({ onBack, onHomeClick, onCartClick, view, cartCount, user, authInitializing = false, onSignIn, onSignOut, isMobile = false, onMenuOpen, onRequestLocation, locationStatus = "idle", isLocating = false, onAccountPage, searchQuery = "", onSearchChange, onOpenSearch, deliveryAddress = "Select Location", deliveryTime = "8 minutes", addressTag = "Home", selectedCategory = "all", onSelectCategory, onOpenMoreCategories, effectiveSidebarWidth = 0, style, className, isNavVisible = true, }) {
    const searchInputRef = useRef(null);
    const getAddressTagMeta = (rawTag) => {
        const t = (rawTag || "Home").trim();
        const lower = t.toLowerCase();
        if (lower.includes("work") || lower.includes("office")) {
            return { label: t || "Work", emoji: "🏢" };
        }
        if (lower.includes("hotel")) {
            return { label: t || "Hotel", emoji: "🏨" };
        }
        if (lower.includes("other")) {
            return { label: t || "Other", emoji: "👥" };
        }
        if (lower.includes("home")) {
            return { label: "Home", emoji: "🏠" };
        }
        return { label: t, emoji: "📍" };
    };
    const addressTagMeta = getAddressTagMeta(addressTag);
    useEffect(() => {
        if (view === "search") {
            searchInputRef.current?.focus();
        }
    }, [view]);
    const handleSearchActivate = (queryValue = searchQuery) => {
        if (view !== "search" && onOpenSearch) {
            onOpenSearch(queryValue);
        }
    };
    const [showVoiceModal, setShowVoiceModal] = useState(false);
    const handleVoiceSubmit = (query) => {
        onSearchChange?.(query);
        handleSearchActivate(query);
    };
    const headerRef = useRef(null);
    useEffect(() => {
        const el = headerRef.current;
        if (!el)
            return;
        const updateHeight = () => {
            const h = el.offsetHeight;
            if (h > 0) {
                document.documentElement.style.setProperty("--app-header-height", `${h}px`);
            }
        };
        updateHeight();
        const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => updateHeight()) : null;
        ro?.observe(el);
        window.addEventListener("resize", updateHeight);
        return () => {
            ro?.disconnect();
            window.removeEventListener("resize", updateHeight);
        };
    }, [view]);
    const isMobileEffective = isMobile || (typeof window !== "undefined" && window.innerWidth < 768);
    const shouldHide = isMobileEffective && isNavVisible === false;
    return (_jsxs("header", { ref: headerRef, className: `app-header overflow-hidden will-change-transform ${shouldHide ? "-translate-y-full opacity-0 pointer-events-none" : "translate-y-0 opacity-100"} ${className || ""}`, style: {
            ...style,
            width: "100%",
            transform: shouldHide ? "translateY(-100%)" : "translateY(0)",
            opacity: shouldHide ? 0 : 1,
            transition: "transform 0.38s cubic-bezier(0.16, 1, 0.3, 1), translate 0.38s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease",
        }, children: [_jsx("div", { className: "header-wavy-bg-wrap", "aria-hidden": "true", children: _jsxs("svg", { className: "header-wavy-svg", preserveAspectRatio: "none", viewBox: "0 0 400 135", fill: "none", children: [_jsxs("defs", { children: [_jsxs("linearGradient", { id: "headerBaseGrad", x1: "0", y1: "0", x2: "0", y2: "135", gradientUnits: "userSpaceOnUse", children: [_jsx("stop", { offset: "0%", stopColor: "#EDE5FF" }), _jsx("stop", { offset: "50%", stopColor: "#F2EAFF" }), _jsx("stop", { offset: "100%", stopColor: "#EDE5FF" })] }), _jsxs("linearGradient", { id: "headerPurpleWave", x1: "0", y1: "0", x2: "260", y2: "95", gradientUnits: "userSpaceOnUse", children: [_jsx("stop", { offset: "0%", stopColor: "#D4C0FF", stopOpacity: "0.85" }), _jsx("stop", { offset: "50%", stopColor: "#DFD0FF", stopOpacity: "0.5" }), _jsx("stop", { offset: "100%", stopColor: "#EFE6FF", stopOpacity: "0.2" })] }), _jsx("filter", { id: "whiteLineGlow", x: "-20%", y: "-20%", width: "140%", height: "140%", children: _jsx("feDropShadow", { dx: "0", dy: "1.5", stdDeviation: "2", floodColor: "#6C2BD9", floodOpacity: "0.16" }) })] }), _jsx("rect", { width: "100%", height: "100%", fill: "url(#headerBaseGrad)" }), _jsx("path", { d: "M0,0 L255,0 C210,42 130,88 0,98 Z", fill: "url(#headerPurpleWave)" }), _jsx("path", { d: "M0,98 C130,88 210,42 255,0", stroke: "#FFFFFF", strokeWidth: "2.5", filter: "url(#whiteLineGlow)", strokeLinecap: "round" })] }) }), _jsxs("div", { className: "header-top-row relative z-10", children: [_jsx("div", { className: "header-left-col flex items-center gap-2 sm:gap-3 flex-shrink-0", children: view === "cart" || view === "payment" ? (
                        /* CART & PAYMENT COMPACT HOME + LOCATION HEADER WITH BACK ON LEFT */
                        _jsxs("div", { className: "header-cart-nav-location flex items-center gap-1 sm:gap-1.5", children: [onBack && (_jsx(BackButton, { onClick: onBack })), _jsxs("button", { type: "button", onClick: onHomeClick || onBack, className: "header-home-btn", title: `Address: ${addressTagMeta.label}`, "aria-label": addressTagMeta.label, children: [_jsx("span", { className: "header-home-icon", children: addressTagMeta.emoji }), _jsx("span", { className: "header-home-text", children: addressTagMeta.label })] }), _jsx("span", { className: "header-nav-divider", "aria-hidden": "true", children: "|" }), _jsxs("button", { type: "button", onClick: onRequestLocation, className: "header-nav-location-btn", title: "Change delivery location", "aria-label": "Change delivery location", children: [_jsx("span", { className: "header-nav-location-text", children: isLocating ? "Detecting live location..." : deliveryAddress }), _jsx("span", { className: "header-nav-location-arrow", children: "\u25BE" })] })] })) : view === "home" ? (
                        /* ── HOME VIEW: Logo + Location ── */
                        _jsxs(_Fragment, { children: [_jsxs("div", { className: "header-brand-wrap flex items-center gap-2 cursor-pointer", onClick: onHomeClick, title: "MohallaShop Home", children: [_jsx("img", { src: logoImg, alt: "MohallaShop", className: "header-logo-img", style: LOGO_STYLE }), _jsx("span", { className: "header-brand-name", children: "MohallaShop" })] }), _jsx("div", { className: "h-6 w-px bg-purple-200/80 hidden md:block" }), _jsx(HeaderLocation, { isLocating: isLocating, deliveryTime: deliveryTime, deliveryAddress: deliveryAddress, onRequestLocation: onRequestLocation, showIconOnDesktop: false })] })) : (
                        /* ── ALL INTERNAL VIEWS (Shop Profile, Search, Orders, Account, etc.): Back Button + Location (NO LOGO) ── */
                        _jsxs(_Fragment, { children: [onBack && (_jsx(BackButton, { onClick: onBack, className: "mr-0.5" })), _jsx(HeaderLocation, { isLocating: isLocating, deliveryTime: deliveryTime, deliveryAddress: deliveryAddress, onRequestLocation: onRequestLocation, showIconOnDesktop: false })] })) }), view !== "cart" && view !== "payment" ? (_jsx("div", { className: "header-search-desktop", children: _jsx(HeaderSearchBar, { searchInputRef: searchInputRef, searchQuery: searchQuery, onSearchChange: onSearchChange, onActivate: handleSearchActivate, onOpenVoiceSearch: () => setShowVoiceModal(true) }) })) : (_jsx("div", { className: "header-search-desktop-empty" })), _jsx(HeaderActions, { cartCount: cartCount, onCartClick: onCartClick, user: user, authInitializing: authInitializing, view: view, onAccountPage: onAccountPage, onSignIn: onSignIn })] }), view !== "account" && view !== "cart" && view !== "payment" && (_jsx("div", { className: "header-search-mobile", children: _jsx(HeaderSearchBar, { searchInputRef: searchInputRef, searchQuery: searchQuery, onSearchChange: onSearchChange, onActivate: handleSearchActivate, onOpenVoiceSearch: () => setShowVoiceModal(true) }) })), view === "home" && onSelectCategory && (_jsx("div", { className: "header-category-nav-bar", children: _jsx(CategoryNavigation, { selectedCategory: selectedCategory || "all", onSelectCategory: onSelectCategory, onOpenMore: onOpenMoreCategories }) })), _jsx(VoiceSearchModal, { isOpen: showVoiceModal, onClose: () => setShowVoiceModal(false), onQuerySubmit: handleVoiceSubmit })] }));
}
