import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DietSection } from './components/DietSection';
import { Header, QuickSectionNav } from './components/Header';
import { MacrosSection } from './components/MacrosSection';
import { MetabolismSection } from './components/MetabolismSection';
import {
  AddMealModal,
  ApplySubModal,
  MealEditorModal,
  PrintFallbackModal,
  QuickSwapModal,
} from './components/Modals';
import { ShoppingSection } from './components/ShoppingSection';
import { SubstitutionsSection } from './components/SubstitutionsSection';
import { ToastContainer } from './components/ToastContainer';
import { GOAL_CONFIGS, MACRO_PRESETS } from './data/foods';
import { getComboSuggestionsForMeal, getDefaultMealConfigs, MENU_THEMES } from './data/menus';
import type {
  AppState,
  GoalKey,
  GroupCode,
  MacroKey,
  MacroPresetKey,
  MealRoutinePresetKey,
  RestrictionKey,
  SexType,
  ToastMessage,
} from './types/nutrition';
import {
  buildPlanSummaryText,
  buildPrintTwoPageHtml,
  buildShoppingListText,
  buildStandalonePrintDocument,
  generateClinicalPDF,
} from './utils/exportPdf';
import {
  computeHarrisBenedictEvaluation,
  createCleanInitialState,
  findFoodSpec,
  hasCompleteAnthropometry,
  rebalanceMacroSplit,
  sanitizeComboItemForRestrictions,
  STORAGE_KEY,
} from './utils/nutritionEngine';

function loadInitialState(): AppState {
  const base = createCleanInitialState(null);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AppState> | null;
    if (!parsed || typeof parsed !== 'object') return base;

    return {
      ...base,
      patientName: typeof parsed.patientName === 'string' ? parsed.patientName : '',
      sex: parsed.sex === 'M' || parsed.sex === 'F' ? parsed.sex : '',
      age: typeof parsed.age === 'number' && parsed.age >= 14 && parsed.age <= 100 ? parsed.age : null,
      weight:
        typeof parsed.weight === 'number' && parsed.weight >= 30 && parsed.weight <= 300
          ? parsed.weight
          : null,
      height:
        typeof parsed.height === 'number' && parsed.height >= 120 && parsed.height <= 230
          ? parsed.height
          : null,
      activityFactor: typeof parsed.activityFactor === 'string' ? parsed.activityFactor : '1.2',
      goal: parsed.goal && parsed.goal in GOAL_CONFIGS ? parsed.goal : 'emagrecimento',
      calorieOffset: typeof parsed.calorieOffset === 'number' ? parsed.calorieOffset : 0,
      customMacroOverride: Boolean(parsed.customMacroOverride),
      macroSplit:
        parsed.macroSplit &&
        typeof parsed.macroSplit.protein === 'number' &&
        typeof parsed.macroSplit.carbs === 'number' &&
        typeof parsed.macroSplit.fat === 'number'
          ? parsed.macroSplit
          : base.macroSplit,
      restrictions: {
        ...base.restrictions,
        ...(parsed.restrictions || {}),
      },
      mealConfigs:
        Array.isArray(parsed.mealConfigs) && parsed.mealConfigs.length > 0
          ? parsed.mealConfigs
          : getDefaultMealConfigs(),
      customMealItems:
        parsed.customMealItems && typeof parsed.customMealItems === 'object'
          ? parsed.customMealItems
          : {},
      menuVariationSeed: typeof parsed.menuVariationSeed === 'number' ? parsed.menuVariationSeed : 0,
      autoBalanceTargets:
        typeof parsed.autoBalanceTargets === 'boolean' ? parsed.autoBalanceTargets : true,
      includeMetabolicInPdf:
        typeof parsed.includeMetabolicInPdf === 'boolean' ? parsed.includeMetabolicInPdf : true,
      includeShoppingInPdf:
        typeof parsed.includeShoppingInPdf === 'boolean' ? parsed.includeShoppingInPdf : true,
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : null,
    };
  } catch {
    return base;
  }
}

