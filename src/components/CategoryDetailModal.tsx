import React, { useState, useEffect, useMemo, useCallback } from "react";
import type { CartItem, ProductItem, Shop } from "@/types";
import { ALL_SEARCH_PRODUCTS, matchesCategory } from "@/data/mockData";
import AddToCartButton from "@/components/AddToCartButton";
import type { CategoryTileItem } from "@/components/HomeCategoriesSection";
import { apiFetchProducts } from "@/lib/api";

export type CategoryDetailModalProps = {
  isOpen: boolean;
  onClose: () => void;
  category: CategoryTileItem | null;
  shops: Shop[];
  onSelectShop: (shop: Shop) => void;
  cartItems: CartItem[];
  onAddToCart: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemoveFromCart: (name: string) => void;
  onOpenProducts: (params: { category?: string; title?: string }) => void;
  onSelectProduct?: (product: ProductItem) => void;
  onOpenCart?: () => void;
};

type ModalProduct = {
  id: string | number;
  name: string;
  price: number;
  mrp: number;
  off: string;
  img: string;
  emoji: string;
  qty: string;
  shop: string;
  shopId?: number;
  rating: string;
  time: string;
};

export const CategoryDetailModal: React.FC<CategoryDetailModalProps> = ({
  isOpen,
  onClose,
  category,
  shops,
  onSelectShop,
  cartItems,
  onAddToCart,
  onRemoveFromCart,
  onOpenProducts,
  onSelectProduct,
  onOpenCart,
}) => {
  const [remoteProducts, setRemoteProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Lock background scrolling completely while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const originalBodyPosition = document.body.style.position;
    const originalBodyTop = document.body.style.top;
    const originalBodyWidth = document.body.style.width;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      document.body.style.position = originalBodyPosition;
      document.body.style.top = originalBodyTop;
      document.body.style.width = originalBodyWidth;
      window.scrollTo({ top: scrollY, behavior: "instant" });
    };
  }, [isOpen]);

  // 2. Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // 3. Fetch real products from Supabase/API when category changes
  useEffect(() => {
    if (!isOpen || !category) return;
    let isCancelled = false;
    setIsLoading(true);

    const safetyTimer = setTimeout(() => {
      if (!isCancelled) setIsLoading(false);
    }, 450);

    apiFetchProducts({ category: category.searchQuery || category.name })
      .then((data) => {
        if (!isCancelled) {
          setRemoteProducts(Array.isArray(data) ? data : []);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.warn("Category products fetch fallback:", err);
        if (!isCancelled) {
          setRemoteProducts([]);
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
      clearTimeout(safetyTimer);
    };
  }, [isOpen, category]);

  // 4. Filter relevant shops delivering this category
  const relevantShops = useMemo(() => {
    if (!category) return [];
    const q = (category.searchQuery || "").toLowerCase();
    const catName = (category.name || "").toLowerCase();

    const matches = shops.filter((s) => {
      const tag = (s.tag || "").toLowerCase();
      const name = (s.name || "").toLowerCase();
      if (
        q.includes("fruit") ||
        q.includes("veg") ||
        catName.includes("veg") ||
        catName.includes("fruit")
      ) {
        return (
          tag.includes("veg") ||
          tag.includes("fruit") ||
          name.includes("sabzi") ||
          name.includes("fresh") ||
          tag.includes("grocery")
        );
      }
      if (
        q.includes("dairy") ||
        catName.includes("dairy") ||
        catName.includes("milk")
      ) {
        return (
          tag.includes("dairy") ||
          tag.includes("milk") ||
          name.includes("dairy") ||
          name.includes("milk") ||
          tag.includes("grocery")
        );
      }
      if (
        q.includes("meat") ||
        catName.includes("chicken") ||
        catName.includes("fish")
      ) {
        return (
          tag.includes("meat") ||
          tag.includes("chicken") ||
          tag.includes("fish") ||
          name.includes("meat")
        );
      }
      if (
        q.includes("medicines") ||
        catName.includes("pharma") ||
        catName.includes("health")
      ) {
        return (
          tag.includes("pharma") ||
          tag.includes("chemist") ||
          name.includes("med") ||
          name.includes("pharma")
        );
      }
      if (
        q.includes("personal") ||
        catName.includes("beauty") ||
        catName.includes("care")
      ) {
        return (
          tag.includes("personal") ||
          tag.includes("care") ||
          tag.includes("beauty") ||
          tag.includes("general") ||
          tag.includes("grocery")
        );
      }
      return (
        tag.includes("grocery") ||
        tag.includes("general") ||
        name.includes("kirana") ||
        name.includes("daily")
      );
    });

    const candidates = matches.length > 0 ? matches : shops;
    const uniqueShops: Shop[] = [];
    const seenShopKeys = new Set<string>();
    for (const s of candidates) {
      const normName = s.name.trim().toLowerCase();
      if (!seenShopKeys.has(normName)) {
        seenShopKeys.add(normName);
        uniqueShops.push(s);
      }
    }
    return uniqueShops.slice(0, 5);
  }, [category, shops]);

  // Helper to resolve genuine product image and prevent fallback to category banner or unrelated product photos
  const resolveProductImage = useCallback((name: string, rawImageUrl?: string | null): string => {
    const lowerName = (name || "").toLowerCase().trim();
    const isGenericVegUrl = rawImageUrl && rawImageUrl.includes("photo-1542838132-92c53300491e");
    const isGenericBottleUrl = rawImageUrl && rawImageUrl.includes("1604719312566-8912e9227c6a");

    const isMismatch =
      (isGenericVegUrl && (lowerName.includes("milk") || lowerName.includes("bread") || lowerName.includes("biscuit") || lowerName.includes("maggi") || lowerName.includes("soap"))) ||
      (isGenericBottleUrl && (lowerName.includes("atta") || lowerName.includes("salt") || lowerName.includes("tea") || lowerName.includes("masala") || lowerName.includes("detergent") || lowerName.includes("oil")));

    if (rawImageUrl && !isMismatch && rawImageUrl !== category?.img) {
      return rawImageUrl;
    }

    // Look up in curated catalog
    const matched = ALL_SEARCH_PRODUCTS.find((p) => {
      const pName = p.name.toLowerCase().trim();
      return pName === lowerName || pName.includes(lowerName) || lowerName.includes(pName);
    });
    if (matched?.img && matched.img !== "/images/1604719312566-8912e9227c6a.jpg" && matched.img !== "/images/1542838132-92c53300491e.jpg") {
      return matched.img;
    }

    // Verified authentic local assets
    if (lowerName.includes("milk") || lowerName.includes("dairy")) return "/images/1634141510639-d691d86f47be.jpg";
    if (lowerName.includes("bread")) return "/categories/bakery-bread.jpg";
    if (lowerName.includes("biscuit") || lowerName.includes("parle")) return "/images/1558961363-fa8fdf82db35.jpg";
    if (lowerName.includes("atta") || lowerName.includes("flour")) return "/images/1610725664285-7c57e6eeac3f.jpg";
    if (lowerName.includes("oil") || lowerName.includes("sunflower")) return "/images/1558618666-fcd25c85cd64.jpg";
    if (lowerName.includes("salt")) return "/images/1518110925495-5fe2fda0442c.jpg";
    if (lowerName.includes("maggi") || lowerName.includes("noodles")) return "/images/maggi.jpg";
    if (lowerName.includes("detergent") || lowerName.includes("surf")) return "/categories/household.jpg";
    if (lowerName.includes("soap") || lowerName.includes("dettol")) return "/images/1584464491033-06628f3a6b7b.jpg";
    if (lowerName.includes("tea")) return "/images/1544787219-7f47ccb76574.jpg";
    if (lowerName.includes("masala")) return "/categories/oil-masala.jpg";

    return "/categories/placeholder.svg";
  }, [category?.img]);

  // 5. Combine real database products with rich mock products for 100% catalog coverage
  const displayProducts = useMemo<ModalProduct[]>(() => {
    if (!category) return [];
    const query = category.searchQuery || category.name;
    const catName = category.name.toLowerCase();

    // Map remote database products if available and matching category
    const remoteMapped: ModalProduct[] = remoteProducts
      .filter((p: any) => {
        if (!p.name) return false;
        if (p.name.endsWith(" Essentials") && !catName.includes("essential")) {
          return false;
        }
        return (
          matchesCategory(query, { name: p.name, category: p.category || "" }) ||
          matchesCategory(category.name, { name: p.name, category: p.category || "" })
        );
      })
      .map((p: any) => {
      const price = Number(p.price) || 0;
      const mrp = p.old_price ? Number(p.old_price) : Math.round(price * 1.25);
      const discountPercent =
        mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
      const matchingShop = shops.find((s) => s.id === p.shop_id);

      return {
        id: `remote-${p.id}`,
        name: p.name,
        price,
        mrp,
        off: discountPercent > 0 ? `${discountPercent}% OFF` : "",
        img: resolveProductImage(p.name, p.image_url),
        emoji: category.emoji,
        qty: p.stock ? `${p.stock} in stock` : "1 unit",
        shop: matchingShop?.name || "Mohalla Local Store",
        shopId: p.shop_id,
        rating: "4.8",
        time: "15 mins",
      };
    });

    // Filter local products from curated catalog
    const localFiltered = ALL_SEARCH_PRODUCTS.filter((p) => {
      if (matchesCategory(query, p)) return true;
      if (matchesCategory(category.name, p)) return true;
      const pName = p.name.toLowerCase();
      if (
        catName.includes("veg") &&
        (pName.includes("potato") ||
          pName.includes("onion") ||
          pName.includes("tomato") ||
          pName.includes("chilli") ||
          pName.includes("ginger") ||
          pName.includes("garlic"))
      )
        return true;
      if (
        catName.includes("fruit") &&
        (pName.includes("apple") ||
          pName.includes("banana") ||
          pName.includes("mango") ||
          pName.includes("orange") ||
          pName.includes("lemon"))
      )
        return true;
      if (
        catName.includes("atta") &&
        (pName.includes("atta") ||
          pName.includes("rice") ||
          pName.includes("dal") ||
          pName.includes("flour") ||
          pName.includes("besan") ||
          pName.includes("sooji"))
      )
        return true;
      if (
        catName.includes("oil") &&
        (pName.includes("oil") ||
          pName.includes("ghee") ||
          pName.includes("masala") ||
          pName.includes("jeera") ||
          pName.includes("haldi") ||
          pName.includes("mirch"))
      )
        return true;
      if (
        catName.includes("dairy") &&
        (pName.includes("milk") ||
          pName.includes("curd") ||
          pName.includes("paneer") ||
          pName.includes("butter") ||
          pName.includes("bread") ||
          pName.includes("cheese"))
      )
        return true;
      if (
        catName.includes("drink") &&
        (pName.includes("coke") ||
          pName.includes("juice") ||
          pName.includes("sprite") ||
          pName.includes("frooti") ||
          pName.includes("pepsi") ||
          pName.includes("thums"))
      )
        return true;
      if (
        catName.includes("tea") &&
        (pName.includes("tea") ||
          pName.includes("coffee") ||
          pName.includes("bournvita") ||
          pName.includes("horlicks"))
      )
        return true;
      if (
        catName.includes("chips") &&
        (pName.includes("chips") ||
          pName.includes("lays") ||
          pName.includes("kurkure") ||
          pName.includes("bhujia") ||
          pName.includes("namkeen") ||
          pName.includes("biscuit"))
      )
        return true;
      if (
        catName.includes("personal") ||
        catName.includes("bath") ||
        catName.includes("hair") ||
        catName.includes("beauty") ||
        catName.includes("hygiene")
      ) {
        return (
          pName.includes("soap") ||
          pName.includes("shampoo") ||
          pName.includes("paste") ||
          pName.includes("dettol") ||
          pName.includes("cream") ||
          pName.includes("wash")
        );
      }
      if (
        catName.includes("bakery") ||
        catName.includes("biscuit") ||
        catName.includes("bread")
      ) {
        return (
          pName.includes("bread") ||
          pName.includes("biscuit") ||
          pName.includes("parle") ||
          pName.includes("rusk") ||
          pName.includes("toast") ||
          pName.includes("cake") ||
          pName.includes("bun") ||
          pName.includes("cookie") ||
          pName.includes("butter")
        );
      }
      if (
        catName.includes("snack") ||
        catName.includes("munchies") ||
        catName.includes("namkeen")
      ) {
        return (
          pName.includes("chips") ||
          pName.includes("lays") ||
          pName.includes("kurkure") ||
          pName.includes("bhujia") ||
          pName.includes("namkeen") ||
          pName.includes("maggi") ||
          pName.includes("noodle") ||
          pName.includes("biscuit")
        );
      }
      if (
        catName.includes("grocery") ||
        catName.includes("kitchen") ||
        catName.includes("staples") ||
        catName.includes("kirana") ||
        catName.includes("daily")
      ) {
        return (
          pName.includes("atta") ||
          pName.includes("dal") ||
          pName.includes("rice") ||
          pName.includes("oil") ||
          pName.includes("salt") ||
          pName.includes("sugar") ||
          pName.includes("masala") ||
          pName.includes("flour") ||
          pName.includes("ghee")
        );
      }
      if (
        catName.includes("household") ||
        catName.includes("cleaning") ||
        catName.includes("home")
      ) {
        return (
          pName.includes("detergent") ||
          pName.includes("surf") ||
          pName.includes("harpic") ||
          pName.includes("cleaner") ||
          pName.includes("agarbatti") ||
          pName.includes("match")
        );
      }
      return false;
    });

    const localMapped: ModalProduct[] = localFiltered.map((p, idx) => {
      const mrp = (p as any).mrp || Math.round(p.price * 1.25);
      const discountPercent =
        mrp > p.price ? Math.round(((mrp - p.price) / mrp) * 100) : 0;

      return {
        id: `local-${p.name}-${idx}`,
        name: p.name,
        price: p.price,
        mrp,
        off: (p as any).off || (discountPercent > 0 ? `${discountPercent}% OFF` : ""),
        img: resolveProductImage(p.name, p.img),
        emoji: p.emoji || category.emoji,
        qty: p.qty || "1 pack",
        shop: p.shop || "Mohalla Local Store",
        rating: (4.6 + ((idx % 4) * 0.1)).toFixed(1),
        time: "15 mins",
      };
    });

    // Deduplicate by normalized product name
    const combined = [...remoteMapped, ...localMapped];
    const seen = new Set<string>();
    const unique: ModalProduct[] = [];

    for (const item of combined) {
      const key = item.name.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(item);
      }
    }

    if (unique.length === 0) {
      // Fallback: provide top essentials so category popup never looks empty
      return ALL_SEARCH_PRODUCTS.slice(0, 9).map((p, idx) => {
        const mrp = Math.round(p.price * 1.2);
        return {
          id: `fallback-${p.name}-${idx}`,
          name: p.name,
          price: p.price,
          mrp,
          off: "15% OFF",
          img: resolveProductImage(p.name, p.img),
          emoji: p.emoji || category.emoji,
          qty: p.qty || "1 pack",
          shop: p.shop || "Mohalla Local Store",
          rating: "4.8",
          time: "15 mins",
        };
      });
    }

    return unique.slice(0, 15);
  }, [category, remoteProducts, shops, resolveProductImage]);

  const totalCartCount = useMemo(() => {
    return cartItems.reduce((acc, it) => acc + (it.qty || 1), 0);
  }, [cartItems]);

  const totalCartAmount = useMemo(() => {
    return cartItems.reduce((acc, it) => acc + (it.price || 0) * (it.qty || 1), 0);
  }, [cartItems]);

  const handleShopClick = useCallback(
    (shop: Shop) => {
      onSelectShop(shop);
      onClose();
    },
    [onSelectShop, onClose]
  );

  const handleSeeAllClick = useCallback(() => {
    if (!category) return;
    onOpenProducts({
      category: category.searchQuery,
      title: category.name,
    });
    onClose();
  }, [category, onOpenProducts, onClose]);

  if (!isOpen || !category) return null;

  return (
    <div
      className="categorydetailmodal__overlay-001 animate-in fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${category.name} Discovery`}
    >
      <div
        className="categorydetailmodal__card-001 animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ============================================================ */}
        {/* MODAL HEADER: Blinkit Style with Category Title & ETA        */}
        {/* ============================================================ */}
        <div className="categorydetailmodal__layout-001">
          <div className="categorydetailmodal__layout-002">
            {/* Category Icon Container */}
            <div
              className="categorydetailmodal__layout-003"
            >
              <img
                src={category.img}
                alt={category.name}
                className="categorydetailmodal__image-001 drop-shadow-2xs"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  const p = e.currentTarget.parentElement;
                  if (p && !p.querySelector(".modal-fallback-emoji")) {
                    const sp = document.createElement("span");
                    sp.className = "modal-fallback-emoji text-2xl select-none";
                    sp.innerText = category.emoji;
                    p.appendChild(sp);
                  }
                }}
              />
            </div>

            <div className="categorydetailmodal__container-001">
              <h2 className="categorydetailmodal__heading-001">
                {category.name}
              </h2>
              <div className="categorydetailmodal__layout-004">
                <span className="categorydetailmodal__text-001">
                  <span>⏱</span> 15–25 mins delivery
                </span>
                <span>•</span>
                <span className="categorydetailmodal__text-002">{displayProducts.length} items</span>
              </div>
            </div>
          </div>

          {/* Close Button: Single clean cross button */}
          <button
            type="button"
            onClick={onClose}
            className="categorydetailmodal__action-button-001"
            title="Close modal"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* ============================================================ */}
        {/* SCROLLABLE MODAL BODY: Generous bottom padding to clear sticky footer */}
        {/* ============================================================ */}
        <div className="categorydetailmodal__container-002">
          {/* 1. LOCAL SHOPS DELIVERING THIS CATEGORY */}
          {relevantShops.length > 0 && (
            <div>
              <div className="categorydetailmodal__layout-005">
                <h3 className="categorydetailmodal__heading-002">
                  <span>🏪</span>
                  <span>Stores Delivering {category.name}</span>
                </h3>
                <span className="categorydetailmodal__text-003">
                  {relevantShops.length} nearby
                </span>
              </div>

              {/* Horizontal Scrollable Store Cards */}
              <div
                className="categorydetailmodal__layout-006"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {relevantShops.map((shop) => (
                  <div
                    key={`modal-shop-${shop.id}-${shop.name}`}
                    onClick={() => handleShopClick(shop)}
                    className="categorydetailmodal__card-002"
                  >
                    <div className="categorydetailmodal__container-003">
                      <img
                        src={shop.img || "/categories/placeholder.svg"}
                        alt={shop.name}
                        className="categorydetailmodal__image-002"
                        loading="lazy"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (!target.src.endsWith("/categories/placeholder.svg")) {
                            target.src = "/categories/placeholder.svg";
                          }
                        }}
                      />
                      <div className="categorydetailmodal__pill-001">
                        ⏱ {shop.time || "15 min"}
                      </div>
                    </div>
                    <div>
                      <h4 className="categorydetailmodal__heading-003">
                        {shop.name}
                      </h4>
                      <div className="categorydetailmodal__layout-007">
                        <span className="categorydetailmodal__text-004">
                          ★ {shop.rating || "4.8"}
                        </span>
                        <span>•</span>
                        <span className="categorydetailmodal__text-005">{shop.dist || "0.5 km"}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="categorydetailmodal__action-button-002"
                    >
                      Visit Store →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. 3-COLUMN PRODUCT GRID (Matching Reference Image 3) */}
          <div>
            <div className="categorydetailmodal__layout-008">
              <h3 className="categorydetailmodal__heading-002">
                <span>🛒</span>
                <span>Available Products</span>
              </h3>
              <button
                type="button"
                onClick={handleSeeAllClick}
                className="categorydetailmodal__action-button-003"
              >
                <span>See all products</span>
                <span>›</span>
              </button>
            </div>

            {isLoading && displayProducts.length === 0 ? (
              /* Loading Skeleton */
              <div className="categorydetailmodal__grid-001">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="categorydetailmodal__layout-009"
                  >
                    <div className="categorydetailmodal__container-004" />
                    <div className="categorydetailmodal__container-005" />
                    <div className="categorydetailmodal__container-006" />
                    <div className="categorydetailmodal__container-007" />
                  </div>
                ))}
              </div>
            ) : displayProducts.length === 0 ? (
              /* Empty state */
              <div className="categorydetailmodal__container-008">
                <div className="categorydetailmodal__container-009">{category.emoji}</div>
                <h4 className="categorydetailmodal__heading-004">
                  No products currently in {category.name}
                </h4>
                <p className="categorydetailmodal__copy-001">
                  Local sellers are restocking items for this category. Check back soon or explore other stores!
                </p>
                <button
                  type="button"
                  onClick={handleSeeAllClick}
                  className="categorydetailmodal__action-button-004"
                >
                  Explore All Categories
                </button>
              </div>
            ) : (
              /* Blinkit Reference 3-Column Grid */
              <div className="categorydetailmodal__grid-001">
                {displayProducts.map((p) => {
                  const cartMatch = cartItems.find(
                    (c) => c.name.toLowerCase() === p.name.toLowerCase()
                  );
                  const cartQty = cartMatch ? cartMatch.qty : 0;
                  return (
                    <div
                      key={p.id}
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest("button")) return;
                        if (!onSelectProduct) return;
                        onSelectProduct({
                          name: p.name,
                          price: p.price,
                          mrp: p.mrp,
                          off: p.off,
                          img: p.img,
                          emoji: p.emoji,
                          shop: p.shop,
                          qty: p.qty,
                        });
                      }}
                      className={`categorydetailmodal__card-003 ${onSelectProduct ? "categorydetailmodal__container-010" : ""}`}
                    >
                      {/* Product Thumbnail */}
                      <div className="categorydetailmodal__layout-010">
                        {p.off && (
                          <div className="categorydetailmodal__container-011">
                            {p.off}
                          </div>
                        )}
                        <img
                          src={p.img}
                          alt={p.name}
                          className="categorydetailmodal__image-003"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const par = e.currentTarget.parentElement;
                            if (par && !par.querySelector(".prod-fallback-emoji")) {
                              const sp = document.createElement("span");
                              sp.className =
                                "prod-fallback-emoji text-2xl select-none";
                              sp.innerText = p.emoji;
                              par.appendChild(sp);
                            }
                          }}
                        />
                        {/* Shop Pill overlay */}
                        {p.shop && (
                          <span className="categorydetailmodal__text-006 py-0.2">
                            {p.shop}
                          </span>
                        )}
                      </div>

                      {/* Weight / Pack Size */}
                      <div className="categorydetailmodal__container-012">
                        {p.qty || "1 unit"}
                      </div>

                      {/* Product Name */}
                      <h4 className="categorydetailmodal__heading-005">
                        {p.name}
                      </h4>

                      {/* Pricing + Add Button Row */}
                      <div className="categorydetailmodal__layout-011">
                        <div className="categorydetailmodal__container-001">
                          <div className="categorydetailmodal__container-013">
                            ₹{p.price}
                          </div>
                          {p.mrp > p.price && (
                            <div className="categorydetailmodal__container-014">
                              ₹{p.mrp}
                            </div>
                          )}
                        </div>

                        {/* Working ADD / Stepper Button */}
                        <div className="categorydetailmodal__container-015">
                          <AddToCartButton
                            cartQty={cartQty}
                            size="sm"
                            onAdd={(e) => {
                              onAddToCart(
                                {
                                  name: p.name,
                                  price: p.price,
                                  img: p.img,
                                  emoji: p.emoji,
                                  shop: p.shop,
                                  weight: p.qty,
                                  unit: p.qty,
                                  mrp: p.mrp,
                                },
                                e
                              );
                            }}
                            onRemove={() => onRemoveFromCart(p.name)}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* MODAL FOOTER: Sticky Bottom Bar with Cart or See All         */}
        {/* ============================================================ */}
        <div className="categorydetailmodal__layout-012">
          <button
            type="button"
            onClick={handleSeeAllClick}
            className="categorydetailmodal__primary-button-001"
          >
            <span>See All</span>
            <span className="categorydetailmodal__text-007">›</span>
          </button>

          {totalCartCount > 0 ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCart?.();
              }}
              className="categorydetailmodal__primary-button-002"
            >
              <span>🛒 View Cart ({totalCartCount})</span>
              <span>•</span>
              <span>₹{totalCartAmount}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="categorydetailmodal__action-button-005"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryDetailModal;
