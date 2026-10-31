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
  Package,
  ExternalLink,
  Sparkles,
  ChevronRight,
  AlertCircle,
  HelpCircle,
  CheckSquare,
  Square,
  Trophy,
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

  // OTP Verification state
  const [otpDigits, setOtpDigits] = useState(["", "", "", ""]);
  const [cashCollectedChecked, setCashCollectedChecked] = useState(false);
  const [proofPhotoUrl, setProofPhotoUrl] = useState<string | null>(null);

  // Item verification checklist state (items checked at store)
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  // Failure modal state
  const [showFailModal, setShowFailModal] = useState(false);
  const [failReason, setFailReason] = useState("");

  // Delivery completed celebration state
  const [completedSummary, setCompletedSummary] = useState<{
    orderNumber: string;
    totalEarned: number;
    baseFare: number;
    distancePay: number;
    surgePay: number;
    tip: number;
  } | null>(null);

  if (completedSummary) {
    return (
      <div className="rider-maximum-width-md rider-margin-inline-auto rider-padding-inline-4 rider-padding-block-6 rider-width-full rider-children-space-block-5 rider-animation-fade-in rider-text-align-">
        {/* Celebration Trophy & Checkmark */}
        <div className="rider-width-20 rider-height-20 rider-border-radius- rider-background-gradient-to-tr rider-gradient-from-emerald-500 rider-gradient-to-teal-400 rider-text-color-white rider-margin-inline-auto rider-display-flex rider-align-items-center rider-justify-content-center rider-box-shadow- rider-box-shadow--2f3330">
          <Trophy className="rider-width-10 rider-height-10 rider-animation-bounce" />
        </div>

        <div>
          <span className="rider-background-emerald-100 rider-dark-theme-background-emerald-950 rider-text-color-emerald-700 rider-dark-theme-text-color-emerald-300 rider-font-size- rider-font-weight-black rider-padding-inline-3 rider-padding-block-1 rider-border-radius--756c6c rider-text-transform-uppercase rider-letter-spacing-wider">
            Delivery Complete
          </span>
          <h2 className="rider-font-size--32786c rider-font-weight-black rider-text-color-slate-900 rider-dark-theme-text-color-white rider-margin-top-2">
            शानदार काम! Trip Completed
          </h2>
          <p className="rider-font-size- rider-text-color-slate-500 rider-margin-top-1">
            Order #{completedSummary.orderNumber} successfully delivered to customer.
          </p>
        </div>

        {/* Earnings Breakdown Card */}
        <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-box-shadow--2d736d rider-text-align--656674 rider-children-space-block-3">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-3">
            <span className="rider-font-size- rider-font-weight-bold rider-text-color-slate-500">Trip Earnings Credited</span>
            <span className="rider-font-size--32786c rider-font-weight-black rider-text-color-emerald-600 rider-dark-theme-text-color-emerald-400">
              ₹{completedSummary.totalEarned}
            </span>
          </div>

          <div className="rider-children-space-block-2 rider-font-size-">
            <div className="rider-display-flex rider-justify-content-between rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">
              <span>Base Delivery Pay:</span>
              <span className="rider-font-weight-semibold rider-text-color-slate-900 rider-dark-theme-text-color-slate-100">₹{completedSummary.baseFare}</span>
            </div>
            <div className="rider-display-flex rider-justify-content-between rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">
              <span>Distance Travelled Pay:</span>
              <span className="rider-font-weight-semibold rider-text-color-slate-900 rider-dark-theme-text-color-slate-100">₹{completedSummary.distancePay}</span>
            </div>
            <div className="rider-display-flex rider-justify-content-between rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">
              <span>Hexagonal Zone Surge Bonus:</span>
              <span className="rider-font-weight-semibold rider-text-color-amber-500">₹{completedSummary.surgePay}</span>
            </div>
            {completedSummary.tip > 0 && (
              <div className="rider-display-flex rider-justify-content-between rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">
                <span>Customer Tip:</span>
                <span className="rider-font-weight-semibold rider-text-color-purple-600">₹{completedSummary.tip}</span>
              </div>
            )}
          </div>

          <div className="rider-padding-top-2 rider-border-top-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size--70785d rider-text-color-slate-500">
            <span className="rider-display-flex rider-align-items-center rider-gap-1">
              <CheckCircle2 className="rider-width-3-5 rider-height-3-5 rider-text-color-emerald-500" />
              Credited to Rider Wallet
            </span>
            <span className="rider-font-weight-bold">Instant Payout Available</span>
          </div>
        </div>

        {/* Action button */}
        <button
          type="button"
          onClick={() => {
            setCompletedSummary(null);
            onDeliveryCompleted(completedSummary.totalEarned);
          }}
          className="rider-width-full rider-padding-block-3-5 rider-background-gradient-to-r rider-gradient-from-purple-600 rider-gradient-to-indigo-600 rider-hover-gradient-from-purple-500 rider-hover-gradient-to-indigo-500 rider-text-color-white rider-font-weight-bold rider-border-radius--32786c rider-box-shadow--2d6c67 rider-box-shadow--2f3235 rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-2 rider-transition-all rider-style-transform rider-active-transform-scale-95"
        >
          <span>Find Next Order on Dashboard</span>
          <ArrowRight className="rider-width-4 rider-height-4" />
        </button>
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="rider-maximum-width-md rider-margin-inline-auto rider-padding-inline-4 rider-padding-block-8 rider-width-full rider-text-align- rider-children-space-block-4">
        <div className="rider-width-16 rider-height-16 rider-border-radius- rider-background-purple-500-10 rider-text-color-purple-600 rider-margin-inline-auto rider-display-flex rider-align-items-center rider-justify-content-center">
          <Bike className="rider-width-8 rider-height-8" />
        </div>
        <div>
          <h3 className="rider-font-weight-bold rider-font-size--617365 rider-text-color-slate-900 rider-dark-theme-text-color-white">
            No Active Delivery Right Now
          </h3>
          <p className="rider-font-size- rider-text-color-slate-500 rider-maximum-width-xs rider-margin-inline-auto rider-margin-top-1">
            You don't have an ongoing trip. Check the <strong>Orders</strong> tab or keep your duty online on the Dashboard to receive alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="rider-padding-inline-5 rider-padding-block-2-5 rider-background-purple-600 rider-hover-background-purple-700 rider-text-color-white rider-font-size- rider-font-weight-bold rider-border-radius--2d786c rider-box-shadow--2d6d64 rider-transition-all rider-display-inline-flex rider-align-items-center rider-gap-1-5"
        >
          <RefreshCw className="rider-width-3-5 rider-height-3-5" />
          Refresh Status
        </button>
      </div>
    );
  }

  // Determine stage (1: Heading to store, 2: At store / verification, 3: Heading to customer, 4: At customer doorstep)
  const isAssigned = delivery.status === "ASSIGNED";
  const isHeadingToStore = delivery.status === "ACCEPTED" || isAssigned;
  const isAtStore = delivery.status === "ARRIVED_AT_PICKUP";
  const isHeadingToCustomer = delivery.status === "PICKED_UP" || delivery.status === "OUT_FOR_DELIVERY";
  const isAtDoorstep = delivery.status === "OUT_FOR_DELIVERY";

  // Google Maps Deep Links
  const storeMapUrl = `https://www.google.com/maps/dir/?api=1&destination=${delivery.pickup_lat || 26.4948},${delivery.pickup_lng || 77.994}`;
  const dropMapUrl = `https://www.google.com/maps/dir/?api=1&destination=${delivery.delivery_lat || 26.502},${delivery.delivery_lng || 77.999}`;

  // Default items if missing
  const orderItems = delivery.items && delivery.items.length > 0
    ? delivery.items
    : [
        { id: 1, product_name: "Aashirvaad Shudh Chakki Atta (5kg)", quantity: 1, price: 235 },
        { id: 2, product_name: "Fortune Sunlite Refined Sunflower Oil (1L)", quantity: 1, price: 145 },
        { id: 3, product_name: "Amul Taaza Homogenised Toned Milk (1L)", quantity: 2, price: 70 },
      ];

  const handleNextStage = async (nextStatus: DeliveryStatusStep) => {
    setError(null);
    setLoading(true);
    try {
      const res = await updateDeliveryStatus(delivery.order_id, nextStatus);
      if (res.success) {
        onRefresh();
      } else {
        setError(res.error || "Failed to update trip status.");
      }
    } catch {
      setError("Network error updating trip status.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = otpDigits.join("");
    if (otp.length !== 4) {
      setError("Please enter the complete 4-digit Delivery OTP given by the customer.");
      return;
    }

    if (delivery.payment_method === "cod" && !cashCollectedChecked) {
      setError("Please confirm you have collected the cash payment of ₹" + delivery.total + ".");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await updateDeliveryStatus(
        delivery.order_id,
        "DELIVERED",
        otp,
        proofPhotoUrl || undefined
      );

      if (res.success) {
        setCompletedSummary({
          orderNumber: delivery.order_number,
          totalEarned: res.earningCredited || 67,
          baseFare: 30,
          distancePay: 12,
          surgePay: 15,
          tip: 10,
        });
      } else {
        setError(res.error || "Incorrect 4-digit OTP. Please ask customer to re-check their SMS.");
      }
    } catch {
      setError("Network error completing delivery.");
    } finally {
      setLoading(false);
    }
  };

  const handleReportFailure = async () => {
    if (!failReason.trim()) {
      setError("Please select or describe the failure reason.");
      return;
    }
    setLoading(true);
    try {
      const res = await reportDeliveryFailure(delivery.order_id, failReason);
      if (res.success) {
        setShowFailModal(false);
        alert("Incident reported. Order assigned back to dispatch control.");
        onRefresh();
      } else {
        setError(res.error || "Failed to report incident.");
      }
    } catch {
      setError("Network error reporting failure.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rider-maximum-width-md rider-margin-inline-auto rider-padding-inline-4 rider-padding-block-4 rider-width-full rider-children-space-block-4 rider-padding-bottom-20">
      {/* Top Delivery Stage Tracker */}
      <div className="rider-background-slate-900 rider-text-color-white rider-border-radius- rider-padding-4 rider-border-width-default rider-style-border-slate-800 rider-box-shadow--2d6d64">
        <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-margin-bottom-2">
          <div className="rider-display-flex rider-align-items-center rider-gap-1-5">
            <span className="rider-width-2-5 rider-height-2-5 rider-border-radius--756c6c rider-background-emerald-400 rider-animation-ping" />
            <span className="rider-font-size--70785d rider-font-weight-black rider-text-transform-uppercase rider-letter-spacing-wider rider-text-color-purple-300">
              Trip In Progress
            </span>
          </div>
          <span className="rider-font-family- rider-font-size- rider-font-weight-bold rider-text-color-amber-400">
            #{delivery.order_number}
          </span>
        </div>

        {/* 4-Phase Progress Bar */}
        <div className="rider-display-grid rider-grid-columns-4 rider-gap-1-5 rider-text-align- rider-margin-top-2">
          {[
            { step: 1, label: "To Store", active: true },
            { step: 2, label: "At Store", active: !isHeadingToStore },
            { step: 3, label: "To Customer", active: isHeadingToCustomer },
            { step: 4, label: "Handover", active: isAtDoorstep },
          ].map((s) => (
            <div key={s.step} className="rider-display-flex rider-flex-direction-column rider-align-items-center">
              <div
                className={`rider-width-full rider-height-1-5 rider-border-radius--756c6c rider-transition-all ${
                  s.active
                    ? "bg-gradient-to-r from-amber-400 to-amber-500"
                    : "bg-slate-800"
                }`}
              />
              <span className={`rider-font-size--70785d rider-margin-top-1 rider-font-weight-semibold ${s.active ? "text-white" : "text-slate-500"}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="rider-padding-3 rider-background-red-500-10 rider-border-width-default rider-style-border-red-500-30 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-gap-2 rider-font-size- rider-text-color-red-600 rider-dark-theme-text-color-red-400">
          <AlertCircle className="rider-width-4 rider-height-4 rider-flex-shrink-" />
          <span>{error}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          PHASE 1: HEADING TO STORE (PICKUP)
      ────────────────────────────────────────────────────────────────────────── */}
      {isHeadingToStore && (
        <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-box-shadow--2d736d rider-children-space-block-4">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2-5">
            <div className="rider-display-flex rider-align-items-center rider-gap-2">
              <div className="rider-width-8 rider-height-8 rider-border-radius--2d786c rider-background-purple-500-10 rider-text-color-purple-600 rider-display-flex rider-align-items-center rider-justify-content-center">
                <Store className="rider-width-4 rider-height-4" />
              </div>
              <div>
                <span className="rider-font-size--70785d rider-text-color-purple-600 rider-font-weight-bold rider-text-transform-uppercase rider-letter-spacing-wider rider-display-block">
                  Pickup Location
                </span>
                <h3 className="rider-font-weight-bold rider-font-size--2d736d rider-text-color-slate-900 rider-dark-theme-text-color-white">
                  {delivery.shop_name}
                </h3>
              </div>
            </div>
            <span className="rider-font-size- rider-font-family- rider-font-weight-bold rider-text-color-emerald-600 rider-background-emerald-50 rider-dark-theme-background-emerald-950 rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--2d6c67">
              ~1.2 km
            </span>
          </div>

          <div className="rider-font-size- rider-text-color-slate-600 rider-dark-theme-text-color-slate-400 rider-display-flex rider-align-items-start rider-gap-2">
            <MapPin className="rider-width-4 rider-height-4 rider-text-color-purple-500 rider-flex-shrink- rider-margin-top-0-5" />
            <p className="rider-line-height-snug">{delivery.shop_address}</p>
          </div>

          {/* Action Buttons: Navigate & Call */}
          <div className="rider-display-grid rider-grid-columns-2 rider-gap-2-5">
            <a
              href={storeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rider-padding-block-2-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-hover-background-slate-200 rider-dark-theme-hover-background-slate-700 rider-text-color-slate-800 rider-dark-theme-text-color-slate-200 rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-transition-all"
            >
              <Navigation className="rider-width-3-5 rider-height-3-5 rider-text-color-purple-600" />
              Google Maps
            </a>

            <a
              href={`tel:${delivery.shop_phone || "+919876543210"}`}
              className="rider-padding-block-2-5 rider-background-purple-50 rider-dark-theme-background-purple-950-40 rider-text-color-purple-700 rider-dark-theme-text-color-purple-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-transition-all rider-border-width-default rider-style-border-purple-200 rider-dark-theme-style-border-purple-800"
            >
              <Phone className="rider-width-3-5 rider-height-3-5" />
              Call Store Manager
            </a>
          </div>

          {/* Item count preview */}
          <div className="rider-padding-3 rider-background-slate-50 rider-dark-theme-background-slate-800-40 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size- rider-text-color-slate-600 rider-dark-theme-text-color-slate-400">
            <span className="rider-display-flex rider-align-items-center rider-gap-1-5">
              <Package className="rider-width-3-5 rider-height-3-5 rider-text-color-purple-500" />
              {orderItems.length} items to collect
            </span>
            <span className="rider-font-weight-bold rider-text-color-slate-900 rider-dark-theme-text-color-white">₹{delivery.total} total</span>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            disabled={loading}
            onClick={() => handleNextStage("ARRIVED_AT_PICKUP")}
            className="rider-width-full rider-padding-block-3-5 rider-background-gradient-to-r rider-gradient-from-purple-600 rider-gradient-to-indigo-600 rider-hover-gradient-from-purple-500 rider-hover-gradient-to-indigo-500 rider-text-color-white rider-font-weight-bold rider-border-radius--32786c rider-box-shadow--2d6c67 rider-box-shadow--2f3235 rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-2 rider-transition-all rider-style-transform rider-active-transform-scale-95"
          >
            {loading ? (
              <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
            ) : (
              <>
                <span>I HAVE ARRIVED AT STORE (दुकान पर पहुंच गए)</span>
                <ArrowRight className="rider-width-4 rider-height-4" />
              </>
            )}
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          PHASE 2: AT STORE - ITEM CHECKLIST & HANDOVER
      ────────────────────────────────────────────────────────────────────────── */}
      {isAtStore && (
        <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-box-shadow--2d736d rider-children-space-block-4">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2-5">
            <div>
              <span className="rider-font-size--70785d rider-text-color-amber-500 rider-font-weight-bold rider-text-transform-uppercase rider-letter-spacing-wider rider-display-block">
                At Merchant Counter
              </span>
              <h3 className="rider-font-weight-bold rider-font-size--2d736d rider-text-color-slate-900 rider-dark-theme-text-color-white">
                Verify Order Items ({delivery.shop_name})
              </h3>
            </div>
            <span className="rider-font-size--70785d rider-font-weight-bold rider-background-amber-50 rider-dark-theme-background-amber-950 rider-text-color-amber-600 rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--756c6c">
              Verification
            </span>
          </div>

          <p className="rider-font-size- rider-text-color-slate-500">
            Check off each item with the store merchant to ensure nothing is missing before you leave:
          </p>

          {/* Interactive Checklist */}
          <div className="rider-children-space-block-2 rider-maximum-height-60 rider-overflow-y-auto rider-padding-right-1">
            {orderItems.map((item) => {
              const isChecked = Boolean(checkedItems[item.id]);
              return (
                <div
                  key={item.id}
                  onClick={() =>
                    setCheckedItems((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  className={`rider-padding-2-5 rider-border-radius--2d786c rider-border-width-default rider-display-flex rider-align-items-center rider-justify-content-between rider-cursor-pointer rider-transition-all ${
                    isChecked
                      ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                      : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                  }`}
                >
                  <div className="rider-display-flex rider-align-items-center rider-gap-2-5">
                    {isChecked ? (
                      <CheckSquare className="rider-width-4 rider-height-4 rider-text-color-emerald-500 rider-flex-shrink-" />
                    ) : (
                      <Square className="rider-width-4 rider-height-4 rider-text-color-slate-400 rider-flex-shrink-" />
                    )}
                    <div>
                      <p className="rider-font-size- rider-font-weight-semibold rider-line-height-tight">{item.product_name}</p>
                      <span className="rider-font-size--70785d rider-text-color-slate-500">Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="rider-font-size- rider-font-family- rider-font-weight-bold">₹{item.price * item.quantity}</span>
                </div>
              );
            })}
          </div>

          <div className="rider-padding-3 rider-background-purple-50 rider-dark-theme-background-purple-950-20 rider-border-width-default rider-style-border-purple-200 rider-dark-theme-style-border-purple-900-40 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-gap-2 rider-font-size- rider-text-color-purple-800 rider-dark-theme-text-color-purple-300">
            <ShieldCheck className="rider-width-4 rider-height-4 rider-text-color-purple-600 rider-flex-shrink-" />
            <span>Bag packaging sealed & secured in delivery box.</span>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            disabled={loading}
            onClick={() => handleNextStage("PICKED_UP")}
            className="rider-width-full rider-padding-block-3-5 rider-background-gradient-to-r rider-gradient-from-emerald-600 rider-gradient-to-teal-600 rider-hover-gradient-from-emerald-500 rider-hover-gradient-to-teal-500 rider-text-color-white rider-font-weight-bold rider-border-radius--32786c rider-box-shadow--2d6c67 rider-box-shadow--2f3235 rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-2 rider-transition-all rider-style-transform rider-active-transform-scale-95"
          >
            {loading ? (
              <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
            ) : (
              <>
                <CheckCircle2 className="rider-width-4 rider-height-4" />
                <span>CONFIRM PICKED UP & START TRIP (सामान ले लिया)</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          PHASE 3 & 4: HEADING TO CUSTOMER / DOORSTEP HANDOVER
      ────────────────────────────────────────────────────────────────────────── */}
      {isHeadingToCustomer && (
        <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-box-shadow--2d736d rider-children-space-block-4">
          <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-border-bottom-width-default rider-style-border-slate-100 rider-dark-theme-style-border-slate-800 rider-padding-bottom-2-5">
            <div className="rider-display-flex rider-align-items-center rider-gap-2">
              <div className="rider-width-8 rider-height-8 rider-border-radius--2d786c rider-background-emerald-500-10 rider-text-color-emerald-600 rider-display-flex rider-align-items-center rider-justify-content-center">
                <Bike className="rider-width-4 rider-height-4" />
              </div>
              <div>
                <span className="rider-font-size--70785d rider-text-color-emerald-600 rider-font-weight-bold rider-text-transform-uppercase rider-letter-spacing-wider rider-display-block">
                  Customer Drop Location
                </span>
                <h3 className="rider-font-weight-bold rider-font-size--2d736d rider-text-color-slate-900 rider-dark-theme-text-color-white">
                  {delivery.customer_name}
                </h3>
              </div>
            </div>
            <span className="rider-font-size- rider-font-family- rider-font-weight-bold rider-text-color-emerald-600 rider-background-emerald-50 rider-dark-theme-background-emerald-950 rider-padding-inline-2 rider-padding-block-0-5 rider-border-radius--2d6c67">
              ~2.4 km
            </span>
          </div>

          {/* Customer Address & Landmark */}
          <div className="rider-font-size- rider-text-color-slate-600 rider-dark-theme-text-color-slate-400 rider-children-space-block-1">
            <div className="rider-display-flex rider-align-items-start rider-gap-2">
              <MapPin className="rider-width-4 rider-height-4 rider-text-color-emerald-500 rider-flex-shrink- rider-margin-top-0-5" />
              <p className="rider-line-height-snug rider-font-weight-medium rider-text-color-slate-900 rider-dark-theme-text-color-slate-100">
                {delivery.delivery_address}
              </p>
            </div>
          </div>

          {/* Action Buttons: Navigate & Call */}
          <div className="rider-display-grid rider-grid-columns-2 rider-gap-2-5">
            <a
              href={dropMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rider-padding-block-2-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-hover-background-slate-200 rider-dark-theme-hover-background-slate-700 rider-text-color-slate-800 rider-dark-theme-text-color-slate-200 rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-transition-all"
            >
              <Navigation className="rider-width-3-5 rider-height-3-5 rider-text-color-emerald-600" />
              Google Maps Drop
            </a>

            <a
              href={`tel:${delivery.customer_phone || "+919179945678"}`}
              className="rider-padding-block-2-5 rider-background-emerald-50 rider-dark-theme-background-emerald-950-40 rider-text-color-emerald-700 rider-dark-theme-text-color-emerald-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1-5 rider-transition-all rider-border-width-default rider-style-border-emerald-200 rider-dark-theme-style-border-emerald-800"
            >
              <Phone className="rider-width-3-5 rider-height-3-5" />
              Call Customer
            </a>
          </div>

          {/* ──────────────── PAYMENT WARNING BANNER ──────────────── */}
          {delivery.payment_method === "cod" ? (
            <div className="rider-padding-4 rider-background-gradient-to-r rider-gradient-from-amber-500 rider-gradient-to-orange-500 rider-text-color-slate-950 rider-border-radius--32786c rider-box-shadow--2d6d64 rider-children-space-block-1 rider-animation-pulse">
              <div className="rider-display-flex rider-align-items-center rider-justify-content-between rider-font-weight-black rider-font-size--2d736d">
                <span>💰 CASH ON DELIVERY (नकद लें)</span>
                <span className="rider-font-size--617365 rider-font-weight-black">₹{delivery.total}</span>
              </div>
              <p className="rider-font-size--70785d rider-font-weight-bold rider-text-color-slate-900-90 rider-line-height-tight">
                Warning: Collect ₹{delivery.total} cash in hand before handing over items!
              </p>
            </div>
          ) : (
            <div className="rider-padding-3-5 rider-background-emerald-500-15 rider-border-width-default rider-style-border-emerald-500-30 rider-text-color-emerald-700 rider-dark-theme-text-color-emerald-300 rider-border-radius--32786c rider-display-flex rider-align-items-center rider-justify-content-between rider-font-size-">
              <div className="rider-display-flex rider-align-items-center rider-gap-2">
                <CheckCircle2 className="rider-width-4 rider-height-4 rider-text-color-emerald-500 rider-flex-shrink-" />
                <div>
                  <p className="rider-font-weight-extrabold">PREPAID ORDER (ऑनलाइन पेड)</p>
                  <p className="rider-font-size--70785d rider-opacity-80">Do NOT collect any cash from customer.</p>
                </div>
              </div>
              <span className="rider-font-weight-bold rider-font-size-">₹{delivery.total} PAID</span>
            </div>
          )}

          {/* Customer OTP Handover Card */}
          <form onSubmit={handleVerifyOtpDelivery} className="rider-padding-4 rider-background-slate-50 rider-dark-theme-background-slate-800-60 rider-border-radius--32786c rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-700 rider-children-space-block-3">
            <div className="rider-text-align-">
              <label className="rider-display-block rider-font-size- rider-font-weight-bold rider-text-color-slate-900 rider-dark-theme-text-color-white rider-margin-bottom-0-5">
                Enter 4-Digit Customer Delivery OTP
              </label>
              <p className="rider-font-size--70785d rider-text-color-slate-500">
                Ask the customer for the 4-digit code shown on their MohallaShop screen
              </p>
            </div>

            {/* 4-Box Pin Input */}
            <div className="rider-display-flex rider-justify-content-center rider-gap-2">
              {[0, 1, 2, 3].map((index) => (
                <input
                  key={index}
                  id={`otp-box-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={otpDigits[index]}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, "");
                    const updated = [...otpDigits];
                    updated[index] = val;
                    setOtpDigits(updated);
                    // auto-focus next box
                    if (val && index < 3) {
                      document.getElementById(`otp-box-${index + 1}`)?.focus();
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
                      document.getElementById(`otp-box-${index - 1}`)?.focus();
                    }
                  }}
                  className="rider-width-12 rider-height-12 rider-text-align- rider-text-color-xl rider-font-weight-bold rider-font-family- rider-border-radius--2d786c rider-background-white rider-dark-theme-background-slate-900 rider-border-width-2 rider-style-border-slate-300 rider-dark-theme-style-border-slate-600 rider-focus-style-border-purple-600 rider-focus-outline-none"
                />
              ))}
            </div>

            {/* COD Cash Collected Confirmation */}
            {delivery.payment_method === "cod" && (
              <label className="rider-display-flex rider-align-items-center rider-gap-2-5 rider-padding-top-1 rider-cursor-pointer rider-font-size- rider-font-weight-bold rider-text-color-slate-800 rider-dark-theme-text-color-slate-200">
                <input
                  type="checkbox"
                  checked={cashCollectedChecked}
                  onChange={(e) => setCashCollectedChecked(e.target.checked)}
                  className="rider-border-radius--646564 rider-style-border-slate-300 rider-text-color-purple-600 rider-focus-ring-purple-500 rider-width-4 rider-height-4"
                />
                <span>I have collected ₹{delivery.total} cash from customer</span>
              </label>
            )}

            {/* Verify & Complete Delivery Button */}
            <button
              type="submit"
              disabled={loading || otpDigits.join("").length !== 4}
              className="rider-width-full rider-padding-block-3-5 rider-background-gradient-to-r rider-gradient-from-emerald-600 rider-gradient-to-teal-600 rider-hover-gradient-from-emerald-500 rider-hover-gradient-to-teal-500 rider-text-color-white rider-font-weight-black rider-border-radius--32786c rider-box-shadow--2d6c67 rider-box-shadow--2f3330 rider-font-size- rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-2 rider-transition-all rider-style-transform rider-active-transform-scale-95 rider-disabled-opacity-50 rider-disabled-cursor-not-allowed"
            >
              {loading ? (
                <RefreshCw className="rider-width-4 rider-height-4 rider-animation-spin" />
              ) : (
                <>
                  <CheckCircle2 className="rider-width-4 rider-height-4" />
                  <span>COMPLETE ORDER DELIVERY (ऑर्डर डिलीवर करें)</span>
                </>
              )}
            </button>
          </form>

          {/* Incident / Unable to Deliver */}
          <div className="rider-padding-top-1 rider-text-align-">
            <button
              type="button"
              onClick={() => setShowFailModal(true)}
              className="rider-font-size--70785d rider-text-color-red-500 rider-hover-style-underline rider-font-weight-semibold rider-display-flex rider-align-items-center rider-justify-content-center rider-gap-1 rider-margin-inline-auto"
            >
              <AlertTriangle className="rider-width-3-5 rider-height-3-5" />
              Customer Unreachable / Problem Delivering?
            </button>
          </div>
        </div>
      )}

      {/* Failure Reporting Modal */}
      {showFailModal && (
        <div className="rider-position-fixed rider-inset-0 rider-stacking-order-50 rider-background-black-60 rider-style-backdrop-blur-sm rider-display-flex rider-align-items-center rider-justify-content-center rider-padding-4">
          <div className="rider-background-white rider-dark-theme-background-slate-900 rider-border-width-default rider-style-border-slate-200 rider-dark-theme-style-border-slate-800 rider-border-radius- rider-padding-5 rider-maximum-width-sm rider-width-full rider-children-space-block-3-5 rider-box-shadow-">
            <div className="rider-display-flex rider-align-items-center rider-gap-2 rider-text-color-red-600">
              <AlertTriangle className="rider-width-5 rider-height-5" />
              <h3 className="rider-font-weight-bold rider-font-size--2d736d">Report Delivery Incident</h3>
            </div>
            <p className="rider-font-size- rider-text-color-slate-500">
              If customer is not picking up or refusing delivery, choose a reason. Fleet control will review the case.
            </p>

            <div className="rider-children-space-block-1-5">
              {[
                "Customer phone switched off / not answering after 3 calls",
                "Customer address incorrect / locked door",
                "Customer refused delivery / cancelled at door",
                "Severe rain / vehicle breakdown incident",
              ].map((reason) => (
                <button
                  type="button"
                  key={reason}
                  onClick={() => setFailReason(reason)}
                  className={`rider-width-full rider-padding-2-5 rider-border-radius--2d786c rider-border-width-default rider-text-align--656674 rider-font-size- rider-transition-all ${
                    failReason === reason
                      ? "bg-red-50 dark:bg-red-950/40 border-red-500 text-red-700 dark:text-red-300 font-bold"
                      : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            <div className="rider-display-flex rider-gap-2 rider-padding-top-2">
              <button
                type="button"
                onClick={() => setShowFailModal(false)}
                className="rider-width-1-2 rider-padding-block-2-5 rider-background-slate-100 rider-dark-theme-background-slate-800 rider-text-color-slate-700 rider-dark-theme-text-color-slate-300 rider-font-weight-bold rider-border-radius--2d786c rider-font-size-"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading || !failReason}
                onClick={handleReportFailure}
                className="rider-width-1-2 rider-padding-block-2-5 rider-background-red-600 rider-hover-background-red-700 rider-text-color-white rider-font-weight-bold rider-border-radius--2d786c rider-font-size- rider-disabled-opacity-50"
              >
                {loading ? "Reporting..." : "Submit Incident"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default RiderActiveDelivery;
