import React, { useState, useEffect, useRef } from "react";
import type { SellerOrder } from "@seller/types/seller";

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
          <div className="sellerorderalertmanager__overlay-001 animate-in fade-in">
            {/* Top Branding Header */}
            <div className="sellerorderalertmanager__layout-001">
              <div className="sellerorderalertmanager__layout-002">
                <div className="sellerorderalertmanager__layout-003">
                  M
                </div>
                <span className="sellerorderalertmanager__text-001">
                  MohallaShop Merchant
                </span>
              </div>
              <span className="sellerorderalertmanager__status-badge-001">
                LIVE ORDER
              </span>
            </div>

            {/* Center: Concentric Ringing Indicator & Shop Avatar */}
            <div className="sellerorderalertmanager__layout-004">
              <div className="sellerorderalertmanager__layout-005">
                {/* Concentric Pulsing Wave Rings */}
                <div className="sellerorderalertmanager__pill-001" />
                <div className="sellerorderalertmanager__pill-002" />
                <div className="sellerorderalertmanager__pill-003">
                  <img
                    src={shopLogo}
                    alt={shopName}
                    className="sellerorderalertmanager__image-001"
                  />
                </div>
              </div>

              <div>
                <h2 className="sellerorderalertmanager__heading-001">
                  New Order
                </h2>
                <div className="sellerorderalertmanager__container-001">
                  {orderNum}
                </div>
                <div className="sellerorderalertmanager__container-002">
                  ₹{total} • {itemsCount} {itemsCount > 1 ? "Items" : "Item"}
                </div>
                <div className="sellerorderalertmanager__container-003">
                  From <strong className="sellerorderalertmanager__strong-001">{customer}</strong>
                </div>
                <div className="sellerorderalertmanager__container-004">
                  {summaryText}
                </div>
              </div>

              {/* Sound Wave Bars Animation */}
              <div className="sellerorderalertmanager__layout-006">
                {[14, 24, 32, 18, 28, 36, 20, 32, 16, 26, 34, 18].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}px` }}
                    className="sellerorderalertmanager__status-badge-002"
                  />
                ))}
              </div>
            </div>

            {/* Bottom Actions: Ignore (Red) & View Order (Green) */}
            <div className="sellerorderalertmanager__layout-007">
              {/* Ignore Button */}
              <div className="sellerorderalertmanager__layout-008">
                <button
                  type="button"
                  onClick={() => handleIgnoreRingAlert(incomingAlert)}
                  className="sellerorderalertmanager__danger-button-001"
                  title="Ignore Ringing"
                  aria-label="Ignore"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} className="sellerorderalertmanager__icon-001">
                    <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="sellerorderalertmanager__text-002">Ignore</span>
              </div>

              {/* View Order Button */}
              <div className="sellerorderalertmanager__layout-008">
                <button
                  type="button"
                  onClick={() => handleViewFromRingAlert(incomingAlert)}
                  className="sellerorderalertmanager__success-button-001"
                  title="View Order"
                  aria-label="View Order"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} className="sellerorderalertmanager__icon-001">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="sellerorderalertmanager__text-003">View Order</span>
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
            className="sellerorderalertmanager__overlay-002 backdrop-blur-2xs animate-in fade-in"
            onClick={handleDismissBottomSheet}
          >
            <div
              className="sellerorderalertmanager__card-001 animate-in slide-in-from-bottom"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag handle */}
              <div className="sellerorderalertmanager__pill-004" />

              {/* Close Button Top-Right */}
              <button
                type="button"
                onClick={handleDismissBottomSheet}
                className="sellerorderalertmanager__action-button-001"
                title="Dismiss"
              >
                ✕
              </button>

              {/* Golden Ringing Bell Icon */}
              <div className="sellerorderalertmanager__layout-009">
                🔔
              </div>

              {/* Title & Order Details */}
              <div>
                <h3 className="sellerorderalertmanager__heading-002">
                  New Order Received!
                </h3>
                <div className="sellerorderalertmanager__container-005">
                  {orderNum} • ₹{total}
                </div>
                <div className="sellerorderalertmanager__container-006">
                  {itemsCount} {itemsCount > 1 ? "Items" : "Item"} • From {customer}
                </div>
              </div>

              {/* Action Button: View Order */}
              <div className="sellerorderalertmanager__container-007">
                <button
                  type="button"
                  onClick={() => handleViewFromBottomSheet(bottomSheetOrder)}
                  className="sellerorderalertmanager__action-button-002"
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
