import React from 'react';
import { Lock, RefreshCw, Unlock, Clock } from 'lucide-react';
import { DISH_TAGS_V3 } from '../data/dishesV3';
import { RECIPE_MAP } from '../data/recipes';
import { formatVNDOrPending, getDishScaledStats } from '../utils/mealEngine';
import type { ChoeTray, DishCount } from '../utils/choeTrayStore';
import { timeLimitForN } from '../utils/mealEngineV3';
import type { PortionPreferences, Recipe } from '../types';

interface ChoeTrayPanelProps {
  tray: ChoeTray;
  prefs: PortionPreferences;
  onRerollTray: () => void;
  onToggleLock: (dishId: string) => void;
  onRerollDish: (dishId: string) => void;
  onChangeCount: (count: DishCount) => void;
  onChangeMode: (mode: ChoeTray['mode']) => void;
  onOpenRecipe: (recipe: Recipe, dishId: string) => void;
}

const ROLE_LABEL: Record<string, string> = {
  main: 'Món chính',
  soup: 'Canh',
  side: 'Món ăn kèm',
  vegetable: 'Rau',
};

export function roleLabelOf(dishId: string): string {
  const roles = DISH_TAGS_V3[dishId]?.roles ?? [];
  if (roles.includes('main')) return ROLE_LABEL.main;
  if (roles.includes('soup')) return ROLE_LABEL.soup;
  if (roles.includes('side')) return ROLE_LABEL.side;
  return ROLE_LABEL.vegetable;
}

export const ChoeTrayPanel: React.FC<ChoeTrayPanelProps> = ({
  tray,
  prefs,
  onRerollTray,
  onToggleLock,
  onRerollDish,
  onChangeCount,
  onChangeMode,
  onOpenRecipe,
}) => {
  const dishes = tray.dishIds
    .map((id) => ({ id, recipe: RECIPE_MAP[id] }))
    .filter((d): d is { id: string; recipe: Recipe } => !!d.recipe);
  const totalMinutes = dishes.reduce((s, d) => s + d.recipe.prepMinutes, 0);
  const limit = timeLimitForN(tray.dishCount);
  const hasResult = dishes.length > 0;

  return (
    <div className="cozy-card p-4 space-y-3" data-testid="choe-tray-panel">
      {/* Điều khiển: số món, chế độ */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-2xl bg-[#FCE4EC] border-2 border-[#EBC3CD] p-1" role="group" aria-label="Số món">
          {([2, 3, 4] as DishCount[]).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => onChangeCount(n)}
              aria-pressed={tray.dishCount === n}
              className={`px-3 py-1.5 rounded-xl text-sm font-extrabold cursor-pointer transition ${
                tray.dishCount === n ? 'bg-[#D65376] text-white' : 'text-[#50333D] hover:bg-[#FCE4EC]'
              }`}
            >
              {n} món
            </button>
          ))}
        </div>
        <div className="inline-flex rounded-2xl bg-[#FCE4EC] border-2 border-[#EBC3CD] p-1" role="group" aria-label="Chế độ">
          {(
            [
              ['ngay_thuong', 'Ngày thường'],
              ['cuoi_tuan', 'Cuối tuần'],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => onChangeMode(mode)}
              aria-pressed={tray.mode === mode}
              className={`px-3 py-1.5 rounded-xl text-sm font-extrabold cursor-pointer transition ${
                tray.mode === mode ? 'bg-[#D65376] text-white' : 'text-[#50333D] hover:bg-[#FCE4EC]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tray.notice && (
        <div role="status" className="rounded-2xl bg-[#FCE4EC] border border-[#EBC79E] px-3 py-2 text-sm font-bold text-[#7A4A24]">
          {tray.notice}
        </div>
      )}

      {!hasResult ? (
        <div className="rounded-2xl bg-[#FFFFFF] border-2 border-dashed border-[#EBC3CD] p-4 text-center space-y-2" data-testid="choe-no-result">
          <p className="font-display font-extrabold text-[#50333D]">Chóe chưa tìm được mâm phù hợp</p>
          <p className="text-xs font-bold text-[#8A5E6B]">Thử đổi số món, chế độ, hoặc bỏ bớt khoá nhé.</p>
          <button type="button" onClick={onRerollTray} className="cozy-btn-primary px-4 py-2 font-extrabold text-sm cursor-pointer">
            Thử lại
          </button>
        </div>
      ) : (
        <ul className="space-y-2" data-testid="choe-dish-list">
          {dishes.map(({ id, recipe }) => {
            const locked = tray.locks.includes(id);
            const stats = getDishScaledStats(recipe, prefs);
            return (
              <li
                key={id}
                data-testid="choe-dish-card"
                data-dish-id={id}
                className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2.5 ${
                  locked ? 'border-[#D65376] bg-[#FFF5EC]' : 'border-[#F3D9E0] bg-[#FFFFFF]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#8A5E6B]">{roleLabelOf(id)}</div>
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(recipe, id)}
                    className="text-left font-display font-extrabold text-[15.5px] leading-snug text-[#50333D] hover:text-[#D65376] truncate block w-full cursor-pointer"
                  >
                    {recipe.name}
                  </button>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#8A5E6B] mt-0.5">
                    <span className="inline-flex items-center gap-0.5">
                      <Clock className="w-3 h-3" />
                      {recipe.prepMinutes} phút
                    </span>
                    <span>· {formatVNDOrPending(stats.totalPrice)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleLock(id)}
                  aria-pressed={locked}
                  aria-label={locked ? `Bỏ khoá ${recipe.name}` : `Khoá ${recipe.name}`}
                  className={`shrink-0 p-2 rounded-xl border cursor-pointer ${
                    locked ? 'bg-[#D65376] text-white border-[#8B2948]' : 'bg-[#FCE4EC] text-[#8A5E6B] border-[#EBC3CD]'
                  }`}
                >
                  {locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => onRerollDish(id)}
                  disabled={locked}
                  aria-label={`Đổi ${recipe.name}`}
                  title={locked ? 'Mở khoá để đổi món này' : 'Đổi món này'}
                  className="shrink-0 p-2 rounded-xl bg-[#FCE4EC] border border-[#EBC3CD] text-[#8A5E6B] hover:text-[#D65376] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-xs font-bold text-[#8A5E6B]" data-testid="choe-total-minutes">
          Tổng {totalMinutes} phút
          {hasResult ? ` (phải dưới ${limit} phút)` : ''}
        </span>
        <button
          type="button"
          onClick={onRerollTray}
          className="cozy-btn-cream px-3 py-2 font-extrabold text-sm cursor-pointer inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Đổi cả mâm
        </button>
      </div>
    </div>
  );
};
