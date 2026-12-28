// Món tự tạo + tick bước nấu. Hàm thuần, không đụng React.
// Món mẫu (seed) không bao giờ bị sửa/xoá: chỉ id bắt đầu bằng CUSTOM_PREFIX mới được thao tác.
import type { DishCategory, IngredientItem, MarketStall, Recipe } from '../types';

export const CUSTOM_RECIPES_KEY = 'choe_custom_recipes_v1';
export const STEP_CHECKS_KEY = 'choe_step_checks_v1';
export const CUSTOM_PREFIX = 'custom_';
export const CUSTOM_VERSION = 1;
export const PLACEHOLDER_IMAGE = '/assets/dishes/placeholder-dish.svg';

export const CATEGORY_OPTIONS: Array<{ id: DishCategory; label: string }> = [
  { id: 'main', label: 'Món chính' },
  { id: 'soup', label: 'Canh' },
  { id: 'middle', label: 'Món giữa' },
  { id: 'side', label: 'Món ăn kèm' },
];

export interface CustomIngredientInput {
  name: string;
  amount: number;
  unit: string;
  price: number | null;
}

export interface CustomRecipeInput {
  name: string;
  category: DishCategory;
  prepMinutes: number;
  ingredients: CustomIngredientInput[];
  steps: string[];
}

export function isCustomRecipe(id: string): boolean {
  return id.startsWith(CUSTOM_PREFIX);
}

/** Kiểm tra đầu vào, trả về danh sách lỗi (rỗng = hợp lệ). */
export function validateCustomRecipe(input: CustomRecipeInput): string[] {
  const errs: string[] = [];
  if (!input.name.trim()) errs.push('Cần nhập tên món.');
  if (!Number.isFinite(input.prepMinutes) || input.prepMinutes < 1 || input.prepMinutes > 600) {
    errs.push('Thời gian chuẩn bị phải từ 1 đến 600 phút.');
  }
  const named = input.ingredients.filter((i) => i.name.trim());
  if (named.length === 0) errs.push('Cần ít nhất 1 nguyên liệu.');
  for (const i of named) {
    if (!(i.amount > 0)) errs.push(`Số lượng "${i.name.trim()}" phải lớn hơn 0.`);
    if (i.price !== null && !(i.price >= 0)) errs.push(`Giá "${i.name.trim()}" không hợp lệ.`);
  }
  if (input.steps.filter((s) => s.trim()).length === 0) errs.push('Cần ít nhất 1 bước nấu.');
  return errs;
}

/** Chuyển đầu vào thành Recipe dùng chung với app (ảnh placeholder, không có kcal). */
export function toRecipe(id: string, input: CustomRecipeInput): Recipe {
  const ingredients: IngredientItem[] = input.ingredients
    .filter((i) => i.name.trim())
    .map((i) => ({
      name: i.name.trim(),
      amount: i.amount,
      unit: i.unit.trim() || 'phần',
      price: i.price,
      stall: 'veggie_fruit' as MarketStall,
      emoji: '🍽️',
    }));
  return {
    id,
    name: input.name.trim(),
    category: input.category,
    prepMinutes: input.prepMinutes,
    kcalPerPerson: null,
    image: PLACEHOLDER_IMAGE,
    vesselType: 'plate',
    tags: {},
    creamieNote: 'Món tự tạo của bạn.',
    ingredients,
    seasonings: [],
    steps: input.steps.map((s) => s.trim()).filter(Boolean),
  };
}

export function newCustomId(existing: string[]): string {
  let id: string;
  do {
    id = `${CUSTOM_PREFIX}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  } while (existing.includes(id));
  return id;
}

/** Đọc kho món tự tạo; bỏ mục hỏng, trả về số mục đã bỏ. */
export function parseCustomStore(raw: string | null): { recipes: Recipe[]; inputs: Record<string, CustomRecipeInput>; dropped: number } {
  const empty = { recipes: [], inputs: {}, dropped: 0 };
  if (!raw) return empty;
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return { ...empty, dropped: 1 }; }
  const obj = data as { version?: number; items?: unknown };
  if (!obj || obj.version !== CUSTOM_VERSION || !Array.isArray(obj.items)) return empty;
  const recipes: Recipe[] = [];
  const inputs: Record<string, CustomRecipeInput> = {};
  let dropped = 0;
  for (const raw of obj.items as Array<{ id?: unknown; input?: unknown }>) {
    const id = raw?.id;
    const input = raw?.input as CustomRecipeInput | undefined;
    if (typeof id !== 'string' || !isCustomRecipe(id) || !input || validateCustomRecipe(input).length > 0) {
      dropped++;
      continue;
    }
    inputs[id] = input;
    recipes.push(toRecipe(id, input));
  }
  return { recipes, inputs, dropped };
}

export function serializeCustomStore(inputs: Record<string, CustomRecipeInput>): string {
  return JSON.stringify({
    version: CUSTOM_VERSION,
    items: Object.entries(inputs).map(([id, input]) => ({ id, input })),
  });
}

/** Tick bước nấu theo món: { [recipeId]: boolean[] }. */
export type StepChecks = Record<string, boolean[]>;

export function parseStepChecks(raw: string | null): StepChecks {
  if (!raw) return {};
  try {
    const obj = JSON.parse(raw) as { version?: number; checks?: StepChecks };
    if (obj?.version !== 1 || typeof obj.checks !== 'object' || obj.checks === null) return {};
    const out: StepChecks = {};
    for (const [k, v] of Object.entries(obj.checks)) {
      if (Array.isArray(v) && v.every((x) => typeof x === 'boolean')) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function serializeStepChecks(checks: StepChecks): string {
  return JSON.stringify({ version: 1, checks });
}

export function toggleStepCheck(checks: StepChecks, recipeId: string, index: number, total: number): StepChecks {
  const cur = checks[recipeId] && checks[recipeId].length === total ? [...checks[recipeId]] : Array(total).fill(false);
  cur[index] = !cur[index];
  return { ...checks, [recipeId]: cur };
}
