import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { formatDate, formatViews } from "../../utils/formatters";

export default function VideoDescription({ views, createdAt, description }) {
  const [expanded, setExpanded] = useState(false);
  const text = description || "";
  const isLong = text.length > 220 || text.split("\n").length > 3;

  return (
    <div className="rounded-2xl border border-[#292934] bg-[#14141B] p-4">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white">
        <span>{formatViews(views)} views</span>
        <span className="text-[#A1A1AA]">&bull;</span>
        <span>Uploaded {formatDate(createdAt)}</span>
      </div>

      <p
        className={`mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-[#A1A1AA] ${
          !expanded && isLong ? "line-clamp-3" : ""
        }`}
      >
        {text || "No description provided."}
      </p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#8B5CF6] cursor-pointer"
        >
          {expanded ? (
            <>
              Show less <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          ) : (
            <>
              Show more <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
        </button>
      )}
    </div>
  );
}
