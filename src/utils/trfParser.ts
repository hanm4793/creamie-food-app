/**
 * Parser danh mục sản phẩm TRF (WooCommerce) — chỉ đọc các phần tử tên, trạng thái kho và giá.
 * Giá thường: .price .amount. Giá sale: ưu tiên phần <ins> (bỏ <del> và screen-reader-text).
 * Bỏ sản phẩm hết hàng, thiếu giá hoặc không ghi rõ khối lượng trong tên.
 */

export interface TrfProduct {
  url: string;          // đường dẫn sản phẩm cố định, ví dụ https://trf.com.vn/product/rau-muong/
  slug: string;         // phần cuối của URL, ví dụ rau-muong
  title: string;        // tên đầy đủ, ví dụ "Rau muống – 500g"
  name: string;         // tên không kèm khối lượng, ví dụ "Rau muống"
  packAmount: number;   // khối lượng gói theo unit
  unit: string;         // g, kg, ml, l
  priceVND: number;     // giá đang bán (đã gồm VAT theo điều khoản TRF)
  priceType: 'thường' | 'khuyến mãi';
}

export interface TrfSkip {
  title: string;
  reason: 'hết hàng' | 'thiếu giá' | 'không rõ khối lượng' | 'thiếu tiêu đề';
}

const CARD_SPLIT = '<div class="content-wrapper">';

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&quot;/g, '"')
    .replace(/&#8217;|&rsquo;/g, '’')
    .trim();
}

/** Tách khối lượng cuối tên: "Rau muống – 500g" → { name: "Rau muống", packAmount: 500, unit: "g" }. */
export function parseWeightFromTitle(title: string): { name: string; packAmount: number; unit: string } | null {
  const m = title.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)\b/i);
  if (!m) return null;
  const packAmount = Number(m[1].replace(',', '.'));
  if (!Number.isFinite(packAmount) || packAmount <= 0) return null;
  const name = title.split(/\s[–-]\s/)[0].trim();
  return { name, packAmount, unit: m[2].toLowerCase() };
}

export function parseTrfListing(html: string): { products: TrfProduct[]; skipped: TrfSkip[] } {
  const products: TrfProduct[] = [];
  const skipped: TrfSkip[] = [];
  const blocks = html.split(CARD_SPLIT).slice(1);

  for (const block of blocks) {
    const link = block.match(/<h3 class="product-title"><a href="([^"]+)" title="([^"]*)"/);
    if (!link) {
      skipped.push({ title: '', reason: 'thiếu tiêu đề' });
      continue;
    }
    const url = decodeEntities(link[1]);
    const title = decodeEntities(link[2]);

    if (!/product-available\s+in-stock/.test(block) || /out-of-stock/.test(block)) {
      skipped.push({ title, reason: 'hết hàng' });
      continue;
    }

    const isSale = /<ins[\s>]/.test(block);
    // Bỏ giá gốc (del) và phần đọc cho máy đọc màn hình trước khi lấy giá bán.
    const priceZone = block
      .replace(/<del[\s\S]*?<\/del>/g, '')
      .replace(/<span class="screen-reader-text">[\s\S]*?<\/span>/g, '');
    const amountMatch = priceZone.match(/<span class="woocommerce-Price-amount amount"><bdi>([^<]*)/);
    const digits = amountMatch ? amountMatch[1].replace(/[^\d]/g, '') : '';
    const priceVND = Number(digits);
    if (!digits || !Number.isFinite(priceVND) || priceVND <= 0) {
      skipped.push({ title, reason: 'thiếu giá' });
      continue;
    }

    const weight = parseWeightFromTitle(title);
    if (!weight) {
      skipped.push({ title, reason: 'không rõ khối lượng' });
      continue;
    }

    products.push({
      url,
      slug: url.replace(/\/+$/, '').split('/').pop() ?? '',
      title,
      name: weight.name,
      packAmount: weight.packAmount,
      unit: weight.unit,
      priceVND,
      priceType: isSale ? 'khuyến mãi' : 'thường',
    });
  }
  return { products, skipped };
}

/**
 * Kiểm tra đường dẫn có bị robots.txt chặn cho User-agent: * hay không.
 * Hỗ trợ tiền tố và ký tự * và $ theo chuẩn cơ bản. Không xét các nhóm bot riêng.
 */
export function isPathAllowedByRobots(robotsTxt: string, path: string): boolean {
  const lines = robotsTxt.split(/\r?\n/).map((l) => l.replace(/#.*$/, '').trim());
  let inStarGroup = false;
  const disallow: string[] = [];
  const allow: string[] = [];
  for (const line of lines) {
    const [keyRaw, ...rest] = line.split(':');
    if (!keyRaw || rest.length === 0) continue;
    const key = keyRaw.trim().toLowerCase();
    const value = rest.join(':').trim();
    if (key === 'user-agent') inStarGroup = value === '*';
    else if (inStarGroup && key === 'disallow' && value) disallow.push(value);
    else if (inStarGroup && key === 'allow' && value) allow.push(value);
  }
  const matches = (rule: string) => {
    const escaped = rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    return new RegExp('^' + escaped).test(path);
  };
  const blockedBy = disallow.filter(matches);
  if (blockedBy.length === 0) return true;
  // Allow cụ thể hơn (dài hơn) thắng Disallow.
  const longestBlock = Math.max(...blockedBy.map((r) => r.length));
  const allowed = allow.filter(matches).some((r) => r.length >= longestBlock);
  return allowed;
}
