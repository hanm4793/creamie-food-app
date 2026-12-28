import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Fish, Heart, Palette } from 'lucide-react';
import type { KitchenThemeId } from '../types';

interface CreamieMascotCardProps {
  fishTreats: number;
  onFeedTreat: () => void;
  kitchenTheme: KitchenThemeId;
  onChangeTheme: (theme: KitchenThemeId) => void;
}

const PURR_LINES = [
  'Meowww~ Cá khô giòn rụm! Creamie chúc nhà mình bữa cơm ngon miệng nha! 💕',
  'Gừ gừ~ Bụng mèo no căng rồi, để Creamie canh lửa nồi canh cho sen nhé! 🐾',
  'Ngon quá chừng! Thưởng thêm cá khô là mở khóa khăn trải bàn mới đó meo~ ✨',
  'Cảm ơn người đẹp! Hôm nay mâm cơm vừa đủ chất vừa tiết kiệm luôn á! 🐟',
];

export const CreamieMascotCard: React.FC<CreamieMascotCardProps> = ({
  fishTreats,
  onFeedTreat,
  kitchenTheme,
  onChangeTheme,
}) => {
  const [justFed, setJustFed] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);
  const [showThemes, setShowThemes] = useState(false);

  const handleFeed = () => {
    onFeedTreat();
    setJustFed(true);
    setLineIndex((prev) => (prev + 1) % PURR_LINES.length);

    try {
      confetti({
        particleCount: 28,
        spread: 60,
        origin: { y: 0.65 },
        colors: ['#FF8577', '#FFC56D', '#FF9EB5', '#9AD9A1'],
      });
    } catch {
      // ignore if reduced motion / headless
    }

    window.setTimeout(() => {
      setJustFed(false);
    }, 2600);
  };

  return (
    <div className="rounded-[24px] bg-gradient-to-r from-[#FFEAE3] via-[#FFF1E8] to-[#FFE7EF] border-2 border-[#F3C5B8] p-3.5 shadow-[0_4px_0_#F0BFB0] transition-all">
      <div className="flex items-center gap-3">
        {/* Cute Creamie Avatar */}
        <div className="relative shrink-0 w-15 h-15 rounded-2xl bg-[#FFF8EE] border-2 border-[#EFC2B3] overflow-hidden shadow-sm">
          <img
            src={
              justFed
                ? '/assets/mascot/creamie-treat.png'
                : '/assets/mascot/creamie-chef.png'
            }
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              img.src = justFed
                ? '/assets/mascot/creamie-treat.jpg'
                : '/assets/mascot/creamie-chef.jpg';
            }}
            alt="Bếp trưởng mèo Creamie"
            className={`w-full h-full object-contain transition-transform duration-300 ${
              justFed ? 'scale-110' : 'animate-float-gentle'
            }`}
          />
        </div>

        {/* Dialogue */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-display font-extrabold text-[15px] text-[#5B3522]">
              Hỡi người đẹp ơi~
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/80 border border-[#F2C3B5] text-[11px] font-extrabold text-[#D94E67]">
              <Heart className="w-3 h-3 fill-[#EE5D78] text-[#EE5D78]" />
              {fishTreats} cá khô
            </span>
          </div>
          <p className="text-xs font-semibold text-[#7D4F38] leading-snug mt-0.5">
            {justFed
              ? PURR_LINES[lineIndex]
              : 'Xin hãy thưởng cá khô cho bếp trưởng mèo Creamie lấy tinh thần dọn mâm nha!'}
          </p>
        </div>

        {/* Reward Button */}
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleFeed}
            className="px-3.5 py-2 rounded-full bg-gradient-to-b from-[#EE5879] to-[#D93D60] text-white text-xs font-extrabold border-2 border-[#B32847] shadow-[0_3px_0_#B32847] active:translate-y-0.5 active:shadow-none transition flex items-center gap-1 cursor-pointer"
          >
            <Fish className="w-3.5 h-3.5" />
            <span>Ban thưởng</span>
          </button>

          <button
            type="button"
            onClick={() => setShowThemes((s) => !s)}
            className="text-[11px] font-bold text-[#9C5C49] hover:text-[#6B3929] inline-flex items-center gap-1 cursor-pointer"
          >
            <Palette className="w-3 h-3" />
            <span>Đổi khăn bàn</span>
          </button>
        </div>
      </div>

      {/* Unlockable Tablecloth Theme Bar */}
      {showThemes && (
        <div className="mt-3 pt-2.5 border-t border-[#F3CDC2] flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-extrabold text-[#7B4D38]">
            Khăn bàn bếp mèo:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => onChangeTheme('strawberry')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition cursor-pointer ${
                kitchenTheme === 'strawberry'
                  ? 'bg-[#E85434] text-white border-[#B83316]'
                  : 'bg-white text-[#5E3A26] border-[#E6C7B8]'
              }`}
            >
              🍓 Dâu Kem
            </button>
            <button
              type="button"
              disabled={fishTreats < 2}
              onClick={() => onChangeTheme('matcha')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                kitchenTheme === 'matcha'
                  ? 'bg-[#569A50] text-white border-[#3B7436]'
                  : 'bg-white text-[#466341] border-[#C9DEC5]'
              }`}
            >
              🍵 Matcha {fishTreats < 2 ? '(2 🐟)' : ''}
            </button>
            <button
              type="button"
              disabled={fishTreats < 4}
              onClick={() => onChangeTheme('honey')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                kitchenTheme === 'honey'
                  ? 'bg-[#DC9324] text-white border-[#A86C0F]'
                  : 'bg-white text-[#775216] border-[#EAD3A1]'
              }`}
            >
              🍯 Mật Ong {fishTreats < 4 ? '(4 🐟)' : ''}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
