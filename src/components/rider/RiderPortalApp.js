import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useCallback } from "react";
import { Bike, LayoutDashboard, ShoppingBag, Navigation, Wallet, User, RefreshCw, WifiOff, } from "lucide-react";
import { getStoredRider, fetchRiderProfile, fetchDeliveryOffers, fetchActiveDelivery, updateRiderLocation, logoutRider, getRiderPortalRoute, } from "@/lib/riderApi";
import { RiderAuth } from "./RiderAuth";
import { RiderDashboard } from "./RiderDashboard";
import { RiderMarketplace } from "./RiderMarketplace";
import { RiderActiveDelivery } from "./RiderActiveDelivery";
import { RiderEarnings } from "./RiderEarnings";
import { RiderProfile } from "./RiderProfile";
import { RiderKycOnboarding } from "./RiderKycOnboarding";
import { RiderSuspended } from "./RiderSuspended";
export const RiderPortalApp = ({ isDedicatedHost = false, onBackToStore, }) => {
    const [rider, setRider] = useState(getStoredRider());
    const [loading, setLoading] = useState(true);
    const [isFetching, setIsFetching] = useState(false);
    const [currentTab, setCurrentTab] = useState("dashboard");
    const [showKycView, setShowKycView] = useState(false);
    const [globalError, setGlobalError] = useState(null);
    // Live Data State
    const [activeDelivery, setActiveDelivery] = useState(null);
    const [offers, setOffers] = useState([]);
    // GPS Tracking State
    const [gpsStatus, setGpsStatus] = useState({
        enabled: false,
        accuracy: null,
        lat: null,
        lng: null,
        h3Cell: null,
    });
    // Load Initial Profile
    const loadProfile = useCallback(async () => {
        setIsFetching(true);
        setGlobalError(null);
        try {
            const res = await fetchRiderProfile();
            if (res.success && res.rider) {
                setRider(res.rider);
                if (res.activeDelivery) {
                    setActiveDelivery(res.activeDelivery);
                }
            }
            else {
                setRider(null);
            }
        }
        catch {
            // fallback to stored session
        }
        finally {
            setLoading(false);
            setIsFetching(false);
        }
    }, []);
    // Poll offers and active delivery
    const refreshData = useCallback(async () => {
        if (!rider)
            return;
        setIsFetching(true);
        try {
            const [offersRes, deliveryRes] = await Promise.all([
                fetchDeliveryOffers(),
                fetchActiveDelivery(),
            ]);
            if (offersRes.success && offersRes.offers) {
                setOffers(offersRes.offers);
            }
            if (deliveryRes.success) {
                setActiveDelivery(deliveryRes.activeDelivery || null);
            }
        }
        catch {
            // Network hiccup - ignore silently on background polling
        }
        finally {
            setIsFetching(false);
        }
    }, [rider]);
    useEffect(() => {
        loadProfile();
    }, [loadProfile]);
    useEffect(() => {
        if (rider) {
            refreshData();
            const interval = setInterval(refreshData, 15000); // 15s polling
            return () => clearInterval(interval);
        }
    }, [rider, refreshData]);
    // GPS Watcher
    useEffect(() => {
        if (!rider || typeof window === "undefined" || !navigator.geolocation)
            return;
        let watchId;
        const handlePos = async (pos) => {
            const { latitude, longitude, accuracy, speed, heading } = pos.coords;
            setGpsStatus((prev) => ({
                ...prev,
                enabled: true,
                accuracy: Math.round(accuracy),
                lat: latitude,
                lng: longitude,
            }));
            // Send location update to backend to calculate and update H3 hexagonal cell
            try {
                const res = await updateRiderLocation({
                    latitude,
                    longitude,
                    accuracy,
                    speed: speed ?? undefined,
                    heading: heading ?? undefined,
                    order_id: activeDelivery?.order_id,
                });
                if (res.success && res.h3Cell) {
                    setGpsStatus((prev) => ({ ...prev, h3Cell: res.h3Cell || null }));
                }
            }
            catch { }
        };
        const handleErr = (err) => {
            console.warn("GPS error:", err.message);
            setGpsStatus((prev) => ({ ...prev, enabled: false }));
        };
        navigator.geolocation.getCurrentPosition(handlePos, handleErr, {
            enableHighAccuracy: true,
            timeout: 10000,
        });
        watchId = navigator.geolocation.watchPosition(handlePos, handleErr, {
            enableHighAccuracy: true,
            maximumAge: 10000,
            timeout: 15000,
        });
        return () => {
            if (watchId)
                navigator.geolocation.clearWatch(watchId);
        };
    }, [rider, activeDelivery?.order_id]);
    // Initial Full Screen Loader
    if (loading) {
        return (_jsxs("div", { className: "riderriderportalapp__layout-001", children: [_jsx("div", { className: "riderriderportalapp__layout-002", children: _jsx(Bike, { className: "riderriderportalapp__bike-001" }) }), _jsxs("h2", { className: "riderriderportalapp__heading-001", children: ["Mohalla", _jsx("span", { className: "riderriderportalapp__text-001", children: "Rider" })] }), _jsx("p", { className: "riderriderportalapp__copy-001", children: "Connecting to fleet dispatch system..." }), _jsx("div", { className: "riderriderportalapp__pill-001", children: _jsx("div", { className: "riderriderportalapp__container-001" }) })] }));
    }
    // Not Logged In -> Show Auth
    if (!rider) {
        return (_jsx(RiderAuth, { onAuthenticated: (newRider) => {
                // Status routing is derived from backend fields on the next render.
                setRider(newRider);
                // Pull the full profile so document status is real, not just the auth payload.
                void loadProfile();
            }, onBackToStore: onBackToStore }));
    }
    const route = getRiderPortalRoute(rider);
    // Suspended / blocked account
    if (route === "suspended") {
        return (_jsx(RiderSuspended, { rider: rider, refreshing: isFetching, onRefresh: async () => {
                await loadProfile();
            }, onLogout: async () => {
                await logoutRider();
                setRider(null);
            } }));
    }
    // Registration / review / rejected — locked until the backend reports kyc_status = approved
    if (route !== "dashboard" || showKycView) {
        const statusCopy = {
            onboarding: "Complete your partner registration",
            under_review: "Application under review",
            rejected: "Correction required",
        };
        return (_jsxs("div", { className: "riderriderportalapp__layout-003", children: [_jsxs("header", { className: "riderriderportalapp__header-001", children: [_jsxs("div", { className: "riderriderportalapp__layout-004", children: [_jsx("div", { className: "riderriderportalapp__layout-005", children: _jsx(Bike, { className: "riderriderportalapp__bike-002" }) }), _jsxs("div", { children: [_jsxs("h1", { className: "riderriderportalapp__heading-002", children: ["Mohalla", _jsx("span", { className: "riderriderportalapp__text-001", children: "Rider" })] }), _jsx("p", { className: "riderriderportalapp__copy-002", children: statusCopy[route] || "Partner Registration" })] })] }), route === "dashboard" ? (_jsx("button", { type: "button", onClick: () => setShowKycView(false), className: "riderriderportalapp__action-button-001", children: "Back to Dashboard" })) : (_jsx("button", { type: "button", onClick: async () => {
                                await logoutRider();
                                setRider(null);
                            }, className: "riderriderportalapp__action-button-002", children: "Log out" }))] }), _jsx("main", { className: "riderriderportalapp__main-001", children: _jsx(RiderKycOnboarding, { rider: rider, onUpdateRider: (updated) => setRider(updated), onKycCompleted: async () => {
                            setShowKycView(false);
                            await loadProfile();
                        } }) })] }));
    }
    // Error Recovery Page
    if (globalError) {
        return (_jsxs("div", { className: "riderriderportalapp__layout-006", children: [_jsx("div", { className: "riderriderportalapp__layout-007", children: _jsx(WifiOff, { className: "riderriderportalapp__wifioff-001" }) }), _jsx("h3", { className: "riderriderportalapp__heading-003", children: "Connection Interrupted" }), _jsx("p", { className: "riderriderportalapp__copy-003", children: globalError }), _jsxs("button", { type: "button", onClick: () => {
                        setGlobalError(null);
                        loadProfile();
                    }, className: "riderriderportalapp__primary-button-001", children: [_jsx(RefreshCw, { className: "riderriderportalapp__refreshcw-001" }), "Retry Connection"] })] }));
    }
    return (_jsxs("div", { className: "riderriderportalapp__layout-008", children: [isFetching && (_jsx("div", { className: "riderriderportalapp__container-002" })), _jsx("header", { className: "riderriderportalapp__header-002", children: _jsxs("div", { className: "riderriderportalapp__layout-009", children: [_jsxs("div", { className: "riderriderportalapp__layout-004", children: [_jsx("div", { className: "riderriderportalapp__layout-010", children: _jsx(Bike, { className: "riderriderportalapp__bike-002" }) }), _jsxs("div", { children: [_jsxs("div", { className: "riderriderportalapp__layout-011", children: [_jsxs("span", { className: "riderriderportalapp__text-002", children: ["Mohalla", _jsx("span", { className: "riderriderportalapp__text-001", children: "Rider" })] }), _jsx("span", { className: "riderriderportalapp__text-003 py-0.2", children: "Partner" })] }), _jsxs("p", { className: "riderriderportalapp__copy-004", children: [rider.city, " \u00B7 ", rider.vehicle_type.toUpperCase()] })] })] }), _jsxs("div", { className: "riderriderportalapp__layout-012", children: [_jsx("span", { className: `riderriderportalapp__status-badge-001 ${rider.is_online ? "riderriderportalapp__text-004" : "riderriderportalapp__text-005"}` }), _jsx("span", { className: "riderriderportalapp__text-006", children: rider.is_online ? "Online" : "Offline" }), _jsx("button", { type: "button", onClick: refreshData, disabled: isFetching, className: "riderriderportalapp__action-button-003", title: "Refresh Orders", children: _jsx(RefreshCw, { className: `riderriderportalapp__refreshcw-002 ${isFetching ? "riderriderportalapp__refreshcw-003" : ""}` }) })] })] }) }), _jsxs("main", { className: "riderriderportalapp__main-002", children: [currentTab === "dashboard" && (_jsx(RiderDashboard, { rider: rider, activeDelivery: activeDelivery, offers: offers, gpsStatus: gpsStatus, onUpdateRider: (updated) => setRider(updated), onNavigateTab: (tab) => setCurrentTab(tab), onRefresh: refreshData })), currentTab === "marketplace" && (_jsx(RiderMarketplace, { rider: rider, offers: offers, onOrderAccepted: (orderId) => {
                            refreshData();
                            setCurrentTab("active");
                        }, onRefresh: refreshData })), currentTab === "active" && (_jsx(RiderActiveDelivery, { delivery: activeDelivery, onDeliveryCompleted: (earning) => {
                            refreshData();
                            loadProfile();
                            setCurrentTab("earnings");
                        }, onRefresh: refreshData })), currentTab === "earnings" && (_jsx(RiderEarnings, { rider: rider, onRefreshRider: loadProfile })), currentTab === "profile" && (_jsx(RiderProfile, { rider: rider, onLogout: () => {
                            setRider(null);
                            setCurrentTab("dashboard");
                        }, onOpenKyc: () => setShowKycView(true) }))] }), _jsx("nav", { className: "riderriderportalapp__navigation-001", children: _jsxs("div", { className: "riderriderportalapp__grid-001", children: [_jsxs("button", { type: "button", onClick: () => setCurrentTab("dashboard"), className: `riderriderportalapp__action-button-004 ${currentTab === "dashboard"
                                ? "riderriderportalapp__action-button-005"
                                : "riderriderportalapp__action-button-006"}`, children: [_jsx(LayoutDashboard, { className: "riderriderportalapp__layoutdashboard-001" }), _jsx("span", { className: "riderriderportalapp__text-007", children: "Home" })] }), _jsxs("button", { type: "button", onClick: () => setCurrentTab("marketplace"), className: `riderriderportalapp__action-button-007 ${currentTab === "marketplace"
                                ? "riderriderportalapp__action-button-005"
                                : "riderriderportalapp__action-button-006"}`, children: [offers.length > 0 && (_jsx("span", { className: "riderriderportalapp__status-badge-002", children: offers.length })), _jsx(ShoppingBag, { className: "riderriderportalapp__shoppingbag-001" }), _jsx("span", { className: "riderriderportalapp__text-007", children: "Orders" })] }), _jsxs("button", { type: "button", onClick: () => setCurrentTab("active"), className: `riderriderportalapp__action-button-007 ${currentTab === "active"
                                ? "riderriderportalapp__action-button-005"
                                : "riderriderportalapp__action-button-006"}`, children: [activeDelivery && (_jsx("span", { className: "riderriderportalapp__status-badge-003" })), _jsx(Navigation, { className: "riderriderportalapp__navigation-002" }), _jsx("span", { className: "riderriderportalapp__text-007", children: "Trip" })] }), _jsxs("button", { type: "button", onClick: () => setCurrentTab("earnings"), className: `riderriderportalapp__action-button-004 ${currentTab === "earnings"
                                ? "riderriderportalapp__action-button-005"
                                : "riderriderportalapp__action-button-006"}`, children: [_jsx(Wallet, { className: "riderriderportalapp__wallet-001" }), _jsx("span", { className: "riderriderportalapp__text-007", children: "Earnings" })] }), _jsxs("button", { type: "button", onClick: () => setCurrentTab("profile"), className: `riderriderportalapp__action-button-004 ${currentTab === "profile"
                                ? "riderriderportalapp__action-button-005"
                                : "riderriderportalapp__action-button-006"}`, children: [_jsx(User, { className: "riderriderportalapp__user-001" }), _jsx("span", { className: "riderriderportalapp__text-007", children: "Profile" })] })] }) })] }));
};
export default RiderPortalApp;
