import { useState, useEffect, useRef } from "react";
import type { CartItem, User, Address, OrderRecord } from "@/types";
import type { PaymentMethod } from "@/lib/payment";
import {
  apiFetchAddresses,
  apiSaveAddress,
  apiUpdateAddress,
  apiDeleteAddress,
} from "@/lib/api";
import { findNearbySavedAddress, formatAddressDisplay } from "@/lib/location";
import DeliveryOptionsSelector, { DeliverySelection } from "./DeliveryOptionsSelector";
import { SelectAddressModal } from "./SelectAddressModal";
import { AddAddressModal } from "./AddAddressModal";
import PhonePeGatewayModal from "./PhonePeGatewayModal";

type CheckoutPageProps = {
  cartItems: CartItem[];
  user: User | null;
  initialAddress?: Address | null;
  selectedPaymentMethod?: PaymentMethod;
  onSelectPaymentMethod?: (method: PaymentMethod) => void;
  onBackToCart: () => void;
  onProceedToPayment: (selectedAddress: Address, deliverySelection?: DeliverySelection, defaultGateway?: "phonepe" | "upi" | "cod") => void;
  onOpenPaymentMethodPage?: (selectedAddress: Address, deliverySelection?: DeliverySelection) => void;
  onPaymentSuccess?: (order: OrderRecord, orderId: number, orderNumber: string) => void;
};

