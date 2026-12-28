import { describe, expect, it } from 'vitest';
import { DISH_TAGS_V3, SEED_ONLY_RECIPES, SEED_TO_APP_ID } from '../data/dishesV3';
import {
  DEFAULT_CHOE_SETTINGS,
  MSG_NO_COMBO,
  SLOT_MATCHERS,
  assignSlots,
  enumerateValidCombos,
  generateMeal,
  recentIdsFromHistory,
  rerollSingle,
  scoreSoft,
  timeLimitForN,
  validateHard,
  weightedPick,
  type EngineDish,
} from '../utils/mealEngineV3';

const POOL: EngineDish[] = Object.entries(DISH_TAGS_V3).map(([id, t]) => ({
  id,
  ...t,
}));

/** Bộ sinh số ngẫu nhiên có seed để test lặp lại được. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dish(over: Partial<EngineDish> & { id: string }): EngineDish {
  return {
    roles: ['side'],
    flavor: 'light',
    proteins: [],
    method: 'luộc',
    richness: 'low',
    hasVegetables: false,
    providesBroth: false,
    minutes: 10,
    vegan: false,
    source: 'seed',
    ...over,
  };
}

describe('dữ liệu seed và kho', () => {
  it('39 seed V2 đều được ánh xạ, không thiếu món', () => {
    const seedCount = Object.keys(SEED_TO_APP_ID).length;
    expect(seedCount).toBe(11);
    expect(SEED_ONLY_RECIPES.length + seedCount).toBe(39);
  });

  it('ID duy nhất và mọi ID trong pool đều có tag', () => {
    const ids = POOL.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(POOL.length).toBe(52);
    for (const r of SEED_ONLY_RECIPES) expect(DISH_TAGS_V3[r.id]).toBeDefined();
  });

  it('mọi món có vai trò hợp lệ và thời gian dương', () => {
    for (const d of POOL) {
      expect(d.roles.length).toBeGreaterThan(0);
      expect(d.minutes).toBeGreaterThan(0);
    }
  });
});

describe('giới hạn thời gian (strict < limit)', () => {
  it('timeLimitForN = round(75*n/3): 50 / 75 / 100', () => {
    expect(timeLimitForN(2)).toBe(50);
    expect(timeLimitForN(3)).toBe(75);
    expect(timeLimitForN(4)).toBe(100);
  });

  const mainA = dish({ id: 'a', roles: ['main'], flavor: 'bold', proteins: ['pork'], hasVegetables: true });
  const mainB = dish({ id: 'b', roles: ['main'], flavor: 'light', proteins: ['chicken'] });
  const soupC = dish({ id: 'c', roles: ['soup'], flavor: 'light', proteins: ['tofu'] });

  it.each([
    [2, 49, true],
    [2, 50, false],
    [3, 74, true],
    [3, 75, false],
    [4, 99, true],
    [4, 100, false],
  ])('n=%i, tổng %i phút → hợp lệ=%s', (n, total, ok) => {
    const base = [mainA, mainB, soupC, dish({ id: 'd', roles: ['side'] })].slice(0, n);
    // Dồn toàn bộ thời gian vào món đầu để chạm đúng tổng cần test.
    const extra = total - base.slice(1).reduce((s, d) => s + d.minutes, 0);
    const tuple = [{ ...base[0], minutes: extra }, ...base.slice(1)];
    expect(validateHard(tuple)).toBe(ok);
  });
});

describe('ràng buộc cứng', () => {
  it('từ chối trùng ID', () => {
    const d = dish({ id: 'x', roles: ['vegetable'], hasVegetables: true });
    expect(validateHard([d, d])).toBe(false);
  });

  it('tối đa 1 món đậm và 1 món đậm vị (richness high)', () => {
    const a = dish({ id: 'a', roles: ['main'], flavor: 'bold', richness: 'low', hasVegetables: true });
    const b = dish({ id: 'b', roles: ['main'], flavor: 'bold', richness: 'low', proteins: ['beef'] });
    expect(validateHard([a, b])).toBe(false);
    const c = dish({ id: 'c', roles: ['main'], richness: 'high', proteins: ['beef'], hasVegetables: true });
    const d = dish({ id: 'd', roles: ['main'], richness: 'high', proteins: ['fish'] });
    expect(validateHard([c, d])).toBe(false);
  });

  it('hai món chính không được trùng đạm', () => {
    const a = dish({ id: 'a', roles: ['main'], proteins: ['pork'], hasVegetables: true });
    const b = dish({ id: 'b', roles: ['main'], proteins: ['pork', 'tofu'] });
    expect(validateHard([a, b])).toBe(false);
  });

  it('phải có ít nhất 1 món có rau', () => {
    const a = dish({ id: 'a', roles: ['main'], proteins: ['pork'] });
    const b = dish({ id: 'b', roles: ['soup'], proteins: ['fish'] });
    expect(validateHard([a, b])).toBe(false);
  });
});

describe('sinh mâm ngẫu nhiên', () => {
  it('mọi mâm sinh ra đều hợp lệ (300 lần, n=2..4, cả 2 chế độ)', () => {
    // ~40ms mỗi lần ghép: 300 lần đủ phủ mọi mẫu, tránh test quá chậm

    const rng = mulberry32(42);
    const modes = ['ngay_thuong', 'cuoi_tuan'] as const;
    let ok = 0;
    for (let i = 0; i < 300; i++) {
      const n = 2 + (i % 3);
      const mode = modes[i % 2];
      const res = generateMeal({ pool: POOL, n, mode, rng });
      expect(res.status).toBe('ok');
      if (res.status !== 'ok') continue;
      const { tuple, template } = res.combo;
      expect(tuple.length).toBe(n);
      expect(validateHard(tuple)).toBe(true);
      expect(tuple.every((d, k) => SLOT_MATCHERS[template.slots[k]](d))).toBe(true);
      expect(totalMinutesOf(tuple)).toBeLessThan(timeLimitForN(n));
      ok++;
    }
    expect(ok).toBe(300);
  }, 60_000);

  it('mặc định: 3 món, bữa tối, 2 người', () => {
    expect(DEFAULT_CHOE_SETTINGS).toMatchObject({ people: 2, dishes: 3, meal: 'dinner' });
    const res = generateMeal({ pool: POOL, n: DEFAULT_CHOE_SETTINGS.dishes, mode: DEFAULT_CHOE_SETTINGS.mode, rng: mulberry32(7) });
    expect(res.status).toBe('ok');
    if (res.status === 'ok') expect(res.combo.tuple.length).toBe(3);
  });

  it('không có mâm hợp lệ → trạng thái no_combo rõ ràng', () => {
    const tiny = [dish({ id: 'only', roles: ['side'] })];
    const res = generateMeal({ pool: tiny, n: 3, mode: 'ngay_thuong' });
    expect(res).toEqual({ status: 'no_combo', message: MSG_NO_COMBO });
  });

  it('weightedPick không bao giờ trả về ngoài danh sách', () => {
    const rng = mulberry32(1);
    const combos = [{ score: -9, k: 'a' }, { score: 3, k: 'b' }];
    for (let i = 0; i < 200; i++) expect(combos).toContain(weightedPick(combos, rng));
    expect(weightedPick([], rng)).toBeNull();
  });

  it('scoreSoft trừ điểm món vừa ăn 3 bữa gần nhất', () => {
    const d = dish({ id: 'x', roles: ['vegetable'], hasVegetables: true, minutes: 10 });
    const fresh = scoreSoft([d], 'ngay_thuong', new Set());
    const recent = scoreSoft([d], 'ngay_thuong', new Set(['x']));
    expect(recent).toBe(fresh - 5);
    expect(recentIdsFromHistory([{ dishIds: ['a'] }, { dishIds: ['b'] }, { dishIds: ['c'] }, { dishIds: ['d'] }])).toEqual(new Set(['b', 'c', 'd']));
  });
});

describe('khoá món và đổi lẻ', () => {
  it('mâm đổi toàn bộ vẫn giữ món đã khoá', () => {
    const rng = mulberry32(99);
    const lockId = 'thit-kho-trung-cut';
    for (let i = 0; i < 60; i++) {
      const res = generateMeal({ pool: POOL, n: 3, mode: 'ngay_thuong', lockedIds: [lockId], rng });
      expect(res.status).toBe('ok');
      if (res.status === 'ok') {
        expect(res.combo.tuple.some((d) => d.id === lockId)).toBe(true);
        expect(validateHard(res.combo.tuple)).toBe(true);
      }
    }
  });

  it('khoá không ghép được → báo xung đột, không bỏ qua ràng buộc', () => {
    const res = generateMeal({ pool: POOL, n: 2, mode: 'ngay_thuong', lockedIds: ['thit-kho-trung-cut', 'ga-kho-gung'] });
    // 2 món đậm cùng lúc không được phép → không có mâm hợp lệ
    expect(res.status).toBe('locked_conflict');
  });

  it('khoá nhiều hơn số món hoặc ID lạ → báo xung đột', () => {
    expect(generateMeal({ pool: POOL, n: 2, mode: 'ngay_thuong', lockedIds: ['a', 'b', 'c'] }).status).toBe('locked_conflict');
    expect(generateMeal({ pool: POOL, n: 3, mode: 'ngay_thuong', lockedIds: ['khong-co'] }).status).toBe('locked_conflict');
  });

  it('đổi lẻ: giữ nguyên các vị trí khác, mâm mới vẫn hợp lệ', () => {
    const rng = mulberry32(5);
    const combos = enumerateValidCombos(POOL, 3, 'ngay_thuong', [], new Set());
    const current = combos[0].tuple;
    const template = combos[0].template;
    for (let pos = 0; pos < 3; pos++) {
      for (let i = 0; i < 20; i++) {
        const r = rerollSingle({ pool: POOL, current, slots: template.slots, position: pos, rng });
        expect(r.status).toBe('ok');
        if (r.status !== 'ok') continue;
        const next = current.map((d, k) => (k === pos ? r.dish : d));
        expect(validateHard(next)).toBe(true);
        expect(next.filter((_, k) => k !== pos)).toEqual(current.filter((_, k) => k !== pos));
        expect(SLOT_MATCHERS[template.slots[pos]](r.dish)).toBe(true);
      }
    }
  });

  it('đổi lẻ món đã khoá → báo khoá', () => {
    const combo = enumerateValidCombos(POOL, 2, 'ngay_thuong', [], new Set())[0];
    const r = rerollSingle({ pool: POOL, current: combo.tuple, slots: combo.template.slots, position: 0, lockedIds: [combo.tuple[0].id] });
    expect(r.status).toBe('locked');
  });

  it('đổi lẻ không còn lựa chọn → no_candidate', () => {
    const a = dish({ id: 'a', roles: ['main'], flavor: 'bold', proteins: ['pork'], hasVegetables: true, richness: 'high' });
    const b = dish({ id: 'b', roles: ['side'], proteins: ['tofu'] });
    const r = rerollSingle({ pool: [a, b], current: [a, b], slots: ['main_bold', 'side'], position: 1 });
    expect(r.status).toBe('no_candidate');
  });
});

describe('gán vào ô giao diện', () => {
  it('mỗi món vào một ô riêng, món chính vào ô main', () => {
    const combo = enumerateValidCombos(POOL, 3, 'ngay_thuong', [], new Set())[0];
    const slots = assignSlots(combo.tuple);
    const values = Object.values(slots);
    expect(new Set(values).size).toBe(values.length);
    expect(values.length).toBe(3);
    const main = combo.tuple.find((d) => d.roles.includes('main'));
    if (main) expect(slots.main).toBe(main.id);
  });
});

function totalMinutesOf(t: EngineDish[]) {
  return t.reduce((s, d) => s + d.minutes, 0);
}

