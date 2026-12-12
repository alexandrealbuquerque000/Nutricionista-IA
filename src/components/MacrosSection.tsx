import type { EvaluationResult, MacroKey, MacroPresetKey } from '../types/nutrition';
import { formatPtBR } from '../utils/formatting';

interface MacrosSectionProps {
  ev: EvaluationResult;
  activePreset: MacroPresetKey | null;
  onApplyPreset: (preset: MacroPresetKey) => void;
  onSetMacroSlider: (macroKey: MacroKey, value: number) => void;
  onAdjustMacroPct: (macroKey: MacroKey, delta: number) => void;
}

const PRESET_BUTTONS: Array<{ key: MacroPresetKey; label: string }> = [
  { key: 'objetivo', label: 'Padrão Objetivo' },
  { key: 'alta_proteina', label: 'Alta Proteína (35/40/25)' },
  { key: 'low_carb', label: 'Low Carb (35/25/40)' },
  { key: 'high_carb', label: 'High Carb (25/55/20)' },
];

export function MacrosSection({
  ev,
  activePreset,
  onApplyPreset,
  onSetMacroSlider,
  onAdjustMacroPct,
}: MacrosSectionProps) {
  const m = ev.macroTargets;
  const actual = ev.dietPlan.totals;

  return (
    <section
      id="sec-macros"
      className="scroll-mt-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-5 transition-colors"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            Equilíbrio Nutricional &amp; Alinhamento Dinâmico
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            2. Distribuição de Macronutrientes &amp; Fibras
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Ao ajustar os sliders ou trocar alimentos na dieta, o sistema otimiza as porções para alinhar{' '}
            <strong>calorias e macros</strong> simultaneamente.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESET_BUTTONS.map((btn) => {
            const isActive = activePreset === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                id={`preset-btn-${btn.key}`}
                onClick={() => onApplyPreset(btn.key)}
                className={
                  isActive
                    ? 'px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer bg-brand-700 text-white border-brand-700 whitespace-nowrap'
                    : 'px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap'
                }
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Barra Visual Proporcional + Comparativo Meta vs Realizado */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
          <span>
            Meta Diária:{' '}
            <strong id="macro-total-kcal-label" className="text-slate-900 dark:text-white tabular-nums">
              {ev.isComplete ? `${formatPtBR(ev.finalMetaKcal)} kcal` : '— kcal'}
            </strong>{' '}
            (100%)
          </span>
          <span
            id="macro-achieved-summary"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/80 text-[11px] text-emerald-900 dark:text-emerald-200 font-bold tabular-nums"
          >
            {ev.isComplete
              ? `Cardápio atual: ${formatPtBR(actual.p, 0)} g Prot · ${formatPtBR(actual.c, 0)} g Carb · ${formatPtBR(actual.f, 0)} g Gord · ${formatPtBR(actual.fib, 0)} g Fibras`
              : 'Preencha seus dados na Seção 1 para calcular os gramas diários'}
          </span>
        </div>

        <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <div id="bar-prot" style={{ width: `${m.proteinPct}%` }} className="bg-emerald-600 transition-all duration-300" />
          <div id="bar-carb" style={{ width: `${m.carbsPct}%` }} className="bg-amber-500 transition-all duration-300" />
          <div id="bar-fat" style={{ width: `${m.fatPct}%` }} className="bg-sky-600 transition-all duration-300" />
        </div>
      </div>

      {/* 4 Cartões de Macros */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Proteínas */}
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/40 dark:bg-emerald-950/30 p-4 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                Proteínas
              </span>
              <span
                id="macro-prot-pct-badge"
                className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-emerald-700 text-white tabular-nums"
              >
                {m.proteinPct}%
              </span>
            </div>
            <div id="macro-prot-grams" className="text-xl font-extrabold text-slate-900 dark:text-white mt-1.5 tabular-nums">
              {ev.isComplete ? `${formatPtBR(m.proteinG)} g/dia` : '— g/dia'}
            </div>
            <div id="macro-prot-details" className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
              {ev.isComplete ? `${formatPtBR(m.proteinPerKg, 2)} g/kg · ${formatPtBR(m.proteinKcal)} kcal` : '— g/kg · — kcal'}
            </div>
            <div id="macro-prot-actual" className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 mt-1 tabular-nums">
              {ev.isComplete ? `Na dieta: ${formatPtBR(actual.p, 1)} g (${ev.dietPlan.actualPercentages.proteinPct}%)` : 'Na dieta: —'}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label htmlFor="slider-protein" className="sr-only">
              Percentual de Proteínas
            </label>
            <input
              type="range"
              id="slider-protein"
              min={15}
              max={55}
              step={1}
              value={m.proteinPct}
              onChange={(e) => onSetMacroSlider('protein', Number(e.target.value))}
              className="w-full accent-emerald-700 dark:accent-emerald-500 cursor-pointer"
            />
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onAdjustMacroPct('protein', -5)}
                className="flex-1 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-950 text-xs font-bold text-emerald-900 dark:text-emerald-200 cursor-pointer whitespace-nowrap"
              >
                − 5%
              </button>
              <button
                type="button"
                onClick={() => onAdjustMacroPct('protein', 5)}
                className="flex-1 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-950 text-xs font-bold text-emerald-900 dark:text-emerald-200 cursor-pointer whitespace-nowrap"
              >
                + 5%
              </button>
            </div>
          </div>
        </div>

        {/* Carboidratos */}
        <div className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50/40 dark:bg-amber-950/30 p-4 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                Carboidratos
              </span>
              <span
                id="macro-carb-pct-badge"
                className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-amber-600 text-white tabular-nums"
              >
                {m.carbsPct}%
              </span>
            </div>
            <div id="macro-carb-grams" className="text-xl font-extrabold text-slate-900 dark:text-white mt-1.5 tabular-nums">
              {ev.isComplete ? `${formatPtBR(m.carbsG)} g/dia` : '— g/dia'}
            </div>
            <div id="macro-carb-details" className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
              {ev.isComplete ? `${formatPtBR(m.carbsPerKg, 2)} g/kg · ${formatPtBR(m.carbsKcal)} kcal` : '— g/kg · — kcal'}
            </div>
            <div id="macro-carb-actual" className="text-[11px] font-bold text-amber-800 dark:text-amber-300 mt-1 tabular-nums">
              {ev.isComplete ? `Na dieta: ${formatPtBR(actual.c, 1)} g (${ev.dietPlan.actualPercentages.carbsPct}%)` : 'Na dieta: —'}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label htmlFor="slider-carbs" className="sr-only">
              Percentual de Carboidratos
            </label>
            <input
              type="range"
              id="slider-carbs"
              min={15}
              max={65}
              step={1}
              value={m.carbsPct}
              onChange={(e) => onSetMacroSlider('carbs', Number(e.target.value))}
              className="w-full accent-amber-600 dark:accent-amber-500 cursor-pointer"
            />
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onAdjustMacroPct('carbs', -5)}
                className="flex-1 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800/80 hover:bg-amber-100 dark:hover:bg-amber-950 text-xs font-bold text-amber-900 dark:text-amber-200 cursor-pointer whitespace-nowrap"
              >
                − 5%
              </button>
              <button
                type="button"
                onClick={() => onAdjustMacroPct('carbs', 5)}
                className="flex-1 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800/80 hover:bg-amber-100 dark:hover:bg-amber-950 text-xs font-bold text-amber-900 dark:text-amber-200 cursor-pointer whitespace-nowrap"
              >
                + 5%
              </button>
            </div>
          </div>
        </div>

        {/* Gorduras */}
        <div className="rounded-xl border border-sky-200 dark:border-sky-900/70 bg-sky-50/40 dark:bg-sky-950/30 p-4 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-sky-800 dark:text-sky-300">
                Gorduras
              </span>
              <span
                id="macro-fat-pct-badge"
                className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-sky-700 text-white tabular-nums"
              >
                {m.fatPct}%
              </span>
            </div>
            <div id="macro-fat-grams" className="text-xl font-extrabold text-slate-900 dark:text-white mt-1.5 tabular-nums">
              {ev.isComplete ? `${formatPtBR(m.fatG)} g/dia` : '— g/dia'}
            </div>
            <div id="macro-fat-details" className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
              {ev.isComplete ? `${formatPtBR(m.fatPerKg, 2)} g/kg · ${formatPtBR(m.fatKcal)} kcal` : '— g/kg · — kcal'}
            </div>
            <div id="macro-fat-actual" className="text-[11px] font-bold text-sky-800 dark:text-sky-300 mt-1 tabular-nums">
              {ev.isComplete ? `Na dieta: ${formatPtBR(actual.f, 1)} g (${ev.dietPlan.actualPercentages.fatPct}%)` : 'Na dieta: —'}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <label htmlFor="slider-fat" className="sr-only">
              Percentual de Gorduras
            </label>
            <input
              type="range"
              id="slider-fat"
              min={15}
              max={50}
              step={1}
              value={m.fatPct}
              onChange={(e) => onSetMacroSlider('fat', Number(e.target.value))}
              className="w-full accent-sky-700 dark:accent-sky-500 cursor-pointer"
            />
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onAdjustMacroPct('fat', -5)}
                className="flex-1 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-800/80 hover:bg-sky-100 dark:hover:bg-sky-950 text-xs font-bold text-sky-900 dark:text-sky-200 cursor-pointer whitespace-nowrap"
              >
                − 5%
              </button>
              <button
                type="button"
                onClick={() => onAdjustMacroPct('fat', 5)}
                className="flex-1 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-800/80 hover:bg-sky-100 dark:hover:bg-sky-950 text-xs font-bold text-sky-900 dark:text-sky-200 cursor-pointer whitespace-nowrap"
              >
                + 5%
              </button>
            </div>
          </div>
        </div>

        {/* Fibras Totais */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 p-4 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                Fibras Totais
              </span>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Saciedade</span>
            </div>
            <div id="macro-fiber-grams" className="text-xl font-extrabold text-slate-900 dark:text-white mt-1.5 tabular-nums">
              {ev.isComplete ? `${formatPtBR(m.fiberG)} g/dia` : '— g/dia'}
            </div>
            <div id="macro-fiber-details" className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
              {ev.isComplete ? `Na dieta: ~${formatPtBR(actual.fib, 0)} g/dia` : 'Na dieta: —'}
            </div>
          </div>

          <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2.5 text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            Meta: <strong className="text-slate-900 dark:text-slate-200">14 g por 1.000 kcal</strong> via hortaliças, legumes, feijões e frutas.
          </div>
        </div>
      </div>
    </section>
  );
}
