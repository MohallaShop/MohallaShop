type HeaderLocationProps = {
  isLocating?: boolean;
  deliveryTime?: string;
  deliveryAddress?: string;
  onRequestLocation: () => void;
  showIconOnDesktop?: boolean;
};

export default function HeaderLocation({
  isLocating = false,
  deliveryTime = "15–25 min",
  deliveryAddress = "Select Location",
  onRequestLocation,
}: HeaderLocationProps) {
  const displayEta = !deliveryTime || deliveryTime === "unavailable"
    ? "Delivery time unavailable"
    : deliveryTime.toLowerCase().startsWith("delivery in")
    ? deliveryTime
    : `Delivery in ${deliveryTime}`;

  return (
    <button
      type="button"
      onClick={onRequestLocation}
      className="header-location-btn headerlocation__action-button-001"
      title="Click to select or change delivery location"
      aria-label="Change delivery location"
    >
      {/* Delivery Time & Delivery Location */}
      <div className="headerlocation__layout-001">
        <div className="header-location-title headerlocation__layout-002">
          {isLocating ? (
            <span className="header-location-pulse-wrap headerlocation__text-001">
              <span className="headerlocation__status-badge-001" />
              Locating GPS...
            </span>
          ) : (
            <span>{displayEta}</span>
          )}
        </div>
        <div className="header-location-sub headerlocation__layout-003">
          <span className="header-location-text headerlocation__text-002">
            {isLocating ? "Detecting live location..." : deliveryAddress}
          </span>
          <span className="header-location-arrow headerlocation__text-003">▾</span>
        </div>
      </div>
    </button>
  );
}
