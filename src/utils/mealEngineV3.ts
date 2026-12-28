// Engine ghép món V3 — bám thuật toán V2 HTML (nguồn ưu tiên).
// - Ràng buộc cứng (validateHard): loại hoàn toàn bộ vi phạm; không tự bỏ ràng buộc.
// - Mẫu ghép theo số món (TEMPLATES_BY_N): mỗi vị trí là một matcher vai trò/vị.
// - Ưu tiên mềm (scoreSoft): chấm điểm rồi random có trọng số giữa các bộ hợp lệ.
// - Thời gian: tổng prepMinutes phải NHỎ HƠN timeLimitForN(n) = round(75*n/3) → <50 / <75 / <100.

import type { DishTagsV3, V3Role } from '../data/dishesV3';

export type V3Mode = 'ngay_thuong' | 'cuoi_tuan';

export type EngineDish = DishTagsV3 & { id: string };

export type SlotMatcherKey =
  | 'main_bold'
  | 'main_other'
  | 'main_any'
  | 'vegetable'
  | 'soup'
  | 'veg_or_soup'
  | 'side';

export interface TemplateV3 {
  name: string;
  label: string;
  slots: SlotMatcherKey[];
}

export const SLOT_MATCHERS: Record<SlotMatcherKey, (d: EngineDish) => boolean> = {
  main_bold: (d) => d.roles.includes('main') && d.flavor === 'bold',
  main_other: (d) => d.roles.includes('main') && (d.flavor === 'light' || d.flavor === 'medium'),
  main_any: (d) => d.roles.includes('main'),
  vegetable: (d) => d.roles.includes('vegetable'),
  soup: (d) => d.roles.includes('soup'),
  veg_or_soup: (d) => d.roles.includes('vegetable') || d.roles.includes('soup'),
  side: (d) => d.roles.includes('side'),
};

export const TEMPLATES_BY_N: Record<number, TemplateV3[]> = {
  2: [{ name: 'S1', label: 'Chính + Rau hoặc Canh', slots: ['main_any', 'veg_or_soup'] }],
  3: [
    { name: 'A', label: 'Chính đậm + Chính thanh/vừa + Rau hoặc Canh', slots: ['main_bold', 'main_other', 'veg_or_soup'] },
    { name: 'B', label: 'Chính + Rau + Canh', slots: ['main_any', 'vegetable', 'soup'] },
    { name: 'C', label: 'Chính + Phụ + Rau hoặc Canh', slots: ['main_any', 'side', 'veg_or_soup'] },
  ],
  4: [
    { name: 'A4', label: 'Chính đậm + Chính thanh/vừa + Rau + Canh', slots: ['main_bold', 'main_other', 'vegetable', 'soup'] },
    { name: 'B4', label: 'Chính + Rau + Canh + Phụ', slots: ['main_any', 'vegetable', 'soup', 'side'] },
    { name: 'C4', label: 'Chính + Phụ + Rau + Canh', slots: ['main_any', 'side', 'vegetable', 'soup'] },
  ],
};

/** Giới hạn tổng thời gian (phút) — tổng phải NHỎ HƠN giá trị này. */
export function timeLimitForN(n: number): number {
  return Math.round((75 * n) / 3);
}

export function totalMinutes(tuple: EngineDish[]): number {
  return tuple.reduce((s, d) => s + d.minutes, 0);
}

/** Ràng buộc cứng — bám validateHard của V2 HTML. */
export function validateHard(tuple: EngineDish[]): boolean {
  const n = tuple.length;
  if (new Set(tuple.map((d) => d.id)).size !== n) return false;
  if (tuple.filter((d) => d.flavor === 'bold').length > 1) return false;
  if (tuple.filter((d) => d.richness === 'high').length > 1) return false;
  const mains = tuple.filter((d) => d.roles.includes('main'));
  for (let i = 0; i < mains.length; i++) {
    for (let j = i + 1; j < mains.length; j++) {
      const pi = new Set(mains[i].proteins);
      if (mains[j].proteins.some((p) => pi.has(p))) return false;
    }
  }
  if (!tuple.some((d) => d.hasVegetables)) return false;
  if (totalMinutes(tuple) >= timeLimitForN(n)) return false;
  return true;
}

