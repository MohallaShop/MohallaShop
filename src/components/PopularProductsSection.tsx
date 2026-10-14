import React, { useState, useRef } from "react";
import type { CartItem } from "@/types";
import { matchesCategory } from "@/data/mockData";

export type PopularProductsSectionProps = {
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onOpenProducts?: (params: { title?: string; subtitle?: string; category?: string; collection?: string }) => void;
  onViewAllDeals?: () => void;
  categoryLabel?: string;
};

type PopularProduct = {
  name: string;
  price: number;
  old?: string;
  off: string;
  shop: string;
  img: string;
  emoji?: string;
};

const POPULAR_ITEMS: PopularProduct[] = [
  {
    name: "Amul Milk 1L",
    price: 64,
    old: "₹76",
    off: "22% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1634141510639-d691d86f47be.jpg",
    emoji: "🥛",
  },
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
    name: "Aashirvaad Atta 5kg",
    price: 285,
    old: "₹340",
    off: "18% OFF",
    shop: "Ramesh Kirana",
    img: "/images/1610725664285-7c57e6eeac3f.jpg",
    emoji: "🌾",
  },
  {
    name: "Tomato 1kg",
    price: 32,
    old: "₹42",
    off: "25% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1582284540020-8acbe03f4924.jpg",
    emoji: "🍅",
  },
  {
    name: "Maggi 280g Pack",
    price: 52,
    old: "₹62",
    off: "15% OFF",
    shop: "Ramesh Kirana",
    img: "/images/maggi.jpg",
    emoji: "🍜",
  },
  {
    name: "Mustard Oil 1L",
    price: 158,
    old: "₹190",
    off: "20% OFF",
    shop: "Ramesh Kirana",
    img: "/images/1654245201134-49f7e8115817.jpg",
    emoji: "🫙",
  },
  {
    name: "Fresh Malai Paneer 200g",
    price: 85,
    old: "₹98",
    off: "12% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1631452180519-c014fe946bc7.jpg",
    emoji: "🧀",
  },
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
    name: "Potato 1kg",
    price: 25,
    old: "₹30",
    off: "16% OFF",
    shop: "Fresh Bazaar",
    img: "/images/1590165482129-1b8b27698780.jpg",
    emoji: "🥔",
  },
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
    name: "Vitamin C 60 tabs",
    price: 219,
    old: "₹280",
    off: "21% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1550572017-4fcdbb59cc32.jpg",
    emoji: "🍊",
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
    name: "Face Mask 50 pcs",
    price: 129,
    old: "₹160",
    off: "19% OFF",
    shop: "MedPlus Pharmacy",
    img: "/images/1609501676725-7186f017a4b7.jpg",
    emoji: "😷",
  },
];

