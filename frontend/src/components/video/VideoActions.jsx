import { useEffect, useState } from "react";
import { Check, ListPlus, Loader2, Plus, Share2, ThumbsUp } from "lucide-react";
import { toggleVideoLike } from "../../services/like.service";
import {
  addVideoToPlaylist,
  createPlaylist,
  getUserPlaylists,
  removeVideoFromPlaylist,
} from "../../services/playlist.service";
import { useAuth } from "../../hooks/useAuth";
import { getErrorMessage } from "../../utils/formatters";
import Modal from "../common/Modal";
import ErrorMessage from "../common/ErrorMessage";

export default function VideoActions({ video, onVideoUpdated }) {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(Boolean(video?.isLiked));
  const [likesCount, setLikesCount] = useState(Number(video?.likesCount) || 0);
  const [likePending, setLikePending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState("");

  // Save to Playlist modal state
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [playlists, setPlaylists] = useState([]);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [playlistError, setPlaylistError] = useState("");
  const [togglingPlaylistId, setTogglingPlaylistId] = useState(null);

  // Quick create playlist inside modal
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [creatingPlaylist, setCreatingPlaylist] = useState(false);

  useEffect(() => {
    setIsLiked(Boolean(video?.isLiked));
    setLikesCount(Number(video?.likesCount) || 0);
  }, [video?._id, video?.isLiked, video?.likesCount]);

  const handleToggleLike = async () => {
    if (!video?._id || likePending) return;
    setActionError("");
    setLikePending(true);
    try {
      const res = await toggleVideoLike(video._id);
      const nextLiked = Boolean(res?.data?.isLiked);
      setIsLiked(nextLiked);
      setLikesCount((prev) => {
        if (nextLiked && !isLiked) return prev + 1;
        if (!nextLiked && isLiked) return Math.max(0, prev - 1);
        return prev;
      });
      onVideoUpdated?.({ isLiked: nextLiked });
    } catch (err) {
      setActionError(getErrorMessage(err, "Unable to update like status."));
    } finally {
      setLikePending(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/watch/${video._id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionError("Could not copy link to clipboard.");
    }
  };

  const openPlaylistModal = async () => {
    setPlaylistModalOpen(true);
    setPlaylistError("");
    if (!user?._id) return;
    setLoadingPlaylists(true);
    try {
      const res = await getUserPlaylists(user._id);
      setPlaylists(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setPlaylistError(getErrorMessage(err, "Failed to load your playlists."));
    } finally {
      setLoadingPlaylists(false);
    }
  };

  const isVideoInPlaylist = (playlist) =>
    Array.isArray(playlist?.videos) &&
    playlist.videos.some((v) => (typeof v === "string" ? v : v?._id) === video._id);

  const handleTogglePlaylist = async (playlist) => {
    if (togglingPlaylistId) return;
    setPlaylistError("");
    setTogglingPlaylistId(playlist._id);
    const alreadyIn = isVideoInPlaylist(playlist);

    try {
      if (alreadyIn) {
        await removeVideoFromPlaylist(video._id, playlist._id);
      } else {
        await addVideoToPlaylist(video._id, playlist._id);
      }
      setPlaylists((prev) =>
        prev.map((pl) => {
          if (pl._id !== playlist._id) return pl;
          const updatedVideos = alreadyIn
            ? (pl.videos || []).filter((v) => (typeof v === "string" ? v : v?._id) !== video._id)
            : [...(pl.videos || []), { _id: video._id }];
          return {
            ...pl,
            videos: updatedVideos,
            totalVideos: updatedVideos.length,
          };
        })
      );
    } catch (err) {
      setPlaylistError(getErrorMessage(err, "Could not update playlist."));
    } finally {
      setTogglingPlaylistId(null);
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newDescription.trim()) {
      setPlaylistError("Both playlist name and description are required.");
      return;
    }
    setPlaylistError("");
    setCreatingPlaylist(true);
    try {
      const created = await createPlaylist({
        name: newName.trim(),
        description: newDescription.trim(),
      });
      const createdPlaylist = created?.data;
      if (createdPlaylist?._id) {
        await addVideoToPlaylist(video._id, createdPlaylist._id);
        setPlaylists((prev) => [
          {
            ...createdPlaylist,
            videos: [{ _id: video._id }],
            totalVideos: 1,
          },
          ...prev,
        ]);
        setNewName("");
        setNewDescription("");
      }
    } catch (err) {
      setPlaylistError(getErrorMessage(err, "Failed to create playlist."));
    } finally {
      setCreatingPlaylist(false);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleLike}
            disabled={likePending}
            aria-pressed={isLiked}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition cursor-pointer disabled:opacity-60 ${
              isLiked
                ? "border-[#8B5CF6] bg-[#8B5CF6]/20 text-white"
                : "border-[#292934] bg-[#191923] text-white hover:border-[#8B5CF6]/60"
            }`}
          >
            {likePending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ThumbsUp
                className={`h-4 w-4 ${isLiked ? "fill-[#8B5CF6] text-[#8B5CF6]" : ""}`}
                aria-hidden="true"
              />
            )}
            <span>{likesCount}</span>
          </button>

          <button
            type="button"
            onClick={openPlaylistModal}
            className="inline-flex items-center gap-2 rounded-full border border-[#292934] bg-[#191923] px-4 py-2 text-sm font-medium text-white transition hover:border-[#8B5CF6]/60 cursor-pointer"
          >
            <ListPlus className="h-4 w-4" aria-hidden="true" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-full border border-[#292934] bg-[#191923] px-4 py-2 text-sm font-medium text-white transition hover:border-[#8B5CF6]/60 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>

        {actionError && (
          <p role="alert" className="text-xs text-red-400">
            {actionError}
          </p>
        )}
      </div>

      <Modal
        isOpen={playlistModalOpen}
        onClose={() => setPlaylistModalOpen(false)}
        title="Save video to playlist"
      >
        <ErrorMessage message={playlistError} className="mb-4" />

        {loadingPlaylists ? (
          <div className="flex items-center justify-center py-8 text-[#A1A1AA]">
            <Loader2 className="h-5 w-5 animate-spin text-[#8B5CF6]" aria-hidden="true" />
            <span className="ml-2 text-sm">Loading playlists...</span>
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {playlists.length === 0 ? (
              <p className="py-3 text-center text-sm text-[#A1A1AA]">
                You don&apos;t have any playlists yet. Create one below.
              </p>
            ) : (
              playlists.map((pl) => {
                const checked = isVideoInPlaylist(pl);
                const busy = togglingPlaylistId === pl._id;
                return (
                  <button
                    key={pl._id}
                    type="button"
                    disabled={busy}
                    onClick={() => handleTogglePlaylist(pl)}
                    className="flex w-full items-center justify-between rounded-xl border border-[#292934] bg-[#191923] px-3.5 py-2.5 text-left transition hover:border-[#8B5CF6]/60 cursor-pointer disabled:opacity-60"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-medium text-white">{pl.name}</p>
                      <p className="text-xs text-[#A1A1AA]">
                        {pl.totalVideos ?? pl.videos?.length ?? 0} videos
                      </p>
                    </div>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? "border-[#8B5CF6] bg-[#8B5CF6] text-white"
                          : "border-[#292934] bg-[#0B0B0F]"
                      }`}
                    >
                      {busy ? (
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      ) : checked ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : null}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}

        <form onSubmit={handleCreatePlaylist} className="mt-5 border-t border-[#292934] pt-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Create New Playlist
          </p>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Playlist name"
            required
            className="w-full rounded-xl border border-[#292934] bg-[#191923] px-3.5 py-2 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
          />
          <input
            type="text"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            placeholder="Short description"
            required
            className="w-full rounded-xl border border-[#292934] bg-[#191923] px-3.5 py-2 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
          />
          <button
            type="submit"
            disabled={creatingPlaylist}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#7C3AED] disabled:opacity-60 cursor-pointer"
          >
            {creatingPlaylist ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            Create &amp; Save
          </button>
        </form>
      </Modal>
    </>
  );
}
