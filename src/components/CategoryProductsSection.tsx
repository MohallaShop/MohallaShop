import React, { useState } from "react";
import type { CartItem, ProductItem } from "@/types";
import { matchesCategory } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";
import ShopInfoPill from "./ShopInfoPill";
import AddToCartButton from "./AddToCartButton";

type CategoryProductsSectionProps = {
  categoryName: string;
  categoryLabel: string;
  products: ProductItem[];
  cartItems: CartItem[];
  onAddToCart: (item: Omit<CartItem, "qty">, event?: React.MouseEvent) => void;
  onRemoveFromCart: (name: string) => void;
  onResetCategory?: () => void;
};

export default function CategoryProductsSection({
  categoryName,
  categoryLabel,
  products,
  cartItems,
  onAddToCart,
  onRemoveFromCart,
  onResetCategory,
}: CategoryProductsSectionProps) {
  const [favorites, setFavorites] = useState<string[]>([]);

  const toggleFav = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const getQty = (name: string) =>
    cartItems.find((i) => i.name === name)?.qty || 0;

  const matchedProducts = products.filter((p) =>
    matchesCategory(categoryLabel, p)
  );

  return (
    <section className="animate-fade-in space-y-3 pt-2">
      {/* SECTION HEADER */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-[#E9DFFF] text-[#6C2BD9] flex items-center justify-center text-xs sm:text-sm shadow-2xs">
            🛍️
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h2 className="font-display font-black text-[#171329] text-[13px] sm:text-[15px] md:text-base leading-tight tracking-tight">
                {categoryName} Products
              </h2>
              <span className="text-[9px] sm:text-[10px] font-black text-[#6C2BD9] bg-[#E9DFFF] px-2 py-0.5 rounded-full">
                {matchedProducts.length} items
              </span>
            </div>
            <p className="text-[8.5px] sm:text-[9.5px] text-[#6B6580] leading-none mt-0.5">
              Available from verified nearby stores
            </p>
          </div>
        </div>

        {onResetCategory && (
          <button
            type="button"
            onClick={onResetCategory}
            className="text-[10.5px] sm:text-xs text-[#6C2BD9] font-black hover:underline cursor-pointer flex items-center gap-0.5"
          >
            <span>Show all categories</span>
            <span>✕</span>
          </button>
        )}
      </div>

      {/* PRODUCTS GRID */}
      {matchedProducts.length > 0 ? (
        <div className="grid grid-cols-2 min-[480px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-2.5 md:gap-3">
          {matchedProducts.map((p, idx) => {
            const qty = getQty(p.name);
            const isFav = favorites.includes(p.name);
            const theme = getProductTheme(p.name, categoryName);
            const oldPriceDisplay =
              p.mrp && p.mrp > p.price
                ? `₹${p.mrp}`
                : p.old_price && p.old_price > p.price
                ? `₹${p.old_price}`
                : (p as any).old || null;

            return (
              <div
                key={`${p.name}-${idx}`}
                className={`flex w-full flex-col justify-between ${theme.cardBg} rounded-xl sm:rounded-2xl border ${theme.border} hover:border-[#6C2BD9]/50 p-1.5 sm:p-2 md:p-2.5 hover-lift shadow-2xs group transition-all`}
              >
                <div>
                  {/* Image Container with Badges & Shop Pill Overlay */}
                  <div
                    className={`relative rounded-lg sm:rounded-xl overflow-hidden aspect-square ${theme.bg} mb-1 sm:mb-1.5 border border-black/5 flex items-center justify-center`}
                  >
                    {/* Discount Badge */}
                    {p.off && (
                      <span className="absolute top-1 left-1 z-10 bg-[#6C2BD9] text-white text-[7px] sm:text-[8px] font-black px-1.5 py-0.5 rounded leading-none shadow-xs">
                        {p.off}
                      </span>
                    )}

                    {/* Wishlist Heart */}
                    <button
                      type="button"
                      onClick={(e) => toggleFav(p.name, e)}
                      className="absolute top-1 right-1 z-10 w-5 h-5 rounded-full bg-white/90 hover:bg-white text-gray-500 hover:text-red-500 flex items-center justify-center text-[9px] shadow-2xs transition-colors cursor-pointer"
                      title="Add to wishlist"
                    >
                      {isFav ? "❤️" : "♡"}
                    </button>

                    {/* Product Photo */}
                    <img
                      src={p.img || "/images/maggi.jpg"}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          "/images/1582284540020-8acbe03f4924.jpg";
                      }}
                    />

                    {/* Shop Info Overlay Pill with Shop DP, Name and Distance */}
                    <ShopInfoPill
                      shopName={p.shop || "MohallaMart Partner"}
                      dist={(p as any).dist || "0.4 km"}
                    />
                  </div>

                  {/* Product Name */}
                  <div className="font-bold text-[#171329] text-[10px] sm:text-[11.5px] lg:text-[12px] leading-tight truncate px-0.5">
                    {p.name}
                  </div>

                  {/* Price Row */}
                  <div className="flex items-baseline gap-1 mt-0.5 mb-1.5 px-0.5">
                    <span className="text-[11px] sm:text-[12px] lg:text-[13px] font-black text-[#171329]">
                      ₹{p.price}
                    </span>
                    {oldPriceDisplay && (
                      <span className="text-[8px] sm:text-[9px] text-gray-400 line-through font-medium">
                        {oldPriceDisplay}
                      </span>
                    )}
                  </div>
                </div>

                {/* Add Button */}
                <div className="w-full">
                  <AddToCartButton
                    cartQty={qty}
                    size="sm"
                    className="h-6.5 sm:h-7.5 text-[9.5px] sm:text-[10.5px] px-1 font-bold rounded-lg sm:rounded-xl"
                    onAdd={(e) =>
                      onAddToCart(
                        {
                          name: p.name,
                          price: p.price,
                          shop: p.shop || "MohallaMart Partner",
                          emoji: p.emoji || "🛍️",
                          img: p.img || "/images/maggi.jpg",
                          mrp: p.mrp,
                          unit: p.unit || p.qty,
                        },
                        e
                      )
                    }
                    onRemove={() => onRemoveFromCart(p.name)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-10 bg-white rounded-2xl border border-[#E8DFFF] p-6 space-y-2">
          <div className="text-3xl">🔍</div>
          <p className="font-bold text-[#171329] text-sm">
            No products found in this category
          </p>
          <p className="text-xs text-[#6B6580]">
            Try checking other categories or reset to view all items.
          </p>
          {onResetCategory && (
            <button
              type="button"
              onClick={onResetCategory}
              className="mt-2 inline-flex items-center gap-1 px-4 py-1.5 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <span>View All Categories</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
