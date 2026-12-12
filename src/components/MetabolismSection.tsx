import { Droplets, Info } from 'lucide-react';
import type {
  AppState,
  EvaluationResult,
  GoalKey,
  RestrictionKey,
  SexType,
} from '../types/nutrition';
import { formatPtBR } from '../utils/formatting';

interface MetabolismSectionProps {
  state: AppState;
  ev: EvaluationResult;
  ageInput: string;
  weightInput: string;
  heightInput: string;
  validationWarnings: string[];
  onPatientNameChange: (val: string) => void;
  onSexChange: (sex: SexType) => void;
  onAgeChange: (val: string) => void;
  onWeightChange: (val: string) => void;
  onHeightChange: (val: string) => void;
  onActivityFactorChange: (val: string) => void;
  onGoalChange: (goal: GoalKey) => void;
  onAdjustCalorieOffset: (delta: number) => void;
  onResetCalorieOffset: () => void;
  onToggleRestriction: (key: RestrictionKey) => void;
  onClearRestrictions: () => void;
  onToggleIncludeMetabolicPdf: (checked: boolean) => void;
  onResetAllData: () => void;
}

const RESTRICTION_OPTIONS: Array<{ key: RestrictionKey; label: string }> = [
  { key: 'sem_lactose', label: 'Sem Lactose' },
  { key: 'sem_gluten', label: 'Sem Glúten' },
  { key: 'vegetariano', label: 'Vegetariano' },
  { key: 'vegano', label: 'Vegano' },
];

const BMI_SEGMENTS = [
  { width: '16%', label: '< 18,5', sub: 'Baixo' },
  { width: '24%', label: '18,5–24,9', sub: 'Normal' },
  { width: '20%', label: '25–29,9', sub: 'Sobrepeso' },
  { width: '16%', label: '30–34,9', sub: 'Obes. I' },
  { width: '14%', label: '35–39,9', sub: 'Obes. II' },
  { width: '10%', label: '≥ 40', sub: 'Obes. III' },
];

