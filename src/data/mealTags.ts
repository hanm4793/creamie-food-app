// Thuộc tính ghép món theo "Logic random thực đơn Việt" (V2).
// Mỗi món có nhiều tag; đạm là thuộc tính dinh dưỡng, mặn/đậm là thuộc tính vị.
// Món tráng miệng và lẩu không nằm trong bộ ghép 3 món (nằm ngoài pool random).

export type MealRole = 'main' | 'side' | 'vegetable' | 'soup';
export type Flavor = 'light' | 'medium' | 'bold';
export type Richness = 'low' | 'medium' | 'high';

export interface DishTags {
  roles: MealRole[];
  flavor: Flavor;
  proteinTags: string[];
  method: string;
  richness: Richness;
  hasVegetables: boolean;
  providesBroth: boolean;
}

export const ROLE_LABEL: Record<MealRole, string> = {
  main: 'Món chính',
  side: 'Món phụ',
  vegetable: 'Rau',
  soup: 'Canh',
};

export const FLAVOR_LABEL: Record<Flavor, string> = {
  light: 'Thanh',
  medium: 'Vừa',
  bold: 'Đậm',
};

export const RICHNESS_LABEL: Record<Richness, string> = {
  low: 'Ít ngấy',
  medium: 'Vừa ngấy',
  high: 'Ngấy',
};

export const PROTEIN_LABEL: Record<string, string> = {
  pork: 'Heo',
  beef: 'Bò',
  chicken: 'Gà',
  fish: 'Cá',
  shrimp: 'Tôm',
  egg: 'Trứng',
  tofu: 'Đậu hũ',
};

export const DISH_TAGS: Record<string, DishTags> = {
  // ---- Món chính ----
  'canh-ga-nuoc-mam': { roles: ['main'], flavor: 'bold', proteinTags: ['chicken'], method: 'chiên', richness: 'high', hasVegetables: false, providesBroth: false },
  'bo-xao-thien-ly': { roles: ['main'], flavor: 'medium', proteinTags: ['beef'], method: 'xào', richness: 'low', hasVegetables: true, providesBroth: false },
  'ca-dieu-hong-hap': { roles: ['main'], flavor: 'light', proteinTags: ['fish'], method: 'hấp', richness: 'low', hasVegetables: false, providesBroth: false },
  'ca-loc-kho-to': { roles: ['main'], flavor: 'bold', proteinTags: ['fish'], method: 'kho', richness: 'high', hasVegetables: false, providesBroth: false },
  'ga-kho-gung': { roles: ['main'], flavor: 'bold', proteinTags: ['chicken'], method: 'kho', richness: 'medium', hasVegetables: false, providesBroth: false },
  'suon-ram-man-ngot': { roles: ['main'], flavor: 'bold', proteinTags: ['pork'], method: 'rim', richness: 'high', hasVegetables: false, providesBroth: false },
  'dau-hu-nhoi-thit': { roles: ['main'], flavor: 'medium', proteinTags: ['tofu', 'pork'], method: 'sốt', richness: 'medium', hasVegetables: false, providesBroth: false },
  'dau-hu-kho-nam': { roles: ['main'], flavor: 'medium', proteinTags: ['tofu'], method: 'kho', richness: 'low', hasVegetables: true, providesBroth: false },
  // Thịt kho trứng cút: 60 phút, nằm ngoài mặc định
  'thit-kho-trung-cut': { roles: ['main'], flavor: 'bold', proteinTags: ['pork', 'egg'], method: 'kho', richness: 'high', hasVegetables: false, providesBroth: false },

  // ---- Canh ----
  'canh-bi-do': { roles: ['soup'], flavor: 'light', proteinTags: ['pork'], method: 'nấu', richness: 'low', hasVegetables: true, providesBroth: true },
  'canh-xuong-khoai': { roles: ['soup'], flavor: 'medium', proteinTags: ['pork'], method: 'nấu', richness: 'medium', hasVegetables: true, providesBroth: true },
  'canh-mang-xuong': { roles: ['soup'], flavor: 'medium', proteinTags: ['pork'], method: 'nấu', richness: 'medium', hasVegetables: true, providesBroth: true },
  'canh-chua-ca': { roles: ['soup'], flavor: 'bold', proteinTags: ['fish'], method: 'nấu', richness: 'low', hasVegetables: true, providesBroth: true },
  'canh-rau-ngot': { roles: ['soup'], flavor: 'light', proteinTags: ['pork'], method: 'nấu', richness: 'low', hasVegetables: true, providesBroth: true },
  'canh-nam-hat-sen': { roles: ['soup'], flavor: 'light', proteinTags: ['tofu'], method: 'nấu', richness: 'low', hasVegetables: true, providesBroth: true },

  // ---- Món giữa (món phụ) ----
  'bap-xao-tep': { roles: ['side'], flavor: 'medium', proteinTags: ['shrimp'], method: 'xào', richness: 'medium', hasVegetables: true, providesBroth: false },
  'ca-com-rim-tieu': { roles: ['side'], flavor: 'bold', proteinTags: ['fish'], method: 'rim', richness: 'high', hasVegetables: false, providesBroth: false },
  'trung-chien-hanh': { roles: ['side'], flavor: 'light', proteinTags: ['egg'], method: 'chiên', richness: 'medium', hasVegetables: false, providesBroth: false },
  'tom-hap-sa': { roles: ['side'], flavor: 'light', proteinTags: ['shrimp'], method: 'hấp', richness: 'low', hasVegetables: false, providesBroth: false },
  'nam-ap-chao-me': { roles: ['side'], flavor: 'medium', proteinTags: ['tofu'], method: 'xào', richness: 'medium', hasVegetables: true, providesBroth: false },

  // ---- Rau ----
  'cai-thia-xao-nam': { roles: ['vegetable'], flavor: 'light', proteinTags: [], method: 'xào', richness: 'low', hasVegetables: true, providesBroth: false },
  'sup-lo-luoc': { roles: ['vegetable'], flavor: 'light', proteinTags: [], method: 'luộc', richness: 'low', hasVegetables: true, providesBroth: false },
  'dau-bap-luoc': { roles: ['vegetable'], flavor: 'light', proteinTags: [], method: 'luộc', richness: 'low', hasVegetables: true, providesBroth: false },
  'rau-muong-xao-toi': { roles: ['vegetable'], flavor: 'light', proteinTags: [], method: 'xào', richness: 'low', hasVegetables: true, providesBroth: false },
};
