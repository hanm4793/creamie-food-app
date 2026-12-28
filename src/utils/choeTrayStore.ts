// Mâm tối V3: trạng thái theo ngày, thao tác (tạo / đổi cả mâm / khoá / đổi lẻ / đổi số món) và lưu localStorage.
// Hàm thuần, không đụng React. Khoá localStorage riêng để không ghi đè dữ liệu V1 (creamie_mam_com_state_v1).

import { DISH_TAGS_V3 } from '../data/dishesV3';
import type { MealCourses } from '../types';
import {
  DEFAULT_CHOE_SETTINGS,
  MSG_LOCK_CONFLICT,
  MSG_NO_COMBO,
  SLOT_MATCHERS,
  TEMPLATES_BY_N,
  assignSlots,
  generateMeal,
  rerollSingle,
  timeLimitForN,
  tupleKey,
  validateHard,
  type EngineDish,
  type Rng,
  type V3Mode,
} from './mealEngineV3';

export const CHOE_TRAY_STORAGE_KEY = 'choe_v3_trays_v1';
export const CHOE_TRAY_VERSION = 1;
/** Giữ mâm trong khoảng ±N ngày quanh hôm nay, các ngày khác bị dọn để tránh phình bộ nhớ. */
export const TRAY_KEEP_DAYS = 10;

export type DishCount = 2 | 3 | 4;

export interface ChoeTray {
  dateISO: string;
  people: number;
  dishCount: DishCount;
  mode: V3Mode;
  /** Tên mẫu V2 (A, B, C, A4, B4, C4, S1). */
  templateName: string;
  /** Món theo đúng thứ tự vị trí của mẫu. Rỗng = trạng thái "chưa có mâm". */
  dishIds: string[];
  locks: string[];
  /** Thông báo lần thao tác gần nhất (ví dụ không có tổ hợp). */
  notice?: string;
}

export type TrayStore = Record<string, ChoeTray>;
export type TrayMeal = 'lunch' | 'dinner';

/** Khoá kho: bữa tối giữ nguyên khoá cũ (= ngày) để không mất dữ liệu đã lưu; bữa trưa là `ngày|lunch`. */
export function trayKey(dateISO: string, meal: TrayMeal): string {
  return meal === 'dinner' ? dateISO : `${dateISO}|lunch`;
}

export function dateOfKey(key: string): string {
  return key.split('|')[0];
}

export type TrayResult =
  | { ok: true; tray: ChoeTray }
  | { ok: false; tray: ChoeTray; message: string };

/** Pool món dùng để ghép. Chế độ chay chỉ lấy món repo đã đánh dấu chay. */
export function getEnginePool(vegan: boolean): EngineDish[] {
  return Object.entries(DISH_TAGS_V3)
    .map(([id, t]) => ({ id, ...t }))
    .filter((d) => !vegan || d.vegan === true);
}

export function emptyTray(dateISO: string, previous?: Partial<ChoeTray>): ChoeTray {
  return {
    dateISO,
    people: previous?.people ?? DEFAULT_CHOE_SETTINGS.people,
    dishCount: (previous?.dishCount ?? DEFAULT_CHOE_SETTINGS.dishes) as DishCount,
    mode: previous?.mode ?? DEFAULT_CHOE_SETTINGS.mode,
    templateName: '',
    dishIds: [],
    locks: [],
  };
}

function ok(tray: ChoeTray): TrayResult {
  return { ok: true, tray: { ...tray, notice: undefined } };
}

function fail(tray: ChoeTray, message: string): TrayResult {
  return { ok: false, tray: { ...tray, notice: message }, message };
}

