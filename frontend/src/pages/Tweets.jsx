import { useCallback, useEffect, useState } from "react";
import { MessageSquareText } from "lucide-react";
import {
  createTweet,
  deleteTweet,
  getUserTweets,
  updateTweet,
} from "../services/tweet.service";
import { toggleTweetLike } from "../services/like.service";
import { getSubscribedChannels } from "../services/subscription.service";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/formatters";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import TweetForm from "../components/community/TweetForm";
import TweetCard from "../components/community/TweetCard";

export default function Tweets() {
  const { user } = useAuth();
  const [scope, setScope] = useState("all"); // "all" (own + subscribed) | "mine"
  const [tweets, setTweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const loadTweets = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError("");
    try {
      const ownRes = await getUserTweets(user._id);
      const ownTweets = Array.isArray(ownRes?.data) ? ownRes.data : [];

      if (scope === "mine") {
        setTweets(ownTweets);
        return;
      }

      // Backend provides per-user tweets only (no global /tweets feed),
      // so we also aggregate posts from subscribed channels.
      const subRes = await getSubscribedChannels(user._id).catch(() => null);
      const channels = Array.isArray(subRes?.data)
        ? subRes.data.map((s) => s.channel).filter(Boolean)
        : [];

      const channelTweetLists = await Promise.all(
        channels.map((ch) =>
          getUserTweets(ch._id)
            .then((r) => (Array.isArray(r?.data) ? r.data : []))
            .catch(() => [])
        )
      );

      const combined = [...ownTweets, ...channelTweetLists.flat()];
      const uniqueMap = new Map();
      combined.forEach((t) => {
        if (t?._id) uniqueMap.set(t._id, t);
      });

      const sorted = Array.from(uniqueMap.values()).sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      setTweets(sorted);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load community posts."));
    } finally {
      setLoading(false);
    }
  }, [user?._id, scope]);

  useEffect(() => {
    loadTweets();
  }, [loadTweets]);

  const handleCreate = async (content) => {
    setActionError("");
    try {
      const res = await createTweet(content);
      const created = res?.data;
      if (created) {
        const enriched = {
          ...created,
          owner: {
            _id: user?._id,
            fullName: user?.fullName,
            username: user?.username,
            avatar: user?.avatar,
          },
          likesCount: 0,
          isLiked: false,
        };
        setTweets((prev) => [enriched, ...prev]);
      }
    } catch (err) {
      throw new Error(getErrorMessage(err, "Could not publish post."));
    }
  };

  const handleUpdate = async (tweetId, content) => {
    setActionError("");
    try {
      await updateTweet(tweetId, content);
      setTweets((prev) =>
        prev.map((t) => (t._id === tweetId ? { ...t, content } : t))
      );
    } catch (err) {
      throw new Error(getErrorMessage(err, "Could not update post."));
    }
  };

  const handleDelete = async (tweetId) => {
    setActionError("");
    try {
      await deleteTweet(tweetId);
      setTweets((prev) => prev.filter((t) => t._id !== tweetId));
    } catch (err) {
      setActionError(getErrorMessage(err, "Could not delete post."));
    }
  };

  const handleToggleLike = async (tweet) => {
    setActionError("");
    try {
      const res = await toggleTweetLike(tweet._id);
      const nextLiked = Boolean(res?.data?.isLiked);
      setTweets((prev) =>
        prev.map((t) => {
          if (t._id !== tweet._id) return t;
          const was = Boolean(t.isLiked);
          let count = Number(t.likesCount) || 0;
          if (nextLiked && !was) count += 1;
          else if (!nextLiked && was) count = Math.max(0, count - 1);
          return { ...t, isLiked: nextLiked, likesCount: count };
        })
      );
    } catch (err) {
      setActionError(getErrorMessage(err, "Could not update post like."));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6]">
            <MessageSquareText className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Community</h1>
            <p className="text-sm text-[#A1A1AA]">
              Updates from you and channels you subscribe to
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScope("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
              scope === "all"
                ? "bg-[#8B5CF6] text-white"
                : "border border-[#292934] bg-[#14141B] text-[#A1A1AA] hover:text-white"
            }`}
          >
            Feed
          </button>
          <button
            type="button"
            onClick={() => setScope("mine")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
              scope === "mine"
                ? "bg-[#8B5CF6] text-white"
                : "border border-[#292934] bg-[#14141B] text-[#A1A1AA] hover:text-white"
            }`}
          >
            Your Posts
          </button>
        </div>
      </div>

      <TweetForm onSubmit={handleCreate} />

      <ErrorMessage message={actionError} />

      {loading ? (
        <Loader message="Loading community posts..." />
      ) : error ? (
        <ErrorMessage
          title="Could not load posts"
          message={error}
          onRetry={loadTweets}
        />
      ) : tweets.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title="No community posts yet"
          description="Share an update above or subscribe to creators to see their community posts."
        />
      ) : (
        <div className="space-y-4">
          {tweets.map((tweet) => (
            <TweetCard
              key={tweet._id}
              tweet={tweet}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onToggleLike={handleToggleLike}
            />
          ))}
        </div>
      )}
    </div>
  );
}
