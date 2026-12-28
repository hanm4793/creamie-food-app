import React from 'react';
import { Bookmark, ShoppingBag, Trash2 } from 'lucide-react';
import { formatVND, formatVNDOrPending, getDishScaledStats } from '../utils/mealEngine';
import type { PortionPreferences, Recipe } from '../types';

interface BasketTabProps {
  savedRecipeIds: string[];
  recipeMap: Record<string, Recipe>;
  prefs: PortionPreferences;
  dailyEstimatedCost: number;
  onOpenRecipe: (recipe: Recipe) => void;
  onRemoveSaved: (id: string) => void;
  onAddRecipeToMarket: (recipe: Recipe) => void;
}

export const BasketTab: React.FC<BasketTabProps> = ({
  savedRecipeIds,
  recipeMap,
  prefs,
  dailyEstimatedCost,
  onOpenRecipe,
  onRemoveSaved,
  onAddRecipeToMarket,
}) => {
  const savedRecipes = savedRecipeIds
    .map((id) => recipeMap[id])
    .filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Sổ tay & giỏ: tóm tắt ngân sách và món đã lưu */}
      <div className="cozy-card overflow-hidden">
        <div className="p-4 pb-0">
          <h2 className="font-display font-extrabold text-2xl text-[#50333D] leading-tight">
            Món đã lưu & ngân sách
          </h2>
          <p className="text-xs font-bold text-[#8A5E6B] mt-1">
            Các món bạn đã lưu và ước tính chi phí theo số người hiện tại.
          </p>
        </div>

        {/* Budget Overview */}
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="cozy-card-soft p-3">
            <div className="text-xs font-bold text-[#8A5E6B]">
              Ngân sách 1 ngày ({prefs.peopleCount} người)
            </div>
            <div className="font-display font-extrabold text-xl text-[#D65376] mt-0.5">
              {formatVND(dailyEstimatedCost)}
            </div>
            <div className="text-[11px] font-semibold text-[#8A5E6B]">
              Đủ 2 bữa trưa & tối + cơm
            </div>
          </div>

          <div className="cozy-card-soft p-3">
            <div className="text-xs font-bold text-[#8A5E6B]">
              Ước tính tiền chợ 1 tháng
            </div>
            <div className="font-display font-extrabold text-xl text-[#50333D] mt-0.5">
              {formatVND(dailyEstimatedCost * 30)}
            </div>
            <div className="text-[11px] font-semibold text-[#8A5E6B]">
              ~{formatVND(Math.round(dailyEstimatedCost / prefs.peopleCount))}/người/ngày
            </div>
          </div>
        </div>
      </div>


      {/* Saved Favorite Dishes */}
      <div className="cozy-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-extrabold text-xl text-[#50333D] flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#D65376] fill-[#D65376]" />
            <span>Món ngon đã lưu ({savedRecipes.length})</span>
          </h3>
        </div>

        {savedRecipes.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <div className="text-3xl">🍲</div>
            <p className="text-sm font-extrabold text-[#5D3F2A]">
              Chưa có món nào trong Giỏ yêu thích
            </p>
            <p className="text-xs font-semibold text-[#8A5E6B]">
              Bấm biểu tượng dấu trang ở mục Công thức để lưu món tủ của gia đình nhé!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedRecipes.map((recipe) => {
              const stats = getDishScaledStats(recipe, prefs);
              return (
                <div
                  key={recipe.id}
                  className="rounded-2xl bg-[#FFFFFF] border-2 border-[#EAD6BE] p-3 flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(recipe)}
                    className="w-16 h-16 rounded-2xl bg-[#FFFFFF] border border-[#EAD4BA] p-1 shrink-0 cursor-pointer"
                  >
                    <img
                      src={recipe.image.replace('.jpg', '.png')}
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (!img.src.endsWith(recipe.image))
                          img.src = recipe.image;
                      }}
                      alt={recipe.name}
                      className="w-full h-full object-contain rounded-full"
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(recipe)}
                      className="text-left font-display font-extrabold text-base text-[#50333D] hover:text-[#D65376] truncate block w-full cursor-pointer"
                    >
                      {recipe.name}
                    </button>
                    <div className="text-xs font-bold text-[#8A5E6B]">
                      {recipe.prepMinutes} phút · {formatVNDOrPending(stats.totalPrice)}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <button
                        type="button"
                        onClick={() => onAddRecipeToMarket(recipe)}
                        className="px-2.5 py-1 rounded-xl bg-[#D65376] text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>Đi chợ món này</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSaved(recipe.id)}
                        className="p-1 rounded-lg text-[#9D785C] hover:text-[#D9432B] cursor-pointer"
                        title="Bỏ lưu"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
