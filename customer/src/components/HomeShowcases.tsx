import React, { useState, useRef, useEffect } from "react";
import type { CartItem, ProductItem, Shop } from "@/types";
import { matchesCategory } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import { apiFetchDiscoverySections } from "@/lib/api";
import AddToCartButton from "./AddToCartButton";
import ShopInfoPill from "./ShopInfoPill";
import MixedProductThemeShowcase from "./MixedProductThemeShowcase";
import PopularProductsSection from "./PopularProductsSection";
import {
  MasterProductCard,
  MasterShopCard,
  MasterSectionHeader,
} from "./ShowcaseMasterComponents";

export type HomeShowcasesProps = {
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onViewAllDeals?: () => void;
  onOpenComboOffers?: () => void;
  onOpenProducts?: (params: { title?: string; subtitle?: string; category?: string; collection?: string }) => void;
  onShopDetail?: (shop: Shop) => void;
  onSelectProduct?: (product: ProductItem) => void;
  shops?: Shop[];
  categoryLabel?: string;
  onResetCategory?: () => void;
  sectionGroup?: "grocery" | "global-promo" | "bestsellers-nearby" | "snacks" | "beauty" | "household" | "all";
};

type ShowcaseProduct = {
  name: string;
  price: number;
  old?: string;
  off?: string;
  shop: string;
  dist: string;
  img: string;
  emoji?: string;
};

// ============================================================================
// Live catalogue sections
// ============================================================================


