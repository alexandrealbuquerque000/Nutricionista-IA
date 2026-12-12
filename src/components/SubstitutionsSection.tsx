import { Search, X } from 'lucide-react';
import { SUBSTITUTION_GROUPS } from '../data/foods';
import type { DietaryRestrictions, GroupCode } from '../types/nutrition';
import { formatPtBR, formatQuarterFraction, normalizeSearchStr, scaleMeasureText } from '../utils/formatting';
import { isFoodAllowedByRestrictions } from '../utils/nutritionEngine';

interface SubstitutionsSectionProps {
  restrictions: DietaryRestrictions;
  searchQuery: string;
  activeGroupFilter: GroupCode | 'ALL';
  portionMultiplier: number;
  onSearchChange: (q: string) => void;
  onGroupFilterChange: (group: GroupCode | 'ALL') => void;
  onPortionMultiplierChange: (mult: number) => void;
  onUseFood: (groupCode: GroupCode, foodName: string) => void;
}

const FILTER_PILLS: Array<{ code: GroupCode | 'ALL'; label: string }> = [
  { code: 'ALL', label: 'Todos (A–I)' },
  { code: 'A', label: 'A · Hortaliças' },
  { code: 'B', label: 'B · Carboidratos' },
  { code: 'C', label: 'C · Legumes' },
  { code: 'D', label: 'D · Leguminosas' },
  { code: 'E', label: 'E · Proteínas' },
  { code: 'F', label: 'F · Pães & Cereais' },
  { code: 'G', label: 'G · Frutas' },
  { code: 'H', label: 'H · Laticínios' },
  { code: 'I', label: 'I · Gorduras Boas' },
];

