// Engine random thực đơn V2 — theo "Logic random thực đơn Việt".
// - Ràng buộc cứng: loại hoàn toàn bộ vi phạm.
// - Ràng buộc mềm (ưu tiên): chấm điểm, rồi random có trọng số giữa các bộ hợp lệ.
// - Không tìm được bộ hợp lệ thì trả về null (UI báo Chóe chưa tìm được mâm phù hợp), không tự bỏ ràng buộc cứng.

import { DISH_TAGS, type DishTags } from '../data/mealTags';
import { RECIPE_MAP } from '../data/recipes';
import type { Recipe } from '../types';

export type Complexity = 'light' | 'standard';

export interface MealSetup {
  dishCount: 2 | 3 | 4;
  complexity: Complexity;
  vegan: boolean;
}

export interface PoolDish {
  recipe: Recipe;
  tags: DishTags;
}

// Tổng thời gian tối đa của cả bữa (tổng prepMinutes của các món).
// "Nhẹ nhàng" < 45 phút; "Vừa" < 60 phút (đúng quy tắc: tổng bữa dưới 60 phút).
export const TOTAL_MINUTES_LIMIT: Record<Complexity, number> = {
  light: 44,
  standard: 59,
};

export const COMPLEXITY_LABEL: Record<Complexity, string> = {
  light: 'Nhẹ nhàng',
  standard: 'Vừa',
};

export const DEFAULT_SETUP: MealSetup = {
  dishCount: 3,
  complexity: 'standard',
  vegan: false,
};

/** Pool mặc định: các món có tag ghép bữa và không phải tráng miệng/lẩu. */
export function buildBasePool(): PoolDish[] {
  const pool: PoolDish[] = [];
  for (const id of Object.keys(DISH_TAGS)) {
    const recipe = RECIPE_MAP[id];
    if (!recipe) continue;
    pool.push({ recipe, tags: DISH_TAGS[id] });
  }
  return pool;
}

function isMain(d: PoolDish): boolean {
  return d.tags.roles.includes('main');
}

function isRauOrCanh(d: PoolDish): boolean {
  return d.tags.roles.includes('vegetable') || d.tags.roles.includes('soup');
}

/** Kiểm tra ràng buộc cứng. */
export function isValidCombo(combo: PoolDish[], setup: MealSetup): boolean {
  const n = setup.dishCount;
  if (combo.length !== n) return false;

  // 3 ID khác nhau
  const ids = new Set(combo.map((d) => d.recipe.id));
  if (ids.size !== n) return false;

  if (setup.vegan && !combo.every((d) => d.recipe.tags.vegan)) return false;

  // 1–2 món chính (món 2 người chỉ 1 chính)
  const mains = combo.filter(isMain);
  const maxMains = n === 2 ? 1 : 2;
  if (mains.length < 1 || mains.length > maxMains) return false;

  // Cần rau hoặc canh (mẫu A/B/C đều có)
  if (n >= 3 && !combo.some(isRauOrCanh)) return false;

  // Không trùng đạm chính giữa hai món chính
  if (mains.length === 2) {
    const [a, b] = mains;
    const shared = a.tags.proteinTags.some((p) => b.tags.proteinTags.includes(p));
    if (shared) return false;
  }

  // Tối đa 1 món đậm vị và 1 món độ ngấy cao
  if (combo.filter((d) => d.tags.flavor === 'bold').length > 1) return false;
  if (combo.filter((d) => d.tags.richness === 'high').length > 1) return false;

  // Ít nhất 1 món có lượng rau đáng kể
  if (!combo.some((d) => d.tags.hasVegetables)) return false;

  // Tổng thời gian bữa (cộng prepMinutes của 3 món)
  const total = combo.reduce((s, d) => s + d.recipe.prepMinutes, 0);
  if (total > TOTAL_MINUTES_LIMIT[setup.complexity]) return false;

  return true;
}

