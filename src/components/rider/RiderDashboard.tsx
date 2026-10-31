import React, { useState, useEffect } from "react";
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
  Hexagon,
  Clock,
  Radio,
  Zap,
  PhoneCall,
  CheckCircle2,
  X,
  Volume2,
} from "lucide-react";
import type { Rider, ActiveDelivery, DeliveryOffer } from "@/types/rider";
import { toggleRiderOnline, triggerRiderSos, acceptDeliveryOffer, declineDeliveryOffer } from "@/lib/riderApi";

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
  const [showOfflineConfirm, setShowOfflineConfirm] = useState(false);

  // Incoming offer pop-up state (Blinkit/Zomato dispatch experience)
  const [incomingOffer, setIncomingOffer] = useState<DeliveryOffer | null>(null);
  const [offerCountdown, setOfferCountdown] = useState(30);
  const [acceptingOffer, setAcceptingOffer] = useState(false);

  // Check for incoming offer when online and not in active trip
  useEffect(() => {
    if (rider.is_online && !activeDelivery && offers.length > 0 && !incomingOffer) {
      setIncomingOffer(offers[0]);
      setOfferCountdown(30);
    }
  }, [rider.is_online, activeDelivery, offers, incomingOffer]);

  // Countdown timer for incoming offer
  useEffect(() => {
    if (!incomingOffer) return;
    const interval = setInterval(() => {
      setOfferCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIncomingOffer(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [incomingOffer]);

  const handleToggleOnline = async (targetOnline: boolean) => {
    setToggleError(null);
    if (targetOnline && rider.kyc_status !== "approved") {
      setToggleError(`Cannot go online. Your KYC is currently "${rider.kyc_status}". Complete verification to activate.`);
      return;
    }

    setTogglingOnline(true);
    try {
      const res = await toggleRiderOnline(targetOnline);
      if (res.success && res.is_online !== undefined) {
        onUpdateRider({ ...rider, is_online: res.is_online });
      } else {
        setToggleError(res.error || "Failed to update online status.");
      }
    } catch {
      setToggleError("Network error changing availability.");
    } finally {
      setTogglingOnline(false);
      setShowOfflineConfirm(false);
    }
  };

  const handleAcceptIncomingOffer = async () => {
    if (!incomingOffer) return;
    setAcceptingOffer(true);
    try {
      const res = await acceptDeliveryOffer(incomingOffer.orderId);
      if (res.success) {
        setIncomingOffer(null);
        onRefresh();
        onNavigateTab("active");
      } else {
        setToggleError(res.error || "Offer was accepted by another nearby rider.");
        setIncomingOffer(null);
        onRefresh();
      }
    } catch {
      setToggleError("Network error accepting offer.");
    } finally {
      setAcceptingOffer(false);
    }
  };

  const handleDeclineIncomingOffer = async () => {
    if (!incomingOffer) return;
    await declineDeliveryOffer(incomingOffer.orderId);
    setIncomingOffer(null);
  };

  const handleSos = async () => {
    if (confirm("Send urgent EMERGENCY SOS alert with your GPS coordinates to MohallaShop Control Room?")) {
      const res = await triggerRiderSos(
        gpsStatus.lat && gpsStatus.lng ? { latitude: gpsStatus.lat, longitude: gpsStatus.lng } : undefined
      );
      if (res.success) {
        alert("EMERGENCY SOS DISPATCHED! MohallaShop Fleet Control has received your location.");
      }
    }
  };

  // Safe H3 cell identifier display
  const currentHexCell = gpsStatus.h3Cell || rider.h3_index || "886194204ffffff";

  return (
    <div className="max-w-md mx-auto px-4 py-3 w-full space-y-4 pb-20">
      {/* ──────────────────────────────────────────────────────────────────────────
          AVAILABILITY & SHIFT STATUS HEADER
      ────────────────────────────────────────────────────────────────────────── */}
      <div
        className={`p-4 rounded-3xl border transition-all shadow-md ${
          rider.is_online
            ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-500 shadow-emerald-700/20"
            : "bg-slate-900 text-white border-slate-800 shadow-slate-950/40"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-3 h-3 rounded-full ${
                rider.is_online ? "bg-emerald-300 animate-ping" : "bg-slate-500"
              }`}
            />
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-emerald-200">
                {rider.is_online ? "Duty Status: ONLINE" : "Duty Status: OFFLINE"}
              </p>
              <h2 className="text-base font-black leading-tight">
                {rider.is_online ? "Receiving Nearby Orders" : "You are Currently Off-Duty"}
              </h2>
            </div>
          </div>

          <button
            type="button"
            disabled={togglingOnline}
            onClick={() => {
              if (rider.is_online) {
                setShowOfflineConfirm(true);
              } else {
                handleToggleOnline(true);
              }
            }}
            className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all transform active:scale-95 shadow-md ${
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
            <span>{rider.is_online ? "Go Offline" : "Go Online"}</span>
          </button>
        </div>

        {/* Offline Confirmation Warning Modal */}
        {showOfflineConfirm && (
          <div className="mt-3 pt-3 border-t border-white/20 text-xs text-white/90 space-y-2">
            <p className="font-semibold text-amber-200">
              ⚠️ Warning: Going offline pauses incoming delivery alerts and daily bonus progress. Confirm?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowOfflineConfirm(false)}
                className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold"
              >
                Stay Online
              </button>
              <button
                type="button"
                onClick={() => handleToggleOnline(false)}
                className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold"
              >
                Yes, Go Offline
              </button>
            </div>
          </div>
        )}
      </div>

      {toggleError && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{toggleError}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          HEXAGONAL FINDING SYSTEM ZONE BADGE (H3 RESOLUTION 8)
          *Preserves and showcases the H3 Hexagonal geospatial system*
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-purple-950/80 via-slate-900 to-indigo-950/80 border border-purple-500/30 rounded-3xl p-4 text-white shadow-md relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-amber-400 shrink-0">
              <Hexagon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-purple-300">
                  Hex Finding Zone · H3 Res-8
                </span>
              </div>
              <h3 className="font-extrabold text-sm text-white">
                {rider.city} Service Cluster
              </h3>
            </div>
          </div>

          <div className="text-right">
            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full">
              <Radio className="w-3 h-3 animate-ping" />
              Live Ping
            </span>
          </div>
        </div>

        {/* H3 Cell Index & GPS Coordinates */}
        <div className="mt-3 pt-2.5 border-t border-purple-500/20 grid grid-cols-2 gap-2 text-[11px] text-purple-200/80">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">
              {gpsStatus.accuracy ? `GPS: ±${gpsStatus.accuracy}m` : "GPS: locating…"} ({rider.city})
            </span>
          </div>
          <div className="flex items-center justify-end gap-1 font-mono text-[10px] text-purple-300">
            <span>Cell:</span>
            <code className="bg-purple-900/60 px-1.5 py-0.5 rounded border border-purple-700/50">
              {currentHexCell.slice(0, 11)}…
            </code>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          ACTIVE TRIP IN PROGRESS BANNER
      ────────────────────────────────────────────────────────────────────────── */}
      {activeDelivery && (
        <div className="p-4 bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-800 text-white rounded-3xl shadow-xl shadow-purple-950/40 border border-purple-400/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
              <Bike className="w-3.5 h-3.5" /> Trip Active
            </span>
            <span className="text-xs font-mono font-bold text-purple-200">
              #{activeDelivery.order_number}
            </span>
          </div>

          <div>
            <h4 className="font-extrabold text-sm text-white">
              {activeDelivery.status.replace(/_/g, " ")}
            </h4>
            <p className="text-xs text-purple-200 mt-0.5">
              {activeDelivery.isPickupPhase
                ? `Collect from: ${activeDelivery.shop_name}`
                : `Delivering to: ${activeDelivery.customer_name}`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab("active")}
            className="w-full mt-2 py-2.5 bg-white text-purple-950 hover:bg-purple-50 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all"
          >
            Open Active Trip Screen <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          TODAY'S SHIFT METRICS GRID
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Today's Earnings */}
        <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-slate-500">Today's Pay</span>
            <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            ₹{rider.today_earned || 0}
          </p>
          <span className="text-[10px] text-emerald-600 font-bold mt-0.5 block">
            {rider.completed_orders_count > 0
              ? `₹${Math.round(rider.total_earned / rider.completed_orders_count)} avg / trip`
              : offers.length > 0
                ? `₹${Math.min(...offers.map((o) => o.payoutAmount))}–₹${Math.max(...offers.map((o) => o.payoutAmount))} / trip`
                : "No completed trips yet"}
          </span>
        </div>

        {/* Completed Trips */}
        <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-slate-500">Trips Done</span>
            <div className="w-6 h-6 rounded-full bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <Package className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            {rider.completed_orders_count || 0}
          </p>
          <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">
            ★ {rider.rating.toFixed(2)} Rating
          </span>
        </div>

        {/* Wallet Balance */}
        <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-slate-500">Wallet</span>
            <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            ₹{rider.wallet_balance || 0}
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab("earnings")}
            className="text-[10px] text-purple-600 dark:text-purple-400 font-bold hover:underline mt-0.5 inline-block"
          >
            Withdraw to UPI →
          </button>
        </div>

        {/* Orders in Marketplace */}
        <div
          onClick={() => onNavigateTab("marketplace")}
          className="p-3.5 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-slate-800 dark:to-slate-900 border border-amber-200 dark:border-slate-700 rounded-3xl shadow-sm cursor-pointer hover:border-amber-400 transition-all"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-amber-900 dark:text-amber-300">
              Nearby Orders
            </span>
            <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] flex items-center justify-center">
              {offers.length}
            </span>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            {offers.length > 0 ? `${offers.length} Ready` : "Scanning"}
          </p>
          <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold mt-0.5 block">
            View available →
          </span>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          DAILY INCENTIVE TARGET PROGRESS
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="p-4 bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-md">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Daily Target Bonus
            </span>
          </div>
          <span className="text-xs font-black text-amber-400">+₹150 Extra</span>
        </div>
        <p className="text-xs font-semibold text-slate-300">
          Complete 5 deliveries today to earn ₹150 daily cash incentive.
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 rounded-full h-2 mt-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-amber-400 to-amber-500 h-full rounded-full transition-all"
            style={{ width: `${Math.min(100, (rider.completed_orders_count / 5) * 100)}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1.5">
          <span>{Math.min(5, rider.completed_orders_count)} of 5 completed</span>
          <span>{Math.max(0, 5 - rider.completed_orders_count)} more needed</span>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          EMERGENCY SOS ALERT BUTTON
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="pt-1">
        <button
          type="button"
          onClick={handleSos}
          className="w-full py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
        >
          <AlertCircle className="w-4 h-4" />
          <span>Emergency Assistance / SOS Incident Broadcast</span>
        </button>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          INCOMING ORDER DISPATCH MODAL (BLINKIT / ZOMATO SOUND & TIMER MODAL)
      ────────────────────────────────────────────────────────────────────────── */}
      {incomingOffer && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-end sm:items-center justify-center p-3 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border-2 border-amber-400 rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl relative overflow-hidden animate-slide-up">
            {/* Top alert chime & timer */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                <span className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                  New Order Dispatch
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-mono font-black text-xs flex items-center justify-center border border-amber-500/30">
                {offerCountdown}s
              </div>
            </div>

            {/* Payout & Order Number */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 block">Guaranteed Payout</span>
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  ₹{incomingOffer.payoutAmount}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-slate-400">
                  #{incomingOffer.orderNumber}
                </span>
                <span className="text-[10px] text-slate-500 block">
                  {incomingOffer.paymentMethod.toUpperCase()} · ₹{incomingOffer.orderTotal}
                </span>
              </div>
            </div>

            {/* Route Distance Details */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500 mt-1 shrink-0" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white leading-tight">
                    {incomingOffer.shopName}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">{incomingOffer.shopAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1 shrink-0" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white leading-tight">
                    {incomingOffer.customerName}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">{incomingOffer.customerAddress}</p>
                </div>
              </div>
              <div className="pt-1.5 border-t border-slate-200 dark:border-slate-700 flex justify-between text-[11px] text-slate-600 dark:text-slate-400 font-semibold">
                <span>Trip: {incomingOffer.totalDistanceKm} km</span>
                <span>Est Time: ~{incomingOffer.estTravelTimeMins} mins</span>
              </div>
            </div>

            {/* Accept / Decline Action Buttons */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handleDeclineIncomingOffer}
                className="w-1/3 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-2xl text-xs hover:bg-slate-200 transition-all"
              >
                Decline
              </button>
              <button
                type="button"
                disabled={acceptingOffer}
                onClick={handleAcceptIncomingOffer}
                className="w-2/3 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all transform active:scale-95"
              >
                {acceptingOffer ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>ACCEPT (स्वीकार करें)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default RiderDashboard;
