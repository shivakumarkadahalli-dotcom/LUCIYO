import { Link } from "react-router-dom";
import { formatDuration, formatTimeAgo, formatViews } from "../../utils/formatters";

export default function VideoCard({ video, compact = false }) {
  if (!video) return null;

  const owner = video.owner || {};
  const channelLink = owner.username ? `/channel/${owner.username}` : "#";

  if (compact) {
    return (
      <article className="group flex gap-3 rounded-xl p-1.5 transition hover:bg-[#191923]">
        <Link
          to={`/watch/${video._id}`}
          className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-[#191923]"
        >
          <img
            src={video.thumbnail}
            alt={video.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          {Number(video.duration) > 0 && (
            <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-semibold text-white">
              {formatDuration(video.duration)}
            </span>
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            to={`/watch/${video._id}`}
            className="line-clamp-2 text-sm font-semibold text-white transition group-hover:text-[#8B5CF6]"
          >
            {video.title}
          </Link>
          {owner.username && (
            <Link
              to={channelLink}
              className="mt-1 block truncate text-xs text-[#A1A1AA] hover:text-white"
            >
              {owner.fullName || owner.username}
            </Link>
          )}
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            {formatViews(video.views)} views &bull; {formatTimeAgo(video.createdAt)}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col">
      <Link
        to={`/watch/${video._id}`}
        className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#292934] bg-[#191923]"
      >
        <img
          src={video.thumbnail}
          alt={video.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        {Number(video.duration) > 0 && (
          <span className="absolute bottom-2 right-2 rounded-md bg-black/85 px-1.5 py-0.5 text-xs font-semibold text-white">
            {formatDuration(video.duration)}
          </span>
        )}
      </Link>

      <div className="mt-3 flex gap-3">
        {owner.username ? (
          <Link to={channelLink} className="shrink-0">
            <img
              src={owner.avatar}
              alt={owner.fullName || owner.username}
              loading="lazy"
              className="h-9 w-9 rounded-full border border-[#292934] object-cover bg-[#191923]"
            />
          </Link>
        ) : null}

        <div className="min-w-0 flex-1">
          <Link
            to={`/watch/${video._id}`}
            className="line-clamp-2 text-sm font-semibold leading-snug text-white transition group-hover:text-[#8B5CF6]"
          >
            {video.title}
          </Link>
          {owner.username && (
            <Link
              to={channelLink}
              className="mt-1 block truncate text-xs text-[#A1A1AA] hover:text-white"
            >
              {owner.fullName || owner.username}
            </Link>
          )}
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            {formatViews(video.views)} views &bull; {formatTimeAgo(video.createdAt)}
          </p>
        </div>
      </div>
    </article>
  );
}
