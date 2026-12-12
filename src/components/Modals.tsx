import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SUBSTITUTION_GROUPS } from '../data/foods';
import { getComboSuggestionsForMeal } from '../data/menus';
import type {
  BuiltMeal,
  DietaryRestrictions,
  GroupCode,
  MealConfig,
} from '../types/nutrition';
import { formatPtBR, formatQuarterFraction, scaleMeasureText } from '../utils/formatting';
import { isFoodAllowedByRestrictions } from '../utils/nutritionEngine';

/* ============================================================================
 * MODAL 1: EDITOR COMPLETO DE REFEIÇÃO
 * ========================================================================== */
interface MealEditorModalProps {
  mealConfig: MealConfig | null;
  mealObj: BuiltMeal | null;
  restrictions: DietaryRestrictions;
  onClose: () => void;
  onUpdateMeta: (mealId: string, field: 'name' | 'time', value: string) => void;
  onApplyCombo: (mealId: string, comboIdx: number) => void;
  onTogglePin: (mealId: string, itemIdx: number) => void;
  onAdjustPortion: (mealId: string, itemIdx: number, delta: number) => void;
  onRemoveItem: (mealId: string, itemIdx: number) => void;
  onAddFood: (mealId: string, groupCode: GroupCode, foodName: string) => void;
  onResetMealToAuto: (mealId: string) => void;
}

