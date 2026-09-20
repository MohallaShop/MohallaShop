import React from "react";
import type { View } from "@/types";

interface NotFoundPageProps {
  onNavigateHome: () => void;
  onNavigateShops?: () => void;
  onOpenSearch?: () => void;
  onNavigate?: (view: View) => void;
}

export default function NotFoundPage({
  onNavigateHome,
  onNavigateShops,
  onOpenSearch,
  onNavigate,
}: NotFoundPageProps) {
  const quickCategories = [
    { label: "Dairy & Eggs", icon: "🥛", cat: "dairy" },
    { label: "Fresh Vegetables", icon: "🥦", cat: "vegetables" },
    { label: "Daily Staples", icon: "🌾", cat: "staples" },
    { label: "Snacks & Munchies", icon: "🍿", cat: "snacks" },
    { label: "Cold Drinks", icon: "🥤", cat: "beverages" },
  ];

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8 select-none">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-[#E4E0F5] shadow-xl p-6 sm:p-10 text-center space-y-6 animate-scale-up">
        {/* 3D Visual Illustration Badge */}
        <div className="relative w-32 h-32 sm:w-40 sm:h-40 mx-auto flex items-center justify-center">
          <img
            src="/not-found-404.jpg"
            alt="Page Not Found"
            className="w-full h-full object-contain drop-shadow-md rounded-2xl animate-fade-in"
          />
          <span className="absolute -top-1.5 -right-1.5 px-2.5 py-0.5 rounded-full bg-[#5B21F5] text-white text-[11px] font-black shadow-md">
            404
          </span>
        </div>

        {/* Headings */}
        <div className="space-y-2">
          <span className="text-[11px] font-extrabold tracking-wider uppercase text-[#5B21F5] bg-[#EDE9FE] px-3 py-1 rounded-full border border-[#DDD6FE]">
            Error 404 • Lost Your Way?
          </span>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-[#1A1A2E] tracking-tight">
            Page Not Found
          </h1>
          <p className="text-xs sm:text-sm text-[#7C6FA0] leading-relaxed max-w-sm mx-auto">
            The page, product link, or shop you're trying to reach doesn't exist, has been moved, or is temporarily unavailable.
          </p>
        </div>

        {/* Quick Category Chips */}
        <div className="space-y-2 pt-1 border-t border-[#F0EEFF]">
          <span className="text-[11px] font-bold text-gray-400 block uppercase tracking-wider">
            Explore Popular Mohalla Aisles
          </span>
          <div className="flex flex-wrap justify-center gap-1.5 pt-1">
            {quickCategories.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={onOpenSearch || onNavigateHome}
                className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-[#EDE9FE] hover:text-[#5B21F5] border border-slate-200 hover:border-[#DDD6FE] text-xs font-bold text-slate-700 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
              >
                <span>{c.icon}</span>
                <span>{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onNavigateHome}
            className="w-full sm:w-auto flex-1 bg-[#5B21F5] hover:bg-[#4A17D4] active:bg-[#3B11B8] text-white font-extrabold py-3 px-6 rounded-2xl shadow-lg shadow-[#5B21F5]/25 flex items-center justify-center gap-2 transition-all cursor-pointer text-xs sm:text-sm active:scale-[0.98]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
              <path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15a1 1 0 0 1-1-1v-5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v5a1 1 0 0 1-1 1H4.5A1.5 1.5 0 0 1 3 20v-9.5z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Back to Homepage</span>
          </button>

          {onNavigateShops && (
            <button
              type="button"
              onClick={onNavigateShops}
              className="w-full sm:w-auto flex-1 bg-white hover:bg-slate-50 text-[#5B21F5] font-extrabold py-3 px-5 rounded-2xl border border-[#DDD6FE] transition-all cursor-pointer text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <span>🏪</span>
              <span>Browse All Shops</span>
            </button>
          )}

          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-full sm:w-auto p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer flex items-center justify-center"
              title="Search MohallaMart"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
