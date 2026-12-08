import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Film, LogIn, Sparkles, Upload, UserPlus } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getAllVideos } from "../services/video.service";
import { getErrorMessage } from "../utils/formatters";
import VideoGrid from "../components/video/VideoGrid";
import { VideoGridSkeleton } from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";

const SORT_OPTIONS = [
  { label: "Latest", sortBy: "createdAt", sortType: "desc" },
  { label: "Most Viewed", sortBy: "views", sortType: "desc" },
  { label: "Oldest", sortBy: "createdAt", sortType: "asc" },
];

export default function Home() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [videos, setVideos] = useState([]);
  const [sortIdx, setSortIdx] = useState(0);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFeed = useCallback(
    async (pageNum = 1, optionIndex = sortIdx) => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }
      const { sortBy, sortType } = SORT_OPTIONS[optionIndex] || SORT_OPTIONS[0];
      setLoading(true);
      setError("");
      try {
        const res = await getAllVideos({
          page: pageNum,
          limit: 12,
          sortBy,
          sortType,
        });
        const data = res?.data || {};
        setVideos(Array.isArray(data.docs) ? data.docs : []);
        setPagination({
          page: data.page || 1,
          totalPages: data.totalPages || 1,
          hasPrevPage: Boolean(data.hasPrevPage),
          hasNextPage: Boolean(data.hasNextPage),
        });
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load video feed."));
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, sortIdx]
  );

  useEffect(() => {
    if (!authLoading) {
      fetchFeed(1, sortIdx);
    }
  }, [authLoading, isAuthenticated, sortIdx, fetchFeed]);

  if (authLoading) {
    return <VideoGridSkeleton count={8} />;
  }

  if (!isAuthenticated) {
    return (
      <section className="mx-auto my-8 max-w-4xl rounded-3xl border border-[#292934] bg-[#14141B] p-8 text-center shadow-2xl sm:p-14">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#8B5CF6]/15 text-[#8B5CF6]">
          <Sparkles className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Welcome to LUCIYO
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
          Stream creator videos, build curated playlists, join community discussions, and
          manage your channel from Creator Studio. Sign in to access the LUCIYO video feed.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-full bg-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#7C3AED]"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Sign In
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full border border-[#292934] bg-[#191923] px-6 py-3 text-sm font-semibold text-white transition hover:border-[#8B5CF6]"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Create Account
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-white sm:text-2xl">Explore Videos</h1>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sort videos">
          {SORT_OPTIONS.map((opt, idx) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setSortIdx(idx)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                sortIdx === idx
                  ? "bg-[#8B5CF6] text-white"
                  : "border border-[#292934] bg-[#14141B] text-[#A1A1AA] hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <VideoGridSkeleton count={8} />
      ) : error ? (
        <ErrorMessage
          title="Could not load videos"
          message={error}
          onRetry={() => fetchFeed(pagination.page, sortIdx)}
        />
      ) : videos.length === 0 ? (
        <EmptyState
          icon={Film}
          title="No videos uploaded yet"
          description="Be the first creator to publish a video on LUCIYO."
          action={
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED]"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload Video
            </Link>
          }
        />
      ) : (
        <>
          <VideoGrid videos={videos} />
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            hasPrevPage={pagination.hasPrevPage}
            hasNextPage={pagination.hasNextPage}
            onPageChange={(nextPage) => fetchFeed(nextPage, sortIdx)}
          />
        </>
      )}
    </div>
  );
}
