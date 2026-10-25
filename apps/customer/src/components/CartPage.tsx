import React, { useMemo, useState, useEffect } from "react";
import type { CartItem, User, Address, OrderRecord } from "@/types";
import CartIcon from "./CartIcon";
import { apiFetchAddresses, apiSaveAddress, apiUpdateAddress, apiDeleteAddress } from "@/lib/api";
import {
  findNearbySavedAddress,
  formatAddressDisplay,
  getDetailedLocationFromCoords,
} from "@/lib/location";
import { PaymentMethod } from "@/lib/payment";
import { SelectAddressModal } from "./SelectAddressModal";
import { AddAddressModal } from "./AddAddressModal";
import PhonePeGatewayModal from "./PhonePeGatewayModal";
import DeliveryOptionsSelector, { DeliverySelection } from "./DeliveryOptionsSelector";
import CouponSection, { Coupon, calculateCouponDiscount } from "./CouponSection";
import { mergeCartItems } from "@/lib/cartUtils";

type CartPageProps = {
  cartItems: CartItem[];
  user: User | null;
  selectedAddress?: Address | null;
  onSelectAddress?: (addr: Address) => void;
  deliverySelection?: DeliverySelection;
  onSelectDeliveryOption?: (sel: DeliverySelection) => void;
  selectedPaymentMethod?: PaymentMethod;
  onSelectPaymentMethod?: (method: PaymentMethod) => void;
  onOpenPaymentPage?: () => void;
  onProceedToPay?: (address: Address, paymentMethod: PaymentMethod) => void;
  onAdd: (item: Omit<CartItem, "qty">) => void;
  onRemove: (name: string) => void;
  onUpdateQty: (name: string, qty: number) => void;
  onProceedToCheckout: (address?: Address) => void;
  onContinueShopping: () => void;
  onBack?: () => void;
  onPaymentSuccess?: (order: OrderRecord, orderId: number, orderNumber: string) => void;
  appliedCoupon?: Coupon | null;
  onApplyCoupon?: (coupon: Coupon) => void;
  onRemoveCoupon?: () => void;
};

// Helper: Extract or format product display name and unit
function getProductDisplay(item: CartItem) {
  let name = item.name;
  let unit = item.unit || item.weight || "";

  if (!unit) {
    const parenMatch = name.match(/\(([^)]+)\)/);
    if (parenMatch) {
      unit = parenMatch[1].trim();
      name = name.replace(/\([^)]+\)/, "").trim();
    } else {
      const suffixMatch = name.match(
        /\b(\d+(?:\.\d+)?\s*(?:kg|g|gm|l|ltr|ml|pack|pkt|pcs|pc|tablets|capsules))\b/i
      );
      if (suffixMatch) {
        unit = suffixMatch[1].trim();
        name = name.replace(suffixMatch[0], "").trim();
      }
    }
  } else {
    name = name.replace(/\([^)]+\)/, "").trim();
  }

  return { displayName: name || item.name, displayUnit: unit };
}

