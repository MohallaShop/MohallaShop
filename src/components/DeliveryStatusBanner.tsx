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
      className={`relative w-full rounded-2xl sm:rounded-3xl border border-[#E8DFFF] p-2 sm:p-3 mb-2 sm:mb-2.5 transition-all duration-200 cursor-pointer group select-none overflow-hidden animate-slide-up shadow-2xs hover:shadow-md ${className}`}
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
          className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#FAF5FF]/90 hover:bg-white border border-[#E8DFFF] flex items-center justify-center text-[#6B6580] hover:text-[#171329] transition-all cursor-pointer shadow-2xs active:scale-90"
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
            className="w-2.5 h-2.5 sm:w-3 sm:h-3"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}

      {/* COMPACT RESPONSIVE LAYOUT (<640px Mobile & >=640px Desktop) */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-3.5 pr-6 sm:pr-8">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          {/* Shop Avatar */}
          <div className="relative flex-shrink-0">
            {!imageFailed && rawImage ? (
              <img
                src={rawImage}
                alt={shop.name}
                onError={() => setImageFailed(true)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border border-[#E8DFFF] shadow-2xs transition-transform duration-200 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#E8DFFF] bg-[#FAF5FF] flex items-center justify-center text-lg text-[#6C2BD9] flex-shrink-0 shadow-2xs">
                🏪
              </div>
            )}
          </div>

          {/* Shop Details Column */}
          <div className="min-w-0 flex-1 text-left">
            {/* Shop Name */}
            <h2 className="font-display font-black text-xs sm:text-sm text-[#171329] tracking-tight truncate leading-tight group-hover:text-[#6C2BD9] transition-colors">
              {shop.name}
            </h2>

            {/* Subtitle Row: Distance, Location & Delivery Time */}
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-[#6B6580] mt-0.5 truncate leading-tight">
              <span className="font-medium text-[#4B4366]">📍 {distance} · {locationArea}</span>
              <span className="text-[#D8D0E8] font-light">•</span>
              <span className="text-[#16A34A] font-extrabold flex items-center gap-0.5">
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

