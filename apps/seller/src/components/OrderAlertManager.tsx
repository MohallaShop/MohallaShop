import React, { useState, useEffect, useRef } from "react";
import type { SellerOrder } from "@/types/seller";

interface OrderAlertManagerProps {
  orders: SellerOrder[];
  onViewOrder: (order: SellerOrder) => void;
  shopName?: string;
  shopLogo?: string;
}

// Web Audio API Ringtone / Chime Synthesizer
// Produces a realistic, pleasant chime tone without requiring external audio asset files
class ChimeSynthesizer {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timer: any = null;

  private initContext() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  // Play a 2-tone melodic doorbell/order ping
  playChime() {
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      const gain2 = this.ctx.createGain();

      // Tone 1: 587.33 Hz (D5)
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(587.33, now);
      gain1.gain.setValueAtTime(0.28, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

      // Tone 2: 880.00 Hz (A5)
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(880.0, now + 0.22);
      gain2.gain.setValueAtTime(0.32, now + 0.22);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.6);
      osc2.start(now + 0.22);
      osc2.stop(now + 0.9);
    } catch (e) {
      console.warn("Audio chime error:", e);
    }
  }

  startRinging() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.playChime();
    this.timer = setInterval(() => {
      this.playChime();
    }, 2400);
  }

  stopRinging() {
    this.isPlaying = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

const chimeSynth = new ChimeSynthesizer();

export const OrderAlertManager: React.FC<OrderAlertManagerProps> = ({
  orders,
  onViewOrder,
  shopName = "MohallaShop Store",
  shopLogo = "/images/1542838132-92c53300491e.jpg",
}) => {
  // Screen 14: Incoming Full-Screen Ring Alert
  const [incomingAlert, setIncomingAlert] = useState<SellerOrder | null>(null);

  // Screen 13: Bottom-Sheet New Order Popup
  const [bottomSheetOrder, setBottomSheetOrder] = useState<SellerOrder | null>(null);

  // Track acknowledged order IDs to prevent duplicate ringing
  const acknowledgedOrdersRef = useRef<Set<number>>(new Set());
  const initialLoadDoneRef = useRef(false);

  // Monitor incoming orders
  useEffect(() => {
    if (!orders || orders.length === 0) return;

    // On first load, record existing orders so we only alert for genuinely new ones
    if (!initialLoadDoneRef.current) {
      orders.forEach((o) => acknowledgedOrdersRef.current.add(o.id));
      initialLoadDoneRef.current = true;
      return;
    }

    // Check for genuinely new orders with status 'new' / 'pending'
    const newArrival = orders.find((o) => {
      if (acknowledgedOrdersRef.current.has(o.id)) return false;
      const status = (o.order_status || o.status || "new").toLowerCase();
      return status === "new" || status === "pending" || status === "placed";
    });

    if (newArrival) {
      acknowledgedOrdersRef.current.add(newArrival.id);
      // Trigger Screen 14 (Full screen ring alert)
      setIncomingAlert(newArrival);
      chimeSynth.startRinging();
    }
  }, [orders]);

  // Clean up chime on unmount
  useEffect(() => {
    return () => {
      chimeSynth.stopRinging();
    };
  }, []);

  // Lock body scroll when alert is active
  useEffect(() => {
    if (incomingAlert || bottomSheetOrder) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [incomingAlert, bottomSheetOrder]);

  // Handle "View Order" from Screen 14 (Incoming Alert)
  const handleViewFromRingAlert = (order: SellerOrder) => {
    chimeSynth.stopRinging();
    setIncomingAlert(null);
    onViewOrder(order);
  };

  // Handle "Ignore" from Screen 14 (Downgrades to compact Screen 13 bottom-sheet popup)
  const handleIgnoreRingAlert = (order: SellerOrder) => {
    chimeSynth.stopRinging();
    setIncomingAlert(null);
    // Show Screen 13 bottom-sheet so seller still sees notification without ringing
    setBottomSheetOrder(order);
  };

  // Handle "View Order" from Screen 13 (Bottom Sheet)
  const handleViewFromBottomSheet = (order: SellerOrder) => {
    setBottomSheetOrder(null);
    onViewOrder(order);
  };

  // Handle "Dismiss" (✕) from Screen 13 (Closes without altering order)
  const handleDismissBottomSheet = () => {
    setBottomSheetOrder(null);
  };

  // Parse items count & summary
  const getOrderSummary = (order: SellerOrder) => {
    const rawItems = order.items;
    let itemsCount = 1;
    let summaryText = "Fresh Essentials";
    if (Array.isArray(rawItems) && rawItems.length > 0) {
      itemsCount = rawItems.reduce((acc: number, item: any) => acc + (item.quantity || item.qty || 1), 0);
      const firstTitle = rawItems[0]?.name || "Groceries";
      summaryText = rawItems.length > 1 ? `${firstTitle} + ${rawItems.length - 1} more items` : firstTitle;
    }
    const customer = order.customer_name || `Customer #${order.user_id || "78"}`;
    const orderNum = order.order_number || `#MS00${order.id || "125"}`;
    const total = Math.round(order.total || (order as any).total_amount || 240);

    return { itemsCount, summaryText, customer, orderNum, total };
  };

  return (
    <>
      {/* ─────────────────────────────────────────────────────────────────────────────
          SCREEN 14: INCOMING ORDER ALERT (FULL-SCREEN DARK PURPLE RINGING SCREEN)
      ───────────────────────────────────────────────────────────────────────────── */}
      {incomingAlert && (() => {
        const { itemsCount, summaryText, customer, orderNum, total } = getOrderSummary(incomingAlert);

        return (
          <div className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-50 seller-layout-flex seller-layout-flex-col seller-layout-justify-between seller-layout-items-center seller-type-bg-gradient-to-b seller-utility-from-240a50 seller-utility-via-1a0538 seller-utility-to-0e0320 seller-color-text-white seller-spacing-p-6 seller-sm-spacing-p-8 seller-animation-enter seller-animation-fade-in seller-interaction-duration-200 seller-interaction-select-none">
            {/* Top Branding Header */}
            <div className="seller-sizing-w-full seller-layout-flex seller-layout-items-center seller-layout-justify-between seller-color-text-white-80">
              <div className="seller-layout-flex seller-layout-items-center seller-spacing-gap-2">
                <div className="seller-sizing-w-6 seller-sizing-h-6 seller-surface-rounded-lg seller-type-bg-white-20 seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-xs seller-type-font-black">
                  M
                </div>
                <span className="seller-type-text-xs seller-type-font-bold seller-type-tracking-wider seller-type-uppercase seller-color-text-purple-200">
                  MohallaShop Merchant
                </span>
              </div>
              <span className="seller-spacing-px-2-5 seller-spacing-py-0-5 seller-surface-rounded-full seller-type-bg-emerald-500-20 seller-color-text-emerald-300 seller-surface-border seller-color-border-emerald-500-30 seller-color-text-10px seller-type-font-bold seller-interaction-animate-pulse">
                LIVE ORDER
              </span>
            </div>

            {/* Center: Concentric Ringing Indicator & Shop Avatar */}
            <div className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-layout-justify-center seller-spacing-my-auto seller-color-text-center seller-spacing-space-y-4">
              <div className="seller-layout-relative seller-layout-flex seller-layout-items-center seller-layout-justify-center">
                {/* Concentric Pulsing Wave Rings */}
                <div className="seller-layout-absolute seller-sizing-w-44 seller-sizing-h-44 seller-surface-rounded-full seller-type-bg-purple-500-10 seller-interaction-animate-ping seller-interaction-duration-1000" />
                <div className="seller-layout-absolute seller-sizing-w-36 seller-sizing-h-36 seller-surface-rounded-full seller-type-bg-purple-500-20 seller-interaction-animate-pulse seller-interaction-duration-700" />
                <div className="seller-layout-relative seller-sizing-w-24 seller-sizing-h-24 seller-surface-rounded-full seller-type-bg-gradient-to-tr seller-utility-from-6c2bd9 seller-utility-to-9333ea seller-spacing-p-1 seller-surface-shadow-2xl seller-surface-shadow-purple-600-50">
                  <img
                    src={shopLogo}
                    alt={shopName}
                    className="seller-sizing-w-full seller-sizing-h-full seller-layout-object-cover seller-surface-rounded-full seller-surface-border-2 seller-color-border-white-60"
                  />
                </div>
              </div>

              <div>
                <h2 className="seller-type-text-2xl seller-sm-type-text-3xl seller-type-font-black seller-color-text-white seller-type-tracking-tight">
                  New Order
                </h2>
                <div className="seller-type-text-sm seller-type-font-extrabold seller-color-text-purple-300 seller-spacing-mt-1">
                  {orderNum}
                </div>
                <div className="seller-color-text-xl seller-sm-type-text-2xl seller-type-font-bold seller-color-text-white seller-spacing-mt-1">
                  ₹{total} • {itemsCount} {itemsCount > 1 ? "Items" : "Item"}
                </div>
                <div className="seller-type-text-xs seller-color-text-purple-200-90 seller-spacing-mt-1">
                  From <strong className="seller-color-text-white">{customer}</strong>
                </div>
                <div className="seller-color-text-11px seller-color-text-purple-300-70 seller-spacing-mt-0-5">
                  {summaryText}
                </div>
              </div>

              {/* Sound Wave Bars Animation */}
              <div className="seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-spacing-gap-1-5 seller-sizing-h-8 seller-spacing-pt-2">
                {[14, 24, 32, 18, 28, 36, 20, 32, 16, 26, 34, 18].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}px` }}
                    className="seller-sizing-w-1 seller-type-bg-purple-400 seller-surface-rounded-full seller-interaction-animate-pulse"
                  />
                ))}
              </div>
            </div>

            {/* Bottom Actions: Ignore (Red) & View Order (Green) */}
            <div className="seller-sizing-w-full seller-sizing-max-w-xs seller-layout-flex seller-layout-items-center seller-layout-justify-around seller-spacing-gap-6 seller-spacing-pb-4">
              {/* Ignore Button */}
              <div className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-spacing-gap-2">
                <button
                  type="button"
                  onClick={() => handleIgnoreRingAlert(incomingAlert)}
                  className="seller-sizing-w-16 seller-sizing-h-16 seller-surface-rounded-full seller-type-bg-ef4444 seller-hover-type-bg-dc2626 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-surface-shadow-lg seller-surface-shadow-red-500-30 seller-interaction-transition-transform seller-active-interaction-scale-95 seller-interaction-cursor-pointer"
                  title="Ignore Ringing"
                  aria-label="Ignore"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} className="seller-sizing-w-7 seller-sizing-h-7">
                    <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="seller-type-text-xs seller-type-font-bold seller-color-text-white-90">Ignore</span>
              </div>

              {/* View Order Button */}
              <div className="seller-layout-flex seller-layout-flex-col seller-layout-items-center seller-spacing-gap-2">
                <button
                  type="button"
                  onClick={() => handleViewFromRingAlert(incomingAlert)}
                  className="seller-sizing-w-16 seller-sizing-h-16 seller-surface-rounded-full seller-type-bg-10b981 seller-hover-type-bg-059669 seller-color-text-white seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-surface-shadow-lg seller-surface-shadow-emerald-500-30 seller-interaction-transition-transform seller-active-interaction-scale-95 seller-interaction-cursor-pointer"
                  title="View Order"
                  aria-label="View Order"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} className="seller-sizing-w-7 seller-sizing-h-7">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="seller-type-text-xs seller-type-font-bold seller-color-text-white">View Order</span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ─────────────────────────────────────────────────────────────────────────────
          SCREEN 13: NEW ORDER POPUP (COMPACT BOTTOM-SHEET NOTIFICATION)
      ───────────────────────────────────────────────────────────────────────────── */}
      {bottomSheetOrder && !incomingAlert && (() => {
        const { itemsCount, customer, orderNum, total } = getOrderSummary(bottomSheetOrder);

        return (
          <div
            className="seller-layout-fixed seller-layout-inset-0 seller-layout-z-50 seller-layout-flex seller-layout-items-end seller-layout-justify-center seller-type-bg-black-50 seller-effect-backdrop-blur-2xs seller-spacing-p-3 seller-sm-spacing-p-4 seller-animation-enter seller-animation-fade-in seller-interaction-duration-150"
            onClick={handleDismissBottomSheet}
          >
            <div
              className="seller-type-bg-white seller-surface-rounded-3xl seller-sizing-w-full seller-sizing-max-w-sm seller-surface-shadow-2xl seller-surface-border seller-color-border-e2e8f0 seller-spacing-p-5 seller-sm-spacing-p-6 seller-color-text-center seller-spacing-space-y-3 seller-layout-relative seller-animation-enter seller-animation-slide-up seller-interaction-duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag handle */}
              <div className="seller-sizing-w-10 seller-sizing-h-1 seller-type-bg-gray-300 seller-surface-rounded-full seller-spacing-mx-auto seller-utility-mt-2 seller-spacing-mb-2" />

              {/* Close Button Top-Right */}
              <button
                type="button"
                onClick={handleDismissBottomSheet}
                className="seller-layout-absolute seller-layout-top-3-5 seller-layout-right-3-5 seller-sizing-w-7 seller-sizing-h-7 seller-surface-rounded-full seller-type-bg-gray-100 seller-hover-type-bg-gray-200 seller-type-text-xs seller-type-font-bold seller-color-text-64748b seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-interaction-cursor-pointer seller-interaction-transition-colors"
                title="Dismiss"
              >
                ✕
              </button>

              {/* Golden Ringing Bell Icon */}
              <div className="seller-sizing-w-14 seller-sizing-h-14 seller-surface-rounded-2xl seller-type-bg-amber-50 seller-surface-border seller-color-border-amber-200 seller-spacing-mx-auto seller-layout-flex seller-layout-items-center seller-layout-justify-center seller-type-text-3xl seller-surface-shadow-sm seller-interaction-animate-bounce seller-interaction-duration-700">
                🔔
              </div>

              {/* Title & Order Details */}
              <div>
                <h3 className="seller-type-font-extrabold seller-type-text-base seller-sm-type-text-lg seller-color-text-1e1b4b">
                  New Order Received!
                </h3>
                <div className="seller-type-text-xs seller-type-font-bold seller-color-text-5b21f5 seller-spacing-mt-1">
                  {orderNum} • ₹{total}
                </div>
                <div className="seller-type-text-xs seller-color-text-64748b seller-spacing-mt-0-5">
                  {itemsCount} {itemsCount > 1 ? "Items" : "Item"} • From {customer}
                </div>
              </div>

              {/* Action Button: View Order */}
              <div className="seller-spacing-pt-2">
                <button
                  type="button"
                  onClick={() => handleViewFromBottomSheet(bottomSheetOrder)}
                  className="seller-sizing-w-full seller-spacing-py-3 seller-surface-rounded-2xl seller-type-bg-5b21f5 seller-hover-type-bg-4c1d95 seller-color-text-white seller-type-font-extrabold seller-type-text-sm seller-surface-shadow-md seller-surface-shadow-5b21f5-25 seller-interaction-transition-all seller-interaction-cursor-pointer"
                >
                  View Order
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
};
