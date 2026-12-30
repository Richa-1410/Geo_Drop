import { CheckCircle2, X } from "lucide-react";

export default function Toast({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-forest-300 bg-forest-100/80 px-4 py-2.5 text-xs font-semibold text-forest-950 shadow-sm">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-forest-600" />
        <span>{message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded-md p-1 text-forest-700 hover:bg-forest-200/70"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
