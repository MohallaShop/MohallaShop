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
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8DFFF] p-2.5 sm:p-4 shadow-2xs my-2 sm:my-3 animate-slide-up">
      {/* ─── SECTION HEADER ─── */}
      <div className="flex items-center justify-between mb-2 sm:mb-2.5">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Compact Icon Badge */}
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-[#EDE9FE] text-[#6C2BD9] font-black flex items-center justify-center text-xs sm:text-sm shadow-2xs shrink-0">
            ✨
          </div>
          <div>
            <h3 className="font-display font-black text-[#171329] text-[12px] sm:text-[13.5px] md:text-base leading-tight tracking-tight">
              Featured Deals & Daily Savers
            </h3>
            <p className="text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5">
              Handpicked savings on fresh vegetables, dairy & daily essentials
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Desktop Left/Right Navigation Arrows */}
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Scroll left"
              className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#EDE9FE] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Scroll right"
              className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full bg-[#EDE9FE] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E8DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3 h-3 sm:w-3.5 sm:h-3.5">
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
            className="text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5 shrink-0"
          >
            <span>See all</span>
            <span>→</span>
          </button>
        </div>
      </div>

      {/* ─── HORIZONTALLY SCROLLABLE CAROUSEL (Compact height matching Image 2) ─── */}
      <div
        ref={scrollContainerRef}
        className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory scroll-smooth pt-1.5 pb-2 -mx-1 px-1"
        style={{ scrollbarWidth: "none" }}
      >
        {filteredPacks.map((pack) => {
          const bigQty = getQty(pack.bigCard.name);
          const isBigFav = favorites.includes(pack.bigCard.name);

          return (
            <div
              key={pack.id}
              className="flex gap-2 sm:gap-2.5 flex-shrink-0 snap-start items-stretch"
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
                className={`w-[110px] sm:w-[124px] md:w-[136px] flex-shrink-0 snap-start rounded-xl sm:rounded-2xl p-1.5 sm:p-2 flex flex-col justify-between relative overflow-hidden shadow-2xs border ${pack.bigCard.bgClass} ${pack.bigCard.borderClass} group hover-lift transition-all ${onSelectProduct ? "cursor-pointer" : ""}`}
              >
                <div>
                  {/* Top Bar: Discount Badge + Wishlist */}
                  <div className="flex items-center justify-between mb-0.5">
                    {pack.bigCard.off ? (
                      <span className={`text-[7px] sm:text-[7.5px] font-black px-1.5 py-0.5 rounded shadow-2xs ${pack.bigCard.badgeClass}`}>
                        {pack.bigCard.off}
                      </span>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(pack.bigCard.name, e)}
                      className="w-4.5 h-4.5 rounded-full bg-white/90 hover:bg-white text-gray-500 hover:text-red-500 flex items-center justify-center text-[8.5px] shadow-2xs transition-colors cursor-pointer"
                      title="Add to wishlist"
                    >
                      {isBigFav ? "❤️" : "♡"}
                    </button>
                  </div>

                  {/* Product Visual Display - Image with Shop Pill (Top) */}
                  <div className="h-[72px] sm:h-[80px] w-full rounded-lg sm:rounded-xl overflow-hidden bg-white/80 mb-1 flex items-center justify-center p-1 border border-black/5 relative">
                    <img
                      src={pack.bigCard.img}
                      alt={pack.bigCard.name}
                      className="h-full w-full object-contain drop-shadow-xs group-hover:scale-105 transition-transform duration-200"
                      loading="lazy"
                    />
                    {pack.bigCard.shop && (
                      <div className="absolute bottom-0.5 left-0.5 right-0.5 z-10 bg-white/90 backdrop-blur-xs rounded px-1 py-0.5 flex items-center gap-0.5 shadow-2xs border border-black/5">
                        <span className="text-[6.5px] font-extrabold text-[#171329] truncate">
                          {pack.bigCard.shop}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Title & Subtitle (Below Image) */}
                  <h4 className="font-display font-extrabold text-[#0F172A] text-[9.5px] sm:text-[10.5px] leading-tight truncate px-0.5">
                    {pack.bigCard.name}
                  </h4>
                  <p className="text-[7.5px] sm:text-[8px] text-[#64748B] leading-tight truncate mt-0.5 px-0.5">
                    {pack.bigCard.subtitle}
                  </p>
                </div>

                {/* Bottom Row: Price + Add Button */}
                <div>
                  <div className="flex items-baseline gap-1 mb-1 px-0.5">
                    <span className="text-[10.5px] sm:text-[11.5px] font-black text-[#0F172A]">
                      ₹{pack.bigCard.price}
                    </span>
                    {pack.bigCard.old && (
                      <span className="text-[8px] text-[#94A3B8] line-through font-medium">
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
                      className="w-full h-6 sm:h-6.5 rounded-lg bg-[#6C2BD9] hover:bg-[#5B21B6] text-white font-bold text-[9px] sm:text-[9.5px] shadow-2xs transition-all flex items-center justify-center gap-1 active:scale-95 cursor-pointer"
                    >
                      <span>+ Add to Cart</span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-[#6C2BD9] text-white rounded-lg h-6 sm:h-6.5 px-1.5 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => onRemove(pack.bigCard.name)}
                        className="w-4.5 h-4.5 flex items-center justify-center font-black text-xs hover:bg-black/15 rounded cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="font-extrabold text-[9px] sm:text-[9.5px] px-1">{bigQty}</span>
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
                        className="w-4.5 h-4.5 flex items-center justify-center font-black text-xs hover:bg-black/15 rounded cursor-pointer"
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
                    className={`w-[106px] sm:w-[118px] md:w-[128px] flex-shrink-0 snap-start bg-white rounded-xl sm:rounded-2xl border border-[#D8C7FB] hover:border-[#6C2BD9]/50 p-1.5 sm:p-2 flex flex-col justify-between shadow-2xs hover-lift transition-all group ${onSelectProduct ? "cursor-pointer" : ""}`}
                  >
                    <div>
                      {/* Top: Discount Pill + Wishlist Heart */}
                      <div className="flex items-center justify-between mb-0.5">
                        {item.off ? (
                          <span className="bg-[#6C2BD9] text-white text-[7px] sm:text-[7.5px] font-black px-1.5 py-0.5 rounded shadow-2xs">
                            {item.off}
                          </span>
                        ) : (
                          <span />
                        )}

                        <button
                          type="button"
                          onClick={(e) => toggleFavorite(item.name, e)}
                          className="w-4.5 h-4.5 rounded-full bg-white/90 hover:bg-white text-gray-400 hover:text-red-500 flex items-center justify-center text-[8.5px] shadow-2xs transition-colors cursor-pointer"
                          title="Add to wishlist"
                        >
                          {isFav ? "❤️" : "♡"}
                        </button>
                      </div>

                      {/* Product Image + Shop Pill overlay - Compact Height */}
                      <div className="h-[72px] sm:h-[80px] w-full rounded-lg sm:rounded-xl overflow-hidden bg-[#FAF8FF] mb-1 flex items-center justify-center p-1 border border-black/5 relative">
                        <img
                          src={item.img}
                          alt={item.name}
                          className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-200"
                          loading="lazy"
                        />
                        {/* Shop Pill at bottom of image matching Image 2 */}
                        <div className="absolute bottom-0.5 left-0.5 right-0.5 z-10 bg-white/90 backdrop-blur-xs rounded px-1 py-0.5 flex items-center gap-0.5 shadow-2xs border border-black/5">
                          <span className="text-[6.5px] font-extrabold text-[#171329] truncate">
                            {item.shop}
                          </span>
                        </div>
                      </div>

                      {/* Name */}
                      <div className="font-bold text-[#171329] text-[9.5px] sm:text-[10.5px] leading-tight truncate px-0.5">
                        {item.name}
                      </div>

                      {/* Price Row */}
                      <div className="flex items-baseline gap-1 my-0.5 px-0.5">
                        <span className="text-[10.5px] sm:text-[11.5px] font-black text-[#171329]">
                          ₹{item.price}
                        </span>
                        {item.old && (
                          <span className="text-[7.5px] sm:text-[8px] text-gray-400 line-through font-medium">
                            {item.old}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Add Button */}
                    <div className="w-full">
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
                          className="w-full h-6 sm:h-6.5 rounded-lg bg-[#F5F3FF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white font-bold text-[9px] sm:text-[9.5px] border border-[#DDD6FE] hover:border-transparent transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                        >
                          <span>+ Add</span>
                        </button>
                      ) : (
                        <div className="flex items-center justify-between bg-[#6C2BD9] text-white rounded-lg h-6 sm:h-6.5 px-1.5 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => onRemove(item.name)}
                            className="w-4.5 h-4.5 flex items-center justify-center font-black text-xs hover:bg-black/15 rounded cursor-pointer"
                          >
                            −
                          </button>
                          <span className="font-extrabold text-[9px] sm:text-[9.5px]">{qty}</span>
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
                            className="w-4.5 h-4.5 flex items-center justify-center font-black text-xs hover:bg-black/15 rounded cursor-pointer"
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
