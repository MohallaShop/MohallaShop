import type { Shop } from "@/types";

type DeliveryStatusBannerProps = {
  shop: Shop;
  onClose?: () => void;
};

export default function DeliveryStatusBanner({
  shop,
  onClose,
}: DeliveryStatusBannerProps) {
  return (
    <div className="mb-3 flex items-center justify-between rounded-2xl border border-[#E4E0F5] bg-white px-3.5 py-2.5 sm:px-5 sm:py-3 shadow-xs animate-slide-up transition-all">
      {/* LEFT: Shop Name & Address Grouped Together */}
      <div className="flex items-center gap-3 min-w-0 flex-1 text-left">
        <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDE9FE] border border-[#DDD6FE] text-[#5B21F5] font-bold text-lg">
          🏪
        </div>
        <div className="min-w-0 flex-1 text-left">
          <div className="font-display font-black text-xs sm:text-sm text-[#1A1A2E] truncate text-left">
            {shop.name}
          </div>
          <div className="text-[10px] sm:text-[11px] text-[#7C6FA0] flex items-center gap-1.5 flex-wrap mt-0.5 text-left">
            <span className="font-semibold text-[#1E293B]">📍 {shop.dist}</span>
            <span className="text-[#DDD6FE]">•</span>
            <span className="text-[#16A34A] font-semibold">⚡ {shop.time}</span>
            <span className="text-[#DDD6FE] hidden sm:inline">•</span>
            <span className="text-[#64748B] hidden sm:inline">Min {shop.min}</span>
          </div>
        </div>
      </div>

      {/* RIGHT: Status Badge & Optional Close */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 pl-2">
        <span className="hidden sm:inline text-[10px] font-bold text-[#16A34A] bg-[#DCFCE7] px-2 py-0.5 rounded-full">
          Free delivery above {shop.min}
        </span>
        {onClose && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer"
            title="Deselect shop"
            aria-label="Close delivery banner"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
