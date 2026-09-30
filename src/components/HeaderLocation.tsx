type HeaderLocationProps = {
  isLocating?: boolean;
  deliveryTime?: string;
  deliveryAddress?: string;
  onRequestLocation: () => void;
  showIconOnDesktop?: boolean;
};

export default function HeaderLocation({
  isLocating = false,
  deliveryTime = "8 minutes",
  deliveryAddress = "Tranch Road, Morena",
  onRequestLocation,
}: HeaderLocationProps) {
  return (
    <button
      type="button"
      onClick={onRequestLocation}
      className="header-location-btn flex items-center gap-1.5 sm:gap-2 text-left p-1 rounded-xl hover:bg-black/5 transition-colors cursor-pointer"
      title="Click to select delivery location"
    >
      {/* Delivery Time & Delivery Location */}
      <div className="min-w-0 text-left flex flex-col justify-center leading-none">
        <div className="header-location-title font-black text-[12px] sm:text-[13px] text-[#0F172A] leading-tight flex items-center gap-1 whitespace-nowrap">
          {isLocating ? (
            <span className="header-location-pulse-wrap flex items-center gap-1 text-[#6C2BD9]">
              <span className="w-2 h-2 rounded-full bg-[#6C2BD9] animate-ping inline-block" />
              Locating GPS...
            </span>
          ) : (
            <span>Delivery in {deliveryTime}</span>
          )}
        </div>
        <div className="header-location-sub text-[10px] sm:text-[11px] text-[#475569] font-semibold flex items-center gap-0.5 mt-0.5 whitespace-nowrap">
          <span className="header-location-text truncate max-w-[130px] min-[360px]:max-w-[155px] sm:max-w-[200px]">
            {isLocating ? "Detecting live location..." : deliveryAddress}
          </span>
          <span className="header-location-arrow text-[9px] text-[#475569] font-bold">▾</span>
        </div>
      </div>
    </button>
  );
}
