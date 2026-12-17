import type { FeedbackType } from "../../hooks/useFeedback";

interface AdminAlertProps {
  type: FeedbackType;
  text: string;
  onDismiss?: () => void;
}

const STYLE_BY_TYPE: Record<FeedbackType, string> = {
  ok: "border-emerald-200 bg-emerald-50 text-emerald-800",
  info: "border-amber-200 bg-amber-50 text-amber-800",
  err: "border-red-200 bg-red-50 text-red-700",
};

export function AdminAlert({ type, text, onDismiss }: AdminAlertProps) {
  return (
    <div
      role="alert"
      className={`animate-fade-in flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${STYLE_BY_TYPE[type]}`}
    >
      <span>{text}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="cursor-pointer shrink-0 text-xs font-semibold opacity-70 transition hover:opacity-100"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
