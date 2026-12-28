import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { MealTrayStage } from './MealTrayStage';
import { CreamieMascotCard } from './CreamieMascotCard';
import { PortionCustomizer } from './PortionCustomizer';
import { RICE_OPTIONS } from '../data/dietModes';
import {
  calculateMealSummary,
  formatVietnameseDateHeader,
  formatVND,
  getDishScaledStats,
} from '../utils/mealEngine';
import type {
  KitchenThemeId,
  MealCourses,
  PortionPreferences,
  Recipe,
} from '../types';

interface TodayTabProps {
  selectedDateISO: string;
  todayISO: string;
  mealType: 'lunch' | 'dinner';
  lunchCourses: MealCourses;
  dinnerCourses: MealCourses;
  prefs: PortionPreferences;
  fishTreats: number;
  kitchenTheme: KitchenThemeId;
  isDesktopWide: boolean;
  onStepDate: (delta: number) => void;
  onJumpToday: () => void;
  onChangeMealType: (type: 'lunch' | 'dinner') => void;
  onChangePrefs: (next: PortionPreferences) => void;
  onOpenRecipe: (recipe: Recipe, slot?: keyof MealCourses) => void;
  onSwapSlotDish: (slot: keyof MealCourses) => void;
  onShuffleTray: () => void;
  onShopThisDay: () => void;
  onFeedTreat: () => void;
  onChangeTheme: (theme: KitchenThemeId) => void;
}

