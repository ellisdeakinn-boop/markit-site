// One video on /advisors/booked. With a src it plays; without one it shows a
// placeholder frame (Ellis's portrait, the title and a play mark) so the page
// layout is final before the uploads are in. Fill the srcs in ../videos.ts.

export default function VideoSlot({
  src,
  title,
  length,
  large = false,
}: {
  src: string;
  title: string;
  length?: string;
  large?: boolean;
}) {
  if (src) {
    return (
      <video
        src={src}
        poster="/founders/ellis.jpg"
        controls
        playsInline
        preload="metadata"
        className="w-full aspect-video bg-black object-cover"
        aria-label={title}
      />
    );
  }
  return (
    <div
      className="relative w-full aspect-video bg-black overflow-hidden"
      role="img"
      aria-label={`${title} (video)`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/founders/ellis.jpg"
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-[50%_30%] opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      <span
        aria-hidden
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-full bg-[var(--adv-brass)] text-[var(--adv-navy-deep)] ${
          large ? "w-16 h-16 text-xl" : "w-11 h-11 text-sm"
        }`}
      >
        ▶
      </span>
      {large && (
        <div className="absolute left-3 right-3 bottom-3 text-white text-left">
          {length && (
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/70">
              {length}
            </p>
          )}
          <p className="font-serif text-lg sm:text-2xl mt-0.5">{title}</p>
        </div>
      )}
    </div>
  );
}
