import React, { useState, useMemo } from "react";
import CartIcon from "./CartIcon";

export type CategoryGridItem = {
  id: string;
  name: string;
  cleanQuery: string;
  image: string;
  bgColor: string;
  borderColor: string;
  badge?: "Fresh" | "Popular" | "Best Value";
  description: string;
  itemCount: string;
  popularItem: string;
};

export type CategoriesPageProps = {
  onBack: () => void;
  onSelectCategory: (categoryName: string) => void;
  onSelectCategoryTile?: (item: CategoryGridItem) => void;
  onSelectProduct?: (product: any) => void;
  onCartClick: () => void;
  cartCount: number;
};

export const ALL_DETAILED_CATEGORIES: CategoryGridItem[] = [
  {
    id: "fruits-veg",
    name: "Fruits &\nVegetables",
    cleanQuery: "fruits-veg",
    image: "/categories/fruits-veg.jpg",
    badge: "Fresh",
    bgColor: "bg-[#FEFAE7]",
    borderColor: "border-[#FEF08A]",
    description: "Farm-fresh daily fruits, leafy greens & organic vegetables from local mandi",
    itemCount: "45+ items",
    popularItem: "Tomatoes, Potatoes & Onions",
  },
  {
    id: "dairy",
    name: "Dairy &\nMilk Products",
    cleanQuery: "dairy",
    image: "/categories/dairy-milk.jpg",
    badge: "Fresh",
    bgColor: "bg-[#EBF5FE]",
    borderColor: "border-[#BEDDFE]",
    description: "Pure milk, malai paneer, fresh dahi, butter, chaas & cheese slices",
    itemCount: "40+ items",
    popularItem: "Amul Taaza, Malai Paneer",
  },
  {
    id: "atta-dal",
    name: "Atta, Rice\n& Pulses",
    cleanQuery: "atta-dal",
    image: "/categories/atta-rice-dal.jpg",
    badge: "Popular",
    bgColor: "bg-[#FEF8E7]",
    borderColor: "border-[#FDE68A]",
    description: "Fresh chakki atta, premium basmati rice, unpolished arhar, chana & moong dal",
    itemCount: "50+ items",
    popularItem: "Aashirvaad Atta, Fortune Rice",
  },
  {
    id: "snacks",
    name: "Snacks &\nMunchies",
    cleanQuery: "snacks",
    image: "/categories/snacks-drinks.jpg",
    badge: "Popular",
    bgColor: "bg-[#FDF0F0]",
    borderColor: "border-[#FECDD3]",
    description: "Potato chips, bhujia, namkeen, roasted dry fruits, biscuits & sweet snacks",
    itemCount: "60+ items",
    popularItem: "Kurkure, Haldiram's Bhujia",
  },
  {
    id: "bakery",
    name: "Bakery &\nBreads",
    cleanQuery: "bakery",
    image: "/categories/bakery-bread.jpg",
    badge: "Fresh",
    bgColor: "bg-[#FEF3E8]",
    borderColor: "border-[#FED7AA]",
    description: "Fresh milk bread, brown bread, pav, burger buns, rusks & bakery cakes",
    itemCount: "30+ items",
    popularItem: "Harvest Gold Bread, Pav Buns",
  },
  {
    id: "oil-masala",
    name: "Oil, Ghee\n& Masale",
    cleanQuery: "oil-masala",
    image: "/categories/oil-masala.jpg",
    badge: "Popular",
    bgColor: "bg-[#FEFAE7]",
    borderColor: "border-[#FEF08A]",
    description: "Cold-pressed mustard oil, pure desi ghee, whole spices & blended masalas",
    itemCount: "45+ items",
    popularItem: "Fortune Mustard Oil, MDH Haldi",
  },
  {
    id: "personal-care",
    name: "Personal Care\n& Hygiene",
    cleanQuery: "personal-care",
    image: "/categories/personal-care.jpg",
    badge: "Best Value",
    bgColor: "bg-[#EBF8F6]",
    borderColor: "border-[#99F6E4]",
    description: "Soaps, shampoos, body washes, skin lotions, toothpastes & hair oils",
    itemCount: "55+ items",
    popularItem: "Dettol Soap, Colgate Strong",
  },
  {
    id: "household",
    name: "Household &\nCleaning",
    cleanQuery: "household",
    image: "/categories/household.jpg",
    bgColor: "bg-[#F3F0FD]",
    borderColor: "border-[#DDD6FE]",
    description: "Detergent powders, floor cleaners, dishwash liquid, pooja samagri & agarbatti",
    itemCount: "40+ items",
    popularItem: "Surf Excel, Vim Bar, Agarbatti",
  },
  {
    id: "medicines",
    name: "Medicines &\nWellness",
    cleanQuery: "medicines",
    image: "/categories/medicines.jpg",
    badge: "Popular",
    bgColor: "bg-[#ECFDF5]",
    borderColor: "border-[#A7F3D0]",
    description: "OTC medicines, pain relief sprays, first aid bandages, health drinks & vitamins",
    itemCount: "35+ items",
    popularItem: "Dolo 650, Moov Spray, Band-Aid",
  },
  {
    id: "meat-fish",
    name: "Eggs, Meat\n& Fish",
    cleanQuery: "meat-fish",
    image: "/categories/meat-fish.jpg",
    badge: "Fresh",
    bgColor: "bg-[#FEF2F2]",
    borderColor: "border-[#FECACA]",
    description: "Farm-fresh table eggs, tender chicken curry cut & fresh catch fish",
    itemCount: "25+ items",
    popularItem: "Farm Fresh Eggs, Chicken Cuts",
  },
  {
    id: "pet-care",
    name: "Pet Care\n& Foods",
    cleanQuery: "pet-care",
    image: "/categories/pet-care.jpg",
    bgColor: "bg-[#F0F9FF]",
    borderColor: "border-[#BAE6FD]",
    description: "Dog food, puppy kibble, cat food treats, shampoos & grooming accessories",
    itemCount: "20+ items",
    popularItem: "Pedigree Adult, Whiskas Ocean",
  },
  {
    id: "beverages",
    name: "Beverages &\nCool Drinks",
    cleanQuery: "beverages",
    image: "/categories/beverages.jpg",
    badge: "Popular",
    bgColor: "bg-[#F5F3FF]",
    borderColor: "border-[#DDD6FE]",
    description: "Cold drinks, natural fruit juices, energy drinks, mineral water & syrups",
    itemCount: "35+ items",
    popularItem: "Coca-Cola, Frooti, Real Juice",
  },
];

