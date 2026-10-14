import React, { useState, useEffect, useRef, useCallback } from "react";
import type { Shop } from "@/types";
import { PROMO_BANNERS, type PromoBannerItem } from "@/data/promoBanners";

export interface HomeHeroCarouselProps {
  firstSlide: React.ReactNode;
  banners?: PromoBannerItem[];
  shops?: Shop[];
  onShopClick?: (shop: Shop) => void;
  onProductsClick?: (params: {
    title?: string;
    subtitle?: string;
    category?: string;
    collection?: string;
  }) => void;
  onSelectCategory?: (category: string | number) => void;
}

export const HomeHeroCarousel: React.FC<HomeHeroCarouselProps> = ({
  firstSlide,
  banners = PROMO_BANNERS,
  shops = [],
  onShopClick,
  onProductsClick,
  onSelectCategory,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalSlides = 1 + banners.length;

  const goToSlide = useCallback((index: number) => {
    setActiveSlide((index + totalSlides) % totalSlides);
  }, [totalSlides]);

  const nextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Auto-slide effect with custom duration:
  // Slide 0 (animated rider hero) gets 6.2s to finish entrance and idle
  // Promo slides get 4.8s
  useEffect(() => {
    if (isPaused) return;

    const duration = activeSlide === 0 ? 6200 : 4800;

    timerRef.current = setTimeout(() => {
      nextSlide();
    }, duration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [activeSlide, isPaused, nextSlide]);

  // Mobile Touch Swipe Handling
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
    setIsPaused(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current !== null) {
      if (touchDeltaX.current < -40) {
        nextSlide();
      } else if (touchDeltaX.current > 40) {
        prevSlide();
      }
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
    setIsPaused(false);
  };

  // CTA Click Router
  const handleBannerClick = (banner: PromoBannerItem) => {
    const { target } = banner;

    if (target.action === "shop") {
      const foundShop =
        shops.find(
          (s) =>
            (target.shopId && s.id === target.shopId) ||
            (target.shopSlug && s.slug === target.shopSlug) ||
            s.name.toLowerCase().includes("ramesh")
        ) || shops[0];

      if (foundShop && onShopClick) {
        onShopClick(foundShop);
      }
    } else if (target.action === "products" && onProductsClick) {
      onProductsClick(target.productParams || {});
    } else if (target.action === "category" && target.category && onSelectCategory) {
      onSelectCategory(target.category);
    }
  };

  return (
    <div
      className="hero-carousel-wrapper relative w-full group select-none mt-1 sm:mt-1.5"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="MohallaShop Promotional Carousel"
    >
      {/* ─── SLIDES CONTAINER ─── */}
      <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E8DFFF] bg-white shadow-2xs">
        <div
          className="flex w-full transition-transform duration-500 ease-out"
          style={{
            transform: `translateX(-${activeSlide * 100}%)`,
          }}
        >
          {/* SLIDE 1: Existing Animated Banner (100% Unaltered) */}
          <div className="w-full flex-shrink-0">
            {firstSlide}
          </div>

          {/* SLIDES 2, 3, 4: Promotional Banners (Exact Same Container Dimensions) */}
          {banners.map((banner) => (
            <div key={banner.id} className="w-full flex-shrink-0">
              <section
                className="hero-banner-root animate-fade-in"
                style={{
                  border: "none",
                  boxShadow: "none",
                  borderRadius: 0,
                  background: banner.bgGradient,
                }}
              >
                <div className="hero-banner-container">
                  {/* Left Column: Heading, Subtext, Badges & CTA */}
                  <div className="hero-content-col">
                    {/* Top Benefit/Badge Pill */}
                    <div
                      className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 rounded-full text-[8px] sm:text-[9.5px] font-black w-fit mb-1 sm:mb-1.5 shadow-2xs border border-black/5"
                      style={{
                        backgroundColor: banner.badgeBg,
                        color: banner.badgeColor,
                      }}
                    >
                      <span>{banner.badgeIcon}</span>
                      <span>{banner.badge}</span>
                      {banner.offerText && (
                        <span className="bg-white/80 px-1 rounded text-[7px] sm:text-[8.5px] font-extrabold ml-0.5">
                          {banner.offerText}
                        </span>
                      )}
                    </div>

                    {/* Main Headline */}
                    <h2 className="hero-main-heading">
                      <span className="block mb-0.5 sm:mb-1 sm:whitespace-nowrap">
                        {banner.title}
                      </span>
                      {banner.titleHighlight && (
                        <span className="block sm:whitespace-nowrap">
                          <span className="hero-brand-highlight">
                            {banner.titleHighlight}
                          </span>
                        </span>
                      )}
                    </h2>

                    {/* Subtext Paragraph */}
                    <p className="hero-subtext-para">
                      {banner.subtitle}
                    </p>

                    {/* Action Row with CTA */}
                    <div className="hero-actions-row">
                      <button
                        type="button"
                        onClick={() => handleBannerClick(banner)}
                        className="btn-hero-primary cursor-pointer active:scale-95 transition-transform"
                        aria-label={banner.ctaText}
                      >
                        <span>{banner.ctaText}</span>
                      </button>
                    </div>

                    {/* Feature Micro-Pills */}
                    <div className="hero-features-flow flex items-center gap-1 sm:gap-1.5 pt-0.5 sm:pt-1">
                      {banner.tags.map((tag, i) => (
                        <div key={i} className={`hero-feature-item ${i >= 2 ? "hidden sm:inline-flex" : ""}`}>
                          <span className="hero-feature-icon">{tag.icon}</span>
                          <span>{tag.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: High-Res Themed Visuals & Floating Badges */}
                  <div className="hero-visual-col relative flex items-center justify-center overflow-hidden p-2 sm:p-4">
                    {/* Visual 1: Fresh Produce Basket for Slide 2 */}
                    {banner.type === "fresh" && (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <img
                          src={banner.image}
                          alt={banner.imageAlt}
                          className="max-h-[120px] sm:max-h-[220px] md:max-h-[240px] w-auto object-contain drop-shadow-md rounded-xl sm:rounded-2xl transition-transform duration-300 hover:scale-105"
                          loading="lazy"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = "/images/combo-basket.jpg";
                          }}
                        />
                        {/* Floating Farm Fresh Pill */}
                        <div className="absolute top-1 sm:top-3 right-1 sm:right-4 bg-white/95 backdrop-blur-xs rounded-lg sm:rounded-xl px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-2xs border border-emerald-100 flex items-center gap-1">
                          <span className="text-xs sm:text-sm">🥕</span>
                          <div>
                            <div className="text-[7.5px] sm:text-[9px] font-black text-emerald-800 leading-tight">Mandi Direct</div>
                            <div className="text-[6.5px] sm:text-[7.5px] text-emerald-600 leading-tight">Daily Morning Stock</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Visual 2: Local Shop Storefront & Offer for Slide 3 */}
                    {banner.type === "shop" && (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <div className="w-[125px] sm:w-[200px] md:w-[230px] rounded-xl sm:rounded-2xl overflow-hidden shadow-md border border-amber-200 bg-white">
                          <img
                            src={banner.image}
                            alt={banner.imageAlt}
                            className="w-full h-16 sm:h-28 md:h-32 object-cover"
                            loading="lazy"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = "/images/1655522060985-6769176edff7.jpg";
                            }}
                          />
                          <div className="p-1 sm:p-2 bg-white flex items-center justify-between">
                            <div>
                              <div className="text-[8px] sm:text-[10px] font-black text-[#171329] truncate">Ramesh Kirana Store</div>
                              <div className="text-[6.5px] sm:text-[8px] text-[#16A34A] font-bold">★ 4.8 · Civil Lines</div>
                            </div>
                            <span className="text-[6.5px] sm:text-[8px] font-black bg-amber-100 text-amber-800 px-1 sm:px-1.5 py-0.5 rounded">Verified</span>
                          </div>
                        </div>
                        {/* Floating ₹50 OFF Stamp */}
                        <div className="absolute -top-1 sm:top-2 -left-1 sm:left-2 bg-gradient-to-r from-[#6C2BD9] to-[#8B5CF6] text-white rounded-lg sm:rounded-xl px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-md border border-white/40 flex items-center gap-1">
                          <span className="text-xs sm:text-sm">🏷️</span>
                          <div>
                            <div className="text-[7.5px] sm:text-[9.5px] font-black leading-tight">FLAT ₹50 OFF</div>
                            <div className="text-[6px] sm:text-[7px] text-purple-200 leading-tight">Min. Order ₹499</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Visual 3: Weekend Grocery Deals for Slide 4 */}
                    {banner.type === "deal" && (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <div className="w-[120px] sm:w-[195px] md:w-[225px] rounded-xl sm:rounded-2xl overflow-hidden shadow-md border border-rose-200 bg-white">
                          <img
                            src={banner.image}
                            alt={banner.imageAlt}
                            className="w-full h-16 sm:h-28 md:h-32 object-cover"
                            loading="lazy"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = "/images/1542838132-92c53300491e.jpg";
                            }}
                          />
                          <div className="p-1 sm:p-1.5 bg-gradient-to-r from-[#FFF5F5] to-white flex items-center justify-between">
                            <span className="text-[7px] sm:text-[8.5px] font-black text-[#6C2BD9]">Weekly Steals</span>
                            <span className="text-[6.5px] sm:text-[8px] text-[#DC2626] font-extrabold">Ends Sunday</span>
                          </div>
                        </div>
                        {/* Circular Starburst 20% OFF Badge */}
                        <div className="absolute -top-1 sm:top-1 -right-1 sm:right-2 w-9 h-9 sm:w-13 sm:h-13 rounded-full bg-[#EF4444] text-white flex flex-col items-center justify-center text-center font-black shadow-md border-2 border-dashed border-white">
                          <span className="text-[5px] sm:text-[7px] leading-tight">UP TO</span>
                          <span className="text-[9px] sm:text-[12px] leading-none">20%</span>
                          <span className="text-[5px] sm:text-[7px] leading-tight">OFF</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>
          ))}
        </div>
      </div>

      {/* ─── NAVIGATION DOTS (• ○ ○ ○) ─── */}
      <div className="absolute bottom-1.5 sm:bottom-2.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 sm:gap-2 bg-white/75 backdrop-blur-xs px-2.5 py-0.5 rounded-full shadow-2xs border border-purple-100/60">
        {Array.from({ length: totalSlides }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => goToSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`transition-all duration-300 cursor-pointer ${
              activeSlide === idx
                ? "w-4 sm:w-5 h-1 sm:h-1.5 rounded-full bg-[#6C2BD9]"
                : "w-1 sm:w-1.5 h-1 sm:h-1.5 rounded-full bg-slate-300 hover:bg-slate-400"
            }`}
          />
        ))}
      </div>

      {/* ─── DESKTOP PREV / NEXT CHEVRON BUTTONS ─── */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous promotional slide"
        className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-30 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/80 hover:bg-white text-[#171329] hover:text-[#6C2BD9] shadow-sm items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer active:scale-95 border border-black/5 font-bold text-sm"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next promotional slide"
        className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-30 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/80 hover:bg-white text-[#171329] hover:text-[#6C2BD9] shadow-sm items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer active:scale-95 border border-black/5 font-bold text-sm"
      >
        ›
      </button>
    </div>
  );
};

export default HomeHeroCarousel;
