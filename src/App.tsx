import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Home, ShoppingBasket } from 'lucide-react';
import { HomeScreen } from './v2/HomeScreen';
import { MarketScreen } from './v2/MarketScreen';
import { PantryScreen, type LibraryItem } from './v2/PantryScreen';
import type { ChoeMood } from './v2/ChoeMascot';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { RECIPES } from './data/recipes';
import { DISH_TAGS } from './data/mealTags';
import { RICE_OPTIONS } from './data/dietModes';
import { getDishScaledStats, roundVND, toDateISO } from './utils/mealEngine';
import {
  DEFAULT_SETUP,
  buildBasePool,
  getRecentDishIds,
  pickMeal,
  type MealSetup,
  type PoolDish,
} from './utils/randomMeal';
import {
  customToPoolDish,
  customToRecipe,
  loadCustomDishes,
  saveCustomDishes,
  type CustomDish,
} from './utils/customDishes';
import type { MarketChecklistItem, PortionPreferences, Recipe } from './types';

type TabId = 'home' | 'market' | 'pantry';

const STATE_KEY = 'choe_v2_state';

interface SavedState {
  people: number;
  setup: MealSetup;
  comboIds: string[];
  lockedIds: string[];
  confirmedDate: string | null;
  history: Array<{ date: string; ids: string[] }>;
  marketItems: MarketChecklistItem[];
  marketSourceLabel: string;
  savedRecipeIds: string[];
}

function loadState(): Partial<SavedState> {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? (JSON.parse(raw) as Partial<SavedState>) : {};
  } catch {
    return {};
  }
}

function buildMarketItems(recipes: Recipe[], prefs: PortionPreferences, sourceLabel: string): MarketChecklistItem[] {
  const map = new Map<string, MarketChecklistItem>();
  for (const recipe of recipes) {
    const stats = getDishScaledStats(recipe, prefs);
    for (const ing of stats.scaledIngredients) {
      const key = `${ing.name}__${ing.unit}`;
      const existing = map.get(key);
      if (existing) {
        existing.amount = Math.round((existing.amount + ing.amount) * 10) / 10;
        existing.price = roundVND(existing.price + ing.price);
        if (!existing.sourceNote.includes(recipe.name)) existing.sourceNote += `, ${recipe.name}`;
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
          sourceNote: recipe.name,
        });
      }
    }
  }

  // Cơm: 75 g gạo/người cho một bữa (gạo lứt dùng 45 g)
  const rice = RICE_OPTIONS.find((r) => r.id === prefs.riceId) ?? RICE_OPTIONS[0];
  const gramsPerPerson = rice.isBrownRice ? 45 : 75;
  const grams = gramsPerPerson * prefs.peopleCount;
  map.set(`rice__${rice.id}`, {
    key: `rice__${rice.id}`,
    name: rice.name,
    amount: grams,
    unit: 'g',
    price: roundVND((grams / 1000) * rice.pricePerKg),
    stall: 'spice_rice',
    emoji: rice.isBrownRice ? '🌾' : '🍚',
    checked: false,
    sourceNote: 'Cơm bữa tối',
  });

  return Array.from(map.values()).map((i) => ({ ...i, sourceNote: `${i.sourceNote} · ${sourceLabel}` }));
}

const SOURCE_LABEL = 'Mâm tối nay';

