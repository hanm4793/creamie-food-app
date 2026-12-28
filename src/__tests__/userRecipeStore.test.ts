import { describe, it, expect } from 'vitest';
import {
  CUSTOM_VERSION, parseCustomStore, serializeCustomStore, validateCustomRecipe,
  toRecipe, isCustomRecipe, parseStepChecks, toggleStepCheck, serializeStepChecks,
  type CustomRecipeInput,
} from '../utils/userRecipeStore';

const ok: CustomRecipeInput = {
  name: 'Trứng hấp', category: 'side', prepMinutes: 12,
  ingredients: [{ name: 'Trứng', amount: 2, unit: 'quả', price: 6000 }],
  steps: ['Đánh trứng', 'Hấp 10 phút'],
};

describe('món tự tạo', () => {
  it('kiểm đầu vào: hợp lệ không lỗi; thiếu tên/nguyên liệu/bước/số phút báo lỗi', () => {
    expect(validateCustomRecipe(ok)).toEqual([]);
    expect(validateCustomRecipe({ ...ok, name: '  ' }).length).toBeGreaterThan(0);
    expect(validateCustomRecipe({ ...ok, ingredients: [] }).length).toBeGreaterThan(0);
    expect(validateCustomRecipe({ ...ok, steps: [''] }).length).toBeGreaterThan(0);
    expect(validateCustomRecipe({ ...ok, prepMinutes: 0 }).length).toBeGreaterThan(0);
    expect(validateCustomRecipe({ ...ok, ingredients: [{ name: 'x', amount: 0, unit: 'g', price: null }] }).length).toBeGreaterThan(0);
  });

  it('lưu rồi đọc lại giữ nguyên; mục hỏng bị bỏ, không ảnh hưởng mục khác', () => {
    const raw = serializeCustomStore({ custom_a1: ok });
    const bad = JSON.stringify({ version: CUSTOM_VERSION, items: [
      { id: 'custom_a1', input: ok },
      { id: 'custom_bad', input: { ...ok, name: '' } },
      { id: 'seed-001', input: ok },
    ] });
    const parsed = parseCustomStore(raw);
    expect(parsed.recipes.map((r) => r.id)).toEqual(['custom_a1']);
    expect(parsed.dropped).toBe(0);
    const p2 = parseCustomStore(bad);
    expect(p2.recipes.map((r) => r.id)).toEqual(['custom_a1']);
    expect(p2.dropped).toBe(2);
  });

  it('bảo vệ seed: chỉ id custom_ mới được coi là món tự tạo', () => {
    expect(isCustomRecipe('custom_x')).toBe(true);
    expect(isCustomRecipe('thit-luoc-cham-mam')).toBe(false);
  });

  it('dữ liệu lỗi/không đúng phiên bản trả về rỗng, không văng lỗi', () => {
    expect(parseCustomStore('not json').recipes).toEqual([]);
    expect(parseCustomStore(JSON.stringify({ version: 9, items: [] })).recipes).toEqual([]);
    expect(parseCustomStore(null).recipes).toEqual([]);
  });

  it('chuyển thành Recipe: đơn vị mặc định, bước bỏ dòng trống, ảnh placeholder', () => {
    const r = toRecipe('custom_q', { ...ok, steps: ['  Bước 1  ', '', 'Bước 2'], ingredients: [{ name: ' Trứng ', amount: 1, unit: ' ', price: null }] });
    expect(r.steps).toEqual(['Bước 1', 'Bước 2']);
    expect(r.ingredients[0].name).toBe('Trứng');
    expect(r.ingredients[0].unit).toBe('phần');
    expect(r.image).toContain('placeholder');
  });
});

describe('tick bước nấu', () => {
  it('bật/tắt đúng bước, không đụng món khác', () => {
    let c = toggleStepCheck({}, 'r1', 1, 3);
    expect(c.r1).toEqual([false, true, false]);
    c = toggleStepCheck(c, 'r2', 0, 2);
    c = toggleStepCheck(c, 'r1', 1, 3);
    expect(c.r1).toEqual([false, false, false]);
    expect(c.r2).toEqual([true, false]);
  });

  it('đổi số bước làm reset tick của món đó; lưu/đọc được', () => {
    const c = toggleStepCheck({ r1: [true, true] }, 'r1', 0, 3);
    expect(c.r1).toEqual([true, false, false]);
    const back = parseStepChecks(serializeStepChecks(c));
    expect(back).toEqual(c);
    expect(parseStepChecks('bad')).toEqual({});
  });
});

import { normalizeIngredientName, toBaseUnit } from '../utils/mealEngine';
describe('chuẩn hoá nguyên liệu khi đi chợ', () => {
  it('gộp tên không phân biệt hoa/thường và khoảng trắng', () => {
    expect(normalizeIngredientName('  Hành  Lá ')).toBe(normalizeIngredientName('hành lá'));
  });
  it('quy đổi kg→g, l→ml; đơn vị khác giữ nguyên', () => {
    expect(toBaseUnit('kg', 0.5)).toEqual({ unit: 'g', amount: 500 });
    expect(toBaseUnit('l', 1.5)).toEqual({ unit: 'ml', amount: 1500 });
    expect(toBaseUnit('quả', 2)).toEqual({ unit: 'quả', amount: 2 });
  });
});
