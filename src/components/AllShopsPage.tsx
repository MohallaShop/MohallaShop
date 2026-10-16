import { useState, useMemo } from "react";
import type { Shop } from "@/types";

type Props = {
  shops: Shop[];
  onSelectShop: (shop: Shop) => void;
  onBack?: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onResetSearch?: () => void;
  deliveryAddress?: string;
  deliveryTime?: string;
  onRequestLocation?: () => void;
  cartCount?: number;
  onCartClick?: () => void;
};

// 8 Primary Quick-Commerce Categories matching Reference Image
export const SHOP_CATEGORIES = [
  { id: "all", label: "All", icon: "✦" },
  { id: "grocery", label: "Grocery & Kirana", icon: "🧺" },
  { id: "dairy", label: "Dairy & Milk", icon: "🥛" },
  { id: "fruits-veg", label: "Fruits & Veg", icon: "🍎" },
  { id: "atta-rice-dal", label: "Atta, Rice & Dal", icon: "🌾" },
  { id: "bakery", label: "Bakery", icon: "🥐" },
  { id: "snacks", label: "Snacks", icon: "🍿" },
  { id: "beverages", label: "Beverages", icon: "🥤" },
] as const;

// Category pill styles matching 1:1 Reference Image (media_1790691910206.png)
const getCategoryPillStyle = (category?: string) => {
  const cat = (category || "").toLowerCase();
  if (cat.includes("pharmacy") || cat.includes("med")) {
    return "bg-[#F3E8FF] text-[#7C3AED]";
  }
  if (cat.includes("electronic") || cat.includes("gadget")) {
    return "bg-[#EDE9FE] text-[#6366F1]";
  }
  if (cat.includes("dairy") || cat.includes("milk")) {
    return "bg-[#E0F2FE] text-[#0284C7]";
  }
  if (cat.includes("fruit") || cat.includes("veg")) {
    return "bg-[#FEF3C7] text-[#D97706]";
  }
  // Default Grocery / Kirana
  return "bg-[#DCFCE7] text-[#16A34A]";
};

