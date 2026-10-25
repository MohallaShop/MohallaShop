// packages/api-client/src/cartUtils.ts
// Pure utility functions for cart math and item manipulation

import type { CartItem } from "@mohallashop/shared-types";

export function normalizeProductName(name: string): string {
  if (!name) return "";
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export function getCartItemKey(item: {
  name: string;
  selectedSize?: string;
  selectedColor?: string;
}): string {
  if (!item || !item.name) return "";
  const base = normalizeProductName(item.name);
  const size = item.selectedSize ? `__${item.selectedSize.trim().toLowerCase()}` : "";
  const color = item.selectedColor ? `__${item.selectedColor.trim().toLowerCase()}` : "";
  return `${base}${size}${color}`;
}

export function hasMultipleVariants(product: any): boolean {
  if (!product) return false;
  if (product.__skipVariantModal) return false;
  const sizes = Array.isArray(product.sizes) ? product.sizes : [];
  const colors = Array.isArray(product.colors) ? product.colors : [];
  return sizes.length > 1 || colors.length > 1;
}

export function isSameCartItem(
  a: { name: string; shop?: string; selectedSize?: string; selectedColor?: string },
  b: { name: string; shop?: string; selectedSize?: string; selectedColor?: string }
): boolean {
  return getCartItemKey(a) === getCartItemKey(b);
}

export function mergeCartItems(items: CartItem[]): CartItem[] {
  if (!Array.isArray(items)) return [];
  const map = new Map<string, CartItem>();

  for (const raw of items) {
    if (!raw || !raw.name) continue;
    const key = getCartItemKey(raw);
    const existing = map.get(key);
    const itemQty = Math.max(1, Number(raw.qty) || 1);
    const itemPrice = Math.max(0, Number(raw.price) || 0);

    if (existing) {
      existing.qty = Math.min(99, existing.qty + itemQty);
      if (itemPrice > 0 && (!existing.price || existing.price === 0)) {
        existing.price = itemPrice;
      }
      if (!existing.img && raw.img) existing.img = raw.img;
      if (!existing.unit && (raw.unit || raw.weight)) {
        existing.unit = raw.unit || raw.weight;
        existing.weight = raw.unit || raw.weight;
      }
      if (!existing.mrp && raw.mrp) existing.mrp = raw.mrp;
      if (!existing.selectedSize && raw.selectedSize) existing.selectedSize = raw.selectedSize;
      if (!existing.selectedColor && raw.selectedColor) existing.selectedColor = raw.selectedColor;
    } else {
      const copy: CartItem = {
        ...raw,
        price: itemPrice,
        qty: itemQty,
      };
      map.set(key, copy);
    }
  }

  return Array.from(map.values());
}

export function addItemToCart(
  items: CartItem[],
  newItem: Omit<CartItem, "qty">,
  qtyToAdd = 1
): CartItem[] {
  if (!newItem || !newItem.name) return items;
  const key = getCartItemKey(newItem);
  let found = false;

  const updated: CartItem[] = [];
  for (const item of items) {
    if (getCartItemKey(item) === key) {
      if (!found) {
        updated.push({
          ...item,
          ...newItem,
          qty: Math.min(99, Math.max(1, Number(item.qty) || 1) + qtyToAdd),
        });
        found = true;
      }
    } else {
      updated.push(item);
    }
  }

  if (!found) {
    updated.push({
      ...newItem,
      qty: Math.min(99, Math.max(1, qtyToAdd)),
    });
  }

  return updated;
}

export function removeItemFromCart(
  items: CartItem[],
  nameOrKey: string,
  selectedSize?: string,
  selectedColor?: string
): CartItem[] {
  const targetKey =
    selectedSize || selectedColor
      ? getCartItemKey({ name: nameOrKey, selectedSize, selectedColor })
      : normalizeProductName(nameOrKey);

  let removed = false;
  return items
    .map((item) => {
      const itemKey = getCartItemKey(item);
      const isMatch =
        selectedSize || selectedColor
          ? itemKey === targetKey
          : normalizeProductName(item.name) === targetKey;

      if (!removed && isMatch) {
        removed = true;
        return { ...item, qty: item.qty - 1 };
      }
      return item;
    })
    .filter((item) => item.qty > 0);
}

export function updateItemQtyInCart(
  items: CartItem[],
  nameOrKey: string,
  newQty: number,
  selectedSize?: string,
  selectedColor?: string
): CartItem[] {
  const targetKey =
    selectedSize || selectedColor
      ? getCartItemKey({ name: nameOrKey, selectedSize, selectedColor })
      : normalizeProductName(nameOrKey);

  if (newQty <= 0) {
    return items.filter((item) => {
      const itemKey = getCartItemKey(item);
      return selectedSize || selectedColor
        ? itemKey !== targetKey
        : normalizeProductName(item.name) !== targetKey;
    });
  }
  return items.map((item) => {
    const itemKey = getCartItemKey(item);
    const isMatch =
      selectedSize || selectedColor
        ? itemKey === targetKey
        : normalizeProductName(item.name) === targetKey;

    if (isMatch) {
      return { ...item, qty: Math.min(99, newQty) };
    }
    return item;
  });
}

export function calculateCartTotals(items: CartItem[], deliveryFee = 25, platformFee = 5) {
  const itemsTotal = items.reduce((acc, it) => acc + (it.price || 0) * (it.qty || 1), 0);
  const total = itemsTotal > 0 ? itemsTotal + deliveryFee + platformFee : 0;
  return {
    itemsTotal,
    deliveryFee: itemsTotal > 0 ? deliveryFee : 0,
    platformFee: itemsTotal > 0 ? platformFee : 0,
    total,
  };
}
