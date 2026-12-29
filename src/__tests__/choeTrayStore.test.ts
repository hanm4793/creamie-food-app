import { describe, expect, it } from 'vitest';
import { DISH_TAGS_V3, SEED_ONLY_RECIPES, SEED_TO_APP_ID } from '../data/dishesV3';
import { RECIPE_MAP, RECIPES } from '../data/recipes';
import { calculateMealSummary } from '../utils/mealEngine';
import { TEMPLATES_BY_N, timeLimitForN, validateHard, type EngineDish } from '../utils/mealEngineV3';
import {
  CHOE_TRAY_STORAGE_KEY,
  CHOE_TRAY_VERSION,
  changeDishCount,
  type DishCount,
  recentDishIds,
  sanitizeTray,
  validOrEmpty,
  changeMode,
  createTray,
  emptyTray,
  freshTray,
  getEnginePool,
  isValidTray,
  parseTrayStore,
  pruneTrayStore,
  rerollDish,
  rerollTray,
  serializeTrayStore,
  toggleLock,
  trayToMealCourses,
  type ChoeTray,
  type TrayStore,
} from '../utils/choeTrayStore';
import { DEFAULT_PREFS_FOR_TEST } from './fixtures';

const DATE = '2026-12-28';
const POOL = getEnginePool(false);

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

/** Mâm có đúng mẫu V2 của chính nó (không chỉ validateHard). */
function matchesTemplate(tray: ChoeTray): boolean {
  const template = (TEMPLATES_BY_N[tray.dishCount] ?? []).find((t) => t.name === tray.templateName);
  if (!template) return false;
  const byId = new Map(getEnginePool(false).map((d) => [d.id, d]));
  const tuple = tray.dishIds.map((id) => byId.get(id)) as EngineDish[];
  if (tuple.some((d) => !d)) return false;
  return tuple.every((d, k) => {
    const slot = template.slots[k];
    return slot === 'main_bold'
      ? d.roles.includes('main') && d.flavor === 'bold'
      : slot === 'main_other'
      ? d.roles.includes('main') && d.flavor !== 'bold'
      : slot === 'main_any'
      ? d.roles.includes('main')
      : slot === 'vegetable'
      ? d.roles.includes('vegetable')
      : slot === 'soup'
      ? d.roles.includes('soup')
      : slot === 'side'
      ? d.roles.includes('side')
      : d.roles.includes('vegetable') || d.roles.includes('soup'); // veg_or_soup
  });
}

function freshAt(n: 2 | 3 | 4, rng: () => number, vegan = false): ChoeTray {
  const base = { ...emptyTray(DATE), dishCount: n };
  return createTray(base, { vegan, rng }).tray;
}

describe('mâm tối V3: tạo & đúng mẫu V2', () => {
  it('mọi mâm tạo ra đều đúng mẫu V2 và hợp lệ (n=2..4, nhiều lần)', () => {
    const rng = mulberry32(11);
    for (const n of [2, 3, 4] as const) {
      for (let i = 0; i < 40; i++) {
        const tray = freshAt(n, rng);
        expect(tray.dishIds.length).toBe(n);
        expect(isValidTray(tray, POOL)).toBe(true);
        expect(matchesTemplate(tray)).toBe(true);
        const total = tray.dishIds.reduce((s, id) => s + RECIPE_MAP[id].prepMinutes, 0);
        expect(total).toBeLessThan(timeLimitForN(n));
      }
    }
  }, 60_000);

  it('mặc định 2 người, 3 món, ngày thường khi tạo mâm lần đầu', () => {
    const t = freshTray(DATE, false, mulberry32(3));
    expect(t.people).toBe(2);
    expect(t.dishCount).toBe(3);
    expect(t.mode).toBe('ngay_thuong');
    expect(t.dishIds.length).toBe(3);
  });

  it('chế độ chay chỉ dùng món có cờ vegan đáng tin', () => {
    const rng = mulberry32(21);
    for (let i = 0; i < 20; i++) {
      const t = freshAt(2, rng, true);
      if (t.dishIds.length === 0) continue; // không có tổ hợp chay: được phép
      for (const id of t.dishIds) expect(DISH_TAGS_V3[id].vegan).toBe(true);
    }
  });
});

