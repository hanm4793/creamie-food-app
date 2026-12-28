import React, { useMemo, useState } from 'react';
import { Bookmark, Clock, Search, X } from 'lucide-react';
import { RECIPES } from '../data/recipes';
import type { DishCategory, Recipe } from '../types';

type FilterId =
  | 'all'
  | DishCategory
  | 'under_20';

const FILTER_PILLS: Array<{ id: FilterId; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'main', label: 'Món chính' },
  { id: 'soup', label: 'Canh' },
  { id: 'middle', label: 'Món giữa' },
  { id: 'side', label: 'Món ăn kèm' },
  { id: 'hotpot', label: 'Nước lẩu' },
  { id: 'under_20', label: 'Dưới 20 phút' },
];

interface RecipesTabProps {
  savedRecipeIds: string[];
  isDesktopWide: boolean;
  onOpenRecipe: (recipe: Recipe) => void;
  onToggleSave: (recipeId: string) => void;
}

export const RecipesTab: React.FC<RecipesTabProps> = ({
  savedRecipeIds,
  isDesktopWide,
  onOpenRecipe,
  onToggleSave,
}) => {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');

  const filteredRecipes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RECIPES.filter((r) => {
      if (activeFilter === 'under_20' && r.prepMinutes > 20) return false;
      if (
        activeFilter !== 'all' &&
        activeFilter !== 'under_20' &&
        r.category !== activeFilter
      ) {
        return false;
      }

      if (!q) return true;
      const inName = r.name.toLowerCase().includes(q);
      const inIngredients = r.ingredients.some((i) =>
        i.name.toLowerCase().includes(q)
      );
      return inName || inIngredients;
    });
  }, [query, activeFilter]);

  return (
    <div className="space-y-4">
      {/* Header Matching Video 00:19 */}
      <div className="cozy-card p-4 space-y-3.5">
        <div>
          <h2 className="font-display font-extrabold text-3xl text-[#3B2415]">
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
            className="w-full rounded-2xl bg-[#FFFDF9] border-2 border-[#E3CCB2] pl-10 pr-9 py-2.5 text-sm font-bold text-[#472F1F] placeholder:text-[#A6876E] focus:outline-none focus:border-[#EC4E2A]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-[#F7E8D6] text-[#8B684E] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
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
                    ? 'bg-[#EC4E2A] text-white border-[#B93215] shadow-[0_3px_0_#B93215]'
                    : 'bg-[#FFFDF9] text-[#4A3121] border-[#E4CEB4] hover:bg-[#FFF4E6]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recipe Grid Matching Video 00:20 - 00:33 */}
      {filteredRecipes.length === 0 ? (
        <div className="cozy-card p-8 text-center space-y-2">
          <div className="text-4xl">🐾</div>
          <p className="font-display font-extrabold text-lg text-[#4B3222]">
            Meow~ Chưa tìm thấy món phù hợp
          </p>
          <p className="text-xs font-semibold text-[#8A684E]">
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
                <div className="relative aspect-square bg-gradient-to-b from-[#FFF8EE] to-[#FCEED9] p-3 flex items-center justify-center">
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
                        ? 'bg-[#FFE7ED] border-[#EA6B86] text-[#D83D60]'
                        : 'bg-white/85 border-[#E5CDB2] text-[#8B684E] hover:bg-white'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        isSaved ? 'fill-[#D83D60]' : ''
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenRecipe(recipe)}
                  className="p-3 text-left flex-1 flex flex-col justify-between cursor-pointer"
                >
                  <h3 className="font-display font-extrabold text-[15.5px] leading-snug text-[#3B2415] group-hover:text-[#E14A28] line-clamp-2">
                    {recipe.name}
                  </h3>
                  <div className="flex items-center justify-between gap-1 mt-1.5 text-xs font-bold text-[#8B684E]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#E55837]" />
                      {recipe.prepMinutes} phút
                    </span>
                    <span className="text-[11px] font-extrabold text-[#A57D5E]">
                      {recipe.kcalPerPerson} kcal
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
