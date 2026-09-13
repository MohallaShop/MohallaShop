type HeaderLocationProps = {
  isLocating?: boolean;
  deliveryTime?: string;
  deliveryAddress?: string;
  onRequestLocation: () => void;
};

export default function HeaderLocation({
  isLocating = false,
  deliveryTime = "8 minutes",
  deliveryAddress = "GX5W+8VQ, Mahavirpura, Morena, Madhya Pradesh 4760...",
  onRequestLocation,
}: HeaderLocationProps) {
  return (
    <button
      type="button"
      onClick={onRequestLocation}
      className="header-location-btn"
      title="Click to select delivery location"
    >
      <div className="header-location-title">
        {isLocating ? (
          <span className="header-location-pulse-wrap">
            <span className="header-location-dot" />
            Locating GPS...
          </span>
        ) : (
          <span>Delivery in {deliveryTime}</span>
        )}
      </div>
      <div className="header-location-sub">
        <span className="header-location-text">
          {isLocating ? "Detecting live location..." : deliveryAddress}
        </span>
        <span className="header-location-arrow">▾</span>
      </div>
    </button>
  );
}
