import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Bell, BellOff, Loader2 } from "lucide-react";
import { getAllVideos, getVideoById } from "../services/video.service";
import { toggleSubscription } from "../services/subscription.service";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/formatters";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import VideoPlayer from "../components/video/VideoPlayer";
import VideoActions from "../components/video/VideoActions";
import VideoDescription from "../components/video/VideoDescription";
import VideoCard from "../components/video/VideoCard";
import CommentList from "../components/comments/CommentList";

export default function Watch() {
  const { videoId } = useParams();
  const { user } = useAuth();

  const [video, setVideo] = useState(null);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [subError, setSubError] = useState("");

  const loadVideo = useCallback(async () => {
    if (!videoId) return;
    setLoading(true);
    setError("");
    setSubError("");
    try {
      const [videoRes, feedRes] = await Promise.all([
        getVideoById(videoId),
        getAllVideos({ page: 1, limit: 10 }).catch(() => null),
      ]);
      setVideo(videoRes?.data || null);
      const feedDocs = feedRes?.data?.docs || [];
      setRelatedVideos(feedDocs.filter((v) => v._id !== videoId));
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load this video."));
    } finally {
      setLoading(false);
    }
  }, [videoId]);

  useEffect(() => {
    loadVideo();
  }, [loadVideo]);

  const handleToggleSubscribe = async () => {
    const ownerId = video?.owner?._id;
    if (!ownerId || subscribing) return;
    setSubError("");
    setSubscribing(true);
    try {
      const res = await toggleSubscription(ownerId);
      const nextSubscribed = Boolean(res?.data?.isSubscribed);
      setVideo((prev) => {
        if (!prev) return prev;
        const wasSub = Boolean(prev.owner?.isSubscribed);
        let count = Number(prev.owner?.subscribersCount) || 0;
        if (nextSubscribed && !wasSub) count += 1;
        else if (!nextSubscribed && wasSub) count = Math.max(0, count - 1);
        return {
          ...prev,
          owner: {
            ...prev.owner,
            isSubscribed: nextSubscribed,
            subscribersCount: count,
          },
        };
      });
    } catch (err) {
      setSubError(getErrorMessage(err, "Failed to update subscription."));
    } finally {
      setSubscribing(false);
    }
  };

  if (loading) return <Loader fullScreen message="Loading video..." />;

  if (error || !video) {
    return (
      <div className="mx-auto max-w-3xl py-8">
        <ErrorMessage
          title="Video unavailable"
          message={error || "This video could not be found."}
          onRetry={loadVideo}
        />
      </div>
    );
  }

  const owner = video.owner || {};
  const isOwnVideo = user?._id && owner._id && user._id === owner._id;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Main Watch Column */}
      <div className="xl:col-span-8">
        <VideoPlayer
          src={video.videoFile}
          poster={video.thumbnail}
          title={video.title}
        />

        <h1 className="mt-4 text-xl font-bold leading-snug text-white sm:text-2xl">
          {video.title}
        </h1>

        <div className="mt-4 flex flex-col gap-4 border-b border-[#292934] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link to={owner.username ? `/channel/${owner.username}` : "#"} className="shrink-0">
              <img
                src={owner.avatar}
                alt={owner.fullName || owner.username || "Creator"}
                className="h-11 w-11 rounded-full border border-[#292934] object-cover bg-[#191923]"
              />
            </Link>
            <div className="min-w-0">
              <Link
                to={owner.username ? `/channel/${owner.username}` : "#"}
                className="block truncate text-sm font-semibold text-white hover:text-[#8B5CF6]"
              >
                {owner.fullName || owner.username}
              </Link>
              <p className="text-xs text-[#A1A1AA]">
                {owner.subscribersCount ?? 0} subscribers
              </p>
            </div>

            {isOwnVideo ? (
              <Link
                to="/dashboard"
                className="ml-2 rounded-full border border-[#292934] bg-[#191923] px-4 py-2 text-xs font-semibold text-white transition hover:border-[#8B5CF6]"
              >
                Manage Video
              </Link>
            ) : (
              <button
                type="button"
                disabled={subscribing}
                onClick={handleToggleSubscribe}
                className={`ml-2 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                  owner.isSubscribed
                    ? "border border-[#292934] bg-[#191923] text-white hover:border-red-400/60"
                    : "bg-[#8B5CF6] text-white hover:bg-[#7C3AED]"
                }`}
              >
                {subscribing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : owner.isSubscribed ? (
                  <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {owner.isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            )}
          </div>

          <VideoActions
            video={video}
            onVideoUpdated={(patch) =>
              setVideo((prev) => (prev ? { ...prev, ...patch } : prev))
            }
          />
        </div>

        {subError && (
          <p role="alert" className="mt-2 text-xs text-red-400">
            {subError}
          </p>
        )}

        <div className="mt-4">
          <VideoDescription
            views={video.views}
            createdAt={video.createdAt}
            description={video.description}
          />
        </div>

        <CommentList videoId={video._id} />
      </div>

      {/* Right Column: Up Next */}
      <aside className="xl:col-span-4" aria-label="More videos">
        <div className="rounded-2xl border border-[#292934] bg-[#14141B] p-4">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#A1A1AA]">
            More Videos
          </h2>
          {relatedVideos.length === 0 ? (
            <p className="py-4 text-center text-xs text-[#A1A1AA]">
              No other published videos found.
            </p>
          ) : (
            <div className="space-y-2">
              {relatedVideos.map((item) => (
                <VideoCard key={item._id} video={item} compact />
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
