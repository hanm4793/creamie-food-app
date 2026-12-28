export type DishCategory =
  | 'main'      // Món chính
  | 'soup'      // Canh
  | 'middle'    // Món giữa
  | 'side'      // Món ăn kèm
  | 'dessert'   // Tráng miệng
  | 'hotpot';   // Nước lẩu

export type MarketStall =
  | 'meat_seafood' // Quầy thịt, cá & hải sản
  | 'veggie_fruit' // Quầy rau củ & trái cây
  | 'tofu_dry'     // Đậu hũ, nấm, trứng & đồ khô
  | 'spice_rice';  // Gạo & gia vị bếp

export type DietModeId =
  | 'normal'
  | 'eat_clean'
  | 'vegan'
  | 'low_salt'
  | 'low_sugar'
  | 'easy_digest';

export type MainCookingHabit = 'cook_once' | 'cook_separate';
export type VeggieLevel = 'none' | 'normal' | 'extra';

export interface RiceOption {
  id: string;
  name: string;
  pricePerKg: number;
  kcalPer100gRaw: number;
  isBrownRice?: boolean;
}

export interface IngredientItem {
  name: string;
  amount: number;      // base amount for 4 people
  unit: string;        // 'g', 'kg', 'quả', 'bìa', 'bó', 'ml'
  price: number | null; // VND cho 4 người; null = chưa có ước tính
  stall: MarketStall;
  emoji: string;
}

export interface Recipe {
  id: string;
  name: string;
  category: DishCategory;
  prepMinutes: number;
  kcalPerPerson: number | null; // null = chưa có dữ liệu kcal
  image: string;
  vesselType: 'plate' | 'claypot' | 'bowl' | 'hotpot' | 'fruit';
  canCarryOverDinner?: boolean; // kho, rim, sốt can be cooked extra at lunch for dinner
  tags: {
    vegan?: boolean;
    eatClean?: boolean;
    lowSaltFriendly?: boolean;
    lowSugarFriendly?: boolean;
    easyDigest?: boolean;
  };
  creamieNote: string;
  ingredients: IngredientItem[];
  seasonings: string[];
  steps: string[];
}

export interface MealCourses {
  main: string;    // recipe id
  soup: string;    // recipe id
  middle: string;  // recipe id
  side: string;    // recipe id
  dessert: string; // recipe id
}

export interface DayMenu {
  dateISO: string; // YYYY-MM-DD
  lunch: MealCourses;
  dinner: MealCourses;
}

export interface PortionPreferences {
  peopleCount: number;
  dietModes: DietModeId[];
  mainCookingHabit: MainCookingHabit;
  veggieLevel: VeggieLevel;
  riceId: string;
}

export interface MarketChecklistItem {
  key: string;
  name: string;
  amount: number;
  unit: string;
  price: number | null; // null = chưa có ước tính
  stall: MarketStall;
  emoji: string;
  checked: boolean;
  sourceNote: string;
}

export type KitchenThemeId = 'strawberry' | 'matcha' | 'honey';
