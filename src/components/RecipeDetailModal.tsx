import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Clock,
  Flame,
  RefreshCw,
  ShoppingBasket,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { formatVND, formatVNDOrPending, getDishScaledStats } from '../utils/mealEngine';
import type { PortionPreferences, Recipe } from '../types';

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  /** Tick bước nấu, lưu ở App (qua localStorage) để không mất khi đóng modal. */
  checkedSteps?: boolean[];
  onToggleStep?: (idx: number) => void;
  prefs: PortionPreferences;
  /** Headcount cố định của đúng bữa đang mở từ mâm. Không có → modal có bộ chọn khẩu phần riêng (Sổ tay). */
  people?: number;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (recipeId: string) => void;
  onAddIngredientsToMarket: (recipe: Recipe, people: number) => void;
  onAssignToCurrentTray?: (recipe: Recipe) => void;
  onSwapAlternative?: () => void;
}

const CATEGORY_LABEL: Record<Recipe['category'], string> = {
  main: 'Món chính',
  soup: 'Canh',
  middle: 'Món giữa',
  side: 'Món ăn kèm',
  dessert: 'Tráng miệng',
  hotpot: 'Nước lẩu',
};

export const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({
  recipe,
  checkedSteps,
  onToggleStep,
  prefs,
  people,
  isSaved,
  onClose,
  onToggleSave,
  onAddIngredientsToMarket,
  onAssignToCurrentTray,
  onSwapAlternative,
}) => {
  const [addedToast, setAddedToast] = useState(false);
  const [localPeople, setLocalPeople] = useState(prefs.peopleCount);

  if (!recipe) return null;

  const fixed = people !== undefined;
  const servings = people ?? localPeople;
  const stats = getDishScaledStats(recipe, { ...prefs, peopleCount: servings });

  const toggleStep = (idx: number) => {
    onToggleStep?.(idx);
  };

  const handleAddMarket = () => {
    onAddIngredientsToMarket(recipe, servings);
    setAddedToast(true);
    window.setTimeout(() => setAddedToast(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#331E10]/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-[30px] sm:rounded-[30px] bg-[#FFFFFF] border-2 border-[#EBC3CD] shadow-2xl p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-[#FFF0E2] border border-[#ECC9AF] text-xs font-extrabold text-[#B83E62]">
            {CATEGORY_LABEL[recipe.category]}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(recipe.id)}
              className={`p-2 rounded-full border-2 transition cursor-pointer ${
                isSaved
                  ? 'bg-[#FFE7EC] border-[#EB6A85] text-[#D65376]'
                  : 'bg-[#FCE4EC] border-[#EBC3CD] text-[#7D5A3F]'
              }`}
              title="Lưu vào Giỏ yêu thích"
            >
              <Bookmark
                className={`w-4 h-4 ${isSaved ? 'fill-[#D65376]' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              title="Đóng"
              className="p-2 rounded-full bg-[#FCE4EC] border-2 border-[#EBC3CD] text-[#8A5E6B] hover:bg-[#FCEAD3] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dish Hero Artwork + Title */}
        <div className="flex flex-col items-center text-center">
          <div className="w-44 h-44 rounded-full bg-[#FCE4EC] border-2 border-[#F3D9E0] p-2 flex items-center justify-center shadow-inner">
            <img
              src={recipe.image.replace('.jpg', '.png')}
              onError={(e) => {
                const img = e.currentTarget as HTMLImageElement;
                if (!img.src.endsWith(recipe.image)) img.src = recipe.image;
              }}
              alt={recipe.name}
              className="w-full h-full object-contain drop-shadow-md"
            />
          </div>
          <h3 className="font-display font-extrabold text-2xl text-[#50333D] mt-3">
            {recipe.name}
          </h3>
          <div className="flex items-center justify-center gap-3 mt-1 text-xs font-extrabold text-[#856247] flex-wrap">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#D65376]" />
              {recipe.prepMinutes} phút
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#D65376]" />
              {stats.kcalPerPerson === null ? '— kcal' : `${stats.kcalPerPerson} kcal/người`}
            </span>
            <span>·</span>
            <span className="text-[#D65376] text-sm">
              {formatVNDOrPending(stats.totalPrice)} ({servings} người)
            </span>
          </div>
        </div>

        {/* Mẹo của Chóe */}
        <div className="rounded-2xl bg-[#FCE4EC] border-[1.5px] border-[#F3D9E0] p-3">
          <p className="text-xs font-bold text-[#8B2948] leading-snug">
            <span className="font-extrabold">Mẹo của Chóe: </span>
            {recipe.creamieNote}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleAddMarket}
            className="cozy-btn-primary py-2.5 px-4 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {addedToast ? (
              <>
                <Check className="w-4 h-4" />
                <span>Đã thêm vào Đi chợ!</span>
              </>
            ) : (
              <>
                <ShoppingBasket className="w-4 h-4" />
                <span>Thêm nguyên liệu vào Đi chợ</span>
              </>
            )}
          </button>

          {onSwapAlternative ? (
            <button
              type="button"
              onClick={onSwapAlternative}
              className="cozy-btn-cream py-2.5 px-4 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#D65376]" />
              <span>Đổi món khác cho mâm</span>
            </button>
          ) : (
            onAssignToCurrentTray &&
            recipe.category !== 'hotpot' && (
              <button
                type="button"
                onClick={() => onAssignToCurrentTray(recipe)}
                className="cozy-btn-cream py-2.5 px-4 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UtensilsCrossed className="w-3.5 h-3.5 text-[#D65376]" />
                <span>Đưa vào mâm đang xem</span>
              </button>
            )
          )}
        </div>

        {/* Khẩu phần: theo bữa của mâm (cố định) hoặc chọn riêng trong Sổ tay */}
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#7B553A]">
          {fixed ? (
            <span>Theo mâm đang xem: {servings} người</span>
          ) : (
            <>
              <span>Khẩu phần (chỉ áp dụng cho món này)</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Giảm khẩu phần"
                  disabled={servings <= 1}
                  onClick={() => setLocalPeople((n) => Math.max(1, n - 1))}
                  className="w-8 h-8 rounded-full bg-[#FCE4EC] border-2 border-[#EBC3CD] disabled:opacity-40 cursor-pointer"
                >
                  −
                </button>
                <span className="min-w-[4.5rem] text-center">{servings} người</span>
                <button
                  type="button"
                  aria-label="Tăng khẩu phần"
                  disabled={servings >= 8}
                  onClick={() => setLocalPeople((n) => Math.min(8, n + 1))}
                  className="w-8 h-8 rounded-full bg-[#FCE4EC] border-2 border-[#EBC3CD] disabled:opacity-40 cursor-pointer"
                >
                  +
                </button>
              </div>
            </>
          )}
        </div>

        {/* Scaled Ingredients */}
        <div className="rounded-2xl bg-[#FFF9F1] border-2 border-[#F3D9E0] p-3.5">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-display font-extrabold text-base text-[#50333D]">
              Nguyên liệu ({servings} người)
            </h4>
            <span className="text-xs font-extrabold text-[#D65376]">
              Ước tính: {formatVNDOrPending(stats.totalPrice)}
            </span>
          </div>
          <div className="divide-y divide-[#EFE2D1]">
            {stats.scaledIngredients.map((ing, idx) => (
              <div
                key={idx}
                className="py-2 flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2 font-bold text-[#50333D]">
                  <span className="text-base">{ing.emoji}</span>
                  <span>{ing.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-[#50333D]">
                    {ing.amount} {ing.unit}
                  </span>
                  <span className="text-xs font-bold text-[#8A5E6B] w-16 text-right">
                    {formatVNDOrPending(ing.price)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {recipe.seasonings.length > 0 && (
            <div className="mt-3 pt-2.5 border-t border-dashed border-[#E6D4BE]">
              <div className="text-xs font-extrabold text-[#7B553A] mb-1">
                🧂 Gia vị sẵn trong bếp:
              </div>
              <p className="text-xs font-semibold text-[#664630]">
                {recipe.seasonings.join(' · ')}
              </p>
            </div>
          )}
        </div>

        {/* Step-by-step interactive cooking steps */}
        <div>
          <h4 className="font-display font-extrabold text-base text-[#50333D] mb-2">
            Các bước nấu (chạm để đánh dấu xong)
          </h4>
          <div className="space-y-2">
            {recipe.steps.map((step, idx) => {
              const done = !!checkedSteps?.[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleStep(idx)}
                  className={`w-full text-left p-3 rounded-2xl border-2 transition flex items-start gap-2.5 cursor-pointer ${
                    done
                      ? 'bg-[#F2FAF0] border-[#BBDDB6] text-[#5D7B59] line-through'
                      : 'bg-white border-[#EBDDCA] text-[#50333D] hover:bg-[#FCE4EC]'
                  }`}
                >
                  <span
                    className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold ${
                      done
                        ? 'bg-[#63AD5B] text-white'
                        : 'bg-[#FFEAE0] text-[#D94726]'
                    }`}
                  >
                    {done ? '✓' : idx + 1}
                  </span>
                  <span className="text-xs sm:text-[13px] font-semibold leading-relaxed">
                    {step}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
