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
  prefs: PortionPreferences;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (recipeId: string) => void;
  onAddIngredientsToMarket: (recipe: Recipe) => void;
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
  prefs,
  isSaved,
  onClose,
  onToggleSave,
  onAddIngredientsToMarket,
  onAssignToCurrentTray,
  onSwapAlternative,
}) => {
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [addedToast, setAddedToast] = useState(false);

  if (!recipe) return null;

  const stats = getDishScaledStats(recipe, prefs);

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleAddMarket = () => {
    onAddIngredientsToMarket(recipe);
    setAddedToast(true);
    window.setTimeout(() => setAddedToast(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#331E10]/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-[30px] sm:rounded-[30px] bg-[#FFFDF9] border-2 border-[#E6CEB2] shadow-2xl p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-[#FFF0E2] border border-[#ECC9AF] text-xs font-extrabold text-[#C94726]">
            {CATEGORY_LABEL[recipe.category]}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(recipe.id)}
              className={`p-2 rounded-full border-2 transition cursor-pointer ${
                isSaved
                  ? 'bg-[#FFE7EC] border-[#EB6A85] text-[#D83D60]'
                  : 'bg-[#FFF8EE] border-[#E5CEB3] text-[#7D5A3F]'
              }`}
              title="Lưu vào Giỏ yêu thích"
            >
              <Bookmark
                className={`w-4 h-4 ${isSaved ? 'fill-[#D83D60]' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-[#FFF5E7] border-2 border-[#E5CEB3] text-[#694830] hover:bg-[#FCEAD3] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dish Hero Artwork + Title */}
        <div className="flex flex-col items-center text-center">
          <div className="w-44 h-44 rounded-full bg-[#FFF8EE] border-2 border-[#EFE0CC] p-2 flex items-center justify-center shadow-inner">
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
          <h3 className="font-display font-extrabold text-2xl text-[#3F2818] mt-3">
            {recipe.name}
          </h3>
          <div className="flex items-center justify-center gap-3 mt-1 text-xs font-extrabold text-[#856247] flex-wrap">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#E85B3A]" />
              {recipe.prepMinutes} phút
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#E85B3A]" />
              {stats.kcalPerPerson === null ? 'chưa có kcal' : `${stats.kcalPerPerson} kcal/người`}
            </span>
            <span>·</span>
            <span className="text-[#D94625] text-sm">
              {formatVNDOrPending(stats.totalPrice)} ({prefs.peopleCount} người)
            </span>
          </div>
        </div>

        {/* Creamie Chef Tip */}
        <div className="flex items-center gap-3 rounded-2xl bg-[#FFF3E8] border-2 border-[#F0CFB9] p-3">
          <img
            src="/assets/mascot/creamie-chef.png"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src =
                '/assets/mascot/creamie-chef.jpg';
            }}
            alt="Creamie"
            className="w-11 h-11 rounded-xl bg-[#FFF8EE] object-contain shrink-0 border border-[#ECC5AE]"
          />
          <p className="text-xs font-bold text-[#6E452E] leading-snug">
            <span className="font-extrabold text-[#D04626]">
              Mẹo Bếp Mèo:{' '}
            </span>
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
              <RefreshCw className="w-3.5 h-3.5 text-[#E34B2A]" />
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
                <UtensilsCrossed className="w-3.5 h-3.5 text-[#E34B2A]" />
                <span>Đưa vào mâm đang xem</span>
              </button>
            )
          )}
        </div>

        {/* Scaled Ingredients */}
        <div className="rounded-2xl bg-[#FFF9F1] border-2 border-[#EDE0CE] p-3.5">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-display font-extrabold text-base text-[#432B1B]">
              Nguyên liệu ({prefs.peopleCount} người)
            </h4>
            <span className="text-xs font-extrabold text-[#D94625]">
              Ước tính: {formatVNDOrPending(stats.totalPrice)}
            </span>
          </div>
          <div className="divide-y divide-[#EFE2D1]">
            {stats.scaledIngredients.map((ing, idx) => (
              <div
                key={idx}
                className="py-2 flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2 font-bold text-[#4B3222]">
                  <span className="text-base">{ing.emoji}</span>
                  <span>{ing.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-[#3E2717]">
                    {ing.amount} {ing.unit}
                  </span>
                  <span className="text-xs font-bold text-[#8E6D53] w-16 text-right">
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
          <h4 className="font-display font-extrabold text-base text-[#432B1B] mb-2">
            Các bước nấu (chạm để đánh dấu xong)
          </h4>
          <div className="space-y-2">
            {recipe.steps.map((step, idx) => {
              const done = !!checkedSteps[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleStep(idx)}
                  className={`w-full text-left p-3 rounded-2xl border-2 transition flex items-start gap-2.5 cursor-pointer ${
                    done
                      ? 'bg-[#F2FAF0] border-[#BBDDB6] text-[#5D7B59] line-through'
                      : 'bg-white border-[#EBDDCA] text-[#4A3121] hover:bg-[#FFF9F2]'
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
