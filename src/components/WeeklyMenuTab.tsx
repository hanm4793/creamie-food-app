import React from 'react';
import { CalendarDays, ShoppingBag, Sparkles } from 'lucide-react';
import {
  addDaysISO,
  calculateMealSummary,
  formatVietnameseDateHeader,
  formatVND,
  formatVNDOrPending,
} from '../utils/mealEngine';
import type { MealCourses, PortionPreferences } from '../types';

interface DayResolvedPlan {
  dateISO: string;
  lunch: MealCourses;
  dinner: MealCourses;
}

interface WeeklyMenuTabProps {
  todayISO: string;
  selectedDateISO: string;
  weekPlans: DayResolvedPlan[];
  prefs: PortionPreferences;
  onSelectDayMeal: (dateISO: string, mealType: 'lunch' | 'dinner') => void;
  onShopWholeWeek: () => void;
  onRandomizeWeek: () => void;
}

export const WeeklyMenuTab: React.FC<WeeklyMenuTabProps> = ({
  todayISO,
  selectedDateISO,
  weekPlans,
  prefs,
  onSelectDayMeal,
  onShopWholeWeek,
  onRandomizeWeek,
}) => {
  // Tổng tuần chỉ cộng các bữa đã đủ giá; bữa thiếu giá làm tổng thành "chưa có ước tính".
  const weekTotals = weekPlans.reduce(
    (acc, day) => {
      const l = calculateMealSummary(day.lunch, prefs);
      const d = calculateMealSummary(day.dinner, prefs);
      if (l.totalCost === null || d.totalCost === null) acc.costComplete = false;
      else acc.cost += l.totalCost + d.totalCost;
      if (l.kcalPerPerson === null || d.kcalPerPerson === null) acc.kcalComplete = false;
      else acc.kcalPerPerson += l.kcalPerPerson + d.kcalPerPerson;
      return acc;
    },
    { cost: 0, costComplete: true, kcalPerPerson: 0, kcalComplete: true }
  );

  const firstHeader = formatVietnameseDateHeader(todayISO, todayISO);
  const lastHeader = formatVietnameseDateHeader(addDaysISO(todayISO, 6), todayISO);

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="cozy-card p-4 bg-gradient-to-r from-[#FFF6E9] to-[#FFEFE3]">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/85 border border-[#EAD0B3] text-xs font-extrabold text-[#C94726] mb-1">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Thực đơn 7 ngày ({firstHeader.title} → {lastHeader.title})</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl text-[#3E2717]">
              Lịch Mâm Cơm Bếp Mèo 🐾
            </h2>
            <p className="text-xs font-bold text-[#7C5A40] mt-0.5">
              Dự chi cả tuần ({prefs.peopleCount} người):{' '}
              <span className="font-extrabold text-[#E24826] text-sm">
                {weekTotals.costComplete ? formatVND(weekTotals.cost) : 'chưa có ước tính'}
              </span>{' '}
              · TB {weekTotals.kcalComplete ? `${Math.round(weekTotals.kcalPerPerson / 7).toLocaleString('vi-VN')} kcal/người/ngày` : 'chưa đủ dữ liệu kcal'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onRandomizeWeek}
              className="cozy-btn-cream px-3.5 py-2 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E34D2C]" />
              <span>Xoay mới cả tuần</span>
            </button>
            <button
              type="button"
              onClick={onShopWholeWeek}
              className="cozy-btn-primary px-3.5 py-2 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Đi chợ 7 ngày</span>
            </button>
          </div>
        </div>
      </div>

      {/* 7-Day Cozy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {weekPlans.map((day) => {
          const header = formatVietnameseDateHeader(day.dateISO, todayISO);
          const lunchSum = calculateMealSummary(day.lunch, prefs);
          const dinnerSum = calculateMealSummary(day.dinner, prefs);
          const dayCost =
            lunchSum.totalCost !== null && dinnerSum.totalCost !== null
              ? lunchSum.totalCost + dinnerSum.totalCost
              : null;
          const isSelected = day.dateISO === selectedDateISO;

          return (
            <div
              key={day.dateISO}
              className={`cozy-card p-4 transition ${
                isSelected ? 'ring-3 ring-[#EC4E2A]/45 border-[#EC4E2A]' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#EFE1CF]">
                <div>
                  <div className="font-display font-extrabold text-lg text-[#3E2717]">
                    {header.title}
                  </div>
                  <div className="text-[11px] font-extrabold text-[#9A7456]">
                    {header.relative}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display font-extrabold text-base text-[#E24826]">
                    {formatVNDOrPending(dayCost)}
                  </div>
                  <div className="text-[11px] font-bold text-[#8B684E]">
                    {lunchSum.kcalPerPerson === null || dinnerSum.kcalPerPerson === null
                      ? 'chưa đủ dữ liệu'
                      : (lunchSum.kcalPerPerson + dinnerSum.kcalPerPerson).toLocaleString('vi-VN')}{' '}
                    kcal/người
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                {/* Lunch Mini Card */}
                <button
                  type="button"
                  onClick={() => onSelectDayMeal(day.dateISO, 'lunch')}
                  className="text-left rounded-2xl bg-[#FFF8EE] hover:bg-[#FFF0DD] border border-[#EAD3B7] p-2.5 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-extrabold text-[#D04928]">
                      ☀️ Bữa trưa
                    </span>
                    <span className="text-[11px] font-bold text-[#89664B]">
                      {formatVNDOrPending(lunchSum.totalCost)}
                    </span>
                  </div>
                  <div className="flex -space-x-2 mb-1.5">
                    {lunchSum.activeRecipes.slice(0, 4).map(({ slot, recipe }) => (
                      <img
                        key={slot}
                        src={recipe.image.replace('.jpg', '.png')}
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement;
                          if (!img.src.endsWith(recipe.image))
                            img.src = recipe.image;
                        }}
                        alt={recipe.name}
                        className="w-9 h-9 rounded-full bg-[#FFF8EE] border-2 border-white object-contain shadow-xs"
                      />
                    ))}
                  </div>
                  <p className="text-xs font-extrabold text-[#472F1E] truncate">
                    {lunchSum.activeRecipes[0]?.recipe.name}
                  </p>
                  <p className="text-[11px] font-semibold text-[#876449] truncate">
                    + {lunchSum.activeRecipes[1]?.recipe.name}
                  </p>
                </button>

                {/* Dinner Mini Card */}
                <button
                  type="button"
                  onClick={() => onSelectDayMeal(day.dateISO, 'dinner')}
                  className="text-left rounded-2xl bg-[#FFF8EE] hover:bg-[#FFF0DD] border border-[#EAD3B7] p-2.5 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-extrabold text-[#734A9E]">
                      🌙 Bữa tối
                    </span>
                    <span className="text-[11px] font-bold text-[#89664B]">
                      {formatVNDOrPending(dinnerSum.totalCost)}
                    </span>
                  </div>
                  <div className="flex -space-x-2 mb-1.5">
                    {dinnerSum.activeRecipes.slice(0, 4).map(({ slot, recipe }) => (
                      <img
                        key={slot}
                        src={recipe.image.replace('.jpg', '.png')}
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement;
                          if (!img.src.endsWith(recipe.image))
                            img.src = recipe.image;
                        }}
                        alt={recipe.name}
                        className="w-9 h-9 rounded-full bg-[#FFF8EE] border-2 border-white object-contain shadow-xs"
                      />
                    ))}
                  </div>
                  <p className="text-xs font-extrabold text-[#472F1E] truncate">
                    {dinnerSum.activeRecipes[0]?.recipe.name}
                  </p>
                  <p className="text-[11px] font-semibold text-[#876449] truncate">
                    + {dinnerSum.activeRecipes[1]?.recipe.name}
                  </p>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