export default function App() {
  const [appState, setAppState] = useState<AppState>(loadInitialState);

  // Raw string inputs for smooth typing & inline validation
  const [ageInput, setAgeInput] = useState<string>(() =>
    appState.age !== null ? String(appState.age) : '',
  );
  const [weightInput, setWeightInput] = useState<string>(() =>
    appState.weight !== null ? String(appState.weight) : '',
  );
  const [heightInput, setHeightInput] = useState<string>(() =>
    appState.height !== null ? String(appState.height) : '',
  );
  const [extraWarning, setExtraWarning] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<string>('sec-metabolismo');
  const [activeMacroPreset, setActiveMacroPreset] = useState<MacroPresetKey | null>(() =>
    appState.customMacroOverride ? null : 'objetivo',
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeGroupFilter, setActiveGroupFilter] = useState<GroupCode | 'ALL'>('ALL');
  const [subPortionMultiplier, setSubPortionMultiplier] = useState<number>(1);

  // Modals
  const [editingMealId, setEditingMealId] = useState<string | null>(null);
  const [isAddMealOpen, setIsAddMealOpen] = useState<boolean>(false);
  const [quickSwapTarget, setQuickSwapTarget] = useState<{ mealId: string; itemIdx: number } | null>(
    null,
  );
  const [applySubSelection, setApplySubSelection] = useState<{
    groupCode: GroupCode;
    foodName: string;
  } | null>(null);
  const [printFallbackBlobUrl, setPrintFallbackBlobUrl] = useState<string | null>(null);
  const activePrintUrlRef = useRef<string | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'warning' = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  // Theme management
  const isDark = useMemo(() => {
    if (typeof appState.darkMode === 'boolean') return appState.darkMode;
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  }, [appState.darkMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // ignore storage errors in restricted iframes
    }
  }, [appState]);

  // Cleanup blob url on unmount
  useEffect(() => {
    return () => {
      if (activePrintUrlRef.current) {
        try {
          URL.revokeObjectURL(activePrintUrlRef.current);
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Validation warnings computed from inputs
  const validationWarnings = useMemo(() => {
    const warns: string[] = [];
    if (ageInput.trim() !== '') {
      const n = parseInt(ageInput, 10);
      if (Number.isNaN(n) || n < 14 || n > 100) {
        warns.push('Idade deve estar entre 14 e 100 anos.');
      }
    }
    if (weightInput.trim() !== '') {
      const n = parseFloat(weightInput);
      if (Number.isNaN(n) || n < 30 || n > 300) {
        warns.push('Peso deve estar entre 30 e 300 kg.');
      }
    }
    if (heightInput.trim() !== '') {
      const n = parseFloat(heightInput);
      if (Number.isNaN(n) || n < 120 || n > 230) {
        warns.push('Altura deve estar entre 120 e 230 cm.');
      }
    }
    if (warns.length === 0 && extraWarning) {
      warns.push(extraWarning);
    }
    return warns;
  }, [ageInput, weightInput, heightInput, extraWarning]);

  const ev = useMemo(() => computeHarrisBenedictEvaluation(appState), [appState]);

  const printSheetHtml = useMemo(() => {
    if (!ev.isComplete) return '';
    return buildPrintTwoPageHtml(appState, ev);
  }, [appState, ev]);

  const scrollToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const header = document.querySelector('header');
    const headerHeight = header ? header.getBoundingClientRect().height : 72;
    const rawTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clampedTop = Math.max(0, Math.min(rawTop, maxScroll));
    window.scrollTo({ top: clampedTop, behavior: 'smooth' });
    setActiveSection(sectionId);
  }, []);

  const copyTextFallback = useCallback(
    (text: string, successMsg: string) => {
      const fallbackExecCopy = () => {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.left = '-9999px';
          ta.style.top = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          showToast(successMsg);
        } catch {
          showToast('Não foi possível copiar automaticamente.', 'warning');
        }
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast(successMsg))
          .catch(() => fallbackExecCopy());
      } else {
        fallbackExecCopy();
      }
    },
    [showToast],
  );

  const requireCompleteAnthropometry = useCallback(
    (actionLabel: string): boolean => {
      if (hasCompleteAnthropometry(appState)) return true;

      setExtraWarning(`Preencha Sexo Biológico, Idade, Peso e Altura antes de ${actionLabel}.`);
      scrollToSection('sec-metabolismo');
      showToast(`Preencha Sexo, Idade, Peso e Altura para ${actionLabel}.`, 'warning');

      if (!appState.age) {
        document.getElementById('age')?.focus();
      } else if (!appState.weight) {
        document.getElementById('weight')?.focus();
      } else if (!appState.height) {
        document.getElementById('height')?.focus();
      }
      return false;
    },
    [appState, scrollToSection, showToast],
  );

  // Handlers — Section 1
  const handleAgeChange = (val: string) => {
    setAgeInput(val);
    setExtraWarning(null);
    if (val.trim() === '') {
      setAppState((prev) => ({ ...prev, age: null }));
      return;
    }
    const parsed = parseInt(val, 10);
    setAppState((prev) => ({
      ...prev,
      age: !Number.isNaN(parsed) && parsed >= 14 && parsed <= 100 ? parsed : null,
    }));
  };

  const handleWeightChange = (val: string) => {
    setWeightInput(val);
    setExtraWarning(null);
    if (val.trim() === '') {
      setAppState((prev) => ({ ...prev, weight: null }));
      return;
    }
    const parsed = parseFloat(val);
    setAppState((prev) => ({
      ...prev,
      weight: !Number.isNaN(parsed) && parsed >= 30 && parsed <= 300 ? parsed : null,
    }));
  };

  const handleHeightChange = (val: string) => {
    setHeightInput(val);
    setExtraWarning(null);
    if (val.trim() === '') {
      setAppState((prev) => ({ ...prev, height: null }));
      return;
    }
    const parsed = parseFloat(val);
    setAppState((prev) => ({
      ...prev,
      height: !Number.isNaN(parsed) && parsed >= 120 && parsed <= 230 ? parsed : null,
    }));
  };

  const handleSexChange = (sex: SexType) => {
    setExtraWarning(null);
    setAppState((prev) => ({ ...prev, sex }));
  };

  const handleGoalChange = (goal: GoalKey) => {
    setAppState((prev) => {
      if (!prev.customMacroOverride) {
        const gCfg = GOAL_CONFIGS[goal] || GOAL_CONFIGS.emagrecimento;
        return { ...prev, goal, macroSplit: { ...gCfg.macroSplit } };
      }
      return { ...prev, goal };
    });
  };

  const handleToggleRestriction = (key: RestrictionKey) => {
    setAppState((prev) => {
      const nextVal = !prev.restrictions[key];
      const nextRest = { ...prev.restrictions, [key]: nextVal };
      if (key === 'vegano' && nextVal) {
        nextRest.vegetariano = true;
        nextRest.sem_lactose = true;
      }
      return { ...prev, restrictions: nextRest };
    });
  };

  const handleResetAllData = () => {
    const clean = createCleanInitialState(appState.darkMode);
    setAppState(clean);
    setAgeInput('');
    setWeightInput('');
    setHeightInput('');
    setExtraWarning(null);
    setActiveMacroPreset('objetivo');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast('Todos os campos foram zerados.');
  };

  // Handlers — Section 2 (Macros)
  const handleApplyMacroPreset = (presetKey: MacroPresetKey) => {
    setActiveMacroPreset(presetKey);
    setAppState((prev) => {
      if (presetKey === 'objetivo') {
        const gCfg = GOAL_CONFIGS[prev.goal] || GOAL_CONFIGS.emagrecimento;
        return { ...prev, customMacroOverride: false, macroSplit: { ...gCfg.macroSplit } };
      }
      return { ...prev, customMacroOverride: true, macroSplit: { ...MACRO_PRESETS[presetKey] } };
    });
  };

  const handleSetMacroSlider = (macroKey: MacroKey, val: number) => {
    setActiveMacroPreset(null);
    setAppState((prev) => ({
      ...prev,
      customMacroOverride: true,
      macroSplit: rebalanceMacroSplit(prev.macroSplit, macroKey, val),
    }));
  };

  const handleAdjustMacroPct = (macroKey: MacroKey, delta: number) => {
    const curVal = appState.macroSplit[macroKey] || 30;
    handleSetMacroSlider(macroKey, curVal + delta);
  };

  // Handlers — Section 3 (Diet & Meals)
  const handleSelectMenuTheme = (seed: number) => {
    setAppState((prev) => ({ ...prev, menuVariationSeed: seed, customMealItems: {} }));
  };

  const handleNextMenuTheme = () => {
    const nextSeed = ((appState.menuVariationSeed || 0) + 1) % MENU_THEMES.length;
    setAppState((prev) => ({ ...prev, menuVariationSeed: nextSeed, customMealItems: {} }));
    showToast(`Alternado para ${MENU_THEMES[nextSeed].name}`);
  };

  const handleToggleMealEnabled = (mealId: string) => {
    const enabledCount = appState.mealConfigs.filter((m) => m.enabled).length;
    const target = appState.mealConfigs.find((m) => m.id === mealId);
    if (!target) return;
    if (target.enabled && enabledCount <= 1) {
      showToast('Mantenha pelo menos 1 refeição ativa no plano.', 'warning');
      return;
    }
    setAppState((prev) => ({
      ...prev,
      mealConfigs: prev.mealConfigs.map((m) =>
        m.id === mealId ? { ...m, enabled: !m.enabled } : m,
      ),
    }));
  };

  const handleSetMealSizeMultiplier = (mealId: string, mult: number) => {
    setAppState((prev) => ({
      ...prev,
      mealConfigs: prev.mealConfigs.map((m) =>
        m.id === mealId ? { ...m, sizeMultiplier: mult } : m,
      ),
    }));
  };

  const handleApplyRoutinePreset = (preset: MealRoutinePresetKey) => {
    const enabledMap: Record<MealRoutinePresetKey, string[]> = {
      todas: ['cafe', 'lanche_manha', 'almoco', 'lanche_tarde', 'jantar', 'ceia'],
      sem_cafe: ['almoco', 'lanche_tarde', 'jantar', 'ceia'],
      principais_3: ['cafe', 'almoco', 'jantar'],
      quatro_refeicoes: ['cafe', 'almoco', 'lanche_tarde', 'jantar'],
    };
    const activeIds = enabledMap[preset] || enabledMap.todas;
    const defaultIds = new Set(['cafe', 'lanche_manha', 'almoco', 'lanche_tarde', 'jantar', 'ceia']);
    setAppState((prev) => ({
      ...prev,
      mealConfigs: prev.mealConfigs.map((m) =>
        defaultIds.has(m.id) ? { ...m, enabled: activeIds.includes(m.id) } : m,
      ),
    }));
    showToast('Rotina de refeições atualizada!');
  };

  const handleResetAllMeals = () => {
    setAppState((prev) => ({
      ...prev,
      mealConfigs: getDefaultMealConfigs(),
      customMealItems: {},
    }));
    showToast('Refeições restauradas para o padrão.');
  };

  const handleDeleteCustomMeal = (mealId: string) => {
    setAppState((prev) => {
      const nextCustom = { ...prev.customMealItems };
      delete nextCustom[mealId];
      return {
        ...prev,
        mealConfigs: prev.mealConfigs.filter((m) => m.id !== mealId),
        customMealItems: nextCustom,
      };
    });
    showToast('Refeição removida do cardápio.');
  };

  const handleAdjustItemPortion = (mealId: string, itemIdx: number, delta: number) => {
    const mealObj = ev.dietPlan.meals.find((m) => m.id === mealId);
    if (!mealObj || !mealObj.items[itemIdx]) return;

    const cloned = mealObj.items.map((it) => ({
      groupCode: it.groupCode,
      foodName: it.foodName,
      portions: it.portions,
      pinned: it.pinned,
    }));
    cloned[itemIdx].portions = Math.max(
      0.25,
      Math.round((cloned[itemIdx].portions + delta) * 4) / 4,
    );
    cloned[itemIdx].pinned = true;

    setAppState((prev) => ({
      ...prev,
      customMealItems: { ...prev.customMealItems, [mealId]: cloned },
    }));
  };

  const handleToggleItemPin = (mealId: string, itemIdx: number) => {
    const mealObj = ev.dietPlan.meals.find((m) => m.id === mealId);
    if (!mealObj || !mealObj.items[itemIdx]) return;

    const cloned = mealObj.items.map((it) => ({
      groupCode: it.groupCode,
      foodName: it.foodName,
      portions: it.portions,
      pinned: it.pinned,
    }));
    const nextPinned = !cloned[itemIdx].pinned;
    cloned[itemIdx].pinned = nextPinned;

    setAppState((prev) => ({
      ...prev,
      customMealItems: { ...prev.customMealItems, [mealId]: cloned },
    }));
    showToast(
      nextPinned
        ? `Porção de ${cloned[itemIdx].foodName} fixada.`
        : `Porção de ${cloned[itemIdx].foodName} desfixada e liberada para auto-ajuste.`,
    );
  };

  // Handlers — Modals
  const handleUpdateEditedMealMeta = (mealId: string, field: 'name' | 'time', value: string) => {
    setAppState((prev) => ({
      ...prev,
      mealConfigs: prev.mealConfigs.map((m) => {
        if (m.id !== mealId) return m;
        if (field === 'name' && value.trim()) return { ...m, name: value.trim() };
        if (field === 'time') return { ...m, time: value };
        return m;
      }),
    }));
  };

  const handleApplyComboToMeal = (mealId: string, comboIdx: number) => {
    const mCfg = appState.mealConfigs.find((m) => m.id === mealId);
    if (!mCfg) return;
    const combos = getComboSuggestionsForMeal(mCfg);
    const chosen = combos[comboIdx];
    if (!chosen) return;

    const mapped = chosen.items.map((it) => {
      const san = sanitizeComboItemForRestrictions(
        it.groupCode,
        it.foodName,
        false,
        appState.restrictions,
      );
      return {
        groupCode: san.groupCode,
        foodName: san.spec.food,
        portions: it.portions || 1,
        pinned: false,
      };
    });

    setAppState((prev) => ({
      ...prev,
      customMealItems: { ...prev.customMealItems, [mealId]: mapped },
    }));
  };

  const handleRemoveEditedItem = (mealId: string, itemIdx: number) => {
    const mealObj = ev.dietPlan.meals.find((m) => m.id === mealId);
    if (!mealObj) return;
    const cloned = mealObj.items
      .filter((_, i) => i !== itemIdx)
      .map((it) => ({
        groupCode: it.groupCode,
        foodName: it.foodName,
        portions: it.portions,
        pinned: it.pinned,
      }));
    setAppState((prev) => ({
      ...prev,
      customMealItems: { ...prev.customMealItems, [mealId]: cloned },
    }));
  };

  const handleAddFoodToMeal = (mealId: string, groupCode: GroupCode, foodName: string) => {
    const mealObj = ev.dietPlan.meals.find((m) => m.id === mealId);
    if (!mealObj) return;
    const cloned = mealObj.items.map((it) => ({
      groupCode: it.groupCode,
      foodName: it.foodName,
      portions: it.portions,
      pinned: it.pinned,
    }));
    cloned.push({ groupCode, foodName, portions: 1, pinned: true });
    setAppState((prev) => ({
      ...prev,
      customMealItems: { ...prev.customMealItems, [mealId]: cloned },
    }));
  };

  const handleResetEditedMealToAuto = (mealId: string) => {
    setAppState((prev) => {
      const nextCustom = { ...prev.customMealItems };
      delete nextCustom[mealId];
      return { ...prev, customMealItems: nextCustom };
    });
    showToast('Refeição restaurada para o cálculo automático.');
  };

  const handleConfirmAddNewMeal = (name: string, time: string, templateType: string) => {
    const id = `custom_${Date.now()}`;
    setAppState((prev) => ({
      ...prev,
      mealConfigs: [
        ...prev.mealConfigs,
        {
          id,
          name,
          time,
          enabled: true,
          sizeMultiplier: 1.0,
          shareWeight: 0.85,
          templateType,
        },
      ],
    }));
    setIsAddMealOpen(false);
    showToast(`Refeição "${name}" adicionada ao cardápio!`);
  };

  const handleExecuteQuickSwap = (
    mealId: string,
    itemIdx: number,
    groupCode: GroupCode,
    newFoodName: string,
    equivPortions: number,
  ) => {
    const mealObj = ev.dietPlan.meals.find((m) => m.id === mealId);
    if (!mealObj) return;
    const cloned = mealObj.items.map((it) => ({
      groupCode: it.groupCode,
      foodName: it.foodName,
      portions: it.portions,
      pinned: it.pinned,
    }));
    cloned[itemIdx] = {
      groupCode,
      foodName: newFoodName,
      portions: equivPortions,
      pinned: false,
    };
    setAppState((prev) => ({
      ...prev,
      customMealItems: { ...prev.customMealItems, [mealId]: cloned },
    }));
    setQuickSwapTarget(null);
    showToast(`Substituído por ${newFoodName}!`);
  };

  const handleApplySubFoodToMeal = (
    mealId: string,
    groupCode: GroupCode,
    foodName: string,
    replaceIdx: number,
  ) => {
    const mealObj = ev.dietPlan.meals.find((m) => m.id === mealId);
    if (!mealObj) return;
    const spec = findFoodSpec(groupCode, foodName, appState.restrictions).item;
    const cloned = mealObj.items.map((it) => ({
      groupCode: it.groupCode,
      foodName: it.foodName,
      portions: it.portions,
      pinned: it.pinned,
    }));

    if (replaceIdx >= 0 && cloned[replaceIdx]) {
      const targetKcal = mealObj.items[replaceIdx].kcal;
      const equivPortions = Math.max(0.25, Math.round((targetKcal / Math.max(10, spec.kcal)) * 4) / 4);
      cloned[replaceIdx] = { groupCode, foodName, portions: equivPortions, pinned: false };
    } else {
      cloned.push({ groupCode, foodName, portions: 1, pinned: false });
    }

    setAppState((prev) => ({
      ...prev,
      customMealItems: { ...prev.customMealItems, [mealId]: cloned },
    }));
    setApplySubSelection(null);
    showToast(`${foodName} aplicado em ${mealObj.meal}!`);
  };

  // Export & Print handlers
  const handleCopyPlanSummary = () => {
    if (!requireCompleteAnthropometry('copiar o resumo')) return;
    const text = buildPlanSummaryText(appState, ev);
    copyTextFallback(text, 'Resumo completo do plano copiado!');
  };

  const handleCopyShoppingList = () => {
    const text = buildShoppingListText(ev);
    copyTextFallback(text, 'Lista de compras semanal copiada!');
  };

  const handleBrowserPrint = () => {
    if (!requireCompleteAnthropometry('imprimir o plano')) return;

    let printDialogTriggered = false;
    const onBeforePrint = () => {
      printDialogTriggered = true;
    };
    window.addEventListener('beforeprint', onBeforePrint, { once: true });

    try {
      window.print();
    } catch {
      printDialogTriggered = false;
    }

    setTimeout(() => {
      window.removeEventListener('beforeprint', onBeforePrint);
      if (printDialogTriggered) return;

      if (activePrintUrlRef.current) {
        try {
          URL.revokeObjectURL(activePrintUrlRef.current);
        } catch {
          // ignore
        }
      }

      const standaloneDocHtml = buildStandalonePrintDocument(appState, ev);
      const blob = new Blob([standaloneDocHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      activePrintUrlRef.current = url;

      let opened = false;
      try {
        const win = window.open(url, '_blank', 'noopener');
        if (win) opened = true;
      } catch {
        opened = false;
      }

      if (!opened) {
        setPrintFallbackBlobUrl(url);
      }
    }, 180);
  };

  // PDF sob demanda: a biblioteca só é baixada ao clicar em baixar.
  const handleDownloadPdf = async () => {
    if (!requireCompleteAnthropometry('gerar o PDF')) return;
    try {
      await generateClinicalPDF(appState, ev);
      showToast('PDF de 2 páginas gerado com sucesso!');
    } catch {
      showToast('Abrindo visualização de impressão A4...', 'warning');
      handleBrowserPrint();
    }
  };

  const editingMealConfig = editingMealId
    ? appState.mealConfigs.find((m) => m.id === editingMealId) || null
    : null;
  const editingMealObj = editingMealId
    ? ev.dietPlan.meals.find((m) => m.id === editingMealId) || null
    : null;

  return (
    <>
      <ToastContainer toasts={toasts} />

      <div id="app-shell" className="flex-1 flex flex-col">
        <Header
          isDark={isDark}
          onToggleDarkMode={() => setAppState((prev) => ({ ...prev, darkMode: !isDark }))}
          onCopyPlan={handleCopyPlanSummary}
          onPrintPlan={handleBrowserPrint}
          onDownloadPdf={handleDownloadPdf}
        />

        <main className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex-1 space-y-6">
          <QuickSectionNav activeSection={activeSection} onNavigate={scrollToSection} />

          <MetabolismSection
            state={appState}
            ev={ev}
            ageInput={ageInput}
            weightInput={weightInput}
            heightInput={heightInput}
            validationWarnings={validationWarnings}
            onPatientNameChange={(val) => setAppState((prev) => ({ ...prev, patientName: val }))}
            onSexChange={handleSexChange}
            onAgeChange={handleAgeChange}
            onWeightChange={handleWeightChange}
            onHeightChange={handleHeightChange}
            onActivityFactorChange={(val) =>
              setAppState((prev) => ({ ...prev, activityFactor: val }))
            }
            onGoalChange={handleGoalChange}
            onAdjustCalorieOffset={(delta) =>
              setAppState((prev) => ({
                ...prev,
                calorieOffset: (Number(prev.calorieOffset) || 0) + delta,
              }))
            }
            onResetCalorieOffset={() => setAppState((prev) => ({ ...prev, calorieOffset: 0 }))}
            onToggleRestriction={handleToggleRestriction}
            onClearRestrictions={() =>
              setAppState((prev) => ({
                ...prev,
                restrictions: {
                  sem_lactose: false,
                  sem_gluten: false,
                  vegetariano: false,
                  vegano: false,
                },
              }))
            }
            onToggleIncludeMetabolicPdf={(checked) =>
              setAppState((prev) => ({ ...prev, includeMetabolicInPdf: checked }))
            }
            onResetAllData={handleResetAllData}
          />

          <MacrosSection
            ev={ev}
            activePreset={activeMacroPreset}
            onApplyPreset={handleApplyMacroPreset}
            onSetMacroSlider={handleSetMacroSlider}
            onAdjustMacroPct={handleAdjustMacroPct}
          />

          <DietSection
            state={appState}
            ev={ev}
            onSelectMenuTheme={handleSelectMenuTheme}
            onNextMenuTheme={handleNextMenuTheme}
            onToggleAutoBalance={() =>
              setAppState((prev) => ({
                ...prev,
                autoBalanceTargets: prev.autoBalanceTargets === false,
              }))
            }
            onOpenAddMealModal={() => setIsAddMealOpen(true)}
            onApplyRoutinePreset={handleApplyRoutinePreset}
            onResetAllMeals={handleResetAllMeals}
            onToggleMealEnabled={handleToggleMealEnabled}
            onSetMealSizeMultiplier={handleSetMealSizeMultiplier}
            onOpenMealEditor={(mealId) => setEditingMealId(mealId)}
            onDeleteCustomMeal={handleDeleteCustomMeal}
            onToggleItemPin={handleToggleItemPin}
            onAdjustItemPortion={handleAdjustItemPortion}
            onOpenQuickSwap={(mealId, itemIdx) => setQuickSwapTarget({ mealId, itemIdx })}
          />

          <SubstitutionsSection
            restrictions={appState.restrictions}
            searchQuery={searchQuery}
            activeGroupFilter={activeGroupFilter}
            portionMultiplier={subPortionMultiplier}
            onSearchChange={setSearchQuery}
            onGroupFilterChange={setActiveGroupFilter}
            onPortionMultiplierChange={setSubPortionMultiplier}
            onUseFood={(groupCode, foodName) =>
              setApplySubSelection({ groupCode, foodName })
            }
          />

          <ShoppingSection
            ev={ev}
            includeShoppingInPdf={appState.includeShoppingInPdf}
            onToggleIncludeShoppingPdf={(checked) =>
              setAppState((prev) => ({ ...prev, includeShoppingInPdf: checked }))
            }
            onCopyShoppingList={handleCopyShoppingList}
          />
        </main>

        <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-10 transition-colors">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              <strong className="text-slate-700 dark:text-slate-200">Meu Nutricionista IA</strong> · Harris-Benedict, Hidratação Média, Dieta Dinâmica e Substituições (Grupos A–I)
            </span>
            <span>Ferramenta de apoio nutricional educativo. Consulte sempre um nutricionista registrado (CRN).</span>
          </div>
        </footer>
      </div>

      {/* Modais Interativos */}
      <MealEditorModal
        mealConfig={editingMealConfig}
        mealObj={editingMealObj}
        restrictions={appState.restrictions}
        onClose={() => setEditingMealId(null)}
        onUpdateMeta={handleUpdateEditedMealMeta}
        onApplyCombo={handleApplyComboToMeal}
        onTogglePin={handleToggleItemPin}
        onAdjustPortion={handleAdjustItemPortion}
        onRemoveItem={handleRemoveEditedItem}
        onAddFood={handleAddFoodToMeal}
        onResetMealToAuto={handleResetEditedMealToAuto}
      />

      <AddMealModal
        isOpen={isAddMealOpen}
        onClose={() => setIsAddMealOpen(false)}
        onConfirm={handleConfirmAddNewMeal}
      />

      <QuickSwapModal
        target={quickSwapTarget}
        meals={ev.dietPlan.meals}
        restrictions={appState.restrictions}
        onClose={() => setQuickSwapTarget(null)}
        onExecuteSwap={handleExecuteQuickSwap}
      />

      <ApplySubModal
        selection={applySubSelection}
        meals={ev.dietPlan.meals}
        onClose={() => setApplySubSelection(null)}
        onApplyToMeal={handleApplySubFoodToMeal}
      />

      <PrintFallbackModal
        blobUrl={printFallbackBlobUrl}
        onClose={() => setPrintFallbackBlobUrl(null)}
        onDownloadPdf={handleDownloadPdf}
      />

      {/* Folha Oculta para Impressão Nativa A4 (2 Folhas) */}
      <div id="print-sheet" dangerouslySetInnerHTML={{ __html: printSheetHtml }} />
    </>
  );
}
