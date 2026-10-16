import React, { useState } from "react";
import {
  Bike,
  Store,
  MapPin,
  Phone,
  Navigation,
  CheckCircle2,
  Clock,
  Camera,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Coins,
  FileCheck,
} from "lucide-react";
import type { ActiveDelivery, DeliveryStatusStep } from "@/types/rider";
import { updateDeliveryStatus, reportDeliveryFailure } from "@/lib/riderApi";

interface RiderActiveDeliveryProps {
  delivery: ActiveDelivery | null;
  onDeliveryCompleted: (earning: number) => void;
  onRefresh: () => void;
}

export const RiderActiveDelivery: React.FC<RiderActiveDeliveryProps> = ({
  delivery,
  onDeliveryCompleted,
  onRefresh,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deliveryOtp, setDeliveryOtp] = useState("");
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [failReason, setFailReason] = useState("");
  const [proofPhotoUrl, setProofPhotoUrl] = useState<string | null>(null);

  if (!delivery) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center space-y-3">
        <div className="w-16 h-16 rounded-full bg-purple-500/10 text-purple-600 mx-auto flex items-center justify-center">
          <Bike className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-base text-slate-900 dark:text-white">
          No Active Delivery In Progress
        </h3>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          You don't have an active trip right now. Check the Marketplace tab for newly available customer orders.
        </p>
      </div>
    );
  }

  // Next status determination
  const nextStatusMap: Record<DeliveryStatusStep, { next: DeliveryStatusStep; label: string; actionText: string }> = {
    ASSIGNED: {
      next: "ACCEPTED",
      label: "Order Assigned",
      actionText: "Accept & Start Heading to Store",
    },
    ACCEPTED: {
      next: "ARRIVED_AT_PICKUP",
      label: "Heading to Store",
      actionText: "Tap when Arrived at Store",
    },
    ARRIVED_AT_PICKUP: {
      next: "PICKED_UP",
      label: "At Store / Verifying Items",
      actionText: "Confirm Order Picked Up",
    },
    PICKED_UP: {
      next: "OUT_FOR_DELIVERY",
      label: "Order Bagged & Ready",
      actionText: "Start Trip to Customer Drop",
    },
    OUT_FOR_DELIVERY: {
      next: "DELIVERED",
      label: "Heading to Customer Location",
      actionText: "Complete Delivery (Enter Customer OTP)",
    },
    DELIVERED: {
      next: "DELIVERED",
      label: "Delivered",
      actionText: "Completed",
    },
    FAILED: {
      next: "FAILED",
      label: "Failed",
      actionText: "Failed",
    },
    CANCELLED: {
      next: "CANCELLED",
      label: "Cancelled",
      actionText: "Cancelled",
    },
  };

  const stepInfo = nextStatusMap[delivery.status] || {
    next: "ACCEPTED",
    label: delivery.status,
    actionText: "Proceed",
  };

  const handleNextStep = async () => {
    setError(null);
    if (stepInfo.next === "DELIVERED") {
      setShowOtpModal(true);
      return;
    }

    setLoading(true);
    try {
      const res = await updateDeliveryStatus(delivery.order_id, stepInfo.next);
      if (res.success) {
        onRefresh();
      } else {
        setError(res.error || "Failed to update delivery status.");
      }
    } catch {
      setError("Network error updating trip status.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmOtpDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryOtp.trim()) {
      setError("Please enter the 4-digit Delivery OTP provided by customer.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await updateDeliveryStatus(
        delivery.order_id,
        "DELIVERED",
        deliveryOtp.trim(),
        proofPhotoUrl || undefined
      );
      if (res.success) {
        setShowOtpModal(false);
        onDeliveryCompleted(res.earningCredited || 45);
      } else {
        setError(res.error || "Incorrect Delivery OTP.");
      }
    } catch {
      setError("Network error verifying delivery OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleReportFailure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!failReason.trim()) return;

    setLoading(true);
    try {
      const res = await reportDeliveryFailure(delivery.order_id, failReason);
      if (res.success) {
        setShowFailModal(false);
        onRefresh();
      } else {
        setError(res.error || "Failed to submit report.");
      }
    } catch {
      setError("Error reporting failure.");
    } finally {
      setLoading(false);
    }
  };

  // Google Maps navigation links
  const targetLat = delivery.isPickupPhase ? delivery.pickup_lat : delivery.delivery_lat;
  const targetLng = delivery.isPickupPhase ? delivery.pickup_lng : delivery.delivery_lng;
  const mapUrl = `https://www.google.com/maps/dir/?api=1&destination=${targetLat},${targetLng}`;

  // Contact links
  const phoneToCall = delivery.isPickupPhase ? delivery.shop_phone : delivery.customer_phone;

  return (
    <div className="space-y-4 pb-20">
      {/* Top Status Card */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-5 shadow-xl border border-purple-500/40">
        <div className="flex items-center justify-between mb-2">
          <span className="bg-amber-400 text-slate-950 font-black text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
            <Clock className="w-3 h-3" /> {stepInfo.label}
          </span>
          <span className="font-mono font-bold text-xs text-purple-200">
            #{delivery.order_number}
          </span>
        </div>

        <div className="flex items-center justify-between mt-3">
          <div>
            <p className="text-xs text-purple-200">Next Destination</p>
            <h3 className="text-base font-bold text-white truncate max-w-[200px]">
              {delivery.isPickupPhase ? delivery.shop_name : delivery.customer_name}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-xs text-purple-200">Distance</p>
            <p className="text-lg font-black text-amber-400">
              {delivery.distanceToNextKm} km
            </p>
          </div>
        </div>

        {/* Quick Navigation & Call Controls */}
        <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-white/10">
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all border border-white/10"
          >
            <Navigation className="w-3.5 h-3.5 text-amber-400" />
            Open Google Maps
          </a>

          <a
            href={`tel:${phoneToCall}`}
            className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-700/20"
          >
            <Phone className="w-3.5 h-3.5" />
            Call {delivery.isPickupPhase ? "Store" : "Customer"}
          </a>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Store & Customer Details Cards */}
      <div className="space-y-3">
        {/* Store Card */}
        <div
          className={`p-4 rounded-3xl border transition-all ${
            delivery.isPickupPhase
              ? "bg-purple-500/5 dark:bg-purple-950/20 border-purple-500/40"
              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
          }`}
        >
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold text-xs">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Pickup Store</p>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {delivery.shop_name}
              </h4>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 pl-10">
            {delivery.shop_address}
          </p>
        </div>

        {/* Customer Drop Card */}
        <div
          className={`p-4 rounded-3xl border transition-all ${
            !delivery.isPickupPhase
              ? "bg-amber-500/5 dark:bg-amber-950/20 border-amber-500/40"
              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
          }`}
        >
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Delivery Drop</p>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {delivery.customer_name}
              </h4>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 pl-10">
            {delivery.delivery_address}
          </p>
        </div>
      </div>

      {/* Order Items Checklist */}
      {delivery.items && delivery.items.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-purple-600" />
              Order Items ({delivery.items.length})
            </h4>
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Total: ₹{delivery.total} ({delivery.payment_method})
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-48 overflow-y-auto">
            {delivery.items.map((item, idx) => (
              <div key={idx} className="py-2 flex items-center justify-between text-xs">
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  {item.quantity}x {item.product_name}
                </span>
                <span className="text-slate-500 font-semibold">
                  ₹{item.price * item.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Progression Action Button */}
      <div className="pt-2 space-y-2">
        <button
          type="button"
          onClick={handleNextStep}
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black rounded-2xl shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 text-sm transition-all transform active:scale-98"
        >
          {loading ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : (
            <>
              {stepInfo.actionText}
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowFailModal(true)}
          className="w-full py-2 text-xs text-slate-400 hover:text-red-500 font-medium transition-colors"
        >
          Having an issue? Report problem / Unable to deliver
        </button>
      </div>

      {/* MODAL: Customer Delivery OTP Verification */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl animate-scaleIn">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 mx-auto flex items-center justify-center mb-2">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Enter Delivery OTP
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Ask customer for the 4-digit Delivery OTP sent to their mobile app
              </p>
            </div>

            <form onSubmit={handleConfirmOtpDelivery} className="space-y-4">
              <div>
                <input
                  type="text"
                  maxLength={4}
                  value={deliveryOtp}
                  onChange={(e) => setDeliveryOtp(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="• • • •"
                  className="w-full py-3 text-center tracking-[0.5em] font-mono text-2xl font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white focus:outline-none focus:border-purple-600"
                  autoFocus
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowOtpModal(false)}
                  className="w-1/3 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || deliveryOtp.length !== 4}
                  className="w-2/3 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 disabled:opacity-50"
                >
                  {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Verify & Complete"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Report Issue / Delivery Failure */}
      {showFailModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Report Delivery Exception
            </h3>
            <p className="text-xs text-slate-500">
              Please select the genuine reason why this trip cannot be completed:
            </p>

            <div className="space-y-2">
              {[
                "Customer phone unreachable / not responding",
                "Customer cancelled at doorstep",
                "Store item out of stock / Store closed",
                "Wrong customer address given",
                "Vehicle breakdown / Flat tire",
              ].map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setFailReason(reason)}
                  className={`w-full p-2.5 text-left text-xs rounded-xl border transition-all ${
                    failReason === reason
                      ? "bg-purple-600 text-white border-purple-500"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFailModal(false)}
                className="w-1/2 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs"
              >
                Back to Delivery
              </button>
              <button
                type="button"
                onClick={handleReportFailure}
                disabled={loading || !failReason}
                className="w-1/2 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs disabled:opacity-50"
              >
                Submit Incident
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
