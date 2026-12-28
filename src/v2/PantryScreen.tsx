import React, { useMemo, useState } from 'react';
import { Clock, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import {
  FLAVOR_LABEL,
  PROTEIN_LABEL,
  RICHNESS_LABEL,
  ROLE_LABEL,
  type DishTags,
  type Flavor,
  type MealRole,
  type Richness,
} from '../data/mealTags';
import type { Recipe } from '../types';
import type { CustomDish } from '../utils/customDishes';

const ALL_ROLES: MealRole[] = ['main', 'side', 'vegetable', 'soup'];

export interface LibraryItem {
  recipe: Recipe;
  tags?: DishTags;
  custom?: CustomDish;
}

interface PantryScreenProps {
  items: LibraryItem[];
  onOpenDetail: (recipe: Recipe) => void;
  onSaveCustom: (dish: CustomDish) => void;
  onDeleteCustom: (id: string) => void;
}

type TimeFilter = 'quick' | 'medium' | 'long';
const TIME_LABEL: Record<TimeFilter, string> = {
  quick: 'Dưới 30 phút',
  medium: '30–59 phút',
  long: 'Từ 60 phút',
};

function toggle<T>(set: T[], v: T): T[] {
  return set.includes(v) ? set.filter((x) => x !== v) : [...set, v];
}

const Chip: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({
  active,
  onClick,
  children,
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`min-h-[36px] rounded-full border-2 px-3 text-sm font-bold transition-colors duration-200 ${
      active ? 'border-[#D65376] bg-[#D65376] text-white' : 'border-[#D9A0AC] bg-white text-[#8B2948]'
    }`}
  >
    {children}
  </button>
);

const EMPTY_FORM = {
  name: '',
  minutes: 20,
  roles: ['main'] as MealRole[],
  flavor: 'medium' as Flavor,
  proteinTags: [] as string[],
  method: '',
  richness: 'low' as Richness,
  hasVegetables: false,
  providesBroth: false,
  isVegan: false,
};

const DishForm: React.FC<{
  initial?: CustomDish;
  onClose: () => void;
  onSave: (d: CustomDish) => void;
}> = ({ initial, onClose, onSave }) => {
  const [form, setForm] = useState(() =>
    initial
      ? {
          name: initial.name,
          minutes: initial.minutes,
          roles: initial.tags.roles,
          flavor: initial.tags.flavor,
          proteinTags: initial.tags.proteinTags,
          method: initial.tags.method,
          richness: initial.tags.richness,
          hasVegetables: initial.tags.hasVegetables,
          providesBroth: initial.tags.providesBroth,
          isVegan: initial.isVegan,
        }
      : EMPTY_FORM
  );
  const [error, setError] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Nhập tên món nhé.');
    if (form.roles.length === 0) return setError('Chọn ít nhất một vai trò.');
    if (!(form.minutes > 0)) return setError('Thời gian phải lớn hơn 0 phút.');
    onSave({
      id: initial?.id ?? `custom-${Date.now()}`,
      name: form.name.trim(),
      minutes: Math.round(form.minutes),
      tags: {
        roles: form.roles,
        flavor: form.flavor,
        proteinTags: form.proteinTags,
        method: form.method.trim() || 'khác',
        richness: form.richness,
        hasVegetables: form.hasVegetables,
        providesBroth: form.providesBroth,
      },
      isVegan: form.isVegan,
    });
  };

  const labelCls = 'mb-1 block text-sm font-bold text-[#50333D]';
  const inputCls =
    'min-h-[44px] w-full rounded-2xl border-2 border-[#D9A0AC] bg-white px-3 text-[#50333D] outline-none focus:border-[#D65376]';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#50333D]/40 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={initial ? 'Sửa món' : 'Thêm món'}>
      <form onSubmit={submit} className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-[#FFF7F5] p-5 sm:rounded-[28px]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#8B2948]">{initial ? 'Sửa món' : 'Thêm món vào kho'}</h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#8B2948]">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className={labelCls} htmlFor="dish-name">Tên món</label>
            <input id="dish-name" className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls} htmlFor="dish-minutes">Thời gian (phút)</label>
              <input id="dish-minutes" type="number" min={1} className={inputCls} value={form.minutes} onChange={(e) => setForm({ ...form, minutes: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls} htmlFor="dish-method">Cách chế biến</label>
              <input id="dish-method" className={inputCls} placeholder="xào, kho, luộc…" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} />
            </div>
          </div>

          <fieldset>
            <legend className={labelCls}>Vai trò (chọn nhiều)</legend>
            <div className="flex flex-wrap gap-2">
              {ALL_ROLES.map((r) => (
                <Chip key={r} active={form.roles.includes(r)} onClick={() => setForm({ ...form, roles: toggle(form.roles, r) })}>
                  {ROLE_LABEL[r]}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className={labelCls}>Vị</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(FLAVOR_LABEL) as Flavor[]).map((f) => (
                <Chip key={f} active={form.flavor === f} onClick={() => setForm({ ...form, flavor: f })}>
                  {FLAVOR_LABEL[f]}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className={labelCls}>Đạm (chọn nhiều)</legend>
            <div className="flex flex-wrap gap-2">
              {Object.keys(PROTEIN_LABEL).map((p) => (
                <Chip key={p} active={form.proteinTags.includes(p)} onClick={() => setForm({ ...form, proteinTags: toggle(form.proteinTags, p) })}>
                  {PROTEIN_LABEL[p]}
                </Chip>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className={labelCls}>Độ ngấy</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(RICHNESS_LABEL) as Richness[]).map((r) => (
                <Chip key={r} active={form.richness === r} onClick={() => setForm({ ...form, richness: r })}>
                  {RICHNESS_LABEL[r]}
                </Chip>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2 text-sm font-semibold text-[#50333D]">
            {([
              ['hasVegetables', 'Có lượng rau đáng kể'],
              ['providesBroth', 'Có nước canh dùng được'],
              ['isVegan', 'Món chay'],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex min-h-[44px] cursor-pointer items-center gap-2">
                <input type="checkbox" className="h-5 w-5 accent-[#D65376]" checked={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} />
                {label}
              </label>
            ))}
          </div>

          {error && <p role="alert" className="text-sm font-bold text-[#B3261E]">{error}</p>}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className="min-h-[48px] rounded-full border-2 border-[#D65376] bg-white font-bold text-[#8B2948]">
            Hủy
          </button>
          <button type="submit" className="min-h-[48px] rounded-full bg-[#8B2948] font-bold text-white">
            Lưu món
          </button>
        </div>
      </form>
    </div>
  );
};

export const PantryScreen: React.FC<PantryScreenProps> = ({ items, onOpenDetail, onSaveCustom, onDeleteCustom }) => {
  const [query, setQuery] = useState('');
  const [roles, setRoles] = useState<MealRole[]>([]);
  const [flavors, setFlavors] = useState<Flavor[]>([]);
  const [proteins, setProteins] = useState<string[]>([]);
  const [times, setTimes] = useState<TimeFilter[]>([]);
  const [editing, setEditing] = useState<CustomDish | null | 'new'>(null);

  const hasActiveFilter =
    query.trim() !== '' || roles.length > 0 || flavors.length > 0 || proteins.length > 0 || times.length > 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(({ recipe, tags }) => {
      if (q && !recipe.name.toLowerCase().includes(q)) return false;
      const hasTagFilter = roles.length > 0 || flavors.length > 0 || proteins.length > 0 || times.length > 0;
      if (!hasTagFilter) return true;
      if (!tags) return false; // tráng miệng / lẩu không có tag ghép bữa
      if (roles.length && !roles.some((r) => tags.roles.includes(r))) return false;
      if (flavors.length && !flavors.includes(tags.flavor)) return false;
      if (proteins.length && !proteins.some((p) => tags.proteinTags.includes(p))) return false;
      if (times.length) {
        const m = recipe.prepMinutes;
        const bucket: TimeFilter = m < 30 ? 'quick' : m < 60 ? 'medium' : 'long';
        if (!times.includes(bucket)) return false;
      }
      return true;
    });
  }, [items, query, roles, flavors, proteins, times]);

  const resetFilters = () => {
    setRoles([]);
    setFlavors([]);
    setProteins([]);
    setTimes([]);
    setQuery('');
  };

  return (
    <div className="space-y-5 pb-28">
      <header className="flex items-end justify-between gap-3 pt-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D65376]">Chóe cầm sổ tay</p>
          <h1 className="font-display text-3xl font-extrabold leading-none text-[#8B2948]">Sổ tay món ngon</h1>
        </div>
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#8B2948] px-4 font-bold text-white"
        >
          <Plus size={16} aria-hidden /> Thêm món
        </button>
      </header>

      <label className="flex min-h-[48px] items-center gap-2 rounded-full border-2 border-[#D9A0AC] bg-white px-4">
        <Search size={18} className="text-[#D65376]" aria-hidden />
        <span className="sr-only">Tìm món</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm tên món…"
          className="w-full bg-transparent text-[#50333D] outline-none placeholder:text-[#B69AA4]"
        />
      </label>

      <div className="space-y-3 rounded-[20px] border-2 border-[#D9A0AC] bg-[#FCE4EC] p-3.5">
        <div className="flex flex-wrap gap-2" aria-label="Lọc theo vai trò">
          {ALL_ROLES.map((r) => (
            <Chip key={r} active={roles.includes(r)} onClick={() => setRoles(toggle(roles, r))}>
              {ROLE_LABEL[r]}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Lọc theo vị">
          {(Object.keys(FLAVOR_LABEL) as Flavor[]).map((f) => (
            <Chip key={f} active={flavors.includes(f)} onClick={() => setFlavors(toggle(flavors, f))}>
              {FLAVOR_LABEL[f]}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Lọc theo đạm">
          {Object.keys(PROTEIN_LABEL).map((p) => (
            <Chip key={p} active={proteins.includes(p)} onClick={() => setProteins(toggle(proteins, p))}>
              {PROTEIN_LABEL[p]}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Lọc theo thời gian">
          {(Object.keys(TIME_LABEL) as TimeFilter[]).map((t) => (
            <Chip key={t} active={times.includes(t)} onClick={() => setTimes(toggle(times, t))}>
              {TIME_LABEL[t]}
            </Chip>
          ))}
        </div>
        {hasActiveFilter && (
          <button type="button" onClick={resetFilters} className="min-h-[36px] text-sm font-bold text-[#8B2948] underline">
            Xóa bộ lọc
          </button>
        )}
      </div>

      <p className="text-sm font-semibold text-[#7A5A66]">{filtered.length} món</p>

      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-[#D9A0AC] p-6 text-center text-sm font-semibold text-[#7A5A66]">
          Chóe chưa thấy món nào khớp. Thử bớt bộ lọc nhé!
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map(({ recipe, tags, custom }) => (
            <li key={recipe.id} className="overflow-hidden rounded-[20px] border-2 border-[#D9A0AC] bg-white shadow-[0_3px_0_#F2D5DC]">
              <button type="button" onClick={() => onOpenDetail(recipe)} className="block w-full text-left" aria-label={`Xem ${recipe.name}`}>
                <div className="aspect-square w-full bg-[#FFF7F5]">
                  {recipe.image ? (
                    <img src={recipe.image} alt="" className="h-full w-full object-cover" loading="lazy" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl" aria-hidden>🍽️</div>
                  )}
                </div>
                <div className="px-3 pt-2.5">
                  <h3 className="font-display text-base font-bold leading-tight text-[#50333D]">{recipe.name}</h3>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-bold text-[#7A5A66]">
                    <span className="inline-flex items-center gap-1"><Clock size={11} aria-hidden /> {recipe.prepMinutes} phút</span>
                    {tags && <span className="rounded-full bg-[#FCE4EC] px-1.5 py-0.5">{FLAVOR_LABEL[tags.flavor]}</span>}
                    {!tags && <span className="rounded-full bg-[#F5EFEA] px-1.5 py-0.5">Không ghép bữa</span>}
                    {custom && <span className="rounded-full bg-[#D65376] px-1.5 py-0.5 text-white">Tự thêm</span>}
                  </div>
                  {tags && (
                    <div className="mt-1 flex flex-wrap gap-1 text-[11px] text-[#8B2948]">
                      {tags.roles.map((r) => <span key={r}>#{ROLE_LABEL[r]}</span>)}
                      {tags.proteinTags.map((p) => <span key={p}>#{PROTEIN_LABEL[p]}</span>)}
                    </div>
                  )}
                </div>
              </button>
              {custom && (
                <div className="flex gap-2 px-3 pb-3 pt-2">
                  <button type="button" onClick={() => setEditing(custom)} className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl border-2 border-[#D9A0AC] text-xs font-bold text-[#8B2948]">
                    <Pencil size={13} aria-hidden /> Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Xóa "${recipe.name}" khỏi kho?`)) onDeleteCustom(custom.id);
                    }}
                    className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl border-2 border-[#D9A0AC] text-xs font-bold text-[#B3261E]"
                  >
                    <Trash2 size={13} aria-hidden /> Xóa
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <DishForm
          initial={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
          onSave={(d) => {
            onSaveCustom(d);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
};
