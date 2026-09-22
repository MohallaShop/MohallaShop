import type { CartItem } from "@/types";

export function normalizeProductName(name: string): string {
  if (!name) return "";
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export function isSameCartItem(
  a: { name: string; shop?: string },
  b: { name: string; shop?: string }
): boolean {
  return normalizeProductName(a.name) === normalizeProductName(b.name);
}

export function mergeCartItems(items: CartItem[]): CartItem[] {
  if (!Array.isArray(items)) return [];
  const map = new Map<string, CartItem>();

  for (const raw of items) {
    if (!raw || !raw.name) continue;
    const key = normalizeProductName(raw.name);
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
  const key = normalizeProductName(newItem.name);
  let found = false;

  const updated: CartItem[] = [];
  for (const item of items) {
    if (normalizeProductName(item.name) === key) {
      if (!found) {
        updated.push({
          ...item,
          ...newItem,
          qty: Math.min(99, Math.max(1, Number(item.qty) || 1) + qtyToAdd),
        });
        found = true;
      }
      // Duplicate items with identical name are absorbed into the single primary item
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

export function removeItemFromCart(items: CartItem[], name: string): CartItem[] {
  const key = normalizeProductName(name);
  return items
    .map((item) => {
      if (normalizeProductName(item.name) === key) {
        return { ...item, qty: item.qty - 1 };
      }
      return item;
    })
    .filter((item) => item.qty > 0);
}

export function updateItemQtyInCart(
  items: CartItem[],
  name: string,
  qty: number
): CartItem[] {
  const key = normalizeProductName(name);
  if (qty <= 0) {
    return items.filter((item) => normalizeProductName(item.name) !== key);
  }
  let found = false;
  const updated: CartItem[] = [];
  for (const item of items) {
    if (normalizeProductName(item.name) === key) {
      if (!found) {
        updated.push({ ...item, qty: Math.min(99, Math.max(1, qty)) });
        found = true;
      }
      // Absorb duplicate rows
    } else {
      updated.push(item);
    }
  }
  return updated;
}
