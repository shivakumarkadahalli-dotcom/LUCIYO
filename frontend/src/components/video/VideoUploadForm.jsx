import { useEffect, useState } from "react";
import { Film, ImagePlus, Loader2, UploadCloud } from "lucide-react";
import { publishVideo } from "../../services/video.service";
import { getErrorMessage } from "../../utils/formatters";
import { validateImageFile, validateVideoFile } from "../../utils/validators";
import ErrorMessage from "../common/ErrorMessage";

export default function VideoUploadForm({ onSuccess }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    };
  }, [thumbnailPreview]);

  const handleVideoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateVideoFile(file, 200);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setVideoFile(file);
  };

  const handleThumbnailSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file, 10);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    setThumbnail(file);
    setThumbnailPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !description.trim()) {
      setError("Title and description are required.");
      return;
    }
    if (!videoFile) {
      setError("Please select a video file to upload.");
      return;
    }
    if (!thumbnail) {
      setError("Please select a thumbnail image.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("videoFile", videoFile);
    formData.append("thumbnail", thumbnail);

    setUploading(true);
    setProgress(0);
    try {
      const res = await publishVideo(formData, (event) => {
        if (event.total) {
          setProgress(Math.round((event.loaded * 100) / event.total));
        }
      });
      onSuccess?.(res?.data);
    } catch (err) {
      setError(getErrorMessage(err, "Video upload failed. Please try again."));
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <ErrorMessage message={error} title="Upload error" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Video File Input */}
        <div>
          <label className="mb-2 block text-sm font-medium text-white">
            Video File <span className="text-red-400">*</span>
          </label>
          <label
            htmlFor="upload-video-file"
            className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#292934] bg-[#14141B] p-6 text-center transition hover:border-[#8B5CF6]"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#191923] text-[#8B5CF6]">
              <Film className="h-6 w-6" aria-hidden="true" />
            </div>
            {videoFile ? (
              <>
                <p className="max-w-full truncate text-sm font-semibold text-white">
                  {videoFile.name}
                </p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  {(videoFile.size / (1024 * 1024)).toFixed(2)} MB &bull; Click to replace
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-white">Select video file</p>
                <p className="mt-1 text-xs text-[#A1A1AA]">MP4, WebM, MOV up to 200MB</p>
              </>
            )}
            <input
              id="upload-video-file"
              type="file"
              accept="video/*"
              onChange={handleVideoSelect}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>

        {/* Thumbnail File Input */}
        <div>
          <label className="mb-2 block text-sm font-medium text-white">
            Thumbnail Image <span className="text-red-400">*</span>
          </label>
          <label
            htmlFor="upload-thumbnail-file"
            className="relative flex min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#292934] bg-[#14141B] text-center transition hover:border-[#8B5CF6]"
          >
            {thumbnailPreview ? (
              <img
                src={thumbnailPreview}
                alt="Thumbnail preview"
                className="h-48 w-full object-cover"
              />
            ) : (
              <div className="p-6">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#191923] text-[#8B5CF6]">
                  <ImagePlus className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="text-sm font-medium text-white">Select thumbnail image</p>
                <p className="mt-1 text-xs text-[#A1A1AA]">16:9 recommended (PNG, JPG, WebP)</p>
              </div>
            )}
            <input
              id="upload-thumbnail-file"
              type="file"
              accept="image/*"
              onChange={handleThumbnailSelect}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <div>
        <label htmlFor="video-title" className="mb-1.5 block text-sm font-medium text-white">
          Title <span className="text-red-400">*</span>
        </label>
        <input
          id="video-title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={uploading}
          placeholder="Give your video an engaging title"
          className="w-full rounded-xl border border-[#292934] bg-[#14141B] px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="video-description" className="mb-1.5 block text-sm font-medium text-white">
          Description <span className="text-red-400">*</span>
        </label>
        <textarea
          id="video-description"
          rows={5}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={uploading}
          placeholder="Describe what viewers will see in this video..."
          className="w-full rounded-xl border border-[#292934] bg-[#14141B] px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
        />
      </div>

      {uploading && (
        <div className="space-y-2 rounded-xl border border-[#292934] bg-[#14141B] p-4">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-white">
              {progress < 100
                ? "Uploading media to server..."
                : "Processing & storing on Cloudinary..."}
            </span>
            <span className="text-[#8B5CF6]">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#191923]">
            <div
              className="h-full rounded-full bg-[#8B5CF6] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Uploading...
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              Publish Video
            </>
          )}
        </button>
      </div>
    </form>
  );
}
