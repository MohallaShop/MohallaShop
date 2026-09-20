import { useState, useMemo } from "react";
import CartIcon from "./CartIcon";
import { ROW_1_CATEGORIES, ROW_2_CATEGORIES, type CategoryCardData } from "./HomeSections";

type CategoriesPageProps = {
  onBack: () => void;
  onSelectCategory: (categoryName: string) => void;
  onCartClick: () => void;
  cartCount: number;
};

const ALL_DETAILED_CATEGORIES: (CategoryCardData & {
  description: string;
  itemCount: string;
  popularItem: string;
})[] = [
  ...ROW_1_CATEGORIES.map((c) => ({
    ...c,
    description:
      c.name.includes("Fruits")
        ? "Farm-fresh daily fruits & organic vegetables from local mandi"
        : c.name.includes("Dairy")
        ? "Pure milk, malai paneer, fresh dahi, butter & cheese"
        : c.name.includes("Atta")
        ? "Fresh chakki atta, premium basmati rice & unpolished dals"
        : c.name.includes("Snacks")
        ? "Chips, namkeen, cold drinks, juices & tea-time biscuits"
        : c.name.includes("Bakery")
        ? "Brown bread, pav, burger buns, toast & fresh cakes"
        : "Oral care, soaps, shampoos, skincare & grooming essentials",
    itemCount: "40+ items",
    popularItem: c.name.includes("Fruits") ? "Tomatoes & Potatoes" : c.name.includes("Dairy") ? "Amul Gold Milk" : "Aashirvaad Atta",
  })),
  ...ROW_2_CATEGORIES.filter((c) => !c.isMore).map((c) => ({
    ...c,
    description:
      c.name.includes("Medicines")
        ? "OTC healthcare, pain relief, vitamins, bandages & first aid"
        : c.name.includes("Household")
        ? "Detergent powders, floor cleaners, dishwash & pooja essentials"
        : c.name.includes("Meat")
        ? "Fresh farm chicken cuts, fresh fish & premium mutton"
        : "Cold-pressed mustard oil, desi ghee & authentic whole spices",
    itemCount: "35+ items",
    popularItem: c.name.includes("Medicines") ? "Paracetamol & Dettol" : "Surf Excel Powder",
  })),
  {
    name: "Pet Care\n& Foods",
    cleanQuery: "pet care",
    image: "/categories/pet-care.jpg",
    bgColor: "bg-[#F5F3FF]",
    borderColor: "border-[#DDD6FE]/80",
    hoverBg: "hover:bg-[#EDE9FE]",
    description: "Pedigree dog food, Whiskas cat food & grooming treats",
    itemCount: "20+ items",
    popularItem: "Pedigree 1.2kg Pack",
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
    if (!searchQuery.trim()) return ALL_DETAILED_CATEGORIES;
    const q = searchQuery.toLowerCase().trim();
    return ALL_DETAILED_CATEGORIES.filter(
      (c) =>
        c.name.toLowerCase().replace(/\n/g, " ").includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.popularItem.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="w-full min-h-[85vh] animate-fade-in pb-16">
      {/* ─── 1. HEADER ROW ─── */}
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
              <span>Shop by Category</span>
              <span className="text-[10px] sm:text-xs bg-[#6C2BD9] text-white font-bold px-2 py-0.5 rounded-full shadow-2xs">
                {ALL_DETAILED_CATEGORIES.length} Categories
              </span>
            </h1>
            <p className="text-[10px] sm:text-[11px] text-[#6B6580]">
              Explore all daily grocery and household departments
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
      <div className="mb-4">
        <div className="relative w-full max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories (e.g. dairy, fruits, oil, snacks)..."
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
      </div>

      {/* ─── 3. CATEGORIES RESPONSIVE GRID ─── */}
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
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {filteredCategories.map((cat, idx) => {
            const cleanName = cat.name.replace(/\n/g, " ");

            return (
              <div
                key={idx}
                onClick={() => onSelectCategory(cleanName)}
                className={`flex flex-col justify-between rounded-2xl border ${cat.borderColor} ${cat.bgColor} hover:bg-white p-3 sm:p-3.5 transition-all duration-200 cursor-pointer hover-lift shadow-2xs group`}
              >
                <div>
                  {/* Category Image Header */}
                  <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-2.5 bg-white shadow-2xs border border-white/60">
                    <img
                      src={cat.image}
                      alt={cleanName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {cat.badge && (
                      <span className="absolute top-1.5 left-1.5 bg-[#6C2BD9] text-white text-[8px] font-black px-1.5 py-0.5 rounded shadow-xs leading-none">
                        {cat.badge}
                      </span>
                    )}
                    <span className="absolute bottom-1.5 right-1.5 bg-black/60 backdrop-blur-xs text-white text-[8px] sm:text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                      {cat.itemCount}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-display font-extrabold text-[#171329] text-xs sm:text-sm leading-tight mb-1 group-hover:text-[#6C2BD9] transition-colors">
                    {cleanName}
                  </h3>

                  {/* Short Description */}
                  <p className="text-[9.5px] sm:text-[10.5px] text-[#6B6580] leading-snug line-clamp-2 mb-2">
                    {cat.description}
                  </p>
                </div>

                {/* Bottom Action Row */}
                <div className="pt-2 border-t border-black/5 flex items-center justify-between text-[10px] sm:text-[11px] font-extrabold text-[#6C2BD9]">
                  <span className="text-[9px] text-[#8E88A8] truncate max-w-[70%] font-medium">
                    e.g. {cat.popularItem}
                  </span>
                  <span className="flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                    <span>View</span>
                    <span>→</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
