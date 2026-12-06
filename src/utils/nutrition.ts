import type { Food, Nutrients } from '../data/indianFoods';

export interface MealEntry {
  id: string;
  foodId: string;
  quantity: number;
  grams: number;
  servingLabel: string;
}

export const emptyNutrition: Nutrients = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  fiber: 0,
};

export function nutritionFor(food: Food, grams: number, quantity = 1): Nutrients {
  const scale = (grams / 100) * quantity;
  return {
    calories: food.per100.calories * scale,
    protein: food.per100.protein * scale,
    carbs: food.per100.carbs * scale,
    fat: food.per100.fat * scale,
    fiber: food.per100.fiber * scale,
  };
}

export function totalNutrition(entries: MealEntry[], foods: Food[]): Nutrients {
  return entries.reduce((total, entry) => {
    const food = foods.find((item) => item.id === entry.foodId);
    if (!food) return total;
    const amount = nutritionFor(food, entry.grams, entry.quantity);
    return {
      calories: total.calories + amount.calories,
      protein: total.protein + amount.protein,
      carbs: total.carbs + amount.carbs,
      fat: total.fat + amount.fat,
      fiber: total.fiber + amount.fiber,
    };
  }, { ...emptyNutrition });
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(value));
}

export function createEntry(food: Food): MealEntry {
  return {
    id: `${food.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    foodId: food.id,
    quantity: 1,
    grams: food.serving.grams,
    servingLabel: food.serving.label,
  };
}