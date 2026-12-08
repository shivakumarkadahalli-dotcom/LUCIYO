import { Link } from "react-router-dom";
import { Edit2, ListVideo, Trash2 } from "lucide-react";
import { formatTimeAgo, formatViews } from "../../utils/formatters";

export default function PlaylistCard({ playlist, isOwner = false, onEdit, onDelete }) {
  if (!playlist) return null;

  const firstThumb = playlist.videos?.[0]?.thumbnail;
  const videoCount = playlist.totalVideos ?? playlist.videos?.length ?? 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#292934] bg-[#14141B] transition hover:border-[#8B5CF6]/60">
      <Link
        to={`/playlist/${playlist._id}`}
        className="relative aspect-video w-full overflow-hidden bg-[#191923]"
      >
        {firstThumb ? (
          <img
            src={firstThumb}
            alt={playlist.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#A1A1AA]">
            <ListVideo className="h-10 w-10 text-[#8B5CF6]/70" aria-hidden="true" />
          </div>
        )}
        <div className="absolute inset-y-0 right-0 flex w-2/5 flex-col items-center justify-center bg-black/75 backdrop-blur-xs">
          <span className="text-lg font-bold text-white">{videoCount}</span>
          <span className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">
            {videoCount === 1 ? "Video" : "Videos"}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <Link
            to={`/playlist/${playlist._id}`}
            className="line-clamp-1 text-base font-semibold text-white transition group-hover:text-[#8B5CF6]"
          >
            {playlist.name}
          </Link>
          <p className="mt-1 line-clamp-2 text-xs text-[#A1A1AA]">
            {playlist.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#292934] pt-3 text-xs text-[#A1A1AA]">
          <span>
            {formatViews(playlist.totalViews || 0)} views &bull;{" "}
            {formatTimeAgo(playlist.updatedAt || playlist.createdAt)}
          </span>
          {isOwner && (
            <div className="flex items-center gap-1">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(playlist)}
                  aria-label={`Edit ${playlist.name}`}
                  className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-[#191923] hover:text-white cursor-pointer"
                >
                  <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(playlist)}
                  aria-label={`Delete ${playlist.name}`}
                  className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
