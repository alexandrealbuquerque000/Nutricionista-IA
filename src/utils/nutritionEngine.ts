import {
  ACTIVITY_FACTORS,
  GOAL_CONFIGS,
  GROUP_PORTION_BOUNDS,
  RAW_COOKING_FACTORS,
  SUBSTITUTION_GROUPS,
} from '../data/foods';
import { getDefaultMealConfigs, MENU_THEMES } from '../data/menus';
import type {
  AppState,
  BmiDetails,
  BuiltMeal,
  BuiltMealItem,
  CustomMealItemEntry,
  DietaryRestrictions,
  DietPlanResult,
  EvaluationResult,
  FoodItemSpec,
  GroupCode,
  MacroKey,
  MacroSplit,
  MacroTargets,
  NutrientsSummary,
  ShoppingItem,
  ShoppingSector,
  SubstitutionGroup,
} from '../types/nutrition';
import { formatMassOrVolume, formatPtBR, formatQuarterFraction, scaleMeasureText } from './formatting';

export const STORAGE_KEY = 'meu_nutricionista_ia_state_v10';

export function createCleanInitialState(preserveDarkMode: boolean | null = null): AppState {
  return {
    patientName: '',
    sex: '',
    age: null,
    weight: null,
    height: null,
    activityFactor: '1.2',
    goal: 'emagrecimento',
    calorieOffset: 0,
    customMacroOverride: false,
    macroSplit: { protein: 32, carbs: 38, fat: 30 },
    restrictions: {
      sem_lactose: false,
      sem_gluten: false,
      vegetariano: false,
      vegano: false,
    },
    mealConfigs: getDefaultMealConfigs(),
    customMealItems: {},
    menuVariationSeed: 0,
    autoBalanceTargets: true,
    includeMetabolicInPdf: true,
    includeShoppingInPdf: true,
    darkMode: preserveDarkMode,
  };
}

export function hasCompleteAnthropometry(state: AppState): boolean {
  return (
    (state.sex === 'M' || state.sex === 'F') &&
    typeof state.age === 'number' &&
    state.age >= 14 &&
    state.age <= 100 &&
    typeof state.weight === 'number' &&
    state.weight >= 30 &&
    state.weight <= 300 &&
    typeof state.height === 'number' &&
    state.height >= 120 &&
    state.height <= 230
  );
}

export function isFoodAllowedByRestrictions(
  item: FoodItemSpec,
  restrictions: DietaryRestrictions,
): boolean {
  if (!item || !Array.isArray(item.tags)) return true;
  if (restrictions.vegano && !item.tags.includes('vegano')) return false;
  if (restrictions.vegetariano && !item.tags.includes('vegetariano')) return false;
  if (restrictions.sem_lactose && !item.tags.includes('sem_lactose')) return false;
  if (restrictions.sem_gluten && !item.tags.includes('sem_gluten')) return false;
  return true;
}

export function findFoodSpec(
  groupCode: GroupCode,
  foodName: string,
  restrictions: DietaryRestrictions,
): { group: SubstitutionGroup; item: FoodItemSpec } {
  const group = SUBSTITUTION_GROUPS.find((g) => g.code === groupCode) || SUBSTITUTION_GROUPS[0];
  let item = group.items.find((it) => it.food === foodName);
  if (!item) {
    item = group.items.find((it) => isFoodAllowedByRestrictions(it, restrictions)) || group.items[0];
  }
  return { group, item };
}

