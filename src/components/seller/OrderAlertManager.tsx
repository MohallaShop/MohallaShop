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
          <div className="fixed inset-0 z-50 flex flex-col justify-between items-center bg-gradient-to-b from-[#240A50] via-[#1A0538] to-[#0E0320] text-white p-6 sm:p-8 animate-in fade-in duration-200 select-none">
            {/* Top Branding Header */}
            <div className="w-full flex items-center justify-between text-white/80">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center text-xs font-black">
                  M
                </div>
                <span className="text-xs font-bold tracking-wider uppercase text-purple-200">
                  MohallaShop Merchant
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold animate-pulse">
                LIVE ORDER
              </span>
            </div>

            {/* Center: Concentric Ringing Indicator & Shop Avatar */}
            <div className="flex flex-col items-center justify-center my-auto text-center space-y-4">
              <div className="relative flex items-center justify-center">
                {/* Concentric Pulsing Wave Rings */}
                <div className="absolute w-44 h-44 rounded-full bg-purple-500/10 animate-ping duration-1000" />
                <div className="absolute w-36 h-36 rounded-full bg-purple-500/20 animate-pulse duration-700" />
                <div className="relative w-24 h-24 rounded-full bg-gradient-to-tr from-[#6C2BD9] to-[#9333EA] p-1 shadow-2xl shadow-purple-600/50">
                  <img
                    src={shopLogo}
                    alt={shopName}
                    className="w-full h-full object-cover rounded-full border-2 border-white/60"
                  />
                </div>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  New Order
                </h2>
                <div className="text-sm font-extrabold text-purple-300 mt-1">
                  {orderNum}
                </div>
                <div className="text-xl sm:text-2xl font-bold text-white mt-1">
                  ₹{total} • {itemsCount} {itemsCount > 1 ? "Items" : "Item"}
                </div>
                <div className="text-xs text-purple-200/90 mt-1">
                  From <strong className="text-white">{customer}</strong>
                </div>
                <div className="text-[11px] text-purple-300/70 mt-0.5">
                  {summaryText}
                </div>
              </div>

              {/* Sound Wave Bars Animation */}
              <div className="flex items-center justify-center gap-1.5 h-8 pt-2">
                {[14, 24, 32, 18, 28, 36, 20, 32, 16, 26, 34, 18].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}px` }}
                    className="w-1 bg-purple-400 rounded-full animate-pulse"
                  />
                ))}
              </div>
            </div>

            {/* Bottom Actions: Ignore (Red) & View Order (Green) */}
            <div className="w-full max-w-xs flex items-center justify-around gap-6 pb-4">
              {/* Ignore Button */}
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleIgnoreRingAlert(incomingAlert)}
                  className="w-16 h-16 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center shadow-lg shadow-red-500/30 transition-transform active:scale-95 cursor-pointer"
                  title="Ignore Ringing"
                  aria-label="Ignore"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} className="w-7 h-7">
                    <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="text-xs font-bold text-white/90">Ignore</span>
              </div>

              {/* View Order Button */}
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleViewFromRingAlert(incomingAlert)}
                  className="w-16 h-16 rounded-full bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 transition-transform active:scale-95 cursor-pointer"
                  title="View Order"
                  aria-label="View Order"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} className="w-7 h-7">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="text-xs font-bold text-white">View Order</span>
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
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-2xs p-3 sm:p-4 animate-in fade-in duration-150"
            onClick={handleDismissBottomSheet}
          >
            <div
              className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-[#E2E8F0] p-5 sm:p-6 text-center space-y-3 relative animate-in slide-in-from-bottom duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag handle */}
              <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto -mt-2 mb-2" />

              {/* Close Button Top-Right */}
              <button
                type="button"
                onClick={handleDismissBottomSheet}
                className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-[#64748B] flex items-center justify-center cursor-pointer transition-colors"
                title="Dismiss"
              >
                ✕
              </button>

              {/* Golden Ringing Bell Icon */}
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 mx-auto flex items-center justify-center text-3xl shadow-sm animate-bounce duration-700">
                🔔
              </div>

              {/* Title & Order Details */}
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-[#1E1B4B]">
                  New Order Received!
                </h3>
                <div className="text-xs font-bold text-[#5B21F5] mt-1">
                  {orderNum} • ₹{total}
                </div>
                <div className="text-xs text-[#64748B] mt-0.5">
                  {itemsCount} {itemsCount > 1 ? "Items" : "Item"} • From {customer}
                </div>
              </div>

              {/* Action Button: View Order */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleViewFromBottomSheet(bottomSheetOrder)}
                  className="w-full py-3 rounded-2xl bg-[#5B21F5] hover:bg-[#4C1D95] text-white font-extrabold text-sm shadow-md shadow-[#5B21F5]/25 transition-all cursor-pointer"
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
