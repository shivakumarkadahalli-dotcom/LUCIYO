import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  Edit2,
  Eye,
  Film,
  Heart,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { getChannelStats, getChannelVideos } from "../services/dashboard.service";
import {
  deleteVideo,
  togglePublishStatus,
  updateVideo,
} from "../services/video.service";
import {
  formatDate,
  formatDuration,
  formatViews,
  getErrorMessage,
} from "../utils/formatters";
import { validateImageFile } from "../utils/validators";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import Modal from "../components/common/Modal";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalSubscribers: 0,
    totalLikes: 0,
    totalViews: 0,
    totalVideos: 0,
  });
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  // Edit video modal
  const [editingVideo, setEditingVideo] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editThumbnail, setEditThumbnail] = useState(null);
  const [editThumbPreview, setEditThumbPreview] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  // Delete video modal
  const [deletingVideo, setDeletingVideo] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, videosRes] = await Promise.all([
        getChannelStats(),
        getChannelVideos(),
      ]);
      if (statsRes?.data) setStats(statsRes.data);
      setVideos(Array.isArray(videosRes?.data) ? videosRes.data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load creator dashboard."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    return () => {
      if (editThumbPreview && editThumbPreview.startsWith("blob:")) {
        URL.revokeObjectURL(editThumbPreview);
      }
    };
  }, [editThumbPreview]);

  const openEditModal = (video) => {
    setEditingVideo(video);
    setEditTitle(video.title || "");
    setEditDescription(video.description || "");
    setEditThumbnail(null);
    setEditThumbPreview(video.thumbnail || "");
    setEditError("");
  };

  const handleThumbChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file, 10);
    if (err) {
      setEditError(err);
      return;
    }
    setEditError("");
    if (editThumbPreview && editThumbPreview.startsWith("blob:")) {
      URL.revokeObjectURL(editThumbPreview);
    }
    setEditThumbnail(file);
    setEditThumbPreview(URL.createObjectURL(file));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingVideo) return;
    if (!editTitle.trim() && !editDescription.trim() && !editThumbnail) {
      setEditError("Provide at least one change to save.");
      return;
    }
    setEditError("");
    setSavingEdit(true);
    try {
      const res = await updateVideo(editingVideo._id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        thumbnail: editThumbnail || undefined,
      });
      const updated = res?.data;
      setVideos((prev) =>
        prev.map((v) =>
          v._id === editingVideo._id
            ? {
                ...v,
                title: updated?.title ?? editTitle.trim(),
                description: updated?.description ?? editDescription.trim(),
                thumbnail: updated?.thumbnail ?? v.thumbnail,
              }
            : v
        )
      );
      setEditingVideo(null);
    } catch (err) {
      setEditError(getErrorMessage(err, "Failed to update video."));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleTogglePublish = async (video) => {
    if (togglingId) return;
    setActionError("");
    setTogglingId(video._id);
    try {
      const res = await togglePublishStatus(video._id);
      const nextPublished = res?.data?.isPublished ?? !video.isPublished;
      setVideos((prev) =>
        prev.map((v) =>
          v._id === video._id ? { ...v, isPublished: nextPublished } : v
        )
      );
    } catch (err) {
      setActionError(getErrorMessage(err, "Could not toggle publish status."));
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deletingVideo || deleting) return;
    setActionError("");
    setDeleting(true);
    try {
      await deleteVideo(deletingVideo._id);
      setVideos((prev) => prev.filter((v) => v._id !== deletingVideo._id));
      setStats((prev) => ({
        ...prev,
        totalVideos: Math.max(0, (prev.totalVideos || 0) - 1),
        totalViews: Math.max(0, (prev.totalViews || 0) - (deletingVideo.views || 0)),
        totalLikes: Math.max(
          0,
          (prev.totalLikes || 0) - (deletingVideo.likesCount || 0)
        ),
      }));
      setDeletingVideo(null);
    } catch (err) {
      setActionError(getErrorMessage(err, "Failed to delete video."));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loader fullScreen message="Loading Creator Studio..." />;

  if (error) {
    return (
      <div className="mx-auto max-w-4xl py-8">
        <ErrorMessage
          title="Could not load dashboard"
          message={error}
          onRetry={loadDashboard}
        />
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Views",
      value: formatViews(stats.totalViews),
      icon: Eye,
    },
    {
      label: "Subscribers",
      value: formatViews(stats.totalSubscribers),
      icon: Users,
    },
    {
      label: "Total Likes",
      value: formatViews(stats.totalLikes),
      icon: Heart,
    },
    {
      label: "Total Videos",
      value: stats.totalVideos ?? videos.length,
      icon: Film,
    },
  ];

  // Top 5 videos by views for real-data performance chart
  const topVideos = [...videos]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 5);
  const maxViews = Math.max(1, ...topVideos.map((v) => v.views || 0));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Creator Dashboard</h1>
          <p className="text-sm text-[#A1A1AA]">
            Monitor channel metrics and manage your uploaded videos
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Upload Video
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-[#292934] bg-[#14141B] p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
                {label}
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Real-Data Video Performance Chart */}
      {topVideos.length > 0 && (
        <section className="rounded-2xl border border-[#292934] bg-[#14141B] p-5">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#8B5CF6]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">
              Top Videos by Views
            </h2>
          </div>
          <div className="space-y-3">
            {topVideos.map((v) => {
              const pct = Math.max(4, Math.round(((v.views || 0) / maxViews) * 100));
              return (
                <div key={v._id} className="space-y-1">
                  <div className="flex items-center justify-between gap-4 text-xs">
                    <span className="truncate font-medium text-white">{v.title}</span>
                    <span className="shrink-0 text-[#A1A1AA]">
                      {formatViews(v.views)} views &bull; {v.likesCount || 0} likes
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#191923]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <ErrorMessage message={actionError} />

      {/* Video Management Table */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Your Videos</h2>

        {videos.length === 0 ? (
          <EmptyState
            icon={Film}
            title="No videos uploaded yet"
            description="Upload your first video to start tracking views, likes, and engagement."
            action={
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Upload Video
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#292934] bg-[#14141B]">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#292934] bg-[#191923]/60 text-xs uppercase tracking-wider text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Video</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 font-semibold">Views</th>
                  <th className="px-4 py-3.5 font-semibold">Likes</th>
                  <th className="px-4 py-3.5 font-semibold">Uploaded</th>
                  <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292934]">
                {videos.map((video) => (
                  <tr key={video._id} className="transition hover:bg-[#191923]/40">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Link
                          to={`/watch/${video._id}`}
                          className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-[#191923]"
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
                        <div className="min-w-0 max-w-xs">
                          <Link
                            to={`/watch/${video._id}`}
                            className="line-clamp-1 font-semibold text-white hover:text-[#8B5CF6]"
                          >
                            {video.title}
                          </Link>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#A1A1AA]">
                            {video.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={togglingId === video._id}
                        onClick={() => handleTogglePublish(video)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                          video.isPublished
                            ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                            : "border border-amber-500/30 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
                        }`}
                      >
                        {togglingId === video._id && (
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                        )}
                        {video.isPublished ? "Published" : "Unpublished"}
                      </button>
                    </td>

                    <td className="px-4 py-3.5 text-[#A1A1AA]">
                      {formatViews(video.views)}
                    </td>

                    <td className="px-4 py-3.5 text-[#A1A1AA]">
                      {video.likesCount || 0}
                    </td>

                    <td className="px-4 py-3.5 text-[#A1A1AA]">
                      {formatDate(video.createdAt)}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(video)}
                          aria-label={`Edit ${video.title}`}
                          className="rounded-lg p-2 text-[#A1A1AA] hover:bg-[#191923] hover:text-white cursor-pointer"
                        >
                          <Edit2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingVideo(video)}
                          aria-label={`Delete ${video.title}`}
                          className="rounded-lg p-2 text-[#A1A1AA] hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Video Modal */}
      <Modal
        isOpen={Boolean(editingVideo)}
        onClose={() => setEditingVideo(null)}
        title="Edit Video Details"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <ErrorMessage message={editError} />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-white">
              Thumbnail
            </label>
            <label
              htmlFor="edit-video-thumb"
              className="relative flex h-40 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-[#292934] bg-[#191923]"
            >
              {editThumbPreview ? (
                <img
                  src={editThumbPreview}
                  alt="Thumbnail preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImagePlus className="h-6 w-6 text-[#8B5CF6]" aria-hidden="true" />
              )}
              <span className="absolute bottom-2 right-2 rounded-lg bg-black/75 px-2.5 py-1 text-xs font-medium text-white">
                Change thumbnail
              </span>
              <input
                id="edit-video-thumb"
                type="file"
                accept="image/*"
                onChange={handleThumbChange}
                className="sr-only"
              />
            </label>
          </div>

          <div>
            <label
              htmlFor="edit-video-title"
              className="mb-1.5 block text-sm font-medium text-white"
            >
              Title
            </label>
            <input
              id="edit-video-title"
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="edit-video-desc"
              className="mb-1.5 block text-sm font-medium text-white"
            >
              Description
            </label>
            <textarea
              id="edit-video-desc"
              rows={4}
              required
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingVideo(null)}
              className="rounded-xl border border-[#292934] px-4 py-2 text-sm font-medium text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#7C3AED] disabled:opacity-60 cursor-pointer"
            >
              {savingEdit && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Video Confirmation */}
      <Modal
        isOpen={Boolean(deletingVideo)}
        onClose={() => setDeletingVideo(null)}
        title="Delete Video"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-[#A1A1AA]">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-white">{deletingVideo?.title}</span>?
          All associated comments and likes will also be removed.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setDeletingVideo(null)}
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
            Delete Video
          </button>
        </div>
      </Modal>
    </div>
  );
}
