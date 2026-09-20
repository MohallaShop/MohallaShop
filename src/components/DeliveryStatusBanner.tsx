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
          className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-20 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#FAF5FF] hover:bg-white border border-[#E8DFFF] flex items-center justify-center text-[#6B6580] hover:text-[#171329] transition-all cursor-pointer shadow-2xs active:scale-95"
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
            className="w-3 h-3 sm:w-3.5 sm:h-3.5"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}

      {/* MOBILE COMPACT VIEW (< 640px): 1:1 Match with Reference Screenshot */}
      <div className="flex sm:hidden items-center gap-2.5 pr-7">
        {/* Dynamic Shop Image/Icon Squircle */}
        <div className="w-10 h-10 rounded-xl bg-[#FAF5FF] border border-[#E8DFFF] overflow-hidden flex items-center justify-center flex-shrink-0 shadow-2xs">
          {!imageFailed && rawImage ? (
            <img
              src={rawImage}
              alt={shop.name}
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center text-lg">
              🏪
            </div>
          )}
        </div>

        {/* Shop Name & Subtitle */}
        <div className="min-w-0 flex-1 text-left">
          <div className="flex items-center gap-1.5">
            <h2 className="font-display font-extrabold text-[13px] text-[#171329] tracking-tight truncate leading-tight group-hover:text-[#6C2BD9] transition-colors">
              {shop.name}
            </h2>
          </div>
          <div className="flex items-center gap-1 text-[10.5px] text-[#6B6580] truncate mt-0.5">
            <span className="text-[#EF4444] text-[10px] leading-none">📍</span>
            <span>{distance} · {locationArea}</span>
            <span className="text-[#D8D0E8] font-light">•</span>
            <span className="text-amber-500 text-[10px] leading-none">⚡</span>
            <span className="text-[#16A34A] font-extrabold">{deliveryTime}</span>
          </div>
        </div>
      </div>

      {/* DESKTOP & TABLET VIEW (>= 640px): Full Rich Option 8 Layout */}
      <div className="hidden sm:flex flex-row items-center justify-between gap-4 pr-14 md:pr-16">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          {/* Dynamic Shop Profile Image */}
          <div className="relative flex-shrink-0">
            {!imageFailed && rawImage ? (
              <img
                src={rawImage}
                alt={shop.name}
                onError={() => setImageFailed(true)}
                className="w-16 h-16 md:w-20 md:h-20 rounded-2xl object-cover border-3 border-white shadow-md ring-1 ring-[#E8DFFF] transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl border-3 border-white shadow-md ring-1 ring-[#E8DFFF] bg-gradient-to-br from-[#E9DFFF] via-[#FAF7FF] to-[#D8C9FF] flex flex-col items-center justify-center text-[#6C2BD9] flex-shrink-0">
                <span className="text-xl md:text-2xl">🏪</span>
                <span className="text-[9px] font-black text-[#6C2BD9] uppercase tracking-wider">
                  Store
                </span>
              </div>
            )}
          </div>

          {/* Shop Details Column */}
          <div className="min-w-0 flex-1 space-y-1 md:space-y-1.5 text-left">
            {/* Shop Name */}
            <h2 className="font-display font-black text-base md:text-lg text-[#171329] tracking-tight truncate leading-tight group-hover:text-[#6C2BD9] transition-colors">
              {shop.name}
            </h2>

            {/* Rating & Contact Number */}
            <div className="flex items-center gap-2 text-xs md:text-[13px] flex-wrap">
              <div className="flex items-center gap-1">
                <span className="text-amber-500 text-sm leading-none">⭐</span>
                <span className="font-black text-[#171329] leading-none">
                  {shop.rating || "4.8"}
                </span>
                <span className="text-[#6B6580] text-xs font-medium leading-none">
                  ({reviewCount})
                </span>
              </div>

              <span className="text-[#D8D0E8] font-light leading-none">|</span>

              <div className="flex items-center gap-1">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="w-3.5 h-3.5 text-[#16A34A] flex-shrink-0"
                >
                  <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1.02l-2.2 2.2z" />
                </svg>
                <a
                  href={`tel:${displayPhone}`}
                  onClick={(e) => e.stopPropagation()}
                  className="font-semibold text-xs md:text-[13px] text-[#373052] hover:text-[#16A34A] transition-colors"
                  title="Call Shop"
                >
                  {displayPhone}
                </a>
              </div>
            </div>

            {/* Location & Delivery Time */}
            <div className="flex items-center gap-2 text-xs text-[#4B4366] flex-wrap">
              <div className="flex items-center gap-1">
                <span className="text-[#EF4444] text-xs leading-none">📍</span>
                <span className="font-semibold">
                  {distance} · {locationArea}
                </span>
              </div>

              <span className="text-[#D8D0E8] font-light leading-none">|</span>

              <div className="flex items-center gap-1 font-bold">
                <span className="text-amber-500 text-xs leading-none">⚡</span>
                <span className="text-[#059669] font-black text-xs md:text-sm leading-none">
                  {deliveryTime}
                </span>
              </div>
            </div>

            {/* Category Tag Pills */}
            <div className="flex items-center gap-1.5 md:gap-2 pt-0.5 flex-wrap">
              {tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2.5 md:px-3 py-0.5 md:py-1 rounded-full bg-white/90 border border-[#E4DCF9] shadow-2xs text-[10px] md:text-[11.5px] font-bold text-[#171329] leading-tight"
                >
                  <span className="text-xs leading-none">{tag.icon}</span>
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
          className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#F3EDFF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E0D4FC] flex items-center justify-center cursor-pointer transition-all duration-200 shadow-xs hover:scale-105 active:scale-95 group/arrow flex-shrink-0"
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
            className="w-4 h-4 md:w-5 md:h-5 transition-transform group-hover/arrow:translate-x-0.5"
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

