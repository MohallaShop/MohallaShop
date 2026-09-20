import React from "react";
import { SHOPS } from "@/data/mockData";

export const SHOP_DATA_MAP: Record<string, { name: string; img: string; dist: string }> = {
  "Fresh Bazaar": {
    name: "Fresh Bazaar",
    img: "/images/1542838132-92c53300491e.jpg",
    dist: "0.4 km",
  },
  "Ramesh Kirana": {
    name: "Ramesh Kirana",
    img: "/images/1655522060985-6769176edff7.jpg",
    dist: "0.3 km",
  },
  "Ramesh Kirana Store": {
    name: "Ramesh Kirana",
    img: "/images/1655522060985-6769176edff7.jpg",
    dist: "0.3 km",
  },
  "Daily Needs": {
    name: "Daily Needs",
    img: "/images/1698466632366-09fa1d925de6.jpg",
    dist: "0.5 km",
  },
  "Daily Needs Store": {
    name: "Daily Needs",
    img: "/images/1698466632366-09fa1d925de6.jpg",
    dist: "0.5 km",
  },
  "MedPlus Pharmacy": {
    name: "MedPlus",
    img: "/images/1642055514517-7b52288890ec.jpg",
    dist: "0.7 km",
  },
  "MedPlus": {
    name: "MedPlus",
    img: "/images/1642055514517-7b52288890ec.jpg",
    dist: "0.7 km",
  },
  "Gadget Hub": {
    name: "Gadget Hub",
    img: "/images/1606824722920-4c652a70f348.jpg",
    dist: "1.0 km",
  },
  "Gupta Stores": {
    name: "Gupta Stores",
    img: "/images/1655522060985-6769176edff7.jpg",
    dist: "0.5 km",
  },
};

export function getShopPillInfo(
  shopName?: string,
  customDist?: string,
  customImg?: string
): { name: string; img: string; dist: string } {
  if (!shopName) {
    return {
      name: "Fresh Bazaar",
      img: customImg || "/images/1542838132-92c53300491e.jpg",
      dist: customDist?.split("·")[0].trim() || "0.4 km",
    };
  }

  // Exact or partial match in SHOP_DATA_MAP
  const match = Object.keys(SHOP_DATA_MAP).find(
    (k) =>
      k.toLowerCase() === shopName.toLowerCase() ||
      shopName.toLowerCase().includes(k.toLowerCase()) ||
      k.toLowerCase().includes(shopName.toLowerCase())
  );

  if (match) {
    const data = SHOP_DATA_MAP[match];
    return {
      name: data.name,
      img: customImg || data.img,
      dist: (customDist || data.dist).split("·")[0].trim(),
    };
  }

  // Search in SHOPS
  const matchedShop = SHOPS.find(
    (s) =>
      s.name.toLowerCase() === shopName.toLowerCase() ||
      shopName.toLowerCase().includes(s.name.toLowerCase()) ||
      s.name.toLowerCase().includes(shopName.toLowerCase())
  );

  if (matchedShop) {
    return {
      name: matchedShop.name.replace(" Store", ""),
      img: customImg || matchedShop.img || "/images/1542838132-92c53300491e.jpg",
      dist: (customDist || matchedShop.dist || "0.5 km").split("·")[0].trim(),
    };
  }

  return {
    name: shopName.replace(" Store", ""),
    img: customImg || "/images/1542838132-92c53300491e.jpg",
    dist: (customDist || "0.5 km").split("·")[0].trim(),
  };
}

export default function ShopInfoPill({
  shopName,
  dist,
  img,
  className = "",
}: {
  shopName?: string;
  dist?: string;
  img?: string;
  className?: string;
}) {
  const info = getShopPillInfo(shopName, dist, img);

  return (
    <div
      className={`absolute bottom-1 left-1 right-1 bg-white/95 backdrop-blur-xs rounded-md sm:rounded-lg px-1.5 py-0.5 sm:py-1 flex items-center justify-between gap-1 shadow-2xs border border-gray-100/90 leading-none z-10 ${className}`}
    >
      {/* Left: Shop DP Thumbnail + Shop Name */}
      <div className="flex items-center gap-1 min-w-0 flex-1">
        <img
          src={info.img}
          alt={info.name}
          className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-xs sm:rounded-sm object-cover shrink-0 border border-gray-200/70"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              "/images/1542838132-92c53300491e.jpg";
          }}
        />
        <span className="text-[7.5px] sm:text-[8.5px] font-bold text-[#171329] truncate">
          {info.name}
        </span>
      </div>

      {/* Right: Location Icon + Distance */}
      <span className="text-[6.5px] sm:text-[7.5px] font-semibold text-[#6B6580] whitespace-nowrap flex items-center gap-0.5 shrink-0">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          className="w-2.5 h-2.5 text-[#6C2BD9] shrink-0"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
          />
        </svg>
        <span>{info.dist}</span>
      </span>
    </div>
  );
}
