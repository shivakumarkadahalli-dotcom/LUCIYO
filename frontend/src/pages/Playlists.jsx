import { useCallback, useEffect, useState } from "react";
import { ListVideo, Loader2, Plus } from "lucide-react";
import {
  createPlaylist,
  deletePlaylist,
  getUserPlaylists,
  updatePlaylist,
} from "../services/playlist.service";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/formatters";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import Modal from "../components/common/Modal";
import PlaylistCard from "../components/playlist/PlaylistCard";
import PlaylistForm from "../components/playlist/PlaylistForm";

export default function Playlists() {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState(null);
  const [deletingPlaylist, setDeletingPlaylist] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadPlaylists = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError("");
    try {
      const res = await getUserPlaylists(user._id);
      setPlaylists(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load playlists."));
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    loadPlaylists();
  }, [loadPlaylists]);

  const handleCreate = async ({ name, description }) => {
    try {
      const res = await createPlaylist({ name, description });
      const created = res?.data;
      if (created) {
        setPlaylists((prev) => [
          { ...created, totalVideos: 0, totalViews: 0, videos: [] },
          ...prev,
        ]);
      }
      setCreateOpen(false);
    } catch (err) {
      throw new Error(getErrorMessage(err, "Failed to create playlist."));
    }
  };

  const handleUpdate = async ({ name, description }) => {
    if (!editingPlaylist) return;
    try {
      const res = await updatePlaylist(editingPlaylist._id, { name, description });
      const updated = res?.data;
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl._id === editingPlaylist._id
            ? {
                ...pl,
                name: updated?.name || name,
                description: updated?.description || description,
              }
            : pl
        )
      );
      setEditingPlaylist(null);
    } catch (err) {
      throw new Error(getErrorMessage(err, "Failed to update playlist."));
    }
  };

  const confirmDelete = async () => {
    if (!deletingPlaylist || deleting) return;
    setDeleting(true);
    setError("");
    try {
      await deletePlaylist(deletingPlaylist._id);
      setPlaylists((prev) => prev.filter((pl) => pl._id !== deletingPlaylist._id));
      setDeletingPlaylist(null);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete playlist."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6]">
            <ListVideo className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Playlists</h1>
            <p className="text-sm text-[#A1A1AA]">Organize and manage your video collections</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Playlist
        </button>
      </div>

      {loading ? (
        <Loader message="Loading your playlists..." />
      ) : error ? (
        <ErrorMessage
          title="Could not load playlists"
          message={error}
          onRetry={loadPlaylists}
        />
      ) : playlists.length === 0 ? (
        <EmptyState
          icon={ListVideo}
          title="No playlists yet"
          description="Create a playlist to group your favorite videos together."
          action={
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Playlist
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {playlists.map((pl) => (
            <PlaylistCard
              key={pl._id}
              playlist={pl}
              isOwner
              onEdit={(item) => setEditingPlaylist(item)}
              onDelete={(item) => setDeletingPlaylist(item)}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Playlist"
      >
        <PlaylistForm
          submitLabel="Create Playlist"
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={Boolean(editingPlaylist)}
        onClose={() => setEditingPlaylist(null)}
        title="Edit Playlist"
      >
        {editingPlaylist && (
          <PlaylistForm
            initialName={editingPlaylist.name}
            initialDescription={editingPlaylist.description}
            submitLabel="Save Changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditingPlaylist(null)}
          />
        )}
      </Modal>

      <Modal
        isOpen={Boolean(deletingPlaylist)}
        onClose={() => setDeletingPlaylist(null)}
        title="Delete Playlist"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-[#A1A1AA]">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-white">{deletingPlaylist?.name}</span>?
          This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setDeletingPlaylist(null)}
            className="rounded-xl border border-[#292934] px-4 py-2 text-sm font-medium text-white hover:bg-[#191923] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={confirmDelete}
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
