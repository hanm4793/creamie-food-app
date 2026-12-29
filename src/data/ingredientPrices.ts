import type { PriceRecord } from '../utils/priceImport';

/**
 * Giá tham khảo từ TRF (cửa hàng Dương Nội, Hà Nội): https://trf.com.vn/cua-hang/
 * Quan sát lúc 2026-12-29 14:25 (+07:00). Trang không ghi ngày cập nhật giá, nên thời điểm là lúc xác minh.
 * Giá đã gồm VAT, chưa gồm phí giao hàng (theo điều khoản TRF).
 * Chỉ ánh xạ khi là cùng loại rau/củ/nấm; ghi rõ khi là tương đương chứ không trùng tên.
 * Sau 12 giờ, giá này được coi là cũ và app dùng lại ước tính công thức.
 */
const TRF_OBSERVED_AT = '2026-12-29T14:25:00+07:00';
const TRF_URL = 'https://trf.com.vn/cua-hang/';
const TRF_SOURCE = 'TRF Dương Nội (tham khảo)';

export const PRICE_RECORDS: PriceRecord[] = [
  {
    name: 'Rau muống cọng non',
    unit: 'g',
    packAmount: 500,
    priceVND: 9000,
    source: TRF_SOURCE,
    sourceUrl: TRF_URL,
    observedAt: TRF_OBSERVED_AT,
    area: 'Hà Nội',
    priceType: 'thường',
    sourceProduct: 'Rau muống 500g',
    matchNote: 'Tương đương: TRF bán rau muống, không ghi rõ cọng non',
  },
  {
    name: 'Cà rốt tươi',
    unit: 'g',
    packAmount: 500,
    priceVND: 12000,
    source: TRF_SOURCE,
    sourceUrl: TRF_URL,
    observedAt: TRF_OBSERVED_AT,
    area: 'Hà Nội',
    priceType: 'khuyến mãi',
    sourceProduct: 'Cà rốt 500g (giá gốc 15.000 ₫, giảm 20%)',
    matchNote: 'Tương đương cà rốt tươi; giá đang khuyến mãi',
  },
  {
    name: 'Khoai tây Đà Lạt',
    unit: 'g',
    packAmount: 500,
    priceVND: 13000,
    source: TRF_SOURCE,
    sourceUrl: TRF_URL,
    observedAt: TRF_OBSERVED_AT,
    area: 'Hà Nội',
    priceType: 'khuyến mãi',
    sourceProduct: 'Khoai tây 500g (giá gốc 15.000 ₫, giảm 14%)',
    matchNote: 'Tương đương khoai tây; TRF không ghi xuất xứ Đà Lạt',
  },
  {
    name: 'Nấm đùi gà non',
    unit: 'g',
    packAmount: 200,
    priceVND: 12000,
    source: TRF_SOURCE,
    sourceUrl: TRF_URL,
    observedAt: TRF_OBSERVED_AT,
    area: 'Hà Nội',
    priceType: 'khuyến mãi',
    sourceProduct: 'Nấm đùi gà 200g (giá gốc 14.000 ₫, giảm 15%)',
    matchNote: 'Tương đương nấm đùi gà; TRF không ghi "non"',
  },
];
