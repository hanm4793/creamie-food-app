import React from 'react';
import { CalendarDays, Clock, ShoppingBag, Sparkles } from 'lucide-react';
import { addDaysISO, formatVietnameseDateHeader, formatVND } from '../utils/mealEngine';
import type { Recipe } from '../types';
import type { summarizeRecipes } from '../utils/mealEngine';

export type MealSummaryView = ReturnType<typeof summarizeRecipes>;

/** Một bữa của một ngày, đọc từ đúng mâm (món thật, headcount và trạng thái hợp lệ của bữa đó). */
export interface WeekMealView {
  dateISO: string;
  meal: 'lunch' | 'dinner';
  recipes: Recipe[];
  people: number;
  dishCount: number;
  valid: boolean;
  notice?: string;
  summary: MealSummaryView;
}

export interface WeekDayView {
  dateISO: string;
  lunch: WeekMealView;
  dinner: WeekMealView;
}

interface WeeklyMenuTabProps {
  todayISO: string;
  selectedDateISO: string;
  weekDays: WeekDayView[];
  onSelectDayMeal: (dateISO: string, mealType: 'lunch' | 'dinner') => void;
  onShopWholeWeek: () => void;
  onRandomizeWeek: () => void;
}

const money = (v: number | null) => (v === null ? '—' : formatVND(v));

const MEAL_LABEL: Record<'lunch' | 'dinner', { text: string; tone: string }> = {
  lunch: { text: '☀️ Bữa trưa', tone: 'text-[#D04928]' },
  dinner: { text: '🌙 Bữa tối', tone: 'text-[#734A9E]' },
};

