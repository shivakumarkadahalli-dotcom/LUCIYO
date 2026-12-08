import { Link } from "react-router-dom";
import { Compass, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#292934] bg-[#14141B] text-[#8B5CF6]">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="text-4xl font-bold text-white">404</h1>
      <p className="mt-2 text-lg font-medium text-white">Page not found</p>
      <p className="mt-1 max-w-md text-sm text-[#A1A1AA]">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED]"
      >
        <Home className="h-4 w-4" aria-hidden="true" />
        Back to Home
      </Link>
    </div>
  );
}
