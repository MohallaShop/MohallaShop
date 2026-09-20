import React, { useState, useMemo } from "react";
import type { CartItem } from "@/types";
import {
  COMBO_PRODUCTS,
  COMBO_CATEGORIES,
  type ComboCategory,
  type ComboProduct,
} from "@/data/combosData";
import CartIcon from "./CartIcon";

type ComboOffersPageProps = {
  cartItems: CartItem[];
  onAdd: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemove: (name: string) => void;
  onBack: () => void;
  onCartClick: () => void;
  onSelectShop?: (shopName: string) => void;
};

export default function ComboOffersPage({
  cartItems,
  onAdd,
  onRemove,
  onBack,
  onCartClick,
  onSelectShop,
}: ComboOffersPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<ComboCategory>("All Combos");
  const [searchQuery, setSearchQuery] = useState("");
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("mohallamart_combo_wishlist") || "[]");
    } catch {
      return [];
    }
  });

  const totalCartCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.qty || 0), 0);
  }, [cartItems]);

  const toggleWishlist = (comboId: string) => {
    setWishlist((prev) => {
      const next = prev.includes(comboId)
        ? prev.filter((id) => id !== comboId)
        : [...prev, comboId];
      try {
        localStorage.setItem("mohallamart_combo_wishlist", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const getComboQty = (comboName: string) => {
    const item = cartItems.find((c) => c.name === comboName);
    return item ? item.qty : 0;
  };

  const filteredCombos = useMemo(() => {
    return COMBO_PRODUCTS.filter((combo) => {
      if (selectedCategory !== "All Combos" && combo.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = combo.name.toLowerCase().includes(q);
        const matchesShop = combo.shop.toLowerCase().includes(q);
        const matchesItems = combo.items.some((it) => it.toLowerCase().includes(q));
        if (!matchesName && !matchesShop && !matchesItems) return false;
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="w-full min-h-[85vh] animate-fade-in pb-16">
      {/* ─── 1. MOBILE-FRIENDLY COMPACT TOP BAR ─── */}
      <div className="flex items-center justify-between gap-3 mb-3 sm:mb-4 bg-white/80 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border border-[#E8DFFF] shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#F3EDFF] hover:bg-[#E9DFFF] text-[#6C2BD9] flex items-center justify-center font-bold transition-all active:scale-95 border border-[#E8DFFF] cursor-pointer"
            title="Go back"
            aria-label="Go back"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
              <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div>
            <h1 className="font-display font-black text-sm sm:text-base text-[#171329] leading-tight flex items-center gap-1.5">
              <span>Combo Offers</span>
              <span className="text-[10px] sm:text-xs bg-[#6C2BD9] text-white font-bold px-2 py-0.5 rounded-full shadow-2xs">
                Special Bundles
              </span>
            </h1>
            <p className="text-[10px] sm:text-[11px] text-[#6B6580]">
              Save more with everyday grocery bundles
            </p>
          </div>
        </div>

        {/* Right Cart Pill */}
        <button
          type="button"
          onClick={onCartClick}
          className="relative flex items-center gap-1.5 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white px-3 py-1.5 rounded-xl font-bold text-xs shadow-xs transition-transform active:scale-95 cursor-pointer flex-shrink-0"
          title="View cart"
        >
          <CartIcon className="w-4 h-4 text-white" />
          <span className="hidden sm:inline">Cart</span>
          {totalCartCount > 0 && (
            <span className="bg-white text-[#6C2BD9] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center leading-none">
              {totalCartCount}
            </span>
          )}
        </button>
      </div>

      {/* ─── 2. HERO POSTER BANNER ─── */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#FFF4E5] via-[#FFF9F0] to-[#FDE8D0] border border-[#FDE68A] p-3.5 sm:p-5 mb-4 relative overflow-hidden shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="z-10 max-w-full sm:max-w-[62%] text-left">
          <div className="inline-flex items-center gap-1.5 bg-[#9A3412]/10 text-[#9A3412] font-black text-[9px] sm:text-[10.5px] px-2.5 py-0.5 rounded-full mb-1.5 border border-[#9A3412]/20">
            <span>⚡ LIMITED TIME VALUE PACKS</span>
          </div>
          <h2 className="font-display font-black text-[#5C1D06] text-base sm:text-xl md:text-2xl leading-tight">
            Save More with Combo Offers
          </h2>
          <p className="text-[11px] sm:text-[13px] text-[#9A3412] mt-1 mb-3 leading-relaxed">
            Get more, pay less. Enjoy handpicked bundles of atta, dairy, oil, vegetables, and tea-time snacks delivered fresh in 15–25 minutes.
          </p>

          <div className="flex items-center gap-3 text-[10px] sm:text-xs text-[#7C2D12] font-bold">
            <span className="flex items-center gap-1">
              <span className="text-emerald-600">✓</span> Free doorstep delivery
            </span>
            <span className="flex items-center gap-1">
              <span className="text-emerald-600">✓</span> 100% Genuine brands
            </span>
          </div>
        </div>

        {/* Hero Visual Right */}
        <div className="relative flex items-center justify-center flex-shrink-0 w-full sm:w-auto">
          {/* Starburst Badge */}
          <div className="absolute -top-2 -left-2 sm:-top-3 sm:-left-3 z-20 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#EF4444] text-white flex flex-col items-center justify-center text-center font-black shadow-md border-2 border-dashed border-white animate-bounce-subtle">
            <span className="text-[7px] leading-tight">UP TO</span>
            <span className="text-[11px] sm:text-[13px] leading-none">30%</span>
            <span className="text-[7px] leading-tight">OFF</span>
          </div>
          <div className="w-48 sm:w-56 h-32 sm:h-36 rounded-2xl overflow-hidden shadow-md bg-white border border-[#FDE68A]/60 p-1 flex items-center justify-center">
            <img
              src="/images/combo-basket.jpg"
              alt="Combo Offers"
              className="w-full h-full object-cover rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* ─── 3. SEARCH & CATEGORY FILTER TABS ─── */}
      <div className="space-y-2.5 mb-4">
        {/* Quick Search */}
        <div className="relative w-full max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search combo packages, atta, oil, tea..."
            className="w-full bg-white border border-[#E8DFFF] focus:border-[#6C2BD9] rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-[#171329] placeholder:text-[#8E88A8] outline-none shadow-2xs transition-all"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8E88A8] text-xs">
            🔍
          </span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold w-5 h-5 flex items-center justify-center"
            >
              ✕
            </button>
          )}
        </div>

        {/* Categories Bar */}
        <div
          className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mx-1 px-1 scroll-smooth"
          style={{ scrollbarWidth: "none" }}
        >
          {COMBO_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.label;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => setSelectedCategory(cat.label)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all cursor-pointer flex-shrink-0 active:scale-95 shadow-2xs ${
                  isActive
                    ? "bg-[#6C2BD9] text-white shadow-sm shadow-[#6C2BD9]/20"
                    : "bg-white hover:bg-[#F3EDFF] text-[#6B6580] hover:text-[#6C2BD9] border border-[#E8DFFF]"
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── 4. COMBO PRODUCTS GRID ─── */}
      {filteredCombos.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E8DFFF] p-8 text-center max-w-md mx-auto my-6 shadow-xs">
          <div className="text-4xl mb-2">🧺</div>
          <h3 className="font-display font-extrabold text-[#171329] text-sm sm:text-base mb-1">
            No Combos Found
          </h3>
          <p className="text-xs text-[#6B6580] mb-4">
            No combo packages match your current search or category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All Combos");
              setSearchQuery("");
            }}
            className="bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4">
          {filteredCombos.map((combo) => {
            const qty = getComboQty(combo.name);
            const isFav = wishlist.includes(combo.id);

            return (
              <div
                key={combo.id}
                className="bg-white rounded-2xl border border-[#E8DFFF] hover:border-[#6C2BD9]/50 p-3 sm:p-3.5 flex flex-col justify-between shadow-2xs hover-lift transition-all group"
              >
                <div>
                  {/* Top Image + Badges Container */}
                  <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-[#F8F5FF] mb-2.5 border border-[#E8DFFF]/70">
                    <img
                      src={combo.img}
                      alt={combo.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Discount Badge Left */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1 items-start z-10">
                      <span className="bg-[#6C2BD9] text-white text-[9px] font-black px-2 py-0.5 rounded-md shadow-xs leading-none">
                        {combo.discount}
                      </span>
                      <span className="bg-amber-500 text-white text-[8px] font-extrabold px-1.5 py-0.5 rounded shadow-2xs leading-none">
                        {combo.badge}
                      </span>
                    </div>

                    {/* Wishlist Heart Right */}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(combo.id)}
                      className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-2xs transition-transform active:scale-90 cursor-pointer z-10 ${
                        isFav
                          ? "bg-rose-50 text-rose-600 border border-rose-200"
                          : "bg-white/90 hover:bg-white text-gray-400 hover:text-rose-500"
                      }`}
                      title={isFav ? "Remove from wishlist" : "Add to wishlist"}
                      aria-label="Toggle wishlist"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill={isFav ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth={2}
                        className="w-3.5 h-3.5"
                      >
                        <path
                          d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    {/* Delivery Time & Rating Pill Bottom */}
                    <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[9px] text-white font-bold">
                      <span className="bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-full flex items-center gap-1 leading-none">
                        ⚡ {combo.deliveryTime}
                      </span>
                      <span className="bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-full flex items-center gap-1 leading-none text-amber-300">
                        ★ {combo.rating} ({combo.ratingCount})
                      </span>
                    </div>
                  </div>

                  {/* Shop Name Header */}
                  <div className="flex items-center justify-between text-[10px] text-[#6B6580] mb-1">
                    <button
                      type="button"
                      onClick={() => onSelectShop && onSelectShop(combo.shop)}
                      className="font-bold text-[#6C2BD9] hover:underline flex items-center gap-1 truncate text-left cursor-pointer"
                    >
                      <span>🏪 {combo.shop}</span>
                    </button>
                    <span className="bg-[#E9DFFF] text-[#6C2BD9] text-[9px] font-bold px-1.5 py-0.2 rounded">
                      {combo.unit}
                    </span>
                  </div>

                  {/* Combo Name */}
                  <h3 className="font-display font-black text-xs sm:text-sm text-[#171329] leading-snug line-clamp-2 mb-1.5">
                    {combo.name}
                  </h3>

                  {/* Included Items Box */}
                  <div className="bg-[#F8F5FF] border border-[#E8DFFF] rounded-xl p-2 mb-3">
                    <div className="text-[9px] font-extrabold text-[#6C2BD9] uppercase tracking-wider mb-1 flex items-center gap-1">
                      <span>📦 Pack Contents ({combo.items.length} items):</span>
                    </div>
                    <ul className="space-y-0.5">
                      {combo.items.map((it, i) => (
                        <li key={i} className="text-[10px] sm:text-[10.5px] text-[#423D53] flex items-start gap-1">
                          <span className="text-[#6C2BD9] font-bold leading-none mt-0.5">•</span>
                          <span className="truncate">{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Bottom Row: Pricing & Working Add/Quantity Controls */}
                <div className="pt-2 border-t border-[#F0EEFF] flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display font-black text-sm sm:text-base text-[#171329]">
                        ₹{combo.price}
                      </span>
                      {combo.mrp && (
                        <span className="text-[10px] text-gray-400 line-through">
                          ₹{combo.mrp}
                        </span>
                      )}
                    </div>
                    <div className="text-[8.5px] font-bold text-[#16A34A] leading-none">
                      Save ₹{combo.mrp - combo.price}
                    </div>
                  </div>

                  {/* Add / Qty Control */}
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={(e) =>
                        onAdd(
                          {
                            name: combo.name,
                            price: combo.price,
                            mrp: combo.mrp,
                            shop: combo.shop,
                            emoji: combo.emoji,
                            img: combo.img,
                            unit: combo.unit,
                          },
                          e
                        )
                      }
                      className="bg-[#6C2BD9] hover:bg-[#5B21B6] text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer flex items-center gap-1"
                    >
                      <span>Add Combo</span>
                      <span className="text-sm leading-none">+</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 bg-[#F3EDFF] border border-[#E8DFFF] rounded-xl px-1.5 py-0.5 shadow-2xs">
                      <button
                        type="button"
                        onClick={() => onRemove(combo.name)}
                        className="w-6 h-6 rounded-lg bg-white text-[#6C2BD9] hover:bg-rose-50 hover:text-rose-600 font-black text-sm flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                        title="Decrease"
                      >
                        –
                      </button>
                      <span className="font-black text-xs text-[#171329] min-w-[14px] text-center">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={(e) =>
                          onAdd(
                            {
                              name: combo.name,
                              price: combo.price,
                              mrp: combo.mrp,
                              shop: combo.shop,
                              emoji: combo.emoji,
                              img: combo.img,
                              unit: combo.unit,
                            },
                            e
                          )
                        }
                        className="w-6 h-6 rounded-lg bg-[#6C2BD9] text-white hover:bg-[#5B21B6] font-black text-sm flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                        title="Increase"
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
      )}
    </div>
  );
}