export function sanitizeComboItemForRestrictions(
  groupCode: GroupCode,
  foodName: string,
  preferSkim: boolean,
  restrictions: DietaryRestrictions,
): { groupCode: GroupCode; spec: FoodItemSpec } {
  let gCode: GroupCode = groupCode;
  let fName = foodName;

  if (preferSkim) {
    if (fName === 'Leite integral') fName = 'Leite desnatado';
    if (fName === 'Iogurte natural integral') fName = 'Iogurte natural desnatado';
  }

  if (restrictions.sem_gluten) {
    if (
      fName === 'Pão francês (com ou sem miolo)' ||
      fName === 'Pão de forma tradicional ou integral' ||
      fName === 'Torrada integral ou tradicional' ||
      fName === 'Pão sírio / Pão folha (Rap10)'
    ) {
      gCode = 'B';
      fName = 'Goma de tapioca hidratada';
    } else if (fName === 'Macarrão cozido (tradicional/integral)') {
      gCode = 'B';
      fName = 'Batata inglesa cozida/assada';
    }
  }

  if (restrictions.vegano) {
    if (gCode === 'H') {
      gCode = 'I';
      fName = 'Pasta de amendoim integral';
    } else if (gCode === 'E') {
      gCode = 'E';
      fName = 'Tofu firme (proteína vegetal)';
    }
  } else {
    if (restrictions.sem_lactose && gCode === 'H') {
      gCode = 'E';
      fName = 'Ovo inteiro (cozido, mexido ou omelete)';
    }
    if (
      restrictions.vegetariano &&
      gCode === 'E' &&
      fName !== 'Ovo inteiro (cozido, mexido ou omelete)' &&
      fName !== 'Tofu firme (proteína vegetal)'
    ) {
      fName = 'Ovo inteiro (cozido, mexido ou omelete)';
    }
  }

  const specObj = findFoodSpec(gCode, fName, restrictions);
  if (isFoodAllowedByRestrictions(specObj.item, restrictions)) {
    return { groupCode: specObj.group.code, spec: specObj.item };
  }

  const fallbackAllowed = specObj.group.items.find((it) => isFoodAllowedByRestrictions(it, restrictions));
  if (fallbackAllowed) {
    return { groupCode: specObj.group.code, spec: fallbackAllowed };
  }
  return { groupCode: specObj.group.code, spec: specObj.item };
}

export function computeBmiDetails(weight: number, heightCm: number): BmiDetails {
  const hMeters = heightCm / 100;
  const bmi = weight / (hMeters * hMeters);
  const minHealthyKg = 18.5 * hMeters * hMeters;
  const maxHealthyKg = 24.9 * hMeters * hMeters;

  let shortBadge = 'Normal';
  let badgeClasses = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-200';
  let headerTextClass = 'text-emerald-700 dark:text-emerald-400';
  let pointerBgClass = 'bg-emerald-600';
  let pointerArrowClass = 'border-t-emerald-600';
  let activeSegmentIndex = 1;
  let rawPercent = 28;

  if (bmi < 18.5) {
    shortBadge = 'Baixo Peso';
    badgeClasses = 'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-200';
    headerTextClass = 'text-sky-700 dark:text-sky-400';
    pointerBgClass = 'bg-sky-500';
    pointerArrowClass = 'border-t-sky-500';
    activeSegmentIndex = 0;
    const clamped = Math.max(14.0, bmi);
    rawPercent = ((clamped - 14.0) / (18.5 - 14.0)) * 16;
  } else if (bmi < 25.0) {
    shortBadge = 'Peso Normal';
    badgeClasses = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-200';
    headerTextClass = 'text-emerald-700 dark:text-emerald-400';
    pointerBgClass = 'bg-emerald-600';
    pointerArrowClass = 'border-t-emerald-600';
    activeSegmentIndex = 1;
    rawPercent = 16 + ((bmi - 18.5) / (25.0 - 18.5)) * 24;
  } else if (bmi < 30.0) {
    shortBadge = 'Sobrepeso';
    badgeClasses = 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-200';
    headerTextClass = 'text-amber-700 dark:text-amber-400';
    pointerBgClass = 'bg-amber-500';
    pointerArrowClass = 'border-t-amber-500';
    activeSegmentIndex = 2;
    rawPercent = 40 + ((bmi - 25.0) / (30.0 - 25.0)) * 20;
  } else if (bmi < 35.0) {
    shortBadge = 'Obesidade I';
    badgeClasses = 'bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-200';
    headerTextClass = 'text-orange-700 dark:text-orange-400';
    pointerBgClass = 'bg-orange-500';
    pointerArrowClass = 'border-t-orange-500';
    activeSegmentIndex = 3;
    rawPercent = 60 + ((bmi - 30.0) / (35.0 - 30.0)) * 16;
  } else if (bmi < 40.0) {
    shortBadge = 'Obesidade II';
    badgeClasses = 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-200';
    headerTextClass = 'text-red-700 dark:text-red-400';
    pointerBgClass = 'bg-red-500';
    pointerArrowClass = 'border-t-red-500';
    activeSegmentIndex = 4;
    rawPercent = 76 + ((bmi - 35.0) / (40.0 - 35.0)) * 14;
  } else {
    shortBadge = 'Obesidade III';
    badgeClasses = 'bg-red-200 text-red-900 dark:bg-red-950 dark:text-red-200';
    headerTextClass = 'text-red-800 dark:text-red-400';
    pointerBgClass = 'bg-red-800';
    pointerArrowClass = 'border-t-red-800';
    activeSegmentIndex = 5;
    const clamped = Math.min(45.0, bmi);
    rawPercent = 90 + ((clamped - 40.0) / (45.0 - 40.0)) * 10;
  }

  const pointerPercent = Math.max(3, Math.min(97, Math.round(rawPercent * 10) / 10));

  return {
    bmi,
    minHealthyKg,
    maxHealthyKg,
    shortBadge,
    badgeClasses,
    headerTextClass,
    pointerBgClass,
    pointerArrowClass,
    activeSegmentIndex,
    pointerPercent,
  };
}