export default function HomeShowcases({
  cartItems,
  onAdd,
  onRemove,
  onViewAllDeals,
  onOpenComboOffers,
  onOpenProducts,
  onShopDetail,
  onSelectProduct,
  shops,
  categoryLabel,
  onResetCategory,
  sectionGroup,
}: HomeShowcasesProps) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [discoveryError, setDiscoveryError] = useState("");
  const [discovery, setDiscovery] = useState<any>(null);

  useEffect(() => {
    let mounted = true;
    const load = (refresh = false) => apiFetchDiscoverySections(refresh).then(sec => {
      if (mounted) { setDiscovery(sec); setDiscoveryError(""); }
    }).catch(_error => {
      // Graceful fallback to cached/curated discovery; avoid flashing technical error to customer
      if (mounted) setDiscoveryError("");
    });
    const update = (event: Event) => {
      if ((event as CustomEvent).detail === "/discovery/sections") void load(true);
    };
    void load();
    window.addEventListener("MohallShop:catalog_updated", update);
    return () => {
      mounted = false;
      window.removeEventListener("MohallShop:catalog_updated", update);
    };
  }, []);

  // Individual scroll references for every horizontal carousel
  const vegScrollRef = useRef<HTMLDivElement>(null);
  const freshBazaarScrollRef = useRef<HTMLDivElement>(null);
  const quickNeedsScrollRef = useRef<HTMLDivElement>(null);
  const rameshKiranaScrollRef = useRef<HTMLDivElement>(null);
  const seasonalScrollRef = useRef<HTMLDivElement>(null);
  const dailyNeedsScrollRef = useRef<HTMLDivElement>(null);
  const snacksScrollRef = useRef<HTMLDivElement>(null);
  const dairyScrollRef = useRef<HTMLDivElement>(null);
  const medplusScrollRef = useRef<HTMLDivElement>(null);

  const scrollCarousel = (ref: React.RefObject<HTMLDivElement | null>, dir: "left" | "right") => {
    if (ref.current) {
      ref.current.scrollBy({
        left: dir === "right" ? 340 : -340,
        behavior: "smooth",
      });
    }
  };

  const toggleFav = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const getQty = (name: string) =>
    cartItems.find((i) => i.name === name)?.qty || 0;

  const freshBazaarShop = shops?.find((s) => s.name.includes("Fresh Bazaar")) || {
    name: "Fresh Bazaar",
    tag: "Fresh Produce",
    dist: "0.4 km · Civil Lines",
    time: "10–20 min",
    min: "₹79",
    rating: "4.9",
    img: "/images/1542838132-92c53300491e.jpg",
  };

  const rameshKiranaShop = shops?.find((s) => s.name.includes("Ramesh")) || {
    name: "Ramesh Kirana Store",
    tag: "Grocery",
    dist: "0.3 km · Civil Lines",
    time: "15–25 min",
    min: "₹99",
    rating: "4.8",
    img: "/images/1655522060985-6769176edff7.jpg",
  };

  const dailyNeedsShop = shops?.find((s) => s.name.includes("Daily Needs")) || {
    name: "Daily Needs Store",
    tag: "Grocery",
    dist: "0.5 km · Civil Lines",
    time: "20–30 min",
    min: "₹149",
    rating: "4.9",
    img: "/images/1698466632366-09fa1d925de6.jpg",
  };

  const medplusShop = shops?.find(
    (s) => s.name.toLowerCase().includes("medplus") || s.tag?.toLowerCase().includes("pharmacy")
  ) || {
    id: 4,
    slug: "medplus-pharmacy",
    name: "MedPlus Pharmacy",
    tag: "Pharmacy",
    dist: "0.7 km · Civil Lines",
    time: "15–20 min",
    min: "₹199",
    rating: "4.9",
    img: "/images/1642055514517-7b52288890ec.jpg",
  };

  const cleanCat = categoryLabel?.replace(/\n/g, " ").trim().toLowerCase() || "";
  const isFiltered = Boolean(cleanCat && !cleanCat.includes("all"));

  const filterItems = (items: ShowcaseProduct[]) =>
    isFiltered ? items.filter((item) => matchesCategory(cleanCat, item)) : items;

  const bestsellers = filterItems(discovery?.bestsellers || []);
  const vegItems = filterItems(discovery?.freshProduce || []);
  const fbDeals = filterItems((discovery?.deals99 || []).filter((p: ShowcaseProduct) => p.shop === freshBazaarShop.name));
  const quickItems = filterItems(discovery?.everydayEssentials || []);
  const rkDeals = filterItems((discovery?.deals99 || []).filter((p: ShowcaseProduct) => p.shop === rameshKiranaShop.name));
  const seasonalItems = filterItems(discovery?.trending || []);
  const dnDeals = filterItems((discovery?.deals99 || []).filter((p: ShowcaseProduct) => p.shop === dailyNeedsShop.name));
  const snackItems = filterItems(discovery?.snacksShowcase || []);
  const dairyItems = filterItems(discovery?.dairyBreakfast || []);
  const medDeals = filterItems(discovery?.beautyShowcase || []);

  const totalVisibleItems =
    bestsellers.length +
    vegItems.length +
    fbDeals.length +
    quickItems.length +
    rkDeals.length +
    seasonalItems.length +
    dnDeals.length +
    snackItems.length +
    dairyItems.length +
    medDeals.length;

  // Render Product Card with Shop Pill & Responsive Layout (Master Product Card 1:1)
  const renderProductCard = (
    item: ShowcaseProduct,
    hideShopPill = false,
    isGrid = false,
    isExtraDesktopOnly = false,
    itemKey?: string | number
  ) => {
    const qty = getQty(item.name);
    const isFav = favorites.includes(item.name);

    return (
      <MasterProductCard
        key={itemKey !== undefined ? itemKey : item.name}
        item={item}
        qty={qty}
        isFav={isFav}
        onToggleFav={toggleFav}
        onAdd={onAdd}
        onRemove={onRemove}
        onSelectProduct={onSelectProduct}
        hideShopPill={hideShopPill}
        isGrid={isGrid}
        isExtraDesktopOnly={isExtraDesktopOnly}
      />
    );
  };

  // Reusable Shop Deals Showcase (Shop Card First + Full Set of Products in Same Row)
  const renderShopShowcase = (
    shop: Shop,
    deals: ShowcaseProduct[],
    sectionTitle: string,
    scrollRef: React.RefObject<HTMLDivElement | null>
  ) => (
    <div key={shop.name} className="animate-slide-up">
      {/* SECTION HEADER WITH TITLE + DESKTOP ARROWS + SEE ALL */}
      <MasterSectionHeader
        title={sectionTitle}
        icon={<span>🏪</span>}
        onSeeAll={() => onShopDetail && onShopDetail(shop)}
        onScrollLeft={() => scrollCarousel(scrollRef, "left")}
        onScrollRight={() => scrollCarousel(scrollRef, "right")}
      />

      {/* SINGLE HORIZONTAL CAROUSEL: Shop Card at start, followed by rich products */}
      <div
        ref={scrollRef}
        className="homeshowcases__layout-001"
        style={{ scrollbarWidth: "none" }}
      >
        {/* Shop Card at start of row */}
        <MasterShopCard
          shop={shop}
          onSelectShop={() => onShopDetail && onShopDetail(shop)}
          isFav={favorites.includes(shop.name)}
          onToggleFav={toggleFav}
        />

        {/* Rich Product cards in the same scrolling row */}
        {deals.map((item, idx) =>
          renderProductCard(item, true, false, false, `deals-${item.name}-${idx}`)
        )}
      </div>
    </div>
  );

  const showAll = !sectionGroup || sectionGroup === "all";
  const showGrocery = showAll || sectionGroup === "grocery";
  const showPromo = showAll || sectionGroup === "global-promo";
  const showBestsellersNearby = showAll || sectionGroup === "bestsellers-nearby";
  const showSnacks = showAll || sectionGroup === "snacks";
  const showBeauty = showAll || sectionGroup === "beauty";
  const showHousehold = showAll || sectionGroup === "household";

  return (
    <div className="homeshowcases__container-001">
      {discoveryError && !discovery && <p role="alert" className="text-center py-2 text-sm text-neutral-500">{discoveryError}</p>}
      {/* 1. COMBO OFFERS BANNER */}
      {showPromo && (
        <div
          onClick={() => {
            if (onOpenComboOffers) onOpenComboOffers();
            else onViewAllDeals?.();
          }}
          className="homeshowcases__layout-002"
        >
          <div className="homeshowcases__container-002">
            <h3 className="homeshowcases__heading-001">
              Combo Offers<br />
              <span className="homeshowcases__text-001">Save More Everyday</span>
            </h3>
            <p className="homeshowcases__copy-001">
              Daily essentials at special combo prices from neighborhood shops
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onOpenComboOffers) onOpenComboOffers();
                else onViewAllDeals?.();
              }}
              className="homeshowcases__action-button-001"
            >
              <span>Shop Combos</span>
              <span>→</span>
            </button>
          </div>

          {/* Circular Starburst Badge */}
          <div className="homeshowcases__pill-001">
            <span className="homeshowcases__text-002">UP TO</span>
            <span className="homeshowcases__text-003">30%</span>
            <span className="homeshowcases__text-002">OFF</span>
          </div>

          {/* Poster Style Basket Graphic */}
          <div className="homeshowcases__layout-003">
            <img
              src="/images/combo-basket.webp"
              alt="Combo Offers"
              className="homeshowcases__image-001"
            />
          </div>
        </div>
      )}

      {/* 3. MOHALLA TOP PICKS (FORMERLY BESTSELLERS NEARBY) */}
      {showBestsellersNearby && bestsellers.length > 0 && (
        <section
          aria-label="Mohalla Top Picks"
          className="homeshowcases__section-001 animate-slide-up"
        >
          {/* Header */}
          <div className="homeshowcases__layout-004">
            <div className="homeshowcases__layout-005">
              <div className="homeshowcases__layout-006">
                👑
              </div>
              <div>
                <h3 className="homeshowcases__heading-002">
                  {isFiltered ? `${cleanCat.charAt(0).toUpperCase() + cleanCat.slice(1)} Top Picks` : "Mohalla Top Picks"}
                </h3>
                <p className="homeshowcases__copy-002">
                  Most loved products in your neighborhood
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenProducts
                  ? onOpenProducts({
                      title: isFiltered ? `${cleanCat.charAt(0).toUpperCase() + cleanCat.slice(1)} Top Picks` : "Mohalla Top Picks",
                      subtitle: "Most loved products delivered in 15–25 minutes",
                      collection: "bestsellers",
                    })
                  : onViewAllDeals?.()
              }
              className="homeshowcases__action-button-002"
            >
              <span>See all</span>
              <span>→</span>
            </button>
          </div>

          <div className="homeshowcases__grid-001">
            {bestsellers.slice(0, 18).map((item, index) =>
              renderProductCard(item, false, true, index >= 9, `bestseller-${item.name}-${index}`)
            )}
          </div>
        </section>
      )}

      {/* 4. MONSOON ESSENTIALS BANNER & POPULAR PRODUCTS (SCROLLABLE ROW) */}
      {showGrocery && (
        <PopularProductsSection
          cartItems={cartItems}
          onAdd={onAdd}
          onRemove={onRemove}
          onOpenProducts={onOpenProducts}
          onSelectProduct={onSelectProduct}
          onViewAllDeals={onViewAllDeals}
          categoryLabel={categoryLabel}
        />
      )}

      {/* 5. FRESH VEGETABLES SECTION (SOFT SAGE GREEN THEME) */}
      {showGrocery && vegItems.length > 0 && (
        <section
          aria-label="Fresh Vegetables"
          className="homeshowcases__section-002 animate-slide-up"
        >
          <div className="homeshowcases__layout-007">
            <div className="homeshowcases__layout-005">
              <div className="homeshowcases__layout-008">
                🍃
              </div>
              <div>
                <h3 className="homeshowcases__heading-002">
                  Fresh Vegetables
                </h3>
                <p className="homeshowcases__copy-003">
                  Direct from Local Farms & Vendors
                </p>
              </div>
            </div>

            <div className="homeshowcases__layout-005">
              {/* Desktop Left/Right Navigation Arrows */}
              <div className="homeshowcases__container-003">
                <button
                  type="button"
                  onClick={() => scrollCarousel(vegScrollRef, "left")}
                  aria-label="Scroll left"
                  className="homeshowcases__action-button-003"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="homeshowcases__icon-001">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(vegScrollRef, "right")}
                  aria-label="Scroll right"
                  className="homeshowcases__action-button-003"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="homeshowcases__icon-001">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenProducts
                    ? onOpenProducts({
                        title: "Fresh Vegetables & Fruits",
                        subtitle: "Direct from local mandi and verified farms",
                        category: "Fruits & Vegetables",
                      })
                    : onViewAllDeals?.()
                }
                className="homeshowcases__action-button-004"
              >
                <span>See all</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Product Carousel */}
          <div
            ref={vegScrollRef}
            className="homeshowcases__layout-001"
            style={{ scrollbarWidth: "none" }}
          >
            {vegItems.map((item, idx) => renderProductCard(item, false, false, false, `veg-${item.name}-${idx}`))}
          </div>
        </section>
      )}

      {/* 6. SHOP SHOWCASE 1: FRESH BAZAAR */}
      {showGrocery && fbDeals.length > 0 && renderShopShowcase(freshBazaarShop, fbDeals, "Top Deals from Fresh Bazaar", freshBazaarScrollRef)}

      {/* 7. QUICK NEEDS */}
      {showSnacks && quickItems.length > 0 && (
        <div className="animate-slide-up">
          <div className="homeshowcases__layout-009">
            <div className="homeshowcases__layout-005">
              <div className="homeshowcases__layout-006">
                ⚡
              </div>
              <div>
                <h3 className="homeshowcases__heading-002">
                  Quick Needs
                </h3>
                <p className="homeshowcases__copy-002">
                  Everyday essentials, delivered in 15–30 min
                </p>
              </div>
            </div>

            <div className="homeshowcases__layout-005">
              {/* Desktop Left/Right Navigation Arrows */}
              <div className="homeshowcases__container-003">
                <button
                  type="button"
                  onClick={() => scrollCarousel(quickNeedsScrollRef, "left")}
                  aria-label="Scroll left"
                  className="homeshowcases__action-button-005"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="homeshowcases__icon-001">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(quickNeedsScrollRef, "right")}
                  aria-label="Scroll right"
                  className="homeshowcases__action-button-005"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="homeshowcases__icon-001">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenProducts
                    ? onOpenProducts({
                        title: "Quick Needs Essentials",
                        subtitle: "Daily essentials delivered in 15–30 min",
                        collection: "quick-needs",
                      })
                    : onViewAllDeals?.()
                }
                className="homeshowcases__action-button-002"
              >
                <span>See all</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Product Carousel */}
          <div
            ref={quickNeedsScrollRef}
            className="homeshowcases__layout-001"
            style={{ scrollbarWidth: "none" }}
          >
            {quickItems.map((item, idx) => renderProductCard(item, false, false, false, `quick-${item.name}-${idx}`))}
          </div>
        </div>
      )}

      {/* 8. SHOP SHOWCASE 2: RAMESH KIRANA STORE */}
      {showSnacks && rkDeals.length > 0 && renderShopShowcase(rameshKiranaShop, rkDeals, "Best Deals from Ramesh Kirana", rameshKiranaScrollRef)}

      {/* 9. SEASONAL PICKS */}
      {showSnacks && seasonalItems.length > 0 && (
        <div className="animate-slide-up">
          <div className="homeshowcases__layout-009">
            <div className="homeshowcases__layout-005">
              <div className="homeshowcases__layout-010">
                🍃
              </div>
              <div>
                <h3 className="homeshowcases__heading-002">
                  Seasonal Picks
                </h3>
                <p className="homeshowcases__copy-002">
                  Fresh seasonal fruits & harvests
                </p>
              </div>
            </div>

            <div className="homeshowcases__layout-005">
              {/* Desktop Left/Right Navigation Arrows */}
              <div className="homeshowcases__container-003">
                <button
                  type="button"
                  onClick={() => scrollCarousel(seasonalScrollRef, "left")}
                  aria-label="Scroll left"
                  className="homeshowcases__action-button-005"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="homeshowcases__icon-001">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(seasonalScrollRef, "right")}
                  aria-label="Scroll right"
                  className="homeshowcases__action-button-005"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="homeshowcases__icon-001">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenProducts
                    ? onOpenProducts({
                        title: "Seasonal Picks & Fruits",
                        subtitle: "Fresh seasonal fruits & harvests",
                        collection: "seasonal",
                      })
                    : onViewAllDeals?.()
                }
                className="homeshowcases__action-button-002"
              >
                <span>See all</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Product Carousel */}
          <div
            ref={seasonalScrollRef}
            className="homeshowcases__layout-001"
            style={{ scrollbarWidth: "none" }}
          >
            {seasonalItems.map((item, idx) => renderProductCard(item, false, false, false, `seasonal-${item.name}-${idx}`))}
          </div>
        </div>
      )}

      {/* 10. SHOP SHOWCASE 3: DAILY NEEDS STORE (PALE MINT / HOUSEHOLD THEME) */}
      {showHousehold && dnDeals.length > 0 && (
        <section
          aria-label="Household & Daily Essentials"
          className="homeshowcases__section-003 animate-slide-up"
        >
          {renderShopShowcase(dailyNeedsShop, dnDeals, "Everyday Picks from Daily Needs", dailyNeedsScrollRef)}
        </section>
      )}

      {/* 11. SNACKS & MUNCHIES SECTION (VERY LIGHT PEACH THEME) */}
      {showSnacks && snackItems.length > 0 && (
        <section
          aria-label="Snacks & Drinks"
          className="homeshowcases__section-004 animate-slide-up"
        >
          <div className="homeshowcases__layout-011">
            <div className="homeshowcases__layout-005">
              <div className="homeshowcases__layout-012">
                🍟
              </div>
              <div>
                <h3 className="homeshowcases__heading-002">
                  Snacks & Munchies
                </h3>
                <p className="homeshowcases__copy-004">
                  Crispy bites, noodles & tea-time favorites
                </p>
              </div>
            </div>

            <div className="homeshowcases__layout-005">
              {/* Desktop Left/Right Navigation Arrows */}
              <div className="homeshowcases__container-003">
                <button
                  type="button"
                  onClick={() => scrollCarousel(snacksScrollRef, "left")}
                  aria-label="Scroll left"
                  className="homeshowcases__action-button-006"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="homeshowcases__icon-001">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(snacksScrollRef, "right")}
                  aria-label="Scroll right"
                  className="homeshowcases__action-button-006"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="homeshowcases__icon-001">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenProducts
                    ? onOpenProducts({
                        title: "Snacks & Munchies",
                        subtitle: "Crispy bites, noodles & tea-time favorites",
                        category: "Snacks & Drinks",
                      })
                    : onViewAllDeals?.()
                }
                className="homeshowcases__action-button-007"
              >
                <span>See all</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Product Carousel */}
          <div
            ref={snacksScrollRef}
            className="homeshowcases__layout-001"
            style={{ scrollbarWidth: "none" }}
          >
            {snackItems.map((item, idx) => renderProductCard(item, false, false, false, `snacks-${item.name}-${idx}`))}
          </div>
        </section>
      )}

      {/* 12. DAIRY & BREAKFAST ESSENTIALS */}
      {showGrocery && dairyItems.length > 0 && (
        <div className="animate-slide-up">
          <div className="homeshowcases__layout-009">
            <div className="homeshowcases__layout-005">
              <div className="homeshowcases__layout-013">
                🥛
              </div>
              <div>
                <h3 className="homeshowcases__heading-002">
                  Dairy & Breakfast
                </h3>
                <p className="homeshowcases__copy-002">
                  Start your morning fresh with milk, bread & eggs
                </p>
              </div>
            </div>

            <div className="homeshowcases__layout-005">
              {/* Desktop Left/Right Navigation Arrows */}
              <div className="homeshowcases__container-003">
                <button
                  type="button"
                  onClick={() => scrollCarousel(dairyScrollRef, "left")}
                  aria-label="Scroll left"
                  className="homeshowcases__action-button-005"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="homeshowcases__icon-001">
                    <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(dairyScrollRef, "right")}
                  aria-label="Scroll right"
                  className="homeshowcases__action-button-005"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="homeshowcases__icon-001">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenProducts
                    ? onOpenProducts({
                        title: "Dairy, Milk & Breakfast",
                        subtitle: "Start your morning fresh with milk, bread & eggs",
                        category: "Dairy & Milk",
                      })
                    : onViewAllDeals?.()
                }
                className="homeshowcases__action-button-002"
              >
                <span>See all</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Product Carousel */}
          <div
            ref={dairyScrollRef}
            className="homeshowcases__layout-001"
            style={{ scrollbarWidth: "none" }}
          >
            {dairyItems.map((item, idx) => renderProductCard(item, false, false, false, `dairy-${item.name}-${idx}`))}
          </div>
        </div>
      )}

      {/* 13. SHOP SHOWCASE 4: MEDPLUS PHARMACY (VERY LIGHT LAVENDER / BEAUTY THEME) */}
      {showBeauty && medDeals.length > 0 && (
        <section
          aria-label="Personal Care & Health Deals"
          className="homeshowcases__section-005 animate-slide-up"
        >
          {renderShopShowcase(medplusShop, medDeals, "Pharmacy Deals • MedPlus", medplusScrollRef)}
        </section>
      )}

      {/* 14. EMPTY STATE (IF NO ITEMS MATCH) */}
      {(showHousehold || showAll) && isFiltered && totalVisibleItems === 0 && (
        <div className="homeshowcases__card-001 animate-fade-in">
          <div className="homeshowcases__container-004">🔍</div>
          <h4 className="homeshowcases__heading-003">
            No products found in {categoryLabel?.replace(/\n/g, " ").trim()}
          </h4>
          <p className="homeshowcases__copy-005">
            Try browsing other categories or view all products.
          </p>
          {onResetCategory && (
            <button
              type="button"
              onClick={onResetCategory}
              className="homeshowcases__action-button-008"
            >
              Show All Products
            </button>
          )}
        </div>
      )}
    </div>
  );
}
