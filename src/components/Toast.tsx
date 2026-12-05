import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastItem } from '@/src/types/classroom';

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.tone === 'warning' ? 'alert' : 'status'}
          className={`pointer-events-auto bg-stone-900 text-amber-50 px-4 py-3 rounded-xl shadow-xl border flex items-start justify-between gap-3 text-xs font-medium ${
            toast.tone === 'warning' ? 'border-amber-500/60' : 'border-stone-700'
          }`}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            {toast.tone === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            ) : toast.tone === 'info' ? (
              <Info className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <span className="break-words leading-snug">{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="text-stone-400 hover:text-white shrink-0 cursor-pointer mt-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