/** Ưu tiên mềm — bám scoreSoft của V2 HTML. */
export function scoreSoft(tuple: EngineDish[], mode: V3Mode, recentIds: ReadonlySet<string>): number {
  let score = 0;
  for (const d of tuple) {
    if (mode === 'ngay_thuong') score += d.minutes < 30 ? 2 : 0;
    else score += 1;
  }
  score += new Set(tuple.map((d) => d.method)).size;
  const protein = tuple.flatMap((d) => d.proteins);
  score += new Set(protein).size * 2 - protein.length;
  for (const d of tuple) if (recentIds.has(d.id)) score -= 5;
  if (tuple.some((d) => d.providesBroth)) score += 2;
  return score;
}

export interface ComboV3 {
  tuple: EngineDish[];
  template: TemplateV3;
  score: number;
}

/** Liệt kê mọi bộ hợp lệ theo các mẫu của n món; có cắt nhánh theo ràng buộc đơn điệu. */
export function enumerateValidCombos(
  pool: EngineDish[],
  n: number,
  mode: V3Mode,
  requiredIds: string[],
  recentIds: ReadonlySet<string>
): ComboV3[] {
  const templates = TEMPLATES_BY_N[n] ?? [];
  const limit = timeLimitForN(n);
  const results: ComboV3[] = [];
  for (const template of templates) {
    const partial: EngineDish[] = [];
    const used = new Set<string>();
    const rec = (): void => {
      if (partial.length === template.slots.length) {
        if (!validateHard(partial)) return;
        if (!requiredIds.every((id) => partial.some((d) => d.id === id))) return;
        results.push({ tuple: partial.slice(), template, score: scoreSoft(partial, mode, recentIds) });
        return;
      }
      const matcher = SLOT_MATCHERS[template.slots[partial.length]];
      for (const d of pool) {
        if (used.has(d.id) || !matcher(d)) continue;
        partial.push(d);
        // cắt nhánh: các ràng buộc cứng đơn điệu theo số món đã chọn
        const bold = partial.filter((x) => x.flavor === 'bold').length;
        const high = partial.filter((x) => x.richness === 'high').length;
        const total = totalMinutes(partial);
        const mains = partial.filter((x) => x.roles.includes('main'));
        let mainClash = false;
        if (mains.length === 2) {
          const pi = new Set(mains[0].proteins);
          mainClash = mains[1].proteins.some((p) => pi.has(p));
        }
        if (bold <= 1 && high <= 1 && total < limit && !mainClash) {
          used.add(d.id);
          rec();
          used.delete(d.id);
        }
        partial.pop();
      }
    };
    rec();
  }
  return results;
}

export type Rng = () => number;

export function weightedPick<T extends { score: number }>(combos: T[], rng: Rng): T | null {
  if (combos.length === 0) return null;
  const minScore = Math.min(...combos.map((c) => c.score));
  const offset = Math.abs(Math.min(0, minScore)) + 1;
  const weights = combos.map((c) => c.score + offset);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < combos.length; i++) {
    r -= weights[i];
    if (r <= 0) return combos[i];
  }
  return combos[combos.length - 1];
}

export type GenerateResult =
  | { status: 'ok'; combo: ComboV3 }
  | { status: 'locked_conflict'; message: string }
  | { status: 'no_combo'; message: string };

export const MSG_NO_COMBO = 'Chóe chưa tìm được mâm phù hợp, thử đổi tùy chọn nhé!';
export const MSG_LOCK_CONFLICT = 'Các món đã khoá không ghép được vào một mâm hợp lệ, thử bỏ bớt khoá nhé!';

/** Tạo mâm mới (hoặc đổi cả mâm khi có khoá). Không bao giờ bỏ ràng buộc cứng. */
/** Khoá nhận diện mâm (không phụ thuộc thứ tự). */
export function tupleKey(ids: string[]): string {
  return [...ids].sort().join('|');
}

export function generateMeal(opts: {
  pool: EngineDish[];
  n: number;
  mode: V3Mode;
  lockedIds?: string[];
  recentIds?: ReadonlySet<string>;
  /** Mâm hiện tại: đổi cả mâm thì tránh trả lại đúng mâm này khi còn lựa chọn khác. */
  avoidIds?: string[];
  rng?: Rng;
}): GenerateResult {
  const locked = opts.lockedIds ?? [];
  const poolIds = new Set(opts.pool.map((d) => d.id));
  if (locked.length > opts.n || locked.some((id) => !poolIds.has(id))) {
    return { status: 'locked_conflict', message: MSG_LOCK_CONFLICT };
  }
  let combos = enumerateValidCombos(opts.pool, opts.n, opts.mode, locked, opts.recentIds ?? new Set());
  if (opts.avoidIds && opts.avoidIds.length > 0) {
    const avoid = tupleKey(opts.avoidIds);
    const others = combos.filter((c) => tupleKey(c.tuple.map((d) => d.id)) !== avoid);
    if (others.length > 0) combos = others;
  }
  if (combos.length === 0) {
    return locked.length > 0
      ? { status: 'locked_conflict', message: MSG_LOCK_CONFLICT }
      : { status: 'no_combo', message: MSG_NO_COMBO };
  }
  const picked = weightedPick(combos, opts.rng ?? Math.random);
  return picked ? { status: 'ok', combo: picked } : { status: 'no_combo', message: MSG_NO_COMBO };
}

