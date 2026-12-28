import React, { useEffect, useState } from 'react';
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
import { ChoeTrayPanel, roleLabelOf } from './ChoeTrayPanel';
import type { ChoeTray, DishCount } from '../utils/choeTrayStore';
import { PortionCustomizer } from './PortionCustomizer';
import { RICE_OPTIONS } from '../data/dietModes';
import { RECIPE_MAP } from '../data/recipes';
import {
  calculateMealSummary,
  formatVietnameseDateHeader,
  formatVND,
  formatVNDOrPending,
  getDishScaledStats,
} from '../utils/mealEngine';
import type {
  MealCourses,
  PortionPreferences,
  Recipe,
} from '../types';

/** Mâm tối V3 (2–4 món): chỉ truyền khi đang ở bữa tối. */
export interface ChoeDinnerView {
  tray: ChoeTray;
  onRerollTray: () => void;
  onToggleLock: (dishId: string) => void;
  onRerollDish: (dishId: string) => void;
  onChangeCount: (count: DishCount) => void;
  onChangeMode: (mode: ChoeTray['mode']) => void;
  onChangePeople: (people: number) => void;
  onOpenRecipe: (recipe: Recipe, dishId: string) => void;
}

interface TodayTabProps {
  choe?: ChoeDinnerView;
  selectedDateISO: string;
  todayISO: string;
  mealType: 'lunch' | 'dinner';
  lunchCourses: MealCourses;
  dinnerCourses: MealCourses;
  prefs: PortionPreferences;
  isDesktopWide: boolean;
  onStepDate: (delta: number) => void;
  onJumpToday: () => void;
  onChangeMealType: (type: 'lunch' | 'dinner') => void;
  onChangePrefs: (next: PortionPreferences) => void;
  onOpenRecipe: (recipe: Recipe, slot?: keyof MealCourses) => void;
  onSwapSlotDish: (slot: keyof MealCourses) => void;
  onShuffleTray: () => void;
  onShopThisDay: () => void;
  onShopThisMeal: () => void;
}

type ChoeStatus = 'idle' | 'generating' | 'success' | 'no-match';

const CHOE_STATUS_TEXT: Record<ChoeStatus, { title: string; body: string }> = {
  idle: { title: 'Đổi món nào!', body: 'Bấm nút bên dưới để Chóe chọn mâm tối nay.' },
  generating: { title: 'Chóe đang chọn món…', body: 'Chờ Chóe xíu nhé.' },
  success: { title: 'Mâm xong rồi nè!', body: 'Chạm vào món để xem cách nấu và nguyên liệu.' },
  'no-match': {
    title: 'Chóe chưa tìm được mâm phù hợp',
    body: 'Chóe chưa tìm được mâm phù hợp, thử đổi tùy chọn nhé!',
  },
};

/** Ảnh Chóe theo trạng thái (7 PNG đã gửi). */
const CHOE_IMG: Record<ChoeStatus, { src: string; alt: string }> = {
  idle: { src: '/assets/mascot/choe/choe_hello.png', alt: 'Chóe chào bạn' },
  generating: { src: '/assets/mascot/choe/choe_thinking.png', alt: 'Chóe đang suy nghĩ chọn món' },
  success: { src: '/assets/mascot/choe/choe_success.png', alt: 'Chóe dọn mâm xong rồi' },
  'no-match': { src: '/assets/mascot/choe/choe_no_match.png', alt: 'Chóe chưa tìm được mâm phù hợp' },
};

/** Vùng linh vật Chóe theo trạng thái. */
const ChoeZone: React.FC<{ status: ChoeStatus }> = ({ status }) => {
  const text = CHOE_STATUS_TEXT[status];
  const img = CHOE_IMG[status];
  return (
    <div
      className="cozy-card-soft flex items-center gap-3 p-3"
      role="status"
      aria-live="polite"
      data-testid="choe-zone"
      data-state={status}
    >
      <img
        src={img.src}
        alt={img.alt}
        width={64}
        height={64}
        loading="lazy"
        className={`shrink-0 w-16 h-16 object-contain ${status === 'generating' ? 'animate-choe-pulse' : ''}`}
      />
      <div className="min-w-0">
        <p className="font-display font-extrabold text-base text-[#50333D] leading-tight">{text.title}</p>
        <p className="text-xs font-bold text-[#8A5E6B] mt-0.5 leading-snug">{text.body}</p>
      </div>
    </div>
  );
};

