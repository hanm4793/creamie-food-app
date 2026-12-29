import { describe, expect, it } from 'vitest';
import { RECIPES } from '../data/recipes';
import { getDishScaledStats } from '../utils/mealEngine';
import { parsePriceCsv, parsePriceJson, splitCsvLine, type PriceRecord } from '../utils/priceImport';
import {
  PRICE_MAX_AGE_HOURS,
  buildPriceIndex,
  priceStatusOf,
  resolveIngredientPrice,
} from '../utils/priceBook';
import type { PortionPreferences } from '../types';

const NOW = new Date('2026-12-29T07:00:00Z');
const FRESH = '2026-12-29T06:00:00+07:00';
const OLD = '2026-12-28T10:00:00+07:00';

const prefs: PortionPreferences = {
  peopleCount: 4,
  dietModes: [],
  mainCookingHabit: 'cook_once',
  veggieLevel: 'normal',
  riceId: 'gao-thuong',
};

const CSV_HEADER = 'name,unit,pack_amount,price_vnd,source,source_url,observed_at';

describe('nhập giá CSV/JSON', () => {
  it('đọc dòng hợp lệ, giữ nguồn và thời điểm', () => {
    const res = parsePriceCsv([CSV_HEADER, `Cánh gà tươi,kg,1,85000,WinMart Cầu Giấy,https://example.test/p,${FRESH}`].join('\n'));
    expect(res.issues).toEqual([]);
    expect(res.records).toHaveLength(1);
    expect(res.records[0]).toMatchObject({
      name: 'Cánh gà tươi',
      unit: 'kg',
      packAmount: 1,
      priceVND: 85000,
      source: 'WinMart Cầu Giấy',
      sourceUrl: 'https://example.test/p',
      observedAt: new Date(FRESH).toISOString(),
    });
  });

  it('hỗ trợ trường có dấu phẩy trong ngoặc kép', () => {
    expect(splitCsvLine('"Mực xào dứa, cần tây",kg,1,"1,000",src,,2026-12-29T06:00:00Z')).toEqual([
      'Mực xào dứa, cần tây', 'kg', '1', '1,000', 'src', '', '2026-12-29T06:00:00Z',
    ]);
  });

  it('báo lỗi từng dòng và không nhận dòng thiếu nguồn, giá sai hoặc thiếu múi giờ', () => {
    const text = [
      CSV_HEADER,
      `Thịt ba chỉ,kg,1,0,WinMart,,${FRESH}`,          // giá 0
      `Thịt ba chỉ,kg,1,150000,,,${FRESH}`,            // thiếu nguồn
      `Thịt ba chỉ,kg,1,150000,WinMart,,2026-12-29T06:00:00`, // thiếu múi giờ
      `Cá,kg,1,90000,WinMart,,${FRESH}`,              // hợp lệ
    ].join('\n');
    const res = parsePriceCsv(text);
    expect(res.records.map((r) => r.name)).toEqual(['Cá']);
    expect(res.issues.map((i) => i.line)).toEqual([2, 3, 4]);
  });

  it('thiếu cột tiêu đề thì không nhận file nào', () => {
    const res = parsePriceCsv('name,unit,price_vnd\nCá,kg,90000');
    expect(res.records).toEqual([]);
    expect(res.issues[0].message).toContain('thiếu cột');
  });

  it('đọc JSON dạng mảng hoặc { records }, báo lỗi JSON hỏng', () => {
    const item = { name: 'Cá', unit: 'kg', pack_amount: 1, price_vnd: 90000, source: 'WinMart', observed_at: FRESH };
    expect(parsePriceJson(JSON.stringify([item])).records).toHaveLength(1);
    expect(parsePriceJson(JSON.stringify({ records: [item] })).records).toHaveLength(1);
    expect(parsePriceJson('{oops').issues[0].message).toContain('JSON');
  });
});

describe('sổ giá và quy đổi đơn vị', () => {
  const rec = (over: Partial<PriceRecord>): PriceRecord => ({
    name: 'Cánh gà tươi',
    unit: 'kg',
    packAmount: 1,
    priceVND: 85000,
    source: 'WinMart',
    observedAt: new Date(FRESH).toISOString(),
    ...over,
  });

  it('quy đổi giá theo kg sang g, gói 500 g sang g', () => {
    const idx = buildPriceIndex([rec({ unit: 'g', packAmount: 500, priceVND: 42500 })]);
    const entry = [...idx.values()][0];
    expect(entry.baseUnit).toBe('g');
    expect(entry.pricePerBase).toBeCloseTo(85, 5);
  });

  it('cùng một nguyên liệu, giữ bản ghi quan sát mới nhất', () => {
    const idx = buildPriceIndex([
      rec({ priceVND: 80000, observedAt: new Date(OLD).toISOString() }),
      rec({ priceVND: 90000, observedAt: new Date(FRESH).toISOString() }),
    ]);
    expect([...idx.values()][0].pricePerBase).toBe(90);
  });

  it('phân loại fresh / stale / missing theo tuổi giá', () => {
    const idx = buildPriceIndex([rec({ observedAt: new Date(FRESH).toISOString() })]);
    const entry = [...idx.values()][0];
    expect(priceStatusOf(entry, NOW)).toBe('fresh');
    const stale = new Date(new Date(FRESH).getTime() + (PRICE_MAX_AGE_HOURS + 1) * 3_600_000);
    expect(priceStatusOf(entry, stale)).toBe('stale');
    expect(priceStatusOf(undefined, NOW)).toBe('missing');
  });

  it('giá còn mới dùng giá nhập; cũ hoặc thiếu giữ ước tính sẵn có', () => {
    const idx = buildPriceIndex([rec({ priceVND: 100000 })]);
    const fresh = resolveIngredientPrice({ name: 'Cánh gà tươi', unit: 'g', amount: 800, fallbackPrice: 68000 }, idx, NOW);
    expect(fresh).toMatchObject({ price: 80000, status: 'fresh', source: 'WinMart' });

    const oldIdx = buildPriceIndex([rec({ priceVND: 100000, observedAt: new Date(OLD).toISOString() })]);
    expect(resolveIngredientPrice({ name: 'Cánh gà tươi', unit: 'g', amount: 800, fallbackPrice: 68000 }, oldIdx, NOW))
      .toMatchObject({ price: 68000, status: 'stale' });

    expect(resolveIngredientPrice({ name: 'Cá lạ', unit: 'g', amount: 100, fallbackPrice: null }, idx, NOW))
      .toMatchObject({ price: null, status: 'missing' });
  });
});

