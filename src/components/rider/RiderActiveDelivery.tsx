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
      <div className="max-w-md mx-auto px-4 py-6 w-full space-y-5 animate-fade-in text-center">
        {/* Celebration Trophy & Checkmark */}
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white mx-auto flex items-center justify-center shadow-2xl shadow-emerald-500/30">
          <Trophy className="w-10 h-10 animate-bounce" />
        </div>

        <div>
          <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
            Delivery Complete
          </span>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            शानदार काम! Trip Completed
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Order #{completedSummary.orderNumber} successfully delivered to customer.
          </p>
        </div>

        {/* Earnings Breakdown Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm text-left space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="text-xs font-bold text-slate-500">Trip Earnings Credited</span>
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              ₹{completedSummary.totalEarned}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Base Delivery Pay:</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">₹{completedSummary.baseFare}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Distance Travelled Pay:</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">₹{completedSummary.distancePay}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Hexagonal Zone Surge Bonus:</span>
              <span className="font-semibold text-amber-500">₹{completedSummary.surgePay}</span>
            </div>
            {completedSummary.tip > 0 && (
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Customer Tip:</span>
                <span className="font-semibold text-purple-600">₹{completedSummary.tip}</span>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Credited to Rider Wallet
            </span>
            <span className="font-bold">Instant Payout Available</span>
          </div>
        </div>

        {/* Action button */}
        <button
          type="button"
          onClick={() => {
            setCompletedSummary(null);
            onDeliveryCompleted(completedSummary.totalEarned);
          }}
          className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-2xl shadow-lg shadow-purple-600/25 text-xs flex items-center justify-center gap-2 transition-all transform active:scale-95"
        >
          <span>Find Next Order on Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="max-w-md mx-auto px-4 py-8 w-full text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-purple-500/10 text-purple-600 mx-auto flex items-center justify-center">
          <Bike className="w-8 h-8" />
        </div>
        <div>
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            No Active Delivery Right Now
          </h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
            You don't have an ongoing trip. Check the <strong>Orders</strong> tab or keep your duty online on the Dashboard to receive alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md transition-all inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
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
    <div className="max-w-md mx-auto px-4 py-4 w-full space-y-4 pb-20">
      {/* Top Delivery Stage Tracker */}
      <div className="bg-slate-900 text-white rounded-3xl p-4 border border-slate-800 shadow-md">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[10px] font-black uppercase tracking-wider text-purple-300">
              Trip In Progress
            </span>
          </div>
          <span className="font-mono text-xs font-bold text-amber-400">
            #{delivery.order_number}
          </span>
        </div>

        {/* 4-Phase Progress Bar */}
        <div className="grid grid-cols-4 gap-1.5 text-center mt-2">
          {[
            { step: 1, label: "To Store", active: true },
            { step: 2, label: "At Store", active: !isHeadingToStore },
            { step: 3, label: "To Customer", active: isHeadingToCustomer },
            { step: 4, label: "Handover", active: isAtDoorstep },
          ].map((s) => (
            <div key={s.step} className="flex flex-col items-center">
              <div
                className={`w-full h-1.5 rounded-full transition-all ${
                  s.active
                    ? "bg-gradient-to-r from-amber-400 to-amber-500"
                    : "bg-slate-800"
                }`}
              />
              <span className={`text-[9px] mt-1 font-semibold ${s.active ? "text-white" : "text-slate-500"}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          PHASE 1: HEADING TO STORE (PICKUP)
      ────────────────────────────────────────────────────────────────────────── */}
      {isHeadingToStore && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
                <Store className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-purple-600 font-bold uppercase tracking-wider block">
                  Pickup Location
                </span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {delivery.shop_name}
                </h3>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-lg">
              ~1.2 km
            </span>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
            <MapPin className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
            <p className="leading-snug">{delivery.shop_address}</p>
          </div>

          {/* Action Buttons: Navigate & Call */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={storeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
            >
              <Navigation className="w-3.5 h-3.5 text-purple-600" />
              Google Maps
            </a>

            <a
              href={`tel:${delivery.shop_phone || "+919876543210"}`}
              className="py-2.5 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all border border-purple-200 dark:border-purple-800"
            >
              <Phone className="w-3.5 h-3.5" />
              Call Store Manager
            </a>
          </div>

          {/* Item count preview */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-2xl flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-purple-500" />
              {orderItems.length} items to collect
            </span>
            <span className="font-bold text-slate-900 dark:text-white">₹{delivery.total} total</span>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            disabled={loading}
            onClick={() => handleNextStage("ARRIVED_AT_PICKUP")}
            className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-2xl shadow-lg shadow-purple-600/25 text-xs flex items-center justify-center gap-2 transition-all transform active:scale-95"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>I HAVE ARRIVED AT STORE (दुकान पर पहुंच गए)</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          PHASE 2: AT STORE - ITEM CHECKLIST & HANDOVER
      ────────────────────────────────────────────────────────────────────────── */}
      {isAtStore && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div>
              <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider block">
                At Merchant Counter
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Verify Order Items ({delivery.shop_name})
              </h3>
            </div>
            <span className="text-[10px] font-bold bg-amber-50 dark:bg-amber-950 text-amber-600 px-2 py-0.5 rounded-full">
              Verification
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Check off each item with the store merchant to ensure nothing is missing before you leave:
          </p>

          {/* Interactive Checklist */}
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {orderItems.map((item) => {
              const isChecked = Boolean(checkedItems[item.id]);
              return (
                <div
                  key={item.id}
                  onClick={() =>
                    setCheckedItems((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                    isChecked
                      ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                      : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div>
                      <p className="text-xs font-semibold leading-tight">{item.product_name}</p>
                      <span className="text-[10px] text-slate-500">Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold">₹{item.price * item.quantity}</span>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40 rounded-2xl flex items-center gap-2 text-xs text-purple-800 dark:text-purple-300">
            <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
            <span>Bag packaging sealed & secured in delivery box.</span>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            disabled={loading}
            onClick={() => handleNextStage("PICKED_UP")}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/25 text-xs flex items-center justify-center gap-2 transition-all transform active:scale-95"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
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
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <Bike className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider block">
                  Customer Drop Location
                </span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {delivery.customer_name}
                </h3>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-lg">
              ~2.4 km
            </span>
          </div>

          {/* Customer Address & Landmark */}
          <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <p className="leading-snug font-medium text-slate-900 dark:text-slate-100">
                {delivery.delivery_address}
              </p>
            </div>
          </div>

          {/* Action Buttons: Navigate & Call */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={dropMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
            >
              <Navigation className="w-3.5 h-3.5 text-emerald-600" />
              Google Maps Drop
            </a>

            <a
              href={`tel:${delivery.customer_phone || "+919179945678"}`}
              className="py-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all border border-emerald-200 dark:border-emerald-800"
            >
              <Phone className="w-3.5 h-3.5" />
              Call Customer
            </a>
          </div>

          {/* ──────────────── PAYMENT WARNING BANNER ──────────────── */}
          {delivery.payment_method === "cod" ? (
            <div className="p-4 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 rounded-2xl shadow-md space-y-1 animate-pulse">
              <div className="flex items-center justify-between font-black text-sm">
                <span>💰 CASH ON DELIVERY (नकद लें)</span>
                <span className="text-base font-black">₹{delivery.total}</span>
              </div>
              <p className="text-[11px] font-bold text-slate-900/90 leading-tight">
                Warning: Collect ₹{delivery.total} cash in hand before handing over items!
              </p>
            </div>
          ) : (
            <div className="p-3.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <div>
                  <p className="font-extrabold">PREPAID ORDER (ऑनलाइन पेड)</p>
                  <p className="text-[10px] opacity-80">Do NOT collect any cash from customer.</p>
                </div>
              </div>
              <span className="font-bold text-xs">₹{delivery.total} PAID</span>
            </div>
          )}

          {/* Customer OTP Handover Card */}
          <form onSubmit={handleVerifyOtpDelivery} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="text-center">
              <label className="block text-xs font-bold text-slate-900 dark:text-white mb-0.5">
                Enter 4-Digit Customer Delivery OTP
              </label>
              <p className="text-[10px] text-slate-500">
                Ask the customer for the 4-digit code shown on their MohallaShop screen
              </p>
            </div>

            {/* 4-Box Pin Input */}
            <div className="flex justify-center gap-2">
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
                  className="w-12 h-12 text-center text-xl font-bold font-mono rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 focus:border-purple-600 focus:outline-none"
                />
              ))}
            </div>

            {/* COD Cash Collected Confirmation */}
            {delivery.payment_method === "cod" && (
              <label className="flex items-center gap-2.5 pt-1 cursor-pointer text-xs font-bold text-slate-800 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={cashCollectedChecked}
                  onChange={(e) => setCashCollectedChecked(e.target.checked)}
                  className="rounded border-slate-300 text-purple-600 focus:ring-purple-500 w-4 h-4"
                />
                <span>I have collected ₹{delivery.total} cash from customer</span>
              </label>
            )}

            {/* Verify & Complete Delivery Button */}
            <button
              type="submit"
              disabled={loading || otpDigits.join("").length !== 4}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black rounded-2xl shadow-lg shadow-emerald-600/30 text-xs flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>COMPLETE ORDER DELIVERY (ऑर्डर डिलीवर करें)</span>
                </>
              )}
            </button>
          </form>

          {/* Incident / Unable to Deliver */}
          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => setShowFailModal(true)}
              className="text-[11px] text-red-500 hover:underline font-semibold flex items-center justify-center gap-1 mx-auto"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Customer Unreachable / Problem Delivering?
            </button>
          </div>
        </div>
      )}

      {/* Failure Reporting Modal */}
      {showFailModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl">
            <div className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-bold text-sm">Report Delivery Incident</h3>
            </div>
            <p className="text-xs text-slate-500">
              If customer is not picking up or refusing delivery, choose a reason. Fleet control will review the case.
            </p>

            <div className="space-y-1.5">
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
                  className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all ${
                    failReason === reason
                      ? "bg-red-50 dark:bg-red-950/40 border-red-500 text-red-700 dark:text-red-300 font-bold"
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
                Cancel
              </button>
              <button
                type="button"
                disabled={loading || !failReason}
                onClick={handleReportFailure}
                className="w-1/2 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs disabled:opacity-50"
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
