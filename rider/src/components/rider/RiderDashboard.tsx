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
import type { Rider, ActiveDelivery, DeliveryOffer } from "@rider/types/rider";
import { toggleRiderOnline, triggerRiderSos, acceptDeliveryOffer, declineDeliveryOffer } from "@rider/lib/riderApi";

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
  const currentHexCell = gpsStatus.h3Cell || rider.h3_index || "Waiting for GPS";

  return (
    <div className="riderriderdashboard__container-001">
      {/* ──────────────────────────────────────────────────────────────────────────
          AVAILABILITY & SHIFT STATUS HEADER
      ────────────────────────────────────────────────────────────────────────── */}
      <div
        className={`riderriderdashboard__container-002 ${
          rider.is_online
            ? "riderriderdashboard__container-003"
            : "riderriderdashboard__container-004"
        }`}
      >
        <div className="riderriderdashboard__layout-001">
          <div className="riderriderdashboard__layout-002">
            <span
              className={`riderriderdashboard__status-badge-001 ${
                rider.is_online ? "riderriderdashboard__text-001" : "riderriderdashboard__text-002"
              }`}
            />
            <div>
              <p className="riderriderdashboard__copy-001">
                {rider.is_online ? "Duty Status: ONLINE" : "Duty Status: OFFLINE"}
              </p>
              <h2 className="riderriderdashboard__heading-001">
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
            className={`riderriderdashboard__action-button-001 ${
              rider.is_online
                ? "riderriderdashboard__success-button-001"
                : "riderriderdashboard__action-button-002"
            }`}
          >
            {togglingOnline ? (
              <RefreshCw className="riderriderdashboard__refreshcw-001" />
            ) : (
              <Power className="riderriderdashboard__power-001" />
            )}
            <span>{rider.is_online ? "Go Offline" : "Go Online"}</span>
          </button>
        </div>

        {/* Offline Confirmation Warning Modal */}
        {showOfflineConfirm && (
          <div className="riderriderdashboard__container-005">
            <p className="riderriderdashboard__copy-002">
              ⚠️ Warning: Going offline pauses incoming delivery alerts and daily bonus progress. Confirm?
            </p>
            <div className="riderriderdashboard__layout-003">
              <button
                type="button"
                onClick={() => setShowOfflineConfirm(false)}
                className="riderriderdashboard__action-button-003"
              >
                Stay Online
              </button>
              <button
                type="button"
                onClick={() => handleToggleOnline(false)}
                className="riderriderdashboard__danger-button-001"
              >
                Yes, Go Offline
              </button>
            </div>
          </div>
        )}
      </div>

      {toggleError && (
        <div className="riderriderdashboard__layout-004">
          <AlertCircle className="riderriderdashboard__alertcircle-001" />
          <span>{toggleError}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          HEXAGONAL FINDING SYSTEM ZONE BADGE (H3 RESOLUTION 8)
          *Preserves and showcases the H3 Hexagonal geospatial system*
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderdashboard__container-006">
        <div className="riderriderdashboard__layout-005">
          <div className="riderriderdashboard__layout-002">
            <div className="riderriderdashboard__layout-006">
              <Hexagon className="riderriderdashboard__hexagon-001" />
            </div>
            <div>
              <div className="riderriderdashboard__layout-007">
                <span className="riderriderdashboard__text-003">
                  Hex Finding Zone · H3 Res-8
                </span>
              </div>
              <h3 className="riderriderdashboard__heading-002">
                {rider.city} Service Cluster
              </h3>
            </div>
          </div>

          <div className="riderriderdashboard__container-007">
            <span className="riderriderdashboard__status-badge-002">
              <Radio className="riderriderdashboard__radio-001" />
              Live Ping
            </span>
          </div>
        </div>

        {/* H3 Cell Index & GPS Coordinates */}
        <div className="riderriderdashboard__grid-001">
          <div className="riderriderdashboard__layout-007">
            <MapPin className="riderriderdashboard__mappin-001" />
            <span className="riderriderdashboard__text-004">
              {gpsStatus.accuracy ? `GPS: ±${gpsStatus.accuracy}m` : "GPS: locating…"} ({rider.city})
            </span>
          </div>
          <div className="riderriderdashboard__layout-008">
            <span>Cell:</span>
            <code className="riderriderdashboard__code-001">
              {currentHexCell.slice(0, 11)}…
            </code>
          </div>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          ACTIVE TRIP IN PROGRESS BANNER
      ────────────────────────────────────────────────────────────────────────── */}
      {activeDelivery && (
        <div className="riderriderdashboard__container-008">
          <div className="riderriderdashboard__layout-001">
            <span className="riderriderdashboard__status-badge-003">
              <Bike className="riderriderdashboard__bike-001" /> Trip Active
            </span>
            <span className="riderriderdashboard__text-005">
              #{activeDelivery.order_number}
            </span>
          </div>

          <div>
            <h4 className="riderriderdashboard__heading-003">
              {activeDelivery.status.replace(/_/g, " ")}
            </h4>
            <p className="riderriderdashboard__copy-003">
              {activeDelivery.isPickupPhase
                ? `Collect from: ${activeDelivery.shop_name}`
                : `Delivering to: ${activeDelivery.customer_name}`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab("active")}
            className="riderriderdashboard__primary-button-001"
          >
            Open Active Trip Screen <ArrowRight className="riderriderdashboard__arrowright-001" />
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          TODAY'S SHIFT METRICS GRID
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderdashboard__grid-002">
        {/* Today's Earnings */}
        <div className="riderriderdashboard__card-001">
          <div className="riderriderdashboard__layout-009">
            <span className="riderriderdashboard__text-006">Today's Pay</span>
            <div className="riderriderdashboard__pill-001">
              <TrendingUp className="riderriderdashboard__trendingup-001" />
            </div>
          </div>
          <p className="riderriderdashboard__copy-004">
            ₹{rider.today_earned || 0}
          </p>
          <span className="riderriderdashboard__text-007">
            {rider.completed_orders_count > 0
              ? `₹${Math.round(rider.total_earned / rider.completed_orders_count)} avg / trip`
              : offers.length > 0
                ? `₹${Math.min(...offers.map((o) => o.payoutAmount))}–₹${Math.max(...offers.map((o) => o.payoutAmount))} / trip`
                : "No completed trips yet"}
          </span>
        </div>

        {/* Completed Trips */}
        <div className="riderriderdashboard__card-001">
          <div className="riderriderdashboard__layout-009">
            <span className="riderriderdashboard__text-006">Trips Done</span>
            <div className="riderriderdashboard__pill-002">
              <Package className="riderriderdashboard__package-001" />
            </div>
          </div>
          <p className="riderriderdashboard__copy-004">
            {rider.completed_orders_count || 0}
          </p>
          <span className="riderriderdashboard__text-008">
            ★ {Number(rider.rating || 0).toFixed(2)} Rating
          </span>
        </div>

        {/* Wallet Balance */}
        <div className="riderriderdashboard__card-001">
          <div className="riderriderdashboard__layout-009">
            <span className="riderriderdashboard__text-006">Wallet</span>
            <div className="riderriderdashboard__pill-003">
              <Wallet className="riderriderdashboard__wallet-001" />
            </div>
          </div>
          <p className="riderriderdashboard__copy-004">
            ₹{rider.wallet_balance || 0}
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab("earnings")}
            className="riderriderdashboard__primary-button-002"
          >
            Withdraw to UPI →
          </button>
        </div>

        {/* Orders in Marketplace */}
        <div
          onClick={() => onNavigateTab("marketplace")}
          className="riderriderdashboard__container-009"
        >
          <div className="riderriderdashboard__layout-009">
            <span className="riderriderdashboard__text-009">
              Nearby Orders
            </span>
            <span className="riderriderdashboard__status-badge-004">
              {offers.length}
            </span>
          </div>
          <p className="riderriderdashboard__copy-004">
            {offers.length > 0 ? `${offers.length} Ready` : "Scanning"}
          </p>
          <span className="riderriderdashboard__text-010">
            View available →
          </span>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          DAILY INCENTIVE TARGET PROGRESS
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderdashboard__container-010">
        <div className="riderriderdashboard__layout-009">
          <div className="riderriderdashboard__layout-007">
            <Sparkles className="riderriderdashboard__sparkles-001" />
            <span className="riderriderdashboard__text-011">
              Daily Target Bonus
            </span>
          </div>
          <span className="riderriderdashboard__text-012">+₹150 Extra</span>
        </div>
        <p className="riderriderdashboard__copy-005">
          Complete 5 deliveries today to earn ₹150 daily cash incentive.
        </p>

        {/* Progress Bar */}
        <div className="riderriderdashboard__pill-004">
          <div
            className="riderriderdashboard__pill-005"
            style={{ width: `${Math.min(100, (rider.completed_orders_count / 5) * 100)}%` }}
          />
        </div>
        <div className="riderriderdashboard__layout-010">
          <span>{Math.min(5, rider.completed_orders_count)} of 5 completed</span>
          <span>{Math.max(0, 5 - rider.completed_orders_count)} more needed</span>
        </div>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          EMERGENCY SOS ALERT BUTTON
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="riderriderdashboard__container-011">
        <button
          type="button"
          onClick={handleSos}
          className="riderriderdashboard__danger-button-002"
        >
          <AlertCircle className="riderriderdashboard__alertcircle-002" />
          <span>Emergency Assistance / SOS Incident Broadcast</span>
        </button>
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          INCOMING ORDER DISPATCH MODAL (BLINKIT / ZOMATO SOUND & TIMER MODAL)
      ────────────────────────────────────────────────────────────────────────── */}
      {incomingOffer && (
        <div className="riderriderdashboard__overlay-001 animate-fade-in">
          <div className="riderriderdashboard__container-012 animate-slide-up">
            {/* Top alert chime & timer */}
            <div className="riderriderdashboard__layout-011">
              <div className="riderriderdashboard__layout-012">
                <span className="riderriderdashboard__status-badge-005" />
                <span className="riderriderdashboard__text-013">
                  New Order Dispatch
                </span>
              </div>
              <div className="riderriderdashboard__pill-006">
                {offerCountdown}s
              </div>
            </div>

            {/* Payout & Order Number */}
            <div className="riderriderdashboard__layout-001">
              <div>
                <span className="riderriderdashboard__text-014">Guaranteed Payout</span>
                <span className="riderriderdashboard__text-015">
                  ₹{incomingOffer.payoutAmount}
                </span>
              </div>
              <div className="riderriderdashboard__container-007">
                <span className="riderriderdashboard__text-016">
                  #{incomingOffer.orderNumber}
                </span>
                <span className="riderriderdashboard__text-014">
                  {incomingOffer.paymentMethod.toUpperCase()} · ₹{incomingOffer.orderTotal}
                </span>
              </div>
            </div>

            {/* Route Distance Details */}
            <div className="riderriderdashboard__container-013">
              <div className="riderriderdashboard__layout-013">
                <span className="riderriderdashboard__status-badge-006" />
                <div>
                  <p className="riderriderdashboard__copy-006">
                    {incomingOffer.shopName}
                  </p>
                  <p className="riderriderdashboard__copy-007">{incomingOffer.shopAddress}</p>
                </div>
              </div>
              <div className="riderriderdashboard__layout-013">
                <span className="riderriderdashboard__status-badge-007" />
                <div>
                  <p className="riderriderdashboard__copy-006">
                    {incomingOffer.customerName}
                  </p>
                  <p className="riderriderdashboard__copy-007">{incomingOffer.customerAddress}</p>
                </div>
              </div>
              <div className="riderriderdashboard__layout-014">
                <span>Trip: {incomingOffer.totalDistanceKm == null ? "Distance unavailable" : `${incomingOffer.totalDistanceKm} km`}</span>
                <span>Est Time: {incomingOffer.estTravelTimeMins == null ? "ETA unavailable" : `~${incomingOffer.estTravelTimeMins} mins`}</span>
              </div>
            </div>

            {/* Accept / Decline Action Buttons */}
            <div className="riderriderdashboard__layout-015">
              <button
                type="button"
                onClick={handleDeclineIncomingOffer}
                className="riderriderdashboard__action-button-004"
              >
                Decline
              </button>
              <button
                type="button"
                disabled={acceptingOffer}
                onClick={handleAcceptIncomingOffer}
                className="riderriderdashboard__success-button-002"
              >
                {acceptingOffer ? (
                  <RefreshCw className="riderriderdashboard__refreshcw-002" />
                ) : (
                  <>
                    <CheckCircle2 className="riderriderdashboard__checkcircle2-001" />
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
