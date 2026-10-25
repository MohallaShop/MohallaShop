import { useState, useMemo } from "react";
import CartIcon from "./CartIcon";
import type { ProductItem } from "@/types";
import { ALL_SEARCH_PRODUCTS, matchesCategory } from "@/data/mockData";

type CategoriesPageProps = {
  onBack: () => void;
  onSelectCategory: (categoryName: string) => void;
  onSelectCategoryTile?: (item: CategoryGridItem) => void;
  onSelectProduct?: (product: ProductItem) => void;
  onCartClick: () => void;
  cartCount: number;
};

export type CategoryGridItem = {
  id: string;
  name: string;
  cleanQuery: string;
  image: string;
  badge?: string;
  popularItem?: string;
};

// 16 Exact Reference Categories matching Style 1 (Blinkit/Zepto 4-column "shop by category")
const REFERENCE_CATEGORIES: CategoryGridItem[] = [
  {
    id: "fruits-veg",
    name: "fruits &\nvegetables",
    cleanQuery: "fruits & vegetables",
    image: "/categories/fruits-veg.jpg",
    popularItem: "Bananas & Tomatoes",
  },
  {
    id: "dairy-breakfast",
    name: "dairy &\nbreakfast",
    cleanQuery: "dairy & breakfast",
    image: "/categories/dairy-milk.jpg",
    popularItem: "Amul Milk & Bread",
  },
  {
    id: "cold-drinks-juices",
    name: "cold drinks\n& juices",
    cleanQuery: "cold drinks & juices",
    image: "/categories/snacks-drinks.jpg",
    popularItem: "Coke, Pepsi & Juices",
  },
  {
    id: "snacks-munchies",
    name: "snacks &\nmunchies",
    cleanQuery: "snacks & munchies",
    image: "/images/1546173159-315724a31696.jpg",
    popularItem: "Lays Chips & Kurkure",
  },
  {
    id: "grocery-staples",
    name: "grocery &\nstaples",
    cleanQuery: "grocery & staples",
    image: "/categories/atta-rice-dal.jpg",
    popularItem: "Aashirvaad Atta & Rice",
  },
  {
    id: "tea-coffee",
    name: "tea, coffee &\nhealth drinks",
    cleanQuery: "tea, coffee & health drinks",
    image: "/images/1544787219-7f47ccb76574.jpg",
    popularItem: "Tata Tea & Bournvita",
  },
  {
    id: "bakery-biscuits",
    name: "bakery &\nbiscuits",
    cleanQuery: "bakery & biscuits",
    image: "/categories/bakery-bread.jpg",
    popularItem: "Brown Bread & Rusks",
  },
  {
    id: "sweet-tooth",
    name: "sweet\ntooth",
    cleanQuery: "sweet tooth",
    image: "/images/1587049352846-4a222e784d38.jpg",
    popularItem: "Chocolates & Ice Cream",
  },
  {
    id: "oil-masala",
    name: "oil, ghee &\nmasala",
    cleanQuery: "oil masala",
    image: "/categories/oil-masala.jpg",
    popularItem: "Fortune Oil & Ghee",
  },
  {
    id: "pharmacy",
    name: "medicines &\nwellness",
    cleanQuery: "pharmacy",
    image: "/categories/medicines.jpg",
    popularItem: "Pain Relief & First Aid",
  },
];

