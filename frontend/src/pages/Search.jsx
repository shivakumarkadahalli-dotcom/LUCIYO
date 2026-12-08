import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";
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

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [sortIdx, setSortIdx] = useState(0);
  const [videos, setVideos] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalDocs: 0,
    hasPrevPage: false,
    hasNextPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchResults = useCallback(
    async (pageNum = 1) => {
      const { sortBy, sortType } = SORT_OPTIONS[sortIdx] || SORT_OPTIONS[0];
      setLoading(true);
      setError("");
      try {
        const res = await getAllVideos({
          query,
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
          totalDocs: data.totalDocs || 0,
          hasPrevPage: Boolean(data.hasPrevPage),
          hasNextPage: Boolean(data.hasNextPage),
        });
      } catch (err) {
        setError(getErrorMessage(err, "Search request failed."));
      } finally {
        setLoading(false);
      }
    },
    [query, sortIdx]
  );

  useEffect(() => {
    fetchResults(1);
  }, [fetchResults]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">
            {query ? `Search results for "${query}"` : "All Videos"}
          </h1>
          {!loading && !error && (
            <p className="mt-1 text-xs text-[#A1A1AA]">
              {pagination.totalDocs} {pagination.totalDocs === 1 ? "video" : "videos"} found
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {query && (
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="rounded-full border border-[#292934] bg-[#14141B] px-3.5 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              Clear filter
            </button>
          )}
          {SORT_OPTIONS.map((opt, idx) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setSortIdx(idx)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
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
          title="Search failed"
          message={error}
          onRetry={() => fetchResults(pagination.page)}
        />
      ) : videos.length === 0 ? (
        <EmptyState
          icon={SearchIcon}
          title="No matching videos"
          description={
            query
              ? `No published videos matched "${query}". Try a different keyword.`
              : "No published videos are available right now."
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
            onPageChange={(nextPage) => fetchResults(nextPage)}
          />
        </>
      )}
    </div>
  );
}
