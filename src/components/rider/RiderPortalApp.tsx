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
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white px-4 font-sans">
        <div className="w-16 h-16 rounded-3xl bg-amber-400 text-slate-950 flex items-center justify-center mb-4 shadow-2xl shadow-amber-400/20 animate-bounce">
          <Bike className="w-9 h-9" />
        </div>
        <h2 className="text-base font-black tracking-wide text-white">
          Mohalla<span className="text-amber-400">Rider</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">Connecting to fleet dispatch system...</p>
        <div className="w-32 h-1 bg-slate-800 rounded-full mt-4 overflow-hidden">
          <div className="w-full h-full bg-gradient-to-r from-amber-400 to-purple-500 animate-pulse" />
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
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between font-sans">
        <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold">
              <Bike className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-black text-white leading-none">
                Mohalla<span className="text-amber-400">Rider</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold">{statusCopy[route] || "Partner Registration"}</p>
            </div>
          </div>
          {route === "dashboard" ? (
            <button
              type="button"
              onClick={() => setShowKycView(false)}
              className="text-xs font-bold text-amber-400 hover:underline px-3 py-1.5"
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
              className="text-xs font-bold text-slate-400 hover:text-white px-3 py-1.5"
            >
              Log out
            </button>
          )}
        </header>

        <main className="flex-1 overflow-y-auto">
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
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white px-4 font-sans text-center">
        <div className="w-16 h-16 rounded-3xl bg-red-500/10 border border-red-500/30 text-red-500 flex items-center justify-center mb-4">
          <WifiOff className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black text-white">Connection Interrupted</h3>
        <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1 mb-5">
          {globalError}
        </p>
        <button
          type="button"
          onClick={() => {
            setGlobalError(null);
            loadProfile();
          }}
          className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs shadow-md transition-all inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between relative selection:bg-purple-500 selection:text-white">
      {/* ──────────────────────────────────────────────────────────────────────────
          TOP ANIMATED PROGRESS LOADING BAR (NPROGRESS STYLE)
      ────────────────────────────────────────────────────────────────────────── */}
      {isFetching && (
        <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-gradient-to-r from-amber-400 via-purple-500 to-emerald-400 animate-pulse" />
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          FIXED TOP NAVBAR
      ────────────────────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 py-2.5">
        <div className="max-w-md mx-auto flex items-center justify-between">
          {/* Brand & Partner info */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center shadow-md shadow-amber-500/20 font-black">
              <Bike className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black tracking-tight text-white leading-none">
                  Mohalla<span className="text-amber-400">Rider</span>
                </span>
                <span className="bg-purple-900/60 text-purple-300 border border-purple-700/50 text-[9px] font-black px-1.5 py-0.2 rounded uppercase">
                  Partner
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium">
                {rider.city} · {rider.vehicle_type.toUpperCase()}
              </p>
            </div>
          </div>

          {/* Quick Status Pill & Refresh */}
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                rider.is_online ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
              }`}
            />
            <span className="text-xs font-bold text-slate-300">
              {rider.is_online ? "Online" : "Offline"}
            </span>

            <button
              type="button"
              onClick={refreshData}
              disabled={isFetching}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              title="Refresh Orders"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-amber-400" : ""}`} />
            </button>
          </div>
        </div>
      </header>

      {/* ──────────────────────────────────────────────────────────────────────────
          MAIN TAB CONTENT (FIXED CONTAINER, ZERO LAYOUT SHIFT)
      ────────────────────────────────────────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-md mx-auto overflow-x-hidden">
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
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 shadow-2xl">
        <div className="max-w-md mx-auto grid grid-cols-5 h-16 items-center px-1">
          {/* Home / Dashboard */}
          <button
            type="button"
            onClick={() => setCurrentTab("dashboard")}
            className={`flex flex-col items-center justify-center py-1 transition-all ${
              currentTab === "dashboard"
                ? "text-amber-400 font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Home</span>
          </button>

          {/* Orders / Marketplace */}
          <button
            type="button"
            onClick={() => setCurrentTab("marketplace")}
            className={`relative flex flex-col items-center justify-center py-1 transition-all ${
              currentTab === "marketplace"
                ? "text-amber-400 font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {offers.length > 0 && (
              <span className="absolute top-0 right-4 w-4 h-4 rounded-full bg-amber-400 text-slate-950 font-black text-[9px] flex items-center justify-center">
                {offers.length}
              </span>
            )}
            <ShoppingBag className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Orders</span>
          </button>

          {/* Active Trip */}
          <button
            type="button"
            onClick={() => setCurrentTab("active")}
            className={`relative flex flex-col items-center justify-center py-1 transition-all ${
              currentTab === "active"
                ? "text-amber-400 font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {activeDelivery && (
              <span className="absolute top-0 right-4 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            )}
            <Navigation className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Trip</span>
          </button>

          {/* Earnings */}
          <button
            type="button"
            onClick={() => setCurrentTab("earnings")}
            className={`flex flex-col items-center justify-center py-1 transition-all ${
              currentTab === "earnings"
                ? "text-amber-400 font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Wallet className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Earnings</span>
          </button>

          {/* Profile */}
          <button
            type="button"
            onClick={() => setCurrentTab("profile")}
            className={`flex flex-col items-center justify-center py-1 transition-all ${
              currentTab === "profile"
                ? "text-amber-400 font-bold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <User className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
export default RiderPortalApp;