export function computeMealItemMetrics(
  entry: CustomMealItemEntry,
  restrictions: DietaryRestrictions,
): BuiltMealItem {
  const { group, item } = findFoodSpec(entry.groupCode, entry.foodName, restrictions);
  const portions = Math.max(0.25, Math.round((Number(entry.portions) || 1) * 4) / 4);
  return {
    groupCode: group.code,
    groupTitle: group.title,
    sector: group.sector,
    foodName: item.food,
    portions,
    pinned: Boolean(entry.pinned),
    qty: scaleMeasureText(item.measure, portions),
    grams: Math.round((item.grams || 100) * portions),
    kcal: Math.round(item.kcal * portions),
    p: Math.round(item.p * portions * 10) / 10,
    c: Math.round(item.c * portions * 10) / 10,
    f: Math.round(item.f * portions * 10) / 10,
    fib: Math.round((item.fib || 0) * portions * 10) / 10,
  };
}

export function summarizeItemsNutrients(items: BuiltMealItem[]): NutrientsSummary {
  return items.reduce(
    (acc, it) => ({
      kcal: acc.kcal + it.kcal,
      p: Math.round((acc.p + it.p) * 10) / 10,
      c: Math.round((acc.c + it.c) * 10) / 10,
      f: Math.round((acc.f + it.f) * 10) / 10,
      fib: Math.round((acc.fib + it.fib) * 10) / 10,
    }),
    { kcal: 0, p: 0, c: 0, f: 0, fib: 0 },
  );
}

export function computeMultiObjectiveLoss(
  totals: Pick<NutrientsSummary, 'kcal' | 'p' | 'c' | 'f'>,
  metaKcal: number,
  macroTargets: MacroTargets,
  meals: BuiltMeal[],
  mealSharesMap: Record<string, number>,
): number {
  const kcalErr = (totals.kcal - metaKcal) / Math.max(120, metaKcal);
  const protErr = (totals.p - macroTargets.proteinG) / Math.max(18, macroTargets.proteinG);
  const carbErr = (totals.c - macroTargets.carbsG) / Math.max(20, macroTargets.carbsG);
  const fatErr = (totals.f - macroTargets.fatG) / Math.max(12, macroTargets.fatG);

  let loss =
    kcalErr * kcalErr * 14.0 +
    protErr * protErr * 11.5 +
    carbErr * carbErr * 9.5 +
    fatErr * fatErr * 9.5;

  if (meals.length > 1) {
    let sharePenalty = 0;
    meals.forEach((m) => {
      const desiredMealKcal = metaKcal * (mealSharesMap[m.id] || 1 / meals.length);
      const mealRelDiff = (m.nutrients.kcal - desiredMealKcal) / Math.max(120, desiredMealKcal);
      sharePenalty += mealRelDiff * mealRelDiff;
    });
    loss += (sharePenalty / meals.length) * 0.45;
  }

  return loss;
}

