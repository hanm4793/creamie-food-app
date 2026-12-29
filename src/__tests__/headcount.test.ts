import { describe, expect, it } from 'vitest';
import { RECIPE_MAP } from '../data/recipes';
import { getDishScaledStats, marketKeyOf, toBaseUnit, aggregateMarketItemsForDay } from '../utils/mealEngine';
import type { MealCourses, PortionPreferences } from '../types';

const basePrefs: PortionPreferences = {
  peopleCount: 4,
  dietModes: [],
  mainCookingHabit: 'cook_once',
  veggieLevel: 'normal',
  riceId: 'gao-thuong',
};

const DISH = 'thit-rang-chay-canh';
const empty = { main: '', soup: '', middle: '', side: '', dessert: '' } as MealCourses;

describe('P0 — khẩu phần theo đúng bữa / mâm', () => {
  it('Thịt rang cháy cạnh: 2 người ra đúng nửa lượng so với 4 người, giá cũng theo 2 người', () => {
    const r = RECIPE_MAP[DISH];
    const four = getDishScaledStats(r, { ...basePrefs, peopleCount: 4 });
    const two = getDishScaledStats(r, { ...basePrefs, peopleCount: 2 });
    expect(two.scaledIngredients.length).toBe(four.scaledIngredients.length);
    two.scaledIngredients.forEach((ing, i) => {
      const ref = four.scaledIngredients[i];
      expect(ing.name).toBe(ref.name);
      // làm tròn theo đơn vị: g/ml bước 5, còn lại 0.1 — nên cho dung sai đúng bước làm tròn
      const tol = ing.unit === 'g' || ing.unit === 'ml' ? 5 : 1;
      expect(Math.abs(ing.amount - ref.amount / 2)).toBeLessThanOrEqual(tol);
    });
    if (four.totalPrice !== null && two.totalPrice !== null) {
      expect(two.totalPrice).toBeLessThan(four.totalPrice);
    }
  });

  it('khoá gộp đi chợ chuẩn hoá tên và đơn vị, dùng chung cho mọi nguồn', () => {
    expect(marketKeyOf('  Hành  Lá ', 'g')).toBe(marketKeyOf('hành lá', 'g'));
    expect(marketKeyOf('Thịt', 'kg')).toBe(marketKeyOf('thịt', 'g'));
    expect(toBaseUnit('kg', 0.5)).toEqual({ unit: 'g', amount: 500 });
  });

  it('tổng hợp đi chợ theo từng bữa: mỗi bữa scale theo headcount của chính nó (không scale hai lần)', () => {
    const one = aggregateMarketItemsForDay({ ...empty, main: DISH }, empty, { ...basePrefs, peopleCount: 2 }, 'T');
    const two = aggregateMarketItemsForDay({ ...empty, main: DISH }, empty, { ...basePrefs, peopleCount: 4 }, 'T');
    const meat = (items: typeof one) => items.find((i) => i.name.toLowerCase().includes('thịt'))?.amount ?? 0;
    expect(meat(one) * 2).toBeCloseTo(meat(two), 0);
  });
});
