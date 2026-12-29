import { RECIPES, RECIPE_MAP } from '../data/recipes';
import { DIET_MODES, RICE_OPTIONS } from '../data/dietModes';
import { getActivePriceIndex, resolveIngredientPrice, type PriceIndex, type PriceStatus } from './priceBook';
import type {
  DayMenu,
  DishCategory,
  MarketChecklistItem,
  MealCourses,
  PortionPreferences,
  Recipe,
} from '../types';

// Preset authentic daily combos matching the reference video + whole week rotation
const PRESET_ROTATION: Array<{ lunch: MealCourses; dinner: MealCourses }> = [
  // Preset 0 (e.g., Chủ nhật 27/12 in video!)
  {
    lunch: {
      main: 'canh-ga-nuoc-mam',
      soup: 'canh-bi-do',
      middle: 'bap-xao-tep',
      side: 'cai-thia-xao-nam',
      dessert: 'du-du',
    },
    dinner: {
      main: 'thit-kho-trung-cut',
      soup: 'canh-rau-ngot',
      middle: 'trung-chien-hanh',
      side: 'dau-bap-luoc',
      dessert: 'quyt-ngot',
    },
  },
  // Preset 1 (Thứ hai 28/12 in video!)
  {
    lunch: {
      main: 'bo-xao-thien-ly',
      soup: 'canh-xuong-khoai',
      middle: 'trung-chien-hanh',
      side: 'sup-lo-luoc',
      dessert: 'quyt-ngot',
    },
    dinner: {
      main: 'ca-loc-kho-to',
      soup: 'canh-chua-ca',
      middle: 'bap-xao-tep',
      side: 'rau-muong-xao-toi',
      dessert: 'xoai-chin',
    },
  },
  // Preset 2 (Thứ ba 29/12 in video!)
  {
    lunch: {
      main: 'ca-dieu-hong-hap',
      soup: 'canh-mang-xuong',
      middle: 'ca-com-rim-tieu',
      side: 'dau-bap-luoc',
      dessert: 'xoai-chin',
    },
    dinner: {
      main: 'ga-kho-gung',
      soup: 'canh-bi-do',
      middle: 'tom-hap-sa',
      side: 'cai-thia-xao-nam',
      dessert: 'du-du',
    },
  },
  // Preset 3
  {
    lunch: {
      main: 'suon-ram-man-ngot',
      soup: 'canh-rau-ngot',
      middle: 'trung-chien-hanh',
      side: 'rau-muong-xao-toi',
      dessert: 'du-du',
    },
    dinner: {
      main: 'suon-ram-man-ngot',
      soup: 'canh-chua-ca',
      middle: 'tom-hap-sa',
      side: 'sup-lo-luoc',
      dessert: 'quyt-ngot',
    },
  },
  // Preset 4
  {
    lunch: {
      main: 'dau-hu-nhoi-thit',
      soup: 'canh-xuong-khoai',
      middle: 'ca-com-rim-tieu',
      side: 'cai-thia-xao-nam',
      dessert: 'xoai-chin',
    },
    dinner: {
      main: 'dau-hu-nhoi-thit',
      soup: 'canh-bi-do',
      middle: 'bap-xao-tep',
      side: 'dau-bap-luoc',
      dessert: 'du-du',
    },
  },
  // Preset 5
  {
    lunch: {
      main: 'thit-kho-trung-cut',
      soup: 'canh-chua-ca',
      middle: 'tom-hap-sa',
      side: 'sup-lo-luoc',
      dessert: 'quyt-ngot',
    },
    dinner: {
      main: 'thit-kho-trung-cut',
      soup: 'canh-mang-xuong',
      middle: 'trung-chien-hanh',
      side: 'rau-muong-xao-toi',
      dessert: 'xoai-chin',
    },
  },
  // Preset 6
  {
    lunch: {
      main: 'ga-kho-gung',
      soup: 'canh-rau-ngot',
      middle: 'bap-xao-tep',
      side: 'dau-bap-luoc',
      dessert: 'du-du',
    },
    dinner: {
      main: 'ca-dieu-hong-hap',
      soup: 'canh-bi-do',
      middle: 'trung-chien-hanh',
      side: 'cai-thia-xao-nam',
      dessert: 'quyt-ngot',
    },
  },
];

