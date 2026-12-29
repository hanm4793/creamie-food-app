import React, { useMemo, useState } from 'react';
import { Bookmark, Clock, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type { DishCategory, Recipe } from '../types';
import { CustomRecipeForm } from './CustomRecipeForm';
import { isCustomRecipe, type CustomRecipeInput } from '../utils/userRecipeStore';
import { DISH_TAGS_V3 } from '../data/dishesV3';

const PROTEIN_OPTIONS: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'Mọi đạm' },
  { id: 'pork', label: 'Heo' },
  { id: 'beef', label: 'Bò' },
  { id: 'chicken', label: 'Gà' },
  { id: 'fish', label: 'Cá' },
  { id: 'shrimp', label: 'Tôm' },
  { id: 'squid', label: 'Mực' },
  { id: 'clam', label: 'Nghêu/sò' },
  { id: 'egg', label: 'Trứng' },
  { id: 'tofu', label: 'Đậu hũ' },
];

const FLAVOR_OPTIONS: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'Mọi vị' },
  { id: 'light', label: 'Nhẹ' },
  { id: 'medium', label: 'Vừa' },
  { id: 'bold', label: 'Đậm' },
];

type FilterId = 'all' | DishCategory | 'custom';

type TimeFilterId = 'all' | 'lt30' | '30to59' | '60plus';
const TIME_OPTIONS: Array<{ id: TimeFilterId; label: string }> = [
  { id: 'all', label: 'Mọi thời gian' },
  { id: 'lt30', label: 'Dưới 30 phút' },
  { id: '30to59', label: '30–59 phút' },
  { id: '60plus', label: '60 phút trở lên' },
];

/** Vai trò theo tag V3 (một món có thể nhiều vai trò). */
type RoleFilterId = 'all' | 'main' | 'soup' | 'vegetable' | 'side';
const ROLE_OPTIONS: Array<{ id: RoleFilterId; label: string }> = [
  { id: 'all', label: 'Mọi vai trò' },
  { id: 'main', label: 'Chính' },
  { id: 'soup', label: 'Canh' },
  { id: 'vegetable', label: 'Rau' },
  { id: 'side', label: 'Phụ' },
];
const ROLE_LABEL: Record<string, string> = { main: 'Chính', soup: 'Canh', vegetable: 'Rau', side: 'Phụ' };

const FILTER_PILLS: Array<{ id: FilterId; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'main', label: 'Món chính' },
  { id: 'soup', label: 'Canh' },
  { id: 'middle', label: 'Món giữa' },
  { id: 'side', label: 'Món ăn kèm' },
  { id: 'hotpot', label: 'Nước lẩu' },
  { id: 'custom', label: 'Món tự tạo' },
];

interface RecipesTabProps {
  savedRecipeIds: string[];
  isDesktopWide: boolean;
  /** Toàn bộ món: mẫu + món tự tạo. */
  recipes: Recipe[];
  /** Dữ liệu đầu vào của món tự tạo, để mở form sửa. */
  customInputs: Record<string, CustomRecipeInput>;
  onOpenRecipe: (recipe: Recipe) => void;
  onToggleSave: (recipeId: string) => void;
  onSaveCustom: (id: string | null, input: CustomRecipeInput) => void;
  onDeleteCustom: (id: string) => void;
}