export const PopularProductsSection: React.FC<PopularProductsSectionProps> = ({
  cartItems,
  onAdd,
  onRemove,
  onOpenProducts,
  onViewAllDeals,
  categoryLabel,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  const cleanCat = categoryLabel?.replace(/\n/g, " ").trim().toLowerCase() || "";
  const isFiltered = Boolean(cleanCat && !cleanCat.includes("all"));

  const filteredItems = isFiltered
    ? POPULAR_ITEMS.filter((item) => matchesCategory(cleanCat, item))
    : POPULAR_ITEMS;

  if (filteredItems.length === 0) {
    return null;
  }

  const toggleFavorite = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const getQty = (name: string) => cartItems.find((i) => i.name === name)?.qty || 0;

  const scroll = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: dir === "right" ? 340 : -340,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="space-y-3.5 my-3 animate-slide-up">
      {/* ─── 1. MONSOON ESSENTIALS BANNER (From Screenshot 2) ─── */}
      <div
        onClick={() =>
          onOpenProducts
            ? onOpenProducts({
                title: "Monsoon Essentials",
                subtitle: "Stay prepared this season with rainy day essentials",
                collection: "seasonal",
              })
            : onViewAllDeals?.()
        }
        className="rounded-2xl bg-gradient-to-r from-[#DCEEFF] via-[#BAE6FD] to-[#E2F1FF] border border-[#BAE6FD] p-3.5 sm:p-5 relative overflow-hidden flex items-center justify-between shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
      >
        <div className="z-10 max-w-[65%]">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="w-5 h-5 rounded-full bg-[#0284C7] text-white flex items-center justify-center text-[10px]">
              ☔
            </span>
            <span className="font-bold text-xs text-[#0369A1] tracking-tight">
              Monsoon Essentials
            </span>
          </div>
          <h3 className="font-display font-black text-[#0F172A] text-sm sm:text-lg leading-tight">
            Stay Prepared This Season
          </h3>
          <p className="text-[10px] sm:text-xs text-[#0369A1] font-medium mt-0.5 mb-2.5">
            Umbrellas, hot beverages, snacks & rainy day essentials
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onOpenProducts) {
                onOpenProducts({
                  title: "Monsoon Essentials",
                  subtitle: "Rainy day essentials from neighborhood shops",
                  collection: "seasonal",
                });
              } else {
                onViewAllDeals?.();
              }
            }}
            className="bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-[10px] sm:text-[11px] font-extrabold px-4 py-1.5 sm:py-2 rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer active:scale-95"
          >
            <span>Shop Now</span>
            <span>→</span>
          </button>
        </div>

        {/* Right Side Visual Text / Badge */}
        <div className="flex flex-col items-end justify-center z-10 pr-1 sm:pr-4">
          <div className="font-black text-right text-xs sm:text-base md:text-lg text-[#0369A1] leading-tight tracking-tight uppercase">
            Rain<br />Ready<br /><span className="text-[#0284C7]">Always</span>
          </div>
          <span className="text-2xl sm:text-4xl mt-1 drop-shadow-sm group-hover:scale-110 transition-transform">
            ☂️
          </span>
        </div>
      </div>

      {/* ─── 2. POPULAR PRODUCTS CAROUSEL (Seamless Section Without Box) ─── */}
      <div className="space-y-2 pt-1 pb-1">
        {/* Header */}
        <div className="flex items-center justify-between mb-1.5 pb-1.5 border-b border-gray-100/80">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm shadow-2xs border border-amber-200">
              ⭐
            </div>
            <div>
              <h3 className="font-display font-black text-[#0F172A] text-sm sm:text-base leading-tight tracking-tight">
                Popular Products
              </h3>
              <p className="text-[10px] sm:text-xs text-[#64748B] mt-0.5 leading-none">
                Fresh essentials at great prices
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Desktop Left/Right Navigation Arrows */}
            <div className="hidden sm:flex items-center gap-1">
              <button
                type="button"
                onClick={() => scroll("left")}
                aria-label="Scroll left"
                className="w-7 h-7 flex items-center justify-center rounded-full bg-[#F3E8FF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E9DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5">
                  <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => scroll("right")}
                aria-label="Scroll right"
                className="w-7 h-7 flex items-center justify-center rounded-full bg-[#F3E8FF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white border border-[#E9DFFF] transition-all shadow-2xs active:scale-95 cursor-pointer"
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
                      title: "Popular Products",
                      subtitle: "Fresh essentials at great prices",
                      collection: "popular",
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

        {/* Horizontally Scrollable Row */}
        <div
          ref={scrollRef}
          className="flex gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 pt-1 -mx-1 px-1"
          style={{ scrollbarWidth: "none" }}
        >
          {filteredItems.map((item, idx) => {
            const qty = getQty(item.name);
            const isFav = favorites.includes(item.name);

            return (
              <div
                key={idx}
                className="w-[130px] sm:w-[145px] md:w-[160px] flex-shrink-0 snap-start bg-white rounded-2xl border border-slate-100 hover:border-[#6C2BD9]/40 p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all group"
              >
                <div>
                  {/* Top: Discount Tag + Heart Icon */}
                  <div className="flex items-center justify-between mb-1">
                    {item.off && (
                      <span className="bg-[#6C2BD9] text-white text-[7.5px] sm:text-[8px] font-black px-1.5 py-0.5 rounded shadow-2xs">
                        {item.off}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(item.name, e)}
                      className="w-5 h-5 rounded-full bg-white/90 hover:bg-white text-gray-400 hover:text-red-500 flex items-center justify-center text-[10px] transition-colors cursor-pointer ml-auto"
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

                  {/* Title */}
                  <div className="font-bold text-[#0F172A] text-[11px] sm:text-xs leading-tight truncate px-0.5">
                    {item.name}
                  </div>

                  {/* Shop Name Tag Badge (Requested by user) */}
                  {item.shop && (
                    <div className="mt-1 flex items-center gap-1 text-[8.5px] sm:text-[9.5px] font-bold text-[#6C2BD9] bg-[#F5F3FF] px-1.5 py-0.5 rounded-md w-fit max-w-full truncate border border-[#EDE9FE]">
                      <span className="text-[9px]">🏪</span>
                      <span className="truncate">{item.shop}</span>
                    </div>
                  )}

                  {/* Price Row */}
                  <div className="flex items-baseline gap-1 mt-1 mb-2 px-0.5">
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

                {/* Add Button (Brand Theme, slightly bigger) */}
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
                      className="w-full py-1.5 sm:py-2 px-2.5 rounded-xl bg-[#F5F3FF] hover:bg-[#6C2BD9] text-[#6C2BD9] hover:text-white font-extrabold text-xs border border-[#DDD6FE] hover:border-transparent transition-all flex items-center justify-center gap-1 cursor-pointer active:scale-95 shadow-2xs"
                    >
                      <span>+ Add</span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-[#6C2BD9] text-white rounded-xl py-1 px-2 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => onRemove(item.name)}
                        className="w-5 h-5 flex items-center justify-center font-black text-xs hover:bg-black/15 rounded cursor-pointer"
                      >
                        −
                      </button>
                      <span className="font-extrabold text-[11px]">{qty}</span>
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
    </div>
  );
};

export default PopularProductsSection;
