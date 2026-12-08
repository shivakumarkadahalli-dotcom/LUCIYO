import { useCallback, useEffect, useState } from "react";
import { Film } from "lucide-react";
import { getAllVideos } from "../../services/video.service";
import { getErrorMessage } from "../../utils/formatters";
import VideoGrid from "../video/VideoGrid";
import { VideoGridSkeleton } from "../common/Loader";
import ErrorMessage from "../common/ErrorMessage";
import EmptyState from "../common/EmptyState";
import Pagination from "../common/Pagination";

export default function ChannelVideos({ userId }) {
  const [videos, setVideos] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchChannelVideos = useCallback(
    async (pageNum = 1) => {
      if (!userId) return;
      setLoading(true);
      setError("");
      try {
        const res = await getAllVideos({ userId, page: pageNum, limit: 12 });
        const data = res?.data || {};
        setVideos(Array.isArray(data.docs) ? data.docs : []);
        setPagination({
          page: data.page || 1,
          totalPages: data.totalPages || 1,
          hasPrevPage: Boolean(data.hasPrevPage),
          hasNextPage: Boolean(data.hasNextPage),
        });
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load channel videos."));
      } finally {
        setLoading(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    fetchChannelVideos(1);
  }, [fetchChannelVideos]);

  if (loading) return <VideoGridSkeleton count={4} />;
  if (error) {
    return (
      <ErrorMessage
        title="Could not load videos"
        message={error}
        onRetry={() => fetchChannelVideos(pagination.page)}
      />
    );
  }
  if (videos.length === 0) {
    return (
      <EmptyState
        icon={Film}
        title="No published videos"
        description="This channel hasn't published any videos yet."
      />
    );
  }

  return (
    <div>
      <VideoGrid videos={videos} />
      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        hasPrevPage={pagination.hasPrevPage}
        hasNextPage={pagination.hasNextPage}
        onPageChange={(next) => fetchChannelVideos(next)}
      />
    </div>
  );
}
