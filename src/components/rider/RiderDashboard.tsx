import React, { useState } from "react";
import {
  Bike,
  Power,
  MapPin,
  TrendingUp,
  Award,
  Wallet,
  Package,
  AlertCircle,
  Navigation,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Bell,
  Sparkles,
} from "lucide-react";
import type { Rider, ActiveDelivery, DeliveryOffer } from "@/types/rider";
import { toggleRiderOnline, triggerRiderSos } from "@/lib/riderApi";

interface RiderDashboardProps {
  rider: Rider;
  activeDelivery: ActiveDelivery | null;
  offers: DeliveryOffer[];
  gpsStatus: {
    enabled: boolean;
    accuracy: number | null;
    lat: number | null;
    lng: number | null;
    h3Cell: string | null;
  };
  onUpdateRider: (rider: Rider) => void;
  onNavigateTab: (tab: "dashboard" | "marketplace" | "active" | "earnings" | "profile") => void;
  onRefresh: () => void;
}

export const RiderDashboard: React.FC<RiderDashboardProps> = ({
  rider,
  activeDelivery,
  offers,
  gpsStatus,
  onUpdateRider,
  onNavigateTab,
  onRefresh,
}) => {
  const [togglingOnline, setTogglingOnline] = useState(false);
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [sosTriggered, setSosTriggered] = useState(false);

  const handleToggleOnline = async () => {
    setToggleError(null);
    if (!rider.is_online && rider.kyc_status !== "approved") {
      setToggleError(`Cannot go online. Your KYC is currently "${rider.kyc_status}". Admin approval is required.`);
      return;
    }

    setTogglingOnline(true);
    try {
      const res = await toggleRiderOnline(!rider.is_online);
      if (res.success && res.is_online !== undefined) {
        onUpdateRider({ ...rider, is_online: res.is_online });
      } else {
        setToggleError(res.error || "Failed to update online status.");
      }
    } catch {
      setToggleError("Network error changing availability.");
    } finally {
      setTogglingOnline(false);
    }
  };

  const handleSos = async () => {
    if (confirm("Send urgent EMERGENCY SOS alert to MohallaShop Control Room?")) {
      const res = await triggerRiderSos(
        gpsStatus.lat && gpsStatus.lng ? { latitude: gpsStatus.lat, longitude: gpsStatus.lng } : undefined
      );
      if (res.success) {
        setSosTriggered(true);
        alert("EMERGENCY SOS DISPATCHED! Control room has been notified with your GPS coordinates.");
      }
    }
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Availability Status Header */}
      <div
        className={`p-5 rounded-3xl border transition-all ${
          rider.is_online
            ? "bg-gradient-to-r from-emerald-600 to-teal-700 text-white border-emerald-500 shadow-lg shadow-emerald-700/20"
            : "bg-slate-900 text-white border-slate-800 shadow-md"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`w-3 h-3 rounded-full animate-ping ${
                  rider.is_online ? "bg-emerald-300" : "bg-slate-500"
                }`}
              />
              <span className="text-xs uppercase tracking-wider font-extrabold">
                {rider.is_online ? "YOU ARE ONLINE" : "OFFLINE"}
              </span>
            </div>
            <p className="text-sm font-bold mt-0.5">
              {rider.is_online
                ? "Ready & receiving nearby delivery offers"
                : "Go online to start receiving orders"}
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleOnline}
            disabled={togglingOnline}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-1.5 transition-all transform active:scale-95 shadow-md ${
              rider.is_online
                ? "bg-white text-emerald-800 hover:bg-emerald-50"
                : "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400"
            }`}
          >
            {togglingOnline ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Power className="w-3.5 h-3.5" />
            )}
            {rider.is_online ? "Go Offline" : "Go Online"}
          </button>
        </div>

        {/* GPS Coordinates & Hexagonal H3 Pill */}
        <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/80">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-amber-300" />
            <span>
              {gpsStatus.enabled
                ? `GPS Active (±${gpsStatus.accuracy || 10}m)`
                : "GPS Searching..."}
            </span>
          </div>

          {gpsStatus.h3Cell && (
            <span className="bg-black/25 px-2 py-0.5 rounded-md font-mono text-[10px] tracking-wider border border-white/10">
              H3: {gpsStatus.h3Cell.slice(0, 10)}…
            </span>
          )}
        </div>
      </div>

      {toggleError && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{toggleError}</span>
        </div>
      )}

      {/* KYC Alert if not approved */}
      {rider.kyc_status !== "approved" && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-between text-amber-800 dark:text-amber-300 text-xs">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="font-bold">
                KYC Status: {rider.kyc_status.toUpperCase()}
              </p>
              <p className="text-[11px] opacity-90">
                Verification required before orders can be assigned.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab("profile")}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-[11px]"
          >
            View KYC
          </button>
        </div>
      )}

      {/* ACTIVE DELIVERY BANNER (Top Priority) */}
      {activeDelivery && (
        <div className="p-4 bg-gradient-to-r from-purple-700 to-indigo-800 text-white rounded-3xl shadow-xl shadow-purple-950/30 border border-purple-500/40 relative overflow-hidden">
          <div className="absolute right-[-15px] top-[-15px] w-24 h-24 bg-white/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between mb-2">
            <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
              <Bike className="w-3 h-3" /> Trip in Progress
            </span>
            <span className="text-xs font-mono font-bold tracking-wider text-purple-200">
              #{activeDelivery.order_number}
            </span>
          </div>

          <p className="font-bold text-base text-white">
            {activeDelivery.status.replace(/_/g, " ")}
          </p>
          <p className="text-xs text-purple-200 mt-0.5">
            {activeDelivery.isPickupPhase
              ? `Pickup from: ${activeDelivery.shop_name}`
              : `Delivering to: ${activeDelivery.customer_name}`}
          </p>

          <button
            onClick={() => onNavigateTab("active")}
            className="w-full mt-3 py-2.5 bg-white text-purple-950 hover:bg-purple-50 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all"
          >
            Open Active Delivery Screen
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Quick Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Today's Earning */}
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-500">Today's Earnings</span>
            <div className="w-7 h-7 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            ₹{rider.today_earned || 0}
          </p>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
            +₹40–₹85 per trip
          </p>
        </div>

        {/* Trips Completed */}
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-500">Completed Trips</span>
            <div className="w-7 h-7 rounded-full bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {rider.completed_orders_count || 0}
          </p>
          <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
            ★ {rider.rating.toFixed(2)} Rating
          </p>
        </div>

        {/* Wallet Balance */}
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-500">Wallet Balance</span>
            <div className="w-7 h-7 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            ₹{rider.wallet_balance || 0}
          </p>
          <button
            onClick={() => onNavigateTab("earnings")}
            className="text-[10px] text-purple-600 dark:text-purple-400 font-bold hover:underline mt-0.5 inline-block"
          >
            Withdraw to UPI →
          </button>
        </div>

        {/* Available Offers */}
        <div
          onClick={() => onNavigateTab("marketplace")}
          className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-800 dark:to-slate-900 border border-amber-200 dark:border-slate-700 rounded-3xl shadow-sm cursor-pointer hover:border-amber-400 transition-all"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-amber-900 dark:text-amber-300">
              Orders Available
            </span>
            <div className="w-7 h-7 rounded-full bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center">
              {offers.length}
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {offers.length > 0 ? `${offers.length} Ready` : "0 Ready"}
          </p>
          <p className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold mt-0.5">
            Tap to Accept Orders →
          </p>
        </div>
      </div>

      {/* Daily Incentive Challenge Card */}
      <div className="p-4 bg-slate-900 text-white rounded-3xl border border-slate-800 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-1.5">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Daily Partner Bonus
          </span>
        </div>
        <p className="text-sm font-bold text-white">
          Complete 5 Deliveries Today & Earn ₹150 Extra
        </p>
        <div className="w-full bg-slate-800 rounded-full h-2 mt-2 overflow-hidden">
          <div
            className="bg-gradient-to-r from-amber-400 to-amber-500 h-full rounded-full transition-all"
            style={{ width: `${Math.min(100, (rider.completed_orders_count / 5) * 100)}%` }}
          />
        </div>
        <p className="text-[11px] text-slate-400 mt-1.5">
          Progress: {Math.min(5, rider.completed_orders_count)} of 5 orders completed
        </p>
      </div>

      {/* Emergency Assistance Button */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleSos}
          className="w-full py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
        >
          <AlertCircle className="w-4 h-4" />
          Emergency Assistance / SOS Incident Alert
        </button>
      </div>
    </div>
  );
};
