import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, BellOff, Loader2, Settings } from "lucide-react";
import { toggleSubscription } from "../../services/subscription.service";
import { useAuth } from "../../hooks/useAuth";
import { getErrorMessage } from "../../utils/formatters";

export default function ChannelHeader({ channel, onSubscriptionChange }) {
  const { user } = useAuth();
  const [subscribing, setSubscribing] = useState(false);
  const [error, setError] = useState("");

  if (!channel) return null;

  const isOwnChannel = user?._id && channel._id && user._id === channel._id;

  const handleToggleSub = async () => {
    if (subscribing || isOwnChannel) return;
    setError("");
    setSubscribing(true);
    try {
      const res = await toggleSubscription(channel._id);
      const nextSubscribed = Boolean(res?.data?.isSubscribed);
      onSubscriptionChange?.(nextSubscribed);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update subscription."));
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#292934] bg-[#14141B]">
      {/* Cover Image */}
      <div className="h-36 w-full bg-gradient-to-r from-[#191923] via-[#8B5CF6]/20 to-[#191923] sm:h-52">
        {channel.coverImage ? (
          <img
            src={channel.coverImage}
            alt={`${channel.fullName} cover`}
            className="h-full w-full object-cover"
          />
        ) : null}
      </div>

      {/* Profile Bar */}
      <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src={channel.avatar}
            alt={channel.fullName || channel.username}
            className="-mt-14 h-24 w-24 rounded-full border-4 border-[#14141B] object-cover bg-[#191923] sm:-mt-16 sm:h-28 sm:w-28"
          />
          <div>
            <h1 className="text-2xl font-bold text-white">{channel.fullName}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#A1A1AA]">
              <span>@{channel.username}</span>
              <span>&bull;</span>
              <span>{channel.subscribersCount ?? 0} subscribers</span>
              <span>&bull;</span>
              <span>{channel.channelsSubscribedToCount ?? 0} subscribed</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          {isOwnChannel ? (
            <div className="flex flex-wrap gap-2">
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-[#292934] bg-[#191923] px-4 py-2 text-sm font-medium text-white transition hover:border-[#8B5CF6]"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                Edit Profile
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#7C3AED]"
              >
                Creator Studio
              </Link>
            </div>
          ) : (
            <button
              type="button"
              disabled={subscribing}
              onClick={handleToggleSub}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition cursor-pointer disabled:opacity-60 ${
                channel.isSubscribed
                  ? "border border-[#292934] bg-[#191923] text-white hover:border-red-400/50 hover:text-red-300"
                  : "bg-[#8B5CF6] text-white hover:bg-[#7C3AED]"
              }`}
            >
              {subscribing ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : channel.isSubscribed ? (
                <BellOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Bell className="h-4 w-4" aria-hidden="true" />
              )}
              {channel.isSubscribed ? "Subscribed" : "Subscribe"}
            </button>
          )}
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
      </div>
    </div>
  );
}
