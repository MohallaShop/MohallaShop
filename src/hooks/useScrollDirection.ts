import { useState, useEffect, useRef } from "react";

/**
 * Hook to detect scroll direction and hide/show bars on scroll.
 * - Scrolling DOWN past threshold -> isVisible = false
 * - Scrolling UP or near top -> isVisible = true
 */
export default function useScrollDirection(threshold: number = 20) {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    let ticking = false;

    const updateScroll = () => {
      const currentScrollY = window.scrollY;

      // Always show when near the very top of the page
      if (currentScrollY < 50) {
        setIsVisible(true);
        lastScrollY.current = currentScrollY;
        ticking = false;
        return;
      }

      const diff = currentScrollY - lastScrollY.current;

      // Only toggle if scroll difference exceeds threshold to avoid jitter
      if (Math.abs(diff) >= threshold) {
        if (diff > 0) {
          // Scrolling down -> hide
          setIsVisible(false);
        } else {
          // Scrolling up -> show
          setIsVisible(true);
        }
        lastScrollY.current = currentScrollY;
      }

      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  return isVisible;
}
