import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarHeart,
  Monitor,
  ShoppingBasket,
  Smartphone,
  Utensils,
} from 'lucide-react';
import { TodayTab, type ChoeDinnerView } from './components/TodayTab';
import { RECIPES } from './data/recipes';
import {
  CHOE_TRAY_STORAGE_KEY,
  trayKey,
  type TrayMeal,
  createTray,
  changeDishCount,
  changeMode,
  emptyTray,
  freshTray,
  getEnginePool,
  isValidTray,
  parseTrayStore,
  pruneTrayStore,
  rerollDish,
  recentDishIds,
  rerollTray,
  sanitizeTray,
  serializeTrayStore,
  toggleLock,
  trayToMealCourses,
  validOrEmpty,
  type ChoeTray,
  type DishCount,
  type TrayResult,
  type TrayStore,
} from './utils/choeTrayStore';
import { WeeklyMenuTab, type WeekDayView, type WeekMealView } from './components/WeeklyMenuTab';
import { RecipesTab } from './components/RecipesTab';
import {
  CUSTOM_RECIPES_KEY,
  STEP_CHECKS_KEY,
  parseCustomStore,
  serializeCustomStore,
  parseStepChecks,
  serializeStepChecks,
  toggleStepCheck,
  toRecipe,
  newCustomId,
  isCustomRecipe,
  type CustomRecipeInput,
  type StepChecks,
} from './utils/userRecipeStore';
import { MarketTab } from './components/MarketTab';
import { BasketTab } from './components/BasketTab';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import {
  adaptCoursesForPreferences,
  addDaysISO,
  aggregateMarketItemsForDay,
  calculateMealSummary,
  formatVietnameseDateHeader,
  getAlternativesForSlot,
  getDefaultMenuForDate,
  getDishScaledStats,
  marketKeyOf,
  summarizeRecipes,
  roundVND,
  toBaseUnit,
  toDateISO,
} from './utils/mealEngine';
import type {
  KitchenThemeId,
  MarketChecklistItem,
  MealCourses,
  PortionPreferences,
  Recipe,
} from './types';

type TabId = 'today' | 'menu' | 'recipes' | 'market';
type RecipeView = 'library' | 'saved';

type CustomMenuOverrides = Record<
  string,
  {
    lunch?: Partial<MealCourses>;
    dinner?: Partial<MealCourses>;
  }
>;

const STORAGE_KEY = 'creamie_mam_com_state_v1';
const CHOE_TRAY_BACKUP_KEY = 'choe_v3_trays_backup_v1';