export function rebalanceDietMealsToTargets(
  meals: BuiltMeal[],
  metaKcal: number,
  macroTargets: MacroTargets,
  mealSharesMap: Record<string, number>,
  restrictions: DietaryRestrictions,
): void {
  const currentTotals = meals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + m.nutrients.kcal,
      p: acc.p + m.nutrients.p,
      c: acc.c + m.nutrients.c,
      f: acc.f + m.nutrients.f,
    }),
    { kcal: 0, p: 0, c: 0, f: 0 },
  );

  const scaleFactorP =
    currentTotals.p > 10 ? Math.max(0.6, Math.min(2.2, macroTargets.proteinG / currentTotals.p)) : 1.0;
  const scaleFactorC =
    currentTotals.c > 10 ? Math.max(0.55, Math.min(2.3, macroTargets.carbsG / currentTotals.c)) : 1.0;
  const scaleFactorF =
    currentTotals.f > 5 ? Math.max(0.5, Math.min(2.2, macroTargets.fatG / currentTotals.f)) : 1.0;

  meals.forEach((meal) => {
    meal.items = meal.items.map((it) => {
      if (it.pinned) return it;
      const bounds = GROUP_PORTION_BOUNDS[it.groupCode] || { min: 0.5, max: 3.5 };
      let groupRatio = 1.0;

      if (it.groupCode === 'E') {
        groupRatio = scaleFactorP;
      } else if (it.groupCode === 'B' || it.groupCode === 'F' || it.groupCode === 'D') {
        groupRatio = scaleFactorC;
      } else if (it.groupCode === 'I') {
        groupRatio = scaleFactorF;
      } else if (it.groupCode === 'H') {
        groupRatio = (scaleFactorP + scaleFactorC) / 2;
      } else if (it.groupCode === 'G') {
        groupRatio = Math.max(0.75, Math.min(1.5, scaleFactorC));
      } else {
        return it;
      }

      const newPortions = Math.max(
        bounds.min,
        Math.min(bounds.max, Math.round(it.portions * groupRatio * 4) / 4),
      );
      return computeMealItemMetrics(
        { groupCode: it.groupCode, foodName: it.foodName, portions: newPortions, pinned: it.pinned },
        restrictions,
      );
    });
    meal.nutrients = summarizeItemsNutrients(meal.items);
  });

  const optimizableGroups: GroupCode[] = ['E', 'B', 'F', 'D', 'H', 'I', 'G', 'C'];
  for (let step = 0; step < 64; step++) {
    const totals = meals.reduce(
      (acc, m) => ({
        kcal: acc.kcal + m.nutrients.kcal,
        p: acc.p + m.nutrients.p,
        c: acc.c + m.nutrients.c,
        f: acc.f + m.nutrients.f,
        fib: acc.fib + m.nutrients.fib,
      }),
      { kcal: 0, p: 0, c: 0, f: 0, fib: 0 },
    );

    const currentLoss = computeMultiObjectiveLoss(totals, metaKcal, macroTargets, meals, mealSharesMap);
    let bestMove: { mIdx: number; iIdx: number; nextP: number } | null = null;
    let bestLoss = currentLoss - 1e-6;

    for (let mIdx = 0; mIdx < meals.length; mIdx++) {
      const meal = meals[mIdx];
      for (let iIdx = 0; iIdx < meal.items.length; iIdx++) {
        const it = meal.items[iIdx];
        if (it.pinned) continue;
        if (!optimizableGroups.includes(it.groupCode)) continue;

        const bounds = GROUP_PORTION_BOUNDS[it.groupCode] || { min: 0.5, max: 3.5 };

        for (const delta of [-0.25, 0.25]) {
          const nextP = Math.round((it.portions + delta) * 4) / 4;
          if (nextP < bounds.min || nextP > bounds.max) continue;

          const nextMetrics = computeMealItemMetrics(
            { groupCode: it.groupCode, foodName: it.foodName, portions: nextP, pinned: it.pinned },
            restrictions,
          );
          const diffKcal = nextMetrics.kcal - it.kcal;
          const diffP = nextMetrics.p - it.p;
          const diffC = nextMetrics.c - it.c;
          const diffF = nextMetrics.f - it.f;

          const candidateTotals = {
            kcal: totals.kcal + diffKcal,
            p: totals.p + diffP,
            c: totals.c + diffC,
            f: totals.f + diffF,
          };

          const origMealNutrients = meal.nutrients;
          meal.nutrients = {
            ...origMealNutrients,
            kcal: origMealNutrients.kcal + diffKcal,
          };
          const loss = computeMultiObjectiveLoss(candidateTotals, metaKcal, macroTargets, meals, mealSharesMap);
          meal.nutrients = origMealNutrients;

          if (loss < bestLoss) {
            bestLoss = loss;
            bestMove = { mIdx, iIdx, nextP };
          }
        }
      }
    }

    if (!bestMove) break;

    const targetMeal = meals[bestMove.mIdx];
    const targetItem = targetMeal.items[bestMove.iIdx];
    targetMeal.items[bestMove.iIdx] = computeMealItemMetrics(
      {
        groupCode: targetItem.groupCode,
        foodName: targetItem.foodName,
        portions: bestMove.nextP,
        pinned: targetItem.pinned,
      },
      restrictions,
    );
    targetMeal.nutrients = summarizeItemsNutrients(targetMeal.items);
  }
}

