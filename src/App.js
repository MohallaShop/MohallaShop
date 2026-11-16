import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useCallback, useRef } from "react";
import { CATEGORIES, SHOPS, ALL_SEARCH_PRODUCTS, findShopByIdOrSlug, slugifyShop, findCatalogProduct, } from "@/data/mockData";
import logoImg from "@/imports/mohallashop.jpg";
import mohallaBgImg from "@/imports/mohalla_bg.jpg";
import mohallaRiderImg from "@/imports/mohalla_rider.png";
import mohallaPhoneImg from "@/imports/mohalla_phone.png";
import AppSidebar from "@/components/Sidebar";
import AppHeader from "@/components/Header";
import SearchPage from "@/components/SearchPage";
import AccountPages from "@/components/AccountPages";
import AllShopsPage from "@/components/AllShopsPage";
import Deals from "./components/Deals";
import HomeCategoriesSection from "@/components/HomeCategoriesSection";
import CategoryDetailModal from "@/components/CategoryDetailModal";
import BestsellersGrid from "@/components/BestsellersGrid";
import HomeShowcases from "./components/HomeShowcases";
import HomeHeroCarousel from "./components/HomeHeroCarousel";
import ShopPage from "./components/ShopPage";
import { applySEO, getShopPageSEO, getCategoryPageSEO, getBreadcrumbJsonLd, MAIN_BASE_URL, SELLER_BASE_URL, PARTNER_BASE_URL } from "@/lib/seo";
const CATEGORY_CHIP_META = {
    all: { label: "All", emoji: "✨" },
    grocery: { label: "Grocery", emoji: "🧺" },
    "fruits-veg": { label: "Fruits & Veg", emoji: "🍎" },
    dairy: { label: "Dairy & Milk", emoji: "🥛" },
    "atta-dal": { label: "Atta, Rice & Dal", emoji: "🌾" },
    bakery: { label: "Bakery", emoji: "🍞" },
    snacks: { label: "Snacks", emoji: "🍿" },
    "oil-masala": { label: "Oil & Masale", emoji: "🌶️" },
    "personal-care": { label: "Personal Care", emoji: "🧴" },
    household: { label: "Pooja & Cleaning", emoji: "🪔" },
    medicines: { label: "Medicines", emoji: "💊" },
    "meat-fish": { label: "Eggs & Meat", emoji: "🥚" },
    "pet-care": { label: "Pet Care", emoji: "🐾" },
    electronics: { label: "Electronics", emoji: "🎧" },
};
import LocationModal from "./components/LocationModal";
import DeliveryStatusBanner from "./components/DeliveryStatusBanner";
import CartPage from "./components/CartPage";
import CartIcon from "./components/CartIcon";
import PaymentPage from "./components/PaymentPage";
import BackButton from "./components/BackButton";
import OrderTrackingPage from "./components/OrderTrackingPage";
import ActiveOrderFloatingBar from "./components/ActiveOrderFloatingBar";
import OrderDetailsPage from "./components/OrderDetailsPage";
import ComboOffersPage from "./components/ComboOffersPage";
import CategoriesPage from "./components/CategoriesPage";
import { TOP_NAV_CATEGORIES } from "./components/CategoryNavigation";
import ProductListingPage from "./components/ProductListingPage";
import ProductDetailPage from "./components/ProductDetailPage";
import Footer from "./components/Footer";
import NotFoundPage from "./components/NotFoundPage";
import PolicyModal from "./components/PolicyModal";
import PartnerPortalModal from "./components/PartnerPortalModal";
import { SellerPortalApp } from "./components/seller/SellerPortalApp";
import { AdminPortalApp } from "./components/admin/AdminPortalApp";
import { RiderPortalApp } from "./components/rider/RiderPortalApp";
import { apiFetchCart, apiAddToCart, apiUpdateCartQty, apiClearCart, apiFetchAddresses, apiCheckDeliveryServiceability, } from "@/lib/api";
import ProductVariantModal from "./components/ProductVariantModal";
import { mergeCartItems, addItemToCart, removeItemFromCart, updateItemQtyInCart, hasMultipleVariants, } from "@/lib/cartUtils";
import { ShopCards as HomeShopCards, } from "@/components/HomeSections";
import AppCartBar from "@/components/CartBar";
import { BottomNavBar } from "@/components/BottomNavBar";
import { startTopProgress, doneTopProgress } from "@/components/TopProgressBar";
import { ShopSkeleton, AccountSkeleton, AllShopsSkeleton, SearchSkeleton, HomePageSkeleton, } from "@/components/PageSkeletons";
import useIsMobile from "@/hooks/useIsMobile";
import useScrollDirection from "@/hooks/useScrollDirection";
import { supabase } from "@/lib/supabase";
import { reverseGeocodeToEnglish, getDetailedLocationFromCoords, cleanEnglishAddress, isRawCoordinate, DEFAULT_ENGLISH_ADDRESS, } from "@/lib/location";
const LOGO_STYLE = {};
const AUTH_SESSION_KEY = "MohallShop.auth.session";
const AUTH_SESSION_DAYS = 28;
const MAX_SAFE_TIMEOUT = 2147483647; // 2^31 - 1 (~24.85 days)
function readAuthSession() {
    try {
        const raw = localStorage.getItem(AUTH_SESSION_KEY);
        if (!raw)
            return null;
        const session = JSON.parse(raw);
        if (!session.user || !session.token || session.expiresAt <= Date.now()) {
            localStorage.removeItem(AUTH_SESSION_KEY);
            return null;
        }
        return session;
    }
    catch {
        localStorage.removeItem(AUTH_SESSION_KEY);
        return null;
    }
}
function createAuthToken() {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
const PROFILES_STORAGE_KEY = "MohallShop.user_profiles";
function getStoredProfile(userId) {
    try {
        const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
        if (!raw)
            return null;
        const profiles = JSON.parse(raw);
        return profiles[userId] || null;
    }
    catch {
        return null;
    }
}
function saveStoredProfile(userId, profile) {
    try {
        const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
        const profiles = raw ? JSON.parse(raw) : {};
        profiles[userId] = profile;
        localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
    }
    catch { }
}
function getInitialSupabaseUser() {
    if (typeof window === "undefined")
        return null;
    try {
        // 1. Check custom session first
        const customSession = readAuthSession();
        if (customSession?.user?.id) {
            return customSession.user;
        }
        // 2. Check Supabase persisted auth token in localStorage synchronously
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.startsWith("sb-") && key.endsWith("-auth-token"))) {
                const raw = localStorage.getItem(key);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    const supaUser = parsed?.user || parsed?.currentSession?.user;
                    if (supaUser?.id) {
                        const cachedProfile = getStoredProfile(supaUser.id);
                        const userMeta = supaUser.user_metadata || {};
                        const supaEmail = supaUser.email || "";
                        return {
                            id: supaUser.id,
                            email: supaEmail,
                            name: userMeta.name || cachedProfile?.name || supaEmail.split("@")[0] || "Customer",
                            mobile: userMeta.mobile || cachedProfile?.mobile || "",
                            avatar: userMeta.avatar || cachedProfile?.avatar || "",
                        };
                    }
                }
            }
        }
    }
    catch (e) {
        console.warn("Could not read initial Supabase session synchronously:", e);
    }
    return null;
}
function hasPotentialAuthSession() {
    if (typeof window === "undefined")
        return false;
    try {
        if (localStorage.getItem(AUTH_SESSION_KEY))
            return true;
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.startsWith("sb-") && key.endsWith("-auth-token"))) {
                return true;
            }
        }
    }
    catch { }
    return false;
}
function getStoredProfileByEmail(email) {
    try {
        const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
        if (!raw)
            return null;
        const profiles = JSON.parse(raw);
        const clean = email.trim().toLowerCase();
        for (const key of Object.keys(profiles)) {
            if (profiles[key]?.email?.toLowerCase() === clean) {
                return profiles[key];
            }
        }
        return null;
    }
    catch {
        return null;
    }
}
// ─── Types ────────────────────────────────────────────────────────────────────
// ─── Icons ────────────────────────────────────────────────────────────────────
function Icon({ name }) {
    const icons = {
        home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
        shop: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z",
        grid: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
        orders: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
        heart: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
        wallet: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
        credit: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
        sub: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
        refer: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
        seller: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
        support: "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z",
    };
    return (_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", className: "app__icon-001", children: (icons[name] || "")
            .split("M")
            .filter(Boolean)
            .map((d, i) => (_jsx("path", { d: "M" + d }, i))) }));
}
// ─── Sidebar ──────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
    { icon: "home", label: "Home", active: true },
    { icon: "shop", label: "Browse Shops" },
    { icon: "grid", label: "Categories" },
    { icon: "orders", label: "My Orders" },
    { icon: "heart", label: "Favourites" },
    { icon: "wallet", label: "Wallet" },
    { icon: "credit", label: "Credits & Loans", badge: "New" },
    { icon: "sub", label: "Subscriptions" },
    { icon: "seller", label: "Become a Seller" },
    { icon: "support", label: "Support" },
];
const SIDEBAR_COLLAPSED = 60;
const SIDEBAR_EXPANDED = 220;
function SidebarCategories({ expanded }) {
    const [active, setActive] = useState(0);
    return (_jsxs("div", { className: "app__container-001", children: [expanded && (_jsx("div", { className: "app__container-002", children: "Categories" })), CATEGORIES.map((cat, i) => (_jsxs("button", { onClick: () => setActive(i), title: !expanded ? cat.label.replace("\n", " ") : undefined, className: `app__action-button-001 ${active === i ? "app__action-button-002" : "app__action-button-003"}`, children: [active === i && (_jsx("div", { className: "app__container-003" })), _jsx("span", { style: { width: SIDEBAR_COLLAPSED, minWidth: SIDEBAR_COLLAPSED }, className: `app__text-001 ${active === i ? "app__text-002" : "app__text-003"}`, children: cat.emoji === "•••" ? (_jsx("span", { className: "app__text-004", children: "\u2022\u2022\u2022" })) : (cat.emoji) }), expanded && (_jsx("span", { className: "app__text-005 animate-fade-in", children: cat.label.replace("\n", " ") }))] }, i)))] }));
}
function Sidebar({ expanded, onToggle, isMobile, }) {
    return (_jsxs(_Fragment, { children: [expanded && isMobile && (_jsx("div", { className: "app__overlay-001", onClick: onToggle })), _jsxs("aside", { style: isMobile
                    ? {
                        width: SIDEBAR_EXPANDED,
                        transform: expanded ? "translateX(0)" : "translateX(-120%)",
                    }
                    : { width: expanded ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED }, className: "app__sidebar-001", children: [_jsxs("div", { className: "app__layout-001", children: [_jsx("button", { onClick: onToggle, style: { width: SIDEBAR_COLLAPSED, minWidth: SIDEBAR_COLLAPSED }, className: "app__action-button-004", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: "app__icon-001", children: _jsx("path", { d: "M4 6h16M4 12h16M4 18h16", strokeLinecap: "round" }) }) }), expanded && (_jsx("span", { className: "app__text-006 animate-fade-in", children: "Menu" }))] }), _jsx("nav", { className: "app__navigation-001", children: _jsx("div", { children: NAV_ITEMS.map((item) => (_jsxs("button", { title: !expanded ? item.label : undefined, className: `app__action-button-005 ${item.active ? "app__action-button-002" : "app__action-button-003"}`, children: [item.active && (_jsx("div", { className: "app__container-004" })), _jsx("span", { style: {
                                            width: SIDEBAR_COLLAPSED,
                                            minWidth: SIDEBAR_COLLAPSED,
                                        }, className: `app__text-007 ${item.active ? "app__text-002" : "app__text-003"}`, children: _jsx(Icon, { name: item.icon }) }), expanded && (_jsxs("span", { className: "app__text-008 animate-fade-in", children: [item.label, item.badge && (_jsx("span", { className: "app__status-badge-001", children: item.badge }))] }))] }, item.label))) }) })] })] }));
}
// ─── Profile Dropdown ─────────────────────────────────────────────────────────
const PROFILE_MENU = [
    { icon: "👤", label: "Personal Information" },
    { icon: "📦", label: "My Orders & Tracking" },
    { icon: "🛍️", label: "Saved Ration Basket" },
    { icon: "🛡️", label: "Security & Privacy" },
    { icon: "🎧", label: "Help & Support" },
    { icon: "❓", label: "FAQ & Policies" },
];
function ProfileDropdown({ user, onClose, onSignOut, }) {
    const displayName = user?.name || (user?.email ? user.email.split("@")[0] : "Customer");
    const displayContact = user?.mobile ? `+91 ${user.mobile}` : (user?.email || "");
    const avatarInitial = (displayName || "C").charAt(0).toUpperCase();
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: "app__overlay-002", onClick: onClose }), _jsxs("div", { className: "app__card-001", children: [_jsxs("div", { className: "app__layout-002", children: [_jsx("div", { className: "app__pill-001", children: user?.avatar ? (_jsx("img", { src: user.avatar, alt: displayName, className: "app__image-001" })) : (avatarInitial) }), _jsxs("div", { className: "app__container-005", children: [_jsx("div", { className: "app__container-006", children: displayName }), _jsx("div", { className: "app__container-007", children: displayContact })] })] }), _jsx("div", { className: "app__container-008" }), _jsxs("div", { className: "app__container-009", children: [PROFILE_MENU.map((item) => (_jsxs("button", { className: "app__action-button-006", children: [_jsx("span", { className: "app__text-009", children: item.icon }), _jsx("span", { className: "app__text-010", children: item.label })] }, item.label))), _jsx("div", { className: "app__container-010" }), _jsxs("button", { onClick: onSignOut, className: "app__danger-button-001", children: [_jsx("span", { className: "app__text-009", children: "\uD83D\uDEAA" }), _jsx("span", { className: "app__text-011", children: "Logout" })] })] })] })] }));
}
// ─── Header ───────────────────────────────────────────────────────────────────
function Header({ sidebarWidth, onBack, onCartClick, view, cartCount, user, onSignIn, onSignOut, isMobile, onMenuOpen, onRequestLocation, locationStatus, }) {
    const [profileOpen, setProfileOpen] = useState(false);
    return (_jsxs("header", { className: "app__header-001", style: { left: 0 }, children: [view === "home" ? (_jsxs("div", { className: "app__layout-003", children: [_jsx("button", { onClick: onMenuOpen, className: "app__action-button-007", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: "app__icon-001", children: _jsx("path", { d: "M4 6h16M4 12h16M4 18h16", strokeLinecap: "round" }) }) }), _jsx("img", { src: logoImg, alt: "MohallaShop", className: "app__image-002", style: LOGO_STYLE }), _jsx("span", { className: "app__text-012", children: "MohallaShop" })] })) : (_jsx(BackButton, { onClick: onBack })), _jsxs("button", { onClick: onRequestLocation, className: "app__action-button-008", children: [_jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "#5B21F5", strokeWidth: 2, className: "app__icon-002", children: [_jsx("path", { d: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z", strokeLinecap: "round", strokeLinejoin: "round" }), _jsx("path", { d: "M15 11a3 3 0 11-6 0 3 3 0 016 0z", strokeLinecap: "round", strokeLinejoin: "round" })] }), _jsxs("div", { className: "app__container-011", children: [_jsx("div", { className: "app__container-012", children: "Delivering To" }), _jsx("div", { className: "app__container-013", children: locationStatus === "granted"
                                    ? "Location enabled"
                                    : locationStatus === "denied"
                                        ? "Location unavailable"
                                        : "Choose location" })] }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: "app__icon-003", children: _jsx("path", { d: "M19 9l-7 7-7-7", strokeLinecap: "round", strokeLinejoin: "round" }) })] }), _jsxs("div", { className: "app__container-014", children: [_jsx("div", { className: "app__container-015", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: "app__icon-004", children: _jsx("path", { d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsx("input", { className: "app__form-field-001", placeholder: "Search for anything (milk, apple, medicine...)" }), _jsx("button", { className: "app__action-button-009", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: "app__icon-005", children: _jsx("path", { d: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z", strokeLinecap: "round", strokeLinejoin: "round" }) }) })] }), _jsxs("div", { className: "app__layout-004", children: [_jsxs("button", { onClick: onCartClick, className: "app__action-button-010", title: "Shopping Cart", children: [_jsx(CartIcon, { className: "app__carticon-001" }), cartCount > 0 && (_jsx("span", { className: "app__status-badge-002", children: cartCount }))] }), user ? (_jsxs("div", { className: "app__container-016", children: [_jsxs("button", { onClick: () => setProfileOpen(!profileOpen), className: "app__action-button-011 animate-fade-in", children: [_jsx("div", { className: "app__pill-002", children: user.avatar ? (_jsx("img", { src: user.avatar, alt: user.name, className: "app__image-001" })) : ((user.name || user.email || "C").charAt(0).toUpperCase()) }), _jsx("div", { className: "app__container-017", children: _jsxs("div", { className: "app__container-018", children: ["Hi, ", (user.name || user.email?.split("@")[0] || "Customer").split(" ")[0]] }) }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: "app__icon-003", children: _jsx("path", { d: "M19 9l-7 7-7-7", strokeLinecap: "round", strokeLinejoin: "round" }) })] }), profileOpen && (_jsx(ProfileDropdown, { user: user, onClose: () => setProfileOpen(false), onSignOut: () => {
                                    onSignOut();
                                    setProfileOpen(false);
                                } }))] })) : (_jsxs("button", { onClick: onSignIn, className: "app__action-button-012 animate-fade-in", children: ["Login", _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: "app__icon-005", children: _jsx("path", { d: "M11 16l-4-4m0 0l4-4m-4 4h14", strokeLinecap: "round", strokeLinejoin: "round" }) })] }))] })] }));
}
// ─── Home Page Components ─────────────────────────────────────────────────────
function HeroBanner() {
    const [riderEntered, setRiderEntered] = useState(false);
    const scrollToShops = () => {
        document.getElementById("shops")?.scrollIntoView({ behavior: "smooth" });
    };
    const scrollToHowItWorks = () => {
        const target = document.getElementById("shops");
        if (target) {
            target.scrollIntoView({ behavior: "smooth" });
        }
    };
    return (_jsx("section", { className: "hero-banner-root animate-fade-in", "aria-label": "MohallaShop Hero Banner", children: _jsxs("div", { className: "hero-banner-container", children: [_jsxs("div", { className: "hero-content-col", children: [_jsxs("h1", { className: "hero-main-heading", children: [_jsx("span", { className: "app__text-013", children: "Your Neighborhood Store." }), _jsxs("span", { className: "app__text-014", children: ["Now On Your ", _jsx("span", { className: "hero-brand-highlight", children: "Mobile." })] })] }), _jsx("p", { className: "hero-subtext-para", children: "Order fresh groceries, dairy & essentials from trusted local shops." }), _jsx("div", { className: "hero-actions-row", children: _jsxs("button", { onClick: scrollToShops, className: "btn-hero-primary", "aria-label": "Shop Near Me", children: [_jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "app__icon-006", children: _jsx("path", { d: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z", strokeLinecap: "round", strokeLinejoin: "round" }) }), _jsx("span", { children: "Shop Near Me" })] }) }), _jsxs("div", { className: "hero-features-flow app__layout-005", children: [_jsxs("div", { className: "hero-feature-item", children: [_jsx("span", { className: "hero-feature-icon app__text-015", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: "app__icon-005", children: [_jsx("path", { d: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }), _jsx("polyline", { points: "9 22 9 12 15 12 15 22" })] }) }), _jsx("span", { children: "Verified Stores" })] }), _jsxs("div", { className: "hero-feature-item", children: [_jsx("span", { className: "hero-feature-icon app__text-016", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "app__icon-005", children: _jsx("path", { d: "M13 2L3 14h9l-1 8 10-12h-9l1-8z", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsxs("span", { children: [_jsx("span", { className: "app__text-017", children: "15-30 Min" }), _jsx("span", { className: "app__text-018", children: "15-30 Min Delivery" })] })] }), _jsxs("div", { className: "hero-feature-item app__container-019", children: [_jsx("span", { className: "hero-feature-icon app__text-019", children: _jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, className: "app__icon-005", children: [_jsx("path", { d: "M12 2a10 10 0 0 1 10 10c0 5.523-4.477 10-10 10S2 17.523 2 12c0-2.5 1-4.8 2.6-6.6L12 2z" }), _jsx("path", { d: "M12 2v20" })] }) }), _jsx("span", { children: "Fresh & Local" })] })] })] }), _jsxs("div", { className: "hero-visual-col", children: [_jsx("img", { src: mohallaBgImg, alt: "MohallaShop Neighborhood Scene", className: "hero-bg-scene" }), _jsx("div", { className: "hero-bg-fade" }), _jsx("div", { className: "hero-phone-wrap hero-phone-float", children: _jsx("img", { src: mohallaPhoneImg, alt: "MohallaShop Live Tracking & Map Route", className: "hero-phone-img" }) }), _jsx("div", { className: `hero-rider-wrap ${riderEntered ? "hero-scooter-idle" : "hero-rider-enter"}`, onAnimationEnd: () => setRiderEntered(true), children: _jsx("img", { src: mohallaRiderImg, alt: "MohallaShop Delivery Boy on Scooter", className: "hero-rider-img" }) }), _jsxs("div", { className: "hero-delivery-badge hero-badge-float", children: [_jsx("div", { className: "hero-badge-bolt app__container-020", children: _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "app__icon-005", children: _jsx("path", { d: "M13 2L3 14h9l-1 8 10-12h-9l1-8z", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), _jsxs("div", { children: [_jsx("div", { className: "hero-badge-text-primary", children: "15-30 min" }), _jsx("div", { className: "hero-badge-text-sub", children: "delivery" })] })] })] })] }) }));
}
function Categories() {
    const [active, setActive] = useState(0);
    return (_jsx("div", { className: "app__layout-006 animate-slide-up stagger-2", style: { scrollbarWidth: "none" }, children: CATEGORIES.map((cat, i) => (_jsxs("button", { onClick: () => setActive(i), className: `app__action-button-013 hover-lift ${active === i ? "app__action-button-014" : "app__action-button-015"}`, children: [_jsx("div", { className: "app__container-021", children: cat.emoji }), _jsx("div", { className: "app__container-022", children: cat.label })] }, i))) }));
}
// ─── Cart Page is modularly imported from "@/components/CartPage" ───────────────
// ─── Helpers: Phone Normalization ──────────────────────────────────────────
function normalizePhone(raw) {
    const digits = (raw || "").replace(/\D/g, "");
    if (digits.length === 10)
        return `+91${digits}`;
    if (digits.length === 12 && digits.startsWith("91"))
        return `+${digits}`;
    return digits;
}
// ─── OTP Input (Single 6-digit input box) ───────────────────────────────────
function OtpInput({ value, onChange, disabled = false, autoFocus = true, }) {
    const inputRef = useRef(null);
    const handleChange = (e) => {
        const raw = e.target.value.replace(/\D/g, "").slice(0, 6);
        onChange(raw);
    };
    return (_jsxs("div", { className: "app__layout-007", children: [_jsx("div", { className: "app__container-023", children: _jsx("input", { ref: inputRef, type: "text", inputMode: "numeric", pattern: "[0-9]*", maxLength: 6, autoFocus: autoFocus, disabled: disabled, value: value, onChange: handleChange, placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", className: "app__form-field-002" }) }), _jsx("p", { className: "app__copy-001", children: "Enter all 6 digits in the box above" })] }));
}
// ─── Login Page ───────────────────────────────────────────────────────────────
function LoginPage({ onLogin, onGoRegister, onBack, }) {
    const [step, setStep] = useState("details");
    const [identifier, setIdentifier] = useState("");
    const [resolvedEmail, setResolvedEmail] = useState("");
    const [resolvedMobile, setResolvedMobile] = useState("");
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [infoMsg, setInfoMsg] = useState("");
    const [newUserNotice, setNewUserNotice] = useState(false);
    const [timer, setTimer] = useState(0);
    const [viewportHeight, setViewportHeight] = useState(null);
    const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
    const [isInputFocused, setIsInputFocused] = useState(false);
    // Mobile virtual keyboard state and visual viewport tracking
    useEffect(() => {
        if (typeof window === "undefined")
            return;
        const vv = window.visualViewport;
        const handleResize = () => {
            if (vv) {
                const height = vv.height;
                const keyboardActive = height < window.innerHeight * 0.82;
                setIsKeyboardOpen(keyboardActive);
                setViewportHeight(height);
            }
            else {
                setViewportHeight(window.innerHeight);
            }
        };
        handleResize();
        if (vv) {
            vv.addEventListener("resize", handleResize);
            vv.addEventListener("scroll", handleResize);
        }
        else {
            window.addEventListener("resize", handleResize);
        }
        return () => {
            if (vv) {
                vv.removeEventListener("resize", handleResize);
                vv.removeEventListener("scroll", handleResize);
            }
            else {
                window.removeEventListener("resize", handleResize);
            }
        };
    }, []);
    useEffect(() => {
        if (timer <= 0)
            return;
        const t = setTimeout(() => setTimer(timer - 1), 1000);
        return () => clearTimeout(t);
    }, [timer]);
    // Restore pending OTP state ONLY on browser reload/refresh while on OTP screen
    useEffect(() => {
        try {
            const saved = sessionStorage.getItem("MohallShop_pending_login");
            if (saved) {
                const parsed = JSON.parse(saved);
                const navEntry = performance.getEntriesByType?.("navigation")?.[0];
                const isReload = navEntry?.type === "reload" || performance?.navigation?.type === 1;
                if (isReload && parsed.step === "otp" && (parsed.email || parsed.identifier) && Date.now() - parsed.sentAt < 600 * 1000) {
                    setStep("otp");
                    if (parsed.identifier)
                        setIdentifier(parsed.identifier);
                    if (parsed.email)
                        setResolvedEmail(parsed.email);
                    if (parsed.mobile)
                        setResolvedMobile(parsed.mobile);
                    const elapsed = Math.floor((Date.now() - parsed.sentAt) / 1000);
                    setTimer(Math.max(0, 60 - elapsed));
                    setInfoMsg(`Verification code sent to ${parsed.email || parsed.identifier}`);
                    return;
                }
                // If not a reload or expired, clear and remain on initial login screen
                sessionStorage.removeItem("MohallShop_pending_login");
            }
        }
        catch { }
    }, []);
    const sendOtp = async () => {
        const raw = identifier.trim();
        if (!raw) {
            setError("Please enter your email address or mobile number");
            return;
        }
        const isEmail = raw.includes("@");
        const cleanDigits = raw.replace(/\D/g, "");
        if (isEmail) {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.toLowerCase())) {
                setError("Please enter a valid email address");
                return;
            }
        }
        else {
            if (cleanDigits.length < 10) {
                setError("Please enter a valid 10-digit Indian mobile number or email address");
                return;
            }
        }
        setError("");
        setNewUserNotice(false);
        setLoading(true);
        try {
            // 1. Resolve registered email (if mobile was entered) or check account
            let targetEmail = isEmail ? raw.toLowerCase() : "";
            let targetMobile = !isEmail ? (cleanDigits.length === 10 ? `+91${cleanDigits}` : raw) : "";
            try {
                const res = await fetch("/api/auth/resolve-account", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ identifier: raw }),
                });
                const data = await res.json();
                if (res.ok && data?.email) {
                    targetEmail = data.email;
                    if (data.mobile)
                        targetMobile = data.mobile;
                }
                else if (res.status === 404) {
                    setError(data.error || "No account found. Please create an account first.");
                    setNewUserNotice(true);
                    setTimeout(() => {
                        onGoRegister(isEmail ? raw : "", !isEmail ? cleanDigits.slice(-10) : "");
                    }, 1500);
                    setLoading(false);
                    return;
                }
            }
            catch (err) {
                console.warn("Resolve account notice:", err);
            }
            if (!targetEmail) {
                setError("Could not find registered email for this account. Please create an account first.");
                setLoading(false);
                return;
            }
            setResolvedEmail(targetEmail);
            setResolvedMobile(targetMobile);
            // Check server OTP guard (cooldown and lockout)
            try {
                const guardRes = await fetch("/api/auth/otp/guard", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: targetEmail, action: "send" }),
                });
                const guardData = await guardRes.json().catch(() => ({}));
                if (guardRes.status === 429 || !guardData.allowed) {
                    setError(guardData.error || "Too many OTP requests. Please wait a moment.");
                    setLoading(false);
                    return;
                }
            }
            catch (err) {
                console.warn("OTP guard notice:", err);
            }
            // 2. Send Supabase Email OTP with shouldCreateUser: false
            const { error: supaError } = await supabase.auth.signInWithOtp({
                email: targetEmail,
                options: {
                    shouldCreateUser: false,
                },
            });
            if (supaError) {
                const isNewUser = supaError.status === 422 ||
                    supaError.message?.toLowerCase().includes("signups not allowed") ||
                    supaError.message?.toLowerCase().includes("user not found") ||
                    supaError.code === "otp_disabled";
                if (isNewUser) {
                    setError("");
                    setNewUserNotice(true);
                    setTimeout(() => {
                        onGoRegister(isEmail ? raw : targetEmail, !isEmail ? cleanDigits.slice(-10) : "");
                    }, 1500);
                    setLoading(false);
                    return;
                }
                if (supaError.status === 429 || supaError.message?.toLowerCase().includes("rate limit")) {
                    setError("Too many requests. Please wait a moment before trying again.");
                }
                else {
                    setError(supaError.message || "Failed to send OTP to email. Please try again.");
                }
                setLoading(false);
                return;
            }
            try {
                sessionStorage.setItem("MohallShop_pending_login", JSON.stringify({
                    step: "otp",
                    identifier: raw,
                    email: targetEmail,
                    mobile: targetMobile,
                    sentAt: Date.now(),
                }));
            }
            catch { }
            setInfoMsg(`Verification code sent to ${targetEmail}`);
            setStep("otp");
            setOtp("");
            setTimer(60);
        }
        catch {
            setError("Unable to connect to authentication service. Please try again.");
        }
        finally {
            setLoading(false);
        }
    };
    const verifyOtp = async () => {
        const enteredOtp = otp.trim();
        if (enteredOtp.length !== 6) {
            setError("Please enter the 6-digit OTP code");
            return;
        }
        setError("");
        setLoading(true);
        const cleanEmail = (resolvedEmail || identifier).trim().toLowerCase();
        // 1. Check server OTP guard lockout before verifying
        try {
            const guardRes = await fetch("/api/auth/otp/guard", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: cleanEmail, action: "check" }),
            });
            const guardData = await guardRes.json().catch(() => ({}));
            if (guardRes.status === 429 || guardData.locked) {
                setError(guardData.error || "Too many failed attempts. This OTP challenge has been locked for 15 minutes.");
                setLoading(false);
                return;
            }
        }
        catch (err) {
            console.warn("OTP check guard notice:", err);
        }
        try {
            const { data, error: supaError } = await supabase.auth.verifyOtp({
                email: cleanEmail,
                token: enteredOtp,
                type: "email",
            });
            if (supaError) {
                let attemptsMsg = "";
                try {
                    const failRes = await fetch("/api/auth/otp/guard", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email: cleanEmail, action: "fail" }),
                    });
                    const failData = await failRes.json().catch(() => ({}));
                    if (failData.locked) {
                        setError(failData.error || "Maximum 3 attempts exceeded. This OTP challenge has been locked for 15 minutes.");
                        setLoading(false);
                        return;
                    }
                    else if (failData.remaining !== undefined) {
                        attemptsMsg = ` (${failData.remaining} attempt${failData.remaining === 1 ? "" : "s"} remaining)`;
                    }
                }
                catch { }
                if (supaError.message?.toLowerCase().includes("expired")) {
                    setError("OTP code has expired. Please click resend to get a new code.");
                }
                else if (supaError.message?.toLowerCase().includes("invalid") ||
                    supaError.message?.toLowerCase().includes("token")) {
                    setError(`Invalid OTP code. Please check your email and try again.${attemptsMsg}`);
                }
                else {
                    setError((supaError.message || "Invalid OTP code") + attemptsMsg);
                }
                setLoading(false);
                return;
            }
            // Successful verification: clear OTP guard record
            fetch("/api/auth/otp/guard", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: cleanEmail, action: "success" }),
            }).catch(() => { });
            if (!data.user) {
                setError("Verification succeeded but user session could not be established.");
                setLoading(false);
                return;
            }
            const supaUser = data.user;
            let profileMobile = "";
            let profileName = "";
            try {
                const { data: profileData } = await supabase
                    .from("profiles")
                    .select("*")
                    .or(`id.eq.${supaUser.id},supabase_user_id.eq.${supaUser.id}`)
                    .maybeSingle();
                if (profileData) {
                    profileMobile = profileData.mobile || "";
                    profileName = profileData.name || "";
                }
            }
            catch (err) {
                console.warn("Could not load profile:", err);
            }
            if (!profileMobile && supaUser.user_metadata?.mobile) {
                profileMobile = supaUser.user_metadata.mobile;
            }
            const userMeta = supaUser.user_metadata || {};
            const cachedProfile = getStoredProfile(supaUser.id);
            const loggedInUser = {
                id: supaUser.id,
                name: profileName || userMeta.name || cachedProfile?.name || cleanEmail.split("@")[0] || "Customer",
                email: cleanEmail,
                mobile: profileMobile || resolvedMobile || "",
                avatar: userMeta.avatar || cachedProfile?.avatar || "",
            };
            try {
                sessionStorage.removeItem("MohallShop_pending_login");
            }
            catch { }
            saveStoredProfile(supaUser.id, loggedInUser);
            onLogin(loggedInUser);
        }
        catch {
            setError("Could not verify OTP. Please try again.");
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs("div", { style: {
            minHeight: "100dvh",
            height: viewportHeight ? `${viewportHeight}px` : "100dvh",
            contain: "paint",
        }, className: "app__layout-008 no-scrollbar", children: [_jsxs("div", { className: "app__positioned-layer-001", style: { contain: "paint" }, children: [_jsx("div", { className: "app__pill-003" }), _jsxs("svg", { className: "app__icon-007", viewBox: "0 0 200 200", fill: "currentColor", children: [_jsx("path", { d: "M45 0 C75 55 135 95 200 105 L200 0 Z", opacity: "0.65" }), _jsx("path", { d: "M95 0 C125 75 165 125 200 155 L200 0 Z", opacity: "0.35" })] })] }), _jsx("div", { className: "app__layout-009", children: _jsx("button", { type: "button", onClick: () => {
                        try {
                            sessionStorage.removeItem("MohallShop_pending_login");
                        }
                        catch { }
                        if (step === "otp") {
                            setOtp("");
                            setStep("details");
                            setError("");
                            setInfoMsg("");
                        }
                        else {
                            onBack();
                        }
                    }, "aria-label": "Go back", className: "app__action-button-016", children: _jsx("svg", { className: "app__icon-008", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 19l-7-7 7-7" }) }) }) }), _jsx("div", { className: "app__layout-010", children: step === "details" ? (_jsxs("form", { onSubmit: (event) => {
                        event.preventDefault();
                        sendOtp();
                    }, className: "app__form-001", children: [_jsxs("div", { className: "app__layout-011", children: [_jsxs("div", { className: `app__layout-012 ${isKeyboardOpen ? "app__container-024" : "app__container-025"}`, children: [_jsx("div", { className: "app__layout-013", children: _jsx("img", { src: logoImg, alt: "MohallaShop", className: "app__image-001", style: LOGO_STYLE }) }), _jsxs("div", { className: "app__container-026", children: ["Mohalla", _jsx("span", { className: "app__text-020", children: "Shop" })] })] }), _jsxs("div", { className: `app__container-027 ${isKeyboardOpen ? "app__container-028" : "app__container-029"}`, children: [_jsx("h2", { className: "app__heading-001", children: "Enter your mobile number or Email ID" }), _jsx("p", { className: "app__copy-002", children: "We'll send a 6-digit verification code to log you in" })] }), _jsx("div", { className: "app__container-030", children: _jsxs("div", { className: `app__layout-014 ${isInputFocused
                                            ? "app__container-031"
                                            : "app__container-032"}`, children: [_jsx("span", { className: "app__text-021", children: _jsx("svg", { className: "app__icon-001", viewBox: "0 0 20 20", fill: "currentColor", children: _jsx("path", { fillRule: "evenodd", d: "M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z", clipRule: "evenodd" }) }) }), _jsx("div", { className: "app__container-033" }), _jsx("input", { id: "login-identifier", value: identifier, onChange: (e) => {
                                                    setIdentifier(e.target.value);
                                                    setError("");
                                                }, onFocus: () => setIsInputFocused(true), onBlur: () => setIsInputFocused(false), placeholder: "Mobile number / Email ID", type: "text", autoComplete: "username", autoFocus: true, className: "app__form-field-003" })] }) }), _jsxs("p", { className: "app__copy-003", children: ["By continuing, you agree to our", _jsx("br", {}), _jsx("button", { type: "button", onClick: () => window.dispatchEvent(new CustomEvent('MohallShop-open-policy', { detail: 'terms' })), className: "app__action-button-017", children: "Terms of Service" }), " ", "and", " ", _jsx("button", { type: "button", onClick: () => window.dispatchEvent(new CustomEvent('MohallShop-open-policy', { detail: 'privacy' })), className: "app__action-button-017", children: "Privacy Policy" }), "."] }), newUserNotice && (_jsx("div", { className: "app__container-034 animate-fade-in", children: "\uD83D\uDC4B No account found. Redirecting to registration\u2026" })), error && (_jsxs("p", { className: "app__copy-004 animate-shake", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: error })] }))] }), _jsx("div", { className: `app__container-035 ${isKeyboardOpen
                                ? "app__container-036"
                                : "app__container-037"}` }), _jsx("div", { className: "app__container-038", children: _jsx("button", { type: "submit", disabled: loading || !identifier.trim(), className: "app__action-button-018", children: loading ? (_jsxs(_Fragment, { children: [_jsxs("svg", { className: "app__icon-009", viewBox: "0 0 24 24", fill: "none", children: [_jsx("circle", { className: "app__circle-001", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "app__path-001", fill: "currentColor", d: "M4 12a8 8 0 018-8v8H4z" })] }), _jsx("span", { children: "Sending OTP\u2026" })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Continue" }), _jsx("span", { className: "app__text-022", children: "\u2192" })] })) }) })] })) : (
                /* OTP Verification Step */
                _jsx("div", { className: "app__layout-015", children: _jsxs("div", { className: "app__layout-011", children: [_jsxs("div", { className: "app__layout-016", children: [_jsx("div", { className: "app__layout-013", children: _jsx("img", { src: logoImg, alt: "MohallaShop", className: "app__image-001", style: LOGO_STYLE }) }), _jsxs("div", { className: "app__container-026", children: ["Mohalla", _jsx("span", { className: "app__text-020", children: "Shop" })] })] }), _jsxs("div", { className: "app__container-039", children: [_jsx("h2", { className: "app__heading-002", children: "Verify Your Email" }), _jsx("div", { className: "app__container-040", children: _jsxs("p", { className: "app__copy-005", children: [_jsx("span", { children: "\uD83D\uDCE9" }), _jsxs("span", { className: "app__text-023", children: ["Verification code sent to ", resolvedEmail || identifier] })] }) })] }), _jsxs("form", { onSubmit: (event) => {
                                    event.preventDefault();
                                    verifyOtp();
                                }, className: "app__form-002", children: [_jsxs("div", { className: "app__container-041", children: [_jsx("label", { className: "app__field-label-001", children: "Enter the 6-digit OTP sent to your email" }), _jsx(OtpInput, { value: otp, onChange: (v) => {
                                                    setOtp(v);
                                                    setError("");
                                                } })] }), _jsxs("div", { className: "app__layout-017", children: [_jsxs("div", { className: "app__layout-018", children: [_jsx("span", { className: "app__text-024", children: "\uD83D\uDCA1" }), _jsxs("span", { className: "app__text-023", children: ["Not in inbox? Check ", _jsx("b", { children: "Spam" }), " or ", _jsx("b", { children: "Updates" }), " folder"] })] }), _jsx("a", { href: "https://mail.google.com", target: "_blank", rel: "noopener noreferrer", className: "app__a-001", children: "Open Gmail \u2197" })] }), error && (_jsxs("p", { className: "app__copy-006", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: error })] })), _jsx("button", { type: "submit", disabled: loading || otp.length !== 6, className: "app__action-button-018", children: loading ? (_jsxs(_Fragment, { children: [_jsxs("svg", { className: "app__icon-010", viewBox: "0 0 24 24", fill: "none", children: [_jsx("circle", { className: "app__circle-001", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "app__path-001", fill: "currentColor", d: "M4 12a8 8 0 018-8v8H4z" })] }), _jsx("span", { children: "Verifying\u2026" })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Verify Email" }), _jsx("span", { className: "app__text-025", children: "\u2192" })] })) }), _jsxs("div", { className: "app__layout-019", children: [timer > 0 ? (_jsxs("span", { children: ["Resend OTP in (", timer, "s)"] })) : (_jsx("button", { type: "button", onClick: sendOtp, className: "app__action-button-019", children: "Resend OTP" })), _jsx("button", { type: "button", onClick: () => {
                                                    try {
                                                        sessionStorage.removeItem("MohallShop_pending_login");
                                                    }
                                                    catch { }
                                                    setOtp("");
                                                    setStep("details");
                                                    setError("");
                                                    setInfoMsg("");
                                                }, className: "app__action-button-020", children: "Change email / mobile" })] })] })] }) })) })] }));
}
// ─── Register Page ────────────────────────────────────────────────────────────
function RegisterPage({ initialEmail = "", initialMobile = "", onLogin, onGoLogin, onBack, }) {
    const [step, setStep] = useState("details");
    const [name, setName] = useState("");
    const [email, setEmail] = useState(initialEmail || "");
    const [mobile, setMobile] = useState(initialMobile || "");
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [infoMsg, setInfoMsg] = useState("");
    const [errors, setErrors] = useState({});
    const [timer, setTimer] = useState(0);
    const [viewportHeight, setViewportHeight] = useState(null);
    const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
    const [focusedField, setFocusedField] = useState(null);
    useEffect(() => {
        if (typeof window === "undefined")
            return;
        const vv = window.visualViewport;
        const handleResize = () => {
            if (vv) {
                const height = vv.height;
                const keyboardActive = height < window.innerHeight * 0.82;
                setIsKeyboardOpen(keyboardActive);
                setViewportHeight(height);
            }
            else {
                setViewportHeight(window.innerHeight);
            }
        };
        handleResize();
        if (vv) {
            vv.addEventListener("resize", handleResize);
            vv.addEventListener("scroll", handleResize);
        }
        else {
            window.addEventListener("resize", handleResize);
        }
        return () => {
            if (vv) {
                vv.removeEventListener("resize", handleResize);
                vv.removeEventListener("scroll", handleResize);
            }
            else {
                window.removeEventListener("resize", handleResize);
            }
        };
    }, []);
    useEffect(() => {
        if (initialEmail && !email)
            setEmail(initialEmail);
        if (initialMobile && !mobile)
            setMobile(initialMobile);
    }, [initialEmail, initialMobile]);
    useEffect(() => {
        if (timer <= 0)
            return;
        const t = setTimeout(() => setTimer(timer - 1), 1000);
        return () => clearTimeout(t);
    }, [timer]);
    // Restore pending OTP state on refresh (TEST 5)
    useEffect(() => {
        try {
            const saved = sessionStorage.getItem("MohallShop_pending_reg");
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed.email && Date.now() - parsed.sentAt < 600 * 1000) {
                    setStep("otp");
                    if (parsed.name)
                        setName(parsed.name);
                    if (parsed.email)
                        setEmail(parsed.email);
                    if (parsed.mobile)
                        setMobile(parsed.mobile);
                    const elapsed = Math.floor((Date.now() - parsed.sentAt) / 1000);
                    setTimer(Math.max(0, 60 - elapsed));
                    setInfoMsg(`Verification code sent to ${parsed.email}`);
                }
                else {
                    sessionStorage.removeItem("MohallShop_pending_reg");
                }
            }
        }
        catch { }
    }, []);
    const validate = () => {
        const e = {};
        if (!name.trim() || name.trim().length < 2) {
            e.name = "Enter your full name (min 2 characters)";
        }
        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            e.email = "Enter a valid email address to receive OTP";
        }
        const cleanMobile = mobile.replace(/\D/g, "");
        if (!cleanMobile || cleanMobile.length !== 10) {
            e.mobile = "Enter a valid 10-digit mobile number";
        }
        return e;
    };
    const sendOtp = async () => {
        const e = validate();
        setErrors(e);
        if (Object.keys(e).length > 0)
            return;
        setLoading(true);
        const cleanEmail = email.trim().toLowerCase();
        const cleanName = name.trim();
        const cleanMobile = `+91${mobile.replace(/\D/g, "")}`;
        // Check server OTP guard (cooldown and lockout)
        try {
            const guardRes = await fetch("/api/auth/otp/guard", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: cleanEmail, action: "send" }),
            });
            const guardData = await guardRes.json().catch(() => ({}));
            if (guardRes.status === 429 || !guardData.allowed) {
                setErrors({ email: guardData.error || "Too many OTP requests. Please wait a moment." });
                setLoading(false);
                return;
            }
        }
        catch (err) {
            console.warn("OTP guard notice:", err);
        }
        try {
            const { error: supaError } = await supabase.auth.signInWithOtp({
                email: cleanEmail,
                options: {
                    shouldCreateUser: true,
                    data: {
                        name: cleanName,
                        mobile: cleanMobile,
                    },
                },
            });
            if (supaError) {
                if (supaError.status === 429 || supaError.message?.toLowerCase().includes("rate limit")) {
                    setErrors({ email: "Too many requests. Please wait a minute before requesting another OTP." });
                }
                else {
                    setErrors({ email: supaError.message || "Failed to send OTP to email" });
                }
                setLoading(false);
                return;
            }
            try {
                sessionStorage.setItem("MohallShop_pending_reg", JSON.stringify({
                    step: "otp",
                    name: cleanName,
                    email: cleanEmail,
                    mobile: mobile.replace(/\D/g, ""),
                    sentAt: Date.now(),
                }));
            }
            catch { }
            setInfoMsg(`Verification code sent to ${cleanEmail}`);
            setStep("otp");
            setOtp("");
            setTimer(60);
        }
        catch {
            setErrors({ email: "Could not connect to authentication service. Please try again." });
        }
        finally {
            setLoading(false);
        }
    };
    const verifyAndRegister = async () => {
        const enteredOtp = otp.trim();
        if (enteredOtp.length !== 6) {
            setErrors({ otp: "Enter the 6-digit OTP code" });
            return;
        }
        setErrors({});
        setLoading(true);
        const cleanEmail = email.trim().toLowerCase();
        const cleanName = name.trim();
        const cleanMobile = `+91${mobile.replace(/\D/g, "")}`;
        // 1. Check server OTP guard lockout before verifying
        try {
            const guardRes = await fetch("/api/auth/otp/guard", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: cleanEmail, action: "check" }),
            });
            const guardData = await guardRes.json().catch(() => ({}));
            if (guardRes.status === 429 || guardData.locked) {
                setErrors({ otp: guardData.error || "Too many failed attempts. This OTP challenge has been locked for 15 minutes." });
                setLoading(false);
                return;
            }
        }
        catch (err) {
            console.warn("OTP check guard notice:", err);
        }
        try {
            const { data, error: supaError } = await supabase.auth.verifyOtp({
                email: cleanEmail,
                token: enteredOtp,
                type: "email",
            });
            if (supaError) {
                let attemptsMsg = "";
                try {
                    const failRes = await fetch("/api/auth/otp/guard", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email: cleanEmail, action: "fail" }),
                    });
                    const failData = await failRes.json().catch(() => ({}));
                    if (failData.locked) {
                        setErrors({ otp: failData.error || "Maximum 3 attempts exceeded. This OTP challenge has been locked for 15 minutes." });
                        setLoading(false);
                        return;
                    }
                    else if (failData.remaining !== undefined) {
                        attemptsMsg = ` (${failData.remaining} attempt${failData.remaining === 1 ? "" : "s"} remaining)`;
                    }
                }
                catch { }
                if (supaError.message?.toLowerCase().includes("expired")) {
                    setErrors({ otp: "OTP code has expired. Please request a new code." });
                }
                else if (supaError.message?.toLowerCase().includes("invalid") ||
                    supaError.message?.toLowerCase().includes("token")) {
                    setErrors({ otp: `Invalid OTP code. Please check your email.${attemptsMsg}` });
                }
                else {
                    setErrors({ otp: (supaError.message || "Invalid OTP code") + attemptsMsg });
                }
                setLoading(false);
                return;
            }
            // Successful verification: clear OTP guard record
            fetch("/api/auth/otp/guard", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: cleanEmail, action: "success" }),
            }).catch(() => { });
            if (!data.user) {
                setErrors({ otp: "Verification succeeded but user session could not be established." });
                setLoading(false);
                return;
            }
            const supaUser = data.user;
            // Update Supabase user metadata and application profiles table
            await supabase.auth.updateUser({
                data: { name: cleanName, mobile: cleanMobile },
            }).catch(() => { });
            try {
                await supabase.from("profiles").upsert({
                    id: supaUser.id,
                    supabase_user_id: supaUser.id,
                    name: cleanName,
                    email: cleanEmail,
                    mobile: cleanMobile,
                    updated_at: new Date().toISOString(),
                }, { onConflict: "id" });
            }
            catch (err) {
                console.warn("Profile upsert notice:", err);
            }
            const loggedInUser = {
                id: supaUser.id,
                name: cleanName || cleanEmail.split("@")[0],
                mobile: cleanMobile,
                email: cleanEmail,
            };
            try {
                sessionStorage.removeItem("MohallShop_pending_reg");
            }
            catch { }
            saveStoredProfile(supaUser.id, loggedInUser);
            onLogin(loggedInUser);
        }
        catch {
            setErrors({ otp: "Could not verify code. Please try again." });
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs("div", { style: {
            minHeight: "100dvh",
            height: viewportHeight ? `${viewportHeight}px` : "100dvh",
            contain: "paint",
        }, className: "app__layout-008 no-scrollbar", children: [_jsxs("div", { className: "app__positioned-layer-001", style: { contain: "paint" }, children: [_jsx("div", { className: "app__pill-003" }), _jsxs("svg", { className: "app__icon-007", viewBox: "0 0 200 200", fill: "currentColor", children: [_jsx("path", { d: "M45 0 C75 55 135 95 200 105 L200 0 Z", opacity: "0.65" }), _jsx("path", { d: "M95 0 C125 75 165 125 200 155 L200 0 Z", opacity: "0.35" })] })] }), _jsx("div", { className: "app__container-042", children: _jsx("button", { type: "button", onClick: () => {
                        try {
                            sessionStorage.removeItem("MohallShop_pending_reg");
                        }
                        catch { }
                        if (step === "otp") {
                            setOtp("");
                            setStep("details");
                            setErrors({});
                        }
                        else {
                            onBack();
                        }
                    }, "aria-label": "Go back", className: "app__action-button-016", children: _jsx("svg", { className: "app__icon-008", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 19l-7-7 7-7" }) }) }) }), _jsx("div", { className: "app__layout-020", children: step === "details" ? (_jsx("form", { onSubmit: (event) => {
                        event.preventDefault();
                        sendOtp();
                    }, className: "app__form-001", children: _jsxs("div", { className: "app__layout-011", children: [_jsxs("div", { className: `app__layout-012 ${isKeyboardOpen ? "app__container-043" : "app__container-044"}`, children: [_jsx("div", { className: "app__layout-013", children: _jsx("img", { src: logoImg, alt: "MohallaShop", className: "app__image-001", style: LOGO_STYLE }) }), _jsxs("div", { className: "app__container-026", children: ["Mohalla", _jsx("span", { className: "app__text-020", children: "Shop" })] })] }), _jsxs("div", { className: `app__container-027 ${isKeyboardOpen ? "app__container-045" : "app__container-029"}`, children: [_jsx("h2", { className: "app__heading-002", children: "Create Account" }), _jsx("p", { className: "app__copy-007", children: "Fill in your details to get started" })] }), initialEmail && (_jsx("div", { className: "app__container-046 animate-fade-in", children: _jsxs("p", { className: "app__copy-008", children: [_jsx("span", { children: "\uD83D\uDC4B" }), _jsx("span", { children: "Welcome! Complete your details to register:" })] }) })), _jsxs("div", { className: "app__container-047", children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "reg-name", className: "app__field-label-002", children: "Full Name *" }), _jsxs("div", { className: `app__layout-021 ${errors.name
                                                    ? "app__container-048"
                                                    : focusedField === "name"
                                                        ? "app__container-031"
                                                        : "app__container-032"}`, children: [_jsx("span", { className: "app__text-021", children: _jsx("svg", { className: "app__icon-001", viewBox: "0 0 20 20", fill: "currentColor", children: _jsx("path", { fillRule: "evenodd", d: "M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z", clipRule: "evenodd" }) }) }), _jsx("div", { className: "app__container-033" }), _jsx("input", { id: "reg-name", value: name, onChange: (e) => {
                                                            setName(e.target.value);
                                                            setErrors((prev) => ({ ...prev, name: "" }));
                                                        }, onFocus: () => setFocusedField("name"), onBlur: () => setFocusedField(null), type: "text", placeholder: "Enter your full name", autoComplete: "name", autoFocus: true, className: "app__form-field-003" })] }), errors.name && (_jsxs("p", { className: "app__copy-009", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: errors.name })] }))] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "reg-email", className: "app__field-label-002", children: "Email ID (OTP will be sent here) *" }), _jsxs("div", { className: `app__layout-021 ${errors.email
                                                    ? "app__container-048"
                                                    : focusedField === "email"
                                                        ? "app__container-031"
                                                        : "app__container-032"}`, children: [_jsx("span", { className: "app__text-021", children: _jsxs("svg", { className: "app__icon-001", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: [_jsx("rect", { x: "3", y: "5", width: "18", height: "14", rx: "2" }), _jsx("polyline", { points: "3 7 12 13 21 7" })] }) }), _jsx("div", { className: "app__container-033" }), _jsx("input", { id: "reg-email", value: email, onChange: (e) => {
                                                            setEmail(e.target.value);
                                                            setErrors((prev) => ({ ...prev, email: "" }));
                                                        }, onFocus: () => setFocusedField("email"), onBlur: () => setFocusedField(null), type: "email", placeholder: "Enter your email address", autoComplete: "email", className: "app__form-field-003" })] }), errors.email && (_jsxs("p", { className: "app__copy-009", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: errors.email })] }))] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "reg-mobile", className: "app__field-label-002", children: "Mobile Number *" }), _jsxs("div", { className: `app__layout-021 ${errors.mobile
                                                    ? "app__container-048"
                                                    : focusedField === "mobile"
                                                        ? "app__container-031"
                                                        : "app__container-032"}`, children: [_jsx("span", { className: "app__text-021", children: _jsx("svg", { className: "app__icon-001", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" }) }) }), _jsx("div", { className: "app__container-033" }), _jsx("span", { className: "app__text-026", children: "+91" }), _jsx("div", { className: "app__container-049" }), _jsx("input", { id: "reg-mobile", value: mobile, onChange: (e) => {
                                                            setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
                                                            setErrors((prev) => ({ ...prev, mobile: "" }));
                                                        }, onFocus: () => setFocusedField("mobile"), onBlur: () => setFocusedField(null), type: "tel", maxLength: 10, placeholder: "Enter 10-digit mobile number", autoComplete: "tel", className: "app__form-field-003" })] }), errors.mobile && (_jsxs("p", { className: "app__copy-009", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: errors.mobile })] }))] })] }), _jsx("div", { className: "app__container-050", children: _jsx("button", { type: "submit", disabled: loading || !name.trim() || !email.trim() || mobile.replace(/\D/g, "").length !== 10, className: "app__action-button-018", children: loading ? (_jsxs(_Fragment, { children: [_jsxs("svg", { className: "app__icon-009", viewBox: "0 0 24 24", fill: "none", children: [_jsx("circle", { className: "app__circle-001", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "app__path-001", fill: "currentColor", d: "M4 12a8 8 0 018-8v8H4z" })] }), _jsx("span", { children: "Sending OTP to Email\u2026" })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Send OTP to Email" }), _jsx("span", { className: "app__text-022", children: "\u2192" })] })) }) }), _jsxs("p", { className: "app__copy-010", children: ["By registering, you agree to our", _jsx("br", {}), _jsx("button", { type: "button", onClick: () => window.dispatchEvent(new CustomEvent('MohallShop-open-policy', { detail: 'terms' })), className: "app__action-button-017", children: "Terms of Service" }), ",", " ", _jsx("button", { type: "button", onClick: () => window.dispatchEvent(new CustomEvent('MohallShop-open-policy', { detail: 'privacy' })), className: "app__action-button-017", children: "Privacy Policy" }), " ", "and", " ", _jsx("button", { type: "button", onClick: () => window.dispatchEvent(new CustomEvent('MohallShop-open-policy', { detail: 'cookie' })), className: "app__action-button-017", children: "Cookie Policy" }), "."] }), _jsxs("div", { className: "app__container-051", children: [_jsxs("span", { className: "app__text-027", children: ["Already have an account?", " "] }), _jsx("button", { type: "button", onClick: onGoLogin, className: "app__action-button-021", children: "Login" })] })] }) })) : (
                /* SCREEN 2 — OTP VERIFICATION */
                _jsx("div", { className: "app__layout-022", children: _jsxs("div", { className: "app__layout-011", children: [_jsxs("div", { className: `app__layout-012 ${isKeyboardOpen ? "app__container-043" : "app__container-044"}`, children: [_jsx("div", { className: "app__layout-013", children: _jsx("img", { src: logoImg, alt: "MohallaShop", className: "app__image-001", style: LOGO_STYLE }) }), _jsxs("div", { className: "app__container-026", children: ["Mohalla", _jsx("span", { className: "app__text-020", children: "Shop" })] })] }), _jsxs("div", { className: "app__container-039", children: [_jsx("h2", { className: "app__heading-002", children: "Verify Your Email" }), _jsx("p", { className: "app__copy-007", children: "Enter the 6-digit OTP sent to your email" })] }), _jsxs("div", { className: "app__card-002", children: [_jsx("div", { className: "app__layout-023", children: _jsxs("svg", { className: "app__icon-001", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", children: [_jsx("rect", { x: "3", y: "5", width: "18", height: "14", rx: "2" }), _jsx("polyline", { points: "3 7 12 13 21 7" })] }) }), _jsxs("div", { className: "app__container-052", children: [_jsx("p", { className: "app__copy-011", children: "Verification code sent to" }), _jsx("p", { className: "app__copy-012", children: email })] })] }), _jsxs("form", { onSubmit: (event) => {
                                    event.preventDefault();
                                    verifyAndRegister();
                                }, className: "app__form-002", children: [_jsxs("div", { className: "app__container-053", children: [_jsx("label", { className: "app__field-label-003", children: "Enter the 6-digit OTP" }), _jsx(OtpInput, { value: otp, onChange: (v) => {
                                                    setOtp(v);
                                                    setErrors({});
                                                } })] }), _jsxs("div", { className: "app__layout-017", children: [_jsxs("div", { className: "app__layout-018", children: [_jsx("span", { className: "app__text-024", children: "\uD83D\uDCA1" }), _jsxs("span", { className: "app__text-023", children: ["Not in inbox? Check ", _jsx("b", { children: "Spam" }), " or ", _jsx("b", { children: "Updates" }), " folder"] })] }), _jsx("a", { href: "https://mail.google.com", target: "_blank", rel: "noopener noreferrer", className: "app__a-001", children: "Open Gmail \u2197" })] }), errors.otp && (_jsxs("p", { className: "app__copy-013 animate-shake", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: errors.otp })] })), _jsx("div", { className: "app__container-054", children: _jsx("button", { type: "submit", disabled: loading || otp.length !== 6, className: "app__action-button-018", children: loading ? (_jsxs(_Fragment, { children: [_jsxs("svg", { className: "app__icon-009", viewBox: "0 0 24 24", fill: "none", children: [_jsx("circle", { className: "app__circle-001", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "app__path-001", fill: "currentColor", d: "M4 12a8 8 0 018-8v8H4z" })] }), _jsx("span", { children: "Verifying\u2026" })] })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "Verify Email" }), _jsx("span", { className: "app__text-022", children: "\u2192" })] })) }) }), _jsxs("div", { className: "app__layout-019", children: [timer > 0 ? (_jsxs("span", { className: "app__text-028", children: ["Resend OTP in (", timer, "s)"] })) : (_jsx("button", { type: "button", onClick: sendOtp, className: "app__action-button-019", children: "Resend OTP" })), _jsx("button", { type: "button", onClick: () => {
                                                    try {
                                                        sessionStorage.removeItem("MohallShop_pending_reg");
                                                    }
                                                    catch { }
                                                    setStep("details");
                                                    setOtp("");
                                                    setErrors({});
                                                }, className: "app__action-button-020", children: "Change email / mobile" })] })] })] }) })) })] }));
}
// ─── Cookie Consent Banner ───────────────────────────────────────────────────
const COOKIE_CONSENT_KEY = "MohallShop_cookie_consent";
function CookieConsentBanner({ onOpenPolicy }) {
    const [visible, setVisible] = useState(() => {
        try {
            return !localStorage.getItem(COOKIE_CONSENT_KEY);
        }
        catch {
            return true;
        }
    });
    const handleAccept = () => {
        try {
            localStorage.setItem(COOKIE_CONSENT_KEY, "accepted");
        }
        catch { }
        setVisible(false);
    };
    const handleDecline = () => {
        try {
            localStorage.setItem(COOKIE_CONSENT_KEY, "declined");
        }
        catch { }
        setVisible(false);
    };
    if (!visible)
        return null;
    return (_jsx("div", { className: "cookie-consent-banner", role: "dialog", "aria-label": "Cookie consent", "aria-describedby": "cookie-consent-text", children: _jsxs("div", { className: "app__layout-024", children: [_jsxs("div", { className: "app__container-055", id: "cookie-consent-text", children: [_jsxs("p", { className: "app__copy-014", children: [_jsx("span", { children: "\uD83C\uDF6A" }), " We value your privacy"] }), _jsxs("p", { className: "app__copy-015", children: ["MohallaShop uses browser storage (not tracking cookies) for essential functions like keeping you logged in and saving your cart. No third-party analytics or advertising trackers are used.", " ", _jsx("button", { type: "button", onClick: () => onOpenPolicy("cookie"), className: "app__action-button-022", children: "Read our Cookie Policy" })] })] }), _jsxs("div", { className: "app__layout-025", children: [_jsx("button", { type: "button", onClick: handleDecline, className: "app__action-button-023", children: "Decline" }), _jsx("button", { type: "button", onClick: handleAccept, className: "app__action-button-024", children: "Accept" })] })] }) }));
}
// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
    const [sidebarExpanded, setSidebarExpanded] = useState(false);
    const [sellerInitialMode, setSellerInitialMode] = useState(() => {
        if (typeof window !== "undefined") {
            const p = window.location.pathname.toLowerCase();
            const h = window.location.hostname.toLowerCase();
            const isSeller = h === "seller.mohallashop.in" || h.startsWith("seller.") || h.startsWith("shop.");
            if (p === "/seller/register" || p.startsWith("/seller/register") || (isSeller && (p === "/register" || p.startsWith("/register"))))
                return "registration";
            if (p === "/seller/status" || p.startsWith("/seller/status") || (isSeller && (p === "/status" || p.startsWith("/status"))))
                return "status";
            if (p === "/seller/dashboard" || p.startsWith("/seller/dashboard") || (isSeller && (p === "/dashboard" || p.startsWith("/dashboard"))))
                return "dashboard";
            if (p === "/seller/login" || p.startsWith("/seller/login") || (isSeller && (p === "/login" || p.startsWith("/login"))))
                return "login";
            if (isSeller && (p === "/seller" || p === "/" || p === "")) {
                try {
                    const stored = localStorage.getItem("MohallShop_seller_auth");
                    if (stored) {
                        const parsed = JSON.parse(stored);
                        if (parsed && (parsed.status === "approved" || parsed.verified)) {
                            return "dashboard";
                        }
                    }
                }
                catch { }
            }
        }
        return "intro";
    });
    // Default view: checks host first, then direct path
    const [view, setView] = useState(() => {
        if (typeof window !== "undefined") {
            const h = window.location.hostname.toLowerCase();
            const p = window.location.pathname.toLowerCase();
            // 1. Delivery Partner / Rider domain (partner.mohallashop.in, rider.*, delivery.*) or /rider, /partner, /is
            const isRiderDomain = h === "partner.mohallashop.in" ||
                h.startsWith("partner.") ||
                h.startsWith("rider.") ||
                h.startsWith("delivery.");
            if (isRiderDomain ||
                p === "/rider" ||
                p.startsWith("/rider/") ||
                p === "/partner" ||
                p.startsWith("/partner/") ||
                p === "/delivery-partner" ||
                p.startsWith("/delivery-partner/") ||
                p === "/is" ||
                p.startsWith("/is/")) {
                return "rider";
            }
            // 2. Seller domain (seller.mohallashop.in, seller.*, shop.*) or /seller
            const isSellerDomain = h === "seller.mohallashop.in" ||
                h.startsWith("seller.") ||
                h.startsWith("shop.");
            if (isSellerDomain ||
                p.startsWith("/become-a-seller") ||
                p.startsWith("/seller-partner") ||
                p.startsWith("/seller")) {
                return "seller";
            }
            if (p.startsWith("/admin") || h.startsWith("admin.")) {
                return "admin";
            }
            if (p.startsWith("/cart") || p === "/checkout")
                return "cart";
            if (p.startsWith("/track-order/"))
                return "track-order";
            if (p.startsWith("/order-success/"))
                return "order-confirmation";
            if (p.startsWith("/orders/"))
                return "order-details";
            if (p === "/orders" || p === "/account")
                return "account";
            if (p === "/login")
                return "login";
            if (p === "/register")
                return "register";
            if (p === "/search")
                return "search";
            if (p === "/all-shops")
                return "all-shops";
            if (p === "/combo-offers")
                return "combo-offers";
            if (p === "/categories")
                return "categories";
            if (p === "/products" || p === "/deals")
                return "products";
            if (p === "/product" || p.startsWith("/product/"))
                return "product-detail";
            if (p.startsWith("/shop/"))
                return "shop";
            if (p === "/" || p === "" || p === "/home")
                return "home";
            return "not-found";
        }
        return "home";
    });
    // Always clean up any legacy persisted view from localStorage & configure manual scroll restoration
    useEffect(() => {
        try {
            localStorage.removeItem("MohallShop.view");
        }
        catch { }
        if ("scrollRestoration" in window.history) {
            window.history.scrollRestoration = "manual";
        }
    }, []);
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [view]);
    const [isInitialLoading] = useState(false);
    const [headerHeight, setHeaderHeight] = useState(view === "home" ? 140 : 60);
    useEffect(() => {
        const updateHeaderHeight = () => {
            const el = document.querySelector(".app-header");
            if (el) {
                const h = Math.round(el.getBoundingClientRect().height);
                if (h > 0) {
                    setHeaderHeight((prev) => (Math.abs(prev - h) > 2 ? h : prev));
                    document.documentElement.style.setProperty("--app-header-height", `${h}px`);
                    return;
                }
            }
            // If header element is not yet found or track-order view
            if (view === "track-order") {
                setHeaderHeight(0);
                document.documentElement.style.setProperty("--app-header-height", "0px");
            }
            else {
                const fallback = view === "home" ? 140 : 60;
                setHeaderHeight((prev) => (prev > 0 ? prev : fallback));
                document.documentElement.style.setProperty("--app-header-height", `${fallback}px`);
            }
        };
        updateHeaderHeight();
        const timer1 = setTimeout(updateHeaderHeight, 60);
        const timer2 = setTimeout(updateHeaderHeight, 250);
        const timer3 = setTimeout(updateHeaderHeight, 600);
        window.addEventListener("resize", updateHeaderHeight);
        const el = document.querySelector(".app-header");
        let observer = null;
        if (el && typeof ResizeObserver !== "undefined") {
            observer = new ResizeObserver(() => {
                updateHeaderHeight();
            });
            observer.observe(el);
        }
        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
            clearTimeout(timer3);
            window.removeEventListener("resize", updateHeaderHeight);
            if (observer)
                observer.disconnect();
        };
    }, [view, isInitialLoading]);
    const [user, setUser] = useState(() => getInitialSupabaseUser());
    const [authInitializing, setAuthInitializing] = useState(() => hasPotentialAuthSession());
    const currentUserIdRef = useRef(user?.id || null);
    useEffect(() => {
        currentUserIdRef.current = user?.id || null;
    }, [user?.id]);
    const [savedAddress, setSavedAddress] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategoryIndex, setSelectedCategoryIndex] = useState(0);
    const [selectedNavCategory, setSelectedNavCategory] = useState("all");
    const [activeShop, setActiveShop] = useState(null);
    const [inlineShop, setInlineShop] = useState(null);
    const [completedOrderId, setCompletedOrderId] = useState(null);
    const [completedOrderRecord, setCompletedOrderRecord] = useState(null);
    const [trackingOrderId, setTrackingOrderId] = useState(null);
    const [detailOrderId, setDetailOrderId] = useState(null);
    const [orderDetailSource, setOrderDetailSource] = useState("orders");
    const [selectedDeliveryAddress, setSelectedDeliveryAddress] = useState(null);
    const [selectedDeliveryOption, setSelectedDeliveryOption] = useState(null);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("cod");
    // Auto-sync user's active/default saved address into selectedDeliveryAddress
    useEffect(() => {
        if (!user?.id)
            return;
        apiFetchAddresses(user.id)
            .then((list) => {
            if (list && list.length > 0) {
                const def = list.find((a) => a.is_default || a.isDefault) || list[0];
                if (def) {
                    setSelectedDeliveryAddress((prev) => prev || def);
                }
            }
        })
            .catch(() => { });
    }, [user]);
    // Live Shops State: Initialized with verified SHOPS and synchronized with /api/shops backend
    const [shops, setShops] = useState(SHOPS);
    useEffect(() => {
        fetch("/api/shops")
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
            if (data?.shops && Array.isArray(data.shops) && data.shops.length > 0) {
                const apiShops = data.shops.map((s) => {
                    const curatedMatch = SHOPS.find((cs) => cs.name.trim().toLowerCase() === (s.name || "").trim().toLowerCase());
                    const validImg = s.image_url && s.image_url !== "/images/1604719312566-8912e9227c6a.jpg"
                        ? s.image_url
                        : curatedMatch?.img || s.image_url || "/categories/placeholder.svg";
                    return {
                        id: s.id,
                        slug: s.slug || slugifyShop(s.name),
                        name: s.name,
                        tag: s.tag || s.category || "Grocery",
                        dist: s.distance || "0.4 km · Morena",
                        time: s.delivery_time || "15–25 min",
                        min: s.minimum_order || "₹99",
                        rating: String(s.rating || "4.9"),
                        img: validImg,
                        address: s.address,
                        phone: s.phone,
                        sellerId: s.seller_id,
                    };
                });
                // Deduplicate shops by normalized name and ID so duplicate database rows don't repeat the same shop
                const merged = [];
                const seenShopKeys = new Set();
                for (const s of apiShops) {
                    const key = s.name.trim().toLowerCase();
                    if (!seenShopKeys.has(key)) {
                        seenShopKeys.add(key);
                        merged.push(s);
                    }
                }
                for (const s of SHOPS) {
                    const key = s.name.trim().toLowerCase();
                    if (!seenShopKeys.has(key) && !merged.some((m) => m.id === s.id)) {
                        seenShopKeys.add(key);
                        merged.push(s);
                    }
                }
                setShops(merged);
            }
        })
            .catch((err) => console.warn("Failed to fetch live shops:", err));
    }, []);
    const [policyModalOpen, setPolicyModalOpen] = useState(false);
    const [policyModalTab, setPolicyModalTab] = useState("terms");
    const [partnerPortalOpen, setPartnerPortalOpen] = useState(false);
    const [partnerPortalType, setPartnerPortalType] = useState("merchant");
    // Listen for policy modal open events from login/register forms
    useEffect(() => {
        const handler = (e) => {
            const tab = e.detail;
            if (tab) {
                setPolicyModalTab(tab);
                setPolicyModalOpen(true);
            }
        };
        window.addEventListener("MohallShop-open-policy", handler);
        return () => window.removeEventListener("MohallShop-open-policy", handler);
    }, []);
    // Dedicated URL path and hash detection for Privacy Policy and Terms and Conditions pages
    useEffect(() => {
        if (typeof window === "undefined")
            return;
        const checkPolicyRoutes = () => {
            const path = window.location.pathname.toLowerCase();
            const hash = window.location.hash.toLowerCase();
            if (path.includes("privacy") || hash.includes("privacy")) {
                setPolicyModalTab("privacy");
                setPolicyModalOpen(true);
            }
            else if (path.includes("terms") || hash.includes("terms")) {
                setPolicyModalTab("terms");
                setPolicyModalOpen(true);
            }
            else if (path.includes("cookie") || hash.includes("cookie")) {
                setPolicyModalTab("cookie");
                setPolicyModalOpen(true);
            }
            else if (path.includes("refund") || path.includes("cancellation") || hash.includes("refund") || hash.includes("cancellation")) {
                setPolicyModalTab("cancellation");
                setPolicyModalOpen(true);
            }
        };
        checkPolicyRoutes();
        window.addEventListener("hashchange", checkPolicyRoutes);
        return () => window.removeEventListener("hashchange", checkPolicyRoutes);
    }, []);
    const [cartItems, setCartItems] = useState(() => {
        try {
            const stored = localStorage.getItem("MohallShop.cart");
            return stored ? mergeCartItems(JSON.parse(stored)) : [];
        }
        catch {
            return [];
        }
    });
    useEffect(() => {
        localStorage.setItem("MohallShop.cart", JSON.stringify(cartItems));
    }, [cartItems]);
    // Global coupon state applied to cart & carried to checkout
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    // Sync cart with backend database on mount & when user changes
    useEffect(() => {
        apiFetchCart(user?.id || null).then((dbCart) => {
            if (dbCart && Array.isArray(dbCart)) {
                setCartItems(mergeCartItems(dbCart));
            }
        });
    }, [user]);
    // When opening cart: re-verify with database for logged-in users only in background
    useEffect(() => {
        if (view === "cart" && user?.id) {
            apiFetchCart(user.id).then((dbCart) => {
                if (dbCart && Array.isArray(dbCart) && dbCart.length > 0) {
                    setCartItems(mergeCartItems(dbCart));
                }
            }).catch(() => { });
        }
    }, [view, user?.id]);
    const [walletTopUpAmount, setWalletTopUpAmount] = useState(null);
    const [onlinePayOrder, setOnlinePayOrder] = useState(null);
    // Guard: if navigating to payment with empty cart (and not for wallet top-up and not online pay for existing order), redirect cleanly without looping
    useEffect(() => {
        if (view === "payment" && !walletTopUpAmount && !onlinePayOrder && cartItems.length === 0) {
            let activeId = null;
            try {
                activeId = localStorage.getItem("MohallShop.active_order_id");
            }
            catch { }
            if (activeId) {
                navigateTo("track-order", { orderId: activeId, replace: true });
            }
            else {
                navigateTo("home", { replace: true });
            }
        }
    }, [view, cartItems.length, walletTopUpAmount, onlinePayOrder]);
    const [postLoginView, setPostLoginView] = useState("home");
    const [registerEmailPrefill, setRegisterEmailPrefill] = useState("");
    const [registerMobilePrefill, setRegisterMobilePrefill] = useState("");
    const [pendingAccountSection, setPendingAccountSection] = useState(null);
    const [accountSection, setAccountSection] = useState("menu");
    const isMobile = useIsMobile();
    const isNavVisible = useScrollDirection(20, 8);
    const [hasActiveOrder, setHasActiveOrder] = useState(() => {
        try {
            return Boolean(typeof window !== "undefined" && localStorage.getItem("MohallShop.active_order_id"));
        }
        catch {
            return false;
        }
    });
    const [trackOrderSource, setTrackOrderSource] = useState("home");
    const [productListingParams, setProductListingParams] = useState({});
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [variantModalProduct, setVariantModalProduct] = useState(null);
    const [locationStatus, setLocationStatus] = useState("idle");
    const [deliveryAddress, setDeliveryAddress] = useState(() => {
        try {
            const stored = localStorage.getItem("MohallShop.delivery_address");
            if (stored && !isRawCoordinate(stored) && stored !== DEFAULT_ENGLISH_ADDRESS) {
                return cleanEnglishAddress(stored);
            }
            return "Select Location";
        }
        catch {
            return "Select Location";
        }
    });
    const [deliveryTime, setDeliveryTime] = useState("15–25 min");
    const [isLocating, setIsLocating] = useState(false);
    const [showLocationModal, setShowLocationModal] = useState(false);
    const [selectedGridCategory, setSelectedGridCategory] = useState(null);
    // Synchronize deliveryTime dynamically with selected activeShop or cart store
    useEffect(() => {
        if (view === "shop" && activeShop) {
            setDeliveryTime(activeShop.time || activeShop.delivery_time || "15–25 min");
        }
        else if (cartItems.length > 0) {
            const firstShopName = cartItems[0]?.shop;
            const matched = shops.find((s) => s.name === firstShopName);
            if (matched?.time) {
                setDeliveryTime(matched.time);
            }
        }
        else if (shops.length > 0 && shops[0]?.time) {
            setDeliveryTime(shops[0].time);
        }
    }, [view, activeShop, cartItems, shops]);
    const fetchAddressFromCoords = useCallback(async (lat, lon, isInteractive = false, accuracy) => {
        if (isInteractive) {
            setIsLocating(true);
        }
        try {
            const detailed = await getDetailedLocationFromCoords(lat, lon, accuracy);
            if (detailed && detailed.title && !isRawCoordinate(detailed.title)) {
                setDeliveryAddress(detailed.title);
                try {
                    localStorage.setItem("MohallShop.delivery_address", detailed.title);
                    if (detailed.fullAddress) {
                        localStorage.setItem("MohallShop.delivery_address_full", detailed.fullAddress);
                    }
                    localStorage.setItem("MohallShop.delivery_coords", JSON.stringify({ lat, lon, accuracy, timestamp: Date.now() }));
                }
                catch { }
            }
        }
        catch {
            try {
                const fallback = await reverseGeocodeToEnglish(lat, lon, accuracy);
                if (fallback && !isRawCoordinate(fallback)) {
                    setDeliveryAddress(fallback);
                    try {
                        localStorage.setItem("MohallShop.delivery_address", fallback);
                    }
                    catch { }
                }
            }
            catch { }
        }
        finally {
            setIsLocating(false);
        }
    }, []);
    const [cartError, setCartError] = useState(null);
    const cartErrorTimerRef = useRef(null);
    const showCartError = useCallback((msg) => {
        setCartError(msg);
        if (cartErrorTimerRef.current)
            clearTimeout(cartErrorTimerRef.current);
        cartErrorTimerRef.current = setTimeout(() => setCartError(null), 3500);
    }, []);
    const requestLocation = useCallback((interactive = false) => {
        // If running in background (non-interactive), respect user's manual address selection unless it's generic placeholder
        if (!interactive) {
            try {
                const isManual = localStorage.getItem("MohallShop.manual_location_set") === "true";
                const stored = localStorage.getItem("MohallShop.delivery_address") || "";
                const isDefaultPlaceholder = !stored ||
                    stored === "Select Location" ||
                    stored === "Morena, Madhya Pradesh" ||
                    stored === "Morena" ||
                    stored === DEFAULT_ENGLISH_ADDRESS;
                if (isManual && !isDefaultPlaceholder)
                    return;
            }
            catch { }
        }
        if (!navigator.geolocation) {
            setLocationStatus("denied");
            if (interactive) {
                alert("Geolocation is not supported by your browser or device.");
            }
            return;
        }
        // Only show active locating spinner if user clicked explicitly
        if (interactive) {
            setIsLocating(true);
        }
        const highAccuracyOptions = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
        };
        const fallbackOptions = {
            enableHighAccuracy: false,
            timeout: 6000,
            maximumAge: 60000,
        };
        const handleSuccess = (pos) => {
            setLocationStatus("granted");
            const { latitude, longitude, accuracy } = pos.coords;
            // If user explicitly clicked "Use Current Location", clear manual lock
            if (interactive) {
                try {
                    localStorage.removeItem("MohallShop.manual_location_set");
                }
                catch { }
            }
            fetchAddressFromCoords(latitude, longitude, interactive, accuracy);
            setShowLocationModal(false);
        };
        const handleFallback = () => {
            navigator.geolocation.getCurrentPosition(handleSuccess, (fallbackErr) => {
                setLocationStatus("denied");
                setIsLocating(false);
                if (interactive && fallbackErr.code === fallbackErr.PERMISSION_DENIED) {
                    alert("Location permission was denied. Please allow location access in your browser settings to detect your address.");
                }
            }, fallbackOptions);
        };
        navigator.geolocation.getCurrentPosition(handleSuccess, (err) => {
            if (err.code === err.PERMISSION_DENIED) {
                setLocationStatus("denied");
                setIsLocating(false);
                if (interactive) {
                    alert("Location permission is denied. Please allow location access in your browser settings to detect your live location.");
                }
            }
            else {
                // High accuracy timed out or hardware unavailable -> fallback to network location
                handleFallback();
            }
        }, highAccuracyOptions);
    }, [fetchAddressFromCoords]);
    // Background check: Auto-detect location on load like Blinkit / Zepto
    useEffect(() => {
        try {
            const isManual = localStorage.getItem("MohallShop.manual_location_set") === "true";
            const stored = localStorage.getItem("MohallShop.delivery_address") || "";
            const isDefaultPlaceholder = !stored ||
                stored === "Select Location" ||
                stored === "Morena, Madhya Pradesh" ||
                stored === "Morena" ||
                stored === DEFAULT_ENGLISH_ADDRESS;
            if (!isManual || isDefaultPlaceholder) {
                if ("permissions" in navigator && navigator.permissions?.query) {
                    navigator.permissions
                        .query({ name: "geolocation" })
                        .then((result) => {
                        if (result.state === "granted" || result.state === "prompt") {
                            if (result.state === "granted")
                                setLocationStatus("granted");
                            requestLocation(false);
                        }
                        else if (result.state === "denied") {
                            setLocationStatus("denied");
                            // IP-based quick city detection if GPS is blocked
                            fetch("https://ipapi.co/json/")
                                .then((res) => res.json())
                                .then((data) => {
                                if (data && (data.city || data.region)) {
                                    const detected = data.city ? `${data.city}, ${data.region || ""}`.trim() : (data.region || "");
                                    if (detected && isDefaultPlaceholder) {
                                        setDeliveryAddress(detected);
                                        try {
                                            localStorage.setItem("MohallShop.delivery_address", detected);
                                        }
                                        catch { }
                                    }
                                }
                            })
                                .catch(() => { });
                        }
                    })
                        .catch(() => {
                        requestLocation(false);
                    });
                }
                else {
                    requestLocation(false);
                }
            }
        }
        catch { }
    }, [requestLocation]);
    const addToCart = useCallback((item, sourceEvent) => {
        if (!item || !item.name)
            return;
        // 1. Check if product has multiple variants and user has not selected one yet
        if (!item.__skipVariantModal && !item.selectedSize && !item.selectedColor) {
            const catalogProduct = findCatalogProduct(item.name);
            const candidate = (catalogProduct && (catalogProduct.sizes || catalogProduct.colors))
                ? catalogProduct
                : item;
            if (hasMultipleVariants(candidate)) {
                setVariantModalProduct({
                    ...candidate,
                    shop: item.shop || candidate.shop,
                    img: item.img || candidate.img,
                    price: item.price || candidate.price,
                    mrp: item.mrp || candidate.mrp,
                    emoji: item.emoji || candidate.emoji || "🛍️",
                });
                return;
            }
        }
        // Extract unit from item name if not explicitly provided
        let itemUnit = item.unit || item.weight;
        if (!itemUnit) {
            const parenMatch = item.name.match(/\(([^)]+)\)/);
            if (parenMatch) {
                itemUnit = parenMatch[1].trim();
            }
            else {
                const suffixMatch = item.name.match(/\b(\d+(?:\.\d+)?\s*(?:kg|g|gm|l|ltr|ml|pack|pkt|pcs|pc|tablets|capsules))\b/i);
                if (suffixMatch)
                    itemUnit = suffixMatch[1].trim();
            }
        }
        const qtyToAdd = Math.max(1, Number(item.qty) || 1);
        const cleanItem = {
            ...item,
            price: Math.max(0, Number(item.price) || 0),
            mrp: item.mrp ? Math.max(0, Number(item.mrp)) : Math.round((Number(item.price) || 0) * 1.15),
            unit: itemUnit || undefined,
            weight: itemUnit || undefined,
            qty: qtyToAdd,
        };
        // 1. UPDATE REAL CART STATE FIRST (CART STATE RULE - NEVER DUPLICATE ITEMS)
        setCartItems((prev) => addItemToCart(prev, cleanItem, qtyToAdd));
        apiAddToCart(cleanItem, user?.id || null, qtyToAdd).catch((err) => {
            console.error("Cart sync error:", err);
            showCartError("Could not sync item with server. Please check your connection.");
        });
    }, [user, showCartError]);
    const removeFromCart = useCallback((name) => {
        setCartItems((prev) => {
            apiUpdateCartQty(name, 0, user?.id || null).catch((err) => {
                console.error("Cart update error:", err);
                showCartError("Failed to update cart quantity on server.");
            });
            return removeItemFromCart(prev, name);
        });
    }, [user, showCartError]);
    const updateCartQty = useCallback((name, qty) => {
        setCartItems((prev) => {
            apiUpdateCartQty(name, qty, user?.id || null).catch((err) => {
                console.error("Cart update error:", err);
                showCartError("Failed to update cart quantity on server.");
            });
            return updateItemQtyInCart(prev, name, qty);
        });
    }, [user, showCartError]);
    const totalItems = cartItems.reduce((s, i) => s + i.qty, 0);
    const totalPrice = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
    // Chrome-style Top Progress Bar & Halfway Fake Skeleton Transition State
    const [navTransition, setNavTransition] = useState({
        active: false,
        progress: 0,
        phase: "ready",
        skeletonType: null,
    });
    const startPageTransition = useCallback((_skeletonType, action) => {
        action();
        window.scrollTo(0, 0);
    }, []);
    const navigateTo = useCallback((newView, options) => {
        // Cross-domain redirection: mohallashop.in -> partner.mohallashop.in (rider) or seller.mohallashop.in (seller)
        if (typeof window !== "undefined") {
            const h = (window.location.hostname || "").toLowerCase();
            const isMainDomain = h === "mohallashop.in" || h === "www.mohallashop.in";
            if (isMainDomain && newView === "rider") {
                window.location.href = "https://partner.mohallashop.in";
                return;
            }
            if (isMainDomain && (newView === "seller" || newView === "become-a-seller")) {
                let targetSub = "";
                if (options?.sellerMode === "registration")
                    targetSub = "/register";
                else if (options?.sellerMode === "status")
                    targetSub = "/status";
                else if (options?.sellerMode === "dashboard")
                    targetSub = "/dashboard";
                else if (options?.sellerMode === "login")
                    targetSub = "/login";
                window.location.href = `https://seller.mohallashop.in${targetSub}`;
                return;
            }
        }
        let path = options?.path;
        if (!path) {
            switch (newView) {
                case "home":
                    path = "/";
                    break;
                case "shop": {
                    const sid = options?.shopId ||
                        options?.shop?.id ||
                        (options?.shop?.name ? slugifyShop(options.shop.name) : "1");
                    path = `/shop/${sid}`;
                    break;
                }
                case "cart":
                    path = "/cart";
                    break;
                case "payment":
                    path = "/payment";
                    break;
                case "order-confirmation":
                    path = `/track-order/${options?.orderId || completedOrderId || ""}`;
                    break;
                case "track-order":
                    path = `/track-order/${options?.orderId || trackingOrderId || ""}`;
                    break;
                case "order-details":
                    path = `/orders/${options?.orderId || detailOrderId || ""}`;
                    break;
                case "all-shops":
                    path = "/all-shops";
                    break;
                case "search":
                    path = "/search";
                    break;
                case "account":
                    path = options?.section === "orders" ? "/orders" : "/account";
                    break;
                case "combo-offers":
                    path = "/combo-offers";
                    break;
                case "categories":
                    path = "/categories";
                    break;
                case "products":
                    path = "/products";
                    break;
                case "product-detail": {
                    const pSlug = options?.product?.name
                        ? encodeURIComponent(options.product.name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-"))
                        : "tomato";
                    path = `/product/${pSlug}`;
                    break;
                }
                case "become-a-seller":
                case "seller": {
                    const isSellerDomain = typeof window !== "undefined" &&
                        ((window.location.hostname || "").toLowerCase() === "seller.mohallashop.in" ||
                            (window.location.hostname || "").toLowerCase().startsWith("seller.") ||
                            (window.location.hostname || "").toLowerCase().startsWith("shop."));
                    const base = isSellerDomain ? "" : "/seller";
                    if (options?.sellerMode === "registration")
                        path = `${base}/register`;
                    else if (options?.sellerMode === "status")
                        path = `${base}/status`;
                    else if (options?.sellerMode === "dashboard")
                        path = `${base}/dashboard`;
                    else if (options?.sellerMode === "login")
                        path = `${base}/login`;
                    else
                        path = isSellerDomain ? "/" : "/seller";
                    break;
                }
                case "rider": {
                    const isRiderDomain = typeof window !== "undefined" &&
                        ((window.location.hostname || "").toLowerCase() === "partner.mohallashop.in" ||
                            (window.location.hostname || "").toLowerCase().startsWith("partner.") ||
                            (window.location.hostname || "").toLowerCase().startsWith("rider."));
                    path = isRiderDomain ? "/" : "/rider";
                    break;
                }
                case "admin":
                    path = "/admin";
                    break;
                case "not-found":
                    path = "/404";
                    break;
                default:
                    path = "/";
            }
        }
        if (options?.shop) {
            setActiveShop(options.shop);
        }
        if (options?.product !== undefined) {
            setSelectedProduct(options.product);
        }
        if (options?.sellerMode) {
            setSellerInitialMode(options.sellerMode);
        }
        if (options?.orderId !== undefined) {
            setCompletedOrderId(options.orderId);
            setTrackingOrderId(options.orderId);
            setDetailOrderId(options.orderId);
        }
        if (newView === "track-order") {
            const src = (view === "account" && accountSection === "orders") || view === "orders"
                ? "orders"
                : (view || "home");
            setTrackOrderSource(src);
        }
        if (options?.order) {
            setCompletedOrderRecord(options.order);
        }
        if (options?.section) {
            setAccountSection(options.section);
        }
        if (options?.address) {
            setSelectedDeliveryAddress(options.address);
        }
        if (options?.deliveryOption) {
            setSelectedDeliveryOption(options.deliveryOption);
        }
        if (options?.paymentMethod) {
            setSelectedPaymentMethod(options.paymentMethod);
        }
        if (options?.walletTopUpAmount !== undefined) {
            setWalletTopUpAmount(options.walletTopUpAmount);
        }
        else if (newView !== "payment") {
            setWalletTopUpAmount(null);
        }
        if (newView === "payment") {
            setNavTransition({
                active: false,
                progress: 0,
                phase: "ready",
                skeletonType: null,
            });
        }
        if (options?.replace) {
            try {
                window.history.replaceState({ view: newView, ...options }, "", path);
            }
            catch { }
        }
        else {
            try {
                window.history.pushState({ view: newView, ...options }, "", path);
            }
            catch { }
        }
        // Trigger Chrome-style Top Progress Bar
        startTopProgress();
        setView(newView);
        window.scrollTo(0, 0);
    }, [completedOrderId, trackingOrderId, detailOrderId]);
    const goToShop = useCallback((shop) => {
        setInlineShop(null);
        setActiveShop(shop);
        const sid = shop.id !== undefined ? String(shop.id) : slugifyShop(shop.name);
        navigateTo("shop", { shopId: sid, shop });
        window.scrollTo(0, 0);
    }, [navigateTo]);
    const selectInlineShop = useCallback((shop) => {
        goToShop(shop);
    }, [goToShop]);
    // Animate Chrome-Style Top Progress Bar across page/view changes
    useEffect(() => {
        startTopProgress();
        const timer = setTimeout(() => {
            doneTopProgress();
        }, 280);
        return () => clearTimeout(timer);
    }, [view]);
    // Reactive SEO & Canonical Head Synchronization
    useEffect(() => {
        if (typeof window === "undefined")
            return;
        const h = (window.location.hostname || "").toLowerCase();
        const isSeller = h === "seller.mohallashop.in" || h.startsWith("seller.") || h.startsWith("shop.");
        const isPartner = h === "partner.mohallashop.in" || h.startsWith("partner.");
        if (isSeller) {
            if (sellerInitialMode === "registration") {
                applySEO({
                    title: "Register as Seller - MohallaShop Merchant Portal",
                    description: "Join MohallaShop as a verified neighborhood merchant. Reach nearby local customers and get online orders delivered in 15-30 mins.",
                    canonical: `${SELLER_BASE_URL}/register`,
                    robots: "noindex, nofollow",
                });
            }
            else if (sellerInitialMode === "login") {
                applySEO({
                    title: "Seller Login - MohallaShop Merchant Portal",
                    description: "Log in to your MohallaShop seller portal to manage store inventory, orders, and daily payouts.",
                    canonical: `${SELLER_BASE_URL}/login`,
                    robots: "noindex, nofollow",
                });
            }
            else if (sellerInitialMode === "status") {
                applySEO({
                    title: "Application Status - MohallaShop Merchant Portal",
                    description: "Check the status of your MohallaShop seller registration and store verification.",
                    canonical: `${SELLER_BASE_URL}/status`,
                    robots: "noindex, nofollow",
                });
            }
            else if (sellerInitialMode === "dashboard") {
                applySEO({
                    title: "Seller Dashboard - MohallaShop Merchant Portal",
                    description: "Manage your local store products, live orders, and business earnings on MohallaShop Merchant Portal.",
                    canonical: `${SELLER_BASE_URL}/dashboard`,
                    robots: "noindex, nofollow",
                });
            }
            else {
                applySEO({
                    title: "Sell on MohallaShop - Merchant & Seller Portal | Local Quick Commerce",
                    description: "Partner with MohallaShop to bring your kirana, pharmacy, dairy, or local shop online. 0% onboarding fee, doorstep delivery fleet provided.",
                    canonical: `${SELLER_BASE_URL}/`,
                    robots: "index, follow",
                });
            }
            return;
        }
        if (isPartner || view === "rider") {
            applySEO({
                title: "MohallaShop Delivery Partner - Rider Fleet App",
                description: "Join MohallaShop Delivery Fleet. Deliver local orders from neighborhood shops and kiranas in 15-30 minutes with flexible earnings.",
                canonical: `${PARTNER_BASE_URL}/`,
                robots: "index, follow",
            });
            return;
        }
        switch (view) {
            case "home":
                applySEO({
                    title: "MohallaShop - Apne Mohalle Ki Dukan | Fast Local Delivery",
                    description: "Fast 15-30 minute doorstep delivery from your trusted neighborhood kirana, fresh fruits & vegetables, dairy, pharmacy, and local stores in your mohalla.",
                    canonical: `${MAIN_BASE_URL}/`,
                    robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
                });
                break;
            case "all-shops":
                applySEO({
                    title: "All Local Stores & Kirana Dukaan Near You | MohallaShop",
                    description: "Browse verified local kirana, dairy, pharmacy, and daily needs stores with instant 15-30 minute delivery on MohallaShop.",
                    canonical: `${MAIN_BASE_URL}/all-shops`,
                    robots: "index, follow",
                    jsonLd: getBreadcrumbJsonLd([
                        { name: "Home", url: `${MAIN_BASE_URL}/` },
                        { name: "All Shops", url: `${MAIN_BASE_URL}/all-shops` },
                    ]),
                });
                break;
            case "categories":
                applySEO({
                    title: "Shop by Category - Groceries & Daily Needs | MohallaShop",
                    description: "Browse all grocery categories: fresh fruits, vegetables, dairy, snacks, bakery, staples, and personal care on MohallaShop.",
                    canonical: `${MAIN_BASE_URL}/categories`,
                    robots: "index, follow",
                    jsonLd: getBreadcrumbJsonLd([
                        { name: "Home", url: `${MAIN_BASE_URL}/` },
                        { name: "Categories", url: `${MAIN_BASE_URL}/categories` },
                    ]),
                });
                break;
            case "combo-offers":
                applySEO({
                    title: "Value Packs & Grocery Combo Offers Online | MohallaShop",
                    description: "Save big on family grocery combos, kitchen value bundles, and daily grocery essentials with fast doorstep delivery on MohallaShop.",
                    canonical: `${MAIN_BASE_URL}/combo-offers`,
                    robots: "index, follow",
                    jsonLd: getBreadcrumbJsonLd([
                        { name: "Home", url: `${MAIN_BASE_URL}/` },
                        { name: "Combo Offers", url: `${MAIN_BASE_URL}/combo-offers` },
                    ]),
                });
                break;
            case "products": {
                const cat = productListingParams?.category;
                if (cat && cat.toLowerCase() !== "all") {
                    const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                    applySEO(getCategoryPageSEO(slug, cat));
                }
                else {
                    applySEO({
                        title: "Daily Grocery Products, Deals & Discounts | MohallaShop",
                        description: "Explore discounted grocery items, daily kitchen essentials, and fresh produce with fast 15-30 min delivery on MohallaShop.",
                        canonical: `${MAIN_BASE_URL}/products`,
                        robots: "index, follow",
                        jsonLd: getBreadcrumbJsonLd([
                            { name: "Home", url: `${MAIN_BASE_URL}/` },
                            { name: "Products & Deals", url: `${MAIN_BASE_URL}/products` },
                        ]),
                    });
                }
                break;
            }
            case "search":
                if (searchQuery && searchQuery.trim()) {
                    applySEO({
                        title: `Search for "${searchQuery.trim()}" | MohallaShop Marketplace`,
                        description: `Browse search results for "${searchQuery.trim()}" across local neighborhood stores with fast doorstep delivery on MohallaShop.`,
                        canonical: `${MAIN_BASE_URL}/search`,
                        robots: "noindex, follow",
                        jsonLd: null,
                    });
                }
                else {
                    applySEO({
                        title: "Search Local Stores & Daily Groceries | MohallaShop",
                        description: "Search across hundreds of grocery items, daily essentials, and neighborhood stores with fast 15-30 min delivery on MohallaShop.",
                        canonical: `${MAIN_BASE_URL}/search`,
                        robots: "index, follow",
                        jsonLd: getBreadcrumbJsonLd([
                            { name: "Home", url: `${MAIN_BASE_URL}/` },
                            { name: "Search", url: `${MAIN_BASE_URL}/search` },
                        ]),
                    });
                }
                break;
            case "shop": {
                const idOrSlug = activeShop?.slug || (typeof window !== "undefined" ? window.location.pathname.replace(/^\/shop\//i, "") : "");
                const shopSEO = getShopPageSEO(activeShop, idOrSlug);
                applySEO(shopSEO);
                break;
            }
            case "cart":
                applySEO({
                    title: "My Cart - MohallaShop",
                    description: "Review items in your cart and proceed to secure checkout on MohallaShop.",
                    canonical: `${MAIN_BASE_URL}/cart`,
                    robots: "noindex, nofollow",
                });
                break;
            case "payment":
                applySEO({
                    title: "Checkout & Payment - MohallaShop",
                    description: "Complete payment securely for your MohallaShop order.",
                    canonical: `${MAIN_BASE_URL}/payment`,
                    robots: "noindex, nofollow",
                });
                break;
            case "order-confirmation":
            case "track-order":
            case "order-details":
                applySEO({
                    title: "Order Status - MohallaShop",
                    description: "Live tracking and details for your MohallaShop delivery order.",
                    canonical: `${MAIN_BASE_URL}${typeof window !== "undefined" ? window.location.pathname : "/"}`,
                    robots: "noindex, nofollow",
                });
                break;
            case "account":
                applySEO({
                    title: "My Account - MohallaShop",
                    description: "Manage your profile, delivery addresses, and past orders on MohallaShop.",
                    canonical: `${MAIN_BASE_URL}/account`,
                    robots: "noindex, nofollow",
                });
                break;
            case "login":
            case "register":
                applySEO({
                    title: view === "login" ? "Login - MohallaShop" : "Register - MohallaShop",
                    description: "Access your customer account on MohallaShop.",
                    canonical: `${MAIN_BASE_URL}/${view}`,
                    robots: "noindex, nofollow",
                });
                break;
            case "admin":
                applySEO({
                    title: "Administration Portal - MohallaShop",
                    description: "Internal operations and system management.",
                    canonical: `${MAIN_BASE_URL}/admin`,
                    robots: "noindex, nofollow",
                });
                break;
            case "seller":
            case "become-a-seller":
                applySEO({
                    title: "Sell on MohallaShop - Merchant & Seller Portal | Local Quick Commerce",
                    description: "Register your local store on MohallaShop. 0% onboarding fee, instant customer reach, and delivery fleet provided.",
                    canonical: `${SELLER_BASE_URL}/`,
                    robots: "index, follow",
                });
                break;
            case "not-found":
                applySEO({
                    title: "404 - Page Not Found | MohallaShop",
                    description: "The page or shop you are looking for does not exist on MohallaShop.",
                    canonical: `${MAIN_BASE_URL}/404`,
                    robots: "noindex, nofollow",
                });
                break;
            default:
                applySEO({
                    title: "MohallaShop - Apne Mohalle Ki Dukan",
                    description: "Fast 15-30 minute doorstep delivery from your trusted neighborhood stores.",
                    canonical: `${MAIN_BASE_URL}/`,
                    robots: "index, follow",
                });
                break;
        }
    }, [view, activeShop, sellerInitialMode, searchQuery]);
    useEffect(() => {
        const handlePopState = () => {
            const path = (window.location.pathname || "").toLowerCase();
            if (path !== "/payment" && onlinePayOrder) {
                setOnlinePayOrder(null);
            }
            const host = (window.location.hostname || "").toLowerCase();
            const isRiderSubdomain = host === "partner.mohallashop.in" ||
                host.startsWith("partner.") ||
                host.startsWith("rider.") ||
                host.startsWith("delivery.");
            if (isRiderSubdomain ||
                path === "/rider" ||
                path.startsWith("/rider/") ||
                path === "/partner" ||
                path.startsWith("/partner/") ||
                path === "/delivery-partner" ||
                path.startsWith("/delivery-partner/") ||
                path === "/is" ||
                path.startsWith("/is/")) {
                setView("rider");
                return;
            }
            const isSellerSubdomain = host === "seller.mohallashop.in" ||
                host.startsWith("seller.") ||
                host.startsWith("shop.");
            if (isSellerSubdomain) {
                if (path === "/register" || path.startsWith("/register") || path === "/seller/register" || path.startsWith("/seller/register")) {
                    setSellerInitialMode("registration");
                }
                else if (path === "/status" || path.startsWith("/status") || path === "/seller/status" || path.startsWith("/seller/status")) {
                    setSellerInitialMode("status");
                }
                else if (path === "/dashboard" || path.startsWith("/dashboard") || path === "/seller/dashboard" || path.startsWith("/seller/dashboard")) {
                    setSellerInitialMode("dashboard");
                }
                else if (path === "/login" || path.startsWith("/login") || path === "/seller/login" || path.startsWith("/seller/login")) {
                    setSellerInitialMode("login");
                }
                else {
                    try {
                        const raw = localStorage.getItem("MohallShop_seller_auth");
                        if (raw) {
                            const parsed = JSON.parse(raw);
                            if (parsed && (parsed.status === "approved" || parsed.verified)) {
                                setSellerInitialMode("dashboard");
                            }
                            else {
                                setSellerInitialMode("intro");
                            }
                        }
                        else {
                            setSellerInitialMode("intro");
                        }
                    }
                    catch {
                        setSellerInitialMode("intro");
                    }
                }
                setView("seller");
                return;
            }
            if (path.startsWith("/admin") || window.location.hostname.startsWith("admin.")) {
                setView("admin");
            }
            else if (path.startsWith("/seller") || path.startsWith("/become-a-seller") || path.startsWith("/seller-partner") || window.location.hostname.startsWith("shop.")) {
                if (path === "/seller/register" || path.startsWith("/seller/register")) {
                    setSellerInitialMode("registration");
                }
                else if (path === "/seller/status" || path.startsWith("/seller/status")) {
                    setSellerInitialMode("status");
                }
                else if (path === "/seller/dashboard" || path.startsWith("/seller/dashboard")) {
                    setSellerInitialMode("dashboard");
                }
                else if (path === "/seller/login" || path.startsWith("/seller/login")) {
                    setSellerInitialMode("login");
                }
                else {
                    setSellerInitialMode("intro");
                }
                setView("seller");
            }
            else if (path.startsWith("/shop/")) {
                const idOrSlug = window.location.pathname.replace(/^\/shop\//i, "");
                const matched = findShopByIdOrSlug(idOrSlug, SHOPS) || findShopByIdOrSlug(idOrSlug, shops);
                if (matched) {
                    setActiveShop(matched);
                    setView("shop");
                }
                else {
                    setActiveShop(null);
                    setView("shop");
                }
            }
            else if (path.startsWith("/order-success/")) {
                const id = window.location.pathname.replace(/^\/order-success\//i, "");
                setCompletedOrderId(id);
                setTrackingOrderId(id);
                setView("track-order");
            }
            else if (path.startsWith("/track-order/")) {
                const id = window.location.pathname.replace(/^\/track-order\//i, "");
                setTrackingOrderId(id);
                setView("track-order");
            }
            else if (path.startsWith("/orders/")) {
                const id = window.location.pathname.replace(/^\/orders\//i, "");
                setDetailOrderId(id);
                setView("order-details");
            }
            else if (path === "/orders") {
                setAccountSection("orders");
                setView("account");
            }
            else if (path === "/cart" || path === "/checkout") {
                setView("cart");
                if (path === "/checkout") {
                    try {
                        window.history.replaceState({ view: "cart" }, "", "/cart");
                    }
                    catch { }
                }
            }
            else if (path === "/payment") {
                if (!onlinePayOrder && !walletTopUpAmount && cartItems.length === 0) {
                    let activeId = null;
                    try {
                        activeId = localStorage.getItem("MohallShop.active_order_id");
                    }
                    catch { }
                    if (activeId) {
                        try {
                            window.history.replaceState({ view: "track-order", orderId: activeId }, "", `/track-order/${activeId}`);
                        }
                        catch { }
                        setTrackingOrderId(activeId);
                        setView("track-order");
                    }
                    else {
                        try {
                            window.history.replaceState({ view: "home" }, "", "/");
                        }
                        catch { }
                        setView("home");
                    }
                }
                else {
                    setView("payment");
                }
            }
            else if (path === "/all-shops") {
                setView("all-shops");
            }
            else if (path === "/search") {
                setView("search");
            }
            else if (path === "/account") {
                setView("account");
            }
            else if (path === "/combo-offers") {
                setView("combo-offers");
            }
            else if (path === "/categories") {
                setView("categories");
            }
            else if (path.startsWith("/category/") || path.startsWith("/categories/")) {
                const catSlug = path.replace(/^\/categor(y|ies)\//i, "");
                const categoryMap = {
                    "fruits-veg": "Fruits & Vegetables",
                    "dairy-breakfast": "Dairy & Milk",
                    "cold-drinks-juices": "Snacks & Drinks",
                    "snacks-munchies": "Snacks & Drinks",
                    "grocery-staples": "Grocery & Staples",
                    "tea-coffee": "Grocery & Staples",
                    "bakery-biscuits": "Bakery & Breads",
                    "sweet-tooth": "Snacks & Drinks",
                    "sauces-instant": "Grocery & Staples",
                    "personal-care": "Personal Care",
                    "pharma-wellness": "Medicines & Pharmacy",
                    "cleaning-essentials": "Household Essentials",
                };
                const catName = categoryMap[catSlug] || catSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
                setProductListingParams({
                    title: `${catName} Delivery in 15-30 Mins`,
                    subtitle: `Fresh essentials delivered from trusted local shops in Morena`,
                    category: catName,
                });
                setView("products");
            }
            else if (path === "/products" || path === "/deals") {
                setView("products");
            }
            else if (path === "/product" || path.startsWith("/product/")) {
                const slug = path.replace("/product/", "").replace("/product", "").trim().toLowerCase();
                if (slug) {
                    const found = ALL_SEARCH_PRODUCTS.find((item) => item.name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-") === slug ||
                        item.name.toLowerCase().includes(slug));
                    if (found)
                        setSelectedProduct(found);
                }
                setView("product-detail");
            }
            else if (path === "/login") {
                setView("login");
            }
            else if (path === "/register") {
                setView("register");
            }
            else if (path === "/" || path === "" || path === "/home") {
                setView("home");
            }
            else {
                setView("not-found");
            }
        };
        window.addEventListener("popstate", handlePopState);
        const host = (window.location.hostname || "").toLowerCase();
        const isDedicated = host === "seller.mohallashop.in" ||
            host.startsWith("seller.") ||
            host === "partner.mohallashop.in" ||
            host.startsWith("partner.") ||
            host.startsWith("rider.") ||
            host.startsWith("delivery.") ||
            host.startsWith("shop.");
        if (isDedicated) {
            handlePopState();
            return () => window.removeEventListener("popstate", handlePopState);
        }
        // Detect fresh session
        let isFreshSession = false;
        try {
            if (!sessionStorage.getItem("MohallShop.session_active")) {
                isFreshSession = true;
                sessionStorage.setItem("MohallShop.session_active", "1");
            }
        }
        catch { }
        const pathname = (window.location.pathname || "").toLowerCase();
        // Direct rider path on root domain
        if (pathname === "/rider" ||
            pathname.startsWith("/rider/") ||
            pathname === "/partner" ||
            pathname.startsWith("/partner/") ||
            pathname === "/delivery-partner" ||
            pathname.startsWith("/delivery-partner/") ||
            pathname === "/is" ||
            pathname.startsWith("/is/")) {
            setView("rider");
            return () => window.removeEventListener("popstate", handlePopState);
        }
        // Direct seller path on root domain
        if (pathname === "/seller" ||
            pathname.startsWith("/seller/") ||
            pathname.startsWith("/become-a-seller") ||
            pathname.startsWith("/seller-partner")) {
            handlePopState();
            return () => window.removeEventListener("popstate", handlePopState);
        }
        const isDirectLink = pathname.startsWith("/shop/") ||
            pathname.startsWith("/category/") ||
            pathname.startsWith("/product/") ||
            pathname.startsWith("/track-order/") ||
            pathname.startsWith("/orders/") ||
            pathname.startsWith("/order-success/");
        // If user opened root directly in a fresh session, ensure home view. Otherwise, resolve exact route (or 404)
        if (isFreshSession && !isDirectLink && (pathname === "/" || pathname === "" || pathname === "/home")) {
            setView("home");
        }
        else {
            handlePopState();
        }
        return () => window.removeEventListener("popstate", handlePopState);
    }, []);
    const goHome = useCallback(() => {
        setSelectedCategoryIndex(0);
        setSelectedNavCategory("all");
        navigateTo("home");
    }, [navigateTo]);
    const goCart = useCallback(() => {
        navigateTo("cart");
    }, [navigateTo]);
    const goSearch = useCallback((initialQuery = "") => {
        setSearchQuery(initialQuery);
        navigateTo("search");
    }, [navigateTo]);
    const goAllShops = useCallback(() => {
        navigateTo("all-shops");
    }, [navigateTo]);
    const goComboOffers = useCallback(() => {
        navigateTo("combo-offers");
    }, [navigateTo]);
    const goCategories = useCallback(() => {
        navigateTo("categories");
    }, [navigateTo]);
    const goProducts = useCallback((params) => {
        setProductListingParams(params || {});
        navigateTo("products");
    }, [navigateTo]);
    const goToProductDetail = useCallback((product) => {
        setSelectedProduct(product || null);
        navigateTo("product-detail", { product });
        window.scrollTo(0, 0);
    }, [navigateTo]);
    const handleNavCategorySelect = useCallback((catId) => {
        if (catId === "more") {
            goCategories();
            return;
        }
        setSelectedNavCategory(catId);
        const slugIndexMap = {
            all: 0,
            "fruits-veg": 1,
            dairy: 2,
            grocery: 3,
            "atta-dal": 3,
            bakery: 3,
            snacks: 4,
            "oil-masala": 3,
            "personal-care": 5,
            household: 5,
            medicines: 6,
            "meat-fish": 3,
            "pet-care": 5,
            electronics: 7,
        };
        const targetIndex = slugIndexMap[catId] ?? 0;
        setSelectedCategoryIndex(targetIndex);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [goCategories]);
    const handleCategorySelect = useCallback((category) => {
        const slugMap = {
            0: "all",
            1: "fruits-veg",
            2: "dairy",
            3: "grocery",
            4: "snacks",
            5: "personal-care",
            6: "medicines",
            7: "electronics",
        };
        let targetCatId = "all";
        if (typeof category === "number") {
            setSelectedCategoryIndex(category);
            targetCatId = slugMap[category] || "all";
            setSelectedNavCategory(targetCatId);
        }
        else {
            const cleanCat = category.toLowerCase().replace(/\n/g, " ").trim();
            if (cleanCat.includes("all")) {
                setSelectedCategoryIndex(0);
                setSelectedNavCategory("all");
                targetCatId = "all";
            }
            else {
                const idx = CATEGORIES.findIndex((c) => {
                    const label = c.label.toLowerCase().replace(/\n/g, " ").trim();
                    return label.includes(cleanCat) || cleanCat.includes(label);
                });
                const finalIdx = idx !== -1 ? idx : 0;
                setSelectedCategoryIndex(finalIdx);
                targetCatId = slugMap[finalIdx] || "all";
                setSelectedNavCategory(targetCatId);
            }
        }
    }, []);
    const goAccountPage = useCallback((section) => {
        if (section === "seller") {
            navigateTo("seller");
            return;
        }
        setAccountSection(section);
        navigateTo("account", { section });
    }, [navigateTo]);
    const handleLogin = useCallback((u) => {
        let finalUser = u;
        if (u.id) {
            saveStoredProfile(String(u.id), u);
        }
        const session = {
            user: u,
            token: createAuthToken(),
            expiresAt: Date.now() + AUTH_SESSION_DAYS * 24 * 60 * 60 * 1000,
        };
        setUser(u);
        if (pendingAccountSection) {
            setAccountSection(pendingAccountSection);
            setPendingAccountSection(null);
            setView("account");
        }
        else {
            const safeView = postLoginView === "seller" ||
                postLoginView === "admin" ||
                postLoginView === "become-a-seller" ||
                postLoginView === "login" ||
                postLoginView === "register"
                ? "home"
                : postLoginView;
            setView(safeView);
        }
        try {
            localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
        }
        catch {
            // Keep the current login active even when browser storage is blocked.
        }
    }, [pendingAccountSection, postLoginView]);
    const handleSignOut = useCallback(() => {
        // Immediately clear all user and session states without waiting for network
        currentUserIdRef.current = null;
        setUser(null);
        setAuthInitializing(false);
        setAccountSection("menu");
        localStorage.removeItem(AUTH_SESSION_KEY);
        localStorage.removeItem("MohallShop.cart");
        setCartItems([]);
        // Call Supabase signOut in background asynchronously
        supabase.auth.signOut().catch((e) => {
            console.error("Error signing out from Supabase:", e);
        });
    }, []);
    const handleUpdateUser = useCallback(async (updated) => {
        setUser(updated);
        if (updated.id) {
            saveStoredProfile(String(updated.id), updated);
            try {
                await supabase.auth.updateUser({
                    data: {
                        name: updated.name,
                        mobile: updated.mobile,
                        avatar: updated.avatar,
                        gender: updated.gender,
                        dob: updated.dob,
                        alt_phone: updated.altPhone,
                        language: updated.language,
                        city: updated.city,
                    },
                });
                await supabase.from("profiles").upsert({
                    id: updated.id,
                    supabase_user_id: updated.id,
                    name: updated.name,
                    mobile: updated.mobile,
                    avatar_url: updated.avatar,
                    email: updated.email,
                    updated_at: new Date().toISOString(),
                }, { onConflict: "id" });
            }
            catch (err) {
                console.warn("Could not sync profile to Supabase:", err);
            }
        }
        try {
            const raw = localStorage.getItem(AUTH_SESSION_KEY);
            if (raw) {
                const session = JSON.parse(raw);
                session.user = updated;
                localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
            }
        }
        catch { }
    }, []);
    // Supabase Session Restoration and Auth State Listener (Immediate Login State)
    useEffect(() => {
        let isMounted = true;
        // Clean up any residual hash fragments from legacy confirmation links (e.g. #access_token)
        if (typeof window !== "undefined" &&
            window.location.hash &&
            (window.location.hash.includes("access_token") || window.location.hash.includes("error_description"))) {
            try {
                window.history.replaceState(null, "", window.location.pathname);
            }
            catch { }
        }
        // Helper: immediately apply user state from session, then hydrate profile in background
        const applySessionUser = (supaUser, token, expiresAt) => {
            if (!isMounted || !supaUser?.id)
                return;
            const userMeta = supaUser.user_metadata || {};
            const supaEmail = supaUser.email || "";
            const cachedProfile = getStoredProfile(supaUser.id);
            const immediateUser = {
                id: supaUser.id,
                email: supaEmail,
                name: userMeta.name || cachedProfile?.name || supaEmail.split("@")[0] || "Customer",
                mobile: userMeta.mobile || cachedProfile?.mobile || "",
                avatar: userMeta.avatar || cachedProfile?.avatar || "",
            };
            currentUserIdRef.current = supaUser.id;
            setUser(immediateUser);
            setAuthInitializing(false);
            if (token) {
                const newLocalSession = {
                    user: immediateUser,
                    token,
                    expiresAt: expiresAt || Date.now() + AUTH_SESSION_DAYS * 24 * 60 * 60 * 1000,
                };
                try {
                    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(newLocalSession));
                }
                catch { }
            }
            // Non-blocking background profile hydration
            supabase
                .from("profiles")
                .select("*")
                .eq("id", supaUser.id)
                .maybeSingle()
                .then(({ data: dbProfile }) => {
                if (!isMounted)
                    return;
                // Stale user protection: only apply if the active user ID still matches
                if (currentUserIdRef.current !== supaUser.id)
                    return;
                if (dbProfile) {
                    const enrichedUser = {
                        id: supaUser.id,
                        email: supaEmail,
                        name: dbProfile.name || userMeta.name || cachedProfile?.name || immediateUser.name,
                        mobile: dbProfile.mobile || userMeta.mobile || cachedProfile?.mobile || immediateUser.mobile,
                        avatar: dbProfile.avatar_url || userMeta.avatar || cachedProfile?.avatar || immediateUser.avatar,
                        gender: dbProfile.gender || userMeta.gender || cachedProfile?.gender || immediateUser.gender,
                        dob: dbProfile.dob || userMeta.dob || cachedProfile?.dob || immediateUser.dob,
                        altPhone: dbProfile.alt_phone || userMeta.alt_phone || cachedProfile?.altPhone || immediateUser.altPhone,
                        language: dbProfile.language || userMeta.language || cachedProfile?.language || immediateUser.language,
                        city: dbProfile.city || userMeta.city || cachedProfile?.city || immediateUser.city,
                    };
                    setUser(enrichedUser);
                    saveStoredProfile(supaUser.id, enrichedUser);
                    try {
                        const raw = localStorage.getItem(AUTH_SESSION_KEY);
                        if (raw) {
                            const s = JSON.parse(raw);
                            s.user = enrichedUser;
                            localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(s));
                        }
                    }
                    catch { }
                }
            }, () => { });
        };
        // 1. Immediately restore active Supabase session
        supabase.auth.getSession().then(({ data: { session }, error }) => {
            if (!isMounted)
                return;
            if (error) {
                console.warn("Supabase getSession error:", error.message);
                setAuthInitializing(false);
                return;
            }
            if (session?.user) {
                applySessionUser(session.user, session.access_token || createAuthToken(), session.expires_at ? session.expires_at * 1000 : undefined);
            }
            else {
                currentUserIdRef.current = null;
                localStorage.removeItem(AUTH_SESSION_KEY);
                setUser(null);
                setAuthInitializing(false);
            }
        });
        // 2. Single auth change listener (login, logout, token refresh, user updated)
        const { data: { subscription }, } = supabase.auth.onAuthStateChange((event, session) => {
            if (!isMounted)
                return;
            if ((event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") &&
                session?.user) {
                applySessionUser(session.user, session.access_token || createAuthToken(), session.expires_at ? session.expires_at * 1000 : undefined);
            }
            else if (event === "SIGNED_OUT") {
                currentUserIdRef.current = null;
                localStorage.removeItem(AUTH_SESSION_KEY);
                localStorage.removeItem("MohallShop.cart");
                setCartItems([]);
                setUser(null);
                setAuthInitializing(false);
            }
        });
        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, []);
    useEffect(() => {
        const session = readAuthSession();
        if (!session)
            return;
        const remaining = session.expiresAt - Date.now();
        if (remaining <= 0) {
            handleSignOut();
            return;
        }
        // Only schedule setTimeout if it fits within JavaScript's 32-bit integer limit (~24.8 days)
        if (remaining <= MAX_SAFE_TIMEOUT) {
            const timeout = window.setTimeout(handleSignOut, remaining);
            return () => window.clearTimeout(timeout);
        }
    }, [user, handleSignOut]);
    const goLogin = useCallback((targetView) => {
        try {
            sessionStorage.removeItem("MohallShop_pending_login");
        }
        catch { }
        const validViews = [
            "home", "shop", "cart", "payment", "order-confirmation",
            "track-order", "order-details", "account", "search",
            "all-shops", "combo-offers", "categories", "products",
            "seller", "become-a-seller", "admin", "product-detail"
        ];
        const safeTarget = typeof targetView === "string" ? targetView : undefined;
        if (safeTarget === "orders") {
            setPendingAccountSection("orders");
            setPostLoginView("account");
        }
        else if (safeTarget && validViews.includes(safeTarget)) {
            setPostLoginView(safeTarget);
        }
        else {
            const currentValidView = (typeof view === "string" && validViews.includes(view)) ? view : "home";
            setPostLoginView(currentValidView === "login" || currentValidView === "register" ? "home" : currentValidView);
        }
        try {
            if (typeof window !== "undefined" && window.location.pathname.toLowerCase() !== "/login") {
                window.history.pushState({ view: "login" }, "", "/login");
            }
        }
        catch { }
        setView("login");
    }, [view]);
    const handleAuthBack = useCallback(() => {
        setPolicyModalOpen(false);
        setPendingAccountSection(null);
        const validViews = [
            "home", "shop", "cart", "payment", "order-confirmation",
            "track-order", "order-details", "search",
            "all-shops", "combo-offers", "categories", "products", "product-detail"
        ];
        const safeTarget = (typeof postLoginView === "string" && validViews.includes(postLoginView))
            ? postLoginView
            : "home";
        // If currently on /login or /register, attempt browser history back first
        if (typeof window !== "undefined") {
            const p = window.location.pathname.toLowerCase();
            if ((p === "/login" || p === "/register") && window.history.length > 1) {
                try {
                    window.history.back();
                    return;
                }
                catch { }
            }
        }
        setView(safeTarget);
        try {
            window.history.replaceState({ view: safeTarget }, "", safeTarget === "home" ? "/" : `/${safeTarget}`);
        }
        catch { }
    }, [postLoginView]);
    useEffect(() => {
        if (user && (view === "login" || view === "register")) {
            const target = postLoginView === "login" || postLoginView === "register" || postLoginView === "orders"
                ? "home"
                : postLoginView;
            setView(target);
        }
    }, [user, view, postLoginView]);
    const sidebarWidth = sidebarExpanded ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED;
    const effectiveSidebarWidth = isMobile ? 0 : sidebarWidth;
    // Auth pages are full-screen, no sidebar/header
    if (view === "login") {
        if (authInitializing) {
            return (_jsx("div", { className: "app__layout-026", children: _jsx("div", { className: "app__pill-004" }) }));
        }
        if (user) {
            return null;
        }
        return (_jsxs(_Fragment, { children: [_jsx(LoginPage, { onLogin: handleLogin, onGoRegister: (prefillEmail, prefillMobile) => {
                        if (prefillEmail)
                            setRegisterEmailPrefill(prefillEmail);
                        if (prefillMobile)
                            setRegisterMobilePrefill(prefillMobile);
                        try {
                            if (typeof window !== "undefined" && window.location.pathname.toLowerCase() !== "/register") {
                                window.history.pushState({ view: "register" }, "", "/register");
                            }
                        }
                        catch { }
                        setView("register");
                    }, onBack: handleAuthBack }), _jsx(PolicyModal, { isOpen: policyModalOpen, initialTab: policyModalTab, onClose: () => setPolicyModalOpen(false) })] }));
    }
    if (view === "register") {
        if (authInitializing) {
            return (_jsx("div", { className: "app__layout-026", children: _jsx("div", { className: "app__pill-004" }) }));
        }
        if (user) {
            return null;
        }
        return (_jsxs(_Fragment, { children: [_jsx(RegisterPage, { initialEmail: registerEmailPrefill, initialMobile: registerMobilePrefill, onLogin: handleLogin, onGoLogin: () => {
                        try {
                            sessionStorage.removeItem("MohallShop_pending_login");
                            if (typeof window !== "undefined" && window.location.pathname.toLowerCase() !== "/login") {
                                window.history.pushState({ view: "login" }, "", "/login");
                            }
                        }
                        catch { }
                        setView("login");
                    }, onBack: handleAuthBack }), _jsx(PolicyModal, { isOpen: policyModalOpen, initialTab: policyModalTab, onClose: () => setPolicyModalOpen(false) })] }));
    }
    const activeSidebarItem = view === "home"
        ? "Home"
        : view === "search"
            ? "Search"
            : view === "all-shops" || view === "shop"
                ? "Shops"
                : view === "categories"
                    ? "Categories"
                    : view === "become-a-seller"
                        ? "Become a Seller"
                        : view === "account" || view === "orders"
                            ? accountSection === "orders" || view === "orders"
                                ? "Orders"
                                : accountSection === "favourites"
                                    ? "Favourites"
                                    : accountSection === "wallet"
                                        ? "Wallet"
                                        : accountSection === "seller"
                                            ? "Become a Seller"
                                            : accountSection === "help"
                                                ? "Support"
                                                : "Profile"
                            : undefined;
    if (view === "admin") {
        return _jsx(AdminPortalApp, {});
    }
    const isRiderSubdomain = typeof window !== "undefined" &&
        ((window.location.hostname || "").toLowerCase() === "partner.mohallashop.in" ||
            (window.location.hostname || "").toLowerCase().startsWith("rider.") ||
            (window.location.hostname || "").toLowerCase().startsWith("partner."));
    if (view === "rider" || isRiderSubdomain) {
        return (_jsx(RiderPortalApp, { isDedicatedHost: isRiderSubdomain, onBackToStore: () => {
                setView("home");
                window.scrollTo({ top: 0, behavior: "smooth" });
            } }));
    }
    const isSellerSubdomain = typeof window !== "undefined" &&
        ((window.location.hostname || "").toLowerCase() === "seller.mohallashop.in" ||
            (window.location.hostname || "").toLowerCase().startsWith("seller."));
    if (isSellerSubdomain || view === "seller" || view === "become-a-seller") {
        return (_jsx(SellerPortalApp, { initialMode: sellerInitialMode, onBackToStore: () => {
                if (isSellerSubdomain) {
                    window.location.href = "https://www.mohallashop.in";
                    return;
                }
                goHome();
            } }));
    }
    return (_jsxs("div", { className: "app__layout-027", children: [_jsx(AppSidebar, { expanded: sidebarExpanded, onToggle: () => setSidebarExpanded((v) => !v), isMobile: isMobile, activeItem: activeSidebarItem, topOffset: view === "track-order" || view === "order-confirmation" ? (isMobile ? 0 : 68) : undefined, onNavigate: (label) => {
                    if (label === "Home") {
                        goHome();
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                    else if (label === "Search") {
                        goSearch();
                    }
                    else if (label === "Shops" || label === "Browse Shops") {
                        goAllShops();
                    }
                    else if (label === "Categories") {
                        goCategories();
                    }
                    else if (label === "Orders" || label === "My Orders") {
                        goAccountPage("orders");
                    }
                    else if (label === "Profile") {
                        goAccountPage("menu");
                    }
                    else if (label === "Favourites") {
                        goAccountPage("favourites");
                    }
                    else if (label === "Wallet") {
                        goAccountPage("wallet");
                    }
                    else if (label === "Become a Seller") {
                        if (typeof window !== "undefined" && window.innerWidth >= 768) {
                            window.open("/seller", "_blank");
                        }
                        else {
                            navigateTo("seller");
                        }
                    }
                    else if (label === "Support") {
                        goAccountPage("help");
                    }
                    else {
                        goHome();
                    }
                    if (isMobile)
                        setSidebarExpanded(false);
                } }), view !== "track-order" && (_jsx(AppHeader, { view: view, onBack: () => {
                    if (view === "cart") {
                        if (activeShop)
                            setView("shop");
                        else
                            goHome();
                    }
                    else if (view === "payment") {
                        if (onlinePayOrder) {
                            const oId = onlinePayOrder.id;
                            setOnlinePayOrder(null);
                            navigateTo("track-order", { orderId: oId, replace: true });
                        }
                        else if (walletTopUpAmount) {
                            setWalletTopUpAmount(null);
                            navigateTo("account", { section: "wallet", replace: true });
                        }
                        else {
                            navigateTo("cart", { replace: true });
                        }
                    }
                    else if (view === "order-details") {
                        if (orderDetailSource === "confirmation" && completedOrderId) {
                            navigateTo("order-confirmation", { orderId: completedOrderId });
                        }
                        else {
                            navigateTo("account", { section: "orders" });
                        }
                    }
                    else if (view === "track-order") {
                        if (trackOrderSource === "orders") {
                            navigateTo("account", { section: "orders" });
                        }
                        else if (trackOrderSource === "order-confirmation" && completedOrderId) {
                            navigateTo("order-confirmation", { orderId: completedOrderId });
                        }
                        else if (trackOrderSource === "order-details" && (detailOrderId || completedOrderId)) {
                            navigateTo("order-details", { orderId: detailOrderId || completedOrderId || undefined });
                        }
                        else if (trackOrderSource && trackOrderSource !== "track-order") {
                            navigateTo(trackOrderSource);
                        }
                        else {
                            goHome();
                        }
                    }
                    else if (view === "account" || view === "orders") {
                        if (accountSection !== "menu") {
                            setAccountSection("menu");
                            if (view === "orders")
                                setView("account");
                        }
                        else {
                            goHome();
                        }
                    }
                    else if (view === "shop" || view === "product-detail") {
                        if (window.history.length > 1) {
                            window.history.back();
                        }
                        else {
                            goHome();
                        }
                    }
                    else {
                        goHome();
                    }
                }, onHomeClick: goHome, onCartClick: goCart, cartCount: totalItems, user: user, authInitializing: authInitializing, onSignIn: () => goLogin(), onSignOut: handleSignOut, isMobile: isMobile, onMenuOpen: () => setSidebarExpanded((v) => !v), onRequestLocation: () => setShowLocationModal(true), isLocating: isLocating, locationStatus: locationStatus, onAccountPage: goAccountPage, searchQuery: searchQuery, onSearchChange: setSearchQuery, onOpenSearch: goSearch, deliveryAddress: deliveryAddress, deliveryTime: deliveryTime, addressTag: selectedDeliveryAddress?.tag || "Home", selectedCategory: selectedNavCategory, onSelectCategory: handleNavCategorySelect, onOpenMoreCategories: goCategories, effectiveSidebarWidth: effectiveSidebarWidth, isNavVisible: isNavVisible })), _jsxs("main", { id: "main-content", className: "app__layout-028", style: {
                    marginLeft: effectiveSidebarWidth,
                    width: isMobile ? "100%" : `calc(100% - ${effectiveSidebarWidth}px)`,
                    transition: "margin-left 0.18s cubic-bezier(0.16, 1, 0.3, 1), width 0.18s cubic-bezier(0.16, 1, 0.3, 1)",
                }, children: [_jsx("div", { className: `app__container-056 ${view === "cart" || view === "payment" || view === "track-order" || view === "all-shops" || view === "product-detail"
                            ? "app__container-057"
                            : view === "shop"
                                ? "app__container-058"
                                : view === "account" || view === "orders"
                                    ? "app__container-059"
                                    : view === "search"
                                        ? "app__container-060"
                                        : view === "home" && selectedNavCategory !== "all"
                                            ? "app__container-061"
                                            : "app__container-062"}`, children: view !== "payment" && navTransition.active && navTransition.phase === "skeleton" ? (navTransition.skeletonType === "shop" ? (_jsx(ShopSkeleton, {})) : navTransition.skeletonType === "account" ? (_jsx(AccountSkeleton, {})) : navTransition.skeletonType === "all-shops" ? (_jsx(AllShopsSkeleton, {})) : navTransition.skeletonType === "search" ? (_jsx(SearchSkeleton, {})) : navTransition.skeletonType === "home" ? (_jsx(HomePageSkeleton, { includeHeader: false })) : null) : (_jsxs(_Fragment, { children: [view === "search" && (_jsx(SearchPage, { query: searchQuery, onQueryChange: setSearchQuery, products: ALL_SEARCH_PRODUCTS, shops: shops, categories: CATEGORIES, cartItems: cartItems, onAddToCart: addToCart, onRemoveFromCart: removeFromCart, onSelectShop: goToShop, onSelectProduct: goToProductDetail, onBack: goHome, initialCategory: selectedNavCategory !== "all"
                                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label || selectedNavCategory
                                        : null, onSelectCategory: (cat) => {
                                        if (!cat || cat === "all") {
                                            setSelectedNavCategory("all");
                                        }
                                        else {
                                            const foundKey = Object.keys(CATEGORY_CHIP_META).find((k) => CATEGORY_CHIP_META[k].label.toLowerCase() === cat.toLowerCase());
                                            setSelectedNavCategory(foundKey || cat);
                                        }
                                    } })), (view === "home" || !["search", "combo-offers", "categories", "products", "product-detail", "all-shops", "shop", "cart", "payment", "order-confirmation", "track-order", "order-details", "account", "orders", "not-found"].includes(view)) && (_jsxs(_Fragment, { children: [inlineShop && (_jsx(DeliveryStatusBanner, { shop: inlineShop, onClose: () => setInlineShop(null), onShopDetail: goToShop })), selectedNavCategory === "all" && (_jsx(HomeHeroCarousel, { firstSlide: _jsx(HeroBanner, {}), shops: shops, onShopClick: goToShop, onProductsClick: goProducts, onSelectCategory: handleCategorySelect })), _jsx("div", { id: "category-results", children: _jsx(HomeShopCards, { shops: shops, onShopSelect: goToShop, onShopDetail: goToShop, onViewAllShops: goAllShops, selectedShopName: undefined, activeCategoryLabel: selectedNavCategory !== "all"
                                                    ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                                                        TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                                                        selectedNavCategory
                                                    : undefined, onResetCategory: () => handleNavCategorySelect("all") }) }), _jsx(Deals, { cartItems: cartItems, onAdd: addToCart, onRemove: removeFromCart, shopName: undefined, categoryLabel: selectedNavCategory !== "all"
                                                ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                                                    TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                                                    selectedNavCategory
                                                : undefined, onResetCategory: () => handleNavCategorySelect("all"), onViewAllDeals: () => goProducts({
                                                title: "Top Deals for You",
                                                subtitle: "Grab lowest prices today",
                                                collection: "deals",
                                            }), onSelectProduct: goToProductDetail }), (selectedNavCategory === "all" ||
                                            ["grocery", "fruits-veg", "dairy", "atta-dal", "bakery", "oil-masala"].includes(selectedNavCategory)) && (_jsxs(_Fragment, { children: [_jsx(HomeCategoriesSection, { groupId: "grocery-kitchen", onSelectCategory: (cat) => setSelectedGridCategory(cat) }), _jsx(HomeShowcases, { sectionGroup: "grocery", cartItems: cartItems, onAdd: addToCart, onRemove: removeFromCart, shops: shops, onShopDetail: goToShop, onOpenComboOffers: goComboOffers, onOpenProducts: goProducts, onSelectProduct: goToProductDetail, categoryLabel: selectedNavCategory !== "all"
                                                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                                                            TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                                                            selectedNavCategory
                                                        : undefined, onResetCategory: () => handleNavCategorySelect("all"), onViewAllDeals: () => goProducts({
                                                        title: "Top Deals for You",
                                                        subtitle: "Grab lowest prices today",
                                                        collection: "deals",
                                                    }) })] })), selectedNavCategory === "all" && (_jsxs(_Fragment, { children: [_jsx(HomeShowcases, { sectionGroup: "global-promo", cartItems: cartItems, onAdd: addToCart, onRemove: removeFromCart, shops: shops, onShopDetail: goToShop, onOpenComboOffers: goComboOffers, onOpenProducts: goProducts, onSelectProduct: goToProductDetail, categoryLabel: undefined, onResetCategory: () => handleNavCategorySelect("all"), onViewAllDeals: () => goProducts({
                                                        title: "Top Deals for You",
                                                        subtitle: "Grab lowest prices today",
                                                        collection: "deals",
                                                    }) }), _jsx(BestsellersGrid, { onSelectCategory: (categoryQuery, label) => {
                                                        goProducts({
                                                            title: label,
                                                            subtitle: "Top bestselling products in your neighborhood",
                                                            category: categoryQuery,
                                                        });
                                                    }, onViewAllProducts: () => {
                                                        goProducts({
                                                            title: "Bestseller Products",
                                                            subtitle: "Most loved products from local shops",
                                                            collection: "bestsellers",
                                                        });
                                                    } }), _jsx(HomeShowcases, { sectionGroup: "bestsellers-nearby", cartItems: cartItems, onAdd: addToCart, onRemove: removeFromCart, shops: shops, onShopDetail: goToShop, onOpenComboOffers: goComboOffers, onOpenProducts: goProducts, onSelectProduct: goToProductDetail, categoryLabel: undefined, onResetCategory: () => handleNavCategorySelect("all"), onViewAllDeals: () => goProducts({
                                                        title: "Top Deals for You",
                                                        subtitle: "Grab lowest prices today",
                                                        collection: "deals",
                                                    }) })] })), (selectedNavCategory === "all" || selectedNavCategory === "snacks") && (_jsxs(_Fragment, { children: [_jsx(HomeCategoriesSection, { groupId: "snacks-drinks", onSelectCategory: (cat) => setSelectedGridCategory(cat) }), _jsx(HomeShowcases, { sectionGroup: "snacks", cartItems: cartItems, onAdd: addToCart, onRemove: removeFromCart, shops: shops, onShopDetail: goToShop, onOpenComboOffers: goComboOffers, onOpenProducts: goProducts, onSelectProduct: goToProductDetail, categoryLabel: selectedNavCategory !== "all"
                                                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                                                            TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                                                            selectedNavCategory
                                                        : undefined, onResetCategory: () => handleNavCategorySelect("all"), onViewAllDeals: () => goProducts({
                                                        title: "Top Deals for You",
                                                        subtitle: "Grab lowest prices today",
                                                        collection: "deals",
                                                    }) })] })), (selectedNavCategory === "all" ||
                                            ["personal-care", "medicines"].includes(selectedNavCategory)) && (_jsxs(_Fragment, { children: [_jsx(HomeCategoriesSection, { groupId: "beauty-personal-care", onSelectCategory: (cat) => setSelectedGridCategory(cat) }), _jsx(HomeShowcases, { sectionGroup: "beauty", cartItems: cartItems, onAdd: addToCart, onRemove: removeFromCart, shops: shops, onShopDetail: goToShop, onOpenComboOffers: goComboOffers, onOpenProducts: goProducts, onSelectProduct: goToProductDetail, categoryLabel: selectedNavCategory !== "all"
                                                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                                                            TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                                                            selectedNavCategory
                                                        : undefined, onResetCategory: () => handleNavCategorySelect("all"), onViewAllDeals: () => goProducts({
                                                        title: "Top Deals for You",
                                                        subtitle: "Grab lowest prices today",
                                                        collection: "deals",
                                                    }) })] })), (selectedNavCategory === "all" || selectedNavCategory === "household") && (_jsxs(_Fragment, { children: [_jsx(HomeCategoriesSection, { groupId: "household-essentials", onSelectCategory: (cat) => setSelectedGridCategory(cat) }), _jsx(HomeShowcases, { sectionGroup: "household", cartItems: cartItems, onAdd: addToCart, onRemove: removeFromCart, shops: shops, onShopDetail: goToShop, onOpenComboOffers: goComboOffers, onOpenProducts: goProducts, onSelectProduct: goToProductDetail, categoryLabel: selectedNavCategory !== "all"
                                                        ? CATEGORY_CHIP_META[selectedNavCategory]?.label ||
                                                            TOP_NAV_CATEGORIES.find((c) => c.id === selectedNavCategory)?.label ||
                                                            selectedNavCategory
                                                        : undefined, onResetCategory: () => handleNavCategorySelect("all"), onViewAllDeals: () => goProducts({
                                                        title: "Top Deals for You",
                                                        subtitle: "Grab lowest prices today",
                                                        collection: "deals",
                                                    }) })] }))] })), view === "not-found" && (_jsx(NotFoundPage, { onNavigateHome: goHome, onNavigateShops: goAllShops, onOpenSearch: () => goSearch(""), onNavigate: (v) => navigateTo(v) })), view === "combo-offers" && (_jsx(ComboOffersPage, { cartItems: cartItems, onAdd: addToCart, onRemove: removeFromCart, onBack: goHome, onCartClick: goCart })), view === "categories" && (_jsx(CategoriesPage, { onBack: goHome, onSelectCategory: (catLabel) => {
                                        const clean = catLabel.toLowerCase().replace(/\n/g, " ").trim();
                                        let matchedId = "all";
                                        if (clean.includes("fruit") || clean.includes("veg"))
                                            matchedId = "fruits-veg";
                                        else if (clean.includes("dairy") || clean.includes("milk") || clean.includes("paneer"))
                                            matchedId = "dairy";
                                        else if (clean.includes("atta") || clean.includes("rice") || clean.includes("dal") || clean.includes("pulse"))
                                            matchedId = "atta-dal";
                                        else if (clean.includes("snack") || clean.includes("munch") || clean.includes("chip") || clean.includes("chocolate") || clean.includes("sweet") || clean.includes("instant") || clean.includes("paan") || clean.includes("ice cream") || clean.includes("bev") || clean.includes("drink") || clean.includes("tea") || clean.includes("juice"))
                                            matchedId = "snacks";
                                        else if (clean.includes("bakery") || clean.includes("bread"))
                                            matchedId = "bakery";
                                        else if (clean.includes("oil") || clean.includes("masal") || clean.includes("ghee") || clean.includes("sauce"))
                                            matchedId = "oil-masala";
                                        else if (clean.includes("personal") || clean.includes("care") || clean.includes("beauty") || clean.includes("hygiene") || clean.includes("bath") || clean.includes("hair") || clean.includes("skin") || clean.includes("cosmetic") || clean.includes("fem") || clean.includes("baby") || clean.includes("sexual"))
                                            matchedId = "personal-care";
                                        else if (clean.includes("house") || clean.includes("pooja") || clean.includes("clean") || clean.includes("kitchen") || clean.includes("stationery"))
                                            matchedId = "household";
                                        else if (clean.includes("med") || clean.includes("pharma") || clean.includes("wellness") || clean.includes("health"))
                                            matchedId = "medicines";
                                        else if (clean.includes("meat") || clean.includes("egg") || clean.includes("fish"))
                                            matchedId = "meat-fish";
                                        else if (clean.includes("pet"))
                                            matchedId = "pet-care";
                                        else if (clean.includes("elec"))
                                            matchedId = "electronics";
                                        else if (clean.includes("groc"))
                                            matchedId = "grocery";
                                        setSelectedGridCategory({
                                            id: matchedId,
                                            name: catLabel.replace(/\n/g, " "),
                                            img: "/categories/" + (matchedId === "fruits-veg" ? "fruits-veg.jpg" : matchedId === "dairy" ? "dairy-milk.jpg" : matchedId === "atta-dal" ? "atta-rice-dal.jpg" : matchedId === "oil-masala" ? "oil-masala.jpg" : matchedId === "bakery" ? "bakery-bread.jpg" : matchedId === "meat-fish" ? "meat-fish.jpg" : matchedId === "household" ? "household.jpg" : matchedId === "personal-care" ? "personal-care.jpg" : matchedId === "medicines" ? "medicines.jpg" : matchedId === "pet-care" ? "pet-care.jpg" : "snacks.jpg"),
                                            emoji: "🛒",
                                            bg: "#FFFFFF",
                                            searchQuery: matchedId,
                                        });
                                    }, onSelectCategoryTile: (catItem) => {
                                        setSelectedGridCategory({
                                            id: catItem.id,
                                            name: catItem.name.replace(/\n/g, " "),
                                            img: catItem.image,
                                            emoji: "🛒",
                                            bg: "#FFFFFF",
                                            searchQuery: catItem.cleanQuery || catItem.id,
                                        });
                                    }, onSelectProduct: goToProductDetail, onCartClick: goCart, cartCount: cartItems.reduce((acc, it) => acc + it.qty, 0) })), view === "products" && (_jsx(ProductListingPage, { initialCategory: productListingParams.category, initialCollection: productListingParams.collection, initialShopName: productListingParams.shopName, title: productListingParams.title, subtitle: productListingParams.subtitle, cartItems: cartItems, onAdd: addToCart, onRemove: removeFromCart, onBack: goHome, onCartClick: goCart, onSelectProduct: goToProductDetail })), view === "product-detail" && (_jsx(ProductDetailPage, { product: selectedProduct, cartItems: cartItems, user: user, onSignIn: () => goLogin("product-detail"), onAccountPage: goAccountPage, onAdd: addToCart, onRemove: removeFromCart, onBack: () => {
                                        if (typeof window !== "undefined" && window.history.length > 1) {
                                            window.history.back();
                                        }
                                        else {
                                            goHome();
                                        }
                                    }, onCartClick: goCart, onSelectShop: goToShop, onSelectProduct: goToProductDetail, address: selectedDeliveryAddress, deliveryAddress: deliveryAddress, shops: shops, isNavVisible: isNavVisible })), view === "all-shops" && (_jsx(AllShopsPage, { shops: shops, onSelectShop: goToShop, onBack: goHome, searchQuery: searchQuery, onSearchChange: setSearchQuery, onResetSearch: () => setSearchQuery(""), deliveryAddress: deliveryAddress, deliveryTime: deliveryTime, onRequestLocation: () => setShowLocationModal(true), cartCount: totalItems, onCartClick: goCart })), view === "shop" && (_jsx(ShopPage, { shop: activeShop, cartItems: cartItems, onAdd: addToCart, onRemove: removeFromCart, onBack: goHome, onSelectShop: goToShop, onOpenProducts: goProducts, onSelectProduct: goToProductDetail, onViewAllShops: goAllShops, onOpenCart: goCart, shops: shops })), view === "cart" && (_jsx(CartPage, { cartItems: cartItems, user: user, selectedAddress: selectedDeliveryAddress, onSelectAddress: setSelectedDeliveryAddress, deliverySelection: selectedDeliveryOption || undefined, onSelectDeliveryOption: setSelectedDeliveryOption, selectedPaymentMethod: selectedPaymentMethod, onSelectPaymentMethod: setSelectedPaymentMethod, appliedCoupon: appliedCoupon, onApplyCoupon: setAppliedCoupon, onRemoveCoupon: () => setAppliedCoupon(null), onOpenPaymentPage: () => {
                                        if (!user) {
                                            goLogin("payment");
                                            return;
                                        }
                                        navigateTo("payment", { address: selectedDeliveryAddress, paymentMethod: selectedPaymentMethod });
                                    }, onProceedToPay: (addr, pMethod) => {
                                        if (!user) {
                                            goLogin("payment");
                                            return;
                                        }
                                        setSelectedDeliveryAddress(addr);
                                        setSelectedPaymentMethod(pMethod);
                                        navigateTo("payment", { address: addr, paymentMethod: pMethod });
                                    }, onAdd: addToCart, onRemove: removeFromCart, onUpdateQty: updateCartQty, onProceedToCheckout: (addr) => {
                                        if (addr)
                                            setSelectedDeliveryAddress(addr);
                                        if (!user) {
                                            goLogin("payment");
                                            return;
                                        }
                                        navigateTo("payment", { address: addr || selectedDeliveryAddress });
                                    }, onContinueShopping: () => navigateTo("home"), onBack: () => {
                                        if (activeShop)
                                            setView("shop");
                                        else
                                            goHome();
                                    } })), view === "payment" && (_jsx(PaymentPage, { existingOrder: onlinePayOrder, cartItems: cartItems, user: user, selectedAddress: selectedDeliveryAddress || {
                                        house: "Flat 402",
                                        street: "Station Road",
                                        area: "Mahavirpura",
                                        city: "Morena",
                                    }, deliverySelection: selectedDeliveryOption || undefined, selectedPaymentMethod: selectedPaymentMethod, onSelectPaymentMethod: setSelectedPaymentMethod, onBackToCheckout: () => {
                                        if (onlinePayOrder) {
                                            const oId = onlinePayOrder.id;
                                            setOnlinePayOrder(null);
                                            navigateTo("track-order", { orderId: oId });
                                        }
                                        else if (walletTopUpAmount) {
                                            setWalletTopUpAmount(null);
                                            setAccountSection("wallet");
                                            navigateTo("account", { section: "wallet" });
                                        }
                                        else {
                                            navigateTo("cart");
                                        }
                                    }, onBackToWallet: () => {
                                        setWalletTopUpAmount(null);
                                        setAccountSection("wallet");
                                        navigateTo("account", { section: "wallet" });
                                    }, walletTopUpAmount: walletTopUpAmount, onWalletTopUpSuccess: (amt, method) => {
                                        setWalletTopUpAmount(null);
                                        if (typeof window !== "undefined") {
                                            window.dispatchEvent(new Event("MohallShop:wallet_updated"));
                                        }
                                    }, appliedCoupon: appliedCoupon, onPaymentSuccess: (order, orderId, orderNumber) => {
                                        if (onlinePayOrder) {
                                            const oId = onlinePayOrder.id;
                                            setOnlinePayOrder(null);
                                            navigateTo("track-order", { orderId: oId, replace: true });
                                            return;
                                        }
                                        // Permanently clear cart in database & frontend
                                        setCartItems([]);
                                        setAppliedCoupon(null);
                                        try {
                                            localStorage.removeItem("MohallShop.cart");
                                            localStorage.setItem("MohallShop.active_order_id", String(orderId));
                                        }
                                        catch { }
                                        apiClearCart(user?.id || null).catch(console.error);
                                        setCompletedOrderId(orderId);
                                        setCompletedOrderRecord(order);
                                        setTrackingOrderId(orderId);
                                        setTrackOrderSource("home");
                                        navigateTo("track-order", { orderId, order, replace: true });
                                    }, onContinueShopping: () => {
                                        setCartItems([]);
                                        try {
                                            localStorage.removeItem("MohallShop.cart");
                                        }
                                        catch { }
                                        apiClearCart(user?.id || null).catch(console.error);
                                        navigateTo("home");
                                    } })), view === "order-confirmation" && (_jsx(OrderTrackingPage, { orderId: trackingOrderId || completedOrderId || 1, onBack: () => goHome(), onViewOrderDetails: (id) => {
                                        setOrderDetailSource("tracking");
                                        navigateTo("order-details", { orderId: id });
                                    }, onPayOnline: (orderInfo) => {
                                        setOnlinePayOrder(orderInfo);
                                        navigateTo("payment");
                                    } })), view === "track-order" && (_jsx(OrderTrackingPage, { orderId: trackingOrderId || completedOrderId || 1, onBack: () => {
                                        if (trackOrderSource === "orders") {
                                            navigateTo("account", { section: "orders" });
                                        }
                                        else if (trackOrderSource === "order-details" && (detailOrderId || completedOrderId)) {
                                            navigateTo("order-details", { orderId: detailOrderId || completedOrderId || undefined });
                                        }
                                        else if (trackOrderSource && trackOrderSource !== "track-order" && trackOrderSource !== "order-confirmation") {
                                            navigateTo(trackOrderSource);
                                        }
                                        else {
                                            goHome();
                                        }
                                    }, onViewOrderDetails: (id) => {
                                        setOrderDetailSource("tracking");
                                        navigateTo("order-details", { orderId: id });
                                    }, onPayOnline: (orderInfo) => {
                                        setOnlinePayOrder(orderInfo);
                                        navigateTo("payment");
                                    } })), view === "order-details" && (_jsx(OrderDetailsPage, { orderId: detailOrderId || completedOrderId || 1, onBack: () => {
                                        if (orderDetailSource === "confirmation" && completedOrderId) {
                                            navigateTo("order-confirmation", { orderId: completedOrderId });
                                        }
                                        else {
                                            navigateTo("account", { section: "orders" });
                                        }
                                    }, onTrackOrder: (id) => navigateTo("track-order", { orderId: id }), onBackHome: () => navigateTo("home"), onViewOrders: () => navigateTo("account", { section: "orders" }), onSelectShop: (shop) => goToShop(shop) })), (view === "account" || view === "orders") && (_jsx(AccountPages, { section: view === "orders" ? "orders" : accountSection, user: user, authInitializing: authInitializing, cartItems: cartItems, onBack: () => {
                                        if (accountSection !== "menu") {
                                            setAccountSection("menu");
                                        }
                                        else {
                                            goHome();
                                        }
                                    }, onSectionChange: setAccountSection, onSignOut: handleSignOut, onGoLogin: () => goLogin(), onAddToCart: addToCart, deliveryAddress: deliveryAddress, onSaveDeliveryAddress: (addr) => {
                                        setDeliveryAddress(addr);
                                        try {
                                            localStorage.setItem("MohallShop.delivery_address", addr);
                                            localStorage.setItem("MohallShop.manual_location_set", "true");
                                        }
                                        catch { }
                                    }, onUpdateUser: handleUpdateUser, onTrackOrder: (id) => navigateTo("track-order", { orderId: id }), onViewOrderDetails: (id) => {
                                        setOrderDetailSource("orders");
                                        setDetailOrderId(id);
                                        navigateTo("order-details", { orderId: id });
                                    }, onNavigateToSeller: () => navigateTo("seller"), onAddMoneyToWallet: (amt) => {
                                        setWalletTopUpAmount(amt);
                                        navigateTo("payment", { walletTopUpAmount: amt });
                                    } }))] })) }), _jsx(Footer, { currentView: view, user: user, cartCount: totalItems, deliveryAddress: deliveryAddress, onNavigate: navigateTo, onAccountPage: goAccountPage, onSignIn: () => goLogin(), onRegister: () => setView("register"), onSignOut: handleSignOut, onOpenSearch: goSearch, onRequestLocation: () => setShowLocationModal(true), onTrackActiveOrder: () => {
                            if (completedOrderId) {
                                navigateTo("track-order", { orderId: completedOrderId });
                            }
                            else if (trackingOrderId) {
                                navigateTo("track-order", { orderId: trackingOrderId });
                            }
                            else {
                                alert("No active delivery in transit right now. Opening your past orders.");
                                goAccountPage("orders");
                            }
                        }, onOpenPolicy: (tab) => {
                            setPolicyModalTab(tab);
                            setPolicyModalOpen(true);
                        }, onOpenPartnerPortal: (type) => {
                            setPartnerPortalType(type);
                            setPartnerPortalOpen(true);
                        } })] }), view !== "cart" &&
                view !== "payment" &&
                view !== "order-confirmation" &&
                view !== "track-order" &&
                view !== "order-details" && (_jsx(AppCartBar, { cartItems: cartItems, totalItems: totalItems, totalPrice: totalPrice, onViewCart: goCart, onProceedToCheckout: () => {
                    if (!user)
                        goLogin("cart");
                    else
                        goCart();
                }, onAdd: addToCart, onRemove: removeFromCart, onUpdateQty: updateCartQty, isMobile: isMobile, isNavVisible: isNavVisible, hasActiveOrder: view === "home" && hasActiveOrder, isProductDetail: view === "product-detail" })), cartError && (_jsxs("div", { role: "alert", className: "app__layout-029 animate-fade-in", children: [_jsx("span", { children: "\u26A0\uFE0F" }), _jsx("span", { children: cartError }), _jsx("button", { type: "button", onClick: () => setCartError(null), className: "app__action-button-025", "aria-label": "Dismiss cart error", children: "\u2715" })] })), view === "home" && (_jsx(ActiveOrderFloatingBar, { currentView: view, userId: user?.id || null, completedOrderId: completedOrderId, isNavVisible: isNavVisible, hasCartItems: totalItems > 0, onActiveOrderChange: setHasActiveOrder, onTrackOrder: (orderId) => {
                    setTrackOrderSource(view);
                    setTrackingOrderId(orderId);
                    navigateTo("track-order", { orderId });
                    window.scrollTo(0, 0);
                } })), _jsx(BottomNavBar, { currentView: view, accountSection: accountSection, isNavVisible: isNavVisible, onNavigateHome: () => {
                    goHome();
                    window.scrollTo(0, 0);
                }, onNavigateSearch: () => {
                    goSearch();
                    window.scrollTo(0, 0);
                }, onNavigateShops: () => {
                    goAllShops();
                    window.scrollTo(0, 0);
                }, onNavigateOrders: () => {
                    if (!user) {
                        setPendingAccountSection("orders");
                        goLogin("account");
                    }
                    else {
                        goAccountPage("orders");
                    }
                    window.scrollTo(0, 0);
                }, onNavigateProfile: () => {
                    goAccountPage("menu");
                    window.scrollTo(0, 0);
                } }), _jsx(LocationModal, { isOpen: showLocationModal, onClose: () => setShowLocationModal(false), initialLocation: null, onConfirmLocation: async (location) => {
                    const result = await apiCheckDeliveryServiceability({
                        latitude: location.lat,
                        longitude: location.lon,
                        area: location.area,
                        street: location.street,
                        locality: location.subLocality || location.area,
                        subLocality: location.subLocality,
                        district: location.district,
                        city: location.city,
                        state: location.state,
                        pincode: location.pincode,
                        fullAddress: location.fullAddress || location.title,
                    });
                    if (result.serviceable) {
                        const nextAddress = location.title || location.fullAddress || "Selected Location";
                        setDeliveryAddress(nextAddress);
                        try {
                            localStorage.setItem("MohallShop.delivery_address", nextAddress);
                            localStorage.setItem("MohallShop.manual_location_set", "true");
                        }
                        catch { }
                        if (result.estimatedTime)
                            setDeliveryTime(result.estimatedTime);
                    }
                    return result;
                } }), _jsx(CategoryDetailModal, { isOpen: Boolean(selectedGridCategory), onClose: () => setSelectedGridCategory(null), category: selectedGridCategory, shops: shops, onSelectShop: goToShop, cartItems: cartItems, onAddToCart: addToCart, onRemoveFromCart: removeFromCart, onOpenProducts: goProducts, onSelectProduct: goToProductDetail, onOpenCart: goCart }), _jsx(PolicyModal, { isOpen: policyModalOpen, initialTab: policyModalTab, onClose: () => setPolicyModalOpen(false) }), _jsx(PartnerPortalModal, { isOpen: partnerPortalOpen, type: partnerPortalType, onClose: () => setPartnerPortalOpen(false), onNavigateToSellerRegistration: () => navigateTo("seller") }), _jsx(ProductVariantModal, { product: variantModalProduct, isOpen: Boolean(variantModalProduct), onClose: () => setVariantModalProduct(null), onAddToCart: addToCart }), _jsx(CookieConsentBanner, { onOpenPolicy: (tab) => { setPolicyModalTab(tab); setPolicyModalOpen(true); } })] }));
}
