import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History as HistoryIcon } from "lucide-react";
import { getWatchHistory } from "../services/auth.service";
import { getErrorMessage } from "../utils/formatters";
import VideoGrid from "../components/video/VideoGrid";
import { VideoGridSkeleton } from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";

export default function History() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getWatchHistory();
      const list = Array.isArray(res?.data) ? res.data : [];
      setVideos([...list].reverse());
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load watch history."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6]">
          <HistoryIcon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Watch History</h1>
          <p className="text-sm text-[#A1A1AA]">Videos you have watched on LUCIYO</p>
        </div>
      </div>

      {loading ? (
        <VideoGridSkeleton count={8} />
      ) : error ? (
        <ErrorMessage
          title="Could not load history"
          message={error}
          onRetry={loadHistory}
        />
      ) : videos.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="Your watch history is empty"
          description="Videos you watch will automatically appear here."
          action={
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED]"
            >
              Explore Videos
            </Link>
          }
        />
      ) : (
        <VideoGrid videos={videos} />
      )}
    </div>
  );
}
