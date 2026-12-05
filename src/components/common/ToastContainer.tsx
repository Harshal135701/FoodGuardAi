import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useFoodGuard } from '../../context/FoodGuardContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useFoodGuard();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'warning' || toast.type === 'error'
            ? AlertTriangle
            : Info;

        const accent =
          toast.type === 'success'
            ? 'border-l-[#245C3E] text-[#245C3E]'
            : toast.type === 'warning'
            ? 'border-l-[#C47619] text-[#9A5B13]'
            : toast.type === 'error'
            ? 'border-l-[#C13737] text-[#9E2A2A]'
            : 'border-l-[#343B46] text-[#343B46]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-md border border-[#E4E7EC] border-l-4 ${accent} bg-white px-4 py-3 shadow-md`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#181B20]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#5C6470]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 text-[#5C6470] hover:bg-[#F2F4F7] hover:text-[#181B20]"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