export const RecipesTab: React.FC<RecipesTabProps> = ({
  savedRecipeIds,
  isDesktopWide,
  recipes,
  customInputs,
  onOpenRecipe,
  onToggleSave,
  onSaveCustom,
  onDeleteCustom,
}) => {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [proteinFilter, setProteinFilter] = useState('all');
  const [flavorFilter, setFlavorFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState<TimeFilterId>('all');
  const [roleFilter, setRoleFilter] = useState<RoleFilterId>('all');
  // form: null = đóng; {id:null} = thêm mới; {id} = sửa
  const [form, setForm] = useState<{ id: string | null } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((r) => {
      if (activeFilter === 'custom') return isCustomRecipe(r.id);
      // Đạm/vị lấy từ dữ liệu V3; món không có thẻ (tự tạo) chỉ hiện khi để "Mọi"
      if (proteinFilter !== 'all' || flavorFilter !== 'all') {
        const tags = DISH_TAGS_V3[r.id];
        if (!tags) return false;
        if (proteinFilter !== 'all' && !tags.proteins.includes(proteinFilter)) return false;
        if (flavorFilter !== 'all' && tags.flavor !== flavorFilter) return false;
      }
      if (timeFilter === 'lt30' && r.prepMinutes >= 30) return false;
      if (timeFilter === '30to59' && (r.prepMinutes < 30 || r.prepMinutes >= 60)) return false;
      if (timeFilter === '60plus' && r.prepMinutes < 60) return false;
      if (roleFilter !== 'all') {
        // vai trò lấy từ tag V3; món tự tạo không có tag nên chỉ hiện khi để "Mọi vai trò"
        const roles = DISH_TAGS_V3[r.id]?.roles ?? [];
        if (!roles.includes(roleFilter)) return false;
      }
      if (activeFilter !== 'all' && r.category !== activeFilter) {
        return false;
      }

      if (!q) return true;
      const inName = r.name.toLowerCase().includes(q);
      const inIngredients = r.ingredients.some((i) =>
        i.name.toLowerCase().includes(q)
      );
      return inName || inIngredients;
    });
  }, [query, activeFilter, recipes, proteinFilter, flavorFilter, timeFilter, roleFilter]);

  return (
    <div className="space-y-4">
      {/* Header Matching Video 00:19 */}
      <div className="cozy-card p-4 space-y-3.5">
        <div>
          <h2 className="font-display font-extrabold text-3xl text-[#50333D]">
            Công thức
          </h2>
          <p className="text-sm font-semibold text-[#846248] mt-0.5">
            Chạm vào món để xem nguyên liệu, gia vị và từng bước nấu
          </p>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#9B785D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm món hoặc nguyên liệu (vd: cá, gà, đậu hũ, nấm...)"
            className="w-full rounded-2xl bg-[#FFFFFF] border-2 border-[#E3CCB2] pl-10 pr-9 py-2.5 text-sm font-bold text-[#472F1F] placeholder:text-[#A6876E] focus:outline-none focus:border-[#D65376]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-[#F7E8D6] text-[#8A5E6B] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Lọc theo đạm và vị */}
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-xs font-extrabold text-[#8A5E6B]">Đạm</span>
            <select value={proteinFilter} onChange={(e) => setProteinFilter(e.target.value)} className="w-full min-h-[44px] rounded-xl bg-white border-2 border-[#EBC3CD] px-2 text-sm font-bold text-[#50333D]">
              {PROTEIN_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-extrabold text-[#8A5E6B]">Vị</span>
            <select value={flavorFilter} onChange={(e) => setFlavorFilter(e.target.value)} className="w-full min-h-[44px] rounded-xl bg-white border-2 border-[#EBC3CD] px-2 text-sm font-bold text-[#50333D]">
              {FLAVOR_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </label>
        </div>

        {/* Thời gian & vai trò (V3) — lọc chính; nhóm món cũ vẫn ở bên dưới */}
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-xs font-extrabold text-[#8A5E6B]">Thời gian nấu</span>
            <select aria-label="Lọc theo thời gian nấu" value={timeFilter} onChange={(e) => setTimeFilter(e.target.value as TimeFilterId)} className="w-full min-h-[44px] rounded-xl bg-white border-2 border-[#EBC3CD] px-2 text-sm font-bold text-[#50333D]">
              {TIME_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-xs font-extrabold text-[#8A5E6B]">Vai trò</span>
            <select aria-label="Lọc theo vai trò" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as RoleFilterId)} className="w-full min-h-[44px] rounded-xl bg-white border-2 border-[#EBC3CD] px-2 text-sm font-bold text-[#50333D]">
              {ROLE_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </label>
        </div>

        {/* Filter Pills Matching Video 00:19 - 00:32 */}
        <div className="flex flex-wrap gap-2">
          {FILTER_PILLS.map((pill) => {
            const active = activeFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setActiveFilter(pill.id)}
                className={`px-3.5 py-2 rounded-2xl text-sm font-extrabold border-2 transition cursor-pointer ${
                  active
                    ? 'bg-[#D65376] text-white border-[#8B2948] shadow-[0_3px_0_#8B2948]'
                    : 'bg-[#FFFFFF] text-[#50333D] border-[#EBC3CD] hover:bg-[#FCE4EC]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button type="button" onClick={() => setForm({ id: null })} className="cozy-btn-primary px-4 py-2.5 font-extrabold text-sm inline-flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> Thêm món tự tạo
        </button>
      </div>

      {form && (
        <CustomRecipeForm
          title={form.id ? 'Sửa món tự tạo' : 'Thêm món tự tạo'}
          initial={form.id ? customInputs[form.id] : undefined}
          onCancel={() => setForm(null)}
          onSave={(input) => {
            onSaveCustom(form.id, input);
            setForm(null);
          }}
        />
      )}

      {/* Recipe Grid Matching Video 00:20 - 00:33 */}
      {filteredRecipes.length === 0 ? (
        <div className="cozy-card p-8 text-center space-y-2">
          <div className="text-4xl">🐾</div>
          <p className="font-display font-extrabold text-lg text-[#50333D]">
            Chưa tìm thấy món phù hợp
          </p>
          <p className="text-xs font-semibold text-[#8A5E6B]">
            Thử đổi từ khóa khác hoặc chọn bộ lọc &ldquo;Tất cả&rdquo; nhé!
          </p>
        </div>
      ) : (
        <div
          className={`grid gap-3.5 ${
            isDesktopWide
              ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
              : 'grid-cols-2'
          }`}
        >
          {filteredRecipes.map((recipe) => {
            const isSaved = savedRecipeIds.includes(recipe.id);
            return (
              <div
                key={recipe.id}
                className="cozy-card overflow-hidden flex flex-col group hover:-translate-y-0.5 transition duration-200"
              >
                <div className="relative aspect-square bg-gradient-to-b from-[#FCE4EC] to-[#FCEED9] p-3 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(recipe)}
                    className="w-full h-full flex items-center justify-center cursor-pointer"
                  >
                    <img
                      src={recipe.image.replace('.jpg', '.png')}
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (!img.src.endsWith(recipe.image))
                          img.src = recipe.image;
                      }}
                      alt={recipe.name}
                      className="w-[88%] h-[88%] object-contain transition-transform duration-300 group-hover:scale-106 drop-shadow-[0_8px_10px_rgba(74,40,14,0.22)]"
                    />
                  </button>

                  {/* Dietary tiny badge */}
                  {recipe.tags.vegan ? (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#EDF8EA] border border-[#B5DCAE] text-[10px] font-extrabold text-[#3B7C34]">
                      🌱 Chay
                    </span>
                  ) : recipe.tags.eatClean ? (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#FFF5E5] border border-[#E7CB9F] text-[10px] font-extrabold text-[#9A631D]">
                      🥗 Thanh nhẹ
                    </span>
                  ) : null}

                  {/* Bookmark Button */}
                  <button
                    type="button"
                    onClick={() => onToggleSave(recipe.id)}
                    aria-label="Lưu món"
                    className={`absolute top-2 right-2 w-8 h-8 rounded-full border flex items-center justify-center transition cursor-pointer ${
                      isSaved
                        ? 'bg-[#FFE7ED] border-[#EA6B86] text-[#D65376]'
                        : 'bg-white/85 border-[#E5CDB2] text-[#8A5E6B] hover:bg-white'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        isSaved ? 'fill-[#D65376]' : ''
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenRecipe(recipe)}
                  className="p-3 text-left flex-1 flex flex-col justify-between cursor-pointer"
                >
                  <h3 className="font-display font-extrabold text-[15.5px] leading-snug text-[#50333D] group-hover:text-[#E14A28] line-clamp-2">
                    {recipe.name}
                  </h3>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {(DISH_TAGS_V3[recipe.id]?.roles ?? []).map((role) => (
                      <span key={role} className="px-1.5 py-0.5 rounded-full bg-[#FCE4EC] text-[10px] font-extrabold text-[#8B2948]">
                        {ROLE_LABEL[role] ?? role}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-1 mt-1.5 text-xs font-bold text-[#8A5E6B]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#E55837]" />
                      {recipe.prepMinutes} phút
                    </span>
                    <span className="text-[11px] font-extrabold text-[#A57D5E]">
                      {recipe.kcalPerPerson === null ? '— kcal' : `${recipe.kcalPerPerson} kcal`}
                    </span>
                  </div>
                </button>

                {/* Món tự tạo: sửa/xoá (món mẫu không bao giờ hiện nút này) */}
                {isCustomRecipe(recipe.id) && (
                  <div className="px-3 pb-3 flex gap-2">
                    <button type="button" onClick={() => setForm({ id: recipe.id })} className="cozy-btn-cream flex-1 px-2 py-2 text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer">
                      <Pencil className="w-3.5 h-3.5" /> Sửa
                    </button>
                    {confirmId === recipe.id ? (
                      <button type="button" onClick={() => { onDeleteCustom(recipe.id); setConfirmId(null); }} className="flex-1 px-2 py-2 rounded-2xl bg-[#8B2948] text-white text-xs font-extrabold cursor-pointer">
                        Xác nhận xoá
                      </button>
                    ) : (
                      <button type="button" onClick={() => setConfirmId(recipe.id)} className="cozy-btn-cream flex-1 px-2 py-2 text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" /> Xoá
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
