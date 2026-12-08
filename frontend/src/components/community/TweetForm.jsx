import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export default function TweetForm({
  onSubmit,
  initialValue = "",
  submitLabel = "Post Update",
  onCancel,
}) {
  const { user } = useAuth();
  const [content, setContent] = useState(initialValue);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setError("Post content cannot be empty.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
      if (!initialValue) setContent("");
    } catch (err) {
      setError(err?.message || "Failed to publish post.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={
        onCancel
          ? "space-y-3"
          : "rounded-2xl border border-[#292934] bg-[#14141B] p-4 space-y-3"
      }
    >
      <div className="flex gap-3">
        {!onCancel && user?.avatar && (
          <img
            src={user.avatar}
            alt={user.fullName || user.username}
            className="h-10 w-10 shrink-0 rounded-full border border-[#292934] object-cover bg-[#191923]"
          />
        )}
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share an update with your subscribers..."
          aria-label="Community post content"
          className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
        />
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="flex items-center justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#292934] px-3.5 py-2 text-xs font-medium text-[#A1A1AA] hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