/** Kiểm tra một mâm có đúng mẫu V2, đủ luật cứng, và khoá nằm trong mâm. */
export function isValidTray(tray: ChoeTray, pool: EngineDish[]): boolean {
  const n = tray.dishCount;
  if (tray.dishIds.length === 0) return false; // trạng thái chưa có mâm: không tính là hợp lệ
  if (tray.dishIds.length !== n) return false;
  if (new Set(tray.dishIds).size !== n) return false;
  const template = (TEMPLATES_BY_N[n] ?? []).find((t) => t.name === tray.templateName);
  if (!template) return false;
  const byId = new Map(pool.map((d) => [d.id, d]));
  const tuple: EngineDish[] = [];
  for (const id of tray.dishIds) {
    const d = byId.get(id);
    if (!d) return false;
    tuple.push(d);
  }
  if (!tuple.every((d, k) => SLOT_MATCHERS[template.slots[k]](d))) return false;
  if (!validateHard(tuple)) return false;
  if (tuple.reduce((s, d) => s + d.minutes, 0) >= timeLimitForN(n)) return false;
  if (!tray.locks.every((id) => tray.dishIds.includes(id))) return false;
  return true;
}

/** Tạo mâm mới. Nếu thất bại, trả về mâm cũ kèm thông báo (không bỏ luật). */
export function createTray(
  previous: ChoeTray,
  opts: { vegan: boolean; rng?: Rng; keepPreviousOnFail?: boolean; recentIds?: string[] }
): TrayResult {
  const pool = getEnginePool(opts.vegan);
  const res = generateMeal({
    pool,
    n: previous.dishCount,
    mode: previous.mode,
    lockedIds: previous.locks,
    avoidIds: previous.dishIds,
    // Ưu tiên mềm: món vừa ăn ngày trước bị trừ điểm, không bị cấm (không lách luật)
    recentIds: new Set(opts.recentIds ?? []),
    rng: opts.rng,
  });
  if (res.status === 'ok') {
    return ok({
      ...previous,
      templateName: res.combo.template.name,
      dishIds: res.combo.tuple.map((d) => d.id),
    });
  }
  return fail(previous, res.message);
}

/** Đổi cả mâm (giữ khoá). Nếu không có tổ hợp, giữ nguyên mâm cũ. */
export function rerollTray(tray: ChoeTray, vegan: boolean, rng?: Rng, recentIds?: string[]): TrayResult {
  return createTray(tray, { vegan, rng, recentIds });
}

export function toggleLock(tray: ChoeTray, dishId: string): TrayResult {
  if (!tray.dishIds.includes(dishId)) return fail(tray, 'Món này không còn trên mâm.');
  const locks = tray.locks.includes(dishId)
    ? tray.locks.filter((id) => id !== dishId)
    : [...tray.locks, dishId];
  return ok({ ...tray, locks });
}

/** Đổi một món lẻ: vị trí khác giữ nguyên, mâm mới vẫn qua kiểm tra đầy đủ. */
export function rerollDish(tray: ChoeTray, dishId: string, vegan: boolean, rng?: Rng): TrayResult {
  const pool = getEnginePool(vegan);
  const pos = tray.dishIds.indexOf(dishId);
  if (pos < 0) return fail(tray, 'Món này không còn trên mâm.');
  const template = (TEMPLATES_BY_N[tray.dishCount] ?? []).find((t) => t.name === tray.templateName);
  if (!template) return fail(tray, MSG_NO_COMBO);
  const current = tray.dishIds.map((id) => pool.find((d) => d.id === id)).filter((d): d is EngineDish => !!d);
  if (current.length !== tray.dishIds.length) return fail(tray, MSG_NO_COMBO);
  const r = rerollSingle({
    pool,
    current,
    slots: template.slots,
    position: pos,
    lockedIds: tray.locks,
    rng,
  });
  if (r.status === 'locked') return fail(tray, 'Món đang khoá 🔒 — mở khoá trước khi đổi.');
  if (r.status === 'no_candidate') {
    return fail(tray, 'Không còn món khác phù hợp ở vị trí này. Giữ nguyên món hiện tại.');
  }
  const dishIds = tray.dishIds.map((id, k) => (k === pos ? r.dish.id : id));
  const next = { ...tray, dishIds };
  if (!isValidTray(next, pool)) return fail(tray, 'Không tìm được món thay thế hợp lệ.');
  return ok(next);
}

/** Đổi số món 2/3/4: khoá phải vừa với số món mới, nếu không giữ nguyên mâm cũ. */
export function changeDishCount(tray: ChoeTray, count: DishCount, vegan: boolean, rng?: Rng): TrayResult {
  if (count === tray.dishCount) return ok(tray);
  if (tray.locks.length > count) {
    return fail(tray, 'Bỏ bớt khoá trước khi giảm số món nhé.');
  }
  const res = createTray({ ...tray, dishCount: count }, { vegan, rng });
  return res.ok ? res : { ok: false, tray: { ...res.tray, dishCount: tray.dishCount, dishIds: tray.dishIds, templateName: tray.templateName }, message: res.message };
}