export function buildDynamicDietPlan(
  state: AppState,
  metaKcal: number,
  macroTargets: MacroTargets,
): DietPlanResult {
  const { fatPct } = macroTargets;
  const preferSkim = (state.goal === 'emagrecimento' && fatPct <= 30) || fatPct <= 24;
  const autoBalance = state.autoBalanceTargets !== false;

  let activeConfigs = (state.mealConfigs || []).filter((m) => m.enabled);
  if (activeConfigs.length === 0) {
    const fallbackPool = state.mealConfigs && state.mealConfigs.length > 0 ? state.mealConfigs : getDefaultMealConfigs();
    activeConfigs = [fallbackPool[2] || fallbackPool[0]];
  }

  const totalAllWeight =
    activeConfigs.reduce((sum, m) => sum + (m.shareWeight || 1) * (m.sizeMultiplier || 1), 0) || 1;
  const mealSharesMap: Record<string, number> = {};
  activeConfigs.forEach((m) => {
    mealSharesMap[m.id] = ((m.shareWeight || 1) * (m.sizeMultiplier || 1)) / totalAllWeight;
  });

  const variationSeed = state.menuVariationSeed || 0;
  const theme = MENU_THEMES[variationSeed % MENU_THEMES.length] || MENU_THEMES[0];

  const meals: BuiltMeal[] = activeConfigs.map((mCfg) => {
    const customList = state.customMealItems && state.customMealItems[mCfg.id];
    if (Array.isArray(customList)) {
      const builtItems = customList.map((entry) => computeMealItemMetrics(entry, state.restrictions));
      return {
        id: mCfg.id,
        meal: mCfg.name,
        time: mCfg.time,
        sizeMultiplier: mCfg.sizeMultiplier,
        isCustomEdited: true,
        items: builtItems,
        nutrients: summarizeItemsNutrients(builtItems),
      };
    }

    const slotKey = theme.meals[mCfg.id] ? mCfg.id : mCfg.templateType || 'lanche_tarde';
    const templateEntries = theme.meals[slotKey] || theme.meals.lanche_tarde;

    const deduplicatedMap = new Map<string, CustomMealItemEntry>();
    templateEntries.forEach((tItem) => {
      const sanitized = sanitizeComboItemForRestrictions(
        tItem.groupCode,
        tItem.foodName,
        preferSkim,
        state.restrictions,
      );
      const key = `${sanitized.groupCode}::${sanitized.spec.food}`;
      const existing = deduplicatedMap.get(key);
      if (existing) {
        existing.portions += tItem.portions || 1;
      } else {
        deduplicatedMap.set(key, {
          groupCode: sanitized.groupCode,
          foodName: sanitized.spec.food,
          portions: tItem.portions || 1,
          pinned: false,
        });
      }
    });

    const builtItems = Array.from(deduplicatedMap.values()).map((e) =>
      computeMealItemMetrics(e, state.restrictions),
    );

    return {
      id: mCfg.id,
      meal: mCfg.name,
      time: mCfg.time,
      sizeMultiplier: mCfg.sizeMultiplier,
      isCustomEdited: false,
      items: builtItems,
      nutrients: summarizeItemsNutrients(builtItems),
    };
  });

  if (autoBalance) {
    rebalanceDietMealsToTargets(meals, metaKcal, macroTargets, mealSharesMap, state.restrictions);
  }

  const totals = meals.reduce(
    (acc, m) => ({
      kcal: acc.kcal + m.nutrients.kcal,
      p: Math.round((acc.p + m.nutrients.p) * 10) / 10,
      c: Math.round((acc.c + m.nutrients.c) * 10) / 10,
      f: Math.round((acc.f + m.nutrients.f) * 10) / 10,
      fib: Math.round((acc.fib + m.nutrients.fib) * 10) / 10,
    }),
    { kcal: 0, p: 0, c: 0, f: 0, fib: 0 },
  );

  const totalMacroKcal = Math.max(1, totals.p * 4 + totals.c * 4 + totals.f * 9);
  const protActualPct = Math.round(((totals.p * 4) / totalMacroKcal) * 100);
  const carbActualPct = Math.round(((totals.c * 4) / totalMacroKcal) * 100);
  const actualPercentages = {
    proteinPct: protActualPct,
    carbsPct: carbActualPct,
    fatPct: Math.max(0, 100 - protActualPct - carbActualPct),
  };

  return { meals, totals, actualPercentages };
}

