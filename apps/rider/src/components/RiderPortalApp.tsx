import React, { useState, useEffect, useCallback } from "react";
import {
  Bike,
  LayoutDashboard,
  ShoppingBag,
  Navigation,
  Wallet,
  User,
  Power,
  RefreshCw,
  Bell,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  WifiOff,
  Radio,
  ExternalLink,
} from "lucide-react";
import type { Rider, ActiveDelivery, DeliveryOffer } from "@/types/rider";
import {
  getStoredRider,
  fetchRiderProfile,
  fetchDeliveryOffers,
  fetchActiveDelivery,
  updateRiderLocation,
  toggleRiderOnline,
  logoutRider,
  getRiderPortalRoute,
} from "@/lib/riderApi";
import { RiderAuth } from "./RiderAuth";
import { RiderDashboard } from "./RiderDashboard";
import { RiderMarketplace } from "./RiderMarketplace";
import { RiderActiveDelivery } from "./RiderActiveDelivery";
import { RiderEarnings } from "./RiderEarnings";
import { RiderProfile } from "./RiderProfile";
import { RiderKycOnboarding } from "./RiderKycOnboarding";
import { RiderSuspended } from "./RiderSuspended";

export interface RiderPortalAppProps {
  isDedicatedHost?: boolean;
  onBackToStore?: () => void;
}