const VEGAN_MEAL: { lunch: MealCourses; dinner: MealCourses } = {
  lunch: {
    main: 'dau-hu-kho-nam',
    soup: 'canh-nam-hat-sen',
    middle: 'nam-ap-chao-me',
    side: 'cai-thia-xao-nam',
    dessert: 'du-du',
  },
  dinner: {
    main: 'dau-hu-kho-nam',
    soup: 'canh-nam-hat-sen',
    middle: 'nam-ap-chao-me',
    side: 'sup-lo-luoc',
    dessert: 'quyt-ngot',
  },
};

const EAT_CLEAN_OVERRIDE: { lunch: MealCourses; dinner: MealCourses } = {
  lunch: {
    main: 'ca-dieu-hong-hap',
    soup: 'canh-bi-do',
    middle: 'tom-hap-sa',
    side: 'sup-lo-luoc',
    dessert: 'du-du',
  },
  dinner: {
    main: 'dau-hu-kho-nam',
    soup: 'canh-rau-ngot',
    middle: 'tom-hap-sa',
    side: 'dau-bap-luoc',
    dessert: 'quyt-ngot',
  },
};

export function toDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDaysISO(iso: string, delta: number): string {
  const dt = parseDateISO(iso);
  dt.setDate(dt.getDate() + delta);
  return toDateISO(dt);
}

const WEEKDAYS_VI = [
  'Chủ nhật',
  'Thứ hai',
  'Thứ ba',
  'Thứ tư',
  'Thứ năm',
  'Thứ sáu',
  'Thứ bảy',
];

export function formatVietnameseDateHeader(targetISO: string, todayISO: string): {
  title: string;
  relative: string;
} {
  const target = parseDateISO(targetISO);
  const today = parseDateISO(todayISO);
  const diffDays = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  const weekday = WEEKDAYS_VI[target.getDay()];
  const dd = String(target.getDate()).padStart(2, '0');
  const mm = String(target.getMonth() + 1).padStart(2, '0');

  let relative = `${dd}/${mm}/${target.getFullYear()}`;
  if (diffDays === 0) relative = 'Hôm nay';
  else if (diffDays === 1) relative = 'Ngày mai';
  else if (diffDays === -1) relative = 'Hôm qua';
  else if (diffDays > 1) relative = `${diffDays} ngày nữa`;
  else if (diffDays < -1) relative = `${Math.abs(diffDays)} ngày trước`;

  return {
    title: `${weekday}, ${dd}/${mm}`,
    relative,
  };
}

export function getDefaultMenuForDate(dateISO: string): DayMenu {
  const dt = parseDateISO(dateISO);
  // Align 2026-12-27 -> Preset 0, 2026-12-28 -> Preset 1, 2026-12-29 -> Preset 2
  const anchor = new Date(2026, 11, 27);
  const diff = Math.round((dt.getTime() - anchor.getTime()) / (1000 * 60 * 60 * 24));
  const idx = ((diff % PRESET_ROTATION.length) + PRESET_ROTATION.length) % PRESET_ROTATION.length;
  const preset = PRESET_ROTATION[idx];
  return {
    dateISO,
    lunch: { ...preset.lunch },
    dinner: { ...preset.dinner },
  };
}

export function adaptCoursesForPreferences(
  baseMenu: DayMenu,
  mealType: 'lunch' | 'dinner',
  prefs: PortionPreferences,
  customOverrides?: Partial<MealCourses>
): MealCourses {
  const isVegan = prefs.dietModes.includes('vegan');
  const isEatClean = prefs.dietModes.includes('eat_clean');

  let courses: MealCourses;
  if (isVegan) {
    courses = { ...VEGAN_MEAL[mealType] };
  } else if (isEatClean && !customOverrides) {
    // Keep varied while favoring steamed/boiled dishes if recipe wasn't manually overridden
    const raw = baseMenu[mealType];
    const mainR = RECIPE_MAP[raw.main];
    courses = {
      main: mainR?.tags.eatClean ? raw.main : EAT_CLEAN_OVERRIDE[mealType].main,
      soup: RECIPE_MAP[raw.soup]?.tags.eatClean ? raw.soup : 'canh-bi-do',
      middle: 'tom-hap-sa',
      side: raw.side === 'rau-muong-xao-toi' ? 'sup-lo-luoc' : raw.side,
      dessert: raw.dessert,
    };
  } else {
    courses = { ...baseMenu[mealType] };
  }

  // Handle "Trưa nấu dư, tối ăn tiếp" for simmered/braised main dishes
  if (
    mealType === 'dinner' &&
    prefs.mainCookingHabit === 'cook_once' &&
    !customOverrides?.main
  ) {
    const lunchMain = isVegan
      ? VEGAN_MEAL.lunch.main
      : baseMenu.lunch.main;
    if (RECIPE_MAP[lunchMain]?.canCarryOverDinner) {
      courses.main = lunchMain;
    }
  }

  if (customOverrides) {
    courses = { ...courses, ...customOverrides };
  }

  return courses;
}

