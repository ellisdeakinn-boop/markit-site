"use client";

import { useRef, useState } from "react";

// The VSL. Set NEXT_PUBLIC_ADVISOR_VSL_SRC to the recorded video (an mp4 URL)
// once Ellis has filmed it. Until then the frame shows Ellis's portrait with a
// "recording" label, so the page can be reviewed end to end.
const VSL_SRC = process.env.NEXT_PUBLIC_ADVISOR_VSL_SRC;

export default function VslPlayer() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  if (!VSL_SRC) {
    return (
      <div className="relative w-full aspect-video rounded-[10px] overflow-hidden bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/founders/ellis.jpg"
          alt="Ellis Deakin, co-founder of Markit"
          className="absolute inset-0 w-full h-full object-cover object-[50%_30%] opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <div className="absolute left-3 right-3 bottom-3 sm:left-5 sm:right-5 sm:bottom-5 flex items-end justify-between gap-3 text-white text-left">
          <div>
            <p className="hidden min-[420px]:block font-mono text-[11px] uppercase tracking-[0.08em] text-white/70">
              Video / about 9 min
            </p>
            <p className="font-serif text-[15px] sm:text-xl md:text-2xl mt-1">
              Ellis on how it works
            </p>
          </div>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] bg-white text-black px-1.5 py-0.5 sm:px-2 sm:py-1">
            Recording
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-video rounded-[10px] overflow-hidden bg-black">
      <video
        ref={ref}
        src={VSL_SRC}
        poster="/founders/ellis.jpg"
        autoPlay
        muted
        playsInline
        controls={!muted}
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover"
      />
      {muted && (
        <button
          type="button"
          onClick={() => {
            const v = ref.current;
            if (!v) return;
            v.muted = false;
            v.currentTime = 0;
            void v.play();
            setMuted(false);
          }}
          className="absolute inset-0 flex items-center justify-center bg-black/25 text-white"
        >
          <span className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--brand-blue)] px-5 py-3 text-sm font-medium">
            Click for sound <span aria-hidden>→</span>
          </span>
        </button>
      )}
    </div>
  );
}
