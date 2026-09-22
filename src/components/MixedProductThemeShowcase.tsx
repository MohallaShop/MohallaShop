import React, { useState, useRef } from "react";
import type { CartItem } from "@/types";

export type MixedProductThemeShowcaseProps = {
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onOpenProducts?: (params: { title?: string; subtitle?: string; category?: string; collection?: string }) => void;
  onViewAllDeals?: () => void;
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
];

export const MixedProductThemeShowcase: React.FC<MixedProductThemeShowcaseProps> = ({
  cartItems,
  onAdd,
  onRemove,
  onOpenProducts,
  onViewAllDeals,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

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
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8DFFF] p-3 sm:p-5 shadow-2xs my-3 animate-slide-up">
      {/* ─── SECTION HEADER ─── */}
      <div className="flex items-center justify-between mb-3 sm:mb-4 pb-2.5 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Number 04 Badge from screenshot */}
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6C2BD9] text-white font-extrabold flex items-center justify-center text-xs sm:text-sm shadow-xs shrink-0">
            04
          </div>
          <div>
            <h3 className="font-display font-black text-[#0F172A] text-sm sm:text-base md:text-lg leading-tight tracking-tight">
              Mixed Layout (Big Card + Small Cards)
            </h3>
            <p className="text-[10px] sm:text-xs text-[#64748B] mt-0.5 leading-none">
              Combination of a large featured product with smaller items
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Desktop Left/Right Navigation Arrows */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Scroll left"
              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full bg-[#F3E8FF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E9DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5">
                <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Scroll right"
              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full bg-[#F3E8FF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E9DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5">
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
            className="text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5 shrink-0"
          >
            <span>See all</span>
            <span>→</span>
          </button>
        </div>
      </div>

      {/* ─── HORIZONTALLY SCROLLABLE CAROUSEL (Scrollable to the left & right) ─── */}
      <div
        ref={scrollContainerRef}
        className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 pt-1 -mx-1 px-1"
        style={{ scrollbarWidth: "none" }}
      >
        {THEMED_PACKS.map((pack) => {
          const bigQty = getQty(pack.bigCard.name);
          const isBigFav = favorites.includes(pack.bigCard.name);

          return (
            <div
              key={pack.id}
              className="flex gap-3 sm:gap-4 flex-shrink-0 snap-start items-stretch max-w-[92vw] sm:max-w-none"
            >
              {/* ── 1. BIG CARD (Large Featured Item) ── */}
              <div
                className={`w-[270px] sm:w-[310px] md:w-[330px] rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden shadow-2xs border ${pack.bigCard.bgClass} ${pack.bigCard.borderClass}`}
              >
                <div>
                  {/* Top Bar: Discount Badge + Wishlist */}
                  <div className="flex items-center justify-between mb-2">
                    {pack.bigCard.off && (
                      <span className={`text-[9px] sm:text-[10px] font-black px-2.5 py-1 rounded-lg shadow-2xs ${pack.bigCard.badgeClass}`}>
                        {pack.bigCard.off}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(pack.bigCard.name, e)}
                      className="w-6 h-6 rounded-full bg-white/90 hover:bg-white text-gray-500 hover:text-red-500 flex items-center justify-center text-xs shadow-2xs transition-colors cursor-pointer"
                      title="Add to wishlist"
                    >
                      {isBigFav ? "❤️" : "♡"}
                    </button>
                  </div>

                  {/* Title & Subtitle */}
                  <h4 className="font-display font-extrabold text-[#0F172A] text-base sm:text-lg leading-tight mt-1">
                    {pack.bigCard.name}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-[#64748B] mt-1 leading-snug">
                    {pack.bigCard.subtitle}
                  </p>
                </div>

                {/* Hero Product Visual Display */}
                <div className="my-3 relative flex items-center justify-center h-32 sm:h-36">
                  <img
                    src={pack.bigCard.img}
                    alt={pack.bigCard.name}
                    className="max-h-full max-w-full object-contain drop-shadow-md hover:scale-105 transition-transform duration-200"
                    loading="lazy"
                  />
                </div>

                {/* Bottom Row: Price + Add to Cart Button */}
                <div>
                  <div className="flex items-baseline gap-1.5 mb-2.5">
                    <span className="text-base sm:text-lg font-black text-[#0F172A]">
                      ₹{pack.bigCard.price}
                    </span>
                    {pack.bigCard.old && (
                      <span className="text-xs text-[#94A3B8] line-through font-medium">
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
                      className="w-full py-2.5 px-4 rounded-xl bg-[#6C2BD9] hover:bg-[#5B21B6] text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                    >
                      <span>+ Add to Cart</span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-[#6C2BD9] text-white rounded-xl py-1 px-3 shadow-xs">
                      <button
                        type="button"
                        onClick={() => onRemove(pack.bigCard.name)}
                        className="w-7 h-7 flex items-center justify-center font-black text-sm hover:bg-black/15 rounded-lg active:scale-95 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="font-extrabold text-xs px-2">{bigQty} in cart</span>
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
                        className="w-7 h-7 flex items-center justify-center font-black text-sm hover:bg-black/15 rounded-lg active:scale-95 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* ── 2. SMALL CARDS (2x2 Grid) ── */}
              <div className="w-[250px] sm:w-[280px] md:w-[310px] grid grid-cols-2 gap-2 sm:gap-2.5">
                {pack.smallCards.map((item, idx) => {
                  const qty = getQty(item.name);
                  const isFav = favorites.includes(item.name);

                  return (
                    <div
                      key={idx}
                      className="bg-white rounded-2xl border border-[#E8DFFF] hover:border-[#6C2BD9]/50 p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all group"
                    >
                      <div>
                        {/* Top: Discount Pill + Wishlist Heart */}
                        <div className="flex items-center justify-between mb-1">
                          {item.off ? (
                            <span className="bg-[#6C2BD9] text-white text-[7.5px] sm:text-[8px] font-black px-1.5 py-0.5 rounded shadow-2xs">
                              {item.off}
                            </span>
                          ) : (
                            <span />
                          )}

                          <button
                            type="button"
                            onClick={(e) => toggleFavorite(item.name, e)}
                            className="w-5 h-5 rounded-full bg-white/90 hover:bg-white text-gray-400 hover:text-red-500 flex items-center justify-center text-[10px] transition-colors cursor-pointer"
                            title="Add to wishlist"
                          >
                            {isFav ? "❤️" : "♡"}
                          </button>
                        </div>

                        {/* Product Image */}
                        <div className="aspect-square w-full rounded-xl overflow-hidden bg-[#FAF8FF] mb-1.5 flex items-center justify-center p-1">
                          <img
                            src={item.img}
                            alt={item.name}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                            loading="lazy"
                          />
                        </div>

                        {/* Name */}
                        <div className="font-bold text-[#0F172A] text-[10.5px] sm:text-[11.5px] leading-tight truncate px-0.5">
                          {item.name}
                        </div>

                        {/* Price Row */}
                        <div className="flex items-baseline gap-1 mt-0.5 mb-2 px-0.5">
                          <span className="text-xs sm:text-[13px] font-black text-[#0F172A]">
                            ₹{item.price}
                          </span>
                          {item.old && (
                            <span className="text-[9px] text-gray-400 line-through font-medium">
                              {item.old}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Add Button */}
                      <div>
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
                            className="w-full py-1.5 px-2 rounded-lg bg-[#F5F3FF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white font-bold text-[10px] sm:text-[10.5px] border border-[#DDD6FE] hover:border-transparent transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95"
                          >
                            <span>+ Add</span>
                          </button>
                        ) : (
                          <div className="flex items-center justify-between bg-[#6C2BD9] text-white rounded-lg py-0.5 px-1.5">
                            <button
                              type="button"
                              onClick={() => onRemove(item.name)}
                              className="w-5 h-5 flex items-center justify-center font-black text-xs hover:bg-black/15 rounded cursor-pointer"
                            >
                              −
                            </button>
                            <span className="font-extrabold text-[10px]">{qty}</span>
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
                              className="w-5 h-5 flex items-center justify-center font-black text-xs hover:bg-black/15 rounded cursor-pointer"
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
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MixedProductThemeShowcase;