export function MetabolismSection({
  state,
  ev,
  ageInput,
  weightInput,
  heightInput,
  validationWarnings,
  onPatientNameChange,
  onSexChange,
  onAgeChange,
  onWeightChange,
  onHeightChange,
  onActivityFactorChange,
  onGoalChange,
  onAdjustCalorieOffset,
  onResetCalorieOffset,
  onToggleRestriction,
  onClearRestrictions,
  onToggleIncludeMetabolicPdf,
  onResetAllData,
}: MetabolismSectionProps) {
  const hasAnyRestriction = Object.values(state.restrictions).some(Boolean);
  const morningMl = Math.round((ev.waterMl * 0.35) / 10) * 10;
  const afternoonMl = Math.round((ev.waterMl * 0.40) / 10) * 10;
  const nightMl = Math.max(200, ev.waterMl - morningMl - afternoonMl);

  const bmi = ev.bmiDetails;

  return (
    <section
      id="sec-metabolismo"
      className="scroll-mt-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-5 transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            Avaliação Antropométrica &amp; Equação Harris-Benedict
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            1. Dados do Paciente, Cálculo Metabólico &amp; Hidratação
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:justify-end">
          <span
            id="profile-summary-badge"
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 leading-snug"
          >
            {ev.isComplete
              ? `${ev.sexLabel} · ${ev.age} anos · ${formatPtBR(ev.weight, 1)} kg · ${formatPtBR(ev.height, 0)} cm`
              : 'Aguardando preenchimento dos dados'}
          </span>

          <label
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer hover:border-brand-400 transition select-none whitespace-nowrap"
            title="Incluir resumo metabólico e hidratação no PDF e na impressão A4"
          >
            <input
              type="checkbox"
              id="includeMetabolicInPdf"
              checked={state.includeMetabolicInPdf}
              onChange={(e) => onToggleIncludeMetabolicPdf(e.target.checked)}
              className="w-3.5 h-3.5 rounded text-brand-600 focus:ring-brand-500 border-slate-300 dark:border-slate-600 cursor-pointer"
            />
            <span>Incluir no PDF</span>
          </label>

          <button
            type="button"
            onClick={onResetAllData}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-red-400 hover:text-red-700 dark:hover:text-red-300 transition cursor-pointer whitespace-nowrap"
            title="Limpar todos os campos e zerar a avaliação"
          >
            Zerar Dados
          </button>
        </div>
      </div>

      <form
        id="patient-form"
        className="rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 space-y-4"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="patientName"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Nome do Paciente <span className="font-normal text-slate-400 dark:text-slate-500">(opcional)</span>
            </label>
            <input
              type="text"
              id="patientName"
              value={state.patientName}
              onChange={(e) => onPatientNameChange(e.target.value)}
              placeholder="Ex: João Silva (ou deixe vazio)"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 outline-none transition"
            />
          </div>

          <div className="md:col-span-3">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Sexo Biológico
            </span>
            <div className="grid grid-cols-2 gap-2">
              <label className="relative block cursor-pointer select-none">
                <input
                  type="radio"
                  name="sex"
                  value="M"
                  checked={state.sex === 'M'}
                  onChange={() => onSexChange('M')}
                  className="peer absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="text-center py-2 px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 peer-checked:border-brand-600 peer-checked:bg-brand-50 dark:peer-checked:bg-brand-950/70 peer-checked:text-brand-800 dark:peer-checked:text-brand-200 transition whitespace-nowrap">
                  Masculino
                </div>
              </label>
              <label className="relative block cursor-pointer select-none">
                <input
                  type="radio"
                  name="sex"
                  value="F"
                  checked={state.sex === 'F'}
                  onChange={() => onSexChange('F')}
                  className="peer absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="text-center py-2 px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 peer-checked:border-brand-600 peer-checked:bg-brand-50 dark:peer-checked:bg-brand-950/70 peer-checked:text-brand-800 dark:peer-checked:text-brand-200 transition whitespace-nowrap">
                  Feminino
                </div>
              </label>
            </div>
          </div>

          <div className="md:col-span-5 grid grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="age"
                className="block text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 whitespace-nowrap"
              >
                Idade (anos)
              </label>
              <input
                type="number"
                id="age"
                min={14}
                max={100}
                step={1}
                value={ageInput}
                onChange={(e) => onAgeChange(e.target.value)}
                placeholder="Ex: 28"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 placeholder:font-normal tabular-nums focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 outline-none transition"
              />
            </div>

            <div>
              <label
                htmlFor="weight"
                className="block text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 whitespace-nowrap"
              >
                Peso (kg)
              </label>
              <input
                type="number"
                id="weight"
                min={30}
                max={300}
                step={0.1}
                value={weightInput}
                onChange={(e) => onWeightChange(e.target.value)}
                placeholder="Ex: 70"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 placeholder:font-normal tabular-nums focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 outline-none transition"
              />
            </div>

            <div>
              <label
                htmlFor="height"
                className="block text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 whitespace-nowrap"
              >
                Altura (cm)
              </label>
              <input
                type="number"
                id="height"
                min={120}
                max={230}
                step={1}
                value={heightInput}
                onChange={(e) => onHeightChange(e.target.value)}
                placeholder="Ex: 172"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 placeholder:font-normal tabular-nums focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 outline-none transition"
              />
            </div>
          </div>
        </div>

        {!ev.isComplete && (
          <div
            id="empty-profile-banner"
            className="rounded-xl bg-brand-50/90 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 px-3.5 py-2.5 text-xs text-brand-900 dark:text-brand-200 flex items-center gap-2.5"
          >
            <Info className="w-4 h-4 text-brand-700 dark:text-brand-400 shrink-0" />
            <span>
              Selecione o <strong>Sexo Biológico</strong> e preencha <strong>Idade, Peso e Altura</strong> acima para calcular automaticamente seu metabolismo, hidratação e plano alimentar.
            </span>
          </div>
        )}

        {validationWarnings.length > 0 && (
          <div
            id="validation-warning"
            role="alert"
            className="rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-800 dark:text-amber-200 font-medium"
          >
            {validationWarnings.join(' ')}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="activityFactor"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Nível de Atividade Física (FA)
            </label>
            <select
              id="activityFactor"
              value={state.activityFactor}
              onChange={(e) => onActivityFactorChange(e.target.value)}
              className="select-clean w-full rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 outline-none transition"
            >
              <option value="1.2">Sedentário (1.2)</option>
              <option value="1.375">Levemente ativo (1.375)</option>
              <option value="1.55">Moderado (1.55)</option>
              <option value="1.725">Muito ativo (1.725)</option>
              <option value="1.9">Extremamente ativo (1.9)</option>
            </select>
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="goal"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Objetivo da Dieta
            </label>
            <select
              id="goal"
              value={state.goal}
              onChange={(e) => onGoalChange(e.target.value as GoalKey)}
              className="select-clean w-full rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 outline-none transition"
            >
              <option value="emagrecimento">Emagrecimento (Déficit de 20%)</option>
              <option value="manutencao">Manutenção (Normocalórica — 100% GET)</option>
              <option value="hipertrofia">Hipertrofia (Superávit de 15%)</option>
              <option value="recomposicao">Recomposição Corporal (Déficit leve 7,5%)</option>
            </select>
          </div>

          <div className="md:col-span-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Ajuste Fino da Meta Calórica
              </span>
              {state.calorieOffset !== 0 && (
                <button
                  type="button"
                  id="reset-offset-btn"
                  onClick={onResetCalorieOffset}
                  className="text-[11px] font-semibold text-brand-700 dark:text-brand-400 hover:underline cursor-pointer"
                >
                  Zerar
                </button>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl p-1">
              <button
                type="button"
                onClick={() => onAdjustCalorieOffset(-50)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-xs font-bold text-slate-800 dark:text-slate-100 transition cursor-pointer shrink-0 whitespace-nowrap"
                aria-label="Reduzir 50 kcal"
              >
                − 50
              </button>
              <div className="text-center min-w-0 flex-1">
                <div
                  id="sidebar-meta-display"
                  className="text-xs sm:text-sm font-extrabold text-brand-800 dark:text-brand-300 tabular-nums leading-tight"
                >
                  {ev.isComplete ? `${ev.finalMetaKcal} CAL` : '— CAL'}
                </div>
                <div
                  id="sidebar-offset-label"
                  className="text-[10px] text-slate-500 dark:text-slate-400 truncate"
                >
                  {!ev.isComplete
                    ? 'Preencha os dados acima'
                    : state.calorieOffset === 0
                      ? 'Automático (múltiplo de 50)'
                      : `Ajuste manual: ${state.calorieOffset > 0 ? '+' : ''}${state.calorieOffset} kcal`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onAdjustCalorieOffset(50)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-xs font-bold text-slate-800 dark:text-slate-100 transition cursor-pointer shrink-0 whitespace-nowrap"
                aria-label="Aumentar 50 kcal"
              >
                + 50
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-t border-slate-200/80 dark:border-slate-700/80">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Restrições Alimentares:
            </span>
            {hasAnyRestriction && (
              <button
                type="button"
                id="clear-restrictions-btn"
                onClick={onClearRestrictions}
                className="text-[11px] font-semibold text-brand-700 dark:text-brand-400 hover:underline cursor-pointer"
              >
                Limpar
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
            {RESTRICTION_OPTIONS.map((opt) => (
              <label
                key={opt.key}
                className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer hover:border-brand-400 dark:hover:border-brand-500 transition"
              >
                <input
                  type="checkbox"
                  id={`rest-${opt.key}`}
                  checked={state.restrictions[opt.key]}
                  onChange={() => onToggleRestriction(opt.key)}
                  className="w-3.5 h-3.5 rounded text-brand-600 focus:ring-brand-500 border-slate-300 dark:border-slate-600 cursor-pointer"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      </form>

      {/* 4 KPIs Principais */}
      <div aria-label="Indicadores Principais" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border-2 border-brand-600 dark:border-brand-500 bg-gradient-to-br from-brand-50 to-white dark:from-brand-950/60 dark:to-slate-900 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-800 dark:text-brand-300">
              Meta Calórica
            </span>
            <span
              id="kpi-goal-badge"
              className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-brand-700 text-white whitespace-nowrap"
            >
              {ev.goalConfig.shortBadge}
            </span>
          </div>
          <div
            id="kpi-meta"
            className="text-xl sm:text-2xl font-extrabold text-brand-950 dark:text-white mt-1.5 tabular-nums whitespace-nowrap"
          >
            {ev.isComplete ? `${ev.finalMetaKcal} CAL` : '— CAL'}
          </div>
          <div
            id="kpi-meta-sub"
            className="text-[11px] font-medium text-brand-700 dark:text-brand-300 mt-0.5 truncate"
          >
            {ev.isComplete ? `${ev.goalConfig.label} · Múltiplo de 50` : 'Informe sexo, idade, peso e altura'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Gasto Total (GET)
            </span>
            <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 whitespace-nowrap">
              Harris-Benedict
            </span>
          </div>
          <div
            id="kpi-get"
            className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5 tabular-nums whitespace-nowrap"
          >
            {ev.isComplete ? `${formatPtBR(ev.activeCategory.getRounded)} kcal` : '— kcal'}
          </div>
          <div
            id="kpi-get-sub"
            className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums truncate"
          >
            {ev.isComplete
              ? `TMB: ${formatPtBR(ev.tmbRounded)} kcal · ${ev.activeCategory.name} (${ev.activeCategory.factor})`
              : 'Harris-Benedict'}
          </div>
        </div>

        <div className="rounded-2xl border border-sky-200 dark:border-sky-900/80 bg-gradient-to-br from-sky-50/80 to-white dark:from-sky-950/50 dark:to-slate-900 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-800 dark:text-sky-300">
              Média de Água
            </span>
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-sky-100 dark:bg-sky-900/70 text-sky-700 dark:text-sky-300 shrink-0">
              <Droplets className="w-3.5 h-3.5" />
            </span>
          </div>
          <div
            id="kpi-water"
            className="text-xl sm:text-2xl font-extrabold text-sky-950 dark:text-white mt-1.5 tabular-nums whitespace-nowrap"
          >
            {ev.isComplete ? `${formatPtBR(ev.waterLiters, 2)} L/dia` : '— L/dia'}
          </div>
          <div
            id="kpi-water-sub"
            className="text-[11px] font-medium text-sky-800 dark:text-sky-300 mt-0.5 tabular-nums truncate"
          >
            {ev.isComplete ? 'Base: 35 ml/kg de peso corporal' : '35 ml/kg de peso corporal'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              IMC Atual
            </span>
            <span
              id="kpi-bmi-badge"
              className={
                ev.isComplete
                  ? `px-2 py-0.5 rounded-md text-[10px] font-bold ${bmi.badgeClasses} whitespace-nowrap`
                  : 'px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 whitespace-nowrap'
              }
            >
              {ev.isComplete ? bmi.shortBadge : 'Aguardando'}
            </span>
          </div>
          <div
            id="kpi-bmi"
            className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5 tabular-nums whitespace-nowrap"
          >
            {ev.isComplete ? `${formatPtBR(bmi.bmi, 1)} kg/m²` : '— kg/m²'}
          </div>
          <div
            id="kpi-bmi-sub"
            className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums truncate"
          >
            {ev.isComplete
              ? `Saudável: ${formatPtBR(bmi.minHealthyKg, 1)} – ${formatPtBR(bmi.maxHealthyKg, 1)} kg`
              : 'Faixa saudável OMS'}
          </div>
        </div>
      </div>

      {/* Card Informativo de Hidratação Média Diária */}
      <div className="rounded-xl border border-sky-200 dark:border-sky-900/80 bg-sky-50/70 dark:bg-sky-950/40 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-800 dark:text-sky-300">
            <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>Recomendação Média de Água Diária</span>
          </div>
          <div className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            Para o seu peso atual (
            <strong id="water-weight-ref" className="text-slate-950 dark:text-white tabular-nums">
              {ev.isComplete ? `${formatPtBR(ev.weight, 1)} kg` : '—'}
            </strong>
            ), a ingestão média recomendada é de{' '}
            <strong id="water-liters-highlight" className="text-sky-900 dark:text-sky-300 text-base tabular-nums">
              {ev.isComplete ? `${formatPtBR(ev.waterLiters, 2)} litros/dia` : '— L/dia'}
            </strong>{' '}
            (
            <span id="water-cups-highlight">
              {ev.isComplete ? 'base de 35 ml/kg de peso corporal' : 'informe o peso acima — base de 35 ml/kg'}
            </span>
            ).
          </div>
          <p id="water-activity-note" className="text-xs text-sky-900/80 dark:text-sky-200/80 tabular-nums">
            {ev.isComplete
              ? `Distribuição sugerida ao longo do dia: ${formatPtBR(morningMl / 1000, 1)} L pela manhã · ${formatPtBR(afternoonMl / 1000, 1)} L à tarde · ${formatPtBR(nightMl / 1000, 1)} L à noite (adicione +500 ml em dias de treino intenso).`
              : 'Preencha seu peso na Seção 1 para ver a distribuição recomendada de água pela manhã, tarde e noite.'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 shrink-0 text-center">
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-400">Manhã (35%)</div>
            <div
              id="water-split-morning"
              className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums whitespace-nowrap"
            >
              {ev.isComplete ? `${formatPtBR(morningMl)} ml` : '—'}
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-400">Tarde (40%)</div>
            <div
              id="water-split-afternoon"
              className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums whitespace-nowrap"
            >
              {ev.isComplete ? `${formatPtBR(afternoonMl)} ml` : '—'}
            </div>
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 px-3 py-2">
            <div className="text-[10px] font-bold uppercase text-sky-700 dark:text-sky-400">Noite (25%)</div>
            <div
              id="water-split-night"
              className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums whitespace-nowrap"
            >
              {ev.isComplete ? `${formatPtBR(nightMl)} ml` : '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Régua Visual Compacta do IMC (OMS) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-800 dark:text-slate-200">
            Índice de Massa Corporal (IMC):{' '}
            <span id="imc-header-badge" className={ev.isComplete ? bmi.headerTextClass : 'text-slate-500 dark:text-slate-400'}>
              {ev.isComplete ? `${formatPtBR(bmi.bmi, 1)} kg/m² (${bmi.shortBadge})` : 'Aguardando peso e altura'}
            </span>
          </span>
          <span id="imc-healthy-range" className="text-slate-600 dark:text-slate-400 font-semibold tabular-nums">
            {ev.isComplete
              ? `Faixa saudável OMS: ${formatPtBR(bmi.minHealthyKg, 1)} kg – ${formatPtBR(bmi.maxHealthyKg, 1)} kg`
              : 'Faixa saudável OMS: —'}
          </span>
        </div>

        <div className="relative pt-6 pb-0.5">
          <div
            id="imc-pointer"
            style={{ left: `${ev.isComplete ? bmi.pointerPercent : 28}%` }}
            className={`absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-300 z-10 ${ev.isComplete ? '' : 'opacity-0'}`}
          >
            <span
              id="imc-pointer-text"
              className={`px-2 py-0.5 rounded-md ${bmi.pointerBgClass} text-white text-[10px] font-extrabold tabular-nums shadow-sm`}
            >
              {ev.isComplete ? formatPtBR(bmi.bmi, 1) : '—'}
            </span>
            <span
              id="imc-pointer-arrow"
              className={`w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent ${bmi.pointerArrowClass}`}
            />
          </div>

          <div className="w-full h-3 rounded-full overflow-hidden flex border border-slate-300/80 dark:border-slate-700">
            <div className="w-[16%] bg-sky-400" title="Baixo Peso (< 18,5)" />
            <div className="w-[24%] bg-emerald-500" title="Peso Normal (18,5 – 24,9)" />
            <div className="w-[20%] bg-amber-400" title="Sobrepeso (25,0 – 29,9)" />
            <div className="w-[16%] bg-orange-500" title="Obesidade I (30,0 – 34,9)" />
            <div className="w-[14%] bg-red-500" title="Obesidade II (35,0 – 39,9)" />
            <div className="w-[10%] bg-red-800" title="Obesidade III (≥ 40,0)" />
          </div>

          <div className="flex text-[9px] sm:text-[10px] leading-tight font-semibold text-slate-500 dark:text-slate-400 mt-1.5 text-center">
            {BMI_SEGMENTS.map((seg, i) => (
              <span
                key={seg.label}
                id={`imc-label-${i}`}
                style={{ width: seg.width }}
                className={
                  ev.isComplete && i === bmi.activeSegmentIndex
                    ? 'px-0.5 font-extrabold text-slate-950 dark:text-white underline decoration-2 underline-offset-2'
                    : 'px-0.5'
                }
              >
                {seg.label}
                <br className="sm:hidden" /> {seg.sub}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Passos Consolidados do Cálculo Metabólico */}
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-5 h-5 rounded-full bg-brand-700 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              1
            </span>
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              Taxa Metabólica Basal (TMB — Equação de Harris-Benedict)
            </h3>
          </div>
          <div
            id="step1-formula-code"
            className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto"
          >
            {ev.formulaText}
          </div>
          <div
            id="step1-substitution"
            className="mt-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed tabular-nums"
          >
            {ev.isComplete ? (
              <>
                Substituindo seus dados ({ev.sexLabel}): <strong>{ev.substitutionText}</strong>{' '}
                <span className="text-slate-500 dark:text-slate-400">
                  (arredondado para {formatPtBR(ev.tmbRounded)} kcal/dia)
                </span>
                .
              </>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">{ev.substitutionText}</span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/40 dark:bg-slate-800/20">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-brand-700 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                Gasto Energético Total por Nível de Atividade (GET = TMB × FA)
              </h3>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Fator selecionado destacado em verde
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2.5 px-3.5 font-bold">Categoria &amp; Rotina de Atividade</th>
                  <th className="py-2.5 px-3 font-bold text-center whitespace-nowrap">Fator (FA)</th>
                  <th className="py-2.5 px-3 font-bold text-right whitespace-nowrap hidden sm:table-cell">
                    Cálculo (TMB × FA)
                  </th>
                  <th className="py-2.5 px-3.5 font-bold text-right whitespace-nowrap">GET Final (kcal/dia)</th>
                </tr>
              </thead>
              <tbody id="step2-unified-get-table" className="divide-y divide-slate-200 dark:divide-slate-800 tabular-nums">
                {ev.categoriesBreakdown.map((cat) => (
                  <tr
                    key={cat.key}
                    className={
                      cat.isSelected
                        ? 'bg-brand-50/90 dark:bg-brand-950/60 font-bold text-brand-950 dark:text-brand-100 transition'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition'
                    }
                  >
                    <td className="py-2.5 px-3.5">
                      <div className="flex items-center gap-2">
                        <span>{cat.name}</span>
                        {cat.isSelected && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-brand-700 text-white whitespace-nowrap">
                            Selecionado
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        {cat.desc}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-center whitespace-nowrap font-semibold">
                      {String(cat.factor).replace('.', ',')}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap text-xs text-slate-600 dark:text-slate-400 hidden sm:table-cell">
                      {ev.isComplete
                        ? `${formatPtBR(ev.tmbRounded)} × ${cat.factor} = ${formatPtBR(cat.getExact, 1)}`
                        : '—'}
                    </td>
                    <td
                      className={`py-2.5 px-3.5 text-right whitespace-nowrap font-extrabold ${
                        cat.isSelected ? 'text-brand-800 dark:text-brand-300' : ''
                      }`}
                    >
                      {ev.isComplete ? `${formatPtBR(cat.getRounded)} kcal/dia` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
