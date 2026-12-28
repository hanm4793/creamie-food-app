// Món tự thêm trong "Kho món" (lưu localStorage). Món có tag đầy đủ sẽ vào pool random.

import type { DishTags } from '../data/mealTags';
import type { PoolDish } from './randomMeal';
import type { Recipe } from '../types';

export const CUSTOM_DISHES_KEY = 'choe_v2_custom_dishes';

export interface CustomDish {
  id: string;
  name: string;
  minutes: number;
  tags: DishTags;
  isVegan: boolean;
}

export function loadCustomDishes(): CustomDish[] {
  try {
    const raw = localStorage.getItem(CUSTOM_DISHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomDish[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomDishes(list: CustomDish[]): void {
  try {
    localStorage.setItem(CUSTOM_DISHES_KEY, JSON.stringify(list));
  } catch {
    // bỏ qua lỗi lưu trữ
  }
}

/** Đổi món tự thêm thành Recipe để dùng chung màn chi tiết và pool ghép bữa. */
export function customToRecipe(c: CustomDish): Recipe {
  return {
    id: c.id,
    name: c.name,
    category: c.tags.roles.includes('main')
      ? 'main'
      : c.tags.roles.includes('soup')
      ? 'soup'
      : 'side',
    prepMinutes: c.minutes,
    kcalPerPerson: 0,
    image: '',
    vesselType: 'plate',
    tags: { vegan: c.isVegan },
    creamieNote: 'Món do bạn tự thêm vào kho.',
    ingredients: [],
    seasonings: [],
    steps: [],
  };
}

export function customToPoolDish(c: CustomDish): PoolDish {
  return { recipe: customToRecipe(c), tags: c.tags };
}