export function computeHarrisBenedictEvaluation(state: AppState): EvaluationResult {
  const isComplete = hasCompleteAnthropometry(state);
  const sex = isComplete ? state.sex : 'M';
  const age = isComplete && state.age !== null ? state.age : 25;
  const weight = isComplete && state.weight !== null ? state.weight : 70;
  const height = isComplete && state.height !== null ? state.height : 170;
  const { activityFactor, goal, calorieOffset } = state;
  const isMale = sex === 'M';
  const sexLabel = !isComplete ? 'Não informado' : isMale ? 'Masculino' : 'Feminino';

  const tmbExact = isMale
    ? 66.5 + 13.75 * weight + 5.003 * height - 6.755 * age
    : 655.1 + 9.563 * weight + 1.850 * height - 4.676 * age;

  const tmbRounded = Math.round(tmbExact);

  const formulaText = !isComplete
    ? 'Masculino: TMB = 66,5 + (13,75 × Peso) + (5,003 × Altura) − (6,755 × Idade)  |  Feminino: TMB = 655,1 + (9,563 × Peso) + (1,850 × Altura) − (4,676 × Idade)'
    : isMale
      ? 'TMB = 66,5 + (13,75 × Peso_kg) + (5,003 × Altura_cm) − (6,755 × Idade_anos)'
      : 'TMB = 655,1 + (9,563 × Peso_kg) + (1,850 × Altura_cm) − (4,676 × Idade_anos)';

  const substitutionText = !isComplete
    ? 'Aguardando preenchimento de Sexo Biológico, Idade, Peso e Altura para calcular a TMB.'
    : isMale
      ? `66,5 + (13,75 × ${formatPtBR(weight, 1)}) + (5,003 × ${formatPtBR(height, 0)}) − (6,755 × ${age}) = ${formatPtBR(tmbExact, 2)} kcal/dia`
      : `655,1 + (9,563 × ${formatPtBR(weight, 1)}) + (1,850 × ${formatPtBR(height, 0)}) − (4,676 × ${age}) = ${formatPtBR(tmbExact, 2)} kcal/dia`;

  const selectedFactorNum = parseFloat(activityFactor) || 1.2;

  const categoriesBreakdown = ACTIVITY_FACTORS.map((cat) => {
    const getExact = tmbRounded * cat.factor;
    const getRounded = Math.round(getExact);
    return {
      ...cat,
      isSelected: Math.abs(cat.factor - selectedFactorNum) < 0.001,
      getExact,
      getRounded,
    };
  });

  const activeCategory = categoriesBreakdown.find((c) => c.isSelected) || categoriesBreakdown[0];
  const goalConfig = GOAL_CONFIGS[goal] || GOAL_CONFIGS.emagrecimento;

  const rawTarget = activeCategory.getRounded * goalConfig.multiplier;
  const baseMetaKcal = Math.max(1200, Math.round(rawTarget / 50) * 50);
  const finalMetaKcal = Math.max(1200, baseMetaKcal + (Number(calorieOffset) || 0));

  const waterMl = Math.round((weight * 35) / 10) * 10;
  const waterLiters = waterMl / 1000;
  const waterCups = Math.round(waterMl / 250);
  const waterBottles = waterMl / 500;

  const split = state.customMacroOverride ? state.macroSplit : goalConfig.macroSplit;

  const proteinPct = split.protein;
  const carbsPct = split.carbs;
  const fatPct = split.fat;

  const proteinKcal = Math.round(finalMetaKcal * (proteinPct / 100));
  const carbsKcal = Math.round(finalMetaKcal * (carbsPct / 100));
  const fatKcal = Math.max(0, finalMetaKcal - proteinKcal - carbsKcal);

  const proteinG = Math.round(proteinKcal / 4);
  const carbsG = Math.round(carbsKcal / 4);
  const fatG = Math.round(fatKcal / 9);
  const fiberG = Math.round((finalMetaKcal / 1000) * 14);

  const macroTargets: MacroTargets = {
    proteinPct,
    carbsPct,
    fatPct,
    proteinKcal,
    carbsKcal,
    fatKcal,
    proteinG,
    carbsG,
    fatG,
    fiberG,
    proteinPerKg: proteinG / Math.max(1, weight),
    carbsPerKg: carbsG / Math.max(1, weight),
    fatPerKg: fatG / Math.max(1, weight),
  };

  const bmiDetails = computeBmiDetails(weight, height);
  const dietPlan = buildDynamicDietPlan(state, finalMetaKcal, macroTargets);

  return {
    isComplete,
    sex,
    sexLabel,
    age,
    weight,
    height,
    tmbExact,
    tmbRounded,
    formulaText,
    substitutionText,
    categoriesBreakdown,
    activeCategory,
    goalConfig,
    baseMetaKcal,
    finalMetaKcal,
    waterMl,
    waterLiters,
    waterCups,
    waterBottles,
    macroTargets,
    bmiDetails,
    dietPlan,
  };
}

