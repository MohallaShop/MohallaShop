import React from "react";
import type { CartItem, ProductItem } from "@/types";
import { matchesCategory } from "@/data/mockData";
import { getProductTheme } from "@/lib/productThemes";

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
            const theme = getProductTheme(p.name, categoryName);

            return (
              <div
                key={`${p.name}-${idx}`}
                className={`${theme.cardBg} rounded-xl sm:rounded-2xl border ${theme.border} hover:border-[#6C2BD9]/50 p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs hover-lift transition-all relative group`}
              >
                {/* Product Image & Badges */}
                <div
                  className={`relative w-full aspect-square rounded-lg sm:rounded-xl overflow-hidden ${theme.bg} flex items-center justify-center border border-black/5 mb-1.5`}
                >
                  {p.off && (
                    <span className="absolute top-1 left-1 z-10 bg-[#6C2BD9] text-white text-[7.5px] sm:text-[8.5px] font-black px-1.5 py-0.2 rounded leading-none shadow-2xs">
                      {p.off}
                    </span>
                  )}

                  <img
                    src={p.img || "/images/maggi.jpg"}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = "/images/1582284540020-8acbe03f4924.jpg";
                    }}
                  />
                </div>

                {/* Info & Price */}
                <div className="flex flex-col gap-0.5 flex-1 justify-between">
                  <div>
                    <h3 className="font-display font-black text-[#171329] text-[11px] sm:text-xs leading-tight line-clamp-2">
                      {p.name}
                    </h3>
                    <div className="text-[8.5px] sm:text-[9.5px] text-[#6B6580] truncate mt-0.5">
                      {p.qty || p.unit || "1 unit"} {p.shop ? `· ${p.shop}` : ""}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1.5 mt-auto">
                    <div>
                      <span className="font-display font-black text-xs sm:text-sm text-[#171329]">
                        ₹{p.price}
                      </span>
                      {p.mrp && p.mrp > p.price && (
                        <span className="text-[9px] text-[#8E87A8] line-through ml-1">
                          ₹{p.mrp}
                        </span>
                      )}
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={(e) =>
                          onAddToCart(
                            {
                              name: p.name,
                              price: p.price,
                              shop: p.shop || "MohallaMart Partner",
                              emoji: p.emoji || "🛍️",
                              img: p.img || "/images/maggi.jpg",
                            },
                            e
                          )
                        }
                        className="bg-white border border-[#E8DFFF] hover:border-[#6C2BD9] text-[#6C2BD9] hover:bg-[#6C2BD9] hover:text-white px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg text-[10px] sm:text-[11px] font-bold shadow-2xs transition-all cursor-pointer flex items-center gap-0.5"
                      >
                        <span>+</span>
                        <span>Add</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 bg-[#6C2BD9] text-white rounded-lg px-1.5 py-0.5 text-[10px] font-bold">
                        <button
                          type="button"
                          onClick={() => onRemoveFromCart(p.name)}
                          className="hover:opacity-80 px-0.5 cursor-pointer font-bold leading-none"
                        >
                          −
                        </button>
                        <span className="px-0.5 font-black leading-none">{qty}</span>
                        <button
                          type="button"
                          onClick={(e) =>
                            onAddToCart(
                              {
                                name: p.name,
                                price: p.price,
                                shop: p.shop || "MohallaMart Partner",
                                emoji: p.emoji || "🛍️",
                                img: p.img || "/images/maggi.jpg",
                              },
                              e
                            )
                          }
                          className="hover:opacity-80 px-0.5 cursor-pointer font-bold leading-none"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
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
