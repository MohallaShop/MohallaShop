import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { memo } from "react";
const SIDEBAR_COLLAPSED = 60;
const SIDEBAR_EXPANDED = 220;
const NAV_ITEMS = [
    { icon: "home", label: "Home" },
    { icon: "search", label: "Search" },
    { icon: "shop", label: "Shops" },
    { icon: "grid", label: "Categories" },
    { icon: "orders", label: "Orders" },
    { icon: "profile", label: "Profile" },
    { icon: "heart", label: "Favourites" },
    { icon: "wallet", label: "Wallet" },
    { icon: "seller", label: "Become a Seller" },
    { icon: "support", label: "Support" },
];
function Icon({ name, className = "w-4 h-4" }) {
    const icons = {
        home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
        search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
        shop: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z",
        grid: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
        orders: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
        profile: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
        heart: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
        wallet: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
        seller: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
        support: "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 018 0z",
    };
    return (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.85, strokeLinecap: "round", strokeLinejoin: "round", className: className, children: (icons[name] || "")
            .split("M")
            .filter(Boolean)
            .map((path, index) => (_jsx("path", { d: `M${path}` }, index))) }));
}
function SidebarComponent({ expanded, onToggle, isMobile, onNavigate, activeItem, topOffset, }) {
    // Desktop rail always sits directly under the sticky header; mobile drawer stays full height.
    const railTop = topOffset != null ? `${topOffset}px` : "var(--app-header-height, 64px)";
    return (_jsxs(_Fragment, { children: [expanded && isMobile && (_jsx("div", { className: "fixed inset-0 z-45 bg-black/40 transition-opacity duration-150", style: { top: topOffset != null ? `${topOffset}px` : "var(--app-header-height, 64px)" }, onClick: onToggle, "aria-hidden": "true" })), _jsxs("aside", { style: {
                    width: expanded ? (isMobile ? 260 : SIDEBAR_EXPANDED) : isMobile ? 0 : SIDEBAR_COLLAPSED,
                    top: isMobile ? 0 : railTop,
                    height: isMobile ? "100vh" : `calc(100vh - ${railTop})`,
                    transform: isMobile
                        ? expanded
                            ? "translate3d(0, 0, 0)"
                            : "translate3d(-105%, 0, 0)"
                        : "translate3d(0, 0, 0)",
                    willChange: "transform, width, top, height",
                    transition: "transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), width 0.18s cubic-bezier(0.16, 1, 0.3, 1), top 0.2s ease, height 0.2s ease",
                    pointerEvents: isMobile && !expanded ? "none" : "auto",
                }, className: `fixed left-0 flex flex-col ${isMobile ? "z-50 shadow-2xl" : "z-35 shadow-xs"} overflow-hidden bg-gradient-to-b from-[#EDE5FF] via-[#F4EEFF] to-[#FAF8FF] border-r border-[#E2D8F9] select-none`, children: [_jsxs("nav", { className: "flex-1 pt-2 pb-1.5 overflow-y-auto overflow-x-hidden flex flex-col gap-1 px-1.5", children: [_jsxs("button", { type: "button", onClick: onToggle, className: `w-full flex items-center ${expanded ? "justify-start px-3 py-2.5" : "justify-center p-2"} mb-1 rounded-xl text-[#5A4B81] hover:text-[#6C2BD9] hover:bg-white/80 transition-colors cursor-pointer shrink-0`, title: expanded ? "Collapse menu" : "Menu", "aria-label": "Toggle navigation menu", children: [_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, className: "w-5 h-5 shrink-0", children: _jsx("path", { d: "M4 6h16M4 12h16M4 18h16", strokeLinecap: "round" }) }), expanded && (_jsx("span", { className: "ml-3 font-bold text-xs text-[#2D2252] tracking-tight truncate", children: "Menu" }))] }), NAV_ITEMS.map((item) => {
                                const isActive = activeItem ? item.label === activeItem : false;
                                return (_jsx("button", { type: "button", onClick: () => onNavigate(item.label), title: !expanded ? item.label : undefined, className: `w-full flex items-center transition-all duration-150 relative group cursor-pointer text-left ${!expanded ? "justify-center py-0.5" : "px-1 py-0.5"}`, children: !expanded ? (
                                    /* COLLAPSED ICON BADGE */
                                    _jsxs("div", { className: `w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-150 relative ${isActive
                                            ? "bg-gradient-to-br from-[#6C2BD9] to-[#5B21F5] text-white shadow-md shadow-[#6C2BD9]/35 scale-105"
                                            : "text-[#5A4B81] hover:text-[#6C2BD9] hover:bg-white/90 hover:shadow-2xs group-hover:scale-105"}`, children: [_jsx(Icon, { name: item.icon, className: "w-4.5 h-4.5" }), item.badge && (_jsx("span", { className: "absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#EF4444] border-2 border-white ring-1 ring-[#EF4444]/30" }))] })) : (
                                    /* EXPANDED ROW */
                                    _jsxs("div", { className: `w-full px-2 py-1.5 rounded-lg flex items-center justify-start gap-2 transition-colors ${isActive
                                            ? "bg-gradient-to-r from-[#6C2BD9] to-[#5B21F5] text-white shadow-xs font-bold"
                                            : "text-[#483B6F] hover:text-[#6C2BD9] hover:bg-white/80"}`, children: [_jsx("div", { className: `w-7 h-7 rounded-md flex items-center justify-center transition-all shrink-0 ${isActive
                                                    ? "bg-white/20 text-white"
                                                    : "text-[#6C2BD9] bg-white/80 border border-[#E2D8F9]/80 group-hover:bg-white"}`, children: _jsx(Icon, { name: item.icon, className: "w-4 h-4" }) }), _jsx("span", { className: `font-display text-[13px] tracking-tight whitespace-nowrap text-left flex-1 truncate ${isActive
                                                    ? "font-bold text-white"
                                                    : "font-semibold text-[#2D2252] group-hover:text-[#6C2BD9]"}`, children: item.label }), item.badge && (_jsx("span", { className: `text-[8.5px] font-black px-1.5 py-0.5 rounded-full shrink-0 ml-auto ${isActive ? "bg-white text-[#6C2BD9]" : "bg-[#6C2BD9] text-white"}`, children: item.badge }))] })) }, item.label));
                            })] }), expanded && (_jsxs("div", { className: "p-2 border-t border-[#E2D8F9]/80 mt-auto bg-white/30 backdrop-blur-xs flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" }), _jsx("span", { className: "text-[10px] font-bold text-[#5A4B81] tracking-tight", children: "MohallaShop Local" })] }), _jsx("span", { className: "text-[9px] font-semibold text-[#8B7BAF]", children: "v1.0" })] }))] })] }));
}
export default memo(SidebarComponent);