export const TodayTab: React.FC<TodayTabProps> = ({
  choe,
  selectedDateISO,
  todayISO,
  mealType,
  lunchCourses,
  dinnerCourses,
  prefs,
  isDesktopWide,
  onStepDate,
  onJumpToday,
  onChangeMealType,
  onChangePrefs,
  onOpenRecipe,
  onSwapSlotDish,
  onShuffleTray,
  onShopThisDay,
  onShopThisMeal,
}) => {
  const dateHeader = formatVietnameseDateHeader(selectedDateISO, todayISO);
  const activeCourses = mealType === 'lunch' ? lunchCourses : dinnerCourses;

  // Bữa tối V3 dùng số người riêng của mâm (mặc định 2); bữa trưa dùng prefs như cũ.
  const isChoeDinner = !!choe; // mâm V3 cho cả bữa trưa và bữa tối
  const dinnerPrefs: PortionPreferences = choe ? { ...prefs, peopleCount: choe.tray.people } : prefs;
  const currentPrefs = isChoeDinner ? dinnerPrefs : prefs;

  const lunchSummary = calculateMealSummary(lunchCourses, prefs);
  const dinnerSummary = calculateMealSummary(dinnerCourses, dinnerPrefs);
  const currentSummary = mealType === 'lunch' ? lunchSummary : dinnerSummary;

  const fullDayCost =
    lunchSummary.totalCost !== null && dinnerSummary.totalCost !== null
      ? lunchSummary.totalCost + dinnerSummary.totalCost
      : null;
  const fullDayKcalPerPerson =
    lunchSummary.kcalPerPerson !== null && dinnerSummary.kcalPerPerson !== null
      ? lunchSummary.kcalPerPerson + dinnerSummary.kcalPerPerson
      : null;

  const currentRice =
    RICE_OPTIONS.find((r) => r.id === prefs.riceId) ?? RICE_OPTIONS[0];

  const animationKey = isChoeDinner
    ? `${selectedDateISO}-dinner-v3-${choe!.tray.dishIds.join('-')}`
    : `${selectedDateISO}-${mealType}-${activeCourses.main}-${activeCourses.soup}-${activeCourses.middle}-${activeCourses.side}-${activeCourses.dessert}`;

  const adjustPeople = (delta: number) => {
    if (isChoeDinner) {
      choe!.onChangePeople(Math.min(12, Math.max(1, choe!.tray.people + delta)));
      return;
    }
    const next = Math.min(12, Math.max(1, prefs.peopleCount + delta));
    onChangePrefs({ ...prefs, peopleCount: next });
  };
  const peopleCount = currentPrefs.peopleCount;

  // Trạng thái Chóe: đang chọn (150–300ms) → thành công / không có mâm
  const [choeStatus, setChoeStatus] = useState<ChoeStatus>('idle');
  // Mâm rỗng = không tìm được mâm; mâm có món thì không bao giờ hiện trạng thái không tìm được
  useEffect(() => {
    if (isChoeDinner && choe!.tray.dishIds.length > 0 && choeStatus === 'no-match') setChoeStatus('idle');
  }, [isChoeDinner, choe, choeStatus]);

  const rollChoe = () => {
    if (!choe) return;
    setChoeStatus('generating');
    choe.onRerollTray();
    window.setTimeout(() => setChoeStatus('success'), 250);
  };
  const choeZoneStatus: ChoeStatus =
    isChoeDinner && choe!.tray.dishIds.length === 0 ? 'no-match' : choeStatus === 'no-match' ? 'idle' : choeStatus;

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
            <ChevronLeft className="w-5 h-5 text-[#50333D]" />
          </button>

          <div className="flex-1 cozy-card py-2 px-4 text-center">
            <div className="font-display font-extrabold text-xl text-[#50333D] leading-tight">
              {dateHeader.title}
            </div>
            <div className="text-xs font-extrabold text-[#8A5E6B]">
              {dateHeader.relative}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onStepDate(1)}
            aria-label="Ngày tiếp theo"
            className="cozy-btn-cream w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 text-[#50333D]" />
          </button>
        </div>

        {isChoeDinner && <ChoeZone status={choeZoneStatus} />}

        {/* Interactive Wooden Tray */}
        <MealTrayStage
          animationKey={animationKey}
          activeRecipes={currentSummary.activeRecipes}
          isBrownRice={!!currentRice.isBrownRice}
          onSelectDish={(recipe, slot) => onOpenRecipe(recipe, slot)}
          onShuffleTray={isChoeDinner ? rollChoe : onShuffleTray}
          plates={
            isChoeDinner
              ? choe!.tray.dishIds.flatMap((id) => {
                  const recipe = RECIPE_MAP[id];
                  return recipe
                    ? [{ key: id, recipe, label: '', locked: choe!.tray.locks.includes(id) }]
                    : [];
                })
              : undefined
          }
          onSelectPlate={isChoeDinner ? (recipe, key) => choe!.onOpenRecipe(recipe, key) : undefined}
        />

        {isChoeDinner && (
          <button
            type="button"
            onClick={rollChoe}
            className="cozy-btn-primary w-full py-3.5 px-4 font-display font-extrabold text-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-5 h-5" />
            <span>Tối nay ăn gì nhỉ?</span>
          </button>
        )}

        {/* Bữa trưa / Bữa tối Segmented Toggle */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onChangeMealType('lunch')}
            className={`py-3 rounded-2xl font-display font-extrabold text-base border-2 transition cursor-pointer ${
              mealType === 'lunch'
                ? 'bg-[#D65376] text-white border-[#8B2948] shadow-[0_4px_0_#8B2948]'
                : 'bg-[#FFFFFF] text-[#50333D] border-[#EBC3CD] hover:bg-[#FCE4EC]'
            }`}
          >
            ☀️ Bữa trưa
          </button>
          <button
            type="button"
            onClick={() => onChangeMealType('dinner')}
            className={`py-3 rounded-2xl font-display font-extrabold text-base border-2 transition cursor-pointer ${
              mealType === 'dinner'
                ? 'bg-[#D65376] text-white border-[#8B2948] shadow-[0_4px_0_#8B2948]'
                : 'bg-[#FFFFFF] text-[#50333D] border-[#EBC3CD] hover:bg-[#FCE4EC]'
            }`}
          >
            🌙 Bữa tối
          </button>
        </div>

      </div>

      {/* RIGHT / BOTTOM COLUMN: Mâm V3 (bữa tối) hoặc 5 món (bữa trưa), giá & kcal, số người, tùy chọn nâng cao */}
      <div className={isDesktopWide ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
        {isChoeDinner && (
          <ChoeTrayPanel
            tray={choe!.tray}
            prefs={dinnerPrefs}
            onRerollTray={rollChoe}
            onToggleLock={choe!.onToggleLock}
            onRerollDish={choe!.onRerollDish}
            onChangeCount={choe!.onChangeCount}
            onChangeMode={choe!.onChangeMode}
            onOpenRecipe={choe!.onOpenRecipe}
          />
        )}

        {/* 5-Course Summary Card + Total Cost + People Stepper */}
        <div className="cozy-card p-4 space-y-4">
          {/* 5 Course Rows (bữa trưa V1; bữa tối V3 hiển thị thẻ món bên trái) */}
          {!isChoeDinner && <div className="divide-y divide-[#F3D9E0]">
            {currentSummary.activeRecipes.map(({ slot, label, recipe }) => (
              <div
                key={slot}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
              >
                <div className="flex items-baseline gap-2.5 min-w-0 flex-1">
                  <span className="w-20 shrink-0 text-xs font-bold text-[#8A5E6B]">
                    {label}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenRecipe(recipe, slot)}
                    className="text-left font-display font-extrabold text-[16.5px] leading-snug text-[#50333D] hover:text-[#D65376] cursor-pointer"
                  >
                    {recipe.name}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onSwapSlotDish(slot)}
                  title={`Đổi ${label.toLowerCase()} khác`}
                  className="shrink-0 p-1.5 rounded-xl bg-[#FCE4EC] border border-[#EBC3CD] text-[#8A5E6B] hover:text-[#D65376] hover:bg-[#FCE4EC] transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>}

          {/* Dynamic Price & Kcal Summary (Matches Video 00:07 - 00:10) */}
          <div className="pt-3 border-t-2 border-dashed border-[#F3D9E0]">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-display font-extrabold text-lg text-[#D65376]">
                {formatVNDOrPending(currentSummary.totalCost)}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FCE4EC] border border-[#ECCFB1] text-xs font-extrabold text-[#8A5E6B]">
                {peopleCount} người · {mealType === 'lunch' ? 'Bữa trưa' : 'Bữa tối'}
              </span>
            </div>
            <p className="text-xs sm:text-[13px] font-bold text-[#8A5E6B] mt-1 leading-relaxed">
              Mỗi người khoảng{' '}
              <span className="font-extrabold text-[#50333D]">
                {formatVNDOrPending(currentSummary.costPerPerson)}
              </span>
              ,{' '}
              <span className="font-extrabold text-[#50333D]">
                {currentSummary.kcalPerPerson === null ? 'chưa đủ dữ liệu kcal' : `${currentSummary.kcalPerPerson.toLocaleString('vi-VN')} kcal`}
              </span>
              . Cả ngày hai bữa:{' '}
              <span className="font-extrabold text-[#50333D]">
                {formatVNDOrPending(fullDayCost)}
              </span>
              , mỗi người{' '}
              <span className="font-extrabold text-[#50333D]">
                {fullDayKcalPerPerson === null ? 'chưa đủ dữ liệu' : `${fullDayKcalPerPerson.toLocaleString('vi-VN')} kcal`}
              </span>
              .
            </p>
          </div>

          {/* People Counter + Shop This Day + Back to Today */}
          <div className="space-y-2.5">
            <div className="inline-flex items-center rounded-2xl bg-[#FCE4EC] border-2 border-[#EBC3CD] p-1">
              <button
                type="button"
                onClick={() => adjustPeople(-1)}
                aria-label="Giảm số người"
                className="w-9 h-9 rounded-xl bg-white border border-[#EBC3CD] flex items-center justify-center text-[#50333D] hover:bg-[#FCE4EC] active:scale-95 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 font-display font-extrabold text-base text-[#50333D] min-w-[96px] text-center">
                {peopleCount} người
              </span>
              <button
                type="button"
                onClick={() => adjustPeople(1)}
                aria-label="Tăng số người"
                className="w-9 h-9 rounded-xl bg-white border border-[#EBC3CD] flex items-center justify-center text-[#50333D] hover:bg-[#FCE4EC] active:scale-95 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onShopThisMeal}
                className="cozy-btn-cream py-3 px-3 font-display font-extrabold text-sm cursor-pointer"
              >
                Đi chợ bữa này
              </button>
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

        {/* Tùy chọn nâng cao: thu gọn mặc định, không nằm trong luồng chính */}
        <PortionCustomizer
          prefs={prefs}
          onChangePrefs={onChangePrefs}
          note={
            isChoeDinner
              ? 'Mâm tối (V3) hiện chỉ áp dụng số người; chế độ ăn và độ rau chưa tác động tới mâm này.'
              : undefined
          }
        />

        {/* Chi tiết món & nguyên liệu: chỉ hiển thị cho bữa trưa; bữa tối xem trong trang món */}
        {!isChoeDinner && <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display font-extrabold text-lg text-[#50333D]">
              Chi tiết món & nguyên liệu ({peopleCount} người)
            </h3>
            <span className="text-xs font-bold text-[#8A5E6B]">
              Chạm món để xem bước nấu
            </span>
          </div>

          {currentSummary.activeRecipes.map(({ slot, label, recipe }) => {
            const stats = getDishScaledStats(recipe, currentPrefs);
            return (
              <div
                key={`${slot}-${recipe.id}`}
                className="cozy-card overflow-hidden"
              >
                {/* Dish Visual Showcase Banner */}
                <button
                  type="button"
                  onClick={() => onOpenRecipe(recipe, slot)}
                  className="w-full bg-gradient-to-b from-[#FCE4EC] to-[#FCEFD9] p-5 flex items-center justify-center relative group cursor-pointer"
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
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 border border-[#EBC3CD] text-[11px] font-extrabold text-[#7E563B]">
                    Xem cách nấu →
                  </span>
                </button>

                {/* Metadata & Scaled Ingredient Rows */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#8A5E6B]">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>{isChoeDinner ? roleLabelOf(recipe.id) : label}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="w-3 h-3" />
                        {recipe.prepMinutes} phút
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Flame className="w-3 h-3" />
                        {stats.kcalPerPerson === null ? 'chưa có kcal' : `${stats.kcalPerPerson} kcal/người`}
                      </span>
                    </div>
                    <span className="font-display font-extrabold text-lg text-[#D65376]">
                      {formatVNDOrPending(stats.totalPrice)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <h4
                      onClick={() => onOpenRecipe(recipe, slot)}
                      className="font-display font-extrabold text-xl text-[#50333D] hover:text-[#DF4A28] cursor-pointer"
                    >
                      {recipe.name}
                    </h4>
                    <button
                      type="button"
                      onClick={() => onSwapSlotDish(slot)}
                      className="px-2.5 py-1 rounded-xl bg-[#FCE4EC] border border-[#EBC3CD] text-xs font-extrabold text-[#7C5336] hover:bg-[#FFE9D0] flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3 text-[#D65376]" />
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
                </div>
              </div>
            );
          })}
        </div>}
      </div>
    </div>
  );
};
