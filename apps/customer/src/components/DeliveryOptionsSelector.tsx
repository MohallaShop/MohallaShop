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
    <div className="bg-white rounded-none border-y border-x-0 sm:border sm:rounded-none border-[#E4E0F5] -mx-3 sm:mx-0 p-3.5 sm:p-4 shadow-none sm:shadow-2xs">
      {/* Header: ⚡ DELIVERY OPTIONS + [Superfast 10-15 Min Delivery] (Matching Reference Image 1) */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-extrabold text-[#1A1A2E] tracking-tight">
          <span className="text-amber-500">⚡</span>
          <span>DELIVERY OPTIONS</span>
        </div>
        <span className="text-[10px] sm:text-[11px] font-bold bg-[#DCFCE7] text-[#15803D] px-2.5 py-0.5 rounded-full whitespace-nowrap">
          Superfast 10–15 Min Delivery
        </span>
      </div>

      {/* 3 Compact Options Grid */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {/* Instant */}
        <button
          type="button"
          onClick={() => setDelivery("instant")}
          className={`flex flex-col items-center justify-center py-2 px-1.5 sm:py-2.5 sm:px-2 rounded-xl sm:rounded-2xl border-[1.5px] transition-all text-center cursor-pointer ${
            delivery === "instant"
              ? "border-[#059669] bg-[#F0FDF4] shadow-xs"
              : "border-[#E4E0F5] bg-white hover:border-[#059669]/40 text-[#1A1A2E]"
          }`}
        >
          <span className="text-base sm:text-lg mb-0.5">⚡</span>
          <span className="text-[11.5px] sm:text-xs font-bold leading-tight text-[#1A1A2E]">Instant</span>
          <span
            className={`text-[9.5px] sm:text-[10px] mt-0.5 leading-tight font-semibold ${
              delivery === "instant" ? "text-[#15803D]" : "text-[#7C6FA0]"
            }`}
          >
            10–15 mins
          </span>
        </button>

        {/* Schedule */}
        <button
          type="button"
          onClick={() => setDelivery("schedule")}
          className={`flex flex-col items-center justify-center py-2 px-1.5 sm:py-2.5 sm:px-2 rounded-xl sm:rounded-2xl border-[1.5px] transition-all text-center cursor-pointer ${
            delivery === "schedule"
              ? "border-[#5B21F5] bg-[#F4F1FF] text-[#5B21F5] shadow-xs"
              : "border-[#E4E0F5] bg-white hover:border-[#5B21F5]/40 text-[#1A1A2E]"
          }`}
        >
          <span className="text-base sm:text-lg mb-0.5">⏱️</span>
          <span className="text-[11.5px] sm:text-xs font-bold leading-tight">Schedule</span>
          <span className="text-[9.5px] sm:text-[10px] text-[#7C6FA0] mt-0.5 leading-tight">
            Select slot
          </span>
        </button>

        {/* Self Pickup */}
        <button
          type="button"
          onClick={() => setDelivery("pickup")}
          className={`flex flex-col items-center justify-center py-2 px-1.5 sm:py-2.5 sm:px-2 rounded-xl sm:rounded-2xl border-[1.5px] transition-all text-center cursor-pointer ${
            delivery === "pickup"
              ? "border-[#5B21F5] bg-[#F4F1FF] text-[#5B21F5] shadow-xs"
              : "border-[#E4E0F5] bg-white hover:border-[#5B21F5]/40 text-[#1A1A2E]"
          }`}
        >
          <span className="text-base sm:text-lg mb-0.5">🏪</span>
          <span className="text-[11.5px] sm:text-xs font-bold leading-tight">Self Pickup</span>
          <span className="text-[9.5px] sm:text-[10px] text-[#7C6FA0] mt-0.5 leading-tight">
            Choose time
          </span>
        </button>
      </div>

      {/* Instant Info Banner (Reduced font size and compact padding as requested) */}
      {delivery === "instant" && (
        <div className="mt-2 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 text-[10px] leading-tight text-[#166534] animate-fade-in">
          <span className="text-xs sm:text-sm flex-shrink-0">🚀</span>
          <div>
            <span className="font-bold text-[#15803D] mr-1">Superfast 10–15 Min Delivery:</span>
            <span className="text-[#166534]">Assigned rider dispatches from store immediately.</span>
          </div>
        </div>
      )}

      {/* Self Pickup Store Notice (Reduced font size and compact padding) */}
      {delivery === "pickup" && (
        <div className="mt-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg px-2.5 py-1.5 text-[10px] leading-tight text-[#1E40AF] animate-fade-in">
          <div className="flex items-center gap-1.5 font-bold mb-0.5">
            <span className="text-xs">📍</span>
            <span>Pickup Point: {shopName}</span>
          </div>
          <p className="text-[9.5px] text-[#3B82F6] ml-4">
            Zero delivery charges. Head to store counter and show order number once packed.
          </p>
        </div>
      )}

      {/* Schedule Delivery & Self Pickup Date & Time Picker */}
      {(delivery === "schedule" || delivery === "pickup") && (
        <div className="mt-3.5 pt-3.5 border-t border-[#E4E0F5] animate-slide-up space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1A1A2E] flex items-center gap-1.5">
              <span>📅</span>{" "}
              {delivery === "pickup"
                ? "Select Store Pickup Date & Time Slot"
                : "Select Delivery Date & Time Slot"}
            </span>
            <span className="text-[10px] font-bold text-[#5B21F5] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
              {delivery === "pickup" ? "Pickup Slot" : "Scheduled Slot"}
            </span>
          </div>

          {/* Date Selection */}
          <div>
            <div className="text-[11px] font-semibold text-[#64748B] mb-1.5">
              Choose Date
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDateType("today")}
                className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                  dateType === "today"
                    ? "border-[#5B21F5] bg-[#5B21F5] text-white shadow-xs"
                    : "border-[#E4E0F5] bg-white text-[#1A1A2E] hover:border-[#5B21F5]/40"
                }`}
              >
                <div>Today</div>
                <div
                  className={`text-[10px] ${
                    dateType === "today" ? "text-white/85" : "text-[#7C6FA0]"
                  }`}
                >
                  {todayStr}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDateType("tomorrow")}
                className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                  dateType === "tomorrow"
                    ? "border-[#5B21F5] bg-[#5B21F5] text-white shadow-xs"
                    : "border-[#E4E0F5] bg-white text-[#1A1A2E] hover:border-[#5B21F5]/40"
                }`}
              >
                <div>Tomorrow</div>
                <div
                  className={`text-[10px] ${
                    dateType === "tomorrow" ? "text-white/85" : "text-[#7C6FA0]"
                  }`}
                >
                  {tomorrowStr}
                </div>
              </button>

              <button
                type="button"
                onClick={handleDayAfterClick}
                className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer relative ${
                  dateType === "dayAfter"
                    ? "border-[#5B21F5] bg-[#5B21F5] text-white shadow-xs"
                    : "border-[#E4E0F5] bg-white text-[#1A1A2E] hover:border-[#5B21F5]/40"
                }`}
                title="Click to select date from calendar"
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span>Day After</span>
                  <span
                    className={`inline-flex items-center justify-center w-4 h-4 rounded text-[10px] ${
                      dateType === "dayAfter"
                        ? "bg-white/20 text-white"
                        : "bg-[#EDE9FE] text-[#5B21F5]"
                    }`}
                  >
                    📅
                  </span>
                </div>
                <div
                  className={`text-[10px] ${
                    dateType === "dayAfter" ? "text-white/85" : "text-[#7C6FA0]"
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
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <div className="text-[11px] font-semibold text-[#64748B] mb-1.5">
              Choose Time Slot
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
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
                    className={`py-2 px-2 rounded-xl text-[11px] border transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#5B21F5] bg-[#EDE9FE] text-[#5B21F5] font-bold shadow-xs"
                        : "border-[#E4E0F5] bg-white text-[#475569] hover:border-[#5B21F5]/40"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}

              {/* Custom Time */}
              <div
                onClick={() => setIsCustomTime(true)}
                className={`py-1.5 px-2 rounded-xl border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isCustomTime
                    ? "border-[#5B21F5] bg-[#EDE9FE]"
                    : "border-[#E4E0F5] bg-white hover:border-[#5B21F5]/40"
                }`}
              >
                <span className="text-[10px] text-[#64748B]">Custom:</span>
                <input
                  type="time"
                  value={customTime}
                  onChange={(e) => {
                    setCustomTime(e.target.value);
                    setIsCustomTime(true);
                  }}
                  className="text-xs bg-transparent focus:outline-none font-bold text-[#5B21F5] w-20 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Confirmation timing bar */}
          <div className="bg-[#F8F6FF] rounded-xl p-3 border border-[#EDE9FE] flex items-center gap-2.5 text-xs text-[#1A1A2E]">
            <span className="text-base">🕒</span>
            <div className="flex-1">
              <span className="text-[#64748B] text-[10px] block">
                {delivery === "pickup"
                  ? "Store Pickup Timing:"
                  : "Scheduled Delivery Timing:"}
              </span>
              <span className="font-bold text-[#5B21F5]">
                {getEffectiveDateLabel()} • {getEffectiveTimeLabel()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