export function SubstitutionsSection({
  restrictions,
  searchQuery,
  activeGroupFilter,
  portionMultiplier,
  onSearchChange,
  onGroupFilterChange,
  onPortionMultiplierChange,
  onUseFood,
}: SubstitutionsSectionProps) {
  const query = normalizeSearchStr(searchQuery.trim());
  const portionLabel =
    portionMultiplier === 1 ? '1 porção' : `${formatQuarterFraction(portionMultiplier)} porções`;

  const filteredGroups = SUBSTITUTION_GROUPS.filter(
    (grp) => activeGroupFilter === 'ALL' || grp.code === activeGroupFilter,
  )
    .map((grp) => {
      const allowedItems = grp.items.filter((it) => isFoodAllowedByRestrictions(it, restrictions));
      const pool = allowedItems.length > 0 ? allowedItems : grp.items;
      const matchingItems = query
        ? pool.filter(
            (it) =>
              normalizeSearchStr(it.food).includes(query) ||
              normalizeSearchStr(it.measure).includes(query) ||
              normalizeSearchStr(grp.title).includes(query),
          )
        : pool;
      return { ...grp, matchingItems };
    })
    .filter((grp) => grp.matchingItems.length > 0);

  return (
    <section
      id="sec-substituicoes"
      className="scroll-mt-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-5 transition-colors"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            Equivalência Inteligente de Porções
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            4. Lista de Substituições Equivalentes <span className="whitespace-nowrap">(Grupos A a I)</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Clique em <strong>"+ Usar"</strong> ao lado de qualquer alimento para aplicá-lo diretamente em uma refeição com cálculo automático de porção equivalente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label htmlFor="sub-portion-multiplier" className="sr-only">
            Multiplicador de porção para exibição
          </label>
          <select
            id="sub-portion-multiplier"
            value={String(portionMultiplier)}
            onChange={(e) => onPortionMultiplierChange(parseFloat(e.target.value) || 1)}
            className="select-clean h-9 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-xs font-bold text-slate-800 dark:text-slate-200 outline-none focus:border-brand-600"
          >
            <option value="1">Exibir: 1 porção</option>
            <option value="0.5">Exibir: 1/2 porção</option>
            <option value="1.5">Exibir: 1,5 porções</option>
            <option value="2">Exibir: 2 porções</option>
          </select>

          <div className="relative w-full sm:w-64">
            <div className="inset-y-0 left-0 pl-3 flex items-center pointer-events-none absolute">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
            <input
              type="text"
              id="food-search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar alimento (ex: tapioca)..."
              aria-label="Buscar alimento na tabela de substituições"
              className="w-full h-9 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-8 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 outline-none transition"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                id="clear-search-btn"
                onClick={() => onSearchChange('')}
                className="inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer absolute"
                aria-label="Limpar busca"
                title="Limpar busca"
              >
                <X className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filtro Rápido por Grupo A-I */}
      <div id="group-filter-pills" className="flex flex-wrap gap-1.5">
        {FILTER_PILLS.map((pill) => {
          const isActive = activeGroupFilter === pill.code;
          return (
            <button
              key={pill.code}
              type="button"
              data-group-pill={pill.code}
              onClick={() => onGroupFilterChange(pill.code)}
              className={
                isActive
                  ? 'px-2.5 py-1.5 rounded-lg bg-brand-700 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap'
                  : 'px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-100 dark:hover:bg-brand-950 text-slate-700 dark:text-slate-300 hover:text-brand-800 dark:hover:text-brand-200 text-xs font-semibold transition cursor-pointer whitespace-nowrap'
              }
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Container das Tabelas dos 9 Grupos */}
      <div id="substitution-groups-container" className="space-y-4">
        {filteredGroups.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center space-y-2">
            <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
              Nenhum alimento encontrado para "{searchQuery}".
            </p>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="px-3 py-1.5 rounded-lg bg-brand-700 text-white text-xs font-bold cursor-pointer"
            >
              Limpar filtro de busca
            </button>
          </div>
        ) : (
          filteredGroups.map((grp) => (
            <div
              key={grp.code}
              className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <div className="bg-slate-50 dark:bg-slate-800/80 px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                    {grp.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{grp.subtitle}</p>
                </div>
                <span className="text-[11px] font-bold text-brand-800 dark:text-brand-300 whitespace-nowrap">
                  {grp.matchingItems.length} {grp.matchingItems.length === 1 ? 'opção' : 'opções'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2 px-3.5 font-bold">Alimento</th>
                      <th className="py-2 px-3.5 font-bold">Medida Caseira ({portionLabel})</th>
                      <th className="py-2 px-3.5 font-bold text-right whitespace-nowrap">Calorias</th>
                      <th className="py-2 px-3.5 font-bold text-right whitespace-nowrap">Macros (P/C/G)</th>
                      <th className="py-2 px-3.5 font-bold text-right whitespace-nowrap">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 tabular-nums">
                    {grp.matchingItems.map((it) => {
                      const scaledMeasure = scaleMeasureText(it.measure, portionMultiplier);
                      const kcal = Math.round(it.kcal * portionMultiplier);
                      const p = Math.round(it.p * portionMultiplier * 10) / 10;
                      const c = Math.round(it.c * portionMultiplier * 10) / 10;
                      const f = Math.round(it.f * portionMultiplier * 10) / 10;
                      return (
                        <tr
                          key={it.food}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                        >
                          <td className="py-2.5 px-3.5 font-bold text-slate-900 dark:text-slate-100">
                            {it.food}
                          </td>
                          <td className="py-2.5 px-3.5 text-slate-700 dark:text-slate-300">
                            {scaledMeasure}
                          </td>
                          <td className="py-2.5 px-3.5 text-right font-extrabold text-brand-800 dark:text-brand-300 whitespace-nowrap">
                            {kcal} kcal
                          </td>
                          <td className="py-2.5 px-3.5 text-right text-slate-600 dark:text-slate-400 whitespace-nowrap">
                            {formatPtBR(p, 1)}P / {formatPtBR(c, 1)}C / {formatPtBR(f, 1)}G
                          </td>
                          <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onUseFood(grp.code, it.food)}
                              aria-label={`Usar ${it.food} do Grupo ${grp.code} na dieta`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-950/80 hover:bg-brand-700 dark:hover:bg-brand-600 text-brand-800 dark:text-brand-200 hover:text-white border border-brand-200 dark:border-brand-800 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
                            >
                              + Usar
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
