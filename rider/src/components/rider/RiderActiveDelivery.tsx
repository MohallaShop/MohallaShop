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
import type { ActiveDelivery, DeliveryStatusStep } from "@rider/types/rider";
import { updateDeliveryStatus, reportDeliveryFailure } from "@rider/lib/riderApi";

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
      <div className="riderrideractivedelivery__container-001 animate-fade-in">
        {/* Celebration Trophy & Checkmark */}
        <div className="riderrideractivedelivery__layout-001">
          <Trophy className="riderrideractivedelivery__trophy-001" />
        </div>

        <div>
          <span className="riderrideractivedelivery__status-badge-001">
            Delivery Complete
          </span>
          <h2 className="riderrideractivedelivery__heading-001">
            शानदार काम! Trip Completed
          </h2>
          <p className="riderrideractivedelivery__copy-001">
            Order #{completedSummary.orderNumber} successfully delivered to customer.
          </p>
        </div>

        {/* Earnings Breakdown Card */}
        <div className="riderrideractivedelivery__card-001">
          <div className="riderrideractivedelivery__layout-002">
            <span className="riderrideractivedelivery__text-001">Trip Earnings Credited</span>
            <span className="riderrideractivedelivery__text-002">
              ₹{completedSummary.totalEarned}
            </span>
          </div>

          <div className="riderrideractivedelivery__container-002">
            <div className="riderrideractivedelivery__layout-003">
              <span>Base Delivery Pay:</span>
              <span className="riderrideractivedelivery__text-003">₹{completedSummary.baseFare}</span>
            </div>
            <div className="riderrideractivedelivery__layout-003">
              <span>Distance Travelled Pay:</span>
              <span className="riderrideractivedelivery__text-003">₹{completedSummary.distancePay}</span>
            </div>
            <div className="riderrideractivedelivery__layout-003">
              <span>Hexagonal Zone Surge Bonus:</span>
              <span className="riderrideractivedelivery__text-004">₹{completedSummary.surgePay}</span>
            </div>
            {completedSummary.tip > 0 && (
              <div className="riderrideractivedelivery__layout-003">
                <span>Customer Tip:</span>
                <span className="riderrideractivedelivery__text-005">₹{completedSummary.tip}</span>
              </div>
            )}
          </div>

          <div className="riderrideractivedelivery__layout-004">
            <span className="riderrideractivedelivery__text-006">
              <CheckCircle2 className="riderrideractivedelivery__checkcircle2-001" />
              Credited to Rider Wallet
            </span>
            <span className="riderrideractivedelivery__text-007">Instant Payout Available</span>
          </div>
        </div>

        {/* Action button */}
        <button
          type="button"
          onClick={() => {
            setCompletedSummary(null);
            onDeliveryCompleted(completedSummary.totalEarned);
          }}
          className="riderrideractivedelivery__primary-button-001"
        >
          <span>Find Next Order on Dashboard</span>
          <ArrowRight className="riderrideractivedelivery__arrowright-001" />
        </button>
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="riderrideractivedelivery__container-003">
        <div className="riderrideractivedelivery__layout-005">
          <Bike className="riderrideractivedelivery__bike-001" />
        </div>
        <div>
          <h3 className="riderrideractivedelivery__heading-002">
            No Active Delivery Right Now
          </h3>
          <p className="riderrideractivedelivery__copy-002">
            You don't have an ongoing trip. Check the <strong>Orders</strong> tab or keep your duty online on the Dashboard to receive alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="riderrideractivedelivery__primary-button-002"
        >
          <RefreshCw className="riderrideractivedelivery__refreshcw-001" />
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
    <div className="riderrideractivedelivery__container-004">
      {/* Top Delivery Stage Tracker */}
      <div className="riderrideractivedelivery__container-005">
        <div className="riderrideractivedelivery__layout-006">
          <div className="riderrideractivedelivery__layout-007">
            <span className="riderrideractivedelivery__status-badge-002" />
            <span className="riderrideractivedelivery__text-008">
              Trip In Progress
            </span>
          </div>
          <span className="riderrideractivedelivery__text-009">
            #{delivery.order_number}
          </span>
        </div>

        {/* 4-Phase Progress Bar */}
        <div className="riderrideractivedelivery__grid-001">
          {[
            { step: 1, label: "To Store", active: true },
            { step: 2, label: "At Store", active: !isHeadingToStore },
            { step: 3, label: "To Customer", active: isHeadingToCustomer },
            { step: 4, label: "Handover", active: isAtDoorstep },
          ].map((s) => (
            <div key={s.step} className="riderrideractivedelivery__layout-008">
              <div
                className={`riderrideractivedelivery__pill-001 ${
                  s.active
                    ? "riderrideractivedelivery__container-006"
                    : "riderrideractivedelivery__container-007"
                }`}
              />
              <span className={`riderrideractivedelivery__text-010 ${s.active ? "riderrideractivedelivery__text-011" : "riderrideractivedelivery__text-012"}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="riderrideractivedelivery__layout-009">
          <AlertCircle className="riderrideractivedelivery__alertcircle-001" />
          <span>{error}</span>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          PHASE 1: HEADING TO STORE (PICKUP)
      ────────────────────────────────────────────────────────────────────────── */}
      {isHeadingToStore && (
        <div className="riderrideractivedelivery__card-002">
          <div className="riderrideractivedelivery__layout-010">
            <div className="riderrideractivedelivery__layout-011">
              <div className="riderrideractivedelivery__layout-012">
                <Store className="riderrideractivedelivery__store-001" />
              </div>
              <div>
                <span className="riderrideractivedelivery__text-013">
                  Pickup Location
                </span>
                <h3 className="riderrideractivedelivery__heading-003">
                  {delivery.shop_name}
                </h3>
              </div>
            </div>
            <span className="riderrideractivedelivery__text-014">
              ~1.2 km
            </span>
          </div>

          <div className="riderrideractivedelivery__layout-013">
            <MapPin className="riderrideractivedelivery__mappin-001" />
            <p className="riderrideractivedelivery__copy-003">{delivery.shop_address}</p>
          </div>

          {/* Action Buttons: Navigate & Call */}
          <div className="riderrideractivedelivery__grid-002">
            <a
              href={storeMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="riderrideractivedelivery__layout-014"
            >
              <Navigation className="riderrideractivedelivery__navigation-001" />
              Google Maps
            </a>

            <a
              href={`tel:${delivery.shop_phone || "+919876543210"}`}
              className="riderrideractivedelivery__layout-015"
            >
              <Phone className="riderrideractivedelivery__phone-001" />
              Call Store Manager
            </a>
          </div>

          {/* Item count preview */}
          <div className="riderrideractivedelivery__layout-016">
            <span className="riderrideractivedelivery__text-015">
              <Package className="riderrideractivedelivery__package-001" />
              {orderItems.length} items to collect
            </span>
            <span className="riderrideractivedelivery__text-016">₹{delivery.total} total</span>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            disabled={loading}
            onClick={() => handleNextStage("ARRIVED_AT_PICKUP")}
            className="riderrideractivedelivery__primary-button-001"
          >
            {loading ? (
              <RefreshCw className="riderrideractivedelivery__refreshcw-002" />
            ) : (
              <>
                <span>I HAVE ARRIVED AT STORE (दुकान पर पहुंच गए)</span>
                <ArrowRight className="riderrideractivedelivery__arrowright-001" />
              </>
            )}
          </button>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          PHASE 2: AT STORE - ITEM CHECKLIST & HANDOVER
      ────────────────────────────────────────────────────────────────────────── */}
      {isAtStore && (
        <div className="riderrideractivedelivery__card-002">
          <div className="riderrideractivedelivery__layout-010">
            <div>
              <span className="riderrideractivedelivery__text-017">
                At Merchant Counter
              </span>
              <h3 className="riderrideractivedelivery__heading-003">
                Verify Order Items ({delivery.shop_name})
              </h3>
            </div>
            <span className="riderrideractivedelivery__status-badge-003">
              Verification
            </span>
          </div>

          <p className="riderrideractivedelivery__copy-004">
            Check off each item with the store merchant to ensure nothing is missing before you leave:
          </p>

          {/* Interactive Checklist */}
          <div className="riderrideractivedelivery__container-008">
            {orderItems.map((item) => {
              const isChecked = Boolean(checkedItems[item.id]);
              return (
                <div
                  key={item.id}
                  onClick={() =>
                    setCheckedItems((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                  }
                  className={`riderrideractivedelivery__layout-017 ${
                    isChecked
                      ? "riderrideractivedelivery__container-009"
                      : "riderrideractivedelivery__container-010"
                  }`}
                >
                  <div className="riderrideractivedelivery__layout-018">
                    {isChecked ? (
                      <CheckSquare className="riderrideractivedelivery__checksquare-001" />
                    ) : (
                      <Square className="riderrideractivedelivery__square-001" />
                    )}
                    <div>
                      <p className="riderrideractivedelivery__copy-005">{item.product_name}</p>
                      <span className="riderrideractivedelivery__text-018">Qty: {item.quantity}</span>
                    </div>
                  </div>
                  <span className="riderrideractivedelivery__text-019">₹{item.price * item.quantity}</span>
                </div>
              );
            })}
          </div>

          <div className="riderrideractivedelivery__layout-019">
            <ShieldCheck className="riderrideractivedelivery__shieldcheck-001" />
            <span>Bag packaging sealed & secured in delivery box.</span>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            disabled={loading}
            onClick={() => handleNextStage("PICKED_UP")}
            className="riderrideractivedelivery__success-button-001"
          >
            {loading ? (
              <RefreshCw className="riderrideractivedelivery__refreshcw-002" />
            ) : (
              <>
                <CheckCircle2 className="riderrideractivedelivery__checkcircle2-002" />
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
        <div className="riderrideractivedelivery__card-002">
          <div className="riderrideractivedelivery__layout-010">
            <div className="riderrideractivedelivery__layout-011">
              <div className="riderrideractivedelivery__layout-020">
                <Bike className="riderrideractivedelivery__bike-002" />
              </div>
              <div>
                <span className="riderrideractivedelivery__text-020">
                  Customer Drop Location
                </span>
                <h3 className="riderrideractivedelivery__heading-003">
                  {delivery.customer_name}
                </h3>
              </div>
            </div>
            <span className="riderrideractivedelivery__text-014">
              ~2.4 km
            </span>
          </div>

          {/* Customer Address & Landmark */}
          <div className="riderrideractivedelivery__container-011">
            <div className="riderrideractivedelivery__layout-021">
              <MapPin className="riderrideractivedelivery__mappin-002" />
              <p className="riderrideractivedelivery__copy-006">
                {delivery.delivery_address}
              </p>
            </div>
          </div>

          {/* Action Buttons: Navigate & Call */}
          <div className="riderrideractivedelivery__grid-002">
            <a
              href={dropMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="riderrideractivedelivery__layout-014"
            >
              <Navigation className="riderrideractivedelivery__navigation-002" />
              Google Maps Drop
            </a>

            <a
              href={`tel:${delivery.customer_phone || "+919179945678"}`}
              className="riderrideractivedelivery__layout-022"
            >
              <Phone className="riderrideractivedelivery__phone-001" />
              Call Customer
            </a>
          </div>

          {/* ──────────────── PAYMENT WARNING BANNER ──────────────── */}
          {delivery.payment_method === "cod" ? (
            <div className="riderrideractivedelivery__container-012">
              <div className="riderrideractivedelivery__layout-023">
                <span>💰 CASH ON DELIVERY (नकद लें)</span>
                <span className="riderrideractivedelivery__text-021">₹{delivery.total}</span>
              </div>
              <p className="riderrideractivedelivery__copy-007">
                Warning: Collect ₹{delivery.total} cash in hand before handing over items!
              </p>
            </div>
          ) : (
            <div className="riderrideractivedelivery__layout-024">
              <div className="riderrideractivedelivery__layout-011">
                <CheckCircle2 className="riderrideractivedelivery__checkcircle2-003" />
                <div>
                  <p className="riderrideractivedelivery__copy-008">PREPAID ORDER (ऑनलाइन पेड)</p>
                  <p className="riderrideractivedelivery__copy-009">Do NOT collect any cash from customer.</p>
                </div>
              </div>
              <span className="riderrideractivedelivery__text-022">₹{delivery.total} PAID</span>
            </div>
          )}

          {/* Customer OTP Handover Card */}
          <form onSubmit={handleVerifyOtpDelivery} className="riderrideractivedelivery__form-001">
            <div className="riderrideractivedelivery__container-013">
              <label className="riderrideractivedelivery__field-label-001">
                Enter 4-Digit Customer Delivery OTP
              </label>
              <p className="riderrideractivedelivery__copy-010">
                Ask the customer for the 4-digit code shown on their MohallaShop screen
              </p>
            </div>

            {/* 4-Box Pin Input */}
            <div className="riderrideractivedelivery__layout-025">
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
                  className="riderrideractivedelivery__form-field-001"
                />
              ))}
            </div>

            {/* COD Cash Collected Confirmation */}
            {delivery.payment_method === "cod" && (
              <label className="riderrideractivedelivery__field-label-002">
                <input
                  type="checkbox"
                  checked={cashCollectedChecked}
                  onChange={(e) => setCashCollectedChecked(e.target.checked)}
                  className="riderrideractivedelivery__form-field-002"
                />
                <span>I have collected ₹{delivery.total} cash from customer</span>
              </label>
            )}

            {/* Verify & Complete Delivery Button */}
            <button
              type="submit"
              disabled={loading || otpDigits.join("").length !== 4}
              className="riderrideractivedelivery__success-button-002"
            >
              {loading ? (
                <RefreshCw className="riderrideractivedelivery__refreshcw-002" />
              ) : (
                <>
                  <CheckCircle2 className="riderrideractivedelivery__checkcircle2-002" />
                  <span>COMPLETE ORDER DELIVERY (ऑर्डर डिलीवर करें)</span>
                </>
              )}
            </button>
          </form>

          {/* Incident / Unable to Deliver */}
          <div className="riderrideractivedelivery__container-014">
            <button
              type="button"
              onClick={() => setShowFailModal(true)}
              className="riderrideractivedelivery__danger-button-001"
            >
              <AlertTriangle className="riderrideractivedelivery__alerttriangle-001" />
              Customer Unreachable / Problem Delivering?
            </button>
          </div>
        </div>
      )}

      {/* Failure Reporting Modal */}
      {showFailModal && (
        <div className="riderrideractivedelivery__overlay-001">
          <div className="riderrideractivedelivery__card-003">
            <div className="riderrideractivedelivery__layout-026">
              <AlertTriangle className="riderrideractivedelivery__alerttriangle-002" />
              <h3 className="riderrideractivedelivery__heading-004">Report Delivery Incident</h3>
            </div>
            <p className="riderrideractivedelivery__copy-004">
              If customer is not picking up or refusing delivery, choose a reason. Fleet control will review the case.
            </p>

            <div className="riderrideractivedelivery__container-015">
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
                  className={`riderrideractivedelivery__action-button-001 ${
                    failReason === reason
                      ? "riderrideractivedelivery__danger-button-002"
                      : "riderrideractivedelivery__action-button-002"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            <div className="riderrideractivedelivery__layout-027">
              <button
                type="button"
                onClick={() => setShowFailModal(false)}
                className="riderrideractivedelivery__action-button-003"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading || !failReason}
                onClick={handleReportFailure}
                className="riderrideractivedelivery__danger-button-003"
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
