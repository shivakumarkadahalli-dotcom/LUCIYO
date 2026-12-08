import { useState } from "react";
import { Link } from "react-router-dom";
import { Edit2, Heart, Loader2, Trash2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { formatTimeAgo } from "../../utils/formatters";
import TweetForm from "./TweetForm";

export default function TweetCard({ tweet, onUpdate, onDelete, onToggleLike }) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [liking, setLiking] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!tweet) return null;

  const owner = tweet.owner || {};
  const isOwner = user?._id && owner._id && user._id === owner._id;

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    try {
      await onToggleLike?.(tweet);
    } finally {
      setLiking(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await onDelete?.(tweet._id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article className="rounded-2xl border border-[#292934] bg-[#14141B] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to={owner.username ? `/channel/${owner.username}` : "#"} className="shrink-0">
            <img
              src={owner.avatar}
              alt={owner.fullName || owner.username || "Creator"}
              className="h-10 w-10 rounded-full border border-[#292934] object-cover bg-[#191923]"
            />
          </Link>
          <div>
            <Link
              to={owner.username ? `/channel/${owner.username}` : "#"}
              className="text-sm font-semibold text-white hover:text-[#8B5CF6]"
            >
              {owner.fullName || owner.username}
            </Link>
            <p className="text-xs text-[#A1A1AA]">
              @{owner.username} &bull; {formatTimeAgo(tweet.createdAt)}
            </p>
          </div>
        </div>

        {isOwner && !editing && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setEditing(true)}
              aria-label="Edit post"
              className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-[#191923] hover:text-white cursor-pointer"
            >
              <Edit2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              aria-label="Delete post"
              className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-red-500/10 hover:text-red-400 cursor-pointer disabled:opacity-50"
            >
              {deleting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div className="mt-4">
          <TweetForm
            initialValue={tweet.content}
            submitLabel="Save Post"
            onCancel={() => setEditing(false)}
            onSubmit={async (content) => {
              await onUpdate?.(tweet._id, content);
              setEditing(false);
            }}
          />
        </div>
      ) : (
        <>
          <p className="mt-3.5 whitespace-pre-wrap text-sm leading-relaxed text-white/95">
            {tweet.content}
          </p>
          <div className="mt-4 flex items-center gap-3 border-t border-[#292934] pt-3">
            <button
              type="button"
              disabled={liking}
              onClick={handleLike}
              aria-pressed={Boolean(tweet.isLiked)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                tweet.isLiked
                  ? "bg-[#8B5CF6]/20 text-[#8B5CF6]"
                  : "bg-[#191923] text-[#A1A1AA] hover:text-white"
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${tweet.isLiked ? "fill-[#8B5CF6]" : ""}`}
                aria-hidden="true"
              />
              <span>{tweet.likesCount || 0}</span>
            </button>
          </div>
        </>
      )}
    </article>
  );
}
