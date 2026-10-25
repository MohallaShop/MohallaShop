import React, { useState, useEffect, useRef, useCallback } from "react";
import type { Shop } from "@/types";

export interface HomeHeroCarouselProps {
  firstSlide?: React.ReactNode;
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

interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  src: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "grocery",
    title: "Fresh & Quality Groceries",
    subtitle: "From daily staples to your favorite brands — everything you need, at your doorstep.",
    category: "fruits-veg",
    src: "/hero/grocery-hero.png",
    alt: "Fresh & Quality Groceries - Everyday Essentials for a Better Tomorrow",
  },
  {
    id: "home-kitchen",
    title: "Home & Kitchen Essentials",
    subtitle: "Kitchenware • Home Essentials • Organize • Upgrade • Simplify",
    category: "household",
    src: "/hero/home-kitchen-hero.png",
    alt: "Make Your Home More Beautiful - Kitchenware & Home Essentials",
  },
  {
    id: "snacks",
    title: "Tasty Snacks & Munchies",
    subtitle: "Chips • Biscuits • Beverages • Munchies • Popular Brands, Great Deals",
    category: "snacks",
    src: "/hero/snacks-hero.jpg",
    alt: "Tasty Snacks Happier Moments - Popular Brands, Great Deals",
  },
  {
    id: "beauty",
    title: "Beauty & Personal Care",
    subtitle: "Skincare • Haircare • Personal Care • Trusted Brands for Your Daily Care",
    category: "personal-care",
    src: "/hero/beauty-hero.png",
    alt: "Look Good Feel Good - Beauty, Skincare & Personal Care",
  },
];

export const HomeHeroCarousel: React.FC<HomeHeroCarouselProps> = ({
  onProductsClick,
  onSelectCategory,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalSlides = HERO_SLIDES.length;

  const goToSlide = useCallback((index: number) => {
    setActiveSlide((index + totalSlides) % totalSlides);
  }, [totalSlides]);

  const nextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Autoplay interval: 6.0s, pauses on hover or touch
  useEffect(() => {
    if (isPaused) return;

    timerRef.current = setTimeout(() => {
      nextSlide();
    }, 6000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [activeSlide, isPaused, nextSlide]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "ArrowRight") nextSlide();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide]);

  // Touch swipe handling for mobile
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

  const handleCategoryAction = (slide: HeroSlide) => {
    if (onProductsClick) {
      onProductsClick({
        category: slide.title,
        title: slide.title,
        subtitle: slide.subtitle,
      });
    } else if (onSelectCategory) {
      onSelectCategory(slide.category);
    }
  };

  return (
    <section
      className="hero-carousel-wrapper relative w-full group select-none mt-1 sm:mt-1.5"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="MohallaShop Hero Banners"
    >
      {/* ─── SLIDES TRACK CONTAINER ─── */}
      <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E8DFFF] bg-white shadow-xs">
        <div
          className="flex w-full transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
        >
          {HERO_SLIDES.map((slide, idx) => (
            <article
              key={slide.id}
              className="w-full flex-shrink-0 relative overflow-hidden cursor-pointer"
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${totalSlides}: ${slide.title}`}
              onClick={() => handleCategoryAction(slide)}
            >
              <div className="relative w-full aspect-[2/1] sm:aspect-[2.6/1] lg:aspect-[3.8/1] max-h-[260px] sm:max-h-[320px] lg:max-h-[370px] overflow-hidden bg-slate-900">
                <img
                  src={slide.src}
                  alt={slide.alt}
                  className="w-full h-full object-cover object-center select-none pointer-events-none"
                  loading={idx === 0 ? "eager" : "lazy"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                />
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* ─── CAROUSEL NAVIGATION ARROWS (CLEAN GLASS BUTTONS) ─── */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          prevSlide();
        }}
        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/35 hover:bg-black/60 text-white flex items-center justify-center font-bold text-base sm:text-xl transition-all shadow-md z-30 cursor-pointer opacity-70 group-hover:opacity-100"
        aria-label="Previous Slide"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          nextSlide();
        }}
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/35 hover:bg-black/60 text-white flex items-center justify-center font-bold text-base sm:text-xl transition-all shadow-md z-30 cursor-pointer opacity-70 group-hover:opacity-100"
        aria-label="Next Slide"
      >
        ›
      </button>

      {/* ─── PAGINATION PILLS (BOTTOM CENTER) ─── */}
      <div className="absolute bottom-2.5 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2 z-30 pointer-events-auto">
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = activeSlide === idx;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToSlide(idx);
              }}
              className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer ${
                isCurrent
                  ? "w-6 sm:w-8 bg-white shadow-sm"
                  : "w-1.5 sm:w-2 bg-white/50 hover:bg-white/80"
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          );
        })}
      </div>
    </section>
  );
};

export default HomeHeroCarousel;
