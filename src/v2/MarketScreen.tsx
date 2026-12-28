import React, { useMemo, useState } from 'react';
import { Check, Copy, Plus } from 'lucide-react';
import { ChoeMascot } from './ChoeMascot';
import type { MarketChecklistItem, MarketStall } from '../types';
import { formatVND } from '../utils/mealEngine';

const STALL_GROUPS: Array<{ id: MarketStall; title: string }> = [
  { id: 'meat_seafood', title: 'Thịt, cá & hải sản' },
  { id: 'veggie_fruit', title: 'Rau củ & trái cây' },
  { id: 'tofu_dry', title: 'Đậu hũ, nấm, trứng & đồ khô' },
  { id: 'spice_rice', title: 'Gạo & gia vị' },
];

interface MarketScreenProps {
  items: MarketChecklistItem[];
  sourceLabel: string;
  hasMeal: boolean;
  onLoad: () => void;
  onToggle: (key: string) => void;
  onAddCustom: (name: string, price: number) => void;
  onClearChecked: () => void;
}

export const MarketScreen: React.FC<MarketScreenProps> = ({
  items,
  sourceLabel,
  hasMeal,
  onLoad,
  onToggle,
  onAddCustom,
  onClearChecked,
}) => {
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [copied, setCopied] = useState(false);

  const total = items.reduce((s, i) => s + i.price, 0);
  const remaining = items.filter((i) => !i.checked).reduce((s, i) => s + i.price, 0);
  const checkedCount = items.filter((i) => i.checked).length;

  const groups = useMemo(
    () =>
      STALL_GROUPS.map((g) => ({ ...g, items: items.filter((i) => i.stall === g.id) })).filter((g) => g.items.length > 0),
    [items]
  );

  const copyList = async () => {
    const lines = groups.flatMap((g) => [
      `${g.title}:`,
      ...g.items.map((i) => `- [${i.checked ? 'x' : ' '}] ${i.name} ${i.amount}${i.unit} (${formatVND(i.price)})`),
    ]);
    const text = [`Đi chợ — ${sourceLabel}`, ...lines, `Tổng: ${formatVND(total)}`].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // trình duyệt không cho ghi clipboard
    }
  };

  return (
    <div className="space-y-5 pb-28">
      <header className="pt-2">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D65376]">{sourceLabel}</p>
        <h1 className="font-display text-3xl font-extrabold leading-none text-[#8B2948]">Xách giỏ đi chợ</h1>
      </header>

      <div className="flex items-center gap-3 rounded-[24px] border-2 border-[#D9A0AC] bg-white p-3">
        <ChoeMascot mood="shopping" compact message={items.length ? `Còn ${formatVND(remaining)} chưa mua nhé.` : undefined} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onLoad}
          disabled={!hasMeal}
          className="min-h-[48px] rounded-full bg-[#8B2948] font-bold text-white disabled:bg-[#D9A0AC]"
        >
          {items.length ? 'Cập nhật từ mâm hôm nay' : 'Lấy nguyên liệu từ mâm'}
        </button>
        <button
          type="button"
          onClick={copyList}
          disabled={items.length === 0}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border-2 border-[#D65376] bg-white font-bold text-[#8B2948] disabled:opacity-40"
        >
          {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
          {copied ? 'Đã sao chép' : 'Sao chép danh sách'}
        </button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-[#D9A0AC] p-5 text-center text-sm font-semibold text-[#7A5A66]">
          {hasMeal ? 'Bấm "Lấy nguyên liệu từ mâm" để Chóe gộp danh sách nhé.' : 'Chọn mâm ở trang chủ trước đã nha.'}
        </p>
      ) : (
        <>
          {groups.map((g) => (
            <section key={g.id} className="rounded-[22px] border-2 border-[#D9A0AC] bg-[#FCE4EC] p-3.5">
              <h2 className="mb-2 font-display text-lg font-bold text-[#8B2948]">{g.title}</h2>
              <ul className="space-y-2">
                {g.items.map((item) => (
                  <li key={item.key}>
                    <label className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-2xl bg-white px-3 py-2 transition-opacity duration-200 ${item.checked ? 'opacity-55' : ''}`}>
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => onToggle(item.key)}
                        className="h-5 w-5 shrink-0 accent-[#D65376]"
                      />
                      <span className="text-lg" aria-hidden>{item.emoji}</span>
                      <span className="min-w-0 flex-1">
                        <span className={`block font-bold text-[#50333D] ${item.checked ? 'line-through' : ''}`}>{item.name}</span>
                        <span className="block truncate text-xs font-semibold text-[#7A5A66]">
                          {item.amount} {item.unit} · {item.sourceNote}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm font-bold text-[#8B2948]">{formatVND(item.price)}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <form
            className="grid grid-cols-[1fr_7rem_auto] gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!customName.trim()) return;
              onAddCustom(customName.trim(), Number(customPrice) || 0);
              setCustomName('');
              setCustomPrice('');
            }}
          >
            <input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Thêm món khác…"
              aria-label="Tên món cần mua thêm"
              className="min-h-[44px] rounded-2xl border-2 border-[#D9A0AC] bg-white px-3 outline-none focus:border-[#D65376]"
            />
            <input
              value={customPrice}
              onChange={(e) => setCustomPrice(e.target.value)}
              placeholder="Giá (đ)"
              inputMode="numeric"
              aria-label="Giá"
              className="min-h-[44px] rounded-2xl border-2 border-[#D9A0AC] bg-white px-3 outline-none focus:border-[#D65376]"
            />
            <button type="submit" aria-label="Thêm" className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl bg-[#D65376] text-white">
              <Plus size={18} />
            </button>
          </form>

          <div className="flex items-center justify-between rounded-[20px] bg-white p-3 text-sm font-bold text-[#50333D]">
            <span>Đã mua {checkedCount}/{items.length} · Tổng {formatVND(total)}</span>
            <button type="button" onClick={onClearChecked} className="min-h-[40px] rounded-full px-3 text-[#8B2948] underline">
              Xóa mục đã mua
            </button>
          </div>
        </>
      )}
    </div>
  );
};