export function roundVND(amount: number): number {
  return Math.round(amount / 500) * 500;
}

export function formatVND(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')}đ`;
}

/** Hiển thị giá: null nghĩa là chưa đủ dữ liệu, không đoán số. */
export function formatVNDOrPending(amount: number | null): string {
  return amount === null ? '—' : formatVND(amount);
}

export function getDishScaledStats(
  recipe: Recipe,
  prefs: PortionPreferences,
  options: { priceIndex?: PriceIndex; now?: Date } = {}
): {
  totalPrice: number | null;
  kcalPerPerson: number | null;
  scaledIngredients: Array<{
    name: string;
    amount: number;
    unit: string;
    price: number | null;
    priceStatus: PriceStatus;
    priceSource?: string;
    emoji: string;
    stall: Recipe['ingredients'][number]['stall'];
  }>;
} {
  const ratio = prefs.peopleCount / 4;
  const isSide = recipe.category === 'side';
  const veggieMult =
    isSide && prefs.veggieLevel === 'none'
      ? 0
      : isSide && prefs.veggieLevel === 'extra'
      ? 1.4
      : 1;

  const effectiveRatio = ratio * veggieMult;

  const priceIndex = options.priceIndex ?? getActivePriceIndex();
  const now = options.now ?? new Date();

  const scaledIngredients = recipe.ingredients.map((ing) => {
    const rawAmt = ing.amount * effectiveRatio;
    const roundedAmt =
      ing.unit === 'g' || ing.unit === 'ml'
        ? Math.max(5, Math.round(rawAmt / 5) * 5)
        : Math.max(1, Math.round(rawAmt * 10) / 10);
    // Giá nhập từ nguồn (còn mới) ưu tiên; thiếu hoặc cũ thì giữ ước tính sẵn có của công thức.
    const fallbackPrice = ing.price === null ? null : roundVND(ing.price * effectiveRatio);
    const resolved = resolveIngredientPrice(
      { name: ing.name, unit: ing.unit, amount: roundedAmt, fallbackPrice },
      priceIndex,
      now
    );
    return {
      name: ing.name,
      amount: roundedAmt,
      unit: ing.unit,
      price: resolved.price,
      priceStatus: resolved.status,
      priceSource: resolved.source,
      emoji: ing.emoji,
      stall: ing.stall,
    };
  });

  // Thiếu giá một nguyên liệu → tổng món là null (chưa có ước tính), không cộng thiếu.
  const totalPrice = scaledIngredients.every((i) => i.price !== null)
    ? roundVND(scaledIngredients.reduce((sum, item) => sum + (item.price ?? 0), 0))
    : null;

  let kcal: number | null =
    recipe.kcalPerPerson === null ? null : recipe.kcalPerPerson * veggieMult;
  if (kcal !== null && prefs.dietModes.includes('eat_clean') && !recipe.tags.eatClean) {
    kcal *= 0.85; // less oil/sugar method
  }

  return {
    totalPrice,
    kcalPerPerson: kcal === null ? null : Math.round(kcal),
    scaledIngredients,
  };
}

