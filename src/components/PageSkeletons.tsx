import React from "react";

export function ShopSkeleton() {
  return (
    <div className="w-full animate-fade-in pointer-events-none select-none">
      {/* Fake shop hero banner */}
      <div className="relative h-28 sm:h-44 md:h-48 rounded-xl sm:rounded-2xl overflow-hidden mb-0 skeleton-shimmer" />

      {/* Fake shop info card */}
      <div className="bg-white rounded-xl sm:rounded-2xl border border-[#E4E0F5] p-3 sm:p-5 mb-3 sm:mb-4 -mt-3 sm:-mt-6 relative mx-0 shadow-sm sm:shadow-md">
        <div className="flex items-start gap-3 sm:gap-4">
          {/* Fake shop DP */}
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl skeleton-shimmer border-2 border-white shadow flex-shrink-0 -mt-6 sm:-mt-8" />
          <div className="flex-1 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5 w-2/3">
                <div className="h-5 sm:h-6 w-44 rounded-lg skeleton-shimmer" />
                <div className="flex items-center gap-2">
                  <div className="h-3.5 w-16 rounded-md skeleton-shimmer" />
                  <div className="h-3.5 w-14 rounded-md skeleton-shimmer" />
                  <div className="h-3.5 w-20 rounded-md skeleton-shimmer" />
                </div>
              </div>
              <div className="h-5 sm:h-6 w-24 rounded-lg skeleton-shimmer flex-shrink-0" />
            </div>
            <div className="h-4 w-28 rounded-full skeleton-shimmer mt-2" />
          </div>
        </div>
      </div>

      {/* Fake category tabs */}
      <div className="flex gap-2 overflow-hidden pb-2 mb-4">
        {[70, 85, 95, 80, 90].map((w, i) => (
          <div
            key={i}
            className="h-8 rounded-full skeleton-shimmer flex-shrink-0"
            style={{ width: `${w}px` }}
          />
        ))}
      </div>

      {/* Fake Section Heading */}
      <div className="flex items-center justify-between mb-3">
        <div className="h-5 w-32 rounded-lg skeleton-shimmer" />
        <div className="h-4 w-16 rounded-lg skeleton-shimmer" />
      </div>

      {/* Fake Product Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-4">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl sm:rounded-2xl border border-[#E4E0F5] p-2.5 sm:p-3 shadow-xs space-y-2.5"
          >
            <div className="h-24 sm:h-32 rounded-xl skeleton-shimmer w-full" />
            <div className="space-y-1.5">
              <div className="h-3 w-16 rounded skeleton-shimmer" />
              <div className="h-4 w-4/5 rounded skeleton-shimmer" />
            </div>
            <div className="flex items-center justify-between pt-1">
              <div className="h-4 w-12 rounded skeleton-shimmer" />
              <div className="h-7 w-16 rounded-lg skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AccountSkeleton() {
  return (
    <div className="max-w-4xl mx-auto space-y-4 animate-fade-in pointer-events-none select-none">
      {/* Fake customer profile card */}
      <div className="bg-white rounded-2xl border border-[#E4E0F5] p-4 sm:p-5 shadow-xs">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl skeleton-shimmer flex-shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-6 w-48 rounded-lg skeleton-shimmer" />
            <div className="h-4 w-32 rounded-md skeleton-shimmer" />
          </div>
        </div>
      </div>

      {/* Fake quick action pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-16 bg-white rounded-xl border border-[#E4E0F5] p-3 skeleton-shimmer"
          />
        ))}
      </div>

      {/* Fake settings list */}
      <div className="bg-white rounded-2xl border border-[#E4E0F5] overflow-hidden divide-y divide-[#F0EEFF]">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="p-3.5 sm:p-4 flex items-center justify-between">
            <div className="flex items-center gap-3 w-3/4">
              <div className="w-9 h-9 rounded-xl skeleton-shimmer flex-shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="h-4 w-36 rounded skeleton-shimmer" />
                <div className="h-3 w-56 rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="h-4 w-4 rounded-full skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AllShopsSkeleton() {
  return (
    <div className="max-w-6xl mx-auto space-y-4 animate-fade-in pointer-events-none select-none">
      {/* Fake header box */}
      <div className="bg-white rounded-2xl border border-[#E4E0F5] p-4 sm:p-6 space-y-3">
        <div className="h-6 w-48 rounded-lg skeleton-shimmer" />
        <div className="h-4 w-72 rounded skeleton-shimmer" />
        <div className="h-10 w-full rounded-xl skeleton-shimmer mt-2" />
      </div>

      {/* Fake shop cards list */}
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-[#E4E0F5] p-3.5 sm:p-5 flex items-center gap-3.5 sm:gap-4"
          >
            <div className="w-18 h-18 sm:w-24 sm:h-24 rounded-2xl skeleton-shimmer flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-44 rounded skeleton-shimmer" />
              <div className="flex items-center gap-2">
                <div className="h-3.5 w-16 rounded skeleton-shimmer" />
                <div className="h-3.5 w-20 rounded skeleton-shimmer" />
                <div className="h-3.5 w-24 rounded skeleton-shimmer" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SearchSkeleton() {
  return (
    <div className="min-h-[70vh] space-y-4 animate-fade-in pointer-events-none select-none">
      <div className="bg-white rounded-2xl border border-[#E4E0F5] p-3 sm:p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-5 w-48 rounded skeleton-shimmer" />
          <div className="h-5 w-24 rounded skeleton-shimmer" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-[#E4E0F5] p-3 space-y-2"
          >
            <div className="h-28 rounded-lg skeleton-shimmer" />
            <div className="h-4 w-3/4 rounded skeleton-shimmer" />
            <div className="h-4 w-1/2 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CartSkeleton() {
  return (
    <div className="max-w-4xl mx-auto space-y-4 animate-fade-in pointer-events-none select-none py-2">
      {/* Fake Header Row */}
      <div className="flex items-center justify-between">
        <div className="h-6 w-36 rounded-lg skeleton-shimmer" />
        <div className="h-5 w-24 rounded-full skeleton-shimmer" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Fake Cart Items List */}
        <div className="lg:col-span-7 space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-[#E4E0F5] p-3.5 sm:p-4 flex items-center gap-3.5"
            >
              <div className="w-16 h-16 rounded-xl skeleton-shimmer flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 rounded skeleton-shimmer" />
                <div className="h-3.5 w-20 rounded skeleton-shimmer" />
              </div>
              <div className="h-8 w-20 rounded-lg skeleton-shimmer flex-shrink-0" />
            </div>
          ))}

          {/* Fake Delivery Slot Banner */}
          <div className="h-16 bg-white rounded-2xl border border-[#E4E0F5] p-4 skeleton-shimmer" />
        </div>

        {/* Fake Bill Summary Sidebar */}
        <div className="lg:col-span-5 space-y-3">
          <div className="bg-white rounded-2xl border border-[#E4E0F5] p-4 sm:p-5 space-y-3">
            <div className="h-5 w-32 rounded skeleton-shimmer" />
            <div className="space-y-2 pt-2 border-t border-[#F0EEFF]">
              <div className="flex justify-between">
                <div className="h-3.5 w-24 rounded skeleton-shimmer" />
                <div className="h-3.5 w-16 rounded skeleton-shimmer" />
              </div>
              <div className="flex justify-between">
                <div className="h-3.5 w-28 rounded skeleton-shimmer" />
                <div className="h-3.5 w-12 rounded skeleton-shimmer" />
              </div>
              <div className="flex justify-between">
                <div className="h-3.5 w-20 rounded skeleton-shimmer" />
                <div className="h-3.5 w-14 rounded skeleton-shimmer" />
              </div>
              <div className="flex justify-between pt-2 border-t border-[#F0EEFF]">
                <div className="h-5 w-28 rounded skeleton-shimmer" />
                <div className="h-5 w-20 rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="h-12 rounded-xl skeleton-shimmer w-full mt-3" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderDetailsSkeleton() {
  return (
    <div className="max-w-3xl mx-auto space-y-4 animate-fade-in pointer-events-none select-none py-2">
      {/* Fake Order Status Card */}
      <div className="bg-white rounded-3xl border border-[#E4E0F5] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <div className="h-6 w-48 rounded skeleton-shimmer" />
            <div className="h-3.5 w-32 rounded skeleton-shimmer" />
          </div>
          <div className="h-7 w-24 rounded-full skeleton-shimmer" />
        </div>
        {/* Fake Timeline */}
        <div className="flex items-center justify-between pt-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div className="w-8 h-8 rounded-full skeleton-shimmer" />
              <div className="h-3 w-14 rounded skeleton-shimmer" />
            </div>
          ))}
        </div>
      </div>

      {/* Fake Items Card */}
      <div className="bg-white rounded-2xl border border-[#E4E0F5] p-4 space-y-3">
        <div className="h-5 w-32 rounded skeleton-shimmer" />
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-[#F0EEFF] last:border-b-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg skeleton-shimmer" />
                <div className="h-4 w-36 rounded skeleton-shimmer" />
              </div>
              <div className="h-4 w-16 rounded skeleton-shimmer" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GenericPageSkeleton() {
  return (
    <div className="max-w-5xl mx-auto space-y-5 animate-fade-in pointer-events-none select-none py-4 px-2">
      <div className="h-8 w-56 rounded-xl skeleton-shimmer" />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-[#E4E0F5] p-4 space-y-3">
            <div className="h-32 rounded-xl skeleton-shimmer w-full" />
            <div className="h-4 w-3/4 rounded skeleton-shimmer" />
            <div className="h-3.5 w-1/2 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * HomePageSkeleton / FullPageSkeleton — Realistic 1:1 skeleton for MohallaShop homepage
 * Matches the actual header, location, search bar, compact category row, hero banner,
 * shop cards carousel, and product card carousels with smooth CSS shimmer wave.
 */
export function HomePageSkeleton({ includeHeader = true }: { includeHeader?: boolean }) {
  return (
    <div className="w-full min-h-screen bg-transparent animate-fade-in pointer-events-none select-none flex flex-col">
      {/* ── 1. HEADER SKELETON (1:1 with MohallaShop Header & Lavender Theme) ── */}
      {includeHeader && (
        <header className="w-full bg-gradient-to-b from-[#EDE5FF] via-[#F3ECFF] to-[#EDE5FF] border-b border-[#6C2BD9]/10 relative z-30 overflow-hidden shadow-2xs">
          {/* Mobile Top Row (< 768px) */}
          <div className="md:hidden flex items-center justify-between px-3 h-[50px]">
            {/* Delivery Location Block */}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg skeleton-shimmer shrink-0" />
              <div className="flex flex-col gap-1">
                <div className="h-3 w-24 rounded-md skeleton-shimmer" />
                <div className="h-2 w-32 rounded-md skeleton-shimmer" />
              </div>
            </div>
            {/* Actions: Cart + Avatar */}
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl skeleton-shimmer" />
              <div className="w-8 h-8 rounded-full skeleton-shimmer" />
            </div>
          </div>

          {/* Mobile Search Row (< 768px) */}
          <div className="md:hidden px-3 pb-2.5">
            <div className="h-9.5 w-full bg-white/90 border border-[#E2E8F0] rounded-xl px-3 flex items-center justify-between shadow-2xs">
              <div className="flex items-center gap-2 flex-1">
                <div className="w-4 h-4 rounded-full skeleton-shimmer shrink-0" />
                <div className="h-3 w-36 rounded skeleton-shimmer" />
              </div>
              <div className="w-7 h-7 rounded-lg skeleton-shimmer shrink-0" />
            </div>
          </div>

          {/* Desktop Single-Row Header (>= 768px) */}
          <div className="hidden md:flex items-center justify-between px-6 h-[60px] max-w-7xl mx-auto w-full gap-4">
            {/* Left: Brand Logo + Divider + Location */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg skeleton-shimmer shrink-0" />
                <div className="h-5 w-24 rounded-md skeleton-shimmer hidden lg:block" />
              </div>
              <div className="h-6 w-px bg-purple-200/80" />
              <div className="flex flex-col gap-1">
                <div className="h-3.5 w-28 rounded-md skeleton-shimmer" />
                <div className="h-2.5 w-36 rounded-md skeleton-shimmer" />
              </div>
            </div>

            {/* Center: Search Bar */}
            <div className="flex-1 max-w-xl">
              <div className="h-10 w-full bg-white/90 border border-[#E2E8F0] rounded-xl px-3.5 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-2.5 flex-1">
                  <div className="w-4 h-4 rounded-full skeleton-shimmer shrink-0" />
                  <div className="h-3.5 w-48 rounded skeleton-shimmer" />
                </div>
                <div className="w-8 h-8 rounded-lg skeleton-shimmer shrink-0" />
              </div>
            </div>

            {/* Right: Cart + Avatar + User text */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl skeleton-shimmer" />
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full skeleton-shimmer" />
                <div className="h-3.5 w-16 rounded-md skeleton-shimmer hidden lg:block" />
              </div>
            </div>
          </div>

          {/* Category Navigation Bar Skeleton (Compact Strip) */}
          <div className="w-full border-t border-purple-200/40 py-1.5 px-3 md:px-6">
            <div className="flex items-center gap-2.5 sm:gap-3 md:gap-4 overflow-hidden max-w-7xl mx-auto">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                <div key={i} className="flex flex-col items-center gap-1 shrink-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-xl skeleton-shimmer" />
                  <div className="h-2 w-8 sm:w-10 rounded skeleton-shimmer" />
                </div>
              ))}
            </div>
          </div>
        </header>
      )}

      {/* ── 2. MAIN FEED BODY SKELETON ── */}
      <main className="w-full flex-1 max-w-7xl mx-auto px-2.5 sm:px-4 md:px-6 py-3 space-y-5 sm:space-y-6">
        {/* Hero Banner Skeleton */}
        <div className="w-full h-32 sm:h-44 md:h-52 rounded-2xl bg-white border border-[#E8DFFF] p-4 flex items-center justify-between shadow-xs overflow-hidden relative">
          <div className="space-y-2.5 sm:space-y-3 z-10 w-2/3">
            <div className="h-2.5 w-20 rounded-full skeleton-shimmer" />
            <div className="h-5 sm:h-7 w-48 sm:w-64 rounded-lg skeleton-shimmer" />
            <div className="h-3 sm:h-4 w-36 sm:w-48 rounded-md skeleton-shimmer" />
            <div className="h-7 sm:h-8 w-24 sm:w-32 rounded-xl skeleton-shimmer mt-2" />
          </div>
          <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-2xl skeleton-shimmer shrink-0" />
        </div>

        {/* Section 1: Nearby Shops Carousel Skeleton */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-md skeleton-shimmer" />
              <div className="h-4 sm:h-5 w-32 sm:w-40 rounded-lg skeleton-shimmer" />
            </div>
            <div className="h-3.5 w-14 rounded-md skeleton-shimmer" />
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3.5 overflow-hidden pb-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="w-[145px] sm:w-[170px] md:w-[190px] shrink-0 bg-white rounded-xl sm:rounded-2xl border border-[#E8DFFF] p-2 sm:p-2.5 space-y-2 shadow-2xs"
              >
                <div className="h-18 sm:h-22 rounded-lg sm:rounded-xl skeleton-shimmer w-full" />
                <div className="space-y-1">
                  <div className="h-3.5 w-4/5 rounded skeleton-shimmer" />
                  <div className="h-2.5 w-2/3 rounded skeleton-shimmer" />
                </div>
                <div className="h-2 w-3/4 rounded-full skeleton-shimmer" />
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Top Deals / Featured Products Carousel Skeleton */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-md skeleton-shimmer" />
              <div className="h-4 sm:h-5 w-36 sm:w-44 rounded-lg skeleton-shimmer" />
            </div>
            <div className="h-3.5 w-14 rounded-md skeleton-shimmer" />
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3.5 overflow-hidden pb-1">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="w-[135px] sm:w-[155px] md:w-[175px] shrink-0 bg-white rounded-xl sm:rounded-2xl border border-[#E8DFFF] p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs space-y-2"
              >
                <div className="h-22 sm:h-26 rounded-lg sm:rounded-xl skeleton-shimmer w-full" />
                <div className="space-y-1">
                  <div className="h-3 w-full rounded skeleton-shimmer" />
                  <div className="h-2.5 w-14 rounded skeleton-shimmer" />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div className="h-4 w-10 rounded skeleton-shimmer" />
                  <div className="h-6.5 w-14 rounded-lg skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Fresh Fruits & Vegetables Carousel Skeleton */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-md skeleton-shimmer" />
              <div className="h-4 sm:h-5 w-36 sm:w-48 rounded-lg skeleton-shimmer" />
            </div>
            <div className="h-3.5 w-14 rounded-md skeleton-shimmer" />
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3.5 overflow-hidden pb-1">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="w-[135px] sm:w-[155px] md:w-[175px] shrink-0 bg-white rounded-xl sm:rounded-2xl border border-[#E8DFFF] p-2 sm:p-2.5 flex flex-col justify-between shadow-2xs space-y-2"
              >
                <div className="h-22 sm:h-26 rounded-lg sm:rounded-xl skeleton-shimmer w-full" />
                <div className="space-y-1">
                  <div className="h-3 w-full rounded skeleton-shimmer" />
                  <div className="h-2.5 w-14 rounded skeleton-shimmer" />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div className="h-4 w-10 rounded skeleton-shimmer" />
                  <div className="h-6.5 w-14 rounded-lg skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* ── 3. MOBILE BOTTOM NAVIGATION BAR SKELETON (< 768px) ── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-14 bg-white/95 border-t border-[#E8DFFF] flex items-center justify-around z-30 px-2 shadow-sm">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className="w-5 h-5 rounded-md skeleton-shimmer" />
            <div className="h-2 w-8 rounded skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

export const FullPageSkeleton = HomePageSkeleton;

export function SellerPortalSkeleton() {
  return (
    <div className="w-full space-y-4 animate-fade-in pointer-events-none select-none">
      {/* Top Header Shimmer */}
      <div className="flex items-center justify-between gap-3 bg-white px-4 py-3 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="h-8 w-72 rounded-xl skeleton-shimmer" />
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full skeleton-shimmer" />
          <div className="w-36 h-8 rounded-full skeleton-shimmer" />
        </div>
      </div>

      {/* 5 Summary Metric Cards Shimmer */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl skeleton-shimmer" />
              <div className="w-16 h-4 rounded-md skeleton-shimmer" />
            </div>
            <div className="space-y-1.5">
              <div className="h-3 w-20 rounded skeleton-shimmer" />
              <div className="h-6 w-24 rounded-lg skeleton-shimmer" />
            </div>
            <div className="h-3 w-full rounded skeleton-shimmer" />
          </div>
        ))}
      </div>

      {/* Tab Filter Pills Shimmer */}
      <div className="flex items-center gap-2 overflow-hidden pb-1">
        {[90, 80, 85, 95, 100].map((w, i) => (
          <div
            key={i}
            className="h-8 rounded-xl skeleton-shimmer"
            style={{ width: `${w}px` }}
          />
        ))}
      </div>

      {/* Main Table / Grid Content Shimmer */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 space-y-3">
        <div className="h-9 w-full rounded-xl skeleton-shimmer mb-4" />
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="flex items-center justify-between py-2.5 border-b border-slate-100 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg skeleton-shimmer shrink-0" />
              <div className="space-y-1">
                <div className="h-3.5 w-32 rounded skeleton-shimmer" />
                <div className="h-2.5 w-20 rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="h-4 w-16 rounded skeleton-shimmer" />
            <div className="h-5 w-20 rounded-full skeleton-shimmer" />
            <div className="h-4 w-12 rounded skeleton-shimmer" />
            <div className="h-6 w-16 rounded-lg skeleton-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}



