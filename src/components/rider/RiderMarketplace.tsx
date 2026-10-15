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

  const handleAccept = async (orderId: number) => {
    setError(null);
    setAcceptingId(orderId);
    try {
      const res = await acceptDeliveryOffer(orderId);
      if (res.success) {
        onOrderAccepted(orderId);
      } else {
        setError(res.error || "This delivery offer was just taken by another partner.");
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

  const visibleOffers = offers.filter((o) => !declinedIds.includes(o.id));

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            Available Orders
          </h2>
          <p className="text-xs text-slate-500">
            {visibleOffers.length} delivery offers waiting in your zone
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl hover:bg-slate-200 transition-all flex items-center gap-1.5 text-xs font-semibold"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Offline Alert */}
      {!rider.is_online && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
          <span>You are currently OFFLINE. Toggle online on Dashboard to receive live alerts.</span>
        </div>
      )}

      {/* Offers List */}
      {visibleOffers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-purple-500/10 text-purple-600 mx-auto flex items-center justify-center">
            <Bike className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            No Deliveries in Your Immediate Area
          </h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Stay online and close to commercial market hubs in Morena. New orders appear automatically as customers checkout!
          </p>
          <button
            onClick={onRefresh}
            className="px-5 py-2.5 bg-purple-600 text-white font-bold rounded-xl text-xs hover:bg-purple-500 transition-all shadow-md shadow-purple-600/20"
          >
            Check for New Orders
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOffers.map((offer) => {
            const isAccepting = acceptingId === offer.id;
            return (
              <div
                key={offer.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3 hover:border-purple-500/50 transition-all"
              >
                {/* Top Row: Payout & Order Number */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-emerald-600 dark:text-emerald-400 font-black text-sm">
                    <Coins className="w-4 h-4" />
                    <span>₹{offer.payoutAmount} Payout</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-mono text-slate-400 font-bold">
                      #{offer.orderNumber}
                    </span>
                    <p className="text-[10px] text-slate-500 font-medium">
                      Order: ₹{offer.orderTotal} ({offer.paymentMethod})
                    </p>
                  </div>
                </div>

                {/* Pickup & Drop Points */}
                <div className="space-y-2.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                  {/* Pickup */}
                  <div className="flex items-start gap-2.5 text-xs">
                    <div className="w-6 h-6 rounded-full bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Store className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-slate-900 dark:text-white truncate">
                          {offer.shopName}
                        </p>
                        <span className="text-[10px] text-slate-500 font-semibold shrink-0">
                          {offer.pickupDistanceKm} km away
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {offer.shopAddress}
                      </p>
                    </div>
                  </div>

                  {/* Drop */}
                  <div className="flex items-start gap-2.5 text-xs">
                    <div className="w-6 h-6 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-slate-900 dark:text-white truncate">
                          Drop: {offer.customerName}
                        </p>
                        <span className="text-[10px] text-slate-500 font-semibold shrink-0">
                          ~{offer.estTravelTimeMins} mins
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {offer.customerAddress}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleDecline(offer.id)}
                    disabled={isAccepting}
                    className="w-1/3 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-400 font-bold rounded-xl text-xs transition-all"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAccept(offer.id)}
                    disabled={isAccepting}
                    className="w-2/3 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all transform active:scale-98"
                  >
                    {isAccepting ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Accept Delivery
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
