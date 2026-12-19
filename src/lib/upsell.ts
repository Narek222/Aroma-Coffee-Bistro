import { isDrinkCategory } from "@/lib/modifiers";
import type { CategoryId, MenuItem } from "@/lib/types";

const CATEGORY_RANK: Record<CategoryId, number> = {
  desserts: 0,
  breakfast: 1,
  coffee: 2,
  cold: 3,
};

function popularScore(item: MenuItem) {
  return item.tags.includes("popular") ? 1 : 0;
}

/**
 * Smart upsell rules for the cart drawer:
 * 1. Drinks in cart, no dessert yet → suggest available Աղանդեր / Նախաճաշ.
 * 2. Otherwise → suggest available Հիթ (popular) items not already in the cart.
 * Items already in the cart are never suggested; popular items are preferred.
 */
export function getUpsellSuggestions(
  menu: MenuItem[],
  cartDetails: readonly { item: Pick<MenuItem, "id" | "category"> }[],
  limit = 3,
): MenuItem[] {
  const inCart = new Set(cartDetails.map((line) => line.item.id));
  const candidates = menu.filter(
    (item) => item.available && !inCart.has(item.id),
  );
  if (!candidates.length) return [];

  const hasDrink = cartDetails.some((line) =>
    isDrinkCategory(line.item.category),
  );
  const hasDessert = cartDetails.some(
    (line) => line.item.category === "desserts",
  );

  if (hasDrink && !hasDessert) {
    const desserts = candidates
      .filter((item) => item.category === "desserts")
      .sort((a, b) => popularScore(b) - popularScore(a));
    const breakfast = candidates
      .filter((item) => item.category === "breakfast")
      .sort((a, b) => popularScore(b) - popularScore(a));

    const picks = [...desserts.slice(0, limit)];
    if (picks.length < limit) {
      picks.push(...breakfast.slice(0, limit - picks.length));
    }
    if (picks.length) return picks.slice(0, limit);
    // No desserts or breakfast left: fall through to the popular rule.
  }

  const popular = candidates.filter((item) => item.tags.includes("popular"));
  const rest = candidates
    .filter((item) => !item.tags.includes("popular"))
    .sort(
      (a, b) =>
        CATEGORY_RANK[a.category] - CATEGORY_RANK[b.category] ||
        popularScore(b) - popularScore(a),
    );

  return [...popular, ...rest].slice(0, limit);
}
