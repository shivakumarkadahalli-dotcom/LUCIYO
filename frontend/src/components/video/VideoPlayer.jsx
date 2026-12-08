export default function VideoPlayer({ src, poster, title }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#292934] bg-black shadow-2xl">
      <video
        key={src}
        src={src}
        poster={poster}
        title={title}
        controls
        playsInline
        preload="metadata"
        className="aspect-video w-full bg-black object-contain"
      >
        Your browser does not support HTML5 video playback.
      </video>
    </div>
  );
}