/** Đổi chế độ ngày thường / cuối tuần: mâm được ghép lại theo chế độ mới, giữ khoá nếu được. */
export function changeMode(tray: ChoeTray, mode: V3Mode, vegan: boolean, rng?: Rng): TrayResult {
  if (mode === tray.mode) return ok(tray);
  const res = createTray({ ...tray, mode }, { vegan, rng });
  return res.ok ? res : { ok: false, tray: { ...res.tray, mode: tray.mode }, message: res.message };
}

/** Mâm → MealCourses (5 ô V1) cho bảng tuần, thị trường và giỏ; ô thừa để trống. */
export function trayToMealCourses(tray: ChoeTray): MealCourses {
  const empty: MealCourses = { main: '', soup: '', middle: '', side: '', dessert: '' };
  if (tray.dishIds.length === 0) return empty;
  const pool = getEnginePool(false);
  const tuple = tray.dishIds.map((id) => pool.find((d) => d.id === id)).filter((d): d is EngineDish => !!d);
  const slots = assignSlots(tuple);
  return {
    main: slots.main ?? '',
    soup: slots.soup ?? '',
    middle: slots.middle ?? '',
    side: slots.side ?? '',
    dessert: '',
  };
}

/** Tạo mâm lần đầu cho một ngày (2 người, 3 món, ngày thường). */
export function freshTray(dateISO: string, vegan: boolean, rng?: Rng): ChoeTray {
  const base = emptyTray(dateISO);
  const res = createTray(base, { vegan, rng });
  return res.tray;
}

/** Đọc localStorage: bỏ mâm hỏng/không còn hợp lệ, trả về số ngày đã bỏ để báo cho người dùng. */
export function parseTrayStore(
  raw: string | null,
  vegan: boolean
): { store: TrayStore; dropped: string[] } {
  if (!raw) return { store: {}, dropped: [] };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { store: {}, dropped: ['(dữ liệu không đọc được)'] };
  }
  const obj = data as { version?: number; trays?: unknown };
  if (!obj || obj.version !== CHOE_TRAY_VERSION || typeof obj.trays !== 'object' || obj.trays === null) {
    return { store: {}, dropped: [] };
  }
  const pool = getEnginePool(vegan);
  const store: TrayStore = {};
  const dropped: string[] = [];
  for (const [key, value] of Object.entries(obj.trays as Record<string, ChoeTray>)) {
    const candidate = value as ChoeTray;
    const dateISO = dateOfKey(key);
    if (!candidate || typeof candidate !== 'object') {
      dropped.push(key);
      continue;
    }
    const tray: ChoeTray = { ...candidate, dateISO };
    if (isValidTray(tray, pool)) {
      store[key] = tray;
    } else if (tray.dishIds.length === 0 && tray.dishCount) {
      // trạng thái "chưa có mâm" vẫn giữ để người dùng bấm thử lại
      store[key] = { ...emptyTray(dateISO, tray), notice: tray.notice };
    } else {
      dropped.push(key);
    }
  }
  return { store, dropped };
}

export function serializeTrayStore(store: TrayStore): string {
  return JSON.stringify({ version: CHOE_TRAY_VERSION, trays: store });
}

/** Dọn các ngày quá xa hôm nay. */
export function pruneTrayStore(store: TrayStore, todayISO: string): TrayStore {
  const keep = new Set<string>();
  const t = new Date(`${todayISO}T00:00:00`);
  for (let d = -TRAY_KEEP_DAYS; d <= TRAY_KEEP_DAYS; d++) {
    const x = new Date(t);
    x.setDate(x.getDate() + d);
    keep.add(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`);
  }
  const out: TrayStore = {};
  for (const [k, v] of Object.entries(store)) if (keep.has(dateOfKey(k))) out[k] = v;
  return out;
}

export { MSG_LOCK_CONFLICT, MSG_NO_COMBO, tupleKey };
