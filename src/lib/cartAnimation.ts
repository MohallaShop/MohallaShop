/**
 * High-performance GPU-accelerated cart fly animation utility.
 * Spawns a floating particle/thumbnail from the clicked product card/button
 * and curves it smoothly into the floating cart or header cart icon.
 * 
 * Non-blocking: animation failure never impacts cart state.
 */

export type FlyItemOptions = {
  img?: string;
  emoji?: string;
  name?: string;
};

export function flyItemToCart(
  sourceEventOrEl?: React.MouseEvent | HTMLElement | DOMRect | null,
  item?: FlyItemOptions,
  onComplete?: () => void
) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    onComplete?.();
    return;
  }

  try {
    // 1. Calculate start position
    let startX = window.innerWidth / 2;
    let startY = window.innerHeight / 2;

    if (sourceEventOrEl) {
      if ("clientX" in sourceEventOrEl && typeof sourceEventOrEl.clientX === "number") {
        startX = sourceEventOrEl.clientX;
        startY = sourceEventOrEl.clientY;
      } else if ("getBoundingClientRect" in sourceEventOrEl) {
        const rect = sourceEventOrEl.getBoundingClientRect();
        startX = rect.left + rect.width / 2;
        startY = rect.top + rect.height / 2;
      } else if ("left" in sourceEventOrEl && typeof sourceEventOrEl.left === "number") {
        startX = sourceEventOrEl.left + sourceEventOrEl.width / 2;
        startY = sourceEventOrEl.top + sourceEventOrEl.height / 2;
      }
    }

    // 2. Calculate target position (floating cart bar or header cart icon)
    let targetX = window.innerWidth - 80;
    let targetY = window.innerHeight - 60;

    const cartBarEl = document.querySelector("#floating-cart-bar, .floating-cart-anchor");
    const headerCartEl = document.querySelector(".header-cart-btn");

    if (cartBarEl) {
      const rect = cartBarEl.getBoundingClientRect();
      targetX = rect.left + rect.width * 0.75;
      targetY = rect.top + rect.height / 2;
    } else if (headerCartEl) {
      const rect = headerCartEl.getBoundingClientRect();
      targetX = rect.left + rect.width / 2;
      targetY = rect.top + rect.height / 2;
    }

    // 3. Create DOM particle
    const particle = document.createElement("div");
    particle.className = "cart-fly-particle";
    Object.assign(particle.style, {
      position: "fixed",
      left: `${startX}px`,
      top: `${startY}px`,
      width: "36px",
      height: "36px",
      marginLeft: "-18px",
      marginTop: "-18px",
      borderRadius: "9999px",
      backgroundColor: "#ffffff",
      border: "2px solid #5B21F5",
      boxShadow: "0 8px 24px rgba(91, 33, 245, 0.45)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      zIndex: "9999",
      pointerEvents: "none",
      willChange: "transform, opacity",
    });

    if (item?.img) {
      const img = document.createElement("img");
      img.src = item.img;
      img.alt = item.name || "Product";
      Object.assign(img.style, {
        width: "100%",
        height: "100%",
        objectFit: "cover",
      });
      particle.appendChild(img);
    } else {
      const text = document.createElement("span");
      text.textContent = item?.emoji || "🛍️";
      text.style.fontSize = "16px";
      particle.appendChild(text);
    }

    document.body.appendChild(particle);

    const deltaX = targetX - startX;
    const deltaY = targetY - startY;

    // Curved parabolic trajectory keyframes
    const keyframes = [
      {
        transform: "translate3d(0, 0, 0) scale(1)",
        opacity: 1,
      },
      {
        transform: `translate3d(${deltaX * 0.45}px, ${deltaY * 0.2 - 45}px, 0) scale(0.9)`,
        opacity: 0.95,
        offset: 0.4,
      },
      {
        transform: `translate3d(${deltaX * 0.8}px, ${deltaY * 0.65}px, 0) scale(0.65)`,
        opacity: 0.85,
        offset: 0.75,
      },
      {
        transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(0.25)`,
        opacity: 0,
      },
    ];

    const animation = particle.animate(keyframes, {
      duration: 450,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    });

    const cleanup = () => {
      if (particle.parentNode) {
        particle.parentNode.removeChild(particle);
      }
      onComplete?.();
    };

    animation.onfinish = cleanup;
    animation.oncancel = cleanup;

    // Safety fallback
    setTimeout(cleanup, 600);
  } catch (err) {
    console.warn("flyItemToCart animation error:", err);
    onComplete?.();
  }
}
