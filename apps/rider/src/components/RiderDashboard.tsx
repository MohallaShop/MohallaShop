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
    <div className="rider-maximum-width-md rider-margin-inline-auto rider-padding-inline-4 rider-padding-block-3 rider-width-full rider-children-space-block-4 rider-padding-bottom-20">
      {/* ──────────────────────────────────────────────────────────────────────────
          AVAILABILITY & SHIFT STATUS HEADER
      ────────────────────────────────────────────────────────────────────────── */}
      <div
        className={`rider-padding-4 rider-border-radius- rider-border-width-default rider-transition-all rider-box-shadow--2d6d64 ${
          rider.is_online
            ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white border-emerald-500 shadow-emerald-700/20"
            : "bg-slate-900 text-white border-slate-800 shadow-slate-950/40"
        }`}
      >
        <div className="rider-display-flex rider-align-items-center rider-justify-content-between">
          <div className="rider-display-flex rider-align-items-center rider-gap-2-5">
            <span
              className={`rider-width-3 rider-height-3 rider-border-radius--756c6c ${
                rider.is_online ? "bg-emerald-300 animate-ping" : "bg-slate-500"
              }`}
            />
            <div>
              <p className="rider-font-size--70785d rider-font-weight-black rider-text-transform-uppercase rider-letter-spacing-wider rider-text-color-emerald-200">
                {rider.is_online ? "Duty Status: ONLINE" : "Duty Status: OFFLINE"}
              </p>
              <h2 className="rider-font-size--617365 rider-font-weight-black rider-line-height-tight">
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
            className={`rider-padding-inline-3-5 rider-padding-block-2 rider-border-radius--2d786c rider-font-weight-bold rider-font-size- rider-display-flex rider-align-items-center rider-gap-1-5 rider-transition-all rider-style-transform rider-active-transform-scale-95 rider-box-shadow--2d6d64 ${
              rider.is_online
                ? "bg-white text-emerald-800 hover:bg-emerald-50"
                : "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400"
            }`}
          >
            {togglingOnline ? (
              <RefreshCw className="rider-width-3-5 rider-height-3-5 rider-animation-spin" />
            ) : (
              <Power className="rider-width-3-5 rider-height-3-5" />
            )}
            <span>{rider.is_online ? "Go Offline" : "Go Online"}</span>
          </button>
        </div>

        {/* Offline Confirmation Warning Modal */}
        {showOfflineConfirm && (
          <div className="rider-margin-top-3 rider-padding-top-3 rider-border-top-width-default rider-style-border-white-20 rider-font-size- rider-text-color-white-90 rider-children-space-block-2">
            <p className="rider-font-weight-semibold rider-text-color-amber-200">
              ⚠️ Warning: Going offline pauses incoming delivery alerts and daily bonus progress. Confirm?
            </p>
            <div className="rider-display-flex rider-gap-2">
              <button
                type="button"
                onClick={() => setShowOfflineConfirm(false)}
                className="rider-padding-inline-3 rider-padding-block-1-5 rider-background-white-20 rider-hover-background-white-30 rider-border-radius--2d6c67 rider-font-size- rider-font-weight-bold"
              >
                Stay Online
              </button>
              <button
                type="button"
                onClick={() => handleToggleOnline(false)}
                className="rider-padding-inline-3 rider-padding-block-1-5 rider-background-red-600 rider-hover-background-red-500 rider-text-color-white rider-border-radius--2d6c67 rider-font-size- rider-font-weight-bold"
              >
                Yes, Go Offline
              </button>
            </div>
          </div>
        )}
      </div>

      {toggleError && (
        <div className="rider-padding-3 rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-30 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-gap-2 rider-font-size- rider-text-color-red-600 rider-dark-theme-text-color-red-400">
          <AlertCircle className="rider-width-4 rider-height-4 rider-flex-shrink-" />
          <span>{toggleError}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          HEXAGONAL FINDING SYSTEM ZONE BADGE (H3 RESOLUTION 8)
          *Preserves and showcases the H3 Hexagonal geospatial system*
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-background-gradient-to-br rider-gradient-from-purple-950-80 rider-gradient-via-slate-900 rider-gradient-to-indigo-950-80 rider-border-width-default rider-style-border-purple-500-30 rider-border-radius- rider-padding-4 rider-text-color-white rider-box-shadow--2d6d64 rider-position-relative rider-overflow-hidden">
        <div className="rider-display-flex rider-align-items-start rider-justify-content-between">
          <div className="rider-display-flex rider-align-items-center rider-gap-2-5">
            <div className="rider-width-10 rider-height-10 rider-border-radius--32786c rider-background-purple-600-30 rider-border-width-default rider-style-border-purple-500-50 rider-display-flex rider-align-items-center rider-justify-content-center rider-text-color-amber-400 rider-flex-shrink-">
              <Hexagon className="rider-width-6 rider-height-6 rider-animation-pulse" />
            </div>
            <div>
              <div className="rider-display-flex rider-align-items-center rider-gap-1-5">
                <span className="rider-font-size--70785d rider-font-weight-black rider-text-transform-uppercase rider-letter-spacing-wider rider-text-color-purple-300">
                  Hex Finding Zone · H3 Res-8
                </span>
              </div>
              <h3 className="rider-font-weight-extrabold rider-font-size--2d736d rider-text-color-white">
                {rider.city} Service Cluster
              </h3>
            </div>
          </div>

          <div className="rider-text-align--676874">
            <span className="rider-display-inline-flex rider-align-items-center rider-gap-1 rider-font-size--70785d rider-text-color-emerald-400 rider-font-weight-bold rider-background-emerald-500-15 rider-border-width-default rider-style-border-emerald-500-30 rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--756c6c">
              <Radio className="rider-width-3 rider-height-3 rider-animation-ping" />
              Live Ping
            </span>
          </div>
        </div>

        {/* H3 Cell Index & GPS Coordinates */}
        <div className="rider-margin-top-3 rider-padding-top-2-5 rider-border-top-width-default rider-style-border-purple-500-20 rider-display-grid rider-grid-columns-2 rider-gap-2 rider-font-size--70785d rider-text-color-purple-200-80">
          <div className="rider-display-flex rider-align-items-center rider-gap-1-5">
            <MapPin className="rider-width-3-5 rider-height-3-5 rider-text-color-amber-400 rider-flex-shrink-" />
            <span className="rider-text-truncate">
              {gpsStatus.accuracy ? `GPS: ±${gpsStatus.accuracy}m` : "GPS: locating…"} ({rider.city})
            </span>
          </div>
          <div className="rider-display-flex rider-align-items-center rider-justify-content-end rider-gap-1 rider-font-family- rider-font-size--70785d rider-text-color-purple-300">
            <span>Cell:</span>
            <code className="rider-background-purple-900-60 rider-padding-inline-1-5 rider-padding-block-0-5 rider-border-radius--646564 rider-border-width-default rider-style-border-purple-700-50">
              {currentHexCell.slice(0, 11)}…
            </code>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          ACTIVE TRIP IN PROGRESS BANNER
      ────────────────────────────────────────────────────────────────────────── */}
      {activeDelivery && (
        <div className="rider-padding-4 rider-background-gradient-to-r rider-gradient-from-purple-700 rider-gradient-via-indigo-700 rider-gradient-to-purple-800 rider-text-color-white rider-border-radius- rider-box-shadow--2d786c rider-box-shadow--2f3430 rider-border-width-default rider-style-border-purple-400-30 rider-children-space-block-2">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between">
            <span className="rider-background-amber-400 rider-text-color-slate-950 rider-font-size--70785d rider-font-weight-black rider-padding-inline-2-5 rider-padding-block-0-5 rider-border-radius--756c6c rider-text-transform-uppercase rider-letter-spacing-wider rider-display-flex rider-align-items-center rider-gap-1">
              <Bike className="rider-width-3-5 rider-height-3-5" /> Trip Active
            </span>
            <span className="rider-font-size- rider-font-family- rider-font-weight-bold rider-text-color-purple-200">
              #{activeDelivery.order_number}
            </span>
          </div>

          <div>
            <h4 className="rider-font-weight-extrabold rider-font-size--2d736d rider-text-color-white">
              {activeDelivery.status.replace(/_/g, " ")}
            </h4>
            <p className="rider-font-size- rider-text-color-purple-200 rider-margin-top-0-5">
              {activeDelivery.isPickupPhase
                ? `Collect from: ${activeDelivery.shop_name}`
                : `Delivering to: ${activeDelivery.customer_name}`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab("active")}
            className="rider-width-full rider-margin-top-2 rider-padding-block-2-5 rider-background-white rider-text-color-purple-950 rider-hover-background-purple-50 rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-box-shadow--2d6d64 rider-transition-all"
          >
            Open Active Trip Screen <ArrowRight className="rider-width-3-5 rider-height-3-5" />
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          TODAY'S SHIFT METRICS GRID
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-display-grid rider-grid-columns-2 rider-gap-2-5">
        {/* Today's Earnings */}
        <div className="rider-padding-3-5 rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-box-shadow--2d736d">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-margin-bottom-1">
            <span className="rider-font-size--70785d rider-font-weight-semibold rider-text-color-slate-500">Today's Pay</span>
            <div className="rider-width-6 rider-height-6 rider-border-radius--756c6c rider-background-emerald-500-10 rider-text-color-emerald-600 rider-display-flex rider-align-items-center rider-justify-content-center">
              <TrendingUp className="rider-width-3-5 rider-height-3-5" />
            </div>
          </div>
          <p className="rider-text-color-xl rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white">
            ₹{rider.today_earned || 0}
          </p>
          <span className="rider-font-size--70785d rider-text-color-emerald-600 rider-font-weight-bold rider-margin-top-0-5 rider-display-block">
            {rider.completed_orders_count > 0
              ? `₹${Math.round(rider.total_earned / rider.completed_orders_count)} avg / trip`
              : offers.length > 0
                ? `₹${Math.min(...offers.map((o) => o.payoutAmount))}–₹${Math.max(...offers.map((o) => o.payoutAmount))} / trip`
                : "No completed trips yet"}
          </span>
        </div>

        {/* Completed Trips */}
        <div className="rider-padding-3-5 rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-box-shadow--2d736d">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-margin-bottom-1">
            <span className="rider-font-size--70785d rider-font-weight-semibold rider-text-color-slate-500">Trips Done</span>
            <div className="rider-width-6 rider-height-6 rider-border-radius--756c6c rider-background-purple-500-10 rider-text-color-purple-600 rider-display-flex rider-align-items-center rider-justify-content-center">
              <Package className="rider-width-3-5 rider-height-3-5" />
            </div>
          </div>
          <p className="rider-text-color-xl rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white">
            {rider.completed_orders_count || 0}
          </p>
          <span className="rider-font-size--70785d rider-text-color-slate-500 rider-font-weight-semibold rider-margin-top-0-5 rider-display-block">
            ★ {rider.rating.toFixed(2)} Rating
          </span>
        </div>

        {/* Wallet Balance */}
        <div className="rider-padding-3-5 rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-box-shadow--2d736d">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-margin-bottom-1">
            <span className="rider-font-size--70785d rider-font-weight-semibold rider-text-color-slate-500">Wallet</span>
            <div className="rider-width-6 rider-height-6 rider-border-radius--756c6c rider-background-amber-500-10 rider-text-color-amber-600 rider-display-flex rider-align-items-center rider-justify-content-center">
              <Wallet className="rider-width-3-5 rider-height-3-5" />
            </div>
          </div>
          <p className="rider-text-color-xl rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white">
            ₹{rider.wallet_balance || 0}
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab("earnings")}
            className="rider-font-size--70785d rider-text-color-purple-600 rider-dark-theme-text-color-purple-400 rider-font-weight-bold rider-hover-style-underline rider-margin-top-0-5 rider-display-inline-block"
          >
            Withdraw to UPI →
          </button>
        </div>

        {/* Orders in Marketplace */}
        <div
          onClick={() => onNavigateTab("marketplace")}
          className="rider-padding-3-5 rider-background-gradient-to-br rider-gradient-from-amber-50 rider-gradient-to-orange-50 rider-dark-theme-gradient-from-slate-800 rider-dark-theme-gradient-to-slate-900 rider-border-width-default rider-style-border-amber-200 rider-dark-theme-style-border-slate-700 rider-border-radius- rider-box-shadow--2d736d rider-cursor-pointer rider-hover-style-border-amber-400 rider-transition-all"
        >
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-margin-bottom-1">
            <span className="rider-font-size--70785d rider-font-weight-semibold rider-text-color-amber-900 rider-dark-theme-text-color-amber-300">
              Nearby Orders
            </span>
            <span className="rider-width-5 rider-height-5 rider-border-radius--756c6c rider-background-amber-500 rider-text-color-slate-950 rider-font-weight-black rider-font-size--70785d rider-display-flex rider-align-items-center rider-justify-content-center">
              {offers.length}
            </span>
          </div>
          <p className="rider-text-color-xl rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white">
            {offers.length > 0 ? `${offers.length} Ready` : "Scanning"}
          </p>
          <span className="rider-font-size--70785d rider-text-color-amber-700 rider-dark-theme-text-color-amber-400 rider-font-weight-semibold rider-margin-top-0-5 rider-display-block">
            View available →
          </span>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          DAILY INCENTIVE TARGET PROGRESS
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-padding-4 rider-background-slate-900 rider-text-color-white rider-border-radius- rider-border-width-default rider-style-border-slate-800 rider-box-shadow--2d6d64">
        <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-margin-bottom-1">
          <div className="rider-display-flex rider-align-items-center rider-gap-1-5">
            <Sparkles className="rider-width-4 rider-height-4 rider-text-color-amber-400" />
            <span className="rider-font-size- rider-font-weight-bold rider-text-color-amber-400 rider-text-transform-uppercase rider-letter-spacing-wider">
              Daily Target Bonus
            </span>
          </div>
          <span className="rider-font-size- rider-font-weight-black rider-text-color-amber-400">+₹150 Extra</span>
        </div>
        <p className="rider-font-size- rider-font-weight-semibold rider-text-color-slate-300">
          Complete 5 deliveries today to earn ₹150 daily cash incentive.
        </p>

        {/* Progress Bar */}
        <div className="rider-width-full rider-background-slate-800 rider-border-radius--756c6c rider-height-2 rider-margin-top-2-5 rider-overflow-hidden">
          <div
            className="rider-background-gradient-to-r rider-gradient-from-amber-400 rider-gradient-to-amber-500 rider-height-full rider-border-radius--756c6c rider-transition-all"
            style={{ width: `${Math.min(100, (rider.completed_orders_count / 5) * 100)}%` }}
          />
        </div>
        <div className="rider-display-flex rider-justify-content-between rider-align-items-center rider-font-size--70785d rider-text-color-slate-400 rider-margin-top-1-5">
          <span>{Math.min(5, rider.completed_orders_count)} of 5 completed</span>
          <span>{Math.max(0, 5 - rider.completed_orders_count)} more needed</span>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          EMERGENCY SOS ALERT BUTTON
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="rider-padding-top-1">
        <button
          type="button"
          onClick={handleSos}
          className="rider-width-full rider-padding-block-2-5 rider-background-red-500-10 rider-hover-background-red-500-20 rider-text-color-red-600 rider-dark-theme-text-color-red-400 rider-border-width-default rider-style-border-red-500-30 rider-border-radius--32786c rider-font-size- rider-font-weight-bold rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-transition-all"
        >
          <AlertCircle className="rider-width-4 rider-height-4" />
          <span>Emergency Assistance / SOS Incident Broadcast</span>
        </button>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          INCOMING ORDER DISPATCH MODAL (BLINKIT / ZOMATO SOUND & TIMER MODAL)
      ────────────────────────────────────────────────────────────────────────── */}
      {incomingOffer && (
        <div className="rider-position-fixed rider-inset-0 rider-stacking-order-50 rider-background-black-70 rider-style-backdrop-blur-md rider-display-flex rider-align-items-end rider-small-screen-align-items-center rider-justify-content-center rider-padding-3 rider-animation-fade-in">
          <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-2 rider-style-border-amber-400 rider-border-radius- rider-padding-5 rider-maximum-width-sm rider-width-full rider-children-space-block-3-5 rider-box-shadow- rider-position-relative rider-overflow-hidden rider-animation-slide-up">
            {/* Top alert chime & timer */}
            <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2-5">
              <div className="rider-display-flex rider-align-items-center rider-gap-2">
                <span className="rider-width-2-5 rider-height-2-5 rider-border-radius--756c6c rider-background-amber-500 rider-animation-ping" />
                <span className="rider-font-size- rider-font-weight-black rider-text-color-amber-600 rider-dark-theme-text-color-amber-400 rider-text-transform-uppercase rider-letter-spacing-wider">
                  New Order Dispatch
                </span>
              </div>
              <div className="rider-width-8 rider-height-8 rider-border-radius--756c6c rider-background-amber-500-15 rider-text-color-amber-600 rider-dark-theme-text-color-amber-400 rider-font-family- rider-font-weight-black rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-border-width-default rider-style-border-amber-500-30">
                {offerCountdown}s
              </div>
            </div>

            {/* Payout & Order Number */}
            <div className="rider-display-flex rider-align-items-center rider-justify-content-between">
              <div>
                <span className="rider-font-size--70785d rider-text-color-slate-500 rider-display-block">Guaranteed Payout</span>
                <span className="rider-font-size--32786c rider-font-weight-black rider-text-color-emerald-600 rider-dark-theme-text-color-emerald-400">
                  ₹{incomingOffer.payoutAmount}
                </span>
              </div>
              <div className="rider-text-align--676874">
                <span className="rider-font-size- rider-font-family- rider-font-weight-bold rider-text-color-slate-400">
                  #{incomingOffer.orderNumber}
                </span>
                <span className="rider-font-size--70785d rider-text-color-slate-500 rider-display-block">
                  {incomingOffer.paymentMethod.toUpperCase()} · ₹{incomingOffer.orderTotal}
                </span>
              </div>
            </div>

            {/* Route Distance Details */}
            <div className="rider-padding-3 rider-background-slate-50 rider-dark-theme-background-slate-800-60 rider-border-radius--32786c rider-children-space-block-2 rider-font-size-">
              <div className="rider-display-flex rider-align-items-start rider-gap-2">
                <span className="rider-width-2 rider-height-2 rider-border-radius--756c6c rider-background-purple-500 rider-margin-top-1 rider-flex-shrink-" />
                <div>
                  <p className="rider-font-weight-bold rider-text-color-slate-900 rider-dark-theme-text-color-white rider-line-height-tight">
                    {incomingOffer.shopName}
                  </p>
                  <p className="rider-font-size--70785d rider-text-color-slate-500 rider-text-truncate">{incomingOffer.shopAddress}</p>
                </div>
              </div>
              <div className="rider-display-flex rider-align-items-start rider-gap-2">
                <span className="rider-width-2 rider-height-2 rider-border-radius--756c6c rider-background-emerald-500 rider-margin-top-1 rider-flex-shrink-" />
                <div>
                  <p className="rider-font-weight-bold rider-text-color-slate-900 rider-dark-theme-text-color-white rider-line-height-tight">
                    {incomingOffer.customerName}
                  </p>
                  <p className="rider-font-size--70785d rider-text-color-slate-500 rider-text-truncate">{incomingOffer.customerAddress}</p>
                </div>
              </div>
              <div className="rider-padding-top-1-5 rider-border-top-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-display-flex rider-justify-content-between rider-font-size--70785d rider-text-color-slate-600 rider-dark-theme-text-color-slate-400 rider-font-weight-semibold">
                <span>Trip: {incomingOffer.totalDistanceKm} km</span>
                <span>Est Time: ~{incomingOffer.estTravelTimeMins} mins</span>
              </div>
            </div>

            {/* Accept / Decline Action Buttons */}
            <div className="rider-display-flex rider-gap-2 rider-padding-top-1">
              <button
                type="button"
                onClick={handleDeclineIncomingOffer}
                className="rider-width-1-3 rider-padding-block-3 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-weight-bold rider-border-radius--32786c rider-font-size- rider-hover-background-slate-200 rider-transition-all"
              >
                Decline
              </button>
              <button
                type="button"
                disabled={acceptingOffer}
                onClick={handleAcceptIncomingOffer}
                className="rider-width-2-3 rider-padding-block-3 rider-background-gradient-to-r rider-gradient-from-emerald-500 rider-gradient-to-teal-600 rider-hover-gradient-from-emerald-400 rider-hover-gradient-to-teal-500 rider-text-color-white rider-font-weight-black rider-border-radius--32786c rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-box-shadow--2d6c67 rider-box-shadow--2f3330 rider-transition-all rider-style-transform rider-active-transform-scale-95"
              >
                {acceptingOffer ? (
                  <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="rider-width-4 rider-height-4" />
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
