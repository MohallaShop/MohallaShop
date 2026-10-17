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
                    <div className="hero-features-flow flex items-center flex-wrap gap-1 sm:gap-1.5 pt-0.5 sm:pt-1">
                      {banner.tags.map((tag, i) => (
                        <div key={i} className={`hero-feature-item ${i >= 2 ? "hidden sm:inline-flex" : ""}`}>
                          <span className="hero-feature-icon">{tag.icon}</span>
                          <span>{tag.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Modern Quick-Commerce 3D Visuals & Glass Badges */}
                  <div className="hero-visual-col relative flex items-center justify-center overflow-hidden p-2 sm:p-4">
                    {/* Visual 1: Mandi Fresh Harvest for Slide 2 */}
                    {banner.type === "fresh" && (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <div className="absolute w-28 h-28 sm:w-44 sm:h-44 rounded-full bg-emerald-400/20 blur-xl pointer-events-none" />
                        <img
                          src={banner.image}
                          alt={banner.imageAlt}
                          className="max-h-[125px] min-[400px]:max-h-[145px] sm:max-h-[210px] md:max-h-[230px] w-auto object-contain drop-shadow-xl transition-transform duration-300 hover:scale-105 select-none"
                          loading="lazy"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = "/images/combo-basket.jpg";
                          }}
                        />
                        {/* Floating Mandi Direct Pill */}
                        <div className="absolute top-1 sm:top-2.5 right-1 sm:right-3 bg-white/95 backdrop-blur-md rounded-lg sm:rounded-xl px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-md border border-emerald-100 flex items-center gap-1 sm:gap-1.5">
                          <span className="text-xs sm:text-sm">🌱</span>
                          <div>
                            <div className="text-[7.5px] sm:text-[9.5px] font-black text-emerald-800 leading-tight">Mandi Direct</div>
                            <div className="text-[6px] sm:text-[7.5px] text-emerald-600 font-semibold leading-tight">Daily Morning Harvest</div>
                          </div>
                        </div>
                        {/* Floating Discount Pill */}
                        <div className="absolute bottom-1 sm:bottom-2.5 left-1 sm:left-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg sm:rounded-xl px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-md border border-white/40 flex items-center gap-1">
                          <span className="text-[7.5px] sm:text-[9.5px] font-black tracking-wide">UP TO 40% OFF</span>
                        </div>
                      </div>
                    )}

                    {/* Visual 2: Super Kirana Savings for Slide 3 */}
                    {banner.type === "shop" && (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <div className="absolute w-28 h-28 sm:w-44 sm:h-44 rounded-full bg-amber-400/25 blur-xl pointer-events-none" />
                        <img
                          src={banner.image}
                          alt={banner.imageAlt}
                          className="max-h-[125px] min-[400px]:max-h-[145px] sm:max-h-[210px] md:max-h-[230px] w-auto object-contain drop-shadow-xl transition-transform duration-300 hover:scale-105 select-none"
                          loading="lazy"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = "/categories/home-atta-dal.jpg";
                          }}
                        />
                        {/* Floating FLAT ₹50 OFF Pill */}
                        <div className="absolute top-1 sm:top-2.5 right-1 sm:right-3 bg-gradient-to-r from-[#6C2BD9] to-[#8B5CF6] text-white rounded-lg sm:rounded-xl px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-md border border-white/40 flex items-center gap-1 sm:gap-1.5">
                          <span className="text-xs sm:text-sm">🏷️</span>
                          <div>
                            <div className="text-[7.5px] sm:text-[9.5px] font-black leading-tight">FLAT ₹50 OFF</div>
                            <div className="text-[6px] sm:text-[7.5px] text-purple-200 font-medium leading-tight">Min Order ₹499</div>
                          </div>
                        </div>
                        {/* Floating Verified Kirana Pill */}
                        <div className="absolute bottom-1 sm:bottom-2.5 left-1 sm:left-3 bg-white/95 backdrop-blur-md rounded-lg sm:rounded-xl px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-md border border-amber-200/80 flex items-center gap-1">
                          <span className="text-xs">⭐</span>
                          <span className="text-[7.5px] sm:text-[9px] font-black text-amber-900 leading-tight">Ramesh Kirana Store</span>
                        </div>
                      </div>
                    )}

                    {/* Visual 3: Snacks & Munchies Festival for Slide 4 */}
                    {banner.type === "deal" && (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <div className="absolute w-28 h-28 sm:w-44 sm:h-44 rounded-full bg-rose-400/25 blur-xl pointer-events-none" />
                        <img
                          src={banner.image}
                          alt={banner.imageAlt}
                          className="max-h-[125px] min-[400px]:max-h-[145px] sm:max-h-[210px] md:max-h-[230px] w-auto object-contain drop-shadow-xl transition-transform duration-300 hover:scale-105 select-none"
                          loading="lazy"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = "/categories/home-snacks.jpg";
                          }}
                        />
                        {/* Floating 15-Min Delivery Badge */}
                        <div className="absolute top-1 sm:top-2.5 right-1 sm:right-3 bg-white/95 backdrop-blur-md rounded-lg sm:rounded-xl px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-md border border-pink-200 flex items-center gap-1">
                          <span className="text-xs sm:text-sm">⚡</span>
                          <div>
                            <div className="text-[7.5px] sm:text-[9.5px] font-black text-[#9D174D] leading-tight">15-Min Munchies</div>
                            <div className="text-[6px] sm:text-[7.5px] text-pink-600 font-semibold leading-tight">Chai Time Specials</div>
                          </div>
                        </div>
                        {/* Floating 30% OFF Pill */}
                        <div className="absolute bottom-1 sm:bottom-2.5 left-1 sm:left-3 bg-gradient-to-r from-pink-600 to-rose-600 text-white rounded-lg sm:rounded-xl px-2 sm:px-2.5 py-0.5 sm:py-1 shadow-md border border-white/40 flex items-center gap-1">
                          <span className="text-[7.5px] sm:text-[9.5px] font-black tracking-wide">UP TO 30% OFF</span>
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
