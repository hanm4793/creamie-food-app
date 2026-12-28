import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { DIET_MODES, MEDICAL_DISCLAIMER, RICE_OPTIONS } from '../data/dietModes';
import { buildPortionSummaryLine, formatVND } from '../utils/mealEngine';
import type {
  DietModeId,
  MainCookingHabit,
  PortionPreferences,
  VeggieLevel,
} from '../types';

interface PortionCustomizerProps {
  prefs: PortionPreferences;
  onChangePrefs: (next: PortionPreferences) => void;
  /** Ghi chú trung thực về phạm vi áp dụng (ví dụ mâm tối V3). */
  note?: string;
}

export const PortionCustomizer: React.FC<PortionCustomizerProps> = ({
  prefs,
  onChangePrefs,
  note,
}) => {
  const [expanded, setExpanded] = useState(false);

  const toggleDietMode = (modeId: DietModeId) => {
    if (modeId === 'normal') {
      onChangePrefs({
        ...prefs,
        dietModes: ['normal'],
        riceId: prefs.riceId === 'gao_lut' ? 'gao_thom' : prefs.riceId,
      });
      return;
    }

    const withoutNormal = prefs.dietModes.filter((m) => m !== 'normal');
    const exists = withoutNormal.includes(modeId);
    const nextModes = exists
      ? withoutNormal.filter((m) => m !== modeId)
      : [...withoutNormal, modeId];

    const finalModes: DietModeId[] =
      nextModes.length === 0 ? ['normal'] : nextModes;

    // Auto-switch to brown rice when Eat Clean or Low Sugar is toggled on
    const shouldSuggestBrownRice =
      !exists && (modeId === 'eat_clean' || modeId === 'low_sugar');

    onChangePrefs({
      ...prefs,
      dietModes: finalModes,
      riceId: shouldSuggestBrownRice ? 'gao_lut' : prefs.riceId,
    });
  };

  const setCookingHabit = (habit: MainCookingHabit) =>
    onChangePrefs({ ...prefs, mainCookingHabit: habit });

  const setVeggieLevel = (level: VeggieLevel) =>
    onChangePrefs({ ...prefs, veggieLevel: level });

  const activeSpecialModes = DIET_MODES.filter(
    (m) => m.id !== 'normal' && prefs.dietModes.includes(m.id)
  );

  return (
    <div className="cozy-card p-4">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="w-full text-left flex items-start justify-between gap-2 cursor-pointer"
      >
        <div>
          <div className="flex items-center gap-1.5 font-display font-extrabold text-base text-[#50333D]">
            {expanded ? (
              <ChevronDown className="w-4 h-4 text-[#D65376]" />
            ) : (
              <ChevronRight className="w-4 h-4 text-[#D65376]" />
            )}
            <span>Tùy chọn nâng cao</span>
          </div>
          <p className="text-xs font-semibold text-[#8A5E6B] mt-0.5 pl-5">
            {buildPortionSummaryLine(prefs)}
          </p>
        </div>
        <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#FFF2E2] border border-[#EBC3CD] text-[11px] font-extrabold text-[#7B5235]">
          {expanded ? 'Thu gọn' : 'Mở tùy chỉnh'}
        </span>
      </button>

      {expanded && (
        <div className="mt-4 pt-4 border-t-2 border-dashed border-[#F3D9E0] space-y-5">
          {note && (
            <p className="rounded-xl bg-[#FCE4EC] px-3 py-2 text-xs font-bold text-[#8B2948]">{note}</p>
          )}
          {/* 1. Chế độ ăn (Multi-select) */}
          <div>
            <div className="font-display font-extrabold text-[15px] text-[#50333D] mb-2">
              Chế độ ăn
            </div>
            <div className="flex flex-wrap gap-2">
              {DIET_MODES.map((mode) => {
                const active = prefs.dietModes.includes(mode.id);
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => toggleDietMode(mode.id)}
                    className={`px-3.5 py-2 rounded-2xl text-sm font-extrabold border-2 transition cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-[#D65376] text-white border-[#8B2948] shadow-[0_3px_0_#8B2948]'
                        : 'bg-[#FFFFFF] text-[#50333D] border-[#EBC3CD] hover:bg-[#FCE4EC]'
                    }`}
                  >
                    <span>{mode.emoji}</span>
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>

            {activeSpecialModes.length === 0 ? (
              <p className="text-xs font-semibold text-[#8D6B50] mt-2">
                Chọn được nhiều chế độ cùng lúc (ví dụ: Ăn chay + Ít muối).
              </p>
            ) : (
              <div className="mt-3 rounded-2xl bg-[#FCE4EC] border-2 border-[#EBC3CD] p-3.5 space-y-3 text-[13px] leading-relaxed text-[#4E3524]">
                {activeSpecialModes.map((mode) => (
                  <div
                    key={mode.id}
                    className="pb-2.5 last:pb-0 border-b last:border-b-0 border-[#EAD8C3]"
                  >
                    <div className="font-extrabold text-[#C94122] mb-1 flex items-center gap-1">
                      <span>{mode.emoji}</span>
                      <span>Lưu ý chế độ: {mode.label}</span>
                    </div>
                    {mode.headline && (
                      <p className="font-semibold">{mode.headline}</p>
                    )}
                    {mode.kcalNote && (
                      <p className="font-extrabold text-[#3D2718] mt-1">
                        {mode.kcalNote}
                      </p>
                    )}
                    {mode.bullets && (
                      <ul className="list-disc pl-5 mt-1.5 space-y-1 text-xs font-semibold text-[#50333D]">
                        {mode.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                    {mode.paragraphs?.map((p, i) => (
                      <p key={i} className="text-xs font-semibold text-[#50333D]">
                        {p}
                      </p>
                    ))}
                  </div>
                ))}
                <p className="text-[11.5px] italic font-semibold text-[#8A5E6B] pt-1">
                  {MEDICAL_DISCLAIMER}
                </p>
              </div>
            )}
          </div>

          {/* 2. Món chính cooking habit */}
          <div>
            <div className="font-display font-extrabold text-[15px] text-[#50333D] mb-2">
              Món chính
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCookingHabit('cook_once')}
                className={`px-3.5 py-2 rounded-2xl text-sm font-extrabold border-2 transition cursor-pointer ${
                  prefs.mainCookingHabit === 'cook_once'
                    ? 'bg-[#D65376] text-white border-[#8B2948] shadow-[0_3px_0_#8B2948]'
                    : 'bg-[#FFFFFF] text-[#50333D] border-[#EBC3CD]'
                }`}
              >
                Trưa nấu dư, tối ăn tiếp
              </button>
              <button
                type="button"
                onClick={() => setCookingHabit('cook_separate')}
                className={`px-3.5 py-2 rounded-2xl text-sm font-extrabold border-2 transition cursor-pointer ${
                  prefs.mainCookingHabit === 'cook_separate'
                    ? 'bg-[#D65376] text-white border-[#8B2948] shadow-[0_3px_0_#8B2948]'
                    : 'bg-[#FFFFFF] text-[#50333D] border-[#EBC3CD]'
                }`}
              >
                Mỗi bữa nấu riêng
              </button>
            </div>
            <p className="text-xs font-semibold text-[#8A5E6B] mt-2 leading-relaxed">
              Chỉ áp dụng cho món để được như kho, rim, sốt. Món xào, hấp, chiên giòn vẫn nấu mới buổi tối. Muốn ngày nào ăn món khác thì vào bữa tối, bấm Đổi món khác.
            </p>
          </div>

          {/* 3. Lượng rau */}
          <div>
            <div className="font-display font-extrabold text-[15px] text-[#50333D] mb-2">
              Lượng rau
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'none', label: 'Không rau kèm' },
                  { id: 'normal', label: 'Rau vừa' },
                  { id: 'extra', label: 'Nhiều rau' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setVeggieLevel(item.id)}
                  className={`px-3.5 py-2 rounded-2xl text-sm font-extrabold border-2 transition cursor-pointer ${
                    prefs.veggieLevel === item.id
                      ? 'bg-[#D65376] text-white border-[#8B2948] shadow-[0_3px_0_#8B2948]'
                      : 'bg-[#FFFFFF] text-[#50333D] border-[#EBC3CD]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Loại gạo */}
          <div>
            <div className="font-display font-extrabold text-[15px] text-[#50333D] mb-2">
              Loại gạo
            </div>
            <div className="relative">
              <select
                value={prefs.riceId}
                onChange={(e) =>
                  onChangePrefs({ ...prefs, riceId: e.target.value })
                }
                className="w-full appearance-none rounded-2xl bg-[#FFFFFF] border-2 border-[#EBC3CD] px-4 py-2.5 pr-10 text-sm font-extrabold text-[#50333D] focus:outline-none focus:border-[#D65376] cursor-pointer"
              >
                {RICE_OPTIONS.map((rice) => (
                  <option key={rice.id} value={rice.id}>
                    {rice.isBrownRice ? '🌾 ' : '🍚 '}
                    {rice.name} · {formatVND(rice.pricePerKg)}/kg
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#855F43] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