describe('thao tác trên mâm', () => {
  it('đổi cả mâm không trả lại đúng mâm cũ khi còn lựa chọn', () => {
    const rng = mulberry32(5);
    let tray = freshAt(3, rng);
    for (let i = 0; i < 25; i++) {
      const before = [...tray.dishIds].sort().join('|');
      const res = rerollTray(tray, false, rng);
      expect(res.ok).toBe(true);
      expect(matchesTemplate(res.tray)).toBe(true);
      expect([...res.tray.dishIds].sort().join('|')).not.toBe(before);
      tray = res.tray;
    }
  });

  it('đổi món lẻ không trả lại chính món đó và giữ các vị trí khác', () => {
    const rng = mulberry32(8);
    const tray = freshAt(4, rng);
    for (let pos = 0; pos < 4; pos++) {
      const id = tray.dishIds[pos];
      const res = rerollDish(tray, id, false, rng);
      expect(res.ok).toBe(true);
      expect(res.tray.dishIds[pos]).not.toBe(id);
      res.tray.dishIds.forEach((d, k) => {
        if (k !== pos) expect(d).toBe(tray.dishIds[k]);
      });
      expect(matchesTemplate(res.tray)).toBe(true);
      expect(isValidTray(res.tray, POOL)).toBe(true);
    }
  });

  it('khoá: món khoá không đổi lẻ được, đổi cả mâm vẫn giữ món khoá', () => {
    const rng = mulberry32(17);
    let tray = freshAt(3, rng);
    const keep = tray.dishIds[0];
    tray = toggleLock(tray, keep).tray;
    expect(tray.locks).toEqual([keep]);
    const locked = rerollDish(tray, keep, false, rng);
    expect(locked.ok).toBe(false);
    expect(locked.tray.dishIds).toEqual(tray.dishIds);
    for (let i = 0; i < 30; i++) {
      const res = rerollTray(tray, false, rng);
      if (!res.ok) continue;
      expect(res.tray.dishIds).toContain(keep);
      expect(matchesTemplate(res.tray)).toBe(true);
      tray = res.tray;
    }
    expect(toggleLock(tray, keep).tray.locks).toEqual([]);
  });

  it('giảm số món khi khoá nhiều hơn số món mới → giữ nguyên mâm và báo', () => {
    const rng = mulberry32(2);
    let tray = freshAt(3, rng);
    tray = toggleLock(tray, tray.dishIds[0]).tray;
    tray = toggleLock(tray, tray.dishIds[1]).tray;
    const res = changeDishCount(tray, 2, false, rng);
    expect(res.ok).toBe(false);
    expect(res.tray.dishIds).toEqual(tray.dishIds);
    expect(res.tray.dishCount).toBe(3);
    expect(res.tray.notice).toBeTruthy();
  });

  it('đổi số món 2/3/4 và chế độ tạo mâm mới đúng mẫu', () => {
    const rng = mulberry32(4);
    const tray = freshAt(3, rng);
    for (const n of [2, 4] as const) {
      const r = changeDishCount(tray, n, false, rng);
      expect(r.ok).toBe(true);
      expect(r.tray.dishIds.length).toBe(n);
      expect(matchesTemplate(r.tray)).toBe(true);
    }
    const m = changeMode(tray, 'cuoi_tuan', false, rng);
    expect(m.ok).toBe(true);
    expect(m.tray.mode).toBe('cuoi_tuan');
  });

  it('không có tổ hợp → trạng thái rõ ràng, mâm cũ được giữ, không bỏ luật', () => {
    // Khoá hai món đậm cùng lúc là không hợp lệ: không có mâm nào, phải báo.
    const bold = POOL.filter((d) => d.flavor === 'bold' && d.roles.includes('main'));
    expect(bold.length).toBeGreaterThanOrEqual(2);
    const tray: ChoeTray = {
      ...emptyTray(DATE),
      dishCount: 2,
      templateName: 'S1',
      dishIds: [bold[0].id, 'canh-bi-do'],
      locks: [bold[0].id, bold[1].id],
    };
    const res = rerollTray(tray, false, mulberry32(1));
    expect(res.ok).toBe(false);
    expect(res.tray.dishIds).toEqual(tray.dishIds);
    if (!res.ok) expect(res.message).toBeTruthy();
  });

});