export const App: React.FC = () => {
  const todayISO = useMemo(() => toDateISO(new Date()), []);
  const isWeekend = useMemo(() => {
    const d = new Date().getDay();
    return d === 0 || d === 6;
  }, []);

  const [saved] = useState<Partial<SavedState>>(() => loadState());
  const [tab, setTab] = useState<TabId>('home');

  const [people, setPeople] = useState<number>(saved.people ?? 2);
  const [setup, setSetup] = useState<MealSetup>(saved.setup ?? DEFAULT_SETUP);
  const [lockedIds, setLockedIds] = useState<string[]>(saved.lockedIds ?? []);
  const [comboIds, setComboIds] = useState<string[] | null>(saved.comboIds ?? null);
  const [confirmedDate, setConfirmedDate] = useState<string | null>(saved.confirmedDate ?? null);
  const [history, setHistory] = useState<Array<{ date: string; ids: string[] }>>(saved.history ?? []);
  const [marketItems, setMarketItems] = useState<MarketChecklistItem[]>(saved.marketItems ?? []);
  const [marketSourceLabel, setMarketSourceLabel] = useState<string>(saved.marketSourceLabel ?? SOURCE_LABEL);
  const [savedRecipeIds, setSavedRecipeIds] = useState<string[]>(saved.savedRecipeIds ?? []);

  const [customDishes, setCustomDishes] = useState<CustomDish[]>(() => loadCustomDishes());
  const [pickState, setPickState] = useState<'idle' | 'thinking' | 'ready' | 'empty'>(
    saved.comboIds && saved.comboIds.length ? 'ready' : 'idle'
  );
  const [detailRecipe, setDetailRecipe] = useState<Recipe | null>(null);

  const pool = useMemo<PoolDish[]>(
    () => [...buildBasePool(), ...customDishes.map(customToPoolDish)],
    [customDishes]
  );

  const combo = useMemo<PoolDish[] | null>(() => {
    if (!comboIds) return null;
    const found = comboIds.map((id) => pool.find((p) => p.recipe.id === id));
    if (found.some((f) => !f)) return null;
    return found as PoolDish[];
  }, [comboIds, pool]);

  const prefs: PortionPreferences = useMemo(
    () => ({
      peopleCount: people,
      dietModes: setup.vegan ? ['vegan'] : ['normal'],
      mainCookingHabit: 'cook_once',
      veggieLevel: 'normal',
      riceId: 'gao_thom',
    }),
    [people, setup.vegan]
  );

  // Lưu trạng thái
  useEffect(() => {
    const state: SavedState = {
      people,
      setup,
      comboIds: comboIds ?? [],
      lockedIds,
      confirmedDate,
      history,
      marketItems,
      marketSourceLabel,
      savedRecipeIds,
    };
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      // bỏ qua lỗi lưu trữ
    }
  }, [people, setup, comboIds, lockedIds, confirmedDate, history, marketItems, marketSourceLabel, savedRecipeIds]);

  useEffect(() => {
    saveCustomDishes(customDishes);
  }, [customDishes]);

  const runPick = useCallback(
    (opts: { lockedIds: string[]; excludeIds?: string[]; avoidKey?: string }) => {
      setPickState('thinking');
      window.setTimeout(() => {
        const result = pickMeal({
          pool,
          setup,
          lockedIds: opts.lockedIds,
          excludeIds: opts.excludeIds,
          avoidKey: opts.avoidKey,
          recentIds: getRecentDishIds(history, todayISO),
          isWeekend,
        });
        if (result) {
          setComboIds(result.combo.map((d) => d.recipe.id));
          setLockedIds(opts.lockedIds.filter((id) => result.combo.some((d) => d.recipe.id === id)));
          setConfirmedDate(null);
          setPickState('ready');
        } else {
          setPickState('empty');
        }
      }, 350);
    },
    [pool, setup, history, todayISO, isWeekend]
  );

  const currentKey = combo ? combo.map((d) => d.recipe.id).sort().join('|') : undefined;

  const handleStart = () => runPick({ lockedIds: [], avoidKey: currentKey });
  const handleRerollAll = () => runPick({ lockedIds, avoidKey: currentKey });
  const handleSwapOne = (id: string) => {
    if (!combo) return;
    const others = combo.map((d) => d.recipe.id).filter((x) => x !== id);
    runPick({ lockedIds: others, excludeIds: [id], avoidKey: currentKey });
  };
  const handleToggleLock = (id: string) => {
    setLockedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSetupChange = (patch: Partial<MealSetup>) => {
    setSetup((prev) => ({ ...prev, ...patch }));
    // Đổi số món / độ phức tạp / chay thì bộ cũ không còn áp dụng: chờ gợi ý lại
    setComboIds(null);
    setLockedIds([]);
    setConfirmedDate(null);
    setPickState('idle');
  };

  const handleConfirm = () => {
    if (!combo) return;
    setHistory((prev) => [
      ...prev.filter((h) => h.date !== todayISO),
      { date: todayISO, ids: combo.map((d) => d.recipe.id) },
    ].slice(-14));
    setConfirmedDate(todayISO);
  };

  const handleLoadMarket = () => {
    if (!combo) return;
    setMarketItems((prev) => {
      const fresh = buildMarketItems(combo.map((d) => d.recipe), prefs, SOURCE_LABEL);
      // giữ trạng thái đã mua cho những món vẫn còn trong danh sách
      const checked = new Set(prev.filter((i) => i.checked).map((i) => i.key));
      return fresh.map((i) => ({ ...i, checked: checked.has(i.key) }));
    });
    setMarketSourceLabel(SOURCE_LABEL);
  };

  const handleOpenDetail = (recipe: Recipe) => setDetailRecipe(recipe);

  const handleAddRecipeToMarket = (recipe: Recipe) => {
    const extra = buildMarketItems([recipe], prefs, recipe.name);
    setMarketItems((prev) => {
      const map = new Map(prev.map((i) => [i.key, i]));
      for (const item of extra) {
        const existing = map.get(item.key);
        if (existing) {
          map.set(item.key, { ...existing, amount: existing.amount + item.amount, price: existing.price + item.price });
        } else {
          map.set(item.key, item);
        }
      }
      return Array.from(map.values());
    });
    setTab('market');
    setDetailRecipe(null);
  };

  const libraryItems = useMemo<LibraryItem[]>(() => {
    const base: LibraryItem[] = RECIPES.map((recipe) => ({ recipe, tags: DISH_TAGS[recipe.id] }));
    const custom: LibraryItem[] = customDishes.map((c) => ({
      recipe: customToRecipe(c),
      tags: c.tags,
      custom: c,
    }));
    return [...base, ...custom];
  }, [customDishes]);

  const handleSaveCustom = (dish: CustomDish) => {
    setCustomDishes((prev) => {
      const exists = prev.some((d) => d.id === dish.id);
      return exists ? prev.map((d) => (d.id === dish.id ? dish : d)) : [...prev, dish];
    });
  };

  const handleDeleteCustom = (id: string) => {
    setCustomDishes((prev) => prev.filter((d) => d.id !== id));
    if (comboIds?.includes(id)) {
      setComboIds(null);
      setLockedIds([]);
      setPickState('idle');
    }
  };

  const toggleSaved = (recipeId: string) => {
    setSavedRecipeIds((prev) => (prev.includes(recipeId) ? prev.filter((x) => x !== recipeId) : [...prev, recipeId]));
  };

  const mood: ChoeMood =
    pickState === 'thinking'
      ? 'thinking'
      : pickState === 'empty'
      ? 'empty'
      : combo
      ? 'ready'
      : 'idle';

  const NAV: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Trang chủ', icon: <Home size={20} aria-hidden /> },
    { id: 'market', label: 'Đi chợ', icon: <ShoppingBasket size={20} aria-hidden /> },
    { id: 'pantry', label: 'Kho món', icon: <BookOpen size={20} aria-hidden /> },
  ];

  return (
    <div className="min-h-dvh bg-[#FFF7F5] text-[#50333D]">
      <main className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        {tab === 'home' && (
          <HomeScreen
            people={people}
            setup={setup}
            combo={combo}
            mood={mood}
            lockedIds={lockedIds}
            confirmed={confirmedDate === todayISO}
            onPeopleChange={setPeople}
            onSetupChange={handleSetupChange}
            onStart={handleStart}
            onRerollAll={handleRerollAll}
            onSwapOne={handleSwapOne}
            onToggleLock={handleToggleLock}
            onConfirm={handleConfirm}
            onOpenDetail={handleOpenDetail}
          />
        )}
        {tab === 'market' && (
          <MarketScreen
            items={marketItems}
            sourceLabel={marketSourceLabel}
            hasMeal={!!combo}
            onLoad={handleLoadMarket}
            onToggle={(key) =>
              setMarketItems((prev) => prev.map((i) => (i.key === key ? { ...i, checked: !i.checked } : i)))
            }
            onAddCustom={(name, price) =>
              setMarketItems((prev) => [
                ...prev,
                {
                  key: `manual__${name}__${Date.now()}`,
                  name,
                  amount: 1,
                  unit: 'phần',
                  price,
                  stall: 'veggie_fruit',
                  emoji: '🛒',
                  checked: false,
                  sourceNote: 'Thêm tay',
                },
              ])
            }
            onClearChecked={() => setMarketItems((prev) => prev.filter((i) => !i.checked))}
          />
        )}
        {tab === 'pantry' && (
          <PantryScreen
            items={libraryItems}
            onOpenDetail={handleOpenDetail}
            onSaveCustom={handleSaveCustom}
            onDeleteCustom={handleDeleteCustom}
          />
        )}
      </main>

      <nav
        aria-label="Điều hướng chính"
        className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#D9A0AC] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        <ul className="mx-auto grid max-w-md grid-cols-3">
          {NAV.map((item) => {
            const active = tab === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[60px] w-full flex-col items-center justify-center gap-0.5 text-xs font-bold transition-colors duration-200 ${
                    active ? 'text-[#8B2948]' : 'text-[#B69AA4]'
                  }`}
                >
                  <span className={`flex h-8 w-14 items-center justify-center rounded-full ${active ? 'bg-[#FCE4EC]' : ''}`}>{item.icon}</span>
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <RecipeDetailModal
        recipe={detailRecipe}
        prefs={prefs}
        isSaved={detailRecipe ? savedRecipeIds.includes(detailRecipe.id) : false}
        onClose={() => setDetailRecipe(null)}
        onToggleSave={toggleSaved}
        onAddIngredientsToMarket={handleAddRecipeToMarket}
      />
    </div>
  );
};

export default App;
