import React, { useState } from 'react';
import {
  Check,
  Copy,
  Plus,
  ShoppingBasket,
  Trash2,
} from 'lucide-react';
import { formatVND, formatVNDOrPending } from '../utils/mealEngine';
import type { MarketChecklistItem, MarketStall } from '../types';

const STALL_META: Array<{ id: MarketStall; title: string; badgeBg: string }> = [
  {
    id: 'meat_seafood',
    title: '🥩 Quầy thịt, cá & hải sản tươi',
    badgeBg: 'bg-[#FFEBE5] text-[#C84324] border-[#F0C2B5]',
  },
  {
    id: 'veggie_fruit',
    title: '🥬 Quầy rau củ & trái cây tráng miệng',
    badgeBg: 'bg-[#ECF8E9] text-[#3E7C36] border-[#BEE0B7]',
  },
  {
    id: 'tofu_dry',
    title: '🧈 Đậu hũ, nấm, trứng & đồ khô',
    badgeBg: 'bg-[#FFF5DF] text-[#9A6518] border-[#EAD09B]',
  },
  {
    id: 'spice_rice',
    title: '🍚 Gạo & gia vị',
    badgeBg: 'bg-[#F5EFEA] text-[#6D4C35] border-[#DFCFC1]',
  },
];

interface MarketTabProps {
  items: MarketChecklistItem[];
  sourceLabel: string;
  onToggleItem: (key: string) => void;
  onAddCustomItem: (name: string, price: number) => void;
  onClearChecked: () => void;
  onLoadTodayMarket: () => void;
}

