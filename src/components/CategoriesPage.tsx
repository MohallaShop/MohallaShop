import { useState, useMemo } from "react";
import CartIcon from "./CartIcon";

type CategoriesPageProps = {
  onBack: () => void;
  onSelectCategory: (categoryName: string) => void;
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
    id: "sauces-instant",
    name: "sauces &\ninstant food",
    cleanQuery: "sauces & instant food",
    image: "/images/maggi.jpg",
    popularItem: "Maggi Noodles & Ketchup",
  },
  {
    id: "gourmet-world",
    name: "gourmet &\nworld food",
    cleanQuery: "gourmet & world food",
    image: "/images/1542838132-92c53300491e.jpg",
    popularItem: "Olive Oil & Pasta",
  },
  {
    id: "chicken-meat-fish",
    name: "chicken,\nmeat & fish",
    cleanQuery: "chicken, meat & fish",
    image: "/categories/meat-fish.jpg",
    popularItem: "Fresh Chicken & Eggs",
  },
  {
    id: "personal-care",
    name: "personal\ncare",
    cleanQuery: "personal care",
    image: "/categories/personal-care.jpg",
    popularItem: "Dettol & Colgate",
  },
  {
    id: "cleaning-household",
    name: "cleaning &\nhousehold",
    cleanQuery: "cleaning & household",
    image: "/categories/household.jpg",
    popularItem: "Surf Excel & Harpic",
  },
  {
    id: "baby-care",
    name: "baby\ncare",
    cleanQuery: "baby care",
    image: "/images/1515543237350-b3eea1ec8082.jpg",
    popularItem: "Diapers & Baby Wash",
  },
  {
    id: "stationery-games",
    name: "stationery\n& games",
    cleanQuery: "stationery & games",
    image: "/images/1586201375761-83865001e31c.jpg",
    popularItem: "Notebooks & Pens",
  },
  {
    id: "pet-care",
    name: "pet\ncare",
    cleanQuery: "pet care",
    image: "/categories/pet-care.jpg",
    popularItem: "Pedigree & Whiskas",
  },
  {
    id: "oil-masala",
    name: "oil, ghee\n& masala",
    cleanQuery: "oil, ghee & masala",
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
  onCartClick,
  cartCount,
}: CategoriesPageProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return REFERENCE_CATEGORIES;
    const q = searchQuery.toLowerCase().trim();
    return REFERENCE_CATEGORIES.filter(
      (c) =>
        c.name.toLowerCase().replace(/\n/g, " ").includes(q) ||
        c.cleanQuery.toLowerCase().includes(q) ||
        (c.popularItem && c.popularItem.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  return (
    <div className="w-full animate-fade-in pb-4 sm:pb-6 pt-1">
      {/* ─── 1. TOP HEADER BAR ─── */}
      <div className="flex items-center justify-between gap-3 mb-3 px-1 sm:px-2">
        <div className="flex items-center gap-2.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="w-8 h-8 rounded-full bg-white border border-[#E8DFFF] flex items-center justify-center text-[#171329] hover:bg-[#F5F3FF] transition-colors cursor-pointer shadow-2xs active:scale-95 flex-shrink-0"
              title="Back"
              aria-label="Back"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
                <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}

          {/* Heading matching Image 1: shop by category */}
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
          className="relative flex items-center gap-1.5 bg-[#6C2BD9] hover:bg-[#5B21B6] text-white px-3 py-1.5 rounded-xl font-bold text-xs shadow-xs transition-transform active:scale-95 cursor-pointer flex-shrink-0"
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
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-bold w-5 h-5 flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ─── 3. CATEGORIES 4-COLUMN COMPACT PROFESSIONAL GRID (STYLE 1) ─── */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E8DFFF] p-8 text-center max-w-md mx-auto my-6 shadow-xs">
          <div className="text-4xl mb-2">🔍</div>
          <h3 className="font-display font-extrabold text-[#171329] text-sm sm:text-base mb-1">
            No Categories Found
          </h3>
          <p className="text-xs text-[#6B6580] mb-4">
            No category matching "{searchQuery}". Try searching for fruits, milk, atta, or snacks.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="bg-[#6C2BD9] hover:bg-[#5B21B6] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2.5 min-[380px]:gap-3 sm:gap-4 px-1 sm:px-2">
          {filteredCategories.map((cat) => {
            return (
              <a
                key={cat.id}
                href={`/category/${cat.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCategory(cat.cleanQuery);
                }}
                className="flex flex-col items-center group cursor-pointer active:scale-95 transition-transform no-underline"
                title={cat.name.replace(/\n/g, " ")}
              >
                {/* Compact Rounded Thumbnail Card matching Reference 1 */}
                <div className="w-full aspect-square bg-[#FAF8F5] hover:bg-[#F3EFE6] border border-[#EBE7DF] hover:border-[#6C2BD9]/40 rounded-2xl p-1.5 min-[380px]:p-2 flex items-center justify-center shadow-2xs group-hover:shadow-xs transition-all duration-200">
                  <div className="w-full h-full rounded-xl overflow-hidden flex items-center justify-center bg-white/70">
                    <img
                      src={cat.image}
                      alt={cat.name.replace(/\n/g, " ")}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                </div>

                {/* 2-Line Clean Centered Label */}
                <div className="h-[28px] min-[380px]:h-[32px] flex items-center justify-center text-center mt-1 sm:mt-1.5 w-full px-0.5">
                  <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-semibold text-[#1F1E2E] leading-[1.18] group-hover:text-[#6C2BD9] transition-colors line-clamp-2">
                    {cat.name.split("\n").map((line, lIdx) => (
                      <span key={lIdx} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
