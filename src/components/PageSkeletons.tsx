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
