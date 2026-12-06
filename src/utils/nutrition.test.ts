import { describe, expect, it } from 'vitest';
import { foodDatabase } from '../data/indianFoods';
import { nutritionFor, totalNutrition, type MealEntry } from './nutrition';

const roti = foodDatabase.find((food) => food.id === 'roti')!;
const rice = foodDatabase.find((food) => food.id === 'steamed-rice')!;

describe('nutritionFor', () => {
  it('returns the database values at exactly 100 grams', () => {
    expect(nutritionFor(roti, 100)).toEqual(roti.per100);
  });

  it('scales all nutrients by portion weight and quantity', () => {
    const amount = nutritionFor(roti, 35, 2);
    expect(amount.calories).toBeCloseTo(206.5);
    expect(amount.protein).toBeCloseTo(6.3);
    expect(amount.carbs).toBeCloseTo(38.5);
    expect(amount.fat).toBeCloseTo(2.8);
    expect(amount.fiber).toBeCloseTo(5.6);
  });
});

describe('totalNutrition', () => {
  it('adds multiple foods using their selected grams and quantities', () => {
    const entries: MealEntry[] = [
      { id: 'roti-1', foodId: roti.id, grams: 35, quantity: 2, servingLabel: '1 roti · 35 g' },
      { id: 'rice-1', foodId: rice.id, grams: 150, quantity: 1, servingLabel: '1 katori · 150 g' },
    ];

    const totals = totalNutrition(entries, foodDatabase);
    expect(totals.calories).toBeCloseTo(401.5);
    expect(totals.protein).toBeCloseTo(10.35);
    expect(totals.carbs).toBeCloseTo(80.5);
    expect(totals.fat).toBeCloseTo(3.25);
    expect(totals.fiber).toBeCloseTo(6.2);
  });

  it('ignores a saved item whose food is no longer in the database', () => {
    expect(totalNutrition([
      { id: 'missing', foodId: 'missing', grams: 100, quantity: 1, servingLabel: '100 g' },
    ], foodDatabase)).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
  });
});

describe('food data quality', () => {
  it('provides positive servings, nutrition source notes and non-negative nutrients', () => {
    expect(foodDatabase.length).toBeGreaterThanOrEqual(20);
    for (const food of foodDatabase) {
      expect(food.serving.grams).toBeGreaterThan(0);
      expect(food.source).toContain('IFCT 2017');
      for (const value of Object.values(food.per100)) expect(value).toBeGreaterThanOrEqual(0);
      expect(food.commonServings.some((serving) => serving.grams === food.serving.grams)).toBe(true);
    }
  });
});