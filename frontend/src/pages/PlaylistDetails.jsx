import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Edit2, ListVideo, Loader2, Trash2 } from "lucide-react";
import {
  deletePlaylist,
  getPlaylistById,
  removeVideoFromPlaylist,
  updatePlaylist,
} from "../services/playlist.service";
import { useAuth } from "../hooks/useAuth";
import {
  formatDuration,
  formatTimeAgo,
  formatViews,
  getErrorMessage,
} from "../utils/formatters";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import Modal from "../components/common/Modal";
import PlaylistForm from "../components/playlist/PlaylistForm";

export default function PlaylistDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadPlaylist = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const res = await getPlaylistById(id);
      setPlaylist(res?.data || null);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load playlist details."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPlaylist();
  }, [loadPlaylist]);

  const handleUpdate = async ({ name, description }) => {
    try {
      const res = await updatePlaylist(id, { name, description });
      const updated = res?.data;
      setPlaylist((prev) =>
        prev
          ? {
              ...prev,
              name: updated?.name || name,
              description: updated?.description || description,
            }
          : prev
      );
      setEditOpen(false);
    } catch (err) {
      throw new Error(getErrorMessage(err, "Failed to update playlist."));
    }
  };

  const handleDeletePlaylist = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await deletePlaylist(id);
      navigate("/playlists", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete playlist."));
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleRemoveVideo = async (videoId) => {
    if (removingId) return;
    setRemovingId(videoId);
    setError("");
    try {
      await removeVideoFromPlaylist(videoId, id);
      setPlaylist((prev) => {
        if (!prev) return prev;
        const remaining = (prev.videos || []).filter((v) => v._id !== videoId);
        return {
          ...prev,
          videos: remaining,
          totalVideos: remaining.length,
        };
      });
    } catch (err) {
      setError(getErrorMessage(err, "Failed to remove video from playlist."));
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) return <Loader fullScreen message="Loading playlist..." />;

  if (error && !playlist) {
    return (
      <div className="mx-auto max-w-3xl py-8">
        <ErrorMessage
          title="Playlist unavailable"
          message={error}
          onRetry={loadPlaylist}
        />
      </div>
    );
  }

  if (!playlist) return null;

  const owner = playlist.owner || {};
  const isOwner = user?._id && owner._id && user._id === owner._id;
  const videos = Array.isArray(playlist.videos) ? playlist.videos : [];

  return (
    <div className="space-y-6">
      <Link
        to="/playlists"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#A1A1AA] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Playlists
      </Link>

      <ErrorMessage message={error} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Summary Card */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-[#292934] bg-[#14141B] p-5 space-y-4">
            <div className="aspect-video overflow-hidden rounded-xl bg-[#191923]">
              {videos[0]?.thumbnail ? (
                <img
                  src={videos[0].thumbnail}
                  alt={playlist.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#8B5CF6]/70">
                  <ListVideo className="h-12 w-12" aria-hidden="true" />
                </div>
              )}
            </div>

            <div>
              <h1 className="text-xl font-bold text-white">{playlist.name}</h1>
              <p className="mt-2 whitespace-pre-wrap text-sm text-[#A1A1AA]">
                {playlist.description}
              </p>
            </div>

            <div className="flex items-center gap-3 border-t border-[#292934] pt-4">
              {owner.avatar && (
                <img
                  src={owner.avatar}
                  alt={owner.fullName || owner.username}
                  className="h-9 w-9 rounded-full object-cover bg-[#191923]"
                />
              )}
              <div>
                <Link
                  to={owner.username ? `/channel/${owner.username}` : "#"}
                  className="text-sm font-semibold text-white hover:text-[#8B5CF6]"
                >
                  {owner.fullName || owner.username}
                </Link>
                <p className="text-xs text-[#A1A1AA]">
                  {videos.length} {videos.length === 1 ? "video" : "videos"} &bull;{" "}
                  {formatViews(playlist.totalViews || 0)} total views
                </p>
              </div>
            </div>

            {isOwner && (
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#292934] bg-[#191923] px-3 py-2 text-xs font-semibold text-white transition hover:border-[#8B5CF6] cursor-pointer"
                >
                  <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Right Video List */}
        <div className="lg:col-span-8">
          {videos.length === 0 ? (
            <EmptyState
              icon={ListVideo}
              title="Playlist is empty"
              description="Open any video and click Save to add it to this playlist."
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
            <div className="space-y-3">
              {videos.map((video, index) => (
                <div
                  key={video._id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#292934] bg-[#14141B] p-3 transition hover:border-[#8B5CF6]/50 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-6 text-center text-xs font-semibold text-[#A1A1AA]">
                      {index + 1}
                    </span>
                    <Link
                      to={`/watch/${video._id}`}
                      className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-[#191923]"
                    >
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="h-full w-full object-cover"
                      />
                      {Number(video.duration) > 0 && (
                        <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 text-[10px] font-semibold text-white">
                          {formatDuration(video.duration)}
                        </span>
                      )}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/watch/${video._id}`}
                        className="line-clamp-2 text-sm font-semibold text-white hover:text-[#8B5CF6]"
                      >
                        {video.title}
                      </Link>
                      {video.owner?.username && (
                        <Link
                          to={`/channel/${video.owner.username}`}
                          className="mt-1 block truncate text-xs text-[#A1A1AA] hover:text-white"
                        >
                          {video.owner.fullName || video.owner.username}
                        </Link>
                      )}
                      <p className="mt-0.5 text-xs text-[#A1A1AA]">
                        {formatViews(video.views)} views &bull; {formatTimeAgo(video.createdAt)}
                      </p>
                    </div>
                  </div>

                  {isOwner && (
                    <button
                      type="button"
                      disabled={removingId === video._id}
                      onClick={() => handleRemoveVideo(video._id)}
                      className="inline-flex shrink-0 items-center gap-1.5 self-end rounded-lg border border-[#292934] bg-[#191923] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition hover:border-red-500/40 hover:text-red-300 sm:self-center cursor-pointer disabled:opacity-50"
                    >
                      {removingId === video._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Playlist">
        <PlaylistForm
          initialName={playlist.name}
          initialDescription={playlist.description}
          submitLabel="Save Changes"
          onSubmit={handleUpdate}
          onCancel={() => setEditOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Playlist"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-[#A1A1AA]">
          Delete <span className="font-semibold text-white">{playlist.name}</span> permanently?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setDeleteOpen(false)}
            className="rounded-xl border border-[#292934] px-4 py-2 text-sm font-medium text-white hover:bg-[#191923] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDeletePlaylist}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-60 cursor-pointer"
          >
            {deleting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
