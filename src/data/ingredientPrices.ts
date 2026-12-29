import type { PriceRecord } from '../utils/priceImport';

/**
 * Giá nguyên liệu đã nhập từ nguồn công khai (có nguồn và thời điểm quan sát).
 * Để rỗng cho đến khi có dữ liệu thật; chưa có giá thì chi phí đi chợ giữ ước tính sẵn có (có thể null).
 * Không điền giá giả vào đây.
 */
export const PRICE_RECORDS: PriceRecord[] = [];