const MealMiniCard: React.FC<{ view: WeekMealView; onOpen: () => void }> = ({ view, onOpen }) => {
  const tone = MEAL_LABEL[view.meal].tone;
  const { summary } = view;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Mở ${MEAL_LABEL[view.meal].text} ${view.dateISO}`}
      className="text-left rounded-2xl bg-[#FCE4EC] hover:bg-[#F9D8E2] border border-[#EBC3CD] p-2.5 transition cursor-pointer flex flex-col gap-1.5 min-w-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-extrabold ${tone}`}>{MEAL_LABEL[view.meal].text}</span>
        <span className="text-[11px] font-bold text-[#8A5E6B] whitespace-nowrap">{view.people} người</span>
      </div>
      <div className="flex -space-x-2">
        {view.recipes.map((r) => (
          <img
            key={r.id}
            src={r.image.replace('.jpg', '.png')}
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              if (!img.src.endsWith(r.image)) img.src = r.image;
            }}
            alt=""
            className="w-9 h-9 rounded-full bg-[#FCE4EC] border-2 border-white object-contain shadow-xs"
          />
        ))}
      </div>
      {view.recipes.length > 0 ? (
        <ul className="space-y-0.5">
          {view.recipes.map((r) => (
            <li key={r.id} className="text-xs font-extrabold text-[#50333D] leading-snug break-words">
              {r.name}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs font-bold text-[#8A5E6B]">Chưa có mâm</p>
      )}
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#8A5E6B] mt-auto pt-1 border-t border-[#EBC3CD]/60">
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <Clock className="w-3 h-3" />
          {view.recipes.length > 0 ? `${summary.minutes} phút` : '—'}
        </span>
        <span className="whitespace-nowrap">{money(summary.totalCost)}</span>
        <span
          className={`whitespace-nowrap font-extrabold ${view.valid ? 'text-[#4F8A48]' : 'text-[#B83E62]'}`}
          data-testid="week-meal-status"
          data-valid={view.valid ? 'true' : 'false'}
        >
          {view.valid ? '✓ hợp lệ' : '⚠ chưa hợp lệ'}
        </span>
      </div>
    </button>
  );
};

export const WeeklyMenuTab: React.FC<WeeklyMenuTabProps> = ({
  todayISO,
  selectedDateISO,
  weekDays,
  onSelectDayMeal,
  onShopWholeWeek,
  onRandomizeWeek,
}) => {
  // Tổng tuần: cộng từng bữa theo headcount của chính mâm đó; thiếu giá ở bữa nào thì tổng "—".
  const allMeals = weekDays.flatMap((d) => [d.lunch, d.dinner]);
  let cost = 0;
  let costComplete = true;
  let kcal = 0;
  let kcalComplete = true;
  for (const m of allMeals) {
    if (m.summary.totalCost === null) costComplete = false;
    else cost += m.summary.totalCost;
    if (m.summary.kcalPerPerson === null) kcalComplete = false;
    else kcal += m.summary.kcalPerPerson;
  }
  const peopleSet = Array.from(new Set(allMeals.map((m) => m.people))).sort((a, b) => a - b);
  const peopleLabel =
    peopleSet.length === 0
      ? ''
      : peopleSet.length === 1
      ? `${peopleSet[0]} người`
      : `${peopleSet[0]}–${peopleSet[peopleSet.length - 1]} người, theo từng mâm`;
  const invalidCount = allMeals.filter((m) => !m.valid).length;

  const firstHeader = formatVietnameseDateHeader(todayISO, todayISO);
  const lastHeader = formatVietnameseDateHeader(addDaysISO(todayISO, 6), todayISO);

  return (
    <div className="space-y-4">
      <div className="cozy-card p-4 bg-gradient-to-r from-[#FCE4EC] to-[#FFEFE3]">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/85 border border-[#EAD0B3] text-xs font-extrabold text-[#B83E62] mb-1">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Thực đơn 7 ngày ({firstHeader.title} → {lastHeader.title})</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl text-[#50333D]">Thực đơn tuần</h2>
            <p className="text-xs font-bold text-[#8A5E6B] mt-0.5 flex flex-wrap gap-x-2">
              <span>
                Dự chi cả tuần{peopleLabel ? ` (${peopleLabel})` : ''}:{' '}
                <span className="font-extrabold text-[#D65376] text-sm">{costComplete ? formatVND(cost) : '—'}</span>
              </span>
              <span>
                · TB{' '}
                {kcalComplete ? `${Math.round(kcal / 7).toLocaleString('vi-VN')} kcal/người/ngày` : '— kcal'}
              </span>
              {invalidCount > 0 && <span className="text-[#B83E62]">· {invalidCount} bữa chưa hợp lệ</span>}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onRandomizeWeek}
              className="cozy-btn-cream px-3.5 py-2 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D65376]" />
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {weekDays.map((day) => {
          const header = formatVietnameseDateHeader(day.dateISO, todayISO);
          const dayCost =
            day.lunch.summary.totalCost !== null && day.dinner.summary.totalCost !== null
              ? day.lunch.summary.totalCost + day.dinner.summary.totalCost
              : null;
          const isSelected = day.dateISO === selectedDateISO;
          return (
            <div
              key={day.dateISO}
              className={`cozy-card p-4 transition ${isSelected ? 'ring-3 ring-[#D65376]/45 border-[#D65376]' : ''}`}
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#F3D9E0]">
                <div>
                  <div className="font-display font-extrabold text-lg text-[#50333D]">{header.title}</div>
                  <div className="text-[11px] font-extrabold text-[#8A5E6B]">{header.relative}</div>
                </div>
                <div className="text-right">
                  <div className="font-display font-extrabold text-base text-[#D65376]">{money(dayCost)}</div>
                  <div className="text-[11px] font-bold text-[#8A5E6B]">
                    {day.lunch.people === day.dinner.people
                      ? `${day.lunch.people} người`
                      : `trưa ${day.lunch.people} · tối ${day.dinner.people} người`}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                <MealMiniCard view={day.lunch} onOpen={() => onSelectDayMeal(day.dateISO, 'lunch')} />
                <MealMiniCard view={day.dinner} onOpen={() => onSelectDayMeal(day.dateISO, 'dinner')} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
