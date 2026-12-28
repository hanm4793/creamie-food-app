import React, { useState } from 'react';
import { Check, ChevronDown, Clock, Lock, RefreshCw, Unlock, Minus, Plus } from 'lucide-react';
import { ChoeMascot, type ChoeMood } from './ChoeMascot';
import { ROLE_LABEL, FLAVOR_LABEL } from '../data/mealTags';
import {
  COMPLEXITY_LABEL,
  totalMinutes,
  type Complexity,
  type MealSetup,
  type PoolDish,
} from '../utils/randomMeal';
import type { Recipe } from '../types';

interface HomeScreenProps {
  people: number;
  setup: MealSetup;
  combo: PoolDish[] | null;
  mood: ChoeMood;
  lockedIds: string[];
  confirmed: boolean;
  onPeopleChange: (n: number) => void;
  onSetupChange: (patch: Partial<MealSetup>) => void;
  onStart: () => void;
  onRerollAll: () => void;
  onSwapOne: (id: string) => void;
  onToggleLock: (id: string) => void;
  onConfirm: () => void;
  onOpenDetail: (recipe: Recipe) => void;
}

const DishCard: React.FC<{
  dish: PoolDish;
  index: number;
  locked: boolean;
  onToggleLock: () => void;
  onSwap: () => void;
  onOpen: () => void;
}> = ({ dish, index, locked, onToggleLock, onSwap, onOpen }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const roles = dish.tags.roles.map((r) => ROLE_LABEL[r]).join(' · ');
  return (
    <article
      className="animate-choe-in overflow-hidden rounded-[22px] border-2 border-[#D9A0AC] bg-[#FCE4EC] shadow-[0_4px_0_#E9BFC9] sm:block"
      style={{ animationDelay: `${index * 140}ms` }}
    >
      <div className="flex">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-stretch text-left sm:block sm:w-full" aria-label={`Xem chi tiết ${dish.recipe.name}`}>
        <div className="relative aspect-square w-28 shrink-0 bg-[#FFF7F5] sm:aspect-square sm:w-full">
          {!imgFailed && dish.recipe.image ? (
            <img
              src={dish.recipe.image}
              alt={dish.recipe.name}
              className="h-full w-full object-cover"
              onError={() => setImgFailed(true)}
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-5xl" aria-hidden>
              🍲
            </div>
          )}
          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#8B2948]">
            {roles}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-3 sm:block sm:pt-3">
          <h3 className="font-display text-lg font-bold leading-tight text-[#50333D]">{dish.recipe.name}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#7A5A66]">
            <span className="inline-flex items-center gap-1">
              <Clock size={13} aria-hidden /> {dish.recipe.prepMinutes} phút
            </span>
            <span className="rounded-full bg-white/70 px-2 py-0.5">{FLAVOR_LABEL[dish.tags.flavor]}</span>
          </div>
        </div>
      </button>
      <div className="flex w-32 shrink-0 flex-col justify-center gap-2 p-2.5 sm:grid sm:w-auto sm:grid-cols-2 sm:px-3.5 sm:pb-3.5 sm:pt-3">
        <button
          type="button"
          onClick={onToggleLock}
          aria-pressed={locked}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border-2 text-sm font-bold transition-colors duration-200 ${
            locked
              ? 'border-[#D65376] bg-[#D65376] text-white'
              : 'border-[#D9A0AC] bg-white text-[#8B2948]'
          }`}
        >
          {locked ? <Lock size={16} aria-hidden /> : <Unlock size={16} aria-hidden />}
          {locked ? 'Đã khóa' : 'Khóa món'}
        </button>
        <button
          type="button"
          onClick={onSwap}
          disabled={locked}
          className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border-2 border-[#D9A0AC] bg-white text-sm font-bold text-[#8B2948] transition-colors duration-200 disabled:opacity-40"
        >
          <RefreshCw size={16} aria-hidden /> Đổi món
        </button>
      </div>
      </div>
    </article>
  );
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  people,
  setup,
  combo,
  mood,
  lockedIds,
  confirmed,
  onPeopleChange,
  onSetupChange,
  onStart,
  onRerollAll,
  onSwapOne,
  onToggleLock,
  onConfirm,
  onOpenDetail,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const hasMeal = combo !== null && combo.length > 0;
  const minutes = hasMeal ? totalMinutes(combo!) : 0;

  return (
    <div className="space-y-5 pb-28">
      <header className="flex items-start justify-between gap-3 pt-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D65376]">Ăn ngon · Sống vui · Cùng Chóe</p>
          <h1 className="font-display text-3xl font-extrabold leading-none text-[#8B2948]">Bữa Tối Của Chóe</h1>
        </div>
      </header>

      <section className="rounded-[24px] border-2 border-[#D9A0AC] bg-white px-4 py-4 shadow-[0_4px_0_#F2D5DC]">
        <ChoeMascot mood={mood} />
      </section>

      <section className="rounded-[24px] border-2 border-[#D9A0AC] bg-[#FCE4EC] p-4 shadow-[0_4px_0_#E9BFC9]">
        <h2 className="font-display text-2xl font-bold text-[#8B2948]">Tối nay ăn gì nhỉ?</h2>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-full bg-white px-1.5 py-1 text-sm font-bold text-[#50333D]">
            <button
              type="button"
              aria-label="Giảm số người"
              onClick={() => onPeopleChange(Math.max(1, people - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#8B2948] hover:bg-[#FCE4EC]"
            >
              <Minus size={16} />
            </button>
            <span className="min-w-[4.5rem] text-center">{people} người ăn</span>
            <button
              type="button"
              aria-label="Tăng số người"
              onClick={() => onPeopleChange(Math.min(12, people + 1))}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#8B2948] hover:bg-[#FCE4EC]"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="flex rounded-full bg-white p-1" role="group" aria-label="Độ phức tạp">
            {(Object.keys(COMPLEXITY_LABEL) as Complexity[]).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={setup.complexity === c}
                onClick={() => onSetupChange({ complexity: c })}
                className={`min-h-[36px] rounded-full px-3 text-sm font-bold transition-colors duration-200 ${
                  setup.complexity === c ? 'bg-[#D65376] text-white' : 'text-[#8B2948]'
                }`}
              >
                {COMPLEXITY_LABEL[c]}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          className="mt-3 flex min-h-[44px] items-center gap-1 text-sm font-bold text-[#8B2948]"
        >
          <ChevronDown size={16} className={`transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`} />
          Tùy chọn nâng cao
        </button>
        {showAdvanced && (
          <div className="mt-2 space-y-3 rounded-2xl bg-white/80 p-3 text-sm font-semibold text-[#50333D]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-20">Số món</span>
              {([2, 3, 4] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={setup.dishCount === n}
                  onClick={() => onSetupChange({ dishCount: n })}
                  className={`min-h-[36px] min-w-[44px] rounded-full border-2 px-3 font-bold ${
                    setup.dishCount === n ? 'border-[#D65376] bg-[#D65376] text-white' : 'border-[#D9A0AC] bg-white text-[#8B2948]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={setup.vegan}
                onChange={(e) => onSetupChange({ vegan: e.target.checked })}
                className="h-5 w-5 accent-[#D65376]"
              />
              Chỉ món chay
            </label>
          </div>
        )}

        <button
          type="button"
          onClick={onStart}
          disabled={mood === 'thinking'}
          className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#8B2948] px-5 font-display text-lg font-bold text-white shadow-[0_4px_0_#5E1B31] transition-transform duration-150 active:translate-y-0.5 disabled:opacity-60"
        >
          {hasMeal ? 'Gợi ý lại từ đầu' : 'Bắt đầu gợi ý ✨'}
        </button>
      </section>

      {hasMeal && combo && (
        <section className="space-y-3" aria-live="polite">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-2xl font-bold text-[#8B2948]">Mâm cơm hôm nay</h2>
            <span className="text-xs font-bold text-[#7A5A66]">Tổng {minutes} phút</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {combo.map((dish, i) => (
              <DishCard
                key={dish.recipe.id}
                dish={dish}
                index={i}
                locked={lockedIds.includes(dish.recipe.id)}
                onToggleLock={() => onToggleLock(dish.recipe.id)}
                onSwap={() => onSwapOne(dish.recipe.id)}
                onOpen={() => onOpenDetail(dish.recipe)}
              />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onRerollAll}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#D65376] bg-white font-bold text-[#8B2948]"
            >
              <RefreshCw size={16} aria-hidden /> Đổi cả mâm
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={confirmed}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#D65376] font-bold text-white disabled:bg-[#D9A0AC]"
            >
              <Check size={16} aria-hidden /> {confirmed ? 'Đã chốt bữa này' : 'Chốt bữa này'}
            </button>
          </div>
        </section>
      )}

      {!hasMeal && mood === 'empty' && (
        <p className="rounded-2xl border border-dashed border-[#D9A0AC] p-4 text-center text-sm font-semibold text-[#7A5A66]">
          Thử đổi số món hoặc độ phức tạp nhé.
        </p>
      )}
    </div>
  );
};
