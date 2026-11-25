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
  bgColor: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "grocery",
    title: "Fresh & Quality Groceries",
    subtitle: "From daily staples to your favorite brands — everything you need, at your doorstep.",
    category: "fruits-veg",
    src: "/hero/grocery-hero.webp",
    alt: "Fresh & Quality Groceries - Everyday Essentials for a Better Tomorrow",
    bgColor: "#063D22",
  },
  {
    id: "home-kitchen",
    title: "Home & Kitchen Essentials",
    subtitle: "Kitchenware • Home Essentials • Organize • Upgrade • Simplify",
    category: "household",
    src: "/hero/home-kitchen-hero.webp",
    alt: "Make Your Home More Beautiful - Kitchenware & Home Essentials",
    bgColor: "#EAE0D5",
  },
  {
    id: "snacks",
    title: "Tasty Snacks & Munchies",
    subtitle: "Chips • Biscuits • Beverages • Munchies • Popular Brands, Great Deals",
    category: "snacks",
    src: "/hero/snacks-hero.webp",
    alt: "Tasty Snacks Happier Moments - Popular Brands, Great Deals",
    bgColor: "#07351F",
  },
  {
    id: "beauty",
    title: "Beauty & Personal Care",
    subtitle: "Skincare • Haircare • Personal Care • Trusted Brands for Your Daily Care",
    category: "personal-care",
    src: "/hero/beauty-hero.webp",
    alt: "Look Good Feel Good - Beauty, Skincare & Personal Care",
    bgColor: "#F7BDCD",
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
      className="hero-carousel-wrapper homeherocarousel__section-001"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="MohallaShop Hero Banners"
    >
      {/* ─── SLIDES TRACK CONTAINER ─── */}
      <div className="homeherocarousel__card-001">
        <div
          className="homeherocarousel__layout-001"
          style={{ transform: `translateX(-${activeSlide * 100}%)` }}
        >
          {HERO_SLIDES.map((slide, idx) => (
            <article
              key={slide.id}
              className="homeherocarousel__article-001"
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${totalSlides}: ${slide.title}`}
              onClick={() => handleCategoryAction(slide)}
            >
              <div className="homeherocarousel__layout-002">
                <img
                  src={slide.src}
                  alt={slide.alt}
                  className="homeherocarousel__image-001"
                  loading={idx === 0 ? "eager" : "lazy"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                />
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* ─── PAGINATION PILLS (BOTTOM CENTER) ─── */}
      <div className="homeherocarousel__layout-003">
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
              className={`homeherocarousel__action-button-001 ${isCurrent
                  ? "homeherocarousel__action-button-002"
                  : "homeherocarousel__action-button-003"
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
