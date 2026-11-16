import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const HIDDEN_VIEWS = [
    "cart",
    "payment",
    "order-confirmation",
    "track-order",
    "order-details",
    "login",
    "register",
];
export const BottomNavBar = ({ currentView, accountSection, onNavigateHome, onNavigateSearch, onNavigateShops, onNavigateOrders, onNavigateProfile, forceVisible, isNavVisible = true, }) => {
    // Do not render bottom nav on cart, checkout, payment, or order tracking screens, or if forced false
    if (HIDDEN_VIEWS.includes(currentView) || forceVisible === false) {
        return null;
    }
    const isHomeActive = currentView === "home";
    const isSearchActive = currentView === "search";
    const isShopsActive = currentView === "all-shops" || currentView === "shop";
    const isOrdersActive = currentView === "account" && accountSection === "orders";
    const isProfileActive = currentView === "account" &&
        accountSection !== "orders" &&
        accountSection !== "favourites";
    const navItems = [
        {
            id: "home",
            label: "Home",
            tooltip: "MohallaShop Homepage",
            active: isHomeActive,
            onClick: onNavigateHome,
            icon: (active) => (_jsx("svg", { className: "bottomnavbar__icon-001", viewBox: "0 0 24 24", fill: active ? "currentColor" : "none", stroke: "currentColor", strokeWidth: active ? "1.8" : "1.85", strokeLinecap: "round", strokeLinejoin: "round", children: _jsx("path", { d: "M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15a1 1 0 0 1-1-1v-5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v5a1 1 0 0 1-1 1H4.5A1.5 1.5 0 0 1 3 20v-9.5z" }) })),
        },
        {
            id: "search",
            label: "Search",
            tooltip: "Search Products & Shops",
            active: isSearchActive,
            onClick: onNavigateSearch,
            icon: (active) => (_jsxs("svg", { className: "bottomnavbar__icon-001", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: active ? "2.5" : "2", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("circle", { cx: "11", cy: "11", r: "7" }), _jsx("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })] })),
        },
        {
            id: "shops",
            label: "Shops",
            tooltip: "Nearby & Open Shops",
            active: isShopsActive,
            onClick: onNavigateShops,
            icon: (active) => (_jsxs("svg", { className: "bottomnavbar__icon-001", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: active ? "2.2" : "1.85", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M3 9l1.5-6h15L21 9v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z" }), _jsx("path", { d: "M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" }), _jsx("path", { d: "M9 22v-8h6v8" })] })),
        },
        {
            id: "orders",
            label: "Orders",
            tooltip: "Current & Past Orders",
            active: isOrdersActive,
            onClick: onNavigateOrders,
            icon: (active) => (_jsxs("svg", { className: "bottomnavbar__icon-001", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: active ? "2.2" : "1.85", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" }), _jsx("path", { d: "M3 6h18" }), _jsx("path", { d: "M16 10a4 4 0 0 1-8 0" })] })),
        },
        {
            id: "profile",
            label: "Profile",
            tooltip: "Account, Addresses & Settings",
            active: isProfileActive,
            onClick: onNavigateProfile,
            icon: (active) => (_jsxs("svg", { className: "bottomnavbar__icon-001", viewBox: "0 0 24 24", fill: active ? "currentColor" : "none", stroke: "currentColor", strokeWidth: active ? "1.8" : "1.85", strokeLinecap: "round", strokeLinejoin: "round", children: [_jsx("path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }), _jsx("circle", { cx: "12", cy: "7", r: "4" })] })),
        },
    ];
    const isHidden = isNavVisible === false;
    return (_jsx("nav", { "aria-label": "Bottom Navigation", className: `bottomnavbar__navigation-001 ${isHidden ? "bottomnavbar__navigation-002" : "bottomnavbar__navigation-003"}`, style: {
            paddingBottom: "max(0.35rem, env(safe-area-inset-bottom))",
            transform: isHidden ? "translateY(100%)" : "translateY(0)",
            opacity: isHidden ? 0 : 1,
            transition: "transform 0.38s cubic-bezier(0.16, 1, 0.3, 1), translate 0.38s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease",
        }, children: _jsx("div", { className: "bottomnavbar__layout-001", children: navItems.map((item) => {
                const activeTextColor = "bottomnavbar__text-002";
                const activePillBg = "bottomnavbar__container-001";
                return (_jsxs("button", { type: "button", onClick: item.onClick, title: item.tooltip, className: "bottomnavbar__action-button-001", children: [_jsx("div", { className: `bottomnavbar__pill-001 ${item.active ? activePillBg : "bottomnavbar__container-002"}`, children: item.icon(item.active) }), _jsx("span", { className: `bottomnavbar__text-001 ${item.active ? `${activeTextColor} bottomnavbar__text-003` : "bottomnavbar__text-004"}`, children: item.label })] }, item.id));
            }) }) }));
};
