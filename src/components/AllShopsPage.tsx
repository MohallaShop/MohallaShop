import { useState, useMemo } from "react";
import type { Shop } from "@/types";

type Props = {
  shops: Shop[];
  onSelectShop: (shop: Shop) => void;
  onBack: () => void;
};

const CATEGORY_TABS = [
  "✨ All",
  "🛒 Grocery & Kirana",
  "🥛 Dairy & Milk",
  "🍅 Fruits & Veggies",
  "💊 Pharmacy",
  "🎧 Electronics",
];

export default function AllShopsPage({ shops, onSelectShop, onBack }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("✨ All");

  const filteredShops = useMemo(() => {
    return shops.filter((shop) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        shop.name.toLowerCase().includes(q) ||
        shop.tag.toLowerCase().includes(q) ||
        (shop.dist || shop.distance || "").toLowerCase().includes(q);

      if (!matchesQuery) return false;

      if (activeCategory === "✨ All") return true;
      const catLower = activeCategory.toLowerCase();

      if (catLower.includes("grocery")) {
        return (
          shop.tag.toLowerCase().includes("grocery") ||
          shop.name.toLowerCase().includes("kirana")
        );
      }
      if (catLower.includes("dairy")) {
        return (
          shop.tag.toLowerCase().includes("grocery") ||
          shop.name.toLowerCase().includes("dairy")
        );
      }
      if (catLower.includes("fruit") || catLower.includes("veggie")) {
        return (
          shop.tag.toLowerCase().includes("produce") ||
          shop.name.toLowerCase().includes("bazaar")
        );
      }
      if (catLower.includes("pharmacy")) {
        return (
          shop.tag.toLowerCase().includes("pharmacy") ||
          shop.name.toLowerCase().includes("medplus")
        );
      }
      if (catLower.includes("electronics")) {
        return (
          shop.tag.toLowerCase().includes("electronics") ||
          shop.name.toLowerCase().includes("gadget")
        );
      }

      return true;
    });
  }, [shops, searchQuery, activeCategory]);

  return (
    <div className="max-w-5xl mx-auto pb-24 animate-in fade-in duration-200">
      {/* HEADER & BREADCRUMB */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#5B21F5] hover:text-[#4A17D4] bg-[#F0EEFF] px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-2xs"
        >
          ← Back to Home
        </button>
        <span className="text-xs text-[#7C6FA0] font-medium hidden sm:inline">
          MohallaMart Local Stores Network
        </span>
      </div>

      {/* PAGE TITLE BANNER */}
      <div className="bg-white rounded-2xl border border-[#E4E0F5] p-4 sm:p-6 shadow-xs mb-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏪</span>
              <h1 className="font-display font-black text-xl sm:text-2xl text-[#1A1A2E]">
                All Local Neighborhood Shops
              </h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B21F5]">
                {shops.length} Verified Stores
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#7C6FA0] mt-1">
              Order fresh groceries and daily essentials directly from your neighborhood shops in 15–30 minutes.
            </p>
          </div>
        </div>

        {/* SEARCH & FILTER CONTROLS */}
        <div className="mt-4 pt-4 border-t border-[#F0EEFF] space-y-3">
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7C6FA0] pointer-events-none flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 text-[#7C6FA0]"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shops by name, kirana, pharmacy, dairy..."
              className="w-full pl-9 pr-10 py-2.5 bg-[#FAF9FF] border border-[#E4E0F5] rounded-xl text-xs sm:text-sm text-[#1A1A2E] placeholder:text-[#7C6FA0] focus:outline-none focus:border-[#5B21F5] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#7C6FA0] hover:text-[#1A1A2E]"
              >
                ✕
              </button>
            )}
          </div>

          {/* CATEGORY FILTER PILLS */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 text-xs"
            style={{ scrollbarWidth: "none" }}
          >
            {CATEGORY_TABS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                  activeCategory === cat
                    ? "bg-[#5B21F5] text-white shadow-xs"
                    : "bg-[#F5F3FF] text-[#5B21F5] hover:bg-[#EDE9FE]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SHOPS LIST VIEW */}
      {filteredShops.length > 0 ? (
        <div className="space-y-3 sm:space-y-3.5">
          {filteredShops.map((shop) => (
            <div
              key={shop.name}
              onClick={() => onSelectShop(shop)}
              className="bg-white rounded-2xl border border-[#E4E0F5] hover:border-[#5B21F5] p-3.5 sm:p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
                {/* SHOP IMAGE */}
                <div className="relative w-18 h-18 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-[#F0EEFF] flex-shrink-0">
                  <img
                    src={shop.img}
                    alt={shop.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute bottom-1 left-1 bg-white/95 text-[#5B21F5] text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-[#5B21F5]/20">
                    {shop.tag}
                  </span>
                </div>

                {/* SHOP DETAILS */}
                <div className="min-w-0 flex-1 space-y-1 text-left">
                  <div className="flex items-center gap-2 flex-wrap text-left">
                    <h2 className="font-display font-bold text-sm sm:text-base text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate text-left">
                      {shop.name}
                    </h2>
                    <span className="bg-[#DCFCE7] text-[#16A34A] text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] inline-block animate-pulse" />
                      Open Now
                    </span>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 text-xs text-[#7C6FA0] flex-wrap text-left">
                    <span className="font-bold text-[#5B21F5] flex items-center gap-0.5">
                      ⭐ {shop.rating}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-medium text-[#1A1A2E]">
                      📍 {shop.dist}
                    </span>
                    <span>•</span>
                    <span className="text-[#16A34A] font-semibold flex items-center gap-1">
                      ⚡ {shop.time}
                    </span>
                  </div>

                  <div className="text-[11px] text-[#524B66] flex items-center gap-2 pt-0.5">
                    <span className="bg-[#F8F7FF] px-2 py-0.5 rounded-md border border-[#E4E0F5]">
                      Min Order: <b>{shop.min}</b>
                    </span>
                    <span className="text-[#16A34A] font-semibold hidden min-[450px]:inline">
                      ✓ Instant Mohalla Delivery Available
                    </span>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTON */}
              <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F0EEFF] flex-shrink-0">
                <button
                  type="button"
                  className="w-full sm:w-auto bg-[#5B21F5] group-hover:bg-[#4A17D4] text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Visit Shop & Order</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E4E0F5] p-8 text-center shadow-xs">
          <div className="text-4xl mb-2">🏪</div>
          <h3 className="font-bold text-base text-[#1A1A2E]">
            No local shops match your search
          </h3>
          <p className="text-xs sm:text-sm text-[#7C6FA0] mt-1 mb-4">
            Try different keywords or reset the category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("✨ All");
            }}
            className="px-4 py-2 bg-[#5B21F5] text-white text-xs font-bold rounded-xl"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