export default function CheckoutPage({
  cartItems,
  user,
  initialAddress,
  selectedPaymentMethod = "upi",
  onSelectPaymentMethod,
  onBackToCart,
  onProceedToPayment,
  onOpenPaymentMethodPage,
  onPaymentSuccess,
}: CheckoutPageProps) {
  const [delivery, setDelivery] = useState<DeliverySelection>({
    type: "instant",
    dateType: "today",
    customDate: new Date().toISOString().split("T")[0],
    slot: "10:00 AM – 12:00 PM",
    effectiveDateLabel: "Today",
    effectiveTimeLabel: "10:00 AM – 12:00 PM",
    summaryLabel: "10–15 mins",
  });

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(initialAddress || null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [isPhonePeGatewayOpen, setIsPhonePeGatewayOpen] = useState(false);

  // Modals state
  const [isSelectModalOpen, setIsSelectModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAddr, setEditingAddr] = useState<Address | null>(null);

  // Proximity auto-detection state
  const [autoDetectedNotice, setAutoDetectedNotice] = useState("");
  const manualOverrideRef = useRef(false);

  // Dynamic calculations supporting Instant, Scheduled, and Self Pickup
  const isPickup = delivery.type === "pickup";
  const primaryShop = cartItems[0]?.shop || "Mohalla Kirana Store";
  const itemTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const deliveryFee = isPickup ? 0 : itemTotal >= 199 || itemTotal === 0 ? 0 : 40;
  const packagingFee = isPickup ? 0 : itemTotal > 0 ? 7 : 0;
  const platformFee = itemTotal > 0 ? 6 : 0;
  const totalPayable = itemTotal + deliveryFee + packagingFee + platformFee;
  const savings = cartItems.reduce((sum, item) => {
    const mrp = item.mrp || Math.round(item.price * 1.15);
    return sum + (mrp > item.price ? (mrp - item.price) * item.qty : 0);
  }, 0);

  // 1. Fetch user's saved addresses on mount
  useEffect(() => {
    async function load() {
      if (!user?.id) {
        setAddresses([]);
        setLoadingAddresses(false);
        return;
      }
      setLoadingAddresses(true);
      try {
        const fetched = await apiFetchAddresses(user.id);
        setAddresses(fetched);
        if (initialAddress) {
          const match = fetched.find((a) => a.id === initialAddress.id);
          setSelectedAddress(match || initialAddress);
        } else if (fetched.length > 0) {
          const defaultAddr =
            fetched.find((a) => a.is_default || a.isDefault) || fetched[0];
          setSelectedAddress(defaultAddr);
        } else {
          // If no saved addresses exist, prompt user directly with add address modal
          setIsAddModalOpen(true);
        }
      } catch (err) {
        console.error("Failed to load addresses:", err);
      } finally {
        setLoadingAddresses(false);
      }
    }
    load();
  }, [user]);

  // 2. Real GPS proximity detection (Requirement: Compare location & auto-select nearby saved address)
  useEffect(() => {
    if (!navigator.geolocation || isPickup) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (manualOverrideRef.current) return;
        const { latitude, longitude } = pos.coords;

        if (addresses.length > 0) {
          const match = findNearbySavedAddress(latitude, longitude, addresses, 200);
          if (match) {
            setSelectedAddress(match.address);
            setAutoDetectedNotice(
              `Near ${match.address.tag || "Home"} (±${match.distanceMeters}m away)`
            );
            console.log(
              "GPS Auto-selected nearby address:",
              match.address.tag,
              match.distanceMeters,
              "meters away"
            );
          }
        }
      },
      (err) => {
        console.warn("GPS detection for nearby address check:", err.message);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, [addresses, isPickup]);

  // Save / Update Address Handler
  const handleSaveAddress = async (addr: Address) => {
    try {
      let updatedList: Address[] = [];
      if (addr.id) {
        updatedList = await apiUpdateAddress(addr.id, addr, user?.id);
      } else {
        const res = await apiSaveAddress(addr, user?.id);
        updatedList = res.addresses || [];
      }
      setAddresses(updatedList);

      const matched =
        (addr.id ? updatedList.find((a) => a.id === addr.id) : updatedList[0]) || addr;
      setSelectedAddress(matched);
      manualOverrideRef.current = true;
      setAutoDetectedNotice("");
    } catch (err: any) {
      throw err;
    }
  };

  // Delete Address Handler
  const handleDeleteAddress = async (id: number) => {
    try {
      await apiDeleteAddress(id, user?.id);
      const updated = addresses.filter((a) => a.id !== id);
      setAddresses(updated);
      if (selectedAddress?.id === id) {
        setSelectedAddress(updated[0] || null);
      }
    } catch (err) {
      console.error("Delete address failed:", err);
    }
  };

  const pickupAddress: Address = {
    house: primaryShop,
    street: "Main Bazaar, Station Road",
    area: "Station Road",
    city: "Morena",
    state: "Madhya Pradesh",
    pincode: "476001",
    tag: "Self Pickup",
  };

  // LEFT side amount click handler -> opens Payment Page
  const handleAmountClick = () => {
    const addr = isPickup ? pickupAddress : selectedAddress;
    if (!addr) {
      setIsSelectModalOpen(true);
      return;
    }
    if (onOpenPaymentMethodPage) {
      onOpenPaymentMethodPage(addr, delivery);
    } else {
      onProceedToPayment(addr, delivery);
    }
  };

  // RIGHT side Pay button click handler -> opens PhonePe payment gateway or proceeds with selected method
  const handlePayClick = () => {
    const addr = isPickup ? pickupAddress : selectedAddress;
    if (!addr) {
      setIsSelectModalOpen(true);
      return;
    }
    if (selectedPaymentMethod === "cod") {
      onProceedToPayment(addr, delivery, "cod");
    } else {
      setIsPhonePeGatewayOpen(true);
    }
  };

  // Legacy fallback
  const handleProceed = handlePayClick;

  const getTagEmoji = (tag?: string) => {
    switch ((tag || "Home").toLowerCase()) {
      case "work":
      case "office":
        return "🏢";
      case "hotel":
        return "🏨";
      case "other":
        return "👥";
      case "home":
      default:
        return "🏠";
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 pb-28 sm:pb-32">
      {/* Top Bar: Back to Cart & Page Title */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToCart}
          className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#5B21F5] hover:text-[#4916C8] transition-colors py-1 cursor-pointer"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
            <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Back to Cart</span>
        </button>

        <span className="text-xs text-[#7C6FA0] font-semibold bg-[#F4F1FF] px-3 py-1 rounded-full border border-[#E4E0F5]">
          Step 2 of 3 • Delivery Details
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Delivery Options & Screen 1 Address Card */}
        <div className="lg:col-span-7 space-y-4">
          {/* 1. DELIVERY SPEED & MODE SELECTOR */}
          <DeliveryOptionsSelector
            value={delivery}
            onChange={(newVal) => setDelivery(newVal)}
            shopName={primaryShop}
          />

          {/* ══════════════════════════════════════════════════════
              SCREEN 1: CHECKOUT DELIVERY ADDRESS DISPLAY
             ══════════════════════════════════════════════════════ */}
          {!isPickup && (
            <div className="bg-white rounded-2xl border border-[#E4E0F5] p-4 sm:p-5 shadow-xs transition-all">
              {/* Header: "Delivering to [Home]" + [Change] Button */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base text-[#5B21F5] flex-shrink-0">
                    {getTagEmoji(selectedAddress?.tag)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-xs sm:text-sm font-extrabold text-[#1A1A2E] uppercase tracking-wider truncate">
                      Delivering to {selectedAddress?.tag || "Home"}
                    </h2>
                  </div>
                  {autoDetectedNotice && (
                    <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-[#5B21F5] bg-[#EDE9FE] px-2 py-0.5 rounded-full flex-shrink-0">
                      <span>●</span> {autoDetectedNotice}
                    </span>
                  )}
                </div>

                {/* [Change] Button */}
                <button
                  type="button"
                  onClick={() => setIsSelectModalOpen(true)}
                  className="text-xs sm:text-sm font-extrabold text-[#5B21F5] hover:text-[#4A17D4] bg-[#F4F1FF] hover:bg-[#EDE9FE] border border-[#E4E0F5] px-3.5 py-1.5 rounded-xl transition-all cursor-pointer shadow-xs active:scale-[0.97] flex-shrink-0"
                >
                  Change
                </button>
              </div>

              {/* Saved Address Details */}
              {loadingAddresses ? (
                <div className="py-4 text-center text-xs text-[#7C6FA0] flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-[#5B21F5] border-t-transparent rounded-full animate-spin" />
                  <span>Loading saved address...</span>
                </div>
              ) : selectedAddress ? (
                <div className="pt-2 border-t border-[#E4E0F5]/70 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#1A1A2E]">
                      {selectedAddress.tag || "Home"}
                    </span>
                    <span className="text-xs text-[#7C6FA0]">•</span>
                    <span className="text-xs font-semibold text-[#1A1A2E]">
                      {selectedAddress.receiver_name || selectedAddress.name || user?.name || "Customer"}
                    </span>
                  </div>

                  {/* Complete Address */}
                  <p className="text-xs text-[#4A4560] leading-relaxed font-medium">
                    {formatAddressDisplay(selectedAddress)}
                  </p>

                  {/* Contact Number */}
                  {(selectedAddress.receiver_phone || selectedAddress.phone) && (
                    <p className="text-[11px] text-[#7C6FA0] flex items-center gap-1.5 pt-0.5">
                      <span>📞</span>
                      <span>Phone: {selectedAddress.receiver_phone || selectedAddress.phone}</span>
                    </p>
                  )}

                  {/* Mobile Auto-detection Notice */}
                  {autoDetectedNotice && (
                    <div className="sm:hidden pt-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#5B21F5] bg-[#EDE9FE] px-2 py-0.5 rounded-md">
                        <span>📍</span> {autoDetectedNotice}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                /* Empty state: No address chosen yet */
                <div className="pt-3 border-t border-[#E4E0F5]/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-rose-600">No delivery address found</p>
                    <p className="text-[11px] text-[#7C6FA0]">
                      Add an address to have your items delivered accurately.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAddr(null);
                      setIsAddModalOpen(true);
                    }}
                    className="px-4 py-2 bg-[#5B21F5] hover:bg-[#4A17D4] text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-[0.98]"
                  >
                    <span>+</span>
                    <span>Add New Address</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Cart Items Preview Card */}
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-[#1A1A2E] uppercase tracking-wider">
                Order Items ({totalQty})
              </h3>
              <span className="text-[11px] text-[#7C6FA0] font-medium">{primaryShop}</span>
            </div>

            <div className="divide-y divide-[#F4F1FF] max-h-48 overflow-y-auto pr-1">
              {cartItems.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg flex-shrink-0">{item.emoji || "🛍️"}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-[#1A1A2E] truncate">{item.name}</p>
                      <p className="text-[10px] text-[#7C6FA0]">₹{item.price} each</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-xs font-extrabold text-[#1A1A2E]">
                      {item.qty} × ₹{item.price}
                    </span>
                    <p className="text-[11px] font-bold text-emerald-700">₹{item.qty * item.price}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Checkout Summary & Proceed */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#1A1A2E] uppercase tracking-wider">
              Checkout Summary
            </h2>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#1A1A2E]">₹{itemTotal}</span>
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Delivery Partner Fee</span>
                {deliveryFee === 0 ? (
                  <span className="font-bold text-emerald-600">
                    {isPickup ? "FREE (Self Pickup)" : "FREE"}
                  </span>
                ) : (
                  <span className="font-semibold text-[#1A1A2E]">₹{deliveryFee}</span>
                )}
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Packaging & Safe Bag</span>
                {packagingFee === 0 ? (
                  <span className="font-bold text-emerald-600">FREE</span>
                ) : (
                  <span className="font-semibold text-[#1A1A2E]">₹{packagingFee}</span>
                )}
              </div>
              <div className="flex justify-between text-[#7C6FA0]">
                <span>Platform Support Fee</span>
                <span className="font-semibold text-[#1A1A2E]">₹{platformFee}</span>
              </div>

              {savings > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50 p-2 rounded-xl border border-emerald-200/60">
                  <span>Total Discount Savings</span>
                  <span>-₹{savings}</span>
                </div>
              )}

              <div className="h-px bg-[#E4E0F5] my-2" />

              <div className="flex justify-between items-center text-base sm:text-lg font-black text-[#1A1A2E]">
                <span>Order Total</span>
                <span className="text-[#5B21F5] font-extrabold">₹{totalPayable}</span>
              </div>
            </div>

            <div className="pt-1 text-[11px] text-[#7C6FA0] text-center flex items-center justify-center gap-1.5 bg-[#F0EEFF]/60 p-2 rounded-xl border border-[#E4E0F5]/70">
              <span className="text-[#5B21F5] font-bold">🔒 100% Safe Payment:</span>
              <span>Tap Pay for PhonePe or tap amount to choose COD / Cards</span>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          FIXED STABLE BOTTOM ACTION BAR (DOES NOT SCROLL)
         ══════════════════════════════════════════════════════ */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E0F5] px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          {/* LEFT: Amount to be paid + Recommended Gateway Icon (Tappable to change) */}
          <div
            onClick={handleAmountClick}
            className="cursor-pointer hover:opacity-90 active:scale-[0.98] transition-all group select-none min-w-0"
            title="Click to change payment method (PhonePe, COD, Cards, Net Banking)"
          >
            <div className="text-[10px] sm:text-xs font-bold text-[#7C6FA0] uppercase tracking-wider">
              Total to Pay
            </div>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-[#1A1A2E] font-display leading-none">
                ₹{totalPayable}
              </span>

              {/* Recommended Payment Gateway Icon Badge (Customer can tap to change) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAmountClick();
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 sm:py-1 rounded-xl bg-[#F4F1FF] hover:bg-[#EDE9FE] border border-[#E4E0F5] transition-all cursor-pointer group/btn active:scale-95 shadow-2xs"
                title="Tap to change payment method"
              >
                {selectedPaymentMethod === "cod" ? (
                  <span className="text-sm">💵</span>
                ) : selectedPaymentMethod === "card" ? (
                  <span className="text-sm">💳</span>
                ) : (
                  <span className="w-6 h-6 rounded-full bg-[#5f259f] text-white flex items-center justify-center text-xs font-black shadow-xs flex-shrink-0">
                    पे
                  </span>
                )}
                <span className="text-[10px] text-gray-500 group-hover/btn:text-[#5B21F5] font-bold">▾</span>
              </button>
            </div>
          </div>

          {/* RIGHT: Pay Button - Clicking directly opens default PhonePe gateway or confirms COD */}
          <button
            type="button"
            onClick={handlePayClick}
            disabled={!isPickup && !selectedAddress}
            className="flex-1 max-w-[180px] sm:max-w-[220px] bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] disabled:opacity-50 text-white font-extrabold py-3.5 px-4 sm:px-6 rounded-xl sm:rounded-2xl shadow-lg shadow-[#5B21F5]/25 flex items-center justify-center gap-2 transition-all cursor-pointer text-sm sm:text-base font-display active:scale-[0.98]"
          >
            <span>Pay</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4 sm:w-5 sm:h-5">
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* PhonePe Payment Gateway Modal */}
      <PhonePeGatewayModal
        isOpen={isPhonePeGatewayOpen}
        onClose={() => setIsPhonePeGatewayOpen(false)}
        amount={totalPayable}
        cartItems={cartItems}
        user={user}
        selectedAddress={(isPickup ? pickupAddress : selectedAddress) || { house: "My Location", street: "Station Road", area: "Station Road", city: "Morena" }}
        deliverySelection={delivery}
        onChangePaymentMethod={() => {
          setIsPhonePeGatewayOpen(false);
          handleAmountClick();
        }}
        onSuccess={(order, orderId, orderNumber) => {
          setIsPhonePeGatewayOpen(false);
          if (onPaymentSuccess) {
            onPaymentSuccess(order, orderId, orderNumber);
          } else {
            onProceedToPayment((isPickup ? pickupAddress : selectedAddress)!, delivery);
          }
        }}
      />

      {/* ══════════════════════════════════════════════════════
          SCREEN 2: SELECT DELIVERY LOCATION MODAL
         ══════════════════════════════════════════════════════ */}
      <SelectAddressModal
        isOpen={isSelectModalOpen}
        onClose={() => setIsSelectModalOpen(false)}
        addresses={addresses}
        selectedAddressId={selectedAddress?.id}
        onSelectAddress={(addr) => {
          setSelectedAddress(addr);
          setIsSelectModalOpen(false);
          manualOverrideRef.current = true;
          setAutoDetectedNotice("");
        }}
        onAddNewAddress={() => {
          setEditingAddr(null);
          setIsSelectModalOpen(false);
          setIsAddModalOpen(true);
        }}
        onEditAddress={(addr) => {
          setEditingAddr(addr);
          setIsSelectModalOpen(false);
          setIsAddModalOpen(true);
        }}
        onDeleteAddress={handleDeleteAddress}
      />

      {/* ══════════════════════════════════════════════════════
          SCREEN 3 & SCREEN 4: ADD ADDRESS MODAL (MAP + DETAILS)
         ══════════════════════════════════════════════════════ */}
      <AddAddressModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        user={user}
        editingAddress={editingAddr}
        onSaveAddress={handleSaveAddress}
      />
    </div>
  );
}
