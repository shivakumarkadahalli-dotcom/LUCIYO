import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ThumbsUp } from "lucide-react";
import { getLikedVideos } from "../services/like.service";
import { getErrorMessage } from "../utils/formatters";
import VideoGrid from "../components/video/VideoGrid";
import { VideoGridSkeleton } from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";

export default function LikedVideos() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLikedVideos = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getLikedVideos();
      const raw = Array.isArray(res?.data) ? res.data : [];
      setVideos(raw.map((item) => item?.video).filter(Boolean));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load liked videos."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLikedVideos();
  }, [loadLikedVideos]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6]">
          <ThumbsUp className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Liked Videos</h1>
          <p className="text-sm text-[#A1A1AA]">
            {videos.length} {videos.length === 1 ? "video" : "videos"} you liked
          </p>
        </div>
      </div>

      {loading ? (
        <VideoGridSkeleton count={8} />
      ) : error ? (
        <ErrorMessage
          title="Could not load liked videos"
          message={error}
          onRetry={loadLikedVideos}
        />
      ) : videos.length === 0 ? (
        <EmptyState
          icon={ThumbsUp}
          title="No liked videos yet"
          description="Tap the like button on videos you enjoy to save them here."
          action={
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED]"
            >
              Browse Videos
            </Link>
          }
        />
      ) : (
        <VideoGrid videos={videos} />
      )}
    </div>
  );
}
