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
      <div className="riderriderportalapp__layout-001">
        <div className="riderriderportalapp__layout-002">
          <Bike className="riderriderportalapp__bike-001" />
        </div>
        <h2 className="riderriderportalapp__heading-001">
          Mohalla<span className="riderriderportalapp__text-001">Rider</span>
        </h2>
        <p className="riderriderportalapp__copy-001">Connecting to fleet dispatch system...</p>
        <div className="riderriderportalapp__pill-001">
          <div className="riderriderportalapp__container-001" />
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
      <div className="riderriderportalapp__layout-003">
        <header className="riderriderportalapp__header-001">
          <div className="riderriderportalapp__layout-004">
            <img
              src="/mohallashop.jpg"
              alt="MohallaShop Logo"
              className="w-9 h-9 rounded-xl object-cover ring-1 ring-emerald-500/30"
            />
            <div>
              <h1 className="riderriderportalapp__heading-002">
                Mohalla<span className="riderriderportalapp__text-001">Shop</span> Rider
              </h1>
              <p className="riderriderportalapp__copy-002">{statusCopy[route] || "Partner Registration"}</p>
            </div>
          </div>
          {route === "dashboard" ? (
            <button
              type="button"
              onClick={() => setShowKycView(false)}
              className="riderriderportalapp__action-button-001"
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
              className="riderriderportalapp__action-button-002"
            >
              Log out
            </button>
          )}
        </header>

        <main className="riderriderportalapp__main-001">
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
      <div className="riderriderportalapp__layout-006">
        <div className="riderriderportalapp__layout-007">
          <WifiOff className="riderriderportalapp__wifioff-001" />
        </div>
        <h3 className="riderriderportalapp__heading-003">Connection Interrupted</h3>
        <p className="riderriderportalapp__copy-003">
          {globalError}
        </p>
        <button
          type="button"
          onClick={() => {
            setGlobalError(null);
            loadProfile();
          }}
          className="riderriderportalapp__primary-button-001"
        >
          <RefreshCw className="riderriderportalapp__refreshcw-001" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="riderriderportalapp__layout-008">
      {/* ──────────────────────────────────────────────────────────────────────────
          TOP ANIMATED PROGRESS LOADING BAR (NPROGRESS STYLE)
      ────────────────────────────────────────────────────────────────────────── */}
      {isFetching && (
        <div className="riderriderportalapp__container-002" />
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          FIXED TOP NAVBAR
      ────────────────────────────────────────────────────────────────────────── */}
      <header className="riderriderportalapp__header-002">
        <div className="riderriderportalapp__layout-009">
          {/* Brand & Partner info */}
          <div className="riderriderportalapp__layout-004">
            <img
              src="/mohallashop.jpg"
              alt="MohallaShop Logo"
              className="w-9 h-9 rounded-xl object-cover ring-1 ring-emerald-500/30"
            />
            <div>
              <div className="riderriderportalapp__layout-011">
                <span className="riderriderportalapp__text-002">
                  Mohalla<span className="riderriderportalapp__text-001">Shop</span> Rider
                </span>
                <span className="riderriderportalapp__text-003 py-0.2">
                  Partner
                </span>
              </div>
              <p className="riderriderportalapp__copy-004">
                {rider.city} · {rider.vehicle_type.toUpperCase()}
              </p>
            </div>
          </div>

          {/* Quick Status Pill & Refresh */}
          <div className="riderriderportalapp__layout-012">
            <span
              className={`riderriderportalapp__status-badge-001 ${
                rider.is_online ? "riderriderportalapp__text-004" : "riderriderportalapp__text-005"
              }`}
            />
            <span className="riderriderportalapp__text-006">
              {rider.is_online ? "Online" : "Offline"}
            </span>

            <button
              type="button"
              onClick={refreshData}
              disabled={isFetching}
              className="riderriderportalapp__action-button-003"
              title="Refresh Orders"
            >
              <RefreshCw className={`riderriderportalapp__refreshcw-002 ${isFetching ? "riderriderportalapp__refreshcw-003" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {/* ──────────────────────────────────────────────────────────────────────────
          MAIN TAB CONTENT (FIXED CONTAINER, ZERO LAYOUT SHIFT)
      ────────────────────────────────────────────────────────────────────────── */}
      <main className="riderriderportalapp__main-002">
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
      <nav className="riderriderportalapp__navigation-001">
        <div className="riderriderportalapp__grid-001">
          {/* Home / Dashboard */}
          <button
            type="button"
            onClick={() => setCurrentTab("dashboard")}
            className={`riderriderportalapp__action-button-004 ${
              currentTab === "dashboard"
                ? "riderriderportalapp__action-button-005"
                : "riderriderportalapp__action-button-006"
            }`}
          >
            <LayoutDashboard className="riderriderportalapp__layoutdashboard-001" />
            <span className="riderriderportalapp__text-007">Home</span>
          </button>

          {/* Orders / Marketplace */}
          <button
            type="button"
            onClick={() => setCurrentTab("marketplace")}
            className={`riderriderportalapp__action-button-007 ${
              currentTab === "marketplace"
                ? "riderriderportalapp__action-button-005"
                : "riderriderportalapp__action-button-006"
            }`}
          >
            {offers.length > 0 && (
              <span className="riderriderportalapp__status-badge-002">
                {offers.length}
              </span>
            )}
            <ShoppingBag className="riderriderportalapp__shoppingbag-001" />
            <span className="riderriderportalapp__text-007">Orders</span>
          </button>

          {/* Active Trip */}
          <button
            type="button"
            onClick={() => setCurrentTab("active")}
            className={`riderriderportalapp__action-button-007 ${
              currentTab === "active"
                ? "riderriderportalapp__action-button-005"
                : "riderriderportalapp__action-button-006"
            }`}
          >
            {activeDelivery && (
              <span className="riderriderportalapp__status-badge-003" />
            )}
            <Navigation className="riderriderportalapp__navigation-002" />
            <span className="riderriderportalapp__text-007">Trip</span>
          </button>

          {/* Earnings */}
          <button
            type="button"
            onClick={() => setCurrentTab("earnings")}
            className={`riderriderportalapp__action-button-004 ${
              currentTab === "earnings"
                ? "riderriderportalapp__action-button-005"
                : "riderriderportalapp__action-button-006"
            }`}
          >
            <Wallet className="riderriderportalapp__wallet-001" />
            <span className="riderriderportalapp__text-007">Earnings</span>
          </button>

          {/* Profile */}
          <button
            type="button"
            onClick={() => setCurrentTab("profile")}
            className={`riderriderportalapp__action-button-004 ${
              currentTab === "profile"
                ? "riderriderportalapp__action-button-005"
                : "riderriderportalapp__action-button-006"
            }`}
          >
            <User className="riderriderportalapp__user-001" />
            <span className="riderriderportalapp__text-007">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
export default RiderPortalApp;