export default function CategoriesPage({
  onBack,
  onSelectCategory,
  onSelectCategoryTile,
  onSelectProduct,
  onCartClick,
  cartCount,
}: CategoriesPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    REFERENCE_CATEGORIES[0]?.id || "",
  );

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return REFERENCE_CATEGORIES;
    const q = searchQuery.toLowerCase().trim();
    return REFERENCE_CATEGORIES.filter(
      (c) =>
        c.name.toLowerCase().replace(/\n/g, " ").includes(q) ||
        c.cleanQuery.toLowerCase().includes(q) ||
        (c.popularItem && c.popularItem.toLowerCase().includes(q)),
    );
  }, [searchQuery]);

  // When searching, auto-select first match
  const activeCategory =
    filteredCategories.find((c) => c.id === activeCategoryId) ||
    filteredCategories[0] ||
    REFERENCE_CATEGORIES[0];

  const categoryProducts = useMemo(() => {
    if (!activeCategory) return [];
    const q = searchQuery.trim().toLowerCase();
    return ALL_SEARCH_PRODUCTS.filter((p) => {
      if (!matchesCategory(activeCategory.cleanQuery, p)) return false;
      if (q) {
        const text = `${p.name} ${p.shop || ""}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    }).slice(0, 40);
  }, [activeCategory, searchQuery]);

  const handleCategoryClick = (cat: CategoryGridItem) => {
    setActiveCategoryId(cat.id);
    if (onSelectCategory) onSelectCategory(cat.cleanQuery);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in pb-4 sm:pb-6 pt-1">
      {/* ─── 1. TOP HEADER BAR ─── */}
      <div className="flex items-center justify-between gap-3 mb-3 px-1 sm:px-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 rounded-xl bg-white border border-[#E8DFFF] flex items-center justify-center text-[#6C2BD9] hover:bg-[#F3EDFF] transition-colors cursor-pointer"
            aria-label="Go back"
          >
            ←
          </button>
          <div>
            <h1 className="font-sans font-black text-lg sm:text-2xl text-[#111827] tracking-tight lowercase leading-tight">
              shop by category
            </h1>
            <p className="text-[10px] sm:text-xs text-[#6B6580]">
              Instant delivery from neighborhood stores
            </p>
          </div>
        </div>

        {/* Right Cart Pill */}
        <button
          type="button"
          onClick={onCartClick}
          className="relative flex items-center gap-1.5 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white px-3 py-1.5 rounded-xl font-bold text-xs shadow-xs transition-transform active:scale-95 cursor-pointer flex-shrink-0 border border-[#5B21B6]"
          title="View cart"
        >
          <CartIcon className="w-4 h-4 text-white" />
          <span className="hidden sm:inline">Cart</span>
          {cartCount > 0 && (
            <span className="bg-white text-[#6C2BD9] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center leading-none">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* ─── 2. SEARCH CATEGORIES ─── */}
      <div className="mb-4 px-1 sm:px-2">
        <div className="relative w-full max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories (e.g. fruits, milk, snacks, oil)..."
            className="w-full bg-white border border-[#E8DFFF] focus:border-[#6C2BD9] rounded-2xl pl-9 pr-8 py-2 text-xs sm:text-sm text-[#171329] placeholder:text-[#8E88A8] outline-none shadow-2xs transition-all"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8E88A8] text-xs">
            🔍
          </span>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold w-5 h-5 flex items-center justify-center cursor-pointer border border-[#E8DFFF] rounded-full"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ─── 3. TWO-PANE: left scrollable main categories, right products ─── */}
      <div className="flex gap-3 sm:gap-4 px-1 sm:px-2">
        {/* LEFT: vertical scrollable main categories */}
        <aside className="w-[88px] sm:w-[110px] md:w-[130px] flex-shrink-0">
          <div
            className="flex flex-col gap-1.5 overflow-y-auto pr-1"
            style={{ maxHeight: "calc(100vh - 220px)", scrollbarWidth: "thin" }}
          >
            {filteredCategories.map((cat) => {
              const isActive = cat.id === activeCategory?.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`flex flex-col items-center gap-1 p-1.5 sm:p-2 rounded-xl border transition-all cursor-pointer active:scale-95 ${
                    isActive
                      ? "bg-[#F3EDFF] border-[#6C2BD9] shadow-xs"
                      : "bg-white border-[#E8DFFF] hover:border-[#6C2BD9]/40"
                  }`}
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden bg-[#FAF8F5] flex items-center justify-center">
                    <img
                      src={cat.image}
                      alt={cat.name.replace(/\n/g, " ")}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                  <span
                    className={`text-[9px] sm:text-[10px] text-center leading-tight font-semibold line-clamp-2 ${
                      isActive ? "text-[#6C2BD9]" : "text-[#171329]"
                    }`}
                  >
                    {cat.name.split("\n").map((line, i) => (
                      <span key={i} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </button>
              );
            })}
            {filteredCategories.length === 0 && (
              <div className="text-[10px] text-[#6B6580] text-center py-4">
                No categories
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT: products of selected category */}
        <section className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-black text-sm sm:text-base text-[#171329] truncate">
              {activeCategory?.name.replace(/\n/g, " ")}
            </h2>
            {onSelectCategoryTile && activeCategory && (
              <button
                type="button"
                onClick={() => onSelectCategoryTile(activeCategory)}
                className="text-[10px] sm:text-xs font-bold text-[#6C2BD9] bg-[#F3EDFF] border border-[#E8DFFF] px-2 py-1 rounded-lg cursor-pointer hover:bg-[#EDE9FE]"
              >
                View stores
              </button>
            )}
          </div>

          {categoryProducts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E8DFFF] p-8 text-center shadow-xs">
              <div className="text-4xl mb-2">📦</div>
              <h3 className="font-display font-extrabold text-[#171329] text-sm sm:text-base mb-1">
                No products found
              </h3>
              <p className="text-xs text-[#6B6580]">
                Try another category or clear search.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
              {categoryProducts.map((p, idx) => (
                <button
                  key={`${p.name}-${idx}`}
                  type="button"
                  onClick={() => onSelectProduct && onSelectProduct(p)}
                  className="bg-white rounded-2xl border border-[#D8C7FB] p-2 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all text-left cursor-pointer active:scale-95"
                >
                  <div className="relative rounded-xl overflow-hidden aspect-square bg-[#FAF8FF] mb-1.5 border border-[#E8DFFF]">
                    {p.img ? (
                      <img
                        src={p.img}
                        alt={p.name}
                        className="w-full h-full object-contain"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="text-2xl">{p.emoji || "🛒"}</span>
                    )}
                    {p.off && (
                      <span className="absolute top-1 left-1 bg-[#6C2BD9] text-white text-[8px] font-black px-1.5 py-0.5 rounded">
                        {p.off}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] sm:text-[11px] font-semibold text-[#171329] line-clamp-2 leading-tight">
                      {p.name}
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[11px] sm:text-xs font-bold text-[#6C2BD9]">
                        ₹{p.price}
                      </span>
                      {p.mrp && p.mrp > p.price && (
                        <span className="text-[9px] text-[#7C6FA0] line-through">
                          ₹{p.mrp}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
