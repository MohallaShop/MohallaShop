import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { Bike, Store, MapPin, Phone, Navigation, CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck, RefreshCw, Package, AlertCircle, CheckSquare, Square, Trophy, } from "lucide-react";
import { updateDeliveryStatus, reportDeliveryFailure } from "@/lib/riderApi";
export const RiderActiveDelivery = ({ delivery, onDeliveryCompleted, onRefresh, }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    // OTP Verification state
    const [otpDigits, setOtpDigits] = useState(["", "", "", ""]);
    const [cashCollectedChecked, setCashCollectedChecked] = useState(false);
    const [proofPhotoUrl, setProofPhotoUrl] = useState(null);
    // Item verification checklist state (items checked at store)
    const [checkedItems, setCheckedItems] = useState({});
    // Failure modal state
    const [showFailModal, setShowFailModal] = useState(false);
    const [failReason, setFailReason] = useState("");
    // Delivery completed celebration state
    const [completedSummary, setCompletedSummary] = useState(null);
    if (completedSummary) {
        return (_jsxs("div", { className: "riderrideractivedelivery__container-001 animate-fade-in", children: [_jsx("div", { className: "riderrideractivedelivery__layout-001", children: _jsx(Trophy, { className: "riderrideractivedelivery__trophy-001" }) }), _jsxs("div", { children: [_jsx("span", { className: "riderrideractivedelivery__status-badge-001", children: "Delivery Complete" }), _jsx("h2", { className: "riderrideractivedelivery__heading-001", children: "\u0936\u093E\u0928\u0926\u093E\u0930 \u0915\u093E\u092E! Trip Completed" }), _jsxs("p", { className: "riderrideractivedelivery__copy-001", children: ["Order #", completedSummary.orderNumber, " successfully delivered to customer."] })] }), _jsxs("div", { className: "riderrideractivedelivery__card-001", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-002", children: [_jsx("span", { className: "riderrideractivedelivery__text-001", children: "Trip Earnings Credited" }), _jsxs("span", { className: "riderrideractivedelivery__text-002", children: ["\u20B9", completedSummary.totalEarned] })] }), _jsxs("div", { className: "riderrideractivedelivery__container-002", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-003", children: [_jsx("span", { children: "Base Delivery Pay:" }), _jsxs("span", { className: "riderrideractivedelivery__text-003", children: ["\u20B9", completedSummary.baseFare] })] }), _jsxs("div", { className: "riderrideractivedelivery__layout-003", children: [_jsx("span", { children: "Distance Travelled Pay:" }), _jsxs("span", { className: "riderrideractivedelivery__text-003", children: ["\u20B9", completedSummary.distancePay] })] }), _jsxs("div", { className: "riderrideractivedelivery__layout-003", children: [_jsx("span", { children: "Hexagonal Zone Surge Bonus:" }), _jsxs("span", { className: "riderrideractivedelivery__text-004", children: ["\u20B9", completedSummary.surgePay] })] }), completedSummary.tip > 0 && (_jsxs("div", { className: "riderrideractivedelivery__layout-003", children: [_jsx("span", { children: "Customer Tip:" }), _jsxs("span", { className: "riderrideractivedelivery__text-005", children: ["\u20B9", completedSummary.tip] })] }))] }), _jsxs("div", { className: "riderrideractivedelivery__layout-004", children: [_jsxs("span", { className: "riderrideractivedelivery__text-006", children: [_jsx(CheckCircle2, { className: "riderrideractivedelivery__checkcircle2-001" }), "Credited to Rider Wallet"] }), _jsx("span", { className: "riderrideractivedelivery__text-007", children: "Instant Payout Available" })] })] }), _jsxs("button", { type: "button", onClick: () => {
                        setCompletedSummary(null);
                        onDeliveryCompleted(completedSummary.totalEarned);
                    }, className: "riderrideractivedelivery__primary-button-001", children: [_jsx("span", { children: "Find Next Order on Dashboard" }), _jsx(ArrowRight, { className: "riderrideractivedelivery__arrowright-001" })] })] }));
    }
    if (!delivery) {
        return (_jsxs("div", { className: "riderrideractivedelivery__container-003", children: [_jsx("div", { className: "riderrideractivedelivery__layout-005", children: _jsx(Bike, { className: "riderrideractivedelivery__bike-001" }) }), _jsxs("div", { children: [_jsx("h3", { className: "riderrideractivedelivery__heading-002", children: "No Active Delivery Right Now" }), _jsxs("p", { className: "riderrideractivedelivery__copy-002", children: ["You don't have an ongoing trip. Check the ", _jsx("strong", { children: "Orders" }), " tab or keep your duty online on the Dashboard to receive alerts."] })] }), _jsxs("button", { type: "button", onClick: onRefresh, className: "riderrideractivedelivery__primary-button-002", children: [_jsx(RefreshCw, { className: "riderrideractivedelivery__refreshcw-001" }), "Refresh Status"] })] }));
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
    const handleNextStage = async (nextStatus) => {
        setError(null);
        setLoading(true);
        try {
            const res = await updateDeliveryStatus(delivery.order_id, nextStatus);
            if (res.success) {
                onRefresh();
            }
            else {
                setError(res.error || "Failed to update trip status.");
            }
        }
        catch {
            setError("Network error updating trip status.");
        }
        finally {
            setLoading(false);
        }
    };
    const handleVerifyOtpDelivery = async (e) => {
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
            const res = await updateDeliveryStatus(delivery.order_id, "DELIVERED", otp, proofPhotoUrl || undefined);
            if (res.success) {
                setCompletedSummary({
                    orderNumber: delivery.order_number,
                    totalEarned: res.earningCredited || 67,
                    baseFare: 30,
                    distancePay: 12,
                    surgePay: 15,
                    tip: 10,
                });
            }
            else {
                setError(res.error || "Incorrect 4-digit OTP. Please ask customer to re-check their SMS.");
            }
        }
        catch {
            setError("Network error completing delivery.");
        }
        finally {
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
            }
            else {
                setError(res.error || "Failed to report incident.");
            }
        }
        catch {
            setError("Network error reporting failure.");
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs("div", { className: "riderrideractivedelivery__container-004", children: [_jsxs("div", { className: "riderrideractivedelivery__container-005", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-006", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-007", children: [_jsx("span", { className: "riderrideractivedelivery__status-badge-002" }), _jsx("span", { className: "riderrideractivedelivery__text-008", children: "Trip In Progress" })] }), _jsxs("span", { className: "riderrideractivedelivery__text-009", children: ["#", delivery.order_number] })] }), _jsx("div", { className: "riderrideractivedelivery__grid-001", children: [
                            { step: 1, label: "To Store", active: true },
                            { step: 2, label: "At Store", active: !isHeadingToStore },
                            { step: 3, label: "To Customer", active: isHeadingToCustomer },
                            { step: 4, label: "Handover", active: isAtDoorstep },
                        ].map((s) => (_jsxs("div", { className: "riderrideractivedelivery__layout-008", children: [_jsx("div", { className: `riderrideractivedelivery__pill-001 ${s.active
                                        ? "riderrideractivedelivery__container-006"
                                        : "riderrideractivedelivery__container-007"}` }), _jsx("span", { className: `riderrideractivedelivery__text-010 ${s.active ? "riderrideractivedelivery__text-011" : "riderrideractivedelivery__text-012"}`, children: s.label })] }, s.step))) })] }), error && (_jsxs("div", { className: "riderrideractivedelivery__layout-009", children: [_jsx(AlertCircle, { className: "riderrideractivedelivery__alertcircle-001" }), _jsx("span", { children: error })] })), isHeadingToStore && (_jsxs("div", { className: "riderrideractivedelivery__card-002", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-010", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-011", children: [_jsx("div", { className: "riderrideractivedelivery__layout-012", children: _jsx(Store, { className: "riderrideractivedelivery__store-001" }) }), _jsxs("div", { children: [_jsx("span", { className: "riderrideractivedelivery__text-013", children: "Pickup Location" }), _jsx("h3", { className: "riderrideractivedelivery__heading-003", children: delivery.shop_name })] })] }), _jsx("span", { className: "riderrideractivedelivery__text-014", children: "~1.2 km" })] }), _jsxs("div", { className: "riderrideractivedelivery__layout-013", children: [_jsx(MapPin, { className: "riderrideractivedelivery__mappin-001" }), _jsx("p", { className: "riderrideractivedelivery__copy-003", children: delivery.shop_address })] }), _jsxs("div", { className: "riderrideractivedelivery__grid-002", children: [_jsxs("a", { href: storeMapUrl, target: "_blank", rel: "noopener noreferrer", className: "riderrideractivedelivery__layout-014", children: [_jsx(Navigation, { className: "riderrideractivedelivery__navigation-001" }), "Google Maps"] }), _jsxs("a", { href: `tel:${delivery.shop_phone || "+919876543210"}`, className: "riderrideractivedelivery__layout-015", children: [_jsx(Phone, { className: "riderrideractivedelivery__phone-001" }), "Call Store Manager"] })] }), _jsxs("div", { className: "riderrideractivedelivery__layout-016", children: [_jsxs("span", { className: "riderrideractivedelivery__text-015", children: [_jsx(Package, { className: "riderrideractivedelivery__package-001" }), orderItems.length, " items to collect"] }), _jsxs("span", { className: "riderrideractivedelivery__text-016", children: ["\u20B9", delivery.total, " total"] })] }), _jsx("button", { type: "button", disabled: loading, onClick: () => handleNextStage("ARRIVED_AT_PICKUP"), className: "riderrideractivedelivery__primary-button-001", children: loading ? (_jsx(RefreshCw, { className: "riderrideractivedelivery__refreshcw-002" })) : (_jsxs(_Fragment, { children: [_jsx("span", { children: "I HAVE ARRIVED AT STORE (\u0926\u0941\u0915\u093E\u0928 \u092A\u0930 \u092A\u0939\u0941\u0902\u091A \u0917\u090F)" }), _jsx(ArrowRight, { className: "riderrideractivedelivery__arrowright-001" })] })) })] })), isAtStore && (_jsxs("div", { className: "riderrideractivedelivery__card-002", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-010", children: [_jsxs("div", { children: [_jsx("span", { className: "riderrideractivedelivery__text-017", children: "At Merchant Counter" }), _jsxs("h3", { className: "riderrideractivedelivery__heading-003", children: ["Verify Order Items (", delivery.shop_name, ")"] })] }), _jsx("span", { className: "riderrideractivedelivery__status-badge-003", children: "Verification" })] }), _jsx("p", { className: "riderrideractivedelivery__copy-004", children: "Check off each item with the store merchant to ensure nothing is missing before you leave:" }), _jsx("div", { className: "riderrideractivedelivery__container-008", children: orderItems.map((item) => {
                            const isChecked = Boolean(checkedItems[item.id]);
                            return (_jsxs("div", { onClick: () => setCheckedItems((prev) => ({ ...prev, [item.id]: !prev[item.id] })), className: `riderrideractivedelivery__layout-017 ${isChecked
                                    ? "riderrideractivedelivery__container-009"
                                    : "riderrideractivedelivery__container-010"}`, children: [_jsxs("div", { className: "riderrideractivedelivery__layout-018", children: [isChecked ? (_jsx(CheckSquare, { className: "riderrideractivedelivery__checksquare-001" })) : (_jsx(Square, { className: "riderrideractivedelivery__square-001" })), _jsxs("div", { children: [_jsx("p", { className: "riderrideractivedelivery__copy-005", children: item.product_name }), _jsxs("span", { className: "riderrideractivedelivery__text-018", children: ["Qty: ", item.quantity] })] })] }), _jsxs("span", { className: "riderrideractivedelivery__text-019", children: ["\u20B9", item.price * item.quantity] })] }, item.id));
                        }) }), _jsxs("div", { className: "riderrideractivedelivery__layout-019", children: [_jsx(ShieldCheck, { className: "riderrideractivedelivery__shieldcheck-001" }), _jsx("span", { children: "Bag packaging sealed & secured in delivery box." })] }), _jsx("button", { type: "button", disabled: loading, onClick: () => handleNextStage("PICKED_UP"), className: "riderrideractivedelivery__success-button-001", children: loading ? (_jsx(RefreshCw, { className: "riderrideractivedelivery__refreshcw-002" })) : (_jsxs(_Fragment, { children: [_jsx(CheckCircle2, { className: "riderrideractivedelivery__checkcircle2-002" }), _jsx("span", { children: "CONFIRM PICKED UP & START TRIP (\u0938\u093E\u092E\u093E\u0928 \u0932\u0947 \u0932\u093F\u092F\u093E)" })] })) })] })), isHeadingToCustomer && (_jsxs("div", { className: "riderrideractivedelivery__card-002", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-010", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-011", children: [_jsx("div", { className: "riderrideractivedelivery__layout-020", children: _jsx(Bike, { className: "riderrideractivedelivery__bike-002" }) }), _jsxs("div", { children: [_jsx("span", { className: "riderrideractivedelivery__text-020", children: "Customer Drop Location" }), _jsx("h3", { className: "riderrideractivedelivery__heading-003", children: delivery.customer_name })] })] }), _jsx("span", { className: "riderrideractivedelivery__text-014", children: "~2.4 km" })] }), _jsx("div", { className: "riderrideractivedelivery__container-011", children: _jsxs("div", { className: "riderrideractivedelivery__layout-021", children: [_jsx(MapPin, { className: "riderrideractivedelivery__mappin-002" }), _jsx("p", { className: "riderrideractivedelivery__copy-006", children: delivery.delivery_address })] }) }), _jsxs("div", { className: "riderrideractivedelivery__grid-002", children: [_jsxs("a", { href: dropMapUrl, target: "_blank", rel: "noopener noreferrer", className: "riderrideractivedelivery__layout-014", children: [_jsx(Navigation, { className: "riderrideractivedelivery__navigation-002" }), "Google Maps Drop"] }), _jsxs("a", { href: `tel:${delivery.customer_phone || "+919179945678"}`, className: "riderrideractivedelivery__layout-022", children: [_jsx(Phone, { className: "riderrideractivedelivery__phone-001" }), "Call Customer"] })] }), delivery.payment_method === "cod" ? (_jsxs("div", { className: "riderrideractivedelivery__container-012", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-023", children: [_jsx("span", { children: "\uD83D\uDCB0 CASH ON DELIVERY (\u0928\u0915\u0926 \u0932\u0947\u0902)" }), _jsxs("span", { className: "riderrideractivedelivery__text-021", children: ["\u20B9", delivery.total] })] }), _jsxs("p", { className: "riderrideractivedelivery__copy-007", children: ["Warning: Collect \u20B9", delivery.total, " cash in hand before handing over items!"] })] })) : (_jsxs("div", { className: "riderrideractivedelivery__layout-024", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-011", children: [_jsx(CheckCircle2, { className: "riderrideractivedelivery__checkcircle2-003" }), _jsxs("div", { children: [_jsx("p", { className: "riderrideractivedelivery__copy-008", children: "PREPAID ORDER (\u0911\u0928\u0932\u093E\u0907\u0928 \u092A\u0947\u0921)" }), _jsx("p", { className: "riderrideractivedelivery__copy-009", children: "Do NOT collect any cash from customer." })] })] }), _jsxs("span", { className: "riderrideractivedelivery__text-022", children: ["\u20B9", delivery.total, " PAID"] })] })), _jsxs("form", { onSubmit: handleVerifyOtpDelivery, className: "riderrideractivedelivery__form-001", children: [_jsxs("div", { className: "riderrideractivedelivery__container-013", children: [_jsx("label", { className: "riderrideractivedelivery__field-label-001", children: "Enter 4-Digit Customer Delivery OTP" }), _jsx("p", { className: "riderrideractivedelivery__copy-010", children: "Ask the customer for the 4-digit code shown on their MohallaShop screen" })] }), _jsx("div", { className: "riderrideractivedelivery__layout-025", children: [0, 1, 2, 3].map((index) => (_jsx("input", { id: `otp-box-${index}`, type: "text", inputMode: "numeric", maxLength: 1, value: otpDigits[index], onChange: (e) => {
                                        const val = e.target.value.replace(/[^0-9]/g, "");
                                        const updated = [...otpDigits];
                                        updated[index] = val;
                                        setOtpDigits(updated);
                                        // auto-focus next box
                                        if (val && index < 3) {
                                            document.getElementById(`otp-box-${index + 1}`)?.focus();
                                        }
                                    }, onKeyDown: (e) => {
                                        if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
                                            document.getElementById(`otp-box-${index - 1}`)?.focus();
                                        }
                                    }, className: "riderrideractivedelivery__form-field-001" }, index))) }), delivery.payment_method === "cod" && (_jsxs("label", { className: "riderrideractivedelivery__field-label-002", children: [_jsx("input", { type: "checkbox", checked: cashCollectedChecked, onChange: (e) => setCashCollectedChecked(e.target.checked), className: "riderrideractivedelivery__form-field-002" }), _jsxs("span", { children: ["I have collected \u20B9", delivery.total, " cash from customer"] })] })), _jsx("button", { type: "submit", disabled: loading || otpDigits.join("").length !== 4, className: "riderrideractivedelivery__success-button-002", children: loading ? (_jsx(RefreshCw, { className: "riderrideractivedelivery__refreshcw-002" })) : (_jsxs(_Fragment, { children: [_jsx(CheckCircle2, { className: "riderrideractivedelivery__checkcircle2-002" }), _jsx("span", { children: "COMPLETE ORDER DELIVERY (\u0911\u0930\u094D\u0921\u0930 \u0921\u093F\u0932\u0940\u0935\u0930 \u0915\u0930\u0947\u0902)" })] })) })] }), _jsx("div", { className: "riderrideractivedelivery__container-014", children: _jsxs("button", { type: "button", onClick: () => setShowFailModal(true), className: "riderrideractivedelivery__danger-button-001", children: [_jsx(AlertTriangle, { className: "riderrideractivedelivery__alerttriangle-001" }), "Customer Unreachable / Problem Delivering?"] }) })] })), showFailModal && (_jsx("div", { className: "riderrideractivedelivery__overlay-001", children: _jsxs("div", { className: "riderrideractivedelivery__card-003", children: [_jsxs("div", { className: "riderrideractivedelivery__layout-026", children: [_jsx(AlertTriangle, { className: "riderrideractivedelivery__alerttriangle-002" }), _jsx("h3", { className: "riderrideractivedelivery__heading-004", children: "Report Delivery Incident" })] }), _jsx("p", { className: "riderrideractivedelivery__copy-004", children: "If customer is not picking up or refusing delivery, choose a reason. Fleet control will review the case." }), _jsx("div", { className: "riderrideractivedelivery__container-015", children: [
                                "Customer phone switched off / not answering after 3 calls",
                                "Customer address incorrect / locked door",
                                "Customer refused delivery / cancelled at door",
                                "Severe rain / vehicle breakdown incident",
                            ].map((reason) => (_jsx("button", { type: "button", onClick: () => setFailReason(reason), className: `riderrideractivedelivery__action-button-001 ${failReason === reason
                                    ? "riderrideractivedelivery__danger-button-002"
                                    : "riderrideractivedelivery__action-button-002"}`, children: reason }, reason))) }), _jsxs("div", { className: "riderrideractivedelivery__layout-027", children: [_jsx("button", { type: "button", onClick: () => setShowFailModal(false), className: "riderrideractivedelivery__action-button-003", children: "Cancel" }), _jsx("button", { type: "button", disabled: loading || !failReason, onClick: handleReportFailure, className: "riderrideractivedelivery__danger-button-003", children: loading ? "Reporting..." : "Submit Incident" })] })] }) }))] }));
};
export default RiderActiveDelivery;
