import { BASE_ITEM, INGREDIENTS } from "@/lib/menu";

const ingredientPriceById = new Map(INGREDIENTS.map((ingredient) => [ingredient.id, ingredient.price]));

export function calculateVerifiedTotal(ingredientIds: string[]) {
  return ingredientIds.reduce((total, ingredientId) => {
    const price = ingredientPriceById.get(ingredientId);

    if (price === undefined) {
      throw new Error(`Unknown ingredient: ${ingredientId}`);
    }

    return total + price;
  }, BASE_ITEM.price);
}

export function normalizeIngredientIds(ingredientIds: string[]) {
  return Array.from(new Set(ingredientIds));
}
