import { roundVND, toBaseUnit, marketKeyOf } from './mealEngine';
import type { PriceRecord } from './priceImport';
import { PRICE_RECORDS } from '../data/ingredientPrices';

/**
 * Sổ giá đang dùng cho đi chợ. Giá chỉ được dùng khi có bản ghi từ nguồn đã nhập
 * và còn mới (không quá PRICE_MAX_AGE_HOURS). Thiếu hoặc cũ → giữ ước tính sẵn có của công thức (có thể null).
 */

/** Giá quá tuổi này được coi là cũ. Lớn hơn chu kỳ cập nhật dự kiến (3 giờ) để có độ trễ an toàn. */
export const PRICE_MAX_AGE_HOURS = 12;

export interface PriceEntry {
  key: string;          // marketKeyOf(name, unit) — tên chuẩn hoá + đơn vị gốc
  name: string;
  baseUnit: string;     // g, ml, hoặc đơn vị đếm
  pricePerBase: number; // VND trên một đơn vị gốc
  source: string;
  sourceUrl?: string;
  observedAt: string;   // ISO 8601
  area?: string;
  priceType?: 'thường' | 'khuyến mãi';
  sourceProduct?: string;
  matchNote?: string;
}

export type PriceIndex = Map<string, PriceEntry>;

export type PriceStatus = 'fresh' | 'stale' | 'missing';

export interface ResolvedPrice {
  price: number | null;       // giá dòng nguyên liệu theo lượng đã scale (VND), null nếu không có
  status: PriceStatus;        // fresh: dùng giá nhập; stale/missing: giữ ước tính công thức
  source?: string;
  sourceUrl?: string;
  observedAt?: string;
}

/** Dựng index từ các bản ghi đã kiểm tra. Với cùng khoá, giữ bản ghi có thời điểm quan sát mới nhất. */
export function buildPriceIndex(records: PriceRecord[]): PriceIndex {
  const index: PriceIndex = new Map();
  for (const r of records) {
    const base = toBaseUnit(r.unit, r.packAmount);
    const key = marketKeyOf(r.name, r.unit);
    const entry: PriceEntry = {
      key,
      name: r.name,
      baseUnit: base.unit,
      pricePerBase: r.priceVND / base.amount,
      source: r.source,
      sourceUrl: r.sourceUrl,
      observedAt: r.observedAt,
      area: r.area,
      priceType: r.priceType,
      sourceProduct: r.sourceProduct,
      matchNote: r.matchNote,
    };
    const prev = index.get(key);
    if (!prev || Date.parse(entry.observedAt) > Date.parse(prev.observedAt)) index.set(key, entry);
  }
  return index;
}

export function priceStatusOf(entry: PriceEntry | undefined, now: Date): PriceStatus {
  if (!entry) return 'missing';
  const ageHours = (now.getTime() - Date.parse(entry.observedAt)) / 3_600_000;
  return ageHours <= PRICE_MAX_AGE_HOURS ? 'fresh' : 'stale';
}

/**
 * Giá một dòng nguyên liệu theo lượng đã scale.
 * `fallbackPrice` là ước tính sẵn có của công thức (đã scale), không thay đổi khi thiếu giá nhập.
 */
export function resolveIngredientPrice(
  line: { name: string; unit: string; amount: number; fallbackPrice: number | null },
  index: PriceIndex,
  now: Date
): ResolvedPrice {
  const entry = index.get(marketKeyOf(line.name, line.unit));
  const status = priceStatusOf(entry, now);
  if (entry && status === 'fresh') {
    const base = toBaseUnit(line.unit, line.amount);
    return {
      price: roundVND(entry.pricePerBase * base.amount),
      status,
      source: entry.source,
      sourceUrl: entry.sourceUrl,
      observedAt: entry.observedAt,
    };
  }
  return { price: line.fallbackPrice, status };
}

let activeIndex: PriceIndex | null = null;

/** Sổ giá mặc định của app, dựng lười từ dữ liệu đã nhập. */
export function getActivePriceIndex(): PriceIndex {
  if (!activeIndex) activeIndex = buildPriceIndex(PRICE_RECORDS);
  return activeIndex;
}
