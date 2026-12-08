import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ListVideo, MessageSquareText, Users, Video } from "lucide-react";
import { getChannelProfile } from "../services/auth.service";
import { getUserPlaylists } from "../services/playlist.service";
import { getChannelSubscribers } from "../services/subscription.service";
import {
  createTweet,
  deleteTweet,
  getUserTweets,
  updateTweet,
} from "../services/tweet.service";
import { toggleTweetLike } from "../services/like.service";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/formatters";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import ChannelHeader from "../components/channel/ChannelHeader";
import ChannelVideos from "../components/channel/ChannelVideos";
import PlaylistCard from "../components/playlist/PlaylistCard";
import TweetCard from "../components/community/TweetCard";
import TweetForm from "../components/community/TweetForm";

const TABS = [
  { id: "videos", label: "Videos", icon: Video },
  { id: "playlists", label: "Playlists", icon: ListVideo },
  { id: "community", label: "Community", icon: MessageSquareText },
  { id: "subscribers", label: "Subscribers", icon: Users },
];

export default function Channel() {
  const { username } = useParams();
  const { user } = useAuth();

  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("videos");

  const [playlists, setPlaylists] = useState([]);
  const [tweets, setTweets] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [tabLoading, setTabLoading] = useState(false);
  const [tabError, setTabError] = useState("");

  const loadChannel = useCallback(async () => {
    if (!username) return;
    setLoading(true);
    setError("");
    try {
      const res = await getChannelProfile(username);
      setChannel(res?.data || null);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load channel profile."));
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    setActiveTab("videos");
    loadChannel();
  }, [loadChannel]);

  useEffect(() => {
    if (!channel?._id || activeTab === "videos") return;

    const loadTab = async () => {
      setTabLoading(true);
      setTabError("");
      try {
        if (activeTab === "playlists") {
          const res = await getUserPlaylists(channel._id);
          setPlaylists(Array.isArray(res?.data) ? res.data : []);
        } else if (activeTab === "community") {
          const res = await getUserTweets(channel._id);
          setTweets(Array.isArray(res?.data) ? res.data : []);
        } else if (activeTab === "subscribers") {
          const res = await getChannelSubscribers(channel._id);
          setSubscribers(Array.isArray(res?.data) ? res.data : []);
        }
      } catch (err) {
        setTabError(getErrorMessage(err, `Failed to load ${activeTab}.`));
      } finally {
        setTabLoading(false);
      }
    };

    loadTab();
  }, [activeTab, channel?._id]);

  const handleSubscriptionChange = (nextSubscribed) => {
    setChannel((prev) => {
      if (!prev) return prev;
      const was = Boolean(prev.isSubscribed);
      let count = Number(prev.subscribersCount) || 0;
      if (nextSubscribed && !was) count += 1;
      else if (!nextSubscribed && was) count = Math.max(0, count - 1);
      return { ...prev, isSubscribed: nextSubscribed, subscribersCount: count };
    });
  };

  const handleCreateTweet = async (content) => {
    const res = await createTweet(content);
    const created = res?.data;
    if (created) {
      setTweets((prev) => [
        {
          ...created,
          owner: {
            _id: user?._id,
            fullName: user?.fullName,
            username: user?.username,
            avatar: user?.avatar,
          },
          likesCount: 0,
          isLiked: false,
        },
        ...prev,
      ]);
    }
  };

  const handleUpdateTweet = async (tweetId, content) => {
    await updateTweet(tweetId, content);
    setTweets((prev) =>
      prev.map((t) => (t._id === tweetId ? { ...t, content } : t))
    );
  };

  const handleDeleteTweet = async (tweetId) => {
    await deleteTweet(tweetId);
    setTweets((prev) => prev.filter((t) => t._id !== tweetId));
  };

  const handleToggleTweetLike = async (tweet) => {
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
  };

  if (loading) return <Loader fullScreen message="Loading channel..." />;

  if (error || !channel) {
    return (
      <div className="mx-auto max-w-3xl py-8">
        <ErrorMessage
          title="Channel unavailable"
          message={error || "Channel not found."}
          onRetry={loadChannel}
        />
      </div>
    );
  }

  const isOwnChannel = user?._id && channel._id === user._id;

  return (
    <div className="space-y-6">
      <ChannelHeader
        channel={channel}
        onSubscriptionChange={handleSubscriptionChange}
      />

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-[#292934] gap-1" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition cursor-pointer ${
              activeTab === id
                ? "border-[#8B5CF6] text-white"
                : "border-transparent text-[#A1A1AA] hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "videos" && <ChannelVideos userId={channel._id} />}

      {activeTab !== "videos" && (
        <>
          {tabLoading ? (
            <Loader message={`Loading ${activeTab}...`} />
          ) : tabError ? (
            <ErrorMessage message={tabError} />
          ) : activeTab === "playlists" ? (
            playlists.length === 0 ? (
              <EmptyState
                icon={ListVideo}
                title="No playlists yet"
                description="This channel hasn't created any playlists."
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {playlists.map((pl) => (
                  <PlaylistCard key={pl._id} playlist={pl} />
                ))}
              </div>
            )
          ) : activeTab === "community" ? (
            <div className="mx-auto max-w-2xl space-y-5">
              {isOwnChannel && <TweetForm onSubmit={handleCreateTweet} />}
              {tweets.length === 0 ? (
                <EmptyState
                  icon={MessageSquareText}
                  title="No community posts"
                  description="No posts have been shared on this channel yet."
                />
              ) : (
                tweets.map((tweet) => (
                  <TweetCard
                    key={tweet._id}
                    tweet={tweet}
                    onUpdate={handleUpdateTweet}
                    onDelete={handleDeleteTweet}
                    onToggleLike={handleToggleTweetLike}
                  />
                ))
              )}
            </div>
          ) : subscribers.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No subscribers yet"
              description="Nobody has subscribed to this channel yet."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {subscribers.map((item) => {
                const sub = item.subscriber;
                if (!sub) return null;
                return (
                  <Link
                    key={sub._id}
                    to={`/channel/${sub.username}`}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#292934] bg-[#14141B] p-4 transition hover:border-[#8B5CF6]"
                  >
                    <img
                      src={sub.avatar}
                      alt={sub.fullName || sub.username}
                      className="h-12 w-12 rounded-full border border-[#292934] object-cover bg-[#191923]"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {sub.fullName}
                      </p>
                      <p className="truncate text-xs text-[#A1A1AA]">
                        @{sub.username} &bull; {sub.subscribersCount ?? 0} subscribers
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
