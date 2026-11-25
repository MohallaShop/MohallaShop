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
      className={`shopinfopill__layout-001 ${className}`}
    >
      {/* Shop DP Thumbnail + Shop Name */}
      <div className="shopinfopill__layout-002">
        <img
          src={info.img}
          alt={info.name}
          className="shopinfopill__image-001"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              "/images/1542838132-92c53300491e.jpg";
          }}
        />
        <span className="shopinfopill__text-001">
          {info.name}
        </span>
      </div>
    </div>
  );
}
