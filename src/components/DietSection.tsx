import { ArrowLeftRight, CheckCircle2, Plus } from 'lucide-react';
import { MENU_THEMES } from '../data/menus';
import type { AppState, EvaluationResult, MealRoutinePresetKey } from '../types/nutrition';
import { formatPtBR } from '../utils/formatting';

interface DietSectionProps {
  state: AppState;
  ev: EvaluationResult;
  onSelectMenuTheme: (seed: number) => void;
  onNextMenuTheme: () => void;
  onToggleAutoBalance: () => void;
  onOpenAddMealModal: () => void;
  onApplyRoutinePreset: (preset: MealRoutinePresetKey) => void;
  onResetAllMeals: () => void;
  onToggleMealEnabled: (mealId: string) => void;
  onSetMealSizeMultiplier: (mealId: string, mult: number) => void;
  onOpenMealEditor: (mealId: string) => void;
  onDeleteCustomMeal: (mealId: string) => void;
  onToggleItemPin: (mealId: string, itemIdx: number) => void;
  onAdjustItemPortion: (mealId: string, itemIdx: number, delta: number) => void;
  onOpenQuickSwap: (mealId: string, itemIdx: number) => void;
}

const BAR_COLORS = [
  'bg-emerald-600',
  'bg-teal-500',
  'bg-brand-700',
  'bg-amber-500',
  'bg-sky-600',
  'bg-indigo-600',
  'bg-purple-600',
  'bg-rose-600',
];

const DEFAULT_MEAL_IDS = new Set(['cafe', 'lanche_manha', 'almoco', 'lanche_tarde', 'jantar', 'ceia']);

