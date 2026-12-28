import React from 'react';
import { Award, Bookmark, Fish, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { RECIPE_MAP } from '../data/recipes';
import { formatVND, formatVNDOrPending, getDishScaledStats } from '../utils/mealEngine';
import type { KitchenThemeId, PortionPreferences, Recipe } from '../types';

interface BasketTabProps {
  savedRecipeIds: string[];
  prefs: PortionPreferences;
  dailyEstimatedCost: number;
  fishTreats: number;
  kitchenTheme: KitchenThemeId;
  onOpenRecipe: (recipe: Recipe) => void;
  onRemoveSaved: (id: string) => void;
  onAddRecipeToMarket: (recipe: Recipe) => void;
  onFeedTreat: () => void;
  onChangeTheme: (theme: KitchenThemeId) => void;
}

export const BasketTab: React.FC<BasketTabProps> = ({
  savedRecipeIds,
  prefs,
  dailyEstimatedCost,
  fishTreats,
  kitchenTheme,
  onOpenRecipe,
  onRemoveSaved,
  onAddRecipeToMarket,
  onFeedTreat,
  onChangeTheme,
}) => {
  const savedRecipes = savedRecipeIds
    .map((id) => RECIPE_MAP[id])
    .filter(Boolean);

  const chefRank =
    fishTreats >= 10
      ? 'Đại Đầu Bếp Hoàng Gia Mèo 👑'
      : fishTreats >= 4
      ? 'Bếp Trưởng Mèo Vàng 🌟'
      : fishTreats >= 2
      ? 'Phụ Bếp Chăm Chỉ 🐾'
      : 'Mèo Con Tập Nấu 🍼';

  return (
    <div className="space-y-4">
      {/* Cozy Cat Kitchen Banner */}
      <div className="cozy-card overflow-hidden">
        <div className="relative h-38 sm:h-46 bg-[#FFF3E0] overflow-hidden">
          <img
            src="/assets/ui/cozy-kitchen-banner.jpg"
            alt="Góc Bếp Mèo Creamie"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#3D2312]/70 via-transparent to-transparent flex items-end p-4">
            <div className="text-white">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/25 backdrop-blur-xs text-[11px] font-extrabold mb-1">
                <Award className="w-3.5 h-3.5 text-[#FFD770]" />
                <span>{chefRank}</span>
              </div>
              <h2 className="font-display font-extrabold text-2xl leading-tight">
                Giỏ Bếp & Sổ Tay Của Creamie
              </h2>
            </div>
          </div>
        </div>

        {/* Budget Overview + Cat Treat Collection */}
        <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="cozy-card-soft p-3">
            <div className="text-xs font-bold text-[#8A674D]">
              Ngân sách 1 ngày ({prefs.peopleCount} người)
            </div>
            <div className="font-display font-extrabold text-xl text-[#E24826] mt-0.5">
              {formatVND(dailyEstimatedCost)}
            </div>
            <div className="text-[11px] font-semibold text-[#916F54]">
              Đủ 2 bữa trưa & tối + cơm
            </div>
          </div>

          <div className="cozy-card-soft p-3">
            <div className="text-xs font-bold text-[#8A674D]">
              Ước tính tiền chợ 1 tháng
            </div>
            <div className="font-display font-extrabold text-xl text-[#452D1D] mt-0.5">
              {formatVND(dailyEstimatedCost * 30)}
            </div>
            <div className="text-[11px] font-semibold text-[#916F54]">
              ~{formatVND(Math.round(dailyEstimatedCost / prefs.peopleCount))}/người/ngày
            </div>
          </div>

          <div className="cozy-card-soft p-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[#8A674D]">
                Hũ cá khô thưởng mèo
              </div>
              <div className="font-display font-extrabold text-xl text-[#D84364] flex items-center gap-1 mt-0.5">
                <Heart className="w-4 h-4 fill-[#E85273] text-[#E85273]" />
                <span>{fishTreats} cá khô</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onFeedTreat}
              className="px-3 py-2 rounded-2xl bg-[#EE5879] text-white text-xs font-extrabold border-2 border-[#B32847] shadow-[0_3px_0_#B32847] active:translate-y-0.5 cursor-pointer flex items-center gap-1"
            >
              <Fish className="w-3.5 h-3.5" />
              <span>+1</span>
            </button>
          </div>
        </div>

        {/* Theme Wardrobe */}
        <div className="px-4 pb-4">
          <div className="rounded-2xl bg-[#FFF6EA] border border-[#EAD3B7] p-3 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-extrabold text-[#6E4B33]">
              🎨 Bộ sưu tập khăn trải bàn Cozy:
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {(
                [
                  { id: 'strawberry', label: '🍓 Dâu Kem', need: 0 },
                  { id: 'matcha', label: '🍵 Matcha Mèo', need: 2 },
                  { id: 'honey', label: '🍯 Nắng Mật Ong', need: 4 },
                ] as const
              ).map((t) => {
                const unlocked = fishTreats >= t.need;
                const active = kitchenTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onChangeTheme(t.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-[#EC4E2A] text-white border-[#B83316]'
                        : 'bg-white text-[#523725] border-[#E3CBB1]'
                    }`}
                  >
                    {t.label} {!unlocked ? `(Cần ${t.need} 🐟)` : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Saved Favorite Dishes */}
      <div className="cozy-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-extrabold text-xl text-[#3E2717] flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#E34D2C] fill-[#E34D2C]" />
            <span>Món ngon đã lưu ({savedRecipes.length})</span>
          </h3>
        </div>

        {savedRecipes.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <div className="text-3xl">🍲</div>
            <p className="text-sm font-extrabold text-[#5D3F2A]">
              Chưa có món nào trong Giỏ yêu thích
            </p>
            <p className="text-xs font-semibold text-[#8E6C51]">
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
                  className="rounded-2xl bg-[#FFF9F0] border-2 border-[#EAD6BE] p-3 flex items-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(recipe)}
                    className="w-16 h-16 rounded-2xl bg-[#FFFDF9] border border-[#EAD4BA] p-1 shrink-0 cursor-pointer"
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
                      className="text-left font-display font-extrabold text-base text-[#3E2717] hover:text-[#E24826] truncate block w-full cursor-pointer"
                    >
                      {recipe.name}
                    </button>
                    <div className="text-xs font-bold text-[#88664C]">
                      {recipe.prepMinutes} phút · {formatVNDOrPending(stats.totalPrice)}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <button
                        type="button"
                        onClick={() => onAddRecipeToMarket(recipe)}
                        className="px-2.5 py-1 rounded-xl bg-[#EC4E2A] text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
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
