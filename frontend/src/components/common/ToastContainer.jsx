import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
};

const STYLES = {
  success: 'bg-ink-800 border-sage-400/40 text-paper-50',
  error: 'bg-ink-800 border-coral-400/40 text-paper-50',
  info: 'bg-ink-800 border-ink-300/30 text-paper-50',
  warning: 'bg-ink-800 border-amber-400/40 text-paper-50',
};

const ICON_COLORS = {
  success: 'text-sage-400',
  error: 'text-coral-400',
  info: 'text-ink-200',
  warning: 'text-amber-400',
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((t) => {
        const Icon = ICONS[t.type] || Info;
        return (
          <div
            key={t.id}
            role="status"
            className={`animate-slide-in-right flex items-start gap-3 rounded-xl border px-4 py-3 shadow-pop ${STYLES[t.type]}`}
          >
            <Icon size={18} className={`mt-0.5 shrink-0 ${ICON_COLORS[t.type]}`} />
            <p className="text-sm leading-snug flex-1">{t.message}</p>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              className="shrink-0 text-paper-200/70 hover:text-paper-50 transition-colors"
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
