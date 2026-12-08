import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export default function CommentForm({ onSubmit, initialValue = "", submitLabel = "Comment", onCancel }) {
  const { user } = useAuth();
  const [content, setContent] = useState(initialValue);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setError("Comment cannot be empty.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
      if (!initialValue) setContent("");
    } catch (err) {
      setError(err?.message || "Failed to submit comment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      {!onCancel && user?.avatar && (
        <img
          src={user.avatar}
          alt={user.fullName || user.username}
          className="h-9 w-9 shrink-0 rounded-full border border-[#292934] object-cover bg-[#191923]"
        />
      )}
      <div className="flex-1">
        <textarea
          rows={onCancel ? 2 : 2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add a comment..."
          aria-label="Comment text"
          className="w-full rounded-xl border border-[#292934] bg-[#14141B] px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
        />
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        <div className="mt-2 flex items-center justify-end gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-[#292934] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