export const MarketTab: React.FC<MarketTabProps> = ({
  items,
  sourceLabel,
  onToggleItem,
  onAddCustomItem,
  onClearChecked,
  onLoadTodayMarket,
}) => {
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [copied, setCopied] = useState(false);

  // Món chưa có giá không được cộng vào tổng: tổng hiển thị kèm ghi chú.
  const hasPendingPrice = items.some((i) => i.price === null);
  const totalCost = items.reduce((s, i) => s + (i.price ?? 0), 0);
  const remainingCost = items
    .filter((i) => !i.checked)
    .reduce((s, i) => s + (i.price ?? 0), 0);
  const checkedCount = items.filter((i) => i.checked).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const parsedPrice = Number(customPrice.replace(/\D/g, '')) || 15000;
    onAddCustomItem(customName.trim(), parsedPrice);
    setCustomName('');
    setCustomPrice('');
  };

  const handleCopyList = async () => {
    const lines = [
      `🛒 Danh sách đi chợ Chóe (${sourceLabel})`,
      ...items.map(
        (i) =>
          `${i.checked ? '✅' : '⬜'} ${i.name}: ${i.amount} ${i.unit} (~${formatVNDOrPending(i.price)})`
      ),
      `💰 Tổng dự kiến: ${formatVND(totalCost)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div className="space-y-4">
      {/* Hero đi chợ */}
      <div className="cozy-card p-4 bg-gradient-to-r from-[#FFF7EA] via-[#FFF2E5] to-[#F3F9EF]">
        <div className="flex items-center gap-3.5">
          <img
            src="/assets/mascot/choe/choe_shopping.png"
            alt="Chóe đi chợ"
            width={72}
            height={72}
            loading="lazy"
            className="w-18 h-18 object-contain shrink-0"
          />
          <div className="flex-1 min-w-0">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/90 border border-[#EBC3CD] text-[11px] font-extrabold text-[#B83E62]">
              {sourceLabel || ' Làn đi chợ thông minh'}
            </span>
            <h2 className="font-display font-extrabold text-2xl text-[#50333D] mt-0.5">
              Đi chợ hôm nay
            </h2>
            <p className="text-xs font-bold text-[#7A5940]">
              Đã mua{' '}
              <span className="font-extrabold text-[#47883E]">
                {checkedCount}/{items.length}
              </span>{' '}
              món · Còn cần mua:{' '}
              <span className="font-extrabold text-[#D65376]">
                {formatVND(remainingCost)}
              </span>
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        {items.length > 0 && (
          <div className="mt-3">
            <div className="h-2.5 rounded-full bg-[#F3D9E0] overflow-hidden">
              <div
                style={{
                  width: `${Math.round((checkedCount / items.length) * 100)}%`,
                }}
                className="h-full bg-gradient-to-r from-[#66B35D] to-[#4B9B42] transition-all duration-300"
              />
            </div>
            <div className="flex items-center justify-between gap-2 mt-2.5 flex-wrap">
              <span className="text-xs font-extrabold text-[#6E4D35]">
                Tổng giỏ chợ: {formatVND(totalCost)}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyList}
                  className="cozy-btn-cream px-3 py-1.5 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#499540]" />
                      <span>Đã chép gửi Zalo!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#875E40]" />
                      <span>Chép danh sách</span>
                    </>
                  )}
                </button>
                {checkedCount > 0 && (
                  <button
                    type="button"
                    onClick={onClearChecked}
                    className="cozy-btn-cream px-3 py-1.5 text-xs font-extrabold text-[#C9432B] flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa món đã mua</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Extra Item Quick Form */}
      <form
        onSubmit={handleAdd}
        className="cozy-card p-3 flex items-center gap-2 flex-wrap sm:flex-nowrap"
      >
        <input
          type="text"
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          placeholder="Thêm đồ cần mua (vd: Nước mắm, hành phi, sữa chua...)"
          className="flex-1 min-w-[180px] rounded-xl bg-[#FFFFFF] border-2 border-[#EBC3CD] px-3 py-2 text-xs font-bold text-[#50333D] focus:outline-none focus:border-[#D65376]"
        />
        <input
          type="text"
          value={customPrice}
          onChange={(e) => setCustomPrice(e.target.value)}
          placeholder="Giá (vd: 15000)"
          className="w-36 rounded-xl bg-[#FFFFFF] border-2 border-[#EBC3CD] px-3 py-2 text-xs font-bold text-[#50333D] focus:outline-none focus:border-[#D65376]"
        />
        <button
          type="submit"
          className="cozy-btn-primary px-3.5 py-2 text-xs font-extrabold flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm</span>
        </button>
      </form>

      {/* Empty State */}
      {items.length === 0 ? (
        <div className="cozy-card p-8 text-center space-y-3">
          <div className="text-4xl">🧺</div>
          <h3 className="font-display font-extrabold text-xl text-[#462E1E]">
            Làn đi chợ đang trống nè meo~
          </h3>
          <p className="text-xs font-semibold text-[#87654A] max-w-sm mx-auto">
            Bấm nút &ldquo;Đi chợ ngày này&rdquo; ở mâm cơm hôm nay để Chóe tự động gom đủ nguyên liệu cả ngày cho bạn nhé!
          </p>
          <button
            type="button"
            onClick={onLoadTodayMarket}
            className="cozy-btn-primary px-5 py-2.5 text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
          >
            <ShoppingBasket className="w-4 h-4" />
            <span>Gom nguyên liệu hôm nay ngay</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {STALL_META.map((stall) => {
            const stallItems = items.filter((i) => i.stall === stall.id);
            if (stallItems.length === 0) return null;
            const stallSum = stallItems.reduce((s, i) => s + (i.price ?? 0), 0);

            return (
              <div key={stall.id} className="cozy-card p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold border ${stall.badgeBg}`}
                  >
                    {stall.title}
                  </span>
                  <span className="text-xs font-extrabold text-[#7E5A3E]">
                    {formatVND(stallSum)}
                  </span>
                </div>

                <div className="divide-y divide-[#F0E2D0]">
                  {stallItems.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => onToggleItem(item.key)}
                      className="w-full py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition ${
                            item.checked
                              ? 'bg-[#5AAA52] border-[#43883C] text-white'
                              : 'bg-white border-[#DEC3A5] group-hover:border-[#D65376]'
                          }`}
                        >
                          {item.checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-extrabold flex items-center gap-1.5 ${
                              item.checked
                                ? 'line-through text-[#A38871]'
                                : 'text-[#50333D]'
                            }`}
                          >
                            <span>{item.emoji}</span>
                            <span className="truncate">{item.name}</span>
                          </div>
                          <p className="text-[11px] font-semibold text-[#967358] truncate">
                            {item.sourceNote}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div
                          className={`text-sm font-extrabold ${
                            item.checked ? 'text-[#A68B73]' : 'text-[#50333D]'
                          }`}
                        >
                          {item.amount} {item.unit}
                        </div>
                        <div className="text-xs font-bold text-[#8A5E6B]">
                          {formatVNDOrPending(item.price)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
