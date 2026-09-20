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

  // 1. Dynamic Shop Profile Image: inspect shop profile image fields
  const rawImage =
    shop.profileImage ||
    shop.shopImage ||
    shop.image ||
    shop.img ||
    shop.image_url ||
    shop.logo;

  // 2. Dynamic Contact Number with +910000000000 fallback
  const rawPhone = (
    shop.phone ||
    shop.shop_phone ||
    shop.contactNumber ||
    ""
  ).trim();
  const displayPhone = rawPhone || "+910000000000";

  // 3. Dynamic Review Count
  const reviewCount =
    shop.reviews_count ||
    shop.review_count ||
    (shop.name.includes("Ramesh")
      ? 320
      : shop.name.includes("Fresh Bazaar")
      ? 210
      : shop.name.includes("Daily Needs") || shop.name.includes("Gupta")
      ? 150
      : shop.name.includes("MedPlus")
      ? 98
      : 185);

  // 4. Distance and Location Area
  const distParts = (shop.dist || shop.distance || "0.3 km · Civil Lines").split(
    "·"
  );
  const distance = distParts[0]?.trim() || "0.3 km";
  const locationArea =
    distParts[1]?.trim() ||
    (shop.address ? shop.address.split(",")?.[0]?.trim() : "Civil Lines");

  // 5. Delivery Time
  const deliveryTime = shop.time || shop.delivery_time || "15–25 min";

  // 6. Dynamic Category Tags matching Option 8 Modern Gradient reference
  const getCategoryTags = () => {
    const tagLower = (shop.tag || "").toLowerCase();
    if (tagLower.includes("produce") || tagLower.includes("fruit") || tagLower.includes("veg")) {
      return [
        { icon: "🥦", label: "Fresh Produce" },
        { icon: "🍃", label: "Daily Essentials" },
        { icon: "🛡️", label: "Best Quality" },
      ];
    }
    if (tagLower.includes("pharmacy") || tagLower.includes("medicine")) {
      return [
        { icon: "💊", label: "Medicines" },
        { icon: "🍃", label: "Health Essentials" },
        { icon: "🛡️", label: "Best Quality" },
      ];
    }
    if (tagLower.includes("electronics") || tagLower.includes("gadget")) {
      return [
        { icon: "🎧", label: "Electronics" },
        { icon: "🍃", label: "Daily Essentials" },
        { icon: "🛡️", label: "Best Quality" },
      ];
    }
    return [
      { icon: "🧺", label: "Groceries" },
      { icon: "🍃", label: "Daily Essentials" },
      { icon: "🛡️", label: "Best Quality" },
    ];
  };

  const tags = getCategoryTags();

  const handleCardClick = () => {
    if (onShopDetail) {
      onShopDetail(shop);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`relative w-full rounded-2xl sm:rounded-3xl border border-[#E8DFFF] p-2.5 sm:p-4 md:p-4.5 mb-2.5 sm:mb-3 transition-all duration-200 cursor-pointer group select-none overflow-hidden animate-slide-up shadow-2xs hover:shadow-md ${className}`}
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

      {/* COMPACT RESPONSIVE OPTION 8 LAYOUT (<640px Mobile & >=640px Desktop) */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-3.5 pr-6 sm:pr-8">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
          {/* Shop Avatar */}
          <div className="relative flex-shrink-0">
            {!imageFailed && rawImage ? (
              <img
                src={rawImage}
                alt={shop.name}
                onError={() => setImageFailed(true)}
                className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl object-cover border-2 border-white shadow-xs ring-1 ring-[#E8DFFF] transition-transform duration-200 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl border-2 border-white shadow-xs ring-1 ring-[#E8DFFF] bg-gradient-to-br from-[#E9DFFF] via-[#FAF7FF] to-[#D8C9FF] flex flex-col items-center justify-center text-[#6C2BD9] flex-shrink-0">
                <span className="text-base sm:text-xl">🏪</span>
                <span className="text-[7.5px] sm:text-[8.5px] font-black text-[#6C2BD9] uppercase tracking-wider">
                  Store
                </span>
              </div>
            )}
          </div>

          {/* Shop Details Column */}
          <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1 text-left">
            {/* Shop Name */}
            <h2 className="font-display font-black text-[13px] sm:text-base text-[#171329] tracking-tight truncate leading-tight group-hover:text-[#6C2BD9] transition-colors">
              {shop.name}
            </h2>

            {/* Rating & Contact Number */}
            <div className="flex items-center gap-1.5 text-[10.5px] sm:text-xs flex-wrap leading-tight">
              <div className="flex items-center gap-0.5">
                <span className="text-amber-500 text-[11px] leading-none">⭐</span>
                <span className="font-black text-[#171329] leading-none">
                  {shop.rating || "4.8"}
                </span>
                <span className="text-[#6B6580] text-[9.5px] sm:text-[10.5px] font-medium leading-none">
                  ({reviewCount})
                </span>
              </div>

              <span className="text-[#D8D0E8] font-light leading-none">|</span>

              <div className="flex items-center gap-1">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#16A34A] flex-shrink-0"
                >
                  <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1.02l-2.2 2.2z" />
                </svg>
                <a
                  href={`tel:${displayPhone}`}
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-[10.5px] sm:text-xs text-[#373052] hover:text-[#16A34A] transition-colors truncate"
                  title="Call Shop"
                >
                  {displayPhone}
                </a>
              </div>
            </div>

            {/* Location & Delivery Time */}
            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-[#4B4366] flex-wrap leading-tight">
              <div className="flex items-center gap-0.5">
                <span className="text-[#EF4444] text-[10px] leading-none">📍</span>
                <span className="font-semibold">
                  {distance} · {locationArea}
                </span>
              </div>

              <span className="text-[#D8D0E8] font-light leading-none">|</span>

              <div className="flex items-center gap-0.5 font-bold">
                <span className="text-amber-500 text-[10px] leading-none">⚡</span>
                <span className="text-[#059669] font-black text-[10.5px] sm:text-xs leading-none">
                  {deliveryTime}
                </span>
              </div>
            </div>

            {/* Category Tag Pills (Compact inline) */}
            <div className="flex items-center gap-1 sm:gap-1.5 pt-0.5 flex-wrap">
              {tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-0.5 px-2 py-0.2 sm:px-2.5 sm:py-0.5 rounded-full bg-white/90 border border-[#E4DCF9] shadow-2xs text-[9px] sm:text-[10px] font-bold text-[#171329] leading-tight"
                >
                  <span className="text-[9.5px] sm:text-[11px] leading-none">{tag.icon}</span>
                  <span>{tag.label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right-side Navigation Arrow Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleCardClick();
          }}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#F3EDFF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E0D4FC] flex items-center justify-center cursor-pointer transition-all duration-150 shadow-2xs hover:scale-105 active:scale-95 group/arrow flex-shrink-0"
          title={`Visit ${shop.name}`}
          aria-label={`Open ${shop.name} details`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover/arrow:translate-x-0.5"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// Backwards compatibility alias
export { DeliveryStatusBanner as ShopCard };

