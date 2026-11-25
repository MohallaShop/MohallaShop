import React, { useState, useMemo, useEffect } from "react";
import type { CartItem, ProductItem, Shop } from "@/types";
import { ALL_SEARCH_PRODUCTS, DEALS_DATA, SHOPS } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import CartIcon from "./CartIcon";
import AddToCartButton from "./AddToCartButton";
import { matchesProductSearch } from "@/lib/searchUtils";
import { classifyProduct, getRankedProductsForSection } from "@shared/lib/productDiscoveryEngine";

type ProductListingPageProps = {
  title?: string;
  subtitle?: string;
  initialCategory?: string;
  initialCollection?: string;
  initialShopName?: string;
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onBack: () => void;
  onCartClick: () => void;
  onSelectShop?: (shop: Shop) => void;
  onSelectProduct?: (product: ProductItem) => void;
};

const CATEGORY_FILTERS = [
  "All",
  "Fruits & Vegetables",
  "Dairy & Milk",
  "Grocery & Staples",
  "Snacks & Drinks",
  "Bakery & Breads",
  "Personal Care",
  "Medicines & Pharmacy",
  "Household Essentials",
];

export default function ProductListingPage({
  title = "Products & Deals",
  subtitle = "Fresh essentials delivered in 15–25 minutes from local shops",
  initialCategory = "All",
  initialCollection,
  initialShopName,
  cartItems,
  onAdd,
  onRemove,
  onBack,
  onCartClick,
  onSelectShop,
  onSelectProduct,
}: ProductListingPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || "All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "discount">("featured");
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("MohallShop_product_wishlist") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const totalCartCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.qty || 0), 0);
  }, [cartItems]);

  const toggleWishlist = (productName: string) => {
    setWishlist((prev) => {
      const next = prev.includes(productName)
        ? prev.filter((id) => id !== productName)
        : [...prev, productName];
      try {
        localStorage.setItem("MohallShop_product_wishlist", JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const getQty = (productName: string) => {
    const item = cartItems.find((i) => i.name === productName);
    return item ? item.qty : 0;
  };

  // Combine and deduplicate base products
  const allAvailableProducts = useMemo(() => {
    const map = new Map<string, typeof ALL_SEARCH_PRODUCTS[0] & { isDeal?: boolean; discountPercent?: number }>();

    // First add Deals
    DEALS_DATA.forEach((d) => {
      const mrp = d.mrp || Math.round(d.price * 1.2);
      const discountPercent = mrp > d.price ? Math.round(((mrp - d.price) / mrp) * 100) : 15;
      map.set(d.name, {
        ...d,
        mrp,
        isDeal: true,
        discountPercent,
      });
    });

    // Then add all search products
    ALL_SEARCH_PRODUCTS.forEach((p) => {
      if (!map.has(p.name)) {
        const mrp = p.mrp || Math.round(p.price * 1.15);
        const discountPercent = mrp > p.price ? Math.round(((mrp - p.price) / mrp) * 100) : 10;
        map.set(p.name, {
          ...p,
          mrp,
          isDeal: p.price <= 99,
          discountPercent,
        });
      }
    });

    return Array.from(map.values());
  }, []);

  const filteredProducts = useMemo(() => {
    let list = [...allAvailableProducts];

    // Filter by collection if specified using deterministic discovery rules
    if (initialCollection === "deals" || title.toLowerCase().includes("deal")) {
      const classified = list.map((p) => classifyProduct(p));
      const ranked = getRankedProductsForSection(classified, "deals99", 100);
      list = ranked.length > 0 ? (ranked as any) : list.filter((p) => p.isDeal || p.price <= 99);
    } else if (initialCollection === "bestsellers") {
      const classified = list.map((p) => classifyProduct(p));
      const ranked = getRankedProductsForSection(classified, "bestsellers", 100);
      list = ranked.length > 0 ? (ranked as any) : list;
    } else if (initialCollection === "quick-needs") {
      const classified = list.map((p) => classifyProduct(p));
      const ranked = getRankedProductsForSection(classified, "everyday_essentials", 100);
      list = ranked.length > 0 ? (ranked as any) : list;
    } else if (initialCollection === "seasonal") {
      const classified = list.map((p) => classifyProduct(p));
      const ranked = getRankedProductsForSection(classified, "fresh_produce", 100);
      list = ranked.length > 0 ? (ranked as any) : list;
    }

    // Filter by category
    if (selectedCategory && selectedCategory !== "All") {
      const catLower = selectedCategory.toLowerCase();
      list = list.filter((p) => {
        const nameLower = p.name.toLowerCase();
        const shopLower = (p.shop || "").toLowerCase();

        if (catLower.includes("fruit") || catLower.includes("veg")) {
          return (
            shopLower.includes("bazaar") ||
            nameLower.includes("apple") ||
            nameLower.includes("banana") ||
            nameLower.includes("tomato") ||
            nameLower.includes("potato") ||
            nameLower.includes("onion") ||
            nameLower.includes("cucumber") ||
            nameLower.includes("chilli")
          );
        }
        if (catLower.includes("dairy") || catLower.includes("milk")) {
          return (
            nameLower.includes("milk") ||
            nameLower.includes("curd") ||
            nameLower.includes("dahi") ||
            nameLower.includes("paneer") ||
            nameLower.includes("butter") ||
            nameLower.includes("cheese") ||
            nameLower.includes("amul")
          );
        }
        if (catLower.includes("atta") || catLower.includes("grain") || catLower.includes("staple") || catLower.includes("grocery")) {
          return (
            nameLower.includes("atta") ||
            nameLower.includes("rice") ||
            nameLower.includes("dal") ||
            nameLower.includes("sugar") ||
            nameLower.includes("salt") ||
            nameLower.includes("aashirvaad") ||
            nameLower.includes("fortune") ||
            shopLower.includes("kirana")
          );
        }
        if (catLower.includes("cold drink") || catLower.includes("juice") || catLower.includes("beverage")) {
          return (
            nameLower.includes("drink") ||
            nameLower.includes("coke") ||
            nameLower.includes("pepsi") ||
            nameLower.includes("juice") ||
            nameLower.includes("frooti") ||
            nameLower.includes("sprite") ||
            nameLower.includes("soda")
          );
        }
        if (catLower.includes("snack") || catLower.includes("munchies")) {
          return (
            nameLower.includes("chips") ||
            nameLower.includes("namkeen") ||
            nameLower.includes("lays") ||
            nameLower.includes("kurkure") ||
            nameLower.includes("biscuit") ||
            nameLower.includes("snack")
          );
        }
        if (catLower.includes("sweet") || catLower.includes("chocolate") || catLower.includes("dessert")) {
          return (
            nameLower.includes("chocolate") ||
            nameLower.includes("silk") ||
            nameLower.includes("cadbury") ||
            nameLower.includes("kitkat") ||
            nameLower.includes("ice cream") ||
            nameLower.includes("sweet") ||
            nameLower.includes("oreo")
          );
        }
        if (catLower.includes("tea") || catLower.includes("coffee") || catLower.includes("health drink")) {
          return (
            nameLower.includes("tea") ||
            nameLower.includes("coffee") ||
            nameLower.includes("bournvita") ||
            nameLower.includes("horlicks") ||
            nameLower.includes("tata") ||
            nameLower.includes("bru")
          );
        }
        if (catLower.includes("sauce") || catLower.includes("instant") || catLower.includes("maggi") || catLower.includes("noodle")) {
          return (
            nameLower.includes("maggi") ||
            nameLower.includes("ketchup") ||
            nameLower.includes("sauce") ||
            nameLower.includes("noodle") ||
            nameLower.includes("pasta") ||
            nameLower.includes("soup")
          );
        }
        if (catLower.includes("gourmet") || catLower.includes("world food")) {
          return (
            nameLower.includes("olive") ||
            nameLower.includes("pasta") ||
            nameLower.includes("cheese") ||
            nameLower.includes("dark chocolate") ||
            nameLower.includes("sauce")
          );
        }
        if (catLower.includes("chicken") || catLower.includes("meat") || catLower.includes("fish") || catLower.includes("egg")) {
          return (
            nameLower.includes("chicken") ||
            nameLower.includes("meat") ||
            nameLower.includes("fish") ||
            nameLower.includes("egg") ||
            shopLower.includes("meat")
          );
        }
        if (catLower.includes("oil") || catLower.includes("ghee") || catLower.includes("masala") || catLower.includes("spice")) {
          return (
            nameLower.includes("oil") ||
            nameLower.includes("ghee") ||
            nameLower.includes("masala") ||
            nameLower.includes("haldi") ||
            nameLower.includes("mirch") ||
            nameLower.includes("jeera") ||
            nameLower.includes("fortune") ||
            nameLower.includes("mustard")
          );
        }
        if (catLower.includes("bakery") || catLower.includes("bread")) {
          return nameLower.includes("bread") || nameLower.includes("pav") || nameLower.includes("bun") || nameLower.includes("cake") || nameLower.includes("biscuit") || nameLower.includes("toast");
        }
        if (catLower.includes("personal") || catLower.includes("care")) {
          return (
            nameLower.includes("soap") ||
            nameLower.includes("shampoo") ||
            nameLower.includes("paste") ||
            nameLower.includes("dettol") ||
            nameLower.includes("dove") ||
            nameLower.includes("colgate")
          );
        }
        if (catLower.includes("pharmacy") || catLower.includes("medicine")) {
          return (
            shopLower.includes("pharmacy") ||
            nameLower.includes("tablet") ||
            nameLower.includes("paracetamol") ||
            nameLower.includes("pain") ||
            nameLower.includes("balm")
          );
        }
        if (catLower.includes("cleaning") || catLower.includes("household")) {
          return (
            nameLower.includes("surf") ||
            nameLower.includes("vim") ||
            nameLower.includes("cleaner") ||
            nameLower.includes("harpic") ||
            nameLower.includes("detergent") ||
            nameLower.includes("dishwash")
          );
        }
        if (catLower.includes("baby")) {
          return (
            nameLower.includes("pampers") ||
            nameLower.includes("baby") ||
            nameLower.includes("huggies") ||
            nameLower.includes("diaper") ||
            nameLower.includes("johnson")
          );
        }
        if (catLower.includes("pet")) {
          return (
            nameLower.includes("pedigree") ||
            nameLower.includes("whiskas") ||
            nameLower.includes("pet") ||
            nameLower.includes("dog") ||
            nameLower.includes("cat")
          );
        }
        if (catLower.includes("stationery") || catLower.includes("game") || catLower.includes("book")) {
          return (
            nameLower.includes("pen") ||
            nameLower.includes("book") ||
            nameLower.includes("note") ||
            nameLower.includes("pencil")
          );
        }
        return true;
      });
    }

    // Filter by search query (intelligent synonym search)
    if (searchQuery.trim()) {
      list = list.filter((p) => matchesProductSearch(searchQuery, p));
    }

    // Filter by shop if specified
    if (initialShopName) {
      const sLower = initialShopName.toLowerCase();
      const shopMatches = list.filter(
        (p) =>
          (p.shop || "").toLowerCase().includes(sLower) ||
          sLower.includes((p.shop || "").toLowerCase())
      );
      if (shopMatches.length > 0) {
        list = shopMatches;
      }
    }

    // Sort
    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount") {
      list.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
    }

    return list;
  }, [allAvailableProducts, initialCollection, initialShopName, title, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="productlistingpage__container-001 animate-fade-in">
      {/* ─── 1. HEADER ROW (Clean, no duplicate back or cart buttons) ─── */}
      <div className="productlistingpage__card-001">
        <div>
          <h1 className="productlistingpage__heading-001">
            <span>{title}</span>
            <span className="productlistingpage__status-badge-001 py-0.2">
              {filteredProducts.length} items
            </span>
          </h1>
          <p className="productlistingpage__copy-001">
            {subtitle}
          </p>
        </div>
      </div>

      {/* ─── 2. SEARCH & SORT BAR ─── */}
      <div className="productlistingpage__layout-001">
        <div className="productlistingpage__container-002">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search within products..."
            className="productlistingpage__form-field-001"
          />
          <span className="productlistingpage__text-001">
            🔍
          </span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="productlistingpage__action-button-001"
            >
              ✕
            </button>
          )}
        </div>

        {/* Sort Pills */}
        <div className="productlistingpage__layout-002" style={{ scrollbarWidth: "none" }}>
          <button
            type="button"
            onClick={() => setSortBy("featured")}
            className={`productlistingpage__action-button-002 ${
              sortBy === "featured"
                ? "productlistingpage__action-button-003"
                : "productlistingpage__action-button-004"
            }`}
          >
            🔥 Featured
          </button>
          <button
            type="button"
            onClick={() => setSortBy("price-asc")}
            className={`productlistingpage__action-button-002 ${
              sortBy === "price-asc"
                ? "productlistingpage__action-button-003"
                : "productlistingpage__action-button-004"
            }`}
          >
            ₹ Low to High
          </button>
          <button
            type="button"
            onClick={() => setSortBy("discount")}
            className={`productlistingpage__action-button-002 ${
              sortBy === "discount"
                ? "productlistingpage__action-button-003"
                : "productlistingpage__action-button-004"
            }`}
          >
            🏷️ Max OFF
          </button>
        </div>
      </div>

      {/* ─── 3. CATEGORY PILL FILTER BAR (Yellow Active Pill matching Image 1) ─── */}
      <div
        className="productlistingpage__layout-003"
        style={{ scrollbarWidth: "none" }}
      >
        {CATEGORY_FILTERS.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`productlistingpage__action-button-005 ${
                isActive
                  ? "productlistingpage__action-button-006"
                  : "productlistingpage__action-button-007"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* ─── 4. PRODUCT GRID (Aligned 3-Column Layout with Purple Add Buttons) ─── */}
      {filteredProducts.length === 0 ? (
        <div className="productlistingpage__card-002">
          <div className="productlistingpage__container-003">🛍️</div>
          <h3 className="productlistingpage__heading-002">
            No Products Found
          </h3>
          <p className="productlistingpage__copy-002">
            No items match your filter criteria. Try adjusting your query or category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
              setSortBy("featured");
            }}
            className="productlistingpage__action-button-008"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="productlistingpage__grid-001">
          {filteredProducts.map((p, idx) => {
            const qty = getQty(p.name);
            const isFav = wishlist.includes(p.name);
            const discount = p.discountPercent || (p.mrp && p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 20);

            return (
              <div
                key={`${p.name}-${idx}`}
                className="productlistingpage__card-003"
              >
                <div className="productlistingpage__layout-004">
                  {/* Top: Wishlist Heart matching Image 1 */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(p.name);
                    }}
                    className={`productlistingpage__action-button-009 ${
                      isFav
                        ? "productlistingpage__danger-button-001"
                        : "productlistingpage__danger-button-002"
                    }`}
                    title={isFav ? "Remove from wishlist" : "Add to wishlist"}
                    aria-label="Toggle wishlist"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill={isFav ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth={1.8}
                      className="productlistingpage__icon-001"
                    >
                      <path
                        d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  {/* Clean Product Hero Image Box */}
                  <div
                    onClick={() => onSelectProduct && onSelectProduct(p)}
                    className="productlistingpage__container-004"
                  >
                    <img
                      src={p.img || "/images/tomato_detail.jpg"}
                      alt={p.name}
                      className="productlistingpage__image-001"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = "/images/tomato_detail.jpg";
                      }}
                    />

                    {/* ADD button overlapping image bottom-right (shop-profile style) */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="productlistingpage__container-005"
                    >
                      <AddToCartButton
                        cartQty={qty}
                        size="sm"
                        className="productlistingpage__addtocartbutton-001"
                        onAdd={(e) =>
                          onAdd(
                            {
                              name: p.name,
                              price: p.price,
                              mrp: p.mrp,
                              shop: p.shop,
                              emoji: p.emoji || "🛍️",
                              img: p.img || "",
                              unit: p.qty,
                            },
                            e
                          )
                        }
                        onRemove={() => onRemove(p.name)}
                      />
                    </div>
                  </div>

                  {/* Price + discount + name (shop-profile style) */}
                  <div className="productlistingpage__container-006">
                    <div className="productlistingpage__layout-005">
                      <span className="productlistingpage__text-002">
                        ₹{p.price}
                      </span>
                      {p.mrp && p.mrp > p.price && (
                        <span className="productlistingpage__text-003">
                          ₹{p.mrp}
                        </span>
                      )}
                    </div>
                    <div className="productlistingpage__container-007">
                      {discount}% OFF on MRP
                    </div>
                    <h3
                      onClick={() => onSelectProduct && onSelectProduct(p)}
                      className="productlistingpage__heading-003"
                      title={p.name}
                    >
                      {p.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectShop) {
                          const matchedShop = SHOPS.find((s) => s.name === p.shop) || {
                            name: p.shop,
                            tag: "Grocery",
                            dist: "0.3 km",
                            time: "15–20 min",
                            min: "₹99",
                            rating: "4.8",
                            img: "/images/1655522060985-6769176edff7.jpg",
                          };
                          onSelectShop(matchedShop);
                        }
                      }}
                      className="productlistingpage__action-button-010"
                    >
                      🏪 {p.shop}
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
