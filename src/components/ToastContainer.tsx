import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { ToastItem } from '../types/navigation';

interface ToastContainerProps {
  toasts: ToastItem[];
}

export function ToastContainer({ toasts }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isOk = toast.type === 'success';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-gutter-sm px-gutter-md py-3 rounded border transition-opacity duration-180 ${
              isOk
                ? 'bg-success-container border-success text-on-success-container'
                : 'bg-error-container border-error text-on-error-container'
            }`}
          >
            {isOk ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span className="font-body text-body-md">{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
