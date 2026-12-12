import type { ToastMessage } from '../types/nutrition';

interface ToastContainerProps {
  toasts: ToastMessage[];
}

export function ToastContainer({ toasts }: ToastContainerProps) {
  return (
    <div
      id="toast-container"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((t) => {
        const colorClasses =
          t.type === 'warning'
            ? 'bg-amber-900 text-amber-50 border-amber-700'
            : 'bg-slate-900 text-white border-slate-700';
        return (
          <div
            key={t.id}
            className={`toast-enter pointer-events-auto rounded-xl border ${colorClasses} px-4 py-3 text-xs font-semibold shadow-lg flex items-center justify-between gap-3`}
          >
            <span>{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}
