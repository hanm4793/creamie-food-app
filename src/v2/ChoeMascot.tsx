import React from 'react';

export type ChoeMood = 'idle' | 'thinking' | 'ready' | 'empty' | 'shopping';

const MESSAGES: Record<ChoeMood, string> = {
  idle: 'Tối nay ăn gì nhỉ? Bấm để Chóe chọn nhé!',
  thinking: 'Chóe đang chọn món…',
  ready: 'Đổi món nào!',
  empty: 'Chóe chưa tìm được mâm phù hợp, thử đổi tùy chọn nhé!',
  shopping: 'Xách giỏ đi chợ thôi!',
};

interface ChoeMascotProps {
  mood: ChoeMood;
  message?: string;
  compact?: boolean;
}

export const ChoeMascot: React.FC<ChoeMascotProps> = ({ mood, message, compact = false }) => {
  const size = compact ? 'h-16 w-16' : 'h-32 w-32';
  return (
    <div className="flex items-center gap-3">
      <img
        src="/assets/mascot/choe-chef.png"
        alt="Chóe"
        className={`${size} shrink-0 rounded-3xl object-cover object-top bg-[#FCE4EC] ${
          mood === 'thinking' ? 'animate-choe-bob' : ''
        }`}
        draggable={false}
      />
      <div className="relative max-w-xs rounded-2xl rounded-bl-sm border border-[#D9A0AC] bg-white px-4 py-2.5 text-sm font-semibold text-[#50333D] shadow-sm">
        {message ?? MESSAGES[mood]}
      </div>
    </div>
  );
};