describe('lưu trữ, làm mới trang, dữ liệu cũ', () => {
  it('ghi rồi đọc lại giữ nguyên mâm, khoá, số người, chế độ', () => {
    const rng = mulberry32(31);
    const tray = { ...freshAt(3, rng), people: 4, mode: 'cuoi_tuan' as const };
    const store: TrayStore = { [DATE]: tray };
    const raw = serializeTrayStore(store);
    const back = parseTrayStore(raw, false);
    expect(back.dropped).toEqual([]);
    expect(back.store[DATE]).toEqual({ ...tray, dateISO: DATE });
  });

  it('dữ liệu hỏng / sai phiên bản → không crash, trả về kho rỗng', () => {
    expect(parseTrayStore('{không phải json', false).store).toEqual({});
    expect(parseTrayStore(JSON.stringify({ version: 99, trays: {} }), false).store).toEqual({});
    expect(parseTrayStore(null, false)).toEqual({ store: {}, dropped: [] });
  });

  it('mâm bị sửa tay (món không tồn tại / sai mẫu) bị bỏ, không lách luật', () => {
    const rng = mulberry32(12);
    const good = freshAt(3, rng);
    const badIds: TrayStore = {
      '2026-12-27': { ...good, dateISO: '2026-12-27', dishIds: ['khong-co-mon', ...good.dishIds.slice(1)] },
      '2026-12-26': { ...good, dateISO: '2026-12-26', templateName: 'S1' },
      '2026-12-25': { ...good, dateISO: '2026-12-25', dishIds: [good.dishIds[0], good.dishIds[0], good.dishIds[2]] },
    };
    const raw = JSON.stringify({ version: CHOE_TRAY_VERSION, trays: badIds });
    const { store, dropped } = parseTrayStore(raw, false);
    // mâm sai luật không còn món nào được giữ lại; khoá (nếu có) được giữ, và các ngày được báo lại
    expect(Object.values(store).every((t) => t.dishIds.length === 0)).toBe(true);
    expect(dropped.sort()).toEqual(['2026-12-25', '2026-12-26', '2026-12-27']);
  });

  it('trạng thái "chưa có mâm" được giữ lại để người dùng thử lại', () => {
    const empty: ChoeTray = { ...emptyTray(DATE), notice: 'Chóe chưa tìm được mâm phù hợp, thử đổi tùy chọn nhé!' };
    const raw = JSON.stringify({ version: CHOE_TRAY_VERSION, trays: { [DATE]: empty } });
    const { store, dropped } = parseTrayStore(raw, false);
    expect(dropped).toEqual([]);
    expect(store[DATE].dishIds).toEqual([]);
  });

  it('dữ liệu V1 cũ (khoá creamie_mam_com_state_v1) không bị đọc nhầm thành mâm V3', () => {
    const legacy = JSON.stringify({
      prefs: { peopleCount: 4 },
      overrides: { [DATE]: { dinner: { main: 'ca-loc-kho-to' } } },
      savedRecipeIds: ['lau-thai'],
    });
    expect(CHOE_TRAY_STORAGE_KEY).not.toBe('creamie_mam_com_state_v1');
    expect(parseTrayStore(legacy, false).store).toEqual({});
  });

  it('dọn các ngày quá xa hôm nay', () => {
    const store: TrayStore = {
      '2026-12-28': { ...emptyTray('2026-12-28') },
      '2026-12-01': { ...emptyTray('2026-12-01') },
      '2027-01-20': { ...emptyTray('2027-01-20') },
    };
    expect(Object.keys(pruneTrayStore(store, '2026-12-28')).sort()).toEqual(['2026-12-28']);
  });
});

