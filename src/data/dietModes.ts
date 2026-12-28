import type { DietModeId, RiceOption } from '../types';

export interface DietModeMeta {
  id: DietModeId;
  label: string;
  shortLabel: string;
  emoji: string;
  headline?: string;
  kcalNote?: string;
  paragraphs?: string[];
  bullets?: string[];
}

export const DIET_MODES: DietModeMeta[] = [
  {
    id: 'normal',
    label: 'Bình thường',
    shortLabel: 'Ăn bình thường',
    emoji: '🍚',
  },
  {
    id: 'eat_clean',
    label: 'Eat clean, giảm cân',
    shortLabel: 'Eat clean, giảm cân',
    emoji: '🥗',
    headline:
      'Hấp, luộc, hầm trong, nêm rất nhạt. Thịt cá nạc, nhiều rau, ít cơm, không món xào.',
    kcalNote:
      'Trung bình 520 kcal mỗi người một bữa, thực đơn thường khoảng 820 kcal.',
    bullets: [
      'Cơm: mỗi người 40 g gạo lứt sống, khoảng 2/3 chén. Đong gạo trước khi nấu.',
      'Món hấp, luộc, trộn và canh trong. Hạn chế món xào ngập dầu, món chiên, đồ muối chua.',
      'Muối, nước mắm, nước tương còn một nửa chuẩn. Không đường, dầu hào, không bột nêm.',
      'Dầu chỉ dùng cho món áp chảo. Canh thả thịt, tôm thẳng vào nồi, không phi dầu.',
      'Lấy vị thơm từ gừng, sả, hành, tỏi, tiêu, chanh. Nước chấm rót chén nhỏ, chấm nhẹ tay.',
      'Ăn rau và đạm trước, cơm sau. Đói thì thêm rau hoặc đạm nạc, chọn "Nhiều rau" ở dưới.',
    ],
  },
  {
    id: 'vegan',
    label: 'Ăn chay',
    shortLabel: 'Ăn chay',
    emoji: '🌱',
    paragraphs: [
      'Chay thuần: không thịt, cá, trứng. Nước mắm đổi thành nước tương, hành tỏi đổi thành boa rô, dầu hào dùng loại chay. Nhà mình kiêng cả boa rô thì bỏ ra. Ăn chay trường nên bổ sung vitamin B12.',
    ],
  },
  {
    id: 'low_salt',
    label: 'Ít muối (huyết áp)',
    shortLabel: 'Ít muối (huyết áp)',
    emoji: '🧂',
    paragraphs: [
      'Nêm nhạt, bớt nửa nước mắm, thay bằng tỏi, gừng, tiêu, chanh. Để chén chấm riêng. WHO khuyên người lớn dưới 5 g muối mỗi ngày.',
    ],
  },
  {
    id: 'low_sugar',
    label: 'Ít đường (tiểu đường)',
    shortLabel: 'Ít đường (tiểu đường)',
    emoji: '🌾',
    paragraphs: [
      'Không cho đường khi nêm. Đổi sang gạo lứt với lượng ít hơn, ăn rau trước, trái cây ăn phần nhỏ ít ngọt.',
    ],
  },
  {
    id: 'easy_digest',
    label: 'Dễ tiêu (mới ốm)',
    shortLabel: 'Dễ tiêu (mới ốm)',
    emoji: '🥣',
    paragraphs: [
      'Nấu mềm, thái nhỏ, ít dầu mỡ, không cay. Có thể nấu cơm mềm nhão hoặc cháo ấm bụng.',
    ],
  },
];

export const MEDICAL_DISCLAIMER =
  'Đây là gợi ý chung, không thay lời bác sĩ. Ai có bệnh thận, đang dùng thuốc hoặc mang thai nên hỏi bác sĩ trước khi đổi chế độ ăn.';

export const RICE_OPTIONS: RiceOption[] = [
  {
    id: 'gao_thom',
    name: 'Gạo thơm lài sữa',
    pricePerKg: 19000,
    kcalPer100gRaw: 355,
  },
  {
    id: 'gao_st25',
    name: 'Gạo ST25 Sóc Trăng',
    pricePerKg: 34000,
    kcalPer100gRaw: 350,
  },
  {
    id: 'gao_lut',
    name: 'Gạo lứt huyết rồng',
    pricePerKg: 28000,
    kcalPer100gRaw: 340,
    isBrownRice: true,
  },
  {
    id: 'gao_deo',
    name: 'Gạo dẻo quê mới gặt',
    pricePerKg: 17000,
    kcalPer100gRaw: 355,
  },
];