export const RiderPortalApp: React.FC<RiderPortalAppProps> = ({
  isDedicatedHost = false,
  onBackToStore,
}) => {
  const [rider, setRider] = useState<Rider | null>(getStoredRider());
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [currentTab, setCurrentTab] = useState<"dashboard" | "marketplace" | "active" | "earnings" | "profile">("dashboard");
  const [showKycView, setShowKycView] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Live Data State
  const [activeDelivery, setActiveDelivery] = useState<ActiveDelivery | null>(null);
  const [offers, setOffers] = useState<DeliveryOffer[]>([]);

  // GPS Tracking State
  const [gpsStatus, setGpsStatus] = useState<{
    enabled: boolean;
    accuracy: number | null;
    lat: number | null;
    lng: number | null;
    h3Cell: string | null;
  }>({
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
      } else {
        setRider(null);
      }
    } catch {
      // fallback to stored session
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  }, []);

  // Poll offers and active delivery
  const refreshData = useCallback(async () => {
    if (!rider) return;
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
    } catch {
      // Network hiccup - ignore silently on background polling
    } finally {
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
    if (!rider || typeof window === "undefined" || !navigator.geolocation) return;

    let watchId: number;

    const handlePos = async (pos: GeolocationPosition) => {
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
      } catch {}
    };

    const handleErr = (err: GeolocationPositionError) => {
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
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [rider, activeDelivery?.order_id]);

  // Initial Full Screen Loader
  if (loading) {
    return (
      <div className="rider-minimum-height-screen rider-background-slate-950 rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-text-color-white rider-padding-inline-4 rider-font-family--616e73">
        <div className="rider-width-16 rider-height-16 rider-border-radius- rider-background-amber-400 rider-text-color-slate-950 rider-display-flex rider-align-items-center rider-justify-content-center rider-margin-bottom-4 rider-box-shadow- rider-box-shadow--2f3230 rider-animation-bounce">
          <Bike className="rider-width-9 rider-height-9" />
        </div>
        <h2 className="rider-font-size--617365 rider-font-weight-black rider-letter-spacing-wide rider-text-color-white">
          Mohalla<span className="rider-text-color-amber-400">Rider</span>
        </h2>
        <p className="rider-font-size- rider-text-color-slate-400 rider-margin-top-1">Connecting to fleet dispatch system...</p>
        <div className="rider-width-32 rider-height-1 rider-background-slate-800 rider-border-radius--756c6c rider-margin-top-4 rider-overflow-hidden">
          <div className="rider-width-full rider-height-full rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-purple-500 rider-animation-pulse" />
        </div>
      </div>
    );
  }

  // Not Logged In -> Show Auth
  if (!rider) {
    return (
      <RiderAuth
        onAuthenticated={(newRider) => {
          // Status routing is derived from backend fields on the next render.
          setRider(newRider);
          // Pull the full profile so document status is real, not just the auth payload.
          void loadProfile();
        }}
        onBackToStore={onBackToStore}
      />
    );
  }

  const route = getRiderPortalRoute(rider);

  // Suspended / blocked account
  if (route === "suspended") {
    return (
      <RiderSuspended
        rider={rider}
        refreshing={isFetching}
        onRefresh={async () => {
          await loadProfile();
        }}
        onLogout={async () => {
          await logoutRider();
          setRider(null);
        }}
      />
    );
  }

  // Registration / review / rejected — locked until the backend reports kyc_status = approved
  if (route !== "dashboard" || showKycView) {
    const statusCopy: Record<string, string> = {
      onboarding: "Complete your partner registration",
      under_review: "Application under review",
      rejected: "Correction required",
    };
    return (
      <div className="rider-minimum-height-screen rider-background-slate-950 rider-text-color-slate-100 rider-display-flex rider-flex-direction-column rider-justify-content-between rider-font-family--616e73">
        <header className="rider-position-sticky rider-inset-top-0 rider-stacking-order-40 rider-background-slate-900-95 rider-style-backdrop-blur-md rider-border-bottom-width-default rider-style-border-slate-800 rider-padding-inline-4 rider-padding-block-3 rider-display-flex rider-align-items-center rider-justify-content-between">
          <div className="rider-display-flex rider-align-items-center rider-gap-2-5">
            <div className="rider-width-8 rider-height-8 rider-border-radius--2d786c rider-background-purple-600 rider-text-color-white rider-display-flex rider-align-items-center rider-justify-content-center rider-font-weight-bold">
              <Bike className="rider-width-4 rider-height-4" />
            </div>
            <div>
              <h1 className="rider-font-size--2d736d rider-font-weight-black rider-text-color-white rider-line-height-none">
                Mohalla<span className="rider-text-color-amber-400">Rider</span>
              </h1>
              <p className="rider-font-size--70785d rider-text-color-slate-400 rider-font-weight-semibold">{statusCopy[route] || "Partner Registration"}</p>
            </div>
          </div>
          {route === "dashboard" ? (
            <button
              type="button"
              onClick={() => setShowKycView(false)}
              className="rider-font-size- rider-font-weight-bold rider-text-color-amber-400 rider-hover-style-underline rider-padding-inline-3 rider-padding-block-1-5"
            >
              Back to Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={async () => {
                await logoutRider();
                setRider(null);
              }}
              className="rider-font-size- rider-font-weight-bold rider-text-color-slate-400 rider-hover-text-color-white rider-padding-inline-3 rider-padding-block-1-5"
            >
              Log out
            </button>
          )}
        </header>

        <main className="rider-flex-1 rider-overflow-y-auto">
          <RiderKycOnboarding
            rider={rider}
            onUpdateRider={(updated) => setRider(updated)}
            onKycCompleted={async () => {
              setShowKycView(false);
              await loadProfile();
            }}
          />
        </main>
      </div>
    );
  }

  // Error Recovery Page
  if (globalError) {
    return (
      <div className="rider-minimum-height-screen rider-background-slate-950 rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-text-color-white rider-padding-inline-4 rider-font-family--616e73 rider-text-align-">
        <div className="rider-width-16 rider-height-16 rider-border-radius- rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-30 rider-text-color-red-500 rider-display-flex rider-align-items-center rider-justify-content-center rider-margin-bottom-4">
          <WifiOff className="rider-width-8 rider-height-8" />
        </div>
        <h3 className="rider-font-size--2d6c67 rider-font-weight-black rider-text-color-white">Connection Interrupted</h3>
        <p className="rider-font-size- rider-text-color-slate-400 rider-maximum-width-xs rider-margin-inline-auto rider-margin-top-1 rider-margin-bottom-5">
          {globalError}
        </p>
        <button
          type="button"
          onClick={() => {
            setGlobalError(null);
            loadProfile();
          }}
          className="rider-padding-inline-6 rider-padding-block-2-5 rider-background-purple-600 rider-hover-background-purple-500 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-box-shadow--2d6d64 rider-transition-all rider-display-inline-flex rider-align-items-center rider-gap-1-5"
        >
          <RefreshCw className="rider-width-3-5 rider-height-3-5" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="rider-minimum-height-screen rider-background-slate-950 rider-text-color-slate-100 rider-font-family--616e73 rider-display-flex rider-flex-direction-column rider-justify-content-between rider-position-relative rider-selection-background-purple-500 rider-selection-text-color-white">
      {/* ──────────────────────────────────────────────────────────────────────────
          TOP ANIMATED PROGRESS LOADING BAR (NPROGRESS STYLE)
      ────────────────────────────────────────────────────────────────────────── */}
      {isFetching && (
        <div className="rider-position-fixed rider-inset-top-0 rider-inset-left-0 rider-inset-right-0 rider-stacking-order-50 rider-height-1 rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-via-purple-500 rider-gradient-to-emerald-400 rider-animation-pulse" />
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          FIXED TOP NAVBAR
      ────────────────────────────────────────────────────────────────────────── */}
      <header className="rider-position-sticky rider-inset-top-0 rider-stacking-order-40 rider-background-slate-900-95 rider-style-backdrop-blur-md rider-border-bottom-width-default rider-style-border-slate-800 rider-padding-inline-4 rider-padding-block-2-5">
        <div className="rider-maximum-width-md rider-margin-inline-auto rider-display-flex rider-align-items-center rider-justify-content-between">
          {/* Brand & Partner info */}
          <div className="rider-display-flex rider-align-items-center rider-gap-2-5">
            <div className="rider-width-8 rider-height-8 rider-border-radius--2d786c rider-background-gradient-to-tr rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-text-color-slate-950 rider-display-flex rider-align-items-center rider-justify-content-center rider-box-shadow--2d6d64 rider-box-shadow--2f3230 rider-font-weight-black">
              <Bike className="rider-width-4 rider-height-4" />
            </div>
            <div>
              <div className="rider-display-flex rider-align-items-center rider-gap-1-5">
                <span className="rider-font-size--2d736d rider-font-weight-black rider-letter-spacing-tight rider-text-color-white rider-line-height-none">
                  Mohalla<span className="rider-text-color-amber-400">Rider</span>
                </span>
                <span className="rider-background-purple-900-60 rider-text-color-purple-300 rider-border-width-default rider-style-border-purple-700-50 rider-font-size--70785d rider-font-weight-black rider-padding-inline-1-5 rider-padding-block-0-2 rider-border-radius--646564 rider-text-transform-uppercase">
                  Partner
                </span>
              </div>
              <p className="rider-font-size--70785d rider-text-color-slate-400 rider-font-weight-medium">
                {rider.city} · {rider.vehicle_type.toUpperCase()}
              </p>
            </div>
          </div>

          {/* Quick Status Pill & Refresh */}
          <div className="rider-display-flex rider-align-items-center rider-gap-2">
            <span
              className={`rider-width-2-5 rider-height-2-5 rider-border-radius--756c6c ${
                rider.is_online ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
              }`}
            />
            <span className="rider-font-size- rider-font-weight-bold rider-text-color-slate-300">
              {rider.is_online ? "Online" : "Offline"}
            </span>

            <button
              type="button"
              onClick={refreshData}
              disabled={isFetching}
              className="rider-padding-1-5 rider-text-color-slate-400 rider-hover-text-color-white rider-border-radius--2d6c67 rider-hover-background-slate-800 rider-transition-colors"
              title="Refresh Orders"
            >
              <RefreshCw className={`rider-width-3-5 rider-height-3-5 ${isFetching ? "animate-spin text-amber-400" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {/* ──────────────────────────────────────────────────────────────────────────
          MAIN TAB CONTENT (FIXED CONTAINER, ZERO LAYOUT SHIFT)
      ────────────────────────────────────────────────────────────────────────── */}
      <main className="rider-flex-1 rider-width-full rider-maximum-width-md rider-margin-inline-auto rider-overflow-x-hidden">
        {currentTab === "dashboard" && (
          <RiderDashboard
            rider={rider}
            activeDelivery={activeDelivery}
            offers={offers}
            gpsStatus={gpsStatus}
            onUpdateRider={(updated) => setRider(updated)}
            onNavigateTab={(tab) => setCurrentTab(tab)}
            onRefresh={refreshData}
          />
        )}

        {currentTab === "marketplace" && (
          <RiderMarketplace
            rider={rider}
            offers={offers}
            onOrderAccepted={(orderId) => {
              refreshData();
              setCurrentTab("active");
            }}
            onRefresh={refreshData}
          />
        )}

        {currentTab === "active" && (
          <RiderActiveDelivery
            delivery={activeDelivery}
            onDeliveryCompleted={(earning) => {
              refreshData();
              loadProfile();
              setCurrentTab("earnings");
            }}
            onRefresh={refreshData}
          />
        )}

        {currentTab === "earnings" && (
          <RiderEarnings
            rider={rider}
            onRefreshRider={loadProfile}
          />
        )}

        {currentTab === "profile" && (
          <RiderProfile
            rider={rider}
            onLogout={() => {
              setRider(null);
              setCurrentTab("dashboard");
            }}
            onOpenKyc={() => setShowKycView(true)}
          />
        )}
      </main>

      {/* ──────────────────────────────────────────────────────────────────────────
          MOBILE-FIRST FIXED BOTTOM NAVIGATION BAR
      ────────────────────────────────────────────────────────────────────────── */}
      <nav className="rider-position-fixed rider-inset-bottom-0 rider-inset-left-0 rider-inset-right-0 rider-stacking-order-40 rider-background-slate-900-95 rider-style-backdrop-blur-xl rider-border-top-width-default rider-style-border-slate-800 rider-box-shadow-">
        <div className="rider-maximum-width-md rider-margin-inline-auto rider-display-grid rider-grid-columns-5 rider-height-16 rider-align-items-center rider-padding-inline-1">
          {/* Home / Dashboard */}
          <button
            type="button"
            onClick={() => setCurrentTab("dashboard")}
            className={`rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-padding-block-1 rider-transition-all ${
              currentTab === "dashboard"
                ? "text-amber-400 font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <LayoutDashboard className="rider-width-5 rider-height-5 rider-margin-bottom-0-5" />
            <span className="rider-font-size--70785d rider-letter-spacing-tight">Home</span>
          </button>

          {/* Orders / Marketplace */}
          <button
            type="button"
            onClick={() => setCurrentTab("marketplace")}
            className={`rider-position-relative rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-padding-block-1 rider-transition-all ${
              currentTab === "marketplace"
                ? "text-amber-400 font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {offers.length > 0 && (
              <span className="rider-position-absolute rider-inset-top-0 rider-inset-right-4 rider-width-4 rider-height-4 rider-border-radius--756c6c rider-background-amber-400 rider-text-color-slate-950 rider-font-weight-black rider-font-size--70785d rider-display-flex rider-align-items-center rider-justify-content-center">
                {offers.length}
              </span>
            )}
            <ShoppingBag className="rider-width-5 rider-height-5 rider-margin-bottom-0-5" />
            <span className="rider-font-size--70785d rider-letter-spacing-tight">Orders</span>
          </button>

          {/* Active Trip */}
          <button
            type="button"
            onClick={() => setCurrentTab("active")}
            className={`rider-position-relative rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-padding-block-1 rider-transition-all ${
              currentTab === "active"
                ? "text-amber-400 font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {activeDelivery && (
              <span className="rider-position-absolute rider-inset-top-0 rider-inset-right-4 rider-width-2-5 rider-height-2-5 rider-border-radius--756c6c rider-background-emerald-400 rider-animation-ping" />
            )}
            <Navigation className="rider-width-5 rider-height-5 rider-margin-bottom-0-5" />
            <span className="rider-font-size--70785d rider-letter-spacing-tight">Trip</span>
          </button>

          {/* Earnings */}
          <button
            type="button"
            onClick={() => setCurrentTab("earnings")}
            className={`rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-padding-block-1 rider-transition-all ${
              currentTab === "earnings"
                ? "text-amber-400 font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Wallet className="rider-width-5 rider-height-5 rider-margin-bottom-0-5" />
            <span className="rider-font-size--70785d rider-letter-spacing-tight">Earnings</span>
          </button>

          {/* Profile */}
          <button
            type="button"
            onClick={() => setCurrentTab("profile")}
            className={`rider-display-flex rider-flex-direction-column rider-align-items-center rider-justify-content-center rider-padding-block-1 rider-transition-all ${
              currentTab === "profile"
                ? "text-amber-400 font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <User className="rider-width-5 rider-height-5 rider-margin-bottom-0-5" />
            <span className="rider-font-size--70785d rider-letter-spacing-tight">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
export default RiderPortalApp;
