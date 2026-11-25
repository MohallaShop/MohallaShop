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
      <div className="cartpage__container-001 animate-fade-in">
        <div className="cartpage__layout-001">
          {/* Left: Location Pin Icon with Alert Badge */}
          <div className="cartpage__pill-001">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="cartpage__icon-001"
            >
              <path
                fillRule="evenodd"
                d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z"
                clipRule="evenodd"
              />
            </svg>
            <span className="cartpage__status-badge-001">
              !
            </span>
          </div>

          {/* Center: Title & Subtitle */}
          <div className="cartpage__container-002">
            <h4 className="cartpage__heading-001">
              {locationPermissionState === "unavailable"
                ? "Location not available"
                : "Location access is off"}
            </h4>
            <p className="cartpage__copy-001">
              {locationPermissionState === "unavailable"
                ? "Please enter your delivery address to continue."
                : "Allow location to find nearby shops & delivery options."}
            </p>
            {locationPermissionState !== "unavailable" && (
              <button
                type="button"
                onClick={handleEnterAddressClick}
                className="cartpage__action-button-001"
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
              className="cartpage__action-button-002"
            >
              Enter Address
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAllowLocationClick}
              disabled={isDetectingLocation}
              className="cartpage__action-button-003"
            >
              {isDetectingLocation ? (
                <>
                  <span className="cartpage__status-badge-002" />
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
          <div className="cartpage__layout-002">
            <span className="cartpage__text-001">{locationErrorNotice}</span>
            <button
              type="button"
              onClick={handleEnterAddressClick}
              className="cartpage__action-button-004"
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
      <div className="cartpage__container-003 animate-fade-in">
        <div className="cartpage__layout-003">
          <CartIcon className="cartpage__carticon-001" />
        </div>
        <h1 className="cartpage__heading-002">
          Your cart is empty
        </h1>
        <p className="cartpage__copy-002">
          Explore local neighborhood stores near you and add daily essentials with superfast 10–15 min Mohalla delivery.
        </p>
        <button
          type="button"
          onClick={onContinueShopping}
          className="cartpage__action-button-005"
        >
          <span>🏪</span>
          <span>Explore Neighborhood Shops</span>
        </button>
      </div>
    );
  }

  // ─── DEDICATED CART PAGE ───────────────────────────────────────────────────────
  return (
    <div className="cartpage__container-004 animate-fade-in">
      {/* Page Title & Compact Back Action */}
      <div className="cartpage__layout-004">

        <div className="cartpage__layout-005">
          <h1 className="cartpage__heading-003">
            Shopping Cart
          </h1>
          {totalQty > 0 && (
            <span className="cartpage__status-badge-003">
              {totalQty} {totalQty === 1 ? "item" : "items"}
            </span>
          )}
        </div>
      </div>

      {/* Main Grid: Left Items / Right Bill Summary */}
      <div className="cartpage__grid-001">
        {/* LEFT: Cart Items Grouped by Shop (lg:col-span-7) */}
        <div className="cartpage__container-005">
          {/* ⚡ TOP DELIVERY OPTIONS SELECTOR (Instant, Schedule, Self Pickup) */}
          <DeliveryOptionsSelector
            value={delivery}
            onChange={handleDeliveryChange}
            shopName={Object.keys(byShop)[0] || "Ramesh Kirana Store"}
          />

          {/* Free Delivery Banner with Progress Bar (Rounded box, perfectly justified & padded) */}
          <div className="cartpage__container-006">
            <div className="cartpage__layout-006">
              <div className="cartpage__layout-007">
                <span className="cartpage__text-002">
                  {amountForFreeDelivery > 0 ? "🛵" : "🎉"}
                </span>
                <div className="cartpage__container-002">
                  {amountForFreeDelivery > 0 ? (
                    <span className="cartpage__text-003">
                      Add <span className="cartpage__text-004">₹{amountForFreeDelivery}</span> for <span className="cartpage__text-005">FREE Delivery</span>
                    </span>
                  ) : (
                    <span className="cartpage__text-006">
                      FREE Delivery Unlocked!
                    </span>
                  )}
                </div>
              </div>
              <span className="cartpage__status-badge-004">
                ₹{itemTotal}/₹199
              </span>
            </div>

            {/* Progress track */}
            <div className="cartpage__pill-002">
              <div
                className="cartpage__pill-003"
                style={{ width: `${freeDeliveryProgress}%` }}
              />
            </div>
          </div>

          {/* Unified Product Section for All Shops (Square, Edge-to-Edge) */}
          <div className="cartpage__container-007">
            {Object.entries(byShop).map(([shopName, items]) => (
              <div
                key={shopName}
                className="cartpage__container-008"
              >
              {/* Shop Header */}
              <div className="cartpage__layout-008">
                <div className="cartpage__layout-007">
                  <div className="cartpage__card-001">
                    🏪
                  </div>
                  <div className="cartpage__container-002">
                    <h2 className="cartpage__heading-004">
                      {shopName}
                    </h2>
                    <p className="cartpage__copy-003">
                      <span className="cartpage__status-badge-005" />
                      <span>Instant Delivery · 10–15 mins</span>
                    </p>
                  </div>
                </div>

                <span className="cartpage__status-badge-006">
                  ✓ Verified
                </span>
              </div>

              {/* Items in this shop */}
              <div className="cartpage__container-008">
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
                      className="cartpage__article-001"
                    >
                      <div className="cartpage__layout-009">
                        {/* Image & Product Info */}
                        <div className="cartpage__layout-010">
                          <div className="cartpage__layout-011">
                            {item.img ? (
                              <img
                                src={item.img}
                                alt={item.name}
                                className="cartpage__image-001"
                                loading="lazy"
                              />
                            ) : (
                              <span className="cartpage__text-007">{item.emoji || "🛍️"}</span>
                            )}
                          </div>

                          <div className="cartpage__container-002">
                            <h3
                              className="cartpage__heading-005"
                              title={item.name}
                            >
                              {displayName}
                            </h3>

                            {displayUnit ? (
                              <div className="cartpage__container-009">
                                <span className="cartpage__text-008">
                                  {displayUnit}
                                </span>
                              </div>
                            ) : null}

                            <div className="cartpage__layout-012">
                              <span className="cartpage__text-009">
                                ₹{validPrice}
                              </span>
                              {hasSavings && (
                                <span className="cartpage__text-010">
                                  ₹{mrp}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Quantity Stepper & Subtotal (Compact Pill) */}
                        <div className="cartpage__layout-013">
                          <div className="cartpage__card-002">
                            <button
                              type="button"
                              onClick={() => {
                                if (validQty === 1) onRemove(item.name);
                                else onUpdateQty(item.name, validQty - 1);
                              }}
                              className="cartpage__action-button-006"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="cartpage__text-011">
                              {validQty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.name, validQty + 1)}
                              className="cartpage__action-button-006"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <span className="cartpage__text-012">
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
        <aside className="cartpage__sidebar-001">
          {/* 🎟️ APPLY COUPONS (Above Payment Summary, Below Products on Mobile) */}
          <CouponSection
            appliedCoupon={activeCoupon}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={handleRemoveCoupon}
            cartTotal={itemTotal}
            deliveryFee={rawDeliveryFee}
          />

          {/* 🧾 BILL DETAILS (Payment Summary with image receipt style) */}
          <div className="cartpage__card-003">
            <div className="cartpage__container-010">
              <h2 className="cartpage__heading-006">
                <span>🧾</span>
                <span>Bill Details</span>
              </h2>

              <div className="cartpage__container-011">
                <div className="cartpage__layout-014">
                  <span>Items Subtotal</span>
                  <span className="cartpage__text-013">₹{itemTotal}</span>
                </div>

                {activeCoupon && (couponDiscount > 0 || activeCoupon.discountType === "free_delivery") && (
                  <div className="cartpage__layout-015 animate-fade-in">
                    <span className="cartpage__text-014">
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

                <div className="cartpage__layout-014">
                  <div className="cartpage__layout-016">
                    <span>Delivery Partner Fee</span>
                    {deliveryFee === 0 && (
                      <span className="cartpage__text-015 py-0.2">
                        OFFER
                      </span>
                    )}
                  </div>
                  {deliveryFee === 0 ? (
                    <span className="cartpage__text-016">FREE</span>
                  ) : (
                    <span className="cartpage__text-013">₹{deliveryFee}</span>
                  )}
                </div>

                <div className="cartpage__layout-014">
                  <span>Platform Support Fee</span>
                  <span className="cartpage__text-013">₹{platformFee}</span>
                </div>

                <div className="cartpage__container-012" />

                {/* Grand total row (matching user's image) */}
                <div className="cartpage__layout-017">
                  <div className="cartpage__layout-018">
                    <span>Grand total</span>
                    <button
                      type="button"
                      onClick={() => setShowBillInfo(!showBillInfo)}
                      className="cartpage__action-button-007"
                      aria-label="Bill information"
                      title="Inclusive of all taxes & fees"
                    >
                      <svg viewBox="0 0 20 20" fill="currentColor" className="cartpage__icon-002">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                    </button>
                    {showBillInfo && (
                      <div className="cartpage__container-013 animate-in fade-in zoom-in-95">
                        <div className="cartpage__layout-019">
                          <span>Final Payable Amount</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowBillInfo(false);
                            }}
                            className="cartpage__action-button-008"
                          >
                            ✕
                          </button>
                        </div>
                        <p className="cartpage__copy-004">
                          Inclusive of all item totals, delivery partner fee, platform support fee, and applicable taxes after applied discounts.
                        </p>
                      </div>
                    )}
                  </div>
                  <span className="cartpage__text-017">
                    ₹{totalPayable}
                  </span>
                </div>
              </div>
            </div>

            {/* Wavy scalloped cut separator (as in user's image) */}
            <div className="cartpage__container-014">
              <svg
                viewBox="0 0 600 12"
                preserveAspectRatio="none"
                className="cartpage__icon-003"
                aria-hidden="true"
              >
                <path d="M 0 12 C 6 1, 14 1, 20 12 C 26 1, 34 1, 40 12 C 46 1, 54 1, 60 12 C 66 1, 74 1, 80 12 C 86 1, 94 1, 100 12 C 106 1, 114 1, 120 12 C 126 1, 134 1, 140 12 C 146 1, 154 1, 160 12 C 166 1, 174 1, 180 12 C 186 1, 194 1, 200 12 C 206 1, 214 1, 220 12 C 226 1, 234 1, 240 12 C 246 1, 254 1, 260 12 C 266 1, 274 1, 280 12 C 286 1, 294 1, 300 12 C 306 1, 314 1, 320 12 C 326 1, 334 1, 340 12 C 346 1, 354 1, 360 12 C 366 1, 374 1, 380 12 C 386 1, 394 1, 400 12 C 406 1, 414 1, 420 12 C 426 1, 434 1, 440 12 C 446 1, 454 1, 460 12 C 466 1, 474 1, 480 12 C 486 1, 494 1, 500 12 C 506 1, 514 1, 520 12 C 526 1, 534 1, 540 12 C 546 1, 554 1, 560 12 C 566 1, 574 1, 580 12 C 586 1, 594 1, 600 12 L 600 12 L 0 12 Z" />
              </svg>
            </div>

            {/* Light Blue Savings Banner (Exact layout and colors from user's image) */}
            <div className="cartpage__layout-020">
              <span className="cartpage__text-018">
                Your total savings
              </span>
              <span className="cartpage__text-019">
                ₹{finalSavings}
              </span>
            </div>

            {/* Desktop Proceed Button */}
            <div className="cartpage__container-015">
              {renderLocationBanner()}
              <button
                type="button"
                onClick={handleProceedClick}
                className="cartpage__action-button-009"
              >
                <span>{user ? "Proceed to Checkout" : "Login to Proceed"}</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  className="cartpage__icon-004"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <p className="cartpage__copy-005">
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
      <div className="cartpage__container-016">
        <div className="cartpage__container-017">
          {/* Mobile Address Strip (Shown in State A) */}
          {hasSavedAddress && activeAddress && (
            <div className="cartpage__layout-021">
              <div className="cartpage__layout-022">
                <span className="cartpage__text-020">
                  {getTagEmoji(activeAddress.tag)}
                </span>
                <div className="cartpage__container-002">
                  <span className="cartpage__text-021">
                    Delivering to {activeAddress.tag || "Home"}
                  </span>
                  <p className="cartpage__copy-006">
                    {formatAddressDisplay(activeAddress)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSelectModalOpen(true)}
                className="cartpage__action-button-010"
              >
                Change
              </button>
            </div>
          )}

          {/* Compact Location Fallback Banner (Above existing payment amount section) */}
          {renderLocationBanner()}

          {/* Action Row */}
          <div className="cartpage__layout-023">
            {/* AREA 1: Amount section on the LEFT. Clicking opens Payment Page */}
            <div
              onClick={handleAmountClick}
              className="cartpage__container-018"
              title="Click to inspect or change payment method"
            >
              <div className="cartpage__layout-024">
                <span>Total to Pay</span>
                {activeCoupon && (
                  <span className="cartpage__text-022 py-0.2">
                    SAVED
                  </span>
                )}
              </div>
              <div className="cartpage__layout-025">
                <span className="cartpage__text-023">
                  ₹{totalPayable}
                </span>

                {/* Recommended Payment Gateway Button (Customer can tap to change) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAmountClick();
                  }}
                  className="cartpage__action-button-011"
                  title="Tap to change payment method"
                >
                  {selectedPaymentMethod === "cod" ? (
                    <span className="cartpage__text-024">💵</span>
                  ) : selectedPaymentMethod === "card" ? (
                    <span className="cartpage__text-024">💳</span>
                  ) : (
                    <span className="cartpage__status-badge-007">
                      पे
                    </span>
                  )}
                  <span className="cartpage__text-025">▾</span>
                </button>
              </div>
            </div>

            {/* AREA 2: Action button on the RIGHT. Theme-colored Pay button */}
            <button
              type="button"
              onClick={handlePayClick}
              className="cartpage__action-button-012"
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
