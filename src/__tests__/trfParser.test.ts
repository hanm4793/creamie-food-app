import { describe, expect, it } from 'vitest';
import { isPathAllowedByRobots, parseTrfListing, parseWeightFromTitle } from '../utils/trfParser';

// Fixture DOM được người dùng cung cấp (rút gọn từ các phần tử title, stock, price).
const FIXTURE = `
<div class="content-wrapper"><h3 class="product-title"><a href="https://trf.com.vn/product/rau-muong/" title="Rau muống – 500g">Rau muống – 500g</a></h3><div class="product-meta"><div class="product-available in-stock">Còn hàng</div></div><span class="price"><span class="woocommerce-Price-amount amount"><bdi>9.000&nbsp;<span class="woocommerce-Price-currencySymbol" translate="no" dir="auto">₫</span></bdi></span></span></div>
<div class="content-wrapper"><h3 class="product-title"><a href="https://trf.com.vn/product/ca-rot/" title="Cà rốt – 500g">Cà rốt – 500g</a></h3><div class="product-meta"><div class="product-available in-stock">Còn hàng</div></div><span class="price"><del aria-hidden="true"><span class="woocommerce-Price-amount amount"><bdi>15.000&nbsp;<span class="woocommerce-Price-currencySymbol" translate="no" dir="auto">₫</span></bdi></span></del> <span class="screen-reader-text">Giá gốc là: 15.000&nbsp;₫.</span><ins aria-hidden="true"><span class="woocommerce-Price-amount amount"><bdi>12.000&nbsp;<span class="woocommerce-Price-currencySymbol" translate="no" dir="auto">₫</span></bdi></span></ins><span class="screen-reader-text">Giá hiện tại là: 12.000&nbsp;₫.</span></span></div>
<div class="content-wrapper"><h3 class="product-title"><a href="https://trf.com.vn/product/nam-dui-ga/" title="Nấm đùi gà – 200g">Nấm đùi gà – 200g</a></h3><div class="product-meta"><div class="product-available in-stock">Còn hàng</div></div><span class="price"><del aria-hidden="true"><span class="woocommerce-Price-amount amount"><bdi>14.000&nbsp;<span class="woocommerce-Price-currencySymbol" translate="no" dir="auto">₫</span></bdi></span></del> <span class="screen-reader-text">Giá gốc là: 14.000&nbsp;₫.</span><ins aria-hidden="true"><span class="woocommerce-Price-amount amount"><bdi>12.000&nbsp;<span class="woocommerce-Price-currencySymbol" translate="no" dir="auto">₫</span></bdi></span></ins><span class="screen-reader-text">Giá hiện tại là: 12.000&nbsp;₫.</span></span></div>
<div class="content-wrapper"><h3 class="product-title"><a href="https://trf.com.vn/product/khoai-tay/" title="Khoai tây – 500g">Khoai tây – 500g</a></h3><div class="product-meta"><div class="product-available in-stock">Còn hàng</div></div><span class="price"><del aria-hidden="true"><span class="woocommerce-Price-amount amount"><bdi>15.000&nbsp;<span class="woocommerce-Price-currencySymbol" translate="no" dir="auto">₫</span></bdi></span></del> <span class="screen-reader-text">Giá gốc là: 15.000&nbsp;₫.</span><ins aria-hidden="true"><span class="woocommerce-Price-amount amount"><bdi>13.000&nbsp;<span class="woocommerce-Price-currencySymbol" translate="no" dir="auto">₫</span></bdi></span></ins><span class="screen-reader-text">Giá hiện tại là: 13.000&nbsp;₫.</span></span></div>
`;

// Thẻ tổng hợp để kiểm tra các nhánh loại bỏ (không phải dữ liệu TRF thật).
const SYNTHETIC_OUT_OF_STOCK = `<div class="content-wrapper"><h3 class="product-title"><a href="https://trf.com.vn/product/x/" title="Cá X – 500g">Cá X – 500g</a></h3><div class="product-meta"><div class="product-available out-of-stock">Hết hàng</div></div><span class="price"><span class="woocommerce-Price-amount amount"><bdi>50.000&nbsp;₫</bdi></span></span></div>`;
const SYNTHETIC_NO_WEIGHT = `<div class="content-wrapper"><h3 class="product-title"><a href="https://trf.com.vn/product/y/" title="Gia vị hỗn hợp">Gia vị hỗn hợp</a></h3><div class="product-meta"><div class="product-available in-stock">Còn hàng</div></div><span class="price"><span class="woocommerce-Price-amount amount"><bdi>20.000&nbsp;₫</bdi></span></span></div>`;

describe('parser danh mục TRF', () => {
  it('đọc đúng 4 sản phẩm của fixture, giá sale lấy phần ins', () => {
    const { products, skipped } = parseTrfListing(FIXTURE);
    expect(skipped).toEqual([]);
    expect(products.map((p) => [p.name, p.packAmount, p.unit, p.priceVND, p.priceType, p.slug])).toEqual([
      ['Rau muống', 500, 'g', 9000, 'thường', 'rau-muong'],
      ['Cà rốt', 500, 'g', 12000, 'khuyến mãi', 'ca-rot'],
      ['Nấm đùi gà', 200, 'g', 12000, 'khuyến mãi', 'nam-dui-ga'],
      ['Khoai tây', 500, 'g', 13000, 'khuyến mãi', 'khoai-tay'],
    ]);
    expect(products[0].url).toBe('https://trf.com.vn/product/rau-muong/');
  });

  it('loại hết hàng, thiếu giá và thiếu khối lượng, không đoán giá', () => {
    const { products, skipped } = parseTrfListing(SYNTHETIC_OUT_OF_STOCK + SYNTHETIC_NO_WEIGHT);
    expect(products).toEqual([]);
    expect(skipped.map((s) => s.reason)).toEqual(['hết hàng', 'không rõ khối lượng']);
  });

  it('tách khối lượng từ tên, gồm kg và ml', () => {
    expect(parseWeightFromTitle('Bột canh Hải Châu – túi 190g')).toEqual({ name: 'Bột canh Hải Châu', packAmount: 190, unit: 'g' });
    expect(parseWeightFromTitle('Nước mắm – 1,5l')).toEqual({ name: 'Nước mắm', packAmount: 1.5, unit: 'l' });
    expect(parseWeightFromTitle('Gia vị hỗn hợp')).toBeNull();
  });
});

describe('kiểm tra robots', () => {
  const robots = `User-agent: *
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php
Disallow: /gio-hang/
Disallow: /*?*orderby=
Sitemap: https://trf.com.vn/sitemap_index.xml`;

  it('cho phép danh mục công khai, chặn giỏ hàng và bộ lọc', () => {
    expect(isPathAllowedByRobots(robots, '/product-category/thit/')).toBe(true);
    expect(isPathAllowedByRobots(robots, '/product-category/thit/page/2/')).toBe(true);
    expect(isPathAllowedByRobots(robots, '/gio-hang/')).toBe(false);
    expect(isPathAllowedByRobots(robots, '/product-category/rau-cu/?orderby=price')).toBe(false);
    expect(isPathAllowedByRobots(robots, '/wp-admin/admin-ajax.php')).toBe(true);
  });
});
