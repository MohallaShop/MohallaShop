import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState, useEffect } from "react";
import CartIcon from "./CartIcon";
import { apiFetchAddresses, apiSaveAddress, apiUpdateAddress, apiDeleteAddress } from "@/lib/api";
import { findNearbySavedAddress, formatAddressDisplay, getDetailedLocationFromCoords, } from "@/lib/location";
import { SelectAddressModal } from "./SelectAddressModal";
import { AddAddressModal } from "./AddAddressModal";
import PhonePeGatewayModal from "./PhonePeGatewayModal";
import DeliveryOptionsSelector from "./DeliveryOptionsSelector";
import CouponSection, { calculateCouponDiscount } from "./CouponSection";
import { mergeCartItems } from "@/lib/cartUtils";
// Helper: Extract or format product display name and unit
function getProductDisplay(item) {
    let name = item.name;
    let unit = item.unit || item.weight || "";
    if (!unit) {
        const parenMatch = name.match(/\(([^)]+)\)/);
        if (parenMatch) {
            unit = parenMatch[1].trim();
            name = name.replace(/\([^)]+\)/, "").trim();
        }
        else {
            const suffixMatch = name.match(/\b(\d+(?:\.\d+)?\s*(?:kg|g|gm|l|ltr|ml|pack|pkt|pcs|pc|tablets|capsules))\b/i);
            if (suffixMatch) {
                unit = suffixMatch[1].trim();
                name = name.replace(suffixMatch[0], "").trim();
            }
        }
    }
    else {
        name = name.replace(/\([^)]+\)/, "").trim();
    }
    return { displayName: name || item.name, displayUnit: unit };
}
export default function CartPage({ cartItems, user, selectedAddress, onSelectAddress, deliverySelection, onSelectDeliveryOption, selectedPaymentMethod = "cod", onSelectPaymentMethod, onOpenPaymentPage, onProceedToPay, onAdd, onRemove, onUpdateQty, onProceedToCheckout, onContinueShopping, onBack, onPaymentSuccess, appliedCoupon, onApplyCoupon, onRemoveCoupon, }) {
    // Address State
    const [addresses, setAddresses] = useState([]);
    const [loadingAddresses, setLoadingAddresses] = useState(true);
    const [activeAddress, setActiveAddress] = useState(selectedAddress || null);
    const [isSelectModalOpen, setIsSelectModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingAddr, setEditingAddr] = useState(null);
    const [isPhonePeGatewayOpen, setIsPhonePeGatewayOpen] = useState(false);
    const [showBillInfo, setShowBillInfo] = useState(false);
    // Location Permission State: "prompt" | "granted" | "denied" | "unavailable"
    const [locationPermissionState, setLocationPermissionState] = useState(() => {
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
                .query({ name: "geolocation" })
                .then((permissionStatus) => {
                if (!isMounted)
                    return;
                if (permissionStatus.state === "granted") {
                    setLocationPermissionState("granted");
                }
                else if (permissionStatus.state === "denied") {
                    setLocationPermissionState("denied");
                }
                else {
                    setLocationPermissionState("prompt");
                }
                permissionStatus.onchange = () => {
                    if (!isMounted)
                        return;
                    if (permissionStatus.state === "granted") {
                        setLocationPermissionState("granted");
                    }
                    else if (permissionStatus.state === "denied") {
                        setLocationPermissionState("denied");
                    }
                    else {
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
    const [delivery, setDelivery] = useState(deliverySelection || {
        type: "instant",
        dateType: "today",
        customDate: new Date().toISOString().split("T")[0],
        slot: "10:00 AM – 12:00 PM",
        effectiveDateLabel: "Today",
        effectiveTimeLabel: "10–15 mins",
        summaryLabel: "10–15 mins",
    });
    useEffect(() => {
        if (deliverySelection) {
            setDelivery(deliverySelection);
        }
    }, [deliverySelection]);
    const handleDeliveryChange = (newVal) => {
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
                    if (onSelectAddress)
                        onSelectAddress(defaultAddr);
                }
            }
            catch (err) {
                console.error("Failed to load saved addresses:", err);
            }
            finally {
                setLoadingAddresses(false);
            }
        }
        loadAddresses();
    }, [user]);
    // GPS proximity matching on Cart open (lightweight, non-blocking)
    useEffect(() => {
        if (!navigator.geolocation || !user?.id || addresses.length === 0 || activeAddress)
            return;
        navigator.geolocation.getCurrentPosition((pos) => {
            const { latitude, longitude } = pos.coords;
            const match = findNearbySavedAddress(latitude, longitude, addresses, 200);
            if (match) {
                const currentId = activeAddress ? activeAddress.id : null;
                if (currentId !== match.address.id) {
                    setActiveAddress(match.address);
                    if (onSelectAddress)
                        onSelectAddress(match.address);
                }
            }
        }, () => { }, { enableHighAccuracy: false, timeout: 3000, maximumAge: 60000 });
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
            const mrp = item.mrp && Number(item.mrp) > validPrice
                ? Number(item.mrp)
                : Math.round(validPrice * 1.15);
            if (mrp > validPrice) {
                saved += (mrp - validPrice) * validQty;
            }
        });
        return { itemTotal: total, totalQty: qty, savings: saved };
    }, [normalizedCartItems]);
    // Coupon State
    const [internalCoupon, setInternalCoupon] = useState(null);
    const activeCoupon = appliedCoupon !== undefined ? appliedCoupon : internalCoupon;
    const handleApplyCoupon = (coupon) => {
        if (onApplyCoupon)
            onApplyCoupon(coupon);
        else
            setInternalCoupon(coupon);
    };
    const handleRemoveCoupon = () => {
        if (onRemoveCoupon)
            onRemoveCoupon();
        else
            setInternalCoupon(null);
    };
    // Base delivery fee
    const rawDeliveryFee = delivery.type === "pickup" || itemTotal >= 199 || itemTotal === 0 ? 0 : 40;
    const isFreeDeliveryCoupon = activeCoupon?.discountType === "free_delivery";
    const deliveryFee = isFreeDeliveryCoupon ? 0 : rawDeliveryFee;
    const packagingFee = 0;
    const platformFee = itemTotal > 0 ? 6 : 0;
    const couponDiscount = useMemo(() => {
        return calculateCouponDiscount(activeCoupon, itemTotal, rawDeliveryFee);
    }, [activeCoupon, itemTotal, rawDeliveryFee]);
    const totalPayable = Math.max(0, itemTotal +
        deliveryFee +
        packagingFee +
        platformFee -
        (isFreeDeliveryCoupon ? 0 : couponDiscount));
    // Total savings banner (matching user's image style):
    // MRP savings + coupon discount + free delivery discount
    const isFreeDelivery = rawDeliveryFee === 0 && itemTotal > 0;
    const freeDeliverySavings = isFreeDelivery ? 40 : 0;
    const computedSavings = savings + (isFreeDeliveryCoupon ? 0 : couponDiscount) + freeDeliverySavings;
    const finalSavings = Math.max(51, computedSavings);
    const freeDeliveryThreshold = 199;
    const amountForFreeDelivery = Math.max(0, freeDeliveryThreshold - itemTotal);
    const freeDeliveryProgress = Math.min(100, Math.round((itemTotal / freeDeliveryThreshold) * 100));
    // Group items by shop using deduplicated cart items
    const byShop = useMemo(() => {
        const map = {};
        normalizedCartItems.forEach((item) => {
            const shop = item.shop || "Mohalla Kirana Store";
            if (!map[shop])
                map[shop] = [];
            map[shop].push(item);
        });
        return map;
    }, [normalizedCartItems]);
    // State A: User HAS a saved address
    // State B: User DOES NOT have a saved address
    const hasSavedAddress = addresses.length > 0 || Boolean(activeAddress);
    const getTagEmoji = (tag) => {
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
        navigator.geolocation.getCurrentPosition(async (pos) => {
            setIsDetectingLocation(false);
            setLocationPermissionState("granted");
            setLocationErrorNotice("");
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            const accuracy = pos.coords.accuracy;
            try {
                await getDetailedLocationFromCoords(lat, lon, accuracy);
            }
            catch (e) {
                console.warn("Reverse geocode note:", e);
            }
            // Automatically navigate/open the existing Address Fill section
            setEditingAddr(null);
            setIsAddModalOpen(true);
        }, (err) => {
            setIsDetectingLocation(false);
            if (err.code === err.PERMISSION_DENIED) {
                setLocationPermissionState("denied");
                setLocationErrorNotice("Location is blocked by browser. Please allow in browser address bar or enter address manually.");
            }
            else {
                setLocationPermissionState("unavailable");
            }
        }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
    };
    const handleEnterAddressClick = () => {
        setEditingAddr(null);
        setIsAddModalOpen(true);
    };
    const showLocationBanner = locationPermissionState === "denied" ||
        locationPermissionState === "unavailable" ||
        (locationPermissionState === "prompt" && (!hasSavedAddress || !activeAddress));
    // Compact Location Banner (matching reference image)
    const renderLocationBanner = () => {
        if (!showLocationBanner)
            return null;
        return (_jsxs("div", { className: "cartpage__container-001 animate-fade-in", children: [_jsxs("div", { className: "cartpage__layout-001", children: [_jsxs("div", { className: "cartpage__pill-001", children: [_jsx("svg", { viewBox: "0 0 24 24", fill: "currentColor", className: "cartpage__icon-001", children: _jsx("path", { fillRule: "evenodd", d: "M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z", clipRule: "evenodd" }) }), _jsx("span", { className: "cartpage__status-badge-001", children: "!" })] }), _jsxs("div", { className: "cartpage__container-002", children: [_jsx("h4", { className: "cartpage__heading-001", children: locationPermissionState === "unavailable"
                                        ? "Location not available"
                                        : "Location access is off" }), _jsx("p", { className: "cartpage__copy-001", children: locationPermissionState === "unavailable"
                                        ? "Please enter your delivery address to continue."
                                        : "Allow location to find nearby shops & delivery options." }), locationPermissionState !== "unavailable" && (_jsxs("button", { type: "button", onClick: handleEnterAddressClick, className: "cartpage__action-button-001", children: [_jsx("span", { children: "Enter address manually" }), _jsx("span", { children: "\u2192" })] }))] }), locationPermissionState === "unavailable" ? (_jsx("button", { type: "button", onClick: handleEnterAddressClick, className: "cartpage__action-button-002", children: "Enter Address" })) : (_jsx("button", { type: "button", onClick: handleAllowLocationClick, disabled: isDetectingLocation, className: "cartpage__action-button-003", children: isDetectingLocation ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "cartpage__status-badge-002" }), _jsx("span", { children: "Allowing..." })] })) : (_jsx("span", { children: "Allow" })) }))] }), locationErrorNotice && (_jsxs("div", { className: "cartpage__layout-002", children: [_jsx("span", { className: "cartpage__text-001", children: locationErrorNotice }), _jsx("button", { type: "button", onClick: handleEnterAddressClick, className: "cartpage__action-button-004", children: "Enter Address" })] }))] }));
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
            }
            else {
                handleAllowLocationClick();
            }
            return;
        }
        if (onOpenPaymentPage) {
            onOpenPaymentPage();
        }
        else {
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
            }
            else {
                handleAllowLocationClick();
            }
            return;
        }
        // Direct navigate to dedicated Payment Page (STEP 3 OF 3 Payment)
        if (onProceedToPay) {
            onProceedToPay(activeAddress, selectedPaymentMethod);
        }
        else {
            onProceedToCheckout(activeAddress);
        }
    };
    // Legacy handler fallback
    const handleProceedClick = handlePayClick;
    // Handle saving new address from modal
    const handleSaveAddress = async (addr) => {
        let updatedList = [];
        if (addr.id) {
            updatedList = await apiUpdateAddress(addr.id, addr, user?.id);
        }
        else {
            const res = await apiSaveAddress(addr, user?.id);
            updatedList = res.addresses || [];
        }
        setAddresses(updatedList);
        const matched = (addr.id ? updatedList.find((a) => a.id === addr.id) : updatedList[0]) || addr;
        setActiveAddress(matched);
        if (onSelectAddress)
            onSelectAddress(matched);
        setIsAddModalOpen(false);
    };
    const handleDeleteAddress = async (id) => {
        try {
            await apiDeleteAddress(id, user?.id);
            const updated = addresses.filter((a) => a.id !== id);
            setAddresses(updated);
            if (activeAddress?.id === id) {
                const next = updated[0] || null;
                setActiveAddress(next);
                if (onSelectAddress && next)
                    onSelectAddress(next);
            }
        }
        catch (err) {
            console.error("Delete address failed:", err);
        }
    };
    // ─── EMPTY CART STATE ──────────────────────────────────────────────────────────
    if (cartItems.length === 0) {
        return (_jsxs("div", { className: "cartpage__container-003 animate-fade-in", children: [_jsx("div", { className: "cartpage__layout-003", children: _jsx(CartIcon, { className: "cartpage__carticon-001" }) }), _jsx("h1", { className: "cartpage__heading-002", children: "Your cart is empty" }), _jsx("p", { className: "cartpage__copy-002", children: "Explore local neighborhood stores near you and add daily essentials with superfast 10\u201315 min Mohalla delivery." }), _jsxs("button", { type: "button", onClick: onContinueShopping, className: "cartpage__action-button-005", children: [_jsx("span", { children: "\uD83C\uDFEA" }), _jsx("span", { children: "Explore Neighborhood Shops" })] })] }));
    }
    // ─── DEDICATED CART PAGE ───────────────────────────────────────────────────────
    return (_jsxs("div", { className: "cartpage__container-004 animate-fade-in", children: [_jsx("div", { className: "cartpage__layout-004", children: _jsxs("div", { className: "cartpage__layout-005", children: [_jsx("h1", { className: "cartpage__heading-003", children: "Shopping Cart" }), totalQty > 0 && (_jsxs("span", { className: "cartpage__status-badge-003", children: [totalQty, " ", totalQty === 1 ? "item" : "items"] }))] }) }), _jsxs("div", { className: "cartpage__grid-001", children: [_jsxs("div", { className: "cartpage__container-005", children: [_jsx(DeliveryOptionsSelector, { value: delivery, onChange: handleDeliveryChange, shopName: Object.keys(byShop)[0] || "Ramesh Kirana Store" }), _jsxs("div", { className: "cartpage__container-006", children: [_jsxs("div", { className: "cartpage__layout-006", children: [_jsxs("div", { className: "cartpage__layout-007", children: [_jsx("span", { className: "cartpage__text-002", children: amountForFreeDelivery > 0 ? "🛵" : "🎉" }), _jsx("div", { className: "cartpage__container-002", children: amountForFreeDelivery > 0 ? (_jsxs("span", { className: "cartpage__text-003", children: ["Add ", _jsxs("span", { className: "cartpage__text-004", children: ["\u20B9", amountForFreeDelivery] }), " for ", _jsx("span", { className: "cartpage__text-005", children: "FREE Delivery" })] })) : (_jsx("span", { className: "cartpage__text-006", children: "FREE Delivery Unlocked!" })) })] }), _jsxs("span", { className: "cartpage__status-badge-004", children: ["\u20B9", itemTotal, "/\u20B9199"] })] }), _jsx("div", { className: "cartpage__pill-002", children: _jsx("div", { className: "cartpage__pill-003", style: { width: `${freeDeliveryProgress}%` } }) })] }), _jsx("div", { className: "cartpage__container-007", children: Object.entries(byShop).map(([shopName, items]) => (_jsxs("div", { className: "cartpage__container-008", children: [_jsxs("div", { className: "cartpage__layout-008", children: [_jsxs("div", { className: "cartpage__layout-007", children: [_jsx("div", { className: "cartpage__card-001", children: "\uD83C\uDFEA" }), _jsxs("div", { className: "cartpage__container-002", children: [_jsx("h2", { className: "cartpage__heading-004", children: shopName }), _jsxs("p", { className: "cartpage__copy-003", children: [_jsx("span", { className: "cartpage__status-badge-005" }), _jsx("span", { children: "Instant Delivery \u00B7 10\u201315 mins" })] })] })] }), _jsx("span", { className: "cartpage__status-badge-006", children: "\u2713 Verified" })] }), _jsx("div", { className: "cartpage__container-008", children: items.map((item) => {
                                                const { displayName, displayUnit } = getProductDisplay(item);
                                                const validPrice = Math.max(0, Number(item.price) || 0);
                                                const validQty = Math.max(1, Number(item.qty) || 1);
                                                const mrp = item.mrp && Number(item.mrp) > validPrice
                                                    ? Number(item.mrp)
                                                    : Math.round(validPrice * 1.15);
                                                const hasSavings = mrp > validPrice;
                                                const itemSavings = hasSavings ? (mrp - validPrice) * validQty : 0;
                                                return (_jsx("article", { className: "cartpage__article-001", children: _jsxs("div", { className: "cartpage__layout-009", children: [_jsxs("div", { className: "cartpage__layout-010", children: [_jsx("div", { className: "cartpage__layout-011", children: item.img ? (_jsx("img", { src: item.img, alt: item.name, className: "cartpage__image-001", loading: "lazy" })) : (_jsx("span", { className: "cartpage__text-007", children: item.emoji || "🛍️" })) }), _jsxs("div", { className: "cartpage__container-002", children: [_jsx("h3", { className: "cartpage__heading-005", title: item.name, children: displayName }), displayUnit ? (_jsx("div", { className: "cartpage__container-009", children: _jsx("span", { className: "cartpage__text-008", children: displayUnit }) })) : null, _jsxs("div", { className: "cartpage__layout-012", children: [_jsxs("span", { className: "cartpage__text-009", children: ["\u20B9", validPrice] }), hasSavings && (_jsxs("span", { className: "cartpage__text-010", children: ["\u20B9", mrp] }))] })] })] }), _jsxs("div", { className: "cartpage__layout-013", children: [_jsxs("div", { className: "cartpage__card-002", children: [_jsx("button", { type: "button", onClick: () => {
                                                                                    if (validQty === 1)
                                                                                        onRemove(item.name);
                                                                                    else
                                                                                        onUpdateQty(item.name, validQty - 1);
                                                                                }, className: "cartpage__action-button-006", "aria-label": "Decrease quantity", children: "\u2212" }), _jsx("span", { className: "cartpage__text-011", children: validQty }), _jsx("button", { type: "button", onClick: () => onUpdateQty(item.name, validQty + 1), className: "cartpage__action-button-006", "aria-label": "Increase quantity", children: "+" })] }), _jsxs("span", { className: "cartpage__text-012", children: ["\u20B9", validPrice * validQty] })] })] }) }, `${item.shop || "shop"}-${item.name}`));
                                            }) })] }, shopName))) })] }), _jsxs("aside", { className: "cartpage__sidebar-001", children: [_jsx(CouponSection, { appliedCoupon: activeCoupon, onApplyCoupon: handleApplyCoupon, onRemoveCoupon: handleRemoveCoupon, cartTotal: itemTotal, deliveryFee: rawDeliveryFee }), _jsxs("div", { className: "cartpage__card-003", children: [_jsxs("div", { className: "cartpage__container-010", children: [_jsxs("h2", { className: "cartpage__heading-006", children: [_jsx("span", { children: "\uD83E\uDDFE" }), _jsx("span", { children: "Bill Details" })] }), _jsxs("div", { className: "cartpage__container-011", children: [_jsxs("div", { className: "cartpage__layout-014", children: [_jsx("span", { children: "Items Subtotal" }), _jsxs("span", { className: "cartpage__text-013", children: ["\u20B9", itemTotal] })] }), activeCoupon && (couponDiscount > 0 || activeCoupon.discountType === "free_delivery") && (_jsxs("div", { className: "cartpage__layout-015 animate-fade-in", children: [_jsxs("span", { className: "cartpage__text-014", children: [_jsx("span", { children: "\uD83C\uDFF7\uFE0F" }), _jsxs("span", { children: ["Discount (", activeCoupon.code, ")"] })] }), _jsx("span", { children: activeCoupon.discountType === "free_delivery"
                                                                    ? "FREE DELIVERY"
                                                                    : `-₹${couponDiscount}` })] })), _jsxs("div", { className: "cartpage__layout-014", children: [_jsxs("div", { className: "cartpage__layout-016", children: [_jsx("span", { children: "Delivery Partner Fee" }), deliveryFee === 0 && (_jsx("span", { className: "cartpage__text-015 py-0.2", children: "OFFER" }))] }), deliveryFee === 0 ? (_jsx("span", { className: "cartpage__text-016", children: "FREE" })) : (_jsxs("span", { className: "cartpage__text-013", children: ["\u20B9", deliveryFee] }))] }), _jsxs("div", { className: "cartpage__layout-014", children: [_jsx("span", { children: "Platform Support Fee" }), _jsxs("span", { className: "cartpage__text-013", children: ["\u20B9", platformFee] })] }), _jsx("div", { className: "cartpage__container-012" }), _jsxs("div", { className: "cartpage__layout-017", children: [_jsxs("div", { className: "cartpage__layout-018", children: [_jsx("span", { children: "Grand total" }), _jsx("button", { type: "button", onClick: () => setShowBillInfo(!showBillInfo), className: "cartpage__action-button-007", "aria-label": "Bill information", title: "Inclusive of all taxes & fees", children: _jsx("svg", { viewBox: "0 0 20 20", fill: "currentColor", className: "cartpage__icon-002", children: _jsx("path", { fillRule: "evenodd", d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z", clipRule: "evenodd" }) }) }), showBillInfo && (_jsxs("div", { className: "cartpage__container-013 animate-in fade-in zoom-in-95", children: [_jsxs("div", { className: "cartpage__layout-019", children: [_jsx("span", { children: "Final Payable Amount" }), _jsx("button", { type: "button", onClick: (e) => {
                                                                                            e.stopPropagation();
                                                                                            setShowBillInfo(false);
                                                                                        }, className: "cartpage__action-button-008", children: "\u2715" })] }), _jsx("p", { className: "cartpage__copy-004", children: "Inclusive of all item totals, delivery partner fee, platform support fee, and applicable taxes after applied discounts." })] }))] }), _jsxs("span", { className: "cartpage__text-017", children: ["\u20B9", totalPayable] })] })] })] }), _jsx("div", { className: "cartpage__container-014", children: _jsx("svg", { viewBox: "0 0 600 12", preserveAspectRatio: "none", className: "cartpage__icon-003", "aria-hidden": "true", children: _jsx("path", { d: "M 0 12 C 6 1, 14 1, 20 12 C 26 1, 34 1, 40 12 C 46 1, 54 1, 60 12 C 66 1, 74 1, 80 12 C 86 1, 94 1, 100 12 C 106 1, 114 1, 120 12 C 126 1, 134 1, 140 12 C 146 1, 154 1, 160 12 C 166 1, 174 1, 180 12 C 186 1, 194 1, 200 12 C 206 1, 214 1, 220 12 C 226 1, 234 1, 240 12 C 246 1, 254 1, 260 12 C 266 1, 274 1, 280 12 C 286 1, 294 1, 300 12 C 306 1, 314 1, 320 12 C 326 1, 334 1, 340 12 C 346 1, 354 1, 360 12 C 366 1, 374 1, 380 12 C 386 1, 394 1, 400 12 C 406 1, 414 1, 420 12 C 426 1, 434 1, 440 12 C 446 1, 454 1, 460 12 C 466 1, 474 1, 480 12 C 486 1, 494 1, 500 12 C 506 1, 514 1, 520 12 C 526 1, 534 1, 540 12 C 546 1, 554 1, 560 12 C 566 1, 574 1, 580 12 C 586 1, 594 1, 600 12 L 600 12 L 0 12 Z" }) }) }), _jsxs("div", { className: "cartpage__layout-020", children: [_jsx("span", { className: "cartpage__text-018", children: "Your total savings" }), _jsxs("span", { className: "cartpage__text-019", children: ["\u20B9", finalSavings] })] }), _jsxs("div", { className: "cartpage__container-015", children: [renderLocationBanner(), _jsxs("button", { type: "button", onClick: handleProceedClick, className: "cartpage__action-button-009", children: [_jsx("span", { children: user ? "Proceed to Checkout" : "Login to Proceed" }), _jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, className: "cartpage__icon-004", children: _jsx("path", { d: "M5 12h14M12 5l7 7-7 7", strokeLinecap: "round", strokeLinejoin: "round" }) })] }), _jsx("p", { className: "cartpage__copy-005", children: user
                                                    ? hasSavedAddress
                                                        ? "Proceed to review delivery slot and payment method"
                                                        : "Add your delivery address to proceed"
                                                    : "Login via mobile or email OTP to confirm your order" })] })] })] })] }), _jsx("div", { className: "cartpage__container-016", children: _jsxs("div", { className: "cartpage__container-017", children: [hasSavedAddress && activeAddress && (_jsxs("div", { className: "cartpage__layout-021", children: [_jsxs("div", { className: "cartpage__layout-022", children: [_jsx("span", { className: "cartpage__text-020", children: getTagEmoji(activeAddress.tag) }), _jsxs("div", { className: "cartpage__container-002", children: [_jsxs("span", { className: "cartpage__text-021", children: ["Delivering to ", activeAddress.tag || "Home"] }), _jsx("p", { className: "cartpage__copy-006", children: formatAddressDisplay(activeAddress) })] })] }), _jsx("button", { type: "button", onClick: () => setIsSelectModalOpen(true), className: "cartpage__action-button-010", children: "Change" })] })), renderLocationBanner(), _jsxs("div", { className: "cartpage__layout-023", children: [_jsxs("div", { onClick: handleAmountClick, className: "cartpage__container-018", title: "Click to inspect or change payment method", children: [_jsxs("div", { className: "cartpage__layout-024", children: [_jsx("span", { children: "Total to Pay" }), activeCoupon && (_jsx("span", { className: "cartpage__text-022 py-0.2", children: "SAVED" }))] }), _jsxs("div", { className: "cartpage__layout-025", children: [_jsxs("span", { className: "cartpage__text-023", children: ["\u20B9", totalPayable] }), _jsxs("button", { type: "button", onClick: (e) => {
                                                        e.stopPropagation();
                                                        handleAmountClick();
                                                    }, className: "cartpage__action-button-011", title: "Tap to change payment method", children: [selectedPaymentMethod === "cod" ? (_jsx("span", { className: "cartpage__text-024", children: "\uD83D\uDCB5" })) : selectedPaymentMethod === "card" ? (_jsx("span", { className: "cartpage__text-024", children: "\uD83D\uDCB3" })) : (_jsx("span", { className: "cartpage__status-badge-007", children: "\u092A\u0947" })), _jsx("span", { className: "cartpage__text-025", children: "\u25BE" })] })] })] }), _jsx("button", { type: "button", onClick: handlePayClick, className: "cartpage__action-button-012", children: _jsx("span", { children: !user ? "Login to Proceed" : "Pay" }) })] })] }) }), _jsx(SelectAddressModal, { isOpen: isSelectModalOpen, onClose: () => setIsSelectModalOpen(false), addresses: addresses, selectedAddressId: activeAddress?.id, onSelectAddress: (addr) => {
                    setActiveAddress(addr);
                    if (onSelectAddress)
                        onSelectAddress(addr);
                    setIsSelectModalOpen(false);
                }, onAddNewAddress: () => {
                    setEditingAddr(null);
                    setIsSelectModalOpen(false);
                    setIsAddModalOpen(true);
                }, onEditAddress: (addr) => {
                    setEditingAddr(addr);
                    setIsSelectModalOpen(false);
                    setIsAddModalOpen(true);
                }, onDeleteAddress: handleDeleteAddress }), _jsx(AddAddressModal, { isOpen: isAddModalOpen, onClose: () => setIsAddModalOpen(false), user: user, editingAddress: editingAddr, onSaveAddress: handleSaveAddress }), activeAddress && (_jsx(PhonePeGatewayModal, { isOpen: isPhonePeGatewayOpen, onClose: () => setIsPhonePeGatewayOpen(false), amount: totalPayable, cartItems: cartItems, user: user, selectedAddress: activeAddress, onChangePaymentMethod: () => {
                    setIsPhonePeGatewayOpen(false);
                    handleAmountClick();
                }, onSuccess: (order, orderId, orderNumber) => {
                    setIsPhonePeGatewayOpen(false);
                    if (onPaymentSuccess) {
                        onPaymentSuccess(order, orderId, orderNumber);
                    }
                    else if (onProceedToPay) {
                        onProceedToPay(activeAddress, "upi");
                    }
                } }))] }));
}
