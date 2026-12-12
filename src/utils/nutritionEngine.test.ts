import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWeeklyShoppingData,
  computeBmiDetails,
  computeHarrisBenedictEvaluation,
  createCleanInitialState,
  hasCompleteAnthropometry,
  rebalanceMacroSplit,
  sanitizeComboItemForRestrictions,
} from './nutritionEngine';
import { formatQuarterFraction, normalizeSearchStr, scaleMeasureText } from './formatting';

test('clean initial state starts with empty anthropometry', () => {
  const state = createCleanInitialState();
  assert.equal(state.sex, '');
  assert.equal(state.age, null);
  assert.equal(state.weight, null);
  assert.equal(state.height, null);
  assert.equal(hasCompleteAnthropometry(state), false);
});

test('Harris-Benedict TMB, GET, calorie target, and hydration for male profile', () => {
  const state = createCleanInitialState();
  state.sex = 'M';
  state.age = 28;
  state.weight = 70;
  state.height = 172;
  state.activityFactor = '1.2';
  state.goal = 'emagrecimento';

  assert.equal(hasCompleteAnthropometry(state), true);
  const ev = computeHarrisBenedictEvaluation(state);

  // TMB = 66.5 + 13.75*70 + 5.003*172 - 6.755*28 = 66.5 + 962.5 + 860.516 - 189.14 = 1700.376
  assert.ok(Math.abs(ev.tmbExact - 1700.376) < 0.01);
  assert.equal(ev.tmbRounded, 1700);
  // GET = 1700 * 1.2 = 2040
  assert.equal(ev.activeCategory.getRounded, 2040);
  // Meta = round(2040 * 0.8 / 50) * 50 = round(1632 / 50) * 50 = 1650
  assert.equal(ev.finalMetaKcal, 1650);
  // Water = 70 * 35 = 2450 ml -> 2.45 L
  assert.equal(ev.waterMl, 2450);
  assert.equal(ev.waterLiters, 2.45);
});

test('Harris-Benedict TMB and minimum 1200 kcal floor for female profile', () => {
  const state = createCleanInitialState();
  state.sex = 'F';
  state.age = 45;
  state.weight = 45;
  state.height = 152;
  state.activityFactor = '1.2';
  state.goal = 'emagrecimento';
  state.calorieOffset = -300;

  const ev = computeHarrisBenedictEvaluation(state);
  // TMB = 655.1 + 9.563*45 + 1.850*152 - 4.676*45 = 655.1 + 430.335 + 281.2 - 210.42 = 1156.215
  assert.ok(Math.abs(ev.tmbExact - 1156.215) < 0.01);
  assert.equal(ev.finalMetaKcal, 1200);
});

test('BMI classification and healthy weight range follow WHO bounds', () => {
  const normal = computeBmiDetails(70, 175); // 22.857
  assert.equal(normal.shortBadge, 'Peso Normal');
  assert.equal(normal.activeSegmentIndex, 1);

  const over = computeBmiDetails(82, 175); // 26.775
  assert.equal(over.shortBadge, 'Sobrepeso');
  assert.equal(over.activeSegmentIndex, 2);

  const obese3 = computeBmiDetails(130, 170); // 44.98
  assert.equal(obese3.shortBadge, 'Obesidade III');
  assert.equal(obese3.activeSegmentIndex, 5);
});

test('rebalanceMacroSplit preserves exact sum of 100%', () => {
  const split = rebalanceMacroSplit({ protein: 32, carbs: 38, fat: 30 }, 'protein', 45);
  assert.equal(split.protein, 45);
  assert.equal(split.protein + split.carbs + split.fat, 100);
});

test('diet optimizer aligns calories close to target and respects pinned items', () => {
  const state = createCleanInitialState();
  state.sex = 'M';
  state.age = 30;
  state.weight = 80;
  state.height = 178;
  state.activityFactor = '1.55';
  state.goal = 'manutencao';

  const ev = computeHarrisBenedictEvaluation(state);
  const diff = Math.abs(ev.dietPlan.totals.kcal - ev.finalMetaKcal);
  assert.ok(diff <= 100, `Expected diet total (${ev.dietPlan.totals.kcal}) close to target (${ev.finalMetaKcal})`);

  // Check pinned item stays fixed
  state.customMealItems = {
    cafe: [
      { groupCode: 'F', foodName: 'Pão francês (com ou sem miolo)', portions: 2.5, pinned: true },
      { groupCode: 'E', foodName: 'Ovo inteiro (cozido, mexido ou omelete)', portions: 1, pinned: false },
    ],
  };
  const evPinned = computeHarrisBenedictEvaluation(state);
  const cafe = evPinned.dietPlan.meals.find((m) => m.id === 'cafe');
  assert.ok(cafe);
  assert.equal(cafe.items[0].portions, 2.5);
  assert.equal(cafe.items[0].pinned, true);
});

test('dietary restriction sanitization converts dairy/gluten/meat appropriately', () => {
  const veganRestrictions = { sem_lactose: true, sem_gluten: false, vegetariano: true, vegano: true };
  const dairyRes = sanitizeComboItemForRestrictions('H', 'Leite desnatado', false, veganRestrictions);
  assert.equal(dairyRes.groupCode, 'I');
  assert.equal(dairyRes.spec.food, 'Pasta de amendoim integral');

  const meatRes = sanitizeComboItemForRestrictions('E', 'Filé de peito de frango grelhado', false, veganRestrictions);
  assert.equal(meatRes.spec.food, 'Tofu firme (proteína vegetal)');

  const glutenRestrictions = { sem_lactose: false, sem_gluten: true, vegetariano: false, vegano: false };
  const breadRes = sanitizeComboItemForRestrictions('F', 'Pão francês (com ou sem miolo)', false, glutenRestrictions);
  assert.equal(breadRes.groupCode, 'B');
  assert.equal(breadRes.spec.food, 'Goma de tapioca hidratada');
});

test('weekly shopping list converts cooked weights to raw weights using RAW_COOKING_FACTORS', () => {
  const state = createCleanInitialState();
  state.sex = 'M';
  state.age = 28;
  state.weight = 75;
  state.height = 175;
  state.autoBalanceTargets = false;
  state.mealConfigs = state.mealConfigs.map((m) => ({ ...m, enabled: m.id === 'almoco' }));
  state.customMealItems = {
    almoco: [
      { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1, pinned: true },
      { groupCode: 'E', foodName: 'Filé de peito de frango grelhado', portions: 1, pinned: true },
    ],
  };

  const ev = computeHarrisBenedictEvaluation(state);
  const sectors = buildWeeklyShoppingData(ev);
  const allItems = sectors.flatMap((s) => s.items);
  const rice = allItems.find((i) => i.foodName === 'Arroz branco ou integral');
  const chicken = allItems.find((i) => i.foodName === 'Filé de peito de frango grelhado');

  assert.ok(rice && rice.amountText.includes('cru, rende 700 g cozido'));
  assert.ok(chicken && chicken.amountText.includes('cru, rende 700 g pronto'));
});

test('formatting helpers format quarter fractions and scale measures accurately', () => {
  assert.equal(formatQuarterFraction(0.25), '1/4');
  assert.equal(formatQuarterFraction(1.5), '1,5');
  assert.equal(formatQuarterFraction(2.75), '2 3/4');
  assert.equal(scaleMeasureText('4 colheres de sopa cheias (100g)', 1.5), '6 colheres de sopa cheias (150g)');
  assert.equal(normalizeSearchStr('Pão Francês / Tilápia'), 'pao frances / tilapia');
});