/** Tổng hợp một bữa từ danh sách món thật (mâm V3 hoặc slot V1): giá, kcal, phút, theo đúng headcount trong prefs. */
export function summarizeRecipes(recipes: Recipe[], prefs: PortionPreferences) {
  const rice = RICE_OPTIONS.find((r) => r.id === prefs.riceId) ?? RICE_OPTIONS[0];
  const isLowCarb = prefs.dietModes.includes('eat_clean') || prefs.dietModes.includes('low_sugar');
  const gramsRicePerPerson = isLowCarb ? 45 : 75;
  const riceGramsTotal = gramsRicePerPerson * prefs.peopleCount;
  const riceCost = roundVND((riceGramsTotal / 1000) * rice.pricePerKg);
  const riceKcalPerPerson = Math.round((gramsRicePerPerson / 100) * rice.kcalPer100gRaw);

  const dishes = recipes.map((recipe) => {
    const stats = getDishScaledStats(recipe, prefs);
    return { recipe, price: stats.totalPrice, kcal: stats.kcalPerPerson };
  });
  const priceComplete = dishes.every((d) => d.price !== null);
  const kcalComplete = dishes.every((d) => d.kcal !== null);
  const dishesCost = dishes.reduce((s, d) => s + (d.price ?? 0), 0);
  const dishesKcal = dishes.reduce((s, d) => s + (d.kcal ?? 0), 0);
  const totalCost = priceComplete ? roundVND(dishesCost + riceCost) : null;
  const costPerPerson = totalCost === null ? null : Math.round(totalCost / Math.max(1, prefs.peopleCount));
  const kcalPerPerson = kcalComplete ? dishesKcal + riceKcalPerPerson : null;
  const minutes = recipes.reduce((s, r) => s + r.prepMinutes, 0);

  return { totalCost, costPerPerson, kcalPerPerson, priceComplete, kcalComplete, riceCost, riceGramsTotal, minutes, dishes };
}

export function calculateMealSummary(
  courses: MealCourses,
  prefs: PortionPreferences
): ReturnType<typeof summarizeRecipes> & {
  activeRecipes: Array<{ slot: keyof MealCourses; label: string; recipe: Recipe; price: number | null; kcal: number | null }>;
} {
  const slotOrder: Array<{ slot: keyof MealCourses; label: string }> = [
    { slot: 'main', label: 'Món chính' },
    { slot: 'soup', label: 'Canh' },
    { slot: 'middle', label: 'Món giữa' },
    { slot: 'side', label: 'Món ăn kèm' },
    { slot: 'dessert', label: 'Tráng miệng' },
  ];
  // Ô trống bị bỏ qua. Không còn bỏ món theo veggieLevel: mức rau đã nằm trong định lượng món.
  const slotDishes = slotOrder.flatMap(({ slot, label }) => {
    const id = courses[slot];
    const recipe = id ? RECIPE_MAP[id] : undefined;
    return recipe ? [{ slot, label, recipe }] : [];
  });
  const summary = summarizeRecipes(slotDishes.map((d) => d.recipe), prefs);
  const activeRecipes = slotDishes.map((d, i) => ({
    slot: d.slot,
    label: d.label,
    recipe: d.recipe,
    price: summary.dishes[i].price,
    kcal: summary.dishes[i].kcal,
  }));
  return { ...summary, activeRecipes };
}

export function buildPortionSummaryLine(prefs: PortionPreferences): string {
  const modeLabels = prefs.dietModes
    .map((id) => DIET_MODES.find((m) => m.id === id)?.shortLabel)
    .filter(Boolean)
    .join(', ');

  const vegText =
    prefs.veggieLevel === 'none'
      ? 'không rau kèm'
      : prefs.veggieLevel === 'extra'
      ? 'nhiều rau'
      : 'rau vừa';

  const habitText =
    prefs.mainCookingHabit === 'cook_once'
      ? 'trưa nấu dư ăn tối'
      : 'mỗi bữa nấu riêng';

  const rice =
    RICE_OPTIONS.find((r) => r.id === prefs.riceId) ?? RICE_OPTIONS[0];
  const shortRice = rice.isBrownRice
    ? 'gạo lứt'
    : rice.id === 'gao_st25'
    ? 'gạo ST25'
    : rice.id === 'gao_deo'
    ? 'gạo dẻo'
    : 'gạo thơm';

  return `${modeLabels || 'Ăn bình thường'} · ${vegText} · ${habitText} · ${shortRice}`;
}