export default function CategoriesPage({
  onBack,
  onSelectCategory,
  onSelectCategoryTile,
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
        c.cleanQuery.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.popularItem.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleCardClick = (cat: CategoryGridItem) => {
    if (onSelectCategoryTile) {
      onSelectCategoryTile(cat);
    }
    if (onSelectCategory) {
      onSelectCategory(cat.cleanQuery);
    }
  };

  return (
    <div className="w-full min-h-[85vh] animate-fade-in pb-16 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-1">
      {/* ─── 1. TOP HEADER ROW ─── */}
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
              Explore all daily grocery and neighborhood store departments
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
            placeholder="Search categories (e.g. dairy, fruits, oil, snacks, medicines)..."
            className="w-full bg-white border border-[#E8DFFF] focus:border-[#6C2BD9] rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-[#171329] placeholder:text-[#8E88A8] outline-none shadow-2xs transition-all"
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

      {/* ─── 3. CATEGORIES RESPONSIVE GRID ─── */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E8DFFF] p-8 text-center max-w-md mx-auto my-6 shadow-xs">
          <div className="text-4xl mb-2">🔍</div>
          <h3 className="font-display font-extrabold text-[#171329] text-sm sm:text-base mb-1">
            No Categories Found
          </h3>
          <p className="text-xs text-[#6B6580] mb-4">
            No category matching "{searchQuery}". Try searching for fruits, milk, atta, snacks, or medicines.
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
          {filteredCategories.map((cat) => {
            const cleanName = cat.name.replace(/\n/g, " ");

            return (
              <div
                key={cat.id}
                onClick={() => handleCardClick(cat)}
                className={`flex flex-col justify-between rounded-2xl border ${cat.borderColor} ${cat.bgColor} hover:bg-white p-3 sm:p-3.5 transition-all duration-200 cursor-pointer hover-lift shadow-2xs group`}
              >
                <div>
                  {/* Category Image Header */}
                  <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden mb-2.5 bg-white shadow-2xs border border-white/60">
                    <img
                      src={cat.image}
                      alt={cleanName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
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