export function MealEditorModal({
  mealConfig,
  mealObj,
  restrictions,
  onClose,
  onUpdateMeta,
  onApplyCombo,
  onTogglePin,
  onAdjustPortion,
  onRemoveItem,
  onAddFood,
  onResetMealToAuto,
}: MealEditorModalProps) {
  const [addGroup, setAddGroup] = useState<GroupCode>('A');
  const [addFoodName, setAddFoodName] = useState<string>('');

  const selectedGroup = SUBSTITUTION_GROUPS.find((g) => g.code === addGroup) || SUBSTITUTION_GROUPS[0];
  const allowedFoods = selectedGroup.items.filter((it) => isFoodAllowedByRestrictions(it, restrictions));
  const foodPool = allowedFoods.length > 0 ? allowedFoods : selectedGroup.items;

  useEffect(() => {
    if (foodPool.length > 0 && !foodPool.some((f) => f.food === addFoodName)) {
      setAddFoodName(foodPool[0].food);
    }
  }, [addGroup, foodPool, addFoodName]);

  if (!mealConfig || !mealObj) return null;

  const combos = getComboSuggestionsForMeal(mealConfig);

  return (
    <div
      id="meal-editor-modal"
      data-modal-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/80">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Personalizar Refeição
            </span>
            <h3 id="editor-modal-title" className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {mealConfig.name} ({mealObj.nutrients.kcal} kcal)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
            aria-label="Fechar editor"
          >
            <X className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div id="meal-editor-body" className="p-5 overflow-y-auto custom-scrollbar space-y-4 flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="editor-meal-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Nome da Refeição
              </label>
              <input
                id="editor-meal-name"
                type="text"
                value={mealConfig.name}
                onChange={(e) => onUpdateMeta(mealConfig.id, 'name', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-brand-600"
              />
            </div>
            <div>
              <label
                htmlFor="editor-meal-time"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Horário Sugerido
              </label>
              <input
                id="editor-meal-time"
                type="text"
                value={mealConfig.time}
                placeholder="Ex: 12:30"
                onChange={(e) => onUpdateMeta(mealConfig.id, 'time', e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-brand-600"
              />
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Aplicar Combinação Culinária Pronta
            </span>
            <div className="flex flex-wrap gap-1.5">
              {combos.map((cb, cIdx) => (
                <button
                  key={cb.label}
                  type="button"
                  onClick={() => onApplyCombo(mealConfig.id, cIdx)}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-brand-500 text-left text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
                >
                  {cb.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                Alimentos desta Refeição
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {formatPtBR(mealObj.nutrients.p, 1)}g P · {formatPtBR(mealObj.nutrients.c, 1)}g C ·{' '}
                {formatPtBR(mealObj.nutrients.f, 1)}g G
              </span>
            </div>

            <div className="space-y-2">
              {mealObj.items.map((it, idx) => (
                <div
                  key={`${it.foodName}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-900 dark:text-white">{it.foodName}</div>
                    <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {it.qty} · <strong>{it.kcal} kcal</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTogglePin(mealConfig.id, idx)}
                      className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                        it.pinned
                          ? 'bg-amber-100 dark:bg-amber-950 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                      title="Fixar porção contra reajuste automático"
                    >
                      {it.pinned ? 'Fixado' : 'Fixar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustPortion(mealConfig.id, idx, -0.25)}
                      aria-label={`Reduzir ${it.foodName}`}
                      className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-700 font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-extrabold tabular-nums">
                      {formatQuarterFraction(it.portions)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdjustPortion(mealConfig.id, idx, 0.25)}
                      aria-label={`Aumentar ${it.foodName}`}
                      className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-700 font-bold cursor-pointer"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(mealConfig.id, idx)}
                      aria-label={`Remover ${it.foodName}`}
                      className="px-2 py-1 rounded-lg bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 font-bold cursor-pointer whitespace-nowrap"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
            <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">
              Adicionar Alimento à Refeição
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <select
                id="editor-add-group"
                aria-label="Selecionar grupo alimentar"
                value={addGroup}
                onChange={(e) => setAddGroup(e.target.value as GroupCode)}
                className="select-clean sm:col-span-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                {SUBSTITUTION_GROUPS.map((g) => (
                  <option key={g.code} value={g.code}>
                    Grupo {g.code}
                  </option>
                ))}
              </select>
              <select
                id="editor-add-food"
                aria-label="Selecionar alimento"
                value={addFoodName}
                onChange={(e) => setAddFoodName(e.target.value)}
                className="select-clean sm:col-span-6 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                {foodPool.map((it) => (
                  <option key={it.food} value={it.food}>
                    {it.food} ({it.kcal} kcal)
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onAddFood(mealConfig.id, addGroup, addFoodName)}
                className="sm:col-span-2 py-2 px-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                + Incluir
              </button>
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onResetMealToAuto(mealConfig.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
          >
            <span>Restaurar Cálculo Automático</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <span>Concluir Edição</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * MODAL 2: ADICIONAR NOVA REFEIÇÃO EXTRA
 * ========================================================================== */
interface AddMealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (name: string, time: string, templateType: string) => void;
}

export function AddMealModal({ isOpen, onClose, onConfirm }: AddMealModalProps) {
  const [name, setName] = useState('');
  const [time, setTime] = useState('');
  const [templateType, setTemplateType] = useState('pre_treino');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onConfirm(trimmed, time.trim(), templateType);
    setName('');
    setTime('');
    setTemplateType('pre_treino');
  };

  return (
    <div
      id="add-meal-modal"
      data-modal-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-meal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-md w-full overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/80">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Expandir Cardápio
            </span>
            <h3 id="add-meal-title" className="text-base font-extrabold text-slate-900 dark:text-white">
              Adicionar Nova Refeição
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label
              htmlFor="newMealName"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Nome da Refeição
            </label>
            <input
              type="text"
              id="newMealName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Pré-Treino, Pós-Treino, Lanche Extra..."
              required
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-600 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="newMealTime"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Horário (opcional)
              </label>
              <input
                type="text"
                id="newMealTime"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="Ex: 17:30"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-brand-600 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="newMealType"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Perfil da Refeição
              </label>
              <select
                id="newMealType"
                value={templateType}
                onChange={(e) => setTemplateType(e.target.value)}
                className="select-clean w-full rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:border-brand-600 outline-none"
              >
                <option value="pre_treino">Pré-Treino (Carboidrato + Fruta)</option>
                <option value="pos_treino">Pós-Treino (Proteína + Carboidrato)</option>
                <option value="lanche_proteico">Lanche Proteico (Laticínio + Fruta)</option>
                <option value="principal">Refeição Completa (Arroz, Feijão, Carne)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold cursor-pointer"
            >
              Adicionar ao Cardápio
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================================================================
 * MODAL 3: TROCA RÁPIDA 1:1
 * ========================================================================== */
interface QuickSwapModalProps {
  target: { mealId: string; itemIdx: number } | null;
  meals: BuiltMeal[];
  restrictions: DietaryRestrictions;
  onClose: () => void;
  onExecuteSwap: (
    mealId: string,
    itemIdx: number,
    groupCode: GroupCode,
    newFoodName: string,
    equivPortions: number,
  ) => void;
}

export function QuickSwapModal({
  target,
  meals,
  restrictions,
  onClose,
  onExecuteSwap,
}: QuickSwapModalProps) {
  if (!target) return null;
  const mealObj = meals.find((m) => m.id === target.mealId);
  const currentItem = mealObj?.items[target.itemIdx];
  if (!mealObj || !currentItem) return null;

  const group = SUBSTITUTION_GROUPS.find((g) => g.code === currentItem.groupCode) || SUBSTITUTION_GROUPS[0];
  const allowed = group.items.filter((it) => isFoodAllowedByRestrictions(it, restrictions));
  const pool = allowed.length > 0 ? allowed : group.items;

  return (
    <div
      id="quick-swap-modal"
      data-modal-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-swap-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/80">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Substituição Equivalente (1:1)
            </span>
            <h3 id="quick-swap-title" className="text-base font-extrabold text-slate-900 dark:text-white">
              Substituir {currentItem.foodName} ({currentItem.kcal} kcal)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div id="quick-swap-body" className="p-4 overflow-y-auto custom-scrollbar space-y-2 flex-1">
          {pool.map((candidate) => {
            const equivPortions = Math.max(
              0.25,
              Math.round((currentItem.kcal / Math.max(10, candidate.kcal)) * 4) / 4,
            );
            const equivMeasure = scaleMeasureText(candidate.measure, equivPortions);
            const equivKcal = Math.round(candidate.kcal * equivPortions);

            return (
              <button
                key={candidate.food}
                type="button"
                onClick={() =>
                  onExecuteSwap(target.mealId, target.itemIdx, group.code, candidate.food, equivPortions)
                }
                className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand-500 bg-white dark:bg-slate-800/70 p-3 flex items-center justify-between gap-3 transition cursor-pointer"
              >
                <div>
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {candidate.food}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{equivMeasure}</div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-950 text-brand-800 dark:text-brand-200 text-xs font-extrabold whitespace-nowrap tabular-nums">
                  {equivKcal} kcal
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * MODAL 4: APLICAR ALIMENTO DA LISTA DE SUBSTITUIÇÕES NA DIETA
 * ========================================================================== */
interface ApplySubModalProps {
  selection: { groupCode: GroupCode; foodName: string } | null;
  meals: BuiltMeal[];
  onClose: () => void;
  onApplyToMeal: (mealId: string, groupCode: GroupCode, foodName: string, replaceIdx: number) => void;
}

export function ApplySubModal({
  selection,
  meals,
  onClose,
  onApplyToMeal,
}: ApplySubModalProps) {
  if (!selection) return null;

  return (
    <div
      id="apply-sub-modal"
      data-modal-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-sub-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-md w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/80">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Aplicar Substituição
            </span>
            <h3 id="apply-sub-title" className="text-base font-extrabold text-slate-900 dark:text-white">
              Usar: {selection.foodName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div id="apply-sub-body" className="p-4 overflow-y-auto custom-scrollbar space-y-3 flex-1">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Escolha em qual refeição deseja adicionar ou substituir um item do{' '}
            <strong>Grupo {selection.groupCode}</strong>:
          </p>
          <div className="space-y-2">
            {meals.map((m) => {
              const sameGroupIdx = m.items.findIndex((it) => it.groupCode === selection.groupCode);
              const hasSameGroup = sameGroupIdx !== -1;
              return (
                <div
                  key={m.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-slate-50/70 dark:bg-slate-800/50 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white">{m.meal}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {hasSameGroup ? `Trocar: ${m.items[sameGroupIdx].foodName}` : 'Adicionar nova porção'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onApplyToMeal(m.id, selection.groupCode, selection.foodName, sameGroupIdx)
                    }
                    className="px-3 py-1.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    {hasSameGroup ? 'Substituir' : '+ Adicionar'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * MODAL 5: ALTERNATIVA DE IMPRESSÃO A4 (QUANDO POP-UP É BLOQUEADO)
 * ========================================================================== */
interface PrintFallbackModalProps {
  blobUrl: string | null;
  onClose: () => void;
  onDownloadPdf: () => void;
}

export function PrintFallbackModal({ blobUrl, onClose, onDownloadPdf }: PrintFallbackModalProps) {
  if (!blobUrl) return null;

  return (
    <div
      id="print-fallback-modal"
      data-modal-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-fallback-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl max-w-md w-full overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/80">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Impressão A4
            </span>
            <h3 id="print-fallback-title" className="text-base font-extrabold text-slate-900 dark:text-white">
              Abrir Folha de Impressão
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          <p className="leading-relaxed">
            O navegador bloqueou a abertura automática da janela de impressão dentro desta página incorporada. Clique no botão abaixo para abrir a versão A4 em uma nova aba e imprimir normalmente:
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <a
              id="print-fallback-link"
              href={blobUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold shadow-sm transition text-center"
            >
              Abrir Folha A4 para Imprimir
            </a>
            <button
              type="button"
              onClick={() => {
                onClose();
                onDownloadPdf();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              Baixar PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