export type RerollResult =
  | { status: 'ok'; dish: EngineDish }
  | { status: 'locked'; message: string }
  | { status: 'no_candidate'; message: string };

/** Đổi một món tại vị trí position; giữ nguyên các món khác và validate lại cả mâm. */
export function rerollSingle(opts: {
  pool: EngineDish[];
  current: EngineDish[];
  slots: SlotMatcherKey[];
  position: number;
  lockedIds?: string[];
  recentIds?: ReadonlySet<string>;
  rng?: Rng;
}): RerollResult {
  const target = opts.current[opts.position];
  if (!target) return { status: 'no_candidate', message: MSG_NO_COMBO };
  if ((opts.lockedIds ?? []).includes(target.id)) {
    return { status: 'locked', message: 'Món này đang bị khoá 🔒' };
  }
  const matcher = SLOT_MATCHERS[opts.slots[opts.position]];
  const others = opts.current.filter((_, i) => i !== opts.position);
  const candidates = opts.pool.filter((d) => {
    if (d.id === target.id) return false; // đổi lẻ phải ra món khác
    if (others.some((o) => o.id === d.id)) return false;
    if (!matcher(d)) return false;
    const tuple = [...others];
    tuple.splice(opts.position, 0, d);
    return validateHard(tuple);
  });
  if (candidates.length === 0) {
    return { status: 'no_candidate', message: 'Không còn lựa chọn khác phù hợp cho vị trí này' };
  }
  const recent = opts.recentIds ?? new Set<string>();
  const preferred = candidates.filter((d) => !recent.has(d.id));
  const list = preferred.length > 0 ? preferred : candidates;
  const rng = opts.rng ?? Math.random;
  const dish = list[Math.floor(rng() * list.length)];
  return { status: 'ok', dish };
}

/** Các ID món đã ghép trong `window` lần ghép gần nhất (bám V2: 3 lần). */
export function recentIdsFromHistory(history: Array<{ dishIds: string[] }>, window = 3): Set<string> {
  const set = new Set<string>();
  for (const h of history.slice(-window)) for (const id of h.dishIds) set.add(id);
  return set;
}

/** Gán món vào 5 ô hiển thị hiện có của giao diện (không dùng ô dessert). */
export type SlotKey = 'main' | 'soup' | 'middle' | 'side';

export function assignSlots(tuple: EngineDish[]): Partial<Record<SlotKey, string>> {
  const out: Partial<Record<SlotKey, string>> = {};
  const prefs: Record<'main' | 'soup' | 'side' | 'vegetable', SlotKey[]> = {
    main: ['main', 'middle', 'side'],
    soup: ['soup', 'side', 'middle'],
    side: ['middle', 'side', 'soup'],
    vegetable: ['side', 'middle', 'soup'],
  };
  const primary = (d: EngineDish): keyof typeof prefs => {
    const roles: V3Role[] = d.roles;
    if (roles.includes('main')) return 'main';
    if (roles.includes('soup')) return 'soup';
    if (roles.includes('side')) return 'side';
    return 'vegetable';
  };
  const ordered = [...tuple].sort((a, b) => {
    const rank = (x: EngineDish) => ({ main: 0, soup: 1, side: 2, vegetable: 3 }[primary(x)]);
    return rank(a) - rank(b);
  });
  for (const d of ordered) {
    const slot = prefs[primary(d)].find((s) => !out[s]);
    if (slot) out[slot] = d.id;
  }
  return out;
}

/** Mặc định của Round 1: 2 người, 3 món, bữa tối, ngày thường. */
export const DEFAULT_CHOE_SETTINGS = {
  people: 2,
  dishes: 3,
  meal: 'dinner' as const,
  mode: 'ngay_thuong' as V3Mode,
};
