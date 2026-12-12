export type SexType = 'M' | 'F' | '';
export type ActivityFactorKey = '1.2' | '1.375' | '1.55' | '1.725' | '1.9';
export type GoalKey = 'emagrecimento' | 'manutencao' | 'hipertrofia' | 'recomposicao';
export type RestrictionKey = 'sem_lactose' | 'sem_gluten' | 'vegetariano' | 'vegano';
export type GroupCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';
export type MacroKey = 'protein' | 'carbs' | 'fat';
export type MacroPresetKey = 'objetivo' | 'alta_proteina' | 'low_carb' | 'high_carb';
export type MealRoutinePresetKey = 'todas' | 'sem_cafe' | 'principais_3' | 'quatro_refeicoes';

export type DietaryRestrictions = Record<RestrictionKey, boolean>;

export interface MacroSplit {
  protein: number;
  carbs: number;
  fat: number;
}

export interface MealConfig {
  id: string;
  name: string;
  time: string;
  enabled: boolean;
  sizeMultiplier: number;
  shareWeight: number;
  templateType: string;
}

export interface CustomMealItemEntry {
  groupCode: GroupCode;
  foodName: string;
  portions: number;
  pinned: boolean;
}

export interface AppState {
  patientName: string;
  sex: SexType;
  age: number | null;
  weight: number | null;
  height: number | null;
  activityFactor: string;
  goal: GoalKey;
  calorieOffset: number;
  customMacroOverride: boolean;
  macroSplit: MacroSplit;
  restrictions: DietaryRestrictions;
  mealConfigs: MealConfig[];
  customMealItems: Record<string, CustomMealItemEntry[]>;
  menuVariationSeed: number;
  autoBalanceTargets: boolean;
  includeMetabolicInPdf: boolean;
  includeShoppingInPdf: boolean;
  darkMode: boolean | null;
}

export interface ActivityFactorSpec {
  key: string;
  name: string;
  factor: number;
  desc: string;
}

export interface ActivityBreakdownItem extends ActivityFactorSpec {
  isSelected: boolean;
  getExact: number;
  getRounded: number;
}

export interface GoalConfig {
  label: string;
  shortBadge: string;
  multiplier: number;
  macroSplit: MacroSplit;
  guidelinesTitle: string;
  guidelines: string[];
}

export interface FoodItemSpec {
  food: string;
  measure: string;
  grams: number;
  kcal: number;
  p: number;
  c: number;
  f: number;
  fib: number;
  tags: RestrictionKey[];
}

export interface SubstitutionGroup {
  code: GroupCode;
  title: string;
  subtitle: string;
  sector: string;
  items: FoodItemSpec[];
}

export interface MenuTemplateItem {
  groupCode: GroupCode;
  foodName: string;
  portions: number;
}

export interface MenuTheme {
  name: string;
  meals: Record<string, MenuTemplateItem[]>;
}

export interface MealComboSuggestion {
  label: string;
  items: MenuTemplateItem[];
}

export interface CookingFactorSpec {
  fc: number;
  rawLabel?: string;
  unitType?: 'egg' | 'tuna_can' | 'liquid';
}

export interface NutrientsSummary {
  kcal: number;
  p: number;
  c: number;
  f: number;
  fib: number;
}

export interface BuiltMealItem {
  groupCode: GroupCode;
  groupTitle: string;
  sector: string;
  foodName: string;
  portions: number;
  pinned: boolean;
  qty: string;
  grams: number;
  kcal: number;
  p: number;
  c: number;
  f: number;
  fib: number;
}

export interface BuiltMeal {
  id: string;
  meal: string;
  time: string;
  sizeMultiplier: number;
  isCustomEdited: boolean;
  items: BuiltMealItem[];
  nutrients: NutrientsSummary;
}

export interface DietPlanResult {
  meals: BuiltMeal[];
  totals: NutrientsSummary;
  actualPercentages: {
    proteinPct: number;
    carbsPct: number;
    fatPct: number;
  };
}

export interface MacroTargets {
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
  proteinKcal: number;
  carbsKcal: number;
  fatKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  proteinPerKg: number;
  carbsPerKg: number;
  fatPerKg: number;
}

export interface BmiDetails {
  bmi: number;
  minHealthyKg: number;
  maxHealthyKg: number;
  shortBadge: string;
  badgeClasses: string;
  headerTextClass: string;
  pointerBgClass: string;
  pointerArrowClass: string;
  activeSegmentIndex: number;
  pointerPercent: number;
}

export interface EvaluationResult {
  isComplete: boolean;
  sex: SexType;
  sexLabel: string;
  age: number;
  weight: number;
  height: number;
  tmbExact: number;
  tmbRounded: number;
  formulaText: string;
  substitutionText: string;
  categoriesBreakdown: ActivityBreakdownItem[];
  activeCategory: ActivityBreakdownItem;
  goalConfig: GoalConfig;
  baseMetaKcal: number;
  finalMetaKcal: number;
  waterMl: number;
  waterLiters: number;
  waterCups: number;
  waterBottles: number;
  macroTargets: MacroTargets;
  bmiDetails: BmiDetails;
  dietPlan: DietPlanResult;
}

export interface ShoppingItem {
  key: string;
  foodName: string;
  groupCode: GroupCode;
  weeklyCookedGrams: number;
  weeklyPortions: number;
  amountText: string;
}

export interface ShoppingSector {
  sectorName: string;
  items: ShoppingItem[];
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'warning';
}
