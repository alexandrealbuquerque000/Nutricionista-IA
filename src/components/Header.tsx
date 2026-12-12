import { CheckCircle2, Copy, Download, Moon, Printer, Sun } from 'lucide-react';

interface HeaderProps {
  isDark: boolean;
  onToggleDarkMode: () => void;
  onCopyPlan: () => void;
  onPrintPlan: () => void;
  onDownloadPdf: () => void;
}

export function Header({
  isDark,
  onToggleDarkMode,
  onCopyPlan,
  onPrintPlan,
  onDownloadPdf,
}: HeaderProps) {
  return (
    <header className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 sticky top-0 z-30 shadow-sm transition-colors">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 lg:gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-brand-600 to-emerald-800 text-white flex items-center justify-center shadow-sm shrink-0">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" strokeWidth={2.2} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap lg:flex-nowrap">
              <h1 className="text-base sm:text-lg lg:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                Meu Nutricionista IA
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800 shrink-0 whitespace-nowrap">
                Harris-Benedict • Calorias + Macros
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden lg:block leading-snug">
              Avaliação antropométrica, macros, cardápio dinâmico e impressão A4
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 w-full lg:w-auto justify-end shrink-0">
          <button
            type="button"
            id="theme-toggle-btn"
            onClick={onToggleDarkMode}
            className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition cursor-pointer whitespace-nowrap shrink-0"
            title="Alternar entre modo claro e modo escuro"
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
            ) : (
              <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600 shrink-0" />
            )}
            <span id="theme-toggle-label" className="hidden sm:inline">
              {isDark ? 'Modo Claro' : 'Modo Escuro'}
            </span>
            <span className="sm:hidden">{isDark ? 'Claro' : 'Escuro'}</span>
          </button>

          <button
            type="button"
            onClick={onCopyPlan}
            className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition cursor-pointer whitespace-nowrap shrink-0"
            title="Copiar resumo completo da dieta, metas e macros realizados"
          >
            <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600 dark:text-slate-300 shrink-0" />
            <span>Copiar</span>
          </button>

          <button
            type="button"
            onClick={onPrintPlan}
            className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition cursor-pointer whitespace-nowrap shrink-0"
            title="Imprimir plano ajustado automaticamente às 2 folhas A4"
          >
            <Printer className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600 dark:text-slate-300 shrink-0" />
            <span>Imprimir</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            className="inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-sm font-bold text-white bg-brand-700 hover:bg-brand-800 active:bg-brand-900 shadow-sm transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="hidden sm:inline">Baixar PDF</span>
            <span className="sm:hidden">PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
}

interface QuickSectionNavProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'sec-metabolismo', num: 1, label: 'Dados & Cálculo Metabólico' },
  { id: 'sec-macros', num: 2, label: 'Macros & Fibras' },
  { id: 'sec-dieta', num: 3, label: 'Plano Alimentar & Refeições' },
  { id: 'sec-substituicoes', num: 4, label: 'Substituições (A–I)' },
  { id: 'sec-compras', num: 5, label: 'Lista de Compras & A4' },
];

export function QuickSectionNav({ activeSection, onNavigate }: QuickSectionNavProps) {
  return (
    <nav
      id="quick-section-nav"
      aria-label="Seções do plano"
      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm transition-colors"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            data-nav-target={item.id}
            onClick={() => onNavigate(item.id)}
            className={
              isActive
                ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-brand-800 dark:text-brand-200 bg-brand-50 dark:bg-brand-950/70 hover:bg-brand-100 dark:hover:bg-brand-900/70 whitespace-nowrap transition shrink-0 cursor-pointer'
                : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap transition shrink-0 cursor-pointer'
            }
          >
            <span
              className={
                isActive
                  ? 'nav-num w-4 h-4 rounded-full bg-brand-700 text-white text-[10px] flex items-center justify-center font-extrabold'
                  : 'nav-num w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[10px] flex items-center justify-center font-bold'
              }
            >
              {item.num}
            </span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
