import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BellOff, Loader2, Users } from "lucide-react";
import {
  getSubscribedChannels,
  toggleSubscription,
} from "../services/subscription.service";
import { useAuth } from "../hooks/useAuth";
import { formatTimeAgo, formatViews, getErrorMessage } from "../utils/formatters";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";

export default function Subscriptions() {
  const { user } = useAuth();
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState(null);

  const loadSubscriptions = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError("");
    try {
      const res = await getSubscribedChannels(user._id);
      const list = Array.isArray(res?.data) ? res.data : [];
      setChannels(list.map((item) => item.channel).filter(Boolean));
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load subscriptions."));
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    loadSubscriptions();
  }, [loadSubscriptions]);

  const handleUnsubscribe = async (channelId) => {
    if (pendingId) return;
    setPendingId(channelId);
    setError("");
    try {
      await toggleSubscription(channelId);
      setChannels((prev) => prev.filter((ch) => ch._id !== channelId));
    } catch (err) {
      setError(getErrorMessage(err, "Could not unsubscribe."));
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6]">
          <Users className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Subscriptions</h1>
          <p className="text-sm text-[#A1A1AA]">
            Channels you follow and their latest uploads
          </p>
        </div>
      </div>

      {loading ? (
        <Loader message="Loading your subscriptions..." />
      ) : error ? (
        <ErrorMessage
          title="Could not load subscriptions"
          message={error}
          onRetry={loadSubscriptions}
        />
      ) : channels.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No subscriptions yet"
          description="Subscribe to creators while watching videos to see their channels and latest videos here."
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
        <div className="space-y-4">
          {channels.map((ch) => {
            const latest = ch.latestVideo;
            return (
              <div
                key={ch._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#292934] bg-[#14141B] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center min-w-0 flex-1">
                  <Link
                    to={`/channel/${ch.username}`}
                    className="flex items-center gap-3.5 shrink-0"
                  >
                    <img
                      src={ch.avatar}
                      alt={ch.fullName || ch.username}
                      className="h-14 w-14 rounded-full border border-[#292934] object-cover bg-[#191923]"
                    />
                    <div>
                      <p className="font-semibold text-white hover:text-[#8B5CF6]">
                        {ch.fullName}
                      </p>
                      <p className="text-xs text-[#A1A1AA]">@{ch.username}</p>
                    </div>
                  </Link>

                  {latest?._id && (
                    <Link
                      to={`/watch/${latest._id}`}
                      className="flex items-center gap-3 rounded-xl border border-[#292934] bg-[#191923] p-2 transition hover:border-[#8B5CF6] min-w-0 flex-1 max-w-md"
                    >
                      <img
                        src={latest.thumbnail}
                        alt={latest.title}
                        className="aspect-video w-28 shrink-0 rounded-lg object-cover bg-[#0B0B0F]"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8B5CF6]">
                          Latest Video
                        </p>
                        <p className="line-clamp-1 text-sm font-medium text-white">
                          {latest.title}
                        </p>
                        <p className="text-xs text-[#A1A1AA]">
                          {formatViews(latest.views)} views &bull;{" "}
                          {formatTimeAgo(latest.createdAt)}
                        </p>
                      </div>
                    </Link>
                  )}
                </div>

                <button
                  type="button"
                  disabled={pendingId === ch._id}
                  onClick={() => handleUnsubscribe(ch._id)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#292934] bg-[#191923] px-4 py-2 text-xs font-semibold text-white transition hover:border-red-400/60 hover:text-red-300 cursor-pointer disabled:opacity-60"
                >
                  {pendingId === ch._id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  Unsubscribe
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
