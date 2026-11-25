import React, { useState } from "react";
import type { Shop } from "@/types";

export type DeliveryStatusBannerProps = {
  shop: Shop;
  onClose?: () => void;
  onShopDetail?: (shop: Shop) => void;
  className?: string;
};

export default function DeliveryStatusBanner({
  shop,
  onClose,
  onShopDetail,
  className = "",
}: DeliveryStatusBannerProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (!shop) return null;

  // 1. Dynamic Shop Profile Image: inspect shop profile image fields
  const rawImage =
    shop.profileImage ||
    shop.shopImage ||
    shop.image ||
    shop.img ||
    shop.image_url ||
    shop.logo;

  // 2. Distance and Location Area
  const distParts = (shop.dist || shop.distance || "0.3 km · Civil Lines").split(
    "·"
  );
  const distance = distParts[0]?.trim() || "0.3 km";
  const locationArea =
    distParts[1]?.trim() ||
    (shop.address ? shop.address.split(",")?.[0]?.trim() : "Civil Lines");

  // 5. Delivery Time
  const deliveryTime = shop.time || shop.delivery_time || "15–25 min";

  const handleCardClick = () => {
    if (onShopDetail) {
      onShopDetail(shop);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`deliverystatusbanner__container-001 animate-slide-up ${className}`}
      style={{
        background:
          "radial-gradient(circle at 92% 50%, rgba(216, 196, 255, 0.35) 0%, rgba(243, 237, 255, 0.18) 45%, transparent 70%), linear-gradient(135deg, #FFFFFF 0%, #FAF8FF 50%, #FFFFFF 100%)",
        boxShadow:
          "0 4px 16px -4px rgba(108, 43, 217, 0.08), 0 1px 4px -1px rgba(108, 43, 217, 0.03)",
      }}
    >
      {/* CLOSE ICON (Clean & minimal, top-right) */}
      {onClose && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="deliverystatusbanner__action-button-001"
          title="Deselect shop"
          aria-label="Close shop card"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="deliverystatusbanner__icon-001"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}

      {/* COMPACT RESPONSIVE LAYOUT (<640px Mobile & >=640px Desktop) */}
      <div className="deliverystatusbanner__layout-001">
        <div className="deliverystatusbanner__layout-002">
          {/* Shop Avatar */}
          <div className="deliverystatusbanner__container-002">
            {!imageFailed && rawImage ? (
              <img
                src={rawImage}
                alt={shop.name}
                onError={() => setImageFailed(true)}
                className="deliverystatusbanner__image-001"
              />
            ) : (
              <div className="deliverystatusbanner__layout-003">
                🏪
              </div>
            )}
          </div>

          {/* Shop Details Column */}
          <div className="deliverystatusbanner__container-003">
            {/* Shop Name */}
            <h2 className="deliverystatusbanner__heading-001">
              {shop.name}
            </h2>

            {/* Subtitle Row: Distance, Location & Delivery Time */}
            <div className="deliverystatusbanner__layout-004">
              <span className="deliverystatusbanner__text-001">📍 {distance} · {locationArea}</span>
              <span className="deliverystatusbanner__text-002">•</span>
              <span className="deliverystatusbanner__text-003">
                <span>⚡</span>
                <span>{deliveryTime}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Backwards compatibility alias
export { DeliveryStatusBanner as ShopCard };