export const App: React.FC = () => {
  const todayISO = useMemo(() => toDateISO(new Date()), []);

  const [activeTab, setActiveTabState] = useState<TabId>('today');
  const [recipeView, setRecipeView] = useState<RecipeView>('library');
  const mainRef = useRef<HTMLElement | null>(null);
  // Đổi tab luôn đưa màn hình về đầu trang (cả cửa sổ lẫn khung mobile)
  const setActiveTab = (tab: TabId) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'auto' });
    if (mainRef.current) mainRef.current.scrollTop = 0;
  };
  const [selectedDateISO, setSelectedDateISO] = useState<string>(todayISO);
  const [mealType, setMealType] = useState<'lunch' | 'dinner'>('dinner');

  const [prefs, setPrefs] = useState<PortionPreferences>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.prefs) return parsed.prefs;
      }
    } catch {
      // ignore
    }
    return {
      peopleCount: 4,
      dietModes: ['normal'],
      mainCookingHabit: 'cook_once',
      veggieLevel: 'normal',
      riceId: 'gao_thom',
    };
  });

  const [overrides, setOverrides] = useState<CustomMenuOverrides>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).overrides ?? {};
    } catch {
      // ignore
    }
    return {};
  });

  const [marketItems, setMarketItems] = useState<MarketChecklistItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).marketItems ?? [];
    } catch {
      // ignore
    }
    return [];
  });

  const [marketSourceLabel, setMarketSourceLabel] = useState<string>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).marketSourceLabel ?? 'Mâm cơm hôm nay';
    } catch {
      // ignore
    }
    return 'Mâm cơm hôm nay';
  });

  const [savedRecipeIds, setSavedRecipeIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).savedRecipeIds ?? ['canh-ga-nuoc-mam', 'ca-dieu-hong-hap', 'lau-thai'];
    } catch {
      // ignore
    }
    return ['canh-ga-nuoc-mam', 'ca-dieu-hong-hap', 'lau-thai'];
  });

  const [fishTreats, setFishTreats] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).fishTreats ?? 1;
    } catch {
      // ignore
    }
    return 1;
  });

  const [kitchenTheme, setKitchenTheme] = useState<KitchenThemeId>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw).kitchenTheme ?? 'strawberry';
    } catch {
      // ignore
    }
    return 'strawberry';
  });

  // Desktop viewport preview switcher: 'web' (full responsive desktop) or 'mobile' (phone simulator shell)
  const [previewMode, setPreviewMode] = useState<'web' | 'mobile'>('web');
  const [isLargeViewport, setIsLargeViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );

  // Mâm tối V3 theo ngày (khoá localStorage riêng, không ghi đè dữ liệu V1)
  const vegan = prefs.dietModes.includes('vegan');
  const [choeBoot] = useState(() => {
    try {
      const raw = localStorage.getItem(CHOE_TRAY_STORAGE_KEY);
      const res = parseTrayStore(raw, vegan);
      // Giữ nguyên bản gốc nếu có mâm không hợp lệ (dữ liệu V1/cũ) trước khi lần lưu sau ghi đè
      if (raw && res.dropped.length > 0 && !localStorage.getItem(CHOE_TRAY_BACKUP_KEY)) {
        localStorage.setItem(CHOE_TRAY_BACKUP_KEY, raw);
      }
      return res;
    } catch {
      return { store: {} as TrayStore, dropped: [] as string[] };
    }
  });
  const [choeTrays, setChoeTrays] = useState<TrayStore>(() => choeBoot.store);

  // Active recipe detail modal
  const [modalState, setModalState] = useState<{
    recipe: Recipe;
    fromSlot?: keyof MealCourses;
    fromDishId?: string;
    /** Headcount cố định theo đúng bữa của mâm đang mở; không có thì modal tự chọn (Sổ tay). */
    people?: number;
  } | null>(null);

  // Cozy toast notification
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        CHOE_TRAY_STORAGE_KEY,
        serializeTrayStore(pruneTrayStore(choeTrays, todayISO))
      );
    } catch {
      // ignore quota
    }
  }, [choeTrays, todayISO]);

  // Bù mâm còn thiếu cho hôm nay + 7 ngày và mâm không còn hợp lệ (ví dụ đổi chế độ chay).
  useEffect(() => {
    const dates = new Set([
      selectedDateISO,
      ...Array.from({ length: 7 }, (_, i) => addDaysISO(todayISO, i)),
    ]);
    setChoeTrays((prev) => {
      let changed = false;
      const next: TrayStore = { ...prev };
      // xử lý theo thứ tự ngày tăng dần để ngày sau tránh món đã có ở ngày trước
      const ordered = Array.from(dates).sort();
      for (const d of ordered) for (const meal of ['dinner', 'lunch'] as const) {
        const key = trayKey(d, meal);
        const cur = next[key];
        if (!cur) {
          next[key] = freshTray(d, vegan, undefined, recentDishIds(next, d, meal));
          changed = true;
        } else {
          // mâm không hợp lệ (đổi chay, đổi luật thời gian, dữ liệu cũ) được làm mới, giữ khoá
          const fixed = sanitizeTray(cur, vegan, recentDishIds(next, d, meal));
          if (fixed !== cur) {
            next[key] = fixed;
            changed = true;
          }
        }
      }
      return changed ? next : prev;
    });
  }, [selectedDateISO, todayISO, vegan]);

  useEffect(() => {
    if (choeBoot.dropped.length > 0) {
      showToast('🐾 Chóe đã làm mới vài mâm tối vì dữ liệu cũ không còn hợp lệ.');
    }
    // chỉ chạy lúc khởi động
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onResize = () => setIsLargeViewport(window.innerWidth >= 900);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          prefs,
          overrides,
          marketItems,
          marketSourceLabel,
          savedRecipeIds,
          fishTreats,
          kitchenTheme,
        })
      );
    } catch {
      // ignore quota
    }
  }, [
    prefs,
    overrides,
    marketItems,
    marketSourceLabel,
    savedRecipeIds,
    fishTreats,
    kitchenTheme,
  ]);

  const trayOf = (dateISO: string, meal: TrayMeal = mealType): ChoeTray =>
    validOrEmpty(choeTrays[trayKey(dateISO, meal)] ?? emptyTray(dateISO), vegan);

  const resolveDayCourses = (dateISO: string) => {
    const base = getDefaultMenuForDate(dateISO);
    const dayOverride = overrides[dateISO];
    const lunch = adaptCoursesForPreferences(
      base,
      'lunch',
      prefs,
      dayOverride?.lunch
    );
    // Cả hai bữa lấy từ mâm V3 (2–4 món, ô thừa để trống). V1 bữa trưa chỉ còn để tham chiếu.
    void lunch;
    const lunchCourses = trayToMealCourses(trayOf(dateISO, 'lunch'));
    const dinner = trayToMealCourses(trayOf(dateISO, 'dinner'));
    return { dateISO, lunch: lunchCourses, dinner };
  };

  const currentDayPlan = resolveDayCourses(selectedDateISO);

  const weekPlans = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) =>
      resolveDayCourses(addDaysISO(todayISO, i))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayISO, prefs, overrides, choeTrays]);

  const swapSlotDish = (
    slot: keyof MealCourses,
    targetDateISO = selectedDateISO,
    targetMeal = mealType
  ) => {
    // Bữa tối dùng mâm V3 (đổi theo từng món, xem applyTray*), không đổi theo ô V1.
    if (targetMeal === 'dinner') return;
    const resolved = resolveDayCourses(targetDateISO)[targetMeal];
    const currentId = resolved[slot];
    const alternatives = getAlternativesForSlot(slot, currentId, prefs);
    if (alternatives.length === 0) return;
    const pick =
      alternatives[Math.floor(Math.random() * alternatives.length)];

    setOverrides((prev) => ({
      ...prev,
      [targetDateISO]: {
        ...prev[targetDateISO],
        [targetMeal]: {
          ...prev[targetDateISO]?.[targetMeal],
          [slot]: pick.id,
        },
      },
    }));
    showToast(`🐾 Đã đổi sang: ${pick.name}`);
  };

  // ----- Mâm tối V3 -----
  const applyTray = (dateISO: string, res: TrayResult, meal: TrayMeal, okMsg?: string) => {
    setChoeTrays((prev) => ({ ...prev, [trayKey(dateISO, meal)]: res.tray }));
    if (!res.ok) showToast(res.message);
    else if (okMsg) showToast(okMsg);
  };
  // Mâm V3 cho bữa đang xem (trưa hoặc tối)
  // Món của ngày hôm trước (cùng bữa) được ưu tiên tránh lặp, chỉ là ưu tiên mềm
  const recentFor = (dateISO: string, meal: TrayMeal): string[] => recentDishIds(choeTrays, dateISO, meal);
  const dinnerRerollTray = (dateISO = selectedDateISO) =>
    applyTray(dateISO, rerollTray(trayOf(dateISO), vegan, undefined, recentFor(dateISO, mealType)), mealType, '✨ Chóe vừa dọn mâm mới!');
  const dinnerToggleLock = (dishId: string, dateISO = selectedDateISO) =>
    applyTray(dateISO, toggleLock(trayOf(dateISO), dishId), mealType);
  const dinnerRerollDish = (dishId: string, dateISO = selectedDateISO) =>
    applyTray(dateISO, rerollDish(trayOf(dateISO), dishId, vegan), mealType, '🐾 Đã đổi món lẻ');
  const dinnerChangeCount = (count: DishCount, dateISO = selectedDateISO) =>
    applyTray(dateISO, changeDishCount(trayOf(dateISO), count, vegan, undefined, recentFor(dateISO, mealType)), mealType);
  const dinnerChangeMode = (mode: ChoeTray['mode'], dateISO = selectedDateISO) =>
    applyTray(dateISO, changeMode(trayOf(dateISO), mode, vegan, undefined, recentFor(dateISO, mealType)), mealType);
  const dinnerChangePeople = (people: number, dateISO = selectedDateISO) =>
    setChoeTrays((prev) => ({
      ...prev,
      [trayKey(dateISO, mealType)]: { ...trayOf(dateISO), people },
    }));

  const shuffleCurrentTray = () => {
    // Cả hai bữa đều dùng mâm V3 (luật ghép, khoá, 75 phút)
    dinnerRerollTray();
  };


  const randomizeWholeWeek = () => {
    const slots: Array<keyof MealCourses> = [
      'main',
      'soup',
      'middle',
      'side',
      'dessert',
    ];
    const nextOverrides: CustomMenuOverrides = { ...overrides };
    const nextTrays: TrayStore = { ...choeTrays };

    for (let i = 0; i < 7; i++) {
      const dISO = addDaysISO(todayISO, i);
      const current = resolveDayCourses(dISO);
      // Tuần: đi tuần tự, mỗi ngày tránh món của ngày trước đó (ưu tiên mềm)
      for (const meal of ['dinner', 'lunch'] as const) {
        const recent = recentDishIds(nextTrays, dISO, meal);
        nextTrays[trayKey(dISO, meal)] = rerollTray(trayOf(dISO, meal), vegan, undefined, recent).tray;
      }
      const nextDay: { lunch: Partial<MealCourses>; dinner: Partial<MealCourses> } = {
        lunch: {},
        dinner: {},
      };
      for (const m of ['lunch'] as const) {
        for (const slot of slots) {
          const alts = getAlternativesForSlot(slot, current[m][slot], prefs);
          if (alts.length > 0) {
            nextDay[m][slot] =
              alts[Math.floor(Math.random() * alts.length)].id;
          }
        }
      }
      nextOverrides[dISO] = nextDay;
    }

    setOverrides(nextOverrides);
    setChoeTrays(nextTrays);
    showToast('🪄 Đã xoay mới thực đơn 7 ngày cho cả tuần!');
  };

  // Đi chợ theo đúng số người của từng mâm (trưa và tối có thể khác nhau), gộp theo tên nguyên liệu.
  const marketItemsForDay = (dateISO: string, title: string, meals: TrayMeal[] = ['lunch', 'dinner']): MarketChecklistItem[] => {
    const plan = resolveDayCourses(dateISO);
    const lunchPrefs = { ...prefs, peopleCount: trayOf(dateISO, 'lunch').people };
    const dinnerPrefs = { ...prefs, peopleCount: trayOf(dateISO, 'dinner').people };
    const empty: MealCourses = { main: '', soup: '', middle: '', side: '', dessert: '' } as MealCourses;
    const lunchItems = meals.includes('lunch') ? aggregateMarketItemsForDay(plan.lunch, empty, lunchPrefs, title) : [];
    const dinnerItems = meals.includes('dinner') ? aggregateMarketItemsForDay(empty, plan.dinner, dinnerPrefs, title) : [];
    const map = new Map<string, MarketChecklistItem>();
    for (const it of [...lunchItems, ...dinnerItems]) {
      const ex = map.get(it.key);
      if (ex) {
        ex.amount = Math.round((ex.amount + it.amount) * 10) / 10;
        ex.price = ex.price === null || it.price === null ? null : roundVND(ex.price + it.price);
      } else map.set(it.key, { ...it });
    }
    return Array.from(map.values());
  };

  const shopForMeal = (dateISO: string, meal: TrayMeal) => {
    const header = formatVietnameseDateHeader(dateISO, todayISO);
    const items = marketItemsForDay(dateISO, header.title, [meal]);
    setMarketItems(items);
    setMarketSourceLabel(`${meal === 'lunch' ? 'Bữa trưa' : 'Bữa tối'} · ${header.title}`);
    setActiveTab('market');
    showToast(`🧺 Đã gom ${items.length} nguyên liệu cho ${meal === 'lunch' ? 'bữa trưa' : 'bữa tối'}!`);
  };

  const shopForDate = (dateISO: string) => {
    const header = formatVietnameseDateHeader(dateISO, todayISO);
    const items = marketItemsForDay(dateISO, header.title);
    setMarketItems(items);
    setMarketSourceLabel(`${header.title} (2 bữa theo số người của mâm)`);
    setActiveTab('market');
    showToast(`🧺 Đã gom ${items.length} nguyên liệu cho ${header.title}!`);
  };

  const shopWholeWeek = () => {
    const combined = new Map<string, MarketChecklistItem>();
    for (const day of weekPlans) {
      const header = formatVietnameseDateHeader(day.dateISO, todayISO);
      const dayItems = marketItemsForDay(day.dateISO, header.title);
      for (const item of dayItems) {
        const existing = combined.get(item.key);
        if (existing) {
          existing.amount =
            Math.round((existing.amount + item.amount) * 10) / 10;
          existing.price =
            existing.price === null || item.price === null
              ? null
              : roundVND(existing.price + item.price);
        } else {
          combined.set(item.key, {
            ...item,
            sourceNote: 'Thực đơn cả tuần 7 ngày',
          });
        }
      }
    }
    const list = Array.from(combined.values());
    setMarketItems(list);
    setMarketSourceLabel(`Cả tuần 7 ngày (${prefs.peopleCount} người)`);
    setActiveTab('market');
    showToast(`🧺 Đã gom nguyên liệu đi chợ cả tuần (${list.length} món)!`);
  };

  /** Thêm nguyên liệu một công thức vào Đi chợ. `people` là headcount đang hiển thị trong modal (một lần scale). */
  const addSingleRecipeToMarket = (recipe: Recipe, people?: number) => {
    const stats = getDishScaledStats(recipe, { ...prefs, peopleCount: people ?? prefs.peopleCount });
    setMarketItems((prev) => {
      const next = [...prev];
      for (const raw of stats.scaledIngredients) {
        const base = toBaseUnit(raw.unit, raw.amount);
        const ing = { ...raw, unit: base.unit, amount: base.amount };
        const key = marketKeyOf(ing.name, ing.unit);
        const idx = next.findIndex((x) => x.key === key && !x.checked);
        if (idx >= 0) {
          next[idx] = {
            ...next[idx],
            amount: Math.round((next[idx].amount + ing.amount) * 10) / 10,
            price:
              next[idx].price === null || ing.price === null
                ? null
                : roundVND(next[idx].price + ing.price),
            sourceNote: next[idx].sourceNote.includes(recipe.name)
              ? next[idx].sourceNote
              : `${next[idx].sourceNote}, ${recipe.name}`,
          };
        } else {
          next.push({
            key: next.some((x) => x.key === key) ? `${key}__${Date.now()}` : key,
            name: ing.name,
            amount: ing.amount,
            unit: ing.unit,
            price: ing.price,
            stall: ing.stall,
            emoji: ing.emoji,
            checked: false,
            sourceNote: recipe.name,
          });
        }
      }
      return next;
    });
  };

  const assignRecipeToCurrentTray = (recipe: Recipe) => {
    if (recipe.category === 'hotpot') return;
    if (mealType === 'dinner') return; // bữa tối V3 không gán thủ công từ modal
    const slot = recipe.category as keyof MealCourses;
    setOverrides((prev) => ({
      ...prev,
      [selectedDateISO]: {
        ...prev[selectedDateISO],
        [mealType]: {
          ...prev[selectedDateISO]?.[mealType],
          [slot]: recipe.id,
        },
      },
    }));
    setModalState(null);
    setActiveTab('today');
    showToast(`🍽️ Đã đặt "${recipe.name}" lên mâm!`);
  };

  // ----- Món tự tạo & tick bước nấu (lưu local, không đụng món mẫu) -----
  const [customInputs, setCustomInputs] = useState<Record<string, CustomRecipeInput>>(
    () => parseCustomStore(localStorage.getItem(CUSTOM_RECIPES_KEY)).inputs
  );
  const [stepChecks, setStepChecks] = useState<StepChecks>(
    () => parseStepChecks(localStorage.getItem(STEP_CHECKS_KEY))
  );
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_RECIPES_KEY, serializeCustomStore(customInputs));
      localStorage.setItem(STEP_CHECKS_KEY, serializeStepChecks(stepChecks));
    } catch {
      // bỏ qua lỗi lưu (hết dung lượng): ứng dụng vẫn chạy
    }
  }, [customInputs, stepChecks]);
  const allRecipes = useMemo(
    () => [...RECIPES, ...Object.entries(customInputs).map(([id, i]) => toRecipe(id, i))],
    [customInputs]
  );
  const allRecipeMap = useMemo(
    () => Object.fromEntries(allRecipes.map((r) => [r.id, r])) as Record<string, Recipe>,
    [allRecipes]
  );

  /** Số liệu tuần đọc từ đúng mâm từng bữa: món thật, headcount và trạng thái hợp lệ của mâm đó. */
  const mealViewOf = (dateISO: string, meal: TrayMeal): WeekMealView => {
    const tray = trayOf(dateISO, meal);
    const recipes = tray.dishIds.map((id) => allRecipeMap[id]).filter((r): r is Recipe => !!r);
    const valid = tray.dishIds.length > 0 && recipes.length === tray.dishCount;
    return {
      dateISO,
      meal,
      recipes,
      people: tray.people,
      dishCount: tray.dishCount,
      valid,
      notice: tray.notice,
      summary: summarizeRecipes(recipes, { ...prefs, peopleCount: tray.people }),
    };
  };
  const weekDays = useMemo<WeekDayView[]>(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const dateISO = addDaysISO(todayISO, i);
        return { dateISO, lunch: mealViewOf(dateISO, 'lunch'), dinner: mealViewOf(dateISO, 'dinner') };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [todayISO, prefs, choeTrays, vegan, allRecipeMap]
  );

  const saveCustomRecipe = (id: string | null, input: CustomRecipeInput) => {
    if (id !== null && !isCustomRecipe(id)) return; // món mẫu không sửa được
    setCustomInputs((prev) => {
      const key = id ?? newCustomId(Object.keys(prev));
      return { ...prev, [key]: input };
    });
    showToast(id ? '✏️ Đã cập nhật món tự tạo' : '✨ Đã thêm món tự tạo');
  };
  const deleteCustomRecipe = (id: string) => {
    if (!isCustomRecipe(id)) return; // bảo vệ món mẫu
    setCustomInputs((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setSavedRecipeIds((prev) => prev.filter((x) => x !== id));
    setStepChecks((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    showToast('🗑️ Đã xoá món tự tạo');
  };
  const toggleRecipeStep = (recipe: Recipe, idx: number) =>
    setStepChecks((prev) => toggleStepCheck(prev, recipe.id, idx, recipe.steps.length));

  const toggleSaveRecipe = (recipeId: string) => {
    setSavedRecipeIds((prev) =>
      prev.includes(recipeId)
        ? prev.filter((x) => x !== recipeId)
        : [...prev, recipeId]
    );
  };

  const isPhoneSimulator = isLargeViewport && previewMode === 'mobile';
  const isDesktopWide = isLargeViewport && previewMode === 'web';

  const uncheckedMarketCount = marketItems.filter((i) => !i.checked).length;

  const todayFullCost =
    (calculateMealSummary(currentDayPlan.lunch, prefs).totalCost ?? 0) +
    (calculateMealSummary(currentDayPlan.dinner, prefs).totalCost ?? 0);

  const themeClass = 'theme-pastel';

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'today', label: 'Hôm nay', icon: Utensils },
    { id: 'menu', label: 'Thực đơn', icon: CalendarHeart },
    { id: 'recipes', label: 'Sổ tay món ngon', icon: BookOpen },
    {
      id: 'market',
      label: 'Đi chợ',
      icon: ShoppingBasket,
      badge: uncheckedMarketCount > 0 ? uncheckedMarketCount : undefined,
    },
  ];

  const choeView: ChoeDinnerView = {
    tray: trayOf(selectedDateISO, mealType),
    onRerollTray: () => dinnerRerollTray(),
    onToggleLock: (id) => dinnerToggleLock(id),
    onRerollDish: (id) => dinnerRerollDish(id),
    onChangeCount: (n) => dinnerChangeCount(n),
    onChangeMode: (m) => dinnerChangeMode(m),
    onChangePeople: (n) => dinnerChangePeople(n),
    onOpenRecipe: (recipe, dishId) => setModalState({ recipe, fromDishId: dishId, people: trayOf(selectedDateISO, mealType).people }),
  };

  const renderMainContent = () => {
    switch (activeTab) {
      case 'today':
        return (
          <TodayTab
            selectedDateISO={selectedDateISO}
            todayISO={todayISO}
            mealType={mealType}
            lunchCourses={currentDayPlan.lunch}
            dinnerCourses={currentDayPlan.dinner}
            choe={choeView}
            prefs={prefs}
            isDesktopWide={isDesktopWide}
            onStepDate={(delta) =>
              setSelectedDateISO((curr) => addDaysISO(curr, delta))
            }
            onJumpToday={() => setSelectedDateISO(todayISO)}
            onChangeMealType={setMealType}
            onChangePrefs={setPrefs}
            onOpenRecipe={(recipe, slot) =>
              setModalState({ recipe, fromSlot: slot })
            }
            onSwapSlotDish={(slot) => swapSlotDish(slot)}
            onShuffleTray={shuffleCurrentTray}
            onShopThisDay={() => shopForDate(selectedDateISO)}
            onShopThisMeal={() => shopForMeal(selectedDateISO, mealType)}
          />
        );
      case 'menu':
        return (
          <WeeklyMenuTab
            todayISO={todayISO}
            selectedDateISO={selectedDateISO}
            weekDays={weekDays}
            onSelectDayMeal={(dISO, mType) => {
              setSelectedDateISO(dISO);
              setMealType(mType);
              setActiveTab('today');
            }}
            onShopWholeWeek={shopWholeWeek}
            onRandomizeWeek={randomizeWholeWeek}
          />
        );
      case 'recipes':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/mascot/choe/choe_recipe_book.png"
                alt="Chóe với sổ tay món ngon"
                width={56}
                height={56}
                loading="lazy"
                className="w-14 h-14 object-contain shrink-0"
              />
              <p className="text-sm font-bold text-[#8A5E6B]">Sổ tay món ngon của Chóe</p>
            </div>
            <div
              role="tablist"
              aria-label="Chế độ sổ tay"
              className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#FCE4EC] border-[1.5px] border-[#F3D9E0]"
            >
              {(
                [
                  { id: 'library', label: 'Tất cả món' },
                  { id: 'saved', label: `Đã lưu (${savedRecipeIds.length})` },
                ] as Array<{ id: RecipeView; label: string }>
              ).map((opt) => {
                const active = recipeView === opt.id;
                return (
                  <button
                    key={opt.id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setRecipeView(opt.id)}
                    className={`min-h-[44px] rounded-xl text-sm font-extrabold transition cursor-pointer ${
                      active
                        ? 'bg-white text-[#8B2948] shadow-[0_2px_0_#EBC3CD]'
                        : 'text-[#8A5E6B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            {recipeView === 'library' ? (
              <RecipesTab
                savedRecipeIds={savedRecipeIds}
                isDesktopWide={isDesktopWide}
                recipes={allRecipes}
                customInputs={customInputs}
                onOpenRecipe={(recipe) => setModalState({ recipe })}
                onToggleSave={toggleSaveRecipe}
                onSaveCustom={saveCustomRecipe}
                onDeleteCustom={deleteCustomRecipe}
              />
            ) : (
              <BasketTab
                savedRecipeIds={savedRecipeIds}
                recipeMap={allRecipeMap}
                prefs={prefs}
                dailyEstimatedCost={todayFullCost}
                onOpenRecipe={(recipe) => setModalState({ recipe })}
                onRemoveSaved={toggleSaveRecipe}
                onAddRecipeToMarket={addSingleRecipeToMarket}
              />
            )}
          </div>
        );
      case 'market':
        return (
          <MarketTab
            items={marketItems}
            sourceLabel={marketSourceLabel}
            onToggleItem={(key) =>
              setMarketItems((prev) =>
                prev.map((item) =>
                  item.key === key ? { ...item, checked: !item.checked } : item
                )
              )
            }
            onAddCustomItem={(name, price) =>
              setMarketItems((prev) => [
                {
                  key: `custom_${Date.now()}`,
                  name,
                  amount: 1,
                  unit: 'phần',
                  price,
                  stall: 'spice_rice',
                  emoji: '🐾',
                  checked: false,
                  sourceNote: 'Thêm thủ công',
                },
                ...prev,
              ])
            }
            onClearChecked={() =>
              setMarketItems((prev) => prev.filter((i) => !i.checked))
            }
            onLoadTodayMarket={() => shopForDate(selectedDateISO)}
          />
        );
    }
  };

  return (
    <div
      className={`min-h-screen ${
        isPhoneSimulator ? 'bg-[#FFF7F5] py-6 px-4' : themeClass
      } transition-colors duration-300`}
    >
      {/* Desktop Top Bar (Brand + Web/Mobile Frame Switcher + Desktop Tabs) */}
      {isLargeViewport && (
        <header className="max-w-6xl mx-auto mb-5 px-4 pt-3">
          <div className="cozy-card px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap">
            {/* Brand */}
            <button
              type="button"
              onClick={() => setActiveTab('today')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <img
                src="/assets/mascot/choe/choe_logo.png"
                alt="Chóe"
                width={40}
                height={40}
                className="w-10 h-10 rounded-2xl bg-[#FCE4EC] border-[1.5px] border-[#EBC3CD] object-contain"
              />
              <div>
                <div className="font-display font-extrabold text-lg text-[#50333D] leading-none">
                  Bữa Tối Của Chóe
                </div>
                <p className="text-[11px] font-bold text-[#8A5E6B] mt-0.5">
                  Gợi ý mâm cơm tối mỗi ngày
                </p>
              </div>
            </button>

            {/* Desktop Tab Bar */}
            {!isPhoneSimulator && (
              <nav className="flex items-center gap-1.5">
                {navItems.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative px-3.5 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 border-2 transition cursor-pointer ${
                        active
                          ? 'bg-[#D65376] text-white border-[#8B2948] shadow-[0_3px_0_#8B2948]'
                          : 'bg-[#FFFFFF] text-[#50333D] border-transparent hover:border-[#EBC3CD] hover:bg-[#FCE4EC]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                      {tab.badge !== undefined && (
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                            active
                              ? 'bg-white text-[#D65376]'
                              : 'bg-[#FCE4EC] text-[#D65376]'
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            )}

            {/* Web Fullscreen vs Mobile Phone Frame Toggle */}
            <div className="flex items-center rounded-2xl bg-[#FCE4EC] border-2 border-[#EBC3CD] p-1">
              <button
                type="button"
                onClick={() => setPreviewMode('web')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                  previewMode === 'web'
                    ? 'bg-white text-[#50333D] shadow-xs border border-[#EBC3CD]'
                    : 'text-[#8A5E6B]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5 text-[#D65376]" />
                <span>Giao diện Web</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('mobile')}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                  previewMode === 'mobile'
                    ? 'bg-white text-[#50333D] shadow-xs border border-[#EBC3CD]'
                    : 'text-[#8A5E6B]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5 text-[#D65376]" />
                <span>Khung Mobile</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Viewport Container (Either Wide Responsive Web OR Authentic Mobile App Shell) */}
      <div
        className={
          isPhoneSimulator
            ? `mx-auto w-[408px] h-[min(800px,calc(100vh-118px))] min-h-[640px] rounded-[46px] border-[10px] border-[#50333D] shadow-[0_25px_60px_rgba(54,30,12,0.35)] overflow-hidden relative flex flex-col ${themeClass}`
            : 'max-w-6xl mx-auto px-3.5 sm:px-5 pb-safe-nav lg:pb-12 pt-safe-top'
        }
      >
        {/* Mobile App Compact Header (Visible on Mobile Devices & Mobile Frame Mode) */}
        {(!isLargeViewport || isPhoneSimulator) && (
          <div
            className={`${
              isPhoneSimulator ? 'px-4 pt-3 pb-2' : 'mb-3'
            } flex items-center justify-between gap-2`}
          >
            <div className="flex items-center gap-2">
              <img
                src="/assets/mascot/choe/choe_logo.png"
                alt="Chóe"
                width={32}
                height={32}
                className="w-8 h-8 rounded-xl bg-[#FCE4EC] border border-[#EBC3CD] object-contain"
              />
              <span className="font-display font-extrabold text-base text-[#50333D]">
                Bữa Tối Của Chóe
              </span>
            </div>
          </div>
        )}

        {/* Scrollable Content Area */}
        <main
          ref={mainRef}
          className={
            isPhoneSimulator
              ? 'flex-1 overflow-y-auto px-3.5 pb-24 pt-1 no-scrollbar'
              : ''
          }
        >
          {renderMainContent()}
        </main>

        {/* Bottom 4-Tab Navigation Bar (Mobile & Phone Frame) */}
        {(!isLargeViewport || isPhoneSimulator) && (
          <nav
            className={`${
              isPhoneSimulator ? 'absolute' : 'fixed'
            } bottom-0 inset-x-0 z-40 bg-[#FFFFFF]/96 backdrop-blur-md border-t-2 border-[#E6D0B6] px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom,0px),0.5rem)]`}
          >
            <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
              {navItems.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative min-h-[44px] py-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                      active
                        ? 'text-[#D65376] bg-[#FCE4EC]'
                        : 'text-[#8A5E6B] hover:text-[#50333D]'
                    }`}
                  >
                    <div className="relative">
                      <Icon
                        className={`w-5 h-5 ${
                          active ? 'stroke-[2.5]' : 'stroke-[2]'
                        }`}
                      />
                      {tab.badge !== undefined && (
                        <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#D65376] text-white text-[10px] font-extrabold flex items-center justify-center">
                          {tab.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-extrabold leading-tight">
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>

      {/* Recipe Detail Modal */}
      <RecipeDetailModal
        recipe={modalState?.recipe ?? null}
        checkedSteps={modalState ? stepChecks[modalState.recipe.id] : undefined}
        onToggleStep={(idx) => modalState && toggleRecipeStep(modalState.recipe, idx)}
        prefs={prefs}
        people={modalState?.people}
        isSaved={
          modalState ? savedRecipeIds.includes(modalState.recipe.id) : false
        }
        onClose={() => setModalState(null)}
        onToggleSave={toggleSaveRecipe}
        onAddIngredientsToMarket={(recipe, people) => addSingleRecipeToMarket(recipe, people)}
        onAssignToCurrentTray={
          undefined
        }
        onSwapAlternative={
          modalState?.fromDishId
            ? () => {
                const dishId = modalState.fromDishId!;
                setModalState(null);
                dinnerRerollDish(dishId);
              }
            : modalState?.fromSlot
            ? () => {
                const slot = modalState.fromSlot!;
                setModalState(null);
                swapSlotDish(slot);
              }
            : undefined
        }
      />

      {/* Cozy Floating Toast */}
      {toastMsg && (
        <div className="fixed bottom-20 lg:bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#50333D] text-[#FFFFFF] text-xs font-extrabold shadow-xl border-2 border-[#D9A0AC] animate-bounce">
          {toastMsg}
        </div>
      )}
    </div>
  );
};

export default App;
