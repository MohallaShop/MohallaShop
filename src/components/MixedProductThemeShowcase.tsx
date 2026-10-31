import React, { useState, useRef } from "react";
import type { CartItem, ProductItem } from "@/types";

export type MixedProductThemeShowcaseProps = {
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onOpenProducts?: (params: { title?: string; subtitle?: string; category?: string; collection?: string }) => void;
  onSelectProduct?: (product: ProductItem) => void;
  onViewAllDeals?: () => void;
  categoryLabel?: string;
};

type SmallItem = {
  name: string;
  price: number;
  old?: string;
  off?: string;
  shop: string;
  img: string;
  emoji?: string;
};

type ThemedPack = {
  id: string;
  themeTitle: string;
  bigCard: {
    name: string;
    subtitle: string;
    price: number;
    old?: string;
    off?: string;
    shop: string;
    img: string;
    emoji?: string;
    bgClass: string;
    borderClass: string;
    badgeClass: string;
  };
  smallCards: SmallItem[];
};

const THEMED_PACKS: ThemedPack[] = [
  {
    id: "pack-greens",
    themeTitle: "Fresh Greens & Daily Farm Produce",
    bigCard: {
      name: "Fresh Spinach 500g",
      subtitle: "Rich in nutrients, perfect for your health",
      price: 24,
      old: "₹32",
      off: "28% OFF",
      shop: "Fresh Bazaar",
      img: "/images/1576045057995-568f588f82fb.jpg",
      emoji: "🥬",
      bgClass: "bg-[#EDFDF3]",
      borderClass: "border-[#C7F5D5]",
      badgeClass: "bg-[#6C2BD9] text-white",
    },
    smallCards: [
      {
        name: "Amul Milk 1L",
        price: 64,
        old: "₹70",
        off: "20% OFF",
        shop: "Fresh Bazaar",
        img: "/images/1634141510639-d691d86f47be.jpg",
        emoji: "🥛",
      },
      {
        name: "Tomato 1kg",
        price: 32,
        old: "₹40",
        off: "20% OFF",
        shop: "Fresh Bazaar",
        img: "/images/1582284540020-8acbe03f4924.jpg",
        emoji: "🍅",
      },
      {
        name: "Mustard Oil 1L",
        price: 158,
        old: "₹190",
        off: "18% OFF",
        shop: "Ramesh Kirana",
        img: "/images/1654245201134-49f7e8115817.jpg",
        emoji: "🫙",
      },
      {
        name: "Aashirvaad Atta 5kg",
        price: 285,
        old: "₹340",
        off: "25% OFF",
        shop: "Ramesh Kirana",
        img: "/images/1610725664285-7c57e6eeac3f.jpg",
        emoji: "🌾",
      },
    ],
  },
  {
    id: "pack-dairy",
    themeTitle: "Morning Breakfast & Fresh Dairy",
    bigCard: {
      name: "Fresh Malai Paneer 500g",
      subtitle: "Soft, creamy & 100% pure cow milk goodness",
      price: 185,
      old: "₹240",
      off: "23% OFF",
      shop: "Fresh Bazaar",
      img: "/images/1631452180519-c014fe946bc7.jpg",
      emoji: "🧀",
      bgClass: "bg-[#F6F2FF]",
      borderClass: "border-[#E4D7FF]",
      badgeClass: "bg-[#6C2BD9] text-white",
    },
    smallCards: [
      {
        name: "Bread 400g",
        price: 36,
        old: "₹45",
        off: "20% OFF",
        shop: "Daily Needs",
        img: "/images/1509440159596-0249088772ff.jpg",
        emoji: "🍞",
      },
      {
        name: "Eggs (6 pcs)",
        price: 36,
        old: "₹44",
        off: "10% OFF",
        shop: "Fresh Bazaar",
        img: "/images/1582722872445-44dc5f7e3c8f.jpg",
        emoji: "🥚",
      },
      {
        name: "Amul Butter 100g",
        price: 54,
        old: "₹60",
        off: "10% OFF",
        shop: "Daily Needs",
        img: "/images/1488477181946-6428a0291777.jpg",
        emoji: "🧈",
      },
      {
        name: "Fresh Curd 400g",
        price: 42,
        old: "₹48",
        off: "12% OFF",
        shop: "Ramesh Kirana",
        img: "/images/1488477181946-6428a0291777.jpg",
        emoji: "🥣",
      },
    ],
  },
  {
    id: "pack-staples",
    themeTitle: "Kitchen Staples & Cooking Oils",
    bigCard: {
      name: "Fortune Sunflower Oil 5L",
      subtitle: "Light, healthy & refined for pure taste",
      price: 749,
      old: "₹899",
      off: "17% OFF",
      shop: "Ramesh Kirana",
      img: "/images/1654245201134-49f7e8115817.jpg",
      emoji: "🫙",
      bgClass: "bg-[#FFFBEB]",
      borderClass: "border-[#FDE68A]",
      badgeClass: "bg-[#6C2BD9] text-white",
    },
    smallCards: [
      {
        name: "Tata Salt 1kg",
        price: 24,
        old: "₹28",
        off: "14% OFF",
        shop: "Ramesh Kirana",
        img: "/images/1610725664285-7c57e6eeac3f.jpg",
        emoji: "🧂",
      },
      {
        name: "Toor Dal 1kg",
        price: 145,
        old: "₹170",
        off: "15% OFF",
        shop: "Ramesh Kirana",
        img: "/images/1786994060314-eccbdd13066d.jpg",
        emoji: "🫘",
      },
      {
        name: "Basmati Rice 1kg",
        price: 85,
        old: "₹110",
        off: "22% OFF",
        shop: "Ramesh Kirana",
        img: "/images/1586201375761-83865001e31c.jpg",
        emoji: "🍚",
      },
      {
        name: "Maggi 280g Pack",
        price: 52,
        old: "₹60",
        off: "13% OFF",
        shop: "Ramesh Kirana",
        img: "/images/maggi.jpg",
        emoji: "🍜",
      },
    ],
  },
  {
    id: "pack-snacks",
    themeTitle: "Evening Munchies & Refreshments",
    bigCard: {
      name: "Mixed Dry Fruits 500g",
      subtitle: "Premium California Almonds, Cashews & Raisins",
      price: 399,
      old: "₹540",
      off: "26% OFF",
      shop: "Daily Needs",
      img: "/images/1598256989800-fe5f95da9787.jpg",
      emoji: "🥜",
      bgClass: "bg-[#FFF1F2]",
      borderClass: "border-[#FECDD3]",
      badgeClass: "bg-[#6C2BD9] text-white",
    },
    smallCards: [
      {
        name: "Potato Chips 80g",
        price: 20,
        old: "₹25",
        off: "20% OFF",
        shop: "Daily Needs",
        img: "/images/1566478989037-eec170784d0b.jpg",
        emoji: "🥔",
      },
      {
        name: "Good Day Cookies",
        price: 28,
        old: "₹35",
        off: "20% OFF",
        shop: "Ramesh Kirana",
        img: "/images/1558961363-fa8fdf82db35.jpg",
        emoji: "🍪",
      },
      {
        name: "Real Mixed Juice 1L",
        price: 110,
        old: "₹130",
        off: "15% OFF",
        shop: "Daily Needs",
        img: "/images/1553279768-865429fa0078.jpg",
        emoji: "🧃",
      },
      {
        name: "Green Tea 25 Bags",
        price: 160,
        old: "₹190",
        off: "16% OFF",
        shop: "Fresh Bazaar",
        img: "/images/1576045057995-568f588f82fb.jpg",
        emoji: "🍵",
      },
    ],
  },
  {
    id: "pack-medicines",
    themeTitle: "First Aid & Pharmacy Essentials",
    bigCard: {
      name: "First Aid & Wellness Kit",
      subtitle: "Bandages, Antiseptic & Essential Care",
      price: 249,
      old: "₹349",
      off: "28% OFF",
      shop: "MedPlus Pharmacy",
      img: "/images/1584308666744-24d5c474f2ae.jpg",
      emoji: "💊",
      bgClass: "bg-[#F0FDF4]",
      borderClass: "border-[#BBF7D0]",
      badgeClass: "bg-[#6C2BD9] text-white",
    },
    smallCards: [
      {
        name: "Paracetamol 500mg",
        price: 22,
        old: "₹28",
        off: "21% OFF",
        shop: "MedPlus Pharmacy",
        img: "/images/1584308666744-24d5c474f2ae.jpg",
        emoji: "💊",
      },
      {
        name: "Hand Sanitizer 300ml",
        price: 79,
        old: "₹99",
        off: "20% OFF",
        shop: "MedPlus Pharmacy",
        img: "/images/1584744982491-665216d95f8b.jpg",
        emoji: "🧴",
      },
      {
        name: "Vitamin C 60 tabs",
        price: 219,
        old: "₹280",
        off: "21% OFF",
        shop: "MedPlus Pharmacy",
        img: "/images/1550572017-4fcdbb59cc32.jpg",
        emoji: "🍊",
      },
      {
        name: "Bandage Roll 5m",
        price: 35,
        old: "₹50",
        off: "30% OFF",
        shop: "MedPlus Pharmacy",
        img: "/images/1603398938378-e54eab446dde.jpg",
        emoji: "🩹",
      },
    ],
  },
];

