import { Loader2 } from "lucide-react";

export function Loader({ message = "Loading...", fullScreen = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-[#A1A1AA] ${
        fullScreen ? "min-h-[60vh]" : "py-12"
      }`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-8 w-8 animate-spin text-[#8B5CF6]" aria-hidden="true" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

export function VideoGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse space-y-3">
          <div className="aspect-video w-full rounded-xl bg-[#191923]" />
          <div className="flex gap-3">
            <div className="h-9 w-9 shrink-0 rounded-full bg-[#191923]" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-5/6 rounded bg-[#191923]" />
              <div className="h-3 w-1/2 rounded bg-[#191923]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default Loader;