export function getAlternativesForSlot(
  slot: DishCategory,
  currentId: string,
  prefs: PortionPreferences
): Recipe[] {
  const isVegan = prefs.dietModes.includes('vegan');
  const pool = RECIPES.filter(
    (r) => r.category === slot && (!isVegan || r.tags.vegan)
  );
  if (pool.length <= 1) {
    return RECIPES.filter((r) => r.category === slot);
  }
  return pool.filter((r) => r.id !== currentId);
}

/** Khoá gộp đi chợ dùng chung cho mọi nguồn (mâm, modal, thêm thủ công): tên chuẩn hoá + đơn vị đã quy đổi. */
export function marketKeyOf(name: string, unit: string): string {
  const base = toBaseUnit(unit, 0);
  return `${normalizeIngredientName(name)}__${base.unit}`;
}

/** Tên nguyên liệu để gộp: bỏ khoảng trắng thừa, không phân biệt hoa/thường. */
export function normalizeIngredientName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

/** Quy đổi đơn vị về g/ml để gộp được kg với g, l với ml. */
export function toBaseUnit(unit: string, amount: number): { unit: string; amount: number } {
  const u = unit.trim().toLowerCase();
  if (u === 'kg') return { unit: 'g', amount: Math.round(amount * 1000 * 10) / 10 };
  if (u === 'g') return { unit: 'g', amount };
  if (u === 'l') return { unit: 'ml', amount: Math.round(amount * 1000 * 10) / 10 };
  if (u === 'ml') return { unit: 'ml', amount };
  return { unit: unit.trim() || unit, amount };
}

export function aggregateMarketItemsForDay(
  lunchCourses: MealCourses,
  dinnerCourses: MealCourses,
  prefs: PortionPreferences,
  dateTitle: string
): MarketChecklistItem[] {
  const map = new Map<string, MarketChecklistItem>();

  const collectMeal = (courses: MealCourses, mealLabel: string) => {
    const summary = calculateMealSummary(courses, prefs);
    for (const item of summary.activeRecipes) {
      const stats = getDishScaledStats(item.recipe, prefs);
      for (const raw of stats.scaledIngredients) {
        // Chuẩn hoá: quy đổi kg→g, l→ml và gộp theo tên không phân biệt hoa/thường, khoảng trắng
        const base = toBaseUnit(raw.unit, raw.amount);
        const ing = { ...raw, unit: base.unit, amount: base.amount };
        const key = marketKeyOf(ing.name, ing.unit);
        const existing = map.get(key);
        if (existing) {
          existing.amount = Math.round((existing.amount + ing.amount) * 10) / 10;
          existing.price =
            existing.price === null || ing.price === null
              ? null
              : roundVND(existing.price + ing.price);
          if (!existing.sourceNote.includes(item.recipe.name)) {
            existing.sourceNote += `, ${item.recipe.name}`;
          }
        } else {
          map.set(key, {
            key,
            name: ing.name,
            amount: ing.amount,
            unit: ing.unit,
            price: ing.price,
            stall: ing.stall,
            emoji: ing.emoji,
            checked: false,
            sourceNote: `${item.recipe.name} (${mealLabel} ${dateTitle})`,
          });
        }
      }
    }
  };

  collectMeal(lunchCourses, 'Trưa');
  collectMeal(dinnerCourses, 'Tối');

  // Add rice for the day
  const rice = RICE_OPTIONS.find((r) => r.id === prefs.riceId) ?? RICE_OPTIONS[0];
  const lunchSummary = calculateMealSummary(lunchCourses, prefs);
  const dinnerSummary = calculateMealSummary(dinnerCourses, prefs);
  const totalRiceGrams = lunchSummary.riceGramsTotal + dinnerSummary.riceGramsTotal;
  const totalRiceCost = lunchSummary.riceCost + dinnerSummary.riceCost;

  map.set(`rice__${rice.id}`, {
    key: `rice__${rice.id}`,
    name: rice.name,
    amount: totalRiceGrams,
    unit: 'g',
    price: totalRiceCost,
    stall: 'spice_rice',
    emoji: rice.isBrownRice ? '🌾' : '🍚',
    checked: false,
    sourceNote: `Cơm cả ngày (${dateTitle})`,
  });

  return Array.from(map.values());
}