/** Điểm ưu tiên mềm: càng cao càng nên chọn. */
export function scoreCombo(
  combo: PoolDish[],
  opts: { isWeekend: boolean; recentIds: string[] }
): number {
  let s = 100;

  const total = combo.reduce((sum, d) => sum + d.recipe.prepMinutes, 0);
  // Ngày thường ưu tiên món nhanh; cuối tuần cho phép món lâu hơn
  s -= opts.isWeekend ? total / 8 : total / 3;
  if (!opts.isWeekend) {
    s -= combo.filter((d) => d.recipe.prepMinutes >= 30).length * 8;
  }

  // Hạn chế trùng phương pháp chế biến
  const methods = combo.map((d) => d.tags.method);
  s -= (methods.length - new Set(methods).size) * 12;

  // Hạn chế trùng đạm giữa các món (trừ hai món chính đã kiểm tra ở ràng buộc cứng)
  const prots = combo.flatMap((d) => d.tags.proteinTags);
  s -= (prots.length - new Set(prots).size) * 8;

  // Ưu tiên có nước canh dùng được
  if (combo.some((d) => d.tags.providesBroth)) s += 10;

  // Đa dạng vị
  const flavors = new Set(combo.map((d) => d.tags.flavor));
  if (combo.length > 1 && flavors.size === 1) s -= 10;

  // Tránh lặp món trong 3 ngày gần nhất
  for (const d of combo) {
    if (opts.recentIds.includes(d.recipe.id)) s -= 40;
  }

  return Math.max(1, s);
}

/** Các ID món đã chốt trong 3 ngày gần nhất (không tính hôm nay trở về trước 3 ngày). */
export function getRecentDishIds(
  history: Array<{ date: string; ids: string[] }>,
  todayISO: string
): string[] {
  const today = Date.parse(`${todayISO}T00:00:00`);
  const out: string[] = [];
  for (const h of history) {
    const diffDays = Math.round((today - Date.parse(`${h.date}T00:00:00`)) / 86400000);
    if (diffDays >= 0 && diffDays <= 3) out.push(...h.ids);
  }
  return out;
}

function* combinations<T>(arr: T[], k: number, start = 0): Generator<T[]> {
  if (k === 0) {
    yield [];
    return;
  }
  for (let i = start; i <= arr.length - k; i++) {
    for (const rest of combinations(arr, k - 1, i + 1)) {
      yield [arr[i], ...rest];
    }
  }
}

export interface PickOptions {
  pool: PoolDish[];
  setup: MealSetup;
  /** Món đã khóa: luôn giữ lại trong bữa. */
  lockedIds?: string[];
  /** Món không được xuất hiện (ví dụ món đang bị đổi). */
  excludeIds?: string[];
  /** Bộ hiện tại (sort id nối bằng '|'): tránh trả về đúng bộ cũ khi có lựa chọn khác. */
  avoidKey?: string;
  recentIds?: string[];
  isWeekend?: boolean;
  rng?: () => number;
}

export interface PickResult {
  combo: PoolDish[];
  candidateCount: number;
}

export function comboKey(combo: PoolDish[]): string {
  return combo.map((d) => d.recipe.id).sort().join('|');
}

/** Random một bộ món hợp lệ. Trả về null nếu không có bộ hợp lệ. */
export function pickMeal(opts: PickOptions): PickResult | null {
  const { pool, setup } = opts;
  const rng = opts.rng ?? Math.random;
  const locked = (opts.lockedIds ?? [])
    .map((id) => pool.find((p) => p.recipe.id === id))
    .filter((p): p is PoolDish => Boolean(p));
  if (locked.length > setup.dishCount) return null;

  const excluded = new Set(opts.excludeIds ?? []);
  const lockedSet = new Set(locked.map((d) => d.recipe.id));
  const rest = pool.filter((p) => {
    const id = p.recipe.id;
    if (lockedSet.has(id) || excluded.has(id)) return false;
    if (setup.vegan && !p.recipe.tags.vegan) return false;
    return true;
  });

  const need = setup.dishCount - locked.length;
  const recentIds = opts.recentIds ?? [];
  const isWeekend = opts.isWeekend ?? false;

  const valid: Array<{ combo: PoolDish[]; weight: number }> = [];
  for (const chosen of combinations(rest, need)) {
    const combo = [...locked, ...chosen];
    if (!isValidCombo(combo, setup)) continue;
    const s = scoreCombo(combo, { isWeekend, recentIds });
    valid.push({ combo, weight: s * s });
  }

  if (valid.length === 0) return null;

  let candidates = valid;
  if (opts.avoidKey && valid.length > 1) {
    const filtered = valid.filter((v) => comboKey(v.combo) !== opts.avoidKey);
    if (filtered.length > 0) candidates = filtered;
  }

  const total = candidates.reduce((s, c) => s + c.weight, 0);
  let r = rng() * total;
  for (const c of candidates) {
    r -= c.weight;
    if (r <= 0) return { combo: c.combo, candidateCount: candidates.length };
  }
  const last = candidates[candidates.length - 1];
  return { combo: last.combo, candidateCount: candidates.length };
}

export function totalMinutes(combo: PoolDish[]): number {
  return combo.reduce((s, d) => s + d.recipe.prepMinutes, 0);
}

export type { Recipe };