describe('tích hợp chi phí đi chợ', () => {
  const recipe = RECIPES.find((r) => r.ingredients.some((i) => i.name === 'Cánh gà tươi' && i.unit === 'g'))!;
  const line = (stats: ReturnType<typeof getDishScaledStats>) => stats.scaledIngredients.find((i) => i.name === 'Cánh gà tươi')!;

  it('không có giá nhập thì giữ đúng ước tính cũ (không bịa giá)', () => {
    const base = getDishScaledStats(recipe, prefs, { priceIndex: new Map(), now: NOW });
    expect(line(base).price).toBe(68000);
    expect(line(base).priceStatus).toBe('missing');
    expect(getDishScaledStats(recipe, prefs).totalPrice).toBe(base.totalPrice);
  });

  it('có giá nhập còn mới thì chi phí dòng dùng giá đó theo lượng đã scale', () => {
    const idx = buildPriceIndex([{
      name: 'Cánh gà tươi', unit: 'kg', packAmount: 1, priceVND: 100000,
      source: 'WinMart', observedAt: new Date(FRESH).toISOString(),
    }]);
    const stats = getDishScaledStats(recipe, prefs, { priceIndex: idx, now: NOW });
    expect(line(stats).price).toBe(80000);
    expect(line(stats).priceStatus).toBe('fresh');
    expect(line(stats).priceSource).toBe('WinMart');
  });

  it('nấu 2 người với giá nhập thì tiền giảm theo lượng, không scale hai lần', () => {
    const idx = buildPriceIndex([{
      name: 'Cánh gà tươi', unit: 'kg', packAmount: 1, priceVND: 100000,
      source: 'WinMart', observedAt: new Date(FRESH).toISOString(),
    }]);
    const stats = getDishScaledStats(recipe, { ...prefs, peopleCount: 2 }, { priceIndex: idx, now: NOW });
    expect(line(stats).amount).toBe(400);
    expect(line(stats).price).toBe(40000);
  });
});

describe('dữ liệu tham khảo TRF', () => {
  it('mọi bản ghi có nguồn, URL, địa bàn Hà Nội và thời điểm có múi giờ', async () => {
    const { PRICE_RECORDS } = await import('../data/ingredientPrices');
    expect(PRICE_RECORDS.length).toBeGreaterThan(0);
    for (const r of PRICE_RECORDS) {
      expect(r.source).toContain('TRF');
      expect(r.sourceUrl).toBe('https://trf.com.vn/cua-hang/');
      expect(r.area).toBe('Hà Nội');
      expect(r.observedAt).toMatch(/\+07:00$|Z$/);
      expect(r.priceType === 'thường' || r.priceType === 'khuyến mãi').toBe(true);
    }
  });

  it('giá TRF áp dụng cho nguyên liệu cùng tên khi còn mới, và rơi về ước tính khi cũ', async () => {
    const { PRICE_RECORDS } = await import('../data/ingredientPrices');
    const idx = buildPriceIndex(PRICE_RECORDS);
    const recipe = RECIPES.find((r) => r.ingredients.some((i) => i.name === 'Rau muống cọng non' && i.unit === 'g'))!;
    const observed = new Date('2026-12-29T14:25:00+07:00');
    const line = (now: Date) =>
      getDishScaledStats(recipe, prefs, { priceIndex: idx, now }).scaledIngredients.find((i) => i.name === 'Rau muống cọng non')!;

    const fresh = line(new Date(observed.getTime() + 60 * 60_000));
    expect(fresh.priceStatus).toBe('fresh');
    expect(fresh.price).toBe(Math.round((18 * fresh.amount) / 500) * 500);
    expect(fresh.priceSource).toContain('TRF');

    const stale = line(new Date(observed.getTime() + 13 * 3_600_000));
    expect(stale.priceStatus).toBe('stale');
    expect(stale.priceSource).toBeUndefined();
  });
});
