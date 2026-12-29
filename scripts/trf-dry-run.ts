/**
 * Dry-run TRF: đọc robots, đọc danh mục công khai được phép, phân tích và in tóm tắt.
 * KHÔNG ghi dữ liệu, KHÔNG commit. Dừng nguồn khi 403/429 hoặc robots chặn đường dẫn.
 * Chạy: npx vite-node scripts/trf-dry-run.ts
 */
import { isPathAllowedByRobots, parseTrfListing, type TrfProduct } from '../src/utils/trfParser';

const BASE = 'https://trf.com.vn';
const UA = 'CreamieChoeBot/1.0 (+https://github.com/hanm4793/creamie-food-app; reference-prices, low-rate)';
const CATEGORIES = ['/product-category/thit/', '/product-category/rau-cu/', '/product-category/thuy-hai-san/'];
const MAX_PAGES = 10;
const DELAY_MS = 3000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get(url: string): Promise<{ status: number; body: string }> {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html,text/plain' }, redirect: 'manual' });
  return { status: res.status, body: res.status === 200 ? await res.text() : '' };
}

async function main() {
  const robots = await get(`${BASE}/robots.txt`);
  if (robots.status !== 200) {
    console.log(JSON.stringify({ ok: false, stop: 'robots không đọc được', status: robots.status }));
    process.exit(1);
  }
  const allowedCats = CATEGORIES.filter((c) => isPathAllowedByRobots(robots.body, c));
  const report: Record<string, unknown> = { robotsStatus: 200, categoriesAllowed: allowedCats, pages: [] as unknown[] };

  const all = new Map<string, TrfProduct>();
  const skipCounts: Record<string, number> = {};
  let stopped: string | null = null;

  outer: for (const cat of allowedCats) {
    for (let n = 1; n <= MAX_PAGES; n++) {
      const url = n === 1 ? `${BASE}${cat}` : `${BASE}${cat}page/${n}/`;
      if (!isPathAllowedByRobots(robots.body, new URL(url).pathname + new URL(url).search)) break;
      await sleep(DELAY_MS);
      const res = await get(url);
      if (res.status === 403 || res.status === 429) {
        stopped = `${res.status} tại ${url}`;
        break outer;
      }
      if (res.status === 404) break;
      if (res.status !== 200) {
        stopped = `HTTP ${res.status} tại ${url}`;
        break outer;
      }
      const { products, skipped } = parseTrfListing(res.body);
      (report.pages as unknown[]).push({ url, products: products.length, skipped: skipped.length });
      for (const s of skipped) skipCounts[s.reason] = (skipCounts[s.reason] ?? 0) + 1;
      if (products.length === 0 && skipped.length === 0) break;
      for (const p of products) all.set(p.url, p);
    }
  }

  const list = [...all.values()];
  // Kiểm tra các slug đã dùng trong fixture có thật trên trang công khai (slug/url cố định).
  const FIXTURE_SLUGS = ['rau-muong', 'ca-rot', 'nam-dui-ga', 'khoai-tay'];
  const fixtureCheck = FIXTURE_SLUGS.map((slug) => {
    const hit = list.find((p) => p.slug === slug);
    return hit ? { slug, found: true, priceVND: hit.priceVND, priceType: hit.priceType, pack: `${hit.packAmount}${hit.unit}` } : { slug, found: false };
  });
  console.log(JSON.stringify({
    ...report,
    stopped,
    uniqueProducts: list.length,
    fixtureCheck,
    skipCounts,
    sample: list.slice(0, 12).map((p) => ({ slug: p.slug, name: p.name, pack: `${p.packAmount}${p.unit}`, priceVND: p.priceVND, priceType: p.priceType })),
  }, null, 2));
  process.exit(stopped || list.length === 0 ? 1 : 0);
}

main().catch((e) => {
  console.log(JSON.stringify({ ok: false, error: String(e) }));
  process.exit(1);
});
