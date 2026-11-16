import { useState, useEffect, useRef } from "react";
/**
 * Robust hook to detect scroll direction and hide/show bars on scroll.
 * Uses accumulated delta deadband to completely eliminate jitter / bouncing.
 * - Scrolling DOWN past accumulated threshold -> isVisible = false
 * - Scrolling UP past reverse threshold or near top -> isVisible = true
 */
export default function useScrollDirection(downThreshold = 20, upThreshold = 8) {
    const [isVisible, setIsVisible] = useState(true);
    const isVisibleRef = useRef(true);
    const lastScrollY = useRef(0);
    const accumulatedDelta = useRef(0);
    useEffect(() => {
        let ticking = false;
        // Initialize with current scroll position
        lastScrollY.current = Math.max(0, window.scrollY || document.documentElement.scrollTop);
        const updateScroll = () => {
            const currentScrollY = Math.max(0, window.scrollY || document.documentElement.scrollTop);
            // Always show near the top of the page
            if (currentScrollY < 50) {
                if (!isVisibleRef.current) {
                    isVisibleRef.current = true;
                    setIsVisible(true);
                }
                accumulatedDelta.current = 0;
                lastScrollY.current = currentScrollY;
                ticking = false;
                return;
            }
            // Ignore overscroll bounce at bottom of page
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight - 15);
            if (currentScrollY >= maxScroll) {
                lastScrollY.current = currentScrollY;
                ticking = false;
                return;
            }
            const diff = currentScrollY - lastScrollY.current;
            // If user switched scroll direction, reset the accumulated delta
            if ((diff > 0 && accumulatedDelta.current < 0) || (diff < 0 && accumulatedDelta.current > 0)) {
                accumulatedDelta.current = 0;
            }
            accumulatedDelta.current += diff;
            // Only switch after passing accumulated threshold
            if (accumulatedDelta.current > downThreshold) {
                // Scrolled down sufficiently -> hide
                if (isVisibleRef.current) {
                    isVisibleRef.current = false;
                    setIsVisible(false);
                }
                accumulatedDelta.current = 0;
            }
            else if (accumulatedDelta.current < -upThreshold) {
                // Scrolled up slightly -> show immediately
                if (!isVisibleRef.current) {
                    isVisibleRef.current = true;
                    setIsVisible(true);
                }
                accumulatedDelta.current = 0;
            }
            lastScrollY.current = currentScrollY;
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
    }, [downThreshold, upThreshold]);
    return isVisible;
}