export function buildWeeklyShoppingData(ev: EvaluationResult): ShoppingSector[] {
  const sectorMap = new Map<
    string,
    Map<
      string,
      {
        key: string;
        foodName: string;
        groupCode: GroupCode;
        weeklyCookedGrams: number;
        weeklyPortions: number;
      }
    >
  >();

  ev.dietPlan.meals.forEach((meal) => {
    meal.items.forEach((item) => {
      const sector = item.sector || 'Mercearia & Geral';
      if (!sectorMap.has(sector)) {
        sectorMap.set(sector, new Map());
      }
      const foodMap = sectorMap.get(sector)!;
      const key = `${item.groupCode}::${item.foodName}`;
      const weeklyCookedGrams = (item.grams || 100) * 7;
      const weeklyPortions = (item.portions || 1) * 7;

      const existing = foodMap.get(key);
      if (existing) {
        existing.weeklyCookedGrams += weeklyCookedGrams;
        existing.weeklyPortions += weeklyPortions;
      } else {
        foodMap.set(key, {
          key,
          foodName: item.foodName,
          groupCode: item.groupCode,
          weeklyCookedGrams,
          weeklyPortions,
        });
      }
    });
  });

  const result: ShoppingSector[] = [];
  sectorMap.forEach((foodMap, sectorName) => {
    const items: ShoppingItem[] = Array.from(foodMap.values()).map((it) => {
      const conv = RAW_COOKING_FACTORS[it.foodName] || { fc: 1.0 };
      const fc = conv.fc || 1.0;
      const cookedText = formatMassOrVolume(it.weeklyCookedGrams, conv.unitType === 'liquid');

      let amountText = '';
      if (conv.unitType === 'egg') {
        const totalEggs = Math.max(1, Math.round(it.weeklyPortions * 2));
        amountText = `${totalEggs} ${totalEggs === 1 ? 'unidade' : 'unidades'} (~${cookedText})`;
      } else if (conv.unitType === 'tuna_can') {
        const cans = Math.max(0.5, Math.round((it.weeklyCookedGrams / 120) * 2) / 2);
        amountText = `${cookedText} (drenado • ~${formatQuarterFraction(cans)} ${cans === 1 ? 'lata' : 'latas'})`;
      } else if (conv.unitType === 'liquid') {
        amountText = `${cookedText} (${formatQuarterFraction(it.weeklyPortions)} porções)`;
      } else if (Math.abs(fc - 1.0) >= 0.02) {
        const rawGrams = it.weeklyCookedGrams / fc;
        const rawText = formatMassOrVolume(rawGrams, false);
        const rawTag = conv.rawLabel || 'cru';
        const yieldWord = fc > 1 ? 'cozido' : 'pronto';
        amountText = `${rawText} ${rawTag}, rende ${cookedText} ${yieldWord}`;
      } else {
        amountText = `${cookedText} (${formatQuarterFraction(it.weeklyPortions)} porções)`;
      }

      return { ...it, amountText };
    });
    result.push({ sectorName, items });
  });

  return result;
}

export function rebalanceMacroSplit(currentSplit: MacroSplit, macroKey: MacroKey, rawVal: number): MacroSplit {
  const minVal = 15;
  const maxVal = macroKey === 'carbs' ? 65 : macroKey === 'protein' ? 55 : 50;
  const val = Math.max(minVal, Math.min(maxVal, Math.round(rawVal) || 30));
  const cur: MacroSplit = { ...currentSplit, [macroKey]: val };

  const others: MacroKey[] = (['protein', 'carbs', 'fat'] as MacroKey[]).filter((k) => k !== macroKey);
  const remaining = 100 - val;
  const sumOthers = cur[others[0]] + cur[others[1]];

  if (sumOthers <= 0) {
    cur[others[0]] = Math.floor(remaining / 2);
    cur[others[1]] = remaining - cur[others[0]];
  } else {
    cur[others[0]] = Math.max(10, Math.round((cur[others[0]] / sumOthers) * remaining));
    cur[others[1]] = Math.max(10, remaining - cur[others[0]]);
    const diff = 100 - (cur[macroKey] + cur[others[0]] + cur[others[1]]);
    cur[others[1]] += diff;
  }

  return cur;
}