describe('chuyển mâm sang bảng tuần / thị trường', () => {
  it('ô thừa để trống, không lấy món mặc định', () => {
    const rng = mulberry32(6);
    const t = freshAt(2, rng);
    const c = trayToMealCourses(t);
    expect(c.dessert).toBe('');
    const filled = [c.main, c.soup, c.middle, c.side].filter(Boolean);
    expect(filled.length).toBe(2);
  });

  it('calculateMealSummary bỏ qua ô trống và báo "chưa có ước tính" khi thiếu giá', () => {
    const seedDishId = SEED_ONLY_RECIPES[0].id;
    const summary = calculateMealSummary(
      { main: seedDishId, soup: '', middle: '', side: '', dessert: '' },
      DEFAULT_PREFS_FOR_TEST
    );
    expect(summary.activeRecipes.length).toBe(1);
    expect(summary.priceComplete).toBe(false);
    expect(summary.totalCost).toBeNull();
    expect(summary.kcalPerPerson).toBeNull();
  });

  it('mâm toàn món có giá vẫn tính được tổng', () => {
    const repoOnly = RECIPES.find((r) => r.ingredients.length > 0 && r.ingredients.every((i) => i.price !== null) && r.kcalPerPerson !== null && !SEED_ONLY_RECIPES.includes(r));
    expect(repoOnly).toBeDefined();
    const summary = calculateMealSummary(
      { main: repoOnly!.id, soup: '', middle: '', side: '', dessert: '' },
      DEFAULT_PREFS_FOR_TEST
    );
    expect(summary.priceComplete).toBe(true);
    expect(typeof summary.totalCost).toBe('number');
  });
});

describe('kho món hiển thị thật & cờ vegan', () => {
  it('52 món trong pool đều có công thức, bước nấu và nguyên liệu trong RECIPE_MAP', () => {
    expect(POOL.length).toBe(52);
    for (const d of POOL) {
      const r = RECIPE_MAP[d.id];
      expect(r, `thiếu công thức ${d.id}`).toBeDefined();
      expect(r.steps.length).toBeGreaterThan(0);
      expect(r.ingredients.length).toBeGreaterThan(0);
      expect(r.image).toBeTruthy();
    }
  });

  it('giữ nguyên các recipe ID cũ của V1', () => {
    const legacyIds = [
      'canh-ga-nuoc-mam',
      'bo-xao-thien-ly',
      'ca-dieu-hong-hap',
      'ca-loc-kho-to',
      'ga-kho-gung',
      'canh-bi-do',
      'canh-chua-ca',
      'trung-chien-hanh',
      'lau-thai',
      'du-du',
    ];
    for (const id of legacyIds) expect(RECIPE_MAP[id], id).toBeDefined();
    expect(RECIPES.length).toBe(30 + SEED_ONLY_RECIPES.length);
  });

  it('món seed-only: giá và kcal là null (không đoán), không gán vegan', () => {
    for (const r of SEED_ONLY_RECIPES) {
      expect(r.kcalPerPerson).toBeNull();
      for (const ing of r.ingredients) expect(ing.price).toBeNull();
      expect(r.tags.vegan).toBeUndefined();
      expect(DISH_TAGS_V3[r.id].vegan).toBeUndefined();
    }
  });

  it('món đã gộp giữ ID repo, và mọi món seed đều được ánh xạ', () => {
    for (const [seed, appId] of Object.entries(SEED_TO_APP_ID)) {
      expect(seed).toMatch(/^d\d+$/);
      expect(RECIPE_MAP[appId]).toBeDefined();
    }
    expect(Object.keys(SEED_TO_APP_ID).length + SEED_ONLY_RECIPES.length).toBe(39);
  });

  it('cờ vegan chỉ true/false khi repo đã đánh dấu (không có true tự suy)', () => {
    for (const d of POOL) {
      if (d.vegan === true) expect(RECIPE_MAP[d.id].tags.vegan).toBe(true);
    }
  });

  it('validateHard vẫn khớp với mâm hiển thị (kiểm tra chéo)', () => {
    const rng = mulberry32(44);
    for (let i = 0; i < 20; i++) {
      const t = freshAt(3, rng);
      const tuple = t.dishIds.map((id) => ({ id, ...DISH_TAGS_V3[id] }));
      expect(validateHard(tuple)).toBe(true);
    }
  });
});

