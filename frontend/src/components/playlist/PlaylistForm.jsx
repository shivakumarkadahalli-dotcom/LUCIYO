import { useState } from "react";
import { Loader2 } from "lucide-react";
import ErrorMessage from "../common/ErrorMessage";

export default function PlaylistForm({
  initialName = "",
  initialDescription = "",
  submitLabel = "Create Playlist",
  onSubmit,
  onCancel,
}) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !description.trim()) {
      setError("Both name and description are required.");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), description: description.trim() });
    } catch (err) {
      setError(err?.message || "Failed to save playlist.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <ErrorMessage message={error} />

      <div>
        <label htmlFor="playlist-name" className="mb-1.5 block text-sm font-medium text-white">
          Playlist Name <span className="text-red-400">*</span>
        </label>
        <input
          id="playlist-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Favorite Tutorials"
          className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="playlist-desc" className="mb-1.5 block text-sm font-medium text-white">
          Description <span className="text-red-400">*</span>
        </label>
        <textarea
          id="playlist-desc"
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What is this playlist about?"
          className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#292934] px-4 py-2 text-sm font-medium text-[#A1A1AA] hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#7C3AED] disabled:opacity-60 cursor-pointer"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
