import React, { useState, useEffect, useRef } from "react";

export type DeliveryType = "instant" | "schedule" | "pickup";

export interface DeliverySelection {
  type: DeliveryType;
  dateType: "today" | "tomorrow" | "dayAfter" | "custom";
  customDate: string;
  slot: string;
  effectiveDateLabel: string;
  effectiveTimeLabel: string;
  summaryLabel: string;
}

interface Props {
  value: DeliverySelection;
  onChange: (val: DeliverySelection) => void;
  shopName?: string;
}

const TIME_SLOTS = [
  "08:00 AM – 10:00 AM",
  "10:00 AM – 12:00 PM",
  "12:00 PM – 02:00 PM",
  "02:00 PM – 04:00 PM",
  "04:00 PM – 06:00 PM",
  "06:00 PM – 08:00 PM",
  "08:00 PM – 10:00 PM",
];

export default function DeliveryOptionsSelector({
  value,
  onChange,
  shopName = "Ramesh Kirana Store",
}: Props) {
  const [delivery, setDelivery] = useState<DeliveryType>(value.type || "instant");
  const [dateType, setDateType] = useState<"today" | "tomorrow" | "dayAfter" | "custom">(
    value.dateType || "today"
  );
  const [customDate, setCustomDate] = useState(
    value.customDate || new Date().toISOString().split("T")[0]
  );
  const [selectedSlot, setSelectedSlot] = useState(
    value.slot || "10:00 AM – 12:00 PM"
  );
  const [isCustomTime, setIsCustomTime] = useState(false);
  const [customTime, setCustomTime] = useState("11:00");

  const dateInputRef = useRef<HTMLInputElement>(null);

  // Date label helpers
  const now = new Date();
  const formatShortDate = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

  const todayStr = formatShortDate(now);
  const tomorrowDate = new Date(now);
  tomorrowDate.setDate(now.getDate() + 1);
  const tomorrowStr = formatShortDate(tomorrowDate);
  const dayAfterDate = new Date(now);
  dayAfterDate.setDate(now.getDate() + 2);
  const dayAfterStr = formatShortDate(dayAfterDate);
  const dayAfterIso = dayAfterDate.toISOString().split("T")[0];

  const getEffectiveDateLabel = () => {
    if (dateType === "today") return `Today (${todayStr})`;
    if (dateType === "tomorrow") return `Tomorrow (${tomorrowStr})`;
    if (dateType === "dayAfter") {
      if (customDate && customDate !== dayAfterIso) {
        const d = new Date(customDate);
        if (!isNaN(d.getTime())) return formatShortDate(d);
      }
      return `Day After (${dayAfterStr})`;
    }
    if (customDate) {
      const d = new Date(customDate);
      if (!isNaN(d.getTime())) return formatShortDate(d);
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
      } catch {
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
    const summary =
      delivery === "instant"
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

  return (
    <div className="deliveryoptionsselector__container-001">
      {/* Header: ⚡ DELIVERY OPTIONS + [Superfast 10-15 Min Delivery] (Matching Reference Image 1) */}
      <div className="deliveryoptionsselector__layout-001">
        <div className="deliveryoptionsselector__layout-002">
          <span className="deliveryoptionsselector__text-001">⚡</span>
          <span>DELIVERY OPTIONS</span>
        </div>
        <span className="deliveryoptionsselector__status-badge-001">
          Superfast 10–15 Min Delivery
        </span>
      </div>

      {/* 3 Compact Options Grid */}
      <div className="deliveryoptionsselector__grid-001">
        {/* Instant */}
        <button
          type="button"
          onClick={() => setDelivery("instant")}
          className={`deliveryoptionsselector__action-button-001 ${
            delivery === "instant"
              ? "deliveryoptionsselector__action-button-002"
              : "deliveryoptionsselector__action-button-003"
          }`}
        >
          <span className="deliveryoptionsselector__text-002">⚡</span>
          <span className="deliveryoptionsselector__text-003">Instant</span>
          <span
            className={`deliveryoptionsselector__text-004 ${
              delivery === "instant" ? "deliveryoptionsselector__text-005" : "deliveryoptionsselector__text-006"
            }`}
          >
            10–15 mins
          </span>
        </button>

        {/* Schedule */}
        <button
          type="button"
          onClick={() => setDelivery("schedule")}
          className={`deliveryoptionsselector__action-button-001 ${
            delivery === "schedule"
              ? "deliveryoptionsselector__action-button-004"
              : "deliveryoptionsselector__action-button-005"
          }`}
        >
          <span className="deliveryoptionsselector__text-002">⏱️</span>
          <span className="deliveryoptionsselector__text-007">Schedule</span>
          <span className="deliveryoptionsselector__text-008">
            Select slot
          </span>
        </button>

        {/* Self Pickup */}
        <button
          type="button"
          onClick={() => setDelivery("pickup")}
          className={`deliveryoptionsselector__action-button-001 ${
            delivery === "pickup"
              ? "deliveryoptionsselector__action-button-004"
              : "deliveryoptionsselector__action-button-005"
          }`}
        >
          <span className="deliveryoptionsselector__text-002">🏪</span>
          <span className="deliveryoptionsselector__text-007">Self Pickup</span>
          <span className="deliveryoptionsselector__text-008">
            Choose time
          </span>
        </button>
      </div>

      {/* Instant Info Banner (Reduced font size and compact padding as requested) */}
      {delivery === "instant" && (
        <div className="deliveryoptionsselector__layout-003 animate-fade-in">
          <span className="deliveryoptionsselector__text-009">🚀</span>
          <div>
            <span className="deliveryoptionsselector__text-010">Superfast 10–15 Min Delivery:</span>
            <span className="deliveryoptionsselector__text-011">Assigned rider dispatches from store immediately.</span>
          </div>
        </div>
      )}

      {/* Self Pickup Store Notice (Reduced font size and compact padding) */}
      {delivery === "pickup" && (
        <div className="deliveryoptionsselector__container-002 animate-fade-in">
          <div className="deliveryoptionsselector__layout-004">
            <span className="deliveryoptionsselector__text-012">📍</span>
            <span>Pickup Point: {shopName}</span>
          </div>
          <p className="deliveryoptionsselector__copy-001">
            Zero delivery charges. Head to store counter and show order number once packed.
          </p>
        </div>
      )}

      {/* Schedule Delivery & Self Pickup Date & Time Picker */}
      {(delivery === "schedule" || delivery === "pickup") && (
        <div className="deliveryoptionsselector__container-003 animate-slide-up">
          <div className="deliveryoptionsselector__layout-005">
            <span className="deliveryoptionsselector__text-013">
              <span>📅</span>{" "}
              {delivery === "pickup"
                ? "Select Store Pickup Date & Time Slot"
                : "Select Delivery Date & Time Slot"}
            </span>
            <span className="deliveryoptionsselector__status-badge-002">
              {delivery === "pickup" ? "Pickup Slot" : "Scheduled Slot"}
            </span>
          </div>

          {/* Date Selection */}
          <div>
            <div className="deliveryoptionsselector__container-004">
              Choose Date
            </div>
            <div className="deliveryoptionsselector__grid-002">
              <button
                type="button"
                onClick={() => setDateType("today")}
                className={`deliveryoptionsselector__action-button-006 ${
                  dateType === "today"
                    ? "deliveryoptionsselector__action-button-007"
                    : "deliveryoptionsselector__action-button-008"
                }`}
              >
                <div>Today</div>
                <div
                  className={`deliveryoptionsselector__container-005 ${
                    dateType === "today" ? "deliveryoptionsselector__container-006" : "deliveryoptionsselector__container-007"
                  }`}
                >
                  {todayStr}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDateType("tomorrow")}
                className={`deliveryoptionsselector__action-button-006 ${
                  dateType === "tomorrow"
                    ? "deliveryoptionsselector__action-button-007"
                    : "deliveryoptionsselector__action-button-008"
                }`}
              >
                <div>Tomorrow</div>
                <div
                  className={`deliveryoptionsselector__container-005 ${
                    dateType === "tomorrow" ? "deliveryoptionsselector__container-006" : "deliveryoptionsselector__container-007"
                  }`}
                >
                  {tomorrowStr}
                </div>
              </button>

              <button
                type="button"
                onClick={handleDayAfterClick}
                className={`deliveryoptionsselector__action-button-009 ${
                  dateType === "dayAfter"
                    ? "deliveryoptionsselector__action-button-007"
                    : "deliveryoptionsselector__action-button-008"
                }`}
                title="Click to select date from calendar"
              >
                <div className="deliveryoptionsselector__layout-006">
                  <span>Day After</span>
                  <span
                    className={`deliveryoptionsselector__text-014 ${
                      dateType === "dayAfter"
                        ? "deliveryoptionsselector__text-015"
                        : "deliveryoptionsselector__text-016"
                    }`}
                  >
                    📅
                  </span>
                </div>
                <div
                  className={`deliveryoptionsselector__container-005 ${
                    dateType === "dayAfter" ? "deliveryoptionsselector__container-006" : "deliveryoptionsselector__container-007"
                  }`}
                >
                  {customDate && customDate !== dayAfterIso
                    ? formatShortDate(new Date(customDate))
                    : dayAfterStr}
                </div>
              </button>
              <input
                ref={dateInputRef}
                type="date"
                min={dayAfterIso}
                value={customDate || dayAfterIso}
                onChange={(e) => {
                  if (e.target.value) {
                    setCustomDate(e.target.value);
                    setDateType("dayAfter");
                  }
                }}
                className="deliveryoptionsselector__form-field-001"
                tabIndex={-1}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <div className="deliveryoptionsselector__container-004">
              Choose Time Slot
            </div>
            <div className="deliveryoptionsselector__grid-003">
              {TIME_SLOTS.map((slot) => {
                const isSelected = !isCustomTime && selectedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      setSelectedSlot(slot);
                      setIsCustomTime(false);
                    }}
                    className={`deliveryoptionsselector__action-button-010 ${
                      isSelected
                        ? "deliveryoptionsselector__action-button-011"
                        : "deliveryoptionsselector__action-button-012"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}

              {/* Custom Time */}
              <div
                onClick={() => setIsCustomTime(true)}
                className={`deliveryoptionsselector__layout-007 ${
                  isCustomTime
                    ? "deliveryoptionsselector__container-008"
                    : "deliveryoptionsselector__container-009"
                }`}
              >
                <span className="deliveryoptionsselector__text-017">Custom:</span>
                <input
                  type="time"
                  value={customTime}
                  onChange={(e) => {
                    setCustomTime(e.target.value);
                    setIsCustomTime(true);
                  }}
                  className="deliveryoptionsselector__form-field-002"
                />
              </div>
            </div>
          </div>

          {/* Confirmation timing bar */}
          <div className="deliveryoptionsselector__layout-008">
            <span className="deliveryoptionsselector__text-018">🕒</span>
            <div className="deliveryoptionsselector__container-010">
              <span className="deliveryoptionsselector__text-019">
                {delivery === "pickup"
                  ? "Store Pickup Timing:"
                  : "Scheduled Delivery Timing:"}
              </span>
              <span className="deliveryoptionsselector__text-020">
                {getEffectiveDateLabel()} • {getEffectiveTimeLabel()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
