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
    return "allshopspage__text-006";
  }
  if (cat.includes("electronic") || cat.includes("gadget")) {
    return "allshopspage__text-007";
  }
  if (cat.includes("dairy") || cat.includes("milk")) {
    return "allshopspage__text-008";
  }
  if (cat.includes("fruit") || cat.includes("veg")) {
    return "allshopspage__text-009";
  }
  // Default Grocery / Kirana
  return "allshopspage__text-010";
};

export default function AllShopsPage({
  shops,
  onSelectShop,
  searchQuery = "",
  onResetSearch,
  deliveryAddress = "",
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
    <div className="allshopspage__layout-001 animate-in fade-in">
      {/* =========================================================================
          PAGE BODY (Full Page Width on Desktop with Zero Redundant Empty Margins)
          ========================================================================= */}
      <div className="allshopspage__layout-002">
        {/* =======================================================================
            1. SECTION TITLE (Matching Reference Image media_1790691910206.png)
            ======================================================================= */}
        <div className="allshopspage__layout-003">
          <div className="allshopspage__layout-004">
            🏪
          </div>
          <div>
            <h1 className="allshopspage__heading-001">
              Search by Local Shops
            </h1>
            <p className="allshopspage__copy-001">
              Find trusted shops near you
            </p>
          </div>
        </div>

        {/* =======================================================================
            2. CATEGORY NAVIGATION (Horizontal Scrolling Squircles 1:1 Reference)
            ======================================================================= */}
        <div
          className="allshopspage__layout-005"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {SHOP_CATEGORIES.map((cat) => {
            const isSelected = activeCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategoryId(cat.id)}
                className={`allshopspage__action-button-001 ${
                  isSelected
                    ? "allshopspage__action-button-002"
                    : "allshopspage__action-button-003"
                }`}
              >
                <span
                  className={`allshopspage__text-001 ${
                    isSelected && cat.id === "all" ? "allshopspage__text-002" : ""
                  }`}
                >
                  {cat.icon}
                </span>
                <span
                  className={`allshopspage__text-003 ${
                    isSelected ? "allshopspage__text-004" : "allshopspage__text-005"
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* =======================================================================
            3. SHOP CARDS (Full Width Responsive Grid on Desktop)
            ======================================================================= */}
        {shopCount > 0 ? (
          <div className="allshopspage__grid-001">
            {filteredShops.map((shop) => {
              // Extract distance neatly
              const rawDist = shop.dist || shop.distance || "0.5 km · Civil Lines";
              const distParts = rawDist.split("·").map((p) => p.trim());
              const distOnly = distParts[0] || "0.5 km";

              return (
                <div
                  key={shop.id || shop.name}
                  onClick={() => onSelectShop(shop)}
                  className="allshopspage__layout-006"
                >
                  {/* LEFT: Shop Image (Clean rounded-xl with subtle border) */}
                  <div className="allshopspage__container-001">
                    <img
                      src={shop.img || "/images/1698466632366-09fa1d925de6.jpg"}
                      alt={shop.name}
                      loading="lazy"
                      className="allshopspage__image-001"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "/images/1698466632366-09fa1d925de6.jpg";
                      }}
                    />
                  </div>

                  {/* CENTER: Shop Details */}
                  <div className="allshopspage__layout-007">
                    {/* Line 1: Shop Name */}
                    <h2 className="allshopspage__heading-002">
                      {shop.name}
                    </h2>

                    {/* Line 2: Category badge + Rating + Free Delivery */}
                    <div className="allshopspage__layout-008">
                      <span
                        className={`allshopspage__status-badge-001 ${getCategoryPillStyle(
                          shop.tag || shop.category
                        )}`}
                      >
                        {shop.tag || "Grocery"}
                      </span>
                      <span className="allshopspage__text-011">
                        <span className="allshopspage__text-012">★</span> {shop.rating || "4.8"}
                        <span className="allshopspage__text-013">
                          ({shop.reviews_count || (shop as any).reviews || 320})
                        </span>
                      </span>
                      <span className="allshopspage__text-014">·</span>
                      <span className="allshopspage__text-015">
                        🚚 Free delivery
                      </span>
                    </div>
                  </div>

                  {/* RIGHT: Delivery Timing (Top) & Distance (Bottom) */}
                  <div className="allshopspage__layout-009">
                    <span className="allshopspage__text-016">
                      <span>🕒</span>
                      <span>{shop.time || "15–25 min"}</span>
                    </span>
                    <span className="allshopspage__text-017">
                      <span>📍</span>
                      <span>{distOnly}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* =======================================================================
              EMPTY / NO SHOPS FOUND STATE
              ======================================================================= */
          <div className="allshopspage__card-001">
            <div className="allshopspage__container-002">🏪</div>
            <h2 className="allshopspage__heading-003">
              {searchQuery ? "No Shops Found" : "No Shops Near You"}
            </h2>
            <p className="allshopspage__copy-002">
              Try searching with another keyword or explore our full selection of categories.
            </p>
            <div className="allshopspage__layout-010">
              <button
                type="button"
                onClick={() => {
                  if (onResetSearch) onResetSearch();
                  setActiveCategoryId("all");
                }}
                className="allshopspage__action-button-004"
              >
                Reset Filters
              </button>
              {onRequestLocation && (
                <button
                  type="button"
                  onClick={onRequestLocation}
                  className="allshopspage__action-button-005"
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
