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
    <div className="max-w-md mx-auto px-4 py-3 w-full space-y-4 pb-20">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] text-purple-600 dark:text-purple-400 font-extrabold uppercase tracking-wider block">
            Delivery Marketplace
          </span>
          <h2 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
            Available Orders ({visibleOffers.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 transition-all flex items-center gap-1.5 text-xs font-bold"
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
        <div className="p-3 bg-amber-500/15 border border-amber-500/30 rounded-2xl flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
          <span>You are currently OFFLINE. Switch online on Dashboard to auto-receive dispatches.</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-center font-bold">
        {[
          { id: "all", label: "All Orders" },
          { id: "high_payout", label: "Highest Pay" },
          { id: "nearby", label: "Nearest Store" },
        ].map((f) => (
          <button
            type="button"
            key={f.id}
            onClick={() => setFilterMode(f.id as any)}
            className={`py-1.5 rounded-xl transition-all ${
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
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-4 shadow-sm">
          {/* Radar animation for Hex Zone */}
          <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-purple-500/20 animate-ping pointer-events-none" />
            <div className="w-14 h-14 rounded-full bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <Hexagon className="w-7 h-7" />
            </div>
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Scanning Sector for Customer Orders
            </h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
              Active in Morena Commercial Zone. When customers checkout on MohallaShop, instant delivery offers will appear here!
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-purple-600/20 inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Scan for New Orders
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOffers.map((offer) => {
            const isAccepting = acceptingId === offer.id;
            return (
              <div
                key={offer.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm space-y-3 hover:border-purple-500/40 transition-all"
              >
                {/* Top Row: Payout & Order Number */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-xl text-emerald-600 dark:text-emerald-400 font-black text-sm">
                    <Coins className="w-4 h-4" />
                    <span>₹{offer.payoutAmount} Payout</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-mono text-slate-400 font-bold block">
                      #{offer.orderNumber}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      ₹{offer.orderTotal} ({offer.paymentMethod.toUpperCase()})
                    </span>
                  </div>
                </div>

                {/* Pickup & Drop Points */}
                <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                  {/* Store Pickup */}
                  <div className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500 mt-1 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 dark:text-white truncate">
                        {offer.shopName}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{offer.shopAddress}</p>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                      {offer.pickupDistanceKm} km
                    </span>
                  </div>

                  {/* Customer Drop */}
                  <div className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 dark:text-white truncate">
                        {offer.customerName}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{offer.customerAddress}</p>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                      {offer.deliveryDistanceKm} km
                    </span>
                  </div>
                </div>

                {/* Total trip metric & Actions */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 font-semibold">
                    <span>Trip: {offer.totalDistanceKm} km</span>
                    <span>•</span>
                    <span>~{offer.estTravelTimeMins} mins</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDecline(offer.id)}
                      className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-400 font-bold rounded-xl text-xs"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      disabled={isAccepting}
                      onClick={() => handleAccept(offer.id)}
                      className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-white font-extrabold rounded-xl text-xs flex items-center gap-1 shadow-sm transition-all transform active:scale-95"
                    >
                      {isAccepting ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <span>Accept</span>
                          <ArrowRight className="w-3 h-3" />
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
