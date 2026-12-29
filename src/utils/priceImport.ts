import { marketKeyOf } from './mealEngine';

/**
 * Nhập giá nguyên liệu từ file CSV/JSON có nguồn và thời điểm.
 * Chỉ nhận bản ghi đầy đủ trường; không tự suy ra hay điền giá khi thiếu.
 */

/** Một dòng giá đã kiểm tra hợp lệ (đơn vị gốc của gói hàng). */
export interface PriceRecord {
  name: string;        // tên nguyên liệu (khớp theo tên chuẩn hoá)
  unit: string;        // đơn vị gói: g, kg, ml, l, quả, bó, bìa...
  packAmount: number;  // số lượng trong một gói, theo `unit`
  priceVND: number;    // giá gói (VND)
  source: string;      // tên nguồn, ví dụ "WinMart Cầu Giấy"
  sourceUrl?: string;  // đường dẫn trang giá (nếu có)
  observedAt: string;  // thời điểm quan sát giá, ISO 8601 có múi giờ
  area?: string;       // địa bàn áp dụng giá, ví dụ "Hà Nội"
  priceType?: 'thường' | 'khuyến mãi';
  sourceProduct?: string; // tên sản phẩm gốc tại nguồn (nếu khác tên nguyên liệu)
  matchNote?: string;     // ghi chú khi ánh xạ tương đương, không phải trùng tên
}

export interface PriceImportIssue {
  line: number;        // dòng CSV (1 = tiêu đề) hoặc vị trí phần tử JSON (từ 1)
  message: string;
}

export interface PriceImportResult {
  records: PriceRecord[];
  issues: PriceImportIssue[];
}

const CSV_HEADERS = ['name', 'unit', 'pack_amount', 'price_vnd', 'source', 'source_url', 'observed_at'] as const;

/** Tách một dòng CSV, hỗ trợ trường có dấu ngoặc kép và dấu phẩy bên trong. */
export function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

/** Kiểm tra và chuẩn hoá một bản ghi thô (từ CSV hoặc JSON). */
export function validatePriceRecord(raw: Record<string, unknown>, position: number): { record?: PriceRecord; issue?: PriceImportIssue } {
  const fail = (message: string) => ({ issue: { line: position, message } });
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
  const name = str(raw.name);
  const unit = str(raw.unit);
  const source = str(raw.source);
  const observedAt = str(raw.observed_at ?? raw.observedAt);
  const sourceUrl = str(raw.source_url ?? raw.sourceUrl);
  const packAmount = Number(raw.pack_amount ?? raw.packAmount);
  const priceVND = Number(raw.price_vnd ?? raw.priceVND);

  if (!name) return fail('thiếu tên nguyên liệu');
  if (!unit) return fail(`thiếu đơn vị cho "${name}"`);
  if (!Number.isFinite(packAmount) || packAmount <= 0) return fail(`số lượng gói không hợp lệ cho "${name}"`);
  if (!Number.isFinite(priceVND) || priceVND <= 0) return fail(`giá không hợp lệ cho "${name}"`);
  if (!source) return fail(`thiếu nguồn cho "${name}"`);
  if (!observedAt || Number.isNaN(Date.parse(observedAt))) return fail(`thiếu hoặc sai thời điểm cho "${name}"`);
  if (!/(Z|[+-]\d{2}:?\d{2})$/.test(observedAt)) return fail(`thời điểm của "${name}" phải có múi giờ`);

  return {
    record: {
      name,
      unit,
      packAmount,
      priceVND,
      source,
      sourceUrl: sourceUrl || undefined,
      observedAt: new Date(observedAt).toISOString(),
      area: str(raw.area) || undefined,
      priceType: str(raw.price_type ?? raw.priceType) === 'khuyến mãi' ? 'khuyến mãi' : str(raw.price_type ?? raw.priceType) === 'thường' ? 'thường' : undefined,
      sourceProduct: str(raw.source_product ?? raw.sourceProduct) || undefined,
      matchNote: str(raw.match_note ?? raw.matchNote) || undefined,
    },
  };
}

export function parsePriceCsv(text: string): PriceImportResult {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim().length > 0);
  const records: PriceRecord[] = [];
  const issues: PriceImportIssue[] = [];
  if (lines.length === 0) return { records, issues: [{ line: 0, message: 'file trống' }] };

  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const missing = CSV_HEADERS.filter((h) => !header.includes(h));
  if (missing.length > 0) return { records, issues: [{ line: 1, message: `thiếu cột: ${missing.join(', ')}` }] };

  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i]);
    const raw: Record<string, unknown> = {};
    header.forEach((h, idx) => (raw[h] = cells[idx] ?? ''));
    const res = validatePriceRecord(raw, i + 1);
    if (res.record) records.push(res.record);
    if (res.issue) issues.push(res.issue);
  }
  return { records, issues };
}

export function parsePriceJson(text: string): PriceImportResult {
  const records: PriceRecord[] = [];
  const issues: PriceImportIssue[] = [];
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { records, issues: [{ line: 0, message: 'JSON không đọc được' }] };
  }
  const list = Array.isArray(data) ? data : (data as { records?: unknown })?.records;
  if (!Array.isArray(list)) return { records, issues: [{ line: 0, message: 'JSON phải là mảng hoặc { "records": [...] }' }] };

  list.forEach((item, idx) => {
    if (!item || typeof item !== 'object') {
      issues.push({ line: idx + 1, message: 'phần tử không phải đối tượng' });
      return;
    }
    const res = validatePriceRecord(item as Record<string, unknown>, idx + 1);
    if (res.record) records.push(res.record);
    if (res.issue) issues.push(res.issue);
  });
  return { records, issues };
}

/** Khoá tra cứu theo tên chuẩn hoá và đơn vị gốc (g/ml/đơn vị đếm), dùng chung với đi chợ. */
export function priceKeyOf(name: string, unit: string): string {
  return marketKeyOf(name, unit);
}
