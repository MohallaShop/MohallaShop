import React, { useState } from "react";
import {
  Bike,
  Store,
  MapPin,
  Clock,
  Coins,
  CheckCircle2,
  XCircle,
  RefreshCw,
  AlertCircle,
  Navigation,
  ArrowRight,
  Filter,
  Package,
  Hexagon,
  Radar,
  Radio,
} from "lucide-react";
import type { DeliveryOffer, Rider } from "@rider/types/rider";
import { acceptDeliveryOffer, declineDeliveryOffer } from "@rider/lib/riderApi";

interface RiderMarketplaceProps {
  rider: Rider;
  offers: DeliveryOffer[];
  onOrderAccepted: (orderId: number) => void;
  onRefresh: () => void;
}

export const RiderMarketplace: React.FC<RiderMarketplaceProps> = ({
  rider,
  offers,
  onOrderAccepted,
  onRefresh,
}) => {
  const [acceptingId, setAcceptingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [declinedIds, setDeclinedIds] = useState<number[]>([]);
  const [filterMode, setFilterMode] = useState<"all" | "high_payout" | "nearby">("all");

  const handleAccept = async (orderId: number) => {
    setError(null);
    setAcceptingId(orderId);
    try {
      const res = await acceptDeliveryOffer(orderId);
      if (res.success) {
        onOrderAccepted(orderId);
      } else {
        setError(res.error || "This delivery offer was just accepted by another partner.");
        onRefresh();
      }
    } catch {
      setError("Network conflict. Please try again.");
    } finally {
      setAcceptingId(null);
    }
  };

  const handleDecline = async (orderId: number) => {
    setDeclinedIds((prev) => [...prev, orderId]);
    await declineDeliveryOffer(orderId);
  };

  let visibleOffers = offers.filter((o) => !declinedIds.includes(o.id));
  if (filterMode === "high_payout") {
    visibleOffers = [...visibleOffers].sort((a, b) => b.payoutAmount - a.payoutAmount);
  } else if (filterMode === "nearby") {
    visibleOffers = [...visibleOffers].sort((a, b) => (a.totalDistanceKm ?? Infinity) - (b.totalDistanceKm ?? Infinity));
  }

  return (
    <div className="riderridermarketplace__container-001">
      {/* Top Header */}
      <div className="riderridermarketplace__layout-001">
        <div>
          <span className="riderridermarketplace__text-001">
            Delivery Marketplace
          </span>
          <h2 className="riderridermarketplace__heading-001">
            Available Orders ({visibleOffers.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="riderridermarketplace__action-button-001"
        >
          <RefreshCw className="riderridermarketplace__refreshcw-001" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="riderridermarketplace__layout-002">
          <AlertCircle className="riderridermarketplace__alertcircle-001" />
          <span>{error}</span>
        </div>
      )}

      {/* Offline Alert */}
      {!rider.is_online && (
        <div className="riderridermarketplace__layout-003">
          <span>You are currently OFFLINE. Switch online on Dashboard to auto-receive dispatches.</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="riderridermarketplace__grid-001">
        {[
          { id: "all", label: "All Orders" },
          { id: "high_payout", label: "Highest Pay" },
          { id: "nearby", label: "Nearest Store" },
        ].map((f) => (
          <button
            type="button"
            key={f.id}
            onClick={() => setFilterMode(f.id as any)}
            className={`riderridermarketplace__action-button-002 ${
              filterMode === f.id
                ? "riderridermarketplace__primary-button-001"
                : "riderridermarketplace__action-button-003"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Offers List */}
      {visibleOffers.length === 0 ? (
        <div className="riderridermarketplace__card-001">
          {/* Radar animation for Hex Zone */}
          <div className="riderridermarketplace__layout-004">
            <div className="riderridermarketplace__positioned-layer-001" />
            <div className="riderridermarketplace__pill-001">
              <Hexagon className="riderridermarketplace__hexagon-001" />
            </div>
          </div>
          <div>
            <h3 className="riderridermarketplace__heading-002">
              Scanning Sector for Customer Orders
            </h3>
            <p className="riderridermarketplace__copy-001">
              Active in Morena Commercial Zone. When customers checkout on MohallaShop, instant delivery offers will appear here!
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="riderridermarketplace__primary-button-002"
          >
            <RefreshCw className="riderridermarketplace__refreshcw-001" />
            Scan for New Orders
          </button>
        </div>
      ) : (
        <div className="riderridermarketplace__container-002">
          {visibleOffers.map((offer) => {
            const isAccepting = acceptingId === offer.id;
            return (
              <div
                key={offer.id}
                className="riderridermarketplace__card-002"
              >
                {/* Top Row: Payout & Order Number */}
                <div className="riderridermarketplace__layout-001">
                  <div className="riderridermarketplace__layout-005">
                    <Coins className="riderridermarketplace__coins-001" />
                    <span>₹{offer.payoutAmount} Payout</span>
                  </div>
                  <div className="riderridermarketplace__container-003">
                    <span className="riderridermarketplace__text-002">
                      #{offer.orderNumber}
                    </span>
                    <span className="riderridermarketplace__text-003">
                      ₹{offer.orderTotal} ({offer.paymentMethod.toUpperCase()})
                    </span>
                  </div>
                </div>

                {/* Pickup & Drop Points */}
                <div className="riderridermarketplace__container-004">
                  {/* Store Pickup */}
                  <div className="riderridermarketplace__layout-006">
                    <span className="riderridermarketplace__status-badge-001" />
                    <div className="riderridermarketplace__container-005">
                      <p className="riderridermarketplace__copy-002">
                        {offer.shopName}
                      </p>
                      <p className="riderridermarketplace__copy-003">{offer.shopAddress}</p>
                    </div>
                    <span className="riderridermarketplace__text-004">
                      {offer.pickupDistanceKm == null ? "Use navigation" : `${offer.pickupDistanceKm} km`}
                    </span>
                  </div>

                  {/* Customer Drop */}
                  <div className="riderridermarketplace__layout-006">
                    <span className="riderridermarketplace__status-badge-002" />
                    <div className="riderridermarketplace__container-005">
                      <p className="riderridermarketplace__copy-002">
                        {offer.customerName}
                      </p>
                      <p className="riderridermarketplace__copy-003">{offer.customerAddress}</p>
                    </div>
                    <span className="riderridermarketplace__text-004">
                      {offer.deliveryDistanceKm} km
                    </span>
                  </div>
                </div>

                {/* Total trip metric & Actions */}
                <div className="riderridermarketplace__layout-007">
                  <div className="riderridermarketplace__layout-008">
                    <span>Trip: {offer.totalDistanceKm == null ? "Distance unavailable" : `${offer.totalDistanceKm} km`}</span>
                    <span>•</span>
                    <span>{offer.estTravelTimeMins == null ? "ETA unavailable" : `~${offer.estTravelTimeMins} mins`}</span>
                  </div>

                  <div className="riderridermarketplace__layout-009">
                    <button
                      type="button"
                      onClick={() => handleDecline(offer.id)}
                      className="riderridermarketplace__action-button-004"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      disabled={isAccepting}
                      onClick={() => handleAccept(offer.id)}
                      className="riderridermarketplace__success-button-001"
                    >
                      {isAccepting ? (
                        <RefreshCw className="riderridermarketplace__refreshcw-002" />
                      ) : (
                        <>
                          <span>Accept</span>
                          <ArrowRight className="riderridermarketplace__arrowright-001" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default RiderMarketplace;