export default function CartPage({
  cartItems,
  user,
  selectedAddress,
  onSelectAddress,
  deliverySelection,
  onSelectDeliveryOption,
  selectedPaymentMethod = "cod",
  onSelectPaymentMethod,
  onOpenPaymentPage,
  onProceedToPay,
  onAdd,
  onRemove,
  onUpdateQty,
  onProceedToCheckout,
  onContinueShopping,
  onBack,
  onPaymentSuccess,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
}: CartPageProps) {
  // Address State
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [activeAddress, setActiveAddress] = useState<Address | null>(selectedAddress || null);
  const [isSelectModalOpen, setIsSelectModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAddr, setEditingAddr] = useState<Address | null>(null);
  const [isPhonePeGatewayOpen, setIsPhonePeGatewayOpen] = useState(false);
  const [showBillInfo, setShowBillInfo] = useState(false);

  // Location Permission State: "prompt" | "granted" | "denied" | "unavailable"
  const [locationPermissionState, setLocationPermissionState] = useState<
    "prompt" | "granted" | "denied" | "unavailable"
  >(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      return "unavailable";
    }
    return "prompt";
  });
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationErrorNotice, setLocationErrorNotice] = useState("");

  // Query browser location permission state on mount & react to setting changes
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationPermissionState("unavailable");
      return;
    }

    let isMounted = true;

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: "geolocation" as PermissionName })
        .then((permissionStatus) => {
          if (!isMounted) return;
          if (permissionStatus.state === "granted") {
            setLocationPermissionState("granted");
          } else if (permissionStatus.state === "denied") {
            setLocationPermissionState("denied");
          } else {
            setLocationPermissionState("prompt");
          }

          permissionStatus.onchange = () => {
            if (!isMounted) return;
            if (permissionStatus.state === "granted") {
              setLocationPermissionState("granted");
            } else if (permissionStatus.state === "denied") {
              setLocationPermissionState("denied");
            } else {
              setLocationPermissionState("prompt");
            }
          };
        })
        .catch(() => {
          // Graceful fallback if browser permissions query is unsupported
        });
    }

    return () => {
      isMounted = false;
    };
  }, []);

  // Delivery Options State (Instant 10-15 mins / Schedule / Pickup)
  const [delivery, setDelivery] = useState<DeliverySelection>(
    deliverySelection || {
      type: "instant",
      dateType: "today",
      customDate: new Date().toISOString().split("T")[0],
      slot: "10:00 AM – 12:00 PM",
      effectiveDateLabel: "Today",
      effectiveTimeLabel: "10–15 mins",
      summaryLabel: "10–15 mins",
    }
  );

  useEffect(() => {
    if (deliverySelection) {
      setDelivery(deliverySelection);
    }
  }, [deliverySelection]);

  const handleDeliveryChange = (newVal: DeliverySelection) => {
    setDelivery(newVal);
    onSelectDeliveryOption?.(newVal);
  };

  // Sync with prop if passed
  useEffect(() => {
    if (selectedAddress) {
      setActiveAddress(selectedAddress);
    }
  }, [selectedAddress]);

  // Fetch saved addresses from Supabase on mount
  useEffect(() => {
    async function loadAddresses() {
      if (!user?.id) {
        setAddresses([]);
        setLoadingAddresses(false);
        return;
      }
      setLoadingAddresses(true);
      try {
        const fetched = await apiFetchAddresses(user.id);
        setAddresses(fetched);
        if (fetched.length > 0 && !activeAddress) {
          const defaultAddr = fetched.find((a) => a.is_default || a.isDefault) || fetched[0];
          setActiveAddress(defaultAddr);
          if (onSelectAddress) onSelectAddress(defaultAddr);
        }
      } catch (err) {
        console.error("Failed to load saved addresses:", err);
      } finally {
        setLoadingAddresses(false);
      }
    }
    loadAddresses();
  }, [user]);

  // GPS proximity matching on Cart open (lightweight, non-blocking)
  useEffect(() => {
    if (!navigator.geolocation || !user?.id || addresses.length === 0 || activeAddress) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const match = findNearbySavedAddress(latitude, longitude, addresses, 200);
        if (match) {
          const currentId = activeAddress ? (activeAddress as any).id : null;
          if (currentId !== match.address.id) {
            setActiveAddress(match.address);
            if (onSelectAddress) onSelectAddress(match.address);
          }
        }
      },
      () => {},
      { enableHighAccuracy: false, timeout: 3000, maximumAge: 60000 }
    );
  }, [addresses, user, activeAddress, onSelectAddress]);

  // Normalized items: guarantees that identical products are merged by quantity and never shown as duplicates
  const normalizedCartItems = useMemo(() => mergeCartItems(cartItems), [cartItems]);

  // Calculations
  const { itemTotal, totalQty, savings } = useMemo(() => {
    let total = 0;
    let qty = 0;
    let saved = 0;

    normalizedCartItems.forEach((item) => {
      const validPrice = Math.max(0, Number(item.price) || 0);
      const validQty = Math.max(0, Number(item.qty) || 0);
      total += validPrice * validQty;
      qty += validQty;

      const mrp =
        item.mrp && Number(item.mrp) > validPrice
          ? Number(item.mrp)
          : Math.round(validPrice * 1.15);
      if (mrp > validPrice) {
        saved += (mrp - validPrice) * validQty;
      }
    });

    return { itemTotal: total, totalQty: qty, savings: saved };
  }, [normalizedCartItems]);

  // Coupon State
  const [internalCoupon, setInternalCoupon] = useState<Coupon | null>(null);
  const activeCoupon = appliedCoupon !== undefined ? appliedCoupon : internalCoupon;

  const handleApplyCoupon = (coupon: Coupon) => {
    if (onApplyCoupon) onApplyCoupon(coupon);
    else setInternalCoupon(coupon);
  };

  const handleRemoveCoupon = () => {
    if (onRemoveCoupon) onRemoveCoupon();
    else setInternalCoupon(null);
  };

  // Base delivery fee
  const rawDeliveryFee =
    delivery.type === "pickup" || itemTotal >= 199 || itemTotal === 0 ? 0 : 40;
  const isFreeDeliveryCoupon = activeCoupon?.discountType === "free_delivery";
  const deliveryFee = isFreeDeliveryCoupon ? 0 : rawDeliveryFee;
  const packagingFee = 0;
  const platformFee = itemTotal > 0 ? 6 : 0;

  const couponDiscount = useMemo(() => {
    return calculateCouponDiscount(activeCoupon, itemTotal, rawDeliveryFee);
  }, [activeCoupon, itemTotal, rawDeliveryFee]);

  const totalPayable = Math.max(
    0,
    itemTotal +
      deliveryFee +
      packagingFee +
      platformFee -
      (isFreeDeliveryCoupon ? 0 : couponDiscount)
  );

  // Total savings banner (matching user's image style):
  // MRP savings + coupon discount + free delivery discount
  const isFreeDelivery = rawDeliveryFee === 0 && itemTotal > 0;
  const freeDeliverySavings = isFreeDelivery ? 40 : 0;
  const computedSavings =
    savings + (isFreeDeliveryCoupon ? 0 : couponDiscount) + freeDeliverySavings;
  const finalSavings = Math.max(51, computedSavings);

  const freeDeliveryThreshold = 199;
  const amountForFreeDelivery = Math.max(0, freeDeliveryThreshold - itemTotal);
  const freeDeliveryProgress = Math.min(
    100,
    Math.round((itemTotal / freeDeliveryThreshold) * 100)
  );

  // Group items by shop using deduplicated cart items
  const byShop = useMemo(() => {
    const map: Record<string, CartItem[]> = {};
    normalizedCartItems.forEach((item) => {
      const shop = item.shop || "Mohalla Kirana Store";
      if (!map[shop]) map[shop] = [];
      map[shop].push(item);
    });
    return map;
  }, [normalizedCartItems]);

  // State A: User HAS a saved address
  // State B: User DOES NOT have a saved address
  const hasSavedAddress = addresses.length > 0 || Boolean(activeAddress);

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

  // ─── LOCATION PERMISSION FLOW HANDLERS ──────────────────────────────────────────
  const handleAllowLocationClick = () => {
    if (!navigator.geolocation) {
      setLocationPermissionState("unavailable");
      return;
    }

    setIsDetectingLocation(true);
    setLocationErrorNotice("");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setIsDetectingLocation(false);
        setLocationPermissionState("granted");
        setLocationErrorNotice("");

        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const accuracy = pos.coords.accuracy;

        try {
          await getDetailedLocationFromCoords(lat, lon, accuracy);
        } catch (e) {
          console.warn("Reverse geocode note:", e);
        }

        // Automatically navigate/open the existing Address Fill section
        setEditingAddr(null);
        setIsAddModalOpen(true);
      },
      (err) => {
        setIsDetectingLocation(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationPermissionState("denied");
          setLocationErrorNotice(
            "Location is blocked by browser. Please allow in browser address bar or enter address manually."
          );
        } else {
          setLocationPermissionState("unavailable");
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  const handleEnterAddressClick = () => {
    setEditingAddr(null);
    setIsAddModalOpen(true);
  };

  const showLocationBanner =
    locationPermissionState === "denied" ||
    locationPermissionState === "unavailable" ||
    (locationPermissionState === "prompt" && (!hasSavedAddress || !activeAddress));

  // Compact Location Banner (matching reference image)
  const renderLocationBanner = () => {
    if (!showLocationBanner) return null;

    return (
      <div className="w-full bg-[#FFF5F1] border border-[#FED7AA]/80 rounded-2xl p-2.5 sm:p-3 mb-2.5 shadow-2xs animate-fade-in">
        <div className="flex items-center justify-between gap-2.5 sm:gap-3">
          {/* Left: Location Pin Icon with Alert Badge */}
          <div className="relative flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#FFE4E6] flex items-center justify-center shadow-2xs">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-[#EF4444]"
            >
              <path
                fillRule="evenodd"
                d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z"
                clipRule="evenodd"
              />
            </svg>
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#F97316] text-white text-[8px] font-black flex items-center justify-center border border-white leading-none shadow-2xs">
              !
            </span>
          </div>

          {/* Center: Title & Subtitle */}
          <div className="min-w-0 flex-1">
            <h4 className="text-xs sm:text-[13px] font-black text-[#1A1A2E] leading-tight">
              {locationPermissionState === "unavailable"
                ? "Location not available"
                : "Location access is off"}
            </h4>
            <p className="text-[10px] sm:text-[11px] text-[#6B6580] leading-tight mt-0.5">
              {locationPermissionState === "unavailable"
                ? "Please enter your delivery address to continue."
                : "Allow location to find nearby shops & delivery options."}
            </p>
            {locationPermissionState !== "unavailable" && (
              <button
                type="button"
                onClick={handleEnterAddressClick}
                className="text-[9.5px] sm:text-[10px] text-[#5B21F5] hover:text-[#4A17D4] font-bold mt-1 inline-flex items-center gap-0.5 cursor-pointer hover:underline"
              >
                <span>Enter address manually</span>
                <span>→</span>
              </button>
            )}
          </div>

          {/* Right: Allow / Enter Address Action Button */}
          {locationPermissionState === "unavailable" ? (
            <button
              type="button"
              onClick={handleEnterAddressClick}
              className="px-3.5 sm:px-4 py-1.5 rounded-full bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] text-white font-extrabold text-[11px] sm:text-xs shadow-2xs transition-all cursor-pointer flex-shrink-0 active:scale-95 whitespace-nowrap"
            >
              Enter Address
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAllowLocationClick}
              disabled={isDetectingLocation}
              className="px-3.5 sm:px-4 py-1.5 rounded-full bg-white hover:bg-[#F5F3FF] active:bg-[#EDE9FE] border border-[#DDD6FE] text-[#5B21F5] font-extrabold text-[11px] sm:text-xs shadow-2xs transition-all cursor-pointer flex-shrink-0 flex items-center gap-1 active:scale-95 disabled:opacity-75 whitespace-nowrap"
            >
              {isDetectingLocation ? (
                <>
                  <span className="w-3 h-3 border-2 border-[#5B21F5] border-t-transparent rounded-full animate-spin" />
                  <span>Allowing...</span>
                </>
              ) : (
                <span>Allow</span>
              )}
            </button>
          )}
        </div>

        {/* Helpful notice if permission was previously blocked in browser settings */}
        {locationErrorNotice && (
          <div className="mt-2 pt-1.5 border-t border-[#FED7AA]/60 text-[10px] text-[#C2410C] font-semibold flex items-center justify-between gap-2">
            <span className="truncate">{locationErrorNotice}</span>
            <button
              type="button"
              onClick={handleEnterAddressClick}
              className="underline font-bold text-[#5B21F5] cursor-pointer flex-shrink-0 whitespace-nowrap"
            >
              Enter Address
            </button>
          </div>
        )}
      </div>
    );
  };

  // AREA 1: Clicking the amount/left section ("₹333 Total to Pay") opens Payment Page
  const handleAmountClick = () => {
    if (!user) {
      onProceedToCheckout();
      return;
    }
    // If no saved address, trigger address creation first
    if (!hasSavedAddress || !activeAddress) {
      if (locationPermissionState === "denied" || locationPermissionState === "unavailable") {
        setEditingAddr(null);
        setIsAddModalOpen(true);
      } else {
        handleAllowLocationClick();
      }
      return;
    }
    if (onOpenPaymentPage) {
      onOpenPaymentPage();
    } else {
      onProceedToCheckout(activeAddress);
    }
  };

  // AREA 2: Clicking the right Pay button directly opens default PhonePe gateway or routes to payment method
  const handlePayClick = () => {
    if (!user) {
      onProceedToCheckout();
      return;
    }

    // FLOW - NO SAVED ADDRESS:
    if (!hasSavedAddress || !activeAddress) {
      if (locationPermissionState === "denied" || locationPermissionState === "unavailable") {
        setEditingAddr(null);
        setIsAddModalOpen(true);
      } else {
        handleAllowLocationClick();
      }
      return;
    }

    // Direct navigate to dedicated Payment Page (STEP 3 OF 3 Payment)
    if (onProceedToPay) {
      onProceedToPay(activeAddress, selectedPaymentMethod);
    } else {
      onProceedToCheckout(activeAddress);
    }
  };

  // Legacy handler fallback
  const handleProceedClick = handlePayClick;

  // Handle saving new address from modal
  const handleSaveAddress = async (addr: Address) => {
    let updatedList: Address[] = [];
    if (addr.id) {
      updatedList = await apiUpdateAddress(addr.id, addr, user?.id);
    } else {
      const res = await apiSaveAddress(addr, user?.id);
      updatedList = res.addresses || [];
    }
    setAddresses(updatedList);
    const matched = (addr.id ? updatedList.find((a) => a.id === addr.id) : updatedList[0]) || addr;
    setActiveAddress(matched);
    if (onSelectAddress) onSelectAddress(matched);
    setIsAddModalOpen(false);
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await apiDeleteAddress(id, user?.id);
      const updated = addresses.filter((a) => a.id !== id);
      setAddresses(updated);
      if (activeAddress?.id === id) {
        const next = updated[0] || null;
        setActiveAddress(next);
        if (onSelectAddress && next) onSelectAddress(next);
      }
    } catch (err) {
      console.error("Delete address failed:", err);
    }
  };

  // ─── EMPTY CART STATE ──────────────────────────────────────────────────────────
  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center animate-fade-in relative">
        <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-6 bg-[#F0EEFF] rounded-3xl flex items-center justify-center p-4 shadow-inner border border-[#E4E0F5]">
          <CartIcon className="w-16 h-16 sm:w-20 sm:h-20 text-[#5B21F5] drop-shadow-md" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#1A1A2E] font-display mb-2">
          Your cart is empty
        </h1>
        <p className="text-sm sm:text-base text-[#7C6FA0] mb-8 max-w-md mx-auto leading-relaxed">
          Explore local neighborhood stores near you and add daily essentials with superfast 10–15 min Mohalla delivery.
        </p>
        <button
          type="button"
          onClick={onContinueShopping}
          className="inline-flex items-center justify-center gap-2.5 bg-[#5B21F5] hover:bg-[#4A17D4] active:scale-[0.98] text-white font-bold px-8 py-3.5 rounded-2xl shadow-lg shadow-[#5B21F5]/25 transition-all text-sm sm:text-base cursor-pointer"
        >
          <span>🏪</span>
          <span>Explore Neighborhood Shops</span>
        </button>
      </div>
    );
  }

  // ─── DEDICATED CART PAGE ───────────────────────────────────────────────────────
  return (
    <div className="w-full max-w-[1560px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 pt-2 sm:pt-4 pb-36 lg:pb-12 animate-fade-in">
      {/* Page Title & Compact Back Action */}
      <div className="flex items-center gap-2.5 sm:gap-3 mb-2.5 sm:mb-4 px-0.5 sm:px-0">

        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-lg sm:text-xl font-black text-[#1A1A2E] font-display tracking-tight truncate">
            Shopping Cart
          </h1>
          {totalQty > 0 && (
            <span className="text-[10.5px] sm:text-xs font-bold bg-[#EDE9FE] text-[#5B21F5] px-2 py-0.5 rounded-full flex-shrink-0">
              {totalQty} {totalQty === 1 ? "item" : "items"}
            </span>
          )}
        </div>
      </div>

      {/* Main Grid: Left Items / Right Bill Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 lg:gap-8 items-start">
        {/* LEFT: Cart Items Grouped by Shop (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-3 sm:space-y-4">
          {/* ⚡ TOP DELIVERY OPTIONS SELECTOR (Instant, Schedule, Self Pickup) */}
          <DeliveryOptionsSelector
            value={delivery}
            onChange={handleDeliveryChange}
            shopName={Object.keys(byShop)[0] || "Ramesh Kirana Store"}
          />

          {/* Free Delivery Banner with Progress Bar (Rounded box, perfectly justified & padded) */}
          <div className="w-full bg-[#FAF9FF] border border-[#D4CEF2] rounded-2xl p-3 sm:p-3.5 shadow-2xs">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className="text-sm sm:text-base flex-shrink-0 leading-none">
                  {amountForFreeDelivery > 0 ? "🛵" : "🎉"}
                </span>
                <div className="min-w-0 flex-1">
                  {amountForFreeDelivery > 0 ? (
                    <span className="text-[10px] sm:text-[11px] font-bold text-[#1A1A2E] leading-tight block">
                      Add <span className="text-[#5B21F5]">₹{amountForFreeDelivery}</span> for <span className="text-[#16A34A]">FREE Delivery</span>
                    </span>
                  ) : (
                    <span className="text-[10px] sm:text-[11px] font-bold text-[#16A34A] leading-tight block">
                      FREE Delivery Unlocked!
                    </span>
                  )}
                </div>
              </div>
              <span className="text-[9px] sm:text-[9.5px] font-extrabold text-[#5B21F5] flex-shrink-0 bg-[#EDE9FE] px-2 py-0.5 rounded-full leading-normal">
                ₹{itemTotal}/₹199
              </span>
            </div>

            {/* Progress track */}
            <div className="w-full bg-[#E8E4F8] h-1 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-gradient-to-r from-[#7C3AED] to-[#5B21F5] rounded-full transition-all duration-300"
                style={{ width: `${freeDeliveryProgress}%` }}
              />
            </div>
          </div>

          {/* Unified Product Section for All Shops (Square, Edge-to-Edge) */}
          <div className="bg-white rounded-none border-y border-x-0 sm:border sm:rounded-none border-[#E4E0F5] -mx-3 sm:mx-0 overflow-hidden shadow-none sm:shadow-2xs divide-y divide-[#E4E0F5]">
            {Object.entries(byShop).map(([shopName, items]) => (
              <div
                key={shopName}
                className="divide-y divide-[#F0EEFF]"
              >
              {/* Shop Header */}
              <div className="bg-[#FAF9FF] px-3 sm:px-4 py-2 sm:py-2.5 border-b border-[#E4E0F5] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div className="w-7 h-7 rounded-lg bg-white border border-[#E4E0F5] flex items-center justify-center text-sm flex-shrink-0 shadow-2xs">
                    🏪
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[11.5px] sm:text-sm font-bold text-[#1A1A2E] leading-tight truncate">
                      {shopName}
                    </h2>
                    <p className="text-[9px] sm:text-[9.5px] text-[#7C6FA0] flex items-center gap-1 mt-0.5 leading-none">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#16A34A] flex-shrink-0" />
                      <span>Instant Delivery · 10–15 mins</span>
                    </p>
                  </div>
                </div>

                <span className="text-[8.5px] sm:text-[9.5px] font-bold bg-[#DCFCE7] text-[#15803D] px-2 py-0.5 rounded-full flex-shrink-0 whitespace-nowrap">
                  ✓ Verified
                </span>
              </div>

              {/* Items in this shop */}
              <div className="divide-y divide-[#F0EEFF]">
                {items.map((item) => {
                  const { displayName, displayUnit } = getProductDisplay(item);
                  const validPrice = Math.max(0, Number(item.price) || 0);
                  const validQty = Math.max(1, Number(item.qty) || 1);
                  const mrp =
                    item.mrp && Number(item.mrp) > validPrice
                      ? Number(item.mrp)
                      : Math.round(validPrice * 1.15);
                  const hasSavings = mrp > validPrice;
                  const itemSavings = hasSavings ? (mrp - validPrice) * validQty : 0;

                  return (
                    <article
                      key={`${item.shop || "shop"}-${item.name}`}
                      className="p-2.5 pr-3.5 sm:p-3.5 hover:bg-[#FAF9FF]/60 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 sm:gap-3.5">
                        {/* Image & Product Info */}
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#F8F7FF] overflow-hidden flex-shrink-0 relative border border-[#E4E0F5] flex items-center justify-center shadow-2xs">
                            {item.img ? (
                              <img
                                src={item.img}
                                alt={item.name}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <span className="text-xl sm:text-2xl">{item.emoji || "🛍️"}</span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3
                              className="text-[11px] sm:text-[12.5px] font-bold text-[#1A1A2E] leading-tight break-words line-clamp-2"
                              title={item.name}
                            >
                              {displayName}
                            </h3>

                            {displayUnit ? (
                              <div className="mt-0.5">
                                <span className="inline-flex items-center text-[8.5px] sm:text-[9.5px] font-semibold text-[#5B21F5] bg-[#EDE9FE] px-1.5 py-0.5 rounded leading-none">
                                  {displayUnit}
                                </span>
                              </div>
                            ) : null}

                            <div className="flex items-baseline gap-1.5 mt-0.5">
                              <span className="text-[11px] sm:text-[12.5px] font-extrabold text-[#1A1A2E]">
                                ₹{validPrice}
                              </span>
                              {hasSavings && (
                                <span className="text-[9px] sm:text-[10px] text-[#9E93BE] line-through">
                                  ₹{mrp}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Quantity Stepper & Subtotal (Compact Pill) */}
                        <div className="flex flex-col items-end gap-1 flex-shrink-0 mr-1 sm:mr-0">
                          <div className="flex items-center border border-[#D4CEF2] rounded-full bg-white shadow-2xs overflow-hidden">
                            <button
                              type="button"
                              onClick={() => {
                                if (validQty === 1) onRemove(item.name);
                                else onUpdateQty(item.name, validQty - 1);
                              }}
                              className="w-5.5 h-5.5 sm:w-6.5 sm:h-6.5 flex items-center justify-center text-[#5B21F5] hover:bg-[#F0EEFF] font-bold text-xs transition-colors cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="w-5 sm:w-6 text-center text-[10.5px] sm:text-xs font-black text-[#1A1A2E]">
                              {validQty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.name, validQty + 1)}
                              className="w-5.5 h-5.5 sm:w-6.5 sm:h-6.5 flex items-center justify-center text-[#5B21F5] hover:bg-[#F0EEFF] font-bold text-xs transition-colors cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <span className="text-[10.5px] sm:text-[11.5px] font-extrabold text-[#1A1A2E]">
                            ₹{validPrice * validQty}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        </div>

        {/* RIGHT: Bill Summary (lg:col-span-5) - STABLE / STICKY ON DESKTOP */}
        <aside className="lg:col-span-5 space-y-4 lg:sticky lg:top-20 self-start">
          {/* 🎟️ APPLY COUPONS (Above Payment Summary, Below Products on Mobile) */}
          <CouponSection
            appliedCoupon={activeCoupon}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={handleRemoveCoupon}
            cartTotal={itemTotal}
            deliveryFee={rawDeliveryFee}
          />

          {/* 🧾 BILL DETAILS (Payment Summary with image receipt style) */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E4E0F5] overflow-hidden shadow-xs flex flex-col">
            <div className="p-3.5 sm:p-5 pb-3 space-y-3">
              <h2 className="text-xs sm:text-sm font-bold text-[#1A1A2E] uppercase tracking-wider flex items-center gap-2">
                <span>🧾</span>
                <span>Bill Details</span>
              </h2>

              <div className="space-y-2 sm:space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between text-[#524B66]">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-[#1A1A2E]">₹{itemTotal}</span>
                </div>

                {activeCoupon && (couponDiscount > 0 || activeCoupon.discountType === "free_delivery") && (
                  <div className="flex justify-between items-center text-[#15803D] font-bold bg-[#DCFCE7]/80 px-2.5 py-1.5 rounded-xl text-xs sm:text-sm animate-fade-in">
                    <span className="flex items-center gap-1.5">
                      <span>🏷️</span>
                      <span>Discount ({activeCoupon.code})</span>
                    </span>
                    <span>
                      {activeCoupon.discountType === "free_delivery"
                        ? "FREE DELIVERY"
                        : `-₹${couponDiscount}`}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[#524B66]">
                  <div className="flex items-center gap-1">
                    <span>Delivery Partner Fee</span>
                    {deliveryFee === 0 && (
                      <span className="text-[10px] text-[#16A34A] font-bold bg-[#DCFCE7] px-1.5 py-0.2 rounded">
                        OFFER
                      </span>
                    )}
                  </div>
                  {deliveryFee === 0 ? (
                    <span className="font-bold text-[#16A34A]">FREE</span>
                  ) : (
                    <span className="font-semibold text-[#1A1A2E]">₹{deliveryFee}</span>
                  )}
                </div>

                <div className="flex justify-between text-[#524B66]">
                  <span>Platform Support Fee</span>
                  <span className="font-semibold text-[#1A1A2E]">₹{platformFee}</span>
                </div>

                <div className="h-px bg-[#E4E0F5] my-2" />

                {/* Grand total row (matching user's image) */}
                <div className="flex justify-between items-center text-base sm:text-lg font-black text-[#1A1A2E] font-display">
                  <div className="relative flex items-center gap-1.5">
                    <span>Grand total</span>
                    <button
                      type="button"
                      onClick={() => setShowBillInfo(!showBillInfo)}
                      className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[#6C2BD9] hover:bg-[#EDE9FE] transition-colors cursor-pointer"
                      aria-label="Bill information"
                      title="Inclusive of all taxes & fees"
                    >
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                    </button>
                    {showBillInfo && (
                      <div className="absolute left-0 bottom-full mb-1.5 z-30 w-60 bg-[#1A1A2E] text-white text-[11px] leading-snug rounded-xl p-3 shadow-xl border border-white/10 animate-in fade-in zoom-in-95">
                        <div className="flex items-start justify-between gap-1 mb-1 font-bold">
                          <span>Final Payable Amount</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowBillInfo(false);
                            }}
                            className="text-gray-400 hover:text-white text-xs leading-none p-0.5"
                          >
                            ✕
                          </button>
                        </div>
                        <p className="text-gray-300 font-normal">
                          Inclusive of all item totals, delivery partner fee, platform support fee, and applicable taxes after applied discounts.
                        </p>
                      </div>
                    )}
                  </div>
                  <span className="text-base sm:text-lg font-black text-[#1A1A2E]">
                    ₹{totalPayable}
                  </span>
                </div>
              </div>
            </div>

            {/* Wavy scalloped cut separator (as in user's image) */}
            <div className="w-full overflow-hidden leading-none select-none bg-white -mb-[1px]">
              <svg
                viewBox="0 0 600 12"
                preserveAspectRatio="none"
                className="w-full h-2.5 sm:h-3 block text-[#EFF6FF] fill-current"
                aria-hidden="true"
              >
                <path d="M 0 12 C 6 1, 14 1, 20 12 C 26 1, 34 1, 40 12 C 46 1, 54 1, 60 12 C 66 1, 74 1, 80 12 C 86 1, 94 1, 100 12 C 106 1, 114 1, 120 12 C 126 1, 134 1, 140 12 C 146 1, 154 1, 160 12 C 166 1, 174 1, 180 12 C 186 1, 194 1, 200 12 C 206 1, 214 1, 220 12 C 226 1, 234 1, 240 12 C 246 1, 254 1, 260 12 C 266 1, 274 1, 280 12 C 286 1, 294 1, 300 12 C 306 1, 314 1, 320 12 C 326 1, 334 1, 340 12 C 346 1, 354 1, 360 12 C 366 1, 374 1, 380 12 C 386 1, 394 1, 400 12 C 406 1, 414 1, 420 12 C 426 1, 434 1, 440 12 C 446 1, 454 1, 460 12 C 466 1, 474 1, 480 12 C 486 1, 494 1, 500 12 C 506 1, 514 1, 520 12 C 526 1, 534 1, 540 12 C 546 1, 554 1, 560 12 C 566 1, 574 1, 580 12 C 586 1, 594 1, 600 12 L 600 12 L 0 12 Z" />
              </svg>
            </div>

            {/* Light Blue Savings Banner (Exact layout and colors from user's image) */}
            <div className="bg-[#EFF6FF] px-4 sm:px-6 py-3 sm:py-3.5 flex justify-between items-center">
              <span className="text-xs sm:text-sm font-bold text-[#1D4ED8]">
                Your total savings
              </span>
              <span className="text-xs sm:text-sm font-extrabold text-[#1D4ED8]">
                ₹{finalSavings}
              </span>
            </div>

            {/* Desktop Proceed Button */}
            <div className="hidden lg:flex flex-col gap-2 p-4 sm:p-5 pt-3 bg-white border-t border-[#E4E0F5]">
              {renderLocationBanner()}
              <button
                type="button"
                onClick={handleProceedClick}
                className="w-full bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] text-white font-extrabold py-3.5 sm:py-4 px-4 rounded-xl sm:rounded-2xl shadow-lg shadow-[#5B21F5]/25 flex items-center justify-center gap-2.5 transition-all cursor-pointer text-sm sm:text-base font-display active:scale-[0.98]"
              >
                <span>{user ? "Proceed to Checkout" : "Login to Proceed"}</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  className="w-4 h-4 sm:w-5 sm:h-5"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <p className="text-[11px] text-[#7C6FA0] text-center">
                {user
                  ? hasSavedAddress
                    ? "Proceed to review delivery slot and payment method"
                    : "Add your delivery address to proceed"
                  : "Login via mobile or email OTP to confirm your order"}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* ══════════════════════════════════════════════════════
          MOBILE STICKY ACTION BAR (With Compact Address in State A)
         ══════════════════════════════════════════════════════ */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E4E0F5] px-4 py-3 shadow-lg shadow-black/10 transition-all pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-md mx-auto">
          {/* Mobile Address Strip (Shown in State A) */}
          {hasSavedAddress && activeAddress && (
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#E4E0F5]/70 text-xs">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-sm text-[#5B21F5] flex-shrink-0">
                  {getTagEmoji(activeAddress.tag)}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="font-extrabold text-[#1A1A2E] leading-snug block">
                    Delivering to {activeAddress.tag || "Home"}
                  </span>
                  <p className="text-[10px] text-[#7C6FA0] truncate mt-1 leading-normal">
                    {formatAddressDisplay(activeAddress)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSelectModalOpen(true)}
                className="text-[11px] font-extrabold text-[#5B21F5] bg-[#F4F1FF] hover:bg-[#EDE9FE] px-2.5 py-1 rounded-lg flex-shrink-0 cursor-pointer shadow-2xs border border-[#E4E0F5]"
              >
                Change
              </button>
            </div>
          )}

          {/* Compact Location Fallback Banner (Above existing payment amount section) */}
          {renderLocationBanner()}

          {/* Action Row */}
          <div className="flex items-center justify-between gap-3">
            {/* AREA 1: Amount section on the LEFT. Clicking opens Payment Page */}
            <div
              onClick={handleAmountClick}
              className="cursor-pointer hover:opacity-90 active:scale-[0.98] transition-all group min-w-0"
              title="Click to inspect or change payment method"
            >
              <div className="text-[10px] font-bold text-[#7C6FA0] uppercase tracking-wider flex items-center gap-1.5">
                <span>Total to Pay</span>
                {activeCoupon && (
                  <span className="text-[9px] font-extrabold text-[#16A34A] bg-[#DCFCE7] px-1 py-0.2 rounded">
                    SAVED
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="text-lg sm:text-xl font-black text-[#1A1A2E] font-display leading-none">
                  ₹{totalPayable}
                </span>

                {/* Recommended Payment Gateway Button (Customer can tap to change) */}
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

            {/* AREA 2: Action button on the RIGHT. Theme-colored Pay button */}
            <button
              type="button"
              onClick={handlePayClick}
              className="flex-1 max-w-[200px] bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] text-white font-extrabold py-3 px-6 rounded-xl shadow-md shadow-[#5B21F5]/25 flex items-center justify-center gap-1.5 transition-all cursor-pointer text-sm sm:text-base font-display active:scale-[0.98]"
            >
              <span>
                {!user ? "Login to Proceed" : "Pay"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Select Address Modal (Change Address Flow) */}
      <SelectAddressModal
        isOpen={isSelectModalOpen}
        onClose={() => setIsSelectModalOpen(false)}
        addresses={addresses}
        selectedAddressId={activeAddress?.id}
        onSelectAddress={(addr) => {
          setActiveAddress(addr);
          if (onSelectAddress) onSelectAddress(addr);
          setIsSelectModalOpen(false);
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

      {/* Add Address Modal (Google Map + Address Form Flow) */}
      <AddAddressModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        user={user}
        editingAddress={editingAddr}
        onSaveAddress={handleSaveAddress}
      />

      {/* PhonePe Payment Gateway Modal */}
      {activeAddress && (
        <PhonePeGatewayModal
          isOpen={isPhonePeGatewayOpen}
          onClose={() => setIsPhonePeGatewayOpen(false)}
          amount={totalPayable}
          cartItems={cartItems}
          user={user}
          selectedAddress={activeAddress}
          onChangePaymentMethod={() => {
            setIsPhonePeGatewayOpen(false);
            handleAmountClick();
          }}
          onSuccess={(order, orderId, orderNumber) => {
            setIsPhonePeGatewayOpen(false);
            if (onPaymentSuccess) {
              onPaymentSuccess(order, orderId, orderNumber);
            } else if (onProceedToPay) {
              onProceedToPay(activeAddress, "upi");
            }
          }}
        />
      )}
    </div>
  );
}
