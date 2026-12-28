import React from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import type { MealCourses, Recipe } from '../types';

interface TrayDishEntry {
  slot: keyof MealCourses;
  label: string;
  recipe: Recipe;
}

interface MealTrayStageProps {
  animationKey: string;
  activeRecipes: TrayDishEntry[];
  isBrownRice: boolean;
  onSelectDish: (recipe: Recipe, slot: keyof MealCourses) => void;
  onShuffleTray: () => void;
  /** Mâm V3 (2–4 đĩa): nếu có, thay thế activeRecipes theo vị trí đĩa thay vì ô V1. */
  plates?: Array<{ key: string; recipe: Recipe; label: string; locked?: boolean }>;
  onSelectPlate?: (recipe: Recipe, key: string) => void;
}

// Mâm V3 (2–4 món). Toạ độ là TÂM của đĩa/bát theo % khung mâm (vuông), kèm -translate-50%.
// Đĩa đặt đối xứng quanh tâm; bát cơm nhỏ nằm ở vị trí độc lập, không chồng đĩa.
// Đã kiểm bằng bounding box: không chồng nhau, nằm trong vành mâm (bán kính ≤ 44%).
interface PlateLayout { left: string; top: string; size: string }
const PLATE_LAYOUTS: Record<number, PlateLayout[]> = {
  // 2 đĩa đối xứng ngang, bát cơm ở giữa phía dưới
  2: [
    { left: '30%', top: '44%', size: '34%' },
    { left: '70%', top: '44%', size: '34%' },
  ],
  // 3 đĩa tam giác cân (đỉnh trên), bát cơm ở đáy giữa
  3: [
    { left: '50%', top: '30%', size: '32%' },
    { left: '32.7%', top: '60%', size: '32%' },
    { left: '67.3%', top: '60%', size: '32%' },
  ],
  // 4 đĩa theo hình thoi cân đều, bát cơm đúng tâm (trong khe giữa 4 đĩa)
  4: [
    { left: '30%', top: '32%', size: '30%' },
    { left: '70%', top: '32%', size: '30%' },
    { left: '30%', top: '68%', size: '30%' },
    { left: '70%', top: '68%', size: '30%' },
  ],
};

// Vị trí bát cơm theo số đĩa (độc lập với đĩa)
const RICE_LAYOUTS: Record<number, { left: string; top: string; size: string }> = {
  2: { left: '50%', top: '81%', size: '18%' },
  3: { left: '50%', top: '86%', size: '14%' },
  4: { left: '50%', top: '50%', size: '12%' },
};

// Coordinates positioned cleanly inside the round acacia wooden tray rim!
const SLOT_POSITIONS: Record<
  keyof MealCourses,
  { left: string; top: string; size: string; delayMs: number }
> = {
  soup: { left: '70%', top: '33%', size: '33%', delayMs: 130 },
  middle: { left: '47%', top: '24%', size: '25%', delayMs: 260 },
  side: { left: '25%', top: '37%', size: '28%', delayMs: 390 },
  main: { left: '32%', top: '68%', size: '34%', delayMs: 520 },
  dessert: { left: '70%', top: '67%', size: '28%', delayMs: 650 },
};