export const TodayTab: React.FC<TodayTabProps> = ({
  selectedDateISO,
  todayISO,
  mealType,
  lunchCourses,
  dinnerCourses,
  prefs,
  fishTreats,
  kitchenTheme,
  isDesktopWide,
  onStepDate,
  onJumpToday,
  onChangeMealType,
  onChangePrefs,
  onOpenRecipe,
  onSwapSlotDish,
  onShuffleTray,
  onShopThisDay,
  onFeedTreat,
  onChangeTheme,
}) => {
  const dateHeader = formatVietnameseDateHeader(selectedDateISO, todayISO);
  const activeCourses = mealType === 'lunch' ? lunchCourses : dinnerCourses;

  const lunchSummary = calculateMealSummary(lunchCourses, prefs);
  const dinnerSummary = calculateMealSummary(dinnerCourses, prefs);
  const currentSummary = mealType === 'lunch' ? lunchSummary : dinnerSummary;

  const fullDayCost = lunchSummary.totalCost + dinnerSummary.totalCost;
  const fullDayKcalPerPerson =
    lunchSummary.kcalPerPerson + dinnerSummary.kcalPerPerson;

  const currentRice =
    RICE_OPTIONS.find((r) => r.id === prefs.riceId) ?? RICE_OPTIONS[0];

  const animationKey = `${selectedDateISO}-${mealType}-${activeCourses.main}-${activeCourses.soup}-${activeCourses.middle}-${activeCourses.side}-${activeCourses.dessert}`;

  const adjustPeople = (delta: number) => {
    const next = Math.min(12, Math.max(1, prefs.peopleCount + delta));
    onChangePrefs({ ...prefs, peopleCount: next });
  };

  return (
    <div
      className={
        isDesktopWide
          ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
          : 'space-y-4'
      }
    >
      {/* LEFT / TOP COLUMN: Date Switcher + Interactive Wooden Tray + Meal Toggle */}
      <div
        className={
          isDesktopWide
            ? 'lg:col-span-5 lg:sticky lg:top-20 space-y-4'
            : 'space-y-3.5'
        }
      >
        {/* Date Header Matching Video 00:00-00:06 */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onStepDate(-1)}
            aria-label="Ngày trước"
            className="cozy-btn-cream w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 text-[#4A3121]" />
          </button>

          <div className="flex-1 cozy-card py-2 px-4 text-center">
            <div className="font-display font-extrabold text-xl text-[#3E2717] leading-tight">
              {dateHeader.title}
            </div>
            <div className="text-xs font-extrabold text-[#9A7456]">
              {dateHeader.relative}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStepDate(1)}
            aria-label="Ngày tiếp theo"
            className="cozy-btn-cream w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 text-[#4A3121]" />
          </button>
        </div>

        {/* Interactive Wooden Tray */}
        <MealTrayStage
          animationKey={animationKey}
          activeRecipes={currentSummary.activeRecipes}
          isBrownRice={!!currentRice.isBrownRice}
          onSelectDish={(recipe, slot) => onOpenRecipe(recipe, slot)}
          onShuffleTray={onShuffleTray}
        />

        {/* Bữa trưa / Bữa tối Segmented Toggle */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onChangeMealType('lunch')}
            className={`py-3 rounded-2xl font-display font-extrabold text-base border-2 transition cursor-pointer ${
              mealType === 'lunch'
                ? 'bg-[#EC4E2A] text-white border-[#B83316] shadow-[0_4px_0_#B83316]'
                : 'bg-[#FFFDF9] text-[#5B3D28] border-[#E4CEB4] hover:bg-[#FFF5E7]'
            }`}
          >
            ☀️ Bữa trưa
          </button>
          <button
            type="button"
            onClick={() => onChangeMealType('dinner')}
            className={`py-3 rounded-2xl font-display font-extrabold text-base border-2 transition cursor-pointer ${
              mealType === 'dinner'
                ? 'bg-[#EC4E2A] text-white border-[#B83316] shadow-[0_4px_0_#B83316]'
                : 'bg-[#FFFDF9] text-[#5B3D28] border-[#E4CEB4] hover:bg-[#FFF5E7]'
            }`}
          >
            🌙 Bữa tối
          </button>
        </div>

        {/* Show Mascot Card on Left Column in Wide Desktop mode */}
        {isDesktopWide && (
          <CreamieMascotCard
            fishTreats={fishTreats}
            onFeedTreat={onFeedTreat}
            kitchenTheme={kitchenTheme}
            onChangeTheme={onChangeTheme}
          />
        )}
      </div>

      {/* RIGHT / BOTTOM COLUMN: 5-Course List, Price & Kcal, People Stepper, Portion Customizer & Dish Breakdown */}
      <div className={isDesktopWide ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
        {/* 5-Course Summary Card + Total Cost + People Stepper */}
        <div className="cozy-card p-4 space-y-4">
          {/* 5 Course Rows */}
          <div className="divide-y divide-[#EFE1CF]">
            {currentSummary.activeRecipes.map(({ slot, label, recipe }) => (
              <div
                key={slot}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
              >
                <div className="flex items-baseline gap-2.5 min-w-0 flex-1">
                  <span className="w-20 shrink-0 text-xs font-bold text-[#8E6C51]">
                    {label}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(recipe, slot)}
                    className="text-left font-display font-extrabold text-[16.5px] leading-snug text-[#3B2415] hover:text-[#DF4B2A] cursor-pointer"
                  >
                    {recipe.name}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onSwapSlotDish(slot)}
                  title={`Đổi ${label.toLowerCase()} khác`}
                  className="shrink-0 p-1.5 rounded-xl bg-[#FFF5E7] border border-[#E7CEB1] text-[#8B5E3C] hover:text-[#E04A29] hover:bg-[#FFEBD6] transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Dynamic Price & Kcal Summary (Matches Video 00:07 - 00:10) */}
          <div className="pt-3 border-t-2 border-dashed border-[#EDE0CE]">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-display font-extrabold text-3xl text-[#E24826]">
                {formatVND(currentSummary.totalCost)}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF2E3] border border-[#ECCFB1] text-xs font-extrabold text-[#7E563A]">
                {prefs.peopleCount} người · {mealType === 'lunch' ? 'Bữa trưa' : 'Bữa tối'}
              </span>
            </div>
            <p className="text-xs sm:text-[13px] font-bold text-[#6F4E37] mt-1 leading-relaxed">
              Mỗi người khoảng{' '}
              <span className="font-extrabold text-[#3E2717]">
                {formatVND(currentSummary.costPerPerson)}
              </span>
              ,{' '}
              <span className="font-extrabold text-[#3E2717]">
                {currentSummary.kcalPerPerson.toLocaleString('vi-VN')} kcal
              </span>
              . Cả ngày hai bữa:{' '}
              <span className="font-extrabold text-[#3E2717]">
                {formatVND(fullDayCost)}
              </span>
              , mỗi người{' '}
              <span className="font-extrabold text-[#3E2717]">
                {fullDayKcalPerPerson.toLocaleString('vi-VN')} kcal
              </span>
              .
            </p>
          </div>

          {/* People Counter + Shop This Day + Back to Today */}
          <div className="space-y-2.5">
            <div className="inline-flex items-center rounded-2xl bg-[#FFF8EE] border-2 border-[#E4CCB1] p-1">
              <button
                type="button"
                onClick={() => adjustPeople(-1)}
                aria-label="Giảm số người"
                className="w-9 h-9 rounded-xl bg-white border border-[#E6D0B7] flex items-center justify-center text-[#4A3121] hover:bg-[#FFF0DF] active:scale-95 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 font-display font-extrabold text-base text-[#3E2717] min-w-[96px] text-center">
                {prefs.peopleCount} người
              </span>
              <button
                type="button"
                onClick={() => adjustPeople(1)}
                aria-label="Tăng số người"
                className="w-9 h-9 rounded-xl bg-white border border-[#E6D0B7] flex items-center justify-center text-[#4A3121] hover:bg-[#FFF0DF] active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onShopThisDay}
                className="flex-1 cozy-btn-primary py-3 px-4 font-display font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Đi chợ ngày này</span>
              </button>

              {selectedDateISO !== todayISO && (
                <button
                  type="button"
                  onClick={onJumpToday}
                  className="cozy-btn-cream py-3 px-4 font-display font-extrabold text-sm cursor-pointer"
                >
                  Về hôm nay
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mascot Card on Mobile / Single Column */}
        {!isDesktopWide && (
          <CreamieMascotCard
            fishTreats={fishTreats}
            onFeedTreat={onFeedTreat}
            kitchenTheme={kitchenTheme}
            onChangeTheme={onChangeTheme}
          />
        )}

        {/* Collapsible Portion & Diet Customizer */}
        <PortionCustomizer prefs={prefs} onChangePrefs={onChangePrefs} />

        {/* Detailed Dish Breakdown Cards (Matches Video 00:08 - 00:11!) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display font-extrabold text-lg text-[#3F2818]">
              Chi tiết món & nguyên liệu ({prefs.peopleCount} người)
            </h3>
            <span className="text-xs font-bold text-[#8E6A4E]">
              Chạm món để xem bước nấu
            </span>
          </div>

          {currentSummary.activeRecipes.map(({ slot, label, recipe }) => {
            const stats = getDishScaledStats(recipe, prefs);
            return (
              <div
                key={`${slot}-${recipe.id}`}
                className="cozy-card overflow-hidden"
              >
                {/* Dish Visual Showcase Banner */}
                <button
                  type="button"
                  onClick={() => onOpenRecipe(recipe, slot)}
                  className="w-full bg-gradient-to-b from-[#FFF8EE] to-[#FCEFD9] p-5 flex items-center justify-center relative group cursor-pointer"
                >
                  <img
                    src={recipe.image.replace('.jpg', '.png')}
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement;
                      if (!img.src.endsWith(recipe.image)) img.src = recipe.image;
                    }}
                    alt={recipe.name}
                    className="w-48 h-48 object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_10px_14px_rgba(72,39,14,0.22)]"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 border border-[#E6CEB2] text-[11px] font-extrabold text-[#7E563B]">
                    Xem cách nấu →
                  </span>
                </button>

                {/* Metadata & Scaled Ingredient Rows */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#8B684D]">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>{label}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="w-3 h-3" />
                        {recipe.prepMinutes} phút
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Flame className="w-3 h-3" />
                        {stats.kcalPerPerson} kcal/người
                      </span>
                    </div>
                    <span className="font-display font-extrabold text-lg text-[#E24826]">
                      {formatVND(stats.totalPrice)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <h4
                      onClick={() => onOpenRecipe(recipe, slot)}
                      className="font-display font-extrabold text-xl text-[#3B2415] hover:text-[#DF4A28] cursor-pointer"
                    >
                      {recipe.name}
                    </h4>
                    <button
                      type="button"
                      onClick={() => onSwapSlotDish(slot)}
                      className="px-2.5 py-1 rounded-xl bg-[#FFF4E6] border border-[#E7CEB2] text-xs font-extrabold text-[#7C5336] hover:bg-[#FFE9D0] flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3 text-[#E24826]" />
                      <span>Đổi món</span>
                    </button>
                  </div>

                  {/* Ingredient List */}
                  <div className="divide-y divide-[#F1E4D3] pt-1">
                    {stats.scaledIngredients.map((ing, idx) => (
                      <div
                        key={idx}
                        className="py-2 flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2 font-bold text-[#523725]">
                          <span className="text-base">{ing.emoji}</span>
                          <span>{ing.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-[#3B2415]">
                            {ing.amount} {ing.unit}
                          </span>
                          <span className="text-xs font-bold text-[#8E6C51] w-16 text-right">
                            {formatVND(ing.price)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
