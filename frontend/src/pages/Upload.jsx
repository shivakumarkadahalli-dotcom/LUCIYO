import { useNavigate } from "react-router-dom";
import { UploadCloud } from "lucide-react";
import VideoUploadForm from "../components/video/VideoUploadForm";

export default function Upload() {
  const navigate = useNavigate();

  const handleUploadSuccess = (uploadedVideo) => {
    if (uploadedVideo?._id) {
      navigate(`/watch/${uploadedVideo._id}`);
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6]">
          <UploadCloud className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Upload Video</h1>
          <p className="text-sm text-[#A1A1AA]">
            Publish a new video with custom thumbnail to your LUCIYO channel
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#292934] bg-[#14141B] p-5 sm:p-8">
        <VideoUploadForm onSuccess={handleUploadSuccess} />
      </div>
    </div>
  );
}