export const MixedProductThemeShowcase: React.FC<MixedProductThemeShowcaseProps> = ({
  cartItems,
  onAdd,
  onRemove,
  onOpenProducts,
  onSelectProduct,
  onViewAllDeals,
  categoryLabel,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  const cleanCat = categoryLabel?.replace(/\n/g, " ").trim().toLowerCase() || "";
  const isFiltered = Boolean(cleanCat && !cleanCat.includes("all"));

  const filteredPacks = isFiltered
    ? THEMED_PACKS.filter((pack) => {
        if (cleanCat.includes("fruit") || cleanCat.includes("veg")) {
          return pack.id === "pack-greens";
        }
        if (cleanCat.includes("dairy") || cleanCat.includes("milk")) {
          return pack.id === "pack-dairy";
        }
        if (cleanCat.includes("grocery") || cleanCat.includes("staple")) {
          return pack.id === "pack-staples";
        }
        if (cleanCat.includes("snack") || cleanCat.includes("drink") || cleanCat.includes("munchies")) {
          return pack.id === "pack-snacks";
        }
        if (
          cleanCat.includes("medicine") ||
          cleanCat.includes("medicines") ||
          cleanCat.includes("pharmacy") ||
          cleanCat.includes("med")
        ) {
          return pack.id === "pack-medicines";
        }
        return true;
      })
    : THEMED_PACKS;

  if (filteredPacks.length === 0) {
    return null;
  }

  const toggleFavorite = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const getQty = (name: string) => cartItems.find((i) => i.name === name)?.qty || 0;

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === "right" ? 540 : -540;
      scrollContainerRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="mixedproductthemeshowcase__card-001 animate-slide-up">
      {/* ─── SECTION HEADER ─── */}
      <div className="mixedproductthemeshowcase__layout-001">
        <div className="mixedproductthemeshowcase__layout-002">
          {/* Compact Icon Badge */}
          <div className="mixedproductthemeshowcase__layout-003">
            ✨
          </div>
          <div>
            <h3 className="mixedproductthemeshowcase__heading-001">
              Featured Deals & Daily Savers
            </h3>
            <p className="mixedproductthemeshowcase__copy-001">
              Handpicked savings on fresh vegetables, dairy & daily essentials
            </p>
          </div>
        </div>

        <div className="mixedproductthemeshowcase__layout-002">
          {/* Desktop Left/Right Navigation Arrows */}
          <div className="mixedproductthemeshowcase__container-001">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Scroll left"
              className="mixedproductthemeshowcase__action-button-001"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="mixedproductthemeshowcase__icon-001">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Scroll right"
              className="mixedproductthemeshowcase__action-button-001"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="mixedproductthemeshowcase__icon-001">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenProducts
                ? onOpenProducts({
                    title: "Featured Bundles & Combos",
                    subtitle: "Best combination deals from neighborhood stores",
                    collection: "combos",
                  })
                : onViewAllDeals?.()
            }
            className="mixedproductthemeshowcase__action-button-002"
          >
            <span>See all</span>
            <span>→</span>
          </button>
        </div>
      </div>

      {/* ─── HORIZONTALLY SCROLLABLE CAROUSEL (Compact height matching Image 2) ─── */}
      <div
        ref={scrollContainerRef}
        className="mixedproductthemeshowcase__layout-004"
        style={{ scrollbarWidth: "none" }}
      >
        {filteredPacks.map((pack) => {
          const bigQty = getQty(pack.bigCard.name);
          const isBigFav = favorites.includes(pack.bigCard.name);

          return (
            <div
              key={pack.id}
              className="mixedproductthemeshowcase__layout-005"
            >
              {/* ── 1. FEATURED HERO ITEM (Unified layout matching small cards) ── */}
              <div
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("button")) return;
                  if (!onSelectProduct) return;
                  onSelectProduct({
                    name: pack.bigCard.name,
                    price: pack.bigCard.price,
                    mrp: pack.bigCard.price,
                    off: pack.bigCard.off,
                    img: pack.bigCard.img,
                    emoji: pack.bigCard.emoji || "🛒",
                    shop: pack.bigCard.shop,
                    qty: "1 pack",
                  });
                }}
                className={`mixedproductthemeshowcase__layout-006 ${pack.bigCard.bgClass} ${pack.bigCard.borderClass} mixedproductthemeshowcase__container-002 hover-lift ${onSelectProduct ? "mixedproductthemeshowcase__container-003" : ""}`}
              >
                <div>
                  {/* Top Bar: Discount Badge + Wishlist */}
                  <div className="mixedproductthemeshowcase__layout-007">
                    {pack.bigCard.off ? (
                      <span className={`mixedproductthemeshowcase__text-001 ${pack.bigCard.badgeClass}`}>
                        {pack.bigCard.off}
                      </span>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(pack.bigCard.name, e)}
                      className="mixedproductthemeshowcase__danger-button-001"
                      title="Add to wishlist"
                    >
                      {isBigFav ? "❤️" : "♡"}
                    </button>
                  </div>

                  {/* Product Visual Display - Image with Shop Pill (Top) */}
                  <div className="mixedproductthemeshowcase__layout-008">
                    <img
                      src={pack.bigCard.img}
                      alt={pack.bigCard.name}
                      className="mixedproductthemeshowcase__image-001"
                      loading="lazy"
                    />
                    {pack.bigCard.shop && (
                      <div className="mixedproductthemeshowcase__layout-009">
                        <span className="mixedproductthemeshowcase__text-002">
                          {pack.bigCard.shop}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Title & Subtitle (Below Image) */}
                  <h4 className="mixedproductthemeshowcase__heading-002">
                    {pack.bigCard.name}
                  </h4>
                  <p className="mixedproductthemeshowcase__copy-002">
                    {pack.bigCard.subtitle}
                  </p>
                </div>

                {/* Bottom Row: Price + Add Button */}
                <div>
                  <div className="mixedproductthemeshowcase__layout-010">
                    <span className="mixedproductthemeshowcase__text-003">
                      ₹{pack.bigCard.price}
                    </span>
                    {pack.bigCard.old && (
                      <span className="mixedproductthemeshowcase__text-004">
                        {pack.bigCard.old}
                      </span>
                    )}
                  </div>

                  {bigQty === 0 ? (
                    <button
                      type="button"
                      onClick={(e) =>
                        onAdd(
                          {
                            name: pack.bigCard.name,
                            price: pack.bigCard.price,
                            shop: pack.bigCard.shop,
                            emoji: pack.bigCard.emoji || "🛍️",
                            img: pack.bigCard.img,
                          },
                          e
                        )
                      }
                      className="mixedproductthemeshowcase__action-button-003"
                    >
                      <span>+ Add to Cart</span>
                    </button>
                  ) : (
                    <div className="mixedproductthemeshowcase__layout-011">
                      <button
                        type="button"
                        onClick={() => onRemove(pack.bigCard.name)}
                        className="mixedproductthemeshowcase__action-button-004"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="mixedproductthemeshowcase__text-005">{bigQty}</span>
                      <button
                        type="button"
                        onClick={(e) =>
                          onAdd(
                            {
                              name: pack.bigCard.name,
                              price: pack.bigCard.price,
                              shop: pack.bigCard.shop,
                              emoji: pack.bigCard.emoji || "🛍️",
                              img: pack.bigCard.img,
                            },
                            e
                          )
                        }
                        className="mixedproductthemeshowcase__action-button-004"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* ── 2. COMPACT PRODUCT CARDS (Single row with proper space matching Image 2) ── */}
              {pack.smallCards.map((item, idx) => {
                const qty = getQty(item.name);
                const isFav = favorites.includes(item.name);

                return (
                  <div
                    key={idx}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest("button")) return;
                      if (!onSelectProduct) return;
                      onSelectProduct({
                        name: item.name,
                        price: item.price,
                        mrp: item.price,
                        off: item.off,
                        img: item.img,
                        emoji: item.emoji || "🛒",
                        shop: item.shop,
                        qty: "1 pack",
                      });
                    }}
                    className={`mixedproductthemeshowcase__card-002 hover-lift ${onSelectProduct ? "mixedproductthemeshowcase__container-003" : ""}`}
                  >
                    <div>
                      {/* Top: Discount Pill + Wishlist Heart */}
                      <div className="mixedproductthemeshowcase__layout-007">
                        {item.off ? (
                          <span className="mixedproductthemeshowcase__text-006">
                            {item.off}
                          </span>
                        ) : (
                          <span />
                        )}

                        <button
                          type="button"
                          onClick={(e) => toggleFavorite(item.name, e)}
                          className="mixedproductthemeshowcase__danger-button-002"
                          title="Add to wishlist"
                        >
                          {isFav ? "❤️" : "♡"}
                        </button>
                      </div>

                      {/* Product Image + Shop Pill overlay - Compact Height */}
                      <div className="mixedproductthemeshowcase__layout-012">
                        <img
                          src={item.img}
                          alt={item.name}
                          className="mixedproductthemeshowcase__image-002"
                          loading="lazy"
                        />
                        {/* Shop Pill at bottom of image matching Image 2 */}
                        <div className="mixedproductthemeshowcase__layout-009">
                          <span className="mixedproductthemeshowcase__text-002">
                            {item.shop}
                          </span>
                        </div>
                      </div>

                      {/* Name */}
                      <div className="mixedproductthemeshowcase__container-004">
                        {item.name}
                      </div>

                      {/* Price Row */}
                      <div className="mixedproductthemeshowcase__layout-013">
                        <span className="mixedproductthemeshowcase__text-007">
                          ₹{item.price}
                        </span>
                        {item.old && (
                          <span className="mixedproductthemeshowcase__text-008">
                            {item.old}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Add Button */}
                    <div className="mixedproductthemeshowcase__container-005">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={(e) =>
                            onAdd(
                              {
                                name: item.name,
                                price: item.price,
                                shop: item.shop,
                                emoji: item.emoji || "🛍️",
                                img: item.img,
                              },
                              e
                            )
                          }
                          className="mixedproductthemeshowcase__action-button-005"
                        >
                          <span>+ Add</span>
                        </button>
                      ) : (
                        <div className="mixedproductthemeshowcase__layout-011">
                          <button
                            type="button"
                            onClick={() => onRemove(item.name)}
                            className="mixedproductthemeshowcase__action-button-004"
                          >
                            −
                          </button>
                          <span className="mixedproductthemeshowcase__text-009">{qty}</span>
                          <button
                            type="button"
                            onClick={(e) =>
                              onAdd(
                                {
                                  name: item.name,
                                  price: item.price,
                                  shop: item.shop,
                                  emoji: item.emoji || "🛍️",
                                  img: item.img,
                                },
                                e
                              )
                            }
                            className="mixedproductthemeshowcase__action-button-004"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MixedProductThemeShowcase;
