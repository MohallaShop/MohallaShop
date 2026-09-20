import React, { useState, useEffect } from "react";

export type FlyingItem = {
  id: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  img?: string;
  emoji?: string;
  name: string;
};

type ItemListener = (items: FlyingItem[]) => void;
type ReactionListener = () => void;

let flyingItems: FlyingItem[] = [];
const itemListeners = new Set<ItemListener>();
const reactionListeners = new Set<ReactionListener>();

function notifyItemListeners() {
  itemListeners.forEach((fn) => fn([...flyingItems]));
}

export function notifyCartReaction() {
  reactionListeners.forEach((fn) => fn());
}

export function subscribeFlyingItems(listener: ItemListener): () => void {
  itemListeners.add(listener);
  listener([...flyingItems]);
  return () => {
    itemListeners.delete(listener);
  };
}

export function subscribeCartReaction(listener: ReactionListener): () => void {
  reactionListeners.add(listener);
  return () => {
    reactionListeners.delete(listener);
  };
}

/**
 * Triggers the flying thumbnail animation from the clicked button / product towards the floating cart bar.
 */
export function triggerFlyToCart(
  item: { name: string; img?: string; emoji?: string },
  source?: HTMLElement | React.MouseEvent | { clientX: number; clientY: number } | DOMRect | null
) {
  if (typeof window === "undefined") return;

  // Desktop only: Do not play flying thumbnail animation on mobile or tablet (< 1024px)
  if (window.innerWidth < 1024) return;

  // 1. Calculate Start Coordinates
  let startX = window.innerWidth / 2;
  let startY = window.innerHeight / 2;

  if (source) {
    if ("left" in source && "top" in source && typeof source.left === "number") {
      // DOMRect
      startX = source.left + source.width / 2;
      startY = source.top + source.height / 2;
    } else if ("clientX" in source && typeof source.clientX === "number") {
      // MouseEvent or Point
      startX = source.clientX;
      startY = source.clientY;
    } else if ("getBoundingClientRect" in source && typeof source.getBoundingClientRect === "function") {
      // HTMLElement
      const rect = source.getBoundingClientRect();
      startX = rect.left + rect.width / 2;
      startY = rect.top + rect.height / 2;
    }
  } else if (document.activeElement && document.activeElement !== document.body) {
    const rect = document.activeElement.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      startX = rect.left + rect.width / 2;
      startY = rect.top + rect.height / 2;
    }
  }

  // 2. Calculate End Target Coordinates (Floating Cart Bar or Cart Anchor)
  let endX = window.innerWidth > 768 ? window.innerWidth - 180 : window.innerWidth / 2;
  let endY = window.innerHeight - 60;

  const targetEl =
    document.getElementById("floating-cart-anchor") ||
    document.querySelector(".floating-cart-bar") ||
    document.getElementById("header-cart-btn");

  if (targetEl) {
    const rect = targetEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      endX = rect.left + 35; // Land near thumbnail cluster
      endY = rect.top + rect.height / 2;
    }
  }

  const dx = endX - startX;
  const dy = endY - startY;

  const particle: FlyingItem = {
    id: Date.now() + Math.random(),
    startX,
    startY,
    dx,
    dy,
    img: item.img,
    emoji: item.emoji,
    name: item.name,
  };

  flyingItems.push(particle);
  notifyItemListeners();

  // At ~380ms (as particle lands), trigger cart bar reaction & sound/vibration if supported
  setTimeout(() => {
    notifyCartReaction();
  }, 380);

  // Remove particle after full animation completes (480ms)
  setTimeout(() => {
    flyingItems = flyingItems.filter((p) => p.id !== particle.id);
    notifyItemListeners();
  }, 480);
}

/**
 * Overlay component rendered once in the app root to display all active flying particles with 60fps GPU transforms.
 */
export function FlyToCartOverlay() {
  const [items, setItems] = useState<FlyingItem[]>([]);

  useEffect(() => {
    return subscribeFlyingItems(setItems);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden" aria-hidden="true">
      {items.map((p) => (
        <div
          key={p.id}
          className="flying-cart-particle"
          style={
            {
              "--start-x": `${p.startX - 20}px`,
              "--start-y": `${p.startY - 20}px`,
              "--dx": `${p.dx}px`,
              "--dy": `${p.dy}px`,
            } as React.CSSProperties
          }
        >
          {p.img ? (
            <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-base select-none">{p.emoji || "🛍️"}</span>
          )}
        </div>
      ))}
    </div>
  );
}
