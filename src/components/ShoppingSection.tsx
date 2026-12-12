import { Copy } from 'lucide-react';
import type { EvaluationResult } from '../types/nutrition';
import { buildWeeklyShoppingData } from '../utils/nutritionEngine';

interface ShoppingSectionProps {
  ev: EvaluationResult;
  includeShoppingInPdf: boolean;
  onToggleIncludeShoppingPdf: (checked: boolean) => void;
  onCopyShoppingList: () => void;
}

export function ShoppingSection({
  ev,
  includeShoppingInPdf,
  onToggleIncludeShoppingPdf,
  onCopyShoppingList,
}: ShoppingSectionProps) {
  const sectors = buildWeeklyShoppingData(ev);

  return (
    <section
      id="sec-compras"
      className="scroll-mt-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-5 transition-colors"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            Organização para 7 Dias
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            5. Lista de Compras Semanal Automática
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Calculada automaticamente (refeições ativas × 7 dias) já convertida para{' '}
            <strong>peso cru / de compra</strong> pelo fator de cocção (ganho ou perda de água no preparo).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer hover:border-brand-400 transition select-none whitespace-nowrap"
            title="Incluir lista de compras semanal no PDF e na impressão A4"
          >
            <input
              type="checkbox"
              id="includeShoppingInPdf"
              checked={includeShoppingInPdf}
              onChange={(e) => onToggleIncludeShoppingPdf(e.target.checked)}
              className="w-3.5 h-3.5 rounded text-brand-600 focus:ring-brand-500 border-slate-300 dark:border-slate-600 cursor-pointer"
            />
            <span>Incluir no PDF</span>
          </label>

          <button
            type="button"
            onClick={onCopyShoppingList}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold shadow-sm transition cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-4 h-4 shrink-0" />
            <span>Copiar Lista</span>
          </button>
        </div>
      </div>

      <div id="shopping-list-container" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sectors.length === 0 ? (
          <div className="col-span-full text-center text-xs text-slate-500 dark:text-slate-400 py-4">
            Ative pelo menos uma refeição para gerar a lista de compras.
          </div>
        ) : (
          sectors.map((sec) => (
            <div
              key={sec.sectorName}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  {sec.sectorName}
                </h3>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {sec.items.length} {sec.items.length === 1 ? 'item' : 'itens'}
                </span>
              </div>
              <ul className="space-y-1.5">
                {sec.items.map((it) => (
                  <li
                    key={it.key}
                    className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg px-3 py-2 text-xs"
                  >
                    <span className="font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {it.foodName}
                    </span>
                    <span className="text-[11px] text-brand-800 dark:text-brand-300 font-semibold tabular-nums text-right shrink-0">
                      {it.amountText}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