export function DietSection({
  state,
  ev,
  onSelectMenuTheme,
  onNextMenuTheme,
  onToggleAutoBalance,
  onOpenAddMealModal,
  onApplyRoutinePreset,
  onResetAllMeals,
  onToggleMealEnabled,
  onSetMealSizeMultiplier,
  onOpenMealEditor,
  onDeleteCustomMeal,
  onToggleItemPin,
  onAdjustItemPortion,
  onOpenQuickSwap,
}: DietSectionProps) {
  const meals = ev.dietPlan.meals;
  const totalDietKcal = Math.max(1, ev.dietPlan.totals.kcal);
  const mealNutrientsMap = new Map(meals.map((m) => [m.id, m.nutrients]));
  const isAuto = state.autoBalanceTargets !== false;
  const tot = ev.dietPlan.totals;
  const diffKcal = tot.kcal - ev.finalMetaKcal;
  const diffSign = diffKcal > 0 ? `+${diffKcal}` : `${diffKcal}`;

  return (
    <section
      id="sec-dieta"
      className="scroll-mt-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-5 transition-colors"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            Cardápio Personalizável &amp; Controle de Refeições
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            3. Plano Alimentar —{' '}
            <span id="diet-title-cal" className="text-brand-700 dark:text-brand-400 tabular-nums">
              {ev.finalMetaKcal} CAL
            </span>
          </h2>
          <p id="diet-bracket-subtitle" className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Adicione ou remova refeições, escolha a rotina diária, ajuste porções (+ / −) ou troque alimentos mantendo calorias e macros alinhados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="menu-theme-select" className="sr-only">
            Plano Culinário
          </label>
          <select
            id="menu-theme-select"
            value={String((state.menuVariationSeed || 0) % MENU_THEMES.length)}
            onChange={(e) => onSelectMenuTheme(Number(e.target.value))}
            className="select-clean h-9 rounded-xl border border-brand-300 dark:border-brand-700 bg-brand-50/70 dark:bg-brand-950/70 px-3 text-xs font-bold text-brand-900 dark:text-brand-200 outline-none focus:border-brand-600 cursor-pointer"
            title="Escolher estilo de combinações culinárias do cardápio"
          >
            {MENU_THEMES.map((theme, idx) => (
              <option key={theme.name} value={idx}>
                {theme.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onNextMenuTheme}
            className="h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer whitespace-nowrap"
            title="Alternar para a próxima combinação de cardápio"
          >
            <span id="variation-btn-label">Próxima Opção</span>
          </button>

          <button
            type="button"
            id="auto-balance-toggle-btn"
            onClick={onToggleAutoBalance}
            className={
              isAuto
                ? 'h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition cursor-pointer whitespace-nowrap'
                : 'h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition cursor-pointer whitespace-nowrap'
            }
            title="Reajusta automaticamente as porções dos alimentos não fixados para alinhar calorias e macros"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span id="auto-balance-toggle-label">
              {isAuto ? 'Auto-Ajuste (Cal + Macros): Ativo' : 'Auto-Ajuste: Manual'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAddMealModal}
            className="h-9 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl text-xs font-bold bg-brand-700 text-white hover:bg-brand-800 transition cursor-pointer shadow-sm whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
            <span>Nova Refeição</span>
          </button>
        </div>
      </div>

      {/* Painel Unificado de Seleção de Refeições & Distribuição Calórica */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
              Refeições do Dia &amp; Distribuição Calórica (
              <span id="active-meals-count" className="text-brand-700 dark:text-brand-300">
                {meals.length} {meals.length === 1 ? 'ativa' : 'ativas'}
              </span>
              )
            </span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Marque ou desmarque as refeições que você faz, escolha um atalho de rotina ou adicione novas refeições.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onApplyRoutinePreset('todas')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-800 dark:hover:text-brand-200 transition cursor-pointer whitespace-nowrap"
            >
              Todas (6)
            </button>
            <button
              type="button"
              onClick={() => onApplyRoutinePreset('sem_cafe')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-800 dark:hover:text-brand-200 transition cursor-pointer whitespace-nowrap"
            >
              Sem Café da Manhã
            </button>
            <button
              type="button"
              onClick={() => onApplyRoutinePreset('principais_3')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-800 dark:hover:text-brand-200 transition cursor-pointer whitespace-nowrap"
            >
              3 Principais
            </button>
            <button
              type="button"
              onClick={() => onApplyRoutinePreset('quatro_refeicoes')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-800 dark:hover:text-brand-200 transition cursor-pointer whitespace-nowrap"
            >
              4 Refeições
            </button>
            <button
              type="button"
              onClick={onResetAllMeals}
              className="px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 underline cursor-pointer whitespace-nowrap"
            >
              Restaurar padrão
            </button>
          </div>
        </div>

        <div id="meal-distribution-bar" className="w-full h-3 rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
          {meals.map((m, idx) => {
            const pct = Math.max(3, Math.round((m.nutrients.kcal / totalDietKcal) * 100));
            const color = BAR_COLORS[idx % BAR_COLORS.length];
            return (
              <div
                key={m.id}
                style={{ width: `${pct}%` }}
                className={`${color} transition-all duration-300`}
                title={`${m.meal}: ${m.nutrients.kcal} kcal (${pct}%)`}
              />
            );
          })}
        </div>

        <div id="meal-distribution-legend" className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
          {meals.map((m) => {
            const pct = Math.round((m.nutrients.kcal / totalDietKcal) * 100);
            return (
              <span key={m.id}>
                <strong className="text-slate-800 dark:text-slate-200">{m.meal}:</strong> {pct}% ({m.nutrients.kcal} kcal)
              </span>
            );
          })}
        </div>
      </div>

      {/* Cards de Controle por Refeição */}
      <div id="meal-selector-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {state.mealConfigs.map((cfg) => {
          const isEnabled = cfg.enabled !== false;
          const nut = mealNutrientsMap.get(cfg.id);
          const isDefault = DEFAULT_MEAL_IDS.has(cfg.id);

          return (
            <div
              key={cfg.id}
              className={`rounded-xl border ${
                isEnabled
                  ? 'border-brand-200 dark:border-brand-800/80 bg-white dark:bg-slate-900'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 opacity-75'
              } p-3 flex flex-col justify-between gap-2.5 transition`}
            >
              <div className="flex items-start justify-between gap-2">
                <label className="flex items-start gap-2.5 cursor-pointer select-none min-w-0 flex-1">
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={() => onToggleMealEnabled(cfg.id)}
                    className="mt-0.5 w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-slate-300 dark:border-slate-600 cursor-pointer shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">{cfg.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {cfg.time ? `${cfg.time} · ` : ''}
                      {isEnabled && nut ? (
                        <strong className="text-brand-700 dark:text-brand-300">{nut.kcal} kcal</strong>
                      ) : (
                        'Desativada'
                      )}
                    </div>
                  </div>
                </label>

                <div className="flex items-center gap-1 shrink-0">
                  {isEnabled && (
                    <button
                      type="button"
                      onClick={() => onOpenMealEditor(cfg.id)}
                      aria-label={`Editar ${cfg.name}`}
                      className="px-2 py-1 rounded-lg bg-brand-50 dark:bg-brand-950/80 hover:bg-brand-700 hover:text-white text-brand-800 dark:text-brand-200 border border-brand-200 dark:border-brand-800 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                    >
                      Editar
                    </button>
                  )}
                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomMeal(cfg.id)}
                      aria-label={`Excluir ${cfg.name}`}
                      className="px-2 py-1 rounded-lg bg-red-50 dark:bg-red-950/60 hover:bg-red-600 hover:text-white text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                      title="Excluir refeição criada"
                    >
                      Excluir
                    </button>
                  )}
                </div>
              </div>

              {isEnabled && (
                <div className="flex items-center justify-between gap-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Volume:</span>
                  <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                    {[
                      { label: 'Leve', value: 0.75 },
                      { label: 'Padrão', value: 1.0 },
                      { label: 'Reforçada', value: 1.3 },
                    ].map((vol, vIdx) => {
                      const active = Math.abs((cfg.sizeMultiplier || 1) - vol.value) < 0.05;
                      return (
                        <button
                          key={vol.label}
                          type="button"
                          onClick={() => onSetMealSizeMultiplier(cfg.id, vol.value)}
                          className={`px-2 py-0.5 font-semibold cursor-pointer whitespace-nowrap ${
                            vIdx === 1 ? 'border-x border-slate-200 dark:border-slate-700' : ''
                          } ${
                            active
                              ? 'bg-brand-700 text-white'
                              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          {vol.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tabela Principal da Dieta */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[640px] text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700">
              <th className="py-3 px-3.5 font-bold w-[22%]">Refeições</th>
              <th className="py-3 px-3.5 font-bold w-[38%]">Alimentos e Quantidades</th>
              <th className="py-3 px-3.5 font-bold w-[22%]">Substituição / Troca</th>
              <th className="py-3 px-3.5 font-bold w-[18%] text-right">Aporte</th>
            </tr>
          </thead>
          <tbody id="diet-table-body" className="divide-y divide-slate-200 dark:divide-slate-800">
            {meals.map((meal) => (
              <tr key={meal.id} className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition">
                <td className="py-3.5 px-3.5">
                  <div className="font-extrabold text-slate-900 dark:text-white">{meal.meal}</div>
                  {meal.time && (
                    <div className="text-[11px] font-semibold text-brand-700 dark:text-brand-400 mt-0.5 tabular-nums">
                      {meal.time}
                    </div>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenMealEditor(meal.id)}
                      aria-label={`Personalizar ${meal.meal}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-700 hover:text-white text-slate-700 dark:text-slate-200 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                    >
                      Personalizar
                    </button>
                  </div>
                </td>

                <td className="py-3.5 px-3.5 space-y-2">
                  {meal.items.map((it, idx) => (
                    <div key={`${meal.id}-${it.foodName}-${idx}`} className="flex items-start justify-between gap-2 text-xs leading-snug">
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-slate-900 dark:text-slate-100">{it.foodName}</span>
                        <span className="text-slate-600 dark:text-slate-400"> — {it.qty}</span>
                        {it.pinned ? (
                          <button
                            type="button"
                            onClick={() => onToggleItemPin(meal.id, idx)}
                            aria-label={`Desfixar ${it.foodName} em ${meal.meal}`}
                            className="ml-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/90 hover:bg-amber-200 dark:hover:bg-amber-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-[10px] font-bold transition cursor-pointer whitespace-nowrap"
                            title="Clique para desfixar e permitir o ajuste automático desta porção"
                          >
                            <span>Fixado</span>
                            <span aria-hidden="true" className="font-extrabold">
                              ×
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onToggleItemPin(meal.id, idx)}
                            aria-label={`Fixar ${it.foodName} em ${meal.meal}`}
                            className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 text-[10px] font-semibold transition cursor-pointer whitespace-nowrap"
                            title="Clique para travar esta porção no valor atual"
                          >
                            Fixar
                          </button>
                        )}
                      </div>

                      <div className="inline-flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onAdjustItemPortion(meal.id, idx, -0.25)}
                          aria-label={`Reduzir porção de ${it.foodName} em ${meal.meal}`}
                          className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center cursor-pointer"
                          title="Reduzir 1/4 de porção"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => onAdjustItemPortion(meal.id, idx, 0.25)}
                          aria-label={`Aumentar porção de ${it.foodName} em ${meal.meal}`}
                          className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center cursor-pointer"
                          title="Aumentar 1/4 de porção"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </td>

                <td className="py-3.5 px-3.5 space-y-1.5">
                  {meal.items.map((it, idx) => (
                    <div key={`swap-${meal.id}-${it.foodName}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => onOpenQuickSwap(meal.id, idx)}
                        aria-label={`Trocar ${it.foodName} (Grupo ${it.groupCode}) em ${meal.meal}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 hover:border-brand-500 hover:bg-brand-50/60 dark:hover:bg-brand-950/50 text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer whitespace-nowrap"
                        title={`Substituir por outro alimento equivalente do Grupo ${it.groupCode}`}
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                        <span>Trocar</span>
                        <span className="px-1.5 py-0.5 rounded bg-brand-50 dark:bg-brand-950/90 text-brand-700 dark:text-brand-300 text-[10px] font-bold">
                          Grupo {it.groupCode}
                        </span>
                      </button>
                    </div>
                  ))}
                </td>

                <td className="py-3.5 px-3.5 text-right tabular-nums">
                  <div className="text-sm font-extrabold text-brand-800 dark:text-brand-300">
                    {meal.nutrients.kcal} kcal
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    {formatPtBR(meal.nutrients.p, 1)}g P · {formatPtBR(meal.nutrients.c, 1)}g C
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatPtBR(meal.nutrients.f, 1)}g G · {formatPtBR(meal.nutrients.fib, 1)}g Fib
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot
            id="diet-table-footer"
            className="bg-slate-100/90 dark:bg-slate-800/90 border-t-2 border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums"
          >
            <tr>
              <td colSpan={3} className="py-3 px-3.5 text-slate-800 dark:text-slate-200">
                TOTAL REALIZADO NA DIETA{' '}
                <span className="font-normal text-slate-600 dark:text-slate-400 ml-1">
                  (Meta: {ev.finalMetaKcal} kcal · Diferença: {diffSign} kcal)
                </span>
              </td>
              <td className="py-3 px-3.5 text-right whitespace-nowrap">
                <div className="text-sm font-extrabold text-brand-800 dark:text-brand-300">{tot.kcal} kcal</div>
                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  {formatPtBR(tot.p, 1)}P / {formatPtBR(tot.c, 1)}C / {formatPtBR(tot.f, 1)}G · {formatPtBR(tot.fib, 0)}g Fib
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Orientações Práticas do Objetivo */}
      <div
        id="goal-guidelines-box"
        className="rounded-xl bg-brand-50/70 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-900/80 p-4 space-y-1.5"
      >
        <div className="text-xs font-extrabold text-brand-900 dark:text-brand-200">
          {ev.goalConfig.guidelinesTitle}
        </div>
        <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
          {ev.goalConfig.guidelines.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
