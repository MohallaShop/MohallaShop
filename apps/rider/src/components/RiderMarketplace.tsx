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
import type { DeliveryOffer, Rider } from "@/types/rider";
import { acceptDeliveryOffer, declineDeliveryOffer } from "@/lib/riderApi";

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
    visibleOffers = [...visibleOffers].sort((a, b) => a.totalDistanceKm - b.totalDistanceKm);
  }

  return (
    <div className="rider-maximum-width-md rider-margin-inline-auto rider-padding-inline-4 rider-padding-block-3 rider-width-full rider-children-space-block-4 rider-padding-bottom-20">
      {/* Top Header */}
      <div className="rider-display-flex rider-align-items-center rider-justify-content-between">
        <div>
          <span className="rider-font-size--70785d rider-text-color-purple-600 rider-dark-theme-text-color-purple-400 rider-font-weight-extrabold rider-text-transform-uppercase rider-letter-spacing-wider rider-display-block">
            Delivery Marketplace
          </span>
          <h2 className="rider-text-color-xl rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white rider-line-height-tight">
            Available Orders ({visibleOffers.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="rider-padding-2 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-border-radius--2d786c rider-hover-background-slate-200 rider-transition-all rider-display-flex rider-align-items-center rider-gap-1-5 rider-font-size- rider-font-weight-bold"
        >
          <RefreshCw className="rider-width-3-5 rider-height-3-5" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rider-padding-3 rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-30 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-gap-2 rider-font-size- rider-text-color-red-600 rider-dark-theme-text-color-red-400">
          <AlertCircle className="rider-width-4 rider-height-4 rider-flex-shrink-" />
          <span>{error}</span>
        </div>
      )}

      {/* Offline Alert */}
      {!rider.is_online && (
        <div className="rider-padding-3 rider-background-amber-500-15 rider-border-width-default rider-style-border-amber-500-30 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size- rider-text-color-amber-800 rider-dark-theme-text-color-amber-300">
          <span>You are currently OFFLINE. Switch online on Dashboard to auto-receive dispatches.</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="rider-display-grid rider-grid-columns-3 rider-gap-1-5 rider-padding-1 rider-background-slate-100 rider-dark-theme-background-slate-900 rider-border-radius--32786c rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-font-size- rider-text-align- rider-font-weight-bold">
        {[
          { id: "all", label: "All Orders" },
          { id: "high_payout", label: "Highest Pay" },
          { id: "nearby", label: "Nearest Store" },
        ].map((f) => (
          <button
            type="button"
            key={f.id}
            onClick={() => setFilterMode(f.id as any)}
            className={`rider-padding-block-1-5 rider-border-radius--2d786c rider-transition-all ${
              filterMode === f.id
                ? "bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-sm"
                : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Offers List */}
      {visibleOffers.length === 0 ? (
        <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-8 rider-text-align- rider-children-space-block-4 rider-box-shadow--2d736d">
          {/* Radar animation for Hex Zone */}
          <div className="rider-position-relative rider-width-16 rider-height-16 rider-margin-inline-auto rider-display-flex rider-align-items-center rider-justify-content-center">
            <div className="rider-position-absolute rider-inset-0 rider-border-radius--756c6c rider-background-purple-500-20 rider-animation-ping rider-pointer-events-none" />
            <div className="rider-width-14 rider-height-14 rider-border-radius--756c6c rider-background-purple-500-10 rider-text-color-purple-600 rider-display-flex rider-align-items-center rider-justify-content-center">
              <Hexagon className="rider-width-7 rider-height-7" />
            </div>
          </div>
          <div>
            <h3 className="rider-font-weight-bold rider-font-size--617365 rider-text-color-slate-900 rider-dark-theme-text-color-white">
              Scanning Sector for Customer Orders
            </h3>
            <p className="rider-font-size- rider-text-color-slate-500 rider-maximum-width-xs rider-margin-inline-auto rider-margin-top-1">
              Active in Morena Commercial Zone. When customers checkout on MohallaShop, instant delivery offers will appear here!
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="rider-padding-inline-5 rider-padding-block-2-5 rider-background-purple-600 rider-hover-background-purple-700 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-transition-all rider-box-shadow--2d6d64 rider-box-shadow--2f3230 rider-display-inline-flex rider-align-items-center rider-gap-1-5"
          >
            <RefreshCw className="rider-width-3-5 rider-height-3-5" />
            Scan for New Orders
          </button>
        </div>
      ) : (
        <div className="rider-children-space-block-3">
          {visibleOffers.map((offer) => {
            const isAccepting = acceptingId === offer.id;
            return (
              <div
                key={offer.id}
                className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-4 rider-box-shadow--2d736d rider-children-space-block-3 rider-hover-style-border-purple-500-40 rider-transition-all"
              >
                {/* Top Row: Payout & Order Number */}
                <div className="rider-display-flex rider-align-items-center rider-justify-content-between">
                  <div className="rider-display-flex rider-align-items-center rider-gap-1-5 rider-background-emerald-500-10 rider-border-width-default rider-style-border-emerald-500-20 rider-padding-inline-2-5 rider-padding-block-1 rider-border-radius--2d786c rider-text-color-emerald-600 rider-dark-theme-text-color-emerald-400 rider-font-weight-black rider-font-size--2d736d">
                    <Coins className="rider-width-4 rider-height-4" />
                    <span>₹{offer.payoutAmount} Payout</span>
                  </div>
                  <div className="rider-text-align--676874">
                    <span className="rider-font-size--70785d rider-font-family- rider-text-color-slate-400 rider-font-weight-bold rider-display-block">
                      #{offer.orderNumber}
                    </span>
                    <span className="rider-font-size--70785d rider-text-color-slate-500">
                      ₹{offer.orderTotal} ({offer.paymentMethod.toUpperCase()})
                    </span>
                  </div>
                </div>

                {/* Pickup & Drop Points */}
                <div className="rider-children-space-block-2 rider-padding-top-1 rider-border-top-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-font-size-">
                  {/* Store Pickup */}
                  <div className="rider-display-flex rider-align-items-start rider-gap-2">
                    <span className="rider-width-2 rider-height-2 rider-border-radius--756c6c rider-background-purple-500 rider-margin-top-1 rider-flex-shrink-" />
                    <div className="rider-flex-1 rider-minimum-width-0">
                      <p className="rider-font-weight-bold rider-text-color-slate-900 rider-dark-theme-text-color-white rider-text-truncate">
                        {offer.shopName}
                      </p>
                      <p className="rider-font-size--70785d rider-text-color-slate-500 rider-text-truncate">{offer.shopAddress}</p>
                    </div>
                    <span className="rider-font-size--70785d rider-font-weight-semibold rider-text-color-slate-500 rider-flex-shrink-">
                      {offer.pickupDistanceKm} km
                    </span>
                  </div>

                  {/* Customer Drop */}
                  <div className="rider-display-flex rider-align-items-start rider-gap-2">
                    <span className="rider-width-2 rider-height-2 rider-border-radius--756c6c rider-background-emerald-500 rider-margin-top-1 rider-flex-shrink-" />
                    <div className="rider-flex-1 rider-minimum-width-0">
                      <p className="rider-font-weight-bold rider-text-color-slate-900 rider-dark-theme-text-color-white rider-text-truncate">
                        {offer.customerName}
                      </p>
                      <p className="rider-font-size--70785d rider-text-color-slate-500 rider-text-truncate">{offer.customerAddress}</p>
                    </div>
                    <span className="rider-font-size--70785d rider-font-weight-semibold rider-text-color-slate-500 rider-flex-shrink-">
                      {offer.deliveryDistanceKm} km
                    </span>
                  </div>
                </div>

                {/* Total trip metric & Actions */}
                <div className="rider-padding-top-2 rider-border-top-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size-">
                  <div className="rider-display-flex rider-align-items-center rider-gap-2 rider-font-size--70785d rider-text-color-slate-500 rider-font-weight-semibold">
                    <span>Trip: {offer.totalDistanceKm} km</span>
                    <span>•</span>
                    <span>~{offer.estTravelTimeMins} mins</span>
                  </div>

                  <div className="rider-display-flex rider-align-items-center rider-gap-1-5">
                    <button
                      type="button"
                      onClick={() => handleDecline(offer.id)}
                      className="rider-padding-inline-2-5 rider-padding-block-1-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-hover-background-slate-200 rider-text-color-slate-600 rider-dark-theme-text-color-slate-400 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      disabled={isAccepting}
                      onClick={() => handleAccept(offer.id)}
                      className="rider-padding-inline-4 rider-padding-block-1-5 rider-background-gradient-to-r rider-gradient-from-emerald-500 rider-gradient-to-teal-600 rider-hover-gradient-from-emerald-400 rider-text-color-white rider-font-weight-extrabold rider-border-radius--2d786c rider-font-size- rider-display-flex rider-align-items-center rider-gap-1 rider-box-shadow--2d736d rider-transition-all rider-style-transform rider-active-transform-scale-95"
                    >
                      {isAccepting ? (
                        <RefreshCw className="rider-width-3-5 rider-height-3-5 rider-animation-spin" />
                      ) : (
                        <>
                          <span>Accept</span>
                          <ArrowRight className="rider-width-3 rider-height-3" />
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