export const MealTrayStage: React.FC<MealTrayStageProps> = ({
  animationKey,
  activeRecipes,
  isBrownRice,
  onSelectDish,
  onShuffleTray,
  plates,
  onSelectPlate,
}) => {
  const riceSrc = isBrownRice
    ? '/assets/ui/brown-rice-bowl.png'
    : '/assets/ui/rice-bowl.png';

  return (
    <div className="relative select-none">
      {/* Cozy Decorative Cloth Placemat Card */}
      <div className="relative mx-auto w-full max-w-[390px] aspect-square rounded-[32px] bg-gradient-to-b from-[#FFF3DF] to-[#FCE8CC] border-2 border-[#E7CEB0] shadow-inner p-3 overflow-hidden">
        {/* Cute Corner Paw Prints */}
        <span className="absolute top-3 left-3.5 text-sm opacity-35 pointer-events-none">
          🐾
        </span>
        <span className="absolute bottom-3 left-4 text-xs opacity-25 pointer-events-none">
          ✨
        </span>

        {/* Shuffle Tray Floating Cozy Pill */}
        <button
          type="button"
          onClick={onShuffleTray}
          title="Đổi mâm cơm gợi ý khác"
          className="absolute top-2.5 right-2.5 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFFFF]/95 border-2 border-[#EBC3CD] text-xs font-extrabold text-[#6A442B] shadow-sm hover:bg-[#FCE4EC] active:translate-y-0.5 transition cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#E55333]" />
          <span>Đổi mâm</span>
        </button>

        {/* Round Acacia Wooden Tray */}
        {/* Khung mâm tuyệt đối theo khung vuông: mọi % tính trên đúng khung này */}
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src="/assets/ui/wooden-tray.png"
            alt="Mâm cơm gỗ tròn"
            className="w-[96%] h-[96%] object-contain drop-shadow-[0_14px_20px_rgba(92,52,22,0.28)] pointer-events-none"
          />

          {/* Center Steaming Rice Bowl (pops in first at 20ms!) */}
          <div
            key={`rice-${animationKey}-${isBrownRice ? 'brown' : 'white'}`}
            style={{
              left: (RICE_LAYOUTS[plates?.length ?? 2] ?? RICE_LAYOUTS[2]).left,
              top: (RICE_LAYOUTS[plates?.length ?? 2] ?? RICE_LAYOUTS[2]).top,
              width: (RICE_LAYOUTS[plates?.length ?? 2] ?? RICE_LAYOUTS[2]).size,
              animationDelay: '20ms',
            }}
            className="absolute z-20 aspect-square -translate-x-1/2 -translate-y-1/2 animate-dish-pop pointer-events-none"
          >
            <img
              src={riceSrc}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  '/assets/ui/rice-bowl.jpg';
              }}
              alt={isBrownRice ? 'Chén cơm gạo lứt' : 'Chén cơm trắng'}
              className="w-full h-full object-contain drop-shadow-[0_6px_8px_rgba(62,33,12,0.34)]"
            />
          </div>

          {plates && (
            <>
              {plates.map((plate, idx) => {
                const layout = PLATE_LAYOUTS[plates.length]?.[idx] ?? PLATE_LAYOUTS[2][0];
                return (
                  <button
                    key={`${animationKey}-plate-${plate.key}`}
                    type="button"
                    onClick={() => onSelectPlate?.(plate.recipe, plate.key)}
                    style={{
                      left: layout.left,
                      top: layout.top,
                      width: layout.size,
                      animationDelay: `${130 * idx + 130}ms`,
                    }}
                    className="group absolute z-10 aspect-square -translate-x-1/2 -translate-y-1/2 animate-dish-pop cursor-pointer focus:outline-none"
                    aria-label={`${plate.label}: ${plate.recipe.name}`}
                  >
                    <img
                      src={plate.recipe.image.replace('.jpg', '.png')}
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement;
                        if (!img.src.endsWith(plate.recipe.image)) img.src = plate.recipe.image;
                      }}
                      alt=""
                      className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105 group-active:scale-95 drop-shadow-[0_8px_10px_rgba(58,30,10,0.36)]"
                    />
                    <span className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap max-w-[150px] truncate px-2 py-0.5 rounded-full bg-[#50333D]/92 text-[#FFFFFF] text-[10px] font-bold shadow-md z-30 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                      {plate.locked ? '🔒 ' : ''}{plate.recipe.name}
                    </span>
                  </button>
                );
              })}
            </>
          )}

          {!plates && (
          <>
          {/* 5 Meal Courses Popping onto the Tray One by One */}
          {activeRecipes.map(({ slot, label, recipe }) => {
            const pos = SLOT_POSITIONS[slot];
            return (
              <button
                key={`${animationKey}-${slot}-${recipe.id}`}
                type="button"
                onClick={() => onSelectDish(recipe, slot)}
                style={{
                  left: pos.left,
                  top: pos.top,
                  width: pos.size,
                  animationDelay: `${pos.delayMs}ms`,
                }}
                className="group absolute z-10 aspect-square animate-dish-pop cursor-pointer focus:outline-none"
              >
                <img
                  src={recipe.image.replace('.jpg', '.png')}
                  onError={(e) => {
                    const img = e.currentTarget as HTMLImageElement;
                    if (!img.src.endsWith(recipe.image)) {
                      img.src = recipe.image;
                    }
                  }}
                  alt={recipe.name}
                  className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-108 group-active:scale-95 drop-shadow-[0_8px_10px_rgba(58,30,10,0.36)]"
                />
                {/* Cute hover/focus floating label */}
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-[#50333D]/92 text-[#FFFFFF] text-[10px] font-bold shadow-md z-30">
                  {label}: {recipe.name}
                </span>
              </button>
            );
          })}
          </>
          )}
        </div>

        {/* Tiny helper hint at bottom */}
        <div className="absolute bottom-2 inset-x-0 flex justify-center pointer-events-none">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFFFFF]/85 border border-[#EBC3CD] text-[11px] font-bold text-[#8A5E6B]">
            <Sparkles className="w-3 h-3 text-[#D65376]" />
            Chạm vào món trên mâm để xem công thức hoặc đổi món
          </span>
        </div>
      </div>
    </div>
  );
};
