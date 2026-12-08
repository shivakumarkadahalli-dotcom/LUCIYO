import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  page = 1,
  totalPages = 1,
  hasPrevPage = false,
  hasNextPage = false,
  onPageChange,
}) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex items-center justify-center gap-3"
    >
      <button
        type="button"
        disabled={!hasPrevPage}
        onClick={() => onPageChange(page - 1)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#292934] bg-[#14141B] px-3.5 py-2 text-sm font-medium text-white transition hover:border-[#8B5CF6] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        Previous
      </button>

      <span className="text-sm text-[#A1A1AA]">
        Page <span className="font-semibold text-white">{page}</span> of{" "}
        <span className="font-semibold text-white">{totalPages}</span>
      </span>

      <button
        type="button"
        disabled={!hasNextPage}
        onClick={() => onPageChange(page + 1)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#292934] bg-[#14141B] px-3.5 py-2 text-sm font-medium text-white transition hover:border-[#8B5CF6] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
      >
        Next
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
