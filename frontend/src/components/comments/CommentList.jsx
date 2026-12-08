import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit2, Loader2, MessageSquare, ThumbsUp, Trash2 } from "lucide-react";
import {
  addComment,
  deleteComment,
  getVideoComments,
  updateComment,
} from "../../services/comment.service";
import { toggleCommentLike } from "../../services/like.service";
import { useAuth } from "../../hooks/useAuth";
import { formatTimeAgo, getErrorMessage } from "../../utils/formatters";
import CommentForm from "./CommentForm";
import ErrorMessage from "../common/ErrorMessage";
import Pagination from "../common/Pagination";

export default function CommentList({ videoId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalDocs: 0,
    hasPrevPage: false,
    hasNextPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [likingId, setLikingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchComments = useCallback(
    async (pageNum = 1) => {
      if (!videoId) return;
      setLoading(true);
      setError("");
      try {
        const res = await getVideoComments(videoId, { page: pageNum, limit: 10 });
        const data = res?.data || {};
        setComments(Array.isArray(data.docs) ? data.docs : []);
        setPagination({
          page: data.page || 1,
          totalPages: data.totalPages || 1,
          totalDocs: data.totalDocs || 0,
          hasPrevPage: Boolean(data.hasPrevPage),
          hasNextPage: Boolean(data.hasNextPage),
        });
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load comments."));
      } finally {
        setLoading(false);
      }
    },
    [videoId]
  );

  useEffect(() => {
    fetchComments(1);
  }, [fetchComments]);

  const handleAddComment = async (content) => {
    setActionError("");
    try {
      const res = await addComment(videoId, content);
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
        setComments((prev) => [enriched, ...prev]);
        setPagination((prev) => ({ ...prev, totalDocs: prev.totalDocs + 1 }));
      }
    } catch (err) {
      throw new Error(getErrorMessage(err, "Could not add comment."));
    }
  };

  const handleUpdateComment = async (commentId, content) => {
    setActionError("");
    try {
      const res = await updateComment(commentId, content);
      const updated = res?.data;
      setComments((prev) =>
        prev.map((c) =>
          c._id === commentId ? { ...c, content: updated?.content || content } : c
        )
      );
      setEditingId(null);
    } catch (err) {
      throw new Error(getErrorMessage(err, "Could not update comment."));
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (deletingId) return;
    setActionError("");
    setDeletingId(commentId);
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      setPagination((prev) => ({
        ...prev,
        totalDocs: Math.max(0, prev.totalDocs - 1),
      }));
    } catch (err) {
      setActionError(getErrorMessage(err, "Could not delete comment."));
    } finally {
      setDeletingId(null);
    }
  };

  const handleLikeComment = async (comment) => {
    if (likingId) return;
    setActionError("");
    setLikingId(comment._id);
    try {
      const res = await toggleCommentLike(comment._id);
      const nextLiked = Boolean(res?.data?.isLiked);
      setComments((prev) =>
        prev.map((c) => {
          if (c._id !== comment._id) return c;
          const wasLiked = Boolean(c.isLiked);
          let nextCount = Number(c.likesCount) || 0;
          if (nextLiked && !wasLiked) nextCount += 1;
          else if (!nextLiked && wasLiked) nextCount = Math.max(0, nextCount - 1);
          return { ...c, isLiked: nextLiked, likesCount: nextCount };
        })
      );
    } catch (err) {
      setActionError(getErrorMessage(err, "Could not update comment like."));
    } finally {
      setLikingId(null);
    }
  };

  return (
    <section aria-label="Comments" className="mt-6 space-y-5">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-[#8B5CF6]" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-white">
          {pagination.totalDocs} {pagination.totalDocs === 1 ? "Comment" : "Comments"}
        </h2>
      </div>

      <CommentForm onSubmit={handleAddComment} />

      <ErrorMessage message={actionError} />

      {loading ? (
        <div className="flex items-center justify-center py-8 text-[#A1A1AA]">
          <Loader2 className="h-5 w-5 animate-spin text-[#8B5CF6]" aria-hidden="true" />
          <span className="ml-2 text-sm">Loading comments...</span>
        </div>
      ) : error ? (
        <ErrorMessage
          title="Could not load comments"
          message={error}
          onRetry={() => fetchComments(pagination.page)}
        />
      ) : comments.length === 0 ? (
        <p className="rounded-xl border border-[#292934] bg-[#14141B] py-8 text-center text-sm text-[#A1A1AA]">
          No comments yet. Be the first to share your thoughts!
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => {
            const owner = comment.owner || {};
            const isOwner = user?._id && owner._id && user._id === owner._id;
            const isEditing = editingId === comment._id;

            return (
              <article
                key={comment._id}
                className="flex gap-3 rounded-xl border border-[#292934] bg-[#14141B] p-4"
              >
                <Link to={owner.username ? `/channel/${owner.username}` : "#"} className="shrink-0">
                  <img
                    src={owner.avatar}
                    alt={owner.fullName || owner.username || "User"}
                    className="h-9 w-9 rounded-full border border-[#292934] object-cover bg-[#191923]"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <Link
                        to={owner.username ? `/channel/${owner.username}` : "#"}
                        className="font-semibold text-white hover:text-[#8B5CF6]"
                      >
                        @{owner.username || "user"}
                      </Link>
                      <span className="text-[#A1A1AA]">
                        {formatTimeAgo(comment.createdAt)}
                      </span>
                    </div>

                    {isOwner && !isEditing && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingId(comment._id)}
                          aria-label="Edit comment"
                          className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-[#191923] hover:text-white cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === comment._id}
                          onClick={() => handleDeleteComment(comment._id)}
                          aria-label="Delete comment"
                          className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-red-500/10 hover:text-red-400 cursor-pointer disabled:opacity-50"
                        >
                          {deletingId === comment._id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="mt-2">
                      <CommentForm
                        initialValue={comment.content}
                        submitLabel="Save"
                        onCancel={() => setEditingId(null)}
                        onSubmit={(text) => handleUpdateComment(comment._id, text)}
                      />
                    </div>
                  ) : (
                    <>
                      <p className="mt-1.5 whitespace-pre-wrap text-sm text-white/95">
                        {comment.content}
                      </p>
                      <div className="mt-2.5 flex items-center gap-3">
                        <button
                          type="button"
                          disabled={likingId === comment._id}
                          onClick={() => handleLikeComment(comment)}
                          aria-pressed={Boolean(comment.isLiked)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                            comment.isLiked
                              ? "bg-[#8B5CF6]/20 text-[#8B5CF6]"
                              : "text-[#A1A1AA] hover:bg-[#191923] hover:text-white"
                          }`}
                        >
                          <ThumbsUp
                            className={`h-3.5 w-3.5 ${
                              comment.isLiked ? "fill-[#8B5CF6]" : ""
                            }`}
                            aria-hidden="true"
                          />
                          <span>{comment.likesCount || 0}</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </article>
            );
          })}

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            hasPrevPage={pagination.hasPrevPage}
            hasNextPage={pagination.hasNextPage}
            onPageChange={(nextPage) => fetchComments(nextPage)}
          />
        </div>
      )}
    </section>
  );
}