describe('P0 — thời gian mâm dùng cùng nguồn với hiển thị (prepMinutes)', () => {
  it('Cá lóc kho tộ 45 + Súp lơ luộc 12 + Canh bí xanh nấu tôm 20 = 77 phút → KHÔNG hợp lệ với 3 món', () => {
    const ids = ['ca-loc-kho-to', 'sup-lo-luoc', 'canh-bi-xanh-nau-tom'];
    const total = ids.reduce((s, id) => s + RECIPE_MAP[id].prepMinutes, 0);
    expect(total).toBe(77);
    const tray: ChoeTray = { ...emptyTray(DATE), dishCount: 3, templateName: 'C', dishIds: ids, locks: [] };
    expect(isValidTray(tray, getEnginePool(false))).toBe(false);
    expect(validOrEmpty(tray, false).dishIds).toEqual([]);
    expect(validOrEmpty(tray, false).notice).toBeTruthy();
  });
  it('mâm sai luật được làm mới khi đọc (sanitizeTray), không hiển thị như hợp lệ, giữ khoá', () => {
    const tray: ChoeTray = { ...emptyTray(DATE), dishCount: 3, templateName: 'C', dishIds: ['ca-loc-kho-to', 'sup-lo-luoc', 'canh-bi-xanh-nau-tom'], locks: ['sup-lo-luoc'] };
    const fixed = sanitizeTray(tray, false);
    expect(fixed).not.toBe(tray);
    expect(isValidTray(fixed, getEnginePool(false))).toBe(true);
    expect(fixed.locks).toEqual(['sup-lo-luoc']);
    expect(fixed.dishIds).toContain('sup-lo-luoc');
  });
  it('mâm hợp lệ không bị làm mới (cùng tham chiếu)', () => {
    const good = freshAt(3, () => 0.42);
    expect(sanitizeTray(good, false)).toBe(good);
  });
});

describe('ưu tiên tránh lặp món (soft) và lock', () => {
  it('recentDishIds lấy món bữa còn lại cùng ngày và cả hai bữa của 3 ngày trước', () => {
    const store: TrayStore = {
      [DATE]: { ...emptyTray(DATE), dishIds: ['a'] },
      [`${DATE}|lunch`]: { ...emptyTray(DATE), dishIds: ['b'] },
      '2026-12-26': { ...emptyTray('2026-12-26'), dishIds: ['c'] },
      '2026-12-24|lunch': { ...emptyTray('2026-12-24'), dishIds: ['d'] },
      '2026-12-20': { ...emptyTray('2026-12-20'), dishIds: ['e'] },
    };
    const ids = recentDishIds(store, DATE, 'dinner').sort();
    expect(ids).toEqual(['b', 'c']); // 24/12 nằm ngoài cửa sổ 3 ngày
    expect(recentDishIds(store, DATE, 'lunch')).toContain('a');
  });

  it('chuỗi 6 ngày liên tiếp: không lặp món trong 3 ngày gần nhất khi còn lựa chọn', () => {
    let seed = 7;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    let store: TrayStore = {};
    let overlaps = 0;
    for (let i = 0; i < 6; i++) {
      const d = `2027-01-${String(i + 1).padStart(2, '0')}`;
      for (const meal of ['dinner', 'lunch'] as const) {
        const key = meal === 'dinner' ? d : `${d}|lunch`;
        const recent = recentDishIds(store, d, meal);
        const tray = createTray({ ...emptyTray(d), dishCount: 3 }, { vegan: false, rng, recentIds: recent }).tray;
        const dup = tray.dishIds.filter((id) => recent.includes(id));
        overlaps += dup.length;
        store = { ...store, [key]: tray };
      }
    }
    expect(overlaps).toBe(0);
  });
});

describe('dữ liệu cũ', () => {
  it('mâm V1 5 món được đưa về 2/3/4 và vẫn tạo được mâm', () => {
    const legacy = { ...emptyTray(DATE), dishCount: 5 as unknown as DishCount, dishIds: ['a', 'b', 'c', 'd', 'e'], templateName: 'V1' };
    const raw = JSON.stringify({ version: CHOE_TRAY_VERSION, trays: { [DATE]: legacy } });
    const { store } = parseTrayStore(raw, false);
    const t = store[DATE];
    expect([2, 3, 4]).toContain(t.dishCount);
    const made = createTray(t, { vegan: false, rng: () => 0.3 }).tray;
    expect(made.dishIds.length).toBe(made.dishCount);
  });
});
