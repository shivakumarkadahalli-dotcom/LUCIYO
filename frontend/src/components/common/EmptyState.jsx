import { Film } from "lucide-react";

export default function EmptyState({
  icon: Icon = Film,
  title = "Nothing here yet",
  description = "",
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#292934] bg-[#14141B] px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#191923] text-[#8B5CF6]">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-[#A1A1AA]">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
