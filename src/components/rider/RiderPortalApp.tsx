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
} from "lucide-react";
import type { Rider, ActiveDelivery, DeliveryOffer } from "@/types/rider";
import {
  getStoredRider,
  fetchRiderProfile,
  fetchDeliveryOffers,
  fetchActiveDelivery,
  updateRiderLocation,
  toggleRiderOnline,
} from "@/lib/riderApi";
import { RiderAuth } from "./RiderAuth";
import { RiderDashboard } from "./RiderDashboard";
import { RiderMarketplace } from "./RiderMarketplace";
import { RiderActiveDelivery } from "./RiderActiveDelivery";
import { RiderEarnings } from "./RiderEarnings";
import { RiderProfile } from "./RiderProfile";
import { RiderKycOnboarding } from "./RiderKycOnboarding";

export const RiderPortalApp: React.FC = () => {
  const [rider, setRider] = useState<Rider | null>(getStoredRider());
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState<"dashboard" | "marketplace" | "active" | "earnings" | "profile">("dashboard");
  const [showKycView, setShowKycView] = useState(false);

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
    try {
      const res = await fetchRiderProfile();
      if (res.success && res.rider) {
        setRider(res.rider);
        if (res.activeDelivery) {
          setActiveDelivery(res.activeDelivery);
        }
        // If brand new rider and KYC is pending, recommend KYC view
        if (res.rider.kyc_status === "pending" && res.rider.onboarding_step < 4) {
          setShowKycView(true);
        }
      } else {
        // Not authenticated
        setRider(null);
      }
    } catch {
      // fallback to stored
    } finally {
      setLoading(false);
    }
  }, []);

  // Poll offers and active delivery
  const refreshData = useCallback(async () => {
    if (!rider) return;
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
    } catch {}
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

      // Send location update to backend to calculate H3 cell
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
      // Fallback with default coordinates if user denied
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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
        <div className="w-16 h-16 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center mb-4 animate-bounce">
          <Bike className="w-9 h-9" />
        </div>
        <p className="text-sm font-bold tracking-wide">Loading MohallaShop Partner App...</p>
      </div>
    );
  }

  // If not logged in, show Auth
  if (!rider) {
    return (
      <RiderAuth
        onAuthenticated={(newRider) => {
          setRider(newRider);
          if (newRider.kyc_status === "pending") {
            setShowKycView(true);
          }
        }}
      />
    );
  }

  // Full KYC view
  if (showKycView) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold">
              <Bike className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-900 dark:text-white leading-none">
                Mohalla<span className="text-amber-500">Rider</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-semibold">Partner Registration</p>
            </div>
          </div>
          <button
            onClick={() => setShowKycView(false)}
            className="text-xs font-bold text-purple-600 hover:underline px-3 py-1.5"
          >
            Close to Dashboard
          </button>
        </header>

        <RiderKycOnboarding
          rider={rider}
          onUpdateRider={(updated) => setRider(updated)}
          onKycCompleted={() => setShowKycView(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center shadow-md shadow-amber-500/20">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-black tracking-tight text-slate-900 dark:text-white leading-none">
                  Mohalla<span className="text-amber-500">Rider</span>
                </span>
                <span className="bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-[10px] font-extrabold px-1.5 py-0.5 rounded uppercase">
                  Partner
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                {rider.city} · {rider.vehicle_type.toUpperCase()}
              </p>
            </div>
          </div>

          {/* Quick Header Controls */}
          <div className="flex items-center gap-2">
            {/* Online indicator badge */}
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                rider.is_online ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
              }`}
            />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {rider.is_online ? "Online" : "Offline"}
            </span>

            <button
              onClick={refreshData}
              className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Refresh Orders"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Tab Content */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-4">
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

      {/* Mobile-First Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 shadow-2xl">
        <div className="max-w-xl mx-auto grid grid-cols-5 h-16 items-center px-1">
          {/* Dashboard */}
          <button
            type="button"
            onClick={() => setCurrentTab("dashboard")}
            className={`flex flex-col items-center justify-center py-1 transition-all ${
              currentTab === "dashboard"
                ? "text-purple-600 dark:text-purple-400 font-bold"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Home</span>
          </button>

          {/* Marketplace / Orders */}
          <button
            type="button"
            onClick={() => setCurrentTab("marketplace")}
            className={`relative flex flex-col items-center justify-center py-1 transition-all ${
              currentTab === "marketplace"
                ? "text-purple-600 dark:text-purple-400 font-bold"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            {offers.length > 0 && (
              <span className="absolute top-0 right-4 w-4 h-4 rounded-full bg-amber-500 text-slate-950 font-black text-[9px] flex items-center justify-center">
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
                ? "text-purple-600 dark:text-purple-400 font-bold"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            {activeDelivery && (
              <span className="absolute top-0 right-4 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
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
                ? "text-purple-600 dark:text-purple-400 font-bold"
                : "text-slate-400 hover:text-slate-600"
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
                ? "text-purple-600 dark:text-purple-400 font-bold"
                : "text-slate-400 hover:text-slate-600"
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
