import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const config = {
    success: {
      icon: CheckCircle2,
      iconClass: 'text-emerald-400',
    },
    error: {
      icon: AlertCircle,
      iconClass: 'text-rose-400',
    },
    info: {
      icon: Info,
      iconClass: 'text-blue-400',
    },
  };

  const { icon: Icon, iconClass } = config[toast.tone] || config.info;

  return (
    <div className="fixed bottom-5 right-5 z-[60] max-w-sm animate-qf-in">
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900 text-white shadow-xl border border-zinc-800">
        <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} />
        <p className="text-sm font-medium leading-snug">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-1 p-0.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