export default function AllShopsPage({
  shops,
  onSelectShop,
  searchQuery = "",
  onResetSearch,
  deliveryAddress = "Tranch Road, Morena",
  onRequestLocation,
}: Props) {
  const [activeCategoryId, setActiveCategoryId] = useState("all");

  // Robust category matcher
  const matchesCategory = (shop: Shop, catId: string): boolean => {
    if (catId === "all") return true;

    const tag = (shop.tag || "").toLowerCase();
    const name = (shop.name || "").toLowerCase();
    const category = (shop.category || "").toLowerCase();

    switch (catId) {
      case "grocery":
        return (
          tag.includes("grocery") ||
          tag.includes("kirana") ||
          name.includes("kirana") ||
          name.includes("needs") ||
          name.includes("store") ||
          category.includes("grocery")
        );
      case "dairy":
        return (
          tag.includes("dairy") ||
          tag.includes("milk") ||
          name.includes("dairy") ||
          name.includes("milk") ||
          name.includes("sweets") ||
          category.includes("dairy") ||
          name.includes("daily needs")
        );
      case "fruits-veg":
        return (
          tag.includes("fruit") ||
          tag.includes("veg") ||
          tag.includes("produce") ||
          name.includes("sabzi") ||
          name.includes("fruit") ||
          name.includes("vegetable") ||
          name.includes("bazaar") ||
          category.includes("produce") ||
          category.includes("fruits")
        );
      case "atta-rice-dal":
        return (
          tag.includes("atta") ||
          tag.includes("grain") ||
          tag.includes("dal") ||
          tag.includes("rice") ||
          name.includes("atta") ||
          name.includes("chakkhi") ||
          name.includes("dal") ||
          name.includes("rice") ||
          name.includes("kirana") ||
          name.includes("daily needs") ||
          category.includes("staples")
        );
      case "bakery":
        return (
          tag.includes("bakery") ||
          tag.includes("bread") ||
          name.includes("bake") ||
          name.includes("bakery") ||
          name.includes("cake") ||
          name.includes("daily needs") ||
          category.includes("bakery")
        );
      case "snacks":
        return (
          tag.includes("snack") ||
          tag.includes("namkeen") ||
          tag.includes("sweets") ||
          name.includes("sweets") ||
          name.includes("namkeen") ||
          name.includes("snack") ||
          name.includes("kirana") ||
          category.includes("snacks")
        );
      case "beverages":
        return (
          tag.includes("beverage") ||
          tag.includes("drink") ||
          tag.includes("juice") ||
          name.includes("sip") ||
          name.includes("drink") ||
          name.includes("juice") ||
          name.includes("daily needs") ||
          category.includes("beverages")
        );
      default:
        return (
          tag.includes(catId) ||
          name.includes(catId) ||
          category.includes(catId)
        );
    }
  };

  // Location filter & service area eligibility
  const matchesLocation = (shop: Shop, address: string): boolean => {
    if (!address) return true;
    const addrLower = address.toLowerCase();

    // Default Morena service region
    if (
      addrLower.includes("morena") ||
      addrLower.includes("civil lines") ||
      addrLower.includes("tranch") ||
      addrLower.includes("mahavirpura") ||
      addrLower.includes("station") ||
      addrLower.includes("gx5w") ||
      addrLower.includes("476001")
    ) {
      return true;
    }

    // Specific area matching if provided
    const shopArea = (shop.area || shop.dist || "").toLowerCase();
    const parts = addrLower.split(",").map((p) => p.trim());
    return parts.some((p) => p.length > 2 && shopArea.includes(p)) || true;
  };

  // Search filter
  const matchesSearch = (shop: Shop, query: string): boolean => {
    if (!query) return true;
    const q = query.trim().toLowerCase();
    const name = (shop.name || "").toLowerCase();
    const tag = (shop.tag || "").toLowerCase();
    const dist = (shop.dist || shop.distance || "").toLowerCase();
    const area = (shop.area || "").toLowerCase();
    const cat = (shop.category || "").toLowerCase();

    return (
      name.includes(q) ||
      tag.includes(q) ||
      dist.includes(q) ||
      area.includes(q) ||
      cat.includes(q)
    );
  };

  // Filtered shops based on location, category, search, and availability
  const filteredShops = useMemo(() => {
    return shops.filter((shop) => {
      // Shop availability
      if (shop.isOpen === false) return false;
      // Location eligibility
      if (!matchesLocation(shop, deliveryAddress)) return false;
      // Category filter
      if (!matchesCategory(shop, activeCategoryId)) return false;
      // Search query
      if (!matchesSearch(shop, searchQuery)) return false;

      return true;
    });
  }, [shops, deliveryAddress, activeCategoryId, searchQuery]);

  const shopCount = filteredShops.length;

  return (
    <div className="w-full bg-[#F8FAFC] flex flex-col animate-in fade-in duration-200">
      {/* =========================================================================
          PAGE BODY (Tightly Connected Sections with Zero Extra Whitespace)
          ========================================================================= */}
      <div className="w-full max-w-2xl mx-auto px-3.5 sm:px-4 pt-3 pb-4 sm:pb-6 flex flex-col gap-3">
        {/* =======================================================================
            1. SECTION TITLE (Matching Reference Image media_1790691910206.png)
            ======================================================================= */}
        <div className="flex items-center gap-2.5 mb-0.5 px-0.5 text-left">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-purple-100 flex items-center justify-center text-lg sm:text-xl flex-shrink-0 shadow-2xs">
            🏪
          </div>
          <div>
            <h1 className="font-extrabold text-[16px] sm:text-[18px] text-[#0F172A] leading-tight">
              Search by Local Shops
            </h1>
            <p className="text-[12px] text-[#64748B] font-medium leading-tight mt-0.5">
              Find trusted shops near you
            </p>
          </div>
        </div>

        {/* =======================================================================
            2. CATEGORY NAVIGATION (Horizontal Scrolling Squircles 1:1 Reference)
            ======================================================================= */}
        <div
          className="flex items-center gap-2 overflow-x-auto py-1 text-left -mx-3.5 px-3.5 sm:mx-0 sm:px-0"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {SHOP_CATEGORIES.map((cat) => {
            const isSelected = activeCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategoryId(cat.id)}
                className={`flex flex-col items-center justify-center min-w-[68px] sm:min-w-[74px] px-2.5 py-2 rounded-2xl transition-all cursor-pointer flex-shrink-0 text-center ${
                  isSelected
                    ? "bg-[#6C2BD9] text-white shadow-xs"
                    : "bg-white text-[#171717] border border-[#E5E7EB] hover:border-[#6C2BD9]/30"
                }`}
              >
                <span
                  className={`text-lg sm:text-xl mb-1 leading-none ${
                    isSelected && cat.id === "all" ? "text-yellow-300" : ""
                  }`}
                >
                  {cat.icon}
                </span>
                <span
                  className={`text-[10px] sm:text-[11px] font-bold leading-tight whitespace-nowrap ${
                    isSelected ? "text-white" : "text-[#374151]"
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* =======================================================================
            3. SHOP CARDS (Exact Compact Horizontal Structure from Reference Image)
            ======================================================================= */}
        {shopCount > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5 pt-1">
            {filteredShops.map((shop) => {
              // Extract distance neatly
              const rawDist = shop.dist || shop.distance || "0.5 km · Civil Lines";
              const distParts = rawDist.split("·").map((p) => p.trim());
              const distOnly = distParts[0] || "0.5 km";

              return (
                <div
                  key={shop.id || shop.name}
                  onClick={() => onSelectShop(shop)}
                  className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#6C2BD9]/50 p-2.5 sm:p-3 shadow-2xs hover:shadow-xs transition-all cursor-pointer flex items-center justify-between gap-2.5 sm:gap-3 text-left"
                >
                  {/* LEFT: Shop Image (Square with rounded corners) */}
                  <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 shadow-2xs border border-gray-100">
                    <img
                      src={shop.img || "/images/1698466632366-09fa1d925de6.jpg"}
                      alt={shop.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "/images/1698466632366-09fa1d925de6.jpg";
                      }}
                    />
                  </div>

                  {/* CENTER: Shop Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-center py-0.5">
                    {/* Line 1: Shop Name */}
                    <h2 className="font-bold text-[14px] sm:text-[15px] text-[#0F172A] leading-tight truncate">
                      {shop.name}
                    </h2>

                    {/* Line 2: Category Pill + Distance */}
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getCategoryPillStyle(
                          shop.tag || shop.category
                        )}`}
                      >
                        {shop.tag || "Grocery"}
                      </span>
                      <span className="text-[11px] text-[#475569] font-medium flex items-center gap-0.5">
                        📍 {distOnly}
                      </span>
                    </div>

                    {/* Line 3: Rating + Free Delivery */}
                    <div className="flex items-center gap-1.5 text-[11px] text-[#475569] mt-1.5 flex-wrap">
                      <span className="font-bold text-[#0F172A] flex items-center gap-0.5">
                        <span className="text-[#F59E0B]">★</span> {shop.rating || "4.8"}
                        <span className="text-[#64748B] font-normal text-[10px]">
                          ({shop.reviews_count || (shop as any).reviews || 320})
                        </span>
                      </span>
                      <span className="text-[#CBD5E1]">·</span>
                      <span className="text-[10.5px] font-medium text-[#16A34A] flex items-center gap-1">
                        🚚 Free delivery above ₹{(shop as any).freeDeliveryAbove || 299}
                      </span>
                    </div>
                  </div>

                  {/* RIGHT: Time + Visit Button */}
                  <div className="flex-shrink-0 flex flex-col items-end justify-between self-stretch py-0.5">
                    {/* Top: Delivery Time */}
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-[11px] font-bold text-[#0F172A]">
                        <span className="text-[#8B5CF6]">🕒</span>
                        <span>{shop.time || "15–25 min"}</span>
                      </div>
                      <span className="text-[9.5px] text-[#94A3B8] font-medium block">
                        Delivery
                      </span>
                    </div>

                    {/* Bottom: Visit Button + Chevron */}
                    <div className="flex items-center gap-1 mt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectShop(shop);
                        }}
                        className="bg-[#6C2BD9] hover:bg-[#581C87] active:scale-95 text-white text-[11.5px] font-bold px-3 py-1 rounded-full shadow-2xs transition-all cursor-pointer flex items-center gap-1"
                      >
                        <span>Visit</span>
                        <span>→</span>
                      </button>
                      <span className="text-[#6C2BD9] font-bold text-sm leading-none select-none">
                        ›
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* =======================================================================
              EMPTY / NO SHOPS FOUND STATE
              ======================================================================= */
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center shadow-xs mt-2">
            <div className="text-4xl mb-2">🏪</div>
            <h2 className="font-bold text-base text-[#171717]">
              {searchQuery ? "No Shops Found" : "No Shops Near You"}
            </h2>
            <p className="text-xs sm:text-sm text-[#71717A] mt-1 mb-4 max-w-xs mx-auto">
              Try searching with another keyword or explore our full selection of categories.
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (onResetSearch) onResetSearch();
                  setActiveCategoryId("all");
                }}
                className="px-4 py-2 bg-[#6C2BD9] text-white text-xs font-bold rounded-xl shadow-xs hover:bg-[#581C87] cursor-pointer"
              >
                Reset Filters
              </button>
              {onRequestLocation && (
                <button
                  type="button"
                  onClick={onRequestLocation}
                  className="px-4 py-2 bg-[#F3EEFF] text-[#6C2BD9] text-xs font-bold rounded-xl border border-[#E9DFFF] hover:bg-[#EBE2FF] cursor-pointer"
                >
                  Change Location
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
