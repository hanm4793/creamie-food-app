import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  validateCustomRecipe,
  type CustomRecipeInput,
} from '../utils/userRecipeStore';
import type { DishCategory } from '../types';

interface CustomRecipeFormProps {
  title: string;
  initial?: CustomRecipeInput;
  onSave: (input: CustomRecipeInput) => void;
  onCancel: () => void;
}

const EMPTY: CustomRecipeInput = {
  name: '',
  category: 'main',
  prepMinutes: 15,
  ingredients: [{ name: '', amount: 1, unit: 'phần', price: null }],
  steps: [''],
};

const inputCls =
  'w-full rounded-xl bg-white border-2 border-[#EBC3CD] px-3 py-2 text-sm font-bold text-[#50333D] focus:outline-none focus:border-[#D65376] min-h-[44px]';

export const CustomRecipeForm: React.FC<CustomRecipeFormProps> = ({ title, initial, onSave, onCancel }) => {
  const [form, setForm] = useState<CustomRecipeInput>(initial ?? EMPTY);
  const [tried, setTried] = useState(false);
  const errors = validateCustomRecipe(form);

  const setIng = (i: number, patch: Partial<CustomRecipeInput['ingredients'][number]>) =>
    setForm((f) => ({ ...f, ingredients: f.ingredients.map((x, k) => (k === i ? { ...x, ...patch } : x)) }));
  const setStep = (i: number, text: string) =>
    setForm((f) => ({ ...f, steps: f.steps.map((x, k) => (k === i ? text : x)) }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (errors.length === 0) onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#50333D]/50 flex items-end sm:items-center justify-center p-3" role="dialog" aria-modal="true" aria-label={title}>
      <form onSubmit={submit} className="cozy-card w-full max-w-lg max-h-[90vh] overflow-y-auto p-4 space-y-4 bg-white">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-extrabold text-xl text-[#50333D]">{title}</h3>
          <button type="button" onClick={onCancel} aria-label="Đóng" className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-[#FCE4EC] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-extrabold text-[#8A5E6B]">Tên món</span>
          <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="VD: Trứng hấp" />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-extrabold text-[#8A5E6B]">Loại món</span>
            <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as DishCategory })}>
              {CATEGORY_OPTIONS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-extrabold text-[#8A5E6B]">Chuẩn bị (phút)</span>
            <input type="number" min={1} max={600} className={inputCls} value={form.prepMinutes} onChange={(e) => setForm({ ...form, prepMinutes: Number(e.target.value) })} />
          </label>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-extrabold text-[#8A5E6B]">Nguyên liệu (cho 4 người)</span>
          {form.ingredients.map((ing, i) => (
            <div key={i} className="grid grid-cols-[1fr_72px_80px_44px] gap-2 items-center">
              <input aria-label={`Tên nguyên liệu ${i + 1}`} className={inputCls} value={ing.name} onChange={(e) => setIng(i, { name: e.target.value })} placeholder="Tên" />
              <input aria-label={`Số lượng ${i + 1}`} type="number" min={0} step="any" className={inputCls} value={ing.amount} onChange={(e) => setIng(i, { amount: Number(e.target.value) })} />
              <input aria-label={`Đơn vị ${i + 1}`} className={inputCls} value={ing.unit} onChange={(e) => setIng(i, { unit: e.target.value })} />
              <button type="button" aria-label={`Xoá nguyên liệu ${i + 1}`} disabled={form.ingredients.length === 1} onClick={() => setForm({ ...form, ingredients: form.ingredients.filter((_, k) => k !== i) })} className="min-w-[44px] min-h-[44px] rounded-xl border-2 border-[#EBC3CD] flex items-center justify-center disabled:opacity-40 cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => setForm({ ...form, ingredients: [...form.ingredients, { name: '', amount: 1, unit: 'phần', price: null }] })} className="cozy-btn-cream px-3 py-2 text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
            <Plus className="w-4 h-4" /> Thêm nguyên liệu
          </button>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-extrabold text-[#8A5E6B]">Các bước nấu</span>
          {form.steps.map((s, i) => (
            <div key={i} className="flex gap-2 items-start">
              <textarea aria-label={`Bước ${i + 1}`} rows={2} className={inputCls} value={s} onChange={(e) => setStep(i, e.target.value)} />
              <button type="button" aria-label={`Xoá bước ${i + 1}`} disabled={form.steps.length === 1} onClick={() => setForm({ ...form, steps: form.steps.filter((_, k) => k !== i) })} className="min-w-[44px] min-h-[44px] rounded-xl border-2 border-[#EBC3CD] flex items-center justify-center disabled:opacity-40 cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={() => setForm({ ...form, steps: [...form.steps, ''] })} className="cozy-btn-cream px-3 py-2 text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer">
            <Plus className="w-4 h-4" /> Thêm bước
          </button>
        </div>

        {tried && errors.length > 0 && (
          <ul role="alert" className="rounded-xl bg-[#FCE4EC] border border-[#EBC3CD] p-3 text-sm font-bold text-[#8B2948] list-disc pl-6 space-y-1">
            {errors.map((e) => <li key={e}>{e}</li>)}
          </ul>
        )}

        <div className="flex gap-2 justify-end">
          <button type="button" onClick={onCancel} className="cozy-btn-cream px-4 py-2.5 font-extrabold text-sm cursor-pointer">Huỷ</button>
          <button type="submit" className="cozy-btn-primary px-4 py-2.5 font-extrabold text-sm cursor-pointer">Lưu món</button>
        </div>
      </form>
    </div>
  );
};
