import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorMessage({
  title = "Something went wrong",
  message,
  onRetry,
  className = "",
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`flex flex-col items-start justify-between gap-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-200 sm:flex-row sm:items-center ${className}`}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-white">{title}</p>
          <p className="mt-0.5 text-sm text-red-200/90">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-red-500/30 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}
