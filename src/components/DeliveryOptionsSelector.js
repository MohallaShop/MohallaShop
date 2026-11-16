import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
const TIME_SLOTS = [
    "08:00 AM – 10:00 AM",
    "10:00 AM – 12:00 PM",
    "12:00 PM – 02:00 PM",
    "02:00 PM – 04:00 PM",
    "04:00 PM – 06:00 PM",
    "06:00 PM – 08:00 PM",
    "08:00 PM – 10:00 PM",
];
export default function DeliveryOptionsSelector({ value, onChange, shopName = "Ramesh Kirana Store", }) {
    const [delivery, setDelivery] = useState(value.type || "instant");
    const [dateType, setDateType] = useState(value.dateType || "today");
    const [customDate, setCustomDate] = useState(value.customDate || new Date().toISOString().split("T")[0]);
    const [selectedSlot, setSelectedSlot] = useState(value.slot || "10:00 AM – 12:00 PM");
    const [isCustomTime, setIsCustomTime] = useState(false);
    const [customTime, setCustomTime] = useState("11:00");
    const dateInputRef = useRef(null);
    // Date label helpers
    const now = new Date();
    const formatShortDate = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const todayStr = formatShortDate(now);
    const tomorrowDate = new Date(now);
    tomorrowDate.setDate(now.getDate() + 1);
    const tomorrowStr = formatShortDate(tomorrowDate);
    const dayAfterDate = new Date(now);
    dayAfterDate.setDate(now.getDate() + 2);
    const dayAfterStr = formatShortDate(dayAfterDate);
    const dayAfterIso = dayAfterDate.toISOString().split("T")[0];
    const getEffectiveDateLabel = () => {
        if (dateType === "today")
            return `Today (${todayStr})`;
        if (dateType === "tomorrow")
            return `Tomorrow (${tomorrowStr})`;
        if (dateType === "dayAfter") {
            if (customDate && customDate !== dayAfterIso) {
                const d = new Date(customDate);
                if (!isNaN(d.getTime()))
                    return formatShortDate(d);
            }
            return `Day After (${dayAfterStr})`;
        }
        if (customDate) {
            const d = new Date(customDate);
            if (!isNaN(d.getTime()))
                return formatShortDate(d);
        }
        return "Selected Date";
    };
    const handleDayAfterClick = () => {
        setDateType("dayAfter");
        if (!customDate) {
            setCustomDate(dayAfterIso);
        }
        if (dateInputRef.current) {
            try {
                dateInputRef.current.showPicker();
            }
            catch {
                dateInputRef.current.focus();
            }
        }
    };
    const getEffectiveTimeLabel = () => {
        if (isCustomTime && customTime) {
            return customTime;
        }
        return selectedSlot;
    };
    useEffect(() => {
        const effectiveDate = getEffectiveDateLabel();
        const effectiveTime = getEffectiveTimeLabel();
        const summary = delivery === "instant"
            ? "10–15 mins"
            : delivery === "pickup"
                ? `Self Pickup: ${effectiveDate} • ${effectiveTime}`
                : `Scheduled: ${effectiveDate} • ${effectiveTime}`;
        onChange({
            type: delivery,
            dateType,
            customDate,
            slot: isCustomTime ? customTime : selectedSlot,
            effectiveDateLabel: effectiveDate,
            effectiveTimeLabel: effectiveTime,
            summaryLabel: summary,
        });
    }, [delivery, dateType, customDate, selectedSlot, isCustomTime, customTime]);
    return (_jsxs("div", { className: "deliveryoptionsselector__container-001", children: [_jsxs("div", { className: "deliveryoptionsselector__layout-001", children: [_jsxs("div", { className: "deliveryoptionsselector__layout-002", children: [_jsx("span", { className: "deliveryoptionsselector__text-001", children: "\u26A1" }), _jsx("span", { children: "DELIVERY OPTIONS" })] }), _jsx("span", { className: "deliveryoptionsselector__status-badge-001", children: "Superfast 10\u201315 Min Delivery" })] }), _jsxs("div", { className: "deliveryoptionsselector__grid-001", children: [_jsxs("button", { type: "button", onClick: () => setDelivery("instant"), className: `deliveryoptionsselector__action-button-001 ${delivery === "instant"
                            ? "deliveryoptionsselector__action-button-002"
                            : "deliveryoptionsselector__action-button-003"}`, children: [_jsx("span", { className: "deliveryoptionsselector__text-002", children: "\u26A1" }), _jsx("span", { className: "deliveryoptionsselector__text-003", children: "Instant" }), _jsx("span", { className: `deliveryoptionsselector__text-004 ${delivery === "instant" ? "deliveryoptionsselector__text-005" : "deliveryoptionsselector__text-006"}`, children: "10\u201315 mins" })] }), _jsxs("button", { type: "button", onClick: () => setDelivery("schedule"), className: `deliveryoptionsselector__action-button-001 ${delivery === "schedule"
                            ? "deliveryoptionsselector__action-button-004"
                            : "deliveryoptionsselector__action-button-005"}`, children: [_jsx("span", { className: "deliveryoptionsselector__text-002", children: "\u23F1\uFE0F" }), _jsx("span", { className: "deliveryoptionsselector__text-007", children: "Schedule" }), _jsx("span", { className: "deliveryoptionsselector__text-008", children: "Select slot" })] }), _jsxs("button", { type: "button", onClick: () => setDelivery("pickup"), className: `deliveryoptionsselector__action-button-001 ${delivery === "pickup"
                            ? "deliveryoptionsselector__action-button-004"
                            : "deliveryoptionsselector__action-button-005"}`, children: [_jsx("span", { className: "deliveryoptionsselector__text-002", children: "\uD83C\uDFEA" }), _jsx("span", { className: "deliveryoptionsselector__text-007", children: "Self Pickup" }), _jsx("span", { className: "deliveryoptionsselector__text-008", children: "Choose time" })] })] }), delivery === "instant" && (_jsxs("div", { className: "deliveryoptionsselector__layout-003 animate-fade-in", children: [_jsx("span", { className: "deliveryoptionsselector__text-009", children: "\uD83D\uDE80" }), _jsxs("div", { children: [_jsx("span", { className: "deliveryoptionsselector__text-010", children: "Superfast 10\u201315 Min Delivery:" }), _jsx("span", { className: "deliveryoptionsselector__text-011", children: "Assigned rider dispatches from store immediately." })] })] })), delivery === "pickup" && (_jsxs("div", { className: "deliveryoptionsselector__container-002 animate-fade-in", children: [_jsxs("div", { className: "deliveryoptionsselector__layout-004", children: [_jsx("span", { className: "deliveryoptionsselector__text-012", children: "\uD83D\uDCCD" }), _jsxs("span", { children: ["Pickup Point: ", shopName] })] }), _jsx("p", { className: "deliveryoptionsselector__copy-001", children: "Zero delivery charges. Head to store counter and show order number once packed." })] })), (delivery === "schedule" || delivery === "pickup") && (_jsxs("div", { className: "deliveryoptionsselector__container-003 animate-slide-up", children: [_jsxs("div", { className: "deliveryoptionsselector__layout-005", children: [_jsxs("span", { className: "deliveryoptionsselector__text-013", children: [_jsx("span", { children: "\uD83D\uDCC5" }), " ", delivery === "pickup"
                                        ? "Select Store Pickup Date & Time Slot"
                                        : "Select Delivery Date & Time Slot"] }), _jsx("span", { className: "deliveryoptionsselector__status-badge-002", children: delivery === "pickup" ? "Pickup Slot" : "Scheduled Slot" })] }), _jsxs("div", { children: [_jsx("div", { className: "deliveryoptionsselector__container-004", children: "Choose Date" }), _jsxs("div", { className: "deliveryoptionsselector__grid-002", children: [_jsxs("button", { type: "button", onClick: () => setDateType("today"), className: `deliveryoptionsselector__action-button-006 ${dateType === "today"
                                            ? "deliveryoptionsselector__action-button-007"
                                            : "deliveryoptionsselector__action-button-008"}`, children: [_jsx("div", { children: "Today" }), _jsx("div", { className: `deliveryoptionsselector__container-005 ${dateType === "today" ? "deliveryoptionsselector__container-006" : "deliveryoptionsselector__container-007"}`, children: todayStr })] }), _jsxs("button", { type: "button", onClick: () => setDateType("tomorrow"), className: `deliveryoptionsselector__action-button-006 ${dateType === "tomorrow"
                                            ? "deliveryoptionsselector__action-button-007"
                                            : "deliveryoptionsselector__action-button-008"}`, children: [_jsx("div", { children: "Tomorrow" }), _jsx("div", { className: `deliveryoptionsselector__container-005 ${dateType === "tomorrow" ? "deliveryoptionsselector__container-006" : "deliveryoptionsselector__container-007"}`, children: tomorrowStr })] }), _jsxs("button", { type: "button", onClick: handleDayAfterClick, className: `deliveryoptionsselector__action-button-009 ${dateType === "dayAfter"
                                            ? "deliveryoptionsselector__action-button-007"
                                            : "deliveryoptionsselector__action-button-008"}`, title: "Click to select date from calendar", children: [_jsxs("div", { className: "deliveryoptionsselector__layout-006", children: [_jsx("span", { children: "Day After" }), _jsx("span", { className: `deliveryoptionsselector__text-014 ${dateType === "dayAfter"
                                                            ? "deliveryoptionsselector__text-015"
                                                            : "deliveryoptionsselector__text-016"}`, children: "\uD83D\uDCC5" })] }), _jsx("div", { className: `deliveryoptionsselector__container-005 ${dateType === "dayAfter" ? "deliveryoptionsselector__container-006" : "deliveryoptionsselector__container-007"}`, children: customDate && customDate !== dayAfterIso
                                                    ? formatShortDate(new Date(customDate))
                                                    : dayAfterStr })] }), _jsx("input", { ref: dateInputRef, type: "date", min: dayAfterIso, value: customDate || dayAfterIso, onChange: (e) => {
                                            if (e.target.value) {
                                                setCustomDate(e.target.value);
                                                setDateType("dayAfter");
                                            }
                                        }, className: "deliveryoptionsselector__form-field-001", tabIndex: -1, "aria-hidden": "true" })] })] }), _jsxs("div", { children: [_jsx("div", { className: "deliveryoptionsselector__container-004", children: "Choose Time Slot" }), _jsxs("div", { className: "deliveryoptionsselector__grid-003", children: [TIME_SLOTS.map((slot) => {
                                        const isSelected = !isCustomTime && selectedSlot === slot;
                                        return (_jsx("button", { type: "button", onClick: () => {
                                                setSelectedSlot(slot);
                                                setIsCustomTime(false);
                                            }, className: `deliveryoptionsselector__action-button-010 ${isSelected
                                                ? "deliveryoptionsselector__action-button-011"
                                                : "deliveryoptionsselector__action-button-012"}`, children: slot }, slot));
                                    }), _jsxs("div", { onClick: () => setIsCustomTime(true), className: `deliveryoptionsselector__layout-007 ${isCustomTime
                                            ? "deliveryoptionsselector__container-008"
                                            : "deliveryoptionsselector__container-009"}`, children: [_jsx("span", { className: "deliveryoptionsselector__text-017", children: "Custom:" }), _jsx("input", { type: "time", value: customTime, onChange: (e) => {
                                                    setCustomTime(e.target.value);
                                                    setIsCustomTime(true);
                                                }, className: "deliveryoptionsselector__form-field-002" })] })] })] }), _jsxs("div", { className: "deliveryoptionsselector__layout-008", children: [_jsx("span", { className: "deliveryoptionsselector__text-018", children: "\uD83D\uDD52" }), _jsxs("div", { className: "deliveryoptionsselector__container-010", children: [_jsx("span", { className: "deliveryoptionsselector__text-019", children: delivery === "pickup"
                                            ? "Store Pickup Timing:"
                                            : "Scheduled Delivery Timing:" }), _jsxs("span", { className: "deliveryoptionsselector__text-020", children: [getEffectiveDateLabel(), " \u2022 ", getEffectiveTimeLabel()] })] })] })] }))] }));
}
